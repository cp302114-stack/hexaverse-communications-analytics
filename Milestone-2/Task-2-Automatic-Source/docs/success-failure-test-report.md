# Subtask 4 — Success and Failure Test Report

**Project:** Hexaverse — CWS Communications Analytics Dashboard
**Task:** Milestone 2, Task 2 — Automatic Source Refresh
**Execution date:** 2026-12-16
**Result:** 37 automated tests passed, 0 failed. Live smoke test passed. Screenshots recaptured from real execution.

> No test used CWS data, a CWS GA4 property, or a Google API.

---

## 1. Test environment

| Item | Value |
|---|---|
| OS | Windows 11, build 10.0.26300 |
| Node.js | v24.16.0 |
| npm | 12.2.2 |
| PostgreSQL | 18.4 (real engine, local embedded instance for tests) |
| Express | 4.x |
| pg | 8.23.1 |
| HTTP test client | supertest 7.x |
| Browser for screenshots | Chrome, driven by Playwright 1.66.0 |
| Test runner | Node built-in test runner (`node --test`) |

The integration tests start a real PostgreSQL 18 cluster in a temporary directory, apply `database/schema.sql`, and delete the cluster afterwards. They are not using a database mock.

---

## 2. Commands used

```bash
npm install
npm test
npm run smoke          # requires a running API and database
npm run evidence       # regenerates screenshots from real execution
```

Raw outputs:

- `docs/test-run-output.txt` — complete `npm test` output
- `docs/handover-validation.txt` — complete live smoke-test output
- `docs/database-verification.txt` — direct SQL verification of stored rows and runs
- `docs/relevance-improvement-evidence.txt` — observed refresh, database, validation, and 37-test output
- `docs/subtask-2-evidence.txt` — credential status, secret scan, git checks, and 37-test output
- `screenshots/evidence-api-log.json` — captured API responses from the screenshot run

---

## 3. Automated test summary (actual)

```text
ℹ tests 37
ℹ suites 9
ℹ pass 37
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 10168.9491
```

### Unit tests — 26 passed

| Area | Cases |
|---|---|
| Bundled synthetic dataset | 4 tests: at least 30 unique ordered ISO dates; non-negative integer sessions with variation; weekend average lower than weekday; synthetic source identity and label |
| Credential status summary | Configured status without values; missing and placeholder database credentials |
| Configuration loading | Required credentials validation and configured connection string |
| Secret redaction | Connection strings, passwords, bearer tokens; logger metadata and errors |
| Secret hygiene scanner | Credential-shaped values vs env placeholders; project files, gitignore, `.env.example` |
| ISO date parsing | Real dates, leap day, impossible dates, malformed dates |
| Valid payload | Two valid daily records accepted unchanged |
| Invalid date | `2026-02-30` rejected |
| Future date | Rejected |
| Pre-GA4 date | Rejected before `2020-01-01` |
| Negative sessions | Rejected |
| Wrong session types | Fraction, string, `NaN`, missing value rejected |
| Missing fields | Missing date and missing sessions reported together |
| Empty input | `[]` rejected |
| Wrong container | Non-array `records` rejected |
| Duplicate dates | Rejected with the first index |
| Non-object record | Rejected |
| Too many records | 367 rejected |

### Integration tests — 11 passed

| # | Case | Expected | Actual |
|---|---|---|---|
| 1 | Valid synthetic refresh | 30 inserted, summary returned | 200, `SYNTHETIC_DATASET`, 30 inserted |
| 2 | Repeat refresh | 0 inserted, 30 updated, 30 total | Pass |
| 3 | Read stored records and runs | 200, labelled records | Pass |
| 4 | Health with database up | 200, `database: up` | Pass |
| 5 | Invalid date | 422, nothing saved, failed run | Pass |
| 6 | Negative sessions | 422, nothing saved | Pass |
| 7 | Missing input | 422 | Pass |
| 8 | Rejected payload does not overwrite stored date | Stored value unchanged | Pass |
| 9 | Database unreachable | 503, no credentials leaked | Pass |
| 10 | Save operation failure | 500, run marked `FAILED` | Pass |
| 11 | Loads credentials from environment configuration | Refresh runs; connection string and password absent from responses | Pass |

---

## 4. Successful cases — evidence

### 4.1 Valid synthetic refresh

Request: `POST /api/refresh/website-sessions` with `{}`.

Actual result:

- HTTP 200
- 30 records received
- 30 inserted
- 0 updated
- 0 rejected
- 30 total stored records
- `dataMode: SYNTHETIC`
- `inputMode: SYNTHETIC_DATASET`
- `sourceLabel: SYNTHETIC DATASET.`
- Date range: `2026-11-13` to `2026-12-12`

Screenshot: `screenshots/02-refresh-success-inserted.png`

### 4.2 Repeated refresh updates instead of duplicating

Second identical refresh:

- HTTP 200
- 30 received
- **0 inserted**
- **30 updated**
- **30 total stored records** (not 60)

Screenshot: `screenshots/03-repeated-refresh-updated.png`

Direct database verification:

```text
stored_rows: 30
distinct_dates: 30
first_date: 2026-11-13
last_date: 2026-12-12
distinct_labels: 1
```

All 30 rows have `source_label = SYNTHETIC DATASET.` and `data_mode = SYNTHETIC`.

Screenshot: `screenshots/04-stored-website-sessions.png`

### 4.3 Refresh summary and audit history

`GET /api/refresh/runs` shows:

- Run 1: `SUCCESS`, 30 inserted, 0 updated
- Run 2: `SUCCESS`, 0 inserted, 30 updated
- Runs 3–5: `FAILED`, `VALIDATION_FAILED`, with rejected counts

Screenshot: `screenshots/08-refresh-runs-history.png`

### 4.4 Live handover smoke test

`npm run smoke` against the local API:

| Call | Status |
|---|---|
| `GET /api/health` | 200 |
| First refresh | 200, 30 inserted |
| Second refresh | 200, 30 updated, 30 total |
| `GET /api/website-sessions?limit=5` | 200 |
| `GET /api/refresh/runs?limit=5` | 200 |
| Invalid date | 422 |
| Negative sessions | 422 |
| Empty records | 422 |

Full output: `docs/handover-validation.txt`.

---

## 5. Failure cases — evidence

### 5.1 Invalid date

Payload: `{ "records": [{ "reportingDate": "2026-02-30", "sessions": 120 }] }`

- HTTP **422**
- `error.code: VALIDATION_FAILED`
- `error.details[0].field: reportingDate`
- No session row written
- A `FAILED` refresh run with `error_code = VALIDATION_FAILED` was recorded

Screenshot: `screenshots/05-validation-invalid-date.png`

### 5.2 Negative session count

Payload: `{ "records": [{ "reportingDate": "2024-05-01", "sessions": -5 }] }`

- HTTP **422**
- Session error: "cannot be negative."
- No row written

Screenshot: `screenshots/06-validation-negative-sessions.png`

### 5.3 Missing input data

Payloads tested:

- `{ "records": [] }`
- `{ "records": "not-an-array" }`
- Missing required fields inside a record

Result: HTTP **422** with field-specific details. No rows written.

Screenshot for the empty case: `screenshots/07-validation-missing-input.png`

### 5.4 Database unavailable

The evidence script stopped the PostgreSQL process while the API was running, then triggered a refresh.

- HTTP **503**
- `error.code: DATABASE_UNAVAILABLE`
- Message: "The database is unavailable, so the refresh was not applied."
- Response contains no password, host credentials, or connection string
- Automated test also asserts that the response does not contain the test password or `postgresql://`

Screenshots:

- `screenshots/10-database-unavailable-refresh.png`
- `screenshots/11-health-database-down.png`

### 5.5 Refresh operation failure

Automated integration test renames the sessions table, triggers a refresh, then restores the table.

- HTTP **500**
- `error.code: REFRESH_FAILED`
- The upsert transaction rolls back
- The refresh run is marked `FAILED` with `error_code = REFRESH_FAILED`
- No partial data is committed

This case is verified by the automated suite, not a screenshot.

### 5.6 Existing data is protected from bad input

A valid row is stored for `2024-05-01` with 500 sessions. A later invalid payload for the same date (negative sessions) returns 422. The stored 500 remains unchanged. This proves validation runs before writes.

---

## 6. Retry and troubleshooting steps

| Symptom | Likely cause | Action |
|---|---|---|
| `DATABASE_URL is not set` | No `.env` or empty value | Copy `.env.example` to `.env` and set the connection string |
| 503 `DATABASE_UNAVAILABLE` | PostgreSQL not running, wrong port, wrong database, auth failure | Start PostgreSQL (`npm run postgres:local` for the local option), check host/port/database, check `PGSSL` |
| 500 `REFRESH_FAILED` | Schema missing, table renamed, permission denied | Run `npm run db:init`; check the `analytics` schema and user privileges; check server logs |
| 422 `VALIDATION_FAILED` | Bad date, negative/fractional sessions, empty records, duplicate dates | Read `error.details`, fix the payload, retry |
| 400 `INVALID_JSON` | Malformed JSON body | Validate the request body |
| 413 `PAYLOAD_TOO_LARGE` | Body over 100 KB | Send fewer records per refresh |
| `EADDRINUSE` | Port 4000 already used | Set a different `PORT` in `.env` |
| Tests fail to start PostgreSQL | Port conflict or temp folder permission | Re-run; the helper chooses a free port. Check available disk space. |
| Stored rows need clearing during local development | Repeated demos | `npm run db:reset -- --yes` (local hosts only) |

Retry sequence after a database outage:

1. Start or restore PostgreSQL.
2. Run `npm run db:init` (idempotent).
3. Call `GET /api/health` until it returns 200.
4. Re-run the refresh. The upsert makes this safe.

---

## 7. Limitations of this test report

- Tests ran against PostgreSQL 18.4 locally, not CWS-managed infrastructure.
- The local synthetic test route is team-selected; formal CWS or project-staff approval is not documented (AR-01 pending).
- No permission response from the CWS account owner or project staff has been recorded (PV-01 pending).
- No live GA4 request was made; GA4 failure modes (quota, auth expiry, property permissions) are untested.
- No load, concurrency, or long-running scheduler tests.
- The API is unauthenticated by design for local development.
- Screenshots cover success, validation failures, and database-down; the operation-failure path is covered by an automated test only.
- Durations vary by machine; quoted values are from the saved run on 2026-12-16.

---

## 8. Evidence integrity statement

The screenshots were produced by `scripts/run-evidence.js`, which:

1. Starts a real PostgreSQL process.
2. Applies the real schema.
3. Runs the actual Express application.
4. Opens the actual local test console in Chrome.
5. Clicks the real buttons and waits for the real HTTP status.
6. Stops PostgreSQL and captures a real 503.

No screenshot is a mockup, and no test result was typed by hand. Raw outputs are preserved in `docs/` and `screenshots/evidence-api-log.json`.
