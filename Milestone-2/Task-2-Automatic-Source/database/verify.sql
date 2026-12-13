-- Read-only verification queries for Task 2.
-- Run with: psql "$DATABASE_URL" -f database/verify.sql

-- Stored daily sessions (newest first)
SELECT reporting_date,
       sessions,
       source_system,
       data_mode,
       source_label,
       refreshed_at,
       last_refresh_run_id
  FROM analytics.website_sessions
 ORDER BY reporting_date DESC;

-- One row proves there is exactly one row per reporting date
SELECT COUNT(*)                                   AS stored_rows,
       COUNT(DISTINCT reporting_date)             AS distinct_dates,
       MIN(reporting_date)                        AS first_date,
       MAX(reporting_date)                        AS last_date,
       MIN(sessions)                              AS min_sessions,
       MAX(sessions)                              AS max_sessions
  FROM analytics.website_sessions;

-- Refresh audit trail
SELECT id,
       status,
       input_mode,
       refresh_timestamp,
       records_received,
       records_inserted,
       records_updated,
       records_rejected,
       error_code
  FROM analytics.refresh_runs
 ORDER BY id DESC;
