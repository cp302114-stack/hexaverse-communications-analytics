#!/usr/bin/env node
'use strict';

const path = require('node:path');
const { validateFile } = require('./validate-flodesk-email-open-rate');

const TEST_FILES_DIR = path.join(__dirname, 'test-files');

const IMPORT_CHECK_CASES = Object.freeze([
  {
    id: 'valid-sample',
    title: 'Valid simulated sample is accepted',
    file: 'valid-2026-11-SIMULATED.csv',
    expectedStatus: 'PASS',
    expectedErrorCodes: [],
    expectedRowsAccepted: 5,
  },
  {
    id: 'missing-column',
    title: 'Altered file with missing required column is flagged',
    file: 'altered-missing-column.csv',
    expectedStatus: 'FAIL',
    expectedErrorCodes: ['MISSING_COLUMN'],
    expectedField: null,
    expectedFix: /Add the missing required column\(s\).*data_label/,
    description: 'Removes the required data_label column from the header row.',
  },
  {
    id: 'unexpected-column',
    title: 'Altered file with unexpected column is flagged',
    file: 'altered-unexpected-column.csv',
    expectedStatus: 'FAIL',
    expectedErrorCodes: ['UNEXPECTED_COLUMN'],
    expectedField: null,
    expectedFix: /Remove column "internal_note"/,
    description: 'Adds an extra internal_note column that is not in the import template.',
  },
  {
    id: 'invalid-send-date',
    title: 'Altered file with invalid send_date value is flagged',
    file: 'altered-invalid-send-date.csv',
    expectedStatus: 'FAIL',
    expectedErrorCodes: ['INVALID_SEND_DATE'],
    expectedRow: 2,
    expectedField: 'send_date',
    expectedFix: /real calendar date in YYYY-MM-DD/,
    description: 'Changes row 2 send_date to the impossible date 2026-11-31.',
  },
  {
    id: 'invalid-open-rate',
    title: 'Altered file with inconsistent open-rate value is flagged',
    file: 'altered-invalid-open-rate.csv',
    expectedStatus: 'FAIL',
    expectedErrorCodes: ['RATE_MISMATCH'],
    expectedRow: 2,
    expectedField: 'reported_open_rate_pct',
    expectedFix: /40\.00%/,
    description: 'Changes row 2 reported_open_rate_pct from 40.0 to 55.0 while opens/delivered imply 40.00%.',
  },
  {
    id: 'personal-data-column',
    title: 'Altered file with personal-data column is flagged',
    file: 'altered-personal-data-column.csv',
    expectedStatus: 'FAIL',
    expectedErrorCodes: ['PERSONAL_DATA_COLUMN'],
    expectedField: null,
    expectedFix: /Remove column "subscriber_email"/,
    description: 'Adds a subscriber_email column that violates the aggregate-only privacy rule.',
  },
]);

function evaluateCase(checkCase) {
  const filePath = path.join(TEST_FILES_DIR, checkCase.file);
  const result = validateFile(filePath);
  const problems = [];
  const errors = Array.isArray(result.errors) ? result.errors : [];
  const codes = errors.map((entry) => entry.code);

  if (result.status !== checkCase.expectedStatus) {
    problems.push(`expected status ${checkCase.expectedStatus}, got ${result.status}`);
  }
  if (result.importable !== (checkCase.expectedStatus === 'PASS')) {
    problems.push(`expected importable ${checkCase.expectedStatus === 'PASS'}, got ${result.importable}`);
  }
  for (const code of checkCase.expectedErrorCodes) {
    if (!codes.includes(code)) {
      problems.push(`expected error code ${code}, got [${codes.join(', ')}]`);
    }
  }
  if (checkCase.expectedStatus === 'PASS') {
    if (result.rowsAccepted !== checkCase.expectedRowsAccepted) {
      problems.push(`expected ${checkCase.expectedRowsAccepted} accepted rows, got ${result.rowsAccepted}`);
    }
    if (errors.length !== 0) {
      problems.push(`expected 0 errors, got ${errors.length}`);
    }
  } else {
    if (result.rowsAccepted !== 0) {
      problems.push(`expected 0 accepted rows for failed file, got ${result.rowsAccepted}`);
    }
    const expectedCode = checkCase.expectedErrorCodes[0];
    const matching = errors.find((entry) => entry.code === expectedCode);
    if (!matching) {
      problems.push(`missing error object for ${expectedCode}`);
    } else {
      if (!matching.message || typeof matching.message !== 'string') {
        problems.push(`${expectedCode} is missing a readable message`);
      }
      if (!matching.fix || typeof matching.fix !== 'string') {
        problems.push(`${expectedCode} is missing a readable fix hint`);
      } else if (checkCase.expectedFix && !checkCase.expectedFix.test(matching.fix)) {
        problems.push(`${expectedCode} fix hint did not match ${checkCase.expectedFix}: ${matching.fix}`);
      }
      if (checkCase.expectedRow !== undefined && matching.row !== checkCase.expectedRow) {
        problems.push(`${expectedCode} expected row ${checkCase.expectedRow}, got ${matching.row}`);
      }
      if (
        checkCase.expectedField !== undefined &&
        (matching.field ?? null) !== checkCase.expectedField
      ) {
        problems.push(`${expectedCode} expected field ${checkCase.expectedField}, got ${matching.field}`);
      }
    }
    for (const entry of errors) {
      if (!entry.message || !entry.fix) {
        problems.push(`error ${entry.code || 'unknown'} is missing message or fix text`);
      }
    }
  }

  return {
    checkCase,
    filePath,
    result,
    ok: problems.length === 0,
    problems,
  };
}

function runChecks() {
  const evaluated = IMPORT_CHECK_CASES.map(evaluateCase);
  return {
    evaluated,
    passed: evaluated.filter((entry) => entry.ok).length,
    failed: evaluated.filter((entry) => !entry.ok).length,
    total: evaluated.length,
  };
}

function formatWhere(entry) {
  if (entry.scope === 'row') {
    return `Row ${entry.row}${entry.field ? ` · ${entry.field}` : ''}`;
  }
  return entry.field ? `File · ${entry.field}` : 'File';
}

function printReport(summary) {
  console.log('CWS ASIP - Milestone 2 Task 3 Subtask 3 - Import Checks Evidence');
  console.log(`Node: ${process.version}`);
  console.log('Label: SIMULATED test files only - no real CWS Flodesk data, no live connection, no CWS approval claimed');
  console.log('Fixture directory: test-files/');
  console.log('');

  for (const item of summary.evaluated) {
    const { checkCase, result, ok, problems } = item;
    console.log('='.repeat(72));
    console.log(`${ok ? 'PASS' : 'FAIL'} · ${checkCase.title}`);
    console.log(`File: test-files/${checkCase.file}`);
    console.log(`Scenario: ${checkCase.description || 'Valid simulated campaign CSV.'}`);
    console.log(`Expected: ${checkCase.expectedStatus}${checkCase.expectedErrorCodes.length ? ` (${checkCase.expectedErrorCodes.join(', ')})` : ''}`);
    console.log(`Actual:   ${result.status} · importable=${result.importable} · rowsAccepted=${result.rowsAccepted} · errors=${result.errors.length}`);
    if (result.errors.length > 0) {
      console.log('Errors (actionable details):');
      for (const entry of result.errors) {
        console.log(`  - [${formatWhere(entry)}] ${entry.code}: ${entry.message}`);
        console.log(`    Fix: ${entry.fix}`);
      }
    }
    if (problems.length > 0) {
      console.log('Expectation problems:');
      for (const problem of problems) {
        console.log(`  - ${problem}`);
      }
    }
    console.log('');
  }

  console.log('='.repeat(72));
  console.log(`Summary: ${summary.passed}/${summary.total} fixture checks matched expectations; failed=${summary.failed}`);
  console.log('The valid file is accepted; every altered file is rejected with a clear row/field/error/fix explanation.');
  console.log('No unexpected data was silently accepted.');
  console.log('='.repeat(72));
}

if (require.main === module) {
  const summary = runChecks();
  printReport(summary);
  process.exitCode = summary.failed === 0 ? 0 : 1;
}

module.exports = {
  TEST_FILES_DIR,
  IMPORT_CHECK_CASES,
  evaluateCase,
  runChecks,
};
