'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  validateSessionRecords,
  isValidIsoDate,
} = require('../../backend/src/validators/sessionsValidator');

const NOW = new Date('2026-12-13T00:00:00.000Z');

function validate(records) {
  return validateSessionRecords(records, { now: NOW });
}

function hasError(errors, field, messagePattern) {
  return errors.some(
    (error) => error.field === field && (!messagePattern || messagePattern.test(error.message))
  );
}

describe('isValidIsoDate', () => {
  it('accepts real calendar dates, including a leap day', () => {
    assert.equal(isValidIsoDate('2026-12-01'), true);
    assert.equal(isValidIsoDate('2024-02-29'), true);
  });

  it('rejects impossible or malformed dates', () => {
    assert.equal(isValidIsoDate('2026-02-30'), false);
    assert.equal(isValidIsoDate('2025-02-29'), false);
    assert.equal(isValidIsoDate('12/12/2026'), false);
    assert.equal(isValidIsoDate('2026-2-3'), false);
    assert.equal(isValidIsoDate('not-a-date'), false);
  });
});

describe('validateSessionRecords', () => {
  it('accepts valid daily records without changing them', () => {
    const records = [
      { reportingDate: '2026-12-01', sessions: 0 },
      { reportingDate: '2026-12-02', sessions: 641 },
    ];

    const result = validate(records);

    assert.equal(result.ok, true);
    assert.deepEqual(result.records, records);
  });

  it('rejects an invalid calendar date', () => {
    const result = validate([{ reportingDate: '2026-02-30', sessions: 120 }]);

    assert.equal(result.ok, false);
    assert.equal(hasError(result.errors, 'reportingDate'), true);
    assert.equal(result.rejectedCount, 1);
  });

  it('rejects a future reporting date', () => {
    const result = validate([{ reportingDate: '2026-12-14', sessions: 120 }]);

    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /future/i);
  });

  it('rejects a date before GA4 availability', () => {
    const result = validate([{ reportingDate: '2019-12-31', sessions: 120 }]);

    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /2020-01-01/);
  });

  it('rejects a negative session count', () => {
    const result = validate([{ reportingDate: '2026-12-01', sessions: -5 }]);

    assert.equal(result.ok, false);
    assert.equal(hasError(result.errors, 'sessions', /negative/i), true);
  });

  it('rejects fraction, string, and NaN session values', () => {
    for (const sessions of [12.5, '120', Number.NaN]) {
      const result = validate([{ reportingDate: '2026-12-01', sessions }]);
      assert.equal(result.ok, false);
      assert.equal(result.errors[0].field, 'sessions');
    }
  });

  it('rejects a missing sessions value', () => {
    const result = validate([{ reportingDate: '2026-12-01' }]);

    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /required/i);
  });

  it('rejects a missing reporting date and a missing sessions field together', () => {
    const result = validate([{ sessions: 100 }, { reportingDate: '2026-12-01' }]);

    assert.equal(result.ok, false);
    assert.equal(result.errors.length, 2);
    assert.equal(result.rejectedCount, 2);
  });

  it('rejects an empty records array', () => {
    const result = validate([]);

    assert.equal(result.ok, false);
    assert.equal(result.errors[0].field, 'records');
  });

  it('rejects a non-array records value', () => {
    const result = validate({ reportingDate: '2026-12-01', sessions: 100 });

    assert.equal(result.ok, false);
    assert.equal(result.errors[0].field, 'records');
    assert.equal(result.rejectedCount, 0);
  });

  it('rejects duplicate reporting dates within one payload', () => {
    const result = validate([
      { reportingDate: '2026-12-01', sessions: 100 },
      { reportingDate: '2026-12-01', sessions: 200 },
    ]);

    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /duplicate/i);
    assert.equal(result.rejectedCount, 1);
  });

  it('rejects a record that is not an object', () => {
    const result = validate([null]);

    assert.equal(result.ok, false);
    assert.equal(result.errors[0].field, 'record');
    assert.equal(result.rejectedCount, 1);
  });

  it('rejects more than 366 records in one refresh', () => {
    const tooMany = Array.from({ length: 367 }, (_, index) => ({
      reportingDate: '2025-01-01',
      sessions: index,
    }));

    const result = validate(tooMany);

    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /more than 366/);
  });
});
