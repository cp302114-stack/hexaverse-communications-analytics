# Task 5 Subtask 1 — Automated refresh route test (coding)

Milestone 2, Task 5, Subtask 1 (`TS2562`): **Test the automated refresh route** — run the Task 2 automatic refresh
(`POST /api/refresh/website-sessions`) using sample data, record the steps, expected and actual result, and any error or
access limit, without including secrets in the record.

This folder holds the test harness, the captured evidence transcript, the screenshot capture script, and the report builder
for `../docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` / `.docx`.

## Quick start

```bash
cd M2/TASK_5/Task-5-Testing-and-Handover/coding
npm run evidence      # 12-step refresh route test -> refresh-route-test-evidence.txt
npm test              # 6 automated tests
npm run screenshots   # 6 Chrome screenshots -> ../docs/screenshots/
npm run verify        # evidence, then tests, then screenshots
```

To rebuild the Word report from the Markdown: `python build-docx.py` (needs Python with `python-docx`).

## Prerequisites

- Node.js 20 or newer (verified on v24.16.0).
- The sibling Task 2 folder `M2/TASK_2/Task-2-Automatic-Source` (or `../../Task-2-Automatic-Source` next to this task
  folder) present **with its Node dependencies installed** — the harness loads `embedded-postgres`, `pg`, and `playwright`
  from there. The Task 2 app code itself is required as-is (`backend/src/app.js`, `database/schema.sql`,
  `data/synthetic-ga4-website-sessions.json`).
- Google Chrome installed for the screenshots (Playwright launches channel `chrome`, headless).
- No `.env` file and no credentials are needed. The harness starts a throwaway local PostgreSQL 18 cluster and generates
  its password in memory.

## What the test does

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

## Files

| File | Purpose |
| ---- | ------- |
| `refresh-route-test.js` | The 12-step harness (exports `runRefreshRouteTest`, `scanRecordForSecrets`, `findTask2Dir`, etc.) |
| `run-refresh-route-evidence.js` | Runs the harness and writes `refresh-route-test-evidence.txt`; exits non-zero on failure |
| `refresh-route-test.test.js` | Six automated tests: secret-scanner positive/negative controls, live harness run, evidence-file assertions |
| `capture-refresh-route-screenshots.js` | Drives the Task 2 console in Chrome; writes `../docs/screenshots/01–06`, `../docs/screenshots/README.md`, and `refresh-route-screenshot-log.json` |
| `refresh-route-test-evidence.txt` | Captured transcript (495 lines, 18/18 checks, 12/12 steps) |
| `refresh-route-screenshot-log.json` | Capture log for the six screenshots |
| `build-docx.py` | Builds `../docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx` from the Markdown report |
| `package.json` | Scripts: `test`, `evidence`, `screenshots`, `verify` |

## How to check the record without running anything

1. Open `../docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` (or `.docx`): Section 4 has the 12 steps with expected vs
   actual results, Section 5 lists the six errors (E-01 to E-06), Section 6 lists the five access limits (AL-01 to
   AL-05), Section 7 lists what still needs testing.
2. Open `refresh-route-test-evidence.txt`: each step shows `Request`, `Expected result`, `Actual result`, the full JSON
   response, and `Step result`. The footer shows `Result: 18/18 checks passed.` and `Matches found: 0` for the secret scan.
3. Open `../docs/screenshots/01–06` for the real Chrome captures of the console.

## Notes

- The API URL in the transcript (`http://127.0.0.1:<port>`) and the test database are ephemeral and differ on every run;
  re-running `npm run evidence` recreates equivalent state.
- The transcript never prints the test database password, connection URI, or host:port; only credential status labels
  (`CONFIGURED`, `NOT SET`) are shown.
- `findTask2Dir()` looks for `../../../TASK_2/Task-2-Automatic-Source` first (workspace layout) and then
  `../../Task-2-Automatic-Source` (repository layout, where Task folders are siblings).
