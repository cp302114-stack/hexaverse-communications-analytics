# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Record and Address Workflow Issues

**Milestone 2 — Task 5 — Subtask 3**

**Review of Both Route Tests · 10 Issues Recorded · 3 Fixed · 1 Safe Workaround · 6 Open · 14/14 Verification Steps · 16/16 Checks · 0 Secrets or Personal Values**

**Document version 1.0 · 24 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 5 — Test the workflow and write handover instructions |
| Subtask | Subtask 3 — Record and address workflow issues |
| Task reference / rubric | TS2564 (subtask) · TS2561 (parent Task 5) · rubric: Testing and handover (20) — the subtask uses its parent task rubric |
| Scope reviewed | Subtask 1 (`TS2562`) automated refresh route test (Task 2) and Subtask 2 (`TS2563`) manual upload route test (Task 3) |
| Repository areas touched or reviewed | Task 2 `tests/helpers/testDb.js`; Task 3 `coding/validate-flodesk-email-open-rate.js`, `coding/manual-upload-server.js`, `coding/public/index.html`; Task 5 `coding/` harnesses, tests, evidence and screenshots |
| Subtask assignee | CHUKKI K P |
| Document version | 1.0 |
| Date | 24 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Subtask 1 and Subtask 2 reports and transcripts; re-verification transcript `coding/workflow-issues-evidence.txt` (14/14 steps, 16/16 checks); short issue log `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md`; Chrome screenshots `docs/screenshots/subtask-3/01–03`; automated tests `coding/workflow-issues.test.js` |
| Data source used | **Sample data only** — bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) and bundled **SIMULATED** Flodesk Email Open Rate sample plus altered copies (live Flodesk `NOT_CONNECTED`) |
| Data labels kept | Task 2: `SYNTHETIC DATASET.` · `PENDING_AUTHORIZATION` · Task 3: `MANUAL` · `MANUAL_UPLOAD` · `MANUAL IMPORT` · `SIMULATED` · `NOT_CONNECTED` |
| Primary evidence | `coding/workflow-issues-evidence.txt` — **14/14 steps**, **16/16 checks** passed; **8/8** automated tests; **3** real Chrome screenshots; **0** secret or personal-data matches |
| Result | **COMPLETE — both route-test records were reviewed and 10 issues were logged: 3 Fixed (I-01 to I-03), 1 Safe workaround (I-04), 6 Open (I-05 to I-10). Every issue states its impact, status, action or safe next step, and evidence. The three in-scope fixes were re-verified against the real Task 2 and Task 3 code; no live route, persistence, authentication, or scheduling is claimed as working.** |

> **SAMPLE DATA ONLY — LIVE ACCESS IS NOT APPROVED OR CONNECTED.** No live GA4 refresh, live Flodesk export, or approved `MANUAL_EXPORT` upload is claimed or tested in this record. The review and all verification steps use the bundled synthetic and SIMULATED sample data with their labels kept visible. No credential, API key, token, database password, connection string, or donor/subscriber personal value appears in this document, the code, the transcript, the issue log, or the screenshots.

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Done-When Requirement
3. Review Approach and Scope
4. Review of Both Route Tests
5. Issue Log
6. Fixes Made in Prototype Scope
7. Unresolved Issues — Impact and Safe Next Step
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
19. Appendix A — Captured Workflow Issues Evidence (16/16)
20. Appendix B — Captured Response Excerpts
21. Appendix C — Reproduce and Inspect Commands

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 delivers two data routes: Task 2's **automatic refresh route** for website sessions and Task 3's **manual upload route** for Flodesk Email Open Rate. Task 5 tests those routes and prepares the handover. Subtask 1 tested the refresh route and Subtask 2 tested the manual upload route, both with clearly labelled sample or simulated data because live platform access is not approved or connected. This subtask, Subtask 3, reviews both of those route-test records, writes a short issue log, fixes what is inside prototype scope, and states the impact and a safe next step for everything unresolved.

| Milestone 2 deliverable | Output reviewed or extended by this subtask |
|---|---|
| **Task 2 — Automatic Source** | Refresh route `POST /api/refresh/website-sessions` and read routes under `backend/src/app.js`; test helper `tests/helpers/testDb.js` (fixed here for I-01); embedded PostgreSQL 18 test cluster; bundled synthetic GA4-style dataset |
| **Task 3 — Manual Import** | Manual upload server `coding/manual-upload-server.js`, validator `coding/validate-flodesk-email-open-rate.js`, in-memory store `coding/manual-import-store.js`, console `coding/public/index.html`, dashboard `coding/public/dashboard.html` (validator, server, and console fixed here for I-02 and I-03); **SIMULATED** Flodesk sample and altered test files |
| **Task 5 Subtask 1 — Test the automated refresh route** | Completed record: 12/12 steps, 18/18 checks, six errors E-01 to E-06, five access limits AL-01 to AL-05, six Chrome screenshots. Reviewed here in Section 4.1 |
| **Task 5 Subtask 2 — Test the manual upload route** | Completed record: 15/15 steps, 21/21 checks, seven validation failures V-01 to V-07, six access limits AL-01 to AL-06, seven Chrome screenshots. Reviewed here in Section 4.2 |
| **Task 5 Subtask 3 — Record and address workflow issues (this deliverable)** | Short issue log with 10 issues, three prototype-scope fixes verified against the real code, six open issues with impact and safe next step, 14 verification steps, 16 checks, 8 automated tests, 3 screenshots |
| **Task 5 Subtask 4 — Handover guide and teammate trial** | Will use this issue log and the two route-test records to write non-programmer instructions, document the known limits and safe workarounds, and run the teammate trial |

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Both route tests reviewed | **COMPLETE** — Subtask 1 (Task 2 refresh route) and Subtask 2 (Task 3 manual upload route) records and transcripts reviewed against the real code |
| Short issue log created | **COMPLETE** — `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` (and `.docx`) and Section 5 of this report |
| Issues recorded | **10** — I-01 to I-10, each with area, issue, impact, status, action or safe next step, and evidence |
| Fixed in prototype scope | **3** — I-01 (Task 2 test helper outage path), I-02 (Task 3 rejected-upload reporting period and data label), I-03 (Task 3 HTTP 413 Fix hint and console history hint) |
| Safe workaround | **1** — I-04 (keep upload CSV at or under 102400 bytes / 100 KB; 120 KiB is 422 `FILE_TOO_LARGE`, 300 KiB is 413 `PAYLOAD_TOO_LARGE`) |
| Open, with impact and safe next step | **6** — I-05 in-memory store reset, I-06 live Flodesk or approved `MANUAL_EXPORT` upload, I-07 live GA4 refresh, I-08 no auth/rate limiting, I-09 no scheduler, I-10 post-restart retry after database outage |
| Verification steps | **14/14 PASS** — W-01 to W-14 against the real Task 2 and Task 3 code |
| Evidence checks | **16/16 PASS** — WI-EV-01 to WI-EV-16 |
| Automated tests | **8/8 PASS** — `coding/workflow-issues.test.js`; Task 5 total **21/21** |
| Browser screenshots | **3** real Chrome captures — `docs/screenshots/subtask-3/01–03` |
| Secrets and personal values in the record | **0 matches** — secret scan and sensitive-data scan of the complete record |
| Untested routes claimed as working | **None** — live GA4, live Flodesk, persistence, auth, scheduling, and post-restart retry are explicitly not claimed |

---

## 2. Subtask Objective and Done-When Requirement

### 2.1 Requirement

> **Record and address workflow issues.**
>
> Review both route tests. Create a short issue log and fix issues that are within the prototype scope. For anything unresolved, state the impact and a safe next step; do not claim an untested route works.
>
> **Done when:** The issue log lists each issue found, its impact, and whether it was fixed, has a safe workaround, or remains open.
>
> **Rubric:** Testing and handover (20) — this subtask uses its parent task rubric (TS2561).

### 2.2 Requirement checklist

| Requirement clause | Where satisfied | Evidence |
|---|---|---|
| Review both route tests | Section 4 reviews Subtask 1 (refresh route) and Subtask 2 (manual upload route), plus the observations and untested items each left behind | Subtask 1 and Subtask 2 reports and transcripts; Section 4 |
| Create a short issue log | Standalone `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` / `.docx` and Section 5 | 10-row issue table with ID, area, issue, impact, status, action or safe next step, evidence |
| Fix issues within prototype scope | Section 6 documents before/after and verification for I-01, I-02, I-03 | Task 2 `tests/helpers/testDb.js`; Task 3 validator, server, console; W-02 to W-07, W-09, W-13, W-14 |
| For anything unresolved, state the impact and a safe next step | Section 7 covers I-04 (safe workaround) and I-05 to I-10 (open) with impact, why open, safe next step, and what is not claimed; Section 8 lists what still needs testing | Issue log; Sections 7–8; evidence footer |
| Do not claim an untested route works | Section 7.2 "Statements not made"; Section 15 limitations; banner warning; every open issue ends with "Do not claim..." | Report and issue log |
| Done when: issue log lists each issue, its impact, and whether fixed, safe workaround, or open | Section 5 and standalone issue log; check WI-EV-16 | All 10 issues have an impact and a status of Fixed (3), Safe workaround (1), or Open (6) |
| No credentials or donor personal data in code, screenshots, or shared documents | Section 9; scans in `workflow-issues-evidence.txt`; screenshot capture guard | `Matches found: 0`; personal fixture value never printed or captured |
| If live access is unavailable, use sample data and record what still needs testing | Sample/simulated data only; labels kept; Section 8 | `SYNTHETIC DATASET.` / `PENDING_AUTHORIZATION`; `SIMULATED` / `NOT_CONNECTED` |
| Ask mentor or programme staff for access approvals; check process questions with CWS Media contact | Safe next steps for I-06 and I-07 name the mentor or programme staff for written approval; Section 16 names the CWS Media contact for process questions | Sections 7, 16 |

### 2.3 Interpretation used for this subtask

- **Prototype scope** means the local Task 2 and Task 3 prototype code, its test helper, validator, local server, and console, working with sample or simulated data and no external credentials.
- **Review** means checking the recorded route-test outcomes against the actual code and evidence, then reproducing the behaviour with a dedicated harness rather than editing the old transcripts.
- **Fix** means a minimal code change inside prototype scope that makes a recorded failure behave as the route already intends, re-verified against the real route.
- **Safe workaround** means no code change is made, a documented safe way to work within the prototype exists, and its limit is stated.
- **Open** means the item is not resolved in the prototype; its impact is stated and a safe next step is given, and it is never described as working.

---

## 3. Review Approach and Scope

### 3.1 What was reviewed

| Source | What was checked |
|---|---|
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` and `coding/refresh-route-test-evidence.txt` | 12 refresh route steps, six errors E-01 to E-06, five access limits AL-01 to AL-05, environment note, and Section 7 untested list |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` and `coding/manual-upload-test-evidence.txt` | 15 manual upload steps, seven validation failures V-01 to V-07, user-message map U-01 to U-04, six access limits AL-01 to AL-06, and Section 8 observations and untested list |
| Task 2 code and tests | `backend/src/app.js` error paths, `tests/helpers/testDb.js` lifecycle, `tests/integration` behaviour, synthetic dataset labels |
| Task 3 code and tests | Validator header and row flow, server error mapping and request size handling, console rendering and hints, store behaviour, test files and sample data |
| Task 5 harnesses | Refresh route test harness, manual upload test harness, and the rejection-message helper |

### 3.2 Scope boundary for fixes

| In scope | Out of scope for this subtask |
|---|---|
| Task 2 test helper lifecycle so the shared helper can reproduce the real outage | Live GA4 integration or credentials |
| Task 3 rejected-upload metadata and console fallback text | Live Flodesk integration or approved `MANUAL_EXPORT` handling |
| Task 3 HTTP 413 error details, Fix hint, and console history hint | Persistent storage, authentication, rate limiting, TLS, or scheduling |
| Task 5 test-harness rejection-message alignment | Rewriting or regenerating Subtask 1 and Subtask 2 point-in-time evidence |

### 3.3 Review method

1. **Read both route-test records end to end** and list every observation, failure, access limit, and untested item.
2. **Trace each candidate issue to the real code** to decide whether it is a prototype-scope defect, a boundary to document, or an unresolved integration or deployment gap.
3. **Fix only prototype-scope defects** with the smallest change that matches the existing route contract and labels.
4. **Re-verify with the real routes** in `workflow-issues-test.js`: Phase A starts the Task 3 manual upload server on a fresh in-memory store; Phase B starts the real Task 2 app through its fixed test helper with a throwaway local PostgreSQL 18 cluster.
5. **Run the regression suites** for Task 3, Task 2 integration, and all three Task 5 suites.
6. **Capture browser evidence** of the fixed rejected-upload panels in Chrome, with the personal-data guard active.
7. **Write the short issue log and this full report**, keeping every unresolved item explicit, with impact, safe next step, and no untested claim.

### 3.4 Environment used

| Item | Value |
|---|---|
| Operating system | Windows 10/11, x64 (`win32`) |
| Node.js | v24 (workspace v24.22.1; Task 5 README baseline v24.16.0) |
| Task 2 database | Throwaway local PostgreSQL 18 cluster from `embedded-postgres`, password generated at runtime in memory, cluster removed on cleanup |
| Task 3 store | Fresh in-memory store per verification run; server bound to `127.0.0.1` on an ephemeral port |
| Browser captures | Google Chrome through Playwright channel `chrome`, headless, viewport 1440 × 1024 |
| Word generation | Python with `python-docx` via `coding/build-docx.py` |

### 3.5 Data used and labels kept

| Route | Data used | Labels on responses |
|---|---|---|
| Task 2 refresh | Bundled synthetic GA4-style dataset, 30 daily website-session rows | `SYNTHETIC DATASET.` · `PENDING_AUTHORIZATION` |
| Task 3 manual upload | Bundled **SIMULATED** Flodesk Email Open Rate CSV (5 fictional campaign rows, reporting month 2026-11), changed-column fixture, and altered Task 3 test files | `MANUAL` · `MANUAL_UPLOAD` · `MANUAL IMPORT` · `SIMULATED` · `NOT_CONNECTED` |

---

## 4. Review of Both Route Tests

### 4.1 Subtask 1 — automated refresh route (Task 2)

The Subtask 1 record exercised `POST /api/refresh/website-sessions` and its read routes over HTTP against the real Task 2 app with a throwaway local PostgreSQL 18 database.

| Reviewed item | Recorded outcome |
|---|---|
| Steps | 12/12 PASS |
| Evidence checks | 18/18 PASS |
| First refresh | HTTP 200 SUCCESS, 30 received, 30 inserted, 0 updated, run 1, 30 stored rows |
| Repeat refresh | HTTP 200 SUCCESS, 0 inserted, 30 updated, still 30 rows, run 2 (idempotent upsert) |
| Validation errors | Three HTTP 422 `VALIDATION_FAILED` cases: invalid calendar date `2026-02-30` naming `reportingDate`, negative sessions `-5` naming `sessions`, empty records naming `records`; rows unchanged; FAILED audit run recorded |
| Transport errors | Malformed JSON HTTP 400 `INVALID_JSON`; oversized body HTTP 413 `PAYLOAD_TOO_LARGE`; rows and runs unchanged |
| Database outage | PostgreSQL stopped: HTTP 503 `DATABASE_UNAVAILABLE`; health HTTP 503 degraded/down; labels kept |
| Access limits recorded | Five AL-01 to AL-05, including live GA4 `PENDING_AUTHORIZATION`, no authentication, and no scheduler |
| Screenshots | 6 real Chrome captures |

**Observations carried into this review**

1. The Subtask 1 environment note said the shared Task 2 helper `tests/helpers/testDb.js` ended its pg pool before stopping PostgreSQL and had no stop-only method; a simulated outage through the shared helper surfaced a client-side "pool already ended" error instead of the real outage path. This is logged as **I-01** and fixed here.
2. Subtask 1 Section 7 listed the `404 NOT_FOUND` and `500 REFRESH_FAILED` Task 2 error paths and the post-restart retry after a database outage as not yet exercised. The 404 and 500 paths are verified here without a product change (W-11, W-12); the post-restart retry remains **I-10**.
3. Live GA4 access remains `PENDING_AUTHORIZATION` with the GA4 credential variables not set; this remains **I-07**.
4. No authentication or rate limiting on the local server remains **I-08**, and no scheduler or unattended refresh remains **I-09**.

### 4.2 Subtask 2 — manual upload route (Task 3)

The Subtask 2 record exercised `POST /api/manual-imports/flodesk-email-open-rate` and its read, history, sample, health, and dashboard routes over HTTP against the real Task 3 app with a fresh in-memory store.

| Reviewed item | Recorded outcome |
|---|---|
| Steps | 15/15 PASS |
| Evidence checks | 21/21 PASS |
| Valid upload | HTTP 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 0 updated, 5 stored, rows labelled MANUAL and SIMULATED |
| Repeat upload | HTTP 200 SUCCESS, MIMP-0002, 0 inserted, 5 updated, still 5 stored (no duplicates) |
| Validation failures | 7 recorded as V-01 to V-07: missing column `data_label`, changed column `open_rate_pct`, unexpected column `internal_note`, invalid `send_date`, rate mismatch 55.0 vs 40.00%, personal-data column `subscriber_email` (HTTP 422 each), and oversized 300 KiB body (HTTP 413) |
| Stored state | 5 rows and dashboard 39.82% MATCH stayed unchanged after every rejected upload |
| User guidance | U-01 to U-04 mapped console title, error list with `CODE — File or Row n · field: message` and `Fix:` hint, hint line under the buttons, FAILED history rows, and dashboard labels |
| Access limits recorded | Six AL-01 to AL-06: live Flodesk `NOT_CONNECTED`, in-memory store, no auth or rate limiting, manual refresh only, 256 KiB request limit, no approved `MANUAL_EXPORT` file |
| Screenshots | 7 real Chrome captures |

**Observations carried into this review**

1. On a header-level rejection (missing, changed, unexpected, or personal-data column) the validator returned before the row loop, so `reportingPeriod` was missing and `dataLabel` was null even when the file carried `reporting_month` and `data_label`; the console displayed "Not available" and "Unknown". This is **I-02** and fixed here.
2. The HTTP 413 `PAYLOAD_TOO_LARGE` response had no error details or Fix hint, and the console hint always said the attempt was recorded in history although a 413 body is rejected before any batch exists. This is **I-03** and fixed here.
3. Two size limits apply: request body 256 KiB (262144 bytes) and validator content 100 KiB (102400 bytes). A CSV between them is rejected by the validator as HTTP 422 `FILE_TOO_LARGE`. This is documented as **I-04** (safe workaround: keep CSVs at or under 102400 bytes).
4. The in-memory store resets on restart (**I-05**); live Flodesk and approved `MANUAL_EXPORT` are unavailable (**I-06**); there is no auth, rate limiting, or scheduler (**I-08**, **I-09**).
5. Subtask 2's harness rejection-message helper `describeRejection()` assumed every rejection with details was recorded in history. After the I-03 fix that is false for 413, so the Task 5 helper was aligned to choose the hint from whether an `importBatchId` exists (Section 6.4).

### 4.3 Cross-test findings

| Theme | Applies to | Issue |
|---|---|---|
| Test-support defect hid the real outage path | Task 2 test helper | I-01 |
| Rejected uploads lost file metadata and showed a misleading label | Task 3 validator and console | I-02 |
| Oversized request lacked actionable guidance and an accurate history hint | Task 3 server and console | I-03 |
| Two upload size limits with different status codes and history effects | Task 3 route | I-04 |
| State is in memory and resets on restart | Task 3 store | I-05 |
| Live Flodesk not connected; approved manual export requires written approval and flag | Task 3 route | I-06 |
| Live GA4 not approved or configured | Task 2 route | I-07 |
| No authentication, authorization, or rate limiting on either local server | Both routes | I-08 |
| No scheduler or unattended refresh | Both routes | I-09 |
| Recovery after database restart not observed | Task 2 route | I-10 |

**No earlier PASS result needed to be withdrawn.** The three fixes change only rejected-upload metadata, the 413 guidance and console hint, and the test helper's outage lifecycle. The valid upload, the validation rules, the stored rows, and the Task 2 refresh logic are unchanged, as re-verified in W-01 to W-14.

---

## 5. Issue Log

The short standalone issue log is delivered as `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` and `.docx`. The same 10 issues are listed here.

| ID | Area / route | Issue found | Impact | Status | Action or safe next step | Evidence |
|---|---|---|---|---|---|---|
| **I-01** | Task 2 test helper `tests/helpers/testDb.js` (refresh route test support) | Helper ended the pg pool before stopping PostgreSQL and had no stop-only method, so a simulated outage surfaced a client-side "pool already ended" error instead of the real outage path | A teammate could not reproduce the real 503 path with the shared helper; the 503 could be mistaken for verified when only the custom Subtask 1 harness simulated it | **Fixed** | Added `stopPostgres()` and made `stop()` stop PostgreSQL before ending the pool. Re-verified: stopped PostgreSQL returned health 503 degraded/down and refresh 503 `DATABASE_UNAVAILABLE`, then cleanup resolved. Task 2 integration tests 11/11 | Subtask 1 environment note; W-13, W-14; Task 2 `tests/helpers/testDb.js` |
| **I-02** | Task 3 validator and console (manual upload route) | Header-level rejections (missing, changed, unexpected, personal-data columns) returned before the row loop, so `reportingPeriod` was missing and `dataLabel` was null even when the file carried `reporting_month` and `data_label`; console showed "Not available" and "Unknown" | After a rejected file the user could not confirm the reporting month or data label of the file, and saw a misleading "Unknown" label | **Fixed** | Header-level failures now derive `reportingMonth` and allowed data labels from the `reporting_month` and `data_label` columns only (no other columns read; personal values not echoed); console shows "Not available" instead of "Unknown". Re-verified with changed, missing, unexpected and personal-data files | Subtask 2 observation; W-02 to W-05, W-07, W-09; screenshots 01–02 |
| **I-03** | Task 3 server and console — HTTP 413 oversized request (manual upload route) | The 413 `PAYLOAD_TOO_LARGE` response had no error details or Fix hint, and the console hint always said the attempt was recorded in history although a 413 body is rejected before any batch is created | A user over the request limit was not told the safe upload size and was told the attempt was in history when no history row existed | **Fixed** | Server returns one `PAYLOAD_TOO_LARGE` file detail with the Fix hint "Reduce the file to 102400 bytes (100 KB) or fewer, then upload again."; console chooses the hint by whether `importBatchId` is present. Re-verified: 413 has the Fix hint, history and stored rows unchanged | Subtask 2 Section 6 and V-07; W-06, W-09; screenshot 03 |
| **I-04** | Task 3 upload size limits (manual upload route) | Two limits apply: request body 256 KiB (262144 bytes) and validator content 100 KiB (102400 bytes). A file between them passes the request reader and is rejected by the validator as HTTP 422 `FILE_TOO_LARGE` | A CSV between 100 KiB and 256 KiB gets a 422 validation rejection recorded in history instead of a 413 request rejection, which can look inconsistent unless the two limits are known | **Safe workaround** | Keep upload CSVs at or under **102400 bytes (100 KB)**; both paths state that limit and the same Fix hint. Boundary confirmed: 300 KiB gives 413 with no batch, 120 KiB gives 422 `FILE_TOO_LARGE` with FAILED batch MIMP-0006 | Subtask 2 AL-05; W-06, W-07 |
| **I-05** | Task 3 in-memory store (manual upload route) | Imported rows and import history live in memory and reset whenever the Task 3 server stops or restarts | Rows and history are lost on restart and the dashboard shows no data until the sample is uploaded again; persistence is not implemented or claimed | **Open** | Keep the Task 3 server running for the review session, or upload the sample again after a restart. Safe next step: add a persistent store behind the same routes, then test upload, restart, and confirm rows and history remain with in-place updates. Do not claim persistence works | Subtask 2 AL-02 and Section 8 item 4 |
| **I-06** | Task 3 live source (manual upload route) | Live Flodesk is not connected (`NOT_CONNECTED`) and the validator rejects the `MANUAL_EXPORT` label without `--allow-manual-export`, which needs written CWS approval that is not recorded | Only the SIMULATED sample and altered copies have been uploaded; a real Flodesk export has not been uploaded or verified and no figure is real CWS Flodesk data | **Open** | Continue using only the SIMULATED sample and label it as such. Safe next step: ask the mentor or programme staff for written CWS approval, start the route with `--allow-manual-export` for the approved export, upload it, and confirm the real data label and values. Do not claim live upload works | Subtask 2 AL-01, AL-06; W-01 labels |
| **I-07** | Task 2 live source (automatic refresh route) | Live GA4 access is not approved or configured (`GA4_PROPERTY_ID`, `GA4_CLIENT_ID`, `GA4_CLIENT_SECRET`, `GA4_REFRESH_TOKEN` are NOT SET); every response reports `PENDING_AUTHORIZATION` and refreshes use the bundled synthetic dataset | The refresh route has only been exercised with synthetic data; live GA4 traffic has not been fetched or verified and no figure is real CWS website traffic | **Open** | Continue using the synthetic dataset with its `SYNTHETIC DATASET.` label. Safe next step: request approved GA4 read access through the mentor or programme staff, configure credentials outside the repository, run a live refresh, and confirm the live status label changes. Do not claim live GA4 refresh works | Subtask 1 AL-01, AL-05; W-10 labels |
| **I-08** | Task 2 and Task 3 servers (both routes) | Neither route implements authentication, authorization, or rate limiting; both are local prototype servers bound to loopback | Anyone who can reach the local server can trigger a refresh or upload; the workflow is for local prototype review only and must not be exposed on a public network as-is | **Open** | Run both routes on 127.0.0.1 for local review only and never expose them publicly. Safe next step: add authentication, rate limiting, TLS/reverse proxy, and access logging before any shared or hosted deployment, then retest both routes | Subtask 1 AL-03; Subtask 2 AL-04 |
| **I-09** | Task 2 and Task 3 workflow (both routes) | No scheduler or unattended refresh: Task 2 refreshes only when `POST /api/refresh/website-sessions` is called, and the Task 3 dashboard reports `autoRefreshEnabled` false and `MANUALLY_REFRESHED` | Updates are manual only; data does not refresh on a timetable and the dashboard does not change until someone runs a refresh or upload | **Open** | Follow the documented manual steps when a refresh or upload is needed and keep the dashboard labels visible. Safe next step: after authentication, live access, and a persistent store exist, add a scheduled job or task runner, verify runs do not overlap, and record the result. Do not claim scheduling works | Subtask 1 AL-04; Subtask 2 dashboard step; W-08 |
| **I-10** | Task 2 automatic refresh route — recovery after database restart | Subtask 1 exercised the database-unavailable failure (HTTP 503) but not the restart-and-retry half; retry after PostgreSQL is restarted remains unverified | Recovery after a real restart is expected because the upsert is idempotent, but it has not been observed in a recorded run | **Open** | After a 503, start PostgreSQL, confirm `GET /api/health` returns 200 with database "up", then retry `POST /api/refresh/website-sessions` and compare the result. Safe next step: with a local persistent PostgreSQL service, stop it, confirm 503, start it again, confirm health 200, retry, and confirm 30 updated and 0 inserted. Do not claim post-restart retry has been tested | Subtask 1 Section 7 item 4; W-13 (failure half only) |

### 5.1 Status distribution

| Status | Count | Issues | Meaning in this log |
|---|---|---|---|
| **Fixed** | 3 | I-01, I-02, I-03 | Changed in prototype-scope code and re-verified against the real Task 2 or Task 3 code in `workflow-issues-evidence.txt` |
| **Safe workaround** | 1 | I-04 | Not changed in code; a documented safe way to work within the prototype exists and the limit is stated |
| **Open** | 6 | I-05 to I-10 | Not resolved in the prototype; impact stated, safe next step given, not claimed as working |
| **Total** | **10** | I-01 to I-10 | Every issue states its impact, status, action or safe next step, and evidence |

---

## 6. Fixes Made in Prototype Scope

### 6.1 I-01 — Task 2 test helper outage path (`tests/helpers/testDb.js`)

**Problem before the fix.** `startTestDatabase()` returned only `{ pool, connectionString, stop }`. `stop()` ended the pool first and stopped PostgreSQL afterwards, so a caller could not stop PostgreSQL while keeping the pool open. Simulating an outage through the shared helper produced a client-side "pool already ended" error rather than the route's real `DATABASE_UNAVAILABLE` path.

**Change made.** Added an idempotent `stopPostgres()` closure with a `postgresRunning` flag, exposed it on the returned object, and made `stop()` call `stopPostgres()` before ending the pool (and still remove the temporary cluster folder). `stop()` remains safe after `stopPostgres()` has already been called.

**Why it is in prototype scope.** Only the test helper lifecycle changed; the Task 2 refresh route code was not changed. The helper is shared test support used to reproduce the documented failure.

**Re-verification.**

| Step | Check | Actual result |
|---|---|---|
| W-13 | `await db.stopPostgres()`, then `GET /api/health`, then `POST /api/refresh/website-sessions` | `stopPostgres` available and resolved without error (264 ms); health HTTP 503 degraded/down; refresh HTTP 503 `DATABASE_UNAVAILABLE` with the database-unavailable message; pool-closed error present: false; labels kept |
| W-14 | `await db.stop()` after `stopPostgres()` | Cleanup resolved immediately (0 ms), no timeout, no error; temporary cluster removed |
| W-10 | Normal start, health, refresh | PostgreSQL started by fixed helper; health HTTP 200 ok/up; refresh 30 inserted; sessions 30 |
| Task 2 integration | `npm run test:integration` | **11/11 PASS**, including the 503 and 500 integration tests |

### 6.2 I-02 — Task 3 rejected-upload reporting period and data label

**Problem before the fix.** In `validate-flodesk-email-open-rate.js`, header-level rejections returned before the row loop. The response therefore had no `reportingPeriod` and a null `dataLabel`, even when the CSV carried valid `reporting_month` and `data_label` columns. The response body did not show the batch metadata, and the console rendered a missing label as "Unknown".

**Change made.** Added `deriveHeaderFailureMetadata(header, dataRows)` in the validator. It reads only the `reporting_month` and `data_label` columns, skips blank or incomplete rows, collects the distinct allowed `data_label` values, and returns `reportingMonth` and `labels` only when the values are consistent. The header-level error return passes `reportingMonth` and `labels` into the existing `finish()` path, so both the response and the recorded FAILED batch carry the reporting period and allowed data label. No other column is read and no cell value from any other column is echoed. The private data-label enforcement still applies: a `MANUAL_EXPORT` label without the approval flag is not accepted as an allowed label. In `public/index.html` the missing-label fallback is now "Not available" instead of "Unknown".

**Why it is in prototype scope.** The route already derives these fields on successful and row-level uploads; the fix makes header failures report the same file metadata without changing the validation rules or accepting any rejected file.

**Re-verification.**

| Step | File | Expected metadata | Actual result |
|---|---|---|---|
| W-02 | `changed-column-open-rate.csv` (`reported_open_rate_pct` renamed to `open_rate_pct`) | HTTP 422; UNEXPECTED_COLUMN and MISSING_COLUMN each with Fix; period 2026-11; label SIMULATED | HTTP 422; both details with Fix hints; response and FAILED batch MIMP-0002 carry `reportingPeriod: "2026-11"` and `dataLabel: "SIMULATED"`; 0 accepted, 5 rejected, 5 stored |
| W-03 | `altered-missing-column.csv` (no `data_label` column) | HTTP 422 MISSING_COLUMN naming `data_label`; period 2026-11; `dataLabel` null because the file cannot state it | HTTP 422; detail MISSING_COLUMN with Fix hint; response and FAILED batch MIMP-0003 carry `reportingPeriod: "2026-11"` and `dataLabel: null`; 5 stored |
| W-04 | `altered-unexpected-column.csv` (`internal_note` added) | HTTP 422 UNEXPECTED_COLUMN naming `internal_note`; period 2026-11; label SIMULATED | HTTP 422; detail UNEXPECTED_COLUMN with Fix hint; response and FAILED batch MIMP-0004 carry `reportingPeriod: "2026-11"` and `dataLabel: "SIMULATED"`; 5 stored |
| W-05 | `altered-personal-data-column.csv` (`subscriber_email` added) | HTTP 422 PERSONAL_DATA_COLUMN naming `subscriber_email`; no fixture value echoed; period 2026-11; label SIMULATED | HTTP 422; PERSONAL_DATA_COLUMN; privacy found `subscriber_email` with 0 value matches; fixture value present in response: false; response and FAILED batch MIMP-0005 carry `reportingPeriod: "2026-11"` and `dataLabel: "SIMULATED"`; 5 stored |
| W-07 | 120 KiB padded body (under request limit, over content limit) | HTTP 422 FILE_TOO_LARGE with Fix hint; FAILED batch MIMP-0006 | HTTP 422; detail FILE_TOO_LARGE with the 102400-byte Fix hint; FAILED batch MIMP-0006; history 6; 5 stored |
| W-09 | Console HTML served by the real server | "Not available" fallback present, no "Unknown" fallback, `Fix:` rendering kept | HTTP 200; `notAvailableFallback: true`, `noUnknownFallback: true`, `fixRender: true` |

The missing-column case correctly leaves the data label empty: the file no longer contains a `data_label` column, and the route does not guess a label from other columns. The console shows "Not available", which states the file did not provide a label rather than implying one.

### 6.3 I-03 — Task 3 HTTP 413 error detail, Fix hint, and console history hint

**Problem before the fix.** The HTTP 413 response returned only a top-level `PAYLOAD_TOO_LARGE` error with no `details` array, so the console did not render a `Fix:` hint for the user. The console hint line also always said the attempt was recorded in history. A request over 262144 bytes is rejected by the request reader before any batch is created, so no history row exists for a 413.

**Change made.** In `manual-upload-server.js`, `HttpError` now accepts optional error details. A `payloadTooLargeError()` builder returns HTTP 413 `PAYLOAD_TOO_LARGE` with `error.message` "The upload body exceeds the 262144-byte request limit." and one file-scope detail with code `PAYLOAD_TOO_LARGE`, the same message, and the fix "Reduce the file to 102400 bytes (100 KB) or fewer, then upload again." The content limit `MAX_FILE_BYTES` is imported from the validator so the hint and the limit cannot drift apart. In `public/index.html`, the rejected hint now branches on `payload.importBatchId`: if a batch exists, the attempt is recorded in history; if not, the request was rejected before the import checks and was not recorded in history.

**Why it is in prototype scope.** The fix only adds the missing guidance and corrects the console's own status message; the request limit and the rejection behaviour are unchanged.

**Re-verification.**

| Step | Check | Actual result |
|---|---|---|
| W-06 | 300 KiB padded body | HTTP 413 `PAYLOAD_TOO_LARGE`; message names the 262144-byte request limit; one file detail with the 102400-byte Fix hint; no `importBatchId`; batches before 5, after 5; stored records 5 |
| W-09 | Console HTML | Both rejected hint strings present; hint branch chosen by `payload.importBatchId`; "Fix:" rendering present |

### 6.4 Task 5 test-harness alignment

The Subtask 2 harness `coding/manual-upload-test.js` builds the user-facing "hint" description for a rejected upload in `describeRejection()`. Before the I-03 fix every rejection with details was recorded in history, but a 413 now correctly has no batch. The helper was aligned with a `rejectHint(body)` function that selects the "recorded in history" message only when `body.importBatchId` exists and otherwise states the request was rejected before the import checks and was not recorded in history. The unit fixture in `coding/manual-upload-test.test.js` was updated to include `importBatchId: "MIMP-0003"` so the recorded-in-history expectation remains meaningful, and a new assertion covers the no-batch branch.

**Point-in-time records.** The Subtask 1 and Subtask 2 Markdown/Word reports, `*.txt` transcripts, and screenshots were captured before the Subtask 3 fixes. They are left unchanged as point-in-time records, as noted in `README.md` and `coding/README.md`. Subtask 3 re-verifies the fixed state in `workflow-issues-evidence.txt` and `docs/screenshots/subtask-3/`. If `npm run verify` is run later, the Subtask 1 and Subtask 2 records will be regenerated with the fixed behaviour, and their quoted excerpts should then be refreshed.

### 6.5 Regression results after the fixes

| Suite | Command | Result |
|---|---|---|
| Task 3 full tests | `npm test` in `M2/TASK_3/Task-3-Manual-Import/coding` | **55/55 PASS** |
| Task 2 integration tests | `npm run test:integration` in `M2/TASK_2/Task-2-Automatic-Source` | **11/11 PASS** |
| Task 5 all subtasks | `npm test` in `M2/TASK_5/Task-5-Testing-and-Handover/coding` | **21/21 PASS** — 6 refresh + 7 manual upload + 8 workflow issues |
| Subtask 3 evidence | `npm run evidence:issues` | **14/14 steps, 16/16 checks, 10 issues (3 Fixed, 1 Safe workaround, 6 Open)** |
| Subtask 3 verify | `npm run verify:issues` | Evidence, 8/8 tests, 3 Chrome screenshots captured |
| Task 2 full tests | `npm test` in the git repository clone | **37/37 PASS** (Section 11.4) |

---

## 7. Unresolved Issues — Impact and Safe Next Step

### 7.1 Safe workaround — I-04 (two upload size limits)

The Task 3 manual upload route enforces two limits:

| Limit | Value | Where enforced | Response when exceeded | History effect |
|---|---|---|---|---|
| Request body | 262144 bytes (256 KiB) | Request reader in `manual-upload-server.js` | HTTP 413 `PAYLOAD_TOO_LARGE`, no `importBatchId` | No batch created |
| File content | 102400 bytes (100 KiB) | Validator `MAX_FILE_BYTES` | HTTP 422 `VALIDATION_FAILED`, detail `FILE_TOO_LARGE`, FAILED batch recorded | FAILED batch row |

**Boundary evidence (this subtask).**

| File size | Observed result | History effect | Stored rows |
|---|---|---|---|
| Bundled SIMULATED sample (under 1 KB) | HTTP 200 SUCCESS, MIMP-0001 | SUCCESS batch | 5 |
| 120 KiB padded body | HTTP 422 `FILE_TOO_LARGE`, FAILED batch MIMP-0006, 102400-byte Fix hint | FAILED batch | 5 |
| 300 KiB padded body | HTTP 413 `PAYLOAD_TOO_LARGE`, 102400-byte Fix hint, no batch | No batch | 5 |

**Safe workaround.** Keep upload CSVs at or under **102400 bytes (100 KB)**. At that size both paths agree, both the 413 detail and the 422 `FILE_TOO_LARGE` detail state the same Fix hint, and the console hint is accurate for both outcomes. The dashboard and stored rows stay at 5 rows and 39.82% MATCH after both rejections.

**Known limit.** A CSV between 100 KiB and 256 KiB is still rejected as a 422 validation failure recorded in history rather than a 413 request rejection with no batch. That is intentional in the current design — the request reader allows a 256 KiB body so the validator can produce a row-level validation history — but it can look inconsistent unless the two limits are known. A future change could align the two limits or state both in the console; that is not part of this subtask.

### 7.2 Open issues — impact, safe next step, and what is not claimed

| Issue | Impact if left open | Safe next step when the prerequisite exists | What is not claimed |
|---|---|---|---|
| **I-05** — Task 3 in-memory store resets on restart | Imported rows and import history are lost whenever the Task 3 server stops; the dashboard shows no data until the sample is uploaded again | Keep the Task 3 server running for the review session, or upload the sample again after a restart. Safe next step: add a persistent store behind the same routes, then upload, restart, and confirm rows and history remain with in-place updates | Persistence is not implemented, not tested, and not claimed |
| **I-06** — Live Flodesk and approved `MANUAL_EXPORT` upload | Only the SIMULATED sample and altered copies have been uploaded; no real CWS Flodesk export has been verified and no figure is real CWS Flodesk data | Continue using only the SIMULATED sample and label it as such. Safe next step: ask the mentor or programme staff for written CWS approval, start the route with `--allow-manual-export` for the approved export, upload it, and confirm the real data label and values | Live Flodesk upload, approved manual export, and real CWS values are not claimed |
| **I-07** — Live GA4 refresh | Only the bundled synthetic dataset has been refreshed; no real CWS website traffic has been fetched or verified | Continue using the synthetic dataset with its `SYNTHETIC DATASET.` label. Safe next step: request approved GA4 read access through the mentor or programme staff, configure credentials outside the repository, run a live refresh, and confirm the live status label changes | Live GA4 refresh, credentials, and real CWS website traffic are not claimed |
| **I-08** — No authentication, authorization, or rate limiting | Anyone who can reach the local server can trigger a refresh or upload; the prototype must not be exposed on a public network as-is | Run both routes on 127.0.0.1 for local review only and never expose them publicly. Safe next step: add authentication, rate limiting, TLS/reverse proxy, and access logging before any shared or hosted deployment, then retest both routes | Authentication, authorization, rate limiting, TLS, and hosted deployment are not claimed |
| **I-09** — No scheduler or unattended refresh | Data does not refresh on a timetable; the dashboard does not change until someone runs a refresh or uploads a file | Follow the documented manual steps when a refresh or upload is needed and keep the dashboard labels visible. Safe next step: after authentication, live access, and a persistent store exist, add a scheduled job or task runner, verify runs do not overlap, and record the result | Scheduling, unattended refresh, and overlap protection are not claimed |
| **I-10** — Post-restart retry after database outage | The 503 failure half is verified (W-13), but recovery after PostgreSQL is restarted has not been observed in a recorded run | After a 503, start PostgreSQL, confirm `GET /api/health` returns 200 with database "up", then retry `POST /api/refresh/website-sessions`. Safe next step: with a local persistent PostgreSQL service, stop it, confirm 503, start it again, confirm health 200, retry, and confirm 30 updated and 0 inserted | Recovery after restart is expected from the idempotent upsert but is not claimed as tested |

**Statements not made in this report.** This report does not claim that: live GA4 refresh works; live Flodesk or an approved `MANUAL_EXPORT` upload works; imported rows or history persist across a Task 3 restart; either route has authentication, authorization, or rate limiting; either route refreshes on a schedule; retry after a database restart was observed; the Task 2 or Task 3 routes were tested concurrently or across multiple browsers; or any figure in the evidence is real CWS data.

---

## 8. What Still Needs Testing

The following items remain open after this subtask and are listed so the handover does not overstate what has been verified. The closed items from Subtask 1 (`404 NOT_FOUND`, `500 REFRESH_FAILED`, and the real database outage through the shared Task 2 helper) are noted separately.

| # | Item | Why it is not tested here | Safe way to test when available |
|---|---|---|---|
| 1 | Live GA4 refresh (I-07) | GA4 access is not approved or configured; all four GA4 credential variables are not set | Mentor or programme staff approves read access; credentials are configured outside the repository; run `POST /api/refresh/website-sessions` and confirm live status label and values |
| 2 | Live Flodesk export upload (I-06) | Live Flodesk is `NOT_CONNECTED`; no real export file is available | Obtain a real export and written CWS approval; upload through the console and confirm the real data label and stored rows |
| 3 | Approved `MANUAL_EXPORT` upload (I-06) | Requires written CWS approval; the validator rejects the label without `--allow-manual-export` | Once written approval is recorded, start the route with `--allow-manual-export`, upload the approved file, confirm the real label, and keep the approval reference |
| 4 | Persistence across Task 3 restarts (I-05) | Task 3 store is in memory by design in the prototype | Add a persistent store behind the same routes; upload, restart, confirm rows and history remain, and repeat an upload to confirm in-place update |
| 5 | Task 2 post-restart retry (I-10) | Subtask 1 stopped PostgreSQL and saw 503, but did not restart and retry | With a local persistent PostgreSQL service, stop it, confirm 503, start it, confirm health 200, retry refresh, confirm 30 updated and 0 inserted |
| 6 | Authentication, rate limiting, TLS, access logging (I-08) | Not implemented in either local prototype server | Add these before shared or hosted deployment, then retest both routes with and without valid credentials and with repeated requests |
| 7 | Scheduled or unattended refresh (I-09) | No scheduler exists; Task 3 dashboard reports `autoRefreshEnabled` false | After items 1, 4, and 6, add a scheduled job or task runner, confirm runs do not overlap, and record the result |
| 8 | Exact content and request size boundaries | Only sample size, 120 KiB, and 300 KiB were exercised; exact 102400 and 262144 boundaries and just-over values were not | Upload files at 102400 and 102401 bytes and at 262144 and 262145 bytes if the limit behaviour is changed; record status, Fix hint, and history effect |
| 9 | Real-export column changes | Only the sample and altered copies of the sample were tested | When a real export is available, compare its header with the eight-column template and record any column changes before uploading |
| 10 | Cross-browser and concurrent uploads | Chrome headless was used for screenshots; concurrent requests were not tested | Try the console in another browser and run two uploads concurrently against a fresh store; record the result |
| 11 | Handover guide and teammate trial | Subtask 4 deliverable after this issue log | Write non-programmer instructions, trial them with a teammate who did not write them, and update anything they could not follow |
| 12 | Task 2 refresh route code under a true server restart | W-13/W-14 stop and discard the throwaway embedded cluster; a persistent service restart is different | Covered by item 5 with a local persistent PostgreSQL service |

**Closed from the Subtask 1 untested list in this subtask:** Task 2 `404 NOT_FOUND` (W-11) and `500 REFRESH_FAILED` with rollback message and FAILED audit run (W-12) were verified against the real app with no product change; the shared helper now reproduces the real outage path (W-13, W-14).

---

## 9. Secrets and Personal Data Excluded from the Record

| Check | Method | Result |
|---|---|---|
| Secret scan of the complete Subtask 3 record | `scanRecordForSecrets` checks the full transcript for the runtime database password, connection URI, host:port value, and key/token patterns | **0 matches** (`Matches found: 0`) |
| Sensitive-data scan of the complete record | `scanRecordForSensitiveData` checks email-address values, key/token patterns, assigned secret literals, and the runtime personal-fixture value | **0 matches** (`Matches found: 0`) |
| Personal fixture value in responses | The personal-data test uploads a file with a `subscriber_email` column; the harness asserts the response contains no email-address value and checks the exact fixture value at runtime without printing it | Fixture value present in response: **false**; `personalDataValueMatches: 0`; `personalDataColumnsFound: ["subscriber_email"]` |
| Personal fixture value in screenshots | The screenshot capture script checks the visible page text before saving and refuses to save if the fixture value appears; screenshots were also inspected | Not present; 3 screenshots saved |
| Credentials in Task 2 verification | The throwaway PostgreSQL password is generated at runtime in memory and removed with the temporary cluster; no `.env` file is read | Only credential status labels such as `NOT SET` or `PENDING_AUTHORIZATION` appear; no credential value is printed |
| Donor or subscriber personal data | No real donor, subscriber, or campaign data is used anywhere; Task 3 uses only the bundled SIMULATED sample and synthetic altered copies | No real personal data in code, transcript, screenshots, or documents |

**Capture guard note.** The Task 3 fixture `test-files/altered-personal-data-column.csv` contains a synthetic subscriber value. It is never printed in the transcript or screenshots, and the harness reports only the column name `subscriber_email` and match counts. The record states that the value is synthetic; it is not a real personal value.

---

## 10. Browser Screenshots

Three real Chrome screenshots were captured from the real Task 3 server on a fresh in-memory store after the fixes, using `coding/capture-workflow-issue-screenshots.js` (Playwright channel `chrome`, headless, viewport 1440 × 1024). The manifest is `docs/screenshots/subtask-3/README.md` and the capture log is `coding/workflow-issue-screenshot-log.json`.

| # | File | Scenario | What it shows |
|---|---|---|---|
| 1 | `screenshots/subtask-3/01-changed-column-rejected-metadata.png` | Changed column: `reported_open_rate_pct` renamed to `open_rate_pct` in the SIMULATED sample | Rejected panel reports reporting period `2026-11` and data label `SIMULATED`, lists `UNEXPECTED_COLUMN` and `MISSING_COLUMN` with `Fix:` hints, shows the rejected hint and history count 2, and leaves the valid MIMP-0001 rows in place |
| 2 | `screenshots/subtask-3/02-missing-column-rejected-metadata.png` | Missing column: `data_label` removed | Rejected panel reports reporting period `2026-11` and data label `Not available` (not "Unknown"), lists `MISSING_COLUMN` naming `data_label` with a `Fix:` hint, history count 3 |
| 3 | `screenshots/subtask-3/03-oversized-413-fix-hint.png` | Oversized request: 300 KiB padded body | Rejected panel shows `PAYLOAD_TOO_LARGE` with the 102400-byte `Fix:` hint and the corrected hint that the request was rejected before the import checks and was not recorded in history; history stays at 3 and no batch is added |

![Changed-column rejection keeps reporting period 2026-11 and data label SIMULATED](screenshots/subtask-3/01-changed-column-rejected-metadata.png)

*Screenshot 1 — changed-column rejection now keeps `reportingPeriod: 2026-11` and `dataLabel: SIMULATED` on the rejected panel and in the history row, with both Fix hints shown.*

![Missing-column rejection keeps reporting period 2026-11 and shows Not available for the absent data label](screenshots/subtask-3/02-missing-column-rejected-metadata.png)

*Screenshot 2 — missing `data_label` column rejection still reports the reporting period and shows "Not available" instead of "Unknown", with the missing-column Fix hint.*

![Oversized request 413 shows the 102400-byte Fix hint and says the attempt was not recorded in history](screenshots/subtask-3/03-oversized-413-fix-hint.png)

*Screenshot 3 — HTTP 413 `PAYLOAD_TOO_LARGE` now carries the 102400-byte Fix hint and an accurate history hint; history and stored rows are unchanged.*

**Capture checks.** The capture script asserts after each screenshot that the expected panel text is present, that the final 413 hint states the attempt was not recorded in history, and that the history count is unchanged by the 413. Only the deliberate 422 and 413 console responses appear during the captures; no script errors occur. The complete capture log records the scenario, file, and assertions for each image.

---

## 11. Automated Tests and Repeatable Evidence

### 11.1 Verification harness and steps

`coding/workflow-issues-test.js` is the Subtask 3 harness. It runs two phases against the real code: Phase A starts the real Task 3 manual upload server on an ephemeral loopback port with a fresh in-memory store; Phase B loads the real Task 2 test helper `tests/helpers/testDb.js` and starts the real Task 2 app against a throwaway PostgreSQL 18 cluster. Each step records `Request`, `Expected result`, `Actual result`, the captured response, and `Step result: PASS/FAIL`.

| Step | Phase | Action | Actual result | Result |
|---|---|---|---|---|
| W-01 | A — Task 3 | Baseline upload of SIMULATED sample | HTTP 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 0 updated, 5 stored, labels kept | PASS |
| W-02 | A | Changed-column fixture | HTTP 422; UNEXPECTED_COLUMN and MISSING_COLUMN with Fix hints; period 2026-11, label SIMULATED on response and FAILED batch MIMP-0002; 5 stored | PASS |
| W-03 | A | Missing `data_label` column | HTTP 422 MISSING_COLUMN with Fix hint; period 2026-11, `dataLabel: null` on response and FAILED batch MIMP-0003; 5 stored | PASS |
| W-04 | A | Unexpected `internal_note` column | HTTP 422 UNEXPECTED_COLUMN with Fix hint; period 2026-11, label SIMULATED on response and FAILED batch MIMP-0004; 5 stored | PASS |
| W-05 | A | Personal-data `subscriber_email` column | HTTP 422 PERSONAL_DATA_COLUMN; privacy found column, 0 value matches, no value echoed; period 2026-11, label SIMULATED; FAILED batch MIMP-0005; 5 stored | PASS |
| W-06 | A | 300 KiB oversized request | HTTP 413 `PAYLOAD_TOO_LARGE`; one file detail with 102400-byte Fix hint; no `importBatchId`; batches before 5, after 5; 5 stored | PASS |
| W-07 | A | 120 KiB body between the two limits | HTTP 422 `FILE_TOO_LARGE` with 102400-byte Fix hint; FAILED batch MIMP-0006; history 6; 5 stored | PASS |
| W-08 | A | Records, history, and dashboard after all rejections | Records 5 rows (MANUAL/SIMULATED/2026-11/MIMP-0001); history 6 (1 SUCCESS, 5 FAILED); dashboard 39.82% MATCH, `MANUALLY_REFRESHED`, `autoRefreshEnabled: false`, `NOT_CONNECTED`, last batch MIMP-0001 | PASS |
| W-09 | A | Console HTML from real server | `Not available` fallback present, no `Unknown` fallback, both rejected hint strings, `importBatchId` branch, `Fix:` rendering | PASS |
| W-10 | B — Task 2 | Fixed helper start, health, refresh, sessions | Health 200 ok/up; refresh 200 SUCCESS, 30 received, 30 inserted, 0 updated; labels `SYNTHETIC DATASET.` / `PENDING_AUTHORIZATION`; sessions 30 | PASS |
| W-11 | B | Unknown route `GET /api/no-such-route` | HTTP 404 `NOT_FOUND`, message "No API route matches GET /api/no-such-route.", labels kept | PASS |
| W-12 | B | Induced save failure with table temporarily renamed, then restored | HTTP 500 `REFRESH_FAILED` with rollback message; labels kept; audit run FAILED/REFRESH_FAILED; stored rows 30; health after restore 200 ok/up | PASS |
| W-13 | B | `stopPostgres()` while pool stays open, then health and refresh | Stop resolved in 264 ms; health 503 degraded/down; refresh 503 `DATABASE_UNAVAILABLE`; pool-closed error false; labels kept | PASS |
| W-14 | B | `stop()` after `stopPostgres()` | Cleanup resolved in 0 ms, no timeout, no error; temporary cluster removed | PASS |

### 11.2 Evidence checks and record

`coding/workflow-issues-evidence.txt` is the captured transcript (1543 lines) written by `coding/run-workflow-issues-evidence.js`. It contains the 14 steps with expected and actual results, the issue log section (I-01 to I-10), an untested-path closure section, a step-results table, the sensitive-data scan, and 16 checks WI-EV-01 to WI-EV-16. All 16 passed.

| Check | Description |
|---|---|
| WI-EV-01 | Valid SIMULATED sample upload still accepted after the fixes (MIMP-0001, 5 inserted, 5 stored, labels kept) |
| WI-EV-02 | Changed-column rejection reports `reportingPeriod: 2026-11` and `dataLabel: SIMULATED` on the response and FAILED batch, with both Fix hints |
| WI-EV-03 | Missing-column rejection reports `reportingPeriod: 2026-11` while `dataLabel` stays null (no `data_label` column to read) |
| WI-EV-04 | Unexpected-column rejection reports `reportingPeriod: 2026-11` and `dataLabel: SIMULATED` with an `internal_note` Fix hint |
| WI-EV-05 | Personal-data column rejection names `subscriber_email`, reports 0 value matches, echoes no value, and keeps `reportingPeriod: 2026-11` and `dataLabel: SIMULATED` |
| WI-EV-06 | Oversized 413 response includes a `PAYLOAD_TOO_LARGE` detail with a 102400-byte Fix hint, no `importBatchId`, and no batch or history change |
| WI-EV-07 | 120 KiB body produced HTTP 422 `FILE_TOO_LARGE` with the 102400-byte Fix hint and a recorded FAILED batch (two-limit boundary confirmed) |
| WI-EV-08 | After all fixed paths, 5 stored rows and 39.82% MATCH stay unchanged; history lists 1 SUCCESS and 5 FAILED batches (413/422 metadata corrected) |
| WI-EV-09 | Console HTML uses the "Not available" data-label fallback, no "Unknown" fallback, and selects the rejected hint by `payload.importBatchId` |
| WI-EV-10 | Task 2 helper starts PostgreSQL, health is up, refresh inserts 30 rows, and labels stay `SYNTHETIC DATASET.` / `PENDING_AUTHORIZATION` |
| WI-EV-11 | Unknown API path returned HTTP 404 `NOT_FOUND` with safe labels (closes a Subtask 1 untested path) |
| WI-EV-12 | Induced save failure returned HTTP 500 `REFRESH_FAILED` with rollback message, FAILED audit run, no partial rows, and health recovered (closes a Subtask 1 untested path) |
| WI-EV-13 | Task 2 helper `stopPostgres()` produced a real database outage: health 503 degraded/down and refresh 503 `DATABASE_UNAVAILABLE` (no pool-closed error) |
| WI-EV-14 | Task 2 helper `stop()` resolved cleanly after `stopPostgres()` (idempotent outage teardown, temporary cluster removed) |
| WI-EV-15 | Complete record secret and personal-data scan found 0 matches |
| WI-EV-16 | Every issue in the log lists its impact and a status of Fixed, Safe workaround, or Open; every step recorded expected and actual results |

**Transcript footer.** `Result: 16/16 checks passed.` · `Steps passed: 14/14.` · `Issues: 10 (Fixed 3, Safe workaround 1, Open 6).` · `Finished: 2026-12-24T15:12:17.144Z`.

### 11.3 Automated tests

`coding/workflow-issues.test.js` contains eight tests using the Node test runner:

| # | Test | What it proves |
|---|---|---|
| 1 | Issue log completeness | 10 issues, statuses 3 Fixed / 1 Safe workaround / 6 Open, covers both Task 2 and Task 3, and each open action includes a "Do not claim" boundary |
| 2 | Task 3 validator metadata | Changed, unexpected, and missing fixtures produce the expected `reportingMonth`, `labels`, and null label handling without reading other columns |
| 3 | Personal-data validator handling | Personal-data rejection names the column, reports 0 value matches, and does not echo the fixture value |
| 4 | Task 3 server and console source | 413 detail and Fix hint source checks; console "Not available" fallback and `importBatchId` hint branch checks |
| 5 | Task 2 helper source | `stopPostgres()` exists, is exposed on the returned object, and is awaited before `pool.end()` |
| 6 | Rejection hint helper | `rejectHint()`/`describeRejection()` select the history message by `importBatchId` and the not-recorded message when no batch exists |
| 7 | Live harness run | Runs `runWorkflowIssuesTest()` end to end and asserts 16/16 checks, 14 steps, statuses, key evidence concepts, and both scans at 0 |
| 8 | Captured evidence file | Asserts `workflow-issues-evidence.txt` has 14 expected/actual pairs, 16/16, 14/14, issue status lines, no email-address value, no fixture value, and both scan lines at 0 |

Task 5 runs all three suites together with `npm test`: 6 refresh route tests + 7 manual upload tests + 8 workflow issue tests = **21/21 PASS**.

### 11.4 Regression context in the repository clone

The authoring workspace is not a git repository, so the Task 2 unit test that verifies `.env` files are not tracked by git cannot pass there. The Task 2 integration suite (the relevant runtime coverage for the helper change) passes 11/11 in the workspace, and the full Task 2 suite passes **37/37** in the git repository clone. The Task 2 route code itself was not modified in this subtask. Task 3's full suite passes **55/55**, and the full Task 5 suite passes **21/21** in both the workspace and the repository clone.

One environment note: in a Windows checkout where `core.autocrlf` produces CRLF line endings, one pre-existing Task 3 upload-server test builds a CSV by splitting the sample file on a line feed only, so the appended column lands after a carriage return. On an LF checkout and in the workspace the suite passes 55/55; no Task 3 source differs between the two copies. This is a test-file line-ending sensitivity in Task 3, not a change or regression from this subtask.

---

## 12. Changes Made in This Subtask

| File | Change | Reason | Verification |
|---|---|---|---|
| Task 2 `tests/helpers/testDb.js` | Added `stopPostgres()` and stop-before-pool lifecycle in `stop()` | I-01: let the shared helper reproduce the real 503 outage path | W-10, W-13, W-14; Task 2 integration 11/11 |
| Task 3 `coding/validate-flodesk-email-open-rate.js` | Added `deriveHeaderFailureMetadata()` reading only `reporting_month` and `data_label`; header failures return the derived metadata | I-02: keep reporting period and allowed data label on rejected uploads without echoing personal values | W-02 to W-05, W-07; Task 3 tests 55/55 |
| Task 3 `coding/manual-upload-server.js` | `HttpError` optional details; `payloadTooLargeError()` returns 413 with one `PAYLOAD_TOO_LARGE` file detail and 102400-byte Fix hint | I-03: tell the user the safe upload size on a 413 | W-06; Task 3 tests 55/55 |
| Task 3 `coding/public/index.html` | Data-label fallback "Not available"; rejected hint branches on `payload.importBatchId` | I-02, I-03: remove misleading "Unknown" and false history message | W-09; screenshots 01–03 |
| Task 5 `coding/manual-upload-test.js` | Added `rejectHint(body)` and used it in `describeRejection()` | Align Subtask 2 harness with the fixed 413 behaviour (no batch means not recorded) | Task 5 tests 21/21 |
| Task 5 `coding/manual-upload-test.test.js` | Added `importBatchId` to the rejection builder fixture | Keep the recorded-in-history expectation valid | Task 5 tests 21/21 |
| Task 5 `coding/workflow-issues-test.js` | New 14-step verification harness and `ISSUE_LOG` | Subtask 3 re-verification and issue log data | 14/14 steps, 16/16 checks |
| Task 5 `coding/run-workflow-issues-evidence.js` | New runner writing `workflow-issues-evidence.txt` | Repeatable evidence capture | Writes 1543-line transcript, exits non-zero on failure |
| Task 5 `coding/workflow-issues.test.js` | New 8-test suite | Automated checks for issue log, fixes, helper, live run, evidence file | 8/8 PASS |
| Task 5 `coding/capture-workflow-issue-screenshots.js` | New Chrome capture script for the three fixed panels | Browser evidence with personal-value guard | 3 PNGs, README, capture log |
| Task 5 `coding/package.json` | Extended `test`, `evidence`, `screenshots`, `verify`; added `:issues` variants | Run Subtask 3 with the same commands | `npm test` 21/21; `verify:issues` passes |
| Task 5 `coding/build-docx.py` | Supports `3` (full report) and `3-log` (short issue log) | Produce Word versions | Builds both `.docx` files |
| Task 5 `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` / `.docx` | New short standalone issue log | Done-when deliverable | 10 issues with impact and status |
| Task 5 `docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md` / `.docx` | New full report (this document) | Review and fix record | Built with `build-docx.py 3` |
| Task 5 `docs/screenshots/subtask-3/` | 3 PNGs, `README.md` | Fixed rejected-upload panels | Verified visually and by assertions |
| Task 5 `coding/workflow-issues-evidence.txt` | Generated transcript | Primary evidence | 14/14, 16/16, 0 matches |
| Task 5 `coding/workflow-issue-screenshot-log.json` | Capture log | Screenshot manifest and assertions | 3 entries |
| Task 5 `README.md` and `coding/README.md` | Updated for Subtask 3, files, commands, statuses, point-in-time note | Handover and repeatability | Checked against files |

**Not changed:** Task 2 refresh route code; Task 3 upload validation rules, template columns, or size limits; Task 3 store; Subtask 1 and Subtask 2 reports, transcripts, and screenshots (kept as point-in-time records).

---

## 13. Done-When Traceability

| Done-when clause | Where it is satisfied | Evidence |
|---|---|---|
| The issue log lists each issue found | Standalone issue log Section 2; this report Section 5 | I-01 to I-10 (10 issues) |
| The issue log lists each issue's impact | Issue log "Impact" column; this report Section 5 and Section 7 | Every row has an impact statement |
| The issue log lists whether each issue was fixed, has a safe workaround, or remains open | Issue log "Status" column; this report Section 5 and Section 5.1 | Fixed 3 (I-01 to I-03), Safe workaround 1 (I-04), Open 6 (I-05 to I-10); WI-EV-16 |
| Both route tests were reviewed | This report Section 4 | Subtask 1 and Subtask 2 records and transcripts reviewed; observations mapped to issues |
| Issues within prototype scope were fixed | This report Section 6 | I-01, I-02, I-03 fixed and re-verified (W-02 to W-07, W-09, W-13, W-14) |
| Unresolved issues state impact and a safe next step | This report Section 7; issue log "Action or safe next step" column | I-04 to I-10 |
| No untested route is claimed as working | This report Section 7.2 "Statements not made", Section 8, Section 15; warning banner | Explicit not-claimed list; sample/simulated labels preserved |
| Record contains no secrets or personal values | Section 9; evidence scan | `Matches found: 0` for secret and sensitive-data scans; personal fixture value not printed or captured |

---

## 14. Rubric Alignment — Testing and Handover (20)

| Rubric expectation | How this subtask meets it | Where to check |
|---|---|---|
| Review both route tests from start to finish | Both Subtask 1 (12-step refresh route) and Subtask 2 (15-step manual upload route) records are reviewed, with observations traced to the real code | Section 4; issue log |
| Record what failed and any fixes or limits | 10 issues logged with impact and status; 3 fixed and re-verified; 1 safe workaround; 6 open with impact and safe next step | Section 5; standalone issue log |
| Do not claim an untested route works | Every open issue states what is not claimed; live GA4, live Flodesk, approved `MANUAL_EXPORT`, persistence, auth, scheduling, and post-restart retry are explicitly not claimed; sample/simulated labels kept visible | Section 7.2; Section 8; banner |
| Use sample data when live access is unavailable and record what still needs testing | Sample and SIMULATED data only; 12 remaining test items listed with reasons and safe ways to test | Section 8; data labels in Sections 3.5 and 5 |
| Handle credentials and personal data safely | Runtime-generated throwaway database password not printed; personal-data fixture value never printed or captured; scans find 0 matches | Section 9; evidence footer |
| Ask mentor or programme staff for access approvals; check process questions with CWS Media contact | Safe next steps for I-06 and I-07 name the mentor or programme staff for written approval; Section 16 names the CWS Media contact for process questions | Sections 7.2 and 16 |
| Evidence is real, captured, and repeatable | 14/14 steps against real Task 2 and Task 3 code, 16/16 checks, 8/8 automated tests, 3 real Chrome screenshots, one-command `verify:issues` | Section 11; Appendix A; Section 10 |
| Handover readiness | Short standalone issue log for a non-programmer audience, exact manual steps and safe workarounds, clear open-item next steps, and documented commands for a teammate | Issue log; Sections 7, 16, Appendix C |

---

## 15. Remaining Limitations and Boundaries

1. **Sample and simulated data only.** No live GA4 traffic, live Flodesk export, or approved `MANUAL_EXPORT` file was used; no figure is real CWS data.
2. **Prototype scope fixes only.** The three fixes touch a test helper, validator metadata extraction, the 413 error body, and the console display/hint. No persistence, authentication, scheduling, or live integration was added.
3. **Open items remain open.** I-05 to I-10 are documented with impact and safe next steps and are not claimed as working.
4. **Point-in-time records.** Subtask 1 and Subtask 2 reports, transcripts, and screenshots were captured before these fixes and are left as point-in-time records; Subtask 3 evidence is the current fixed-state record.
5. **Embedded database in verification.** Task 2 Phase B uses a throwaway local PostgreSQL 18 cluster from the shared helper, not a persistent service; the post-restart retry (I-10) needs a persistent service to observe.
6. **Single environment and browser.** Verification ran on Windows with Node v24 and Chrome headless at 1440 × 1024; other browsers, operating systems, and concurrent use were not tested.
7. **Issue log is current as of 24 December 2026.** When live access, persistence, authentication, or scheduling is added, the issue statuses must be updated and the evidence re-run.
8. **Handover instructions and teammate trial are Subtask 4.** This subtask produces the issue log and technical record that Subtask 4 turns into non-programmer instructions and tests with a teammate.
9. **No security penetration test.** The absence of authentication and rate limiting (I-08) is recorded as a known limitation; no penetration or load testing was performed.
10. **Exact size boundaries not exhaustively tested.** Sizes tested were the bundled sample, 120 KiB, and 300 KiB; exact byte boundaries remain in Section 8 item 8.

---

## 16. Maintenance and Next Steps

### 16.1 For the team and mentor or programme staff

1. **Access approvals.** Ask the mentor or programme staff for approved GA4 read access (I-07) and written CWS approval for any real Flodesk export or `MANUAL_EXPORT` upload (I-06). Check process questions with the CWS Media contact where available. Record approvals outside the repository and never place credentials in code, screenshots, or shared documents.
2. **Close I-05 (persistence).** Add a persistent store behind the same Task 3 routes, keeping the same validations, labels, and console messages; test upload, restart, row/history retention, and repeat-upload update.
3. **Close I-10 (post-restart retry).** Use a local persistent PostgreSQL service: stop it, confirm 503, start it, confirm health 200, retry refresh, and confirm 30 updated and 0 inserted.
4. **Close I-08 and I-09 (deployment and scheduling).** Add authentication, rate limiting, TLS/reverse proxy, and access logging before any shared deployment; then add a scheduler or task runner, verify runs do not overlap, and retest both routes.
5. **Align the upload size limits if desired (I-04).** If the product decision is to make the two limits behave identically, change the request limit or the validator limit together and update the 413 and `FILE_TOO_LARGE` messages, console hints, and tests.
6. **Carry the issue log into Subtask 4.** Use the safe workaround (CSV at or under 102400 bytes), the sample/simulated labels, and the open-item caveats in the handover guide; the teammate trial should confirm the guide states what is and is not connected.

### 16.2 Updating this record when an issue is resolved

1. Change the issue status and action in `coding/workflow-issues-test.js` (`ISSUE_LOG`) and in `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md`, and update the counts in this report.
2. Add or adjust verification steps in the harness for the new behaviour.
3. Run `npm run verify:issues` from `coding/` to regenerate `workflow-issues-evidence.txt`, rerun the 8 tests, and recapture the 3 screenshots.
4. Rebuild Word files with `python build-docx.py 3` and `python build-docx.py 3-log`.
5. Re-run the full Task 5 suite with `npm test` and check Task 2 and Task 3 tests if their code changed.

---

## 17. Conclusion

Both Task 5 route tests were reviewed against the real Task 2 and Task 3 code, and ten workflow issues were recorded in a short issue log: **3 Fixed**, **1 Safe workaround**, and **6 Open**. The three in-scope fixes make the shared Task 2 test helper reproduce the real database outage path, keep the reporting period and allowed data label on rejected Task 3 uploads without echoing personal values, and give HTTP 413 responses an actionable 100 KB Fix hint and an accurate console history message. All three were re-verified against the real code in 14/14 steps, with 16/16 checks, 8/8 automated tests, 3 real Chrome screenshots, and 0 secret or personal-data matches. Nothing unresolved is presented as working: live GA4, live Flodesk, approved manual export, persistence, authentication, scheduling, and post-restart retry are explicitly open with their impact and safe next step. The issue log is ready to drive the Subtask 4 handover instructions and teammate trial.

---

## 18. References

| Reference | Location |
|---|---|
| Subtask 3 short issue log | `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` / `.docx` |
| Subtask 3 full report | `docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md` / `.docx` (this document) |
| Subtask 3 evidence transcript | `coding/workflow-issues-evidence.txt` (14/14 steps, 16/16 checks, 1543 lines) |
| Subtask 3 harness | `coding/workflow-issues-test.js` |
| Subtask 3 evidence runner | `coding/run-workflow-issues-evidence.js` |
| Subtask 3 automated tests | `coding/workflow-issues.test.js` (8 tests) |
| Subtask 3 screenshot capture | `coding/capture-workflow-issue-screenshots.js`; `docs/screenshots/subtask-3/01–03`; `docs/screenshots/subtask-3/README.md`; `coding/workflow-issue-screenshot-log.json` |
| Subtask 1 report and evidence | `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md`; `coding/refresh-route-test-evidence.txt` |
| Subtask 2 report and evidence | `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md`; `coding/manual-upload-test-evidence.txt` |
| Task 2 app and helper | `M2/TASK_2/Task-2-Automatic-Source/backend/src/app.js`; `tests/helpers/testDb.js` |
| Task 3 app and validator | `M2/TASK_3/Task-3-Manual-Import/coding/manual-upload-server.js`; `validate-flodesk-email-open-rate.js`; `manual-import-store.js`; `public/index.html`; `public/dashboard.html` |
| Task 5 coding guide | `coding/README.md` |
| Task 5 task guide | `README.md` |
| Word builder | `coding/build-docx.py` (`python build-docx.py 3`; `python build-docx.py 3-log`) |

---

## 19. Appendix A — Captured Workflow Issues Evidence (16/16)

The complete transcript is `coding/workflow-issues-evidence.txt`. Its footer and checks are reproduced below exactly as captured.

```text
Result: 16/16 checks passed.
Steps passed: 14/14.
Issues: 10 (Fixed 3, Safe workaround 1, Open 6).
Finished: 2026-12-24T15:12:17.144Z
```

```text
PASS  WI-EV-01 Valid SIMULATED sample upload still accepted after the fixes (MIMP-0001, 5 inserted, 5 stored, labels kept)
PASS  WI-EV-02 Changed-column rejection reports reportingPeriod 2026-11 and dataLabel SIMULATED on the response and FAILED batch, with both Fix hints
PASS  WI-EV-03 Missing-column rejection still reports reportingPeriod 2026-11 while dataLabel stays null (no data_label column to read)
PASS  WI-EV-04 Unexpected-column rejection reports reportingPeriod 2026-11 and dataLabel SIMULATED with an internal_note Fix hint
PASS  WI-EV-05 Personal-data column rejection names subscriber_email, reports 0 value matches, echoes no value, and keeps reportingPeriod 2026-11 + dataLabel SIMULATED
PASS  WI-EV-06 Oversized 413 response now includes a PAYLOAD_TOO_LARGE detail with a 102400-byte Fix hint, no importBatchId, and no batch/history change
PASS  WI-EV-07 120 KiB body produced HTTP 422 FILE_TOO_LARGE with the 102400-byte Fix hint and a recorded FAILED batch (two-limit boundary confirmed)
PASS  WI-EV-08 After all fixed paths, 5 stored rows and 39.82% MATCH stay unchanged; history lists 1 SUCCESS and 5 FAILED batches (413/422 metadata corrected)
PASS  WI-EV-09 Console HTML uses the "Not available" data-label fallback, no "Unknown" fallback, and selects the rejected hint by payload.importBatchId
PASS  WI-EV-10 Task 2 helper starts PostgreSQL, health is up, refresh inserts 30 rows, and labels stay SYNTHETIC DATASET. / PENDING_AUTHORIZATION
PASS  WI-EV-11 Unknown API path returned HTTP 404 NOT_FOUND with safe labels (closes a Subtask 1 untested path)
PASS  WI-EV-12 Induced save failure returned HTTP 500 REFRESH_FAILED with rollback message, FAILED audit run, no partial rows, and health recovered (closes a Subtask 1 untested path)
PASS  WI-EV-13 Task 2 helper stopPostgres() produced a real database outage: health 503 degraded/down and refresh 503 DATABASE_UNAVAILABLE (no pool-closed error)
PASS  WI-EV-14 Task 2 helper stop() resolved cleanly after stopPostgres() (idempotent outage teardown, temporary cluster removed)
PASS  WI-EV-15 Complete record secret and personal-data scan found 0 matches
PASS  WI-EV-16 Every issue in the log lists its impact and a status of Fixed, Safe workaround, or Open; every step recorded expected and actual results
```

### Step results table (from the transcript)

| Step | Expected | Actual | Result |
|---|---|---|---|
| W-01 | Valid upload accepted, MIMP-0001, 5 stored, labels kept | HTTP 200 SUCCESS, MIMP-0001, 5 inserted, 5 stored, labels kept | PASS |
| W-02 | Changed-column rejection with period, label, two Fix hints | HTTP 422, UNEXPECTED_COLUMN + MISSING_COLUMN, 2026-11 + SIMULATED, MIMP-0002 | PASS |
| W-03 | Missing-column rejection with period and null label | HTTP 422 MISSING_COLUMN, 2026-11, `dataLabel: null`, MIMP-0003 | PASS |
| W-04 | Unexpected-column rejection with period and label | HTTP 422 UNEXPECTED_COLUMN `internal_note`, 2026-11 + SIMULATED, MIMP-0004 | PASS |
| W-05 | Personal-data rejection, no echo, fixed metadata | HTTP 422 PERSONAL_DATA_COLUMN, 0 value matches, no value echoed, 2026-11 + SIMULATED, MIMP-0005 | PASS |
| W-06 | 413 with detail and Fix hint, no batch | HTTP 413, PAYLOAD_TOO_LARGE detail with 102400-byte Fix, no `importBatchId`, history 5 | PASS |
| W-07 | 120 KiB gives 422 FILE_TOO_LARGE with FAILED batch | HTTP 422 FILE_TOO_LARGE, MIMP-0006, history 6, rows 5 | PASS |
| W-08 | Records, history, dashboard remain correct | 5 rows, 6 batches (1 SUCCESS, 5 FAILED), 39.82% MATCH, MIMP-0001 last success | PASS |
| W-09 | Console fallback and hint branch present | HTTP 200, all source assertions true | PASS |
| W-10 | Fixed helper starts DB; health and refresh work | Health 200 up; refresh 30 inserted; sessions 30 | PASS |
| W-11 | 404 NOT_FOUND with labels | HTTP 404 NOT_FOUND; labels kept | PASS |
| W-12 | 500 REFRESH_FAILED with rollback and audit | HTTP 500 REFRESH_FAILED; rollback message; FAILED audit run; 30 rows; health recovered | PASS |
| W-13 | Real 503 outage through `stopPostgres()` | Health 503 degraded/down; refresh 503 DATABASE_UNAVAILABLE; no pool-closed error | PASS |
| W-14 | Clean cleanup after outage | `stop()` resolved in 0 ms; temporary cluster removed | PASS |

---

## 20. Appendix B — Captured Response Excerpts

Selected fields from the transcripts; full bodies are in `coding/workflow-issues-evidence.txt`.

### B.1 Changed-column rejection — fixed I-02 (W-02)

```json
{
  "status": "FAILED",
  "importMode": "MANUAL",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "metric": "Email Open Rate",
  "liveConnectionStatus": "NOT_CONNECTED",
  "reportingPeriod": "2026-11",
  "dataLabel": "SIMULATED",
  "simulated": true,
  "importBatchId": "MIMP-0002",
  "fileName": "changed-column-open-rate.csv",
  "summary": { "received": 5, "inserted": 0, "updated": 0, "rejected": 5, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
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

### B.2 Missing-column rejection — null label when the file has no `data_label` (W-03)

```json
{
  "status": "FAILED",
  "reportingPeriod": "2026-11",
  "dataLabel": null,
  "importBatchId": "MIMP-0003",
  "fileName": "altered-missing-column.csv",
  "error": {
    "code": "VALIDATION_FAILED",
    "details": [
      {
        "scope": "file",
        "code": "MISSING_COLUMN",
        "message": "Missing required column(s): data_label.",
        "fix": "Add the missing required column(s) to the header row: data_label."
      }
    ]
  }
}
```

### B.3 HTTP 413 oversized request — fixed I-03 (W-06)

```json
{
  "status": "FAILED",
  "manual": true,
  "importMode": "MANUAL",
  "routeType": "MANUAL_UPLOAD",
  "importRouteLabel": "MANUAL IMPORT",
  "sourceSystem": "Flodesk",
  "sourceLabel": "Flodesk campaign performance CSV (manual upload)",
  "metric": "Email Open Rate",
  "liveConnectionStatus": "NOT_CONNECTED",
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "The upload body exceeds the 262144-byte request limit.",
    "details": [
      {
        "scope": "file",
        "code": "PAYLOAD_TOO_LARGE",
        "message": "The upload body exceeds the 262144-byte request limit.",
        "fix": "Reduce the file to 102400 bytes (100 KB) or fewer, then upload again."
      }
    ]
  }
}
```

No `importBatchId` is present, batches before and after remain 5, and stored records remain 5.

### B.4 Size between the two limits — 120 KiB (W-07)

```json
{
  "status": "FAILED",
  "importMode": "MANUAL",
  "reportingPeriod": null,
  "dataLabel": null,
  "importBatchId": "MIMP-0006",
  "fileName": "between-limits-120kb.csv",
  "summary": { "received": 0, "inserted": 0, "updated": 0, "rejected": 0, "totalStoredRecords": 5 },
  "error": {
    "code": "VALIDATION_FAILED",
    "details": [
      {
        "scope": "file",
        "code": "FILE_TOO_LARGE",
        "message": "File exceeds the 102400-byte limit.",
        "fix": "Reduce the file to 102400 bytes (100 KB) or fewer, then upload again."
      }
    ]
  }
}
```

### B.5 Task 2 500 `REFRESH_FAILED` — verified without product change (W-12)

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
    "code": "REFRESH_FAILED",
    "message": "The refresh failed while saving records. The transaction was rolled back and no partial refresh is kept."
  }
}
```

### B.6 Task 2 503 `DATABASE_UNAVAILABLE` — real outage through fixed helper (W-13)

```json
{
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

## 21. Appendix C — Reproduce and Inspect Commands

### C.1 Task 5 — Subtask 3 evidence, tests, and screenshots

```bash
cd M2/TASK_5/Task-5-Testing-and-Handover/coding
npm run verify:issues
```

This runs `run-workflow-issues-evidence.js` (writes `workflow-issues-evidence.txt`, 14/14 steps, 16/16 checks), the 8 tests in `workflow-issues.test.js`, and `capture-workflow-issue-screenshots.js` (writes `../docs/screenshots/subtask-3/01–03`).

### C.2 Task 5 — all subtasks

```bash
cd M2/TASK_5/Task-5-Testing-and-Handover/coding
npm test
npm run verify
```

`npm test` runs 6 refresh route tests, 7 manual upload tests, and 8 workflow issue tests (21 total). `npm run verify` regenerates all evidence, runs all tests, and recaptures all screenshots. Note: regenerating Subtask 1 and Subtask 2 records updates their point-in-time transcripts and screenshots; refresh any quoted excerpts in those reports if you do that.

### C.3 Task 2 and Task 3 regression tests

```bash
cd M2/TASK_2/Task-2-Automatic-Source
npm run test:integration    # 11/11

cd ../../TASK_3/Task-3-Manual-Import/coding
npm test                    # 55/55
```

### C.4 Rebuild Word documents

```bash
cd M2/TASK_5/Task-5-Testing-and-Handover/coding
python build-docx.py 3       # -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_3.docx
python build-docx.py 3-log   # -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.docx
```

### C.5 Inspect without running anything

1. Open `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` (or `.docx`): Section 2 lists I-01 to I-10 with area, issue, impact, status, action, evidence.
2. Open `coding/workflow-issues-evidence.txt`: W-01 to W-14 show `Request`, `Expected result`, `Actual result`, the captured response, and `Step result`; the `--- Issue log ---` section repeats the issues; the footer shows 16/16 checks, 14/14 steps, 10 issues, and `Matches found: 0` for the scans.
3. Open `docs/screenshots/subtask-3/01–03` (manifest `docs/screenshots/subtask-3/README.md`) for the fixed rejected-upload panels.
4. Open this report Sections 4–8 for the review, fixes, unresolved issues with safe next steps, and what still needs testing.
