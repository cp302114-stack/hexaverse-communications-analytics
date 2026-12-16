'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { validateContent, validateFile } = require('./validate-flodesk-email-open-rate');
const {
  TEST_FILES_DIR,
  IMPORT_CHECK_CASES,
  evaluateCase,
  runChecks,
} = require('./run-import-checks');

function codes(result) {
  return result.errors.map((entry) => entry.code);
}

for (const checkCase of IMPORT_CHECK_CASES) {
  test(`${checkCase.id}: ${checkCase.title}`, () => {
    const evaluated = evaluateCase(checkCase);
    assert.equal(evaluated.ok, true, evaluated.problems.join('; '));
    const { result } = evaluated;
    assert.equal(result.status, checkCase.expectedStatus);
    assert.equal(result.importable, checkCase.expectedStatus === 'PASS');
    if (checkCase.expectedStatus === 'PASS') {
      assert.equal(result.rowsAccepted, 5);
      assert.equal(result.errors.length, 0);
    } else {
      assert.equal(result.rowsAccepted, 0);
      assert.ok(checkCase.expectedErrorCodes.every((code) => codes(result).includes(code)));
      for (const entry of result.errors) {
        assert.equal(typeof entry.message, 'string');
        assert.ok(entry.message.length > 0);
        assert.equal(typeof entry.fix, 'string');
        assert.ok(entry.fix.length > 0);
      }
    }
  });
}

test('all import check fixtures match their expected outcomes', () => {
  const summary = runChecks();
  assert.equal(summary.total, IMPORT_CHECK_CASES.length);
  assert.equal(summary.failed, 0);
  assert.equal(summary.passed, IMPORT_CHECK_CASES.length);
});

test('missing-column error identifies the missing column and tells how to fix it', () => {
  const result = validateFile(path.join(TEST_FILES_DIR, 'altered-missing-column.csv'));
  const error = result.errors.find((entry) => entry.code === 'MISSING_COLUMN');
  assert.ok(error);
  assert.equal(error.scope, 'file');
  assert.match(error.message, /data_label/);
  assert.match(error.fix, /Add the missing required column\(s\).*data_label/);
  assert.match(error.fix, /Expected|data_label/);
});

test('unexpected-column error identifies the unwanted column and rejects the whole file', () => {
  const result = validateFile(path.join(TEST_FILES_DIR, 'altered-unexpected-column.csv'));
  const error = result.errors.find((entry) => entry.code === 'UNEXPECTED_COLUMN');
  assert.ok(error);
  assert.equal(result.importable, false);
  assert.equal(result.rowsAccepted, 0);
  assert.match(error.message, /internal_note/);
  assert.match(error.fix, /Remove column "internal_note"/);
});

test('invalid-value errors identify row, field, expected rule, and fix', () => {
  const invalidDate = validateFile(
    path.join(TEST_FILES_DIR, 'altered-invalid-send-date.csv'),
  );
  const dateError = invalidDate.errors.find((entry) => entry.code === 'INVALID_SEND_DATE');
  assert.ok(dateError);
  assert.equal(dateError.scope, 'row');
  assert.equal(dateError.row, 2);
  assert.equal(dateError.field, 'send_date');
  assert.match(dateError.message, /YYYY-MM-DD/);
  assert.match(dateError.fix, /real calendar date in YYYY-MM-DD/);
  assert.equal(invalidDate.rowsAccepted, 0);

  const invalidRate = validateFile(
    path.join(TEST_FILES_DIR, 'altered-invalid-open-rate.csv'),
  );
  const rateError = invalidRate.errors.find((entry) => entry.code === 'RATE_MISMATCH');
  assert.ok(rateError);
  assert.equal(rateError.scope, 'row');
  assert.equal(rateError.row, 2);
  assert.equal(rateError.field, 'reported_open_rate_pct');
  assert.match(rateError.message, /40\.00%/);
  assert.match(rateError.fix, /40\.00%/);
  assert.equal(invalidRate.rowsAccepted, 0);
});

test('personal-data column is rejected with actionable fix and no personal value echo', () => {
  const result = validateFile(
    path.join(TEST_FILES_DIR, 'altered-personal-data-column.csv'),
  );
  const error = result.errors.find((entry) => entry.code === 'PERSONAL_DATA_COLUMN');
  assert.ok(error);
  assert.match(error.fix, /Remove column "subscriber_email"/);
  assert.equal(result.importable, false);
  assert.equal(result.rowsAccepted, 0);
  assert.ok(!JSON.stringify(result).includes('person@example.com'));
});

test('every validation error exposes scope, code, message, and fix hint', () => {
  const validCsv = [
    'campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label',
    'SIM-2026-11-01,[SIMULATED] Name,2026-11-31,2026-11,0,5000,150.0,UNKNOWN',
  ].join('\n');
  const result = validateContent(validCsv);
  assert.equal(result.status, 'FAIL');
  assert.ok(result.errors.length > 0);
  for (const entry of result.errors) {
    assert.ok(entry.scope === 'file' || entry.scope === 'row');
    assert.equal(typeof entry.code, 'string');
    assert.equal(typeof entry.message, 'string');
    assert.equal(typeof entry.fix, 'string');
    assert.ok(entry.fix.length > 0);
  }
});
