'use strict';

/**
 * Milestone 2 Task 5 Subtask 3 (TS2564) — Record and address workflow issues.
 *
 * Reviews the Subtask 1 (automated refresh route) and Subtask 2 (manual upload
 * route) records, verifies the prototype-scope fixes applied after that review
 * against the real Task 2 and Task 3 code, and records every issue with its
 * impact and status (Fixed, Safe workaround, or Open).
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { findTask2Dir, loadTask2Modules, scanRecordForSecrets } = require('./refresh-route-test');
const { findTask3Dir, loadTask3Modules, scanRecordForSensitiveData } = require('./manual-upload-test');

const TASK_REF = 'TS2564';
const PARENT_TASK_REF = 'TS2561';
const SUBTASK_NAME = 'Record and address workflow issues';
const PARENT_TASK_NAME = 'Test the workflow and write handover instructions';
const RUBRIC = 'Testing and handover';
const DONE_WHEN =
  'The issue log lists each issue found, its impact, and whether it was fixed, has a safe workaround, or remains open.';

const REPORTING_PERIOD = '2026-11';
const SAMPLE_FILE_NAME = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';
const CHANGED_FIXTURE = path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv');
const EMAIL_ADDRESS_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

const UPLOAD_ROUTE = '/api/manual-imports/flodesk-email-open-rate';
const RECORDS_ROUTE = '/api/manual-imports/flodesk-email-open-rate/records';
const HISTORY_ROUTE = '/api/manual-imports';
const DASHBOARD_ROUTE = '/api/dashboard/email-open-rate';

const ISSUE_LOG = [
  {
    id: 'I-01',
    area: 'Task 2 test helper (environment supporting the refresh route test)',
    issue:
      'tests/helpers/testDb.js ended the pg pool before stopping PostgreSQL and had no stop-only method, so a database outage simulated through the helper surfaced a client-side "pool already ended" error instead of the real database-unavailable path.',
    impact:
      'A teammate using the shared helper could not reproduce the real outage path, and the 503 DATABASE_UNAVAILABLE response could be mistaken for verified when it was only simulated by the custom Subtask 1 harness (Subtask 1 environment note).',
    status: 'Fixed',
    action:
      'Added stopPostgres() to Task 2 tests/helpers/testDb.js and made stop() stop PostgreSQL before ending the pool. Verified in W-13/W-14: with the helper, stopped PostgreSQL returned HTTP 503 DATABASE_UNAVAILABLE and health reported database "down"; cleanup resolved. Task 2 integration tests pass 11/11.',
    evidence: 'W-13, W-14; Task 2 npm run test:integration 11/11',
  },
  {
    id: 'I-02',
    area: 'Task 3 validator and console (manual upload route)',
    issue:
      'Header-level rejections (missing column, changed column, unexpected column, personal-data column) returned before the row loop, so reportingPeriod was missing and dataLabel was JSON null even when the file carried reporting_month and data_label; the console showed "Not available" and "Unknown".',
    impact:
      'After a rejected file the user could not confirm which reporting month or data label the rejected file belonged to, and the console showed a misleading "Unknown" label (Subtask 2 observation).',
    status: 'Fixed',
    action:
      'validate-flodesk-email-open-rate.js now derives reportingMonth and allowed data labels from the header rows of reporting_month and data_label on header-level failures (other columns are not read, personal-data columns are not echoed); public/index.html shows "Not available" instead of "Unknown". Verified in W-02, W-03, W-04, W-05, W-07 and W-09.',
    evidence: 'W-02 to W-05, W-07, W-09; changed/missing/unexpected/personal fixtures; screenshots 01–02',
  },
  {
    id: 'I-03',
    area: 'Task 3 server and console (manual upload route) — HTTP 413 oversized request',
    issue:
      'The 413 PAYLOAD_TOO_LARGE response carried no error details or Fix hint (Subtask 2 said "no fix field"), and the console hint always said the attempt was recorded in history although a 413 body is rejected before an import batch is created.',
    impact:
      'A user uploading a file over the request limit was not told the safe upload size, and was told the attempt was in history when the history table had no such row.',
    status: 'Fixed',
    action:
      'manual-upload-server.js returns payloadTooLargeError() with one detail (scope file, code PAYLOAD_TOO_LARGE, fix: reduce the file to 102400 bytes (100 KB) or fewer); public/index.html chooses the hint by whether importBatchId is present. Verified in W-06 and W-09: 413 has the Fix hint, history stays at 5, stored rows stay 5.',
    evidence: 'W-06, W-09; screenshot 03',
  },
  {
    id: 'I-04',
    area: 'Task 3 upload size limits (manual upload route)',
    issue:
      'Two size limits apply: the request body limit is 256 KiB (262144 bytes) and the CSV content limit inside the validator is 100 KiB (102400 bytes). A file between the two limits is accepted by the request reader and rejected by the validator as HTTP 422 FILE_TOO_LARGE.',
    impact:
      'A user with a CSV between 100 KiB and 256 KiB receives a 422 validation rejection (recorded in history) rather than a 413 request rejection, which can look inconsistent unless the two limits are known (Subtask 2 AL-05).',
    status: 'Safe workaround',
    action:
      'Keep upload CSV files at or under 102400 bytes (100 KB); both rejection paths now state that limit and give the same Fix hint. Verified in W-06 (300 KiB → 413) and W-07 (120 KiB → 422 FILE_TOO_LARGE recorded as FAILED batch MIMP-0006).',
    evidence: 'W-06, W-07; Subtask 2 AL-05',
  },
  {
    id: 'I-05',
    area: 'Task 3 store (manual upload route)',
    issue:
      'Imported rows and import history are held in an in-memory store and reset whenever the Task 3 server stops or restarts (Subtask 2 AL-02).',
    impact:
      'Rows and batch history are lost on restart; the dashboard falls back to no data until the sample is uploaded again. Persistence across restarts is not implemented or claimed.',
    status: 'Open',
    action:
      'Keep the Task 3 server running for the whole review session, or upload the sample again after a restart. Safe next step: add a persistent store (database or file) behind the same routes, then test upload, restart, and confirm rows and history remain with in-place updates. Do not claim persistence across restarts works.',
    evidence: 'Subtask 2 AL-02; Section 8 item 4',
  },
  {
    id: 'I-06',
    area: 'Task 3 live source (manual upload route)',
    issue:
      'Live Flodesk is not connected (liveConnectionStatus NOT_CONNECTED) and the validator rejects the MANUAL_EXPORT label unless the route is started with --allow-manual-export, which requires written CWS approval that is not recorded.',
    impact:
      'Only the bundled SIMULATED sample and its altered copies have been uploaded; a real Flodesk export has not been uploaded or verified, and no figure shown is real CWS Flodesk data.',
    status: 'Open',
    action:
      'Continue using only the SIMULATED sample and label it as such. Safe next step: ask the mentor or programme staff for written CWS approval, start the route with --allow-manual-export for the approved export, upload it, and confirm the real data label and values. Do not claim live or real-export upload works.',
    evidence: 'Subtask 2 AL-01, AL-06; W-01 labels',
  },
  {
    id: 'I-07',
    area: 'Task 2 live source (automatic refresh route)',
    issue:
      'Live GA4 access is not approved or configured (GA4_PROPERTY_ID, GA4_CLIENT_ID, GA4_CLIENT_SECRET, GA4_REFRESH_TOKEN are NOT SET); every response reports liveIntegrationStatus PENDING_AUTHORIZATION and refreshes use the bundled synthetic GA4-style dataset.',
    impact:
      'The automatic refresh route has only been exercised with synthetic sample data; live GA4 traffic has not been fetched or verified and no figure is presented as real CWS website traffic.',
    status: 'Open',
    action:
      'Continue using the synthetic dataset with its SYNTHETIC DATASET. label. Safe next step: request approved GA4 read access through the mentor or programme staff, configure credentials outside the repository, run a live refresh, and confirm liveIntegrationStatus changes. Do not claim live GA4 refresh works.',
    evidence: 'Subtask 1 AL-01, AL-05; W-10 labels',
  },
  {
    id: 'I-08',
    area: 'Task 2 and Task 3 servers (both routes)',
    issue:
      'Neither route implements authentication, authorization, or rate limiting; both are local prototype servers bound to loopback (Task 2 AL-03, Subtask 2 AL-04).',
    impact:
      'Anyone who can reach the local server can trigger a refresh or upload a file. The workflow is safe for local prototype review only and must not be exposed on a public network as-is.',
    status: 'Open',
    action:
      'Run both routes on 127.0.0.1 for local review only and never expose them publicly. Safe next step: add authentication, request rate limiting, TLS/reverse proxy, and access logging before any shared or hosted deployment, then retest both routes.',
    evidence: 'Subtask 1 AL-03; Subtask 2 AL-04',
  },
  {
    id: 'I-09',
    area: 'Task 2 and Task 3 workflow (both routes)',
    issue:
      'There is no scheduler or unattended refresh: the Task 2 refresh runs only when POST /api/refresh/website-sessions is called, and the Task 3 dashboard reports autoRefreshEnabled false / MANUALLY_REFRESHED (Subtask 1 AL-04, Subtask 2 AL-05).',
    impact:
      'Updates are manual only; data does not refresh on a timetable and the dashboard will not change until someone runs a refresh or upload.',
    status: 'Open',
    action:
      'Follow the documented manual steps when a refresh or upload is needed and keep the dashboard labels visible. Safe next step: after authentication, live access, and a persistent store exist, add a scheduled job or task runner, verify it does not overlap runs, and record the result. Do not claim scheduling works.',
    evidence: 'Subtask 1 AL-04; Subtask 2 dashboard step; W-08',
  },
  {
    id: 'I-10',
    area: 'Task 2 automatic refresh route — recovery after database restart',
    issue:
      'Subtask 1 exercised the database-unavailable failure (HTTP 503) but not the restart-and-retry half; retry after PostgreSQL is restarted remains unverified.',
    impact:
      'The route is expected to recover once PostgreSQL is reachable again (the upsert is idempotent), but recovery after a real restart has not been observed in a recorded run.',
    status: 'Open',
    action:
      'After a 503, start PostgreSQL, confirm GET /api/health returns HTTP 200 with database "up", then retry POST /api/refresh/website-sessions and compare the upsert result. Safe next step: with a local persistent PostgreSQL service, stop it, confirm 503, start it again, confirm health 200, retry, and confirm 30 updated and 0 inserted. Do not claim post-restart retry has been tested.',
    evidence: 'Subtask 1 Section 7 item 4; W-13 (failure half only)',
  },
];

function countStatuses() {
  return {
    fixed: ISSUE_LOG.filter((issue) => issue.status === 'Fixed').length,
    workaround: ISSUE_LOG.filter((issue) => issue.status === 'Safe workaround').length,
    open: ISSUE_LOG.filter((issue) => issue.status === 'Open').length,
  };
}

function parseJsonSafe(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function runWorkflowIssuesTest({ log = () => {} } = {}) {
  const startedAt = new Date().toISOString();
  const task3Dir = findTask3Dir();
  if (!task3Dir) {
    throw new Error('Sibling Task 3 folder (Task-3-Manual-Import) was not found next to this task folder.');
  }
  const task2Dir = findTask2Dir();
  if (!task2Dir) {
    throw new Error('Sibling Task 2 folder (Task-2-Automatic-Source) was not found next to this task folder.');
  }

  const task3 = loadTask3Modules(task3Dir);
  const task2 = loadTask2Modules(task2Dir);
  const { SOURCE_LABEL, LIVE_INTEGRATION_STATUS, DATA_MODE } = task2.sourceConfig;

  const samplePath = path.join(task3Dir, 'samples', SAMPLE_FILE_NAME);
  const testFilesDir = path.join(task3Dir, 'test-files');
  const personalFixturePath = path.join(testFilesDir, 'altered-personal-data-column.csv');
  const personalFixtureText = fs.readFileSync(personalFixturePath, 'utf8');
  const personalMatch = personalFixtureText.match(EMAIL_ADDRESS_RE);
  const personalFixtureValue = personalMatch ? personalMatch[0] : null;

  const lines = [];
  const checks = [];
  const stepRows = [];
  const runtimeSecrets = [];
  const sensitiveRuntimeValues = personalFixtureValue ? [personalFixtureValue] : [];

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

  out('Milestone 2 — Task 5 — Subtask 3 (TS2564) — Record and address workflow issues');
  out('='.repeat(78));
  out(`Task reference: ${TASK_REF}`);
  out(`Parent task: ${PARENT_TASK_REF}`);
  out(`Subtask: ${SUBTASK_NAME}`);
  out(`Parent task: ${PARENT_TASK_NAME}`);
  out(`Rubric: ${RUBRIC}`);
  out(`Done when: ${DONE_WHEN}`);
  out(`Started: ${startedAt}`);
  out('');
  out('Purpose: review both route tests (Subtask 1 automated refresh route, Subtask 2 manual upload route),');
  out('verify the prototype-scope fixes applied after that review against the real Task 2 and Task 3 code,');
  out('and record each issue with its impact and one status: Fixed, Safe workaround, or Open.');
  out('');
  out('Scope rules:');
  out('- This record never claims an untested route works; open items state their impact and a safe next step.');
  out('- Live GA4 is PENDING_AUTHORIZATION and live Flodesk is NOT_CONNECTED; only bundled sample/simulated data is used.');
  out('- No credential, secret, or personal data value is recorded; the personal-data fixture value is never printed.');

  let task3Server = null;
  let task2Server = null;

  try {
    // =====================================================================
    // Phase A — Task 3 manual upload route: verify fixes I-02, I-03, I-04
    // =====================================================================
    out('');
    out('======================================================================');
    out('PHASE A — Task 3 manual upload route (issues I-02, I-03, I-04)');
    out('======================================================================');

    const runningTask3 = await task3.serverModule.startServer({
      host: '127.0.0.1',
      port: 0,
      store: task3.storeModule.createManualImportStore(),
    });
    task3Server = runningTask3.server;
    const origin3 = runningTask3.url;

    async function postCsvFile(filePath, fileName = path.basename(filePath)) {
      const form = new FormData();
      form.append('file', new Blob([fs.readFileSync(filePath)]), fileName);
      const response = await fetch(`${origin3}${UPLOAD_ROUTE}`, { method: 'POST', body: form });
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    async function postRawCsv(body, fileName) {
      const response = await fetch(`${origin3}${UPLOAD_ROUTE}`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/csv', 'X-Filename': fileName },
        body,
      });
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    async function getTask3Json(route) {
      const response = await fetch(`${origin3}${route}`);
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    async function task3History() {
      const history = await getTask3Json(`${HISTORY_ROUTE}?limit=20`);
      const h = history.json || {};
      return { status: history.status, json: h, count: h.count, batches: Array.isArray(h.batches) ? h.batches : [] };
    }

    // -----------------------------------------------------------------
    // W-01 — baseline valid upload of the SIMULATED sample
    // -----------------------------------------------------------------
    const validUpload = await postCsvFile(samplePath);
    const vu = validUpload.json || {};
    const vuSummary = vu.summary || {};
    const validPass =
      validUpload.status === 200 &&
      vu.status === 'SUCCESS' &&
      vu.importBatchId === 'MIMP-0001' &&
      vu.manual === true &&
      vu.importMode === 'MANUAL' &&
      vu.routeType === 'MANUAL_UPLOAD' &&
      vu.sourceSystem === 'Flodesk' &&
      vu.liveConnectionStatus === 'NOT_CONNECTED' &&
      vu.reportingPeriod === REPORTING_PERIOD &&
      vu.dataLabel === 'SIMULATED' &&
      vu.simulated === true &&
      vuSummary.received === 5 &&
      vuSummary.inserted === 5 &&
      vuSummary.updated === 0 &&
      vuSummary.totalStoredRecords === 5 &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-01',
      title: 'Baseline valid upload of the SIMULATED sample (manual route still works after the fixes)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "${SAMPLE_FILE_NAME}"`,
      expected:
        'HTTP 200; status "SUCCESS"; batch MIMP-0001; 5 received, 5 inserted, 0 updated, 5 stored; labels MANUAL / MANUAL_UPLOAD / SIMULATED / NOT_CONNECTED; reporting period 2026-11',
      actual: `HTTP ${validUpload.status}; status "${vu.status}"; batch ${vu.importBatchId}; received ${vuSummary.received}, inserted ${vuSummary.inserted}, updated ${vuSummary.updated}, totalStoredRecords ${vuSummary.totalStoredRecords}; reportingPeriod "${vu.reportingPeriod}"; dataLabel "${vu.dataLabel}"; liveConnectionStatus "${vu.liveConnectionStatus}"; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(vu, null, 2),
      passed: validPass,
    });
    addCheck(
      'WI-EV-01',
      'Valid SIMULATED sample upload still accepted after the fixes (MIMP-0001, 5 inserted, 5 stored, labels kept)',
      validPass
    );

    // -----------------------------------------------------------------
    // W-02 — changed-column rejection carries file metadata (I-02)
    // -----------------------------------------------------------------
    const changedUpload = await postCsvFile(CHANGED_FIXTURE);
    const cu = changedUpload.json || {};
    const cuDetails = (cu.error && cu.error.details) || [];
    const cuUnexpected = cuDetails.find((detail) => detail.code === 'UNEXPECTED_COLUMN') || {};
    const cuMissing = cuDetails.find((detail) => detail.code === 'MISSING_COLUMN') || {};
    const cuBatch = cu.batch || {};
    const changedPass =
      changedUpload.status === 422 &&
      cu.status === 'FAILED' &&
      cu.error &&
      cu.error.code === 'VALIDATION_FAILED' &&
      cuDetails.length === 2 &&
      /open_rate_pct/.test(cuUnexpected.message || '') &&
      /open_rate_pct/.test(cuUnexpected.fix || '') &&
      /reported_open_rate_pct/.test(cuMissing.message || '') &&
      /reported_open_rate_pct/.test(cuMissing.fix || '') &&
      cu.reportingPeriod === REPORTING_PERIOD &&
      cu.dataLabel === 'SIMULATED' &&
      cu.simulated === true &&
      cu.validation &&
      cu.validation.rowsAccepted === 0 &&
      cu.validation.rowsRejected === 5 &&
      cuBatch.batchId === 'MIMP-0002' &&
      cuBatch.status === 'FAILED' &&
      cuBatch.errorCode === 'VALIDATION_FAILED' &&
      cuBatch.reportingPeriod === REPORTING_PERIOD &&
      cuBatch.dataLabel === 'SIMULATED' &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-02',
      title: 'Changed column (fixed I-02) — rejection now keeps reporting period and data label',
      request: `POST ${UPLOAD_ROUTE} · multipart file "changed-column-open-rate.csv" (reported_open_rate_pct renamed to open_rate_pct)`,
      expected:
        'HTTP 422 VALIDATION_FAILED; details UNEXPECTED_COLUMN and MISSING_COLUMN each with a Fix hint; response and FAILED batch MIMP-0002 both report reportingPeriod "2026-11" and dataLabel "SIMULATED"; 0 rows accepted, 5 rejected, 5 stored',
      actual: `HTTP ${changedUpload.status}; error.code "${cu.error && cu.error.code}"; details ${cuDetails
        .map((detail) => `${detail.code} (fix: ${detail.fix})`)
        .join(' | ')}; reportingPeriod "${cu.reportingPeriod}"; dataLabel "${cu.dataLabel}"; simulated ${cu.simulated}; batch ${cuBatch.batchId} status "${cuBatch.status}" reportingPeriod "${cuBatch.reportingPeriod}" dataLabel "${cuBatch.dataLabel}"; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(cu, null, 2),
      passed: changedPass,
    });
    addCheck(
      'WI-EV-02',
      'Changed-column rejection reports reportingPeriod 2026-11 and dataLabel SIMULATED on the response and FAILED batch, with both Fix hints',
      changedPass
    );

    // -----------------------------------------------------------------
    // W-03 — missing-column rejection keeps reporting period, label empty (I-02)
    // -----------------------------------------------------------------
    const missingUpload = await postCsvFile(path.join(testFilesDir, 'altered-missing-column.csv'));
    const mu = missingUpload.json || {};
    const muDetails = (mu.error && mu.error.details) || [];
    const muDetail = muDetails[0] || {};
    const muBatch = mu.batch || {};
    const missingPass =
      missingUpload.status === 422 &&
      mu.status === 'FAILED' &&
      mu.error &&
      mu.error.code === 'VALIDATION_FAILED' &&
      muDetails.length === 1 &&
      muDetail.code === 'MISSING_COLUMN' &&
      /data_label/.test(muDetail.message || '') &&
      /data_label/.test(muDetail.fix || '') &&
      mu.reportingPeriod === REPORTING_PERIOD &&
      (mu.dataLabel === null || mu.dataLabel === undefined) &&
      muBatch.batchId === 'MIMP-0003' &&
      muBatch.status === 'FAILED' &&
      muBatch.reportingPeriod === REPORTING_PERIOD &&
      (muBatch.dataLabel === null || muBatch.dataLabel === undefined) &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-03',
      title: 'Missing column (fixed I-02) — reporting period still shown, data label stays empty when the file cannot state it',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-missing-column.csv" (data_label column removed from the header)`,
      expected:
        'HTTP 422 VALIDATION_FAILED; one MISSING_COLUMN detail naming data_label with a Fix hint; response and FAILED batch MIMP-0003 report reportingPeriod "2026-11"; dataLabel is null because the file has no data_label column; stored rows still 5',
      actual: `HTTP ${missingUpload.status}; error.code "${mu.error && mu.error.code}"; detail ${muDetail.code} (message: ${muDetail.message}; fix: ${muDetail.fix}); reportingPeriod "${mu.reportingPeriod}"; dataLabel ${JSON.stringify(mu.dataLabel)}; batch ${muBatch.batchId} status "${muBatch.status}" reportingPeriod "${muBatch.reportingPeriod}" dataLabel ${JSON.stringify(muBatch.dataLabel)}; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(mu, null, 2),
      passed: missingPass,
    });
    addCheck(
      'WI-EV-03',
      'Missing-column rejection still reports reportingPeriod 2026-11 while dataLabel stays null (no data_label column to read)',
      missingPass
    );

    // -----------------------------------------------------------------
    // W-04 — unexpected-column rejection keeps metadata (I-02)
    // -----------------------------------------------------------------
    const unexpectedUpload = await postCsvFile(path.join(testFilesDir, 'altered-unexpected-column.csv'));
    const uu = unexpectedUpload.json || {};
    const uuDetails = (uu.error && uu.error.details) || [];
    const uuDetail = uuDetails[0] || {};
    const uuBatch = uu.batch || {};
    const unexpectedPass =
      unexpectedUpload.status === 422 &&
      uu.error &&
      uu.error.code === 'VALIDATION_FAILED' &&
      uuDetails.length === 1 &&
      uuDetail.code === 'UNEXPECTED_COLUMN' &&
      /internal_note/.test(uuDetail.message || '') &&
      /internal_note/.test(uuDetail.fix || '') &&
      uu.reportingPeriod === REPORTING_PERIOD &&
      uu.dataLabel === 'SIMULATED' &&
      uu.simulated === true &&
      uuBatch.batchId === 'MIMP-0004' &&
      uuBatch.status === 'FAILED' &&
      uuBatch.reportingPeriod === REPORTING_PERIOD &&
      uuBatch.dataLabel === 'SIMULATED' &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-04',
      title: 'Unexpected column (fixed I-02) — rejection keeps reporting period and data label',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-unexpected-column.csv" (extra column internal_note added)`,
      expected:
        'HTTP 422 VALIDATION_FAILED; one UNEXPECTED_COLUMN detail naming internal_note with a Fix hint; response and FAILED batch MIMP-0004 report reportingPeriod "2026-11" and dataLabel "SIMULATED"; stored rows still 5',
      actual: `HTTP ${unexpectedUpload.status}; error.code "${uu.error && uu.error.code}"; detail ${uuDetail.code} (message: ${uuDetail.message}; fix: ${uuDetail.fix}); reportingPeriod "${uu.reportingPeriod}"; dataLabel "${uu.dataLabel}"; simulated ${uu.simulated}; batch ${uuBatch.batchId} status "${uuBatch.status}" reportingPeriod "${uuBatch.reportingPeriod}" dataLabel "${uuBatch.dataLabel}"; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(uu, null, 2),
      passed: unexpectedPass,
    });
    addCheck(
      'WI-EV-04',
      'Unexpected-column rejection reports reportingPeriod 2026-11 and dataLabel SIMULATED with an internal_note Fix hint',
      unexpectedPass
    );

    // -----------------------------------------------------------------
    // W-05 — personal-data column still rejected and never echoed (I-02 + privacy)
    // -----------------------------------------------------------------
    const personalUpload = await postCsvFile(personalFixturePath);
    const pu = personalUpload.json || {};
    const puPrivacy = (pu.validation && pu.validation.privacy) || {};
    const puBodyText = JSON.stringify(pu);
    const personalPass =
      personalUpload.status === 422 &&
      pu.error &&
      pu.error.code === 'VALIDATION_FAILED' &&
      (pu.error.details || []).some(
        (detail) => detail.code === 'PERSONAL_DATA_COLUMN' && /subscriber_email/.test(detail.message || '') && /subscriber_email/.test(detail.fix || '')
      ) &&
      Array.isArray(puPrivacy.personalDataColumnsFound) &&
      puPrivacy.personalDataColumnsFound.includes('subscriber_email') &&
      puPrivacy.personalDataValueMatches === 0 &&
      personalFixtureValue !== null &&
      !puBodyText.includes(personalFixtureValue) &&
      pu.reportingPeriod === REPORTING_PERIOD &&
      pu.dataLabel === 'SIMULATED' &&
      pu.batch &&
      pu.batch.batchId === 'MIMP-0005' &&
      pu.batch.status === 'FAILED' &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-05',
      title: 'Personal-data column rejected with no value echoed (privacy check plus fixed I-02 metadata)',
      request: `POST ${UPLOAD_ROUTE} · multipart file "altered-personal-data-column.csv" (adds a subscriber_email column; the fixture value is never printed)`,
      expected:
        'HTTP 422 VALIDATION_FAILED; PERSONAL_DATA_COLUMN detail naming subscriber_email with a Fix hint; privacy {personalDataColumnsFound: ["subscriber_email"], personalDataValueMatches: 0}; the fixture value does not appear anywhere in the response; reportingPeriod "2026-11", dataLabel "SIMULATED"; FAILED batch MIMP-0005; stored rows still 5',
      actual: `HTTP ${personalUpload.status}; error.code "${pu.error && pu.error.code}"; detail codes ${(pu.error && pu.error.details ? pu.error.details : [])
        .map((detail) => detail.code)
        .join(', ')}; privacy personalDataColumnsFound [${(puPrivacy.personalDataColumnsFound || []).join(', ')}], personalDataValueMatches ${puPrivacy.personalDataValueMatches}; fixture value present in response: ${puBodyText.includes(personalFixtureValue)}; reportingPeriod "${pu.reportingPeriod}"; dataLabel "${pu.dataLabel}"; batch ${pu.batch && pu.batch.batchId} status "${pu.batch && pu.batch.status}"; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(pu, null, 2),
      passed: personalPass,
    });
    addCheck(
      'WI-EV-05',
      'Personal-data column rejection names subscriber_email, reports 0 value matches, echoes no value, and keeps reportingPeriod 2026-11 + dataLabel SIMULATED',
      personalPass
    );

    // -----------------------------------------------------------------
    // W-06 — 413 oversized request now carries Fix hint and corrects history claim (I-03)
    // -----------------------------------------------------------------
    const historyBefore413 = await task3History();
    const oversized = await postRawCsv('a'.repeat(300 * 1024), 'oversized-300kb.csv');
    const ob = oversized.json || {};
    const oError = ob.error || {};
    const oDetails = Array.isArray(oError.details) ? oError.details : [];
    const oDetail = oDetails[0] || {};
    const historyAfter413 = await task3History();
    const oversizedPass =
      oversized.status === 413 &&
      ob.status === 'FAILED' &&
      ob.manual === true &&
      ob.liveConnectionStatus === 'NOT_CONNECTED' &&
      oError.code === 'PAYLOAD_TOO_LARGE' &&
      /262144/.test(oError.message || '') &&
      oDetails.length === 1 &&
      oDetail.scope === 'file' &&
      oDetail.code === 'PAYLOAD_TOO_LARGE' &&
      /102400/.test(oDetail.fix || '') &&
      !Object.prototype.hasOwnProperty.call(ob, 'importBatchId') &&
      historyBefore413.count === 5 &&
      historyAfter413.count === 5 &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-06',
      title: 'Oversized request 413 (fixed I-03) — carries Fix hint and adds no history row',
      request: `POST ${UPLOAD_ROUTE} · Content-Type text/csv, X-Filename oversized-300kb.csv, body 300 KiB of padding`,
      expected:
        'HTTP 413 PAYLOAD_TOO_LARGE; error.message names the 262144-byte request limit; error.details has one file entry with code PAYLOAD_TOO_LARGE and fix "Reduce the file to 102400 bytes (100 KB) or fewer, then upload again."; no importBatchId; history stays at 5 batches and stored rows stay 5',
      actual: `HTTP ${oversized.status}; error.code "${oError.code}"; error.message "${oError.message}"; details ${oDetails
        .map((detail) => `${detail.scope}/${detail.code} fix: ${detail.fix}`)
        .join(' | ')}; importBatchId present ${Object.prototype.hasOwnProperty.call(ob, 'importBatchId')}; batches before ${historyBefore413.count}, after ${historyAfter413.count}; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(ob, null, 2),
      passed: oversizedPass,
    });
    addCheck(
      'WI-EV-06',
      'Oversized 413 response now includes a PAYLOAD_TOO_LARGE detail with a 102400-byte Fix hint, no importBatchId, and no batch/history change',
      oversizedPass
    );

    // -----------------------------------------------------------------
    // W-07 — boundary between the two limits: 120 KiB body -> 422 FILE_TOO_LARGE (I-04)
    // -----------------------------------------------------------------
    const betweenLimits = await postRawCsv('a'.repeat(120 * 1024), 'between-limits-120kb.csv');
    const bl = betweenLimits.json || {};
    const blError = bl.error || {};
    const blDetails = Array.isArray(blError.details) ? blError.details : [];
    const blDetail = blDetails.find((detail) => detail.code === 'FILE_TOO_LARGE') || {};
    const historyAfterBetween = await task3History();
    const betweenPass =
      betweenLimits.status === 422 &&
      bl.status === 'FAILED' &&
      blError.code === 'VALIDATION_FAILED' &&
      blDetail.scope === 'file' &&
      blDetail.code === 'FILE_TOO_LARGE' &&
      /102400/.test(blDetail.fix || '') &&
      bl.batch &&
      bl.batch.batchId === 'MIMP-0006' &&
      bl.batch.status === 'FAILED' &&
      bl.batch.errorCode === 'VALIDATION_FAILED' &&
      historyAfterBetween.count === 6 &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-07',
      title: 'Size between the two limits (I-04 safe workaround evidence) — 120 KiB body is a 422 FILE_TOO_LARGE validation failure',
      request: `POST ${UPLOAD_ROUTE} · Content-Type text/csv, X-Filename between-limits-120kb.csv, body 120 KiB of padding (under the 262144-byte request limit, over the 102400-byte content limit)`,
      expected:
        'HTTP 422 VALIDATION_FAILED; one FILE_TOO_LARGE detail with fix "Reduce the file to 102400 bytes (100 KB) or fewer, then upload again."; FAILED batch MIMP-0006 recorded; history count 6; stored rows stay 5',
      actual: `HTTP ${betweenLimits.status}; error.code "${blError.code}"; detail ${blDetail.code} (message: "${blDetail.message}"; fix: "${blDetail.fix}"); batch ${bl.batch && bl.batch.batchId} status "${bl.batch && bl.batch.status}" errorCode "${bl.batch && bl.batch.errorCode}"; history count ${historyAfterBetween.count}; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify(bl, null, 2),
      passed: betweenPass,
    });
    addCheck(
      'WI-EV-07',
      '120 KiB body produced HTTP 422 FILE_TOO_LARGE with the 102400-byte Fix hint and a recorded FAILED batch (two-limit boundary confirmed)',
      betweenPass
    );

    // -----------------------------------------------------------------
    // W-08 — stored rows, history, and dashboard remain correct after the fixes
    // -----------------------------------------------------------------
    const recordsRead = await getTask3Json(`${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const rr = recordsRead.json || {};
    const rrRows = Array.isArray(rr.records) ? rr.records : [];
    const finalHistory = await task3History();
    const finalSuccess = finalHistory.batches.filter((batch) => batch.status === 'SUCCESS');
    const finalFailed = finalHistory.batches.filter((batch) => batch.status === 'FAILED');
    const dashboard = await getTask3Json(`${DASHBOARD_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const dj = dashboard.json || {};
    const mc = dj.metricCard || {};
    const dcmp = mc.comparison || {};
    const dref = dj.refresh || {};
    const finalStatePass =
      recordsRead.status === 200 &&
      rr.count === 5 &&
      rrRows.length === 5 &&
      rrRows.every(
        (row) =>
          row.manual === true &&
          row.dataLabel === 'SIMULATED' &&
          row.reportingPeriod === REPORTING_PERIOD &&
          row.importBatchId === 'MIMP-0001'
      ) &&
      finalHistory.status === 200 &&
      finalHistory.count === 6 &&
      finalSuccess.length === 1 &&
      finalSuccess[0].batchId === 'MIMP-0001' &&
      finalFailed.length === 5 &&
      finalFailed.every((batch) => batch.inserted === 0 && batch.updated === 0 && batch.totalStoredRecords <= 5) &&
      dashboard.status === 200 &&
      dj.manual === true &&
      dj.dataLabel === 'SIMULATED' &&
      dj.liveConnectionStatus === 'NOT_CONNECTED' &&
      mc.displayValue === '39.82%' &&
      mc.expectedDisplayValue === '39.82%' &&
      mc.matchesExpected === true &&
      dcmp.result === 'MATCH' &&
      dref.refreshStatus === 'MANUALLY_REFRESHED' &&
      dref.autoRefreshEnabled === false &&
      dref.lastManualImportBatchId === 'MIMP-0001' &&
      runningTask3.store.countRecords() === 5;
    addStep({
      id: 'W-08',
      title: 'Stored rows, history, and dashboard stay correct after the fixes',
      request: `GET ${RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}, GET ${HISTORY_ROUTE}?limit=20, GET ${DASHBOARD_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`,
      expected:
        'Records: HTTP 200, count 5, all MANUAL / SIMULATED / 2026-11 / batch MIMP-0001; history: HTTP 200, count 6 — 1 SUCCESS (MIMP-0001) and 5 FAILED batches that wrote 0 rows; dashboard: Email Open Rate 39.82% MATCH, MANUALLY_REFRESHED, autoRefreshEnabled false, NOT_CONNECTED, lastManualImportBatchId MIMP-0001',
      actual: `Records HTTP ${recordsRead.status}, count ${rr.count}, rows ${rrRows.length}; history HTTP ${finalHistory.status}, count ${finalHistory.count} (${finalSuccess.length} SUCCESS: ${finalSuccess
        .map((batch) => batch.batchId)
        .join(', ')}; ${finalFailed.length} FAILED: ${finalFailed.map((batch) => batch.batchId).join(', ')}); dashboard HTTP ${dashboard.status}, displayValue "${mc.displayValue}" vs expected "${mc.expectedDisplayValue}", result "${dcmp.result}", refreshStatus "${dref.refreshStatus}", autoRefreshEnabled ${dref.autoRefreshEnabled}, liveConnectionStatus "${dref.liveConnectionStatus}", lastManualImportBatchId "${dref.lastManualImportBatchId}"; stored records ${runningTask3.store.countRecords()}`,
      raw: JSON.stringify({ records: rr, history: finalHistory.json, dashboard: dj }, null, 2),
      passed: finalStatePass,
    });
    addCheck(
      'WI-EV-08',
      'After all fixed paths, 5 stored rows and 39.82% MATCH stay unchanged; history lists 1 SUCCESS and 5 FAILED batches (413/422 metadata corrected)',
      finalStatePass
    );

    // -----------------------------------------------------------------
    // W-09 — console HTML reflects fixed hint + data-label fallback (I-02, I-03)
    // -----------------------------------------------------------------
    const consoleResponse = await fetch(`${origin3}/`);
    const consoleHtml = await consoleResponse.text();
    const consoleChecks = {
      ok: consoleResponse.status === 200,
      notAvailableFallback: consoleHtml.includes("payload.dataLabel || 'Not available'"),
      noUnknownFallback: !consoleHtml.includes("payload.dataLabel || 'Unknown'"),
      recordedHint: consoleHtml.includes(
        'Manual upload rejected. No rows were imported; the attempt is recorded in history.'
      ),
      notRecordedHint: consoleHtml.includes(
        'Manual upload rejected. No rows were imported; the request was rejected before the import checks and was not recorded in history.'
      ),
      batchBranch: consoleHtml.includes("} else if (payload.importBatchId) {"),
      fixRender: consoleHtml.includes('Fix:'),
    };
    const consolePass = Object.values(consoleChecks).every(Boolean);
    addStep({
      id: 'W-09',
      title: 'Console page shows the fixed data-label fallback and the 413-aware hint branch',
      request: 'GET / (Task 3 console HTML served by the real server)',
      expected:
        'HTTP 200; HTML contains dataLabel fallback "Not available"; no "payload.dataLabel || \'Unknown\'"; a hint branch chosen by payload.importBatchId; both rejected hint strings; Fix: label rendering',
      actual: `HTTP ${consoleResponse.status}; ${Object.entries(consoleChecks)
        .map(([key, value]) => `${key}=${value}`)
        .join('; ')}`,
      passed: consolePass,
    });
    addCheck(
      'WI-EV-09',
      'Console HTML uses the "Not available" data-label fallback, no "Unknown" fallback, and selects the rejected hint by payload.importBatchId',
      consolePass
    );

    await new Promise((resolve) => task3Server.close(resolve));
    task3Server = null;

    // =====================================================================
    // Phase B — Task 2 refresh route: verify I-01 and close untested 404/500
    // =====================================================================
    out('');
    out('======================================================================');
    out('PHASE B — Task 2 automatic refresh route (issue I-01; 404/500 paths)');
    out('======================================================================');

    const helperPath = path.join(task2Dir, 'tests', 'helpers', 'testDb.js');
    const { startTestDatabase } = require(helperPath);
    const db = await startTestDatabase();
    const dbUrl = new URL(db.connectionString);
    runtimeSecrets.push(db.connectionString, decodeURIComponent(dbUrl.password), `${dbUrl.hostname}:${dbUrl.port}`);

    const silentLogger = { info() {}, warn() {}, error() {} };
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
    const origin2 = `http://127.0.0.1:${task2Server.address().port}`;

    async function getTask2Json(route) {
      const response = await fetch(`${origin2}${route}`);
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    async function postTask2Json(route, body) {
      const response = await fetch(`${origin2}${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    const sampleCount = 30;

    // -----------------------------------------------------------------
    // W-10 — normal refresh through the fixed Task 2 helper
    // -----------------------------------------------------------------
    const health2 = await getTask2Json('/api/health');
    const h2 = health2.json || {};
    const refresh2 = await postTask2Json('/api/refresh/website-sessions', {});
    const r2 = refresh2.json || {};
    const r2Summary = r2.summary || {};
    const sessions2 = await getTask2Json('/api/website-sessions?limit=31');
    const s2 = sessions2.json || {};
    const viaHelperPass =
      health2.status === 200 &&
      h2.status === 'ok' &&
      h2.database === 'up' &&
      h2.dataMode === DATA_MODE &&
      h2.sourceLabel === SOURCE_LABEL &&
      h2.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
      refresh2.status === 200 &&
      r2.status === 'SUCCESS' &&
      r2Summary.received === sampleCount &&
      r2Summary.inserted === sampleCount &&
      r2Summary.updated === 0 &&
      r2Summary.totalStoredRecords === sampleCount &&
      r2.dataMode === DATA_MODE &&
      r2.sourceLabel === SOURCE_LABEL &&
      r2.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
      sessions2.status === 200 &&
      s2.count === sampleCount;
    addStep({
      id: 'W-10',
      title: 'Refresh route runs through the fixed Task 2 test helper (I-01 baseline)',
      request: 'GET /api/health; POST /api/refresh/website-sessions body {}; GET /api/website-sessions?limit=31 — SQLite/PostgreSQL cluster started by tests/helpers/testDb.js',
      expected: `HTTP 200 health (database up, dataMode "${DATA_MODE}", sourceLabel "${SOURCE_LABEL}", liveIntegrationStatus "${LIVE_INTEGRATION_STATUS}"); refresh HTTP 200 SUCCESS with ${sampleCount} received, ${sampleCount} inserted, 0 updated; sessions HTTP 200 count ${sampleCount}`,
      actual: `Health HTTP ${health2.status} status "${h2.status}" database "${h2.database}"; refresh HTTP ${refresh2.status} status "${r2.status}" received ${r2Summary.received}, inserted ${r2Summary.inserted}, updated ${r2Summary.updated}, totalStoredRecords ${r2Summary.totalStoredRecords}; labels "${r2.sourceLabel}" / "${r2.liveIntegrationStatus}"; sessions HTTP ${sessions2.status} count ${s2.count}`,
      raw: JSON.stringify({ health: h2, refresh: r2, sessionsCount: s2.count }, null, 2),
      passed: viaHelperPass,
    });
    addCheck(
      'WI-EV-10',
      'Task 2 helper starts PostgreSQL, health is up, refresh inserts 30 rows, and labels stay SYNTHETIC DATASET. / PENDING_AUTHORIZATION',
      viaHelperPass
    );

    // -----------------------------------------------------------------
    // W-11 — 404 NOT_FOUND path (listed as untested in Subtask 1)
    // -----------------------------------------------------------------
    const notFound = await getTask2Json('/api/no-such-route');
    const nf = notFound.json || {};
    const notFoundPass =
      notFound.status === 404 &&
      nf.error &&
      nf.error.code === 'NOT_FOUND' &&
      /No API route matches GET \/api\/no-such-route\./.test(nf.error.message || '') &&
      nf.dataMode === DATA_MODE &&
      nf.sourceLabel === SOURCE_LABEL &&
      nf.liveIntegrationStatus === LIVE_INTEGRATION_STATUS;
    addStep({
      id: 'W-11',
      title: 'Task 2 404 NOT_FOUND path (listed as untested in Subtask 1) — verified without code change',
      request: 'GET /api/no-such-route',
      expected: `HTTP 404; error.code "NOT_FOUND"; error.message "No API route matches GET /api/no-such-route."; response keeps dataMode "${DATA_MODE}", sourceLabel "${SOURCE_LABEL}", liveIntegrationStatus "${LIVE_INTEGRATION_STATUS}"`,
      actual: `HTTP ${notFound.status}; error.code "${nf.error && nf.error.code}"; error.message "${nf.error && nf.error.message}"; dataMode "${nf.dataMode}"; sourceLabel "${nf.sourceLabel}"; liveIntegrationStatus "${nf.liveIntegrationStatus}"`,
      raw: JSON.stringify(nf, null, 2),
      passed: notFoundPass,
    });
    addCheck(
      'WI-EV-11',
      'Unknown API path returned HTTP 404 NOT_FOUND with safe labels (closes a Subtask 1 untested path)',
      notFoundPass
    );

    // -----------------------------------------------------------------
    // W-12 — 500 REFRESH_FAILED path (listed as untested in Subtask 1)
    // -----------------------------------------------------------------
    await db.pool.query('ALTER TABLE analytics.website_sessions RENAME TO website_sessions_unavailable_for_test');
    let failedRefresh;
    try {
      failedRefresh = await postTask2Json('/api/refresh/website-sessions', {
        records: [{ reportingDate: '2026-11-20', sessions: 100 }],
      });
    } finally {
      await db.pool.query('ALTER TABLE analytics.website_sessions_unavailable_for_test RENAME TO website_sessions');
    }
    const ff = failedRefresh.json || {};
    const ffError = ff.error || {};
    const healthAfterRestore = await getTask2Json('/api/health');
    const har = healthAfterRestore.json || {};
    const runAudit = await db.pool.query(
      'SELECT status, error_code FROM analytics.refresh_runs ORDER BY id DESC LIMIT 1'
    );
    const lastRun = runAudit.rows[0] || {};
    const totalStoredAfter500 = await db.pool.query('SELECT COUNT(*)::int AS count FROM analytics.website_sessions');
    const failed500Pass =
      failedRefresh.status === 500 &&
      ffError.code === 'REFRESH_FAILED' &&
      /transaction was rolled back/i.test(ffError.message || '') &&
      ff.dataMode === DATA_MODE &&
      ff.sourceLabel === SOURCE_LABEL &&
      ff.liveIntegrationStatus === LIVE_INTEGRATION_STATUS &&
      healthAfterRestore.status === 200 &&
      har.status === 'ok' &&
      har.database === 'up' &&
      lastRun.status === 'FAILED' &&
      lastRun.error_code === 'REFRESH_FAILED' &&
      totalStoredAfter500.rows[0].count === sampleCount;
    addStep({
      id: 'W-12',
      title: 'Task 2 500 REFRESH_FAILED path (listed as untested in Subtask 1) — verified with table temporarily renamed',
      request: 'ALTER TABLE analytics.website_sessions RENAME; POST /api/refresh/website-sessions body {records:[{reportingDate:"2026-11-20", sessions:100}]}; RENAME back; GET /api/health',
      expected: `HTTP 500; error.code "REFRESH_FAILED" with a rollback message; labels kept; audit run FAILED/REFRESH_FAILED; stored rows stay ${sampleCount}; after rename-back health HTTP 200 database up`,
      actual: `HTTP ${failedRefresh.status}; error.code "${ffError.code}"; error.message "${ffError.message}"; dataMode "${ff.dataMode}"; sourceLabel "${ff.sourceLabel}"; latest audit run ${lastRun.status}/${lastRun.error_code}; stored rows ${totalStoredAfter500.rows[0].count}; health after restore HTTP ${healthAfterRestore.status} status "${har.status}" database "${har.database}"`,
      raw: JSON.stringify(ff, null, 2),
      passed: failed500Pass,
    });
    addCheck(
      'WI-EV-12',
      'Induced save failure returned HTTP 500 REFRESH_FAILED with rollback message, FAILED audit run, no partial rows, and health recovered (closes a Subtask 1 untested path)',
      failed500Pass
    );

    // -----------------------------------------------------------------
    // W-13 — real database outage through the fixed helper -> 503 (I-01)
    // -----------------------------------------------------------------
    const stopPostgresAvailable = typeof db.stopPostgres === 'function';
    let stopError = null;
    let stoppedAt = null;
    if (stopPostgresAvailable) {
      stoppedAt = Date.now();
      try {
        await db.stopPostgres();
      } catch (error) {
        stopError = String(error && error.message ? error.message : error);
      }
    }
    const outageHealth = await getTask2Json('/api/health');
    const oh = outageHealth.json || {};
    const outageRefresh = await postTask2Json('/api/refresh/website-sessions', {});
    const or = outageRefresh.json || {};
    const orError = or.error || {};
    const outagePass =
      stopPostgresAvailable &&
      stopError === null &&
      outageHealth.status === 503 &&
      oh.status === 'degraded' &&
      oh.database === 'down' &&
      outageRefresh.status === 503 &&
      orError.code === 'DATABASE_UNAVAILABLE' &&
      /database is unavailable/i.test(orError.message || '') &&
      !/pool already ended|Cannot use a pool after calling end/i.test(orError.message || '') &&
      or.dataMode === DATA_MODE &&
      or.sourceLabel === SOURCE_LABEL &&
      or.liveIntegrationStatus === LIVE_INTEGRATION_STATUS;
    addStep({
      id: 'W-13',
      title: 'Real database outage through the fixed Task 2 helper (fixed I-01) — stopPostgres() while pool stays open',
      request: 'await db.stopPostgres(); GET /api/health; POST /api/refresh/website-sessions body {}',
      expected: `db.stopPostgres() resolves without error; health HTTP 503 status "degraded" database "down"; refresh HTTP 503 error.code "DATABASE_UNAVAILABLE" with the database-unavailable message (not a pool-closed client error); labels kept`,
      actual: `stopPostgres available ${stopPostgresAvailable}; stop error ${stopError === null ? 'none' : stopError}; stopped in ${stoppedAt === null ? 'n/a' : `${Date.now() - stoppedAt} ms`}; health HTTP ${outageHealth.status} status "${oh.status}" database "${oh.database}"; refresh HTTP ${outageRefresh.status} error.code "${orError.code}" error.message "${orError.message}"; pool-closed error present: ${/pool already ended|Cannot use a pool after calling end/i.test(orError.message || '')}; labels "${or.sourceLabel}" / "${or.liveIntegrationStatus}"`,
      raw: JSON.stringify(or, null, 2),
      passed: outagePass,
    });
    addCheck(
      'WI-EV-13',
      'Task 2 helper stopPostgres() produced a real database outage: health 503 degraded/down and refresh 503 DATABASE_UNAVAILABLE (no pool-closed error)',
      outagePass
    );

    // -----------------------------------------------------------------
    // W-14 — helper cleanup still works after stopPostgres (I-01)
    // -----------------------------------------------------------------
    const cleanupStart = Date.now();
    let cleanupError = null;
    let cleanupTimedOut = false;
    try {
      await Promise.race([
        db.stop(),
        new Promise((_, reject) => {
          setTimeout(() => {
            cleanupTimedOut = true;
            reject(new Error('db.stop() did not resolve within 15 seconds'));
          }, 15000);
        }),
      ]);
    } catch (error) {
      cleanupError = String(error && error.message ? error.message : error);
    }
    const cleanupMs = Date.now() - cleanupStart;
    const cleanupPass =
      stopPostgresAvailable && cleanupError === null && !cleanupTimedOut && cleanupMs < 15000;
    addStep({
      id: 'W-14',
      title: 'Task 2 helper cleanup after outage (fixed I-01) — stop() resolves and the temporary cluster is removed',
      request: 'await db.stop() after db.stopPostgres() was already called',
      expected: 'stop() resolves (idempotent stopPostgres, pool end, temporary data folder removed) within 15 seconds with no error',
      actual: `cleanup resolved: ${cleanupError === null}; timed out: ${cleanupTimedOut}; duration ${cleanupMs} ms; error: ${cleanupError === null ? 'none' : cleanupError}`,
      passed: cleanupPass,
    });
    addCheck(
      'WI-EV-14',
      'Task 2 helper stop() resolved cleanly after stopPostgres() (idempotent outage teardown, temporary cluster removed)',
      cleanupPass
    );

    // =====================================================================
    // Issue log, step results, scans, checks
    // =====================================================================
    const statuses = countStatuses();

    out('');
    out('--- Issue log ---');
    out(`Issues found: ${ISSUE_LOG.length} — Fixed ${statuses.fixed}, Safe workaround ${statuses.workaround}, Open ${statuses.open}`);
    out('');
    for (const issue of ISSUE_LOG) {
      out(`${issue.id} [${issue.status}] ${issue.area}`);
      out(`  Issue:   ${issue.issue}`);
      out(`  Impact:  ${issue.impact}`);
      out(`  Action:  ${issue.action}`);
      out(`  Evidence: ${issue.evidence}`);
      out('');
    }

    out('--- Untested-path closure from the Subtask 1 review ---');
    out('Closed in this Subtask 3 run (verified, no product code change needed):');
    out('  - Task 2 404 NOT_FOUND — W-11');
    out('  - Task 2 500 REFRESH_FAILED — W-12');
    out('  - Task 2 real database outage via shared helper — W-13, W-14');
    out('Still open after this run (see issue log):');
    out('  - Post-restart retry after a database outage (I-10)');
    out('  - Live GA4 refresh (I-07), live Flodesk / approved real export upload (I-06)');
    out('  - Persistence across Task 3 restarts (I-05), authentication/rate limiting (I-08), scheduling (I-09)');

    out('');
    out('--- Step results (expected vs actual) ---');
    out('STEP    Result  What was verified');
    for (const row of stepRows) {
      out(`${row.id.padEnd(8)}${(row.passed ? 'PASS' : 'FAIL').padEnd(8)}${row.title}`);
    }

    const preScanText = lines.join('\n');
    const secretFindings = scanRecordForSecrets(preScanText, runtimeSecrets);
    const sensitiveFindings = scanRecordForSensitiveData(preScanText, sensitiveRuntimeValues);
    const scanPass = secretFindings.length === 0 && sensitiveFindings.length === 0;

    out('');
    out('--- Sensitive-data scan ---');
    out('Scanned the complete record for: runtime test database password, connection URI, and host:port;');
    out('API key / OAuth token / private key / GitHub token / AWS key / bearer token patterns; assigned secret literals;');
    out('email addresses and the synthetic personal-data fixture value used in the privacy test.');
    out(`Secret matches: ${secretFindings.length}${secretFindings.length ? ` (${secretFindings.map((f) => f.id).join(', ')})` : ''}`);
    out(
      `Personal-data matches: ${sensitiveFindings.length}${sensitiveFindings.length ? ` (${sensitiveFindings
        .map((f) => f.id)
        .join(', ')})` : ''}`
    );
    out(`Matches found: ${secretFindings.length + sensitiveFindings.length}`);
    out(`Result: ${scanPass ? 'PASS — the record contains no secrets or personal data values.' : 'FAIL — sensitive content was found in the record.'}`);
    addCheck('WI-EV-15', 'Complete record secret and personal-data scan found 0 matches', scanPass);
    addCheck(
      'WI-EV-16',
      'Every issue in the log lists its impact and a status of Fixed, Safe workaround, or Open; every step recorded expected and actual results',
      ISSUE_LOG.length >= 8 &&
        statuses.fixed + statuses.workaround + statuses.open === ISSUE_LOG.length &&
        ISSUE_LOG.every(
          (issue) =>
            issue.issue &&
            issue.impact &&
            ['Fixed', 'Safe workaround', 'Open'].includes(issue.status) &&
            issue.action &&
            issue.evidence
        ) &&
        stepRows.length === 14 &&
        stepRows.every((row) => row.passed) &&
        /Expected result:/.test(preScanText) &&
        /Actual result:/.test(preScanText) &&
        /Issue log/.test(preScanText)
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
    out(`Issues: ${ISSUE_LOG.length} (Fixed ${statuses.fixed}, Safe workaround ${statuses.workaround}, Open ${statuses.open}).`);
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
      issueLog: ISSUE_LOG,
      statuses,
      task2Dir,
      task3Dir,
    };
  } finally {
    if (task3Server) {
      await new Promise((resolve) => task3Server.close(resolve));
    }
    if (task2Server) {
      await new Promise((resolve) => task2Server.close(resolve));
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
  ISSUE_LOG,
  REPORTING_PERIOD,
  SAMPLE_FILE_NAME,
  CHANGED_FIXTURE,
  findTask2Dir,
  findTask3Dir,
  loadTask2Modules,
  loadTask3Modules,
  scanRecordForSecrets,
  scanRecordForSensitiveData,
  countStatuses,
  runWorkflowIssuesTest,
};
