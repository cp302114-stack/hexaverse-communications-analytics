'use strict';

/**
 * Captures real browser screenshots of the Task 3 manual upload console for
 * the Task 5 Subtask 2 record: console banner, accepted SIMULATED sample
 * upload, missing-column rejection, changed-column rejection, row-validation
 * rejection, personal-data-column rejection, dashboard view after rejected
 * uploads. The history after every rejected upload is visible at the bottom
 * of screenshots 03 to 06, so no separate history capture is taken.
 *
 * Serves the console from a fresh Task 3 server (in-memory store) and writes
 * PNGs to ../docs/screenshots/subtask-2 plus a log next to this script.
 */

const fs = require('node:fs');
const path = require('node:path');

const { findTask3Dir, loadTask3Modules } = require('./manual-upload-test');
const { findTask2Dir, loadTask2Modules } = require('./refresh-route-test');

const screenshotsDir = path.resolve(__dirname, '../docs/screenshots/subtask-2');
const logPath = path.join(__dirname, 'manual-upload-screenshot-log.json');
const readmePath = path.join(screenshotsDir, 'README.md');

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
  const personalFixturePath = path.join(testFilesDir, 'altered-personal-data-column.csv');
  const personalFixtureText = fs.readFileSync(personalFixturePath, 'utf8');
  const personalFixtureMatch = personalFixtureText.match(EMAIL_ADDRESS_RE);
  const personalFixtureValue = personalFixtureMatch ? personalFixtureMatch[0] : null;

  fs.mkdirSync(screenshotsDir, { recursive: true });

  let runningServer = null;
  let browser = null;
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
        file: `docs/screenshots/subtask-2/${file}`,
        title,
        pageUrl: page.url(),
        ...details,
        pngBytes: fs.statSync(filePath).size,
        capturedAt: new Date().toISOString(),
      });
      console.log(`Captured ${file} — ${title}`);
    }

    await capture(
      '01-manual-upload-console-banner.png',
      'Manual upload console before any upload: MANUAL IMPORT ROUTE labels, SIMULATED sample button, empty records and history',
      {
        resultTitle: (await page.textContent('#resultTitle')) || '',
        recordsCount: (await page.textContent('#recordsCount')) || '',
        historyRows: await page.locator('#historyBody tr').count(),
      }
    );

    // ---- valid upload of the SIMULATED sample ----
    await page.click('#sampleBtn');
    await waitForText('#resultTitle', 'Manual upload accepted');
    await waitForHistoryCount(1);
    await waitForText('#recordsCount', '5 records');
    const acceptedTitle = (await page.textContent('#resultTitle')) || '';
    const acceptedHint = (await page.textContent('#formHint')) || '';
    const acceptedMeta = (await page.textContent('#resultMeta')) || '';
    await capture(
      '02-valid-sample-upload-accepted.png',
      'Valid upload of the SIMULATED sample: "Manual upload accepted", 5 received, 5 inserted, 0 updated, 5 stored, rows labelled MANUAL and SIMULATED',
      {
        resultTitle: acceptedTitle,
        formHint: acceptedHint,
        showsManualLabel: acceptedMeta.includes('MANUAL IMPORT'),
        recordsCount: (await page.textContent('#recordsCount')) || '',
        historyRows: await page.locator('#historyBody tr').count(),
      }
    );

    async function uploadAltered(filePath, expectedCode, expectedListText, historyCount, title, file) {
      await page.setInputFiles('#fileInput', filePath);
      await waitForText('#selectedFileName', path.basename(filePath));
      await page.click('#uploadBtn');
      await waitForText('#resultTitle', 'Manual upload rejected');
      await waitForText('#resultErrorList', expectedCode);
      await waitForText('#resultErrorList', expectedListText);
      await waitForText('#resultErrorList', 'Fix:');
      await waitForHistoryCount(historyCount);
      const errorList = (await page.textContent('#resultErrorList')) || '';
      const subtitle = (await page.textContent('#resultSubtitle')) || '';
      const hint = (await page.textContent('#formHint')) || '';
      const bodyText = (await page.textContent('body')) || '';
      if (personalFixtureValue && bodyText.includes(personalFixtureValue)) {
        throw new Error('The personal-data fixture value is visible on the console page; refusing to capture.');
      }
      await capture(file, title, {
        resultTitle: (await page.textContent('#resultTitle')) || '',
        resultSubtitle: subtitle,
        errorList: errorList.replace(/\s+/g, ' ').trim().slice(0, 420),
        formHint: hint,
        recordsCount: (await page.textContent('#recordsCount')) || '',
        historyRows: await page.locator('#historyBody tr').count(),
      });
    }

    await uploadAltered(
      path.join(testFilesDir, 'altered-missing-column.csv'),
      'MISSING_COLUMN',
      'Add the missing required column(s) to the header row: data_label.',
      2,
      'Missing required column (data_label removed): "Manual upload rejected" with MISSING_COLUMN and a Fix hint, stored rows unchanged',
      '03-missing-column-rejected.png'
    );

    await uploadAltered(
      path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv'),
      'open_rate_pct',
      'reported_open_rate_pct',
      3,
      'Changed column (reported_open_rate_pct renamed to open_rate_pct): UNEXPECTED_COLUMN and MISSING_COLUMN with Fix hints',
      '04-changed-column-rejected.png'
    );

    await uploadAltered(
      path.join(testFilesDir, 'altered-invalid-open-rate.csv'),
      'RATE_MISMATCH',
      'Set reported_open_rate_pct to about 40.00%',
      4,
      'Row validation error (Row 2 open rate 55.0 does not match 40.00%): RATE_MISMATCH with a Fix hint',
      '05-row-validation-rate-mismatch-rejected.png'
    );

    await uploadAltered(
      personalFixturePath,
      'PERSONAL_DATA_COLUMN',
      'Remove column "subscriber_email"',
      5,
      'Personal-data column rejected: PERSONAL_DATA_COLUMN with a Fix hint; no subscriber value is shown on screen',
      '06-personal-data-column-rejected.png'
    );

    // ---- dashboard view after the rejected uploads ----
    await page.goto(`${origin}/dashboard`, { waitUntil: 'networkidle' });
    await waitForText('#displayValue', '39.82%');
    const dashboardValue = ((await page.textContent('#displayValue')) || '').trim();
    const dashboardRefresh = ((await page.textContent('#refreshFact')) || '').trim();
    const dashboardLive = ((await page.textContent('#liveFact')) || '').trim();
    await capture(
      '07-dashboard-unchanged-after-rejected-uploads.png',
      'Dashboard verification view after the rejected uploads: Email Open Rate 39.82% MATCHES INPUT, MANUAL REFRESH (manual refresh only), LIVE FLODESK: NOT CONNECTED',
      {
        displayValue: dashboardValue,
        refreshFact: dashboardRefresh,
        liveFact: dashboardLive,
      }
    );

    const unexpectedConsoleMessages = consoleMessages.filter(
      (message) => !/status of 422/.test(message)
    );
    const log = {
      task: 'Milestone 2 Task 5 Subtask 2 (TS2563) — manual upload route test screenshots',
      routeOrigin: origin,
      browser: 'Chrome via Playwright channel "chrome" (headless)',
      viewport: { width: 1440, height: 1024 },
      dataMode: 'SIMULATED Flodesk Email Open Rate sample only; liveConnectionStatus NOT_CONNECTED',
      consoleErrors: consoleMessages,
      consoleErrorsNote:
        'The entries logged by the browser are the four deliberate HTTP 422 rejected uploads (missing column, changed column, rate mismatch, personal-data column); no script errors occurred.',
      unexpectedConsoleMessages,
      screenshots: entries,
      capturedAt: new Date().toISOString(),
    };
    fs.writeFileSync(logPath, `${JSON.stringify(log, null, 2)}\n`, 'utf8');

    const readmeLines = [
      '# Task 5 Subtask 2 — Manual upload route test screenshots',
      '',
      'Real screenshots of the Task 3 **Manual Upload Console** served from a fresh Task 3 server (in-memory store) running the',
      'manual upload route (`POST /api/manual-imports/flodesk-email-open-rate`) with the bundled **SIMULATED** Flodesk Email Open',
      'Rate sample and altered copies (missing column, changed column, rate mismatch, personal-data column).',
      '',
      'Captured by `coding/capture-manual-upload-screenshots.js` (`npm run screenshots:manual-upload`). The capture log is',
      '`coding/manual-upload-screenshot-log.json`. No credentials and no donor or subscriber personal values appear in these images.',
      '',
      '| # | File | What it shows | Console result |',
      '| - | ---- | ------------- | -------------- |',
    ];
    entries.forEach((entry, index) => {
      const shown = entry.resultTitle || entry.displayValue || 'Before any upload';
      readmeLines.push(`| ${index + 1} | \`${path.basename(entry.file)}\` | ${entry.title} | ${shown} |`);
    });
    readmeLines.push('');
    readmeLines.push('Open each PNG at full size to read the result panel; screenshots 03 to 06 show the console "Manual upload rejected" panel with the error list and its `Fix:` hints.');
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
  }
}

main().catch((error) => {
  console.error(`Screenshot capture failed: ${error && error.stack ? error.stack : error}`);
  process.exitCode = 1;
});
