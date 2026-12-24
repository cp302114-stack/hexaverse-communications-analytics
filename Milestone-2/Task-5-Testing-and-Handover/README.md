# Milestone 2 — Task 5 — Testing and handover

Deliverables for Task 5 (`TS2561`, rubric **Testing and handover (20)**): test the workflow and write handover
instructions. Four subtasks are delivered in this folder:

| Subtask | Task reference | Deliverable | Result |
| ------- | -------------- | ----------- | ------ |
| Subtask 1 — Test the automated refresh route | `TS2562` | Task 2 `POST /api/refresh/website-sessions` run with bundled synthetic GA4-style sample data (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) | 12/12 steps PASS · 18/18 checks · 6 errors · 5 access limits · 0 secrets · 6 screenshots |
| Subtask 2 — Test the manual upload route | `TS2563` | Task 3 `POST /api/manual-imports/flodesk-email-open-rate` run with the bundled **SIMULATED** Flodesk Email Open Rate sample and altered copies (live Flodesk `NOT_CONNECTED`) | 15/15 steps PASS · 21/21 checks · 7 validation failures · 6 access limits · 0 secrets or personal values · 7 screenshots |
| Subtask 3 — Record and address workflow issues | `TS2564` | Review of both route tests, a **short issue log** (10 issues: 3 Fixed, 1 Safe workaround, 6 Open), and prototype-scope fixes in Task 2 and Task 3 | 14/14 verification steps PASS · 16/16 checks · 8/8 automated tests · 0 secrets or personal values · 3 screenshots |
| Subtask 4 — Write and trial the handover guide | `TS2565` | Plain-language **Handover Guide** v1.1 for both routes, an independent scripted non-builder trial (draft v1.0 first pass → 7 stuck points → v1.1 revision), a completed human teammate walkthrough by Omkar (Task 4 tester, 24 December 2026, findings HW-01 to HW-04), and 5 Chrome screenshots | First pass 3/18 answers · 14/14 route steps · 7 findings; re-test **18/18 answers** · **14/14 route steps** · **21/21 checks**; human walkthrough confirmed both routes and required answers with **no blocking stuck points** · 10/10 automated tests · 0 secrets or personal values |

## Folder layout

| Path | Contents |
| ---- | -------- |
| `coding/refresh-route-test.js` | Subtask 1: 12-step refresh route test harness against the real Task 2 app and a throwaway local PostgreSQL 18 cluster |
| `coding/run-refresh-route-evidence.js` | Runs the refresh harness and writes `coding/refresh-route-test-evidence.txt` |
| `coding/refresh-route-test.test.js` | Subtask 1: 6 automated tests (6/6 pass) |
| `coding/capture-refresh-route-screenshots.js` | Captures 6 Chrome screenshots of the Task 2 test console |
| `coding/refresh-route-test-evidence.txt` | Subtask 1 transcript: 12/12 steps, 6 errors, 5 access limits, 0 secret matches, 18/18 checks |
| `coding/refresh-route-screenshot-log.json` | Capture log for the Subtask 1 screenshots |
| `coding/manual-upload-test.js` | Subtask 2: 15-step manual upload route test harness against the real Task 3 server and a fresh in-memory store |
| `coding/run-manual-upload-evidence.js` | Runs the manual upload harness and writes `coding/manual-upload-test-evidence.txt` |
| `coding/manual-upload-test.test.js` | Subtask 2: 7 automated tests (7/7 pass) |
| `coding/fixtures/changed-column-open-rate.csv` + `README.md` | Changed-column fixture (`reported_open_rate_pct` renamed to `open_rate_pct`) and notes |
| `coding/capture-manual-upload-screenshots.js` | Captures 7 Chrome screenshots of the Task 3 console and dashboard |
| `coding/manual-upload-test-evidence.txt` | Subtask 2 transcript: 15/15 steps, 7 validation failures, user-message map, 6 access limits, 0 sensitive matches, 21/21 checks |
| `coding/manual-upload-screenshot-log.json` | Capture log for the Subtask 2 screenshots |
| `coding/workflow-issues-test.js` | Subtask 3: 14-step verification harness against the real Task 3 and Task 2 code proving fixes I-01 to I-03, the I-04 boundary, and the Task 2 404/500/503 paths |
| `coding/run-workflow-issues-evidence.js` | Runs the workflow issues harness and writes `coding/workflow-issues-evidence.txt` |
| `coding/workflow-issues.test.js` | Subtask 3: 8 automated tests (8/8 pass) covering the issue log, validator metadata, 413 Fix hint, Task 2 helper fix, hint helper, live run, and evidence scan |
| `coding/capture-workflow-issue-screenshots.js` | Captures 3 Chrome screenshots of the fixed rejected-upload console panels |
| `coding/workflow-issues-evidence.txt` | Subtask 3 transcript: 14/14 steps, issue log I-01 to I-10, 0 secret/personal matches, 16/16 checks |
| `coding/workflow-issue-screenshot-log.json` | Capture log for the Subtask 3 screenshots |
| `coding/handover-trial.js` | Subtask 4: independent scripted non-builder trial runner (guide checks H-01 to H-18, Task 2 steps HT-A1 to HT-A6, Task 3 steps HT-B1 to HT-B8, findings T-01 to T-07) |
| `coding/run-handover-evidence.js` | Runs the handover trial on guide v1.1 and writes `coding/handover-trial-evidence.txt` |
| `coding/handover-trial.test.js` | Subtask 4: 10 automated tests (10/10 pass) covering guide answers, first pass, findings map, live re-run, trial record, report, fixture, screenshots and READMEs |
| `coding/fixtures/handover-guide-v1.0-draft.md` | Retained draft v1.0 used for the first-pass trial (3/18 answers, 7 stuck points) |
| `coding/capture-handover-screenshots.js` | Captures 5 Chrome screenshots of both routes for the guide steps |
| `coding/handover-trial-first-pass.txt` | Retained draft v1.0 first-pass transcript: 3/18 guide checks, 14/14 route steps, 7 findings, 5/21 checks, 0 matches |
| `coding/handover-trial-evidence.txt` | Subtask 4 final v1.1 transcript: 18/18 guide checks, 14/14 route steps, 7 findings resolved, 21/21 checks, 0 matches |
| `coding/handover-screenshot-log.json` | Capture log for the Subtask 4 screenshots |
| `coding/build-docx.py` | Builds Word from Markdown: `python build-docx.py` (Subtask 1), `2` (Subtask 2), `3` (Subtask 3), `3-log` (Subtask 3 issue log), `4` (Subtask 4 report), `4-guide` (Handover Guide), `4-trial` (Trial Record) |
| `coding/README.md` | How a teammate runs and checks all four subtasks |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` / `.docx` | Subtask 1 full report (Markdown / Word) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` / `.docx` | Subtask 2 full report (Markdown / Word) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` / `.docx` | Subtask 3 short standalone issue log (Markdown / Word) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md` / `.docx` | Subtask 3 full report (Markdown / Word) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` / `.docx` | Subtask 4 plain-language Handover Guide v1.1 for both routes (Markdown / Word) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` / `.docx` | Subtask 4 trial record: first pass, 7 findings, revision, re-test, answer lookup and completed human teammate walkthrough record (Omkar, 24 December 2026) (Markdown / Word) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_4.md` / `.docx` | Subtask 4 full report (Markdown / Word) |
| `docs/screenshots/` | 6 real Chrome screenshots of the Task 2 console + `README.md` manifest |
| `docs/screenshots/subtask-2/` | 7 real Chrome screenshots of the Task 3 manual upload console and dashboard + `README.md` manifest |
| `docs/screenshots/subtask-3/` | 3 real Chrome screenshots of the fixed rejected-upload panels + `README.md` manifest |
| `docs/screenshots/subtask-4/` | 5 real Chrome screenshots of both routes following the handover guide + `README.md` manifest |

## Subtask 1 result at a glance

- **12/12 steps PASS** — health, first refresh (30 inserted), repeat refresh (0 inserted, 30 updated), two read routes,
  three validation errors (422), malformed JSON (400), oversized payload (413), database stopped (503).
- **18/18 evidence checks PASS**; **6/6 automated tests PASS**; **6 screenshots**.
- **Errors recorded:** E-01 to E-06 · **Access limits recorded:** AL-01 to AL-05 (live GA4 `PENDING_AUTHORIZATION`, so
  bundled synthetic sample data `SYNTHETIC DATASET.` was used).
- **Secrets in the record:** 0 matches (scanned).
- **Still to test:** live GA4 refresh, scheduling, authenticated deployment, retry after database restart, 500/404 paths,
  Task 3 manual upload route (Subtask 2), handover guide and teammate trial (Subtasks 3–4).

## Subtask 2 result at a glance

- **15/15 steps PASS** — health, SIMULATED sample download, valid upload accepted (MIMP-0001: 5 received, 5 inserted,
  5 stored), stored records, repeat upload upsert (MIMP-0002: 0 inserted, 5 updated, still 5), history, then seven files
  the import checks should catch: missing column `data_label` (422 `MISSING_COLUMN`), changed column `open_rate_pct`
  (422 `UNEXPECTED_COLUMN` + `MISSING_COLUMN`), unexpected column `internal_note` (422 `UNEXPECTED_COLUMN`), invalid
  send date (422 `INVALID_SEND_DATE`), rate mismatch 55.0 vs 40.00% (422 `RATE_MISMATCH`), personal-data column
  `subscriber_email` (422 `PERSONAL_DATA_COLUMN`, value not echoed), oversized 300 KiB body (413 `PAYLOAD_TOO_LARGE`).
- **What the user is told:** console title "Manual upload accepted" / "Manual upload rejected", error list with
  `CODE — File or Row n · field: message` and a `Fix:` hint for every 422 detail, hint line under the buttons, FAILED
  history rows, and the dashboard staying at Email Open Rate 39.82% MATCH.
- **21/21 evidence checks PASS**; **7/7 automated tests PASS**; **7 screenshots** (`docs/screenshots/subtask-2/`).
- **Validation failures recorded:** V-01 to V-07 · **Access limits recorded:** AL-01 to AL-06 (live Flodesk
  `NOT_CONNECTED`, in-memory store, no auth/rate limiting, manual refresh only, 256 KiB request limit, no approved
  `MANUAL_EXPORT` file).
- **Secrets and personal values in the record:** 0 matches (scanned).
- **Still to test:** live Flodesk export upload, an approved `MANUAL_EXPORT` file, real-export column changes, persistence
  across restarts, authentication/rate limiting, boundary upload sizes, cross-browser/concurrent uploads, handover guide and
  teammate trial (Subtasks 3–4).

## Subtask 3 result at a glance

- **Issue log:** 10 issues found by reviewing both route tests — **3 Fixed**, **1 Safe workaround**, **6 Open**. Every
  issue records its impact, status, action/safe next step, and evidence (`docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md`).
- **Fixed within prototype scope:**
  - **I-01** — Task 2 `tests/helpers/testDb.js` now has `stopPostgres()` and stops PostgreSQL before ending the pool, so
    the shared helper produces the real 503 outage path (verified W-13/W-14; Task 2 integration tests 11/11).
  - **I-02** — Task 3 rejections at header level now keep the file's `reportingPeriod` and allowed `dataLabel` (read only
    from `reporting_month` / `data_label`), and the console shows "Not available" instead of "Unknown" (verified W-02 to
    W-05, W-07, W-09; screenshots 01–02).
  - **I-03** — Task 3 HTTP 413 now carries a `PAYLOAD_TOO_LARGE` detail with a "Reduce the file to 102400 bytes (100 KB) or
    fewer" Fix hint, and the console hint no longer claims a 413 attempt was recorded in history (verified W-06, W-09;
    screenshot 03).
- **Safe workaround:** **I-04** — keep upload CSVs ≤ 102400 bytes (100 KB); a 120 KiB body is a 422 `FILE_TOO_LARGE`
  (recorded FAILED batch) while a 300 KiB body is a 413 (no batch) (verified W-06/W-07).
- **Open (not claimed as working):** in-memory store resets on restart (I-05), live Flodesk / approved `MANUAL_EXPORT`
  upload (I-06), live GA4 refresh (I-07), authentication/rate limiting (I-08), scheduling (I-09), and post-restart retry
  after a database outage (I-10). Each states its impact and a safe next step.
- **Closed from the Subtask 1 untested list (verified, no product change):** Task 2 `404 NOT_FOUND` (W-11), `500
  REFRESH_FAILED` (W-12), and the real outage path through the shared Task 2 helper (W-13/W-14).
- **14/14 verification steps PASS** · **16/16 evidence checks PASS** · **8/8 automated tests PASS** · **3 Chrome
  screenshots** (`docs/screenshots/subtask-3/`) · **0 secrets or personal values** (scanned).
- **No untested route is claimed to work**; what still needs testing is listed in the report and issue log.

## Subtask 4 result at a glance

- **Handover Guide v1.1** (`docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md`) is plain-language and covers
  who owns each route (Task 2: Omkar; Task 3: CHIRANTH P; guide owner: M Netravathi), how often to check (on demand now;
  daily after live GA4 approval; monthly after month end for manual upload), the eight upload columns and column-change
  process, failure reporting, approved credential storage and revoke-and-rotate, what still needs testing (I-05 to I-10),
  quick reference, printable checklist and glossary.
- **Independent scripted trial:** a scripted non-builder trial runner (`coding/handover-trial.js`) — a script, separate
  from the completed human walkthrough below — read the guide and followed both routes against the real local Task 2 and
  Task 3 servers using sample data only.
  - **First pass on draft v1.0:** 3/18 guide answer checks passed (H-12, H-16, H-17), 14/14 route steps passed, 7 stuck
    points (T-01 to T-07) recorded, 5/21 checks, 0 credential/personal matches (`coding/handover-trial-first-pass.txt`).
  - **Revised to v1.1:** all seven findings addressed (clarity on owners, cadence, eight columns, size limits, failure
    details, credential storage and escalation, labels/open limits/quick reference).
  - **Re-test on v1.1:** **18/18 answer checks**, **14/14 route steps**, **7/7 findings resolved**, **21/21 checks**,
    **10/10 automated tests**, 0 credential/personal matches (`coding/handover-trial-evidence.txt`).
- **Completed human teammate walkthrough:** **Omkar (Task 4 tester)**, who did not write the guide, followed v1.1 on both
  routes with sample data on **24 December 2026**, confirmed the owner, column-change steps and credential-safety
  instructions, and reported **no blocking stuck points**; findings HW-01 to HW-04 are recorded in trial record Section 8.
  No further guide revision was required after the walkthrough.
- **Screenshots:** 5 real Chrome captures in `docs/screenshots/subtask-4/` — before refresh, first refresh 200 (30
  inserted, `SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`), manual upload accepted (`MIMP-0001`, SIMULATED,
  `NOT_CONNECTED`), changed-column rejected (keeps reporting period 2026-11 and SIMULATED label), dashboard 39.82%
  `MANUALLY_REFRESHED` / `NOT CONNECTED`.
- **Not claimed as working:** I-05 to I-10 (in-memory reset, live Flodesk/`MANUAL_EXPORT`, live GA4, auth/rate limiting,
  scheduling, post-restart retry), plus live-source runs, cross-browser/concurrent uploads and wider usability beyond
  the completed walkthrough.

## Run it

```bash
cd coding
npm test               # all four suites: 6 + 7 + 8 + 10 = 31 tests
npm run verify:issues    # Subtask 3 only: evidence, tests, screenshots
npm run verify:handover  # Subtask 4 only: evidence, tests, screenshots
npm run verify         # all subtasks: evidence, tests, screenshots
```

See `coding/README.md` for prerequisites (Node 20+, sibling Task 2 folder with dependencies, sibling Task 3 folder, Chrome
for screenshots), the retained first-pass transcript, the completed human teammate walkthrough record, and the warning
that Subtask 1 and Subtask 2 evidence/screenshots are point-in-time records from before the Subtask 3 fixes.
