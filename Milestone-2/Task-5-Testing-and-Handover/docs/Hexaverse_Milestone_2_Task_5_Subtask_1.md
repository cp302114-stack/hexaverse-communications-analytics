# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Test the Automated Refresh Route

**Milestone 2 — Task 5 — Subtask 1**

**Automated Refresh Route Tested with Sample Data · 12 Steps Recorded · 18/18 Checks Passed · 6 Errors and 5 Access Limits Recorded · 0 Secrets in the Record**

**Document version 1.0 · 24 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 5 — Test the workflow and write handover instructions |
| Subtask | Subtask 1 — Test the automated refresh route |
| Task reference / rubric | TS2562 (subtask) · TS2561 (parent Task 5) · rubric: Testing and handover (20) — the subtask uses its parent task rubric |
| Route under test | Task 2 Automatic Source Refresh route: `POST /api/refresh/website-sessions` and its read and health routes (`GET /api/website-sessions`, `GET /api/refresh/runs`, `GET /api/health`) |
| Subtask assignee | M Netravathi |
| Document version | 1.0 |
| Date | 24 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Task 2 Automatic Source Refresh app (`Milestone-2/Task-2-Automatic-Source`); `coding/refresh-route-test.js`; captured transcript `coding/refresh-route-test-evidence.txt`; real Chrome console screenshots `docs/screenshots/01–06`; capture log `coding/refresh-route-screenshot-log.json` |
| Data source used | **Sample data only** — bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`), 60 daily records 2026-10-14 to 2026-12-12; default refresh window = latest 30 records, 2026-11-13 to 2026-12-12 |
| Data labels | `SYNTHETIC DATASET.` · `SYNTHETIC` · `PENDING_AUTHORIZATION` · `LIVE GA4: PENDING AUTHORIZATION` |
| Primary evidence | `coding/refresh-route-test-evidence.txt` — **12/12 steps**, **18/18 checks** passed; **6/6** automated tests; **6** real Chrome screenshots |
| Result | **PASS — 12/12 refresh route test steps matched their expected result. Six error paths returned the documented status and error code (422 × 3, 400, 413, 503). Five access limits were recorded. The secret scan of the complete record found 0 matches.** No defect was found in the refresh route and no Task 2 code change was required |

> **SAMPLE DATA ONLY — LIVE GA4 ACCESS NOT APPROVED OR CONFIGURED.** This record tests the Task 2 automatic refresh route end-to-end using the bundled synthetic GA4-style sample data, because approved live GA4 access does not exist yet (`GA4_PROPERTY_ID`, `GA4_CLIENT_ID`, `GA4_CLIENT_SECRET`, and `GA4_REFRESH_TOKEN` are NOT SET; every response reports `liveIntegrationStatus: "PENDING_AUTHORIZATION"`). No live GA4 API is called and no value here is presented as real CWS website traffic. No credential, password, token, connection URI, or host:port value appears in this document, the code, the transcript, or the screenshots. No donor or personal data is involved — website sessions are aggregate daily counts only.

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Done-When Requirement
3. Test Approach, Environment, and Access
4. Test Steps — Expected vs Actual Results
5. Errors Recorded
6. Access Limits Recorded
7. What Still Needs Testing
8. Secrets Excluded from the Record
9. Browser Screenshots
10. Automated Tests and Repeatable Evidence
11. Changes Made in This Subtask
12. Done-When Traceability
13. Rubric Alignment — Testing and Handover (20)
14. Remaining Limitations and Boundaries
15. Maintenance and Next Steps
16. Conclusion
17. References
18. Appendix A — Captured Refresh Route Test Evidence (18/18)
19. Appendix B — Captured Response Excerpts
20. Appendix C — Reproduce and Inspect Commands

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes. Task 2 built the **automatic source refresh route** that loads daily Website Sessions into PostgreSQL with validation, upsert, an audit log, and honest synthetic/authorization labels. Task 5 now tests that route end-to-end and records the result so a teammate can check the steps and see both what worked and what failed.

| Milestone 2 deliverable | Output used or extended by this subtask |
|---|---|
| **Task 2 — Automatic Source Refresh** | The Express + PostgreSQL app under test: `POST /api/refresh/website-sessions`, `GET /api/website-sessions`, `GET /api/refresh/runs`, `GET /api/health`, the test console at `/`, the schema `analytics.website_sessions` + `analytics.refresh_runs`, and the bundled synthetic GA4-style sample dataset (`data/synthetic-ga4-website-sessions.json`, label `SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) |
| **Task 5 Subtask 1 — Test the automated refresh route (this deliverable)** | Starts the real Task 2 app on a throwaway local PostgreSQL 18 cluster, runs 12 numbered refresh route steps with the sample data, records expected and actual results, six errors, and five access limits, proves the record contains no secrets, and captures the console screenshots |
| **Task 5 Subtask 2 — Test the manual upload route** | Not part of this subtask; the Task 3 manual upload route is tested separately |
| **Task 5 Subtasks 3–4 — Workflow issues and handover guide** | Will use this record (steps, errors, access limits, reproduction commands) as the tested source for the non-programmer handover instructions and the teammate trial |

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Automated refresh route exercised end-to-end | **COMPLETE** — 12 numbered steps run against the real Task 2 Express app and a fresh PostgreSQL 18 database |
| Access used | **SAMPLE DATA** — bundled synthetic GA4-style dataset; live GA4 access NOT APPROVED OR CONFIGURED (`PENDING_AUTHORIZATION`) |
| Steps recorded with expected and actual result | **12/12 PASS** |
| Evidence checks | **18/18 PASS** — `coding/refresh-route-test-evidence.txt` (RT-EV-01 to RT-EV-18) |
| Errors recorded | **6** — E-01 to E-06 (422 × 3, 400, 413, 503), all matching the documented Task 2 error contract |
| Access limits recorded | **5** — AL-01 to AL-05 |
| Secrets in the record | **0 matches** — runtime test database password, connection URI, host:port, and key/token patterns all scanned |
| Automated tests | **6/6 PASS** — `coding/refresh-route-test.test.js` |
| Browser screenshots | **6** real Chrome captures — `docs/screenshots/01–06` |
| What still needs testing | Live GA4 refresh with approved access, unattended scheduling, authenticated deployment, retry after database restart, 500/404 error paths (Section 7) |
| Fixes required to the refresh route | **None** — no unexpected failure; no route defect found |

---

## 2. Subtask Objective and Done-When Requirement

### 2.1 Requirement

> **Test the automated refresh route.**
>
> Run the automated refresh using approved access or sample data. Record the steps, expected and actual result, and any error or access limit. Do not include secrets in the record.
>
> **Done when:** A teammate can check the refresh test steps and see the result and any failure recorded.
>
> **Rubric:** Testing and handover (20) — this subtask uses its parent task rubric (TS2561).

### 2.2 Requirement checklist

| Requirement clause | Where satisfied | Evidence |
|---|---|---|
| Run the automated refresh | Steps 2 and 3 call `POST /api/refresh/website-sessions` on the real Task 2 app: first run inserted 30 rows, repeat run updated 30 rows and kept 30 rows | Section 4 (STEP 2, STEP 3); RT-EV-02 to RT-EV-06; screenshots 02, 03 |
| Using approved access or sample data | Approved live GA4 access is not available (not approved, not configured), so the bundled synthetic GA4-style sample data was used and labelled as such (AL-01) | Section 3.3 and Section 6; transcript header; RT-EV-03 |
| Record the steps | 12 numbered steps with the exact request for each | Section 4.1 step map and Section 4.2; Appendix A; `npm run evidence` reproduces |
| Record the expected result | Every step states an expected result (HTTP status, body fields, stored-row state) | Section 4.2; transcript has 12 `Expected result:` lines (RT-EV-18) |
| Record the actual result | Every step states the observed result taken from the live response and the database | Section 4.2; transcript has 12 `Actual result:` lines (RT-EV-18) |
| Record any error | 6 error paths exercised and recorded with status, code, message, data-safety outcome, and recovery action | Section 5 (E-01 to E-06); screenshots 04, 06 |
| Record any access limit | 5 access limits recorded (live GA4, database reachability, no auth/rate limit, no scheduler, synthetic only) | Section 6 (AL-01 to AL-05); Section 7 |
| Do not include secrets in the record | Only credential status labels are printed; runtime database password and connection URI are generated in memory and never written; pattern scan on the complete record found 0 matches | Section 8; RT-EV-16, RT-EV-17; secret-scanner controls in the test file |
| Teammate can check the steps and see the result and any failure | Steps, expected vs actual, PASS/FAIL per step, error register, screenshots, automated tests, and copy-paste reproduction commands are all in this report and in `coding/README.md` | Section 4, Section 5, Section 9, Section 10, Section 12, Appendices A–C |

---

## 3. Test Approach, Environment, and Access

### 3.1 Approach

The test is a black-box HTTP exercise of the real Task 2 application:

- `coding/refresh-route-test.js` requires the Task 2 app modules from the sibling `Task-2-Automatic-Source` folder, starts the real Express app (`createApp`) on a random loopback port, and starts a fresh **temporary PostgreSQL 18 cluster** (embedded-postgres) initialised with the real Task 2 `database/schema.sql`.
- The test then calls the route over HTTP in 12 numbered steps, in order, against that one database, so persistence is visible across steps (insert, then repeat-upsert, then reads, then errors, then a stopped database).
- Each step compares the HTTP status, key response fields, and the database state (`analytics.website_sessions` row counts, distinct dates, labels, linked run; `analytics.refresh_runs` audit rows) against a written **expected result**, and records the **actual result** verbatim.
- The run ends with a secret scan of the complete record and an 18-item check list. The transcript is written to `coding/refresh-route-test-evidence.txt` (495 lines, including every captured JSON response).
- A second script (`coding/capture-refresh-route-screenshots.js`) drives the Task 2 test console in real Chrome (Playwright, channel `chrome`, headless, 1440×1024) against a fresh app instance and captures six screenshots of the banner, first refresh, repeated refresh, invalid-date error, run history, and the database-unavailable error.
- A third file (`coding/refresh-route-test.test.js`) holds six automated tests: positive and negative controls for the secret scanner, a live re-run of the whole 12-step test, and assertions on the captured evidence file.

### 3.2 Test environment

| Item | Value used in this test |
|---|---|
| API under test | Task 2 Automatic Source Refresh app, started for each run on an ephemeral loopback port (for example `http://127.0.0.1:61529` in the captured transcript; the port changes every run) |
| Routes called | `GET /api/health`, `POST /api/refresh/website-sessions`, `GET /api/website-sessions?limit=3`, `GET /api/refresh/runs?limit=5` and `?limit=10` |
| Database | Temporary local PostgreSQL 18 cluster (embedded-postgres), ephemeral data directory, random password generated in memory; schema from Task 2 `database/schema.sql` (`analytics.website_sessions`, `analytics.refresh_runs`); no external or CWS database |
| Sample dataset | Task 2 `data/synthetic-ga4-website-sessions.json` — 60 daily records, 2026-10-14 to 2026-12-12, dataset generated 2026-12-13T00:00:00.000Z |
| Default refresh window | Body `{}` loads the latest 30 records: 2026-11-13 to 2026-12-12 |
| Live GA4 access | **Not approved or configured** — `PENDING_AUTHORIZATION`; no live GA4 API is called |
| Browser (screenshots) | Chrome via Playwright channel `chrome`, headless, viewport 1440×1024, capturing the Task 2 console at `/` |
| Runtime | Node.js v24.16.0 (engine requirement `>=20`); Windows; Python 3.14.5 + python-docx 1.2.0 for the Word version of this report |
| Credentials needed for this test | None — the harness creates its own throwaway database; no `.env` file and no GA4 credential is read or required |

### 3.3 Why sample data was used (access limit AL-01)

Approved live GA4 access is not available in this environment: the four Google credential variables are `NOT SET` and every API response reports `liveIntegrationStatus: "PENDING_AUTHORIZATION"`. The subtask says to run the refresh using approved access **or sample data**, and the parent task says: if live access is unavailable, use the available sample data and clearly record what still needs testing. This test therefore uses the bundled synthetic GA4-style sample data (`SYNTHETIC DATASET.`), and Section 7 lists exactly what remains to be tested once access is approved. Access approvals are to be requested through the mentor or programme staff, with process questions checked with the CWS Media contact where available.

### 3.4 What is out of scope

- The Task 3 **manual upload route** — tested in Task 5 Subtask 2.
- The non-programmer **handover guide and teammate trial** — Task 5 Subtasks 3–4; this record is their tested input.
- Live GA4 Data API calls, OAuth, or any CWS platform — no access exists and none is claimed.
- Scheduler or unattended refresh — the Task 2 route is triggered on request only.
- Authentication and rate limiting — not implemented in the local Task 2 route.

---

## 4. Test Steps — Expected vs Actual Results

### 4.1 Step map

| Step | Action | Request | Expected | Actual | Result |
|---|---|---|---|---|---|
| STEP 1 | Check API and database health before refresh | `GET /api/health` | HTTP 200, status ok, database up, synthetic label | HTTP 200, status ok, database up, synthetic label | **PASS** |
| STEP 2 | First automated refresh with sample data | `POST /api/refresh/website-sessions` body `{}` | HTTP 200 SUCCESS, 30 received, 30 inserted, 0 updated, run 1 | HTTP 200 SUCCESS, 30 received, 30 inserted, 0 updated, run 1 | **PASS** |
| STEP 3 | Repeated refresh (upsert, no duplicates) | `POST /api/refresh/website-sessions` body `{}` | HTTP 200 SUCCESS, 0 inserted, 30 updated, still 30 rows, run 2 | HTTP 200 SUCCESS, 0 inserted, 30 updated, still 30 rows, run 2 | **PASS** |
| STEP 4 | Read stored website sessions | `GET /api/website-sessions?limit=3` | HTTP 200, count 3, labelled records with refreshedAt | HTTP 200, count 3, labelled records with refreshedAt | **PASS** |
| STEP 5 | Read refresh run history | `GET /api/refresh/runs?limit=5` | HTTP 200, count 2, runs 1 and 2 SUCCESS with insert/update counts | HTTP 200, count 2, runs 1 and 2 SUCCESS with insert/update counts | **PASS** |
| STEP 6 | Error test — invalid calendar date | `POST` body `{"records":[{"reportingDate":"2026-02-30","sessions":120}]}` | HTTP 422 VALIDATION_FAILED naming reportingDate, rows unchanged, FAILED audit run | HTTP 422 VALIDATION_FAILED naming reportingDate, rows unchanged, FAILED audit run | **PASS** |
| STEP 7 | Error test — negative sessions value | `POST` body `{"records":[{"reportingDate":"2026-12-01","sessions":-5}]}` | HTTP 422 VALIDATION_FAILED naming sessions, rows unchanged, FAILED audit run | HTTP 422 VALIDATION_FAILED naming sessions, rows unchanged, FAILED audit run | **PASS** |
| STEP 8 | Error test — empty records list | `POST` body `{"records":[]}` | HTTP 422 VALIDATION_FAILED naming records, rows unchanged, FAILED audit run | HTTP 422 VALIDATION_FAILED naming records, rows unchanged, FAILED audit run | **PASS** |
| STEP 9 | Read run history after the three validation errors | `GET /api/refresh/runs?limit=10` | HTTP 200, count 5: 2 SUCCESS and 3 FAILED VALIDATION_FAILED, rows still 30 | HTTP 200, count 5: 2 SUCCESS and 3 FAILED VALIDATION_FAILED, rows still 30 | **PASS** |
| STEP 10 | Error test — malformed JSON body | `POST` raw invalid JSON | HTTP 400 INVALID_JSON, rows and runs unchanged | HTTP 400 INVALID_JSON, rows and runs unchanged | **PASS** |
| STEP 11 | Error test — request body larger than 100 KB | `POST` 117 KB body | HTTP 413 PAYLOAD_TOO_LARGE, rows and runs unchanged, labels kept | HTTP 413 PAYLOAD_TOO_LARGE, rows and runs unchanged, labels kept | **PASS** |
| STEP 12 | Error and access limit — database stopped | `POST` body `{}` after PostgreSQL stopped | HTTP 503 DATABASE_UNAVAILABLE, labels kept, health HTTP 503 database down | HTTP 503 DATABASE_UNAVAILABLE, labels kept, health HTTP 503 database down | **PASS** |

### 4.2 Step-by-step record (expected vs actual)

#### STEP 1 — Check API and database health before refresh

| Field | Detail |
|---|---|
| Request | `GET /api/health` |
| Expected result | HTTP 200; status "ok"; database "up"; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION" |
| Actual result | HTTP 200; status "ok"; database "up"; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION" |
| Step result | **PASS** |

#### STEP 2 — First automated refresh with sample data

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body `{}` (uses the default 30-day sample window) |
| Expected result | HTTP 200; status "SUCCESS"; inputMode "SYNTHETIC_DATASET"; summary received 30, inserted 30, updated 0, rejected 0, totalStoredRecords 30; dateRange 2026-11-13 to 2026-12-12; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION"; refreshRunId 1; refreshTimestamp and durationMs recorded; stored rows 30 for 30 distinct dates, all labelled SYNTHETIC DATASET., linked to run 1 |
| Actual result | HTTP 200; status "SUCCESS"; inputMode "SYNTHETIC_DATASET"; summary received 30, inserted 30, updated 0, rejected 0, totalStoredRecords 30; dateRange 2026-11-13 to 2026-12-12; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION"; refreshRunId 1; refreshTimestamp 2026-12-24T14:40:32.733Z; durationMs 13; stored rows 30 for 30 distinct dates (2026-11-13 to 2026-12-12), 30 SYNTHETIC rows, 30 labelled rows, latest refresh run 1 |
| Step result | **PASS** |

```text
POST /api/refresh/website-sessions  body {}  ->  HTTP 200
{
  "status": "SUCCESS",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "refreshRunId": 1,
  "refreshTimestamp": "2026-12-24T14:40:32.733Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": { "from": "2026-11-13", "to": "2026-12-12" },
  "summary": { "received": 30, "inserted": 30, "updated": 0, "rejected": 0, "totalStoredRecords": 30 },
  "durationMs": 13
}
```

#### STEP 3 — Repeated automated refresh (upsert, no duplicate dates)

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body `{}` (same sample window, second run) |
| Expected result | HTTP 200; status "SUCCESS"; inputMode "SYNTHETIC_DATASET"; summary received 30, inserted 0, updated 30, rejected 0, totalStoredRecords 30; dateRange 2026-11-13 to 2026-12-12; refreshRunId 2; stored rows still 30 for 30 distinct dates (no duplicates), linked to run 2 |
| Actual result | HTTP 200; status "SUCCESS"; inputMode "SYNTHETIC_DATASET"; summary received 30, inserted 0, updated 30, rejected 0, totalStoredRecords 30; dateRange 2026-11-13 to 2026-12-12; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION"; refreshRunId 2; stored rows 30 for 30 distinct dates, latest refresh run 2 |
| Step result | **PASS** |

#### STEP 4 — Read stored website sessions through the API

| Field | Detail |
|---|---|
| Request | `GET /api/website-sessions?limit=3` |
| Expected result | HTTP 200; count 3; every returned record has an integer sessions value, sourceSystem "GA4", dataMode "SYNTHETIC", sourceLabel "SYNTHETIC DATASET.", and an ISO refreshedAt timestamp |
| Actual result | HTTP 200; count 3; records 2026-12-12=452, 2026-12-11=588, 2026-12-10=614; sourceSystem "GA4"; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; refreshedAt 2026-12-24T14:40:32.749Z |
| Step result | **PASS** |

#### STEP 5 — Read refresh run history after the two successful refreshes

| Field | Detail |
|---|---|
| Request | `GET /api/refresh/runs?limit=5` |
| Expected result | HTTP 200; count 2; run 1 "SUCCESS" with 30 inserted and 0 updated; run 2 "SUCCESS" with 0 inserted and 30 updated; both inputMode "SYNTHETIC_DATASET" and dataMode "SYNTHETIC" |
| Actual result | HTTP 200; count 2; run 2: status "SUCCESS", inserted 0, updated 30, inputMode "SYNTHETIC_DATASET"; run 1: status "SUCCESS", inserted 30, updated 0, inputMode "SYNTHETIC_DATASET" |
| Step result | **PASS** |

#### STEP 6 — Error test — invalid calendar date

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body `{"records":[{"reportingDate":"2026-02-30","sessions":120}]}` |
| Expected result | HTTP 422; error.code "VALIDATION_FAILED"; error.details names reportingDate; stored session rows unchanged at 30; a FAILED audit run recorded with errorCode "VALIDATION_FAILED" |
| Actual result | HTTP 422; error.code "VALIDATION_FAILED"; detail record[0].reportingDate: must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01).; stored session rows 30; latest audit run id 3, status FAILED, errorCode VALIDATION_FAILED |
| Step result | **PASS** |

```text
POST /api/refresh/website-sessions  body {"records":[{"reportingDate":"2026-02-30","sessions":120}]}  ->  HTTP 422
{
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The refresh payload failed validation. No records were saved.",
    "details": [
      { "index": 0, "field": "reportingDate", "message": "must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01)." }
    ]
  }
}
```

#### STEP 7 — Error test — negative sessions value

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body `{"records":[{"reportingDate":"2026-12-01","sessions":-5}]}` |
| Expected result | HTTP 422; error.code "VALIDATION_FAILED"; error.details names sessions; stored session rows unchanged at 30; a FAILED audit run recorded with errorCode "VALIDATION_FAILED" |
| Actual result | HTTP 422; error.code "VALIDATION_FAILED"; detail record[0].sessions: cannot be negative.; stored session rows 30; latest audit run id 4, status FAILED, errorCode VALIDATION_FAILED |
| Step result | **PASS** |

#### STEP 8 — Error test — empty records list

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body `{"records":[]}` |
| Expected result | HTTP 422; error.code "VALIDATION_FAILED"; error.details names records; stored session rows unchanged at 30; a FAILED audit run recorded with errorCode "VALIDATION_FAILED" |
| Actual result | HTTP 422; error.code "VALIDATION_FAILED"; detail records: must contain at least one daily session object.; stored session rows 30; latest audit run id 5, status FAILED, errorCode VALIDATION_FAILED |
| Step result | **PASS** |

#### STEP 9 — Read refresh run history after the three validation errors

| Field | Detail |
|---|---|
| Request | `GET /api/refresh/runs?limit=10` |
| Expected result | HTTP 200; count 5; 2 runs "SUCCESS" (runs 1 and 2) and 3 runs "FAILED" with errorCode "VALIDATION_FAILED" (runs 3, 4, 5); stored session rows still 30 |
| Actual result | HTTP 200; count 5; 2 SUCCESS runs and 3 FAILED/VALIDATION_FAILED runs; run list 1:SUCCESS, 2:SUCCESS, 3:FAILED/VALIDATION_FAILED, 4:FAILED/VALIDATION_FAILED, 5:FAILED/VALIDATION_FAILED |
| Step result | **PASS** |

#### STEP 10 — Error test — malformed JSON body

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · raw body `{"records": [{"reportingDate": "2026-11-20", "sessions": 500}` (invalid JSON, missing closing braces) |
| Expected result | HTTP 400; error.code "INVALID_JSON"; request rejected before the refresh runs; stored session rows unchanged at 30; refresh run count unchanged at 5 |
| Actual result | HTTP 400; error.code "INVALID_JSON"; error.message "Request body must be valid JSON."; stored session rows 30; refresh runs 5 |
| Step result | **PASS** |

#### STEP 11 — Error test — request body larger than 100 KB

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body 117 KB (one daily record plus 120,000 characters of padding) |
| Expected result | HTTP 413; error.code "PAYLOAD_TOO_LARGE"; response stays labelled dataMode "SYNTHETIC", sourceLabel "SYNTHETIC DATASET."; stored session rows unchanged at 30; refresh run count unchanged at 5 |
| Actual result | HTTP 413; error.code "PAYLOAD_TOO_LARGE"; error.message "Request body cannot exceed 100 KB."; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; stored session rows 30; refresh runs 5 |
| Step result | **PASS** |

#### STEP 12 — Error and access limit — local PostgreSQL cluster stopped

| Field | Detail |
|---|---|
| Request | `POST /api/refresh/website-sessions` · body `{}` after the local PostgreSQL cluster was stopped |
| Expected result | HTTP 503; error.code "DATABASE_UNAVAILABLE"; response stays labelled dataMode "SYNTHETIC", sourceLabel "SYNTHETIC DATASET.", liveIntegrationStatus "PENDING_AUTHORIZATION"; GET /api/health returns HTTP 503 with status "degraded" and database "down" |
| Actual result | HTTP 503; error.code "DATABASE_UNAVAILABLE"; error.message "The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable."; dataMode "SYNTHETIC"; sourceLabel "SYNTHETIC DATASET."; liveIntegrationStatus "PENDING_AUTHORIZATION"; GET /api/health HTTP 503; status "degraded"; database "down" |
| Step result | **PASS** |

---

## 5. Errors Recorded

Six error paths were exercised on purpose. Every one returned the HTTP status and error code documented by the Task 2 route contract, kept the synthetic and pending-authorization labels on the error response, and left the 30 stored session rows intact. The three validation failures (E-01 to E-03) also wrote a `FAILED` audit row to `analytics.refresh_runs`; the malformed-JSON and oversized-payload rejections (E-04, E-05) are stopped before the refresh runs and write no audit row; the stopped-database failure (E-06) cannot write at all and reports the database as down on the health route.

| Error | Step | Input tested | Actual response | Data safety and recovery |
|---|---|---|---|---|
| E-01 | STEP 6 | Invalid calendar date 2026-02-30 | HTTP 422 VALIDATION_FAILED · "The refresh payload failed validation. No records were saved." · detail record[0].reportingDate "must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01)." · audit run 3 FAILED | Rejected before any write; stored rows stay 30. Recovery: correct the date and resend |
| E-02 | STEP 7 | Negative sessions value -5 | HTTP 422 VALIDATION_FAILED · detail record[0].sessions "cannot be negative." · audit run 4 FAILED | Rejected before any write; stored rows stay 30. Recovery: send a non-negative whole number |
| E-03 | STEP 8 | Empty records list `{"records":[]}` | HTTP 422 VALIDATION_FAILED · detail records "must contain at least one daily session object." · audit run 5 FAILED | Rejected before any write; stored rows stay 30. Recovery: send at least one daily record or `{}` for the sample window |
| E-04 | STEP 10 | Malformed JSON body | HTTP 400 INVALID_JSON · "Request body must be valid JSON." | Rejected at the JSON parser; no rows or audit runs written (runs stay 5). Recovery: send valid JSON |
| E-05 | STEP 11 | Request body 117 KB (limit 100 KB) | HTTP 413 PAYLOAD_TOO_LARGE · "Request body cannot exceed 100 KB." | Rejected before the refresh runs; no rows or audit runs written (runs stay 5); labels kept. Recovery: send a payload of 100 KB or less |
| E-06 | STEP 12 | Local PostgreSQL cluster stopped | HTTP 503 DATABASE_UNAVAILABLE · "The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable." · GET /api/health HTTP 503, status "degraded", database "down" | Refresh not applied; nothing written. Recovery: start PostgreSQL, confirm `GET /api/health` returns 200, then retry — the upsert verified in STEP 3 makes retry safe |

### 5.1 What worked and what failed

- **Worked as expected:** health check before and after; first refresh (30 inserted); repeat refresh (0 inserted, 30 updated, no duplicate dates); stored-sessions read; refresh-run history reads; all six error paths; the synthetic and pending-authorization labels on every success and error response; the secret-free transcript.
- **Failed unexpectedly:** nothing. No defect was found in the refresh route during this subtask, so no fix to Task 2 code or schema was required.
- **Environment note (not a product change):** the Task 2 helper `tests/helpers/testDb.js` ends the pg pool before stopping PostgreSQL, which produces a client-side "pool already ended" error rather than a real outage. This harness therefore has its own `startEphemeralDatabase()` that stops PostgreSQL while the pool stays open, so STEP 12 exercises the real database-unavailable path (HTTP 503 DATABASE_UNAVAILABLE).

---

## 6. Access Limits Recorded

| ID | Access limit | How it showed up in this test | Effect on the test |
|---|---|---|---|
| AL-01 | Live GA4 access is not approved or configured — `GA4_PROPERTY_ID`, `GA4_CLIENT_ID`, `GA4_CLIENT_SECRET`, `GA4_REFRESH_TOKEN` are NOT SET | Every response reports `liveIntegrationStatus: "PENDING_AUTHORIZATION"`; credential status printed as status labels only | Bundled synthetic GA4-style sample data used instead (label `SYNTHETIC DATASET.`); no live GA4 API called; live refresh remains to be tested (Section 7) |
| AL-02 | Refresh requires a reachable PostgreSQL database | PostgreSQL was stopped during STEP 12: POST returned HTTP 503 DATABASE_UNAVAILABLE and health returned HTTP 503 database "down" | The unavailable path is recorded; recovery retry after restart listed in Section 7 |
| AL-03 | Local test route only — no API authentication or rate limiting is implemented (Task 2 limitation) | All calls succeed on loopback with no credentials | Not a production-ready exposure; deployment controls listed in Section 7 |
| AL-04 | Triggered on request — no scheduler; refresh runs only when `POST /api/refresh/website-sessions` is called (Task 2 limitation) | Each refresh in this test was a direct HTTP call | Unattended/scheduled refresh listed in Section 7 |
| AL-05 | Synthetic data only — live GA4 data needs CWS approval and an authorized GA4 adapter before it can replace the sample source | Sample dataset is the only source wired to the route in this environment | No figure in this record is real CWS traffic; see the warning on page 1 |

**Access approvals.** Approved live GA4 access is requested through the mentor or programme staff, with process questions checked with the CWS Media contact where available. Until that approval exists, the sample data path documented here is the tested and correct way to run the refresh route.

---

## 7. What Still Needs Testing

Recorded as required by the parent task: if live access is unavailable, use the available sample data and clearly record what still needs testing.

| # | Not yet tested | Why not tested here | How to test when available |
|---|---|---|---|
| 1 | Live GA4 refresh with approved read access | Live GA4 access is not approved or configured (`PENDING_AUTHORIZATION`); no GA4 credentials exist and no live GA4 adapter is wired | Once CWS approves access: add the approved credentials to the gitignored `.env` only (never to code, screenshots, or documents), enable the authorized GA4 source, rerun the same 12 steps, and confirm the responses switch from `PENDING_AUTHORIZATION` to the live status |
| 2 | Unattended / scheduled refresh | No scheduler is implemented; refresh is triggered on request only (AL-04) | Add a scheduler or manual operational runbook, then verify a timed run appears in `GET /api/refresh/runs` |
| 3 | Authenticated and rate-limited deployment | The local Task 2 route has no API authentication or rate limiting (AL-03) | Add authentication and rate limits before any shared hosting, then re-test 401/403/429 behavior |
| 4 | Retry after a database restart | STEP 12 exercised the failure half (503) only; the restart-and-retry half was not part of the run | Start PostgreSQL, confirm `GET /api/health` returns 200, retry the refresh, and confirm the upsert result matches STEP 3 |
| 5 | 500 REFRESH_FAILED and 404 NOT_FOUND error paths | Documented in the Task 2 contract but not induced in this run | Force an unexpected database error and an unknown API path, and confirm the codes and labels match the contract |
| 6 | Task 3 manual upload route end-to-end | Out of scope for Subtask 1 | Task 5 Subtask 2 |
| 7 | Non-programmer handover guide and teammate trial | Out of scope for Subtask 1 | Task 5 Subtasks 3–4, using this record as tested input |

---

## 8. Secrets Excluded from the Record

The subtask says: **do not include secrets in the record**. The record, code, transcript, and screenshots were built to satisfy that literally.

| Secret-hygiene control | How it was implemented |
|---|---|
| Database password | Generated fresh in memory for each run (`crypto.randomBytes(24).toString('hex')`) for the throwaway local PostgreSQL cluster; never printed, logged, or written to disk |
| Connection URI | Built in memory only and passed to the pg pool; never printed or written; the transcript never contains a database URI |
| Database host:port | Treated as a runtime secret during the scan; never printed (the transcript only shows the API loopback origin, which is ephemeral) |
| Credential status | Printed as status labels only (`CONFIGURED` for the throwaway test database; `NOT SET` for the four GA4 variables) via the Task 2 `summarizeCredentials` helper |
| Pattern scan of the record | Scans the complete transcript for Google API keys, OAuth tokens, private key blocks, GitHub tokens, AWS access keys, bearer tokens, database connection URIs with an embedded password, direct occurrence of the runtime password and host:port, and assigned secret literals — **Matches found: 0** |
| Scanner controls in tests | The automated tests prove the scanner flags a runtime-built connection string, a runtime-built Google-key-shaped string, and a runtime secret value, while not flagging status labels or placeholders |
| Error responses | Every error response was checked to contain only status labels and a safe message; no connection details, stack traces, or credentials |
| Screenshots | Captured from the console served by the harness; show only the API URL, status, and labelled JSON; no `.env`, credential, or personal data visible |
| Donor personal data | Not involved — website sessions are aggregate daily counts; no donor, subscriber, or personal record is read, shown, or uploaded |

---

## 9. Browser Screenshots

Six real screenshots of the Task 2 **Automatic Source Refresh Test Console** were captured in Chrome (Playwright channel `chrome`, headless, viewport 1440×1024) from a fresh app instance and fresh database, following the same flow as the transcript. Captured on 2026-12-24 between 14:36:52 and 14:36:53 UTC (20:06 IST). The console shows `DATA MODE: SYNTHETIC` and `GA4 LIVE: PENDING AUTHORIZATION` pills on every screen.

| # | File (in `docs/screenshots/`) | What it shows | Console status |
|---|---|---|---|
| 1 | `01-refresh-route-console-banner.png` | Console before any action: synthetic data pills and action panel | ready |
| 2 | `02-refresh-route-first-refresh-200.png` | First refresh (Run refresh 30 days): SUCCESS, 30 received, 30 inserted, 0 updated, run 1 | 200 |
| 3 | `03-refresh-route-repeated-refresh-200.png` | Repeated refresh (upsert test): SUCCESS, 0 inserted, 30 updated, run 2 | 200 |
| 4 | `04-refresh-route-invalid-date-422.png` | Invalid date payload (2026-02-30): VALIDATION_FAILED with reportingDate detail | 422 |
| 5 | `05-refresh-route-run-history.png` | Load refresh runs: 2 SUCCESS runs and 1 FAILED VALIDATION_FAILED audit run | 200 |
| 6 | `06-refresh-route-database-unavailable-503.png` | Refresh after PostgreSQL stopped: DATABASE_UNAVAILABLE, labels preserved | 503 |

### Screenshot gallery

![Screenshot 01 — console banner with synthetic data and GA4 pending authorization pills](screenshots/01-refresh-route-console-banner.png)

![Screenshot 02 — first refresh returns HTTP 200 SUCCESS with 30 inserted and run 1](screenshots/02-refresh-route-first-refresh-200.png)

![Screenshot 03 — repeated refresh returns HTTP 200 SUCCESS with 0 inserted and 30 updated, run 2](screenshots/03-refresh-route-repeated-refresh-200.png)

![Screenshot 04 — invalid date payload returns HTTP 422 VALIDATION_FAILED with reportingDate detail](screenshots/04-refresh-route-invalid-date-422.png)

![Screenshot 05 — refresh run history shows two SUCCESS runs and one FAILED VALIDATION_FAILED run](screenshots/05-refresh-route-run-history.png)

![Screenshot 06 — refresh after database stopped returns HTTP 503 DATABASE_UNAVAILABLE with labels preserved](screenshots/06-refresh-route-database-unavailable-503.png)

---

## 10. Automated Tests and Repeatable Evidence

### 10.1 Test summary

`coding/refresh-route-test.test.js` uses the Node.js built-in test runner (`node --test`) and passes **6/6**:

| Test | What it proves |
|---|---|
| secret scanner flags a connection string built at runtime | Positive control for the connection-URI pattern (probe built by string concatenation) |
| secret scanner flags an API key shaped like a Google key | Positive control for the Google API key pattern |
| secret scanner flags a runtime secret value and ignores clean text | Positive control for runtime-secret matching and negative control for clean text |
| secret scanner does not flag status labels or placeholders | Negative control: `NOT SET`, `PENDING_AUTHORIZATION`, `SYNTHETIC DATASET.`, `CONFIGURED` do not trigger |
| automated refresh route test passes every step against the Task 2 API with sample data | Live re-run: 12/12 steps, 18/18 checks, all error codes and labels present |
| captured evidence file exists and records steps, results, errors, access limits, and no secrets | Asserts the captured transcript has 12 expected and 12 actual results, the error and access-limit registers, 0 secret matches, 18/18 checks, no FAIL step, and no stale or secret-shaped text |

### 10.2 Evidence commands

| Command (from `coding/`) | What it does | Output |
|---|---|---|
| `npm run evidence` | Runs the 12-step refresh route test (real Task 2 app + throwaway PostgreSQL) and writes the transcript | `coding/refresh-route-test-evidence.txt` (495 lines, 18/18 checks) |
| `npm test` | Runs the six automated tests | 6/6 pass |
| `npm run screenshots` | Drives the Task 2 console in Chrome and captures six screenshots | `docs/screenshots/01–06`, `docs/screenshots/README.md`, `coding/refresh-route-screenshot-log.json` |
| `npm run verify` | Runs evidence, then tests, then screenshots in order | Full verification of this deliverable |
| `python build-docx.py` | Rebuilds the Word version of this report from the Markdown | `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx` |

Prerequisites: Node.js 20 or newer (verified on v24.16.0); the sibling Task 2 folder `M2/TASK_2/Task-2-Automatic-Source` present with its dependencies installed (it provides `embedded-postgres`, `pg`, and `playwright`); Chrome installed for the screenshots; Python with python-docx for the Word rebuild. No `.env` file and no credentials are needed to run this test — the harness starts its own throwaway database and generates its password in memory.

---

## 11. Changes Made in This Subtask

### 11.1 Files added

| Path (relative to `M2/TASK_5/Task-5-Testing-and-Handover/`) | Purpose |
|---|---|
| `coding/refresh-route-test.js` | The 12-step refresh route test harness (ephemeral PostgreSQL, real Task 2 app, expected vs actual checks, secret scanner) |
| `coding/run-refresh-route-evidence.js` | Runs the harness and writes `refresh-route-test-evidence.txt` (non-zero exit on failure) |
| `coding/refresh-route-test.test.js` | Six automated tests (secret scanner controls, live harness run, evidence assertions) |
| `coding/capture-refresh-route-screenshots.js` | Chrome screenshot capture of the Task 2 console plus capture log and screenshots README |
| `coding/build-docx.py` | Builds the Word version of this report from the Markdown source |
| `coding/package.json` | Scripts `test`, `evidence`, `screenshots`, `verify` |
| `coding/README.md` | How a teammate runs and checks the test |
| `coding/refresh-route-test-evidence.txt` | Captured transcript of the 12 steps, 6 errors, 5 access limits, secret scan, and 18/18 checks |
| `coding/refresh-route-screenshot-log.json` | Capture log for the six screenshots (file, title, console status, snippet, time) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` | This report (Markdown) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx` | This report (Word) |
| `docs/screenshots/README.md` plus six PNG files | Screenshot manifest and the six Chrome captures |
| `README.md` (task folder root) | Short orientation for the Task 5 Subtask 1 deliverable |

### 11.2 Deliberately unchanged

- Task 2 backend routes, controller, services, validators, schema, dataset, and console — the system under test was used as-is and no fix was needed.
- Task 2 tests and scripts, and the Task 3 and Task 4 deliverables — untouched.
- No credential was added to any `.env`, code file, screenshot, or document.

---

## 12. Done-When Traceability

**Done when:** *A teammate can check the refresh test steps and see the result and any failure recorded.*

| Done-when phrase | Where a teammate can check it | Evidence |
|---|---|---|
| A teammate can check the refresh test steps | Section 4.1 step map and Section 4.2 step-by-step record (request, expected result, actual result for all 12 steps); Appendix A transcript; `coding/README.md`; reproduce with `npm run evidence` | `coding/refresh-route-test-evidence.txt` lines 26–434; RT-EV-18 |
| …and see the result | Per-step result column (12/12 PASS), 18/18 checks list, summary tables in Sections 1.1 and 4.1, transcript footer "Result: 18/18 checks passed. Steps passed: 12/12." | RT-EV-01 to RT-EV-18; screenshots 02, 03, 05 |
| …and see any failure recorded | Section 5 error register E-01 to E-06 (input, response, data-safety outcome, recovery) and Section 6 access limits AL-01 to AL-05; transcript "Errors recorded" and "Access limits recorded" sections; screenshots 04 (422) and 06 (503) | RT-EV-09 to RT-EV-15; transcript lines 436–449 |
| No secrets in the record | Section 8; transcript secret scan "Matches found: 0"; scanner positive/negative controls in the tests | RT-EV-16, RT-EV-17; automated tests 1–4 |

---

## 13. Rubric Alignment — Testing and Handover (20)

| Rubric expectation | How this subtask addresses it | Evidence |
|---|---|---|
| Test the automated refresh route start to finish | Real Task 2 app exercised across health, first refresh, repeat refresh, both read routes, six error paths, and a stopped database in one ordered 12-step run | Section 4; 18/18 checks |
| Use approved access or sample data, and clearly record what still needs testing | Approved live GA4 access does not exist; bundled sample data used with visible labels; Section 7 lists seven remaining test items with how to test each | Sections 3.3, 6, 7; AL-01; transcript header |
| Record what worked, what failed, and any limits | What worked / what failed in Section 5.1; six errors recorded with recovery; five access limits recorded | Sections 5, 6; E-01 to E-06; AL-01 to AL-05 |
| Do not put credentials or donor personal data in code, screenshots, or shared documents | Runtime password and URI never printed; status labels only; full-record scan 0 matches; screenshots show no credentials; aggregate counts only, no personal data | Section 8; RT-EV-16, RT-EV-17; scanner tests |
| Teammate-checkable record that supports the handover guide and trial | Numbered steps with expected vs actual, PASS/FAIL per step, captured responses, screenshots, automated tests, and copy-paste commands; `coding/README.md` orients a non-author | Sections 4, 9, 10, Appendices A–C |

---

## 14. Remaining Limitations and Boundaries

- **Sample data only.** All figures come from the bundled synthetic GA4-style dataset and are labelled `SYNTHETIC DATASET.`; nothing here is live CWS website traffic.
- **Ephemeral test database.** The PostgreSQL cluster and its random password exist only for the duration of a run; the transcript shows an ephemeral API loopback origin and database state that cannot be reopened later. Re-running `npm run evidence` recreates the same state.
- **Manual trigger only.** A refresh happened only when the test called `POST /api/refresh/website-sessions`.
- **Local route only.** No authentication or rate limiting is implemented in the Task 2 route.
- **Scope.** This report covers Task 5 Subtask 1 (the automated refresh route) only; the manual upload route, workflow issue fixes, and handover guide are the remaining Task 5 subtasks.
- **Document versions.** Markdown is the source of truth; the Word file is generated from it with `coding/build-docx.py`.

---

## 15. Maintenance and Next Steps

| Next step | Owner / context | Trigger |
|---|---|---|
| Re-run `npm run verify` in `coding/` after any Task 2 refresh route change and refresh this report if any result changes | Task 5 / Task 2 maintainers | Any change to `backend/src/` routes, validators, or schema in Task 2 |
| Request GA4 read access via the mentor or programme staff (process questions via the CWS Media contact where available); when approved, add the live-source test and update Section 7 | Task 5 with CWS | CWS approval of GA4 access |
| Use this record (steps, errors, access limits, reproduction commands) as the tested input for the non-programmer handover guide and the teammate trial | Task 5 Subtasks 3–4 | Starting Subtask 3 |
| Test the Task 3 manual upload route end-to-end in the same style | Task 5 Subtask 2 | Starting Subtask 2 |

---

## 16. Conclusion

The automated refresh route was run end-to-end with the bundled sample data because approved live GA4 access is not available. Twelve numbered steps were executed against the real Task 2 Express app and a fresh PostgreSQL 18 database, and **all 12 matched their expected result**: the first refresh inserted 30 labelled daily rows for 2026-11-13 to 2026-12-12, the repeat refresh updated all 30 without creating duplicates, both read routes returned the labelled data, and six error paths returned the documented status and error code (422 × 3, 400, 413, 503) without corrupting the stored rows. Five access limits are recorded and the seven remaining test items are listed. The complete record was scanned for secrets with **0 matches**. A teammate can follow the steps, the expected-versus-actual record, the error register, the screenshots, and the reproduction commands in this report and in `coding/README.md` to confirm the result and every failure recorded.

---

## 17. References

| Reference | Location |
|---|---|
| Task 2 Automatic Source Refresh — route, contract, console, sample dataset, limitations | `Milestone-2/Task-2-Automatic-Source/README.md`; `backend/src/app.js`; `backend/src/services/refreshService.js`; `backend/src/validators/sessionsValidator.js`; `data/synthetic-ga4-website-sessions.json` |
| Task 2 captured evidence (route and data-safety evidence) | `Milestone-2/Task-2-Automatic-Source/docs/subtask-4-evidence.txt` |
| Task 5 Subtask 1 test harness and transcript | `coding/refresh-route-test.js`; `coding/refresh-route-test-evidence.txt` |
| Screenshot capture and manifest | `coding/capture-refresh-route-screenshots.js`; `coding/refresh-route-screenshot-log.json`; `docs/screenshots/README.md` |
| Task 4 Subtask 5 report (format reference) | `Milestone-2/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_5.md` |
| Parent task and rubric | Task 5 (TS2561) — Test the workflow and write handover instructions · rubric: Testing and handover (20) |

---

## 18. Appendix A — Captured Refresh Route Test Evidence (18/18)

Verbatim excerpts from `coding/refresh-route-test-evidence.txt` (run of 2026-12-24, Node v24.16.0): the header and access/sample-data block, the step results, the errors recorded, the access limits recorded, the secrets check, and the checks list. The complete 495-line transcript — including the full JSON response for every step — is in `coding/refresh-route-test-evidence.txt`.

```text
=== CWS ASIP — Milestone 2 Task 5 Subtask 1 — Automated Refresh Route Test ===
Task reference: TS2562 — Subtask 1: Test the automated refresh route
Parent task: TS2561 — Task 5: Test the workflow and write handover instructions
Rubric: Testing and handover (20)
Command: npm run evidence
Started: 2026-12-24T14:40:29.951Z
Node version: v24.16.0
Done when: A teammate can check the refresh test steps and see the result and any failure recorded.

--- Access, sample data, and test environment ---
API under test: Task 2 automatic refresh API at http://127.0.0.1:61529 (started for this run)
Live GA4 access: NOT APPROVED OR CONFIGURED — every response reports liveIntegrationStatus PENDING_AUTHORIZATION
Data source used for this test: SAMPLE DATA — bundled synthetic GA4-style dataset (SYNTHETIC DATASET.)
Sample dataset: data/synthetic-ga4-website-sessions.json · 60 daily records · 2026-10-14 to 2026-12-12 · dataset generated 2026-12-13T00:00:00.000Z
Default refresh window used by body {}: latest 30 records (2026-11-13 to 2026-12-12)
Database for this test: temporary local PostgreSQL 18 cluster (ephemeral); no external or CWS database is used
Credential status (status labels only; credential values are never printed):
  DATABASE_URL       CONFIGURED   required=yes  PostgreSQL connection string required by the refresh workflow
  GA4_PROPERTY_ID    NOT SET      required=no  Future authorized GA4 integration only; pending CWS authorization
  GA4_CLIENT_ID      NOT SET      required=no  Future authorized GA4 OAuth only; pending CWS authorization
  GA4_CLIENT_SECRET  NOT SET      required=no  Future authorized GA4 OAuth only; pending CWS authorization
  GA4_REFRESH_TOKEN  NOT SET      required=no  Future authorized GA4 OAuth only; pending CWS authorization
Note: the CONFIGURED database entry is the runtime-generated throwaway test cluster; its connection string is held in memory only.
Access limit recorded: live GA4 access is not approved or configured, so this test runs on sample data only.

--- Step results (expected vs actual) ---
STEP    Result  What was tested
STEP 1  PASS    Check API and database health before refresh
STEP 2  PASS    First automated refresh with sample data
STEP 3  PASS    Repeated automated refresh (upsert, no duplicate dates)
STEP 4  PASS    Read stored website sessions through the API
STEP 5  PASS    Read refresh run history after the two successful refreshes
STEP 6  PASS    Error test — invalid calendar date
STEP 7  PASS    Error test — negative sessions value
STEP 8  PASS    Error test — empty records list
STEP 9  PASS    Read refresh run history after the three validation errors
STEP 10 PASS    Error test — malformed JSON body
STEP 11 PASS    Error test — request body larger than 100 KB
STEP 12 PASS    Error and access limit — local PostgreSQL cluster stopped

--- Errors recorded ---
E-01  STEP 6   Invalid calendar date "2026-02-30"      HTTP 422 VALIDATION_FAILED · rejected before any write · FAILED audit run recorded · recovery: correct the date and resend
E-02  STEP 7   Negative sessions value -5              HTTP 422 VALIDATION_FAILED · rejected before any write · FAILED audit run recorded · recovery: send a non-negative whole number
E-03  STEP 8   Empty records list                      HTTP 422 VALIDATION_FAILED · rejected before any write · FAILED audit run recorded · recovery: send at least one daily record or {} for the sample window
E-04  STEP 10  Malformed JSON body                     HTTP 400 INVALID_JSON · rejected at the JSON parser · no rows or audit runs written · recovery: send valid JSON
E-05  STEP 11  Request body larger than 100 KB         HTTP 413 PAYLOAD_TOO_LARGE · rejected before the refresh runs · no rows or audit runs written · recovery: send a payload of 100 KB or less
E-06  STEP 12  Local PostgreSQL cluster stopped        HTTP 503 DATABASE_UNAVAILABLE · refresh not applied · health reports database down · recovery: start PostgreSQL, confirm GET /api/health returns 200, retry (upsert makes retry safe)

--- Access limits recorded ---
AL-01  Live GA4 access is not approved or configured — GA4_PROPERTY_ID, GA4_CLIENT_ID, GA4_CLIENT_SECRET, and GA4_REFRESH_TOKEN are NOT SET; every response reports liveIntegrationStatus PENDING_AUTHORIZATION; sample data (bundled synthetic GA4-style dataset, label SYNTHETIC DATASET.) is used instead; no live GA4 API is called
AL-02  Refresh requires a reachable PostgreSQL database — when the database is stopped the route returns HTTP 503 DATABASE_UNAVAILABLE and writes nothing (STEP 12)
AL-03  Local test route only — no API authentication or rate limiting is implemented (Task 2 limitation)
AL-04  Triggered on request — no scheduler; the refresh runs when POST /api/refresh/website-sessions is called (Task 2 limitation)
AL-05  Synthetic data only — live GA4 data needs CWS approval and an authorized GA4 adapter before it can replace the sample source

--- Secrets in this record ---
Scanned the complete record for: the runtime-generated test database password, any database connection URI with an
embedded password, the test database host:port, API key / OAuth token / private key / GitHub token / AWS key patterns,
bearer tokens, and assigned secret literals.
Matches found: 0
Result: PASS — the record contains no secrets.

--- Checks ---
PASS  RT-EV-01 Health check before refresh returned HTTP 200 with database up and synthetic label
PASS  RT-EV-02 First refresh returned HTTP 200 SUCCESS with 30 received, 30 inserted, 0 updated, 0 rejected, 30 stored
PASS  RT-EV-03 First refresh stayed labelled SYNTHETIC DATASET. / SYNTHETIC / PENDING_AUTHORIZATION with inputMode SYNTHETIC_DATASET
PASS  RT-EV-04 First refresh saved 30 rows for 30 distinct dates, all synthetic and labelled, linked to refresh run 1
PASS  RT-EV-05 Repeated refresh returned HTTP 200 SUCCESS with 0 inserted, 30 updated, 30 total stored, run 2
PASS  RT-EV-06 Repeated refresh kept 30 rows for 30 distinct dates (no duplicates) and linked them to refresh run 2
PASS  RT-EV-07 Stored sessions read API returned 3 labelled daily rows with refreshedAt timestamps
PASS  RT-EV-08 Refresh runs API listed both SUCCESS runs with insert and update counts
PASS  RT-EV-09 Invalid date returned HTTP 422 VALIDATION_FAILED, wrote no session rows, and recorded a FAILED audit run
PASS  RT-EV-10 Negative sessions returned HTTP 422 VALIDATION_FAILED, wrote no session rows, and recorded a FAILED audit run
PASS  RT-EV-11 Empty records returned HTTP 422 VALIDATION_FAILED, wrote no session rows, and recorded a FAILED audit run
PASS  RT-EV-12 Run history recorded 2 SUCCESS and 3 FAILED/VALIDATION_FAILED runs with no lost session rows
PASS  RT-EV-13 Malformed JSON returned HTTP 400 INVALID_JSON without touching stored rows or audit runs
PASS  RT-EV-14 Oversized payload returned HTTP 413 PAYLOAD_TOO_LARGE without touching stored rows or audit runs
PASS  RT-EV-15 Stopped database returned HTTP 503 DATABASE_UNAVAILABLE and health reported HTTP 503 database down
PASS  RT-EV-16 No recorded response exposes the test database password, connection string, or host:port
PASS  RT-EV-17 Full record secret scan found 0 matches (no password, connection string, token, or key)
PASS  RT-EV-18 All steps recorded an expected result and an actual result, with errors and access limits listed

Result: 18/18 checks passed.
Steps passed: 12/12.
Finished: 2026-12-24T14:40:33.039Z
```

---

## 19. Appendix B — Captured Response Excerpts

Verbatim JSON from the captured transcript.

**STEP 2 — first automated refresh, HTTP 200 (`POST /api/refresh/website-sessions`, body `{}`):**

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
  "refreshTimestamp": "2026-12-24T14:40:32.733Z",
  "inputMode": "SYNTHETIC_DATASET",
  "dateRange": { "from": "2026-11-13", "to": "2026-12-12" },
  "summary": { "received": 30, "inserted": 30, "updated": 0, "rejected": 0, "totalStoredRecords": 30 },
  "durationMs": 13
}
```

**STEP 6 — invalid calendar date, HTTP 422:**

```json
{
  "sourceSystem": "GA4",
  "metric": "website_sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The refresh payload failed validation. No records were saved.",
    "details": [
      { "index": 0, "field": "reportingDate", "message": "must be a real calendar date in YYYY-MM-DD format (for example 2026-12-01)." }
    ]
  }
}
```

**STEP 11 — request body larger than 100 KB, HTTP 413:**

```json
{
  "sourceSystem": "GA4",
  "metric": "website_sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "Request body cannot exceed 100 KB."
  }
}
```

**STEP 12 — database stopped, HTTP 503:**

```json
{
  "sourceSystem": "GA4",
  "metric": "website_sessions",
  "dataMode": "SYNTHETIC",
  "sourceLabel": "SYNTHETIC DATASET.",
  "liveIntegrationStatus": "PENDING_AUTHORIZATION",
  "error": {
    "code": "DATABASE_UNAVAILABLE",
    "message": "The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable."
  }
}
```

---

## 20. Appendix C — Reproduce and Inspect Commands

```bash
# from M2/TASK_5/Task-5-Testing-and-Handover/coding
cd M2/TASK_5/Task-5-Testing-and-Handover/coding

npm run evidence      # 12-step refresh route test -> refresh-route-test-evidence.txt
npm test              # 6 automated tests (secret scanner controls, live run, evidence assertions)
npm run screenshots   # 6 Chrome screenshots -> docs/screenshots/ + capture log
npm run verify        # evidence, then tests, then screenshots
python build-docx.py  # rebuild docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx from the Markdown
```

Prerequisite: the sibling Task 2 folder `M2/TASK_2/Task-2-Automatic-Source` with its dependencies installed (Node.js modules `embedded-postgres`, `pg`, `playwright`). The harness starts its own throwaway PostgreSQL cluster; no `.env` or credential is needed.

**Optional manual check in the Task 2 console:** in `M2/TASK_2/Task-2-Automatic-Source`, with its own local PostgreSQL running (`npm run postgres:local`, then `npm run db:init`, then `npm start`), open `http://localhost:4000` and click "Run refresh (30 days)", then "Run refresh again (upsert test)", then "Load refresh runs". The console shows the same responses as screenshots 02, 03, and 05. The Task 2 `.env` file is gitignored and must never be shared, committed, or captured.
