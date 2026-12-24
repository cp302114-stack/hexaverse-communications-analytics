'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const {
  ISSUE_LOG,
  REPORTING_PERIOD,
  findTask2Dir,
  findTask3Dir,
  scanRecordForSecrets,
  scanRecordForSensitiveData,
  countStatuses,
  runWorkflowIssuesTest,
} = require('./workflow-issues-test');
const { describeRejection } = require('./manual-upload-test');

const evidencePath = path.join(__dirname, 'workflow-issues-evidence.txt');
const EMAIL_ADDRESS_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

function personalFixtureValue() {
  const task3Dir = findTask3Dir();
  const fixture = fs.readFileSync(path.join(task3Dir, 'test-files', 'altered-personal-data-column.csv'), 'utf8');
  const match = fixture.match(EMAIL_ADDRESS_RE);
  return match ? match[0] : null;
}

test('issue log lists every issue with its impact and one status, covering both routes', () => {
  const statuses = countStatuses();
  assert.equal(ISSUE_LOG.length, 10);
  assert.deepEqual(statuses, { fixed: 3, workaround: 1, open: 6 });
  for (const issue of ISSUE_LOG) {
    assert.match(issue.id, /^I-\d{2}$/);
    assert.ok(issue.issue.length > 40, `${issue.id} needs a clear issue statement`);
    assert.ok(issue.impact.length > 30, `${issue.id} needs a clear impact`);
    assert.ok(['Fixed', 'Safe workaround', 'Open'].includes(issue.status), `${issue.id} has an invalid status`);
    assert.ok(issue.action.length > 30, `${issue.id} needs an action or safe next step`);
    assert.ok(issue.evidence.length > 5, `${issue.id} needs evidence`);
  }
  const combined = ISSUE_LOG.map((issue) => `${issue.area} ${issue.issue} ${issue.action}`).join('\n');
  assert.match(combined, /Task 2/);
  assert.match(combined, /Task 3/);
  const openActions = ISSUE_LOG.filter((issue) => issue.status === 'Open').map((issue) => issue.action).join('\n');
  assert.match(openActions, /Do not claim/i);
});

test('Task 3 validator keeps file reporting month and data label on header-level rejections', () => {
  const task3Dir = findTask3Dir();
  const validator = require(path.join(task3Dir, 'validate-flodesk-email-open-rate.js'));

  const changed = validator.validateFile(path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv'));
  assert.equal(changed.status, 'FAIL');
  assert.equal(changed.reportingMonth, REPORTING_PERIOD);
  assert.equal(changed.dataLabel, 'SIMULATED');
  assert.equal(changed.simulated, true);
  assert.deepEqual(
    changed.errors.map((error) => error.code),
    ['UNEXPECTED_COLUMN', 'MISSING_COLUMN']
  );

  const unexpected = validator.validateFile(
    path.join(task3Dir, 'test-files', 'altered-unexpected-column.csv')
  );
  assert.equal(unexpected.status, 'FAIL');
  assert.equal(unexpected.reportingMonth, REPORTING_PERIOD);
  assert.equal(unexpected.dataLabel, 'SIMULATED');
  assert.deepEqual(
    unexpected.errors.map((error) => error.code),
    ['UNEXPECTED_COLUMN']
  );

  const missing = validator.validateFile(path.join(task3Dir, 'test-files', 'altered-missing-column.csv'));
  assert.equal(missing.status, 'FAIL');
  assert.equal(missing.reportingMonth, REPORTING_PERIOD);
  assert.equal(missing.dataLabel, null);
  assert.deepEqual(
    missing.errors.map((error) => error.code),
    ['MISSING_COLUMN']
  );
});

test('Task 3 validator keeps personal-data columns unread and echoed while deriving metadata', () => {
  const task3Dir = findTask3Dir();
  const validator = require(path.join(task3Dir, 'validate-flodesk-email-open-rate.js'));
  const fixtureValue = personalFixtureValue();
  assert.ok(fixtureValue, 'personal-data fixture should contain a synthetic email value');

  const personal = validator.validateFile(
    path.join(task3Dir, 'test-files', 'altered-personal-data-column.csv')
  );
  assert.equal(personal.status, 'FAIL');
  assert.ok(personal.privacy.personalDataColumnsFound.includes('subscriber_email'));
  assert.equal(personal.privacy.personalDataValueMatches, 0);
  assert.equal(personal.reportingMonth, REPORTING_PERIOD);
  assert.equal(personal.dataLabel, 'SIMULATED');
  assert.equal(JSON.stringify(personal).includes(fixtureValue), false, 'fixture value must not be echoed');
});

test('Task 3 server returns a 413 detail with a 102400-byte Fix hint and no batch id', () => {
  const task3Dir = findTask3Dir();
  const serverSource = fs.readFileSync(path.join(task3Dir, 'manual-upload-server.js'), 'utf8');
  assert.match(serverSource, /function payloadTooLargeError\(\)/);
  assert.match(serverSource, /Reduce the file to \$\{MAX_FILE_BYTES\} bytes \(100 KB\) or fewer, then upload again\./);
  assert.match(serverSource, /\.\.\.\(error\.details \? \{ details: error\.details \} : \{\}\)/);
  const html = fs.readFileSync(path.join(task3Dir, 'public', 'index.html'), 'utf8');
  assert.match(html, /payload\.dataLabel \|\| 'Not available'/);
  assert.doesNotMatch(html, /payload\.dataLabel \|\| 'Unknown'/);
  assert.match(html, /else if \(payload\.importBatchId\)/);
  assert.match(html, /request was rejected before the import checks and was not recorded in history/);
});

test('Task 2 test helper stops PostgreSQL while the pool is open and stops the database before ending the pool', () => {
  const task2Dir = findTask2Dir();
  const helperSource = fs.readFileSync(path.join(task2Dir, 'tests', 'helpers', 'testDb.js'), 'utf8');
  assert.match(helperSource, /async function stopPostgres\(\)/);
  const returned = helperSource.slice(helperSource.indexOf('return {'), helperSource.indexOf('async stop()'));
  assert.match(returned, /stopPostgres,/);
  const stopBody = helperSource.slice(helperSource.indexOf('async stop()'));
  assert.ok(
    stopBody.indexOf('await stopPostgres()') > -1 &&
      stopBody.indexOf('await stopPostgres()') < stopBody.indexOf('await pool.end()'),
    'stop() should stop PostgreSQL before ending the pool'
  );
});

test('rejection message helper selects the history hint from the presence of an import batch', () => {
  const withBatch = describeRejection({
    importBatchId: 'MIMP-0003',
    error: {
      code: 'VALIDATION_FAILED',
      message: 'The manual upload failed validation. No records were imported.',
      details: [{ scope: 'file', row: null, field: null, code: 'MISSING_COLUMN', message: 'Missing column.', fix: 'Add it.' }],
    },
  });
  assert.match(withBatch, /the attempt is recorded in history/);
  const withoutBatch = describeRejection({
    error: {
      code: 'PAYLOAD_TOO_LARGE',
      message: 'The upload body exceeds the 262144-byte request limit.',
      details: [{ scope: 'file', row: null, field: null, code: 'PAYLOAD_TOO_LARGE', message: 'Too large.', fix: 'Reduce the file.' }],
    },
  });
  assert.match(withoutBatch, /was not recorded in history/);
  assert.doesNotMatch(withoutBatch, /the attempt is recorded in history/);
});

test('workflow issue review passes every step against the real Task 2 and Task 3 code', async () => {
  const result = await runWorkflowIssuesTest();
  assert.equal(result.failed, 0, result.text.split('\n').filter((line) => line.startsWith('FAIL')).join('\n'));
  assert.equal(result.passed, result.total);
  assert.equal(result.total, 16);
  assert.equal(result.steps.length, 14);
  assert.ok(result.steps.every((step) => step.passed));
  assert.deepEqual(result.statuses, { fixed: 3, workaround: 1, open: 6 });
  assert.match(result.text, /Task reference: TS2564/);
  assert.match(result.text, /Parent task: TS2561/);
  assert.match(result.text, /Rubric: Testing and handover/);
  assert.match(result.text, /Done when: The issue log lists each issue found, its impact, and whether it was fixed, has a safe workaround, or remains open\./);
  assert.match(result.text, /reportingPeriod "2026-11"; dataLabel "SIMULATED"/);
  assert.match(result.text, /Reduce the file to 102400 bytes \(100 KB\) or fewer, then upload again\./);
  assert.match(result.text, /HTTP 422 VALIDATION_FAILED; one FILE_TOO_LARGE detail/);
  assert.match(result.text, /HTTP 404; error\.code "NOT_FOUND"/);
  assert.match(result.text, /HTTP 500; error\.code "REFRESH_FAILED"/);
  assert.match(result.text, /HTTP 503 error\.code "DATABASE_UNAVAILABLE"/);
  assert.match(result.text, /pool-closed error present: false/);
  assert.match(result.text, /Issues found: 10 — Fixed 3, Safe workaround 1, Open 6/);
  assert.match(result.text, /Matches found: 0/);
  assert.deepEqual(scanRecordForSensitiveData(result.text, [personalFixtureValue()]), []);
  assert.deepEqual(scanRecordForSecrets(result.text), []);
});

test('captured evidence file records the issue log, fix verification, and no secrets or personal values', () => {
  assert.ok(fs.existsSync(evidencePath), 'Run "npm run evidence:issues" first to create workflow-issues-evidence.txt');
  const text = fs.readFileSync(evidencePath, 'utf8');
  assert.match(text, /Task reference: TS2564/);
  assert.match(text, /Parent task: TS2561/);
  assert.match(text, /Rubric: Testing and handover/);
  assert.match(
    text,
    /Done when: The issue log lists each issue found, its impact, and whether it was fixed, has a safe workaround, or remains open\./
  );
  assert.equal((text.match(/Expected result:/g) || []).length, 14);
  assert.equal((text.match(/Actual result:/g) || []).length, 14);
  assert.match(text, /--- Issue log ---/);
  assert.match(text, /Issues found: 10 — Fixed 3, Safe workaround 1, Open 6/);
  for (const issue of ISSUE_LOG) {
    assert.match(text, new RegExp(`${issue.id} \\[${issue.status}\\]`));
  }
  assert.match(text, /Result: 16\/16 checks passed\./);
  assert.match(text, /Steps passed: 14\/14\./);
  assert.doesNotMatch(text, /Step result:\s+FAIL/, 'no step should have failed in the recorded run');
  assert.doesNotMatch(text, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, 'no email-address value may appear in the record');
  const fixtureValue = personalFixtureValue();
  if (fixtureValue) {
    assert.equal(text.includes(fixtureValue), false, 'the personal-data fixture value must not appear in the record');
  }
  assert.deepEqual(scanRecordForSecrets(text), []);
  assert.deepEqual(scanRecordForSensitiveData(text, fixtureValue ? [fixtureValue] : []), []);
});
