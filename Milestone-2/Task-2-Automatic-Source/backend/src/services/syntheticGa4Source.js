'use strict';

const fs = require('fs');
const path = require('path');

const {
  SOURCE_SYSTEM,
  SOURCE_SYSTEM_LABEL,
  METRIC_KEY,
  METRIC_LABEL,
  DATA_MODE,
  SOURCE_LABEL,
  DISCLAIMER,
  LIVE_INTEGRATION_STATUS,
} = require('../config/source');
const { ValidationError } = require('../utils/errors');

const MIN_DAYS = 1;
const MAX_DAYS = 366;
const DEFAULT_DATASET_PATH = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  'data',
  'synthetic-ga4-website-sessions.json'
);

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(isoDate, delta) {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return toIsoDate(date);
}

function yesterdayUtc(now = new Date()) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  date.setUTCDate(date.getUTCDate() - 1);
  return toIsoDate(date);
}

// FNV-1a hash: gives the generator stable values for the same calendar date.
function hashDate(isoDate) {
  let hash = 2166136261;
  for (let i = 0; i < isoDate.length; i += 1) {
    hash ^= isoDate.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic synthetic daily "website sessions" value for a date.
 * Weekdays are higher than weekends, and the value is stable across runs.
 */
function sessionsForDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  const dayOfWeek = date.getUTCDay();
  const base = 480 + (hashDate(isoDate) % 220); // 480..699
  const weekendFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.72 : 1;
  const monthlyWave = 1 + Math.sin((date.getUTCDate() / 31) * Math.PI * 2) * 0.06;

  return Math.max(120, Math.round(base * weekendFactor * monthlyWave));
}

function generateSyntheticSessions({ days = 30, now = new Date() } = {}) {
  const endDate = yesterdayUtc(now);
  const records = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const reportingDate = addDays(endDate, -offset);
    records.push({ reportingDate, sessions: sessionsForDate(reportingDate) });
  }

  return records;
}

/**
 * Loads the bundled fictional dataset. The validator remains the authority on
 * whether its dates and session counts are acceptable for storage.
 */
function loadSyntheticDataset({ datasetPath = DEFAULT_DATASET_PATH } = {}) {
  const parsed = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.records) || parsed.records.length === 0) {
    throw new Error('Synthetic dataset must contain a non-empty records array.');
  }

  return {
    source: parsed.source,
    generatedAt: parsed.generatedAt,
    disclaimer: parsed.disclaimer,
    records: parsed.records.map((record) => ({
      reportingDate: record.reportingDate,
      sessions: record.sessions,
    })),
  };
}

/**
 * The synthetic source implements the same "resolveRecords" shape that a future
 * authorized GA4 adapter will implement. Swapping the adapter must not change
 * validation, storage, or API behaviour.
 */
function createSyntheticSource({
  defaultDays = 30,
  now = () => new Date(),
  datasetPath = DEFAULT_DATASET_PATH,
  useDataset = true,
} = {}) {
  return {
    metadata: {
      sourceSystem: SOURCE_SYSTEM,
      sourceSystemLabel: SOURCE_SYSTEM_LABEL,
      metric: METRIC_KEY,
      metricLabel: METRIC_LABEL,
      dataMode: DATA_MODE,
      sourceLabel: SOURCE_LABEL,
      disclaimer: DISCLAIMER,
      liveIntegrationStatus: LIVE_INTEGRATION_STATUS,
    },

    resolveRecords(payload) {
      if (payload !== undefined && payload !== null) {
        if (typeof payload !== 'object' || Array.isArray(payload)) {
          throw new ValidationError('Request body must be a JSON object.', [
            { index: null, field: 'body', message: 'send an object such as { "days": 30 } or {}.' },
          ]);
        }
      }

      // A caller may inject records to exercise validation and failure paths.
      // Injected records are still labelled synthetic by the server.
      if (payload && payload.records !== undefined) {
        return { inputMode: 'INJECTED_TEST_PAYLOAD', records: payload.records };
      }

      const days = payload && payload.days !== undefined ? payload.days : defaultDays;
      if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) {
        throw new ValidationError(`days must be an integer between ${MIN_DAYS} and ${MAX_DAYS}.`, [
          { index: null, field: 'days', message: `received ${JSON.stringify(days)}.` },
        ]);
      }

      if (useDataset) {
        try {
          const dataset = loadSyntheticDataset({ datasetPath });
          const selected = dataset.records.slice(-days);
          if (selected.length === days) {
            return { inputMode: 'SYNTHETIC_DATASET', records: selected };
          }
        } catch {
          // Fall back to the generator if the optional dataset file is unavailable.
        }
      }

      return {
        inputMode: 'SYNTHETIC_GENERATOR',
        records: generateSyntheticSessions({ days, now: now() }),
      };
    },
  };
}

module.exports = {
  createSyntheticSource,
  generateSyntheticSessions,
  loadSyntheticDataset,
  sessionsForDate,
  yesterdayUtc,
  MIN_DAYS,
  MAX_DAYS,
  DEFAULT_DATASET_PATH,
};
