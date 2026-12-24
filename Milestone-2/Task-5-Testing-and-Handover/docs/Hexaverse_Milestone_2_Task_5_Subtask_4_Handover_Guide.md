# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Handover Guide — Running, Checking and Looking After the Two Data Routes

**Version 1.1 (plain-language guide, revised after the first-pass teammate trial) · 24 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 5 — Test the workflow and write handover instructions |
| Subtask | Subtask 4 — Write and trial the handover guide |
| Task reference / rubric | TS2565 (subtask) · TS2561 (parent Task 5) · rubric: Testing and handover (20) — the subtask uses its parent task rubric |
| Subtask assignee / guide owner | M Netravathi |
| Guide version | 1.1 (first-pass draft 1.0 revised in the same trial) |
| Date | 24 December 2026 |
| Audience | Any Hexaverse teammate, reviewer or programme staff member who needs to run, check or look after the two data routes. No programming background is assumed; commands are copy-paste. |
| Routes covered | Route A — automatic refresh route, Task 2 `POST /api/refresh/website-sessions`; Route B — manual upload route, Task 3 `POST /api/manual-imports/flodesk-email-open-rate` and its console |
| Data source used | **Sample data only** — bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) and bundled **SIMULATED** Flodesk Email Open Rate sample (`SIMULATED`, live Flodesk `NOT_CONNECTED`) |
| Basis | Task 2 and Task 3 READMEs, configuration and limitation records; Task 5 Subtask 1–3 route tests and issue log; Task 4 teammate walkthrough format; first-pass trial and revision record in `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` |
| Done when | A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions. |
| Result | **Complete and trialled.** The guide answers all 18 trial answer checks; the independent non-builder trial runner executed 14/14 route steps on the real Task 2 and Task 3 code with sample data, recorded 7 first-pass stuck points, revised the guide from v1.0 to v1.1, and re-tested every stuck point to PASS. A human teammate who did not write the guide — **Omkar (Task 4 tester)** — then followed v1.1 on both routes with sample data on 24 December 2026, confirmed the owner, column-change steps and credential-safety instructions, and reported no blocking stuck points. 0 credentials or personal values appear in the guide or trial record. |

> **SAMPLE DATA ONLY — LIVE ACCESS IS NOT APPROVED OR CONNECTED.** No live GA4 refresh and no live Flodesk or approved `MANUAL_EXPORT` upload has been tested. This guide does not claim any untested route works. No credential, secret, subscriber value, or donor personal data appears in this guide. Never put credentials or donor/subscriber personal data in code, screenshots, or shared documents.

---

## Contents

1. Read this first
2. What is running today (and what is not live)
3. Who owns what
4. How often to check
5. Route A — run or simulate the automatic refresh route (Task 2)
6. Route B — run or simulate the manual upload route (Task 3)
7. When columns change
8. How to report a failure
9. Store and use credentials safely without sharing them
10. What still needs testing and known limits (I-05 to I-10)
11. Quick reference
12. Printable handover checklist
13. Glossary
14. Where to learn more
15. Version history

---

## 1. Read this first

This guide is for anyone who has to keep the two dashboard data routes working. It is written in plain language. You do not need to read the code to follow it.

After reading it, you should be able to:

- run or simulate the **automatic refresh route** (Task 2, Website Sessions from GA4);
- run or simulate the **manual upload route** (Task 3, Email Open Rate from Flodesk CSV);
- find **who owns each route** and who to ask for help;
- know **how often to check** each route;
- handle a **column change** in a manual upload CSV;
- **report a failure** without sharing secrets or personal data; and
- **store and use credentials safely** without sharing them.

**Three rules before you start:**

1. **Use sample data only.** The LIVE services are not approved or connected. The automatic route uses `SYNTHETIC DATASET.` and shows `PENDING_AUTHORIZATION`. The manual route uses `SIMULATED` and shows `NOT_CONNECTED`. The 39.82% Email Open Rate figure is a demonstration weighted figure and is sample only, pending CWS confirmation of the monthly method (Assumption A-04).
2. **Never share secrets or personal data.** Do not put `.env` contents, database connection strings, passwords, tokens, API keys, subscriber emails, donor details, or phone numbers into code, screenshots, chat, email, documents, commits, or failure reports.
3. **Do not claim an untested route works.** Live GA4, live Flodesk, approved `MANUAL_EXPORT` uploads, persistence across Task 3 restarts, scheduling, authentication, rate limiting, and post-restart database retry are open or untested. Section 10 lists them as I-05 to I-10.

If you only have two minutes, use the **Quick reference** in Section 11.

---

## 2. What is running today (and what is not live)

Both routes are **local prototypes** bound to loopback (`127.0.0.1`). They have no authentication or rate limiting, so run them only on your own machine for local review and never expose them on a public network as-is (I-08).

| Item | Route A — automatic refresh (Task 2) | Route B — manual upload (Task 3) |
|---|---|---|
| Metric | D1 Website Sessions | D2 Email Open Rate |
| Planned live source | Google Analytics 4 (GA4) | Flodesk |
| Live status shown | `PENDING_AUTHORIZATION` | `NOT_CONNECTED` |
| Data used now | Bundled synthetic GA4-style dataset, label `SYNTHETIC DATASET.` | Bundled SIMULATED Flodesk Email Open Rate CSV, label `SIMULATED` (5 fictional campaigns) |
| Refresh type | Automatic route, but currently triggered only by a manual `POST` request | Manual upload only |
| Local address | `http://localhost:4000` (test console and API) | `http://127.0.0.1:4100` (upload console) and `/dashboard` (verification view) |
| Route / owner | Task 2 owner — **Omkar (Hexaverse project team)** | Task 3 owner — **CHIRANTH P** |
| Current data holding | Local PostgreSQL; seed/refresh 30 daily rows | **In-memory store**; rows and history reset when the server stops or restarts (I-05) |
| Main open limits | Live GA4 not approved (I-07); no scheduler (I-09); post-restart retry not tested (I-10) | Live Flodesk not connected (I-06); in-memory reset (I-05); no approved `MANUAL_EXPORT` upload (I-06); no scheduler (I-09) |

**What the screen shows today:** both measures are clearly labelled sample data. D1 shows `SYNTHETIC DATASET.` and `LIVE GA4: PENDING AUTHORIZATION`. D2 shows `SIMULATED` and `LIVE FLODESK: NOT CONNECTED`, with the 39.82% demonstration weighted headline (8,143 unique opens / 20,450 emails delivered), a 39.00% simple-average comparison, `MANUALLY_REFRESHED`, and `autoRefreshEnabled` false. The official monthly Email Open Rate method is pending CWS confirmation (Assumption A-04).

**What is not live and what that means for you:**

| Open issue | Plain meaning | What you should do |
|---|---|---|
| I-05 | Manual upload rows and history live in memory and disappear on a Task 3 restart | Keep the server running for your session, or upload the sample again after a restart |
| I-06 | Live Flodesk is not connected; a real Flodesk export or `MANUAL_EXPORT` label needs written CWS approval and `--allow-manual-export` | Use only the SIMULATED sample; ask your mentor or programme staff for approval before any real export |
| I-07 | Live GA4 credentials are not set and access is not approved | Use only the synthetic dataset; ask your mentor or programme staff for approved read access |
| I-08 | No authentication or rate limiting; both servers are local prototypes | Run on `127.0.0.1` only; never expose publicly |
| I-09 | No scheduler or unattended refresh; automatic route refreshes only when called | Refresh manually using Section 5; do not claim scheduling works |
| I-10 | Recovery after a database restart has not been observed end-to-end in a recorded run | After a 503, bring PostgreSQL back, confirm health 200, retry, and compare results |

**Never claim** live GA4 refresh, live Flodesk upload, approved `MANUAL_EXPORT` upload, persistence across Task 3 restarts, scheduling, authentication, rate limiting, or post-restart retry works. They are not implemented or not yet tested.

---

## 3. Who owns what

Use this table first when you are unsure who to ask. No phone numbers or personal contact details are invented here; use the team channels already used for this project.

| Area | Owner or first contact | What they look after | When to contact them |
|---|---|---|---|
| **Automatic refresh route (Task 2)** | **Task 2 owner — Omkar (Hexaverse project team)** | Task 2 refresh API, PostgreSQL refresh workflow, synthetic dataset, refresh errors, Task 2 test helper | Validation errors that persist after fixing the payload; database unavailable or refresh failed after retry; suspected credential exposure first |
| **Manual upload route (Task 3)** | **Task 3 owner — CHIRANTH P** | Task 3 validator, upload route, console, dashboard metric rules, column template changes | Changed, missing, unexpected or personal-data columns; upload validation errors; upload size questions; changes to the CSV template |
| Task 3 validation and test support | HRUTHIK J and CHUKKI K P (recorded Task 3 Subtask 2 and Subtask 3 assignees) | Import checks, manual upload tests, workflow issue review | Extra detail on a validation failure, fixture or test record; copy the Task 3 owner |
| **Handover guide and Task 5 workflow review** | **M Netravathi (Task 5 Subtask 4 assignee)** | This guide, Task 5 route tests and trial records | Feedback on this guide, a step that is unclear, or a new stuck point |
| **Live CWS GA4 or Flodesk access and credentials** | **Mentor or programme staff, then the CWS account owner** (pending permission process PV-01 / AR-01) | Written access approval, permitted property/account, read-only access route | Any request to use live CWS data or credentials; do not buy, borrow or create credentials yourself |
| **CWS process questions** | **CWS Media contact** where available | Reporting calendar, metric definition, approved export process, official monthly Email Open Rate method (Assumption A-04) | Questions about how CWS wants metrics, months or exports handled |
| **Repository and technical escalation** | **Repository maintainer** | Git repository, handover, shared tooling | After the Task 2 owner if a Task 2 issue persists; repository problems |
| **Suspected credential exposure** | **Task 2 owner immediately**, then the repository maintainer | Credential rotation and incident cleanup | The moment you think a secret was shared, committed, screenshotted or logged; see Section 9 |

**Simple rule:** automatic refresh question → Omkar (Task 2 owner). Manual upload or column question → CHIRANTH P (Task 3 owner). Access approval → mentor or programme staff. CWS process → CWS Media contact where available. Credential exposure → Task 2 owner immediately.

---

## 4. How often to check

Both routes are **manual-only today**; there is no scheduler (I-09). The cadence below separates what to do now from the recommended rhythm after live access is approved.

| Route | Today — sample-only prototype | Recommended after live access or approved export | What to check each time |
|---|---|---|---|
| **Route A — automatic refresh (Task 2)** | **On demand** before a review, demo or handover check. Nothing runs on a timetable. | **Once per day** after the reporting day closes, or whatever cadence CWS agrees. This is a recommendation pending CWS, not a configured schedule. | `GET /api/health` returns 200 with database up; refresh returns 200 `SUCCESS`; run history shows recent `SUCCESS` and no unexplained `FAILED`; labels stay `SYNTHETIC DATASET.` / `PENDING_AUTHORIZATION` until live approval changes them |
| **Route B — manual upload (Task 3)** | **On demand** with the SIMULATED sample for training or review. Never upload a real or personal-data file. | **Once a month after the month ends**, once the approved monthly Flodesk export is available and CWS confirms the reporting calendar. Upload one complete reporting month at a time. | Health returns 200 `NOT_CONNECTED`; sample download has 8 columns and 5 SIMULATED rows; upload accepted with a new `MIMP-` batch and expected counts; records count matches; dashboard shows `MANUALLY_REFRESHED` and expected value; store still has rows (not cleared by a restart) |
| **Dashboard check (after either route)** | After every refresh or upload, check that labels are visible and the displayed figure matches the chosen measure | Same, plus check the latest batch or refresh time and any fallback reason | D1 shows `SYNTHETIC DATASET.` / `LIVE GA4: PENDING AUTHORIZATION`; D2 shows `SIMULATED` / `LIVE FLODESK: NOT CONNECTED`, 39.82% demonstration weighted headline and 39.00% simple-average comparison, `MANUALLY_REFRESHED`, `autoRefreshEnabled` false |

**If a check is overdue:** because there is no scheduler (I-09), nothing runs automatically. Follow Section 5 or Section 6 and record the UTC time of the manual run. Do not tell anyone an automatic job ran.

**After a restart of the Task 3 server:** rows and history reset because the store is in memory (I-05). Upload the sample again and re-check the dashboard before reviewing.

---

## 5. Route A — run or simulate the automatic refresh route (Task 2)

Use this section to run the real Task 2 automatic refresh route with the bundled synthetic GA4-style sample data. No live GA4 access or credential is needed.

### 5.1 What you need

- Node.js 20 or newer (verified on Node 24) and npm.
- The Task 2 folder: `M2/TASK_2/Task-2-Automatic-Source` in the workspace, or `Milestone-2/Task-2-Automatic-Source` in the repository clone.
- Either your own PostgreSQL 14+ database or the included local PostgreSQL engine. No Docker or administrator rights are needed for the included engine.

### 5.2 Start the route

1. Open a terminal in the Task 2 folder and install dependencies:

   ```bash
   cd M2/TASK_2/Task-2-Automatic-Source
   npm install
   ```

2. Create your local environment file from the template. On Windows use `copy`, otherwise use `cp`:

   ```bash
   cp .env.example .env
   ```

   `.env` is gitignored and must never be committed, pasted into chat, or captured in a screenshot. `.env.example` contains placeholders only.

3. Start the included local PostgreSQL engine in a separate terminal:

   ```bash
   npm run postgres:local
   ```

   On first run it creates a local cluster on `127.0.0.1:55432` and writes the connection details to `.local-postgres/credentials.json` (gitignored; the password is not printed). Open that local file yourself and copy its `DATABASE_URL` value into your own `.env` file. Do not paste it anywhere else. If you already have your own PostgreSQL, set `DATABASE_URL` in `.env` to your own connection string instead.

4. Create the schema (safe to run more than once), check credential status and run the secret hygiene scan:

   ```bash
   npm run db:init
   npm run credentials:status
   npm run secrets:check
   ```

   `credentials:status` prints status labels only: `DATABASE_URL` should be `CONFIGURED`; the four GA4 entries should be `NOT SET`. `secrets:check` should pass with no credential-shaped content and confirm `.env` is ignored.

5. Start the API and console:

   ```bash
   npm start
   ```

   Open `http://localhost:4000`. The console banner should show synthetic data and `GA4 LIVE: PENDING AUTHORIZATION`.

### 5.3 Run the refresh steps

Keep the terminal logs in view. You can use the console buttons or the following HTTP calls. The route is `POST /api/refresh/website-sessions` with body `{}`; an empty body uses the default 30-day synthetic window.

| Step | Action | Expected result |
|---|---|---|
| A-1 | `GET /api/health` | HTTP 200; `status` `ok`; `database` `up`; `dataMode` `SYNTHETIC`; `sourceLabel` `SYNTHETIC DATASET.`; `liveIntegrationStatus` `PENDING_AUTHORIZATION` |
| A-2 | `POST /api/refresh/website-sessions` with body `{}` (first refresh) | HTTP 200; `SUCCESS`; `inputMode` `SYNTHETIC_DATASET`; received 30, **30 inserted**, updated 0, rejected 0, total stored 30; `refreshRunId` 1; date range covers 30 days of `2026-11`; labels `SYNTHETIC DATASET.` and `PENDING_AUTHORIZATION` |
| A-3 | Same `POST` again (repeat refresh) | HTTP 200; `SUCCESS`; received 30, inserted 0, **30 updated**, rejected 0, total stored 30; `refreshRunId` 2; still 30 distinct dates, no duplicates |
| A-4 | `GET /api/website-sessions?limit=3` | HTTP 200; `count` 3; each row has an integer sessions value, `sourceSystem` `GA4`, `dataMode` `SYNTHETIC`, `sourceLabel` `SYNTHETIC DATASET.`, and a `refreshedAt` timestamp |
| A-5 | `GET /api/refresh/runs?limit=5` | HTTP 200; `count` 2; run 1 `SUCCESS` with 30 inserted; run 2 `SUCCESS` with 30 updated |

Copy-paste examples:

```bash
curl -s http://localhost:4000/api/health
curl -s -X POST http://localhost:4000/api/refresh/website-sessions -H "Content-Type: application/json" -d "{}"
curl -s -X POST http://localhost:4000/api/refresh/website-sessions -H "Content-Type: application/json" -d "{}"
curl -s "http://localhost:4000/api/website-sessions?limit=3"
curl -s "http://localhost:4000/api/refresh/runs?limit=5"
```

### 5.4 Try a safe failure on purpose (optional)

Send an impossible calendar date:

```bash
curl -s -X POST http://localhost:4000/api/refresh/website-sessions -H "Content-Type: application/json" -d "{\"records\":[{\"reportingDate\":\"2026-02-30\",\"sessions\":120}]}"
```

Expected: HTTP 422; `error.code` `VALIDATION_FAILED`; `error.details` names `reportingDate`; stored rows stay 30; a `FAILED` audit run is recorded. This is safe: no rows are written.

### 5.5 If the automatic route fails

| Response | Plain meaning | Safe next step |
|---|---|---|
| 400 `INVALID_JSON` | Body is not valid JSON | Check braces, quotes and commas; for the sample use body `{}`; retry |
| 413 `PAYLOAD_TOO_LARGE` | Request body is larger than the 100 KB API limit | Send the small JSON body `{}`; do not paste a huge payload |
| 422 `VALIDATION_FAILED` | Payload failed validation; nothing was saved | Read `error.details`: use a real `YYYY-MM-DD` `reportingDate`, non-negative whole-number `sessions`, a non-empty `records` list, no duplicate dates; fix and retry; if it persists, ask **Omkar (Task 2 owner)** with status, `error.code`, `error.details`, UTC time and `refreshRunId` if present |
| 404 `NOT_FOUND` | Wrong path or method | Check the URL and use `POST /api/refresh/website-sessions`; the health/read routes are `GET` |
| 500 `REFRESH_FAILED` | Refresh failed during the database write and the transaction rolled back; no partial rows should remain | Check `GET /api/health`; check run history for the `FAILED` audit row; retry once; if it persists, ask **Omkar (Task 2 owner)** with HTTP status, `error.code`, UTC timestamp, `refreshRunId` and steps tried |
| 503 `DATABASE_UNAVAILABLE` | PostgreSQL is stopped or unreachable; nothing was applied | Start or restore PostgreSQL (`npm run postgres:local` or your database service), run `npm run db:init`, call `GET /api/health` until it returns 200 with database `up`, then retry the refresh. The upsert makes retrying safe. The restart-and-retry half has not been observed in a recorded run (I-10), so record the result. If it persists, ask **Omkar** with UTC timestamp, HTTP status and `error.code` |

**Stop the server:** press Ctrl+C in the terminal running `npm start`. Keep `.env` and `.local-postgres/` on your machine only; never add them to a message or commit.

---

## 6. Route B — run or simulate the manual upload route (Task 3)

Use this section to run the real Task 3 manual upload route with the bundled SIMULATED Flodesk Email Open Rate sample. No live Flodesk connection or credential is needed.

### 6.1 What you need

- Node.js 20 or newer.
- The Task 3 coding folder: `M2/TASK_3/Task-3-Manual-Import/coding` in the workspace, or `Milestone-2/Task-3-Manual-Import/coding` in the repository clone.
- No `npm install` is needed for Task 3: the manual upload app has no external dependencies.

### 6.2 Start the route

```bash
cd M2/TASK_3/Task-3-Manual-Import/coding
npm start
```

Open the upload console at `http://127.0.0.1:4100`. The dashboard verification view is at `http://127.0.0.1:4100/dashboard`.

The console banner should show: import mode `MANUAL`, route type `MANUAL_UPLOAD`, source `Flodesk`, metric `Email Open Rate`, data label `SIMULATED`, live Flodesk `NOT_CONNECTED`, and a note that there is no API authentication or rate limiting (local development only).

### 6.3 Run the upload steps

| Step | Action | Expected result |
|---|---|---|
| B-1 | `GET /api/health` | HTTP 200; `status` `OK`; `manual` true; `importMode` `MANUAL`; `routeType` `MANUAL_UPLOAD`; `liveConnectionStatus` `NOT_CONNECTED`; `storedRecords` 0 |
| B-2 | Download the sample (`GET /api/samples/flodesk-email-open-rate`) or use `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | 8 template columns; 5 data rows; every row ends in `SIMULATED`; header says `SIMULATED` |
| B-3 | In the console, click **Upload simulated sample**, then click **Upload manual CSV**. Or use the curl command below. | Result title **Manual upload accepted**; batch `MIMP-0001`; reporting period `2026-11`; data label `SIMULATED`; received 5, inserted 5, updated 0, rejected 0, total stored 5; labels SUCCESS, MANUAL, MANUAL_UPLOAD, SIMULATED |
| B-4 | Read stored rows: `GET /api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11` | HTTP 200; `count` 5; all 5 rows labelled MANUAL + SIMULATED + batch `MIMP-0001` + reporting period `2026-11` |
| B-5 | Upload the same sample again | Result accepted; batch `MIMP-0002`; received 5, inserted 0, updated 5, rejected 0, total stored 5; no duplicate rows |
| B-6 | Open `/dashboard`, or call `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` | HTTP 200; `status` `OK`; `hasData` true; metric display `39.82%`; comparison `MATCH`; `refreshStatus` `MANUALLY_REFRESHED`; `autoRefreshEnabled` false; `liveConnectionStatus` `NOT_CONNECTED`; `dataLabel` `SIMULATED`; last manual batch `MIMP-0002`; 5 campaigns |
| B-7 | Read import history: `GET /api/manual-imports?limit=10` | HTTP 200; `count` 2; both batches `SUCCESS` |

CLI equivalent of the upload:

```bash
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate -F "file=@samples/flodesk-email-open-rate-2026-11-SIMULATED.csv"
```

**What the 39.82% means:** it is the demonstration weighted Email Open Rate `SUM(unique_opens) / SUM(emails_delivered) × 100` for the 5 fictional SIMULATED campaigns (8,143 / 20,450). The simple average is 39.00%. The official monthly method is pending CWS confirmation (Assumption A-04). Never present it as real CWS Flodesk data.

### 6.4 Restart warning — the store is in memory (I-05)

Task 3 keeps imported rows and import history **in memory**. When the server stops or restarts, the stored rows and history are lost and the dashboard shows no data until you **upload the sample again**. For a review session, keep the server running, or re-upload the sample and re-check the dashboard after any restart. Persistence across restarts is not implemented and must not be claimed (I-05).

### 6.5 Upload size limits (I-04 safe workaround)

Two limits apply to every manual upload:

- **Safe file limit: 102400 bytes (100 KB).** Keep every upload CSV at or under this size.
- **Request body limit: 262144 bytes (256 KiB).**

What happens at the boundary: a file between 100 KB and 256 KiB passes the request reader and is rejected by the validator as HTTP 422 `FILE_TOO_LARGE`, recorded as a FAILED batch in history. A body over 256 KiB is rejected as HTTP 413 `PAYLOAD_TOO_LARGE` with a Fix hint ("Reduce the file to 102400 bytes (100 KB) or fewer, then upload again.") and **no** batch is recorded. **Safe workaround:** keep CSVs at or under **102400 bytes (100 KB)** so both paths agree.

### 6.6 Try a changed-column rejection on purpose (optional)

Upload the changed-column fixture from the Task 5 folder: `M2/TASK_5/Task-5-Testing-and-Handover/coding/fixtures/changed-column-open-rate.csv` (or `Milestone-2/Task-5-Testing-and-Handover/coding/fixtures/changed-column-open-rate.csv` in the repository clone). It is the SIMULATED sample with the header column `reported_open_rate_pct` renamed to `open_rate_pct`.

Expected result: HTTP 422 **Manual upload rejected**; two details, `UNEXPECTED_COLUMN` naming `open_rate_pct` and `MISSING_COLUMN` naming `reported_open_rate_pct`, each with a `Fix:` hint; the rejected panel still shows Reporting period `2026-11` and Data label `SIMULATED`; stored rows stay 5; the attempt is recorded as a FAILED batch (`MIMP-0003` in a fresh server after the two valid uploads); the dashboard stays at `39.82%` `MATCH`. This is a safe way to see a column-change rejection without touching real data.

### 6.7 If the manual upload fails

| Response | Plain meaning | Safe next step |
|---|---|---|
| 422 `VALIDATION_FAILED` with `MISSING_COLUMN` | A required template column is absent | Add the missing column(s) named in the `Fix:` hint to the header row; do not guess values |
| 422 `VALIDATION_FAILED` with `UNEXPECTED_COLUMN` | A column is not in the template | Remove or rename the named column to one of the required columns; confirm the mapping first |
| 422 `VALIDATION_FAILED` with `PERSONAL_DATA_COLUMN` | A personal-data-looking column is present | Remove the named column; never upload subscriber, donor or recipient personal data; the value is not echoed back |
| 422 `VALIDATION_FAILED` with `INVALID_SEND_DATE` | `send_date` is not a real calendar date or not `YYYY-MM-DD` | Use a real date such as `2026-11-04` in `YYYY-MM-DD` format |
| 422 `VALIDATION_FAILED` with `RATE_MISMATCH` | `reported_open_rate_pct` does not match `unique_opens / emails_delivered × 100` within ±0.5 percentage points | Set the rate to about the value in the `Fix:` hint or correct the counts |
| 422 `FILE_TOO_LARGE` | CSV content is over 100 KB but request body is under 256 KiB | Reduce the file to 102400 bytes (100 KB) or fewer; the attempt is recorded as a FAILED batch |
| 413 `PAYLOAD_TOO_LARGE` | Request body is over 256 KiB | Reduce the file to 102400 bytes (100 KB) or fewer; no batch is created; history is unchanged |
| Any 422 rejection | All-or-nothing: no rows are imported and stored rows are not changed | Apply the `Fix:` hint, save the file, upload again; a FAILED history row remains |

**All-or-nothing rule:** a rejected file imports zero rows. Stored rows stay exactly as they were. A rejected validation attempt stays visible in import history as a FAILED batch with its error code and `Fix:` hints. A 413 body is rejected before any batch is created and is not in history.

**Stop the server:** press Ctrl+C in the terminal running `npm start`. Remember the in-memory data resets; upload the sample again next time.

---

## 7. When columns change

The manual upload validator expects the **exact** template header. A changed, missing, extra, or personal-data column causes an all-or-nothing rejection: zero rows are imported and stored rows do not change.

### 7.1 Required upload template — eight columns

| Column | Plain meaning | Example from the SIMULATED sample |
|---|---|---|
| `campaign_id` | Unique campaign ID within the file; 3–40 characters, starts with a letter or digit, uses letters, digits, underscore or hyphen | `SIM-2026-11-01` |
| `campaign_name` | Campaign name, 120 characters or fewer, no line breaks and no email-like or phone-like personal data | `[SIMULATED] November Supporter Newsletter` |
| `send_date` | Real calendar date in `YYYY-MM-DD`; its year-month must match `reporting_month` | `2026-11-04` |
| `reporting_month` | Reporting month in `YYYY-MM`; every row in one file must use the same month | `2026-11` |
| `emails_delivered` | Whole number greater than zero | `4200` |
| `unique_opens` | Whole number from zero up to `emails_delivered` | `1680` |
| `reported_open_rate_pct` | Number 0–100 with up to 2 decimals; must match `unique_opens / emails_delivered × 100` within ±0.5 percentage points | `40.0` |
| `data_label` | `SIMULATED` now; `MANUAL_EXPORT` only with written CWS approval and `--allow-manual-export` | `SIMULATED` |

The bundled sample header row is:

```text
campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label
```

### 7.2 What to do when columns change — step by step

1. **Stop before uploading repeatedly.** Read the rejection panel and history first.
2. **Compare the header row with the template.** Use the table in Section 7.1 or download a fresh sample from `GET /api/samples/flodesk-email-open-rate`. Check spelling, order, case and extra spaces.
3. **Classify the change:**
   - **Renamed column** — for example `reported_open_rate_pct` changed to `open_rate_pct`. You will see `UNEXPECTED_COLUMN` for the new name and `MISSING_COLUMN` for the template name.
   - **Missing required column** — for example `data_label` removed. You will see `MISSING_COLUMN` naming `data_label`.
   - **Unexpected extra column** — for example `internal_note` added. You will see `UNEXPECTED_COLUMN` naming `internal_note`.
   - **Personal-data column** — for example `subscriber_email`. You will see `PERSONAL_DATA_COLUMN`; the value is not echoed back.
4. **Fix only when the meaning is clear:**
   - For a renamed column, rename the header back to the exact template name **only if you are sure it is the same metric**. Do not guess.
   - For a missing required column, get the correct column or a corrected export. Do not invent values or leave it blank.
   - For an unexpected extra column, remove it. Do not rename an unrelated column into a required name.
   - For a personal-data column, remove it and do not keep or share its contents. Do not upload personal data.
5. **Ask before changing the template.** If a real approved export has a new shape, or a rename does not obviously map to the same metric, contact the **Task 3 owner, CHIRANTH P**. For a CWS export process or metric-definition question, check with the **CWS Media contact** where available. Do not silently edit the validator, template, or upload file to accept a different shape.
6. **Keep the file small and labelled.** Save the corrected CSV at or under **102400 bytes (100 KB)** and keep `data_label` as `SIMULATED` until written CWS approval for `MANUAL_EXPORT` is recorded and the route is started with `--allow-manual-export`.
7. **Upload again and verify.** Expect a new accepted batch, the same reporting period and data label, stored rows updated, and the dashboard unchanged or updated as expected. The earlier FAILED attempt stays in history as a record.
8. **If the rejection is unclear or persists,** stop and report it using Section 8, naming the file, the column names, the error code and the `Fix:` hint. Never send the whole CSV or any personal-data value.

### 7.3 Column-change error labels in plain language

| Error code | What the console shows | Fix hint (read it on screen) |
|---|---|---|
| `MISSING_COLUMN` | File-level error naming the missing required column(s) | Add the missing required column(s) to the header row, then upload again |
| `UNEXPECTED_COLUMN` | File-level error naming the unexpected column | Remove the column or rename it to one of the required columns |
| `PERSONAL_DATA_COLUMN` | File-level error naming the personal-data column; the value is not echoed | Remove the column and keep only campaign-level aggregate columns |
| `DUPLICATE_HEADER` | File-level error naming the repeated column | Keep only one copy of that column |
| `INVALID_SEND_DATE` | Row-level error naming `send_date` | Use a real calendar date in `YYYY-MM-DD` format |
| `MONTH_MISMATCH` | Row-level error naming the row's date vs `reporting_month` | Change `send_date` to match `reporting_month`, or move the campaign to the correct month file |
| `RATE_MISMATCH` | Row-level error naming `reported_open_rate_pct` | Set the rate to about the expected percentage (within 0.5 percentage points) or correct the counts |
| `FILE_TOO_LARGE` | File-level error (file over 100 KB but body under 256 KiB) | Reduce the file to 102400 bytes (100 KB) or fewer, then upload again |

Every 422 detail carries a `Fix:` hint (shown in the console error list and in `error.details[].fix`). Use it instead of guessing.

---

## 8. How to report a failure

Report a failure with enough safe detail to reproduce and fix it — never with a secret or personal data.

### 8.1 Steps

1. **Stop and keep the response/résultat panel visible.** Do not refresh or restart yet if that would erase the evidence; remember Task 3 is in memory.
2. **Capture only the safe part.** A screenshot of the console result panel or dashboard labels is fine. Do not screenshot `.env`, terminal environment, `.local-postgres/credentials.json`, or a real export.
3. **Note the time in UTC and the route.** For example the refresh request time or upload time in UTC (`2026-12-24T15:35:27Z` style).
4. **Copy the safe fields** from Section 8.2.
5. **Try the safe retry once** where the guidance says so (fix the payload for 422, restore PostgreSQL and confirm health for 503, fix the CSV column for 422). Do not retry a credential error or a suspected exposure.
6. **Send the report to the right owner** from Section 8.4. If the issue is a suspected credential exposure, follow Section 9 immediately first.

### 8.2 Safe details to include

| Safe detail | Why it helps | Example format |
|---|---|---|
| Route and action | Identifies which route failed | `POST /api/refresh/website-sessions` or manual upload of `changed-column-open-rate.csv` |
| UTC timestamp | Matches the run or batch to logs | `2026-12-24T15:35:27Z` |
| HTTP status | Shows the class of failure | `422`, `413`, `500`, `503` |
| `error.code` | Machine-readable code | `VALIDATION_FAILED`, `DATABASE_UNAVAILABLE`, `PAYLOAD_TOO_LARGE` |
| `error.message` | Plain message shown by the API | `The refresh payload failed validation. No records were saved.` |
| `error.details` and `Fix:` hints | Field/row and what to change | `reportingDate: ...`, `MISSING_COLUMN ... Fix: ...` |
| Run or batch ID | Finds the audit/history row | `refreshRunId` for Task 2; `MIMP-0001` style batch ID for Task 3 |
| Labels shown | Confirms the data mode | `SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`, `SIMULATED`, `NOT_CONNECTED` |
| Steps already tried | Avoids repeating the same checks | "restarted local PostgreSQL, health 200, retry still 503" |
| File and column names only | Enough for column issues; no contents | `changed-column-open-rate.csv`, column `open_rate_pct` |

### 8.3 Never include

**Never include** any of these in a failure report, chat message, email, screenshot, issue, commit or shared document:

- `.env` contents or a screenshot of `.env`;
- `DATABASE_URL` value, database connection string, database username or password;
- `.local-postgres/credentials.json` contents;
- API keys, OAuth client secrets, refresh tokens, access tokens, authorization headers;
- any password or token value (even a local test one);
- donor, subscriber, recipient, email, phone or address personal values;
- a full real export CSV or a personal-data file.

If you already shared one of these by mistake, say so immediately without repeating the value, and follow Section 9 (revoke and rotate).

### 8.4 Who to tell

| Problem | Send to | Safe details to include |
|---|---|---|
| Task 2 validation error persists after fixing the payload | **Task 2 owner — Omkar (Hexaverse project team)** | HTTP 422, `error.code`, `error.details`, UTC request time, `refreshRunId` if present, safe request body |
| Task 2 database unavailable or refresh failed after retry | **Task 2 owner — Omkar**, then the **repository maintainer** if needed | HTTP status, `error.code`, UTC timestamp, `refreshRunId`, steps already tried, health response status |
| Any request to use live CWS GA4 data, credentials or property access | **Mentor or programme staff**, then the **CWS account owner** under the pending permission process (PV-01 / AR-01) | What access is needed and why; never buy, borrow or create credentials |
| Task 3 upload validation failure or column change | **Task 3 owner — CHIRANTH P**; copy HRUTHIK J or CHUKKI K P for validation/test detail | Error code, `error.details` and `Fix:` hints, file name, column names, batch ID, reporting period and data label shown, UTC time |
| Task 3 upload size question | **Task 3 owner — CHIRANTH P** | File size, error code (`FILE_TOO_LARGE` or `PAYLOAD_TOO_LARGE`), whether a batch was recorded |
| Official metric, reporting month or CWS export process question | **CWS Media contact** where available; copy mentor or programme staff | The question, the labels shown, and the reporting period; do not send real data |
| Suspected credential exposure | **Task 2 owner immediately**, then the **repository maintainer** | What was exposed and where, without pasting the secret itself; follow Section 9 |
| Repository, branch or handover document issue | **Repository maintainer** | File path, commit or branch, what you expected |

**Recorded Task 3 owners and support:** Task 3 assignee CHIRANTH P; Subtask 2 assignee HRUTHIK J; Subtask 3 assignee CHUKKI K P. **Recorded Task 2 owner:** Omkar (Hexaverse project team). **This Task 5 Subtask 4 guide owner:** M Netravathi.

### 8.5 Copyable failure message template

```text
Route: [automatic refresh (Task 2) / manual upload (Task 3)]
Action: [POST ... or upload file name]
UTC time: [YYYY-MM-DDTHH:MM:SSZ]
HTTP status: [e.g. 422 / 413 / 500 / 503]
error.code: [e.g. VALIDATION_FAILED / DATABASE_UNAVAILABLE / PAYLOAD_TOO_LARGE]
error.message: [copy from response]
error.details / Fix hints: [copy field, row, code and Fix text]
Run or batch ID: [refreshRunId or MIMP-xxxx, if shown]
Labels shown: [SYNTHETIC DATASET. / PENDING_AUTHORIZATION / SIMULATED / NOT_CONNECTED]
File or column names (no contents): [only if relevant]
Steps already tried: [what you changed and the result]
Screenshot attached: [console result panel only — no .env, secrets or personal data]
```

For **suspected credential exposure**, send only: what was exposed (type, not value), where (file, chat, commit, screenshot), when, and what you already did (revoked/removed). Do not paste the secret itself.

---

## 9. Store and use credentials safely without sharing them

The project stores credentials **only through environment variables or approved secret storage**. No credential value belongs in source code, documentation, tests, screenshots, logs, chat, email, or shared submissions.

### 9.1 Approved storage

| Where | Approved storage | Notes |
|---|---|---|
| Local development (Task 2) | A **gitignored `.env`** file in the Task 2 folder, created from `.env.example` | `.env` is **not committed** and never shared. Shell environment variables override `.env`. |
| Local PostgreSQL helper | `.local-postgres/credentials.json` (gitignored) | Generated on first run by `npm run postgres:local`; never printed; copy `DATABASE_URL` into your own `.env` locally |
| Local tests | Random credentials generated at runtime inside the test process | No fixed test password exists in source code |
| Future deployment | Hosting platform secret manager or encrypted environment settings; CI encrypted secrets | Documented plan only; no production deployment exists |
| Future GA4 integration | Secret manager entries provided after written CWS authorization as `GA4_PROPERTY_ID`, `GA4_CLIENT_ID`, `GA4_CLIENT_SECRET`, `GA4_REFRESH_TOKEN` | Remain blank / `NOT SET` now; do not create, buy or borrow credentials |

### 9.2 Rules — do and do not

| Do | Do not |
|---|---|
| Copy `.env.example` to `.env` and edit `.env` only on your own machine | Do not put real values in `.env.example`, source files, docs, tests or fixtures |
| Keep `.env` and `.local-postgres/` gitignored and out of commits | Do not force-add them with `git add -f` |
| Use `npm run credentials:status` to check configuration | Do not print `.env`, echo the `DATABASE_URL` value, or screenshot a terminal showing environment values |
| Run `npm run secrets:check` before sharing or submitting | Do not paste `.local-postgres/credentials.json`, connection strings, passwords or tokens into chat, email, issues or documents |
| Share only safe `error.code`, `error.details` and Fix hints | Do not attach `.env`, raw environment dumps or a real export containing personal data |
| Ask your mentor or programme staff for approved read-only CWS access | Do not create, buy, borrow or guess credentials; do not request admin/write scopes |
| Rotate credentials after handover or when access changes | Do not reuse a secret across personal accounts or commit a service-account file |
| Keep the local database password on your machine only | Do not send the local credentials file to a teammate; each teammate runs their own local setup |

### 9.3 Safe checks you can run

```bash
cd M2/TASK_2/Task-2-Automatic-Source
npm run credentials:status
npm run secrets:check
```

Expected: `credentials:status` prints only status labels (`CONFIGURED`, `MISSING`, `NOT SET`), never a value. `secrets:check` scans source, tests, docs, data and evidence for credential-shaped content, confirms `.env` is ignored and untracked, and confirms `.env.example` contains placeholders only. A pass means no credential-shaped pattern was found in scanned text; it is not a substitute for keeping values out of screenshots or binaries.

### 9.4 If a credential is exposed

1. **Stop using it.** Do not paste it anywhere else or repeat it in chat.
2. **Revoke and rotate** it at the provider immediately. For a local database password, replace the local credential and regenerate it locally.
3. **Remove** it from the working tree and from git history if it was committed. Do not force-push or rewrite history without the repository maintainer.
4. **Tell the Task 2 owner immediately**, then the repository maintainer. Notify the CWS contact if CWS data or access could be affected. Say what type was exposed, where it was exposed, and when — without pasting the secret itself.
5. **Record the incident and remediation** in the project log: what was exposed (type, not value), where, when, what was rotated and who was told.
6. **Re-run `npm run secrets:check`** and confirm the old credential is rejected. Confirm the new credential is stored only in the approved location.

**Task 2 owner is the first contact for credential exposure.** Any request to use live CWS GA4 data or credentials goes through your mentor or programme staff and the CWS account owner under the pending permission process (PV-01 / AR-01). No credential exposure incident has occurred in this task.

---

## 10. What still needs testing and known limits (I-05 to I-10)

Do not claim any item below works. These limits are carried from the Task 5 Subtask 3 issue log and the Task 2 and Task 3 records.

| ID | Limit | Impact | Safe next step |
|---|---|---|---|
| **I-05** | Task 3 store is in memory; rows and history reset on server restart | Imported rows and history are lost on restart; dashboard shows no data until the sample is uploaded again | Keep the server running for review, or upload the sample again after a restart. Safe next step: add a persistent store behind the same routes, then test upload, restart, and confirm rows and history remain |
| **I-06** | Live Flodesk is not connected (`NOT_CONNECTED`); `MANUAL_EXPORT` is rejected without `--allow-manual-export`, which needs written CWS approval not recorded | Only the SIMULATED sample and altered copies have been uploaded; no figure is real CWS Flodesk data | Continue using only the SIMULATED sample. Ask mentor or programme staff for written CWS approval, start the route with `--allow-manual-export`, upload the approved export, and confirm the real data label and values |
| **I-07** | Live GA4 access is not approved or configured; GA4 variables are `NOT SET`; every response is `PENDING_AUTHORIZATION` and uses the synthetic dataset | Refresh route exercised with synthetic data only; no figure is real CWS website traffic | Continue using the synthetic dataset with its label. Request approved GA4 read access through mentor or programme staff, configure credentials outside the repository, run a live refresh, confirm the status changes |
| **I-08** | No authentication, authorization or rate limiting; both routes bind to loopback | Anyone who can reach the local server can trigger a refresh or upload; local prototype review only | Run on `127.0.0.1` only and never expose publicly. Safe next step: add authentication, rate limiting, TLS/reverse proxy and access logging before any shared hosting, then retest both routes |
| **I-09** | No scheduler or unattended refresh: Task 2 refreshes only on `POST /api/refresh/website-sessions`; Task 3 dashboard reports `autoRefreshEnabled` false and `MANUALLY_REFRESHED` | Data changes only when someone runs a refresh or upload | Follow the manual steps in this guide and keep labels visible. Safe next step: after authentication, live access and persistence exist, add a scheduled job or task runner, verify runs do not overlap, record the result |
| **I-10** | Recovery after a PostgreSQL restart was not observed in a recorded run; only the 503 failure half was exercised | Recovery after restart is expected because the upsert is idempotent, but it is not claimed as tested | After a 503, start PostgreSQL, confirm `GET /api/health` returns 200 with database `up`, retry the refresh, compare results (expect 30 updated, 0 inserted for the same sample window), and record the outcome |

**Other not-claimed items:** live GA4 refresh, live Flodesk upload, approved `MANUAL_EXPORT` upload, persistence across Task 3 restarts, post-restart retry, authentication or rate limiting, scheduling, cross-browser or concurrent use, and the official monthly Email Open Rate method (Assumption A-04, pending CWS confirmation; 39.82% demonstration weighted vs 39.00% simple average).

**Human trial note:** the scripted trial in this delivery was run by an independent non-builder, guide-only trial runner. After the scripted re-test on v1.1, a human teammate who did not write the guide — **Omkar (Task 4 tester)** — followed the final guide on **both routes** with sample data on **24 December 2026**, confirmed the **owner**, **column-change steps** and **credential-safety instructions**, and reported **no blocking stuck points**. The completed walkthrough record and findings HW-01 to HW-04 are in the trial record Section 8; no further guide revision was required.

---

## 11. Quick reference

| Question | Short answer | Section |
|---|---|---|
| Who owns the automatic refresh route? | **Task 2 owner — Omkar (Hexaverse project team)** | Section 3 |
| Who owns the manual upload route? | **Task 3 owner — CHIRANTH P** | Section 3 |
| Who owns this handover guide? | **M Netravathi** (Task 5 Subtask 4 assignee) | Section 3 |
| Who approves live CWS access or credentials? | **Mentor or programme staff**, then the CWS account owner under PV-01 / AR-01; CWS process questions to the **CWS Media contact** where available | Section 3 |
| How often do I check the automatic refresh? | **On demand** now (sample only); recommended **once per day after live GA4 approval** | Section 4 |
| How often do I check the manual upload? | **On demand** now (SIMULATED sample); recommended **once a month after the month ends** with an approved export | Section 4 |
| Is anything scheduled? | No — manual only today (I-09); automatic route refreshes only when called | Section 4 |
| A column was renamed or changed? | Stop; compare with the eight-column template; expect `UNEXPECTED_COLUMN` + `MISSING_COLUMN` with `Fix:` hints; fix only if meaning is clear, else ask Task 3 owner CHIRANTH P | Section 7 |
| How big can my upload CSV be? | Keep it at or under **102400 bytes (100 KB)**; body limit is 262144 bytes; between 100 KB and 256 KiB gives 422 `FILE_TOO_LARGE`; over 256 KiB gives 413 `PAYLOAD_TOO_LARGE` | Section 6.5 |
| What is in a failure report? | Route, UTC time, HTTP status, `error.code`, `error.message`, `error.details` / Fix hints, `refreshRunId` or `MIMP-` batch ID, labels, steps tried, file/column names only | Section 8 |
| What must never be in a report? | `.env`, `DATABASE_URL`, passwords, tokens, `.local-postgres/credentials.json`, donor/subscriber personal data, full real exports | Section 8.3 |
| Where do credentials go? | Gitignored `.env` created from `.env.example`; local PostgreSQL details in gitignored `.local-postgres/credentials.json`; not committed, not shared | Section 9 |
| How do I check credentials safely? | `npm run credentials:status` (status labels only) and `npm run secrets:check` | Section 9.3 |
| I think a secret leaked — what first? | **Revoke and rotate** it, then tell the **Task 2 owner immediately** and the repository maintainer; do not paste the secret | Section 9.4 |
| Is the data live? | No — `SYNTHETIC DATASET.` / `PENDING_AUTHORIZATION` and `SIMULATED` / `NOT_CONNECTED`; 39.82% is sample only | Section 2 |
| I restarted the Task 3 server and rows vanished? | Expected (I-05, in-memory store); upload the sample again | Section 6.4 |
| Where do I see what still needs testing? | I-05 to I-10 in this section and in the Task 5 Subtask 3 issue log | Section 10 |

---

## 12. Printable handover checklist

Copy this checklist into your notes and tick each line.

**Before a Route A automatic refresh check**

- [ ] Task 2 folder found; `npm install` done once
- [ ] Local `.env` exists, is gitignored, and was created from `.env.example`; no real value in `.env.example`
- [ ] Local PostgreSQL is running (`npm run postgres:local`) or your own database is reachable
- [ ] `npm run db:init` completed
- [ ] `npm run credentials:status` shows `DATABASE_URL CONFIGURED` and GA4 entries `NOT SET`; no value printed
- [ ] `npm run secrets:check` passed
- [ ] `GET /api/health` returns 200, database `up`, `SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`
- [ ] First refresh returned 30 inserted and 0 updated, `refreshRunId` 1
- [ ] Repeat refresh returned 0 inserted and 30 updated, still 30 rows, `refreshRunId` 2
- [ ] Run history shows 2 `SUCCESS` runs; no secrets shared or screenshotted

**Before a Route B manual upload check**

- [ ] Task 3 coding folder found; `npm start` shows `MANUAL`, `SIMULATED`, `NOT_CONNECTED` on `http://127.0.0.1:4100`
- [ ] `GET /api/health` returns 200 with `storedRecords` 0 on a fresh server
- [ ] Sample download has the eight template columns and 5 SIMULATED rows
- [ ] Upload sample returned `MIMP-0001`, 5 received, 5 inserted, 5 stored
- [ ] Records read shows 5 rows labelled MANUAL + SIMULATED + `MIMP-0001` for `2026-11`
- [ ] Repeat upload returned `MIMP-0002`, 0 inserted, 5 updated, still 5 stored
- [ ] Dashboard shows 39.82% `MATCH`, `MANUALLY_REFRESHED`, `autoRefreshEnabled` false, `NOT_CONNECTED`
- [ ] Changed-column or column issue handled using Section 7; file kept at or under 102400 bytes (100 KB)
- [ ] After any server restart, the sample is uploaded again (I-05)

**Before reporting a failure or sharing anything**

- [ ] Safe details collected (route, UTC time, status, `error.code`, message, details/Fix, run/batch ID, labels, steps tried)
- [ ] No `.env`, connection string, password, token, `.local-postgres/credentials.json`, personal data or real export in the message or screenshot
- [ ] Right owner chosen from Section 8.4
- [ ] For suspected credential exposure: revoke and rotate first, tell Task 2 owner immediately, and never paste the secret
- [ ] `npm run secrets:check` run before submitting or sharing Task 2 files
- [ ] No live GA4, live Flodesk, approved `MANUAL_EXPORT`, persistence, scheduling, auth or rate limiting is claimed as working

---

## 13. Glossary

| Term | Plain meaning |
|---|---|
| Automatic refresh route | Task 2 route that refreshes D1 Website Sessions when called; it will use GA4 after live access is approved |
| Manual upload route | Task 3 route and console where a campaign CSV is uploaded to update D2 Email Open Rate |
| SYNTHETIC DATASET. | Label on the bundled synthetic GA4-style sample data used by Task 2 |
| PENDING_AUTHORIZATION | Live GA4 status shown now; no approved live GA4 access or credential exists |
| SIMULATED | Label on the fictional Flodesk Email Open Rate sample used by Task 3 |
| NOT_CONNECTED | Live Flodesk status shown now; no live Flodesk connection exists |
| MANUAL_EXPORT | Data label intended for a real approved export; rejected by default until written CWS approval and `--allow-manual-export` |
| Reporting period | Month the campaign belongs to, format `YYYY-MM`, e.g. `2026-11` |
| Data label | Label inside the CSV and response confirming the data kind, e.g. `SIMULATED` |
| Batch ID | Identifier for one manual upload attempt, e.g. `MIMP-0001`; FAILED attempts stay in history |
| Refresh run | Identifier for one Task 2 refresh attempt, e.g. `refreshRunId` 1; recorded in run history |
| 39.82% | Demonstration weighted Email Open Rate for the SIMULATED sample; sample only; pending CWS confirmation (Assumption A-04) |
| 39.00% | Simple average of the five SIMULATED campaign open rates, shown for comparison |
| Weighted open rate | Total unique opens divided by total emails delivered, times 100 |
| All-or-nothing | A rejected upload imports zero rows and stored rows stay unchanged |
| Upsert | Update an existing row or insert a new one; repeating the same refresh or upload does not create duplicates |
| In-memory store | Task 3 rows and history live in server memory and reset when the server restarts (I-05) |
| Scheduler | An automatic timetable for refresh or upload; none exists today (I-09) |
| Fix hint | Plain next-step text shown with each validation error (`Fix:` in the console and `error.details[].fix`) |
| Gitignored | Excluded from git by `.gitignore`, so it is not committed; `.env` and `.local-postgres/` must stay gitignored |
| `.env` | Local file holding environment values such as `DATABASE_URL`; never committed, pasted or screenshotted |
| `.env.example` | Template with placeholders only; copy it to `.env` |
| `.local-postgres/credentials.json` | Gitignored local file created by the local PostgreSQL helper; copy `DATABASE_URL` into your own `.env` locally |
| Credential exposure | A secret value leaked into a file, chat, screenshot, commit or log; revoke and rotate and tell Task 2 owner immediately |
| PV-01 / AR-01 | Pending CWS permission and access-route records; live access is not approved |
| I-05 to I-10 | Open limits in the Task 5 Subtask 3 issue log, repeated in Section 10 |

---

## 14. Where to learn more

- Task 2 folder `README.md` — setup, local PostgreSQL, API and synthetic labels.
- Task 2 `docs/secure-configuration.md` — approved credential storage, controls, local setup and exposure steps.
- Task 2 `docs/Hexaverse_Milestone_2_Task_2_Subtask_4.md` (Sections 8–9) — retry steps, safe help details and escalation.
- Task 3 folder `README.md` — manual upload console, CLI upload, dashboard labels and limitations.
- Task 3 `docs/Hexaverse_Milestone_2_Task_3_Subtask_4.md` — limitations, metric assumptions and sample data scope.
- Task 5 `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` — automatic refresh route test record.
- Task 5 `docs/Hexaverse_Milestone_2_Task_5_Subtask_2.md` — manual upload route test record.
- Task 5 `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` — issue log with I-01 to I-10 and fixed/safe workaround/open status.
- Task 5 `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` — teammate trial method, first-pass stuck points, revisions, re-test and completed human teammate walkthrough record (Omkar, 24 December 2026, findings HW-01 to HW-04).
- Task 4 `TEAMMATE_WALKTHROUGH.md` — example teammate walkthrough record and unresolved gaps.

---

## 15. Version history

| Version | Date | Change | Evidence |
|---|---|---|---|
| 1.0 draft | 24 December 2026 | First plain-language draft with basic route steps, sample/live labels, and short sections for owners, cadence, columns, failures and credentials | `coding/fixtures/handover-guide-v1.0-draft.md`; `coding/handover-trial-first-pass.txt` |
| 1.1 | 24 December 2026 | Revised after the first-pass trial recorded 7 stuck points: added owner names and escalation table; cadence table; eight-column template, column-change steps and size limits; safe failure report fields and never-include list; approved credential storage, checks and exposure steps; in-memory reset warning; I-05 to I-10 limits; quick reference, checklist and glossary. After the v1.1 re-test, a completed human teammate walkthrough by Omkar (Task 4 tester, 24 December 2026) confirmed the required answers and both routes with no blocking stuck points; no further guide text change was needed | `coding/handover-trial-evidence.txt`; `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` (including Section 8); screenshots `docs/screenshots/subtask-4/01–05` |
