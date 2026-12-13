# CWS Communications Analytics Dashboard — Task 2: Automatic Source Refresh

Milestone 2, Task 2 of the Hexaverse ASIP project for the Centre for Wildlife Studies (CWS).

This folder contains a working, repeatable refresh workflow for one metric: **GA4 Website Sessions**, stored as one row per calendar date in PostgreSQL.

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.**
>
> The team does not have CWS GA4 access. This project therefore uses a clearly labelled local synthetic GA4-style source. No Google API is called, no CWS property is queried, and no credential exists in this repository.
>
> **GA4 live integration: PENDING AUTHORIZATION.**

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

- Node.js 20 or newer (tested with Node 24.16.0)
- npm
- PostgreSQL 14 or newer, **or** the optional local engine included as a dev dependency

No Docker, WSL, or system administrator rights are needed for the optional local engine.

---

## 3. Project structure

```text
Task-2-Automatic-Source/
├── backend/src/
│   ├── config/          env loading, database pool, source constants
│   ├── controllers/     HTTP layer
│   ├── routes/          route definitions
│   ├── services/        synthetic source, refresh orchestration, SQL repository
│   ├── validators/      date and numeric validation
│   ├── utils/           errors, safe logger
│   ├── public/          local test console
│   ├── app.js           Express app factory
│   └── server.js        startup, shutdown, banner
├── database/
│   ├── schema.sql       tables, constraints, indexes
│   └── verify.sql       read-only verification queries
├── docs/                design, configuration, implementation, test, completion docs
├── screenshots/         11 genuine screenshots + capture log
├── scripts/             db init/reset, local postgres, smoke test, evidence capture
├── tests/               unit and integration tests
├── .env.example         placeholders only
├── .gitignore
└── package.json
```

---

## 4. Setup

### 4.1 Install dependencies

```bash
cd ASIP/M2/TASK_2/Task-2-Automatic-Source
npm install
```

### 4.2 Create the environment file

```bash
cp .env.example .env
```

Open `.env` and set `DATABASE_URL`. Every value in `.env.example` is a placeholder; none is a real credential.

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

It starts a real PostgreSQL 18 cluster on `127.0.0.1:55432` and stores data in `.local-postgres/` (gitignored). It prints the exact `DATABASE_URL` to put in `.env`. This database is local test infrastructure, not CWS infrastructure.

### 4.4 Create the schema

```bash
npm run db:init
```

This is idempotent and applies `database/schema.sql`.

---

## 5. Run

```bash
npm start
```

Open http://localhost:4000 for the local test console. It shows the synthetic banner and has buttons for a first refresh, a repeated refresh, invalid payloads, stored sessions, run history, and health.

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

Empty body `{}` generates 30 synthetic days ending yesterday. Optional `days` controls the window (1–366).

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
  "metric": "website_sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 1,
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

The suite starts a real temporary PostgreSQL cluster, applies the schema, runs 25 tests, then removes the cluster. No database mock.

Expected result:

```text
tests 25
pass 25
fail 0
```

- `npm run test:unit` — validator tests only
- `npm run test:integration` — HTTP + database tests only

### Live handover smoke test

With the API running:

```bash
npm run smoke
```

It calls health, two refreshes, both read endpoints, and three invalid payloads, printing each response verbatim.

---

## 9. Screenshots and evidence

```bash
npm run evidence
```

This starts its own database, runs the real app, drives Chrome with Playwright, captures 11 screenshots, and writes `screenshots/evidence-api-log.json`. It requires Google Chrome installed locally. See `screenshots/README.md` for the manifest.

The 503 screenshots were produced by genuinely stopping PostgreSQL during the run.

---

## 10. Documentation

| File | Contents |
|---|---|
| `docs/source-access-decision.md` | Why GA4, intended metric, proposed read-only route, authorization definition, blockers |
| `docs/secure-configuration.md` | Environment variables, secret rules, git verification, incident response |
| `docs/refresh-implementation.md` | Architecture, contracts, synthetic formula, validation, schema, error handling, extension point |
| `docs/success-failure-test-report.md` | Actual test results, success/failure evidence, troubleshooting |
| `docs/task-2-completion-report.md` | Subtask mapping, deliverables, blockers, handover, repository status |

Raw outputs: `docs/test-run-output.txt`, `docs/handover-validation.txt`, `docs/database-verification.txt`.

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
- One metric and one proposed source.
- Synthetic data only; no GA4 API call exists.
- No API authentication or rate limiting; local development only.
- No concurrent-refresh lock (the unique constraint still prevents duplicate dates).
- The unique key is the date alone. Before live data is loaded for the same dates, synthetic rows must be cleared or a separate environment/schema must be used.
- Tested on Windows with PostgreSQL 18.4; other versions should work but were not verified.

These limits are intentional for Task 2 and documented in `docs/refresh-implementation.md`.

---

## 13. What happens when CWS authorizes GA4

1. CWS provides an approved property ID and written read-only access.
2. A `createGa4Source` adapter is added behind the same `resolveRecords()` boundary.
3. Credentials go into a secret manager, never the repository.
4. Existing synthetic rows for overlapping dates are handled explicitly.
5. Sample dates are reconciled against the GA4 interface.
6. Only then is `data_mode` set to `LIVE`.

Until then:

**PENDING AUTHORIZATION — NOT CONNECTED.**
