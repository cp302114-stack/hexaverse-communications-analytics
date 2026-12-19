'use strict';

const crypto = require('crypto');
const { before, after, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { Pool } = require('pg');

const { startTestDatabase, getFreePort } = require('../helpers/testDb');
const { createApp } = require('../../backend/src/app');
const { loadConfig } = require('../../backend/src/config/env');
const { createPool } = require('../../backend/src/config/db');
const { createSyntheticSource } = require('../../backend/src/services/syntheticGa4Source');
const { createLogger } = require('../../backend/src/utils/logger');
const {
  SOURCE_LABEL,
  DATA_MODE,
  LIVE_INTEGRATION_STATUS,
} = require('../../backend/src/config/source');

const logger = createLogger({ silent: true });
const APP_CONFIG = { syntheticDays: 30 };

const THREE_DAYS = [
  { reportingDate: '2024-05-01', sessions: 100 },
  { reportingDate: '2024-05-02', sessions: 210 },
  { reportingDate: '2024-05-03', sessions: 320 },
];

let database;
let app;

function makeApp(pool) {
  return createApp({
    pool,
    config: APP_CONFIG,
    logger,
    source: createSyntheticSource({
      defaultDays: 30,
      now: () => new Date('2026-12-13T00:00:00.000Z'),
    }),
  });
}

before(
  async () => {
    database = await startTestDatabase();
    app = makeApp(database.pool);
  },
  { timeout: 120000 }
);

after(
  async () => {
    await database.stop();
  },
  { timeout: 120000 }
);

beforeEach(async () => {
  await database.pool.query(
    'TRUNCATE analytics.refresh_runs, analytics.website_sessions RESTART IDENTITY CASCADE'
  );
});

describe('POST /api/refresh/website-sessions — success cases', () => {
  it('inserts 30 deterministic synthetic daily records and returns a summary', async () => {
    const response = await request(app).post('/api/refresh/website-sessions').send({});

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'SUCCESS');
    assert.equal(response.body.dataMode, DATA_MODE);
    assert.equal(response.body.sourceLabel, SOURCE_LABEL);
    assert.equal(response.body.liveIntegrationStatus, LIVE_INTEGRATION_STATUS);
    assert.equal(response.body.summary.received, 30);
    assert.equal(response.body.summary.inserted, 30);
    assert.equal(response.body.summary.updated, 0);
    assert.equal(response.body.summary.rejected, 0);
    assert.equal(response.body.summary.totalStoredRecords, 30);
    assert.equal(response.body.inputMode, 'SYNTHETIC_DATASET');
    assert.equal(response.body.dateRange.to, '2026-12-12');
    assert.ok(response.body.dateRange.from < response.body.dateRange.to);
    assert.match(response.body.disclaimer, /SYNTHETIC DATASET/);

    const rows = await database.pool.query(
      `SELECT TO_CHAR(reporting_date, 'YYYY-MM-DD') AS reporting_date,
              sessions, source_system, data_mode, source_label, refreshed_at
         FROM analytics.website_sessions
        ORDER BY reporting_date`
    );

    assert.equal(rows.rowCount, 30);
    assert.ok(rows.rows.every((row) => row.source_system === 'GA4'));
    assert.ok(rows.rows.every((row) => row.data_mode === 'SYNTHETIC'));
    assert.ok(rows.rows.every((row) => row.source_label === SOURCE_LABEL));
    assert.ok(rows.rows.every((row) => Number.isInteger(row.sessions) && row.sessions >= 0));
    assert.ok(rows.rows.every((row) => row.refreshed_at instanceof Date));
  });

  it('a repeated refresh updates existing records instead of duplicating them', async () => {
    const first = await request(app).post('/api/refresh/website-sessions').send({ records: THREE_DAYS });

    assert.equal(first.status, 200);
    assert.equal(first.body.summary.inserted, 3);
    assert.equal(first.body.summary.updated, 0);
    assert.equal(first.body.summary.totalStoredRecords, 3);

    const second = await request(app)
      .post('/api/refresh/website-sessions')
      .send({
        records: [
          { reportingDate: '2024-05-01', sessions: 111 },
          { reportingDate: '2024-05-02', sessions: 222 },
          { reportingDate: '2024-05-03', sessions: 333 },
        ],
      });

    assert.equal(second.status, 200);
    assert.equal(second.body.summary.received, 3);
    assert.equal(second.body.summary.inserted, 0);
    assert.equal(second.body.summary.updated, 3);
    assert.equal(second.body.summary.rejected, 0);
    assert.equal(second.body.summary.totalStoredRecords, 3);

    const rows = await database.pool.query(
      `SELECT TO_CHAR(reporting_date, 'YYYY-MM-DD') AS reporting_date, sessions
         FROM analytics.website_sessions
        ORDER BY reporting_date`
    );

    assert.equal(rows.rowCount, 3);
    assert.deepEqual(rows.rows.map((row) => row.sessions), [111, 222, 333]);
  });

  it('exposes stored records and refresh history through read endpoints', async () => {
    await request(app).post('/api/refresh/website-sessions').send({ records: THREE_DAYS });

    const sessions = await request(app).get('/api/website-sessions?limit=2');
    assert.equal(sessions.status, 200);
    assert.equal(sessions.body.count, 2);
    assert.equal(sessions.body.dataMode, DATA_MODE);
    assert.equal(sessions.body.records.length, 2);
    assert.equal(sessions.body.records[0].sourceSystem, 'GA4');
    assert.equal(sessions.body.records[0].dataMode, 'SYNTHETIC');
    assert.equal(sessions.body.records[0].sourceLabel, SOURCE_LABEL);

    const runs = await request(app).get('/api/refresh/runs?limit=10');
    assert.equal(runs.status, 200);
    assert.equal(runs.body.runs[0].status, 'SUCCESS');
    assert.equal(runs.body.runs[0].inputMode, 'INJECTED_TEST_PAYLOAD');
    assert.equal(runs.body.runs[0].recordsInserted, 3);
    assert.equal(runs.body.runs[0].recordsUpdated, 0);
    assert.equal(runs.body.runs[0].recordsRejected, 0);
  });

  it('GET /api/health reports the database as up', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'ok');
    assert.equal(response.body.database, 'up');
    assert.equal(response.body.dataMode, 'SYNTHETIC');
  });
});

describe('POST /api/refresh/website-sessions — failure cases', () => {
  it('rejects an invalid date with 422 and saves nothing', async () => {
    const response = await request(app)
      .post('/api/refresh/website-sessions')
      .send({ records: [{ reportingDate: '2026-02-30', sessions: 120 }] });

    assert.equal(response.status, 422);
    assert.equal(response.body.error.code, 'VALIDATION_FAILED');
    assert.equal(response.body.error.details[0].field, 'reportingDate');

    const count = await database.pool.query('SELECT COUNT(*)::int AS count FROM analytics.website_sessions');
    assert.equal(count.rows[0].count, 0);

    const run = await database.pool.query(
      'SELECT status, error_code, records_rejected FROM analytics.refresh_runs ORDER BY id DESC LIMIT 1'
    );
    assert.equal(run.rows[0].status, 'FAILED');
    assert.equal(run.rows[0].error_code, 'VALIDATION_FAILED');
    assert.equal(run.rows[0].records_rejected, 1);
  });

  it('rejects a negative session count with 422 and saves nothing', async () => {
    const response = await request(app)
      .post('/api/refresh/website-sessions')
      .send({ records: [{ reportingDate: '2024-05-01', sessions: -5 }] });

    assert.equal(response.status, 422);
    assert.equal(response.body.error.code, 'VALIDATION_FAILED');
    assert.equal(response.body.error.details[0].field, 'sessions');
    assert.match(response.body.error.details[0].message, /negative/);

    const count = await database.pool.query('SELECT COUNT(*)::int AS count FROM analytics.website_sessions');
    assert.equal(count.rows[0].count, 0);
  });

  it('rejects missing input data with 422', async () => {
    const empty = await request(app).post('/api/refresh/website-sessions').send({ records: [] });
    assert.equal(empty.status, 422);
    assert.equal(empty.body.error.code, 'VALIDATION_FAILED');
    assert.equal(empty.body.error.details[0].field, 'records');

    const notAnArray = await request(app)
      .post('/api/refresh/website-sessions')
      .send({ records: 'not-an-array' });
    assert.equal(notAnArray.status, 422);
    assert.equal(notAnArray.body.error.code, 'VALIDATION_FAILED');
  });

  it('a rejected payload does not overwrite a previously stored date', async () => {
    await request(app)
      .post('/api/refresh/website-sessions')
      .send({ records: [{ reportingDate: '2024-05-01', sessions: 500 }] });

    const rejected = await request(app)
      .post('/api/refresh/website-sessions')
      .send({ records: [{ reportingDate: '2024-05-01', sessions: -1 }] });
    assert.equal(rejected.status, 422);

    const row = await database.pool.query(
      "SELECT sessions FROM analytics.website_sessions WHERE reporting_date = '2024-05-01'"
    );
    assert.equal(row.rows[0].sessions, 500);
  });

  it('returns 503 when PostgreSQL is unreachable and leaks no credentials', async () => {
    const closedPort = await getFreePort();
    const unreachablePassword = `pw_${crypto.randomBytes(18).toString('hex')}`;
    const badPool = new Pool({
      connectionString: `postgresql://postgres:${unreachablePassword}@127.0.0.1:${closedPort}/missing_db`,
      connectionTimeoutMillis: 400,
    });
    const badApp = makeApp(badPool);

    try {
      const response = await request(badApp)
        .post('/api/refresh/website-sessions')
        .send({ records: [{ reportingDate: '2024-05-01', sessions: 100 }] });

      assert.equal(response.status, 503);
      assert.equal(response.body.error.code, 'DATABASE_UNAVAILABLE');
      assert.equal(response.body.dataMode, 'SYNTHETIC');

      const serialized = JSON.stringify(response.body);
      assert.equal(serialized.includes(unreachablePassword), false);
      assert.doesNotMatch(serialized, /postgresql:\/\//);
    } finally {
      await badPool.end();
    }
  });

  it('loads refresh credentials from environment configuration without exposing them in responses', async () => {
    const env = {
      DATABASE_URL: database.connectionString,
      PORT: '4000',
      NODE_ENV: 'test',
      SYNTHETIC_REFRESH_DAYS: '30',
      PG_CONNECTION_TIMEOUT_MS: '3000',
    };
    const config = loadConfig(env);
    const configuredPool = createPool(config);
    const configuredApp = createApp({
      pool: configuredPool,
      config,
      logger,
      source: createSyntheticSource({
        defaultDays: 30,
        now: () => new Date('2026-12-13T00:00:00.000Z'),
      }),
    });

    try {
      const health = await request(configuredApp).get('/api/health');
      assert.equal(health.status, 200);
      assert.equal(health.body.database, 'up');

      const refresh = await request(configuredApp)
        .post('/api/refresh/website-sessions')
        .send({ records: THREE_DAYS });
      assert.equal(refresh.status, 200);
      assert.equal(refresh.body.summary.inserted, 3);

      const combined = `${JSON.stringify(health.body)}${JSON.stringify(refresh.body)}`;
      const rawPassword = new URL(database.connectionString).password;
      assert.equal(combined.includes(database.connectionString), false);
      assert.equal(combined.includes(rawPassword), false);
      assert.equal(combined.includes(decodeURIComponent(rawPassword)), false);
    } finally {
      await configuredPool.end();
    }
  });

  it('returns 500 and a FAILED run when the save operation fails', async () => {
    await database.pool.query(
      'ALTER TABLE analytics.website_sessions RENAME TO website_sessions_unavailable_for_test'
    );

    try {
      const response = await request(app)
        .post('/api/refresh/website-sessions')
        .send({ records: [{ reportingDate: '2024-05-01', sessions: 100 }] });

      assert.equal(response.status, 500);
      assert.equal(response.body.error.code, 'REFRESH_FAILED');

      const run = await database.pool.query(
        'SELECT status, error_code FROM analytics.refresh_runs ORDER BY id DESC LIMIT 1'
      );
      assert.equal(run.rows[0].status, 'FAILED');
      assert.equal(run.rows[0].error_code, 'REFRESH_FAILED');
    } finally {
      await database.pool.query(
        'ALTER TABLE analytics.website_sessions_unavailable_for_test RENAME TO website_sessions'
      );
    }
  });
});
