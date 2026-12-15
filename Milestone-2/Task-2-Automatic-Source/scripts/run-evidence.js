'use strict';

/**
 * Produces the evidence screenshots from real execution:
 *  - real PostgreSQL 18 process (embedded, localhost, temporary data directory)
 *  - the actual Express app and its real HTTP endpoints
 *  - Chrome via Playwright clicking the actual test console buttons
 *
 * Nothing is mocked for the screenshots. The database is genuinely stopped
 * before the final failure screenshots are taken.
 */

const fs = require('fs');
const crypto = require('crypto');
const net = require('net');
const os = require('os');
const path = require('path');
const EmbeddedPostgres = require('embedded-postgres').default;
const { Pool } = require('pg');
const { chromium } = require('playwright');

const { createApp } = require('../backend/src/app');
const { createSyntheticSource } = require('../backend/src/services/syntheticGa4Source');
const { createLogger } = require('../backend/src/utils/logger');
const { SOURCE_LABEL } = require('../backend/src/config/source');

const SCHEMA_SQL = fs.readFileSync(path.resolve(__dirname, '../database/schema.sql'), 'utf8');
const SCREENSHOTS_DIR = path.resolve(__dirname, '../screenshots');
const DB_NAME = 'asip_evidence';

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function main() {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const DB_PASSWORD = crypto.randomBytes(24).toString('hex');
  const databaseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asip-evidence-pg-'));
  const databasePort = await getFreePort();
  const apiPort = await getFreePort();

  const postgres = new EmbeddedPostgres({
    databaseDir,
    port: databasePort,
    user: 'postgres',
    password: DB_PASSWORD,
    persistent: false,
    postgresFlags: ['-c', 'io_method=sync'],
    onLog: () => {},
    onError: () => {},
  });

  let pool;
  let server;
  let browser;
  let postgresRunning = false;
  const apiLog = [];

  try {
    console.log('[evidence] Starting local PostgreSQL 18...');
    await postgres.initialise();
    await postgres.start();
    postgresRunning = true;
    await postgres.createDatabase(DB_NAME);

    const databaseUrl = `postgresql://postgres:${DB_PASSWORD}@127.0.0.1:${databasePort}/${DB_NAME}`;
    pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 2500, max: 5 });
    pool.on('error', (error) => {
      console.log(`[evidence] idle database client ended: ${error.code || 'UNKNOWN'}`);
    });
    await pool.query(SCHEMA_SQL);

    const config = {
      nodeEnv: 'evidence',
      port: apiPort,
      databaseUrl,
      pgSsl: false,
      connectionTimeoutMs: 2500,
      syntheticDays: 30,
    };

    const logger = createLogger();
    const app = createApp({
      pool,
      config,
      logger,
      source: createSyntheticSource({ defaultDays: 30 }),
    });

    server = await new Promise((resolve, reject) => {
      const instance = app.listen(apiPort, '127.0.0.1', () => resolve(instance));
      instance.on('error', reject);
    });

    console.log(`[evidence] API listening on http://127.0.0.1:${apiPort}`);
    console.log(`[evidence] ${SOURCE_LABEL}`);

    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1020 },
      deviceScaleFactor: 1,
    });

    page.on('response', async (response) => {
      if (!response.url().includes('/api/')) return;
      try {
        const body = await response.json();
        apiLog.push({
          method: response.request().method(),
          url: new URL(response.url()).pathname + new URL(response.url()).search,
          status: response.status(),
          body,
        });
      } catch {
        // Non-JSON responses are not part of this API.
      }
    });

    async function capture(testId, expectedStatus, filename) {
      await page.evaluate(() => {
        document.getElementById('response-status').textContent = 'idle';
      });
      await page.click(`[data-testid="${testId}"]`);
      await page.waitForFunction(
        (status) => {
          const element = document.getElementById('response-status');
          return element && element.textContent.trim() === String(status);
        },
        expectedStatus,
        { timeout: 30000 }
      );
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, filename) });
      console.log(`[evidence] captured ${filename} (HTTP ${expectedStatus})`);
    }

    await page.goto(`http://127.0.0.1:${apiPort}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01-test-console-synthetic-banner.png') });
    console.log('[evidence] captured 01-test-console-synthetic-banner.png');

    await capture('run-refresh', 200, '02-refresh-success-inserted.png');
    await capture('run-refresh-again', 200, '03-repeated-refresh-updated.png');
    await capture('load-sessions', 200, '04-stored-website-sessions.png');
    await capture('invalid-date', 422, '05-validation-invalid-date.png');
    await capture('negative-sessions', 422, '06-validation-negative-sessions.png');
    await capture('missing-input', 422, '07-validation-missing-input.png');
    await capture('load-runs', 200, '08-refresh-runs-history.png');
    await capture('health', 200, '09-health-database-up.png');

    console.log('[evidence] Stopping PostgreSQL to capture a real 503 response...');
    await postgres.stop();
    postgresRunning = false;

    await capture('run-refresh', 503, '10-database-unavailable-refresh.png');
    await capture('health', 503, '11-health-database-down.png');

    const manifest = {
      generatedAt: new Date().toISOString(),
      note: 'Captured from real local execution using the synthetic dataset.',
      sourceLabel: SOURCE_LABEL,
      screenshots: fs
        .readdirSync(SCREENSHOTS_DIR)
        .filter((file) => file.endsWith('.png'))
        .sort(),
      apiLog,
    };

    fs.writeFileSync(
      path.join(SCREENSHOTS_DIR, 'evidence-api-log.json'),
      JSON.stringify(manifest, null, 2),
      'utf8'
    );
    console.log('[evidence] wrote screenshots/evidence-api-log.json');
    console.log('[evidence] Done.');
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) {
      await new Promise((resolve) => server.close(() => resolve()));
    }
    if (pool) {
      await Promise.race([pool.end().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
    }
    if (postgresRunning) {
      await postgres.stop().catch(() => {});
    }
    fs.rmSync(databaseDir, { recursive: true, force: true });
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`[evidence] Failed: ${error.stack || error.message}`);
    process.exit(1);
  });
