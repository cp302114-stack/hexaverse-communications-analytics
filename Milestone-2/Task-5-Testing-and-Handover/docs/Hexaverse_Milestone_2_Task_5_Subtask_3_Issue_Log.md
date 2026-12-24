# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Workflow Issue Log

**Milestone 2 — Task 5 — Subtask 3**

**Short Issue Log for Both Route Tests · 10 Issues · 3 Fixed · 1 Safe Workaround · 6 Open · 0 Secrets or Personal Values**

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
| Subtask assignee | CHUKKI K P |
| Document version | 1.0 |
| Date | 24 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Subtask 1 and Subtask 2 reports and transcripts; re-verification transcript `coding/workflow-issues-evidence.txt` (14/14 steps, 16/16 checks); screenshots `docs/screenshots/subtask-3/`; full report `docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md` |
| Data source used | **Sample data only** — bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) and bundled **SIMULATED** Flodesk Email Open Rate sample plus altered copies (live Flodesk `NOT_CONNECTED`) |
| Done when | The issue log lists each issue found, its impact, and whether it was fixed, has a safe workaround, or remains open. |
| Result | **10 issues recorded — 3 Fixed (I-01 to I-03), 1 Safe workaround (I-04), 6 Open (I-05 to I-10). Every issue states its impact, status, action or safe next step, and evidence. 0 secrets or personal values in the record.** |

> **SAMPLE DATA ONLY — LIVE ACCESS IS NOT APPROVED OR CONNECTED.** No live GA4 refresh and no live Flodesk or approved `MANUAL_EXPORT` upload has been tested; this log does not claim any untested route works. No credential, secret, or donor/subscriber personal value appears in this log.

---

## 1. What this log covers

This is the short issue log for the Task 5 workflow review. It reviews the two route-test records — the **automated refresh route** (Task 2 `POST /api/refresh/website-sessions`, Subtask 1) and the **manual upload route** (Task 3 `POST /api/manual-imports/flodesk-email-open-rate` and its console, Subtask 2) — fixes what is inside prototype scope, and states the impact and a safe next step for everything left unresolved.

**Status definitions**

| Status | Meaning |
|---|---|
| **Fixed** | Changed in prototype-scope code and re-verified against the real Task 2 or Task 3 code in `coding/workflow-issues-evidence.txt` |
| **Safe workaround** | Not changed in code; a documented safe way to work within the prototype exists and the limit is stated to the user |
| **Open** | Not resolved in the prototype; the impact is stated and a safe next step is given. Not claimed as working |

## 2. Issue log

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

## 3. Summary, fixes, and what is not claimed

- **Issues recorded:** 10 — **Fixed 3** (I-01, I-02, I-03), **Safe workaround 1** (I-04), **Open 6** (I-05 to I-10).
- **Files changed for the fixes:** Task 2 `tests/helpers/testDb.js`; Task 3 `coding/validate-flodesk-email-open-rate.js`, `coding/manual-upload-server.js`, `coding/public/index.html`. Task 5 `coding/manual-upload-test.js` rejection-message helper was aligned so a 413 without a batch uses the "not recorded in history" hint.
- **Verified after the fixes:** valid upload still accepted (MIMP-0001, 5 rows); rejections keep reporting period 2026-11 and data label SIMULATED (or "Not available" when `data_label` is missing); 413 carries the 102400-byte Fix hint and adds no batch; stored rows stay 5 and dashboard stays 39.82% MATCH; Task 2 helper outage returns real 503 `DATABASE_UNAVAILABLE` and cleans up; Task 2 `404 NOT_FOUND` and `500 REFRESH_FAILED` paths verified (closing two Subtask 1 untested items, with no product change needed).
- **Not claimed:** live GA4 refresh (I-07), live Flodesk or approved `MANUAL_EXPORT` upload (I-06), persistence across Task 3 restarts (I-05), post-restart retry after a database outage (I-10), authentication or rate limiting (I-08), scheduling (I-09), and cross-browser or concurrent use.
- **Secrets and personal data:** 0 matches in the scanned record (`coding/workflow-issues-evidence.txt`: `Matches found: 0`); the synthetic personal-data fixture value is never printed.

## 4. How to re-check this log

```bash
cd M2/TASK_5/Task-5-Testing-and-Handover/coding
npm run verify:issues
```

This runs `run-workflow-issues-evidence.js` (writes `workflow-issues-evidence.txt`, 14/14 steps, 16/16 checks), the 8
automated tests in `workflow-issues.test.js`, and `capture-workflow-issue-screenshots.js` (writes
`../docs/screenshots/subtask-3/01–03`). The full narrative, before/after fix details, and remaining test list are in
`docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md`.
