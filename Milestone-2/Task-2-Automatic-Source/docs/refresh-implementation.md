# Subtask 3 — Refresh Implementation

**Project:** Hexaverse — CWS Communications Analytics Dashboard
**Task:** Milestone 2, Task 2 — Automatic Source Refresh
**Metric:** GA4 Website Sessions, one row per calendar date
**Status:** Working with a team-selected local synthetic source. GA4 live access is pending authorization; formal approval of the test route is not documented.

**Formal Subtask 3 report:** `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` / `.docx`
**Captured Subtask 3 evidence:** `docs/subtask-3-evidence.txt`, `docs/database-verification.txt`, `docs/handover-validation.txt`

---

## 1. What the refresh does

A single `POST /api/refresh/website-sessions` request:

1. Resolves daily records from the synthetic GA4-style source.
2. Validates every record before writing anything.
3. Creates an audit row in `analytics.refresh_runs` with status `RUNNING`.
4. Upserts the daily records into `analytics.website_sessions` inside a transaction.
5. Marks the run `SUCCESS` in the same transaction and counts all stored rows.
6. Returns a summary with counts, date range, source label, refresh timestamp, and disclaimer.

Running the same refresh twice does **not** duplicate rows. The second run updates the same dates.

---

## 2. Architecture

```text
POST /api/refresh/website-sessions
        |
        v
refresh.controller.js
        |
        v
refreshService.executeRefresh()
        |
        +--> syntheticGa4Source.resolveRecords()
        |       - default: latest N records from the bundled 60-day dataset
        |       - fallback: deterministic generator when N exceeds the dataset
        |       - test/import path: caller-supplied records, still labelled synthetic
        |
        +--> sessionsValidator.validateSessionRecords()
        |       - dates, numbers, duplicates, missing fields
        |       - rejects the whole payload before any write
        |
        +--> websiteSessionsRepository.createRefreshRun()   [RUNNING]
        |
        +--> websiteSessionsRepository.upsertWebsiteSessions()
        |       BEGIN
        |         SELECT existing reporting dates
        |         INSERT ... ON CONFLICT (reporting_date) DO UPDATE
        |         UPDATE refresh_runs SET status='SUCCESS', counts...
        |         SELECT COUNT(*) AS totalStoredRecords
        |       COMMIT
        |
        v
JSON summary (200) or a controlled error (4xx/5xx)
```

If validation fails, the API returns 422 and a failed audit row is recorded when PostgreSQL is available. If PostgreSQL is unavailable, the API returns 503 and no data is changed.

---

## 3. Files and responsibilities

| File | Responsibility |
|---|---|
| `backend/src/server.js` | Loads config, creates the pool, starts Express, handles shutdown |
| `backend/src/app.js` | Express app, JSON parsing, routes, static test console, error handling |
| `backend/src/config/source.js` | Source/metric labels and the synthetic disclaimer |
| `backend/src/config/env.js` | `.env` loading and startup validation |
| `backend/src/config/db.js` | PostgreSQL pool, health check, DB-unavailable classification |
| `backend/src/controllers/refresh.controller.js` | HTTP layer: refresh, stored sessions, run history, health |
| `backend/src/routes/refresh.routes.js` | Route definitions |
| `backend/src/services/syntheticGa4Source.js` | Bundled dataset loader, deterministic generator fallback, source boundary |
| `data/synthetic-ga4-website-sessions.json` | 60-day labelled fictional GA4-style dataset (2026-10-14 to 2026-12-12) |
| `backend/src/services/refreshService.js` | Orchestration, validation, run status, summaries |
| `backend/src/services/websiteSessionsRepository.js` | SQL, transaction, upsert, listing |
| `backend/src/validators/sessionsValidator.js` | Date/number/duplicate validation |
| `backend/src/utils/errors.js` | Controlled error types |
| `backend/src/utils/logger.js` | Safe structured logs with redaction |
| `database/schema.sql` | Tables, constraints, indexes |
| `backend/src/public/index.html` | Local test console used for manual checks and screenshots |

---

## 4. Request contract

### Default synthetic refresh (dataset-backed)

```http
POST /api/refresh/website-sessions
Content-Type: application/json

{}
```

Optional body field:

| Field | Type | Meaning |
|---|---|---|
| `days` | integer 1–366 | Number of daily records to return. Defaults to `SYNTHETIC_REFRESH_DAYS` (30). Windows up to 60 days are served from the bundled dataset; longer windows use the deterministic generator. |

With an empty body the source returns the latest 30 dataset records, ending 2026-12-12, and reports `inputMode: "SYNTHETIC_DATASET"`. Windows longer than the dataset report `inputMode: "SYNTHETIC_GENERATOR"`. Caller-supplied `records` report `inputMode: "INJECTED_TEST_PAYLOAD"`.

### Supply records (used by tests and failure simulations)

```json
{
  "records": [
    { "reportingDate": "2024-05-01", "sessions": 100 },
    { "reportingDate": "2024-05-02", "sessions": 210 }
  ]
}
```

This path exists so validation and failure handling can be exercised repeatably. The server still labels the rows synthetic; a caller cannot set `dataMode` or the source label.

### Success response (real output, abbreviated)

```json
{
  "status": "SUCCESS",
  "sourceSystem": "GA4",
  "metric": "website_sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 1,
  "refreshTimestamp": "2026-12-13T14:46:31.231Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": { "from": "2026-11-13", "to": "2026-12-12" },
  "summary": {
    "received": 30,
    "inserted": 30,
    "updated": 0,
    "rejected": 0,
    "totalStoredRecords": 30
  },
  "durationMs": 20
}
```

The second identical refresh returned `inserted: 0`, `updated: 30`, `totalStoredRecords: 30`. The full sequence is in `docs/handover-validation.txt`.

---

## 5. Synthetic dataset and generator

### 5.1 Bundled dataset

`data/synthetic-ga4-website-sessions.json` is a generated, verified, clearly fictional dataset. It is not an imitation of a specific CWS property, and no real GA4 response was invented.

| Property | Value |
|---|---|
| Records | 60 daily records |
| Date range | 2026-10-14 to 2026-12-12 |
| Sessions | Whole numbers, 358–674; weekday average 592, weekend average 429 |
| Source label | `synthetic_ga4` |
| `generatedAt` | `2026-12-13T00:00:00.000Z` |
| Disclaimer | `SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.` |

Each record has the form:

```json
{ "reportingDate": "2026-12-12", "sessions": 452, "source": "synthetic_ga4", "generatedAt": "2026-12-13T00:00:00.000Z" }
```

The dataset deliberately shows lower weekend volumes and occasional increases and decreases so charts and validation exercise realistic variation. A unit test verifies record count, unique ordered ISO dates, non-negative integer sessions, weekend/weekday variation, the `synthetic_ga4` source label, the `generatedAt` timestamp, and the exact disclaimer.

### 5.2 Deterministic generator fallback

Requests longer than the 60-day dataset fall back to a deterministic generator, so the same date always produces the same session count:

```text
base       = 480 + (FNV-1a hash of YYYY-MM-DD mod 220)   -> 480..699
weekend    = Saturday/Sunday ? 0.72 : 1
wave       = 1 + sin(day-of-month / 31 * 2π) * 0.06
sessions   = max(120, round(base × weekend × wave))
```

Properties:

- No future dates: generated windows end yesterday (UTC).
- No database dependency: works without credentials.
- Repeatable: unit and integration tests do not depend on random values.
- Clearly synthetic: the rows carry `data_mode = 'SYNTHETIC'` and the mandatory label.

Neither path models CWS traffic. They are test fixtures for the refresh workflow.

---

## 6. Validation rules

Validation happens before the audit row and before any upsert.

| Rule | Rejection |
|---|---|
| `records` must be an array | 422 |
| 1 to 366 records per refresh | 422 |
| Each record must be an object | 422 |
| `reportingDate` required | 422 |
| Date must be real and `YYYY-MM-DD` | 422 |
| Date must be on or after `2020-01-01` | 422 |
| Date must not be in the future | 422 |
| Duplicate dates in one payload | 422 |
| `sessions` required | 422 |
| `sessions` must be a finite number | 422 |
| `sessions` must be a whole number | 422 |
| `sessions` must be `>= 0` | 422 |
| `sessions` must be `<= 1,000,000,000` | 422 |

The API collects multiple errors (up to 20) and returns them with record indexes and field names.

Example actual response:

```json
{
  "dataMode": "SYNTHETIC",
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The refresh payload failed validation. No records were saved.",
    "details": [
      {
        "index": 0,
        "field": "reportingDate",
        "message": "must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01)."
      }
    ]
  }
}
```

---

## 7. PostgreSQL design

### `analytics.website_sessions`

| Column | Type | Notes |
|---|---|---|
| `id` | `BIGSERIAL` | Primary key |
| `reporting_date` | `DATE` | **UNIQUE** — one row per date |
| `sessions` | `INTEGER` | `CHECK (sessions >= 0)` |
| `source_system` | `TEXT` | `GA4` |
| `data_mode` | `TEXT` | `SYNTHETIC` or `LIVE` |
| `source_label` | `TEXT` | Mandatory synthetic label for this task |
| `refreshed_at` | `TIMESTAMPTZ` | Refresh timestamp |
| `last_refresh_run_id` | `BIGINT` | FK to the audit row |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Row lifecycle |

### `analytics.refresh_runs`

Stores one row per attempt: status, input mode, counts, error code, error message, start/completion timestamps.

Keeping the audit separate from the data means a failed attempt can be recorded without touching stored sessions.

### Why upsert instead of delete-then-insert

- One unique constraint (`reporting_date`) enforces the metric grain.
- `ON CONFLICT (reporting_date) DO UPDATE` is idempotent and safe to rerun.
- Existing row identity and `created_at` are preserved.
- The transaction prevents partial writes.
- Concurrent refreshes cannot create duplicate dates; the database resolves the conflict.

Inserted vs updated counts are computed by checking which dates already existed before the upsert. Under deliberately concurrent refreshes the classification could be approximate, but the stored data remains correct and unique. Task 2 did not implement a scheduler or concurrent refresh lock.

---

## 8. Error handling

| Condition | HTTP | Code | Data changed? |
|---|---|---|---|
| Invalid JSON | 400 | `INVALID_JSON` | No |
| Body over 100 KB | 413 | `PAYLOAD_TOO_LARGE` | No |
| Validation failure | 422 | `VALIDATION_FAILED` | No |
| PostgreSQL unreachable | 503 | `DATABASE_UNAVAILABLE` | No |
| Save/transaction failure | 500 | `REFRESH_FAILED` | Rolled back |
| Unknown route | 404 | `NOT_FOUND` | No |
| Unexpected error | 500 | `INTERNAL_ERROR` | No partial write |

Every error response still includes `dataMode`, `sourceLabel`, the synthetic disclaimer, and `liveIntegrationStatus`.

Logs include the refresh run ID, error code, and safe message. They do not include the connection string or credentials.

---

## 9. API endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Local test console (clearly labelled synthetic) |
| `GET` | `/api` | Endpoint metadata and disclaimer |
| `POST` | `/api/refresh/website-sessions` | Run the refresh |
| `GET` | `/api/website-sessions?limit=31` | Read stored sessions |
| `GET` | `/api/refresh/runs?limit=10` | Read refresh history |
| `GET` | `/api/health` | API + database health |

Examples:

```bash
curl -X POST http://localhost:4000/api/refresh/website-sessions \
  -H "Content-Type: application/json" -d "{}"

curl "http://localhost:4000/api/website-sessions?limit=31"
curl "http://localhost:4000/api/refresh/runs?limit=10"
curl http://localhost:4000/api/health
```

---

## 10. Current limitations

- Manual trigger only; no scheduler or cron is included.
- Single metric (`website_sessions`) and a single proposed source.
- Synthetic data only; no GA4 API call exists.
- The local synthetic test route is team-selected. Formal CWS or project-staff approval has not been documented.
- No user authentication or rate limiting on the API; it is a local development backend.
- No retry/backoff for transient database failures; the operator retries manually.
- No concurrent-refresh lock. The unique constraint prevents duplicates, but a scheduler should add a lock later.
- The unique key is `reporting_date` only. Before live data is loaded, the synthetic rows must be cleared (for example with `npm run db:reset -- --yes`) or live data must use a separate environment/schema. Otherwise a live refresh for the same date would update a synthetic row in place. This is intentional for Task 2's single-source design and must be handled explicitly during authorization.

---

## 11. Extension point for authorized GA4

A future `createGa4Source` should implement the same shape:

```js
{
  metadata: { ... },
  async resolveRecords(payload) {
    // Authenticate with an approved read-only identity.
    // Call properties/{propertyId}:runReport with date + sessions.
    // Convert YYYYMMDD to YYYY-MM-DD.
    // Return { inputMode: 'GA4_DATA_API', records: [{ reportingDate, sessions }] };
  }
}
```

The validator, repository, transaction, audit table, and API contract stay the same. Required changes before a live run:

1. Written CWS authorization and an approved property ID.
2. Credentials stored outside the repository.
3. An explicit `data_mode = 'LIVE'` decision, not a silent default.
4. A plan for existing synthetic rows for the same dates.
5. Reconciliation of several dates against the GA4 interface.
6. Monitoring for data freshness and failed runs.

Until then, no code path calls Google and no live data is claimed.
