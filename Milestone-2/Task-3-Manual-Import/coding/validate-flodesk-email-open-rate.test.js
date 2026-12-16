'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {
  REQUIRED_COLUMNS,
  validateContent,
  validateFile,
} = require('./validate-flodesk-email-open-rate');

const SAMPLE_FILE = path.join(
  __dirname,
  'samples',
  'flodesk-email-open-rate-2026-11-SIMULATED.csv',
);

const BASE_ROW = {
  campaign_id: 'SIM-2026-11-01',
  campaign_name: '[SIMULATED] November Supporter Newsletter',
  send_date: '2026-11-04',
  reporting_month: '2026-11',
  emails_delivered: '4200',
  unique_opens: '1680',
  reported_open_rate_pct: '40.0',
  data_label: 'SIMULATED',
};

function csv(rows, columns = REQUIRED_COLUMNS) {
  const lines = [columns.join(',')];
  for (const item of rows) {
    lines.push(columns.map((column) => item[column]).join(','));
  }
  return lines.join('\n') + '\n';
}

function codes(result) {
  return result.errors.map((entry) => entry.code);
}

test('bundled simulated sample passes validation with 5 campaign rows', () => {
  const result = validateFile(SAMPLE_FILE);
  assert.equal(result.status, 'PASS');
  assert.equal(result.importable, true);
  assert.equal(result.simulated, true);
  assert.equal(result.dataLabel, 'SIMULATED');
  assert.equal(result.reportingMonth, '2026-11');
  assert.equal(result.totalRows, 5);
  assert.equal(result.rowsAccepted, 5);
  assert.equal(result.rowsRejected, 0);
  assert.equal(result.errors.length, 0);
  assert.equal(result.privacy.personalDataColumnsFound.length, 0);
  assert.equal(result.privacy.personalDataValueMatches, 0);
  assert.match(result.disclaimer, /SIMULATED SAMPLE/);
});

test('column order may differ while the exact defined column set is present', () => {
  const columns = [...REQUIRED_COLUMNS].reverse();
  const result = validateContent(csv([{ ...BASE_ROW }], columns));
  assert.equal(result.status, 'PASS');
  assert.equal(result.rowsAccepted, 1);
});

test('subscriber email column is rejected as personal data', () => {
  const columns = [...REQUIRED_COLUMNS, 'subscriber_email'];
  const row = { ...BASE_ROW, subscriber_email: 'person@example.com' };
  const result = validateContent(csv([row], columns));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('PERSONAL_DATA_COLUMN'));
  assert.deepEqual(result.privacy.personalDataColumnsFound, ['subscriber_email']);
});

test('unexpected non-template column is rejected', () => {
  const columns = [...REQUIRED_COLUMNS, 'internal_note'];
  const row = { ...BASE_ROW, internal_note: 'note' };
  const result = validateContent(csv([row], columns));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('UNEXPECTED_COLUMN'));
});

test('missing required column is rejected', () => {
  const columns = REQUIRED_COLUMNS.filter((column) => column !== 'data_label');
  const result = validateContent(csv([{ ...BASE_ROW }], columns));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('MISSING_COLUMN'));
});

test('duplicate header column is rejected', () => {
  const columns = [...REQUIRED_COLUMNS, 'campaign_id'];
  const row = { ...BASE_ROW, campaign_id: 'SIM-2026-11-01' };
  const line = columns
    .map((column, index) => (index === columns.length - 1 ? 'SIM-2026-11-01' : row[column]))
    .join(',');
  const result = validateContent(`${columns.join(',')}\n${line}\n`);
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('DUPLICATE_HEADER'));
});

test('invalid calendar date is rejected', () => {
  const result = validateContent(csv([{ ...BASE_ROW, send_date: '2026-11-31' }]));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('INVALID_SEND_DATE'));
});

test('send date outside reporting month is rejected', () => {
  const result = validateContent(csv([{ ...BASE_ROW, send_date: '2026-10-31' }]));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('MONTH_MISMATCH'));
});

test('zero emails delivered is rejected', () => {
  const result = validateContent(
    csv([{ ...BASE_ROW, emails_delivered: '0', unique_opens: '0', reported_open_rate_pct: '0' }]),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('INVALID_DELIVERED'));
});

test('unique opens greater than delivered is rejected', () => {
  const result = validateContent(
    csv([{ ...BASE_ROW, unique_opens: '4201', reported_open_rate_pct: '100.0' }]),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('OPENS_EXCEED_DELIVERED'));
});

test('reported open rate above 100 is rejected', () => {
  const result = validateContent(
    csv([{ ...BASE_ROW, reported_open_rate_pct: '100.01' }]),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('RATE_OUT_OF_RANGE'));
});

test('reported open rate inconsistent with opens and delivered is rejected', () => {
  const result = validateContent(
    csv([{ ...BASE_ROW, reported_open_rate_pct: '55.0' }]),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('RATE_MISMATCH'));
});

test('duplicate campaign_id is rejected', () => {
  const result = validateContent(csv([{ ...BASE_ROW }, { ...BASE_ROW }]));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('DUPLICATE_CAMPAIGN_ID'));
});

test('mixed reporting months in one file are rejected', () => {
  const result = validateContent(
    csv([
      { ...BASE_ROW },
      {
        ...BASE_ROW,
        campaign_id: 'SIM-2026-10-01',
        send_date: '2026-10-15',
        reporting_month: '2026-10',
      },
    ]),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('MIXED_REPORTING_MONTH'));
});

test('mixed data_label rows are rejected', () => {
  const result = validateContent(
    csv(
      [
        { ...BASE_ROW },
        {
          ...BASE_ROW,
          campaign_id: 'SIM-2026-11-02',
          data_label: 'MANUAL_EXPORT',
        },
      ],
      REQUIRED_COLUMNS,
    ),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('UNCONFIRMED_LIVE_LABEL'));
  assert.ok(codes(result).includes('MIXED_DATA_LABEL'));
});

test('MANUAL_EXPORT is rejected by default and accepted only with explicit option', () => {
  const content = csv([{ ...BASE_ROW, data_label: 'MANUAL_EXPORT' }]);
  const rejected = validateContent(content);
  assert.equal(rejected.status, 'FAIL');
  assert.ok(codes(rejected).includes('UNCONFIRMED_LIVE_LABEL'));
  assert.equal(rejected.simulated, false);

  const accepted = validateContent(content, { allowManualExport: true });
  assert.equal(accepted.status, 'PASS');
  assert.equal(accepted.simulated, false);
  assert.match(accepted.disclaimer, /does not confirm CWS access/);
});

test('email-like value inside campaign_name is rejected as personal data', () => {
  const result = validateContent(
    csv([{ ...BASE_ROW, campaign_name: 'Newsletter for person@example.com' }]),
  );
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('PERSONAL_DATA_IN_VALUE'));
  assert.equal(result.privacy.personalDataValueMatches, 1);
});

test('malformed CSV with an unterminated quote is rejected', () => {
  const result = validateContent(`${REQUIRED_COLUMNS.join(',')}\n"SIM-2026-11-01,[SIMULATED] Name\n`);
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('CSV_PARSE_ERROR'));
});

test('empty file and header-only file are rejected', () => {
  const empty = validateContent('');
  assert.equal(empty.status, 'FAIL');
  assert.ok(codes(empty).includes('EMPTY_FILE'));

  const headerOnly = validateContent(`${REQUIRED_COLUMNS.join(',')}\n`);
  assert.equal(headerOnly.status, 'FAIL');
  assert.ok(codes(headerOnly).includes('NO_DATA_ROWS'));
});

test('unknown data_label value is rejected', () => {
  const result = validateContent(csv([{ ...BASE_ROW, data_label: 'PRODUCTION' }]));
  assert.equal(result.status, 'FAIL');
  assert.ok(codes(result).includes('INVALID_DATA_LABEL'));
});
