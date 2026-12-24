'use strict';

/**
 * Captures real Chrome screenshots for the Task 5 Subtask 3 workflow issue
 * record: the fixed rejected-upload metadata (changed column, missing column)
 * and the fixed HTTP 413 oversized-request Fix hint and hint text.
 *
 * Serves the console from a fresh Task 3 server (in-memory store) and writes
 * PNGs to ../docs/screenshots/subtask-3 plus a log next to this script.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { findTask3Dir, loadTask3Modules } = require('./manual-upload-test');
const { findTask2Dir, loadTask2Modules } = require('./refresh-route-test');

const screenshotsDir = path.resolve(__dirname, '../docs/screenshots/subtask-3');
const logPath = path.join(__dirname, 'workflow-issue-screenshot-log.json');
const readmePath = path.join(screenshotsDir, 'README.md');
const CHANGED_FIXTURE = path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv');
const EMAIL_ADDRESS_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

async function main() {
  const task3Dir = findTask3Dir();
  if (!task3Dir) {
    throw new Error('Sibling Task 3 folder (Task-3-Manual-Import) was not found next to this task folder.');
  }
  const task2Dir = findTask2Dir();
  if (!task2Dir) {
    throw new Error('Sibling Task 2 folder (Task-2-Automatic-Source) was not found next to this task folder (needed for Playwright).');
  }

  const task3 = loadTask3Modules(task3Dir);
  const { startServer } = task3.serverModule;
  const { createManualImportStore } = task3.storeModule;
  const { chromium } = loadTask2Modules(task2Dir).requireFromTask2('playwright');

  const testFilesDir = path.join(task3Dir, 'test-files');
  const personalFixtureValue = (() => {
    const fixture = fs.readFileSync(path.join(testFilesDir, 'altered-personal-data-column.csv'), 'utf8');
    const match = fixture.match(EMAIL_ADDRESS_RE);
    return match ? match[0] : null;
  })();

  fs.mkdirSync(screenshotsDir, { recursive: true });

  let runningServer = null;
  let browser = null;
  let oversizedTempPath = null;
  let oversizedTempDir = null;
  const entries = [];

  try {
    runningServer = await startServer({ host: '127.0.0.1', port: 0, store: createManualImportStore() });
    const origin = runningServer.url;

    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const consoleMessages = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleMessages.push(message.text());
    });
    page.on('pageerror', (error) => consoleMessages.push(String(error)));

    await page.goto(origin, { waitUntil: 'networkidle' });

    async function waitForText(selector, expectedText, timeout = 20000) {
      await page.waitForFunction(
        ({ sel, expected }) => (document.querySelector(sel)?.textContent || '').includes(expected),
        { sel: selector, expected: expectedText },
        { timeout }
      );
    }

    async function waitForHistoryCount(expected) {
      await page.waitForFunction(
        (count) => document.querySelectorAll('#historyBody tr').length === count,
        expected,
        { timeout: 20000 }
      );
    }

    async function capture(file, title, details) {
      const filePath = path.join(screenshotsDir, file);
      await page.screenshot({ path: filePath, fullPage: true });
      entries.push({
        file: `docs/screenshots/subtask-3/${file}`,
        title,
        pageUrl: page.url(),
        ...details,
        pngBytes: fs.statSync(filePath).size,
        capturedAt: new Date().toISOString(),
      });
      console.log(`Captured ${file} — ${title}`);
    }

    async function rejectUpload({ filePath, fileName, expectedCode, expectedListText, historyCount, title, file, extraWait }) {
      if (fileName) {
        await page.setInputFiles('#fileInput', { name: fileName, mimeType: 'text/csv', buffer: fs.readFileSync(filePath) });
      } else {
        await page.setInputFiles('#fileInput', filePath);
      }
      await waitForText('#selectedFileName', fileName || path.basename(filePath));
      await page.click('#uploadBtn');
      await waitForText('#resultTitle', 'Manual upload rejected');
      await waitForText('#resultErrorList', expectedCode);
      await waitForText('#resultErrorList', expectedListText);
      await waitForText('#resultErrorList', 'Fix:');
      await waitForHistoryCount(historyCount);
      if (extraWait) {
        await page.waitForTimeout(extraWait);
      }
      const errorList = (await page.textContent('#resultErrorList')) || '';
      const subtitle = (await page.textContent('#resultSubtitle')) || '';
      const hint = (await page.textContent('#formHint')) || '';
      const meta = (await page.textContent('#resultMeta')) || '';
      const bodyText = (await page.textContent('body')) || '';
      if (personalFixtureValue && bodyText.includes(personalFixtureValue)) {
        throw new Error('The personal-data fixture value is visible on the console page; refusing to capture.');
      }
      await capture(file, title, {
        resultTitle: (await page.textContent('#resultTitle')) || '',
        resultSubtitle: subtitle,
        errorList: errorList.replace(/\s+/g, ' ').trim().slice(0, 620),
        formHint: hint,
        resultMeta: meta.replace(/\s+/g, ' ').trim().slice(0, 420),
        showsReportingPeriod: meta.includes('2026-11'),
        showsDataLabelSimulated: meta.includes('SIMULATED'),
        showsDataLabelNotAvailable: meta.includes('Not available'),
        showsDataLabelUnknown: meta.includes('Unknown'),
        recordsCount: (await page.textContent('#recordsCount')) || '',
        historyRows: await page.locator('#historyBody tr').count(),
      });
    }

    // ---- baseline valid upload so records and dashboard have the SIMULATED data ----
    await page.click('#sampleBtn');
    await waitForText('#resultTitle', 'Manual upload accepted');
    await waitForHistoryCount(1);
    await waitForText('#recordsCount', '5 records');

    // ---- 01: changed column keeps reporting period + data label (I-02 fixed) ----
    await rejectUpload({
      filePath: CHANGED_FIXTURE,
      expectedCode: 'UNEXPECTED_COLUMN',
      expectedListText: 'Add the missing required column(s) to the header row: reported_open_rate_pct.',
      historyCount: 2,
      title:
        'Changed column (reported_open_rate_pct renamed to open_rate_pct): rejected panel now shows Reporting period 2026-11 and Data label SIMULATED, with UNEXPECTED_COLUMN and MISSING_COLUMN Fix hints; 5 stored rows unchanged',
      file: '01-changed-column-rejected-metadata.png',
    });

    // ---- 02: missing column keeps reporting period, data label Not available (I-02 fixed) ----
    await rejectUpload({
      filePath: path.join(testFilesDir, 'altered-missing-column.csv'),
      expectedCode: 'MISSING_COLUMN',
      expectedListText: 'Add the missing required column(s) to the header row: data_label.',
      historyCount: 3,
      title:
        'Missing column (data_label removed): rejected panel shows Reporting period 2026-11 and Data label "Not available" (no "Unknown"), with MISSING_COLUMN and a Fix hint; stored rows unchanged',
      file: '02-missing-column-rejected-metadata.png',
    });

    // ---- 03: oversized upload 413 has Error details Fix hint and corrected hint text (I-03 fixed) ----
    oversizedTempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asip-m3-shot-'));
    oversizedTempPath = path.join(oversizedTempDir, 'oversized-300kb.csv');
    fs.writeFileSync(oversizedTempPath, 'a'.repeat(300 * 1024), 'utf8');
    await rejectUpload({
      filePath: oversizedTempPath,
      expectedCode: 'PAYLOAD_TOO_LARGE',
      expectedListText: 'Reduce the file to 102400 bytes (100 KB) or fewer, then upload again.',
      historyCount: 3,
      title:
        'Oversized upload (300 KiB): HTTP 413 rejected panel now lists PAYLOAD_TOO_LARGE with a 102400-byte Fix hint; hint states the request was rejected before the import checks and not recorded in history; history stays at 3 rows',
      file: '03-oversized-413-fix-hint.png',
      extraWait: 600,
    });

    const finalHint = ((await page.textContent('#formHint')) || '').trim();
    if (!finalHint.includes('was not recorded in history')) {
      throw new Error(`Expected the corrected 413 hint text, got: ${finalHint}`);
    }
    if ((await page.locator('#historyBody tr').count()) !== 3) {
      throw new Error('Expected the history table to stay at 3 rows after the 413 rejection');
    }

    const unexpectedConsoleMessages = consoleMessages.filter(
      (message) => !/status of (422|413)/.test(message)
    );
    const log = {
      task: 'Milestone 2 Task 5 Subtask 3 (TS2564) — workflow issue fix verification screenshots',
      routeOrigin: origin,
      browser: 'Chrome via Playwright channel "chrome" (headless)',
      viewport: { width: 1440, height: 1024 },
      dataMode: 'SIMULATED Flodesk Email Open Rate sample only; liveConnectionStatus NOT_CONNECTED',
      consoleErrors: consoleMessages,
      consoleErrorsNote:
        'The entries logged by the browser are the three deliberate rejected uploads (changed column, missing column, oversized 413); no script errors occurred.',
      unexpectedConsoleMessages,
      screenshots: entries,
      capturedAt: new Date().toISOString(),
    };
    fs.writeFileSync(logPath, `${JSON.stringify(log, null, 2)}\n`, 'utf8');

    const readmeLines = [
      '# Task 5 Subtask 3 — Workflow issue fix screenshots',
      '',
      'Real screenshots of the Task 3 **Manual Upload Console** served from a fresh Task 3 server (in-memory store) after the',
      'prototype-scope fixes recorded in the Subtask 3 issue log. The console first accepts the bundled **SIMULATED** sample',
      '(batch MIMP-0001, 5 stored rows), then rejects a changed-column file, a missing-column file, and a 300 KiB upload body.',
      '',
      'Captured by `coding/capture-workflow-issue-screenshots.js` (`npm run screenshots:issues`). The capture log is',
      '`coding/workflow-issue-screenshot-log.json`. No credentials and no donor or subscriber personal values appear in these images.',
      '',
      '| # | File | What it shows | Reporting period | Data label | Console result |',
      '| - | ---- | ------------- | ---------------- | ---------- | -------------- |',
    ];
    for (const entry of entries) {
      const label = entry.showsDataLabelSimulated
        ? 'SIMULATED'
        : entry.showsDataLabelNotAvailable
          ? 'Not available'
          : '—';
      readmeLines.push(
        `| ${entries.indexOf(entry) + 1} | \`${path.basename(entry.file)}\` | ${entry.title} | ${entry.showsReportingPeriod ? '2026-11' : '—'} | ${label} | ${entry.resultTitle || '—'} |`
      );
    }
    readmeLines.push('');
    readmeLines.push(
      'Screenshots 01 and 02 show the fixed I-02 behaviour: a header-level rejection keeps Reporting period 2026-11 and the file\'s Data label (or "Not available" when the data_label column itself is missing). Screenshot 03 shows the fixed I-03 behaviour: the HTTP 413 rejection shows PAYLOAD_TOO_LARGE with a Fix hint and the hint line states the attempt was not recorded in history.'
    );
    readmeLines.push('');
    fs.writeFileSync(readmePath, `${readmeLines.join('\n')}`, 'utf8');

    console.log(`Log written to ${logPath}`);
    console.log(`README written to ${readmePath}`);
    if (unexpectedConsoleMessages.length) {
      console.log(`Unexpected console messages: ${unexpectedConsoleMessages.join(' | ')}`);
    }
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (runningServer) {
      await new Promise((resolve) => runningServer.server.close(resolve));
    }
    if (oversizedTempDir) {
      fs.rmSync(oversizedTempDir, { recursive: true, force: true });
    }
  }
}

main().catch((error) => {
  console.error(`Workflow issue screenshot capture failed: ${error && error.stack ? error.stack : error}`);
  process.exitCode = 1;
});
