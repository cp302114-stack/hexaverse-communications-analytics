# Task 2 — Completion Report

**Project:** Hexaverse — Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Milestone:** 2, Task 2 — Automatic Source Refresh
**Metric:** GA4 Website Sessions (daily)
**Author:** Hexaverse development team
**Date:** 2026-12-13
**Status:** Local implementation and testing complete. GA4 integration **pending authorization and not connected**.

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.**
> No CWS GA4 property, Google credential, API response, or CWS approval is used anywhere in this task.

---

## 1. Summary

The automatic source refresh workflow is built, tested, and documented inside `ASIP/M2/TASK_2/Task-2-Automatic-Source/`.

It provides a repeatable refresh that:

- Reads daily website-session records from a clearly labelled synthetic GA4-style source.
- Validates every record before writing.
- Stores one row per reporting date in PostgreSQL.
- Updates rather than duplicates on repeated refreshes.
- Records each attempt in an audit table.
- Returns a refresh summary and exposes stored data through read endpoints.
- Labels every response, row, screen, and document as synthetic.

Because CWS access is not available, no Google API is called and no live data is claimed. The source/access decision document records the proposed read-only GA4 route and the blockers.

---

## 2. Subtask completion

| Subtask | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Source and access route decision | Complete | `docs/source-access-decision.md` |
| 2 | Secure configuration | Complete | `docs/secure-configuration.md`, `.env.example`, `.gitignore` |
| 3 | Working repeatable refresh | Complete | `docs/refresh-implementation.md`, backend code, `database/schema.sql` |
| 4 | Success and failure testing | Complete | `docs/success-failure-test-report.md`, 25 passing tests, 11 screenshots |

---

## 3. Deliverables checklist

### Code

- [x] Express application factory and server entry point
- [x] Environment loading and validation
- [x] PostgreSQL pool and health check
- [x] Synthetic GA4-style source with the same boundary a future GA4 adapter will use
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

- [x] 15 unit tests
- [x] 10 integration tests against a real PostgreSQL instance
- [x] Live handover smoke test output
- [x] Direct database verification output
- [x] 11 genuine screenshots
- [x] Captured API response log

### Documentation

- [x] `docs/source-access-decision.md`
- [x] `docs/secure-configuration.md`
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
| First refresh inserts 30 daily records | 200, 30 inserted, 30 total |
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
| No metric-owner sign-off | Metric definition remains provisional |

These blockers are why the deliverable uses synthetic data. They do not block the workflow itself, which is ready to accept an authorized GA4 adapter.

---

## 6. Deliberately not done

- No call to any Google API.
- No real CWS data, property ID, client ID, secret, or token.
- No invented API response or approval.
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
cd ASIP/M2/TASK_2/Task-2-Automatic-Source
npm install
cp .env.example .env          # then set DATABASE_URL
npm run db:init
npm start                     # http://localhost:4000
npm test                      # 25 automated tests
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
| Automated tests | 25 passed, 0 failed |
| Test duration | ~2.35 s (saved run) |
| Live smoke test | All 8 calls returned expected status |
| Stored rows after two refreshes | 30 rows, 30 distinct dates |
| Screenshots | 11, generated by `npm run evidence` |
| Database-down 503 | Captured after genuinely stopping PostgreSQL |

Raw outputs: `docs/test-run-output.txt`, `docs/handover-validation.txt`, `docs/database-verification.txt`, `screenshots/evidence-api-log.json`.

---

## 9. Integrity statement

- Every screenshot came from the running application, not a mockup.
- No test result was written by hand.
- The GA4 integration is described as proposed and pending authorization, never as connected.
- The synthetic label appears in API responses, database rows, the test console, screenshots, and documentation.
- No secret is tracked by git.

---

## 10. Repository status

- The deliverable now lives at `ASIP/M2/TASK_2/Task-2-Automatic-Source/`, outside the cloned repository.
- The clone retains an empty `Milestone-2/Task-2-Automatic-Source/` folder that was locked by the IDE during the move; it contains no files.
- Milestone 1 files were not modified or deleted.
- The local `.env` and `node_modules/` are excluded by the folder's `.gitignore`.
- No commit or push was made. Committing and pushing require an explicit request.

---

## 11. Next actions after authorization

1. CWS confirms the GA4 property owner, property ID, time zone, and data-handling expectations.
2. CWS grants read-only access to the team identity or approved service account.
3. Add a `createGa4Source` adapter that returns the same record shape.
4. Decide how existing synthetic rows for the same dates are handled before live data is loaded.
5. Reconcile several dates against the GA4 interface.
6. Only then set `data_mode = 'LIVE'` and describe the data as live.

Until those steps are complete, the correct status remains:

**PENDING AUTHORIZATION — NOT CONNECTED.**
