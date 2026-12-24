# Task 5 — Testing and handover (coding)

Milestone 2, Task 5 (`TS2561`): **Test the workflow and write handover instructions** — rubric **Testing and handover (20)**.
This folder holds the test harnesses, captured evidence transcripts, screenshot capture scripts, and the report builder for
three subtasks:

| Subtask | Title | Route tested | Data used | Report |
| ------- | ----- | ------------ | --------- | ------ |
| Subtask 1 (`TS2562`) | Test the automated refresh route | Task 2 `POST /api/refresh/website-sessions` | Bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`), live GA4 `PENDING_AUTHORIZATION` | `../docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` / `.docx` |
| Subtask 2 (`TS2563`) | Test the manual upload route | Task 3 `POST /api/manual-imports/flodesk-email-open-rate` | Bundled **SIMULATED** Flodesk Email Open Rate sample plus altered copies, live Flodesk `NOT_CONNECTED` | `../docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` / `.docx` |
| Subtask 3 (`TS2564`) | Record and address workflow issues | Review of both route tests; fixes verified against Task 2 and Task 3 | Same sample/simulated data; no live access claimed | `../docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md` / `.docx` and the short issue log `../docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` / `.docx` |

## Quick start

```bash
cd M2/TASK_5/Task-5-Testing-and-Handover/coding

npm run evidence:refresh        # 12-step refresh route test -> refresh-route-test-evidence.txt
npm run evidence:manual-upload  # 15-step manual upload route test -> manual-upload-test-evidence.txt
npm run evidence:issues         # 14-step workflow issue verification -> workflow-issues-evidence.txt
npm test                        # all suites: 6 refresh + 7 manual upload + 8 workflow issue = 21 tests
npm run screenshots:refresh     # 6 Chrome screenshots -> ../docs/screenshots/
npm run screenshots:manual-upload # 7 Chrome screenshots -> ../docs/screenshots/subtask-2/
npm run screenshots:issues      # 3 Chrome screenshots -> ../docs/screenshots/subtask-3/
npm run evidence                # all three evidence transcripts
npm run screenshots             # all three screenshot sets
npm run verify:issues           # Subtask 3 only: evidence, tests, screenshots
npm run verify                  # all subtasks: evidence, tests, screenshots
```

To rebuild a Word report from the Markdown (needs Python with `python-docx`):

```bash
python build-docx.py          # Subtask 1 -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx
python build-docx.py 2        # Subtask 2 -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_2.docx
python build-docx.py 3        # Subtask 3 -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_3.docx
python build-docx.py 3-log    # Subtask 3 short issue log -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.docx
```

## Prerequisites

- Node.js 20 or newer (verified on v24.16.0).
- Sibling Task 2 folder `M2/TASK_2/Task-2-Automatic-Source` (or `../../Task-2-Automatic-Source` next to this task
  folder) with its Node dependencies installed — Subtask 1 loads `embedded-postgres` and `pg` from there, and both
  screenshot scripts load `playwright` from there.
- Sibling Task 3 folder `M2/TASK_3/Task-3-Manual-Import` (or `../../Task-3-Manual-Import`) with `coding/` (the
  zero-dependency manual upload app, `samples/`, `test-files/`) — required by Subtask 2.
- Google Chrome installed for the screenshots (Playwright launches channel `chrome`, headless).
- No `.env` file and no credentials are needed for either test. Subtask 1 starts a throwaway local PostgreSQL 18 cluster
  and generates its password in memory; Subtask 2 runs the Task 3 app on a fresh in-memory store.

## Subtask 1 — Automated refresh route test (`TS2562`)

`refresh-route-test.js` starts the real Task 2 Express app against a fresh temporary PostgreSQL 18 database initialised from
the Task 2 schema, then calls the route over HTTP in 12 ordered steps using the bundled synthetic GA4-style sample data
(label `SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`):

| Step | Action | Expected |
| ---- | ------ | -------- |
| 1 | `GET /api/health` | 200, status ok, database up, synthetic labels |
| 2 | `POST /api/refresh/website-sessions` body `{}` | 200 SUCCESS, 30 received, 30 inserted, 0 updated, run 1, 30 stored rows |
| 3 | Same POST again | 200 SUCCESS, 0 inserted, 30 updated, still 30 rows, run 2 |
| 4 | `GET /api/website-sessions?limit=3` | 200, count 3, labelled records with `refreshedAt` |
| 5 | `GET /api/refresh/runs?limit=5` | 200, count 2, runs 1–2 SUCCESS |
| 6 | Invalid calendar date `2026-02-30` | 422 VALIDATION_FAILED naming `reportingDate`, rows unchanged, FAILED audit run |
| 7 | Negative sessions `-5` | 422 VALIDATION_FAILED naming `sessions`, rows unchanged, FAILED audit run |
| 8 | Empty records `{"records":[]}` | 422 VALIDATION_FAILED naming `records`, rows unchanged, FAILED audit run |
| 9 | `GET /api/refresh/runs?limit=10` | 200, count 5 (2 SUCCESS + 3 FAILED), rows still 30 |
| 10 | Malformed JSON body | 400 INVALID_JSON, rows and runs unchanged |
| 11 | Body larger than 100 KB | 413 PAYLOAD_TOO_LARGE, rows and runs unchanged, labels kept |
| 12 | PostgreSQL stopped, then `POST` body `{}` | 503 DATABASE_UNAVAILABLE, labels kept, health 503 database down |

Each step records `Request`, `Expected result`, `Actual result`, the captured response, and `Step result: PASS/FAIL`. The
run ends with a secret scan of the complete record (runtime database password, connection URI, host:port, key/token
patterns) and an 18-item check list.

## Subtask 2 — Manual upload route test (`TS2563`)

`manual-upload-test.js` starts the real Task 3 manual upload server (`manual-upload-server.js` + `manual-import-store.js`)
on an ephemeral loopback port with a fresh in-memory store, then calls the route over HTTP in 15 ordered steps with the
bundled **SIMULATED** Flodesk Email Open Rate sample (`samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`) and altered
copies (label `SIMULATED`, `MANUAL`, `MANUAL_UPLOAD`, `MANUAL IMPORT`, live Flodesk `NOT_CONNECTED`):

| Step | Action | Expected |
| ---- | ------ | -------- |
| 1 | `GET /api/health` | 200 OK, manual labels, `NOT_CONNECTED`, 0 stored records |
| 2 | `GET /api/samples/flodesk-email-open-rate` | 200 text/csv, `SIMULATED` label, 8 template columns, 5 rows |
| 3 | `POST /api/manual-imports/flodesk-email-open-rate` multipart file = SIMULATED sample | 200 SUCCESS, MIMP-0001, 5 received, 5 inserted, 0 updated, 5 stored, rows labelled MANUAL + SIMULATED |
| 4 | `GET .../records?reportingPeriod=2026-11` | 200, count 5, every row MANUAL + SIMULATED + MIMP-0001 |
| 5 | Same POST again | 200 SUCCESS, MIMP-0002, 0 inserted, 5 updated, still 5 stored (no duplicates) |
| 6 | `GET /api/manual-imports?limit=10` | 200, count 2 SUCCESS batches |
| 7 | Missing column — `altered-missing-column.csv` (no `data_label`) | 422 `MISSING_COLUMN` naming `data_label` with a `Fix:` hint, stored rows still 5, FAILED batch MIMP-0003 |
| 8 | Changed column — `fixtures/changed-column-open-rate.csv` (`reported_open_rate_pct` renamed `open_rate_pct`) | 422 `UNEXPECTED_COLUMN` + `MISSING_COLUMN`, each with a `Fix:` hint, stored rows still 5, MIMP-0004 |
| 9 | Unexpected column — `altered-unexpected-column.csv` (`internal_note`) | 422 `UNEXPECTED_COLUMN` naming `internal_note`, stored rows still 5, MIMP-0005 |
| 10 | Invalid `send_date` — `altered-invalid-send-date.csv` (Row 2 `2026-11-31`) | 422 Row 2 · `send_date` `INVALID_SEND_DATE` with a YYYY-MM-DD `Fix:` hint, stored rows still 5, MIMP-0006 |
| 11 | Rate mismatch — `altered-invalid-open-rate.csv` (Row 2 55.0 vs 40.00%) | 422 Row 2 · `reported_open_rate_pct` `RATE_MISMATCH` with a 40.00% `Fix:` hint, stored rows still 5, MIMP-0007 |
| 12 | Personal-data column — `altered-personal-data-column.csv` (`subscriber_email`) | 422 `PERSONAL_DATA_COLUMN` with a `Fix:` hint, value not echoed (`personalDataValueMatches` 0), stored rows still 5, MIMP-0008 |
| 13 | Oversized body — 300 KiB padded `text/csv` | 413 `PAYLOAD_TOO_LARGE` ("The upload body exceeds the 262144-byte request limit."), no batch added, stored rows still 5 |
| 14 | `GET /api/manual-imports?limit=10` and `GET .../records?reportingPeriod=2026-11` | 200, 8 batches (2 SUCCESS, 6 FAILED/VALIDATION_FAILED), records count 5 unchanged |
| 15 | `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` | 200, 39.82% MATCH, `MANUALLY_REFRESHED`, `autoRefreshEnabled` false, last batch MIMP-0002, `NOT_CONNECTED` |

Each step records `Request`, `Expected result`, `Actual result`, `User is told`, `Next step`, the captured JSON response,
and `Step result: PASS/FAIL`. The run ends with `--- Validation failures recorded ---` (V-01 to V-07), `--- How the user is
told what to do next ---` (U-01 to U-04), `--- Access limits recorded ---` (AL-01 to AL-06), a step-results table, a
sensitive-data scan of the complete record (email-address values, key/token patterns, the runtime personal-fixture value,
assigned secret literals) and a 21-item check list (MU-EV-01 to MU-EV-21).

The changed-column fixture in `fixtures/` is this subtask's own; the other altered files are read from the sibling Task 3
`test-files/` folder. `test-files/altered-personal-data-column.csv` carries a synthetic subscriber value that is never
printed in the transcript or screenshots — the transcript asserts the upload response contains no email-address value, and
`capture-manual-upload-screenshots.js` refuses to save a screenshot if that value appears on the page.

## Subtask 3 — Record and address workflow issues (`TS2564`)

`workflow-issues-test.js` reviews the two route-test records, then verifies the fixes and the unresolved items against the
real code in two phases:

| Phase | Steps | What is verified |
| ----- | ----- | ---------------- |
| A — Task 3 manual upload | W-01 to W-09 | Baseline valid upload still works; changed/missing/unexpected/personal-data rejections keep `reportingPeriod` "2026-11" and the allowed `dataLabel` (only read from `reporting_month` / `data_label`; no personal value echoed); HTTP 413 has a `PAYLOAD_TOO_LARGE` detail with a 102400-byte Fix hint and no batch; a 120 KiB body is a 422 `FILE_TOO_LARGE` recorded as a FAILED batch (two-limit boundary); records/history/dashboard stay at 5 rows and 39.82% MATCH; console HTML uses the fixed "Not available" fallback and the importBatchId hint branch |
| B — Task 2 automatic refresh | W-10 to W-14 | Fixed Task 2 test helper starts PostgreSQL, refreshes 30 rows, returns `404 NOT_FOUND` for an unknown route and `500 REFRESH_FAILED` with rollback message and FAILED audit run when the table is temporarily renamed; `stopPostgres()` while the pool stays open yields health 503 degraded/down and refresh 503 `DATABASE_UNAVAILABLE` (no pool-closed error); `stop()` then resolves cleanly |

The run writes an issue log section (I-01 to I-10 with impact, status, action/safe next step, evidence), a secret and
personal-data scan of the complete record, and 16 checks (WI-EV-01 to WI-EV-16). Issue statuses: **Fixed 3** (I-01, I-02,
I-03), **Safe workaround 1** (I-04), **Open 6** (I-05 to I-10). The same issue log is delivered as the short standalone
`../docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md`.

Subtask 3 also fixes the Task 5 Subtask 2 rejection-message helper `describeRejection()` so it selects the history hint
from whether an import batch exists (a 413 has no `importBatchId`, so it says the attempt was not recorded). The Subtask 1
and Subtask 2 evidence transcripts, screenshots and reports are left as point-in-time records captured before the Subtask 3
fixes; Subtask 3 re-verifies the fixed state in `workflow-issues-evidence.txt` and `docs/screenshots/subtask-3/`.

## Files

| File | Purpose |
| ---- | ------- |
| `refresh-route-test.js` | Subtask 1: the 12-step harness (exports `runRefreshRouteTest`, `scanRecordForSecrets`, `findTask2Dir`, etc.) |
| `run-refresh-route-evidence.js` | Runs the harness and writes `refresh-route-test-evidence.txt`; exits non-zero on failure |
| `refresh-route-test.test.js` | Six automated tests: secret-scanner positive/negative controls, live harness run, evidence-file assertions |
| `capture-refresh-route-screenshots.js` | Drives the Task 2 console in Chrome; writes `../docs/screenshots/01–06`, `../docs/screenshots/README.md`, and `refresh-route-screenshot-log.json` |
| `refresh-route-test-evidence.txt` | Subtask 1 captured transcript (495 lines, 18/18 checks, 12/12 steps) |
| `refresh-route-screenshot-log.json` | Capture log for the six Subtask 1 screenshots |
| `manual-upload-test.js` | Subtask 2: the 15-step harness (exports `runManualUploadTest`, `scanRecordForSensitiveData`, `describeRejection`, `findTask3Dir`, `loadTask3Modules`, etc.) |
| `run-manual-upload-evidence.js` | Runs the harness and writes `manual-upload-test-evidence.txt`; exits non-zero on failure |
| `manual-upload-test.test.js` | Seven automated tests: sensitive-data scanner positive/negative controls, rejection-message builder, live harness run, evidence-file assertions, fix hints and unchanged state |
| `fixtures/changed-column-open-rate.csv` | Changed-column fixture: SIMULATED sample with `reported_open_rate_pct` renamed to `open_rate_pct` |
| `fixtures/README.md` | Notes on the fixture and its expected result |
| `capture-manual-upload-screenshots.js` | Drives the Task 3 console and dashboard in Chrome; writes `../docs/screenshots/subtask-2/01–07`, its `README.md`, and `manual-upload-screenshot-log.json` |
| `manual-upload-test-evidence.txt` | Subtask 2 captured transcript (1993 lines, 21/21 checks, 15/15 steps) |
| `manual-upload-screenshot-log.json` | Capture log for the seven Subtask 2 screenshots |
| `build-docx.py` | Builds Word from Markdown: `python build-docx.py` (Subtask 1), `python build-docx.py 2` (Subtask 2), `python build-docx.py 3` (Subtask 3), `python build-docx.py 3-log` (Subtask 3 issue log) |
| `workflow-issues-test.js` | Subtask 3: the 14-step review/fix-verification harness and issue log `ISSUE_LOG` (exports `runWorkflowIssuesTest`, `ISSUE_LOG`, `countStatuses`, etc.) |
| `run-workflow-issues-evidence.js` | Runs the workflow issues harness and writes `workflow-issues-evidence.txt`; exits non-zero on failure |
| `workflow-issues.test.js` | Eight automated tests: issue log completeness, validator metadata, personal-data handling, 413 source checks, Task 2 helper source order, rejection hint helper, live harness run, evidence-file scan |
| `capture-workflow-issue-screenshots.js` | Drives the Task 3 console in Chrome; writes `../docs/screenshots/subtask-3/01–03`, its `README.md`, and `workflow-issue-screenshot-log.json` |
| `workflow-issues-evidence.txt` | Subtask 3 captured transcript (14/14 steps, 16/16 checks, issue log I-01 to I-10, 0 sensitive matches) |
| `workflow-issue-screenshot-log.json` | Capture log for the three Subtask 3 screenshots |
| `package.json` | Scripts: `test`, `test:refresh`, `test:manual-upload`, `test:workflow-issues`, `evidence*`, `screenshots*`, `verify:issues`, `verify` |

## How to check the record without running anything

**Subtask 1 — automated refresh route**

1. Open `../docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` (or `.docx`): Section 4 has the 12 steps with expected vs
   actual results, Section 5 lists the six errors (E-01 to E-06), Section 6 lists the five access limits (AL-01 to
   AL-05), Section 7 lists what still needs testing.
2. Open `refresh-route-test-evidence.txt`: each step shows `Request`, `Expected result`, `Actual result`, the full JSON
   response, and `Step result`. The footer shows `Result: 18/18 checks passed.` and `Matches found: 0` for the secret scan.
3. Open `../docs/screenshots/01–06` for the real Chrome captures of the Task 2 console.

**Subtask 2 — manual upload route**

1. Open `../docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` (or `.docx`): Section 4 has the 15 steps with expected vs
   actual results and what the user is told; Section 5 lists the seven validation failures (V-01 to V-07); Section 6 maps
   how the user is told what to do next and lists every `Fix:` hint; Section 7 lists the six access limits (AL-01 to
   AL-06); Section 8 lists what still needs testing.
2. Open `manual-upload-test-evidence.txt`: each step shows `Request`, `Expected result`, `Actual result`, `User is told`,
   `Next step`, the full JSON response, and `Step result`. The footer shows `Result: 21/21 checks passed.`,
   `Steps passed: 15/15.` and `Matches found: 0` for the sensitive-data scan.
3. Open `../docs/screenshots/subtask-2/01–07` for the real Chrome captures of the Task 3 console and dashboard
   (see `../docs/screenshots/subtask-2/README.md` for what each image shows).

**Subtask 3 — workflow issue review**

1. Open `../docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` (or `.docx`): the short issue log table lists all 10
   issues with area, issue, impact, status (Fixed / Safe workaround / Open), action or safe next step, and evidence.
2. Open `../docs/Hexaverse_Milestone_2_Task_5_Subtask_3.md` (or `.docx`): Sections 4–8 explain the review, each fix's
   before/after, unresolved issues with impact and safe next step, and what still needs testing.
3. Open `workflow-issues-evidence.txt`: W-01 to W-14 show `Request`, `Expected result`, `Actual result`; the `--- Issue log ---`
   section repeats I-01 to I-10; the footer shows `Result: 16/16 checks passed.`, `Steps passed: 14/14.` and
   `Matches found: 0` for the secret/personal-data scan.
4. Open `../docs/screenshots/subtask-3/01–03` for the real Chrome captures of the fixed rejected-upload panels
   (see `../docs/screenshots/subtask-3/README.md` for what each image shows).

## Notes

- The API URLs in the transcripts (`http://127.0.0.1:<port>`) and the test stores are ephemeral and differ on every run;
  re-running the evidence commands recreates equivalent state. Re-run a subtask's evidence only when you are ready to
  refresh that subtask's report excerpts as well, because the reports quote exact timestamps from their transcripts.
- Neither transcript prints credentials, connection strings, database host:port values, or personal values; Subtask 1
  shows only credential status labels (`CONFIGURED`, `NOT SET`) and Subtask 2 shows only column names and status values.
- `findTask2Dir()` looks for `../../../TASK_2/Task-2-Automatic-Source` first (workspace layout) and then
  `../../Task-2-Automatic-Source` (repository layout, where Task folders are siblings). `findTask3Dir()` follows the same
  pattern for `TASK_3/Task-3-Manual-Import/coding` and `Task-3-Manual-Import/coding`.
- Subtask 3 changes live in the sibling Task 2 and Task 3 folders, not in this folder: Task 2
  `tests/helpers/testDb.js`; Task 3 `coding/validate-flodesk-email-open-rate.js`, `coding/manual-upload-server.js`, and
  `coding/public/index.html`. Run `npm run verify:issues` from here to re-check them.
- Subtask 1 and Subtask 2 `*.txt` transcripts and screenshots are point-in-time records from before the Subtask 3 fixes;
  re-running `npm run verify` or `npm run evidence`/`screenshots` refreshes them with the fixed behaviour, so update the
  quoted excerpts in those reports if you do.
