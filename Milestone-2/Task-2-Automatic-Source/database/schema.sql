-- CWS ASIP — Milestone 2, Task 2
-- Automatic Source Refresh: daily website sessions
--
-- All rows written by Task 2 code are SYNTHETIC.
-- SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.
--
-- Re-running this file is safe: it uses IF NOT EXISTS.

BEGIN;

CREATE SCHEMA IF NOT EXISTS analytics;

-- One row per refresh attempt. Kept separately from the data so failed attempts
-- are auditable without touching the stored daily sessions.
CREATE TABLE IF NOT EXISTS analytics.refresh_runs (
  id                 BIGSERIAL PRIMARY KEY,
  source_system      TEXT        NOT NULL,
  data_mode          TEXT        NOT NULL,
  status             TEXT        NOT NULL,
  input_mode         TEXT        NOT NULL,
  refresh_timestamp  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at       TIMESTAMPTZ,
  records_received   INTEGER     NOT NULL DEFAULT 0,
  records_inserted   INTEGER     NOT NULL DEFAULT 0,
  records_updated    INTEGER     NOT NULL DEFAULT 0,
  records_rejected   INTEGER     NOT NULL DEFAULT 0,
  error_code         TEXT,
  error_message      TEXT,
  CONSTRAINT refresh_runs_data_mode_check CHECK (data_mode IN ('SYNTHETIC', 'LIVE')),
  CONSTRAINT refresh_runs_status_check CHECK (status IN ('RUNNING', 'SUCCESS', 'FAILED')),
  CONSTRAINT refresh_runs_counts_check CHECK (
    records_received >= 0 AND records_inserted >= 0 AND
    records_updated >= 0 AND records_rejected >= 0
  )
);

-- One row per reporting date. The UNIQUE constraint is what makes the refresh
-- repeatable: the application upserts ON CONFLICT (reporting_date).
CREATE TABLE IF NOT EXISTS analytics.website_sessions (
  id                  BIGSERIAL PRIMARY KEY,
  reporting_date      DATE        NOT NULL,
  sessions            INTEGER     NOT NULL,
  source_system       TEXT        NOT NULL DEFAULT 'GA4',
  data_mode           TEXT        NOT NULL DEFAULT 'SYNTHETIC',
  source_label        TEXT        NOT NULL DEFAULT 'SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.',
  refreshed_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_refresh_run_id BIGINT      REFERENCES analytics.refresh_runs(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT website_sessions_reporting_date_key UNIQUE (reporting_date),
  CONSTRAINT website_sessions_sessions_check CHECK (sessions >= 0),
  CONSTRAINT website_sessions_data_mode_check CHECK (data_mode IN ('SYNTHETIC', 'LIVE'))
);

CREATE INDEX IF NOT EXISTS website_sessions_refreshed_at_idx
  ON analytics.website_sessions (refreshed_at);

COMMENT ON TABLE analytics.website_sessions IS
  'Daily website sessions. Task 2 rows use a synthetic GA4-style source (SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS).';
COMMENT ON COLUMN analytics.website_sessions.reporting_date IS
  'Calendar reporting date (UTC). Unique so repeated refreshes update instead of duplicating.';
COMMENT ON COLUMN analytics.website_sessions.data_mode IS
  'SYNTHETIC for locally generated data; LIVE reserved for a future authorized GA4 integration.';

COMMIT;
