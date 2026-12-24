# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Test the Manual Upload Route

**Milestone 2 — Task 5 — Subtask 2**

**Manual Upload Route Tested with Sample Data · 15 Steps Recorded · 21/21 Checks Passed · 7 Validation Failures and 6 Access Limits Recorded · 0 Secrets or Personal Values in the Record**

**Document version 1.0 · 24 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 5 — Test the workflow and write handover instructions |
| Subtask | Subtask 2 — Test the manual upload route |
| Task reference / rubric | TS2563 (subtask) · TS2561 (parent Task 5) · rubric: Testing and handover (20) — the subtask uses its parent task rubric |
| Route under test | Task 3 Manual Import route: `POST /api/manual-imports/flodesk-email-open-rate` and its read, history, sample, health and dashboard routes (`GET /api/manual-imports/flodesk-email-open-rate/records`, `GET /api/manual-imports`, `GET /api/samples/flodesk-email-open-rate`, `GET /api/health`, `GET /api/dashboard/email-open-rate`), plus the console at `/` and the dashboard view at `/dashboard` |
| Subtask assignee | Omkar |
| Document version | 1.0 |
| Date | 24 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Task 3 Manual Import app (`Milestone-2/Task-3-Manual-Import/coding`); `coding/manual-upload-test.js`; captured transcript `coding/manual-upload-test-evidence.txt`; real Chrome console screenshots `docs/screenshots/subtask-2/01–07`; capture log `coding/manual-upload-screenshot-log.json` |
| Data source used | **Sample data only** — bundled **SIMULATED** Flodesk Email Open Rate CSV (`samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`, 5 fictional campaign rows, reporting month 2026-11), plus altered copies for the failure tests (missing column, changed column, extra column, invalid date, inconsistent open rate, personal-data column) and one 300 KiB oversized body |
| Data labels | `MANUAL` · `MANUAL_UPLOAD` · `MANUAL IMPORT` · `SIMULATED` · `NOT_CONNECTED` (live Flodesk) |
| Primary evidence | `coding/manual-upload-test-evidence.txt` — **15/15 steps**, **21/21 checks** passed; **7/7** automated tests; **7** real Chrome screenshots |
| Result | **PASS — 15/15 manual upload route test steps matched their expected result. One valid upload was accepted (5 rows inserted, batch MIMP-0001) and a repeat upload updated the same 5 rows without duplicates (batch MIMP-0002). Six validation failures returned HTTP 422 with a named error code and a `Fix:` hint for the user (missing column, changed column, unexpected column, invalid send date, rate mismatch, personal-data column) and one oversized body returned HTTP 413. The 5 stored rows and the dashboard value (39.82% MATCH) were unchanged after every rejected upload. Six access limits were recorded. The sensitive-data scan of the complete record found 0 matches.** No defect was found in the manual upload route and no Task 3 code change was required |

> **SIMULATED SAMPLE ONLY — MANUAL IMPORT ROUTE — LIVE FLODESK NOT CONNECTED.** This record tests the Task 3 manual upload route end-to-end using the bundled **SIMULATED** Flodesk Email Open Rate sample and altered copies of it, because no live Flodesk connection, credential, or CWS approval exists or is claimed (`liveConnectionStatus: "NOT_CONNECTED"` on every response). No figure here is real CWS Flodesk data. No credential, API key, token, or donor/subscriber personal value appears in this document, the code, the transcript, or the screenshots; the personal-data test uses a synthetic subscriber column and the value is never printed.

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Done-When Requirement
3. Test Approach, Environment, and Access
4. Test Steps — Expected vs Actual Results
5. Validation Failures Recorded
6. How the User Is Told What to Do Next
7. Access Limits Recorded
8. What Still Needs Testing
9. Secrets and Personal Data Excluded from the Record
10. Browser Screenshots
11. Automated Tests and Repeatable Evidence
12. Changes Made in This Subtask
13. Done-When Traceability
14. Rubric Alignment — Testing and Handover (20)
15. Remaining Limitations and Boundaries
16. Maintenance and Next Steps
17. Conclusion
18. References
19. Appendix A — Captured Manual Upload Route Test Evidence (21/21)
20. Appendix B — Captured Response Excerpts
21. Appendix C — Reproduce and Inspect Commands

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes. Task 3 built the **manual upload route** that accepts a Flodesk Email Open Rate campaign CSV through a local console, validates it against an eight-column template, upserts the accepted rows into an in-memory store labelled `MANUAL` and `SIMULATED`, records every attempt in an import history, and feeds a dashboard verification view. Task 5 now tests that route end-to-end and records the outcome — for a valid upload and for files the import checks should catch — together with how the user is told what to do next.

| Milestone 2 deliverable | Output used or extended by this subtask |
|---|---|
| **Task 3 — Manual Import** | The zero-dependency Node app under test: `manual-upload-server.js`, `validate-flodesk-email-open-rate.js`, `manual-import-store.js`, console `public/index.html`, dashboard `public/dashboard.html`, the bundled **SIMULATED** sample `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`, and the altered test files in `test-files/` |
| **Task 2 — Automatic Source** | Supplies the Playwright dependency used for the browser captures; the refresh route itself is the subject of Subtask 1 and is not re-tested here |
| **Task 5 Subtask 1 — Test the automated refresh route** | Completed separately: 12 steps, 18/18 checks, 6 screenshots, 6 errors, 5 access limits. This subtask follows the same test-record method |
| **Task 5 Subtask 2 — Test the manual upload route (this deliverable)** | Starts the real Task 3 app on a fresh in-memory store, runs 15 numbered manual upload route steps with the **SIMULATED** sample and altered copies, records expected and actual results, 7 validation failures, how the user is told what to do next, and 6 access limits, proves the record contains no secrets or personal values, and captures 7 console screenshots |
| **Task 5 Subtasks 3–4 — Workflow issues and handover guide** | Will use this record (steps, failures, user messages, access limits, reproduction commands) as the tested source for the non-programmer handover instructions and the teammate trial |

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Manual upload route exercised end-to-end | **COMPLETE** — 15 numbered steps run against the real Task 3 server with a fresh in-memory store |
| Access used | **SAMPLE DATA** — bundled **SIMULATED** Flodesk Email Open Rate sample plus altered copies; live Flodesk **NOT CONNECTED** (no credential, API call, or approval) |
| Steps recorded with expected and actual result | **15/15 PASS** |
| Evidence checks | **21/21 PASS** — `coding/manual-upload-test-evidence.txt` (MU-EV-01 to MU-EV-21) |
| Valid upload result | **ACCEPTED** — MIMP-0001: 5 received, 5 inserted, 0 updated, 5 stored; repeat upload MIMP-0002: 0 inserted, 5 updated, still 5 stored (no duplicates) |
| Validation failures recorded | **7** — V-01 to V-07: HTTP 422 × 6 (`MISSING_COLUMN`, changed column, `UNEXPECTED_COLUMN`, `INVALID_SEND_DATE`, `RATE_MISMATCH`, `PERSONAL_DATA_COLUMN`) and HTTP 413 × 1 (`PAYLOAD_TOO_LARGE`); every 422 carried a `Fix:` hint |
| Access limits recorded | **6** — AL-01 to AL-06 |
| Secrets and personal values in the record | **0 matches** — email-address values, key/token patterns, assigned secret literals, and the runtime personal-fixture value all scanned |
| Automated tests | **7/7 PASS** — `coding/manual-upload-test.test.js` |
| Browser screenshots | **7** real Chrome captures — `docs/screenshots/subtask-2/01–07` |
| What still needs testing | Live Flodesk export upload, an approved `MANUAL_EXPORT` file, persistent storage, auth/rate limiting, boundary upload sizes, Subtasks 3–4 (Section 8) |
| Fixes required to the manual upload route | **None** — no unexpected failure; no route defect found |

---

## 2. Subtask Objective and Done-When Requirement

### 2.1 Requirement

> **Test the manual upload route.**
>
> Use a sample or export file to test a valid upload and a case the import checks should catch, such as a missing or changed column. Record the outcome and how the user is told what to do next.
>
> **Done when:** A teammate can check a successful upload test and at least one validation or changed-column test, with results recorded.
>
> **Rubric:** Testing and handover (20) — this subtask uses its parent task rubric (TS2561).

### 2.2 Requirement checklist

| Requirement clause | Where satisfied | Evidence |
|---|---|---|
| Use a sample or export file | The bundled **SIMULATED** Flodesk Email Open Rate sample was used as the valid file; no approved real CWS export exists, so the export-file path is recorded as a remaining test item (AL-06, Section 8) | Section 3.2 and Section 4 (STEP 2, STEP 3); transcript header |
| Test a valid upload | STEP 3 uploaded the sample: HTTP 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 5 stored; STEP 4 read the 5 stored rows; STEP 5 repeated the upload and updated the same 5 rows (MIMP-0002, 0 inserted, 5 updated); STEP 6 read the history | Section 4 (STEP 3–6); MU-EV-03 to MU-EV-07; screenshot 02 |
| Test a case the import checks should catch, such as a missing or changed column | STEP 7 removed `data_label` (missing column); STEP 8 renamed `reported_open_rate_pct` to `open_rate_pct` (changed column); STEP 9 added `internal_note`; STEP 10 invalid `send_date`; STEP 11 rate mismatch; STEP 12 personal-data column; STEP 13 oversized body | Section 4 (STEP 7–13); Section 5 (V-01 to V-07); MU-EV-08 to MU-EV-14; screenshots 03–06 |
| Record the outcome | Every step records Request, Expected result, Actual result, and Step result PASS/FAIL; the run has 21 checks and a summary of expected vs actual | Section 4; Appendix A; `coding/manual-upload-test-evidence.txt` |
| Record how the user is told what to do next | Every step records `User is told` and `Next step`; every validation error detail carries a non-empty `Fix:` hint; the console messages and API error shape are mapped in Section 6 | Section 6 (U-01 to U-04, fix-hint table); MU-EV-17, MU-EV-18; screenshots 02–06 |
| No secrets or donor personal data in code, screenshots, or shared documents | Only status labels and column names are printed; the personal-data fixture value is never printed or echoed; the full-record scan found 0 matches; screenshots are guarded at capture time | Section 9; MU-EV-13, MU-EV-19; scanner tests |
| A teammate can check a successful upload test and at least one validation or changed-column test, with results recorded | Steps, expected vs actual, PASS/FAIL per step, failure register, user-message map, screenshots, automated tests, and copy-paste commands are in this report and `coding/README.md` | Sections 4–6, 10, 11, 13, Appendices A–C |

---

## 3. Test Approach, Environment, and Access

### 3.1 Approach

The test is a black-box HTTP and browser exercise of the real Task 3 application:

- `coding/manual-upload-test.js` requires the Task 3 `manual-upload-server.js` and `manual-import-store.js` from the sibling `Task-3-Manual-Import` folder, starts the real server on `127.0.0.1` with an ephemeral port and a fresh `createManualImportStore()`, and calls the routes over HTTP in 15 numbered steps.
- Because one server and one store are used for the whole run, state is observable across steps: the valid upload stores 5 rows, the repeat upload updates the same rows, each rejected upload leaves the stored rows unchanged, and the history and dashboard views reflect every attempt.
- Each step compares the HTTP status, key response fields (labels, batch ID, summary counts, error code, `fix`, privacy counters), and the stored record count against a written **expected result**, then records the **actual result**, what **the user is told**, and the **next step** verbatim, followed by the captured JSON response.
- The run ends with a register of validation failures (V-01 to V-07), a register of how the user is told what to do next (U-01 to U-04), a register of access limits (AL-01 to AL-06), a step-results table, a sensitive-data scan of the complete record, and a 21-item check list. The transcript is written to `coding/manual-upload-test-evidence.txt` (1993 lines, including every captured JSON response).
- A second script (`coding/capture-manual-upload-screenshots.js`) starts a fresh Task 3 server and drives the console (`/`) and dashboard view (`/dashboard`) in real Chrome (Playwright, channel `chrome`, headless, 1440×1024), capturing 7 screenshots of the banner, the accepted valid upload, the missing-column, changed-column, rate-mismatch and personal-data rejections (each showing the error list and its `Fix:` hints, the unchanged records and the history), and the dashboard after the rejected uploads.
- A third file (`coding/manual-upload-test.test.js`) holds seven automated tests: positive and negative controls for the sensitive-data scanner, a unit test for the rejection-message builder, a live re-run of the whole 15-step test, and assertions on the captured evidence file.
- The changed-column fixture (`coding/fixtures/changed-column-open-rate.csv`) is a copy of the Task 3 **SIMULATED** sample with the header column `reported_open_rate_pct` renamed to `open_rate_pct`; the other altered files are the Task 3 `test-files/` copies of the same sample.

### 3.2 Test environment

| Item | Value used in this test |
|---|---|
| App under test | Task 3 Manual Import app, started for each run on an ephemeral loopback port (for example `http://127.0.0.1:63083` in the captured transcript and `http://127.0.0.1:56617` in the screenshot run; the port changes every run) |
| Routes called | `POST /api/manual-imports/flodesk-email-open-rate`, `GET /api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11`, `GET /api/manual-imports?limit=10`, `GET /api/samples/flodesk-email-open-rate`, `GET /api/health`, `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`; console `GET /`, dashboard view `GET /dashboard` |
| Storage | The route's in-memory manual import store, created fresh for each run; nothing is written to disk and no database is used (state resets when the server stops) |
| Sample file | Task 3 `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` — 5 fictional campaign rows, reporting month 2026-11, header `campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label`, every row labelled `SIMULATED` |
| Altered files | Task 3 `test-files/altered-missing-column.csv` (no `data_label`), `altered-unexpected-column.csv` (extra `internal_note`), `altered-invalid-send-date.csv` (Row 2 `send_date` 2026-11-31), `altered-invalid-open-rate.csv` (Row 2 rate 55.0 vs 40.00% implied), `altered-personal-data-column.csv` (extra `subscriber_email` column with a synthetic value), plus this subtask's `fixtures/changed-column-open-rate.csv` (`reported_open_rate_pct` renamed to `open_rate_pct`) and a 300 KiB padded upload body |
| Live Flodesk access | **Not connected or approved** — `liveConnectionStatus: "NOT_CONNECTED"` on every response; no Flodesk account, credential, API call, or CWS approval is used |
| Browser (screenshots) | Chrome via Playwright channel `chrome`, headless, viewport 1440×1024, capturing the Task 3 console at `/` and dashboard at `/dashboard` |
| Runtime | Node.js v24.16.0 (engine requirement `>=20`); Windows; Python 3.14.5 + python-docx 1.2.0 for the Word version of this report |
| Credentials needed for this test | None — the app is a local-only prototype; no `.env` file, Flodesk key, or API credential is read or required |

### 3.3 Why sample data was used (access limit AL-01)

Live Flodesk access is not connected or approved in this environment: every response reports `liveConnectionStatus: "NOT_CONNECTED"` and the console banner reads `LIVE FLODESK: NOT CONNECTED`. The subtask says to use a sample **or** export file, and the parent task says: if live access is unavailable, use the available sample data and clearly record what still needs testing. This test therefore uses the bundled **SIMULATED** Flodesk Email Open Rate sample and altered copies of it, and Section 8 lists exactly what remains to be tested once an approved export is available. Access approvals are to be requested through the mentor or programme staff, with process questions checked with the CWS Media contact where available.

### 3.4 What is out of scope

- The Task 2 **automated refresh route** — tested in Task 5 Subtask 1.
- The **non-programmer handover guide and teammate trial** — Task 5 Subtasks 3–4; this record is their tested input.
- Live Flodesk API calls, credentials, or any CWS platform — no access exists and none is claimed.
- Real `MANUAL_EXPORT` files — rejected by default without written CWS approval (AL-06).
- Persistent storage, authentication, and rate limiting — not implemented in the local Task 3 route.

---

## 4. Test Steps — Expected vs Actual Results

### 4.1 Step map

| Step | Action | Request or file | Expected | Actual | Result |
|---|---|---|---|---|---|
| STEP 1 | Check manual upload route health before any upload | `GET /api/health` | HTTP 200 OK, manual labels, `NOT_CONNECTED`, 0 stored | HTTP 200 OK, manual labels, `NOT_CONNECTED`, 0 stored | **PASS** |
| STEP 2 | Download the SIMULATED sample and inspect its columns | `GET /api/samples/flodesk-email-open-rate` | HTTP 200 text/csv, `SIMULATED` label, 8 template columns, 5 rows | HTTP 200 text/csv, `SIMULATED` label, 8 template columns, 5 rows | **PASS** |
| STEP 3 | Valid upload — upload the SIMULATED sample | `POST /api/manual-imports/flodesk-email-open-rate` multipart file `flodesk-email-open-rate-2026-11-SIMULATED.csv` | HTTP 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 0 updated, 5 stored | HTTP 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 0 updated, 5 stored | **PASS** |
| STEP 4 | Read stored manual-import records after the valid upload | `GET /api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11` | HTTP 200, count 5, every row MANUAL + SIMULATED + MIMP-0001 | HTTP 200, count 5, every row MANUAL + SIMULATED + MIMP-0001 | **PASS** |
| STEP 5 | Repeat the valid upload — upsert updates the same five rows | `POST` same sample again | HTTP 200 SUCCESS, MIMP-0002, 0 inserted, 5 updated, still 5 stored | HTTP 200 SUCCESS, MIMP-0002, 0 inserted, 5 updated, still 5 stored | **PASS** |
| STEP 6 | Read import history after the two successful uploads | `GET /api/manual-imports?limit=10` | HTTP 200, count 2, both SUCCESS with insert/update counts | HTTP 200, count 2, both SUCCESS with insert/update counts | **PASS** |
| STEP 7 | Validation test — missing required column | `POST` `altered-missing-column.csv` (no `data_label`) | HTTP 422 VALIDATION_FAILED, `MISSING_COLUMN` naming `data_label` with fix, stored rows still 5 | HTTP 422 VALIDATION_FAILED, `MISSING_COLUMN` naming `data_label` with fix, stored rows still 5 | **PASS** |
| STEP 8 | Changed-column test — renamed column | `POST` `fixtures/changed-column-open-rate.csv` (`reported_open_rate_pct` → `open_rate_pct`) | HTTP 422, `UNEXPECTED_COLUMN` + `MISSING_COLUMN`, each with a fix, stored rows still 5 | HTTP 422, `UNEXPECTED_COLUMN` + `MISSING_COLUMN`, each with a fix, stored rows still 5 | **PASS** |
| STEP 9 | Validation test — unexpected extra column | `POST` `altered-unexpected-column.csv` (extra `internal_note`) | HTTP 422 `UNEXPECTED_COLUMN` naming `internal_note` with fix, stored rows still 5 | HTTP 422 `UNEXPECTED_COLUMN` naming `internal_note` with fix, stored rows still 5 | **PASS** |
| STEP 10 | Validation test — invalid `send_date` on Row 2 | `POST` `altered-invalid-send-date.csv` (Row 2 `2026-11-31`) | HTTP 422 Row 2 · `send_date` `INVALID_SEND_DATE` with YYYY-MM-DD fix, stored rows still 5 | HTTP 422 Row 2 · `send_date` `INVALID_SEND_DATE` with YYYY-MM-DD fix, stored rows still 5 | **PASS** |
| STEP 11 | Validation test — open rate does not match opens and delivered | `POST` `altered-invalid-open-rate.csv` (Row 2 55.0 vs 40.00%) | HTTP 422 Row 2 · `reported_open_rate_pct` `RATE_MISMATCH` with 40.00% fix, stored rows still 5 | HTTP 422 Row 2 · `reported_open_rate_pct` `RATE_MISMATCH` with 40.00% fix, stored rows still 5 | **PASS** |
| STEP 12 | Validation test — personal-data column | `POST` `altered-personal-data-column.csv` (extra `subscriber_email`) | HTTP 422 `PERSONAL_DATA_COLUMN` naming `subscriber_email` with fix, value not echoed, stored rows still 5 | HTTP 422 `PERSONAL_DATA_COLUMN` naming `subscriber_email` with fix, value not echoed, stored rows still 5 | **PASS** |
| STEP 13 | Error test — upload body larger than 256 KiB | `POST` raw `text/csv` body 300 KiB | HTTP 413 `PAYLOAD_TOO_LARGE` naming the 262144-byte limit, no batch added, stored rows still 5 | HTTP 413 `PAYLOAD_TOO_LARGE` naming the 262144-byte limit, no batch added, stored rows still 5 | **PASS** |
| STEP 14 | Read history and stored records after the six rejected uploads | `GET /api/manual-imports?limit=10` and `GET .../records?reportingPeriod=2026-11` | HTTP 200, 8 batches (2 SUCCESS, 6 FAILED), records count 5 unchanged | HTTP 200, 8 batches (2 SUCCESS, 6 FAILED), records count 5 unchanged | **PASS** |
| STEP 15 | Read the dashboard view after the rejected uploads | `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` | HTTP 200, 39.82% MATCH, `MANUALLY_REFRESHED`, last batch MIMP-0002, `NOT_CONNECTED` | HTTP 200, 39.82% MATCH, `MANUALLY_REFRESHED`, last batch MIMP-0002, `NOT_CONNECTED` | **PASS** |

### 4.2 Step-by-step record (expected vs actual, user message, next step)

#### STEP 1 — Check the manual upload route health before any upload

| Field | Detail |
|---|---|
| Request | `GET /api/health` |
| Expected result | HTTP 200; status "OK"; manual true; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; importRouteLabel "MANUAL IMPORT"; sourceSystem "Flodesk"; metric "Email Open Rate"; liveConnectionStatus "NOT_CONNECTED"; storedRecords 0 |
| Actual result | HTTP 200; status "OK"; manual true; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; importRouteLabel "MANUAL IMPORT"; sourceSystem "Flodesk"; metric "Email Open Rate"; liveConnectionStatus "NOT_CONNECTED"; storedRecords 0 |
| User is told | Console header and route metadata show MANUAL IMPORT ROUTE · import mode MANUAL · route type MANUAL_UPLOAD · source Flodesk · live connection "Not connected". |
| Next step | Load the SIMULATED sample ("Upload simulated sample") or choose a campaign CSV and click "Upload manual CSV". |
| Step result | **PASS** |

#### STEP 2 — Download the SIMULATED sample CSV and inspect its columns

| Field | Detail |
|---|---|
| Request | `GET /api/samples/flodesk-email-open-rate` (same file as `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`) |
| Expected result | HTTP 200; Content-Type text/csv; X-Sample-Data-Label "SIMULATED"; header row equals the 8 template columns `campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label`; 5 data rows, every row labelled SIMULATED |
| Actual result | HTTP 200; Content-Type "text/csv; charset=utf-8"; X-Sample-Data-Label "SIMULATED"; X-Source-System "Flodesk"; header `campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label`; 5 data rows, 5 ending in SIMULATED |
| User is told | The download is labelled SIMULATED in its response headers and every row carries the SIMULATED data label. |
| Next step | Upload this sample file through the manual upload route (console "Upload manual CSV") to test a valid upload. |
| Step result | **PASS** |

#### STEP 3 — Valid upload — upload the SIMULATED sample file

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart/form-data file field "file" = `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` (5 rows) |
| Expected result | HTTP 200; status "SUCCESS"; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; importRouteLabel "MANUAL IMPORT"; sourceSystem "Flodesk"; metric "Email Open Rate"; liveConnectionStatus "NOT_CONNECTED"; reportingPeriod "2026-11"; dataLabel "SIMULATED"; importBatchId "MIMP-0001"; summary received 5, inserted 5, updated 0, rejected 0, totalStoredRecords 5; 5 stored rows all labelled MANUAL, SIMULATED, reporting period 2026-11, batch MIMP-0001 |
| Actual result | HTTP 200; status "SUCCESS"; importMode "MANUAL"; routeType "MANUAL_UPLOAD"; route label "MANUAL IMPORT"; source "Flodesk"; liveConnectionStatus "NOT_CONNECTED"; reportingPeriod "2026-11"; dataLabel "SIMULATED"; importBatchId "MIMP-0001"; importedAt 2026-12-24T14:53:14.164Z; fileName "flodesk-email-open-rate-2026-11-SIMULATED.csv"; summary received 5, inserted 5, updated 0, rejected 0, totalStoredRecords 5; rows returned 5, 5 labelled MANUAL + SIMULATED + MIMP-0001 |
| User is told | Manual upload accepted — "Uploaded through the manual upload route. Every imported row is labelled MANUAL and carries its source and reporting period."; hint "Manual upload accepted. Rows are labelled MANUAL and updated by reporting period + campaign ID."; result badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED. |
| Next step | Review the 5 stored rows in "Campaign rows from manual imports" (reporting period 2026-11) or open the dashboard view at `/dashboard`; upload the same file again to update the same five rows without duplicates. |
| Step result | **PASS** |

```json
{
  "status": "SUCCESS",
  "manual": true,
  "importMode": "MANUAL",
  "routeType": "MANUAL_UPLOAD",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "metric": "Email Open Rate",
  "liveConnectionStatus": "NOT_CONNECTED",
  "reportingPeriod": "2026-11",
  "dataLabel": "SIMULATED",
  "simulated": true,
  "importBatchId": "MIMP-0001",
  "importedAt": "2026-12-24T14:53:14.164Z",
  "fileName": "flodesk-email-open-rate-2026-11-SIMULATED.csv",
  "summary": { "received": 5, "inserted": 5, "updated": 0, "rejected": 0, "totalStoredRecords": 5 },
  "manualImportNotice": "Uploaded through the manual upload route. Every imported row is labelled MANUAL and carries its source and reporting period."
}
```

#### STEP 4 — Read the stored manual-import records after the valid upload

| Field | Detail |
|---|---|
| Request | `GET /api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11` |
| Expected result | HTTP 200; status "OK"; count 5; records 5, every row manual true, dataLabel "SIMULATED", reportingPeriod "2026-11", sourceSystem "Flodesk", importBatchId "MIMP-0001"; liveConnectionStatus "NOT_CONNECTED" |
| Actual result | HTTP 200; count 5; reportingPeriod "2026-11"; records SIM-2026-11-01=40%, SIM-2026-11-02=36%, SIM-2026-11-03=43%, SIM-2026-11-04=44%, SIM-2026-11-05=32%; 5/5 labelled MANUAL + SIMULATED + MIMP-0001 |
| User is told | The "Campaign rows from manual imports" table lists 5 records for reporting period 2026-11, each tagged MANUAL and SIMULATED. |
| Next step | Upload the same sample again to confirm repeat uploads update the existing rows without creating duplicates. |
| Step result | **PASS** |

#### STEP 5 — Repeat the valid upload — upsert updates the same five rows

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart/form-data file field "file" = same SIMULATED sample (second upload) |
| Expected result | HTTP 200; status "SUCCESS"; importBatchId "MIMP-0002"; summary received 5, inserted 0, updated 5, rejected 0, totalStoredRecords 5; 5 rows returned with batch MIMP-0002; stored record count stays 5 (no duplicates) |
| Actual result | HTTP 200; status "SUCCESS"; importBatchId "MIMP-0002"; summary received 5, inserted 0, updated 5, rejected 0, totalStoredRecords 5; rows returned 5 (5 with batch MIMP-0002); stored record count 5 |
| User is told | Manual upload accepted — "Uploaded through the manual upload route. Every imported row is labelled MANUAL and carries its source and reporting period."; hint "Manual upload accepted. Rows are labelled MANUAL and updated by reporting period + campaign ID."; result badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED. |
| Next step | Read the import history to confirm both batches are recorded as SUCCESS, then test a file the import checks should catch. |
| Step result | **PASS** |

#### STEP 6 — Read the manual import history after the two successful uploads

| Field | Detail |
|---|---|
| Request | `GET /api/manual-imports?limit=10` |
| Expected result | HTTP 200; count 2; MIMP-0001 SUCCESS with 5 inserted and 0 updated; MIMP-0002 SUCCESS with 0 inserted and 5 updated; every batch manual true, source Flodesk, liveConnectionStatus "NOT_CONNECTED" |
| Actual result | HTTP 200; count 2; batches MIMP-0001:SUCCESS(+5/~0), MIMP-0002:SUCCESS(+0/~5) |
| User is told | The "Manual import history" table lists MIMP-0001 and MIMP-0002 as SUCCESS with their inserted and updated counts. |
| Next step | Test a file the import checks should catch, for example one with a missing or changed column. |
| Step result | **PASS** |

#### STEP 7 — Validation test — missing required column (data_label removed)

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart file `altered-missing-column.csv` (valid sample with the `data_label` column removed from the header) |
| Expected result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; error.message "The manual upload failed validation. No records were imported."; one detail: scope "file", code "MISSING_COLUMN", message naming data_label, fix hint naming data_label; rowsAccepted 0, rowsRejected 5; summary inserted 0, updated 0, rejected 5, totalStoredRecords 5; FAILED batch MIMP-0003; stored records still 5 |
| Actual result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; error.message "The manual upload failed validation. No records were imported."; detail MISSING_COLUMN — File: Missing required column(s): data_label. Fix: Add the missing required column(s) to the header row: data_label.; rowsAccepted 0, rowsRejected 5; summary inserted 0, updated 0, rejected 5, totalStoredRecords 5; batch MIMP-0003 status "FAILED" errorCode "VALIDATION_FAILED"; stored records 5 |
| User is told | Manual upload rejected — "The manual upload failed validation. No records were imported."; error list: MISSING_COLUMN — File: Missing required column(s): data_label. Fix: Add the missing required column(s) to the header row: data_label.; hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." |
| Next step | Add the missing column `data_label` to the header row, save the CSV, and upload it again with "Upload manual CSV"; batch MIMP-0003 stays in history as FAILED and the 5 stored rows are unchanged. |
| Step result | **PASS** |

```json
{
  "status": "FAILED",
  "importBatchId": "MIMP-0003",
  "fileName": "altered-missing-column.csv",
  "summary": { "received": 5, "inserted": 0, "updated": 0, "rejected": 5, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "file",
        "code": "MISSING_COLUMN",
        "message": "Missing required column(s): data_label.",
        "fix": "Add the missing required column(s) to the header row: data_label."
      }
    ]
  },
  "validation": { "totalRows": 5, "rowsAccepted": 0, "rowsRejected": 5 }
}
```

#### STEP 8 — Changed-column test — reported_open_rate_pct renamed to open_rate_pct

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart file `changed-column-open-rate.csv` (`fixtures/changed-column-open-rate.csv`: valid sample with header column `reported_open_rate_pct` renamed to `open_rate_pct`) |
| Expected result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; two details: `UNEXPECTED_COLUMN` naming `open_rate_pct` with a fix hint and `MISSING_COLUMN` naming `reported_open_rate_pct` with a fix hint; rowsAccepted 0; summary inserted 0, updated 0, rejected 5, totalStoredRecords 5; FAILED batch MIMP-0004; stored records still 5 |
| Actual result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; details 2: UNEXPECTED_COLUMN — File: Column "open_rate_pct" is not part of the defined import template. Fix: Remove column "open_rate_pct" or rename it to one of the required columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label.; MISSING_COLUMN — File: Missing required column(s): reported_open_rate_pct. Fix: Add the missing required column(s) to the header row: reported_open_rate_pct.; rowsAccepted 0; summary inserted 0, updated 0, rejected 5, totalStoredRecords 5; batch MIMP-0004 status "FAILED"; stored records 5 |
| User is told | Manual upload rejected — "The manual upload failed validation. No records were imported."; error list shows both entries, each with its `Fix:` hint (rename `open_rate_pct` back to a required column, or remove it; add the missing required column `reported_open_rate_pct` to the header row); hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." |
| Next step | Rename the changed column back to the required name `reported_open_rate_pct`, save the CSV, and upload it again with "Upload manual CSV"; batch MIMP-0004 stays FAILED and the 5 stored rows are unchanged. |
| Step result | **PASS** |

```json
{
  "status": "FAILED",
  "importBatchId": "MIMP-0004",
  "fileName": "changed-column-open-rate.csv",
  "summary": { "received": 5, "inserted": 0, "updated": 0, "rejected": 5, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "file",
        "code": "UNEXPECTED_COLUMN",
        "message": "Column \"open_rate_pct\" is not part of the defined import template.",
        "fix": "Remove column \"open_rate_pct\" or rename it to one of the required columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label."
      },
      {
        "scope": "file",
        "code": "MISSING_COLUMN",
        "message": "Missing required column(s): reported_open_rate_pct.",
        "fix": "Add the missing required column(s) to the header row: reported_open_rate_pct."
      }
    ]
  }
}
```

#### STEP 9 — Validation test — unexpected extra column (internal_note added)

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart file `altered-unexpected-column.csv` (valid sample with an extra `internal_note` column) |
| Expected result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "file", code "UNEXPECTED_COLUMN", message and fix hint naming `internal_note`; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0005; stored records still 5 |
| Actual result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; detail UNEXPECTED_COLUMN — File: Column "internal_note" is not part of the defined import template. Fix: Remove column "internal_note" or rename it to one of the required columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label.; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; batch MIMP-0005 status "FAILED"; stored records 5 |
| User is told | Manual upload rejected — "The manual upload failed validation. No records were imported."; error list: UNEXPECTED_COLUMN — File: Column "internal_note" is not part of the defined import template. Fix: Remove column "internal_note" or rename it to one of the required columns: ...; hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." |
| Next step | Remove the extra column `internal_note`, save the CSV, and upload it again with "Upload manual CSV"; batch MIMP-0005 stays FAILED and the 5 stored rows are unchanged. |
| Step result | **PASS** |

#### STEP 10 — Validation test — invalid send_date on Row 2 (2026-11-31)

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart file `altered-invalid-send-date.csv` (valid sample with Row 2 `send_date` changed to 2026-11-31) |
| Expected result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "row", row 2, field `send_date`, code "INVALID_SEND_DATE", fix hint naming YYYY-MM-DD; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0006; stored records still 5 |
| Actual result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; detail INVALID_SEND_DATE — Row 2 · send_date: send_date must be a real calendar date in YYYY-MM-DD format. Fix: Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04).; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; batch MIMP-0006 status "FAILED"; stored records 5 |
| User is told | Manual upload rejected — "The manual upload failed validation. No records were imported."; error list: INVALID_SEND_DATE — Row 2 · send_date: send_date must be a real calendar date in YYYY-MM-DD format. Fix: Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04).; hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." |
| Next step | Correct Row 2 `send_date` to a real calendar date in YYYY-MM-DD format, save the CSV, and upload it again with "Upload manual CSV"; batch MIMP-0006 stays FAILED and the 5 stored rows are unchanged. |
| Step result | **PASS** |

#### STEP 11 — Validation test — open rate does not match opens and delivered on Row 2 (55.0 vs 40.00%)

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart file `altered-invalid-open-rate.csv` (valid sample with Row 2 `reported_open_rate_pct` changed to 55.0 while `unique_opens`/`emails_delivered` imply 40.00%) |
| Expected result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "row", row 2, field `reported_open_rate_pct`, code "RATE_MISMATCH", fix hint naming 40.00%; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0007; stored records still 5 |
| Actual result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; detail RATE_MISMATCH — Row 2 · reported_open_rate_pct: reported_open_rate_pct 55 differs from unique_opens/emails_delivered*100 (40.00%) by more than 0.5 percentage points. Fix: Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered.; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; batch MIMP-0007 status "FAILED"; stored records 5 |
| User is told | Manual upload rejected — "The manual upload failed validation. No records were imported."; error list: RATE_MISMATCH — Row 2 · reported_open_rate_pct: reported_open_rate_pct 55 differs from unique_opens/emails_delivered*100 (40.00%) by more than 0.5 percentage points. Fix: Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered.; hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." |
| Next step | Set Row 2 `reported_open_rate_pct` to about 40.00% or correct `unique_opens`/`emails_delivered`, save the CSV, and upload it again with "Upload manual CSV"; batch MIMP-0007 stays FAILED and the 5 stored rows are unchanged. |
| Step result | **PASS** |

#### STEP 12 — Validation test — personal-data column rejected (subscriber_email added)

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · multipart file `altered-personal-data-column.csv` (valid sample with an extra `subscriber_email` column carrying a synthetic subscriber value; the value is not printed in this record) |
| Expected result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; one detail: scope "file", code "PERSONAL_DATA_COLUMN", message and fix hint naming `subscriber_email`; privacy.personalDataColumnsFound ["subscriber_email"], personalDataValueMatches 0; the personal value is not echoed in the response; rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; FAILED batch MIMP-0008; stored records still 5 |
| Actual result | HTTP 422; status "FAILED"; error.code "VALIDATION_FAILED"; detail PERSONAL_DATA_COLUMN — File: Column "subscriber_email" looks like personal data and is not allowed. Fix: Remove column "subscriber_email" and keep only the campaign-level aggregate columns from the import template.; privacy columns [subscriber_email], value matches 0; personal value echoed in response: no (response contains no email address; the fixture value is not printed in this record); rowsAccepted 0; summary inserted 0, updated 0, totalStoredRecords 5; batch MIMP-0008 status "FAILED"; stored records 5 |
| User is told | Manual upload rejected — "The manual upload failed validation. No records were imported."; error list: PERSONAL_DATA_COLUMN — File: Column "subscriber_email" looks like personal data and is not allowed. Fix: Remove column "subscriber_email" and keep only the campaign-level aggregate columns from the import template.; hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." |
| Next step | Remove the personal-data column `subscriber_email` so the file keeps only aggregate campaign columns, save the CSV, and upload it again with "Upload manual CSV"; the personal values are never imported, batch MIMP-0008 stays FAILED, and the 5 stored rows are unchanged. |
| Step result | **PASS** |

```json
{
  "status": "FAILED",
  "importBatchId": "MIMP-0008",
  "fileName": "altered-personal-data-column.csv",
  "summary": { "received": 5, "inserted": 0, "updated": 0, "rejected": 5, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "file",
        "code": "PERSONAL_DATA_COLUMN",
        "message": "Column \"subscriber_email\" looks like personal data and is not allowed.",
        "fix": "Remove column \"subscriber_email\" and keep only the campaign-level aggregate columns from the import template."
      }
    ]
  },
  "validation": {
    "totalRows": 5,
    "rowsAccepted": 0,
    "rowsRejected": 5,
    "privacy": { "personalDataColumnsFound": ["subscriber_email"], "personalDataValueMatches": 0 }
  }
}
```

#### STEP 13 — Error test — upload body larger than the 256 KiB request limit

| Field | Detail |
|---|---|
| Request | `POST /api/manual-imports/flodesk-email-open-rate` · Content-Type text/csv, X-Filename oversized-upload.csv, body 300 KB (300 KiB of padding) |
| Expected result | HTTP 413; status "FAILED"; error.code "PAYLOAD_TOO_LARGE"; error.message naming the 262144-byte request limit; manual labels kept, liveConnectionStatus "NOT_CONNECTED"; no batch added (history stays at 8); stored records still 5 |
| Actual result | HTTP 413; status "FAILED"; error.code "PAYLOAD_TOO_LARGE"; error.message "The upload body exceeds the 262144-byte request limit."; liveConnectionStatus "NOT_CONNECTED"; batches before 8, after 8; stored records 5 |
| User is told | Manual upload rejected — "The upload body exceeds the 262144-byte request limit." (no error list shown; no rows imported; the attempt is not added to history). |
| Next step | Upload a CSV smaller than 256 KB (262144 bytes; validator content limit 100 KiB), then click "Upload manual CSV" again. |
| Step result | **PASS** |

```json
{
  "status": "FAILED",
  "manual": true,
  "importMode": "MANUAL",
  "routeType": "MANUAL_UPLOAD",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "metric": "Email Open Rate",
  "liveConnectionStatus": "NOT_CONNECTED",
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "The upload body exceeds the 262144-byte request limit."
  }
}
```

#### STEP 14 — Read the import history and stored records after the six rejected uploads

| Field | Detail |
|---|---|
| Request | `GET /api/manual-imports?limit=10` and `GET /api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11` |
| Expected result | History: HTTP 200, count 8 — 2 SUCCESS batches (MIMP-0001, MIMP-0002) and 6 FAILED/VALIDATION_FAILED batches (MIMP-0003 to MIMP-0008), every failed batch inserted 0, updated 0, totalStoredRecords 5; records: HTTP 200, count 5, all rows still MANUAL, SIMULATED, reporting period 2026-11, batch MIMP-0002; stored records still 5 |
| Actual result | History HTTP 200; count 8; 2 SUCCESS, 6 FAILED/VALIDATION_FAILED; batches MIMP-0001:SUCCESS, MIMP-0002:SUCCESS, MIMP-0003 to MIMP-0008 each FAILED/VALIDATION_FAILED; failed batches wrote 0 rows: true; records HTTP 200; count 5; stored records 5 |
| User is told | The "Manual import history" table keeps every rejected attempt as a FAILED batch, and "Campaign rows from manual imports" still lists only the 5 accepted rows from MIMP-0002. |
| Next step | Open the dashboard view (`/dashboard`) to confirm the rejected uploads did not change the displayed Email Open Rate. |
| Step result | **PASS** |

#### STEP 15 — Read the dashboard view after the rejected uploads — stored metric unchanged

| Field | Detail |
|---|---|
| Request | `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` |
| Expected result | HTTP 200; status "OK"; hasData true; manual true; importMode "MANUAL"; sourceSystem "Flodesk"; dataLabel "SIMULATED"; liveConnectionStatus "NOT_CONNECTED"; metricCard displayValue "39.82%", expectedDisplayValue "39.82%", matchesExpected true, comparison result "MATCH", difference 0; refreshStatus "MANUALLY_REFRESHED", autoRefreshEnabled false, lastManualImportBatchId "MIMP-0002"; totals.campaigns 5 |
| Actual result | HTTP 200; status "OK"; hasData true; metricCard displayValue "39.82%" vs expected "39.82%", result "MATCH", difference 0 pp; source "Flodesk"; refreshStatus "MANUALLY_REFRESHED"; autoRefreshEnabled false; lastManualImportBatchId "MIMP-0002"; liveConnectionStatus "NOT_CONNECTED"; campaigns 5 |
| User is told | Dashboard view shows Email Open Rate 39.82% matching the input total, MANUAL REFRESH · Refreshed by manual upload, last manual batch MIMP-0002, SIMULATED, LIVE FLODESK: NOT CONNECTED. |
| Next step | Nothing further for this test; the dashboard stays at 39.82% from batch MIMP-0002 and changes only when a later valid manual upload is accepted (see Section 8). |
| Step result | **PASS** |

---

## 5. Validation Failures Recorded

Seven rejection paths were exercised on purpose: six files the import checks should catch (HTTP 422 `VALIDATION_FAILED`) and one oversized upload body (HTTP 413 `PAYLOAD_TOO_LARGE`). Every one returned the documented status and error code, named the offending column, row, or limit, carried a `Fix:` hint telling the user what to do next, and left the 5 accepted rows and the dashboard value (39.82% MATCH) untouched. The six validation failures each wrote a `FAILED` batch (MIMP-0003 to MIMP-0008) into the import history; the oversized upload was stopped before a batch was created.

| Failure | Step | Input tested | Actual response | Data safety and next step |
|---|---|---|---|---|
| V-01 | STEP 7 | Missing required column — `data_label` removed from the header | HTTP 422 VALIDATION_FAILED · `MISSING_COLUMN` — File: "Missing required column(s): data_label." · Fix: "Add the missing required column(s) to the header row: data_label." · batch MIMP-0003 FAILED · rowsAccepted 0 | Nothing imported; stored rows stay 5. Next: add `data_label` to the header row and upload again |
| V-02 | STEP 8 | Changed column — `reported_open_rate_pct` renamed to `open_rate_pct` | HTTP 422 VALIDATION_FAILED · `UNEXPECTED_COLUMN` — File: "Column \"open_rate_pct\" is not part of the defined import template." with a rename/remove Fix hint · `MISSING_COLUMN` — File: "Missing required column(s): reported_open_rate_pct." with an add-column Fix hint · batch MIMP-0004 FAILED · rowsAccepted 0 | Nothing imported; stored rows stay 5. Next: rename the changed column back to `reported_open_rate_pct` and upload again |
| V-03 | STEP 9 | Unexpected extra column — `internal_note` added | HTTP 422 VALIDATION_FAILED · `UNEXPECTED_COLUMN` — File: "Column \"internal_note\" is not part of the defined import template." · Fix: "Remove column \"internal_note\" or rename it to one of the required columns: ..." · batch MIMP-0005 FAILED · rowsAccepted 0 | Nothing imported; stored rows stay 5. Next: remove `internal_note` and upload again |
| V-04 | STEP 10 | Invalid `send_date` 2026-11-31 on Row 2 | HTTP 422 VALIDATION_FAILED · Row 2 · `send_date` · `INVALID_SEND_DATE` — "send_date must be a real calendar date in YYYY-MM-DD format." · Fix: "Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04)." · batch MIMP-0006 FAILED · rowsAccepted 0 | Nothing imported; stored rows stay 5. Next: correct Row 2 `send_date` and upload again |
| V-05 | STEP 11 | Open rate 55.0 does not match 40.00% on Row 2 | HTTP 422 VALIDATION_FAILED · Row 2 · `reported_open_rate_pct` · `RATE_MISMATCH` — "reported_open_rate_pct 55 differs from unique_opens/emails_delivered*100 (40.00%) by more than 0.5 percentage points." · Fix: "Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered." · batch MIMP-0007 FAILED · rowsAccepted 0 | Nothing imported; stored rows stay 5. Next: align Row 2 rate or counts and upload again |
| V-06 | STEP 12 | Personal-data column — `subscriber_email` added | HTTP 422 VALIDATION_FAILED · `PERSONAL_DATA_COLUMN` — File: "Column \"subscriber_email\" looks like personal data and is not allowed." · Fix: "Remove column \"subscriber_email\" and keep only the campaign-level aggregate columns from the import template." · privacy columns [subscriber_email], value matches 0, no value echoed · batch MIMP-0008 FAILED · rowsAccepted 0 | Nothing imported, no personal value stored, echoed, or printed; stored rows stay 5. Next: remove `subscriber_email` and upload again |
| V-07 | STEP 13 | Upload body larger than 256 KiB (300 KiB padded text/csv) | HTTP 413 `PAYLOAD_TOO_LARGE` — "The upload body exceeds the 262144-byte request limit." · no batch written (history stays at 8) · labels kept | Nothing imported; stored rows stay 5. Next: upload a CSV under 256 KB (validator content limit 100 KiB) |

### 5.1 What worked and what failed

- **Worked as expected:** health check; SIMULATED sample download; the valid upload (5 inserted, MIMP-0001) with MANUAL and SIMULATED labels; the records read; the repeat upload (0 inserted, 5 updated, still 5 rows, MIMP-0002); the history reads; all seven rejection paths with the documented error codes; the `Fix:` hint on every validation detail; the no-echo handling of the personal-data column; the unchanged stored rows and dashboard after every rejection; the sensitive-data-free transcript.
- **Failed unexpectedly:** nothing. No defect was found in the manual upload route during this subtask, so no fix to Task 3 code, validator, console, or sample files was required.
- **Observation (not a defect):** when an upload is rejected, the console result panel shows the reporting period as "Not available" and the data label as "Unknown" because no file-level metadata was accepted; the error list is the authoritative message for the user.
- **Observation (limit recorded as AL-05):** the request body limit is 256 KiB (262144 bytes) while the validator content limit is 100 KiB, so a CSV between those sizes passes the body check but fails content validation; boundary sizes were not exercised in this run (Section 8).

---

## 6. How the User Is Told What to Do Next

The subtask asks to record **how the user is told what to do next**. The console at `/` gives the user four signals for every attempt: a result panel title, a subtitle stating the outcome, an error list with a `Fix:` line for each problem (or an accepted notice for a valid file), and a hint line under the buttons; the import history table below keeps every attempt; and the dashboard view shows the metric that resulted. The same information is in the API response (`error.message`, `error.details[].fix`, `batch.errors[].fix`, `manualImportNotice`).

### 6.1 Message map

| Situation | What the user sees in the console | What the API returns | What the user should do next |
|---|---|---|---|
| Valid upload (U-01) | Result title **Manual upload accepted**; subtitle "Uploaded through the manual upload route. Every imported row is labelled MANUAL and carries its source and reporting period."; badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED; counts 5 received / 5 inserted / 0 updated / 5 stored; hint "Manual upload accepted. Rows are labelled MANUAL and updated by reporting period + campaign ID."; history row MIMP-0001 SUCCESS | HTTP 200; `status: "SUCCESS"`; `manualImportNotice`; `summary`; `rows` labelled MANUAL + SIMULATED | Review the 5 stored rows in "Campaign rows from manual imports", open "Open dashboard view" (`/dashboard`); upload the same file again to update without duplicates (STEP 3–5, screenshot 02) |
| Validation failure (U-02) | Result title **Manual upload rejected**; subtitle "The manual upload failed validation. No records were imported."; badges FAILED · MANUAL · MANUAL_UPLOAD; counts 5 received / 0 inserted / 0 updated / 5 stored; red hint "Manual upload rejected. No rows were imported; the attempt is recorded in history."; **Validation details** list: `<CODE> — File` or `Row n · field`: message, then **Fix:** fix hint; history row FAILED with the error count | HTTP 422; `error.code: "VALIDATION_FAILED"`; `error.message`; `error.details[]` each with `code`, `message`, `fix`; `batch.status: "FAILED"`, `batch.errors[]` | Apply the `Fix:` hint to the CSV (add `data_label`; rename `open_rate_pct` back to `reported_open_rate_pct`; remove `internal_note`; correct the `send_date`; align `reported_open_rate_pct`; remove `subscriber_email`), save the file, and upload it again with "Upload manual CSV" (STEP 7–12, screenshots 03–06) |
| Oversized upload (U-03) | Result title **Manual upload rejected**; subtitle "The upload body exceeds the 262144-byte request limit."; no error list; no history row added | HTTP 413; `error.code: "PAYLOAD_TOO_LARGE"`; `error.message` | Upload a CSV smaller than 256 KB (validator content limit 100 KiB) and try again (STEP 13) |
| After rejected uploads (U-04) | Records table still shows the 5 accepted rows from batch MIMP-0002; history table shows 1 SUCCESS (MIMP-0001) and 1 SUCCESS plus the FAILED batches, newest first, each with result and row counts | `GET /api/manual-imports` returns all batches with `status`, `errorCode`, `errorCount`, `errors[].fix`; `GET .../records` returns count 5 | Nothing was lost or corrupted; fix the file as the error list says and upload again; the dashboard stays at 39.82% from the last accepted batch (STEP 14–15, screenshots 03–07) |

### 6.2 Fix hints shown to the user for every failure

| Code | Where | Fix hint shown to the user | Transcript step | Screenshot |
|---|---|---|---|---|
| `MISSING_COLUMN` | File | Add the missing required column(s) to the header row: data_label. | STEP 7 | 03 |
| `UNEXPECTED_COLUMN` | File | Remove column "open_rate_pct" or rename it to one of the required columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label. | STEP 8 | 04 |
| `MISSING_COLUMN` | File | Add the missing required column(s) to the header row: reported_open_rate_pct. | STEP 8 | 04 |
| `UNEXPECTED_COLUMN` | File | Remove column "internal_note" or rename it to one of the required columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label. | STEP 9 | — |
| `INVALID_SEND_DATE` | Row 2 · send_date | Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04). | STEP 10 | — |
| `RATE_MISMATCH` | Row 2 · reported_open_rate_pct | Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered. | STEP 11 | 05 |
| `PERSONAL_DATA_COLUMN` | File | Remove column "subscriber_email" and keep only the campaign-level aggregate columns from the import template. | STEP 12 | 06 |
| `PAYLOAD_TOO_LARGE` | Whole request | "The upload body exceeds the 262144-byte request limit." (no fix field; the message states the limit) | STEP 13 | — |

Every HTTP 422 error detail carried a non-empty `fix` string (7 of 7 details; MU-EV-17), and the transcript records a `User is told` and a `Next step` line for all 15 steps (MU-EV-18).

---

## 7. Access Limits Recorded

| ID | Access limit | How it showed up in this test | Effect on the test |
|---|---|---|---|
| AL-01 | Live Flodesk access is not connected or approved | Every response reports `liveConnectionStatus: "NOT_CONNECTED"`; the console shows `LIVE FLODESK: NOT CONNECTED`; no CWS Flodesk account, credential, API call, or approval is used | The bundled **SIMULATED** sample and its altered copies were used instead; live upload remains to be tested (Section 8) |
| AL-02 | In-memory store only | Imported rows and batch history live in the local server memory and reset when the server stops; nothing is written to disk or a database | Persistence across restarts is listed in Section 8 |
| AL-03 | Local prototype route — no authentication or rate limiting | All calls succeed on loopback with no credentials | Not production-ready exposure; deployment controls listed in Section 8 |
| AL-04 | Manual refresh only | The dashboard reads stored manual rows and updates only after a manual CSV upload; `autoRefreshEnabled: false`; no scheduled refresh or live connection | Automatic refresh is covered by Subtask 1; scheduled refresh is listed in Section 8 |
| AL-05 | Upload size limit | Request body limited to 256 KiB (262144 bytes) and validator content limit 100 KiB; the 300 KiB upload was rejected with HTTP 413 `PAYLOAD_TOO_LARGE` (STEP 13) | The user must upload a CSV under the limit; boundary sizes listed in Section 8 |
| AL-06 | Real `MANUAL_EXPORT` files are not tested | The validator rejects the `MANUAL_EXPORT` label by default without the `--allow-manual-export` flag because written CWS approval is not recorded; no approved real CWS export was available | Only the SIMULATED sample and altered copies were uploaded; the export-file path is listed in Section 8 |

**Access approvals.** Live Flodesk access and approval to import a real CWS `MANUAL_EXPORT` file are requested through the mentor or programme staff, with process questions checked with the CWS Media contact where available. Until that approval exists, the SIMULATED sample path documented here is the tested and correct way to run the manual upload route.

---

## 8. What Still Needs Testing

Recorded as required by the parent task: if live access is unavailable, use the available sample data and clearly record what still needs testing.

| # | Not yet tested | Why not tested here | How to test when available |
|---|---|---|---|
| 1 | Live Flodesk export upload | Live Flodesk access is not connected or approved (AL-01); no real export file exists in this environment | When approved: export a campaign CSV from the CWS Flodesk account, upload it through the console, confirm the responses stop reporting `NOT_CONNECTED`/`SIMULATED`, and never put credentials in code, screenshots, or documents |
| 2 | A real export labelled `MANUAL_EXPORT` | The validator rejects `MANUAL_EXPORT` by default without the `--allow-manual-export` flag because written CWS approval is not recorded (AL-06) | Once written CWS approval is recorded, start the route with the approved flag, upload the real export, and confirm the data label shown is the real one, not SIMULATED |
| 3 | A column change in a real Flodesk export | The changed-column case used a hand-made fixture (`open_rate_pct` renamed from `reported_open_rate_pct`) built from the SIMULATED sample | When a real export's headers change, upload it and confirm the console shows `UNEXPECTED_COLUMN` + `MISSING_COLUMN` with `Fix:` hints that guide the rename; if CWS approves a template change, update the validator and re-run this test |
| 4 | Persistence across server restarts | The store is in memory only and resets when the server stops (AL-02) | Add a persistent store behind the same route, upload the sample, stop and restart the server, then confirm the 5 rows and the history are still present and the repeat upload still updates in place |
| 5 | Authentication and rate limiting | The local Task 3 route has none (AL-03) | Before any shared hosting, add authentication and rate limits, then re-test 401/403/429 behaviour and confirm the personal-data and validation checks still run |
| 6 | Upload sizes between 100 KiB and 256 KiB, and just under and over 256 KiB | Only a 300 KiB body was tested (HTTP 413) and the 589–710 byte sample files (AL-05) | Upload boundary-size files and record which limit (validator 100 KiB or request body 256 KiB) triggers which message |
| 7 | Scheduled or automatic refresh | Manual refresh only; `autoRefreshEnabled: false` (AL-04) | Covered by the Task 2 automatic refresh route (Subtask 1) and its remaining tests; no scheduler is part of Task 3 |
| 8 | Cross-browser console behaviour and concurrent uploads | Screenshots were captured in headless Chrome only; the prototype is single-user | Open the console in another browser and run two uploads at once; confirm messages and stored rows stay consistent |
| 9 | Task 5 Subtask 3 workflow issues and Subtask 4 handover guide with teammate trial | Out of scope for Subtask 2 | Subtasks 3–4, using this record as tested input |

---

## 9. Secrets and Personal Data Excluded from the Record

The parent task says: **do not put credentials or donor personal data in code, screenshots or shared documents**. The record, code, transcript, and screenshots satisfy that literally.

| Control | How it was implemented |
|---|---|
| No credentials used | The Task 3 route is local-only; no `.env` file, Flodesk API key, OAuth token, or connection string is read, printed, or required; every response carries `liveConnectionStatus: "NOT_CONNECTED"` and the manual-route disclaimer |
| Personal-data fixture value never printed | `test-files/altered-personal-data-column.csv` carries a synthetic subscriber value; the harness never logs it, checks the upload response against an email-address pattern (`EMAIL_ADDRESS_RE`) and records "personal value echoed in response: no", and the screenshot script reads the fixture value at runtime and refuses to save a screenshot if that value appears anywhere in the page text |
| Only the column name is echoed | STEP 12 shows the API replies with `personalDataColumnsFound: ["subscriber_email"]`, `personalDataValueMatches: 0`, and the message "Column \"subscriber_email\" looks like personal data and is not allowed." — the column name and fix hint only |
| Record-wide pattern scan | Scans the complete transcript for email-address patterns (donor or subscriber personal values), Google API keys, OAuth tokens, private key blocks, GitHub tokens, AWS access keys, bearer tokens, and assigned secret literals — **Matches found: 0**, "Result: PASS — the record contains no secrets or personal values." |
| Scanner controls in tests | Automated tests prove the scanner flags a runtime-built email-address probe, a runtime-built assigned secret literal, and a runtime personal-fixture value in text, while not flagging manual labels, column names, or status values |
| Error responses | Every error response was checked to contain only safe messages, codes, and fix hints; no stack traces, request bodies, or personal values |
| Screenshots | Captured from the console served by the harness; they show the SIMULATED campaign names (`[SIMULATED] ...`), column names, error codes, and fix hints only; a capture-time guard enforces this for the personal-data step |
| Donor personal data | Not involved — the route accepts campaign-level aggregate metrics only and rejects any personal-data column (`PERSONAL_DATA_COLUMN`); no donor, subscriber, or personal record is imported or stored |

---

## 10. Browser Screenshots

Seven real screenshots of the Task 3 **Manual Upload Console** and dashboard view were captured in Chrome (Playwright channel `chrome`, headless, viewport 1440×1024) against a fresh Task 3 server. Captured on 2026-12-24 between 14:55:30 and 14:55:32 UTC (20:25 IST) from the ephemeral origin `http://127.0.0.1:56617`. The capture log (`coding/manual-upload-screenshot-log.json`) records 4 browser console entries — the deliberate HTTP 422 rejected uploads — and 0 unexpected messages.

| # | File (in `docs/screenshots/subtask-2/`) | What it shows | Console panel |
|---|---|---|---|
| 1 | `01-manual-upload-console-banner.png` | Console before any upload: `MANUAL IMPORT ROUTE`, `SIMULATED SAMPLE ONLY`, `LIVE FLODESK: NOT CONNECTED` pills; empty records and history | Upload result (empty) |
| 2 | `02-valid-sample-upload-accepted.png` | Valid upload of the SIMULATED sample: "Manual upload accepted", badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED, 5 received / 5 inserted / 0 updated / 5 stored, batch MIMP-0001, 5 rows labelled MANUAL + SIMULATED, history SUCCESS | Manual upload accepted |
| 3 | `03-missing-column-rejected.png` | Missing required column (`altered-missing-column.csv`): "Manual upload rejected", `MISSING_COLUMN` with `Fix:` hint, stored rows still 5, history FAILED row | Manual upload rejected (422) |
| 4 | `04-changed-column-rejected.png` | Changed column (`changed-column-open-rate.csv`): `UNEXPECTED_COLUMN` (`open_rate_pct`) and `MISSING_COLUMN` (`reported_open_rate_pct`) each with a `Fix:` hint; stored rows still 5 | Manual upload rejected (422) |
| 5 | `05-row-validation-rate-mismatch-rejected.png` | Row validation error (`altered-invalid-open-rate.csv`): `RATE_MISMATCH` on Row 2 · `reported_open_rate_pct` with the 40.00% `Fix:` hint | Manual upload rejected (422) |
| 6 | `06-personal-data-column-rejected.png` | Personal-data column (`altered-personal-data-column.csv`): `PERSONAL_DATA_COLUMN` naming `subscriber_email` with `Fix:` hint; no subscriber value appears on screen; history shows all 5 batches (1 SUCCESS, 4 FAILED) | Manual upload rejected (422) |
| 7 | `07-dashboard-unchanged-after-rejected-uploads.png` | Dashboard view after the rejected uploads: Email Open Rate 39.82% MATCHES INPUT, MANUAL REFRESH · Refreshed by manual upload, SIMULATED, LIVE FLODESK: NOT CONNECTED | 39.82% MATCH |

### Screenshot gallery

![Screenshot 01 — manual upload console before any upload with MANUAL IMPORT ROUTE, SIMULATED SAMPLE ONLY and LIVE FLODESK: NOT CONNECTED pills](screenshots/subtask-2/01-manual-upload-console-banner.png)

![Screenshot 02 — valid upload of the SIMULATED sample accepted with 5 received, 5 inserted, 0 updated, 5 stored and rows labelled MANUAL and SIMULATED](screenshots/subtask-2/02-valid-sample-upload-accepted.png)

![Screenshot 03 — missing required column data_label rejected with MISSING_COLUMN and a Fix hint, stored rows unchanged](screenshots/subtask-2/03-missing-column-rejected.png)

![Screenshot 04 — changed column reported_open_rate_pct renamed to open_rate_pct rejected with UNEXPECTED_COLUMN and MISSING_COLUMN plus Fix hints](screenshots/subtask-2/04-changed-column-rejected.png)

![Screenshot 05 — row 2 open rate 55.0 does not match 40.00 percent rejected with RATE_MISMATCH and a Fix hint](screenshots/subtask-2/05-row-validation-rate-mismatch-rejected.png)

![Screenshot 06 — personal-data column subscriber_email rejected with PERSONAL_DATA_COLUMN and a Fix hint, no subscriber value shown](screenshots/subtask-2/06-personal-data-column-rejected.png)

![Screenshot 07 — dashboard view after rejected uploads shows Email Open Rate 39.82 percent MATCHES INPUT, MANUAL REFRESH and LIVE FLODESK: NOT CONNECTED](screenshots/subtask-2/07-dashboard-unchanged-after-rejected-uploads.png)

---

## 11. Automated Tests and Repeatable Evidence

### 11.1 Test summary

`coding/manual-upload-test.test.js` uses the Node.js built-in test runner (`node --test`) and passes **7/7**:

| Test | What it proves |
|---|---|
| sensitive-data scanner flags an email-address value built at runtime | Positive control for the email-address pattern (probe built by string concatenation) |
| sensitive-data scanner flags an assigned secret literal and a runtime value | Positive controls for assigned secret literals and runtime personal-fixture value matching |
| sensitive-data scanner does not flag manual labels, column names, or status values | Negative control: `MANUAL IMPORT`, `MANUAL_UPLOAD`, `NOT_CONNECTED`, `SIMULATED`, and column names `data_label`, `internal_note`, `subscriber_email`, `reported_open_rate_pct` do not trigger |
| rejection message builder formats file and row error entries with fix hints | Unit test for `describeRejection`: title "Manual upload rejected", `CODE — Row n · field: message Fix: ...`, history hint |
| manual upload route test passes every step against the Task 3 route with the SIMULATED sample | Live re-run: 15/15 steps, 21/21 checks, all error codes, `Fix:` hints, 413, sections, labels, 0 matches |
| captured evidence file records the valid upload, changed-column and validation tests, and no personal values | Asserts the transcript has 15 expected and 15 actual results, 15 `User is told` and 15 `Next step` lines, the failure and access-limit registers, 0 matches, 21/21 checks, no FAIL step, no email-address value, and none of the disallowed label phrasing |
| evidence file records fix hints for every validation case and the unchanged stored state | Asserts the fix texts for missing column, changed column, unexpected column, invalid date, rate mismatch, personal data; batches MIMP-0001 and MIMP-0008; 2 SUCCESS and 6 FAILED/VALIDATION_FAILED; dashboard 39.82% MATCH and last batch MIMP-0002 |

### 11.2 Evidence commands

| Command (from `coding/`) | What it does | Output |
|---|---|---|
| `npm run evidence:manual-upload` | Runs the 15-step manual upload route test against the real Task 3 server and writes the transcript | `coding/manual-upload-test-evidence.txt` (1993 lines, 21/21 checks) |
| `npm run test:manual-upload` | Runs the seven automated tests for this subtask | 7/7 pass |
| `npm test` | Runs both subtasks' test files (`refresh-route-test.test.js` 6 tests + `manual-upload-test.test.js` 7 tests) | 13/13 pass |
| `npm run screenshots:manual-upload` | Drives the Task 3 console and dashboard in Chrome and captures seven screenshots | `docs/screenshots/subtask-2/01–07`, `docs/screenshots/subtask-2/README.md`, `coding/manual-upload-screenshot-log.json` |
| `npm run verify` | Runs evidence (refresh, manual upload), tests, and screenshots for both subtasks in order | Full verification of the Task 5 test deliverable |
| `python build-docx.py 2` | Rebuilds the Word version of this report from the Markdown (the optional argument selects the subtask; the default `python build-docx.py` rebuilds Subtask 1) | `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.docx` |

Prerequisites: Node.js 20 or newer (verified on v24.16.0); the sibling Task 3 folder `M2/TASK_3/Task-3-Manual-Import` present with its `coding/` app, `samples/` and `test-files/`; the sibling Task 2 folder `M2/TASK_2/Task-2-Automatic-Source` present with its dependencies installed (it provides `playwright` for the screenshots); Chrome installed for the screenshots; Python with python-docx for the Word rebuild. No `.env` file and no credentials are needed to run this test.

---

## 12. Changes Made in This Subtask

### 12.1 Files added or updated

| Path (relative to `M2/TASK_5/Task-5-Testing-and-Handover/`) | Purpose |
|---|---|
| `coding/manual-upload-test.js` | The 15-step manual upload route test harness (starts the real Task 3 server on a fresh in-memory store, expected vs actual checks, `User is told` / `Next step` records, sensitive-data scanner) |
| `coding/run-manual-upload-evidence.js` | Runs the harness and writes `manual-upload-test-evidence.txt` (non-zero exit on failure) |
| `coding/manual-upload-test.test.js` | Seven automated tests (scanner controls, rejection-message builder, live harness run, evidence assertions, fix hints and unchanged state) |
| `coding/fixtures/changed-column-open-rate.csv` | The changed-column fixture: the SIMULATED sample with `reported_open_rate_pct` renamed to `open_rate_pct` |
| `coding/fixtures/README.md` | Notes on the fixture, its expected `UNEXPECTED_COLUMN` + `MISSING_COLUMN` result, and the Task 3 fixtures it sits beside |
| `coding/capture-manual-upload-screenshots.js` | Chrome screenshot capture of the Task 3 console and dashboard, the capture log, and the screenshots README |
| `coding/package.json` | Scripts extended for both subtasks: `test` runs both suites; `test:manual-upload`, `evidence:manual-upload`, `screenshots:manual-upload`; `evidence`, `screenshots`, `verify` cover both |
| `coding/build-docx.py` | Optional subtask argument (default `1`) so it builds the Subtask 2 Word report with `python build-docx.py 2` |
| `coding/manual-upload-test-evidence.txt` | Captured transcript of the 15 steps, 7 validation failures, user-message map, 6 access limits, sensitive-data scan, and 21/21 checks |
| `coding/manual-upload-screenshot-log.json` | Capture log for the seven screenshots (file, title, console result, counts, time) |
| `coding/README.md` | Updated to cover both subtasks: how a teammate runs and checks the manual upload test as well |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` | This report (Markdown) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.docx` | This report (Word) |
| `docs/screenshots/subtask-2/README.md` plus seven PNG files | Screenshot manifest and the seven Chrome captures |
| `README.md` (task folder root) | Orientation updated to cover Subtask 2 alongside Subtask 1 |

### 12.2 Deliberately unchanged

- Task 3 app code (`manual-upload-server.js`, `manual-import-store.js`, `validate-flodesk-email-open-rate.js`, console and dashboard pages), the SIMULATED sample, and the Task 3 `test-files/` — the system under test was used as-is and no fix was needed.
- Task 2 and Task 4 deliverables — untouched.
- Subtask 1 deliverables (`refresh-route-test-evidence.txt`, its tests, its six screenshots, and the Subtask 1 report) — not regenerated or edited, so the Subtask 1 transcript timestamp and the Appendix A quotes in the Subtask 1 report remain valid.
- No credential was added to any `.env`, code file, screenshot, or document.

---

## 13. Done-When Traceability

**Done when:** *A teammate can check a successful upload test and at least one validation or changed-column test, with results recorded.*

| Done-when phrase | Where a teammate can check it | Evidence |
|---|---|---|
| A teammate can check a successful upload test | STEP 3 (valid upload: HTTP 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 0 updated, 5 stored), STEP 4 (5 stored records), STEP 5 (repeat upload: MIMP-0002, 0 inserted, 5 updated, still 5), STEP 6 (history: 2 SUCCESS); screenshot 02; reproduce with `npm run evidence:manual-upload` | `coding/manual-upload-test-evidence.txt` lines 56–654; MU-EV-03 to MU-EV-07 |
| …and at least one validation or changed-column test | STEP 7 (missing column, `MISSING_COLUMN`), STEP 8 (changed column, `UNEXPECTED_COLUMN` + `MISSING_COLUMN`), plus STEP 9–13 (unexpected column, invalid date, rate mismatch, personal data, oversized body); screenshots 03–06 | `coding/manual-upload-test-evidence.txt` lines 656–1230; MU-EV-08 to MU-EV-14; Section 5 V-01 to V-07 |
| …with results recorded | Per-step `Expected result` / `Actual result` / `Step result` (15/15 PASS), step-results summary table, 21/21 checks list, summary tables in Sections 1.1 and 4.1, transcript footer "Result: 21/21 checks passed. Steps passed: 15/15." | MU-EV-01 to MU-EV-21; Appendix A |
| …and how the user is told what to do next | Every step has `User is told` and `Next step`; Section 6 maps console title, subtitle, error list, `Fix:` hint, hint line, history row, and dashboard; fix hints listed for all 8 error details; screenshots 03–06 show the console messages | MU-EV-17, MU-EV-18; Section 6; U-01 to U-04 |
| No secrets or personal values in the record | Section 9; transcript sensitive-data scan "Matches found: 0"; STEP 12 shows no value echoed; capture-time guard in the screenshot script | MU-EV-13, MU-EV-19; automated tests 1–3 |

---

## 14. Rubric Alignment — Testing and Handover (20)

| Rubric expectation | How this subtask addresses it | Evidence |
|---|---|---|
| Test the manual upload route start to finish | Real Task 3 server exercised across health, sample download, valid upload, stored records, repeat upload (upsert), history, six validation failures, one oversized error, and the dashboard view in one ordered 15-step run | Section 4; 21/21 checks |
| Use a sample or export file for a valid upload | The bundled **SIMULATED** Flodesk Email Open Rate sample was uploaded and accepted (MIMP-0001), then re-uploaded to prove the upsert (MIMP-0002); no approved real export exists, recorded as AL-06 and Section 8 | Sections 3.2, 3.3, 4; screenshot 02; MU-EV-03 to MU-EV-07 |
| Test a case the import checks should catch, such as a missing or changed column | Missing required column (`data_label` removed), changed/renamed column (`reported_open_rate_pct` → `open_rate_pct`), plus unexpected column, invalid date, rate mismatch, personal-data column, and oversized body | Section 4 (STEP 7–13); Section 5 (V-01 to V-07); screenshots 03–06 |
| Record the outcome and how the user is told what to do next | Per-step expected vs actual and PASS/FAIL; `User is told` and `Next step` for all 15 steps; Section 6 message map and fix-hint table; every 422 detail carries a `Fix:` hint; the console and API both deliver the same message | Sections 4, 6; MU-EV-17, MU-EV-18; screenshots 02–06 |
| Do not put credentials or donor personal data in code, screenshots, or shared documents | No credential used; personal-data fixture value never printed or echoed; capture-time guard; full-record scan 0 matches; campaign-level aggregates only | Section 9; MU-EV-13, MU-EV-19; scanner tests |
| Teammate-checkable record that supports the handover guide and trial | Numbered steps with expected vs actual, PASS/FAIL per step, captured responses, failure register, user-message map, screenshots, automated tests, and copy-paste commands; `coding/README.md` orients a non-author | Sections 4–6, 10, 11, 13, Appendices A–C |

---

## 15. Remaining Limitations and Boundaries

- **Sample data only.** All uploaded rows come from the bundled **SIMULATED** Flodesk Email Open Rate sample or altered copies of it and are labelled `SIMULATED`; nothing here is real CWS Flodesk data.
- **No export file tested.** A real CWS export and the `MANUAL_EXPORT` label were not available or approved (AL-06).
- **Ephemeral in-memory store.** Imported rows and history exist only for the duration of a run; the transcript shows an ephemeral loopback origin and state that resets when the server stops. Re-running `npm run evidence:manual-upload` recreates the same state.
- **Manual trigger only.** The dashboard updates only when a manual CSV upload is accepted; `autoRefreshEnabled: false`.
- **Local prototype route.** No authentication or rate limiting is implemented in the Task 3 route.
- **Scope.** This report covers Task 5 Subtask 2 (the manual upload route) only; the automated refresh route (Subtask 1), workflow issue fixes (Subtask 3), and the handover guide and trial (Subtask 4) are separate.
- **Document versions.** Markdown is the source of truth; the Word file is generated from it with `coding/build-docx.py`.

---

## 16. Maintenance and Next Steps

| Next step | Owner / context | Trigger |
|---|---|---|
| Re-run `npm run evidence:manual-upload`, `npm run test:manual-upload`, and `npm run screenshots:manual-upload` in `coding/` after any Task 3 route or validator change, then rebuild the Word report and refresh this report if any result changes | Task 5 / Task 3 maintainers | Any change to `manual-upload-server.js`, `validate-flodesk-email-open-rate.js`, `manual-import-store.js`, or the console pages |
| Request Flodesk read/export access via the mentor or programme staff (process questions via the CWS Media contact where available); when approved, add the real export test and the approved `MANUAL_EXPORT` test and update Section 8 | Task 5 with CWS | CWS approval of Flodesk access and written `MANUAL_EXPORT` approval |
| Use this record (valid upload, failure register, fix hints, user-message map, access limits, reproduction commands) as the tested input for the non-programmer handover guide and the teammate trial | Task 5 Subtasks 3–4 | Starting Subtask 3 |
| Keep Subtask 1 and Subtask 2 evidence regenerated together only when both reports are refreshed, because each Appendix A quotes exact timestamps from its transcript | Task 5 maintainers | Any change to Task 2 or Task 3 routes |

---

## 17. Conclusion

The manual upload route was run end-to-end with the bundled **SIMULATED** Flodesk Email Open Rate sample because no live Flodesk connection or approved real export is available. Fifteen numbered steps were executed against the real Task 3 server and a fresh in-memory store, and **all 15 matched their expected result**. A valid upload was accepted (batch MIMP-0001: 5 received, 5 inserted, 5 stored; rows labelled MANUAL and SIMULATED), a repeat upload updated the same five rows without duplicates (MIMP-0002), and seven files the import checks should catch were rejected with the documented status, error code, and a `Fix:` hint telling the user exactly what to do next: missing column, changed/renamed column, unexpected column, invalid send date, rate mismatch, personal-data column (HTTP 422) and an oversized body (HTTP 413). The five stored rows and the dashboard value (39.82% MATCH, MANUAL REFRESH, LIVE FLODESK: NOT CONNECTED) were unchanged after every rejected upload, and six access limits are recorded with the remaining test items listed. The complete record was scanned for secrets and personal values with **0 matches**. A teammate can follow the steps, the expected-versus-actual record, the failure register, the user-message map, the screenshots, and the reproduction commands in this report and in `coding/README.md` to confirm the successful upload test, the validation and changed-column tests, and every recorded result.

---

## 18. References

| Reference | Location |
|---|---|
| Task 3 Manual Import — route, validator, store, console, dashboard, SIMULATED sample, test files | `Milestone-2/Task-3-Manual-Import/README.md`; `coding/manual-upload-server.js`; `coding/validate-flodesk-email-open-rate.js`; `coding/manual-import-store.js`; `coding/public/index.html`; `coding/public/dashboard.html`; `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`; `coding/test-files/` |
| Task 5 Subtask 2 test harness, fixture, transcript, and capture log | `coding/manual-upload-test.js`; `coding/manual-upload-test.test.js`; `coding/fixtures/changed-column-open-rate.csv`; `coding/manual-upload-test-evidence.txt`; `coding/manual-upload-screenshot-log.json`; `docs/screenshots/subtask-2/README.md` |
| Task 5 Subtask 1 report (sister subtask, same method) | `Milestone-2/Task-5-Testing-and-Handover/docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md`; `coding/refresh-route-test.js`; `coding/refresh-route-test-evidence.txt` |
| Task 4 Subtask 5 report (format reference) | `Milestone-2/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_5.md` |
| Parent task and rubric | Task 5 (TS2561) — Test the workflow and write handover instructions · rubric: Testing and handover (20) |

---

## 19. Appendix A — Captured Manual Upload Route Test Evidence (21/21)

Verbatim excerpts from `coding/manual-upload-test-evidence.txt` (run of 2026-12-24, Node v24.16.0): the header and access/sample-data block, the step results, the validation failures recorded, how the user is told what to do next, the access limits recorded, the sensitive-data check, and the checks list. The complete 1993-line transcript — including the full JSON response for every step — is in `coding/manual-upload-test-evidence.txt`.

```text
=== CWS ASIP — Milestone 2 Task 5 Subtask 2 — Manual Upload Route Test ===
Task reference: TS2563 — Subtask 2: Test the manual upload route
Parent task: TS2561 — Task 5: Test the workflow and write handover instructions
Rubric: Testing and handover (20)
Command: npm run evidence:manual-upload
Started: 2026-12-24T14:53:14.106Z
Node version: v24.16.0
Done when: A teammate can check a successful upload test and at least one validation or changed-column test, with results recorded.

--- Access, sample data, and test environment ---
Route under test: Task 3 manual upload route at http://127.0.0.1:63083 (started for this run)
Live Flodesk access: NOT CONNECTED — every response reports liveConnectionStatus NOT_CONNECTED; no CWS Flodesk account, credential, API call, or approval is used
Data source used for this test: SAMPLE DATA — bundled SIMULATED Flodesk Email Open Rate CSV (samples/flodesk-email-open-rate-2026-11-SIMULATED.csv, 5 fictional campaign rows, every row labelled SIMULATED)
Altered files used: copies of the SIMULATED sample from the Task 3 test-files folder (missing column, unexpected column, invalid send date, inconsistent open rate, personal-data column) plus fixtures/changed-column-open-rate.csv (reported_open_rate_pct renamed to open_rate_pct)
Storage for this test: the route's in-memory manual import store, created fresh for this run; nothing is written to disk and no database is used
Data labels shown by the route: MANUAL, MANUAL_UPLOAD, MANUAL IMPORT, source Flodesk, metric Email Open Rate, data label SIMULATED, liveConnectionStatus NOT_CONNECTED
Access limit recorded: live Flodesk access is not connected or approved, so this test uses the SIMULATED sample and altered copies only (AL-01, AL-06).

--- Step results (expected vs actual) ---
STEP    Result  What was tested
STEP 1  PASS    Check the manual upload route health before any upload
STEP 2  PASS    Download the SIMULATED sample CSV and inspect its columns
STEP 3  PASS    Valid upload — upload the SIMULATED sample file
STEP 4  PASS    Read the stored manual-import records after the valid upload
STEP 5  PASS    Repeat the valid upload — upsert updates the same five rows
STEP 6  PASS    Read the manual import history after the two successful uploads
STEP 7  PASS    Validation test — missing required column (data_label removed)
STEP 8  PASS    Changed-column test — reported_open_rate_pct renamed to open_rate_pct
STEP 9  PASS    Validation test — unexpected extra column (internal_note added)
STEP 10 PASS    Validation test — invalid send_date on Row 2 (2026-11-31)
STEP 11 PASS    Validation test — open rate does not match opens and delivered on Row 2 (55.0 vs 40.00%)
STEP 12 PASS    Validation test — personal-data column rejected (subscriber_email added)
STEP 13 PASS    Error test — upload body larger than the 256 KiB request limit
STEP 14 PASS    Read the import history and stored records after the six rejected uploads
STEP 15 PASS    Read the dashboard view after the rejected uploads — stored metric unchanged

--- Validation failures recorded ---
V-01  STEP 7   Missing required column (data_label removed)      HTTP 422 VALIDATION_FAILED · MISSING_COLUMN · rowsAccepted 0 · stored rows still 5 · user told "Fix: Add the missing required column(s) to the header row: data_label."
V-02  STEP 8   Changed column (reported_open_rate_pct renamed open_rate_pct)  HTTP 422 VALIDATION_FAILED · UNEXPECTED_COLUMN open_rate_pct + MISSING_COLUMN reported_open_rate_pct · rowsAccepted 0 · stored rows still 5 · user told to rename the column back
V-03  STEP 9   Unexpected extra column (internal_note added)    HTTP 422 VALIDATION_FAILED · UNEXPECTED_COLUMN internal_note · rowsAccepted 0 · stored rows still 5 · user told "Fix: Remove column "internal_note" or rename it to one of the required columns"
V-04  STEP 10  Invalid send_date 2026-11-31 on Row 2            HTTP 422 VALIDATION_FAILED · Row 2 · send_date · INVALID_SEND_DATE · rowsAccepted 0 · stored rows still 5 · user told "Fix: Use a real calendar date in YYYY-MM-DD format"
V-05  STEP 11  Open rate 55.0 does not match 40.00% on Row 2    HTTP 422 VALIDATION_FAILED · Row 2 · reported_open_rate_pct · RATE_MISMATCH · rowsAccepted 0 · stored rows still 5 · user told "Fix: Set reported_open_rate_pct to about 40.00%"
V-06  STEP 12  Personal-data column (subscriber_email added)    HTTP 422 VALIDATION_FAILED · PERSONAL_DATA_COLUMN · personal value not echoed and not printed · rowsAccepted 0 · stored rows still 5 · user told "Fix: Remove column "subscriber_email""
V-07  STEP 13  Upload body larger than 256 KiB                  HTTP 413 PAYLOAD_TOO_LARGE · no batch written · stored rows still 5 · user told "The upload body exceeds the 262144-byte request limit."

--- How the user is told what to do next ---
U-01  Valid upload — console result panel title "Manual upload accepted", subtitle "Uploaded through the manual upload route...", badges SUCCESS · MANUAL · MANUAL_UPLOAD · SIMULATED, summary 5 received / 5 inserted / 5 stored, hint "Manual upload accepted. Rows are labelled MANUAL and updated by reporting period + campaign ID." Next step: review stored rows or open /dashboard; upload the same file again to update without duplicates (STEP 3, STEP 5).
U-02  Validation failure (HTTP 422) — console result panel title "Manual upload rejected", subtitle "The manual upload failed validation. No records were imported.", error list with one entry per error: "<CODE> — File or Row n · field: message" followed by "Fix: <fix hint>", hint "Manual upload rejected. No rows were imported; the attempt is recorded in history." Next step: apply the Fix hint to the CSV (add data_label, rename open_rate_pct back to reported_open_rate_pct, remove internal_note, correct send_date, align reported_open_rate_pct, remove subscriber_email), save the file and upload again (STEP 7 to STEP 12).
U-03  Oversized upload (HTTP 413) — console result panel title "Manual upload rejected", subtitle "The upload body exceeds the 262144-byte request limit." Next step: upload a CSV under 256 KB (validator content limit 100 KiB) (STEP 13).
U-04  History — every rejected attempt remains visible as a FAILED batch (errorCode VALIDATION_FAILED, error count, errors with fix hints) while the accepted rows stay unchanged; screenshots 03, 04, 06, 07 show the console messages.

--- Access limits recorded ---
AL-01  Live Flodesk access is not connected or approved — every response reports liveConnectionStatus NOT_CONNECTED; the bundled SIMULATED sample and its altered copies are used instead; no CWS Flodesk account, credential, API call, or approval is used
AL-02  In-memory store only — imported rows and batch history live in the local server memory and reset when the server stops; nothing is written to disk or a database
AL-03  Local prototype route — no authentication or rate limiting is implemented (Task 3 limitation)
AL-04  Manual refresh only — the dashboard reads stored manual rows and updates only after a manual CSV upload; autoRefreshEnabled is false; no scheduled refresh or live connection
AL-05  Upload size limit — request body limited to 256 KiB (262144 bytes) and validator content limit 100 KiB; larger uploads are rejected with HTTP 413 PAYLOAD_TOO_LARGE (STEP 13)
AL-06  Real MANUAL_EXPORT files are not tested — the validator rejects the MANUAL_EXPORT label by default without the --allow-manual-export flag because written CWS approval is not recorded; no approved real CWS export was available

--- Secrets and personal data in this record ---
Scanned the complete record for: email-address patterns (donor or subscriber personal values), Google API keys,
OAuth tokens, private key blocks, GitHub tokens, AWS access keys, bearer tokens, and password/token assignments.
Matches found: 0
Result: PASS — the record contains no secrets or personal values.

--- Checks ---
PASS  MU-EV-01 Health check returned HTTP 200 OK with manual labels, NOT_CONNECTED, and 0 stored records
PASS  MU-EV-02 SIMULATED sample download returned the 8 template columns and 5 rows all labelled SIMULATED
PASS  MU-EV-03 Valid upload returned HTTP 200 SUCCESS with 5 received, 5 inserted, 0 updated, 5 stored, batch MIMP-0001, reporting period 2026-11, SIMULATED
PASS  MU-EV-04 Valid upload stored 5 rows labelled MANUAL, MANUAL_UPLOAD, source Flodesk, reporting period 2026-11, SIMULATED, batch MIMP-0001
PASS  MU-EV-05 Records API returned 5 stored rows labelled MANUAL, SIMULATED, reporting period 2026-11, batch MIMP-0001
PASS  MU-EV-06 Repeat upload returned HTTP 200 SUCCESS with 0 inserted, 5 updated, 5 stored (no duplicates), batch MIMP-0002
PASS  MU-EV-07 Import history listed 2 SUCCESS batches (MIMP-0001 insert 5, MIMP-0002 update 5) with manual labels
PASS  MU-EV-08 Missing-column upload returned HTTP 422 VALIDATION_FAILED with MISSING_COLUMN detail naming data_label and a fix hint, 0 rows accepted, stored rows still 5
PASS  MU-EV-09 Changed-column upload returned HTTP 422 with UNEXPECTED_COLUMN (open_rate_pct) and MISSING_COLUMN (reported_open_rate_pct), each with a fix hint, stored rows still 5
PASS  MU-EV-10 Unexpected-column upload returned HTTP 422 UNEXPECTED_COLUMN naming internal_note with a fix hint, 0 rows accepted, stored rows still 5
PASS  MU-EV-11 Invalid send_date upload returned HTTP 422 INVALID_SEND_DATE on Row 2 · send_date with a YYYY-MM-DD fix hint, stored rows still 5
PASS  MU-EV-12 Rate-mismatch upload returned HTTP 422 RATE_MISMATCH on Row 2 · reported_open_rate_pct with a 40.00% fix hint, stored rows still 5
PASS  MU-EV-13 Personal-data column upload returned HTTP 422 PERSONAL_DATA_COLUMN naming subscriber_email with a fix hint, echoed 0 personal values, stored rows still 5
PASS  MU-EV-14 Oversized upload returned HTTP 413 PAYLOAD_TOO_LARGE, added no batch, and left the 5 stored rows unchanged
PASS  MU-EV-15 History listed 2 SUCCESS and 6 FAILED/VALIDATION_FAILED batches with 0 rows written by failures, and the 5 stored rows were unchanged
PASS  MU-EV-16 Dashboard API after the rejected uploads still returned 39.82% MATCH, MANUALLY_REFRESHED, last batch MIMP-0002, NOT_CONNECTED
PASS  MU-EV-17 Every validation error detail carried a non-empty actionable fix hint (next step)
PASS  MU-EV-18 Every step recorded outcome, how the user is told, and a next step
PASS  MU-EV-19 Upload responses contain no personal-data values and the full record scan found 0 sensitive matches
PASS  MU-EV-20 All steps recorded an expected result and an actual result, with validation failures and access limits listed
PASS  MU-EV-21 Every failed upload recorded a FAILED batch with errorCode VALIDATION_FAILED, 0 inserted, 0 updated, and stored records unchanged

Result: 21/21 checks passed.
Steps passed: 15/15.
Finished: 2026-12-24T14:53:14.211Z
```

---

## 20. Appendix B — Captured Response Excerpts

Verbatim JSON from the captured transcript (excerpts; the complete objects are in `coding/manual-upload-test-evidence.txt`).

**STEP 3 — valid upload of the SIMULATED sample, HTTP 200 (`POST /api/manual-imports/flodesk-email-open-rate`):**

```json
{
  "status": "SUCCESS",
  "manual": true,
  "importMode": "MANUAL",
  "routeType": "MANUAL_UPLOAD",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "metric": "Email Open Rate",
  "liveConnectionStatus": "NOT_CONNECTED",
  "reportingPeriod": "2026-11",
  "dataLabel": "SIMULATED",
  "simulated": true,
  "disclaimer": "SIMULATED SAMPLE. These campaign-level email metrics are fictional and are not real CWS Flodesk data or live platform data.",
  "importBatchId": "MIMP-0001",
  "importedAt": "2026-12-24T14:53:14.164Z",
  "fileName": "flodesk-email-open-rate-2026-11-SIMULATED.csv",
  "summary": { "received": 5, "inserted": 5, "updated": 0, "rejected": 0, "totalStoredRecords": 5 },
  "manualImportNotice": "Uploaded through the manual upload route. Every imported row is labelled MANUAL and carries its source and reporting period.",
  "rows": "5 rows, each labelled MANUAL, MANUAL_UPLOAD, source Flodesk, reporting period 2026-11, SIMULATED, batch MIMP-0001",
  "batch": { "batchId": "MIMP-0001", "status": "SUCCESS", "received": 5, "inserted": 5, "updated": 0, "rejected": 0, "totalStoredRecords": 5 }
}
```

**STEP 7 — missing required column `data_label`, HTTP 422:**

```json
{
  "status": "FAILED",
  "importBatchId": "MIMP-0003",
  "fileName": "altered-missing-column.csv",
  "summary": { "received": 5, "inserted": 0, "updated": 0, "rejected": 5, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "file",
        "code": "MISSING_COLUMN",
        "message": "Missing required column(s): data_label.",
        "fix": "Add the missing required column(s) to the header row: data_label."
      }
    ]
  },
  "validation": { "totalRows": 5, "rowsAccepted": 0, "rowsRejected": 5 }
}
```

**STEP 8 — changed column `reported_open_rate_pct` renamed to `open_rate_pct`, HTTP 422:**

```json
{
  "status": "FAILED",
  "importBatchId": "MIMP-0004",
  "fileName": "changed-column-open-rate.csv",
  "summary": { "received": 5, "inserted": 0, "updated": 0, "rejected": 5, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "file",
        "code": "UNEXPECTED_COLUMN",
        "message": "Column \"open_rate_pct\" is not part of the defined import template.",
        "fix": "Remove column \"open_rate_pct\" or rename it to one of the required columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label."
      },
      {
        "scope": "file",
        "code": "MISSING_COLUMN",
        "message": "Missing required column(s): reported_open_rate_pct.",
        "fix": "Add the missing required column(s) to the header row: reported_open_rate_pct."
      }
    ]
  }
}
```

**STEP 11 — rate mismatch on Row 2 (55.0 vs 40.00%), HTTP 422:**

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "row",
        "row": 2,
        "field": "reported_open_rate_pct",
        "code": "RATE_MISMATCH",
        "message": "reported_open_rate_pct 55 differs from unique_opens/emails_delivered*100 (40.00%) by more than 0.5 percentage points.",
        "fix": "Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered."
      }
    ]
  }
}
```

**STEP 12 — personal-data column `subscriber_email`, HTTP 422 (value not echoed):**

```json
{
  "status": "FAILED",
  "importBatchId": "MIMP-0008",
  "fileName": "altered-personal-data-column.csv",
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The manual upload failed validation. No records were imported.",
    "details": [
      {
        "scope": "file",
        "code": "PERSONAL_DATA_COLUMN",
        "message": "Column \"subscriber_email\" looks like personal data and is not allowed.",
        "fix": "Remove column \"subscriber_email\" and keep only the campaign-level aggregate columns from the import template."
      }
    ]
  },
  "validation": {
    "totalRows": 5,
    "rowsAccepted": 0,
    "rowsRejected": 5,
    "privacy": { "personalDataColumnsFound": ["subscriber_email"], "personalDataValueMatches": 0 }
  }
}
```

**STEP 13 — upload body larger than 256 KiB, HTTP 413:**

```json
{
  "status": "FAILED",
  "manual": true,
  "importMode": "MANUAL",
  "routeType": "MANUAL_UPLOAD",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "metric": "Email Open Rate",
  "liveConnectionStatus": "NOT_CONNECTED",
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "The upload body exceeds the 262144-byte request limit."
  }
}
```

**STEP 15 — dashboard view after the rejected uploads, HTTP 200 (excerpt):**

```json
{
  "status": "OK",
  "view": "EMAIL_OPEN_RATE_OVERVIEW",
  "reportingPeriod": "2026-11",
  "hasData": true,
  "manual": true,
  "importMode": "MANUAL",
  "routeType": "MANUAL_UPLOAD",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "dataLabel": "SIMULATED",
  "simulated": true,
  "liveConnectionStatus": "NOT_CONNECTED",
  "metricCard": {
    "metric": "Email Open Rate",
    "displayValue": "39.82%",
    "expectedDisplayValue": "39.82%",
    "matchesExpected": true,
    "comparison": { "displayedValue": "39.82%", "expectedValue": "39.82%", "differencePctPoints": 0, "result": "MATCH" }
  },
  "source": { "system": "Flodesk", "label": "Flodesk campaign performance CSV (manual upload)", "importRouteLabel": "MANUAL IMPORT", "liveConnectionStatus": "NOT_CONNECTED" },
  "refresh": {
    "mode": "MANUAL",
    "refreshLabel": "MANUAL REFRESH",
    "refreshStatus": "MANUALLY_REFRESHED",
    "autoRefreshEnabled": false,
    "lastManualImportBatchId": "MIMP-0002",
    "lastManualImportFileName": "flodesk-email-open-rate-2026-11-SIMULATED.csv"
  },
  "totals": { "campaigns": 5, "emailsDelivered": 20450, "uniqueOpens": 8143 }
}
```

---

## 21. Appendix C — Reproduce and Inspect Commands

```bash
# from M2/TASK_5/Task-5-Testing-and-Handover/coding
cd M2/TASK_5/Task-5-Testing-and-Handover/coding

npm run evidence:manual-upload    # 15-step manual upload route test -> manual-upload-test-evidence.txt
npm run test:manual-upload        # 7 automated tests (scanner controls, message builder, live run, evidence assertions)
npm run screenshots:manual-upload # 7 Chrome screenshots -> ../docs/screenshots/subtask-2/ + capture log
npm run verify                    # both subtasks: evidence, then tests, then screenshots
python build-docx.py 2            # rebuild docs/Hexaverse_Milestone_2_Task_5_Subtask_2.docx from the Markdown
```

Prerequisites: the sibling Task 3 folder `M2/TASK_3/Task-3-Manual-Import` (zero-dependency app, `samples/`, `test-files/`) and the sibling Task 2 folder `M2/TASK_2/Task-2-Automatic-Source` with its dependencies installed (Node.js module `playwright`). No `.env` or credential is needed.

**Optional manual check in the Task 3 console:** in `M2/TASK_3/Task-3-Manual-Import/coding`, run `npm start` and open `http://127.0.0.1:4100`. Click "Upload simulated sample" to see the accepted result and the 5 stored rows (screenshot 02). Then choose `test-files/altered-missing-column.csv` and click "Upload manual CSV" to see the "Manual upload rejected" panel with `MISSING_COLUMN` and its `Fix:` hint (screenshot 03); repeat with `altered-personal-data-column.csv` (screenshot 06). Click "Open dashboard view" to see Email Open Rate 39.82% MATCHES INPUT with LIVE FLODESK: NOT CONNECTED (screenshot 07). The store is in memory, so restarting the server clears the rows and history. The Task 2 `.env` file is gitignored and must never be shared, committed, or captured.
