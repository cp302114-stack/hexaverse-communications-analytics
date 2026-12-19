# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 2: Connect and Test One Automatic Source

# Test Success and Failure Handling

**Milestone 2 — Task 2 — Subtask 4**

**Observed Successful Refresh · Observed Safe Failures · Error Visibility and Credential Safety · Retry and Help Actions**

**Document version 1.0 · 16 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 2 — Connect and Test One Automatic Source |
| Subtask | Subtask 4 — Test Success and Failure Handling |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Metric | GA4 Website Sessions, one row per calendar date |
| Current source | Labelled synthetic GA4-style dataset (`SYNTHETIC_DATASET`) |
| Live GA4 integration | Pending authorization — not connected |
| Primary evidence | `docs/subtask-4-evidence.txt` — fresh run on a real local PostgreSQL 18 cluster and the actual Express app |
| Result | 8/8 Subtask 4 checks passed; 37/37 automated tests passed; secret scan PASS with 0 leaks |

> **SYNTHETIC DATASET.** Daily website session values in this test are generated locally by a synthetic GA4-style test source. No CWS GA4 property, CWS data, Google API call, Google credential, or CWS approval is used or claimed. Formal permission verification (PV-01) and synthetic-route approval (AR-01) remain pending in the Subtask 1 records.

---

## Contents

1. Project Overview
2. Subtask Objective and Completion Criteria
3. Test Environment and Commands
4. Test Record Summary
5. Test 1 — Successful Refresh
6. Test 2 — Safe Failure: Invalid Input
7. Test 3 — Additional Safe Failure: Database Unavailable
8. Error Visibility and Credential Non-Exposure
9. Retry and Help Path
10. Automated Tests and Evidence Register
11. Limitations and Pending Items
12. Conclusion
13. References

---

## 1. Project Overview

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2, Task 2 connects one automatic source — **GA4 Website Sessions** — through a repeatable refresh workflow. Because the team does not have CWS GA4 access, a property ID, or Google credentials, the workflow uses a clearly labelled local synthetic GA4-style source and makes no live platform claim.

Subtask 3 implemented the repeatable refresh. **Subtask 4 tests that implementation in both directions**: it runs one successful refresh and safe failure cases, checks that errors are visible and never expose credentials, and records the observed result and next action for each test so a teammate knows how to retry or who to ask for help.

### 1.1 Status terms used in this report

| Term | Meaning |
|---|---|
| Success test | A real refresh request expected to return HTTP 200 and save labelled rows |
| Safe failure test | A controlled request expected to fail without harming stored data or exposing secrets |
| Observed result | What the real application, database, and HTTP response actually returned in the captured run |
| Next action | The concrete step a teammate takes after the observed result |
| Synthetic label | The mandatory `SYNTHETIC DATASET.` identification carried in responses, rows, audit records, and documents |
| Pending authorization | Written CWS approval or access has not been granted; no live Google API call is made |

### 1.2 Status at a glance

| Item | Status |
|---|---|
| Successful refresh test | Passed — HTTP 200, 30 inserted, 30 stored, 30 distinct dates |
| Safe failure test (invalid input) | Passed — HTTP 422 `VALIDATION_FAILED`, field-level detail, 0 rows changed, `FAILED` audit row recorded |
| Additional safe failure test (database unavailable) | Passed — HTTP 503 `DATABASE_UNAVAILABLE`, no credentials exposed |
| Credential non-exposure | Verified — 3 real responses scanned, 0 leaks; secret hygiene scan PASS |
| Retry and escalation path | Documented in Section 9 |
| Automated suite | 37 passed, 0 failed (26 unit + 11 integration) |
| Working dashboard screen | Included as a saved copy (`dashboard-screen/dashboard-screen.html`) and connected/fallback captures (`screenshots/12`–`16`): D1 Website Sessions 16,381 and D2 Email Open Rate 39.82% display the chosen measures reading the Task 2 and Task 3 outputs (Section 2.3) |
| Live GA4 testing | Not performed — pending authorization (PV-01 / AR-01 open) |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Subtask description

Run the refresh successfully, then test a safe failure case, such as unavailable access or invalid input. Check that errors are visible and do not expose credentials. Record how to retry or who to ask for help.

**Done when:** The team has recorded one successful test and one failure test, with the observed result and the next action for each.

### 2.2 Requirement-to-evidence mapping

| Requirement | How it is satisfied | Evidence |
|---|---|---|
| Run the refresh successfully | `POST /api/refresh/website-sessions` with `{}` returned HTTP 200 and inserted 30 synthetic daily records | Section 5; `docs/subtask-4-evidence.txt` (success sections) |
| Test a safe failure case such as unavailable access or invalid input | Two safe failures were run: an invalid calendar date (`2026-02-30`) and a stopped PostgreSQL instance | Sections 6 and 7; `docs/subtask-4-evidence.txt` (failure sections) |
| Check that errors are visible | Failure responses returned explicit `error.code`, message, and field-level validation details; HTTP 422 and HTTP 503 were distinct | Sections 6 and 7; `docs/subtask-4-evidence.txt` |
| Check that errors do not expose credentials | All three real responses were scanned for the runtime-generated test password, connection string, host:port, and `DATABASE_URL`; secret hygiene scan passed across the repository | Section 8; `docs/subtask-4-evidence.txt` `Subtask 4 checks` |
| Record how to retry | Retry steps are documented per failure type and in the retry table | Section 9 |
| Record who to ask for help | Escalation path identifies the Task 2 owner and what safe details to share; no contact details are invented | Section 9 |
| Record one successful test and one failure test with observed result and next action for each | Summary table and individual test sections each contain request, observed result, and next action | Section 4, 5, 6, and 7 |
| Successful refresh output visible on the chosen-measures dashboard screen | Working dashboard screen shows D1 Website Sessions (16,381) from the Task 2 automatic refresh output and D2 Email Open Rate (39.82%) from Task 3, connected when local APIs are reachable and honestly labelled when falling back | Section 2.3; `screenshots/12`–`16`; `dashboard-screen/dashboard-screen.html` |

### 2.3 Working dashboard screen showing the successful refresh output

The working dashboard screen built in Task 4, Subtask 2 (`TS2557`) with the Task 4, Subtask 3 (`TS2558`) source and refresh labels is included in this deliverable so the successful refresh output and its safe-failure behaviour are visible on screen. The screen displays the two chosen measures from Task 4, Subtask 1: **D1 Website Sessions** from the Task 2 automatic refresh API tested in this subtask, labelled `Refresh type: Automatic`, and **D2 Email Open Rate** from the Task 3 manual import API, labelled `Refresh type: Manual`. Each title-level badge is accompanied by a visible source/refresh strip inside its card. A saved copy is `dashboard-screen/dashboard-screen.html`, with provenance in `dashboard-screen/README.md`.

![Working dashboard screen connected to the local Task 2 automatic refresh API and Task 3 manual import API](../screenshots/12-dashboard-screen-connected.png)

*Figure 1. Working dashboard screen connected to the real local Task 2 API (throwaway PostgreSQL cluster after the successful 30-row refresh) and Task 3 manual upload server, displaying D1 Website Sessions (16,381) with a `Refresh type: Automatic` badge and D2 Email Open Rate (39.82%) with a `Refresh type: Manual` badge, plus labels and live-platform statuses.*

![D1 Website Sessions panel](../screenshots/14-dashboard-screen-website-sessions.png)

*Figure 2. D1 Website Sessions panel: `Refresh type: Automatic` badge beside the title, source/refresh strip with `Automatic` (`AUTOMATIC REFRESH`) and last refreshed time, 16,381 sessions across 30/30 November 2026 days, zero-based daily line chart, 30-row table, `SYNTHETIC DATASET.` label, and `LIVE GA4: PENDING AUTHORIZATION` status.*

![D2 Email Open Rate panel](../screenshots/15-dashboard-screen-email-open-rate.png)

*Figure 3. D2 Email Open Rate panel: `Refresh type: Manual` badge beside the title, `MANUAL UPLOAD` source/refresh strip with batch, file, and upload time, 39.82% demonstration weighted aggregation (8,143 / 20,450), simple average 39.00%, 0–100% campaign bar chart, 5-campaign table, `SIMULATED` label, `LIVE FLODESK: NOT CONNECTED` status, and Assumption A-04 caveat.*

| Screen view | What it demonstrates | Location |
|---|---|---|
| Connected dashboard | Task 2 refresh output read fresh from `GET /api/website-sessions?limit=366` and Task 3 output from `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`; connection cards show `CONNECTED · TASK 2 AUTOMATIC REFRESH API` and `CONNECTED · TASK 3 MANUAL IMPORT API` | `screenshots/12-dashboard-screen-connected.png`; `screenshots/16-dashboard-screen-connections.png` |
| Labelled fallback | When upstream outputs are unavailable (for example after the database-unavailable 503 case or when a local API is not running), the screen keeps displaying the chosen measures from labelled snapshots and states the reason instead of inventing values: `Task 2 automatic refresh API request failed (ECONNREFUSED).` and `Task 3 manual import API request failed (ECONNREFUSED).` | `screenshots/13-dashboard-screen-fallback.png` |
| Saved screen copy | Standalone HTML displaying both chosen measures, charts, tables, connection cards, deferred measures, and data safety rules DS-01 to DS-12 | `dashboard-screen/dashboard-screen.html` |

After the successful refresh, the D1 panel displays **16,381** sessions for November 2026 with `SYNTHETIC DATASET.` and `LIVE GA4: PENDING AUTHORIZATION`; the D2 panel displays **39.82%** demonstration weighted aggregation with `SIMULATED`, `LIVE FLODESK: NOT CONNECTED`, and the Assumption A-04 caveat. No figure is invented. The screen implementation is maintained under Task 4 (`../TASK_4/Task-4-Dashboard-View/`); this saved copy and the captures are included here so the Task 2 Subtasks 3–4 deliverable visibly shows the dashboard screen displaying the chosen measures.

---

## 3. Test Environment and Commands

### 3.1 Environment

| Item | Value |
|---|---|
| OS | Windows 11, build 10.0.26300 |
| Node.js | v24.x |
| PostgreSQL | 18.4 — real local engine, temporary ephemeral cluster per run |
| Application | Actual Express app created by `backend/src/app.js` |
| Source | Bundled 60-day synthetic GA4-style dataset, latest 30 records |
| Database schema | `database/schema.sql` applied to an empty temporary database |
| Network | Local loopback only (`127.0.0.1`); no external or CWS database used |
| Test password | Randomly generated per run for the ephemeral PostgreSQL cluster; never printed |

### 3.2 Commands

```bash
cd Milestone-2/Task-2-Automatic-Source
npm install
npm run test:subtask4
npm test
npm run secrets:check
```

- `npm run test:subtask4` starts a temporary PostgreSQL 18 cluster, applies the schema, boots the real Express app, sends the three HTTP requests, queries the saved rows with SQL, checks invariants, and removes the temporary cluster.
- `npm test` runs the 37-test automated suite (26 unit + 11 integration).
- `npm run secrets:check` scans repository text files for credential patterns and checks `.env` handling.

The full Subtask 4 transcript is saved verbatim at `docs/subtask-4-evidence.txt`.

---

## 4. Test Record Summary

| Test | Request | Observed result | Next action |
|---|---|---|---|
| **Success — valid refresh** | `POST /api/refresh/website-sessions` with body `{}` | HTTP **200**; `status: SUCCESS`; run 1; 30 received, 30 inserted, 0 updated, 0 rejected, 30 stored; dates `2026-11-13` to `2026-12-12`; all rows `SYNTHETIC` with `SYNTHETIC DATASET.`; SQL saved 30 rows over 30 distinct dates | Use the stored labelled rows for the next dashboard step; rerun with the documented refresh command when fresh synthetic data is needed; keep the synthetic label and do not present it as CWS live data |
| **Failure — invalid input (required safe failure test)** | `POST /api/refresh/website-sessions` with `{"records":[{"reportingDate":"2026-02-30","sessions":120}]}` | HTTP **422**; `error.code: VALIDATION_FAILED`; message "The refresh payload failed validation. No records were saved."; detail on `reportingDate`; stored rows stayed **30**; audit run 2 recorded `FAILED` with 1 rejected | Fix the payload so `reportingDate` is a real `YYYY-MM-DD` calendar date (and `sessions` is a non-negative whole number), then retry; if it still fails, ask the Task 2 owner with the status, error code, and details — never share credentials |
| **Additional failure — database unavailable** | `POST /api/refresh/website-sessions` with `{}` after stopping PostgreSQL | HTTP **503**; `error.code: DATABASE_UNAVAILABLE`; message "The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable."; no credentials exposed | Start or restore PostgreSQL, run `npm run db:init`, confirm `GET /api/health` returns 200, then retry the refresh; if it persists, ask the Task 2 owner with the error code and UTC timestamp |

### 4.1 Completion statement

The team has recorded one successful test and two failure tests. Each entry has a real request, an observed result from the captured run, and a concrete next action. Subtask 4's done criterion is therefore satisfied.

---

## 5. Test 1 — Successful Refresh

### 5.1 Request

```http
POST /api/refresh/website-sessions
Content-Type: application/json

{}
```

### 5.2 Observed result (HTTP 200)

Captured at `2026-12-15T20:54:59.465Z` (local run 16 December 2026):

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
  "refreshTimestamp": "2026-12-15T20:54:59.465Z",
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
  "durationMs": 26
}
```

### 5.3 Saved result (SQL verification)

```json
{
  "stored_rows": 30,
  "distinct_dates": 30,
  "synthetic_rows": 30,
  "labelled_rows": 30,
  "first_date": "2026-11-13",
  "last_date": "2026-12-12"
}
```

Sample saved row:

```json
{
  "reporting_date": "2026-12-12",
  "sessions": 452,
  "source_system": "GA4",
  "data_mode": "SYNTHETIC",
  "source_label": "SYNTHETIC DATASET.",
  "refreshed_at": "2026-12-15T20:54:59.465Z",
  "last_refresh_run_id": "1"
}
```

### 5.4 What the result means

- The refresh succeeded and returned the source identity, synthetic label, refresh timestamp, run ID, and counts.
- The agreed storage format was used: one row per calendar date in `analytics.website_sessions`, with `reporting_date` unique.
- Every saved row is labelled synthetic and linked to refresh run 1.
- No CWS data or live GA4 API was used; `liveIntegrationStatus` remains `PENDING_AUTHORIZATION`.

### 5.5 Next action

Use these labelled synthetic rows for the next dashboard/prototype step. When another refresh is needed, rerun the documented `POST /api/refresh/website-sessions` command or `npm run smoke`; the upsert keeps one row per date. Do not describe these rows as CWS live data. Live GA4 testing begins only after written authorization and an approved GA4 adapter exist.

---

## 6. Test 2 — Safe Failure: Invalid Input

This is the primary safe failure test required by Subtask 4. It uses an impossible calendar date (`2026-02-30`), which must be rejected before any database write.

### 6.1 Request

```http
POST /api/refresh/website-sessions
Content-Type: application/json

{
  "records": [
    { "reportingDate": "2026-02-30", "sessions": 120 }
  ]
}
```

### 6.2 Observed result (HTTP 422)

```json
{
  "sourceSystem": "GA4",
  "sourceSystemLabel": "Google Analytics 4",
  "metric": "website_sessions",
  "metricLabel": "Website Sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "disclaimer": "SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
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

### 6.3 Stored state and audit trail

| Check | Observed |
|---|---|
| Stored session rows after invalid input | 30 rows, 30 distinct dates — unchanged from the successful test |
| Invalid rows written | 0 |
| Audit run recorded | Run 2, `status: FAILED`, `input_mode: INJECTED_TEST_PAYLOAD`, `records_received: 1`, `records_rejected: 1`, `error_code: VALIDATION_FAILED` |
| Audit error message | `record[0].reportingDate: must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01).` |
| Response labels | `dataMode: SYNTHETIC`, `sourceLabel: SYNTHETIC DATASET.`, `liveIntegrationStatus: PENDING_AUTHORIZATION` |
| Credential scan of response | Pass — no password, connection string, host:port, or `DATABASE_URL` present |

### 6.4 What the result means

- The error is visible and actionable: the caller receives HTTP 422, a stable error code, and the exact field and reason.
- Validation runs before any write: stored rows were not changed or partially overwritten, and the failure is still auditable in `analytics.refresh_runs`.
- The error response carries the synthetic label and leaks no credentials.
- This test deliberately used a caller-supplied test payload; the server still labels stored rows synthetic.

### 6.5 Next action

Fix the request payload using the returned `error.details` (use a real `YYYY-MM-DD` date such as `2026-12-01`, with non-negative whole-number sessions and no duplicate dates), then retry the refresh. If the same error persists after correcting the payload, ask the **Task 2 owner (Omkar, Hexaverse project team)** and share the HTTP status, `error.code`, `error.details`, request timestamp, and `refreshRunId` if present. Never share `.env`, a connection string, or any password.

---

## 7. Test 3 — Additional Safe Failure: Database Unavailable

This additional failure test checks the "unavailable access" path and the 503 error surface. The local PostgreSQL process was stopped while the API stayed running, then a valid refresh request was sent.

### 7.1 Request

```http
POST /api/refresh/website-sessions
Content-Type: application/json

{}
```

### 7.2 Observed result (HTTP 503)

```json
{
  "sourceSystem": "GA4",
  "sourceSystemLabel": "Google Analytics 4",
  "metric": "website_sessions",
  "metricLabel": "Website Sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "disclaimer": "SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "error": {
    "code": "DATABASE_UNAVAILABLE",
    "message": "The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable."
  }
}
```

### 7.3 What the result means

- The failure is visible: HTTP 503 with `DATABASE_UNAVAILABLE` and a retry instruction.
- The message says the refresh was not applied; no partial write is reported.
- The response contains no password, connection string, host:port, or `DATABASE_URL`.
- The response still states `SYNTHETIC DATASET.` and `PENDING_AUTHORIZATION`, so the synthetic status remains clear even during failure.

### 7.4 Next action

Start or restore PostgreSQL. For the included local option, run `npm run postgres:local` and set `DATABASE_URL` from the gitignored local credentials file in `.env`. Then run `npm run db:init`, call `GET /api/health` until it returns HTTP 200, and retry `POST /api/refresh/website-sessions`. The upsert makes retrying safe. If the failure persists, ask the **Task 2 owner (Omkar)** with the UTC timestamp, HTTP status, and `error.code`; never send credentials or the connection string.

---

## 8. Error Visibility and Credential Non-Exposure

### 8.1 Visible error fields

| Condition | HTTP | `error.code` | Visible detail |
|---|---|---|---|
| Invalid calendar date | 422 | `VALIDATION_FAILED` | `error.details[0].field = reportingDate` with fix guidance |
| Negative sessions | 422 | `VALIDATION_FAILED` | `sessions` "cannot be negative." |
| Empty / missing input | 422 | `VALIDATION_FAILED` | `records` must contain at least one daily session object |
| PostgreSQL unreachable | 503 | `DATABASE_UNAVAILABLE` | "The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable." |
| Malformed JSON | 400 | `INVALID_JSON` | Request body must be valid JSON |
| Save / transaction failure | 500 | `REFRESH_FAILED` | Generic safe message; transaction rolled back, run marked `FAILED` |

### 8.2 Credential non-exposure checks

The Subtask 4 script generated a random password for its temporary PostgreSQL cluster and scanned every captured response body for:

- the runtime-generated test password;
- `postgresql://` connection strings;
- the local database `host:port`;
- `DATABASE_URL`.

Observed result:

```text
Response credential scan: 3 responses checked (success refresh, invalid input failure, database unavailable failure); leaks found: 0.
```

Additional repository checks from the same delivery:

- `npm run secrets:check`: PASS — 0 credential leaks in 63 scanned text files; `.env` is gitignored and untracked; `.env.example` contains placeholders only.
- Integration test: "returns 503 when PostgreSQL is unreachable and leaks no credentials" passed.
- Integration test: "loads refresh credentials from environment configuration without exposing them in responses" passed.
- No real CWS credential, GA4 credential, OAuth client, service-account file, or property ID exists in the repository.

### 8.3 Safe details to include in a help request

Include only:

- HTTP status and `error.code`;
- `error.message` and `error.details`;
- UTC timestamp / `refreshTimestamp`;
- `refreshRunId` if present;
- the request body **only if** it contains no secrets (synthetic session records are safe).

Never include `.env` contents, `DATABASE_URL`, database passwords, tokens, authorization headers, or screenshots showing the environment file.

---

## 9. Retry and Help Path

### 9.1 Retry table

| Symptom | Likely cause | Action |
|---|---|---|
| 422 `VALIDATION_FAILED` | Invalid date, negative or non-integer sessions, empty records, duplicate dates | Read `error.details`, fix the record, retry |
| 503 `DATABASE_UNAVAILABLE` | PostgreSQL stopped, wrong host/port/database, wrong credentials | Start PostgreSQL (`npm run postgres:local` for the local option), check `.env`, run `npm run db:init`, confirm `GET /api/health` is 200, retry |
| 500 `REFRESH_FAILED` | Missing schema/table, database permission error | Run `npm run db:init`; check the `analytics` schema and database user rights; review safe server logs; retry |
| 400 `INVALID_JSON` | Malformed JSON body | Validate JSON syntax and content type, retry |
| 413 `PAYLOAD_TOO_LARGE` | Body over 100 KB | Send fewer records per refresh (maximum 366), retry |
| `DATABASE_URL is not set` | Missing `.env` or variable | Create `.env` from `.env.example`, set the connection string, restart the API |
| `EADDRINUSE` | Port already in use | Set another `PORT` in `.env`, restart |
| Report says `PENDING_AUTHORIZATION` | Live GA4 is not authorized | Expected — continue with the labelled synthetic route; do not attempt live access |

### 9.2 Retry sequence after a database outage

1. Start or restore PostgreSQL (`npm run postgres:local` or the local service).
2. Run `npm run db:init` (idempotent).
3. Call `GET /api/health` until it returns HTTP 200 with `database: up`.
4. Retry `POST /api/refresh/website-sessions`. The unique date key and upsert make this safe and non-duplicating.

### 9.3 Who to ask for help

| Situation | Who to ask | What to share |
|---|---|---|
| Validation error persists after fixing the payload | **Task 2 owner — Omkar (Hexaverse project team)** | HTTP 422, `error.code`, `error.details`, request timestamp, and the safe request body |
| Database unavailable or refresh failed after the retry steps | **Task 2 owner — Omkar**, then the repository maintainer if needed | HTTP status, `error.code`, UTC timestamp, `refreshRunId`, and the steps already tried |
| Any request to use live CWS GA4 data, credentials, or property access | **Hexaverse project staff / CWS account owner** under the pending permission process (PV-01 / AR-01) | The intended read-only route; do not buy, borrow, or create credentials |
| Suspected credential exposure | **Task 2 owner immediately**; rotate/remove the secret per `docs/secure-configuration.md` | What was exposed and where, without pasting the secret itself |

The team communicates through its normal project channel; no personal contact details are invented here.

---

## 10. Automated Tests and Evidence Register

### 10.1 Automated suite

```text
tests 37
suites 9
pass 37
fail 0
```

- 26 unit tests: validation, dataset, credential configuration, redaction, logger, and secret scanner.
- 11 integration tests: success, repeated refresh, reads, health, invalid date, negative sessions, missing input, stored-data protection, 503 with no credential leak, environment credential loading without exposure, save failure 500 with rollback.

Full output: `docs/test-run-output.txt`. Fresh Subtask 4 run: `docs/subtask-4-evidence.txt` (8/8 checks).

### 10.2 Evidence register

| Evidence | Contents |
|---|---|
| `docs/subtask-4-evidence.txt` | Fresh captured run: success response, saved SQL result, invalid-input 422 response and audit row, database-unavailable 503 response, credential scan, 8/8 checks |
| `scripts/subtask-4-test.js` | Reproducible test script used for the captured run (`npm run test:subtask4`) |
| `docs/success-failure-test-report.md` | Broader Task 2 test report with additional cases (negative sessions, empty input, 500 save failure) |
| `docs/test-run-output.txt` | Full 37-test suite output |
| `docs/database-verification.txt` | Direct SQL verification of stored rows and audit runs |
| `docs/pr-review-run.txt` | Reviewable repeated-refresh run with 6/6 checks |
| `screenshots/README.md` | Manifest of 16 genuine screenshots: `01`–`11` cover success, validation failures, and database-down errors; `12`–`16` show the working dashboard screen displaying D1 Website Sessions and D2 Email Open Rate |
| `screenshots/12`–`16` PNGs, `dashboard-screen/` | Connected and fallback captures of the working dashboard screen, plus the standalone saved screen HTML/data and its README |
| `screenshots/evidence-api-log.json` | Captured API responses from the screenshot run |
| `docs/secure-configuration.md` | Credential handling, redaction, secret scan, and incident response |
| `README.md` | Setup, rerun steps, API, errors, and troubleshooting |

---

## 11. Limitations and Pending Items

- All tests ran locally against PostgreSQL 18.4 and the synthetic source; no CWS-managed infrastructure or CWS GA4 property was tested.
- The local synthetic test route is team-selected; formal approval (AR-01) and permission verification (PV-01) remain pending. No CWS approval is claimed.
- Live GA4 failure modes — expired OAuth token, revoked access, quota limits, wrong property ID — cannot be tested until authorized access exists.
- The API has no authentication or rate limiting; it is a local-development workflow.
- The 500 save-failure path is covered by an automated integration test, not the Subtask 4 script.
- The response credential scan checks captured API responses; repository credential hygiene is checked separately by `npm run secrets:check`.
- Durations and timestamps vary per run; quoted values come from `docs/subtask-4-evidence.txt`.
- Dashboard presentation itself is delivered under Task 4, Subtask 2; this deliverable includes the saved working screen copy (`dashboard-screen/`) and screenshots `12`–`16` so the chosen-measures screen is visible alongside the Task 2 tests.

---

## 12. Conclusion

Subtask 4 is complete at the level required for the current authorized scope:

1. **One successful test** ran on the real application and PostgreSQL: HTTP 200, 30 synthetic daily records saved as 30 unique dates with the mandatory `SYNTHETIC DATASET.` label and refresh timestamp, and recorded next action.
2. **One required safe failure test** (plus one additional unavailable-access test) produced visible, specific errors: HTTP 422 `VALIDATION_FAILED` with field detail and no data change, and HTTP 503 `DATABASE_UNAVAILABLE` with retry guidance.
3. **Credential safety was checked**: 3 real response bodies scanned with 0 leaks; repository secret scan PASS; error responses contain no password, connection string, host:port, or `DATABASE_URL`.
4. **Retry and help steps are documented**: teammates know how to fix each error, how to retry safely, and that they should ask the Task 2 owner (Omkar) with safe error details if the issue persists.

No CWS data, live GA4 API call, or fabricated approval is used anywhere in this record. GA4 live integration remains **PENDING AUTHORIZATION — NOT CONNECTED**.

---

## 13. References

1. `docs/subtask-4-evidence.txt` — captured Subtask 4 run transcript.
2. `scripts/subtask-4-test.js` — Subtask 4 test runner (`npm run test:subtask4`).
3. `docs/success-failure-test-report.md` — Task 2 success and failure test report.
4. `docs/subtask-3-evidence.txt` and `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` — repeatable refresh implementation and evidence.
5. `docs/secure-configuration.md` — credential handling and secret hygiene controls.
6. `docs/permission-verification-record.md` — PV-01, pending.
7. `docs/synthetic-route-approval-record.md` — AR-01, pending.
8. `docs/source-access-decision.md` — source decision and intended read-only GA4 route.
9. `README.md` — setup, API, errors, and troubleshooting.
10. `screenshots/README.md` — screenshot manifest and capture method.
11. `dashboard-screen/README.md` and `dashboard-screen/dashboard-screen.html` — saved working dashboard screen copy, provenance, and displayed figures.
12. `../TASK_4/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` and `.docx` — Task 4 Subtask 2 dashboard screen report.
13. `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` and `.docx` — dedicated Task 4, Subtask 2 record of the working dashboard screen included in this Task 2 deliverable.
