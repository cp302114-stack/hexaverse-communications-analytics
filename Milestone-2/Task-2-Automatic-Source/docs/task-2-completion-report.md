# Task 2 — Completion Report

**Project:** Hexaverse — Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Milestone:** 2, Task 2 — Automatic Source Refresh
**Metric:** GA4 Website Sessions (daily)
**Author:** Hexaverse development team
**Date:** 2026-12-16 (dashboard screen visibility update 2026-12-19; refresh-type label and screen label update 2026-12-20)
**Status:** Local implementation and testing complete. The synthetic test route is team-selected; formal CWS/project-staff approval is not documented. GA4 integration is **pending authorization and not connected**.

> No CWS GA4 property, Google credential, API response, or CWS approval is used anywhere in this task.

---

## 1. Summary

The automatic source refresh workflow is built, tested, and documented inside `Milestone-2/Task-2-Automatic-Source/`.

It provides a repeatable refresh that:

- Reads daily website-session records from a clearly labelled synthetic GA4-style source: a verified 60-day dataset with a deterministic generator fallback.
- Validates every record before writing.
- Stores one row per reporting date in PostgreSQL.
- Updates rather than duplicates on repeated refreshes.
- Records each attempt in an audit table.
- Returns a refresh summary and exposes stored data through read endpoints.
- Labels every response, row, screen, and document as synthetic.
- Includes the working dashboard screen built in Task 4, Subtask 2 (`TS2557`) with the Task 4, Subtask 3 (`TS2558`) source and refresh labels showing the chosen measures **D1 Website Sessions** (16,381, `Refresh type: Automatic`) and **D2 Email Open Rate** (39.82%, `Refresh type: Manual`) in connected and labelled-fallback states, so the refresh output is visibly displayable on one screen (`dashboard-screen/dashboard-screen.html`, `screenshots/12`–`16`).

Because CWS access is not available, no Google API is called and no live data is claimed. The source/access decision document records the proposed read-only GA4 route, the team-selected local test route, and the blockers. That local route is not presented as CWS-approved.

---

## 2. Subtask completion

| Subtask | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Source and access route decision | Complete; permission and synthetic-route approvals pending | `docs/source-access-decision.md`, `docs/permission-verification-record.md` (PV-01), `docs/synthetic-route-approval-record.md` (AR-01), Messages A/B |
| 2 | Secure configuration | Complete | `docs/secure-configuration.md`, `docs/subtask-2-evidence.txt`, `.env.example`, `.gitignore` |
| 3 | Working repeatable refresh | Complete | `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` / `.docx`, `docs/refresh-implementation.md`, `docs/subtask-3-evidence.txt`, backend code, `database/schema.sql`, `dashboard-screen/dashboard-screen.html`, `screenshots/12`–`16` |
| 4 | Success and failure testing | Complete | `docs/success-failure-test-report.md`, 37 passing tests, 11 refresh-console screenshots (recaptured 2026-12-16), 5 working-dashboard-screen captures (`screenshots/12`–`16`) |

---

## 3. Deliverables checklist

### Code

- [x] Express application factory and server entry point
- [x] Environment loading and validation
- [x] PostgreSQL pool and health check
- [x] Bundled 60-day synthetic GA4-style dataset with generator fallback
- [x] Synthetic source boundary that a future GA4 adapter will implement
- [x] Record validation (dates, sessions, duplicates, size limits)
- [x] Transactional upsert repository
- [x] Refresh orchestration with audit runs
- [x] HTTP controllers and routes
- [x] Local test console
- [x] Structured, redacted logging
- [x] Controlled error types

### Database

- [x] `database/schema.sql` with unique reporting date, constraints, indexes, audit table
- [x] `database/verify.sql` read-only checks

### Configuration and safety

- [x] `.env.example` with placeholders only
- [x] `.gitignore` covering `.env`, dependencies, local database folder
- [x] No hardcoded or committed credentials
- [x] No fake GA4 keys, tokens, or property IDs
- [x] No credential exposure in error responses

### Tests and evidence

- [x] 26 unit tests, including 4 dataset verification tests and 7 credential/safety tests
- [x] 11 integration tests against a real PostgreSQL instance
- [x] Live handover smoke test output
- [x] Direct database verification output
- [x] 11 genuine screenshots (recaptured 2026-12-16)
- [x] 5 captures of the working dashboard screen displaying D1 Website Sessions and D2 Email Open Rate, connected to the real local Task 2 and Task 3 outputs and in labelled fallback state (`screenshots/12`–`16`)
- [x] Saved working dashboard screen copy and data (`dashboard-screen/dashboard-screen.html`, `dashboard-screen/dashboard-data.json`, `dashboard-screen/README.md`)
- [x] Captured API response log
- [x] `docs/relevance-improvement-evidence.txt` with the observed refresh, database, and 37-test output
- [x] `docs/subtask-2-evidence.txt` with credential status, secret scan, git checks, and 37-test output
- [x] `docs/subtask-3-evidence.txt` with first and repeated refresh responses, stored rows, read endpoints, and test summary

### Documentation

- [x] `docs/source-access-decision.md`
- [x] `docs/permission-verification-record.md` (PV-01, pending confirmation)
- [x] `docs/synthetic-route-approval-record.md` (AR-01, approval pending)
- [x] `docs/message-a-permission-request.md` (drafted, not sent)
- [x] `docs/message-b-synthetic-route-approval-request.md` (drafted, not sent)
- [x] `docs/secure-configuration.md`
- [x] `docs/subtask-2-evidence.txt`
- [x] `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` / `.docx`
- [x] Dashboard screen section and embedded captures in Subtask 3 and Subtask 4 reports
- [x] `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` / `.docx`
- [x] `docs/subtask-3-evidence.txt`
- [x] `docs/refresh-implementation.md`
- [x] `docs/success-failure-test-report.md`
- [x] `docs/task-2-completion-report.md` (this file)
- [x] `README.md`
- [x] `screenshots/README.md`

### Helper scripts

- [x] `scripts/init-db.js`
- [x] `scripts/start-local-postgres.js` (optional local engine)
- [x] `scripts/reset-local-data.js`
- [x] `scripts/smoke-test.js`
- [x] `scripts/run-evidence.js`

---

## 4. Verified behaviour

| Behaviour | Verified result |
|---|---|
| First refresh inserts 30 daily records | 200, `inputMode: SYNTHETIC_DATASET`, 30 inserted, 30 total |
| Second refresh updates, does not duplicate | 200, 0 inserted, 30 updated, 30 total |
| Invalid date rejected | 422, no rows written, failed run recorded |
| Negative sessions rejected | 422, no rows written |
| Missing or empty records rejected | 422, no rows written |
| Stored data protected from bad input | Existing value unchanged after 422 |
| Database unavailable | 503, no credentials in response |
| Save operation failure | 500, transaction rolled back, run marked failed |
| Health endpoint | 200 with database up, 503 with database down |
| Handover path | `postgres:local` → `db:init` → `npm start` → `npm run smoke` passed |

Detailed results are in `docs/success-failure-test-report.md`.

---

## 5. Access blockers (unchanged)

| Blocker | Consequence |
|---|---|
| No CWS GA4 property access | Cannot query real sessions |
| No approved test property | Cannot validate a real GA4 response |
| No OAuth client or service-account credentials | Cannot authenticate to Google |
| No written CWS approval | Cannot treat any real data as authorized |
| No permission contact or response recorded | Permission verification (PV-01) remains pending; synthetic-route approval (AR-01) remains pending |
| No metric-owner sign-off | Metric definition remains provisional |

These blockers are why the deliverable uses synthetic data. They do not block the workflow itself, which is ready to accept an authorized GA4 adapter.

---

## 6. Deliberately not done

- No call to any Google API.
- No real CWS data, property ID, client ID, secret, or token.
- No invented API response or approval.
- No formal CWS or project-staff approval of the local test route; this remains pending.
- No scheduler or cron; refresh is manually triggered.
- No authentication or rate limiting; this is a local development backend.
- No production deployment or secret manager.
- No load or concurrency testing.

---

## 7. Handover

### Prerequisites

- Node.js 20 or newer.
- PostgreSQL 14 or newer, or the optional local embedded engine.

### Steps

```bash
cd Milestone-2/Task-2-Automatic-Source
npm install
cp .env.example .env          # then set DATABASE_URL
npm run db:init
npm start                     # http://localhost:4000
npm test                      # 37 automated tests
npm run smoke                 # in a second terminal
```

Optional local database without a system install:

```bash
npm run postgres:local        # terminal 1
npm run db:init               # terminal 2
npm start
```

Full instructions, endpoints, and troubleshooting are in `README.md`.

---

## 8. Test and evidence summary

| Item | Result |
|---|---|
| Automated tests | 37 passed, 0 failed (26 unit + 11 integration) |
| Test duration | 10168.9491 ms (saved run on 2026-12-16) |
| Live smoke test | All 8 calls returned expected status |
| Stored rows after two refreshes | 30 rows, 30 distinct dates |
| Screenshots | 16: 11 refresh console/API captures recaptured by `npm run evidence` on 2026-12-16, plus 5 working-dashboard-screen captures refreshed on 2026-12-20 with the title-level `Refresh type: Automatic` / `Refresh type: Manual` badges and source/refresh strips |
| Database-down 503 | Captured after genuinely stopping PostgreSQL |

Raw outputs: `docs/test-run-output.txt`, `docs/handover-validation.txt`, `docs/database-verification.txt`, `docs/subtask-3-evidence.txt`, `docs/relevance-improvement-evidence.txt`, `docs/subtask-2-evidence.txt`, `screenshots/evidence-api-log.json`.

---

## 9. Integrity statement

- Every screenshot came from the running application, not a mockup.
- No test result was written by hand.
- The GA4 integration is described as proposed and pending authorization, never as connected.
- No CWS or project-staff approval is claimed; the synthetic test route is stated as team-selected with formal approval pending.
- The synthetic label appears in API responses, database rows, the test console, screenshots, and documentation.
- No secret is tracked by git.

---

## 10. Repository status

- The deliverable is tracked in the GitHub clone under `Milestone-2/Task-2-Automatic-Source/`.
- A working mirror is kept at `ASIP/M2/TASK_2/Task-2-Automatic-Source/` for course delivery.
- Milestone 1 deliverables remain in `M1/`; label wording was aligned with the current synthetic dataset label.
- The local `.env`, `node_modules/`, and optional `.local-postgres/` are excluded by the folder's `.gitignore`.
- The earlier 52-file deliverable is committed as `705fa9b` on `main`. The relevance-improvement changes were not committed or pushed by this task; that requires an explicit request.
- The working dashboard screen copy (`dashboard-screen/`) and captures (`screenshots/12`–`16`) are included in `Milestone-2/Task-2-Automatic-Source/` on the Task 2 branch and `main` so the Task 2 Subtasks 3–4 deliverable visibly shows the chosen measures.

---

## 11. Next actions after authorization

1. Obtain written approval of the local synthetic test route from CWS or project staff, naming the approver and date.
2. CWS confirms the GA4 property owner, property ID, time zone, and data-handling expectations.
3. CWS grants read-only access to the team identity or approved service account.
4. Add a `createGa4Source` adapter that returns the same record shape.
5. Decide how existing synthetic rows for the same dates are handled before live data is loaded.
6. Reconcile several dates against the GA4 interface.
7. Only then set `data_mode = 'LIVE'` and describe the data as live.

Until those steps are complete, the correct status remains:

**PENDING AUTHORIZATION — NOT CONNECTED.**
