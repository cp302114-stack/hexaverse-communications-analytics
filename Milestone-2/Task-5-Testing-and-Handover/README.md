# Milestone 2 — Task 5 — Testing and handover

Deliverables for Task 5 (`TS2561`, rubric **Testing and handover (20)**): test the workflow and write handover
instructions. Two subtasks are delivered in this folder so far:

| Subtask | Task reference | Deliverable | Result |
| ------- | -------------- | ----------- | ------ |
| Subtask 1 — Test the automated refresh route | `TS2562` | Task 2 `POST /api/refresh/website-sessions` run with bundled synthetic GA4-style sample data (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) | 12/12 steps PASS · 18/18 checks · 6 errors · 5 access limits · 0 secrets · 6 screenshots |
| Subtask 2 — Test the manual upload route | `TS2563` | Task 3 `POST /api/manual-imports/flodesk-email-open-rate` run with the bundled **SIMULATED** Flodesk Email Open Rate sample and altered copies (live Flodesk `NOT_CONNECTED`) | 15/15 steps PASS · 21/21 checks · 7 validation failures · 6 access limits · 0 secrets or personal values · 7 screenshots |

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
| `coding/build-docx.py` | Builds a subtask's Word report from its Markdown (`python build-docx.py` for Subtask 1, `python build-docx.py 2` for Subtask 2) |
| `coding/README.md` | How a teammate runs and checks both tests |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` | Subtask 1 full report (Markdown) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx` | Subtask 1 full report (Word, generated from the Markdown) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` | Subtask 2 full report (Markdown) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.docx` | Subtask 2 full report (Word, generated from the Markdown) |
| `docs/screenshots/` | 6 real Chrome screenshots of the Task 2 console + `README.md` manifest |
| `docs/screenshots/subtask-2/` | 7 real Chrome screenshots of the Task 3 manual upload console and dashboard + `README.md` manifest |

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

## Run it

```bash
cd coding
npm run verify    # both subtasks: evidence, then tests, then screenshots
```

See `coding/README.md` for prerequisites (Node 20+, sibling Task 2 folder with dependencies, sibling Task 3 folder, Chrome
for screenshots).
