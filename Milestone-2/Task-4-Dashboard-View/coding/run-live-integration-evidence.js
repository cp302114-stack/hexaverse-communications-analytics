'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const connectors = require('./dashboard-connectors');
const { startDashboardServer } = require('./dashboard-server');

const lines = [];
let passed = 0;
let failed = 0;

function info(text) {
  lines.push(`   ${text}`);
}

function check(condition, label) {
  if (condition) {
    passed += 1;
    lines.push(`PASS  ${label}`);
  } else {
    failed += 1;
    lines.push(`FAIL  ${label}`);
  }
}

function findSiblingDir(candidates) {
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function closeHttpServer(server) {
  if (!server) return Promise.resolve();
  if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  return new Promise((resolve) => server.close(() => resolve()));
}

async function main() {
  lines.push('Task 4 Subtask 3 — live integration evidence with real Task 2 and Task 3 services');
  lines.push(`Captured at: ${new Date().toISOString()}`);
  lines.push(`Node version: ${process.version}`);
  lines.push(`Base screen task: ${connectors.SCREEN_TASK_REF} · Source/refresh task: TS2558`);
  lines.push('');

  const task2Dir = findSiblingDir([
    path.resolve(__dirname, '../../../TASK_2/Task-2-Automatic-Source'),
    path.resolve(__dirname, '../../Task-2-Automatic-Source'),
  ]);
  const task3Dir = findSiblingDir([
    path.resolve(__dirname, '../../../TASK_3/Task-3-Manual-Import'),
    path.resolve(__dirname, '../../Task-3-Manual-Import'),
  ]);

  if (!task2Dir || !task3Dir) {
    lines.push('SKIPPED: sibling Task 2 / Task 3 folders were not found next to this task folder.');
    console.log(lines.join('\n'));
    return;
  }

  let task2Modules;
  try {
    task2Modules = {
      startTestDatabase: require(path.join(task2Dir, 'tests/helpers/testDb.js')).startTestDatabase,
      createApp: require(path.join(task2Dir, 'backend/src/app.js')).createApp,
    };
  } catch (error) {
    lines.push(`SKIPPED: Task 2 local test dependencies are not installed (${error.code || error.message}).`);
    console.log(lines.join('\n'));
    return;
  }

  let task3Modules;
  try {
    task3Modules = require(path.join(task3Dir, 'coding/manual-upload-server.js'));
  } catch (error) {
    lines.push(`SKIPPED: Task 3 manual upload server could not be loaded (${error.code || error.message}).`);
    console.log(lines.join('\n'));
    return;
  }

  let db = null;
  let task2Server = null;
  let task3 = null;
  let dashboard = null;

  try {
    lines.push('1. Real Task 2 automatic refresh API (Express + throwaway local PostgreSQL 18)');
    db = await task2Modules.startTestDatabase();
    const silentLogger = { info() {}, warn() {}, error() {} };
    const app = task2Modules.createApp({
      pool: db.pool,
      config: { syntheticDays: 30 },
      logger: silentLogger,
    });
    task2Server = await new Promise((resolve, reject) => {
      const server = http.createServer(app);
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => resolve(server));
    });
    const task2Url = `http://127.0.0.1:${task2Server.address().port}`;

    const snapshotPath = path.join(__dirname, 'data/website-sessions-2026-11-SYNTHETIC.csv');
    const { parseCsv } = require('./preview-data');
    const { records: csvRows } = parseCsv(fs.readFileSync(snapshotPath, 'utf8'));
    const refreshRes = await fetch(`${task2Url}/api/refresh/website-sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        records: csvRows.map((row) => ({
          reportingDate: row.reporting_date,
          sessions: Number(row.sessions),
        })),
      }),
    });
    const refreshBody = await refreshRes.json();
    info(`POST ${task2Url}/api/refresh/website-sessions -> HTTP ${refreshRes.status} · status ${refreshBody.status}`);
    info(`   inputMode: ${refreshBody.inputMode} · date range: ${refreshBody.dateRange && refreshBody.dateRange.from} to ${refreshBody.dateRange && refreshBody.dateRange.to}`);
    info(`   inserted: ${refreshBody.summary && refreshBody.summary.inserted} · updated: ${refreshBody.summary && refreshBody.summary.updated} · sourceLabel: ${refreshBody.sourceLabel}`);
    const storedRes = await fetch(`${task2Url}/api/website-sessions?limit=366`);
    const storedBody = await storedRes.json();
    info(`GET ${task2Url}/api/website-sessions?limit=366 -> HTTP ${storedRes.status} · count ${storedBody.count}`);
    check(
      refreshRes.status === 200 &&
        refreshBody.status === 'SUCCESS' &&
        refreshBody.sourceLabel === 'SYNTHETIC DATASET.' &&
        storedRes.status === 200 &&
        storedBody.count === 30,
      'Real Task 2 API refreshed and returned 30 stored November 2026 synthetic daily rows',
    );

    lines.push('');
    lines.push('2. Real Task 3 manual import server (in-memory store, real CSV upload route)');
    task3 = await task3Modules.startServer({ port: 0, host: '127.0.0.1' });
    const sampleCsv = fs.readFileSync(path.join(__dirname, 'data/flodesk-email-open-rate-2026-11-SIMULATED.csv'), 'utf8');
    const uploadRes = await fetch(`${task3.url}${task3Modules.UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        csvContent: sampleCsv,
        filename: 'flodesk-email-open-rate-2026-11-SIMULATED.csv',
      }),
    });
    const uploadBody = await uploadRes.json();
    info(`POST ${task3.url}${task3Modules.UPLOAD_ROUTE} -> HTTP ${uploadRes.status} · status ${uploadBody.status}`);
    info(`   importBatchId: ${uploadBody.importBatchId} · fileName: ${uploadBody.fileName} · reportingPeriod: ${uploadBody.reportingPeriod}`);
    info(`   received: ${uploadBody.summary && uploadBody.summary.received} · inserted: ${uploadBody.summary && uploadBody.summary.inserted} · dataLabel: ${uploadBody.dataLabel}`);
    const task3ApiRes = await fetch(`${task3.url}${task3Modules.DASHBOARD_API_ROUTE}?reportingPeriod=2026-11`);
    const task3ApiBody = await task3ApiRes.json();
    info(`GET ${task3.url}${task3Modules.DASHBOARD_API_ROUTE}?reportingPeriod=2026-11 -> HTTP ${task3ApiRes.status} · status ${task3ApiBody.status} · campaigns ${task3ApiBody.campaigns && task3ApiBody.campaigns.length}`);
    check(
      uploadRes.status >= 200 &&
        uploadRes.status < 300 &&
        uploadBody.status === 'SUCCESS' &&
        uploadBody.dataLabel === 'SIMULATED' &&
        task3ApiRes.status === 200 &&
        task3ApiBody.status === 'OK' &&
        task3ApiBody.campaigns.length === 5,
      'Real Task 3 manual upload route accepted the SIMULATED sample and served 5 campaigns from its dashboard API',
    );

    lines.push('');
    lines.push('3. Dashboard screen connected to the real local Task 2 and Task 3 services');
    dashboard = await startDashboardServer({
      host: '127.0.0.1',
      port: 0,
      connectorOptions: {
        task2BaseUrl: task2Url,
        task3BaseUrl: task3.url,
        timeoutMs: 3000,
      },
    });
    const dashRes = await fetch(`${dashboard.url}/api/dashboard`);
    const dashBody = await dashRes.json();
    const html = await (await fetch(`${dashboard.url}/dashboard`)).text();
    info(`GET ${dashboard.url}/api/dashboard -> HTTP ${dashRes.status}`);
    info(`D1: ${dashBody.connections.websiteSessions.badge} · sessions ${dashBody.websiteSessions.totals.sessions} · ${dashBody.websiteSessions.dataLabel} · ${dashBody.websiteSessions.liveStatusLabel}`);
    info(`   refresh type: ${dashBody.sourceRefresh.websiteSessions.refreshTypeLabel} (${dashBody.sourceRefresh.websiteSessions.refreshModeDisplay}) · source ${dashBody.sourceRefresh.websiteSessions.sourcePlatform} · last refreshed ${dashBody.sourceRefresh.websiteSessions.lastRefreshLabel}`);
    info(`D2: ${dashBody.connections.emailOpenRate.badge} · headline ${dashBody.emailOpenRate.totals.weightedOpenRateDisplay} · batch ${dashBody.connections.emailOpenRate.batch && dashBody.connections.emailOpenRate.batch.batchId} · ${dashBody.emailOpenRate.dataLabel} · ${dashBody.emailOpenRate.liveStatusLabel}`);
    info(`   refresh type: ${dashBody.sourceRefresh.emailOpenRate.refreshTypeLabel} (${dashBody.sourceRefresh.emailOpenRate.refreshModeDisplay}) · source ${dashBody.sourceRefresh.emailOpenRate.sourcePlatform} · last uploaded ${dashBody.sourceRefresh.emailOpenRate.lastRefreshLabel}`);
    check(
      dashBody.connections.websiteSessions.status === 'CONNECTED' &&
        dashBody.connections.websiteSessions.mode === 'AUTOMATIC_REFRESH_API' &&
        dashBody.websiteSessions.totals.sessions === 16381 &&
        dashBody.websiteSessions.totals.daysReported === 30,
      'Dashboard screen reads the real Task 2 API output: D1 CONNECTED, 16,381 sessions across 30 November days',
    );
    check(
      dashBody.connections.emailOpenRate.status === 'CONNECTED' &&
        dashBody.connections.emailOpenRate.mode === 'MANUAL_IMPORT_API' &&
        dashBody.emailOpenRate.totals.weightedOpenRateDisplay === '39.82%' &&
        /^MIMP-\d{4}$/.test(dashBody.connections.emailOpenRate.batch.batchId),
      'Dashboard screen reads the real Task 3 manual import API output: D2 CONNECTED, 39.82% and real import batch ID',
    );
    check(
      html.includes('CONNECTED · TASK 2 AUTOMATIC REFRESH API') &&
        html.includes('CONNECTED · TASK 3 MANUAL IMPORT API') &&
        html.includes('16,381') &&
        html.includes('39.82%') &&
        html.includes('SYNTHETIC DATASET.') &&
        html.includes('SIMULATED') &&
        html.includes('LIVE GA4: PENDING AUTHORIZATION') &&
        html.includes('LIVE FLODESK: NOT CONNECTED') &&
        !html.includes('FALLBACK ·'),
      'Rendered dashboard HTML shows both real connections, verified values, honest labels, and no fallback badges',
    );
    check(
      !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html) &&
        !/\b\d{10,}\b/.test(html) &&
        !html.includes('undefined') &&
        !html.includes('NaN'),
      'Live-connected rendered dashboard HTML contains no personal-data patterns or placeholder values',
    );
    check(
      dashBody.sourceRefreshTaskRef === 'TS2558' &&
        dashBody.sourceRefresh.websiteSessions.refreshModeDisplay === 'AUTOMATIC REFRESH' &&
        dashBody.sourceRefresh.websiteSessions.refreshTypeLabel === 'Automatic' &&
        dashBody.sourceRefresh.emailOpenRate.refreshModeDisplay === 'MANUAL UPLOAD' &&
        dashBody.sourceRefresh.emailOpenRate.refreshTypeLabel === 'Manual' &&
        html.includes('D1 · SOURCE &amp; REFRESH') &&
        html.includes('D2 · SOURCE &amp; REFRESH') &&
        html.includes('aria-label="Refresh type: Automatic"') &&
        html.includes('aria-label="Refresh type: Manual"') &&
        html.includes('Last uploaded') &&
        html.includes(dashBody.sourceRefresh.emailOpenRate.lastRefreshLabel) &&
        /MIMP-\d{4}/.test(dashBody.sourceRefresh.emailOpenRate.lastRefreshNote),
      'Live-connected screen labels each measure Automatic or Manual, with source, refresh type, and real refresh/upload timestamps',
    );

    lines.push('');
    lines.push('4. Result');
    info(`Checks passed: ${passed}/${passed + failed}`);
    info('Both upstream services were started locally for this run (Task 2 throwaway PostgreSQL cluster and Task 3 in-memory store); no live GA4 or Flodesk platform was contacted.');
  } finally {
    if (dashboard) await closeHttpServer(dashboard.server);
    if (task3 && task3.server) await closeHttpServer(task3.server);
    if (task2Server) await closeHttpServer(task2Server);
    if (db) {
      try {
        await db.stop();
      } catch {
        // Ignore cleanup errors so the evidence result is still reported.
      }
    }
  }

  console.log(lines.join('\n'));
  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Live integration evidence failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
