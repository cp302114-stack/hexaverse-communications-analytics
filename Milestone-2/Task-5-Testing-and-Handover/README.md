# Milestone 2 — Task 5 — Subtask 1: Test the automated refresh route

Deliverable for Task 5 Subtask 1 (`TS2562`, parent `TS2561`, rubric **Testing and handover (20)**): run the automated
refresh route using sample data, record the steps, expected and actual results, and any error or access limit, with no
secrets in the record.

## Folder layout

| Path | Contents |
| ---- | -------- |
| `coding/refresh-route-test.js` | 12-step refresh route test harness against the real Task 2 app and a throwaway local PostgreSQL 18 cluster |
| `coding/run-refresh-route-evidence.js` | Runs the harness and writes `coding/refresh-route-test-evidence.txt` |
| `coding/refresh-route-test.test.js` | 6 automated tests (6/6 pass) |
| `coding/capture-refresh-route-screenshots.js` | Captures 6 Chrome screenshots of the Task 2 test console |
| `coding/refresh-route-test-evidence.txt` | Captured transcript: 12/12 steps, 6 errors, 5 access limits, 0 secret matches, 18/18 checks |
| `coding/refresh-route-screenshot-log.json` | Capture log for the screenshots |
| `coding/README.md` | How a teammate runs and checks the test |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` | Full report (Markdown) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.docx` | Full report (Word, generated from the Markdown) |
| `docs/screenshots/` | 6 real Chrome screenshots of the console + `README.md` manifest |

## Result at a glance

- **12/12 steps PASS** — health, first refresh (30 inserted), repeat refresh (0 inserted, 30 updated), two read routes,
  three validation errors (422), malformed JSON (400), oversized payload (413), database stopped (503).
- **18/18 evidence checks PASS**; **6/6 automated tests PASS**; **6 screenshots**.
- **Errors recorded:** E-01 to E-06 · **Access limits recorded:** AL-01 to AL-05 (live GA4 `PENDING_AUTHORIZATION`, so
  bundled synthetic sample data `SYNTHETIC DATASET.` was used).
- **Secrets in the record:** 0 matches (scanned).
- **Still to test:** live GA4 refresh, scheduling, authenticated deployment, retry after database restart, 500/404 paths,
  Task 3 manual upload route (Subtask 2), handover guide and teammate trial (Subtasks 3–4).

## Run it

```bash
cd coding
npm run verify
```

See `coding/README.md` for prerequisites (Node 20+, sibling Task 2 folder with dependencies, Chrome for screenshots).
