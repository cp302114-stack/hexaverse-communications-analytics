'use strict';

/**
 * Captures real Chrome screenshots for the Task 5 Subtask 4 handover guide:
 * the Task 2 refresh console before and after the documented first refresh,
 * the Task 3 manual upload console after the SIMULATED sample upload and after
 * the changed-column rejection, and the dashboard verification view.
 *
 * Serves both routes on throwaway local instances with sample data only and
 * writes PNGs to ../docs/screenshots/subtask-4 plus a log next to this script.
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { findTask2Dir, loadTask2Modules, startEphemeralDatabase } = require('./refresh-route-test');
const { findTask3Dir, loadTask3Modules } = require('./manual-upload-test');

const screenshotsDir = path.resolve(__dirname, '../docs/screenshots/subtask-4');
const logPath = path.join(__dirname, 'handover-screenshot-log.json');
const readmePath = path.join(screenshotsDir, 'README.md');
const CHANGED_FIXTURE = path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv');
const EMAIL_ADDRESS_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

const silentLogger = { info() {}, warn() {}, error() {} };

async function main() {
  const task2Dir = findTask2Dir();
  if (!task2Dir) {
    throw new Error('Sibling Task 2 folder (Task-2-Automatic-Source) was not found next to this task folder.');
  }
  const task3Dir = findTask3Dir();
  if (!task3Dir) {
    throw new Error('Sibling Task 3 folder (Task-3-Manual-Import) was not found next to this task folder.');
  }

  const task2 = loadTask2Modules(task2Dir);
  const task3 = loadTask3Modules(task3Dir);
  const { chromium } = task2.requireFromTask2('playwright');
  const { startServer } = task3.serverModule;
  const { createManualImportStore } = task3.storeModule;

  const personalFixtureValue = (() => {
    const fixture = fs.readFileSync(path.join(task3Dir, 'test-files', 'altered-personal-data-column.csv'), 'utf8');
    const match = fixture.match(EMAIL_ADDRESS_RE);
    return match ? match[0] : null;
  })();

  fs.mkdirSync(screenshotsDir, { recursive: true });

  const entries = [];
  const consoleMessages = [];

  async function capture(page, file, title, details) {
    const bodyText = (await page.textContent('body')) || '';
    if (personalFixtureValue && bodyText.includes(personalFixtureValue)) {
      throw new Error('The personal-data fixture value is visible on the page; refusing to capture.');
    }
    const filePath = path.join(screenshotsDir, file);
    await page.screenshot({ path: filePath, fullPage: true });
    entries.push({
      file: `docs/screenshots/subtask-4/${file}`,
      title,
      pageUrl: page.url(),
      ...details,
      pngBytes: fs.statSync(filePath).size,
      capturedAt: new Date().toISOString(),
    });
    console.log(`Captured ${file} — ${title}`);
  }

  // ---- Route A (Task 2 automatic refresh console) ----
  const db = await startEphemeralDatabase(task2Dir);
  let task2Server = null;
  let browser = null;
  try {
    const app = task2.createApp({
      pool: db.pool,
      config: { syntheticDays: 30 },
      logger: silentLogger,
    });
    task2Server = await new Promise((resolve, reject) => {
      const instance = http.createServer(app);
      instance.once('error', reject);
      instance.listen(0, '127.0.0.1', () => resolve(instance));
    });
    const origin = `http://127.0.0.1:${task2Server.address().port}`;

    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
    await context.route('**/favicon.ico', (route) => route.fulfill({ status: 204, body: '' }));
    const page = await context.newPage();
    page.on('console', (message) => {
      if (message.type() === 'error') consoleMessages.push(message.text());
    });
    page.on('pageerror', (error) => consoleMessages.push(String(error)));

    await page.goto(origin, { waitUntil: 'networkidle' });
    const bannerText = ((await page.textContent('body')) || '').replace(/\s+/g, ' ').trim().slice(0, 420);
    await capture(page, '01-refresh-console-before.png', 'Task 2 refresh console before any action: synthetic sample banner and pending-authorization pills', {
      route: 'GET console page (Task 2)',
      responseStatus: (await page.textContent('#response-status')) || '',
      bannerSnippet: bannerText,
    });

    await page.click('[data-testid="run-refresh"]');
    await page.waitForFunction(
      () => document.getElementById('response-status')?.textContent === '200',
      { timeout: 20000 }
    );
    await page.waitForFunction(
      () => (document.getElementById('response-json')?.textContent || '').includes('"inserted": 30'),
      { timeout: 20000 }
    );
    const status = ((await page.textContent('#response-status')) || '').trim();
    const responseText = ((await page.textContent('#response-json')) || '').replace(/\s+/g, ' ').trim();
    if (!responseText.includes('"refreshRunId": 1') || !responseText.includes('SYNTHETIC DATASET.')) {
      throw new Error('The first refresh response in the console did not show run 1 and the SYNTHETIC DATASET. label.');
    }
    await capture(
      page,
      '02-refresh-first-run-200.png',
      'First refresh from the guide (Run refresh 30 days): HTTP 200, SUCCESS, 30 received, 30 inserted, run 1, SYNTHETIC DATASET.',
      {
        route: 'POST /api/refresh/website-sessions body {}',
        responseStatus: status,
        responseSnippet: responseText.slice(0, 360),
        showsFirstRun: responseText.includes('"refreshRunId": 1'),
        showsSyntheticLabel: responseText.includes('SYNTHETIC DATASET.'),
        showsPendingAuthorization: responseText.includes('PENDING_AUTHORIZATION'),
      }
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (task2Server) {
      await new Promise((resolve) => task2Server.close(resolve));
    }
    await db.cleanup();
  }

  // ---- Route B (Task 3 manual upload console + dashboard) ----
  let task3Server = null;
  browser = null;
  try {
    task3Server = await startServer({ host: '127.0.0.1', port: 0, store: createManualImportStore() });
    const origin = task3Server.url;

    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (message) => {
      if (message.type() === 'error') consoleMessages.push(message.text());
    });
    page.on('pageerror', (error) => consoleMessages.push(String(error)));

    async function waitForText(selector, expectedText, timeout = 20000) {
      await page.waitForFunction(
        ({ sel, expected }) => (document.querySelector(sel)?.textContent || '').includes(expected),
        { sel: selector, expected: expectedText },
        { timeout }
      );
    }

    await page.goto(origin, { waitUntil: 'networkidle' });
    await page.click('#sampleBtn');
    await waitForText('#resultTitle', 'Manual upload accepted');
    await page.waitForFunction(
      () => document.querySelectorAll('#historyBody tr').length === 1,
      { timeout: 20000 }
    );
    await waitForText('#recordsCount', '5 records');
    const acceptedMeta = ((await page.textContent('#resultMeta')) || '').replace(/\s+/g, ' ').trim();
    await capture(
      page,
      '03-manual-upload-accepted.png',
      'Manual upload console after the guide sample upload: accepted, batch MIMP-0001, 5 rows stored, MANUAL / SIMULATED / NOT CONNECTED',
      {
        route: 'POST /api/manual-imports/flodesk-email-open-rate · SIMULATED sample',
        resultTitle: ((await page.textContent('#resultTitle')) || '').trim(),
        resultMeta: acceptedMeta.slice(0, 360),
        formHint: ((await page.textContent('#formHint')) || '').trim(),
        recordsCount: ((await page.textContent('#recordsCount')) || '').trim(),
        historyRows: await page.locator('#historyBody tr').count(),
        showsMimp0001: acceptedMeta.includes('MIMP-0001'),
        showsSimulated: acceptedMeta.includes('SIMULATED'),
        showsNotConnected: /not connected/i.test(acceptedMeta),
      }
    );

    await page.setInputFiles('#fileInput', CHANGED_FIXTURE);
    await waitForText('#selectedFileName', 'changed-column-open-rate.csv');
    await page.click('#uploadBtn');
    await waitForText('#resultTitle', 'Manual upload rejected');
    await waitForText('#resultErrorList', 'UNEXPECTED_COLUMN');
    await waitForText('#resultErrorList', 'MISSING_COLUMN');
    await waitForText('#resultErrorList', 'Fix:');
    await page.waitForFunction(
      () => document.querySelectorAll('#historyBody tr').length === 2,
      { timeout: 20000 }
    );
    const rejectedMeta = ((await page.textContent('#resultMeta')) || '').replace(/\s+/g, ' ').trim();
    const errorList = ((await page.textContent('#resultErrorList')) || '').replace(/\s+/g, ' ').trim();
    await capture(
      page,
      '04-column-change-rejected.png',
      'Changed-column file rejected using the guide exercise: UNEXPECTED_COLUMN and MISSING_COLUMN with Fix hints; reporting period 2026-11 and data label SIMULATED kept; stored rows stay 5',
      {
        route: 'POST /api/manual-imports/flodesk-email-open-rate · changed-column-open-rate.csv',
        resultTitle: ((await page.textContent('#resultTitle')) || '').trim(),
        resultMeta: rejectedMeta.slice(0, 320),
        errorList: errorList.slice(0, 520),
        formHint: ((await page.textContent('#formHint')) || '').trim(),
        recordsCount: ((await page.textContent('#recordsCount')) || '').trim(),
        historyRows: await page.locator('#historyBody tr').count(),
        showsReportingPeriod: rejectedMeta.includes('2026-11'),
        showsDataLabelSimulated: rejectedMeta.includes('SIMULATED'),
      }
    );

    await page.goto(`${origin}/dashboard`, { waitUntil: 'networkidle' });
    await waitForText('#displayValue', '39.82%');
    const displayValue = ((await page.textContent('#displayValue')) || '').trim();
    const refreshFact = ((await page.textContent('#refreshFact')) || '').trim();
    const liveFact = ((await page.textContent('#liveFact')) || '').trim();
    await capture(
      page,
      '05-dashboard-after-upload.png',
      'Dashboard verification view after the upload: Email Open Rate 39.82% MATCHES INPUT, MANUAL REFRESH (manual only), LIVE FLODESK: NOT CONNECTED',
      {
        route: 'GET /dashboard?reportingPeriod=2026-11',
        displayValue,
        refreshFact,
        liveFact,
      }
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (task3Server) {
      await new Promise((resolve) => task3Server.server.close(resolve));
    }
  }

  const unexpectedConsoleMessages = consoleMessages.filter((message) => !/status of 422/.test(message));
  if (unexpectedConsoleMessages.length) {
    throw new Error(`Unexpected browser console errors: ${unexpectedConsoleMessages.join(' | ')}`);
  }

  const log = {
    task: 'Milestone 2 Task 5 Subtask 4 (TS2565) — handover guide trial screenshots',
    browser: 'Chrome via Playwright channel "chrome" (headless)',
    viewport: { width: 1440, height: 1024 },
    dataMode:
      'Task 2: synthetic GA4-style sample only (SYNTHETIC DATASET., live GA4 PENDING_AUTHORIZATION). Task 3: SIMULATED Flodesk Email Open Rate sample only (SIMULATED, live Flodesk NOT_CONNECTED).',
    consoleErrors: consoleMessages,
    consoleErrorsNote:
      'The single browser-logged error is the deliberate HTTP 422 changed-column rejection used as the guide exercise; no script errors occurred.',
    screenshots: entries,
    capturedAt: new Date().toISOString(),
  };
  fs.writeFileSync(logPath, `${JSON.stringify(log, null, 2)}\n`, 'utf8');

  const readmeLines = [
    '# Task 5 Subtask 4 — Handover guide trial screenshots',
    '',
    'Real Chrome screenshots of the two routes in the final handover guide (v1.1), captured on throwaway local instances with sample data only:',
    '',
    '- **Route A (Task 2):** the automatic refresh console before any action and after the documented first refresh with the bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`).',
    '- **Route B (Task 3):** the manual upload console after uploading the bundled **SIMULATED** Flodesk Email Open Rate sample (`MIMP-0001`, 5 stored rows), after the documented changed-column rejection exercise (reporting period `2026-11`, data label `SIMULATED`, stored rows still 5), and the dashboard view (`39.82%`, `MANUAL REFRESH`, `LIVE FLODESK: NOT CONNECTED`).',
    '',
    'Captured by `coding/capture-handover-screenshots.js` (`npm run screenshots:handover`). The capture log is',
    '`coding/handover-screenshot-log.json`. No credentials, connection strings, host:port values, or donor/subscriber personal values appear in these images.',
    '',
    '| # | File | What it shows | Status / result |',
    '| - | ---- | ------------- | --------------- |',
  ];
  entries.forEach((entry, index) => {
    const shown = entry.responseStatus || entry.resultTitle || entry.displayValue || '—';
    readmeLines.push(`| ${index + 1} | \`${path.basename(entry.file)}\` | ${entry.title} | ${shown} |`);
  });
  readmeLines.push('');
  readmeLines.push(
    'Open each PNG at full size to read the response and result panels. Screenshot 02 corresponds to the first-refresh step in Guide Section 5.3; screenshots 03 and 04 correspond to the sample upload and changed-column exercise in Guide Sections 6.3 and 6.6; screenshot 05 corresponds to the dashboard check in Guide Section 6.3.'
  );
  readmeLines.push('');
  fs.writeFileSync(readmePath, `${readmeLines.join('\n')}`, 'utf8');

  console.log(`Log written to ${logPath}`);
  console.log(`README written to ${readmePath}`);
}

main().catch((error) => {
  console.error(`Handover screenshot capture failed: ${error && error.stack ? error.stack : error}`);
  process.exitCode = 1;
});
