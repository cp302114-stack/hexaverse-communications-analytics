# Refresh Output, Saved Format, and Rerun Steps

**Project:** Hexaverse — Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Milestone:** 2, Task 2 — Automatic Source Refresh (Subtask 3: Implement a Repeatable Refresh)
**Metric:** GA4 Website Sessions, one row per calendar date
**Captured:** 2026-12-16 from a real local PostgreSQL 18.4 database and local Express app

> **SYNTHETIC DATASET.** Daily website session values are generated locally by a synthetic GA4-style test source. GA4 live integration is **PENDING AUTHORIZATION — NOT CONNECTED**. No CWS property, Google API call, credential, or CWS approval is used or claimed. Permission verification (PV-01) and synthetic-route approval (AR-01) remain pending in `docs/permission-verification-record.md` and `docs/synthetic-route-approval-record.md`.

Raw transcript: `docs/subtask-3-evidence.txt`. Direct database checks: `docs/database-verification.txt`. Reviewable implementation and standalone run: `IMPLEMENTATION_AND_RUN_REVIEW.md` and `docs/pr-review-run.txt`.

---

## 1. Actual refresh output

Command:

```bash
POST /api/refresh/website-sessions
Content-Type: application/json

{}
```

Real first response (HTTP 200):

```json
{
  "status": "SUCCESS",
  "sourceSystem": "GA4",
  "sourceSystemLabel": "Google Analytics 4",
  "metric": "website_sessions",
  "metricLabel": "Website Sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "disclaimer": "SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 1,
  "refreshTimestamp": "2026-12-15T20:19:21.102Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": {
    "from": "2026-11-13",
    "to": "2026-12-12"
  },
  "summary": {
    "received": 30,
    "inserted": 30,
    "updated": 0,
    "rejected": 0,
    "totalStoredRecords": 30
  },
  "durationMs": 16
}
```

Real repeated response (HTTP 200):

```json
{
  "status": "SUCCESS",
  "sourceSystem": "GA4",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 2,
  "refreshTimestamp": "2026-12-15T20:19:21.127Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": {
    "from": "2026-11-13",
    "to": "2026-12-12"
  },
  "summary": {
    "received": 30,
    "inserted": 0,
    "updated": 30,
    "rejected": 0,
    "totalStoredRecords": 30
  },
  "durationMs": 9
}
```

### Source and refresh time in output

| Field | Where it appears | Example from the real run |
|---|---|---|
| Source system | Refresh response, runs, stored rows, read endpoints | `"sourceSystem": "GA4"` |
| Source system label | Refresh response, read endpoints | `"sourceSystemLabel": "Google Analytics 4"` |
| Source data label | Every response, row, log, screen, and report | `"sourceLabel": "SYNTHETIC DATASET."` |
| Data mode | Responses and stored rows | `"dataMode": "SYNTHETIC"` |
| Live integration status | Responses and read endpoints | `"liveIntegrationStatus": "PENDING_AUTHORIZATION"` |
| Input mode | Refresh response and audit row | `"inputMode": "SYNTHETIC_DATASET"` |
| Refresh time (response/audit) | Refresh response and refresh runs | `"refreshTimestamp": "2026-12-15T20:19:21.127Z"` |
| Refresh time (stored records) | `analytics.website_sessions` and read API | `"refreshedAt": "2026-12-15T20:19:21.127Z"` |

---

## 2. Saved data format

The agreed storage format is PostgreSQL table `analytics.website_sessions`: **one row per calendar date**, enforced by a unique constraint on `reporting_date`.

| Column | Type | Meaning |
|---|---|---|
| `id` | `BIGSERIAL` | Primary key |
| `reporting_date` | `DATE` | Reporting date; **UNIQUE** (metric grain) |
| `sessions` | `INTEGER` | Daily Website Sessions; `CHECK (sessions >= 0)` |
| `source_system` | `TEXT` | `GA4` |
| `data_mode` | `TEXT` | `SYNTHETIC` for this task |
| `source_label` | `TEXT` | `SYNTHETIC DATASET.` |
| `refreshed_at` | `TIMESTAMPTZ` | Refresh timestamp |
| `last_refresh_run_id` | `BIGINT` | Link to the audit row in `analytics.refresh_runs` |
| `created_at` | `TIMESTAMPTZ` | First insert time |
| `updated_at` | `TIMESTAMPTZ` | Last update time |

Real stored row after the repeated refresh (`analytics.website_sessions`):

```json
{
  "reporting_date": "2026-12-12",
  "sessions": 452,
  "source_system": "GA4",
  "data_mode": "SYNTHETIC",
  "source_label": "SYNTHETIC DATASET.",
  "refreshed_at": "2026-12-15T20:19:21.127Z",
  "last_refresh_run_id": "2",
  "created_at": "2026-12-15T20:19:21.113Z",
  "updated_at": "2026-12-15T20:19:21.134Z"
}
```

Real SQL summary after both refreshes:

```json
{
  "stored_rows": 30,
  "distinct_dates": 30,
  "first_date": "2026-11-13",
  "last_date": "2026-12-12",
  "min_sessions": 379,
  "max_sessions": 674,
  "synthetic_rows": 30,
  "labelled_rows": 30,
  "distinct_labels": 1,
  "distinct_refreshed_at": 1,
  "rows_linked_to_run_2": 30
}
```

Read API format (`GET /api/website-sessions?limit=3`):

```json
{
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "count": 3,
  "records": [
    {
      "reportingDate": "2026-12-12",
      "sessions": 452,
      "sourceSystem": "GA4",
      "dataMode": "SYNTHETIC",
      "sourceLabel": "SYNTHETIC DATASET.",
      "refreshedAt": "2026-12-15T20:19:21.127Z"
    }
  ]
}
```

The upsert (`INSERT ... ON CONFLICT (reporting_date) DO UPDATE`) keeps row identity and `created_at`, updates values and `refreshed_at`, and prevents duplicate dates on repeated refreshes. Every attempt is recorded in `analytics.refresh_runs` with counts, status, input mode, error code, and timestamps.

---

## 3. Rerun steps

Prerequisites: Node.js 20+, npm, PostgreSQL 14+ **or** the included local PostgreSQL engine.

```bash
cd Milestone-2/Task-2-Automatic-Source
npm install
cp .env.example .env
```

Set `DATABASE_URL` in `.env`, for example:

```text
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@127.0.0.1:5432/YOUR_DATABASE
```

Or use the included local engine (no system PostgreSQL, Docker, or WSL required):

```bash
npm run postgres:local
# Copy DATABASE_URL from the gitignored .local-postgres/credentials.json into .env
```

Create the schema and start the API:

```bash
npm run db:init
npm start
```

Trigger and verify the refresh:

```bash
curl -X POST http://localhost:4000/api/refresh/website-sessions \
  -H "Content-Type: application/json" -d "{}"

curl "http://localhost:4000/api/website-sessions?limit=3"
curl "http://localhost:4000/api/refresh/runs?limit=10"
curl http://localhost:4000/api/health
```

Optional full handover check (with the API running in another terminal) and automated tests:

```bash
npm run smoke
npm test
```

Standalone review run (starts its own temporary PostgreSQL 18 cluster, performs two real HTTP refreshes, reads the saved rows with SQL, and prints the result):

```bash
npm run review:run
```

The captured output is in `docs/pr-review-run.txt`; the implementation map and captured result are in `IMPLEMENTATION_AND_RUN_REVIEW.md`.

The local test console at http://localhost:4000 provides the same actions through buttons and shows the synthetic and pending-authorization labels.

---

## 4. Verification

- `npm test`: **37 passed, 0 failed** (9 suites; 26 unit + 11 integration).
- First refresh: HTTP 200, 30 received, 30 inserted, 0 updated, 30 total stored.
- Repeated refresh: HTTP 200, 30 received, 0 inserted, 30 updated, 30 total stored.
- PostgreSQL after repeat: 30 rows, 30 distinct dates, 30 synthetic rows, 30 labelled rows, all linked to run 2.
- Unavailable database: HTTP 503 `DATABASE_UNAVAILABLE`; invalid inputs: HTTP 422 with no rows written; save failure: HTTP 500 with rollback.
- Secret hygiene scan: PASS, 0 credential leaks.

Full report: `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` / `.docx`. Full setup and troubleshooting: `README.md`.
