'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const { runManualUploadTest, scanRecordForSensitiveData, describeRejection } = require('./manual-upload-test');

const evidencePath = path.join(__dirname, 'manual-upload-test-evidence.txt');

test('sensitive-data scanner flags an email-address value built at runtime', () => {
  const probe = ['sample', '.person@', 'example', '.org'].join('');
  const findings = scanRecordForSensitiveData(`upload payload contains ${probe}`);
  assert.ok(findings.some((finding) => finding.id === 'email-address'));
});

test('sensitive-data scanner flags an assigned secret literal and a runtime value', () => {
  const probe = ['API_KEY', '=', 'abcdef1234567890'].join('');
  const findings = scanRecordForSensitiveData(`line: ${probe}`);
  assert.ok(findings.some((finding) => finding.id === 'assigned-secret-literal'));
  const runtimeValue = ['fixture', 'Personal', 'Value', '8462'].join('');
  assert.equal(scanRecordForSensitiveData('plain evidence line', [runtimeValue]).length, 0);
  assert.ok(
    scanRecordForSensitiveData(`leaked ${runtimeValue} here`, [runtimeValue]).some(
      (finding) => finding.id === 'runtime-sensitive-value'
    )
  );
});

test('sensitive-data scanner does not flag manual labels, column names, or status values', () => {
  const clean = [
    'MANUAL IMPORT ROUTE · importMode MANUAL · routeType MANUAL_UPLOAD · liveConnectionStatus NOT_CONNECTED',
    'sourceSystem Flodesk · metric Email Open Rate · dataLabel SIMULATED',
    'MISSING_COLUMN naming data_label; UNEXPECTED_COLUMN naming internal_note; PERSONAL_DATA_COLUMN naming subscriber_email',
    'column reported_open_rate_pct; File: Missing required column(s): data_label.',
  ].join('\n');
  assert.deepEqual(scanRecordForSensitiveData(clean), []);
});

test('rejection message builder formats file and row error entries with fix hints', () => {
  const body = {
    importBatchId: 'MIMP-0003',
    error: {
      code: 'VALIDATION_FAILED',
      message: 'The manual upload failed validation. No records were imported.',
      details: [
        { scope: 'row', row: 2, field: 'send_date', code: 'INVALID_SEND_DATE', message: 'bad date', fix: 'Use YYYY-MM-DD.' },
      ],
    },
  };
  const message = describeRejection(body);
  assert.match(message, /Manual upload rejected/);
  assert.match(message, /INVALID_SEND_DATE — Row 2 · send_date: bad date Fix: Use YYYY-MM-DD\./);
  assert.match(message, /the attempt is recorded in history/);
});

test('manual upload route test passes every step against the Task 3 route with the SIMULATED sample', async () => {
  const result = await runManualUploadTest();
  assert.equal(result.failed, 0, result.text.split('\n').filter((line) => line.startsWith('FAIL')).join('\n'));
  assert.equal(result.passed, result.total);
  assert.equal(result.total, 21);
  assert.equal(result.steps.length, 15);
  assert.ok(result.steps.every((step) => step.passed));
  assert.match(result.text, /Task reference: TS2563/);
  assert.match(result.text, /Expected result:/);
  assert.match(result.text, /Actual result:/);
  assert.match(result.text, /User is told:/);
  assert.match(result.text, /Next step:/);
  assert.match(result.text, /HTTP 200; status "SUCCESS"/);
  assert.match(result.text, /MISSING_COLUMN/);
  assert.match(result.text, /UNEXPECTED_COLUMN/);
  assert.match(result.text, /INVALID_SEND_DATE/);
  assert.match(result.text, /RATE_MISMATCH/);
  assert.match(result.text, /PERSONAL_DATA_COLUMN/);
  assert.match(result.text, /HTTP 413; status "FAILED"; error\.code "PAYLOAD_TOO_LARGE"/);
  assert.match(result.text, /Validation failures recorded/);
  assert.match(result.text, /Access limits recorded/);
  assert.match(result.text, /How the user is told what to do next/);
  assert.match(result.text, /SAMPLE DATA/);
  assert.match(result.text, /liveConnectionStatus NOT_CONNECTED/);
  assert.match(result.text, /Matches found: 0/);
  assert.deepEqual(scanRecordForSensitiveData(result.text), []);
});

test('captured evidence file records the valid upload, changed-column and validation tests, and no personal values', () => {
  assert.ok(fs.existsSync(evidencePath), 'Run "npm run evidence:manual-upload" first to create manual-upload-test-evidence.txt');
  const text = fs.readFileSync(evidencePath, 'utf8');
  assert.match(text, /Task reference: TS2563/);
  assert.match(text, /Parent task: TS2561/);
  assert.match(text, /Rubric: Testing and handover/);
  assert.match(
    text,
    /Done when: A teammate can check a successful upload test and at least one validation or changed-column test, with results recorded\./
  );
  assert.match(text, /SAMPLE DATA/);
  assert.match(text, /liveConnectionStatus NOT_CONNECTED/);
  assert.equal((text.match(/Expected result:/g) || []).length, 15);
  assert.equal((text.match(/Actual result:/g) || []).length, 15);
  assert.equal((text.match(/^User is told:/gm) || []).length, 15);
  assert.equal((text.match(/^Next step:/gm) || []).length, 15);
  assert.match(text, /--- Validation failures recorded ---/);
  assert.match(text, /--- Access limits recorded ---/);
  assert.match(text, /--- How the user is told what to do next ---/);
  assert.match(text, /Matches found: 0/);
  assert.match(text, /Result: 21\/21 checks passed\./);
  assert.match(text, /Steps passed: 15\/15\./);
  assert.doesNotMatch(text, /Step result:\s+FAIL/, 'no step should have failed in the recorded run');
  assert.doesNotMatch(text, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, 'no email-address value may appear in the record');
  assert.doesNotMatch(text, /not connected to CWS platforms/i);
  assert.deepEqual(scanRecordForSensitiveData(text), []);
});

test('evidence file records fix hints for every validation case and the unchanged stored state', () => {
  const text = fs.readFileSync(evidencePath, 'utf8');
  assert.match(text, /Add the missing required column\(s\) to the header row: data_label\./);
  assert.match(text, /Column \\"open_rate_pct\\" is not part of the defined import template\./);
  assert.match(text, /Remove column \\"internal_note\\"/);
  assert.match(text, /Use a real calendar date in YYYY-MM-DD format/);
  assert.match(text, /Set reported_open_rate_pct to about 40\.00%/);
  assert.match(text, /Remove column \\"subscriber_email\\"/);
  assert.match(text, /MIMP-0001/);
  assert.match(text, /MIMP-0008/);
  assert.match(text, /2 SUCCESS, 6 FAILED\/VALIDATION_FAILED/);
  assert.match(text, /displayValue "39\.82%" vs expected "39\.82%", result "MATCH"/);
  assert.match(text, /lastManualImportBatchId "MIMP-0002"/);
});
