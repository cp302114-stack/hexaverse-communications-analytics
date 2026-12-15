'use strict';

/**
 * Subtask 4 — Test success and failure handling.
 * Runs the real app against a temporary PostgreSQL 18 cluster:
 *   1. successful refresh
 *   2. safe invalid-input failure (422)
 *   3. safe database-unavailable failure (503)
 * Prints observed results and checks that no credentials appear in responses.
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
const DB_NAME = 'asip_subtask4_test';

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

async function request(baseUrl, method, requestPath, body) {
  const response = await fetch(`${baseUrl}${requestPath}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: response.status, body: json, text };
}

async function main() {
  const startedAt = new Date().toISOString();
  const dbPassword = crypto.randomBytes(24).toString('hex');
  const databaseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asip-subtask4-pg-'));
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
    console.log('=== CWS ASIP — Milestone 2 Task 2 Subtask 4 — Success and Failure Test ===');
    console.log('Command: npm run test:subtask4');
    console.log(`Started: ${startedAt}`);
    console.log(`Source label: ${SOURCE_LABEL}`);
    console.log(`GA4 live integration: ${LIVE_INTEGRATION_STATUS} — NOT CONNECTED`);
    console.log('Database: temporary local PostgreSQL 18 cluster (ephemeral); no external or CWS database used');
    console.log('Credential check: runtime-generated synthetic test password; values are never printed');

    await postgres.initialise();
    await postgres.start();
    postgresRunning = true;
    await postgres.createDatabase(DB_NAME);

    const databaseUrl = `postgresql://postgres:${dbPassword}@127.0.0.1:${databasePort}/${DB_NAME}`;
    pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 2500, max: 5 });
    pool.on('error', () => {});
    await pool.query(SCHEMA_SQL);

    const config = {
      nodeEnv: 'subtask4-test',
      port: apiPort,
      databaseUrl,
      pgSsl: false,
      connectionTimeoutMs: 2500,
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
    const responsesToCheck = [];

    // -----------------------------------------------------------------
    // 1. SUCCESS TEST
    // -----------------------------------------------------------------
    const success = await request(baseUrl, 'POST', '/api/refresh/website-sessions', {});
    responsesToCheck.push({ name: 'success refresh', text: success.text });
    console.log(`\nHTTP ${success.status} POST /api/refresh/website-sessions (success test, body {})`);
    printJson('Success refresh response', success.body);

    const storedAfterSuccess = await pool.query(
      `SELECT COUNT(*)::int AS stored_rows,
              COUNT(DISTINCT reporting_date)::int AS distinct_dates,
              COUNT(*) FILTER (WHERE data_mode = 'SYNTHETIC')::int AS synthetic_rows,
              COUNT(*) FILTER (WHERE source_label = 'SYNTHETIC DATASET.')::int AS labelled_rows,
              TO_CHAR(MIN(reporting_date), 'YYYY-MM-DD') AS first_date,
              TO_CHAR(MAX(reporting_date), 'YYYY-MM-DD') AS last_date
         FROM analytics.website_sessions`
    );
    printJson('Stored result after success (SQL)', storedAfterSuccess.rows[0]);

    const sampleRow = await pool.query(
      `SELECT TO_CHAR(reporting_date, 'YYYY-MM-DD') AS reporting_date,
              sessions, source_system, data_mode, source_label, refreshed_at, last_refresh_run_id::text
         FROM analytics.website_sessions
        ORDER BY reporting_date DESC
        LIMIT 1`
    );
    printJson('Sample saved row (SQL)', sampleRow.rows[0]);

    // -----------------------------------------------------------------
    // 2. FAILURE TEST — INVALID INPUT (422)
    // -----------------------------------------------------------------
    const invalidPayload = { records: [{ reportingDate: '2026-02-30', sessions: 120 }] };
    const invalid = await request(baseUrl, 'POST', '/api/refresh/website-sessions', invalidPayload);
    responsesToCheck.push({ name: 'invalid input failure', text: invalid.text });
    console.log('\nHTTP request payload for invalid-input failure:');
    printJson('Invalid input payload', invalidPayload);
    console.log(`HTTP ${invalid.status} POST /api/refresh/website-sessions (failure test: invalid date)`);
    printJson('Invalid-input failure response', invalid.body);

    const storedAfterFailure = await pool.query(
      `SELECT COUNT(*)::int AS stored_rows,
              COUNT(DISTINCT reporting_date)::int AS distinct_dates
         FROM analytics.website_sessions`
    );
    printJson('Stored result after invalid input (SQL)', storedAfterFailure.rows[0]);

    const failedRun = await pool.query(
      `SELECT id, status, input_mode, records_received, records_rejected,
              error_code, error_message
         FROM analytics.refresh_runs
        ORDER BY id DESC
        LIMIT 1`
    );
    printJson('Failed audit row (SQL analytics.refresh_runs)', failedRun.rows[0]);

    // -----------------------------------------------------------------
    // 3. FAILURE TEST — DATABASE UNAVAILABLE (503)
    // -----------------------------------------------------------------
    console.log('\nStopping local PostgreSQL to test unavailable-access handling...');
    await postgres.stop();
    postgresRunning = false;

    const unavailable = await request(baseUrl, 'POST', '/api/refresh/website-sessions', {});
    responsesToCheck.push({ name: 'database unavailable failure', text: unavailable.text });
    console.log(`HTTP ${unavailable.status} POST /api/refresh/website-sessions (failure test: database stopped)`);
    printJson('Database-unavailable failure response', unavailable.body);

    // -----------------------------------------------------------------
    // 4. CHECKS
    // -----------------------------------------------------------------
    const leaked = responsesToCheck.filter(({ text }) => {
      return (
        text.includes(dbPassword) ||
        text.includes('postgresql://') ||
        text.includes('127.0.0.1:' + databasePort) ||
        text.toLowerCase().includes('database_url')
      );
    });

    const checks = [
      ['success test returned HTTP 200 and inserted 30 rows', success.status === 200 && success.body.summary && success.body.summary.inserted === 30 && success.body.summary.totalStoredRecords === 30],
      ['success response carries synthetic label and pending live status', success.body.dataMode === 'SYNTHETIC' && success.body.sourceLabel === 'SYNTHETIC DATASET.' && success.body.liveIntegrationStatus === 'PENDING_AUTHORIZATION'],
      ['success saved 30 rows for 30 distinct dates with synthetic labels', storedAfterSuccess.rows[0].stored_rows === 30 && storedAfterSuccess.rows[0].distinct_dates === 30 && storedAfterSuccess.rows[0].synthetic_rows === 30 && storedAfterSuccess.rows[0].labelled_rows === 30],
      ['invalid input returned HTTP 422 with visible VALIDATION_FAILED error', invalid.status === 422 && invalid.body.error && invalid.body.error.code === 'VALIDATION_FAILED' && Array.isArray(invalid.body.error.details) && invalid.body.error.details.length > 0],
      ['invalid input wrote no session rows and recorded a FAILED audit run', storedAfterFailure.rows[0].stored_rows === 30 && storedAfterFailure.rows[0].distinct_dates === 30 && failedRun.rows[0].status === 'FAILED' && failedRun.rows[0].error_code === 'VALIDATION_FAILED'],
      ['database unavailable returned HTTP 503 with visible DATABASE_UNAVAILABLE error', unavailable.status === 503 && unavailable.body.error && unavailable.body.error.code === 'DATABASE_UNAVAILABLE'],
      ['error responses remain labelled synthetic and pending authorization', invalid.body.dataMode === 'SYNTHETIC' && invalid.body.sourceLabel === 'SYNTHETIC DATASET.' && unavailable.body.dataMode === 'SYNTHETIC' && unavailable.body.liveIntegrationStatus === 'PENDING_AUTHORIZATION'],
      ['no tested response exposes password, connection string, host:port, or DATABASE_URL', leaked.length === 0],
    ];

    let failed = 0;
    console.log('\n--- Subtask 4 checks ---');
    for (const [name, passed] of checks) {
      if (!passed) failed += 1;
      console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`);
    }
    console.log(`Response credential scan: ${responsesToCheck.length} responses checked (${responsesToCheck.map((r) => r.name).join(', ')}); leaks found: ${leaked.length}.`);
    console.log(`\nResult: ${checks.length - failed}/${checks.length} checks passed.`);
    console.log(`Finished: ${new Date().toISOString()}`);

    if (failed > 0) process.exitCode = 1;
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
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

main().catch((error) => {
  console.error('Subtask 4 test run failed:', error && error.message ? error.message : error);
  process.exit(1);
});
