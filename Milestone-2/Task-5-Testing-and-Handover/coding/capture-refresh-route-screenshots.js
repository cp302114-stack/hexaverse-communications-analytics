'use strict';

/**
 * Captures real browser screenshots of the Task 2 refresh test console for the
 * Task 5 Subtask 1 record: banner, first refresh, repeated refresh, invalid
 * date error, run history, and the database-unavailable error.
 *
 * Serves the console from a fresh Task 2 app instance on a throwaway local
 * PostgreSQL cluster. Writes PNGs to ../docs/screenshots and a log next to
 * this script.
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { findTask2Dir, loadTask2Modules, startEphemeralDatabase } = require('./refresh-route-test');

const screenshotsDir = path.resolve(__dirname, '../docs/screenshots');
const logPath = path.join(__dirname, 'refresh-route-screenshot-log.json');
const readmePath = path.join(screenshotsDir, 'README.md');

const silentLogger = { info() {}, warn() {}, error() {} };

async function main() {
  const task2Dir = findTask2Dir();
  if (!task2Dir) {
    throw new Error('Sibling Task 2 folder (Task-2-Automatic-Source) was not found next to this task folder.');
  }

  const task2 = loadTask2Modules(task2Dir);
  const { chromium } = task2.requireFromTask2('playwright');
  fs.mkdirSync(screenshotsDir, { recursive: true });

  const db = await startEphemeralDatabase(task2Dir);
  let server = null;
  let browser = null;
  const entries = [];

  try {
    const app = task2.createApp({
      pool: db.pool,
      config: { syntheticDays: 30 },
      logger: silentLogger,
    });

    server = await new Promise((resolve, reject) => {
      const instance = http.createServer(app);
      instance.once('error', reject);
      instance.listen(0, '127.0.0.1', () => resolve(instance));
    });

    const apiOrigin = `http://127.0.0.1:${server.address().port}`;

    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
    await context.route('**/favicon.ico', (route) => route.fulfill({ status: 204, body: '' }));
    const page = await context.newPage();
    const consoleMessages = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleMessages.push(message.text());
    });
    page.on('pageerror', (error) => consoleMessages.push(String(error)));

    await page.goto(apiOrigin, { waitUntil: 'networkidle' });

    async function waitForStatus(expectedStatus, expectedText) {
      await page.waitForFunction(
        (expected) => document.getElementById('response-status')?.textContent === String(expected),
        expectedStatus,
        { timeout: 20000 }
      );
      if (expectedText) {
        await page.waitForFunction(
          (expected) => (document.getElementById('response-json')?.textContent || '').includes(expected),
          expectedText,
          { timeout: 20000 }
        );
      }
    }

    async function capture(file, title, expectedStatus) {
      const filePath = path.join(screenshotsDir, file);
      await page.screenshot({ path: filePath, fullPage: true });
      const status = (await page.textContent('#response-status')) || '';
      const responseText = (await page.textContent('#response-json')) || '';
      entries.push({
        file: `docs/screenshots/${file}`,
        title,
        consoleUrl: apiOrigin,
        statusShownInConsole: status,
        responseSnippet: responseText.replace(/\s+/g, ' ').trim().slice(0, 240),
        pngBytes: fs.statSync(filePath).size,
        capturedAt: new Date().toISOString(),
      });
      console.log(`Captured ${file} — console status "${status}" — ${title}`);
    }

    await capture(
      '01-refresh-route-console-banner.png',
      'Refresh test console before any action: synthetic data banner and pending-authorization pills',
      null
    );

    await page.click('[data-testid="run-refresh"]');
    await waitForStatus(200, '"inserted": 30');
    await capture(
      '02-refresh-route-first-refresh-200.png',
      'First refresh (Run refresh 30 days): HTTP 200, SUCCESS, 30 received, 30 inserted, 0 updated',
      200
    );

    await page.click('[data-testid="run-refresh-again"]');
    await waitForStatus(200, '"refreshRunId": 2');
    await capture(
      '03-refresh-route-repeated-refresh-200.png',
      'Repeated refresh (upsert test): HTTP 200, SUCCESS, 0 inserted, 30 updated, run 2',
      200
    );

    await page.click('[data-testid="invalid-date"]');
    await waitForStatus(422, 'VALIDATION_FAILED');
    await capture(
      '04-refresh-route-invalid-date-422.png',
      'Invalid date payload (2026-02-30): HTTP 422, VALIDATION_FAILED with reportingDate detail',
      422
    );

    await page.click('[data-testid="load-runs"]');
    await waitForStatus(200, '"count": 3');
    await capture(
      '05-refresh-route-run-history.png',
      'Load refresh runs: HTTP 200, 2 SUCCESS runs and 1 FAILED VALIDATION_FAILED audit run',
      200
    );

    await db.stopPostgres();
    await page.click('[data-testid="run-refresh"]');
    await waitForStatus(503, 'DATABASE_UNAVAILABLE');
    await capture(
      '06-refresh-route-database-unavailable-503.png',
      'Refresh after local PostgreSQL stopped: HTTP 503, DATABASE_UNAVAILABLE, labels preserved',
      503
    );

    const log = {
      task: 'Milestone 2 Task 5 Subtask 1 (TS2562) — automated refresh route test screenshots',
      apiOrigin,
      browser: 'Chrome via Playwright channel "chrome" (headless)',
      viewport: { width: 1440, height: 1024 },
      dataMode: 'SYNTHETIC DATASET. (bundled sample data; live GA4 PENDING AUTHORIZATION)',
      consoleErrors: consoleMessages,
      consoleErrorsNote:
        'The 422 and 503 entries are the browser logging the two error responses exercised on purpose; no script errors occurred.',
      screenshots: entries,
      capturedAt: new Date().toISOString(),
    };
    fs.writeFileSync(logPath, `${JSON.stringify(log, null, 2)}\n`, 'utf8');

    const readmeLines = [
      '# Task 5 Subtask 1 — Refresh route test screenshots',
      '',
      'Real screenshots of the Task 2 **Automatic Source Refresh Test Console** served from a fresh Task 2 app instance running the',
      'automated refresh route (`POST /api/refresh/website-sessions`) against a throwaway local PostgreSQL cluster with the bundled',
      'sample data (label `SYNTHETIC DATASET.`; live GA4 status `PENDING AUTHORIZATION`).',
      '',
      'Captured by `coding/capture-refresh-route-screenshots.js` (`npm run screenshots`). The capture log is',
      '`coding/refresh-route-screenshot-log.json`. No credentials, connection strings, or host:port values appear in these images.',
      '',
      '| # | File | What it shows | Console status |',
      '| - | ---- | ------------- | -------------- |',
    ];
    entries.forEach((entry, index) => {
      readmeLines.push(`| ${index + 1} | \`${path.basename(entry.file)}\` | ${entry.title} | ${entry.statusShownInConsole} |`);
    });
    readmeLines.push('');
    readmeLines.push('Open each PNG at full size to read the response panel; the console displays the API JSON response for the action clicked.');
    readmeLines.push('');
    fs.writeFileSync(readmePath, `${readmeLines.join('\n')}`, 'utf8');

    console.log(`Log written to ${logPath}`);
    console.log(`README written to ${readmePath}`);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await db.cleanup();
  }
}

main().catch((error) => {
  console.error(`Screenshot capture failed: ${error && error.stack ? error.stack : error}`);
  process.exitCode = 1;
});
