'use strict';

/**
 * Milestone 2 Task 5 Subtask 2 (TS2563) — Test the manual upload route.
 *
 * Runs the real Task 3 manual upload route (manual-upload-server.js plus its
 * console, records, history, and dashboard endpoints) with a throwaway
 * in-memory server and the bundled SIMULATED Flodesk Email Open Rate sample.
 *
 * Records a valid upload, a repeat upload, and the validation / changed-column
 * cases the import checks should catch, including the outcome and how the
 * user is told what to do next. Credentials and donor/subscriber personal
 * values are never printed.
 */

const fs = require('node:fs');
const path = require('node:path');

const TASK_REF = 'TS2563';
const PARENT_TASK_REF = 'TS2561';
const SUBTASK_NAME = 'Test the manual upload route';
const PARENT_TASK_NAME = 'Test the workflow and write handover instructions';
const RUBRIC = 'Testing and handover';
const DONE_WHEN =
  'A teammate can check a successful upload test and at least one validation or changed-column test, with results recorded.';

const SAMPLE_FILE_NAME = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';
const REPORTING_PERIOD = '2026-11';
const EXPECTED_COLUMNS = [
  'campaign_id',
  'campaign_name',
  'send_date',
  'reporting_month',
  'emails_delivered',
  'unique_opens',
  'reported_open_rate_pct',
  'data_label',
];

const EMAIL_ADDRESS_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

const SENSITIVE_PATTERNS = [
  { id: 'email-address', regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/ },
  { id: 'google-api-key', regex: /AIza[0-9A-Za-z_-]{20,}/ },
  { id: 'google-oauth-token', regex: /ya29\.[0-9A-Za-z_-]{10,}/ },
  { id: 'private-key-block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { id: 'github-token', regex: /gh[pousr]_[A-Za-z0-9]{20,}/ },
  { id: 'aws-access-key', regex: /AKIA[0-9A-Z]{16}/ },
  { id: 'bearer-token', regex: /Bearer\s+[A-Za-z0-9._-]{20,}/ },
  {
    id: 'assigned-secret-literal',
    regex:
      /\b(?:FLODESK_API_KEY|FLODESK_API_SECRET|API_KEY|API_SECRET|PASSWORD|TOKEN)\s*[:=]\s*(?![$'"\s]|YOUR_[A-Z_]+|CONFIGURED|NOT SET|\[REDACTED\]|<redacted>)[A-Za-z0-9+/=_-]{12,}/i,
  },
];

function findTask3Dir() {
  const candidates = [
    path.resolve(__dirname, '../../../TASK_3/Task-3-Manual-Import/coding'),
    path.resolve(__dirname, '../../Task-3-Manual-Import/coding'),
  ];
  return candidates.find((candidate) => fs.existsSync(path.join(candidate, 'manual-upload-server.js'))) || null;
}

function loadTask3Modules(task3Dir) {
  return {
    task3Dir,
    serverModule: require(path.join(task3Dir, 'manual-upload-server.js')),
    storeModule: require(path.join(task3Dir, 'manual-import-store.js')),
  };
}

function parseJsonSafe(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function scanRecordForSensitiveData(text, runtimeValues = []) {
  const findings = [];

  for (const value of runtimeValues) {
    const literal = value === undefined || value === null ? '' : String(value);
    if (literal.length >= 4 && text.includes(literal)) {
      findings.push({ id: 'runtime-sensitive-value', line: null });
    }
  }

  String(text)
    .split(/\r?\n/)
    .forEach((line, index) => {
      for (const pattern of SENSITIVE_PATTERNS) {
        if (pattern.regex.test(line)) {
          findings.push({ id: pattern.id, line: index + 1 });
        }
      }
    });

  return findings;
}

function formatDetails(details) {
  return (details || [])
    .map((detail) => {
      const where = detail.scope === 'row' ? `Row ${detail.row}` : 'File';
      const field = detail.field ? ` · ${detail.field}` : '';
      return `${detail.code} — ${where}${field}: ${detail.message} Fix: ${detail.fix}`;
    })
    .join(' | ');
}

function rejectHint(body) {
  if (body && body.importBatchId) {
    return 'Manual upload rejected. No rows were imported; the attempt is recorded in history.';
  }
  return 'Manual upload rejected. No rows were imported; the request was rejected before the import checks and was not recorded in history.';
}

function describeRejection(body) {
  const error = (body && body.error) || {};
  const details = Array.isArray(error.details) ? error.details : [];
  if (!details.length) {
    return `Manual upload rejected — "${error.message}" (no error list shown; no rows imported; the attempt is not added to history).`;
  }
  return `Manual upload rejected — "${error.message}"; error list: ${formatDetails(details)}; hint "${rejectHint(body)}"`;
}

function describeAcceptance(body) {
  return `Manual upload accepted — "${body.manualImportNotice}"; hint "Manual upload accepted. Rows are labelled MANUAL and updated by reporting period + campaign ID."; result badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED.`;
}

async function runManualUploadTest({ log = () => {} } = {}) {
  const startedAt = new Date().toISOString();
  const task3Dir = findTask3Dir();
  if (!task3Dir) {
    throw new Error('Sibling Task 3 folder (Task-3-Manual-Import) was not found next to this task folder.');
  }

  const task3 = loadTask3Modules(task3Dir);
  const { startServer, UPLOAD_ROUTE, RECORDS_ROUTE, HISTORY_ROUTE, SAMPLE_ROUTE, DASHBOARD_API_ROUTE } =
    task3.serverModule;
  const { createManualImportStore } = task3.storeModule;

  const samplesDir = path.join(task3Dir, 'samples');
  const testFilesDir = path.join(task3Dir, 'test-files');
  const fixturesDir = path.join(__dirname, 'fixtures');
  const samplePath = path.join(samplesDir, SAMPLE_FILE_NAME);
  const changedColumnPath = path.join(fixturesDir, 'changed-column-open-rate.csv');

  for (const required of [
    samplePath,
    changedColumnPath,
    path.join(testFilesDir, 'altered-missing-column.csv'),
    path.join(testFilesDir, 'altered-unexpected-column.csv'),
    path.join(testFilesDir, 'altered-invalid-send-date.csv'),
    path.join(testFilesDir, 'altered-invalid-open-rate.csv'),
    path.join(testFilesDir, 'altered-personal-data-column.csv'),
  ]) {
    if (!fs.existsSync(required)) {
      throw new Error(`Required test input is missing: ${required}`);
    }
  }

  const lines = [];
  const checks = [];
  const stepRows = [];
  const responsesToScan = [];
  let detailCount = 0;
  let detailWithFix = 0;

  const out = (text = '') => {
    lines.push(text);
  };

  const addCheck = (id, label, passed) => {
    checks.push({ id, label, passed: Boolean(passed) });
    return Boolean(passed);
  };

  const addStep = ({ id, title, request, expected, actual, userTold, nextStep, raw, passed }) => {
    stepRows.push({ id, title, passed: Boolean(passed) });
    out('');
    out(`--- ${id} — ${title} ---`);
    out(`Request:         ${request}`);
    out(`Expected result: ${expected}`);
    out(`Actual result:   ${actual}`);
    out(`User is told:    ${userTold}`);
    out(`Next step:       ${nextStep}`);
    if (raw !== undefined) {
      out('Response/evidence:');
      out(raw);
    }
    out(`Step result:     ${passed ? 'PASS' : 'FAIL'}`);
    return Boolean(passed);
  };

  const tallyDetails = (details) => {
    for (const detail of details || []) {
      detailCount += 1;
      if (typeof detail.fix === 'string' && detail.fix.trim()) {
        detailWithFix += 1;
      }
    }
  };

  const uploads = [];
  let server = null;
  let runningServer = null;

  try {
    const store = createManualImportStore();
    runningServer = await startServer({ host: '127.0.0.1', port: 0, store });
    server = runningServer.server;
    const apiOrigin = runningServer.url;

    async function getJson(requestPath) {
      const response = await fetch(`${apiOrigin}${requestPath}`);
      const text = await response.text();
      const result = { status: response.status, text, json: parseJsonSafe(text) };
      responsesToScan.push({ name: `GET ${requestPath}`, text, response });
      return result;
    }

    async function postCsvFile(filePath, fileName) {
      const buffer = fs.readFileSync(filePath);
      const form = new FormData();
      form.append('file', new Blob([buffer], { type: 'text/csv' }), fileName || path.basename(filePath));
      const response = await fetch(`${apiOrigin}${UPLOAD_ROUTE}`, { method: 'POST', body: form });
      const text = await response.text();
      const result = { status: response.status, text, json: parseJsonSafe(text) };
      uploads.push({ name: fileName || path.basename(filePath), text, response });
      responsesToScan.push({ name: `upload ${fileName || path.basename(filePath)}`, text, response });
      return result;
    }

    async function postRawCsv(csvText, fileName) {
      const response = await fetch(`${apiOrigin}${UPLOAD_ROUTE}`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/csv; charset=utf-8', 'X-Filename': fileName },
        body: csvText,
      });
      const text = await response.text();
      const result = { status: response.status, text, json: parseJsonSafe(text) };
      uploads.push({ name: fileName, text, response });
      responsesToScan.push({ name: `upload ${fileName}`, text, response });
      return result;
    }

    out('=== CWS ASIP — Milestone 2 Task 5 Subtask 2 — Manual Upload Route Test ===');
    out(`Task reference: ${TASK_REF} — Subtask 2: ${SUBTASK_NAME}`);
    out(`Parent task: ${PARENT_TASK_REF} — Task 5: ${PARENT_TASK_NAME}`);
    out(`Rubric: ${RUBRIC} (20)`);
    out('Command: npm run evidence:manual-upload');
    out(`Started: ${startedAt}`);
    out(`Node version: ${process.version}`);
    out(`Done when: ${DONE_WHEN}`);
    out('');
    out('--- Access, sample data, and test environment ---');
    out(`Route under test: Task 3 manual upload route at ${apiOrigin} (started for this run)`);
    out('Live Flodesk access: NOT CONNECTED — every response reports liveConnectionStatus NOT_CONNECTED; no CWS Flodesk account, credential, API call, or approval is used');
    out(`Data source used for this test: SAMPLE DATA — bundled SIMULATED Flodesk Email Open Rate CSV (samples/${SAMPLE_FILE_NAME}, 5 fictional campaign rows, every row labelled SIMULATED)`);
    out('Altered files used: copies of the SIMULATED sample from the Task 3 test-files folder (missing column, unexpected column, invalid send date, inconsistent open rate, personal-data column) plus fixtures/changed-column-open-rate.csv (reported_open_rate_pct renamed to open_rate_pct)');
    out('Storage for this test: the route\'s in-memory manual import store, created fresh for this run; nothing is written to disk and no database is used');
    out('Data labels shown by the route: MANUAL, MANUAL_UPLOAD, MANUAL IMPORT, source Flodesk, metric Email Open Rate, data label SIMULATED, liveConnectionStatus NOT_CONNECTED');
    out('Access limit recorded: live Flodesk access is not connected or approved, so this test uses the SIMULATED sample and altered copies only (AL-01, AL-06).');

    // -----------------------------------------------------------------
    // STEP 1 — health before any upload
    // -----------------------------------------------------------------
    const health = await getJson('/api/health');
    const h = health.json || {};
    const healthPass =
      health.status === 200 &&
      h.status === 'OK' &&
      h.manual === true &&
      h.importMode === 'MANUAL' &&
      h.routeType === 'MANUAL_UPLOAD' &&
      h.importRouteLabel === 'MANUAL IMPORT' &&
      h.sourceSystem === 'Flodesk' &&
      h.metric === 'Email Open Rate' &&
      h.liveConnectionStatus === 'NOT_CONNECTED' &&
      h.storedRecords === 0;
    addStep({
      id: 'STEP 1',
      title: 'Check the manual upload route health before any upload',
      request: 'GET /api/health',
      expected:
        'HTTP 200; status "OK"; manual true; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; importRouteLabel "MANUAL IMPORT"; sourceSystem "Flodesk"; metric "Email Open Rate"; liveConnectionStatus "NOT_CONNECTED"; storedRecords 0',
      actual: `HTTP ${health.status}; status "${h.status}"; manual ${h.manual}; importMode "${h.importMode}"; routeType "${h.routeType}"; importRouteLabel "${h.importRouteLabel}"; sourceSystem "${h.sourceSystem}"; metric "${h.metric}"; liveConnectionStatus "${h.liveConnectionStatus}"; storedRecords ${h.storedRecords}`,
      userTold:
        'Console header and route metadata show MANUAL IMPORT ROUTE · import mode MANUAL · route type MANUAL_UPLOAD · source Flodesk · live connection "Not connected".',
      nextStep: 'Load the SIMULATED sample ("Upload simulated sample") or choose a campaign CSV and click "Upload manual CSV".',
      raw: JSON.stringify(h, null, 2),
      passed: healthPass,
    });
    addCheck('MU-EV-01', 'Health check returned HTTP 200 OK with manual labels, NOT_CONNECTED, and 0 stored records', healthPass);

    // -----------------------------------------------------------------
    // STEP 2 — download and inspect the SIMULATED sample file
    // -----------------------------------------------------------------
    const sampleResponse = await fetch(`${apiOrigin}${SAMPLE_ROUTE}`);
    const sampleText = await sampleResponse.text();
    const sampleLines = sampleText.trim().split(/\r?\n/);
    const sampleHeader = sampleLines[0] || '';
    const sampleDataRows = sampleLines.slice(1);
    const sampleHeaders = {
      contentType: sampleResponse.headers.get('content-type') || '',
      sampleDataLabel: sampleResponse.headers.get('x-sample-data-label') || '',
      sourceSystem: sampleResponse.headers.get('x-source-system') || '',
    };
    responsesToScan.push({ name: 'sample download', text: sampleText, response: sampleResponse });
    const samplePass =
      sampleResponse.status === 200 &&
      /text\/csv/i.test(sampleHeaders.contentType) &&
      sampleHeaders.sampleDataLabel === 'SIMULATED' &&
      sampleHeaders.sourceSystem === 'Flodesk' &&
      sampleHeader === EXPECTED_COLUMNS.join(',') &&
      sampleDataRows.length === 5 &&
      sampleDataRows.every((row) => row.split(',').pop() === 'SIMULATED');
    addStep({
      id: 'STEP 2',
      title: 'Download the SIMULATED sample CSV and inspect its columns',
      request: `GET ${SAMPLE_ROUTE} (same file as samples/${SAMPLE_FILE_NAME})`,
      expected:
        'HTTP 200; Content-Type text/csv; X-Sample-Data-Label "SIMULATED"; header row equals the 8 template columns campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label; 5 data rows, every row labelled SIMULATED',
      actual: `HTTP ${sampleResponse.status}; Content-Type "${sampleHeaders.contentType}"; X-Sample-Data-Label "${sampleHeaders.sampleDataLabel}"; X-Source-System "${sampleHeaders.sourceSystem}"; header "${sampleHeader}"; ${sampleDataRows.length} data rows, ${sampleDataRows.filter((row) => row.split(',').pop() === 'SIMULATED').length} ending in SIMULATED`,
      userTold: 'The download is labelled SIMULATED in its response headers and every row carries the SIMULATED data label.',
      nextStep: 'Upload this sample file through the manual upload route (console "Upload manual CSV") to test a valid upload.',
      raw: sampleText.trim(),
      passed: samplePass,
    });
    addCheck('MU-EV-02', 'SIMULATED sample download returned the 8 template columns and 5 rows all labelled SIMULATED', samplePass);

    // -----------------------------------------------------------------
    // STEP 3 — valid upload of the SIMULATED sample (multipart file field)
    // -----------------------------------------------------------------
    const validUpload = await postCsvFile(samplePath, SAMPLE_FILE_NAME);
    const vu = validUpload.json || {};
    const vuSummary = vu.summary || {};
    const vuRows = Array.isArray(vu.rows) ? vu.rows : [];
    const validPass =
      validUpload.status === 200 &&
      vu.status === 'SUCCESS' &&
      vu.manual === true &&
      vu.importMode === 'MANUAL' &&
      vu.routeType === 'MANUAL_UPLOAD' &&
      vu.importRouteLabel === 'MANUAL IMPORT' &&
      vu.sourceSystem === 'Flodesk' &&
      vu.metric === 'Email Open Rate' &&
      vu.liveConnectionStatus === 'NOT_CONNECTED' &&
      vu.importBatchId === 'MIMP-0001' &&
      vu.reportingPeriod === REPORTING_PERIOD &&
      vu.dataLabel === 'SIMULATED' &&
      vu.simulated === true &&
      vu.fileName === SAMPLE_FILE_NAME &&
      typeof vu.importedAt === 'string' &&
      vuSummary.received === 5 &&
      vuSummary.inserted === 5 &&
      vuSummary.updated === 0 &&
      vuSummary.rejected === 0 &&
      vuSummary.totalStoredRecords === 5 &&
      vuRows.length === 5;
    const validRowsPass =
      vuRows.length === 5 &&
      vuRows.every(
        (row) =>
          row.manual === true &&
          row.importMode === 'MANUAL' &&
          row.routeType === 'MANUAL_UPLOAD' &&
          row.sourceSystem === 'Flodesk' &&
          row.reportingPeriod === REPORTING_PERIOD &&
          row.dataLabel === 'SIMULATED' &&
          row.data_label === 'SIMULATED' &&
          row.importBatchId === 'MIMP-0001'
      );
    addStep({
      id: 'STEP 3',
      title: 'Valid upload — upload the SIMULATED sample file',
      request: `POST ${UPLOAD_ROUTE} · multipart/form-data file field "file" = samples/${SAMPLE_FILE_NAME} (5 rows)`,
      expected:
        'HTTP 200; status "SUCCESS"; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; importRouteLabel "MANUAL IMPORT"; sourceSystem "Flodesk"; metric "Email Open Rate"; liveConnectionStatus "NOT_CONNECTED"; reportingPeriod "2026-11"; dataLabel "SIMULATED"; importBatchId "MIMP-0001"; summary received 5, inserted 5, updated 0, rejected 0, totalStoredRecords 5; 5 stored rows all labelled MANUAL, SIMULATED, reporting period 2026-11, batch MIMP-0001',
      actual: `HTTP ${validUpload.status}; status "${vu.status}"; importMode "${vu.importMode}"; routeType "${vu.routeType}"; route label "${vu.importRouteLabel}"; source "${vu.sourceSystem}"; liveConnectionStatus "${vu.liveConnectionStatus}"; reportingPeriod "${vu.reportingPeriod}"; dataLabel "${vu.dataLabel}"; importBatchId "${vu.importBatchId}"; importedAt ${vu.importedAt}; fileName "${vu.fileName}"; summary received ${vuSummary.received}, inserted ${vuSummary.inserted}, updated ${vuSummary.updated}, rejected ${vuSummary.rejected}, totalStoredRecords ${vuSummary.totalStoredRecords}; rows returned ${vuRows.length}, ${vuRows.filter((row) => row.manual === true && row.dataLabel === 'SIMULATED' && row.importBatchId === 'MIMP-0001').length} labelled MANUAL + SIMULATED + MIMP-0001`,
      userTold: describeAcceptance(vu),
      nextStep: `Review the 5 stored rows in "Campaign rows from manual imports" (reporting period ${REPORTING_PERIOD}) or open the dashboard view at /dashboard; upload the same file again to update the same five rows without duplicates.`,
      raw: JSON.stringify(vu, null, 2),
      passed: validPass && validRowsPass,
    });
    addCheck(
      'MU-EV-03',
      'Valid upload returned HTTP 200 SUCCESS with 5 received, 5 inserted, 0 updated, 5 stored, batch MIMP-0001, reporting period 2026-11, SIMULATED',
      validPass
    );
    addCheck(
      'MU-EV-04',
      'Valid upload stored 5 rows labelled MANUAL, MANUAL_UPLOAD, source Flodesk, reporting period 2026-11, SIMULATED, batch MIMP-0001',
      validRowsPass
    );

    // -----------------------------------------------------------------
    // STEP 4 — read the stored records through the API
    // -----------------------------------------------------------------
    const recordsRead = await getJson(`${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const rc = recordsRead.json || {};
    const rcRecords = Array.isArray(rc.records) ? rc.records : [];
    const recordsPass =
      recordsRead.status === 200 &&
      rc.status === 'OK' &&
      rc.count === 5 &&
      rcRecords.length === 5 &&
      rc.reportingPeriod === REPORTING_PERIOD &&
      rc.manual === true &&
      rc.importMode === 'MANUAL' &&
      rc.liveConnectionStatus === 'NOT_CONNECTED' &&
      rcRecords.every(
        (row) =>
          row.manual === true &&
          row.dataLabel === 'SIMULATED' &&
          row.reportingPeriod === REPORTING_PERIOD &&
          row.sourceSystem === 'Flodesk' &&
          row.importBatchId === 'MIMP-0001'
      );
    addStep({
      id: 'STEP 4',
      title: 'Read the stored manual-import records after the valid upload',
      request: `GET ${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`,
      expected: `HTTP 200; status "OK"; count 5; records 5, every row manual true, dataLabel "SIMULATED", reportingPeriod "${REPORTING_PERIOD}", sourceSystem "Flodesk", importBatchId "MIMP-0001"; liveConnectionStatus "NOT_CONNECTED"`,
      actual: `HTTP ${recordsRead.status}; count ${rc.count}; reportingPeriod "${rc.reportingPeriod}"; records ${rcRecords.map((row) => `${row.campaign_id}=${row.reported_open_rate_pct}%`).join(', ')}; ${rcRecords.filter((row) => row.manual === true && row.dataLabel === 'SIMULATED' && row.importBatchId === 'MIMP-0001').length}/${rcRecords.length} labelled MANUAL + SIMULATED + MIMP-0001`,
      userTold: `The "Campaign rows from manual imports" table lists 5 records for reporting period ${REPORTING_PERIOD}, each tagged MANUAL and SIMULATED.`,
      nextStep: 'Upload the same sample again to confirm repeat uploads update the existing rows without creating duplicates.',
      raw: JSON.stringify(rc, null, 2),
      passed: recordsPass,
    });
    addCheck('MU-EV-05', 'Records API returned 5 stored rows labelled MANUAL, SIMULATED, reporting period 2026-11, batch MIMP-0001', recordsPass);

    // -----------------------------------------------------------------
    // STEP 5 — repeat upload of the same valid file (upsert, no duplicates)
    // -----------------------------------------------------------------
    const repeatUpload = await postCsvFile(samplePath, SAMPLE_FILE_NAME);
    const ru = repeatUpload.json || {};
    const ruSummary = ru.summary || {};
    const ruRows = Array.isArray(ru.rows) ? ru.rows : [];
    const repeatPass =
      repeatUpload.status === 200 &&
      ru.status === 'SUCCESS' &&
      ru.importBatchId === 'MIMP-0002' &&
      ru.reportingPeriod === REPORTING_PERIOD &&
      ru.dataLabel === 'SIMULATED' &&
      ru.liveConnectionStatus === 'NOT_CONNECTED' &&
      ruSummary.received === 5 &&
      ruSummary.inserted === 0 &&
      ruSummary.updated === 5 &&
      ruSummary.rejected === 0 &&
      ruSummary.totalStoredRecords === 5 &&
      ruRows.length === 5 &&
      ruRows.every((row) => row.manual === true && row.importBatchId === 'MIMP-0002') &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 5',
      title: 'Repeat the valid upload — upsert updates the same five rows',
      request: `POST ${UPLOAD_ROUTE} · multipart/form-data file field "file" = samples/${SAMPLE_FILE_NAME} (same file, second upload)`,
      expected:
        'HTTP 200; status "SUCCESS"; importBatchId "MIMP-0002"; summary received 5, inserted 0, updated 5, rejected 0, totalStoredRecords 5; 5 rows returned with batch MIMP-0002; stored record count stays 5 (no duplicates)',
      actual: `HTTP ${repeatUpload.status}; status "${ru.status}"; importBatchId "${ru.importBatchId}"; summary received ${ruSummary.received}, inserted ${ruSummary.inserted}, updated ${ruSummary.updated}, rejected ${ruSummary.rejected}, totalStoredRecords ${ruSummary.totalStoredRecords}; rows returned ${ruRows.length} (${ruRows.filter((row) => row.importBatchId === 'MIMP-0002').length} with batch MIMP-0002); stored record count ${runningServer.store.countRecords()}`,
      userTold: describeAcceptance(ru),
      nextStep: 'Read the import history to confirm both batches are recorded as SUCCESS, then test a file the import checks should catch.',
      raw: JSON.stringify(ru, null, 2),
      passed: repeatPass,
    });
    addCheck('MU-EV-06', 'Repeat upload returned HTTP 200 SUCCESS with 0 inserted, 5 updated, 5 stored (no duplicates), batch MIMP-0002', repeatPass);

    // -----------------------------------------------------------------
    // STEP 6 — import history after the two successful uploads
    // -----------------------------------------------------------------
    const historyAfterSuccess = await getJson(`${HISTORY_ROUTE}?limit=10`);
    const h1 = historyAfterSuccess.json || {};
    const h1Batches = Array.isArray(h1.batches) ? h1.batches : [];
    const b1 = h1Batches.find((batch) => batch.batchId === 'MIMP-0001') || {};
    const b2 = h1Batches.find((batch) => batch.batchId === 'MIMP-0002') || {};
    const historySuccessPass =
      historyAfterSuccess.status === 200 &&
      h1.count === 2 &&
      h1Batches.length === 2 &&
      b1.status === 'SUCCESS' &&
      b1.inserted === 5 &&
      b1.updated === 0 &&
      b2.status === 'SUCCESS' &&
      b2.inserted === 0 &&
      b2.updated === 5 &&
      h1Batches.every(
        (batch) => batch.manual === true && batch.liveConnectionStatus === 'NOT_CONNECTED' && batch.sourceSystem === 'Flodesk'
      );
    addStep({
      id: 'STEP 6',
      title: 'Read the manual import history after the two successful uploads',
      request: `GET ${HISTORY_ROUTE}?limit=10`,
      expected:
        'HTTP 200; count 2; MIMP-0001 SUCCESS with 5 inserted and 0 updated; MIMP-0002 SUCCESS with 0 inserted and 5 updated; every batch manual true, source Flodesk, liveConnectionStatus "NOT_CONNECTED"',
      actual: `HTTP ${historyAfterSuccess.status}; count ${h1.count}; batches ${h1Batches
        .slice()
        .reverse()
        .map((batch) => `${batch.batchId}:${batch.status}(+${batch.inserted}/~${batch.updated})`)
        .join(', ')}`,
      userTold: 'The "Manual import history" table lists MIMP-0001 and MIMP-0002 as SUCCESS with their inserted and updated counts.',
      nextStep: 'Test a file the import checks should catch, for example one with a missing or changed column.',
      raw: JSON.stringify(h1, null, 2),
      passed: historySuccessPass,
    });
    addCheck('MU-EV-07', 'Import history listed 2 SUCCESS batches (MIMP-0001 insert 5, MIMP-0002 update 5) with manual labels', historySuccessPass);

    // -----------------------------------------------------------------
    // STEP 7 — validation test: missing required column (data_label)
    // -----------------------------------------------------------------
    const missingUpload = await postCsvFile(path.join(testFilesDir, 'altered-missing-column.csv'));
    const mu = missingUpload.json || {};
    const muDetails = (mu.error && mu.error.details) || [];
    const muDetail = muDetails[0] || {};
    tallyDetails(muDetails);
    const missingPass =
      missingUpload.status === 422 &&
      mu.status === 'FAILED' &&
      mu.manual === true &&
      mu.importMode === 'MANUAL' &&
      mu.routeType === 'MANUAL_UPLOAD' &&
      mu.liveConnectionStatus === 'NOT_CONNECTED' &&
      mu.error &&
      mu.error.code === 'VALIDATION_FAILED' &&
      mu.error.message === 'The manual upload failed validation. No records were imported.' &&
      muDetails.length === 1 &&
      muDetail.scope === 'file' &&
      muDetail.code === 'MISSING_COLUMN' &&
      /data_label/.test(muDetail.message) &&
      /data_label/.test(muDetail.fix) &&
      mu.validation &&
      mu.validation.rowsAccepted === 0 &&
      mu.validation.rowsRejected === 5 &&
      mu.summary &&
      mu.summary.inserted === 0 &&
      mu.summary.updated === 0 &&
      mu.summary.rejected === 5 &&
      mu.summary.totalStoredRecords === 5 &&
      mu.batch &&
      mu.batch.batchId === 'MIMP-0003' &&
      mu.batch.status === 'FAILED' &&
      mu.batch.errorCode === 'VALIDATION_FAILED' &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 7',
      title: 'Validation test — missing required column (data_label removed)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-missing-column.csv" (valid sample with the data_label column removed from the header)`,
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; error.message "The manual upload failed validation. No records were imported."; one detail: scope "file", code "MISSING_COLUMN", message naming data_label, fix hint naming data_label; rowsAccepted 0, rowsRejected 5; summary inserted 0, updated 0, rejected 5, totalStoredRecords 5; FAILED batch MIMP-0003; stored records still 5',
      actual: `HTTP ${missingUpload.status}; status "${mu.status}"; error.code "${mu.error && mu.error.code}"; error.message "${mu.error && mu.error.message}"; detail ${formatDetails(muDetails)}; rowsAccepted ${mu.validation && mu.validation.rowsAccepted}, rowsRejected ${mu.validation && mu.validation.rowsRejected}; summary inserted ${mu.summary && mu.summary.inserted}, updated ${mu.summary && mu.summary.updated}, rejected ${mu.summary && mu.summary.rejected}, totalStoredRecords ${mu.summary && mu.summary.totalStoredRecords}; batch ${mu.batch && mu.batch.batchId} status "${mu.batch && mu.batch.status}" errorCode "${mu.batch && mu.batch.errorCode}"; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(mu),
      nextStep: `Add the missing column data_label to the header row (${muDetail.fix}), save the CSV, and upload it again with "Upload manual CSV"; batch ${mu.batch && mu.batch.batchId} stays in history as FAILED and the 5 stored rows are unchanged.`,
      raw: JSON.stringify(mu, null, 2),
      passed: missingPass,
    });
    addCheck(
      'MU-EV-08',
      'Missing-column upload returned HTTP 422 VALIDATION_FAILED with MISSING_COLUMN detail naming data_label and a fix hint, 0 rows accepted, stored rows still 5',
      missingPass
    );

    // -----------------------------------------------------------------
    // STEP 8 — validation test: changed column (reported_open_rate_pct renamed)
    // -----------------------------------------------------------------
    const changedUpload = await postCsvFile(changedColumnPath, 'changed-column-open-rate.csv');
    const cu = changedUpload.json || {};
    const cuDetails = (cu.error && cu.error.details) || [];
    const cuUnexpected = cuDetails.find((detail) => detail.code === 'UNEXPECTED_COLUMN') || {};
    const cuMissing = cuDetails.find((detail) => detail.code === 'MISSING_COLUMN') || {};
    tallyDetails(cuDetails);
    const changedPass =
      changedUpload.status === 422 &&
      cu.status === 'FAILED' &&
      cu.error &&
      cu.error.code === 'VALIDATION_FAILED' &&
      cu.liveConnectionStatus === 'NOT_CONNECTED' &&
      cuDetails.length === 2 &&
      cuUnexpected.scope === 'file' &&
      /open_rate_pct/.test(cuUnexpected.message || '') &&
      /open_rate_pct/.test(cuUnexpected.fix || '') &&
      cuMissing.scope === 'file' &&
      /reported_open_rate_pct/.test(cuMissing.message || '') &&
      /reported_open_rate_pct/.test(cuMissing.fix || '') &&
      cu.validation &&
      cu.validation.rowsAccepted === 0 &&
      cu.summary &&
      cu.summary.inserted === 0 &&
      cu.summary.updated === 0 &&
      cu.summary.rejected === 5 &&
      cu.summary.totalStoredRecords === 5 &&
      cu.batch &&
      cu.batch.batchId === 'MIMP-0004' &&
      cu.batch.status === 'FAILED' &&
      cu.batch.errorCode === 'VALIDATION_FAILED' &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 8',
      title: 'Changed-column test — reported_open_rate_pct renamed to open_rate_pct',
      request: `POST ${UPLOAD_ROUTE} · multipart file "changed-column-open-rate.csv" (fixtures/changed-column-open-rate.csv: valid sample with header column reported_open_rate_pct renamed to open_rate_pct)`,
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; two details: UNEXPECTED_COLUMN naming open_rate_pct with a fix hint and MISSING_COLUMN naming reported_open_rate_pct with a fix hint; rowsAccepted 0; summary inserted 0, updated 0, rejected 5, totalStoredRecords 5; FAILED batch MIMP-0004; stored records still 5',
      actual: `HTTP ${changedUpload.status}; status "${cu.status}"; error.code "${cu.error && cu.error.code}"; details ${cuDetails.length}: ${formatDetails(cuDetails)}; rowsAccepted ${cu.validation && cu.validation.rowsAccepted}; summary inserted ${cu.summary && cu.summary.inserted}, updated ${cu.summary && cu.summary.updated}, rejected ${cu.summary && cu.summary.rejected}, totalStoredRecords ${cu.summary && cu.summary.totalStoredRecords}; batch ${cu.batch && cu.batch.batchId} status "${cu.batch && cu.batch.status}"; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(cu),
      nextStep: `Rename the changed column back: keep the required column name reported_open_rate_pct (${cuMissing.fix}) and remove or rename open_rate_pct (${cuUnexpected.fix}); save the CSV and upload it again with "Upload manual CSV"; batch ${cu.batch && cu.batch.batchId} stays FAILED and the 5 stored rows are unchanged.`,
      raw: JSON.stringify(cu, null, 2),
      passed: changedPass,
    });
    addCheck(
      'MU-EV-09',
      'Changed-column upload returned HTTP 422 with UNEXPECTED_COLUMN (open_rate_pct) and MISSING_COLUMN (reported_open_rate_pct), each with a fix hint, stored rows still 5',
      changedPass
    );

    // -----------------------------------------------------------------
    // STEP 9 — validation test: unexpected column (internal_note added)
    // -----------------------------------------------------------------
    const unexpectedUpload = await postCsvFile(path.join(testFilesDir, 'altered-unexpected-column.csv'));
    const uu = unexpectedUpload.json || {};
    const uuDetails = (uu.error && uu.error.details) || [];
    const uuDetail = uuDetails[0] || {};
    tallyDetails(uuDetails);
    const unexpectedPass =
      unexpectedUpload.status === 422 &&
      uu.status === 'FAILED' &&
      uu.error &&
      uu.error.code === 'VALIDATION_FAILED' &&
      uuDetails.length === 1 &&
      uuDetail.scope === 'file' &&
      uuDetail.code === 'UNEXPECTED_COLUMN' &&
      /internal_note/.test(uuDetail.message || '') &&
      /internal_note/.test(uuDetail.fix || '') &&
      uu.validation &&
      uu.validation.rowsAccepted === 0 &&
      uu.summary &&
      uu.summary.inserted === 0 &&
      uu.summary.updated === 0 &&
      uu.summary.totalStoredRecords === 5 &&
      uu.batch &&
      uu.batch.batchId === 'MIMP-0005' &&
      uu.batch.status === 'FAILED' &&
      uu.batch.errorCode === 'VALIDATION_FAILED' &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 9',
      title: 'Validation test — unexpected extra column (internal_note added)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-unexpected-column.csv" (valid sample with an extra internal_note column)`,
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "file", code "UNEXPECTED_COLUMN", message and fix hint naming internal_note; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0005; stored records still 5',
      actual: `HTTP ${unexpectedUpload.status}; status "${uu.status}"; error.code "${uu.error && uu.error.code}"; detail ${formatDetails(uuDetails)}; rowsAccepted ${uu.validation && uu.validation.rowsAccepted}; summary inserted ${uu.summary && uu.summary.inserted}, updated ${uu.summary && uu.summary.updated}, totalStoredRecords ${uu.summary && uu.summary.totalStoredRecords}; batch ${uu.batch && uu.batch.batchId} status "${uu.batch && uu.batch.status}"; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(uu),
      nextStep: `Remove the extra column internal_note (${uuDetail.fix}), save the CSV, and upload it again with "Upload manual CSV"; batch ${uu.batch && uu.batch.batchId} stays FAILED and the 5 stored rows are unchanged.`,
      raw: JSON.stringify(uu, null, 2),
      passed: unexpectedPass,
    });
    addCheck(
      'MU-EV-10',
      'Unexpected-column upload returned HTTP 422 UNEXPECTED_COLUMN naming internal_note with a fix hint, 0 rows accepted, stored rows still 5',
      unexpectedPass
    );

    // -----------------------------------------------------------------
    // STEP 10 — validation test: invalid send_date on row 2
    // -----------------------------------------------------------------
    const invalidDateUpload = await postCsvFile(path.join(testFilesDir, 'altered-invalid-send-date.csv'));
    const du = invalidDateUpload.json || {};
    const duDetails = (du.error && du.error.details) || [];
    const duDetail = duDetails[0] || {};
    tallyDetails(duDetails);
    const invalidDatePass =
      invalidDateUpload.status === 422 &&
      du.status === 'FAILED' &&
      du.error &&
      du.error.code === 'VALIDATION_FAILED' &&
      duDetails.length === 1 &&
      duDetail.scope === 'row' &&
      duDetail.row === 2 &&
      duDetail.field === 'send_date' &&
      duDetail.code === 'INVALID_SEND_DATE' &&
      /YYYY-MM-DD/.test(duDetail.fix || '') &&
      du.validation &&
      du.validation.rowsAccepted === 0 &&
      du.summary &&
      du.summary.inserted === 0 &&
      du.summary.updated === 0 &&
      du.summary.totalStoredRecords === 5 &&
      du.batch &&
      du.batch.batchId === 'MIMP-0006' &&
      du.batch.status === 'FAILED' &&
      du.batch.errorCode === 'VALIDATION_FAILED' &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 10',
      title: 'Validation test — invalid send_date on Row 2 (2026-11-31)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-invalid-send-date.csv" (valid sample with Row 2 send_date changed to 2026-11-31)`,
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "row", row 2, field "send_date", code "INVALID_SEND_DATE", fix hint naming YYYY-MM-DD; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0006; stored records still 5',
      actual: `HTTP ${invalidDateUpload.status}; status "${du.status}"; error.code "${du.error && du.error.code}"; detail ${formatDetails(duDetails)}; rowsAccepted ${du.validation && du.validation.rowsAccepted}; summary inserted ${du.summary && du.summary.inserted}, updated ${du.summary && du.summary.updated}, totalStoredRecords ${du.summary && du.summary.totalStoredRecords}; batch ${du.batch && du.batch.batchId} status "${du.batch && du.batch.status}"; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(du),
      nextStep: `Correct Row 2 send_date to a real calendar date in YYYY-MM-DD format (${duDetail.fix}), save the CSV, and upload it again with "Upload manual CSV"; batch ${du.batch && du.batch.batchId} stays FAILED and the 5 stored rows are unchanged.`,
      raw: JSON.stringify(du, null, 2),
      passed: invalidDatePass,
    });
    addCheck(
      'MU-EV-11',
      'Invalid send_date upload returned HTTP 422 INVALID_SEND_DATE on Row 2 · send_date with a YYYY-MM-DD fix hint, stored rows still 5',
      invalidDatePass
    );

    // -----------------------------------------------------------------
    // STEP 11 — validation test: open rate does not match opens / delivered
    // -----------------------------------------------------------------
    const invalidRateUpload = await postCsvFile(path.join(testFilesDir, 'altered-invalid-open-rate.csv'));
    const rtu = invalidRateUpload.json || {};
    const rtuDetails = (rtu.error && rtu.error.details) || [];
    const rtuDetail = rtuDetails[0] || {};
    tallyDetails(rtuDetails);
    const rateMismatchPass =
      invalidRateUpload.status === 422 &&
      rtu.status === 'FAILED' &&
      rtu.error &&
      rtu.error.code === 'VALIDATION_FAILED' &&
      rtuDetails.length === 1 &&
      rtuDetail.scope === 'row' &&
      rtuDetail.row === 2 &&
      rtuDetail.field === 'reported_open_rate_pct' &&
      rtuDetail.code === 'RATE_MISMATCH' &&
      /40\.00%/.test(rtuDetail.fix || '') &&
      rtu.validation &&
      rtu.validation.rowsAccepted === 0 &&
      rtu.summary &&
      rtu.summary.inserted === 0 &&
      rtu.summary.updated === 0 &&
      rtu.summary.totalStoredRecords === 5 &&
      rtu.batch &&
      rtu.batch.batchId === 'MIMP-0007' &&
      rtu.batch.status === 'FAILED' &&
      rtu.batch.errorCode === 'VALIDATION_FAILED' &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 11',
      title: 'Validation test — open rate does not match opens and delivered on Row 2 (55.0 vs 40.00%)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-invalid-open-rate.csv" (valid sample with Row 2 reported_open_rate_pct changed to 55.0 while unique_opens/emails_delivered imply 40.00%)`,
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "row", row 2, field "reported_open_rate_pct", code "RATE_MISMATCH", fix hint naming 40.00%; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0007; stored records still 5',
      actual: `HTTP ${invalidRateUpload.status}; status "${rtu.status}"; error.code "${rtu.error && rtu.error.code}"; detail ${formatDetails(rtuDetails)}; rowsAccepted ${rtu.validation && rtu.validation.rowsAccepted}; summary inserted ${rtu.summary && rtu.summary.inserted}, updated ${rtu.summary && rtu.summary.updated}, totalStoredRecords ${rtu.summary && rtu.summary.totalStoredRecords}; batch ${rtu.batch && rtu.batch.batchId} status "${rtu.batch && rtu.batch.status}"; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(rtu),
      nextStep: `Set Row 2 reported_open_rate_pct to about 40.00% or correct unique_opens/emails_delivered (${rtuDetail.fix}), save the CSV, and upload it again with "Upload manual CSV"; batch ${rtu.batch && rtu.batch.batchId} stays FAILED and the 5 stored rows are unchanged.`,
      raw: JSON.stringify(rtu, null, 2),
      passed: rateMismatchPass,
    });
    addCheck(
      'MU-EV-12',
      'Rate-mismatch upload returned HTTP 422 RATE_MISMATCH on Row 2 · reported_open_rate_pct with a 40.00% fix hint, stored rows still 5',
      rateMismatchPass
    );

    // -----------------------------------------------------------------
    // STEP 12 — validation test: personal-data column (subscriber_email)
    // -----------------------------------------------------------------
    const personalUpload = await postCsvFile(path.join(testFilesDir, 'altered-personal-data-column.csv'));
    const pu = personalUpload.json || {};
    const puDetails = (pu.error && pu.error.details) || [];
    const puDetail = puDetails[0] || {};
    tallyDetails(puDetails);
    const personalValueEchoed = EMAIL_ADDRESS_RE.test(personalUpload.text);
    const personalPass =
      personalUpload.status === 422 &&
      pu.status === 'FAILED' &&
      pu.error &&
      pu.error.code === 'VALIDATION_FAILED' &&
      puDetails.length === 1 &&
      puDetail.scope === 'file' &&
      puDetail.code === 'PERSONAL_DATA_COLUMN' &&
      /subscriber_email/.test(puDetail.message || '') &&
      /subscriber_email/.test(puDetail.fix || '') &&
      pu.validation &&
      pu.validation.rowsAccepted === 0 &&
      pu.validation.privacy &&
      Array.isArray(pu.validation.privacy.personalDataColumnsFound) &&
      pu.validation.privacy.personalDataColumnsFound.includes('subscriber_email') &&
      pu.validation.privacy.personalDataValueMatches === 0 &&
      personalValueEchoed === false &&
      pu.summary &&
      pu.summary.inserted === 0 &&
      pu.summary.updated === 0 &&
      pu.summary.totalStoredRecords === 5 &&
      pu.batch &&
      pu.batch.batchId === 'MIMP-0008' &&
      pu.batch.status === 'FAILED' &&
      pu.batch.errorCode === 'VALIDATION_FAILED' &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 12',
      title: 'Validation test — personal-data column rejected (subscriber_email added)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-personal-data-column.csv" (valid sample with an extra subscriber_email column carrying a sample subscriber value; the value is not printed in this record)`,
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "file", code "PERSONAL_DATA_COLUMN", message and fix hint naming subscriber_email; privacy.personalDataColumnsFound ["subscriber_email"], personalDataValueMatches 0; the personal value is not echoed in the response; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0008; stored records still 5',
      actual: `HTTP ${personalUpload.status}; status "${pu.status}"; error.code "${pu.error && pu.error.code}"; detail ${formatDetails(puDetails)}; privacy columns [${(pu.validation && pu.validation.privacy && pu.validation.privacy.personalDataColumnsFound || []).join(', ')}], value matches ${pu.validation && pu.validation.privacy && pu.validation.privacy.personalDataValueMatches}; personal value echoed in response: ${personalValueEchoed ? 'YES' : 'no'} (response contains no email address; the fixture value is not printed in this record); rowsAccepted ${pu.validation && pu.validation.rowsAccepted}; summary inserted ${pu.summary && pu.summary.inserted}, updated ${pu.summary && pu.summary.updated}, totalStoredRecords ${pu.summary && pu.summary.totalStoredRecords}; batch ${pu.batch && pu.batch.batchId} status "${pu.batch && pu.batch.status}"; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(pu),
      nextStep: `Remove the personal-data column subscriber_email so the file keeps only aggregate campaign columns (${puDetail.fix}), save the CSV, and upload it again with "Upload manual CSV"; the personal values are never imported, batch ${pu.batch && pu.batch.batchId} stays FAILED, and the 5 stored rows are unchanged.`,
      raw: JSON.stringify(pu, null, 2),
      passed: personalPass,
    });
    addCheck(
      'MU-EV-13',
      'Personal-data column upload returned HTTP 422 PERSONAL_DATA_COLUMN naming subscriber_email with a fix hint, echoed 0 personal values, stored rows still 5',
      personalPass
    );

    // -----------------------------------------------------------------
    // STEP 13 — upload body larger than the 256 KiB route limit (HTTP 413)
    // -----------------------------------------------------------------
    const batchesBeforeOversized = runningServer.store.getBatches(50).length;
    const oversizedText = `${EXPECTED_COLUMNS.join(',')}\n${'x'.repeat(300 * 1024)}\n`;
    const oversizedUpload = await postRawCsv(oversizedText, 'oversized-upload.csv');
    const ou = oversizedUpload.json || {};
    const batchesAfterOversized = runningServer.store.getBatches(50).length;
    const oversizedPass =
      oversizedUpload.status === 413 &&
      ou.status === 'FAILED' &&
      ou.manual === true &&
      ou.importMode === 'MANUAL' &&
      ou.routeType === 'MANUAL_UPLOAD' &&
      ou.liveConnectionStatus === 'NOT_CONNECTED' &&
      ou.error &&
      ou.error.code === 'PAYLOAD_TOO_LARGE' &&
      /262144-byte/.test(ou.error.message || '') &&
      batchesAfterOversized === batchesBeforeOversized &&
      batchesAfterOversized === 8 &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 13',
      title: 'Error test — upload body larger than the 256 KiB request limit',
      request: `POST ${UPLOAD_ROUTE} · Content-Type text/csv, X-Filename oversized-upload.csv, body ${Math.round(Buffer.byteLength(oversizedText) / 1024)} KB (300 KiB of padding)`,
      expected:
        'HTTP 413; status "FAILED"; error.code "PAYLOAD_TOO_LARGE"; error.message naming the 262144-byte request limit; manual labels kept, liveConnectionStatus "NOT_CONNECTED"; no batch added (history stays at 8); stored records still 5',
      actual: `HTTP ${oversizedUpload.status}; status "${ou.status}"; error.code "${ou.error && ou.error.code}"; error.message "${ou.error && ou.error.message}"; liveConnectionStatus "${ou.liveConnectionStatus}"; batches before ${batchesBeforeOversized}, after ${batchesAfterOversized}; stored records ${runningServer.store.countRecords()}`,
      userTold: describeRejection(ou),
      nextStep: 'Upload a CSV smaller than 256 KB (262144 bytes; validator content limit 100 KiB), then click "Upload manual CSV" again.',
      raw: JSON.stringify(ou, null, 2),
      passed: oversizedPass,
    });
    addCheck(
      'MU-EV-14',
      'Oversized upload returned HTTP 413 PAYLOAD_TOO_LARGE, added no batch, and left the 5 stored rows unchanged',
      oversizedPass
    );

    // -----------------------------------------------------------------
    // STEP 14 — history and stored records after the rejected uploads
    // -----------------------------------------------------------------
    const historyAfterFailures = await getJson(`${HISTORY_ROUTE}?limit=10`);
    const h2 = historyAfterFailures.json || {};
    const h2Batches = Array.isArray(h2.batches) ? h2.batches : [];
    const h2Success = h2Batches.filter((batch) => batch.status === 'SUCCESS');
    const h2Failed = h2Batches.filter((batch) => batch.status === 'FAILED' && batch.errorCode === 'VALIDATION_FAILED');
    const failedNoWrites = h2Failed.every(
      (batch) => batch.inserted === 0 && batch.updated === 0 && batch.rejected === batch.received && batch.totalStoredRecords === 5
    );
    const recordsAfterFailures = await getJson(`${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const r2 = recordsAfterFailures.json || {};
    const r2Records = Array.isArray(r2.records) ? r2.records : [];
    const historyFailuresPass =
      historyAfterFailures.status === 200 &&
      h2.count === 8 &&
      h2Success.length === 2 &&
      h2Failed.length === 6 &&
      failedNoWrites &&
      h2Failed.every((batch) => batch.batchId >= 'MIMP-0003' && batch.batchId <= 'MIMP-0008') &&
      h2Batches.every((batch) => batch.manual === true && batch.liveConnectionStatus === 'NOT_CONNECTED') &&
      recordsAfterFailures.status === 200 &&
      r2.count === 5 &&
      r2Records.length === 5 &&
      r2Records.every(
        (row) =>
          row.manual === true &&
          row.dataLabel === 'SIMULATED' &&
          row.reportingPeriod === REPORTING_PERIOD &&
          row.importBatchId === 'MIMP-0002'
      ) &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'STEP 14',
      title: 'Read the import history and stored records after the six rejected uploads',
      request: `GET ${HISTORY_ROUTE}?limit=10 and GET ${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`,
      expected:
        'History: HTTP 200, count 8 — 2 SUCCESS batches (MIMP-0001, MIMP-0002) and 6 FAILED/VALIDATION_FAILED batches (MIMP-0003 to MIMP-0008), every failed batch inserted 0, updated 0, totalStoredRecords 5; records: HTTP 200, count 5, all rows still MANUAL, SIMULATED, reporting period 2026-11, batch MIMP-0002; stored records still 5',
      actual: `History HTTP ${historyAfterFailures.status}; count ${h2.count}; ${h2Success.length} SUCCESS, ${h2Failed.length} FAILED/VALIDATION_FAILED; batches ${h2Batches
        .slice()
        .reverse()
        .map((batch) => `${batch.batchId}:${batch.status}${batch.errorCode ? `/${batch.errorCode}` : ''}`)
        .join(', ')}; failed batches wrote 0 rows: ${failedNoWrites}; records HTTP ${recordsAfterFailures.status}; count ${r2.count}; stored records ${runningServer.store.countRecords()}`,
      userTold:
        'The "Manual import history" table keeps every rejected attempt as a FAILED batch, and "Campaign rows from manual imports" still lists only the 5 accepted rows from MIMP-0002.',
      nextStep: 'Open the dashboard view (/dashboard) to confirm the rejected uploads did not change the displayed Email Open Rate.',
      raw: `GET ${HISTORY_ROUTE}?limit=10 →\n${JSON.stringify(h2, null, 2)}\n\nGET ${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD} →\n${JSON.stringify(r2, null, 2)}`,
      passed: historyFailuresPass,
    });
    addCheck(
      'MU-EV-15',
      'History listed 2 SUCCESS and 6 FAILED/VALIDATION_FAILED batches with 0 rows written by failures, and the 5 stored rows were unchanged',
      historyFailuresPass
    );
    // -----------------------------------------------------------------
    // STEP 15 — dashboard view after the rejected uploads
    // -----------------------------------------------------------------
    const dashboard = await getJson(`${DASHBOARD_API_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const dj = dashboard.json || {};
    const mc = dj.metricCard || {};
    const dcmp = mc.comparison || {};
    const dsrc = dj.source || {};
    const dref = dj.refresh || {};
    const dashboardPass =
      dashboard.status === 200 &&
      dj.status === 'OK' &&
      dj.hasData === true &&
      dj.manual === true &&
      dj.importMode === 'MANUAL' &&
      dj.routeType === 'MANUAL_UPLOAD' &&
      dj.sourceSystem === 'Flodesk' &&
      dj.dataLabel === 'SIMULATED' &&
      dj.simulated === true &&
      dj.liveConnectionStatus === 'NOT_CONNECTED' &&
      mc.displayValue === '39.82%' &&
      mc.expectedDisplayValue === '39.82%' &&
      mc.matchesExpected === true &&
      dcmp.result === 'MATCH' &&
      dcmp.differencePctPoints === 0 &&
      dsrc.system === 'Flodesk' &&
      dref.refreshStatus === 'MANUALLY_REFRESHED' &&
      dref.autoRefreshEnabled === false &&
      dref.liveConnectionStatus === 'NOT_CONNECTED' &&
      dref.lastManualImportBatchId === 'MIMP-0002' &&
      dj.totals &&
      dj.totals.campaigns === 5;
    addStep({
      id: 'STEP 15',
      title: 'Read the dashboard view after the rejected uploads — stored metric unchanged',
      request: `GET ${DASHBOARD_API_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`,
      expected:
        'HTTP 200; status "OK"; hasData true; manual true; importMode "MANUAL"; sourceSystem "Flodesk"; dataLabel "SIMULATED"; liveConnectionStatus "NOT_CONNECTED"; metricCard displayValue "39.82%", expectedDisplayValue "39.82%", matchesExpected true, comparison result "MATCH", difference 0; refreshStatus "MANUALLY_REFRESHED", autoRefreshEnabled false, lastManualImportBatchId "MIMP-0002"; totals.campaigns 5',
      actual: `HTTP ${dashboard.status}; status "${dj.status}"; hasData ${dj.hasData}; metricCard displayValue "${mc.displayValue}" vs expected "${mc.expectedDisplayValue}", result "${dcmp.result}", difference ${dcmp.differencePctPoints} pp; source "${dsrc.system}"; refreshStatus "${dref.refreshStatus}"; autoRefreshEnabled ${dref.autoRefreshEnabled}; lastManualImportBatchId "${dref.lastManualImportBatchId}"; liveConnectionStatus "${dref.liveConnectionStatus}"; campaigns ${dj.totals && dj.totals.campaigns}`,
      userTold:
        'Dashboard view shows Email Open Rate 39.82% matching the input total, MANUAL REFRESH · Refreshed by manual upload, last manual batch MIMP-0002, SIMULATED, LIVE FLODESK: NOT CONNECTED.',
      nextStep:
        'Nothing further for this test; the dashboard stays at 39.82% from batch MIMP-0002 and changes only when a later valid manual upload is accepted (see "What still needs testing" in the report).',
      raw: JSON.stringify(dj, null, 2),
      passed: dashboardPass,
    });
    addCheck(
      'MU-EV-16',
      'Dashboard API after the rejected uploads still returned 39.82% MATCH, MANUALLY_REFRESHED, last batch MIMP-0002, NOT_CONNECTED',
      dashboardPass
    );

    out('');
    out('--- Validation failures recorded ---');
    out(
      'V-01  STEP 7   Missing required column (data_label removed)      HTTP 422 VALIDATION_FAILED · MISSING_COLUMN · rowsAccepted 0 · stored rows still 5 · user told "Fix: Add the missing required column(s) to the header row: data_label."'
    );
    out(
      'V-02  STEP 8   Changed column (reported_open_rate_pct renamed open_rate_pct)  HTTP 422 VALIDATION_FAILED · UNEXPECTED_COLUMN open_rate_pct + MISSING_COLUMN reported_open_rate_pct · rowsAccepted 0 · stored rows still 5 · user told to rename the column back'
    );
    out(
      'V-03  STEP 9   Unexpected extra column (internal_note added)    HTTP 422 VALIDATION_FAILED · UNEXPECTED_COLUMN internal_note · rowsAccepted 0 · stored rows still 5 · user told "Fix: Remove column "internal_note" or rename it to one of the required columns"'
    );
    out(
      'V-04  STEP 10  Invalid send_date 2026-11-31 on Row 2            HTTP 422 VALIDATION_FAILED · Row 2 · send_date · INVALID_SEND_DATE · rowsAccepted 0 · stored rows still 5 · user told "Fix: Use a real calendar date in YYYY-MM-DD format"'
    );
    out(
      'V-05  STEP 11  Open rate 55.0 does not match 40.00% on Row 2    HTTP 422 VALIDATION_FAILED · Row 2 · reported_open_rate_pct · RATE_MISMATCH · rowsAccepted 0 · stored rows still 5 · user told "Fix: Set reported_open_rate_pct to about 40.00%"'
    );
    out(
      'V-06  STEP 12  Personal-data column (subscriber_email added)    HTTP 422 VALIDATION_FAILED · PERSONAL_DATA_COLUMN · personal value not echoed and not printed · rowsAccepted 0 · stored rows still 5 · user told "Fix: Remove column "subscriber_email""'
    );
    out(
      'V-07  STEP 13  Upload body larger than 256 KiB                  HTTP 413 PAYLOAD_TOO_LARGE · no batch written · stored rows still 5 · user told "The upload body exceeds the 262144-byte request limit."'
    );

    out('');
    out('--- How the user is told what to do next ---');
    out(
      'U-01  Valid upload — console result panel title "Manual upload accepted", subtitle "Uploaded through the manual upload route...", badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED, summary 5 received / 5 inserted / 5 stored, hint "Manual upload accepted. Rows are labelled MANUAL and updated by reporting period + campaign ID." Next step: review stored rows or open /dashboard; upload the same file again to update without duplicates (STEP 3, STEP 5).'
    );
    out(
      'U-02  Validation failure (HTTP 422) — console result panel title "Manual upload rejected", subtitle "The manual upload failed validation. No records were imported.", error list with one entry per error: "<CODE> — File or Row n · field: message" followed by "Fix: <fix hint>", hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." Next step: apply the Fix hint to the CSV (add data_label, rename open_rate_pct back to reported_open_rate_pct, remove internal_note, correct send_date, align reported_open_rate_pct, remove subscriber_email), save the file and upload again (STEP 7 to STEP 12).'
    );
    out(
      'U-03  Oversized upload (HTTP 413) — console result panel title "Manual upload rejected", subtitle "The upload body exceeds the 262144-byte request limit." Next step: upload a CSV under 256 KB (validator content limit 100 KiB) (STEP 13).'
    );
    out(
      'U-04  History — every rejected attempt remains visible as a FAILED batch (errorCode VALIDATION_FAILED, error count, errors with fix hints) while the accepted rows stay unchanged; screenshots 03, 04, 06, 07 show the console messages.'
    );

    out('');
    out('--- Access limits recorded ---');
    out(
      'AL-01  Live Flodesk access is not connected or approved — every response reports liveConnectionStatus NOT_CONNECTED; the bundled SIMULATED sample and its altered copies are used instead; no CWS Flodesk account, credential, API call, or approval is used'
    );
    out('AL-02  In-memory store only — imported rows and batch history live in the local server memory and reset when the server stops; nothing is written to disk or a database');
    out('AL-03  Local prototype route — no authentication or rate limiting is implemented (Task 3 limitation)');
    out('AL-04  Manual refresh only — the dashboard reads stored manual rows and updates only after a manual CSV upload; autoRefreshEnabled is false; no scheduled refresh or live connection');
    out('AL-05  Upload size limit — request body limited to 256 KiB (262144 bytes) and validator content limit 100 KiB; larger uploads are rejected with HTTP 413 PAYLOAD_TOO_LARGE (STEP 13)');
    out('AL-06  Real MANUAL_EXPORT files are not tested — the validator rejects the MANUAL_EXPORT label by default without the --allow-manual-export flag because written CWS approval is not recorded; no approved real CWS export was available');

    out('');
    out('--- Step results (expected vs actual) ---');
    out('STEP    Result  What was tested');
    for (const row of stepRows) {
      out(`${row.id.padEnd(8)}${(row.passed ? 'PASS' : 'FAIL').padEnd(8)}${row.title}`);
    }

    // Assemble everything before the checks so the sensitive-data scan covers the record.
    const preCheckText = lines.join('\n');
    const responseEchoCheck = responsesToScan.every(({ text }) => !EMAIL_ADDRESS_RE.test(text));
    const recordFindings = scanRecordForSensitiveData(preCheckText);
    const recordScanPass = recordFindings.length === 0;

    out('');
    out('--- Secrets and personal data in this record ---');
    out('Scanned the complete record for: email-address patterns (donor or subscriber personal values), Google API keys,');
    out('OAuth tokens, private key blocks, GitHub tokens, AWS access keys, bearer tokens, and password/token assignments.');
    out(`Matches found: ${recordFindings.length}${recordFindings.length ? ` (${recordFindings.map((finding) => finding.id).join(', ')})` : ''}`);
    out(`Result: ${recordScanPass ? 'PASS — the record contains no secrets or personal values.' : 'FAIL — secret or personal-data shaped content was found in the record.'}`);

    addCheck(
      'MU-EV-17',
      'Every validation error detail carried a non-empty actionable fix hint (next step)',
      detailCount === 7 && detailWithFix === 7
    );
    addCheck(
      'MU-EV-18',
      'Every step recorded outcome, how the user is told, and a next step',
      stepRows.length === 15 &&
        stepRows.every((row) => row.passed) &&
        (preCheckText.match(/^User is told:/gm) || []).length === 15 &&
        (preCheckText.match(/^Next step:/gm) || []).length === 15 &&
        /How the user is told what to do next/.test(preCheckText)
    );
    addCheck(
      'MU-EV-19',
      'Upload responses contain no personal-data values and the full record scan found 0 sensitive matches',
      responseEchoCheck && recordScanPass
    );
    addCheck(
      'MU-EV-20',
      'All steps recorded an expected result and an actual result, with validation failures and access limits listed',
      stepRows.length === 15 &&
        stepRows.every((row) => row.passed) &&
        /Expected result:/.test(preCheckText) &&
        /Actual result:/.test(preCheckText) &&
        /Validation failures recorded/.test(preCheckText) &&
        /Access limits recorded/.test(preCheckText)
    );
    addCheck(
      'MU-EV-21',
      'Every failed upload recorded a FAILED batch with errorCode VALIDATION_FAILED, 0 inserted, 0 updated, and stored records unchanged',
      historyFailuresPass && h2Failed.length === 6 && failedNoWrites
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
      task3Dir,
    };
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
}

module.exports = {
  TASK_REF,
  PARENT_TASK_REF,
  SUBTASK_NAME,
  PARENT_TASK_NAME,
  RUBRIC,
  DONE_WHEN,
  SAMPLE_FILE_NAME,
  EXPECTED_COLUMNS,
  findTask3Dir,
  loadTask3Modules,
  scanRecordForSensitiveData,
  describeRejection,
  formatDetails,
  runManualUploadTest,
};

if (require.main === module) {
  runManualUploadTest({ log: (text) => console.log(text) })
    .then((result) => {
      if (result.failed > 0) process.exitCode = 1;
    })
    .catch((error) => {
      console.error(`Manual upload test failed: ${error && error.stack ? error.stack : error}`);
      process.exitCode = 1;
    });
}
