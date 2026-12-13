'use strict';

const MIN_REPORTING_DATE = '2020-01-01'; // GA4 became generally available in October 2020.
const MAX_RECORDS_PER_REFRESH = 366;
const MAX_SESSIONS = 1000000000;
const MAX_REPORTED_ERRORS = 20;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function todayUtc(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Validates an array of { reportingDate, sessions } records.
 * Returns either { ok: true, records } or { ok: false, errors, rejectedCount }.
 * All errors are collected so one request reports every problem it can.
 */
function validateSessionRecords(input, { now = new Date() } = {}) {
  if (!Array.isArray(input)) {
    return {
      ok: false,
      errors: [{ index: null, field: 'records', message: 'must be an array of daily session objects.' }],
      rejectedCount: 0,
    };
  }

  if (input.length === 0) {
    return {
      ok: false,
      errors: [{ index: null, field: 'records', message: 'must contain at least one daily session object.' }],
      rejectedCount: 0,
    };
  }

  if (input.length > MAX_RECORDS_PER_REFRESH) {
    return {
      ok: false,
      errors: [
        {
          index: null,
          field: 'records',
          message: `cannot contain more than ${MAX_RECORDS_PER_REFRESH} entries in one refresh.`,
        },
      ],
      rejectedCount: 0,
    };
  }

  const errors = [];
  const validRecords = [];
  const firstIndexByDate = new Map();
  const rejectedIndexes = new Set();
  const currentDate = todayUtc(now);

  input.forEach((record, index) => {
    const errorCountBefore = errors.length;

    if (record === null || typeof record !== 'object' || Array.isArray(record)) {
      errors.push({ index, field: 'record', message: 'each record must be an object with reportingDate and sessions.' });
      rejectedIndexes.add(index);
      return;
    }

    const { reportingDate, sessions } = record;
    let dateIsValid = false;

    if (reportingDate === undefined || reportingDate === null || reportingDate === '') {
      errors.push({ index, field: 'reportingDate', message: 'is required.' });
    } else if (!isValidIsoDate(reportingDate)) {
      errors.push({
        index,
        field: 'reportingDate',
        message: 'must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01).',
      });
    } else if (reportingDate < MIN_REPORTING_DATE) {
      errors.push({ index, field: 'reportingDate', message: 'cannot be earlier than 2020-01-01.' });
    } else if (reportingDate > currentDate) {
      errors.push({ index, field: 'reportingDate', message: 'cannot be in the future.' });
    } else {
      dateIsValid = true;
    }

    if (sessions === undefined || sessions === null) {
      errors.push({ index, field: 'sessions', message: 'is required.' });
    } else if (typeof sessions !== 'number' || !Number.isFinite(sessions)) {
      errors.push({ index, field: 'sessions', message: 'must be a number, not a string or null.' });
    } else if (!Number.isInteger(sessions)) {
      errors.push({ index, field: 'sessions', message: 'must be a whole number.' });
    } else if (sessions < 0) {
      errors.push({ index, field: 'sessions', message: 'cannot be negative.' });
    } else if (sessions > MAX_SESSIONS) {
      errors.push({ index, field: 'sessions', message: `cannot exceed ${MAX_SESSIONS}.` });
    }

    if (dateIsValid) {
      if (firstIndexByDate.has(reportingDate)) {
        errors.push({
          index,
          field: 'reportingDate',
          message: `duplicate value; it already appears at index ${firstIndexByDate.get(reportingDate)}.`,
        });
      } else {
        firstIndexByDate.set(reportingDate, index);
      }
    }

    if (errors.length === errorCountBefore) {
      validRecords.push({ reportingDate, sessions });
    } else {
      rejectedIndexes.add(index);
    }
  });

  if (errors.length > 0) {
    return {
      ok: false,
      errors: errors.slice(0, MAX_REPORTED_ERRORS),
      rejectedCount: rejectedIndexes.size,
    };
  }

  return { ok: true, records: validRecords };
}

module.exports = {
  validateSessionRecords,
  isValidIsoDate,
  todayUtc,
  MIN_REPORTING_DATE,
  MAX_RECORDS_PER_REFRESH,
  MAX_SESSIONS,
};
