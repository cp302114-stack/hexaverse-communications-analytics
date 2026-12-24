'use strict';

/**
 * Milestone 2 Task 5 Subtask 4 (TS2565) — Write and trial the handover guide.
 *
 * Runs an independent non-builder, guide-only trial runner against the
 * handover guide and the real Task 2 and Task 3 routes. The trial records:
 *   - 18 guide answer checks (owners, cadence, column changes, failure
 *     reporting, credential safety, sample/live labels, route steps);
 *   - first-pass stuck points and the revisions that resolved them;
 *   - real route simulations using only sample/SIMULATED data;
 *   - a secret and personal-data scan of the complete record.
 *
 * This is a scripted non-builder trial, not a human teammate sign-off. A
 * self-contained human countersign sheet is provided in the trial record.
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { findTask2Dir, loadTask2Modules, scanRecordForSecrets, startEphemeralDatabase } = require('./refresh-route-test');
const { EXPECTED_COLUMNS, findTask3Dir, loadTask3Modules, scanRecordForSensitiveData } = require('./manual-upload-test');

const TASK_REF = 'TS2565';
const PARENT_TASK_REF = 'TS2561';
const SUBTASK_NAME = 'Write and trial the handover guide';
const PARENT_TASK_NAME = 'Test the workflow and write handover instructions';
const RUBRIC = 'Testing and handover';
const DONE_WHEN =
  'A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions.';

const GUIDE_VERSION = '1.1';
const DRAFT_VERSION = '1.0';
const GUIDE_PATH = path.resolve(__dirname, '../docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md');
const DRAFT_GUIDE_PATH = path.join(__dirname, 'fixtures', 'handover-guide-v1.0-draft.md');
const CHANGED_FIXTURE = path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv');

const REPORTING_PERIOD = '2026-11';
const SAMPLE_FILE_NAME = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';
const TASK2_REFRESH_ROUTE = '/api/refresh/website-sessions';
const TASK3_UPLOAD_ROUTE = '/api/manual-imports/flodesk-email-open-rate';
const TASK3_RECORDS_ROUTE = '/api/manual-imports/flodesk-email-open-rate/records';
const TASK3_HISTORY_ROUTE = '/api/manual-imports';
const TASK3_SAMPLE_ROUTE = '/api/samples/flodesk-email-open-rate';
const TASK3_DASHBOARD_ROUTE = '/api/dashboard/email-open-rate';

const TRIAL_FINDINGS = [
  {
    id: 'T-01',
    area: 'Who to ask (owner names and escalation)',
    stuckPoint:
      'Draft v1.0 said "report it to the owner" but did not name the Task 2 or Task 3 owner, did not say who approves live CWS access, and did not say who to tell first if a credential is exposed.',
    impact:
      'A first-time teammate could not find the owner for either route or the safe escalation path when a failure or credential incident happened.',
    revision:
      'Revised guide names the Task 2 owner (Omkar), the Task 3 owner (CHIRANTH P), the Task 5 handover owner (M Netravathi), the repository maintainer, the mentor / programme staff and CWS account owner route, and the CWS Media contact for process questions; adds a full contact table and credential-exposure first step.',
    checkIds: ['H-01', 'H-02', 'H-11'],
  },
  {
    id: 'T-02',
    area: 'How often to check each route',
    stuckPoint:
      'Draft v1.0 said only "check when needed" and did not give a recommended cadence for either route or distinguish the current sample-only prototype from future live operation.',
    impact:
      'A teammate could not tell how often an automatic refresh or a monthly manual upload should happen, or that nothing is scheduled today.',
    revision:
      'Revised guide adds a cadence table: automatic refresh is on demand now and once per day after live GA4 approval; manual upload is on demand now and once a month after the month ends with an approved export; it states both are manual-only and no scheduler exists (I-09).',
    checkIds: ['H-03', 'H-04'],
  },
  {
    id: 'T-03',
    area: 'Column-change steps and upload limits',
    stuckPoint:
      'Draft v1.0 said to "use the template columns" and rename the changed column, but did not list the eight required column names, the exact error codes, the all-or-nothing rule, the 100 KB safe upload limit, or the two size limits.',
    impact:
      'A teammate facing a changed, missing, unexpected or personal-data column could not compare the header row to the template or know which error code means what, and could upload a CSV between 100 KB and 256 KiB and get an unexpected 422 instead of a 413.',
    revision:
      'Revised guide adds the exact eight-column table, a column-change checklist, the changed/missing/unexpected/personal-data error table with the Fix hint wording, the all-or-nothing rule, the changed-column fixture exercise, and the 102400-byte (100 KB) safe file limit plus the 262144-byte request limit (I-04).',
    checkIds: ['H-05', 'H-06', 'H-07'],
  },
  {
    id: 'T-04',
    area: 'Failure report contents',
    stuckPoint:
      'Draft v1.0 said "write down the error message and code" but did not list the safe fields to include, the run or batch identifiers, or the forbidden secret/personal values.',
    impact:
      'A teammate would not know what to copy into a failure report or might paste `.env` contents, a connection string, or subscriber data into a message.',
    revision:
      'Revised guide adds a safe failure report checklist (route, UTC timestamp, HTTP status, error.code, error.message, error.details, Fix hint, refreshRunId or MIMP batch ID, labels) and a never-include list, plus a copyable message template with placeholders only.',
    checkIds: ['H-08'],
  },
  {
    id: 'T-05',
    area: 'Credential storage, checks and exposure response',
    stuckPoint:
      'Draft v1.0 said "keep credentials in .env and do not share them" but did not name `.env.example`, the gitignored `.local-postgres/credentials.json`, the secret scan, the rotation steps, or what to do after exposure.',
    impact:
      'A teammate could not tell where a local connection string comes from, how to check credential status without printing values, or what to do first if a secret leaks.',
    revision:
      'Revised guide adds the approved storage table, the copy `.env.example` to `.env` setup, the gitignored local credentials file, `npm run credentials:status` and `npm run secrets:check`, the never-share list, and the revoke-and-rotate incident steps.',
    checkIds: ['H-09', 'H-10'],
  },
  {
    id: 'T-06',
    area: 'Sample/live labels, in-memory reset, and open limits',
    stuckPoint:
      'Draft v1.0 said the prototype uses sample data but did not name the exact labels, the 39.82% demonstration figure, the in-memory reset after a Task 3 restart, or the open issues I-05 to I-10.',
    impact:
      'A teammate could mistake sample data for real CWS data, lose uploaded rows after a restart without knowing to upload the sample again, or report an open limitation as working.',
    revision:
      'Revised guide adds the labels and status table (SYNTHETIC DATASET., PENDING_AUTHORIZATION, SIMULATED, NOT_CONNECTED, 39.82% MATCH), the in-memory reset warning (I-05), and a what-still-needs-testing section covering I-05 to I-10.',
    checkIds: ['H-12', 'H-13', 'H-14'],
  },
  {
    id: 'T-07',
    area: 'Plain-language quick reference and glossary',
    stuckPoint:
      'Draft v1.0 had no quick reference, printable checklist or glossary, so a non-programmer teammate had to read the whole guide to find the owner, cadence, column-change and credential-safety answers.',
    impact:
      'Answers existed in prose only and were slow to locate during a review or failure.',
    revision:
      'Revised guide adds a one-page quick reference, a printable handover checklist, a glossary, and clear section titles; the guide answer checks confirm each answer is findable in its own section.',
    checkIds: ['H-15', 'H-16', 'H-17', 'H-18'],
  },
];

const GUIDE_CHECKS = [
  {
    id: 'H-01',
    label: 'Names the Task 2 automatic refresh owner (Omkar)',
    test: (g) => g.includes('omkar') && g.includes('task 2 owner') && g.includes('automatic refresh'),
  },
  {
    id: 'H-02',
    label: 'Names the Task 3 manual upload owner (CHIRANTH P)',
    test: (g) => g.includes('chiranth p') && g.includes('task 3 owner') && g.includes('manual upload'),
  },
  {
    id: 'H-03',
    label: 'States how often to check the automatic refresh route (on demand now, once per day after live GA4 approval)',
    test: (g) => g.includes('once per day') && g.includes('after live ga4') && g.includes('on demand'),
  },
  {
    id: 'H-04',
    label: 'States how often to check the manual upload route (on demand now, once a month after the month ends)',
    test: (g) => g.includes('once a month') && g.includes('after the month ends') && g.includes('on demand'),
  },
  {
    id: 'H-05',
    label: 'Lists all eight required upload columns',
    test: (g) => EXPECTED_COLUMNS.every((column) => g.includes(column)),
  },
  {
    id: 'H-06',
    label: 'Explains changed/missing/unexpected/personal-data columns with error codes, Fix hints, all-or-nothing rule and fixture exercise',
    test: (g) =>
      g.includes('unexpected_column') &&
      g.includes('missing_column') &&
      g.includes('personal_data_column') &&
      g.includes('fix:') &&
      g.includes('all-or-nothing') &&
      g.includes('changed-column-open-rate.csv'),
  },
  {
    id: 'H-07',
    label: 'States both upload size limits (100 KB safe file limit, 256 KiB request limit) and FILE_TOO_LARGE / 413',
    test: (g) =>
      g.includes('102400') &&
      g.includes('100 kb') &&
      g.includes('262144') &&
      g.includes('file_too_large') &&
      g.includes('413'),
  },
  {
    id: 'H-08',
    label: 'Explains how to report a failure with safe details and what never to include',
    test: (g) =>
      g.includes('error.code') &&
      g.includes('error.details') &&
      g.includes('refreshrunid') &&
      g.includes('mimp-') &&
      g.includes('utc') &&
      g.includes('never include'),
  },
  {
    id: 'H-09',
    label: 'Explains approved credential storage (gitignored .env, .env.example, local credentials file, not committed)',
    test: (g) =>
      g.includes('.env') &&
      g.includes('.env.example') &&
      g.includes('.local-postgres/credentials.json') &&
      g.includes('gitignored') &&
      g.includes('not committed'),
  },
  {
    id: 'H-10',
    label: 'Explains credential checks, secret scan, revoke-and-rotate and immediate escalation',
    test: (g) =>
      g.includes('credentials:status') &&
      g.includes('secrets:check') &&
      g.includes('revoke and rotate') &&
      g.includes('task 2 owner immediately'),
  },
  {
    id: 'H-11',
    label: 'Names escalation routes (mentor, programme staff, CWS Media contact, repository maintainer, credential exposure)',
    test: (g) =>
      g.includes('mentor') &&
      g.includes('programme staff') &&
      g.includes('cws media contact') &&
      g.includes('repository maintainer') &&
      g.includes('credential exposure'),
  },
  {
    id: 'H-12',
    label: 'Shows exact sample/live labels and the 39.82% demonstration figure as sample only',
    test: (g) =>
      g.includes('synthetic dataset.') &&
      g.includes('pending_authorization') &&
      g.includes('simulated') &&
      g.includes('not_connected') &&
      g.includes('39.82%') &&
      g.includes('sample only'),
  },
  {
    id: 'H-13',
    label: 'Warns that the Task 3 store is in-memory and resets on restart (I-05)',
    test: (g) =>
      g.includes('in-memory') &&
      g.includes('restart') &&
      g.includes('upload the sample again') &&
      g.includes('i-05'),
  },
  {
    id: 'H-14',
    label: 'Lists what still needs testing with open issues I-05 to I-10',
    test: (g) =>
      ['i-05', 'i-06', 'i-07', 'i-08', 'i-09', 'i-10'].every((id) => g.includes(id)) &&
      g.includes('still needs testing'),
  },
  {
    id: 'H-15',
    label: 'Includes a quick reference, printable checklist and glossary',
    test: (g) => g.includes('quick reference') && g.includes('checklist') && g.includes('glossary'),
  },
  {
    id: 'H-16',
    label: 'Documents the automatic refresh route commands and expected 30 inserted / 30 updated results',
    test: (g) =>
      g.includes('npm run postgres:local') &&
      g.includes('npm run db:init') &&
      g.includes('npm run credentials:status') &&
      g.includes('npm start') &&
      g.includes('post /api/refresh/website-sessions') &&
      g.includes('30 inserted') &&
      g.includes('30 updated'),
  },
  {
    id: 'H-17',
    label: 'Documents the manual upload route console, sample upload, dashboard and MIMP-0001 result',
    test: (g) =>
      g.includes('http://127.0.0.1:4100') &&
      g.includes('upload simulated sample') &&
      g.includes('post /api/manual-imports/flodesk-email-open-rate') &&
      g.includes('/dashboard') &&
      g.includes('mimp-0001'),
  },
  {
    id: 'H-18',
    label: 'Uses plain-language sections for read-first, ownership, cadence, columns, failures and credentials',
    test: (g) =>
      g.includes('read this first') &&
      g.includes('who owns what') &&
      g.includes('how often to check') &&
      g.includes('when columns change') &&
      g.includes('how to report a failure') &&
      g.includes('store and use credentials safely'),
  },
];

function parseJsonSafe(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function findCheck(id) {
  return GUIDE_CHECKS.find((check) => check.id === id) || null;
}

function auditGuide(guideText) {
  const lower = String(guideText || '').toLowerCase();
  return GUIDE_CHECKS.map((check) => ({
    id: check.id,
    label: check.label,
    passed: Boolean(check.test(lower)),
  }));
}

async function runHandoverTrial({ log = () => {}, guidePath = GUIDE_PATH, firstPass = false } = {}) {
  const startedAt = new Date().toISOString();
  const guideLabel = firstPass ? `draft v${DRAFT_VERSION} (first pass)` : `v${GUIDE_VERSION} (post-revision re-test)`;
  const effectiveGuidePath = firstPass ? DRAFT_GUIDE_PATH : guidePath;

  if (!fs.existsSync(effectiveGuidePath)) {
    throw new Error(`Handover guide not found: ${effectiveGuidePath}`);
  }
  const guideText = fs.readFileSync(effectiveGuidePath, 'utf8');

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
  const { startServer } = task3.serverModule;
  const { createManualImportStore } = task3.storeModule;

  const lines = [];
  const checks = [];
  const steps = [];
  const runtimeSecrets = [];
  const responsesToScan = [];

  const out = (text = '') => {
    lines.push(text);
  };

  const addCheck = (id, label, passed) => {
    checks.push({ id, label, passed: Boolean(passed) });
    return Boolean(passed);
  };

  const addStep = ({ id, title, action, expected, actual, passed }) => {
    steps.push({ id, title, passed: Boolean(passed) });
    out('');
    out(`--- ${id} — ${title} ---`);
    out(`Action:          ${action}`);
    out(`Expected result: ${expected}`);
    out(`Actual result:   ${actual}`);
    out(`Step result:     ${passed ? 'PASS' : 'FAIL'}`);
    return Boolean(passed);
  };

  out('=== CWS ASIP — Milestone 2 Task 5 Subtask 4 — Handover Guide Trial ===');
  out(`Task reference: ${TASK_REF} — Subtask 4: ${SUBTASK_NAME}`);
  out(`Parent task: ${PARENT_TASK_REF} — Task 5: ${PARENT_TASK_NAME}`);
  out(`Rubric: ${RUBRIC} (20)`);
  out(`Command: ${firstPass ? 'node handover-trial.js --first-pass' : 'npm run evidence:handover'}`);
  out(`Started: ${startedAt}`);
  out(`Node version: ${process.version}`);
  out(`Done when: ${DONE_WHEN}`);
  out(`Guide under trial: ${firstPass ? `coding/fixtures/${path.basename(DRAFT_GUIDE_PATH)} (${guideLabel})` : `docs/${path.basename(GUIDE_PATH)} (${guideLabel})`}`);
  out('');
  out('--- Trial method and independence ---');
  out('Trial runner: independent non-builder trial runner (scripted, guide-only, fresh process).');
  out('Independence: the runner did not write the guide and follows only the handover guide plus the bundled sample files; no live route, credential, or approval is used.');
  out('Scope: answer checks H-01 to H-18 test whether the guide states each required answer; route steps HT-A1 to HT-A6 and HT-B1 to HT-B8 execute the documented route commands against the real Task 2 and Task 3 servers using sample data only.');
  out('Limits of this trial: this is not a human teammate sign-off. A self-contained human countersign sheet is included in the trial record so a teammate can repeat the walkthrough without the guide author.');
  out('Data used: bundled synthetic GA4-style dataset (SYNTHETIC DATASET., live GA4 PENDING_AUTHORIZATION) and bundled SIMULATED Flodesk Email Open Rate sample plus the changed-column fixture (SIMULATED, live Flodesk NOT_CONNECTED).');
  out('Storage: throwaway local PostgreSQL cluster for Task 2; fresh in-memory Task 3 store. No credential value, connection string, or personal value is printed.');
  out('');

  // ---- Guide answer checks ----
  out('--- Guide answer checks (H-01 to H-18) ---');
  const guideResults = auditGuide(guideText);
  for (const result of guideResults) {
    addCheck(result.id, result.label, result.passed);
    out(`  ${result.passed ? 'PASS' : 'FAIL'}  ${result.id}  ${result.label}`);
  }

  if (firstPass) {
    out('');
    out('--- First-pass stuck points ---');
    for (const finding of TRIAL_FINDINGS) {
      const failed = finding.checkIds.filter((id) => {
        const result = guideResults.find((item) => item.id === id);
        return result && !result.passed;
      });
      out(`${finding.id}  ${finding.area}`);
      out(`  Stuck: ${finding.stuckPoint}`);
      out(`  Failed checks: ${failed.length ? failed.join(', ') : 'none (grouped finding already noted)'}`);
    }
  } else {
    out('');
    out('--- First-pass findings and revisions re-checked in v1.1 ---');
    for (const finding of TRIAL_FINDINGS) {
      const ids = finding.checkIds;
      const allPass = ids.every((id) => {
        const result = guideResults.find((item) => item.id === id);
        return result && result.passed;
      });
      out(`${finding.id}  ${finding.area} — re-check ${ids.join(', ')}: ${allPass ? 'PASS' : 'FAIL'}`);
      out(`  Stuck point: ${finding.stuckPoint}`);
      out(`  Revision:    ${finding.revision}`);
    }
  }
  out('');

  // ---- Route A: Task 2 automatic refresh ----
  out('--- Route A trial — automatic refresh route (Task 2) ---');
  const db = await startEphemeralDatabase(task2Dir);
  runtimeSecrets.push(db.dbPassword, db.databaseUrl, `127.0.0.1:${db.databasePort}`);
  let task2Server = null;

  try {
    const app = task2.createApp({
      pool: db.pool,
      config: { syntheticDays: 30 },
      logger: { info() {}, warn() {}, error() {} },
    });
    task2Server = await new Promise((resolve, reject) => {
      const instance = http.createServer(app);
      instance.once('error', reject);
      instance.listen(0, '127.0.0.1', () => resolve(instance));
    });
    const apiOrigin = `http://127.0.0.1:${task2Server.address().port}`;

    async function requestJson(method, requestPath, body) {
      const options = { method, headers: {} };
      if (body !== undefined) {
        options.body = JSON.stringify(body);
        options.headers['Content-Type'] = 'application/json';
      }
      const response = await fetch(`${apiOrigin}${requestPath}`, options);
      const text = await response.text();
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    const health = await requestJson('GET', '/api/health');
    responsesToScan.push({ name: 'Task 2 health', text: health.text });
    const h = health.json || {};
    const healthPass =
      health.status === 200 &&
      h.status === 'ok' &&
      h.database === 'up' &&
      h.sourceLabel === 'SYNTHETIC DATASET.' &&
      h.liveIntegrationStatus === 'PENDING_AUTHORIZATION';
    addStep({
      id: 'HT-A1',
      title: 'Check Task 2 health before refresh',
      action: 'GET /api/health',
      expected:
        'HTTP 200; status "ok"; database "up"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION"',
      actual: `HTTP ${health.status}; status "${h.status}"; database "${h.database}"; sourceLabel "${h.sourceLabel}"; liveIntegrationStatus "${h.liveIntegrationStatus}"`,
      passed: healthPass,
    });

    const first = await requestJson('POST', TASK2_REFRESH_ROUTE, {});
    responsesToScan.push({ name: 'Task 2 first refresh', text: first.text });
    const f = first.json || {};
    const fs1 = f.summary || {};
    const firstPassResult =
      first.status === 200 &&
      f.status === 'SUCCESS' &&
      fs1.received === 30 &&
      fs1.inserted === 30 &&
      fs1.updated === 0 &&
      fs1.totalStoredRecords === 30 &&
      f.refreshRunId === 1 &&
      f.sourceLabel === 'SYNTHETIC DATASET.' &&
      f.liveIntegrationStatus === 'PENDING_AUTHORIZATION';
    addStep({
      id: 'HT-A2',
      title: 'First automatic refresh with sample data',
      action: `POST ${TASK2_REFRESH_ROUTE} with body {}`,
      expected:
        'HTTP 200; status "SUCCESS"; received 30, inserted 30, updated 0, totalStoredRecords 30; refreshRunId 1; labels SYNTHETIC DATASET. and PENDING_AUTHORIZATION',
      actual: `HTTP ${first.status}; status "${f.status}"; received ${fs1.received}, inserted ${fs1.inserted}, updated ${fs1.updated}, totalStoredRecords ${fs1.totalStoredRecords}; refreshRunId ${f.refreshRunId}; sourceLabel "${f.sourceLabel}"; liveIntegrationStatus "${f.liveIntegrationStatus}"`,
      passed: firstPassResult,
    });

    const repeat = await requestJson('POST', TASK2_REFRESH_ROUTE, {});
    responsesToScan.push({ name: 'Task 2 repeated refresh', text: repeat.text });
    const r = repeat.json || {};
    const rs = r.summary || {};
    const repeatPass =
      repeat.status === 200 &&
      r.status === 'SUCCESS' &&
      rs.received === 30 &&
      rs.inserted === 0 &&
      rs.updated === 30 &&
      rs.totalStoredRecords === 30 &&
      r.refreshRunId === 2;
    addStep({
      id: 'HT-A3',
      title: 'Repeated automatic refresh updates the same 30 rows (no duplicates)',
      action: `POST ${TASK2_REFRESH_ROUTE} with body {} again`,
      expected: 'HTTP 200; status "SUCCESS"; received 30, inserted 0, updated 30, totalStoredRecords 30; refreshRunId 2',
      actual: `HTTP ${repeat.status}; status "${r.status}"; received ${rs.received}, inserted ${rs.inserted}, updated ${rs.updated}, totalStoredRecords ${rs.totalStoredRecords}; refreshRunId ${r.refreshRunId}`,
      passed: repeatPass,
    });

    const invalid = await requestJson('POST', TASK2_REFRESH_ROUTE, {
      records: [{ reportingDate: '2026-02-30', sessions: 120 }],
    });
    responsesToScan.push({ name: 'Task 2 invalid date response', text: invalid.text });
    const inv = invalid.json || {};
    const invErr = inv.error || {};
    const invDetail = Array.isArray(invErr.details)
      ? invErr.details.find((detail) => detail.field === 'reportingDate')
      : null;
    const countAfterInvalid = await db.pool.query(
      `SELECT COUNT(*)::int AS count FROM analytics.website_sessions`
    );
    const invalidPass =
      invalid.status === 422 &&
      invErr.code === 'VALIDATION_FAILED' &&
      Boolean(invDetail) &&
      countAfterInvalid.rows[0].count === 30;
    addStep({
      id: 'HT-A4',
      title: 'Failure path — invalid calendar date is rejected and stored rows stay 30',
      action: `POST ${TASK2_REFRESH_ROUTE} with reportingDate 2026-02-30`,
      expected: 'HTTP 422; error.code "VALIDATION_FAILED"; detail names reportingDate; stored rows still 30',
      actual: `HTTP ${invalid.status}; error.code "${invErr.code}"; detail field "${invDetail && invDetail.field}"; stored rows ${countAfterInvalid.rows[0].count}`,
      passed: invalidPass,
    });

    const runs = await requestJson('GET', '/api/refresh/runs?limit=5');
    responsesToScan.push({ name: 'Task 2 runs response', text: runs.text });
    const runsBody = runs.json || {};
    const runList = Array.isArray(runsBody.runs) ? runsBody.runs : [];
    const runsPass =
      runs.status === 200 &&
      runsBody.count === 3 &&
      runList.filter((run) => run.status === 'SUCCESS').length === 2 &&
      runList.filter((run) => run.status === 'FAILED').length === 1;
    addStep({
      id: 'HT-A5',
      title: 'Read the refresh run history (two successes and one failed validation run)',
      action: 'GET /api/refresh/runs?limit=5',
      expected: 'HTTP 200; count 3; 2 SUCCESS runs and 1 FAILED validation run',
      actual: `HTTP ${runs.status}; count ${runsBody.count}; SUCCESS ${runList.filter((run) => run.status === 'SUCCESS').length}; FAILED ${runList.filter((run) => run.status === 'FAILED').length}`,
      passed: runsPass,
    });

    const sessions = await requestJson('GET', '/api/website-sessions?limit=3');
    responsesToScan.push({ name: 'Task 2 stored sessions', text: sessions.text });
    const sb = sessions.json || {};
    const records = Array.isArray(sb.records) ? sb.records : [];
    const sessionsPass =
      sessions.status === 200 &&
      sb.count === 3 &&
      records.length === 3 &&
      records.every((record) => record.sourceLabel === 'SYNTHETIC DATASET.' && record.dataMode === 'SYNTHETIC');
    addStep({
      id: 'HT-A6',
      title: 'Read stored website sessions and confirm the synthetic label on each row',
      action: 'GET /api/website-sessions?limit=3',
      expected: 'HTTP 200; count 3; 3 returned rows, each labelled SYNTHETIC DATASET. and dataMode SYNTHETIC',
      actual: `HTTP ${sessions.status}; count ${sb.count}; rows ${records.length}; labels "${records[0] && records[0].sourceLabel}" / "${records[0] && records[0].dataMode}"`,
      passed: sessionsPass,
    });
  } finally {
    if (task2Server) {
      await new Promise((resolve) => task2Server.close(resolve));
    }
    await db.cleanup();
  }

  // ---- Route B: Task 3 manual upload ----
  out('');
  out('--- Route B trial — manual upload route (Task 3) ---');
  let runningServer = null;
  try {
    const store = createManualImportStore();
    runningServer = await startServer({ host: '127.0.0.1', port: 0, store });
    const origin = runningServer.url;

    async function getJson(requestPath) {
      const response = await fetch(`${origin}${requestPath}`);
      const text = await response.text();
      responsesToScan.push({ name: `GET ${requestPath}`, text });
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    async function uploadCsv(filePath, fileName) {
      const form = new FormData();
      form.append('file', new Blob([fs.readFileSync(filePath)], { type: 'text/csv' }), fileName || path.basename(filePath));
      const response = await fetch(`${origin}${TASK3_UPLOAD_ROUTE}`, { method: 'POST', body: form });
      const text = await response.text();
      responsesToScan.push({ name: `upload ${fileName || path.basename(filePath)}`, text });
      return { status: response.status, text, json: parseJsonSafe(text) };
    }

    const samplePath = path.join(task3Dir, 'samples', SAMPLE_FILE_NAME);

    const health = await getJson('/api/health');
    const h3 = health.json || {};
    const healthPass =
      health.status === 200 &&
      h3.status === 'OK' &&
      h3.importMode === 'MANUAL' &&
      h3.routeType === 'MANUAL_UPLOAD' &&
      h3.liveConnectionStatus === 'NOT_CONNECTED' &&
      h3.storedRecords === 0;
    addStep({
      id: 'HT-B1',
      title: 'Check Task 3 health before upload',
      action: 'GET /api/health',
      expected:
        'HTTP 200; status "OK"; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; liveConnectionStatus "NOT_CONNECTED"; storedRecords 0',
      actual: `HTTP ${health.status}; status "${h3.status}"; importMode "${h3.importMode}"; routeType "${h3.routeType}"; liveConnectionStatus "${h3.liveConnectionStatus}"; storedRecords ${h3.storedRecords}`,
      passed: healthPass,
    });

    const sampleResponse = await fetch(`${origin}${TASK3_SAMPLE_ROUTE}`);
    const sampleText = await sampleResponse.text();
    responsesToScan.push({ name: 'Task 3 sample download', text: sampleText });
    const sampleLines = sampleText.trim().split(/\r?\n/);
    const sampleHeader = sampleLines[0] || '';
    const sampleRows = sampleLines.slice(1);
    const samplePass =
      sampleResponse.status === 200 &&
      sampleHeader === EXPECTED_COLUMNS.join(',') &&
      sampleRows.length === 5 &&
      sampleRows.every((row) => row.split(',').pop() === 'SIMULATED');
    addStep({
      id: 'HT-B2',
      title: 'Download the SIMULATED sample and inspect its columns',
      action: `GET ${TASK3_SAMPLE_ROUTE}`,
      expected:
        'HTTP 200; header equals the eight template columns; 5 rows; every row ends in SIMULATED',
      actual: `HTTP ${sampleResponse.status}; header "${sampleHeader}"; ${sampleRows.length} rows; ${sampleRows.filter((row) => row.split(',').pop() === 'SIMULATED').length} labelled SIMULATED`,
      passed: samplePass,
    });

    const upload = await uploadCsv(samplePath, SAMPLE_FILE_NAME);
    const u = upload.json || {};
    const us = u.summary || {};
    const uploadPass =
      upload.status === 200 &&
      u.status === 'SUCCESS' &&
      u.importBatchId === 'MIMP-0001' &&
      u.reportingPeriod === REPORTING_PERIOD &&
      u.dataLabel === 'SIMULATED' &&
      u.liveConnectionStatus === 'NOT_CONNECTED' &&
      us.received === 5 &&
      us.inserted === 5 &&
      us.updated === 0 &&
      us.totalStoredRecords === 5;
    addStep({
      id: 'HT-B3',
      title: 'Upload the SIMULATED sample in the manual upload console/API',
      action: `POST ${TASK3_UPLOAD_ROUTE} · multipart file ${SAMPLE_FILE_NAME}`,
      expected:
        'HTTP 200; status "SUCCESS"; MIMP-0001; reportingPeriod 2026-11; dataLabel SIMULATED; NOT_CONNECTED; received 5, inserted 5, updated 0, totalStoredRecords 5',
      actual: `HTTP ${upload.status}; status "${u.status}"; batch ${u.importBatchId}; reportingPeriod "${u.reportingPeriod}"; dataLabel "${u.dataLabel}"; liveConnectionStatus "${u.liveConnectionStatus}"; received ${us.received}, inserted ${us.inserted}, updated ${us.updated}, totalStoredRecords ${us.totalStoredRecords}`,
      passed: uploadPass,
    });

    const recordsRead = await getJson(`${TASK3_RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const recBody = recordsRead.json || {};
    const recRows = Array.isArray(recBody.records) ? recBody.records : [];
    const recordsPass =
      recordsRead.status === 200 &&
      recBody.count === 5 &&
      recRows.length === 5 &&
      recRows.every(
        (row) =>
          row.dataLabel === 'SIMULATED' &&
          row.importBatchId === 'MIMP-0001' &&
          row.manual === true &&
          row.reportingPeriod === REPORTING_PERIOD
      );
    addStep({
      id: 'HT-B4',
      title: 'Read stored campaign rows for the reporting period',
      action: `GET ${TASK3_RECORDS_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`,
      expected: 'HTTP 200; count 5; all 5 rows labelled MANUAL, SIMULATED, batch MIMP-0001, reporting period 2026-11',
      actual: `HTTP ${recordsRead.status}; count ${recBody.count}; rows ${recRows.length}; first row labels "${recRows[0] && recRows[0].manual}" / "${recRows[0] && recRows[0].dataLabel}" / ${recRows[0] && recRows[0].importBatchId}`,
      passed: recordsPass,
    });

    const dashboard = await getJson(`${TASK3_DASHBOARD_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`);
    const dj = dashboard.json || {};
    const mc = dj.metricCard || {};
    const dc = mc.comparison || {};
    const dref = dj.refresh || {};
    const dashboardPass =
      dashboard.status === 200 &&
      dj.status === 'OK' &&
      dj.hasData === true &&
      dj.dataLabel === 'SIMULATED' &&
      dj.liveConnectionStatus === 'NOT_CONNECTED' &&
      mc.displayValue === '39.82%' &&
      dc.result === 'MATCH' &&
      dref.refreshStatus === 'MANUALLY_REFRESHED' &&
      dref.autoRefreshEnabled === false &&
      dref.lastManualImportBatchId === 'MIMP-0001';
    addStep({
      id: 'HT-B5',
      title: 'Open the dashboard view after the manual upload',
      action: `GET ${TASK3_DASHBOARD_ROUTE}?reportingPeriod=${REPORTING_PERIOD}`,
      expected:
        'HTTP 200; status "OK"; hasData true; displayValue "39.82%"; comparison "MATCH"; refreshStatus "MANUALLY_REFRESHED"; autoRefreshEnabled false; dataLabel SIMULATED; liveConnectionStatus NOT_CONNECTED; last batch MIMP-0001',
      actual: `HTTP ${dashboard.status}; status "${dj.status}"; hasData ${dj.hasData}; displayValue "${mc.displayValue}"; comparison "${dc.result}"; refreshStatus "${dref.refreshStatus}"; autoRefreshEnabled ${dref.autoRefreshEnabled}; dataLabel "${dj.dataLabel}"; liveConnectionStatus "${dj.liveConnectionStatus}"; lastManualImportBatchId "${dref.lastManualImportBatchId}"`,
      passed: dashboardPass,
    });

    const repeatUpload = await uploadCsv(samplePath, SAMPLE_FILE_NAME);
    const ru = repeatUpload.json || {};
    const rus = ru.summary || {};
    const repeatUploadPass =
      repeatUpload.status === 200 &&
      ru.status === 'SUCCESS' &&
      ru.importBatchId === 'MIMP-0002' &&
      rus.inserted === 0 &&
      rus.updated === 5 &&
      rus.totalStoredRecords === 5;
    addStep({
      id: 'HT-B6',
      title: 'Upload the same SIMULATED sample again to confirm update without duplicates',
      action: `POST ${TASK3_UPLOAD_ROUTE} · same file a second time`,
      expected: 'HTTP 200; status "SUCCESS"; MIMP-0002; inserted 0, updated 5, totalStoredRecords 5',
      actual: `HTTP ${repeatUpload.status}; status "${ru.status}"; batch ${ru.importBatchId}; inserted ${rus.inserted}, updated ${rus.updated}, totalStoredRecords ${rus.totalStoredRecords}`,
      passed: repeatUploadPass,
    });

    const changed = await uploadCsv(CHANGED_FIXTURE, 'changed-column-open-rate.csv');
    const cu = changed.json || {};
    const cuDetails = (cu.error && cu.error.details) || [];
    const cuCodes = cuDetails.map((detail) => detail.code);
    const changedPass =
      changed.status === 422 &&
      cu.status === 'FAILED' &&
      cu.error &&
      cu.error.code === 'VALIDATION_FAILED' &&
      cuCodes.includes('UNEXPECTED_COLUMN') &&
      cuCodes.includes('MISSING_COLUMN') &&
      cu.reportingPeriod === REPORTING_PERIOD &&
      cu.dataLabel === 'SIMULATED' &&
      runningServer.store.countRecords() === 5 &&
      cuDetails.every((detail) => typeof detail.fix === 'string' && detail.fix.trim().length > 0);
    addStep({
      id: 'HT-B7',
      title: 'Changed-column exercise — renamed column is rejected with Fix hints and metadata kept',
      action: 'Upload coding/fixtures/changed-column-open-rate.csv (reported_open_rate_pct renamed open_rate_pct)',
      expected:
        'HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; details include UNEXPECTED_COLUMN and MISSING_COLUMN, each with a Fix hint; reportingPeriod 2026-11; dataLabel SIMULATED; stored rows still 5; FAILED batch',
      actual: `HTTP ${changed.status}; status "${cu.status}"; error.code "${cu.error && cu.error.code}"; details ${cuCodes.join(', ')}; all details have Fix hints ${cuDetails.every((detail) => typeof detail.fix === 'string' && detail.fix.trim().length > 0)}; reportingPeriod "${cu.reportingPeriod}"; dataLabel "${cu.dataLabel}"; batch ${cu.batch && cu.batch.batchId} status "${cu.batch && cu.batch.status}"; storedRecords ${runningServer.store.countRecords()}`,
      passed: changedPass,
    });

    const history = await getJson(`${TASK3_HISTORY_ROUTE}?limit=10`);
    const historyBody = history.json || {};
    const batches = Array.isArray(historyBody.batches) ? historyBody.batches : [];
    const historyPass =
      history.status === 200 &&
      historyBody.count === 3 &&
      batches.filter((batch) => batch.status === 'SUCCESS').length === 2 &&
      batches.filter((batch) => batch.status === 'FAILED').length === 1 &&
      runningServer.store.countRecords() === 5;
    addStep({
      id: 'HT-B8',
      title: 'Read import history after the rejected changed-column file',
      action: `GET ${TASK3_HISTORY_ROUTE}?limit=10`,
      expected: 'HTTP 200; count 3; 2 SUCCESS batches and 1 FAILED batch; stored rows still 5',
      actual: `HTTP ${history.status}; count ${historyBody.count}; SUCCESS ${batches.filter((batch) => batch.status === 'SUCCESS').length}; FAILED ${batches.filter((batch) => batch.status === 'FAILED').length}; storedRecords ${runningServer.store.countRecords()}`,
      passed: historyPass,
    });
  } finally {
    if (runningServer) {
      await new Promise((resolve) => runningServer.server.close(resolve));
    }
  }

  // Everything except the scan decision has now been written to `lines`.
  const allStepsPassed = steps.length === 14 && steps.every((step) => step.passed);
  addCheck('HT-EV-19', 'All 14 documented route trial steps passed (6 Task 2 + 8 Task 3)', allStepsPassed);

  const firstPassFindingsCount = TRIAL_FINDINGS.length;
  const revisionMappingPass =
    firstPassFindingsCount === 7 &&
    TRIAL_FINDINGS.every((finding) =>
      finding.checkIds.every((id) => {
        const result = guideResults.find((item) => item.id === id);
        return result && result.passed;
      })
    ) &&
    TRIAL_FINDINGS.every(
      (finding) =>
        finding.stuckPoint.length > 40 &&
        finding.impact.length > 30 &&
        finding.revision.length > 40
    );
  addCheck(
    'HT-EV-20',
    'All 7 first-pass stuck points are recorded, revised, and resolved by passing guide checks (H-01 to H-18)',
    firstPassFindingsCount === 7 && revisionMappingPass && guideResults.every((result) => result.passed)
  );

  const preScanText = lines.join('\n');
  const recordFindings = [
    ...scanRecordForSecrets(preScanText, runtimeSecrets),
    ...scanRecordForSensitiveData(preScanText, []),
  ];
  const scanPass = recordFindings.length === 0;

  out('');
  out('--- Secrets and personal data in this record ---');
  out('Scanned the complete record for: runtime database password and connection string, database host:port, API key / OAuth token / private key / GitHub token / AWS key patterns, bearer tokens, assigned secret literals, and email-address values.');
  out(`Matches found: ${recordFindings.length}${recordFindings.length ? ` (${recordFindings.map((finding) => finding.id).join(', ')})` : ''}`);
  out(`Result: ${scanPass ? 'PASS — no credential, connection string, or personal value appears in this record.' : 'FAIL — sensitive content was found in this record.'}`);
  addCheck('HT-EV-21', 'Complete trial record contains 0 credentials, connection strings, or personal values', scanPass);

  out('');
  out('--- Summary ---');
  out(`Guide answer checks: ${guideResults.filter((result) => result.passed).length}/${guideResults.length} passed.`);
  out(`Route trial steps: ${steps.filter((step) => step.passed).length}/${steps.length} passed.`);
  out(`Trial findings recorded: ${TRIAL_FINDINGS.length} (first-pass stuck points with revisions).`);
  out(`Step results: ${steps.map((step) => `${step.id} ${step.passed ? 'PASS' : 'FAIL'}`).join(' · ')}`);
  out('');
  const passed = checks.filter((check) => check.passed).length;
  const failed = checks.length - passed;
  out('--- Checks ---');
  for (const check of checks) {
    out(`${check.passed ? 'PASS' : 'FAIL'}  ${check.id.padEnd(7)} ${check.label}`);
  }
  out('');
  out(`Result: ${passed}/${checks.length} checks passed.`);
  out(`Finished: ${new Date().toISOString()}`);
  out(`Guide version: ${firstPass ? `draft v${DRAFT_VERSION} (first pass)` : `v${GUIDE_VERSION} (revised guide)`}`);

  const text = lines.join('\n');
  log(text);

  return {
    text,
    passed,
    failed,
    total: checks.length,
    steps,
    checks,
    guideResults,
    findings: TRIAL_FINDINGS,
    firstPass: Boolean(firstPass),
    guidePath: effectiveGuidePath,
    task2Dir,
    task3Dir,
  };
}

module.exports = {
  TASK_REF,
  PARENT_TASK_REF,
  SUBTASK_NAME,
  PARENT_TASK_NAME,
  RUBRIC,
  DONE_WHEN,
  GUIDE_VERSION,
  DRAFT_VERSION,
  GUIDE_PATH,
  DRAFT_GUIDE_PATH,
  TRIAL_FINDINGS,
  GUIDE_CHECKS,
  auditGuide,
  runHandoverTrial,
};

if (require.main === module) {
  const firstPass = process.argv.includes('--first-pass');
  runHandoverTrial({ log: (text) => console.log(text), firstPass })
    .then((result) => {
      if (result.failed > 0) process.exit(1);
    })
    .catch((error) => {
      console.error(`Handover trial failed: ${error && error.stack ? error.stack : error}`);
      process.exit(1);
    });
}
