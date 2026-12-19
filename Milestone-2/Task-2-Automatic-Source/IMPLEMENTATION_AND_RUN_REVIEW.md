# Implementation Review and Saved-Result Run

**Project:** Hexaverse — Communications Analytics Dashboard for CWS
**Milestone 2, Task 2 — Automatic Source Refresh (Subtask 3: Repeatable refresh)**
**Captured:** 2026-12-16 from the committed review script using real PostgreSQL 18.4 and the real Express app

> **SYNTHETIC DATASET.** GA4 live integration is **PENDING AUTHORIZATION — NOT CONNECTED**. Permission verification (PV-01) and synthetic-route approval (AR-01) remain pending. No CWS property, Google API call, or credential exists.

This file makes the implementation path and one end-to-end run showing the saved PostgreSQL result reviewable directly in the PR.

---

## 1. Implementation path (actual code)

| Step | File | Function / object |
|---|---|---|
| HTTP route | `backend/src/routes/refresh.routes.js:8` | `POST /refresh/website-sessions` |
| HTTP controller | `backend/src/controllers/refresh.controller.js:23` | `createRefreshController().refresh` |
| Orchestration | `backend/src/services/refreshService.js:70` | `executeRefresh` |
| Source boundary | `backend/src/services/syntheticGa4Source.js:126` | `createSyntheticSource().resolveRecords` |
| Validation | `backend/src/validators/sessionsValidator.js:31` | `validateSessionRecords` |
| Audit row | `backend/src/services/websiteSessionsRepository.js:38` | `createRefreshRun` |
| Transactional upsert | `backend/src/services/websiteSessionsRepository.js:93` | `upsertWebsiteSessions` |
| Schema / unique grain | `database/schema.sql:39` | `analytics.website_sessions` (`reporting_date UNIQUE` at line 50) |
| Audit schema | `database/schema.sql:15` | `analytics.refresh_runs` |
| App wiring | `backend/src/app.js:13` | `createApp` |

### Route and controller

```js
// backend/src/routes/refresh.routes.js
router.post('/refresh/website-sessions', controller.refresh);
router.get('/website-sessions', controller.listSessions);
router.get('/refresh/runs', controller.listRuns);
```

```js
// backend/src/controllers/refresh.controller.js
async refresh(req, res, next) {
  try {
    const summary = await executeRefresh({ pool, source, payload: req.body, logger });
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
}
```

### Source resolution and validation

```js
// backend/src/services/syntheticGa4Source.js
resolveRecords(payload) {
  // injected records are accepted for failure tests, but still stored as synthetic
  if (payload && payload.records !== undefined) {
    return { inputMode: 'INJECTED_TEST_PAYLOAD', records: payload.records };
  }
  const days = payload && payload.days !== undefined ? payload.days : defaultDays;
  // ... range check 1..366 ...
  if (useDataset) {
    const dataset = loadSyntheticDataset({ datasetPath });
    const selected = dataset.records.slice(-days);
    if (selected.length === days) {
      return { inputMode: 'SYNTHETIC_DATASET', records: selected };
    }
  }
  return { inputMode: 'SYNTHETIC_GENERATOR', records: generateSyntheticSessions({ days, now: now() }) };
}
```

```js
// backend/src/validators/sessionsValidator.js
function validateSessionRecords(input, { now = new Date() } = {}) {
  // rejects non-arrays, empty input, more than 366 records, invalid/non-real dates,
  // future dates, non-integer/negative sessions, and duplicate dates
  // returns { ok: true, records } or { ok: false, errors, rejectedCount }
}
```

### Orchestration: validate before any write

```js
// backend/src/services/refreshService.js
resolved = source.resolveRecords(payload);
const validation = validateSessionRecords(resolved.records);
if (!validation.ok) {
  await recordRejectedRequest(pool, logger, { /* ... */ errorCode: 'VALIDATION_FAILED' });
  throw new ValidationError('The refresh payload failed validation. No records were saved.', validation.errors);
}
const run = await repository.createRefreshRun(pool, { inputMode: resolved.inputMode, recordsReceived: records.length, refreshTimestamp });
const saved = await repository.upsertWebsiteSessions(pool, { records: validation.records, runId: run.id, refreshTimestamp });
// returns status, sourceSystem/sourceLabel/dataMode/disclaimer, liveIntegrationStatus,
// refreshRunId, refreshTimestamp, inputMode, dateRange, summary, durationMs
```

### Transactional repeated-safe storage

```js
// backend/src/services/websiteSessionsRepository.js
await client.query('BEGIN');
// counts which dates already exist, then for each record:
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
  [/* reportingDate, sessions, GA4, SYNTHETIC, 'SYNTHETIC DATASET.', refreshTimestamp, runId */]
);
// UPDATE analytics.refresh_runs SET status = 'SUCCESS', records_inserted, records_updated ...
await client.query('COMMIT');
```

### Saved-table constraint

```sql
-- database/schema.sql
CREATE TABLE IF NOT EXISTS analytics.website_sessions (
  id                  BIGSERIAL PRIMARY KEY,
  reporting_date      DATE        NOT NULL,
  sessions            INTEGER     NOT NULL,
  source_system       TEXT        NOT NULL DEFAULT 'GA4',
  data_mode           TEXT        NOT NULL DEFAULT 'SYNTHETIC',
  source_label        TEXT        NOT NULL DEFAULT 'SYNTHETIC DATASET.',
  refreshed_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_refresh_run_id BIGINT      REFERENCES analytics.refresh_runs(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT website_sessions_reporting_date_key UNIQUE (reporting_date),
  CONSTRAINT website_sessions_sessions_check CHECK (sessions >= 0),
  CONSTRAINT website_sessions_data_mode_check CHECK (data_mode IN ('SYNTHETIC', 'LIVE'))
);
```

---

## 2. Run showing the saved result

### Reproduce

```bash
npm install
npm run review:run
```

`scripts/review-refresh-run.js` starts a temporary real PostgreSQL 18 cluster, applies `database/schema.sql`, boots the actual Express app with a silent logger, sends real HTTP requests, reads the saved rows with SQL, verifies invariants, and removes the temporary cluster. It never prints the database URL or password.

Full captured transcript: `docs/pr-review-run.txt`.

### Actual captured result

```text
=== CWS ASIP — Milestone 2 Task 2 — Reviewable Refresh Run ===
Command: npm run review:run
Source label: SYNTHETIC DATASET.
GA4 live integration: PENDING_AUTHORIZATION — NOT CONNECTED
Database: temporary local PostgreSQL 18 cluster (ephemeral); no external database used
```

First refresh (`POST /api/refresh/website-sessions`, body `{}`):

```json
{
  "status": "SUCCESS",
  "sourceSystem": "GA4",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 1,
  "refreshTimestamp": "2026-12-15T20:47:13.834Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": { "from": "2026-11-13", "to": "2026-12-12" },
  "summary": { "received": 30, "inserted": 30, "updated": 0, "rejected": 0, "totalStoredRecords": 30 },
  "durationMs": 60
}
```

Repeated refresh (same request):

```json
{
  "status": "SUCCESS",
  "sourceSystem": "GA4",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 2,
  "refreshTimestamp": "2026-12-15T20:47:13.933Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": { "from": "2026-11-13", "to": "2026-12-12" },
  "summary": { "received": 30, "inserted": 0, "updated": 30, "rejected": 0, "totalStoredRecords": 30 },
  "durationMs": 35
}
```

Saved PostgreSQL rows read after both refreshes (latest three):

```json
[
  {
    "reporting_date": "2026-12-12",
    "sessions": 452,
    "source_system": "GA4",
    "data_mode": "SYNTHETIC",
    "source_label": "SYNTHETIC DATASET.",
    "refreshed_at": "2026-12-15T20:47:13.933Z",
    "last_refresh_run_id": "2",
    "created_at": "2026-12-15T20:47:13.847Z",
    "updated_at": "2026-12-15T20:47:13.938Z"
  },
  {
    "reporting_date": "2026-12-11",
    "sessions": 588,
    "source_system": "GA4",
    "data_mode": "SYNTHETIC",
    "source_label": "SYNTHETIC DATASET.",
    "refreshed_at": "2026-12-15T20:47:13.933Z",
    "last_refresh_run_id": "2",
    "created_at": "2026-12-15T20:47:13.847Z",
    "updated_at": "2026-12-15T20:47:13.938Z"
  },
  {
    "reporting_date": "2026-12-10",
    "sessions": 614,
    "source_system": "GA4",
    "data_mode": "SYNTHETIC",
    "source_label": "SYNTHETIC DATASET.",
    "refreshed_at": "2026-12-15T20:47:13.933Z",
    "last_refresh_run_id": "2",
    "created_at": "2026-12-15T20:47:13.847Z",
    "updated_at": "2026-12-15T20:47:13.938Z"
  }
]
```

Saved table summary:

```json
{
  "stored_rows": 30,
  "distinct_dates": 30,
  "synthetic_rows": 30,
  "labelled_rows": 30,
  "first_date": "2026-11-13",
  "last_date": "2026-12-12",
  "min_sessions": 379,
  "max_sessions": 674,
  "distinct_last_refresh_runs": 1
}
```

Saved audit rows (`analytics.refresh_runs`):

```json
[
  {
    "id": "1",
    "status": "SUCCESS",
    "input_mode": "SYNTHETIC_DATASET",
    "records_received": 30,
    "records_inserted": 30,
    "records_updated": 0,
    "records_rejected": 0,
    "refresh_timestamp": "2026-12-15T20:47:13.834Z"
  },
  {
    "id": "2",
    "status": "SUCCESS",
    "input_mode": "SYNTHETIC_DATASET",
    "records_received": 30,
    "records_inserted": 0,
    "records_updated": 30,
    "records_rejected": 0,
    "refresh_timestamp": "2026-12-15T20:47:13.933Z"
  }
]
```

### Review checks (real output)

```text
PASS  first refresh inserted 30 rows
PASS  repeated refresh updated 30 rows with no duplicates
PASS  saved 30 rows for 30 distinct dates
PASS  all saved rows carry SYNTHETIC label and GA4 source system
PASS  all saved rows linked to repeated refresh run
PASS  live integration remains pending authorization

Result: 6/6 checks passed.
```
