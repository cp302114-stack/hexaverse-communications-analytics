# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 2: Connect and Test One Automatic Source

# Implement a Repeatable Refresh

**Milestone 2 — Task 2 — Subtask 3**

**Repeatable Synthetic Refresh · Source and Refresh Timestamp in Output · Verified Teammate Handover**

**Document version 1.0 · 16 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 2 — Connect and Test One Automatic Source |
| Subtask | Subtask 3 — Implement a Repeatable Refresh |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Metric | GA4 Website Sessions, one row per calendar date |
| Current source | Labelled synthetic GA4-style dataset (`SYNTHETIC_DATASET`); generator fallback for windows over 60 days |
| Live GA4 integration | Pending authorization — not connected |
| Verification | 37 tests passed, 0 failed; repeat refresh verified on a real local PostgreSQL 18.4 instance |

> This report documents a repeatable refresh for the team-selected local synthetic test route. No CWS GA4 property, Google credential, API response, or CWS approval is used or claimed. Formal approval of the synthetic route remains pending (AR-01), and permission verification remains pending (PV-01).

---

## Contents

1. Project Overview
2. Subtask Objective and Scope
3. Requirement-to-Evidence Summary
4. How the Refresh Works
5. Source and Refresh Time in Output
6. Agreed Data Format and Storage
7. Repeatability and Idempotency
8. Clear Labelling of Synthetic Data
9. Teammate Handover: Run the Refresh Again
10. Verification and Evidence
11. Limitations and Pending Items
12. Conclusion
13. References

---

## 1. Project Overview

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). The dashboard consolidates data from supported platforms into one place and follows a layered pipeline:

```text
Data Sources → Data Retrieval → Validation → Standardization
             → PostgreSQL → Dashboard
```

Milestone 2, Task 2 connects one automatic source — **GA4 Website Sessions** — through a repeatable refresh workflow. The team does not have CWS GA4 access, a property ID, or Google credentials. In line with the task rule, the project uses a clearly labelled local synthetic GA4-style source and makes no live platform claim.

Subtask 1 recorded the source and access decision, the intended metric definition, the synthetic dataset, and the pending permission and approval records. Subtask 2 recorded secure credential handling. **Subtask 3 implements and verifies the repeatable refresh itself**: one HTTP request retrieves or updates the agreed daily data, returns the source and refresh time in its output, stores the result in the agreed PostgreSQL format, and can be run again by a teammate using the documented steps.

### 1.1 Status terms used in this report

| Term | Meaning |
|---|---|
| Repeatable | Running the same refresh again produces the same stored grain (one row per date) without duplicate rows |
| Idempotent upsert | Existing reporting dates are updated in place; new dates are inserted |
| Agreed data format | Daily records with `reportingDate` and `sessions`, stored one row per date in `analytics.website_sessions` with source and refresh metadata |
| Source label | The mandatory synthetic identification carried in API responses, database rows, logs, console, and documents |
| Pending authorization | Written CWS approval or access has not been granted; no live Google API call is made |
| Verified | Behaviour observed by running the real application, real PostgreSQL, smoke test, and automated tests locally |

### 1.2 Current status at a glance

| Item | Status |
|---|---|
| Refresh endpoint | Implemented: `POST /api/refresh/website-sessions` |
| Source and source label in output | Verified: API response, stored rows, and audit runs include source identity and `SYNTHETIC DATASET.` |
| Refresh time in output | Verified: `refreshTimestamp` in refresh response and audit run; `refreshedAt` on stored records |
| Repeatable behaviour | Verified: first refresh inserted 30 rows; repeated refresh inserted 0, updated 30; stored rows stayed 30 across 30 unique dates |
| Agreed data format | PostgreSQL `analytics.website_sessions`, one row per reporting date, with constraints and audit table `analytics.refresh_runs` |
| Synthetic labelling | Applied in every response, row, test console, screenshot, and report; live integration status is `PENDING_AUTHORIZATION` |
| Working dashboard screen | Included as a saved copy (`dashboard-screen/dashboard-screen.html`) and connected/fallback captures (`screenshots/12`–`16`): D1 Website Sessions 16,381 and D2 Email Open Rate 39.82% display the chosen measures reading this refresh output, with honest labels and visible connection/fallback details (Section 3.1) |
| Teammate handover | Documented in `README.md` and summarised in Section 9; `npm run smoke` passed |
| Automated tests | 37 passed, 0 failed (26 unit tests and 11 integration tests) |
| Formal approval / permission | Pending — AR-01 and PV-01 remain open in Subtask 1 records |

---

## 2. Subtask Objective and Scope

The objective of Subtask 3 is to build the smallest repeatable refresh that:

1. Retrieves or updates the agreed data — daily Website Sessions for the approved metric grain.
2. Includes the source and refresh time in the output.
3. Clearly labels simulated data or a test route and never presents it as live platform data.
4. Can be run again by a teammate using documented steps.
5. Saves or updates the result in the agreed data format.

The implementation keeps the workflow narrow: one metric, one intended source, one refresh endpoint, one storage table, and one audit table. The dashboard screen itself is delivered under Task 4, Subtask 2; this Task 2 deliverable includes a copy of that working screen and screenshots showing its output (Section 3.1). Scheduling, multi-source ingestion, and production hardening are outside this subtask.

### 2.1 Scope

| In scope | Out of scope |
|---|---|
| One repeatable refresh endpoint for daily Website Sessions | Scheduler, cron job, or background worker |
| Labelled synthetic GA4-style source with bundled dataset and fallback | Live Google Analytics Data API call or OAuth flow |
| Source identity, source label, and refresh timestamp in output | Creating or inventing CWS credentials |
| Validation, transactional upsert, and audit rows | Dashboard implementation itself (delivered under Task 4; working screen copy and captures included here for visibility) |
| Documented teammate steps and repeatable smoke test | Production deployment, authentication, or rate limiting |
| Real local verification and evidence | Claiming CWS approval that has not been received |

---

## 3. Requirement-to-Evidence Summary

| Task requirement | How the implementation satisfies it | Evidence |
|---|---|---|
| Build the smallest repeatable refresh that retrieves or updates the agreed data | A single `POST /api/refresh/website-sessions` call resolves daily records, validates them, and upserts them transactionally into PostgreSQL | `docs/subtask-3-evidence.txt` Sections 1–5; `backend/src/services/refreshService.js`; `backend/src/services/websiteSessionsRepository.js`; integration tests |
| Include the source and refresh time in the output | Refresh response returns `sourceSystem`, `sourceSystemLabel`, `sourceLabel`, `dataMode`, `disclaimer`, `liveIntegrationStatus`, `inputMode`, `refreshRunId`, and `refreshTimestamp`; stored rows return `sourceSystem`, `dataMode`, `sourceLabel`, and `refreshedAt` | `docs/subtask-3-evidence.txt` Sections 2, 4, 5, and 6; `tests/integration/refresh.int.test.js` |
| Clearly label simulated data or test route and do not present it as live platform data | Every API response, stored row, run record, console screen, screenshot, and document carries `SYNTHETIC DATASET.`; `dataMode` is `SYNTHETIC`; live status is `PENDING_AUTHORIZATION`; no Google API is called | `backend/src/config/source.js`; `docs/subtask-3-evidence.txt`; 11 genuine screenshots; 37 automated tests |
| A teammate can run the refresh again using documented steps | `README.md` documents install, `.env`, PostgreSQL options, schema init, start, smoke test, and curl command; `npm run smoke` exercises health, two refreshes, reads, and validation paths | `README.md` Sections 4–6 and 11; `docs/handover-validation.txt`; `scripts/smoke-test.js` |
| Result is saved or updated in the agreed data format | Daily records are stored one row per reporting date in `analytics.website_sessions` with a `UNIQUE` constraint; repeat refresh updated the same 30 rows without duplicating | `database/schema.sql`; `docs/database-verification.txt`; `docs/subtask-3-evidence.txt` Sections 3 and 5 |
| Refresh output visibly displayed on the chosen-measures dashboard screen | Working dashboard screen shows D1 Website Sessions (16,381) from the Task 2 refresh output and D2 Email Open Rate (39.82%) from Task 3, connected when local APIs are reachable and honestly labelled when falling back | Section 3.1; `screenshots/12`–`16`; `dashboard-screen/dashboard-screen.html`; `dashboard-screen/README.md` |

### 3.1 Working dashboard screen showing the chosen measures

The working dashboard screen built in Task 4, Subtask 2 (`TS2557`) with the Task 4, Subtask 3 (`TS2558`) source and refresh labels is included in this deliverable so the refresh output is visible on screen. The screen displays the two chosen measures from Task 4, Subtask 1: **D1 Website Sessions** from the automatic refresh API implemented in this subtask, labelled `Refresh type: Automatic`, and **D2 Email Open Rate** from the Task 3 manual import API, labelled `Refresh type: Manual`. Each title-level badge is accompanied by a visible source/refresh strip inside its card. A saved copy is `dashboard-screen/dashboard-screen.html`, with provenance in `dashboard-screen/README.md`.

![Working dashboard screen connected to the local Task 2 automatic refresh API and Task 3 manual import API](../screenshots/12-dashboard-screen-connected.png)

*Figure 1. Working dashboard screen connected to the real local Task 2 API (throwaway PostgreSQL cluster) and Task 3 manual upload server, displaying D1 Website Sessions (16,381) with a `Refresh type: Automatic` badge and D2 Email Open Rate (39.82%) with a `Refresh type: Manual` badge, plus labels and live-platform statuses.*

![D1 Website Sessions panel](../screenshots/14-dashboard-screen-website-sessions.png)

*Figure 2. D1 Website Sessions panel: `Refresh type: Automatic` badge beside the title, source/refresh strip with `Automatic` (`AUTOMATIC REFRESH`) and last refreshed time, 16,381 sessions across 30/30 November 2026 days, zero-based daily line chart, 30-row table, `SYNTHETIC DATASET.` label, and `LIVE GA4: PENDING AUTHORIZATION` status.*

![D2 Email Open Rate panel](../screenshots/15-dashboard-screen-email-open-rate.png)

*Figure 3. D2 Email Open Rate panel: `Refresh type: Manual` badge beside the title, `MANUAL UPLOAD` source/refresh strip with batch, file, and upload time, 39.82% demonstration weighted aggregation (8,143 / 20,450), simple average 39.00%, 0–100% campaign bar chart, 5-campaign table, `SIMULATED` label, `LIVE FLODESK: NOT CONNECTED` status, and Assumption A-04 caveat.*

| Screen view | What it demonstrates | Location |
|---|---|---|
| Connected dashboard | Refresh output read fresh from the real local Task 2 `GET /api/website-sessions?limit=366` and Task 3 `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`; connection cards show `CONNECTED · TASK 2 AUTOMATIC REFRESH API` and `CONNECTED · TASK 3 MANUAL IMPORT API` | `screenshots/12-dashboard-screen-connected.png`; `screenshots/16-dashboard-screen-connections.png` |
| Labelled fallback | Same chosen measures from labelled snapshots with visible reasons when upstream outputs are unavailable: `Task 2 automatic refresh API request failed (ECONNREFUSED).` and `Task 3 manual import API request failed (ECONNREFUSED).` | `screenshots/13-dashboard-screen-fallback.png` |
| Saved screen copy | Standalone HTML displaying both chosen measures, charts, tables, connection cards, deferred measures, and data safety rules DS-01 to DS-12 | `dashboard-screen/dashboard-screen.html` |

The screen does not invent figures: D1 is labelled `SYNTHETIC DATASET.` with `LIVE GA4: PENDING AUTHORIZATION`, and D2 is labelled `SIMULATED` with `LIVE FLODESK: NOT CONNECTED`. The screen implementation is maintained under Task 4 (`../TASK_4/Task-4-Dashboard-View/`); this saved copy and the captures are included here so the Task 2 Subtasks 3–4 deliverable visibly shows the dashboard screen displaying the chosen measures.

---

## 4. How the Refresh Works

### 4.1 End-to-end path

```text
POST /api/refresh/website-sessions  { }
        │
        ▼
refresh.controller.js
        │
        ▼
refreshService.executeRefresh()
        │
        ├──► syntheticGa4Source.resolveRecords()
        │      default: latest 30 records from bundled 60-day dataset
        │      fallback: deterministic generator for windows > 60 days
        │      test/import path: caller-supplied records, still labelled synthetic
        │
        ├──► sessionsValidator.validateSessionRecords()
        │      rejects invalid dates, counts, duplicates, missing fields, size
        │      validation always runs before any write
        │
        ├──► websiteSessionsRepository.createRefreshRun()   [RUNNING]
        │
        └──► websiteSessionsRepository.upsertWebsiteSessions()
               BEGIN
                 SELECT existing reporting dates
                 INSERT ... ON CONFLICT (reporting_date) DO UPDATE
                 UPDATE refresh_runs SET status='SUCCESS', counts ...
                 SELECT COUNT(*) AS totalStoredRecords
               COMMIT
        │
        ▼
JSON summary (HTTP 200) with source, refresh time, counts, date range, disclaimer
```

The orchestrator is in `backend/src/services/refreshService.js`. Validation occurs before any write, so an invalid payload cannot partially overwrite stored sessions. The upsert and the run-success update share one transaction, so the audit trail and data remain consistent.

### 4.2 Default request

```http
POST /api/refresh/website-sessions
Content-Type: application/json

{}
```

An empty body loads the latest 30 daily records from the bundled 60-day dataset, ending `2026-12-12`. The optional `days` field (1–366) controls the window. Windows up to 60 days come from the dataset; longer windows use the deterministic generator fallback. Caller-supplied `records` are accepted only for testing and failure simulation and are still labelled synthetic.

### 4.3 Summary outputs

A successful refresh returns:

| Field | Meaning | Observed example |
|---|---|---|
| `status` | Refresh outcome | `SUCCESS` |
| `sourceSystem` / `sourceSystemLabel` | Intended source identity | `GA4` / `Google Analytics 4` |
| `metric` / `metricLabel` | Agreed metric | `website_sessions` / `Website Sessions` |
| `dataMode` | Data mode | `SYNTHETIC` |
| `sourceLabel` | Mandatory source label | `SYNTHETIC DATASET.` |
| `disclaimer` | Full synthetic disclaimer | `SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.` |
| `liveIntegrationStatus` | Authorization state | `PENDING_AUTHORIZATION` |
| `refreshRunId` | Audit row identifier | `1`, then `2` |
| `refreshTimestamp` | Refresh time in ISO 8601 UTC | `2026-12-15T20:19:21.102Z` |
| `inputMode` | Source path used | `SYNTHETIC_DATASET` |
| `dateRange` | Stored date window | `2026-11-13` to `2026-12-12` |
| `summary.received` | Records resolved | `30` |
| `summary.inserted` | New dates inserted | `30`, then `0` |
| `summary.updated` | Existing dates updated | `0`, then `30` |
| `summary.rejected` | Records rejected | `0` |
| `summary.totalStoredRecords` | Total rows stored after refresh | `30` |
| `durationMs` | Measured refresh duration | local run value |

Mirroring read endpoints return the same source identity and labels, and stored session records include `refreshedAt`, the timestamp when the row was last refreshed.

---

## 5. Source and Refresh Time in Output

### 5.1 Source identity in the refresh response

Every refresh response — success or error — includes the source and metric metadata from `backend/src/config/source.js`. A caller cannot override `dataMode` or `sourceLabel`.

Actual first-refresh excerpt from `docs/subtask-3-evidence.txt`:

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
  "dateRange": { "from": "2026-11-13", "to": "2026-12-12" },
  "summary": {
    "received": 30,
    "inserted": 30,
    "updated": 0,
    "rejected": 0,
    "totalStoredRecords": 30
  }
}
```

The source is visible in four complementary ways:

1. **Identity** — `sourceSystem` and `sourceSystemLabel` name the intended source.
2. **Mode** — `dataMode: SYNTHETIC` states that this is not live platform data.
3. **Label and disclaimer** — `sourceLabel: SYNTHETIC DATASET.` and the full disclaimer appear in responses, rows, logs, console, and reports.
4. **Input path** — `inputMode` identifies `SYNTHETIC_DATASET`, `SYNTHETIC_GENERATOR`, or `INJECTED_TEST_PAYLOAD`.

### 5.2 Refresh time in output

The refresh time appears in three places:

| Location | Field | Meaning |
|---|---|---|
| Refresh HTTP response | `refreshTimestamp` | ISO 8601 UTC timestamp when the refresh was executed |
| Stored session rows / read API | `refreshedAt` | Timestamp assigned to every row written by that refresh |
| Refresh history / audit trail | `refreshTimestamp` and `completedAt` | Start and completion times for each attempt |

Observed values from the two-run verification:

- First refresh: `refreshTimestamp: 2026-12-15T20:19:21.102Z`, `refreshRunId: 1`
- Repeated refresh: `refreshTimestamp: 2026-12-15T20:19:21.127Z`, `refreshRunId: 2`
- Stored rows after the repeated refresh: all 30 rows linked to run 2 and carrying the second refresh's `refreshed_at`

---

## 6. Agreed Data Format and Storage

### 6.1 Internal record shape

The refresh standardizes every source to one record shape:

```json
{ "reportingDate": "2026-12-12", "sessions": 452 }
```

`reportingDate` is an ISO calendar date (`YYYY-MM-DD`); `sessions` is a non-negative whole number. The bundled dataset adds `source: "synthetic_ga4"` and `generatedAt: "2026-12-13T00:00:00.000Z"` to each record.

### 6.2 PostgreSQL tables

`database/schema.sql` defines the agreed storage format:

**`analytics.website_sessions`** — one row per calendar reporting date.

| Column | Type | Purpose |
|---|---|---|
| `id` | `BIGSERIAL` | Primary key |
| `reporting_date` | `DATE`, `UNIQUE` | Metric grain; duplicates are impossible at the database level |
| `sessions` | `INTEGER`, `CHECK (sessions >= 0)` | Daily Website Sessions count |
| `source_system` | `TEXT` | `GA4` |
| `data_mode` | `TEXT`, `CHECK IN ('SYNTHETIC','LIVE')` | `SYNTHETIC` for Task 2 rows |
| `source_label` | `TEXT` | Mandatory `SYNTHETIC DATASET.` label |
| `refreshed_at` | `TIMESTAMPTZ` | Refresh time written to every refreshed row |
| `last_refresh_run_id` | `BIGINT` FK | Connects the row to its refresh audit entry |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Row lifecycle |

**`analytics.refresh_runs`** — one row per refresh attempt, storing status (`RUNNING`, `SUCCESS`, `FAILED`), input mode, counts, error code/message, and timestamps. A failed attempt can be recorded without modifying stored sessions.

### 6.3 Read API data format

`GET /api/website-sessions?limit=3` returns records in a stable JSON shape:

```json
{
  "reportingDate": "2026-12-12",
  "sessions": 452,
  "sourceSystem": "GA4",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "refreshedAt": "2026-12-15T20:19:21.127Z"
}
```

This is the format the dashboard layer can consume without depending on how the records were retrieved.

### 6.4 Why upsert

`INSERT ... ON CONFLICT (reporting_date) DO UPDATE` makes the refresh idempotent:

- The unique constraint guarantees one row per date.
- Existing row identity and `created_at` are preserved.
- `sessions`, metadata, `refreshed_at`, and `last_refresh_run_id` are updated.
- The transaction prevents partial writes and rolls back on failure.
- Retrying after an outage is safe.

---

## 7. Repeatability and Idempotency

### 7.1 Fresh local verification

The verification started from an empty temporary PostgreSQL 18.4 database with `database/schema.sql` applied and the real Express application running locally.

| Step | HTTP | Received | Inserted | Updated | Rejected | Total stored |
|---|---|---|---|---|---|---|
| Before first refresh | — | — | — | — | — | 0 rows |
| First refresh `POST /api/refresh/website-sessions {}` | 200 | 30 | 30 | 0 | 0 | 30 |
| Repeated refresh `POST /api/refresh/website-sessions {}` | 200 | 30 | 0 | 30 | 0 | 30 |

Direct SQL verification after the repeated refresh:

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

The repeated refresh updated the existing rows in place:

- `stored_rows` stayed `30`; no duplicate date row was created.
- `distinct_dates` stayed `30`.
- All 30 rows point to `last_refresh_run_id = 2`.
- `created_at` remained from the first refresh while `updated_at` and `refreshed_at` moved to the repeated refresh time.
- The refresh audit trail contains two `SUCCESS` rows: run 1 inserted 30 / updated 0, run 2 inserted 0 / updated 30.

### 7.2 Audit trail

`GET /api/refresh/runs` and direct SQL both show:

| Run | Status | Input mode | Received | Inserted | Updated | Rejected |
|---|---|---|---|---|---|---|
| 1 | `SUCCESS` | `SYNTHETIC_DATASET` | 30 | 30 | 0 | 0 |
| 2 | `SUCCESS` | `SYNTHETIC_DATASET` | 30 | 0 | 30 | 0 |

Failed payloads are also recorded as `FAILED` runs with error codes while leaving stored sessions unchanged; this is covered in `docs/success-failure-test-report.md`.

### 7.3 Automated coverage

The Node built-in test suite runs 37 tests across 9 suites:

- **26 unit tests** cover bundled dataset properties, credential configuration, redaction, secret scanner, date/session validation, and label handling.
- **11 integration tests** use a real temporary PostgreSQL cluster and supertest, including inserting 30 synthetic records, repeat refresh updating instead of duplicating, read endpoints, validation failures, database unavailable 503, operation failure 500, and environment-loaded credentials.

Fresh verification result: `tests 37`, `suites 9`, `pass 37`, `fail 0`.

---

## 8. Clear Labelling of Synthetic Data

This task does not present the data as live platform data. The synthetic label is enforced at the source boundary, carried through storage, and repeated in the user interface and documentation.

| Layer | Label / control | Evidence |
|---|---|---|
| Central source constants | `DATA_MODE = SYNTHETIC`, `SOURCE_LABEL = SYNTHETIC DATASET.`, disclaimer, `LIVE_INTEGRATION_STATUS = PENDING_AUTHORIZATION` | `backend/src/config/source.js` |
| API response headers | `X-ASIP-Data-Mode: SYNTHETIC`, `X-ASIP-Source-Label` header | `backend/src/app.js` |
| Refresh / read / error responses | `dataMode`, `sourceLabel`, `disclaimer`, `liveIntegrationStatus` included | `docs/subtask-3-evidence.txt` |
| Database rows | `data_mode = 'SYNTHETIC'` and `source_label = 'SYNTHETIC DATASET.'` on all 30 rows | `docs/database-verification.txt` |
| Refresh audit table | Every run carries `data_mode` and `source_system` | `docs/database-verification.txt` |
| Audit/read API | Records and runs include `sourceSystem`, `dataMode`, `sourceLabel` | `GET /api/website-sessions`, `GET /api/refresh/runs` |
| Local test console | Shows `DATA MODE: SYNTHETIC` and `GA4 LIVE: PENDING AUTHORIZATION` status pills | screenshots 01–09 |
| Documentation and reports | Every report states synthetic data and pending authorization | this report, Subtask 1 and 2 reports, README |
| Live GA4 call | No Google API code path, credential, property ID, or request exists | `docs/Hexaverse_Milestone_2_Task_2_Subtask_1.md` blockers; `backend/src` |

The source label is not caller-controlled: the refresh service always applies the server-side constants, so a request cannot rename synthetic rows as live data.

---

## 9. Teammate Handover: Run the Refresh Again

This section gives the documented steps a teammate can follow to run the refresh again. The full instructions with troubleshooting are in `README.md`.

### 9.1 Prerequisites

- Node.js 20 or newer (tested with Node 24).
- PostgreSQL 14 or newer, **or** the project's optional local embedded PostgreSQL engine (no Docker or administrator rights required).
- The task folder `Milestone-2/Task-2-Automatic-Source/`.

### 9.2 Step-by-step commands

```bash
cd Milestone-2/Task-2-Automatic-Source
npm install
cp .env.example .env
```

Set `DATABASE_URL` in `.env` to your local PostgreSQL connection string (or use Option B below for the included local engine). Then:

```bash
npm run db:init       # idempotent: applies database/schema.sql
npm start             # http://localhost:4000
```

In a second terminal:

```bash
curl http://localhost:4000/api/health
curl -X POST http://localhost:4000/api/refresh/website-sessions \
  -H "Content-Type: application/json" -d "{}"
npm run smoke         # full handover check against the running API
```

`npm run smoke` calls health, two refreshes, both read endpoints, and three invalid payloads, printing each response verbatim. Expected outcome: all calls return their expected HTTP status (`200` for health/refresh/reads, `422` for invalid payloads) and the second refresh reports `inserted: 0, updated: 30, totalStoredRecords: 30`.

### 9.3 Option B — included local PostgreSQL

If no system PostgreSQL is available, in one terminal:

```bash
npm run postgres:local
```

It starts a real PostgreSQL 18 cluster on `127.0.0.1:55432` with data in gitignored `.local-postgres/`. On first run it generates a random password and writes connection details to `.local-postgres/credentials.json` (also gitignored); the password is not printed to the console. Copy the `DATABASE_URL` from that file into your own `.env`, then run `npm run db:init` and `npm start` in another terminal. This is local test infrastructure, not CWS infrastructure.

### 9.4 Optional local test console

Open `http://localhost:4000` in a browser. The console shows the synthetic data-mode and pending-authorization status pills and provides buttons for a first refresh, a repeated refresh, invalid payloads, stored sessions, run history, and health. Screenshots 01–11 in `screenshots/` were captured from this console against a real local database.

### 9.5 Verify the stored result directly

```bash
npm run db:init
# read stored rows and run history through the API
curl "http://localhost:4000/api/website-sessions?limit=31"
curl "http://localhost:4000/api/refresh/runs?limit=10"
```

Expected after moving from an empty database:

- First refresh: `inserted: 30`, `updated: 0`, `totalStoredRecords: 30`.
- Repeated refresh: `inserted: 0`, `updated: 30`, `totalStoredRecords: 30`.
- Stored records carry `dataMode: SYNTHETIC`, `sourceLabel: SYNTHETIC DATASET.`, and a `refreshedAt` timestamp.
- Refresh runs list both successful runs with `sourceSystem`, `dataMode`, `inputMode`, counts, and timestamps.

### 9.6 Cleanup and retry

To clear local stored rows during repeated demos:

```bash
npm run db:reset -- --yes
```

The command refuses non-local hosts. After a database outage: start PostgreSQL, run `npm run db:init`, check `GET /api/health`, then rerun the refresh; the upsert makes retrying safe.

### 9.7 Troubleshooting quick reference

| Symptom | Likely cause | Action |
|---|---|---|
| `DATABASE_URL is not set` | Missing `.env` or empty value | Copy `.env.example` to `.env` and set the local connection string |
| 503 `DATABASE_UNAVAILABLE` | PostgreSQL down, wrong port/database, auth failure | Start PostgreSQL, check host/port/database, check `PGSSL` |
| 422 `VALIDATION_FAILED` | Bad date, negative/fractional sessions, empty records, duplicates | Read `error.details` and fix payload |
| 500 `REFRESH_FAILED` | Schema missing or save failure | Run `npm run db:init`; check `analytics` schema privileges |
| `EADDRINUSE` | Port 4000 in use | Change `PORT` in `.env` |
| Unexpected stored data | Previous demo rows | `npm run db:reset -- --yes`, then refresh again |

Full troubleshooting is in `README.md` Section 11 and `docs/success-failure-test-report.md` Section 6.

---

## 10. Verification and Evidence

### 10.1 Requirement status

| Requirement | Status | Evidence |
|---|---|---|
| Repeatable refresh implemented | Verified | `docs/subtask-3-evidence.txt`; `docs/handover-validation.txt`; `npm run smoke` passed |
| Source included in output | Verified | `sourceSystem`, `sourceSystemLabel`, `sourceLabel`, `dataMode`, `disclaimer`, `inputMode` in refresh response and read APIs |
| Refresh time included in output | Verified | `refreshTimestamp` in refresh response/runs; `refreshedAt` on stored rows |
| Synthetic/test-route labelling clear | Verified | `SYNTHETIC DATASET.` across responses, rows, console, screenshots, docs; `PENDING_AUTHORIZATION` status |
| Teammate handover documented | Verified | `README.md` setup/run/smoke sections; `docs/handover-validation.txt` |
| Agreed data format saved/updated | Verified | `docs/database-verification.txt`; 30 rows / 30 dates after two refreshes; unique date constraint |
| Automated tests | Verified | 37 passed, 0 failed (26 unit + 11 integration) |
| Formal CWS approval / permission | Pending external | Not granted; AR-01 and PV-01 remain pending in Subtask 1 records |

### 10.2 Verified implementation results

| Check | Observed result |
|---|---|
| Initial empty database | `website_sessions: 0`, `refresh_runs: 0` |
| First refresh | HTTP 200, `SYNTHETIC_DATASET`, 30 received, 30 inserted, 0 updated, 30 total |
| Repeated refresh | HTTP 200, 30 received, 0 inserted, 30 updated, 30 total |
| Direct SQL after repeat | 30 rows, 30 distinct dates, 1 label, 30 linked to run 2, 30 synthetic rows |
| Read stored sessions | Returns labelled records with `refreshedAt` |
| Read refresh runs | Returns both `SUCCESS` runs with counts and timestamps |
| `npm run smoke` | Passed — health, two refreshes, reads, and three validation failures returned expected statuses |
| `npm test` | 37 tests, 9 suites, 37 pass, 0 fail |
| Secret hygiene scan | PASS — 0 credential patterns in 54 scanned text files |

### 10.3 Evidence register

| Artifact | Location | Contents |
|---|---|---|
| Subtask 3 evidence transcript | `docs/subtask-3-evidence.txt` | Initial state, first refresh response, stored rows, repeated refresh response, post-repeat SQL, read APIs, test summary |
| Database verification | `docs/database-verification.txt` | Genuine SQL summary, newest five rows, and refresh audit trail |
| Handover smoke test transcript | `docs/handover-validation.txt` | Full `npm run smoke` output against a running local API |
| Test suite transcript | `docs/test-run-output.txt` | Full 37-test Node test runner output |
| Screenshots and API log | `screenshots/01`–`11` PNGs, `screenshots/README.md`, `screenshots/evidence-api-log.json` | 11 genuine UI captures from real execution |
| Dashboard screen captures and saved screen | `screenshots/12`–`16` PNGs, `dashboard-screen/dashboard-screen.html`, `dashboard-screen/dashboard-data.json`, `dashboard-screen/README.md` | Working dashboard screen displaying D1 Website Sessions (16,381) and D2 Email Open Rate (39.82%) connected to the real local Task 2 and Task 3 APIs, plus labelled fallback state |
| Implementation document | `docs/refresh-implementation.md` | Architecture, contracts, validation, schema, error handling, extension point |
| Success/failure report | `docs/success-failure-test-report.md` | Detailed success and failure evidence and troubleshooting |
| Completion report | `docs/task-2-completion-report.md` | Subtask mapping, deliverables, blockers, handover |
| Source code | `backend/src/controllers/refresh.controller.js`, `backend/src/services/refreshService.js`, `backend/src/services/syntheticGa4Source.js`, `backend/src/services/websiteSessionsRepository.js`, `backend/src/validators/sessionsValidator.js` | Refresh implementation |
| Database schema | `database/schema.sql`, `database/verify.sql` | Tables, constraints, indexes, read-only checks |
| Helper scripts | `scripts/smoke-test.js`, `scripts/init-db.js`, `scripts/start-local-postgres.js`, `scripts/reset-local-data.js`, `scripts/run-evidence.js` | Handover and evidence tooling |
| Automated tests | `tests/unit/*.test.js`, `tests/integration/refresh.int.test.js`, `tests/helpers/testDb.js` | 37 tests over validation, dataset, credentials, and real database refresh paths |
| README | `README.md` | Setup, run, API, schema, tests, evidence, troubleshooting, limitations |

### 10.4 Permission verification and approval status

This section consolidates the permission and approval evidence for Task 2. Both records remain pending; no external permission check or written approval is claimed.

| Check or record | Evidence and current status |
|---|---|
| Internal records check — 13 December 2026 | The team checked the Subtask 1 report, source-access decision, secure-configuration notes, the Milestone 1 missing-evidence register, test logs, screenshots, and the repository file list. No email, message, meeting note, signed approval, or other written communication about GA4 access or the synthetic test route was found. |
| PV-01 — permission verification (`docs/permission-verification-record.md`) | **Pending confirmation.** Contact person, role, date, and method are not recorded. No request is recorded as sent and no response has been received. GA4 property access, test-property availability, and any restrictions remain unknown. Evidence: E-06 draft request; E-08 response pending. |
| AR-01 — synthetic test route approval (`docs/synthetic-route-approval-record.md`) | **Approval pending.** The route is team-selected, implemented, and locally tested only. The approving person is not recorded, the date of approval is "Not approved", and no conditions or written approval exist. Evidence: E-07 draft request; E-09 approval pending. |
| Message A — permission request (`docs/message-a-permission-request.md`) | Prepared 13 December 2026. **Status: drafted, not sent.** |
| Message B — synthetic-route approval request (`docs/message-b-synthetic-route-approval-request.md`) | Prepared 13 December 2026. **Status: drafted, not sent.** |
| External verification with CWS or project staff | **Not performed.** No contact record exists, and the internal records check is not a substitute for a response from the CWS account owner or project staff. |

**Required next action:** send Message A and Message B, record the recipient's name, role, date, method, and written response, and update PV-01 and AR-01 only when genuine written confirmation is received. Until then, the authorised access route remains the proposed read-only GA4 Data API route, and the current implementation remains a labelled synthetic refresh with no live platform connection.

---

## 11. Limitations and Pending Items

- **Synthetic data only.** No CWS GA4 property, Google credential, API response, or live GA4 call exists. The bundled dataset contains fictional daily values for workflow testing.
- **Formal approval of the local test route is pending.** The synthetic test route is team-selected; AR-01 approval and PV-01 permission confirmation remain open and are documented in Subtask 1 records.
- **Manual trigger only.** There is no scheduler, cron, or background worker in Task 2.
- **One metric and one intended source.** The refresh supports daily `website_sessions` and the synthetic GA4-style source boundary only.
- **No concurrent-refresh lock.** The unique constraint on `reporting_date` prevents duplicate dates, but the inserted-versus-updated classification could be approximate under deliberately concurrent refreshes. A scheduler should add a lock later.
- **Unique key is the date alone.** Before live data is loaded for the same dates, existing synthetic rows must be cleared or a separate environment/schema used. This is intentional for the single-source Task 2 design and must be handled explicitly during authorization.
- **Local development security posture.** The API is unauthenticated and has no rate limiting; it is intended for local development only.
- **No production deployment or secret manager.** Credentials are handled as described in Subtask 2 for local development; hosting secret management is a documented future plan.
- **Other database versions and operating systems.** Verification ran on Windows with Node 24 and PostgreSQL 18.4; other versions should work but were not verified in this run.

---

## 12. Conclusion

Subtask 3 is complete for the labelled synthetic refresh workflow. A single documented HTTP request resolves daily Website Sessions, validates every record before writing, upserts one row per reporting date into PostgreSQL in a transaction, records each attempt in an audit table, and returns a summary containing the source identity, source label, disclaimer, refresh timestamp, and counts.

The core requirement is verified on real local PostgreSQL: an empty database moved from 0 to 30 rows on the first refresh, and a repeated refresh inserted 0 rows while updating the same 30 rows across 30 unique dates. Stored rows and read APIs carry `SYNTHETIC DATASET.`, `dataMode: SYNTHETIC`, and `refreshedAt`; every refresh response carries `sourceLabel`, `sourceSystem`, and `refreshTimestamp`. A teammate can install, configure, initialise, start, refresh, and verify the workflow using the steps documented in `README.md` and Section 9, and the full 37-test suite passes.

No live CWS data, Google API call, or approval is claimed. Live GA4 integration remains **PENDING AUTHORIZATION — NOT CONNECTED** until written CWS authorization and a property ID are provided and the source adapter is replaced behind the same `resolveRecords()` boundary.

---

## 13. References

- Hexaverse, "Communications Analytics Dashboard — Task 2: Automatic Source Refresh," `README.md`, 2026.
- Hexaverse, "Subtask 3 Evidence — Implement a Repeatable Refresh," `docs/subtask-3-evidence.txt`, 2026.
- Hexaverse, "Database Verification," `docs/database-verification.txt`, 2026.
- Hexaverse, "Handover Validation," `docs/handover-validation.txt`, 2026.
- Hexaverse, "Refresh Implementation," `docs/refresh-implementation.md`, 2026.
- Hexaverse, "Success and Failure Test Report," `docs/success-failure-test-report.md`, 2026.
- Hexaverse, "Confirm the Approved Source and Access Route," `docs/Hexaverse_Milestone_2_Task_2_Subtask_1.md` and `.docx`, 2026.
- Hexaverse, "Set Up Credentials Safely," `docs/Hexaverse_Milestone_2_Task_2_Subtask_2.md` and `.docx`, 2026.
- Hexaverse, "Task 2 — Completion Report," `docs/task-2-completion-report.md`, 2026.
- Hexaverse, "Build the Dashboard Screen — Task 4, Subtask 2," `../TASK_4/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` and `.docx`, 2026.
- Hexaverse, "Working Dashboard Screen — Task 4, Subtask 2," `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` and `.docx`, 2026.
- PostgreSQL Global Development Group, "INSERT — PostgreSQL Documentation," https://www.postgresql.org/docs/current/sql-insert.html
- Express, "Express 4.x API Reference," https://expressjs.com/en/4x/api.html
- Node.js, "Test runner — Node.js Documentation," https://nodejs.org/api/test.html
