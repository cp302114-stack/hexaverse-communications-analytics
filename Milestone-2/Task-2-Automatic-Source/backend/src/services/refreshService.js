'use strict';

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
const { isDatabaseUnavailableError } = require('../config/db');
const { validateSessionRecords } = require('../validators/sessionsValidator');
const repository = require('./websiteSessionsRepository');
const {
  ValidationError,
  DatabaseUnavailableError,
  RefreshFailedError,
} = require('../utils/errors');

function safeMeta() {
  return {
    sourceSystem: SOURCE_SYSTEM,
    sourceSystemLabel: SOURCE_SYSTEM_LABEL,
    metric: METRIC_KEY,
    metricLabel: METRIC_LABEL,
    dataMode: DATA_MODE,
    sourceLabel: SOURCE_LABEL,
    disclaimer: DISCLAIMER,
    liveIntegrationStatus: LIVE_INTEGRATION_STATUS,
  };
}

function describeErrors(errors) {
  return errors
    .map((error) => {
      const prefix = error.index === null ? error.field : `record[${error.index}].${error.field}`;
      return `${prefix}: ${error.message}`;
    })
    .join(' | ');
}

async function recordRejectedRequest(pool, logger, details) {
  try {
    await repository.insertFailedRun(pool, details);
  } catch (error) {
    logger.warn('Could not record the failed refresh attempt in PostgreSQL', {
      code: error.code || 'UNKNOWN',
    });
  }
}

async function markRunFailed(pool, logger, runId, details) {
  if (!runId) return;
  try {
    await repository.failRefreshRun(pool, runId, details);
  } catch (error) {
    logger.warn('Could not mark the refresh run as failed', {
      refreshRunId: runId,
      code: error.code || 'UNKNOWN',
    });
  }
}

/**
 * Resolve -> validate -> save. Validation always runs before any row is written,
 * so an invalid payload can never partially overwrite stored sessions.
 */
async function executeRefresh({ pool, source, payload, logger }) {
  const startedAt = Date.now();
  const refreshTimestamp = new Date().toISOString();
  let resolved;

  try {
    resolved = source.resolveRecords(payload);
  } catch (error) {
    if (error instanceof ValidationError) {
      await recordRejectedRequest(pool, logger, {
        inputMode: 'REJECTED_REQUEST',
        recordsReceived: 0,
        recordsRejected: 0,
        errorCode: error.code,
        errorMessage: describeErrors(error.details || []),
      });
    }
    throw error;
  }

  const validation = validateSessionRecords(resolved.records);

  if (!validation.ok) {
    const received = Array.isArray(resolved.records) ? resolved.records.length : 0;
    await recordRejectedRequest(pool, logger, {
      inputMode: resolved.inputMode,
      recordsReceived: received,
      recordsRejected: validation.rejectedCount,
      errorCode: 'VALIDATION_FAILED',
      errorMessage: describeErrors(validation.errors),
    });

    throw new ValidationError(
      'The refresh payload failed validation. No records were saved.',
      validation.errors
    );
  }

  const records = validation.records;
  let runId = null;

  try {
    const run = await repository.createRefreshRun(pool, {
      inputMode: resolved.inputMode,
      recordsReceived: records.length,
      refreshTimestamp,
    });
    runId = run.id;

    const saved = await repository.upsertWebsiteSessions(pool, {
      records,
      runId,
      refreshTimestamp,
    });

    const dates = records.map((record) => record.reportingDate).sort();
    const summary = {
      status: 'SUCCESS',
      ...safeMeta(),
      refreshRunId: runId,
      refreshTimestamp: run.refreshTimestamp,
      inputMode: resolved.inputMode,
      dateRange: { from: dates[0], to: dates[dates.length - 1] },
      summary: {
        received: records.length,
        inserted: saved.inserted,
        updated: saved.updated,
        rejected: 0,
        totalStoredRecords: saved.totalStoredRecords,
      },
      durationMs: Date.now() - startedAt,
    };

    logger.info('Website sessions refresh completed', {
      refreshRunId: runId,
      inputMode: resolved.inputMode,
      inserted: saved.inserted,
      updated: saved.updated,
      totalStoredRecords: saved.totalStoredRecords,
      dataMode: DATA_MODE,
    });

    return summary;
  } catch (error) {
    const unavailable = isDatabaseUnavailableError(error);

    await markRunFailed(pool, logger, runId, {
      recordsReceived: records.length,
      recordsRejected: 0,
      errorCode: unavailable ? 'DATABASE_UNAVAILABLE' : 'REFRESH_FAILED',
      errorMessage: error.message,
    });

    if (unavailable) {
      logger.error('Website sessions refresh failed: database unavailable', {
        refreshRunId: runId,
        code: error.code || 'UNKNOWN',
      });
      throw new DatabaseUnavailableError();
    }

    logger.error('Website sessions refresh failed while saving records', {
      refreshRunId: runId,
      code: error.code || 'UNKNOWN',
      message: error.message,
    });
    throw new RefreshFailedError();
  }
}

module.exports = { executeRefresh, safeMeta };
