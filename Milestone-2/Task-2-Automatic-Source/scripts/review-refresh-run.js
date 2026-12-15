'use strict';

/**
 * Self-contained review run for Milestone 2 Task 2 Subtask 3.
 * Starts a real temporary PostgreSQL 18 cluster, applies database/schema.sql,
 * boots the actual Express app, performs two real HTTP refreshes, and reads
 * the saved rows and audit trail. No mocks and no credential values printed.
 */

const fs = require('fs');
const crypto = require('crypto');
const net = require('net');
const os = require('os');
const path = require('path');
const EmbeddedPostgres = require('embedded-postgres').default;
const { Pool } = require('pg');

const { createApp } = require('../backend/src/app');
const { createSyntheticSource } = require('../backend/src/services/syntheticGa4Source');
const { createLogger } = require('../backend/src/utils/logger');
const { SOURCE_LABEL, LIVE_INTEGRATION_STATUS } = require('../backend/src/config/source');

const SCHEMA_SQL = fs.readFileSync(path.resolve(__dirname, '../database/schema.sql'), 'utf8');
const DB_NAME = 'asip_review_run';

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

function printJson(label, value) {
  console.log(`\n--- ${label} ---`);
  console.log(JSON.stringify(value, null, 2));
}

async function requestJson(baseUrl, method, requestPath, body) {
  const response = await fetch(`${baseUrl}${requestPath}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await response.json();
  return { status: response.status, body: json };
}

async function main() {
  const startedAt = new Date().toISOString();
  const dbPassword = crypto.randomBytes(24).toString('hex');
  const databaseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asip-review-pg-'));
  const databasePort = await getFreePort();
  const apiPort = await getFreePort();

  const postgres = new EmbeddedPostgres({
    databaseDir,
    port: databasePort,
    user: 'postgres',
    password: dbPassword,
    persistent: false,
    postgresFlags: ['-c', 'io_method=sync'],
    onLog: () => {},
    onError: () => {},
  });

  let pool;
  let server;
  let postgresRunning = false;

  try {
    console.log('=== CWS ASIP — Milestone 2 Task 2 — Reviewable Refresh Run ===');
    console.log(`Command: npm run review:run`);
    console.log(`Started: ${startedAt}`);
    console.log(`Source label: ${SOURCE_LABEL}`);
    console.log(`GA4 live integration: ${LIVE_INTEGRATION_STATUS} — NOT CONNECTED`);
    console.log('Database: temporary local PostgreSQL 18 cluster (ephemeral); no external database used');
    console.log('Implementation exercised:');
    console.log('  backend/src/services/syntheticGa4Source.js  -> createSyntheticSource().resolveRecords()');
    console.log('  backend/src/validators/sessionsValidator.js -> validateSessionRecords()');
    console.log('  backend/src/services/refreshService.js      -> executeRefresh()');
    console.log('  backend/src/services/websiteSessionsRepository.js -> createRefreshRun(), upsertWebsiteSessions()');
    console.log('  backend/src/controllers/refresh.controller.js -> POST handler + read handlers');
    console.log('  backend/src/routes/refresh.routes.js        -> /api/refresh/website-sessions, /api/website-sessions, /api/refresh/runs');
    console.log('  backend/src/app.js                          -> createApp()');
    console.log('  database/schema.sql                         -> analytics.website_sessions, analytics.refresh_runs');

    await postgres.initialise();
    await postgres.start();
    postgresRunning = true;
    await postgres.createDatabase(DB_NAME);

    const databaseUrl = `postgresql://postgres:${dbPassword}@127.0.0.1:${databasePort}/${DB_NAME}`;
    pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 3000, max: 5 });
    pool.on('error', () => {});
    await pool.query(SCHEMA_SQL);

    const config = {
      nodeEnv: 'review',
      port: apiPort,
      databaseUrl,
      pgSsl: false,
      connectionTimeoutMs: 3000,
      syntheticDays: 30,
    };

    const app = createApp({
      pool,
      config,
      logger: createLogger({ silent: true }),
      source: createSyntheticSource({ defaultDays: 30 }),
    });

    server = await new Promise((resolve, reject) => {
      const instance = app.listen(apiPort, '127.0.0.1', () => resolve(instance));
      instance.on('error', reject);
    });

    const baseUrl = `http://127.0.0.1:${apiPort}`;

    const firstRefresh = await requestJson(baseUrl, 'POST', '/api/refresh/website-sessions', {});
    console.log(`\nHTTP ${firstRefresh.status} POST /api/refresh/website-sessions (first refresh, body {})`);
    printJson('First refresh response', firstRefresh.body);

    const repeatedRefresh = await requestJson(baseUrl, 'POST', '/api/refresh/website-sessions', {});
    console.log(`\nHTTP ${repeatedRefresh.status} POST /api/refresh/website-sessions (repeated refresh, body {})`);
    printJson('Repeated refresh response', repeatedRefresh.body);

    const storedRead = await requestJson(baseUrl, 'GET', '/api/website-sessions?limit=3');
    console.log(`\nHTTP ${storedRead.status} GET /api/website-sessions?limit=3`);
    printJson('Stored sessions returned by read API', storedRead.body);

    const runsRead = await requestJson(baseUrl, 'GET', '/api/refresh/runs?limit=5');
    console.log(`\nHTTP ${runsRead.status} GET /api/refresh/runs?limit=5`);
    printJson('Refresh runs returned by audit API', runsRead.body);

    const summaryResult = await pool.query(
      `SELECT COUNT(*)::int AS stored_rows,
              COUNT(DISTINCT reporting_date)::int AS distinct_dates,
              COUNT(*) FILTER (WHERE data_mode = 'SYNTHETIC')::int AS synthetic_rows,
              COUNT(*) FILTER (WHERE source_label = 'SYNTHETIC DATASET.')::int AS labelled_rows,
              TO_CHAR(MIN(reporting_date), 'YYYY-MM-DD') AS first_date,
              TO_CHAR(MAX(reporting_date), 'YYYY-MM-DD') AS last_date,
              MIN(sessions)::int AS min_sessions,
              MAX(sessions)::int AS max_sessions,
              COUNT(DISTINCT last_refresh_run_id)::int AS distinct_last_refresh_runs
         FROM analytics.website_sessions`
    );
    printJson('Saved result summary (SQL analytics.website_sessions)', summaryResult.rows[0]);

    const savedRowsResult = await pool.query(
      `SELECT TO_CHAR(reporting_date, 'YYYY-MM-DD') AS reporting_date,
              sessions,
              source_system,
              data_mode,
              source_label,
              refreshed_at,
              last_refresh_run_id::text AS last_refresh_run_id,
              created_at,
              updated_at
         FROM analytics.website_sessions
        ORDER BY reporting_date DESC
        LIMIT 3`
    );
    printJson('Saved rows (SQL analytics.website_sessions, latest 3)', savedRowsResult.rows);

    const auditResult = await pool.query(
      `SELECT id, status, input_mode, records_received, records_inserted,
              records_updated, records_rejected, refresh_timestamp, completed_at
         FROM analytics.refresh_runs
        ORDER BY id`
    );
    printJson('Saved audit rows (SQL analytics.refresh_runs)', auditResult.rows);

    const summary = summaryResult.rows[0];
    const checks = [
      ['first refresh inserted 30 rows', firstRefresh.status === 200 && firstRefresh.body.summary.inserted === 30 && firstRefresh.body.summary.updated === 0],
      ['repeated refresh updated 30 rows with no duplicates', repeatedRefresh.status === 200 && repeatedRefresh.body.summary.inserted === 0 && repeatedRefresh.body.summary.updated === 30],
      ['saved 30 rows for 30 distinct dates', summary.stored_rows === 30 && summary.distinct_dates === 30],
      ['all saved rows carry SYNTHETIC label and GA4 source system', summary.synthetic_rows === 30 && summary.labelled_rows === 30 && savedRowsResult.rows.every((row) => row.source_system === 'GA4' && row.data_mode === 'SYNTHETIC' && row.source_label === 'SYNTHETIC DATASET.')],
      ['all saved rows linked to repeated refresh run', summary.distinct_last_refresh_runs === 1 && savedRowsResult.rows.every((row) => Number(row.last_refresh_run_id) === Number(repeatedRefresh.body.refreshRunId))],
      ['live integration remains pending authorization', firstRefresh.body.liveIntegrationStatus === 'PENDING_AUTHORIZATION'],
    ];

    let failed = 0;
    console.log('\n--- Review checks ---');
    for (const [name, passed] of checks) {
      if (!passed) failed += 1;
      console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`);
    }
    console.log(`\nResult: ${checks.length - failed}/${checks.length} checks passed.`);
    console.log(`Finished: ${new Date().toISOString()}`);

    if (failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (pool) {
      try {
        await pool.end();
      } catch {
        // Pool cleanup is best effort.
      }
    }
    if (postgresRunning) {
      try {
        await postgres.stop();
      } catch {
        // Embedded PostgreSQL cleanup is best effort.
      }
    }
    fs.rmSync(databaseDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error('Review run failed:', error && error.message ? error.message : error);
  process.exit(1);
});
