# CWS Communications Analytics Dashboard — Task 2: Automatic Source Refresh

Milestone 2, Task 2 of the Hexaverse ASIP project for the Centre for Wildlife Studies (CWS).

This folder contains a working, repeatable refresh workflow for one metric: **GA4 Website Sessions**, stored as one row per calendar date in PostgreSQL.

> The team does not have CWS GA4 access. This project therefore uses a clearly labelled local synthetic GA4-style source: a verified 60-day dataset with a deterministic generator fallback. No Google API is called, no CWS property is queried, and no credential exists in this repository. The local test route is team-selected; formal CWS or project-staff approval remains pending (AR-01). No permission response from the CWS account owner or project staff is recorded (PV-01).
>
> **GA4 live integration: PENDING AUTHORIZATION.**

---

## Dashboard screen — the chosen measures

The Task 2 Subtasks 3–4 deliverable includes the working dashboard screen built in **Task 4, Subtask 2 (`TS2557`)** with the **Task 4, Subtask 3 (`TS2558`)** source and refresh labels, around the chosen measures from Task 4, Subtask 1: **D1 Website Sessions** (the automatic source built here) and **D2 Email Open Rate** (Task 3 manual CSV import). Each measure title now carries a clear refresh-type badge — `Refresh type: Automatic` beside D1 and `Refresh type: Manual` beside D2 — with a matching source/refresh strip inside each card. The screen is shown here so the repeatable refresh work and its visible dashboard output are reviewed together.

![Working dashboard screen connected to the local Task 2 automatic refresh API and Task 3 manual import API, showing D1 Website Sessions with a Refresh type: Automatic badge and D2 Email Open Rate with a Refresh type: Manual badge](screenshots/12-dashboard-screen-connected.png)

| Chosen measure | Refresh-type label beside title | What the screen displays | Label and live status |
|---|---|---|---|
| **D1 Website Sessions** | `Refresh type: Automatic` (`AUTOMATIC REFRESH`) | **16,381** sessions across **30/30** November 2026 days; average 546.03/day; weekday average 593.62; weekend average 435; peak 674 on 2026-11-25; low 358 on 2026-11-08; zero-based daily line chart and 30-row table | `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` |
| **D2 Email Open Rate** | `Refresh type: Manual` (`MANUAL UPLOAD`) | **39.82%** demonstration weighted aggregation `SUM(unique_opens) / SUM(emails_delivered) × 100` (8,143 / 20,450); simple average 39.00%; 0–100% campaign bar chart and 5-campaign table; formula status `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` (Assumption A-04) | `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |

The connected capture above comes from the real local Task 2 Express API and throwaway PostgreSQL cluster (after refreshing the 30 November 2026 synthetic daily rows) and the real local Task 3 manual upload server (after uploading the simulated campaign CSV). When an upstream output is unavailable or fails contract validation, the same screen falls back to the labelled snapshots and states the reason on screen; see `screenshots/13-dashboard-screen-fallback.png`.

- **Open the saved screen directly:** `dashboard-screen/dashboard-screen.html` (labelled fallback-state snapshot displaying both chosen measures, charts, tables, connection cards, deferred measures, and safety rules; provenance in `dashboard-screen/README.md`).
- **View connected panel captures:** `screenshots/14-dashboard-screen-website-sessions.png` (D1) and `screenshots/15-dashboard-screen-email-open-rate.png` (D2).
- **Run the connected screen locally:** start this Task 2 API on `127.0.0.1:4000`, the Task 3 server on `127.0.0.1:4100`, then run `npm start` in `M2/TASK_4/Task-4-Dashboard-View/coding` and open `http://127.0.0.1:4200/dashboard`.
- **Read the dedicated Task 4, Subtask 2 record:** `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` / `.docx` documents the working dashboard screen (Task 4, Subtask 2), displayed figures, verification, and its inclusion in this Task 2 deliverable.

No figure is invented: D1 is labelled synthetic test data with GA4 live integration pending authorization, and D2 is labelled simulated campaign data with no live Flodesk connection. The dashboard view itself is delivered under Task 4; this folder includes the saved screen copy and screenshots for Task 2 handover and review.

---

## 1. What this does

A single HTTP request triggers a refresh that:

1. Resolves daily website-session records from the synthetic source.
2. Validates every record before opening a write transaction.
3. Creates an audit row in `analytics.refresh_runs`.
4. Upserts the records into `analytics.website_sessions` inside a transaction.
5. Marks the run successful and counts all stored rows.
6. Returns a summary: inserted, updated, rejected, total stored, date range, source label, refresh timestamp.

Running the refresh twice does **not** create duplicate dates. The second run updates the existing rows.

The synthetic source exposes the same `resolveRecords()` boundary that an authorized GA4 adapter will implement later, so the validator, database, and API contract do not need to change.

---

## 2. Requirements

- Node.js 20 or newer (tested with Node 24.22.1)
- npm
- PostgreSQL 14 or newer, **or** the optional local engine included as a dev dependency

No Docker, WSL, or system administrator rights are needed for the optional local engine.

---

## 3. Project structure

```text
Task-2-Automatic-Source/
├── backend/src/
│   ├── config/          env and credential loading, credential status, database pool, source constants
│   ├── controllers/     HTTP layer
│   ├── routes/          route definitions
│   ├── services/        synthetic dataset/generator, refresh orchestration, SQL repository
│   ├── validators/      date and numeric validation
│   ├── utils/           errors, text redaction, safe logger
│   ├── public/          local test console
│   ├── app.js           Express app factory
│   └── server.js        startup, shutdown, banner
├── data/
│   ├── synthetic-ga4-website-sessions.json   60 labelled fictional daily records
│   └── synthetic-ga4-website-sessions.csv    same records as CSV
├── database/
│   ├── schema.sql       tables, constraints, indexes
│   └── verify.sql       read-only verification queries
├── dashboard-screen/    saved working dashboard screen (Task 4) displaying D1 Website Sessions and D2 Email Open Rate + data + README
├── docs/                design, configuration, reports, test, completion, evidence docs
├── screenshots/         16 genuine screenshots + capture log (01–11 refresh console/API, 12–16 dashboard screen)
├── scripts/             db init/reset, local postgres, status/secret scan, smoke test, evidence capture
├── tests/               unit tests (credentials, redaction, dataset) and integration tests
├── .env.example         placeholders only
├── .gitignore           excludes .env and local runtime artifacts
└── package.json
```

---

## 4. Setup

### 4.1 Install dependencies

```bash
cd Milestone-2/Task-2-Automatic-Source
npm install
```

### 4.2 Create the environment file

```bash
cp .env.example .env
```

Open `.env` and set `DATABASE_URL`. Every value in `.env.example` is a placeholder; none is a real credential. `.env` is gitignored and must never be committed, pasted into chat, or captured in screenshots.

### 4.3 Choose a database

**Option A — your own PostgreSQL**

Create a local database and user, then set the connection string:

```text
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@127.0.0.1:5432/YOUR_DATABASE
```

**Option B — the included local engine**

In one terminal:

```bash
npm run postgres:local
```

It starts a real PostgreSQL 18 cluster on `127.0.0.1:55432` and stores data in `.local-postgres/` (gitignored). On first run it generates a random password and writes the connection details to `.local-postgres/credentials.json` (also gitignored); it does not print the password or a ready-to-use URL to the console. Copy the `DATABASE_URL` from that local file into your own `.env`. This database is local test infrastructure, not CWS infrastructure.

### 4.4 Create the schema

```bash
npm run db:init
```

This is idempotent and applies `database/schema.sql`.

### 4.5 Check credential status and secret hygiene

```bash
npm run credentials:status
npm run secrets:check
```

`credentials:status` prints only status labels (`CONFIGURED`, `MISSING`, `NOT SET`, `PLACEHOLDER`) and never prints a credential value. `secrets:check` scans repository text files for credential-shaped content and verifies `.env` handling and the placeholder-only `.env.example`.

---

## 5. Run

```bash
npm start
```

Open http://localhost:4000 for the local test console. It shows the `DATA MODE: SYNTHETIC` and `GA4 LIVE: PENDING AUTHORIZATION` status pills and has buttons for a first refresh, a repeated refresh, invalid payloads, stored sessions, run history, and health.

For auto-restart during development:

```bash
npm run dev
```

### Trigger a refresh without the console

```bash
curl -X POST http://localhost:4000/api/refresh/website-sessions \
  -H "Content-Type: application/json" -d "{}"
```

---

## 6. API

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Local test console (synthetic label) |
| `GET` | `/api` | Endpoint metadata and disclaimer |
| `POST` | `/api/refresh/website-sessions` | Run a refresh |
| `GET` | `/api/website-sessions?limit=14` | Read stored daily sessions |
| `GET` | `/api/refresh/runs?limit=10` | Read refresh history |
| `GET` | `/api/health` | API and database health |

### Refresh request body

Empty body `{}` loads the latest 30 records from the bundled 60-day synthetic dataset, ending 2026-12-12. Optional `days` controls the window (1–366). Windows up to 60 days come from the dataset; longer windows use the deterministic generator fallback.

The response reports `inputMode` as `SYNTHETIC_DATASET` or `SYNTHETIC_GENERATOR` so the data path is visible without changing the synthetic label.

You may also supply records directly, which exists for testing and failure simulation:

```json
{
  "records": [
    { "reportingDate": "2024-05-01", "sessions": 100 },
    { "reportingDate": "2024-05-02", "sessions": 210 }
  ]
}
```

A caller cannot override the synthetic label or `data_mode`.

### Successful response (abbreviated, real output)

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
  },
  "durationMs": 16
}
```

The response includes both the source identity (`sourceSystem`, `sourceSystemLabel`, `sourceLabel`, `dataMode`, `disclaimer`, `inputMode`) and the refresh time (`refreshTimestamp`). Stored records returned by `GET /api/website-sessions` also include `refreshedAt`.

### Errors

| Condition | HTTP | Code |
|---|---|---|
| Malformed JSON | 400 | `INVALID_JSON` |
| Body over 100 KB | 413 | `PAYLOAD_TOO_LARGE` |
| Invalid date, negative sessions, empty input, duplicates | 422 | `VALIDATION_FAILED` |
| PostgreSQL unreachable | 503 | `DATABASE_UNAVAILABLE` |
| Save/transaction failure | 500 | `REFRESH_FAILED` |
| Unknown route | 404 | `NOT_FOUND` |

Error responses do not contain the database URL, host, user, or password.

---

## 7. Database design

### `analytics.website_sessions`

One row per date. `reporting_date` is `UNIQUE`, so duplicates are impossible at the database level.

| Column | Type | Notes |
|---|---|---|
| `id` | `BIGSERIAL` | Primary key |
| `reporting_date` | `DATE` | Unique metric grain |
| `sessions` | `INTEGER` | `CHECK (sessions >= 0)` |
| `source_system` | `TEXT` | `GA4` |
| `data_mode` | `TEXT` | `SYNTHETIC` (or `LIVE` only when authorized) |
| `source_label` | `TEXT` | Mandatory synthetic label |
| `refreshed_at` | `TIMESTAMPTZ` | Last refresh time |
| `last_refresh_run_id` | `BIGINT` | FK to audit row |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Row lifecycle |

### `analytics.refresh_runs`

One row per attempt: status, input mode, counts, error code/message, timestamps. A failed attempt is recorded without touching stored sessions.

### Why upsert

`INSERT ... ON CONFLICT (reporting_date) DO UPDATE` makes the refresh idempotent. The transaction prevents partial writes. Existing row identity and `created_at` are preserved.

---

## 8. Tests

```bash
npm test
```

The suite starts a real temporary PostgreSQL cluster, applies the schema, runs 37 tests, then removes the cluster. No database mock.

Expected result:

```text
tests 37
suites 9
pass 37
fail 0
```

- `npm run test:unit` — validator, dataset, credential configuration, redaction, logger, and scanner tests (26 tests)
- `npm run test:integration` — HTTP + database tests only (11 tests), including a refresh using runtime-generated credentials loaded from an environment object and assertions that the connection string and password never appear in API responses
- `npm run test:subtask4` — fresh success and safe-failure test: one successful refresh, invalid input (422), database unavailable (503), and credential-leak scan; captures `docs/subtask-4-evidence.txt` when run with output redirection

### Live handover smoke test

With the API running:

```bash
npm run smoke
```

It calls health, two refreshes, both read endpoints, and three invalid payloads, printing each response verbatim.

### Standalone reviewable run

```bash
npm run review:run
```

This starts its own temporary PostgreSQL 18 cluster, applies the schema, runs the real Express app, performs two real HTTP refreshes, and prints the saved rows, audit rows, and checks. No database credentials are printed. The committed transcript is `docs/pr-review-run.txt`.

---

## 9. Screenshots and evidence

```bash
npm run evidence
```

This starts its own database, runs the real app, drives Chrome with Playwright, captures 11 screenshots, and writes `screenshots/evidence-api-log.json`. It requires Google Chrome installed locally. See `screenshots/README.md` for the manifest.

The 503 screenshots were produced by genuinely stopping PostgreSQL during the run.

Screenshots `12`–`16` show the working dashboard screen built in Task 4 Subtask 2 around the chosen measures, refreshed on 2026-12-20 to include the Task 4 Subtask 3 title-level `Refresh type: Automatic` / `Refresh type: Manual` badges and source/refresh strips. They were captured with Chrome driven by Playwright against the real local Task 2 API (throwaway PostgreSQL cluster) and real Task 3 manual upload server; the fallback capture used the Task 4 dashboard server with both upstream APIs stopped. The saved screen copy is `dashboard-screen/dashboard-screen.html`. See `screenshots/README.md` and `dashboard-screen/README.md`.

---

## 10. Documentation

| File | Contents |
|---|---|
| `REFRESH_OUTPUT_AND_RERUN.md` | PR evidence summary — real captured refresh output, source and refresh time fields, saved format, rerun steps, verification |
| `IMPLEMENTATION_AND_RUN_REVIEW.md` | Reviewable implementation map with actual code excerpts and a standalone run showing the saved PostgreSQL result |
| `docs/pr-review-run.txt` | Real captured output of `npm run review:run` (first/repeated refresh, read API, saved rows, audit rows, 6/6 checks) |
| `docs/Hexaverse_Milestone_2_Task_2_Subtask_1.md` / `.docx` | Subtask 1 report, including permission verification, synthetic-route approval status, and evidence register |
| `docs/Hexaverse_Milestone_2_Task_2_Subtask_2.md` / `.docx` | Subtask 2 report — credential requirements, approved storage method, redaction controls, local test setup, verification and evidence |
| `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` / `.docx` | Subtask 3 report — repeatable refresh implementation, source and refresh timestamp in output, agreed data format, repeatability proof, and teammate handover |
| `docs/Hexaverse_Milestone_2_Task_2_Subtask_4.md` / `.docx` | Subtask 4 report — one successful refresh test, safe failure tests (invalid input 422 and database unavailable 503), error visibility, credential non-exposure, and retry/help actions |
| `docs/subtask-4-evidence.txt` | Captured Subtask 4 run — success response and saved SQL result, invalid-input 422 response and audit row, database-unavailable 503 response, credential scan, 8/8 checks |
| `docs/subtask-2-evidence.txt` | Captured outputs for credential status, secret hygiene scan, git ignore/tracking checks, unit tests, and the full test suite |
| `docs/subtask-3-evidence.txt` | Captured first and repeated refresh responses, stored rows, read endpoints, and test summary from a real local PostgreSQL run |
| `docs/source-access-decision.md` | Why GA4, intended metric, proposed read-only route, authorization definition, blockers, permission/approval records |
| `docs/permission-verification-record.md` | PV-01 — permission verification with the account owner or project staff (pending confirmation) |
| `docs/synthetic-route-approval-record.md` | AR-01 — synthetic test route approval record (approval pending) |
| `docs/message-a-permission-request.md` | Ready-to-send permission-verification request (drafted, not sent) |
| `docs/message-b-synthetic-route-approval-request.md` | Ready-to-send synthetic-route approval request (drafted, not sent) |
| `docs/secure-configuration.md` | Environment variables, secret rules, credential status, runtime redaction, secret scanner, git verification, incident response |
| `docs/refresh-implementation.md` | Architecture, contracts, dataset/generator, validation, schema, error handling, extension point |
| `docs/success-failure-test-report.md` | Actual test results, success/failure evidence, troubleshooting |
| `docs/task-2-completion-report.md` | Subtask mapping, deliverables, blockers, handover, repository status |
| `docs/relevance-improvement-evidence.txt` | Captured local refresh, database verification, validation failures, and 37-test output |
| `docs/csv-dataset-verification.txt` | Verification output for the CSV dataset (row count, dates, values, labels, JSON match) |
| `data/synthetic-ga4-website-sessions.json` | Bundled 60-day synthetic GA4-style dataset |
| `data/synthetic-ga4-website-sessions.csv` | Same dataset in CSV (`reporting_date,sessions,source,generated_at,data_label`) |
| `dashboard-screen/dashboard-screen.html` | Saved working dashboard screen displaying the chosen measures with title-level `Refresh type: Automatic` / `Refresh type: Manual` badges, source/refresh strips, charts, tables, labels, connection cards, and safety rules |
| `dashboard-screen/dashboard-data.json` | Data output used by the saved dashboard screen |
| `dashboard-screen/README.md` | Provenance, displayed figures, connected-state reproduction, and labels for the saved dashboard screen |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` / `.docx` | Dedicated Task 4, Subtask 2 (`TS2557`) report for the working dashboard screen included in this Task 2 Subtasks 3–4 deliverable: evaluation feedback addressed, what was added, displayed figures, screen views with embedded captures, connection/fallback behaviour, reproduction, verification, data safety, and GitHub delivery |

Raw outputs: `docs/test-run-output.txt`, `docs/handover-validation.txt`, `docs/database-verification.txt`, `docs/subtask-3-evidence.txt`, `docs/relevance-improvement-evidence.txt`, `docs/subtask-2-evidence.txt`.

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| `DATABASE_URL is not set` | Create `.env` from `.env.example` and set the connection string |
| 503 `DATABASE_UNAVAILABLE` | Start PostgreSQL, check host/port/database, check `PGSSL` |
| 500 `REFRESH_FAILED` | Run `npm run db:init`; check that the `analytics` schema exists and the user has rights |
| 422 `VALIDATION_FAILED` | Read `error.details` and fix the payload |
| `EADDRINUSE` | Change `PORT` in `.env` |
| Want a clean local dataset | `npm run db:reset -- --yes` (refuses non-local hosts) |

After a database outage: start PostgreSQL → `npm run db:init` → `GET /api/health` → retry the refresh. The upsert makes retrying safe.

---

## 12. Current limitations

- Manual trigger only; no scheduler.
- One metric and one intended source.
- Dashboard presentation is delivered under Task 4; this folder includes the saved working screen copy (`dashboard-screen/`) and screenshots `12`–`16` showing D1 Website Sessions and D2 Email Open Rate, connected and fallback states.
- Synthetic data only; the bundled dataset covers 60 days and the generator is a fallback. No GA4 API call exists.
- The local synthetic test route is team-selected; formal CWS or project-staff approval has not been documented (AR-01 pending).
- No permission contact or response from the CWS account owner or project staff is recorded (PV-01 pending); both request messages are drafted but not sent.
- No API authentication or rate limiting; local development only.
- No production secret manager is configured; local development uses gitignored `.env` and runtime-generated test database passwords. Hosting-platform secret management is the documented plan for future deployment.
- Live GA4 credential variables remain blank and unused; no Google OAuth client, service-account file, refresh token, or property ID exists.
- The local PostgreSQL helper stores its random password in gitignored `.local-postgres/credentials.json`; this is local test infrastructure, not a CWS credential.
- The secret scanner checks text artifacts and the `.env` handling; it does not OCR PNG screenshots, which are verified through their manifest and API log.
- No concurrent-refresh lock (the unique constraint still prevents duplicate dates).
- The unique key is the date alone. Before live data is loaded for the same dates, synthetic rows must be cleared or a separate environment/schema must be used.
- Tested on Windows with PostgreSQL 18.4; other versions should work but were not verified.

These limits are intentional for Task 2 and documented in `docs/refresh-implementation.md`.

---

## 13. What happens when CWS authorizes GA4

1. CWS or project staff provide written approval of the local test route and the intended live integration.
2. CWS provides an approved property ID and written read-only access.
3. A `createGa4Source` adapter is added behind the same `resolveRecords()` boundary.
4. Credentials go into a secret manager, never the repository.
5. Existing synthetic rows for overlapping dates are handled explicitly.
6. Sample dates are reconciled against the GA4 interface.
7. Only then is `data_mode` set to `LIVE`.

Until then:

**PENDING AUTHORIZATION — NOT CONNECTED.**
