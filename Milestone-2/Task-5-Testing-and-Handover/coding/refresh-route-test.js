'use strict';

/**
 * Milestone 2 Task 5 Subtask 1 (TS2562) — Test the automated refresh route.
 *
 * Runs the real Task 2 automatic refresh API (POST /api/refresh/website-sessions
 * plus its read and health routes) against a throwaway local PostgreSQL 18
 * cluster, using the bundled synthetic GA4-style sample data because no
 * approved live GA4 access exists.
 *
 * Every step records the request, expected result, actual result, and any
 * error or access limit. Credentials and connection strings are never printed.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');

const TASK_REF = 'TS2562';
const PARENT_TASK_REF = 'TS2561';
const SUBTASK_NAME = 'Test the automated refresh route';
const PARENT_TASK_NAME = 'Test the workflow and write handover instructions';
const RUBRIC = 'Testing and handover';
const DONE_WHEN = 'A teammate can check the refresh test steps and see the result and any failure recorded.';

const SCHEMA_LABEL = 'SYNTHETIC DATASET.';

const SECRET_PATTERNS = [
  { id: 'google-api-key', regex: /AIza[0-9A-Za-z_-]{20,}/ },
  { id: 'google-oauth-token', regex: /ya29\.[0-9A-Za-z_-]{10,}/ },
  { id: 'private-key-block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { id: 'github-token', regex: /gh[pousr]_[A-Za-z0-9]{20,}/ },
  { id: 'aws-access-key', regex: /AKIA[0-9A-Z]{16}/ },
  { id: 'bearer-token', regex: /Bearer\s+[A-Za-z0-9._-]{20,}/ },
  { id: 'postgres-connection-string', regex: /postgres(?:ql)?:\/\/[^\s"'<>]+/i },
  {
    id: 'assigned-secret-literal',
    regex:
      /\b(?:GA4_CLIENT_SECRET|GA4_REFRESH_TOKEN|GA4_CLIENT_ID|GA4_PROPERTY_ID|DATABASE_URL|PGPASSWORD|DB_PASSWORD)\s*[:=]\s*(?![$'"\s]|YOUR_[A-Z_]+|CONFIGURED|MISSING|NOT SET|\[REDACTED\]|<redacted>)[A-Za-z0-9+/=_-]{12,}/i,
  },
];

function findTask2Dir() {
  const candidates = [
    path.resolve(__dirname, '../../../TASK_2/Task-2-Automatic-Source'),
    path.resolve(__dirname, '../../Task-2-Automatic-Source'),
  ];
  return candidates.find((candidate) => fs.existsSync(path.join(candidate, 'backend', 'src', 'app.js'))) || null;
}

function loadTask2Modules(task2Dir) {
  const requireFromTask2 = createRequire(path.join(task2Dir, 'package.json'));
  return {
    task2Dir,
    requireFromTask2,
    EmbeddedPostgres: requireFromTask2('embedded-postgres').default,
    Pool: requireFromTask2('pg').Pool,
    createApp: require(path.join(task2Dir, 'backend', 'src', 'app.js')).createApp,
    sourceConfig: require(path.join(task2Dir, 'backend', 'src', 'config', 'source.js')),
    credentials: require(path.join(task2Dir, 'backend', 'src', 'config', 'credentials.js')),
  };
}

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

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseJsonSafe(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function scanRecordForSecrets(text, runtimeSecrets = []) {
  const findings = [];

  for (const secret of runtimeSecrets) {
    const value = secret === undefined || secret === null ? '' : String(secret);
    if (value.length >= 6 && text.includes(value)) {
      findings.push({ id: 'runtime-secret-value', line: null });
    }
  }

  String(text)
    .split(/\r?\n/)
    .forEach((line, index) => {
      for (const pattern of SECRET_PATTERNS) {
        if (pattern.regex.test(line)) {
          findings.push({ id: pattern.id, line: index + 1 });
        }
      }
    });

  return findings;
}

async function startEphemeralDatabase(task2Dir) {
  const { EmbeddedPostgres, Pool } = loadTask2Modules(task2Dir);
  const schemaSql = fs.readFileSync(path.join(task2Dir, 'database', 'schema.sql'), 'utf8');
  const dbPassword = crypto.randomBytes(24).toString('hex');
  const databaseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asip-task5-refresh-pg-'));
  const port = await getFreePort();

  const postgres = new EmbeddedPostgres({
    databaseDir,
    port,
    user: 'postgres',
    password: dbPassword,
    persistent: false,
    postgresFlags: ['-c', 'io_method=sync'],
    onLog: () => {},
    onError: () => {},
  });

  await postgres.initialise();
  await postgres.start();
  await postgres.createDatabase('asip_task5_refresh');

  const databaseUrl = ['postgres', 'ql://postgres:', dbPassword, `@127.0.0.1:${port}/asip_task5_refresh`].join('');
  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 2500, max: 5 });
  pool.on('error', () => {});
  await pool.query(schemaSql);

  let postgresRunning = true;

  return {
    pool,
    databaseUrl,
    dbPassword,
    databasePort: port,
    databaseName: 'asip_task5_refresh',
    async stopPostgres() {
      if (!postgresRunning) return;
      postgresRunning = false;
      await postgres.stop().catch(() => {});
    },
    async cleanup() {
      await Promise.race([pool.end().catch(() => {}), delay(3000)]);
      if (postgresRunning) {
        postgresRunning = false;
        await postgres.stop().catch(() => {});
      }
      fs.rmSync(databaseDir, { recursive: true, force: true });
    },
  };
}

function formatDetail(detail) {
  if (!detail) return 'detail missing';
  const prefix =
    detail.index === null || detail.index === undefined
      ? String(detail.field || 'body')
      : `record[${detail.index}].${detail.field}`;
  return `${prefix}: ${detail.message}`;
}

async function runRefreshRouteTest({ log = () => {} } = {}) {
  const startedAt = new Date().toISOString();
  const task2Dir = findTask2Dir();
  if (!task2Dir) {
    throw new Error('Sibling Task 2 folder (Task-2-Automatic-Source) was not found next to this task folder.');
  }

  const task2 = loadTask2Modules(task2Dir);
  const { SOURCE_LABEL, LIVE_INTEGRATION_STATUS, DATA_MODE } = task2.sourceConfig;

  const datasetPath = path.join(task2Dir, 'data', 'synthetic-ga4-website-sessions.json');
  const dataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
  const sampleWindow = dataset.records.slice(-30);
  const expectedFrom = sampleWindow[0].reportingDate;
  const expectedTo = sampleWindow[sampleWindow.length - 1].reportingDate;
  const expectedCount = sampleWindow.length;

  const lines = [];
  const checks = [];
  const stepRows = [];
  const responsesToScan = [];
  const runtimeSecrets = [];

  const out = (text = '') => {
    lines.push(text);
  };

  const addCheck = (id, label, passed) => {
    checks.push({ id, label, passed: Boolean(passed) });
    return Boolean(passed);
  };

  const addStep = ({ id, title, request, expected, actual, raw, passed }) => {
    stepRows.push({ id, title, passed: Boolean(passed) });
    out('');
    out(`--- ${id} — ${title} ---`);
    out(`Request:         ${request}`);
    out(`Expected result: ${expected}`);
    out(`Actual result:   ${actual}`);
    if (raw !== undefined) {
      out('Response/evidence:');
      out(raw);
    }
    out(`Step result:     ${passed ? 'PASS' : 'FAIL'}`);
    return Boolean(passed);
  };

  const silentLogger = { info() {}, warn() {}, error() {} };
  const db = await startEphemeralDatabase(task2Dir);
  runtimeSecrets.push(db.dbPassword, db.databaseUrl, `127.0.0.1:${db.databasePort}`);

  let server = null;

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

    async function requestJson(method, requestPath, { body, rawBody } = {}) {
      const options = { method, headers: {} };
      if (rawBody !== undefined) {
        options.body = rawBody;
        options.headers['Content-Type'] = 'application/json';
      } else if (body !== undefined) {
        options.body = JSON.stringify(body);
        options.headers['Content-Type'] = 'application/json';
      }
      const response = await fetch(`${apiOrigin}${requestPath}`, options);
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    async function storedSummary() {
      const result = await db.pool.query(
        `SELECT COUNT(*)::int AS stored_rows,
                COUNT(DISTINCT reporting_date)::int AS distinct_dates,
                COUNT(*) FILTER (WHERE data_mode = 'SYNTHETIC')::int AS synthetic_rows,
                COUNT(*) FILTER (WHERE source_label = 'SYNTHETIC DATASET.')::int AS labelled_rows,
                TO_CHAR(MIN(reporting_date), 'YYYY-MM-DD') AS first_date,
                TO_CHAR(MAX(reporting_date), 'YYYY-MM-DD') AS last_date,
                COUNT(DISTINCT last_refresh_run_id)::int AS distinct_last_refresh_runs,
                MAX(last_refresh_run_id)::int AS latest_refresh_run_id
           FROM analytics.website_sessions`
      );
      return result.rows[0];
    }

    async function latestRun() {
      const result = await db.pool.query(
        `SELECT id, status, input_mode, records_received, records_rejected, error_code
           FROM analytics.refresh_runs
          ORDER BY id DESC
          LIMIT 1`
      );
      return result.rows[0] || null;
    }

    async function runCount() {
      const result = await db.pool.query('SELECT COUNT(*)::int AS count FROM analytics.refresh_runs');
      return result.rows[0].count;
    }

    out('=== CWS ASIP — Milestone 2 Task 5 Subtask 1 — Automated Refresh Route Test ===');
    out(`Task reference: ${TASK_REF} — Subtask 1: ${SUBTASK_NAME}`);
    out(`Parent task: ${PARENT_TASK_REF} — Task 5: ${PARENT_TASK_NAME}`);
    out(`Rubric: ${RUBRIC} (20)`);
    out('Command: npm run evidence');
    out(`Started: ${startedAt}`);
    out(`Node version: ${process.version}`);
    out(`Done when: ${DONE_WHEN}`);
    out('');
    out('--- Access, sample data, and test environment ---');
    out(`API under test: Task 2 automatic refresh API at ${apiOrigin} (started for this run)`);
    out(`Live GA4 access: NOT APPROVED OR CONFIGURED — every response reports liveIntegrationStatus ${LIVE_INTEGRATION_STATUS}`);
    out(`Data source used for this test: SAMPLE DATA — bundled synthetic GA4-style dataset (${SOURCE_LABEL})`);
    out(
      `Sample dataset: data/synthetic-ga4-website-sessions.json · ${dataset.records.length} daily records · ${dataset.records[0].reportingDate} to ${dataset.records[dataset.records.length - 1].reportingDate} · dataset generated ${dataset.generatedAt}`
    );
    out(`Default refresh window used by body {}: latest ${expectedCount} records (${expectedFrom} to ${expectedTo})`);
    out('Database for this test: temporary local PostgreSQL 18 cluster (ephemeral); no external or CWS database is used');
    out('Credential status (status labels only; credential values are never printed):');
    const credentialSummary = task2.credentials.summarizeCredentials({
      ...process.env,
      DATABASE_URL: db.databaseUrl,
    });
    for (const item of credentialSummary) {
      out(
        `  ${item.name.padEnd(18)} ${item.status.padEnd(12)} required=${item.required ? 'yes' : 'no'}  ${item.purpose}`
      );
    }
    out('Note: the CONFIGURED database entry is the runtime-generated throwaway test cluster; its connection string is held in memory only.');
    out('Access limit recorded: live GA4 access is not approved or configured, so this test runs on sample data only.');

    // -----------------------------------------------------------------
    // STEP 1 — health before refresh
    // -----------------------------------------------------------------
    const healthBefore = await requestJson('GET', '/api/health');
    responsesToScan.push({ name: 'health before refresh', text: healthBefore.text });
    const hb = healthBefore.json || {};
    const healthBeforePass =
      healthBefore.status === 200 &&
      hb.status === 'ok' &&
      hb.database === 'up' &&
      hb.dataMode === DATA_MODE &&
      hb.sourceLabel === SOURCE_LABEL &&
      hb.liveIntegrationStatus === LIVE_INTEGRATION_STATUS;
    addStep({
      id: 'STEP 1',
      title: 'Check API and database health before refresh',
      request: 'GET /api/health',
      expected: `HTTP 200; status "ok"; database "up"; dataMode "${DATA_MODE}"; sourceLabel "${SOURCE_LABEL}"; liveIntegrationStatus "${LIVE_INTEGRATION_STATUS}"`,
      actual: `HTTP ${healthBefore.status}; status "${hb.status}"; database "${hb.database}"; dataMode "${hb.dataMode}"; sourceLabel "${hb.sourceLabel}"; liveIntegrationStatus "${hb.liveIntegrationStatus}"`,
      passed: healthBeforePass,
    });
    addCheck('RT-EV-01', 'Health check before refresh returned HTTP 200 with database up and synthetic label', healthBeforePass);

    // -----------------------------------------------------------------
    // STEP 2 — first refresh with sample data
    // -----------------------------------------------------------------
    const firstRefresh = await requestJson('POST', '/api/refresh/website-sessions', { body: {} });
    responsesToScan.push({ name: 'first refresh', text: firstRefresh.text });
    const fr = firstRefresh.json || {};
    const frSummary = fr.summary || {};
    const frRange = fr.dateRange || {};
    const afterFirst = await storedSummary();
    const firstRefreshPass =
      firstRefresh.status === 200 &&
      fr.status === 'SUCCESS' &&
      fr.inputMode === 'SYNTHETIC_DATASET' &&
      frSummary.received === expectedCount &&
      frSummary.inserted === expectedCount &&
      frSummary.updated === 0 &&
      frSummary.rejected === 0 &&
      frSummary.totalStoredRecords === expectedCount &&
      frRange.from === expectedFrom &&
      frRange.to === expectedTo &&
      fr.dataMode === DATA_MODE &&
      fr.sourceLabel === SOURCE_LABEL &&
      fr.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
      fr.refreshRunId === 1 &&
      typeof fr.refreshTimestamp === 'string' &&
      typeof fr.durationMs === 'number';
    const firstStoredPass =
      afterFirst.stored_rows === expectedCount &&
      afterFirst.distinct_dates === expectedCount &&
      afterFirst.synthetic_rows === expectedCount &&
      afterFirst.labelled_rows === expectedCount &&
      afterFirst.first_date === expectedFrom &&
      afterFirst.last_date === expectedTo &&
      afterFirst.distinct_last_refresh_runs === 1 &&
      afterFirst.latest_refresh_run_id === fr.refreshRunId;
    addStep({
      id: 'STEP 2',
      title: 'First automated refresh with sample data',
      request: 'POST /api/refresh/website-sessions · body {} (uses the default 30-day sample window)',
      expected: `HTTP 200; status "SUCCESS"; inputMode "SYNTHETIC_DATASET"; summary received ${expectedCount}, inserted ${expectedCount}, updated 0, rejected 0, totalStoredRecords ${expectedCount}; dateRange ${expectedFrom} to ${expectedTo}; dataMode "${DATA_MODE}"; sourceLabel "${SOURCE_LABEL}"; liveIntegrationStatus "${LIVE_INTEGRATION_STATUS}"; refreshRunId 1; refreshTimestamp and durationMs recorded; stored rows ${expectedCount} for ${expectedCount} distinct dates, all labelled ${SCHEMA_LABEL}, linked to run 1`,
      actual: `HTTP ${firstRefresh.status}; status "${fr.status}"; inputMode "${fr.inputMode}"; summary received ${frSummary.received}, inserted ${frSummary.inserted}, updated ${frSummary.updated}, rejected ${frSummary.rejected}, totalStoredRecords ${frSummary.totalStoredRecords}; dateRange ${frRange.from} to ${frRange.to}; dataMode "${fr.dataMode}"; sourceLabel "${fr.sourceLabel}"; liveIntegrationStatus "${fr.liveIntegrationStatus}"; refreshRunId ${fr.refreshRunId}; refreshTimestamp ${fr.refreshTimestamp}; durationMs ${fr.durationMs}; stored rows ${afterFirst.stored_rows} for ${afterFirst.distinct_dates} distinct dates (${afterFirst.first_date} to ${afterFirst.last_date}), ${afterFirst.synthetic_rows} SYNTHETIC rows, ${afterFirst.labelled_rows} labelled rows, latest refresh run ${afterFirst.latest_refresh_run_id}`,
      raw: JSON.stringify(fr, null, 2),
      passed: firstRefreshPass && firstStoredPass,
    });
    addCheck(
      'RT-EV-02',
      'First refresh returned HTTP 200 SUCCESS with 30 received, 30 inserted, 0 updated, 0 rejected, 30 stored',
      firstRefreshPass
    );
    addCheck(
      'RT-EV-03',
      'First refresh stayed labelled SYNTHETIC DATASET. / SYNTHETIC / PENDING_AUTHORIZATION with inputMode SYNTHETIC_DATASET',
      firstRefresh.status === 200 &&
        fr.dataMode === DATA_MODE &&
        fr.sourceLabel === SOURCE_LABEL &&
        fr.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
        fr.inputMode === 'SYNTHETIC_DATASET'
    );
    addCheck(
      'RT-EV-04',
      'First refresh saved 30 rows for 30 distinct dates, all synthetic and labelled, linked to refresh run 1',
      firstStoredPass
    );

    // -----------------------------------------------------------------
    // STEP 3 — repeated refresh (upsert, no duplicates)
    // -----------------------------------------------------------------
    const repeatedRefresh = await requestJson('POST', '/api/refresh/website-sessions', { body: {} });
    responsesToScan.push({ name: 'repeated refresh', text: repeatedRefresh.text });
    const rr = repeatedRefresh.json || {};
    const rrSummary = rr.summary || {};
    const rrRange = rr.dateRange || {};
    const afterRepeat = await storedSummary();
    const repeatedPass =
      repeatedRefresh.status === 200 &&
      rr.status === 'SUCCESS' &&
      rr.inputMode === 'SYNTHETIC_DATASET' &&
      rrSummary.received === expectedCount &&
      rrSummary.inserted === 0 &&
      rrSummary.updated === expectedCount &&
      rrSummary.rejected === 0 &&
      rrSummary.totalStoredRecords === expectedCount &&
      rrRange.from === expectedFrom &&
      rrRange.to === expectedTo &&
      rr.refreshRunId === 2 &&
      rr.dataMode === DATA_MODE &&
      rr.sourceLabel === SOURCE_LABEL &&
      rr.liveIntegrationStatus === LIVE_INTEGRATION_STATUS;
    const repeatStoredPass =
      afterRepeat.stored_rows === expectedCount &&
      afterRepeat.distinct_dates === expectedCount &&
      afterRepeat.synthetic_rows === expectedCount &&
      afterRepeat.labelled_rows === expectedCount &&
      afterRepeat.distinct_last_refresh_runs === 1 &&
      afterRepeat.latest_refresh_run_id === rr.refreshRunId;
    addStep({
      id: 'STEP 3',
      title: 'Repeated automated refresh (upsert, no duplicate dates)',
      request: 'POST /api/refresh/website-sessions · body {} (same sample window, second run)',
      expected: `HTTP 200; status "SUCCESS"; inputMode "SYNTHETIC_DATASET"; summary received ${expectedCount}, inserted 0, updated ${expectedCount}, rejected 0, totalStoredRecords ${expectedCount}; dateRange ${expectedFrom} to ${expectedTo}; refreshRunId 2; stored rows still ${expectedCount} for ${expectedCount} distinct dates (no duplicates), linked to run 2`,
      actual: `HTTP ${repeatedRefresh.status}; status "${rr.status}"; inputMode "${rr.inputMode}"; summary received ${rrSummary.received}, inserted ${rrSummary.inserted}, updated ${rrSummary.updated}, rejected ${rrSummary.rejected}, totalStoredRecords ${rrSummary.totalStoredRecords}; dateRange ${rrRange.from} to ${rrRange.to}; dataMode "${rr.dataMode}"; sourceLabel "${rr.sourceLabel}"; liveIntegrationStatus "${rr.liveIntegrationStatus}"; refreshRunId ${rr.refreshRunId}; stored rows ${afterRepeat.stored_rows} for ${afterRepeat.distinct_dates} distinct dates, latest refresh run ${afterRepeat.latest_refresh_run_id}`,
      raw: JSON.stringify(rr, null, 2),
      passed: repeatedPass && repeatStoredPass,
    });
    addCheck(
      'RT-EV-05',
      'Repeated refresh returned HTTP 200 SUCCESS with 0 inserted, 30 updated, 30 total stored, run 2',
      repeatedPass
    );
    addCheck(
      'RT-EV-06',
      'Repeated refresh kept 30 rows for 30 distinct dates (no duplicates) and linked them to refresh run 2',
      repeatStoredPass
    );

    // -----------------------------------------------------------------
    // STEP 4 — read stored sessions
    // -----------------------------------------------------------------
    const storedRead = await requestJson('GET', '/api/website-sessions?limit=3');
    responsesToScan.push({ name: 'stored sessions read', text: storedRead.text });
    const sr = storedRead.json || {};
    const srRecords = Array.isArray(sr.records) ? sr.records : [];
    const storedReadPass =
      storedRead.status === 200 &&
      sr.count === 3 &&
      srRecords.length === 3 &&
      srRecords.every(
        (record) =>
          typeof record.reportingDate === 'string' &&
          Number.isInteger(record.sessions) &&
          record.sessions >= 0 &&
          record.sourceSystem === 'GA4' &&
          record.dataMode === DATA_MODE &&
          record.sourceLabel === SOURCE_LABEL &&
          typeof record.refreshedAt === 'string'
      );
    addStep({
      id: 'STEP 4',
      title: 'Read stored website sessions through the API',
      request: 'GET /api/website-sessions?limit=3',
      expected: 'HTTP 200; count 3; every returned record has an integer sessions value, sourceSystem "GA4", dataMode "SYNTHETIC", sourceLabel "SYNTHETIC DATASET.", and an ISO refreshedAt timestamp',
      actual: `HTTP ${storedRead.status}; count ${sr.count}; records ${srRecords.map((record) => `${record.reportingDate}=${record.sessions}`).join(', ')}; sourceSystem "${srRecords[0] && srRecords[0].sourceSystem}"; dataMode "${srRecords[0] && srRecords[0].dataMode}"; sourceLabel "${srRecords[0] && srRecords[0].sourceLabel}"; refreshedAt ${srRecords[0] && srRecords[0].refreshedAt}`,
      raw: JSON.stringify(sr, null, 2),
      passed: storedReadPass,
    });
    addCheck('RT-EV-07', 'Stored sessions read API returned 3 labelled daily rows with refreshedAt timestamps', storedReadPass);

    // -----------------------------------------------------------------
    // STEP 5 — read refresh run history after success
    // -----------------------------------------------------------------
    const runsRead = await requestJson('GET', '/api/refresh/runs?limit=5');
    responsesToScan.push({ name: 'refresh runs read', text: runsRead.text });
    const runsBody = runsRead.json || {};
    const runs = Array.isArray(runsBody.runs) ? runsBody.runs : [];
    const run2 = runs.find((run) => run.refreshRunId === 2) || {};
    const run1 = runs.find((run) => run.refreshRunId === 1) || {};
    const runsPass =
      runsRead.status === 200 &&
      runsBody.count === 2 &&
      run1.status === 'SUCCESS' &&
      run1.recordsInserted === expectedCount &&
      run1.recordsUpdated === 0 &&
      run1.inputMode === 'SYNTHETIC_DATASET' &&
      run2.status === 'SUCCESS' &&
      run2.recordsInserted === 0 &&
      run2.recordsUpdated === expectedCount;
    addStep({
      id: 'STEP 5',
      title: 'Read refresh run history after the two successful refreshes',
      request: 'GET /api/refresh/runs?limit=5',
      expected: 'HTTP 200; count 2; run 1 "SUCCESS" with 30 inserted and 0 updated; run 2 "SUCCESS" with 0 inserted and 30 updated; both inputMode "SYNTHETIC_DATASET" and dataMode "SYNTHETIC"',
      actual: `HTTP ${runsRead.status}; count ${runsBody.count}; run 2: status "${run2.status}", inserted ${run2.recordsInserted}, updated ${run2.recordsUpdated}, inputMode "${run2.inputMode}"; run 1: status "${run1.status}", inserted ${run1.recordsInserted}, updated ${run1.recordsUpdated}, inputMode "${run1.inputMode}"`,
      raw: JSON.stringify(runsBody, null, 2),
      passed: runsPass,
    });
    addCheck('RT-EV-08', 'Refresh runs API listed both SUCCESS runs with insert and update counts', runsPass);

    // -----------------------------------------------------------------
    // STEP 6 — error: invalid calendar date (422)
    // -----------------------------------------------------------------
    const invalidDatePayload = { records: [{ reportingDate: '2026-02-30', sessions: 120 }] };
    const invalidDate = await requestJson('POST', '/api/refresh/website-sessions', { body: invalidDatePayload });
    responsesToScan.push({ name: 'invalid date failure', text: invalidDate.text });
    const idBody = invalidDate.json || {};
    const idError = idBody.error || {};
    const idDetail = Array.isArray(idError.details) && idError.details[0] ? formatDetail(idError.details[0]) : 'no details';
    const afterInvalidDate = await storedSummary();
    const invalidDateRun = await latestRun();
    const invalidDatePass =
      invalidDate.status === 422 &&
      idError.code === 'VALIDATION_FAILED' &&
      Array.isArray(idError.details) &&
      idError.details.some((detail) => detail.field === 'reportingDate') &&
      afterInvalidDate.stored_rows === expectedCount &&
      invalidDateRun &&
      invalidDateRun.status === 'FAILED' &&
      invalidDateRun.error_code === 'VALIDATION_FAILED';
    addStep({
      id: 'STEP 6',
      title: 'Error test — invalid calendar date',
      request: `POST /api/refresh/website-sessions · body ${JSON.stringify(invalidDatePayload)}`,
      expected: 'HTTP 422; error.code "VALIDATION_FAILED"; error.details names reportingDate; stored session rows unchanged at 30; a FAILED audit run recorded with errorCode "VALIDATION_FAILED"',
      actual: `HTTP ${invalidDate.status}; error.code "${idError.code}"; detail ${idDetail}; stored session rows ${afterInvalidDate.stored_rows}; latest audit run ${invalidDateRun ? `id ${invalidDateRun.id}, status ${invalidDateRun.status}, errorCode ${invalidDateRun.error_code}` : 'missing'}`,
      raw: JSON.stringify(idBody, null, 2),
      passed: invalidDatePass,
    });
    addCheck(
      'RT-EV-09',
      'Invalid date returned HTTP 422 VALIDATION_FAILED, wrote no session rows, and recorded a FAILED audit run',
      invalidDatePass
    );

    // -----------------------------------------------------------------
    // STEP 7 — error: negative sessions (422)
    // -----------------------------------------------------------------
    const negativePayload = { records: [{ reportingDate: '2026-12-01', sessions: -5 }] };
    const negative = await requestJson('POST', '/api/refresh/website-sessions', { body: negativePayload });
    responsesToScan.push({ name: 'negative sessions failure', text: negative.text });
    const negBody = negative.json || {};
    const negError = negBody.error || {};
    const negDetail = Array.isArray(negError.details) && negError.details[0] ? formatDetail(negError.details[0]) : 'no details';
    const afterNegative = await storedSummary();
    const negativeRun = await latestRun();
    const negativePass =
      negative.status === 422 &&
      negError.code === 'VALIDATION_FAILED' &&
      Array.isArray(negError.details) &&
      negError.details.some((detail) => detail.field === 'sessions') &&
      afterNegative.stored_rows === expectedCount &&
      negativeRun &&
      negativeRun.status === 'FAILED' &&
      negativeRun.error_code === 'VALIDATION_FAILED';
    addStep({
      id: 'STEP 7',
      title: 'Error test — negative sessions value',
      request: `POST /api/refresh/website-sessions · body ${JSON.stringify(negativePayload)}`,
      expected: 'HTTP 422; error.code "VALIDATION_FAILED"; error.details names sessions; stored session rows unchanged at 30; a FAILED audit run recorded with errorCode "VALIDATION_FAILED"',
      actual: `HTTP ${negative.status}; error.code "${negError.code}"; detail ${negDetail}; stored session rows ${afterNegative.stored_rows}; latest audit run ${negativeRun ? `id ${negativeRun.id}, status ${negativeRun.status}, errorCode ${negativeRun.error_code}` : 'missing'}`,
      raw: JSON.stringify(negBody, null, 2),
      passed: negativePass,
    });
    addCheck(
      'RT-EV-10',
      'Negative sessions returned HTTP 422 VALIDATION_FAILED, wrote no session rows, and recorded a FAILED audit run',
      negativePass
    );

    // -----------------------------------------------------------------
    // STEP 8 — error: empty records list (422)
    // -----------------------------------------------------------------
    const emptyPayload = { records: [] };
    const empty = await requestJson('POST', '/api/refresh/website-sessions', { body: emptyPayload });
    responsesToScan.push({ name: 'empty records failure', text: empty.text });
    const emptyBody = empty.json || {};
    const emptyError = emptyBody.error || {};
    const emptyDetail = Array.isArray(emptyError.details) && emptyError.details[0] ? formatDetail(emptyError.details[0]) : 'no details';
    const afterEmpty = await storedSummary();
    const emptyRun = await latestRun();
    const emptyPass =
      empty.status === 422 &&
      emptyError.code === 'VALIDATION_FAILED' &&
      Array.isArray(emptyError.details) &&
      emptyError.details.some((detail) => detail.field === 'records') &&
      afterEmpty.stored_rows === expectedCount &&
      emptyRun &&
      emptyRun.status === 'FAILED' &&
      emptyRun.error_code === 'VALIDATION_FAILED';
    addStep({
      id: 'STEP 8',
      title: 'Error test — empty records list',
      request: `POST /api/refresh/website-sessions · body ${JSON.stringify(emptyPayload)}`,
      expected: 'HTTP 422; error.code "VALIDATION_FAILED"; error.details names records; stored session rows unchanged at 30; a FAILED audit run recorded with errorCode "VALIDATION_FAILED"',
      actual: `HTTP ${empty.status}; error.code "${emptyError.code}"; detail ${emptyDetail}; stored session rows ${afterEmpty.stored_rows}; latest audit run ${emptyRun ? `id ${emptyRun.id}, status ${emptyRun.status}, errorCode ${emptyRun.error_code}` : 'missing'}`,
      raw: JSON.stringify(emptyBody, null, 2),
      passed: emptyPass,
    });
    addCheck(
      'RT-EV-11',
      'Empty records returned HTTP 422 VALIDATION_FAILED, wrote no session rows, and recorded a FAILED audit run',
      emptyPass
    );

    // -----------------------------------------------------------------
    // STEP 9 — run history after the validation errors
    // -----------------------------------------------------------------
    const runsAfterErrors = await requestJson('GET', '/api/refresh/runs?limit=10');
    responsesToScan.push({ name: 'runs after errors', text: runsAfterErrors.text });
    const rae = runsAfterErrors.json || {};
    const raeRuns = Array.isArray(rae.runs) ? rae.runs : [];
    const raeSuccess = raeRuns.filter((run) => run.status === 'SUCCESS').length;
    const raeFailed = raeRuns.filter((run) => run.status === 'FAILED' && run.errorCode === 'VALIDATION_FAILED').length;
    const runsAfterErrorsPass =
      runsAfterErrors.status === 200 &&
      rae.count === 5 &&
      raeSuccess === 2 &&
      raeFailed === 3 &&
      (await storedSummary()).stored_rows === expectedCount;
    addStep({
      id: 'STEP 9',
      title: 'Read refresh run history after the three validation errors',
      request: 'GET /api/refresh/runs?limit=10',
      expected: 'HTTP 200; count 5; 2 runs "SUCCESS" (runs 1 and 2) and 3 runs "FAILED" with errorCode "VALIDATION_FAILED" (runs 3, 4, 5); stored session rows still 30',
      actual: `HTTP ${runsAfterErrors.status}; count ${rae.count}; ${raeSuccess} SUCCESS runs and ${raeFailed} FAILED/VALIDATION_FAILED runs; run list ${raeRuns
        .slice()
        .reverse()
        .map((run) => `${run.refreshRunId}:${run.status}${run.errorCode ? `/${run.errorCode}` : ''}`)
        .join(', ')}`,
      raw: JSON.stringify(rae, null, 2),
      passed: runsAfterErrorsPass,
    });
    addCheck('RT-EV-12', 'Run history recorded 2 SUCCESS and 3 FAILED/VALIDATION_FAILED runs with no lost session rows', runsAfterErrorsPass);

    // -----------------------------------------------------------------
    // STEP 10 — error: malformed JSON body (400)
    // -----------------------------------------------------------------
    const malformedRaw = '{"records": [{"reportingDate": "2026-11-20", "sessions": 500}';
    const malformed = await requestJson('POST', '/api/refresh/website-sessions', { rawBody: malformedRaw });
    responsesToScan.push({ name: 'malformed JSON failure', text: malformed.text });
    const malBody = malformed.json || {};
    const malError = malBody.error || {};
    const runsAfterMalformed = await runCount();
    const rowsAfterMalformed = (await storedSummary()).stored_rows;
    const malformedPass =
      malformed.status === 400 &&
      malError.code === 'INVALID_JSON' &&
      runsAfterMalformed === 5 &&
      rowsAfterMalformed === expectedCount;
    addStep({
      id: 'STEP 10',
      title: 'Error test — malformed JSON body',
      request: `POST /api/refresh/website-sessions · raw body ${malformedRaw} (invalid JSON, missing closing braces)`,
      expected: 'HTTP 400; error.code "INVALID_JSON"; request rejected before the refresh runs; stored session rows unchanged at 30; refresh run count unchanged at 5',
      actual: `HTTP ${malformed.status}; error.code "${malError.code}"; error.message "${malError.message}"; stored session rows ${rowsAfterMalformed}; refresh runs ${runsAfterMalformed}`,
      raw: JSON.stringify(malBody, null, 2),
      passed: malformedPass,
    });
    addCheck('RT-EV-13', 'Malformed JSON returned HTTP 400 INVALID_JSON without touching stored rows or audit runs', malformedPass);

    // -----------------------------------------------------------------
    // STEP 11 — error: request body larger than 100 KB (413)
    // -----------------------------------------------------------------
    const oversizedRaw = JSON.stringify({
      records: [{ reportingDate: '2026-12-01', sessions: 100 }],
      note: 'x'.repeat(120000),
    });
    const oversized = await requestJson('POST', '/api/refresh/website-sessions', { rawBody: oversizedRaw });
    responsesToScan.push({ name: 'payload too large failure', text: oversized.text });
    const osBody = oversized.json || {};
    const osError = osBody.error || {};
    const oversizedRuns = await runCount();
    const oversizedRows = (await storedSummary()).stored_rows;
    const oversizedPass =
      oversized.status === 413 &&
      osError.code === 'PAYLOAD_TOO_LARGE' &&
      osBody.dataMode === DATA_MODE &&
      osBody.sourceLabel === SOURCE_LABEL &&
      osBody.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
      oversizedRuns === 5 &&
      oversizedRows === expectedCount;
    addStep({
      id: 'STEP 11',
      title: 'Error test — request body larger than 100 KB',
      request: `POST /api/refresh/website-sessions · body ${Math.round(Buffer.byteLength(oversizedRaw) / 1024)} KB (one daily record plus 120,000 characters of padding)`,
      expected: `HTTP 413; error.code "PAYLOAD_TOO_LARGE"; response stays labelled dataMode "${DATA_MODE}", sourceLabel "${SOURCE_LABEL}"; stored session rows unchanged at 30; refresh run count unchanged at 5`,
      actual: `HTTP ${oversized.status}; error.code "${osError.code}"; error.message "${osError.message}"; dataMode "${osBody.dataMode}"; sourceLabel "${osBody.sourceLabel}"; stored session rows ${oversizedRows}; refresh runs ${oversizedRuns}`,
      raw: JSON.stringify(osBody, null, 2),
      passed: oversizedPass,
    });
    addCheck(
      'RT-EV-14',
      'Oversized payload returned HTTP 413 PAYLOAD_TOO_LARGE without touching stored rows or audit runs',
      oversizedPass
    );

    // -----------------------------------------------------------------
    // STEP 12 — error and access limit: database unavailable (503)
    // -----------------------------------------------------------------
    out('');
    out('Stopping the local PostgreSQL cluster to test the database-unavailable path...');
    await db.stopPostgres();

    const unavailable = await requestJson('POST', '/api/refresh/website-sessions', { body: {} });
    responsesToScan.push({ name: 'database unavailable failure', text: unavailable.text });
    const uBody = unavailable.json || {};
    const uError = uBody.error || {};
    const healthDown = await requestJson('GET', '/api/health');
    responsesToScan.push({ name: 'health with database stopped', text: healthDown.text });
    const hd = healthDown.json || {};
    const unavailablePass =
      unavailable.status === 503 &&
      uError.code === 'DATABASE_UNAVAILABLE' &&
      uBody.dataMode === DATA_MODE &&
      uBody.sourceLabel === SOURCE_LABEL &&
      uBody.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
      healthDown.status === 503 &&
      hd.status === 'degraded' &&
      hd.database === 'down';
    addStep({
      id: 'STEP 12',
      title: 'Error and access limit — local PostgreSQL cluster stopped',
      request: 'POST /api/refresh/website-sessions · body {} after the local PostgreSQL cluster was stopped',
      expected: `HTTP 503; error.code "DATABASE_UNAVAILABLE"; response stays labelled dataMode "${DATA_MODE}", sourceLabel "${SOURCE_LABEL}", liveIntegrationStatus "${LIVE_INTEGRATION_STATUS}"; GET /api/health returns HTTP 503 with status "degraded" and database "down"`,
      actual: `HTTP ${unavailable.status}; error.code "${uError.code}"; error.message "${uError.message}"; dataMode "${uBody.dataMode}"; sourceLabel "${uBody.sourceLabel}"; liveIntegrationStatus "${uBody.liveIntegrationStatus}"; GET /api/health HTTP ${healthDown.status}; status "${hd.status}"; database "${hd.database}"`,
      raw: JSON.stringify(uBody, null, 2),
      passed: unavailablePass,
    });
    addCheck(
      'RT-EV-15',
      'Stopped database returned HTTP 503 DATABASE_UNAVAILABLE and health reported HTTP 503 database down',
      unavailablePass
    );

    // -----------------------------------------------------------------
    // Secret scan over the recorded responses and the full record
    // -----------------------------------------------------------------
    const responseLeaks = responsesToScan.filter(({ text }) =>
      runtimeSecrets.some((secret) => secret && text.includes(String(secret)))
    );
    const responseScanPass = responseLeaks.length === 0;
    addCheck(
      'RT-EV-16',
      'No recorded response exposes the test database password, connection string, or host:port',
      responseScanPass
    );

    out('');
    out('--- Errors recorded ---');
    out(
      'E-01  STEP 6   Invalid calendar date "2026-02-30"      HTTP 422 VALIDATION_FAILED · rejected before any write · FAILED audit run recorded · recovery: correct the date and resend'
    );
    out(
      'E-02  STEP 7   Negative sessions value -5              HTTP 422 VALIDATION_FAILED · rejected before any write · FAILED audit run recorded · recovery: send a non-negative whole number'
    );
    out(
      'E-03  STEP 8   Empty records list                      HTTP 422 VALIDATION_FAILED · rejected before any write · FAILED audit run recorded · recovery: send at least one daily record or {} for the sample window'
    );
    out(
      'E-04  STEP 10  Malformed JSON body                     HTTP 400 INVALID_JSON · rejected at the JSON parser · no rows or audit runs written · recovery: send valid JSON'
    );
    out(
      'E-05  STEP 11  Request body larger than 100 KB         HTTP 413 PAYLOAD_TOO_LARGE · rejected before the refresh runs · no rows or audit runs written · recovery: send a payload of 100 KB or less'
    );
    out(
      'E-06  STEP 12  Local PostgreSQL cluster stopped        HTTP 503 DATABASE_UNAVAILABLE · refresh not applied · health reports database down · recovery: start PostgreSQL, confirm GET /api/health returns 200, retry (upsert makes retry safe)'
    );

    out('');
    out('--- Access limits recorded ---');
    out(
      `AL-01  Live GA4 access is not approved or configured — GA4_PROPERTY_ID, GA4_CLIENT_ID, GA4_CLIENT_SECRET, and GA4_REFRESH_TOKEN are NOT SET; every response reports liveIntegrationStatus ${LIVE_INTEGRATION_STATUS}; sample data (bundled synthetic GA4-style dataset, label ${SOURCE_LABEL}) is used instead; no live GA4 API is called`
    );
    out(
      'AL-02  Refresh requires a reachable PostgreSQL database — when the database is stopped the route returns HTTP 503 DATABASE_UNAVAILABLE and writes nothing (STEP 12)'
    );
    out('AL-03  Local test route only — no API authentication or rate limiting is implemented (Task 2 limitation)');
    out('AL-04  Triggered on request — no scheduler; the refresh runs when POST /api/refresh/website-sessions is called (Task 2 limitation)');
    out('AL-05  Synthetic data only — live GA4 data needs CWS approval and an authorized GA4 adapter before it can replace the sample source');

    out('');
    out('--- Step results (expected vs actual) ---');
    out('STEP    Result  What was tested');
    for (const row of stepRows) {
      out(`${row.id.padEnd(8)}${(row.passed ? 'PASS' : 'FAIL').padEnd(8)}${row.title}`);
    }

    // Assemble everything before the checks so the secret scan covers the record.
    const preCheckText = lines.join('\n');
    const recordFindings = scanRecordForSecrets(preCheckText, runtimeSecrets);
    const recordScanPass = recordFindings.length === 0;
    out('');
    out('--- Secrets in this record ---');
    out('Scanned the complete record for: the runtime-generated test database password, any database connection URI with an');
    out('embedded password, the test database host:port, API key / OAuth token / private key / GitHub token / AWS key patterns,');
    out('bearer tokens, and assigned secret literals.');
    out(`Matches found: ${recordFindings.length}${recordFindings.length ? ` (${recordFindings.map((f) => f.id).join(', ')})` : ''}`);
    out(`Result: ${recordScanPass ? 'PASS — the record contains no secrets.' : 'FAIL — secret-shaped content was found in the record.'}`);
    addCheck('RT-EV-17', 'Full record secret scan found 0 matches (no password, connection string, token, or key)', recordScanPass);
    addCheck(
      'RT-EV-18',
      'All steps recorded an expected result and an actual result, with errors and access limits listed',
      stepRows.length === 12 &&
        stepRows.every((row) => row.passed) &&
        /Expected result:/.test(preCheckText) &&
        /Actual result:/.test(preCheckText) &&
        /Errors recorded/.test(preCheckText) &&
        /Access limits recorded/.test(preCheckText)
    );

    const passed = checks.filter((check) => check.passed).length;
    const failed = checks.length - passed;

    out('');
    out('--- Checks ---');
    for (const check of checks) {
      out(`${check.passed ? 'PASS' : 'FAIL'}  ${check.id.padEnd(7)} ${check.label}`);
    }
    out('');
    out(`Result: ${passed}/${checks.length} checks passed.`);
    out(`Steps passed: ${stepRows.filter((row) => row.passed).length}/${stepRows.length}.`);
    out(`Finished: ${new Date().toISOString()}`);

    const text = lines.join('\n');
    log(text);

    return {
      text,
      passed,
      failed,
      total: checks.length,
      steps: stepRows,
      checks,
      task2Dir,
    };
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await db.cleanup();
  }
}

module.exports = {
  TASK_REF,
  PARENT_TASK_REF,
  SUBTASK_NAME,
  PARENT_TASK_NAME,
  RUBRIC,
  DONE_WHEN,
  findTask2Dir,
  loadTask2Modules,
  startEphemeralDatabase,
  scanRecordForSecrets,
  runRefreshRouteTest,
};

if (require.main === module) {
  runRefreshRouteTest({ log: (text) => console.log(text) })
    .then((result) => {
      if (result.failed > 0) process.exitCode = 1;
    })
    .catch((error) => {
      console.error(`Refresh route test failed: ${error && error.stack ? error.stack : error}`);
      process.exitCode = 1;
    });
}
