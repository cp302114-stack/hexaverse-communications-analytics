'use strict';

const { SOURCE_SYSTEM, DATA_MODE, SOURCE_LABEL } = require('../config/source');

function toIso(value) {
  return value ? new Date(value).toISOString() : null;
}

function mapSession(row) {
  return {
    reportingDate: row.reporting_date,
    sessions: row.sessions,
    sourceSystem: row.source_system,
    dataMode: row.data_mode,
    sourceLabel: row.source_label,
    refreshedAt: toIso(row.refreshed_at),
  };
}

function mapRun(row) {
  return {
    refreshRunId: Number(row.id),
    sourceSystem: row.source_system,
    dataMode: row.data_mode,
    status: row.status,
    inputMode: row.input_mode,
    refreshTimestamp: toIso(row.refresh_timestamp),
    completedAt: toIso(row.completed_at),
    recordsReceived: row.records_received,
    recordsInserted: row.records_inserted,
    recordsUpdated: row.records_updated,
    recordsRejected: row.records_rejected,
    errorCode: row.error_code,
    errorMessage: row.error_message,
  };
}

async function createRefreshRun(pool, { inputMode, recordsReceived, refreshTimestamp }) {
  const result = await pool.query(
    `INSERT INTO analytics.refresh_runs
       (source_system, data_mode, status, input_mode, refresh_timestamp, records_received)
     VALUES ($1, $2, 'RUNNING', $3, $4, $5)
     RETURNING id, refresh_timestamp`,
    [SOURCE_SYSTEM, DATA_MODE, inputMode, refreshTimestamp, recordsReceived]
  );

  return {
    id: Number(result.rows[0].id),
    refreshTimestamp: toIso(result.rows[0].refresh_timestamp),
  };
}

async function failRefreshRun(pool, runId, { errorCode, errorMessage, recordsReceived, recordsRejected }) {
  await pool.query(
    `UPDATE analytics.refresh_runs
        SET status = 'FAILED',
            completed_at = NOW(),
            records_received = $2,
            records_rejected = $3,
            error_code = $4,
            error_message = $5
      WHERE id = $1`,
    [runId, recordsReceived || 0, recordsRejected || 0, errorCode, String(errorMessage || '').slice(0, 500)]
  );
}

async function insertFailedRun(pool, { inputMode, recordsReceived, recordsRejected, errorCode, errorMessage }) {
  const result = await pool.query(
    `INSERT INTO analytics.refresh_runs
       (source_system, data_mode, status, input_mode, refresh_timestamp, completed_at,
        records_received, records_rejected, error_code, error_message)
     VALUES ($1, $2, 'FAILED', $3, NOW(), NOW(), $4, $5, $6, $7)
     RETURNING id`,
    [
      SOURCE_SYSTEM,
      DATA_MODE,
      inputMode,
      recordsReceived || 0,
      recordsRejected || 0,
      errorCode,
      String(errorMessage || '').slice(0, 500),
    ]
  );

  return Number(result.rows[0].id);
}

/**
 * Inserts new reporting dates and updates existing ones in one transaction.
 * The unique constraint on reporting_date plus ON CONFLICT makes the refresh
 * repeatable: rerunning the same dates never creates duplicate rows.
 */
async function upsertWebsiteSessions(pool, { records, runId, refreshTimestamp }) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const dates = records.map((record) => record.reportingDate);
    const existing = await client.query(
      `SELECT TO_CHAR(reporting_date, 'YYYY-MM-DD') AS reporting_date
         FROM analytics.website_sessions
        WHERE reporting_date = ANY($1::date[])`,
      [dates]
    );
    const existingDates = new Set(existing.rows.map((row) => row.reporting_date));

    let inserted = 0;
    let updated = 0;

    for (const record of records) {
      const existed = existingDates.has(record.reportingDate);

      await client.query(
        `INSERT INTO analytics.website_sessions
           (reporting_date, sessions, source_system, data_mode, source_label, refreshed_at, last_refresh_run_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (reporting_date) DO UPDATE
            SET sessions = EXCLUDED.sessions,
                source_system = EXCLUDED.source_system,
                data_mode = EXCLUDED.data_mode,
                source_label = EXCLUDED.source_label,
                refreshed_at = EXCLUDED.refreshed_at,
                last_refresh_run_id = EXCLUDED.last_refresh_run_id,
                updated_at = NOW()`,
        [
          record.reportingDate,
          record.sessions,
          SOURCE_SYSTEM,
          DATA_MODE,
          SOURCE_LABEL,
          refreshTimestamp,
          runId,
        ]
      );

      if (existed) updated += 1;
      else inserted += 1;
    }

    // Mark the run successful inside the same transaction as the data writes.
    // This prevents a committed refresh from being reported as failed if the
    // connection drops immediately afterwards.
    const runUpdate = await client.query(
      `UPDATE analytics.refresh_runs
          SET status = 'SUCCESS',
              completed_at = NOW(),
              records_inserted = $2,
              records_updated = $3
        WHERE id = $1`,
      [runId, inserted, updated]
    );

    if (runUpdate.rowCount !== 1) {
      throw new Error(`Refresh run ${runId} could not be marked successful.`);
    }

    const total = await client.query('SELECT COUNT(*)::int AS total FROM analytics.website_sessions');

    await client.query('COMMIT');
    return { inserted, updated, totalStoredRecords: total.rows[0].total };
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      // The original error is more useful; rollback failure is logged by the caller.
    }
    throw error;
  } finally {
    client.release();
  }
}

async function listWebsiteSessions(pool, limit) {
  const result = await pool.query(
    `SELECT TO_CHAR(reporting_date, 'YYYY-MM-DD') AS reporting_date,
            sessions,
            source_system,
            data_mode,
            source_label,
            refreshed_at
       FROM analytics.website_sessions
      ORDER BY reporting_date DESC
      LIMIT $1`,
    [limit]
  );

  return result.rows.map(mapSession);
}

async function countWebsiteSessions(pool) {
  const result = await pool.query('SELECT COUNT(*)::int AS count FROM analytics.website_sessions');
  return result.rows[0].count;
}

async function listRefreshRuns(pool, limit) {
  const result = await pool.query(
    `SELECT id, source_system, data_mode, status, input_mode, refresh_timestamp, completed_at,
            records_received, records_inserted, records_updated, records_rejected,
            error_code, error_message
       FROM analytics.refresh_runs
      ORDER BY id DESC
      LIMIT $1`,
    [limit]
  );

  return result.rows.map(mapRun);
}

module.exports = {
  createRefreshRun,
  failRefreshRun,
  insertFailedRun,
  upsertWebsiteSessions,
  listWebsiteSessions,
  countWebsiteSessions,
  listRefreshRuns,
};
