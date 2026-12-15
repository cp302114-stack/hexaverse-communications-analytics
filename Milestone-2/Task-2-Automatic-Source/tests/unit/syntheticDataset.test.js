'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  loadSyntheticDataset,
  DEFAULT_DATASET_PATH,
} = require('../../backend/src/services/syntheticGa4Source');

const DATASET = loadSyntheticDataset();
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

describe('bundled synthetic GA4 dataset', () => {
  it('contains at least 30 unique, ordered daily records', () => {
    assert.ok(DATASET.records.length >= 30);
    assert.equal(new Set(DATASET.records.map((record) => record.reportingDate)).size, DATASET.records.length);

    for (const record of DATASET.records) {
      assert.match(record.reportingDate, ISO_DATE);
    }

    const dates = DATASET.records.map((record) => record.reportingDate);
    assert.deepEqual(dates, [...dates].sort());
    assert.equal(DEFAULT_DATASET_PATH.endsWith('synthetic-ga4-website-sessions.json'), true);
  });

  it('uses whole, non-negative session counts with realistic variation', () => {
    const values = DATASET.records.map((record) => record.sessions);

    assert.ok(values.every((value) => Number.isInteger(value) && value >= 0));
    assert.ok(new Set(values).size > 10);
    assert.ok(Math.min(...values) < Math.max(...values));
  });

  it('models lower weekend volumes than weekdays', () => {
    const weekday = [];
    const weekend = [];

    for (const record of DATASET.records) {
      const day = new Date(`${record.reportingDate}T00:00:00.000Z`).getUTCDay();
      (day === 0 || day === 6 ? weekend : weekday).push(record.sessions);
    }

    const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
    assert.ok(average(weekend) < average(weekday));
  });

  it('carries the synthetic source identity and label', () => {
    assert.equal(DATASET.source, 'synthetic_ga4');
    assert.equal(DATASET.disclaimer, 'SYNTHETIC DATASET.');
    assert.ok(DATASET.generatedAt);
  });
});
