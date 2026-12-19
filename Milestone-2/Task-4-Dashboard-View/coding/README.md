# Coding — Task 4 Dashboard View (Subtask 1 Key Information and Subtask 2 Working Screen)

This folder contains the zero-dependency Node.js code, generated outputs, tests, and repeatable evidence scripts for **Milestone 2, Task 4 — Build the Dashboard View**:

- **Subtask 1 — Choose the dashboard's key information (TS2556):** key information register and intended display preview.
- **Subtask 2 — Build the dashboard screen (TS2557):** working dashboard screen around D1 Website Sessions and D2 Email Open Rate, connected to the Task 2 automatic refresh output and Task 3 manual import output where available, with honest labelled fallbacks and visible reasons when an output is not ready.

> **WORKING SCREEN WITH LABELLED SYNTHETIC / SIMULATED DATA.** `public/dashboard.html` (and the server at `/dashboard`) renders only the Task 2 synthetic GA4-style Website Sessions data (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the Task 3 simulated Flodesk campaign sample (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection is claimed. No figure is invented; fallback reasons are shown on screen.

## Files

| File | Purpose |
|---|---|
| `dashboard-key-information.js` | Subtask 1 register: agreed Version 1 metric set (7 core + 1 supporting), selection decision and criteria, D1/D2 selected measures with traceability to Task 1 definition and source map, intended display and chart specification, intended users, understanding, guardrails, deferred measures (no placeholder values), and 12 data safety rules DS-01 to DS-12 |
| `preview-data.js` | Zero-dependency CSV parser, validators, and pure aggregators (`finalizeWebsiteSessions`, `finalizeEmailOpenRate`) for the November 2026 snapshots; computes Website Sessions totals/peak/low/averages and Email Open Rate weighted aggregation, simple average, campaign consistency, and match flags |
| `build-preview.js` | Generates `public/key-information-preview.html` (Subtask 1 planning preview): summary register, D1 Website Sessions panel (KPI card, SVG line chart, 30-day table), D2 Email Open Rate panel (KPI card, SVG horizontal bar chart, 5-campaign table), deferred measures, safety rules, labels, sources |
| `public/key-information-preview.html` | Generated Subtask 1 planning preview |
| `dashboard-connectors.js` | Subtask 2 connectors to Task 2 (`GET /api/website-sessions?limit=366`) and Task 3 (`GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`); `AbortController` timeouts; strict response-contract parsers; labelled fallback loaders; `buildDashboardData` model with connection records and fallback reasons |
| `build-dashboard.js` | Subtask 2 working screen HTML renderer: header pills, screen status and refresh control, connection cards (badge, origin, endpoint tried, checked at, last refresh/batch, label, fallback reason), D1 panel (KPI, facts, inline SVG line chart with zero-based y-axis, accessible 30-row table), D2 panel (KPI, formula A-04 caveat, inline SVG horizontal bar chart 0–100%, accessible 5-campaign table), deferred measures, safety rules, disclaimer |
| `dashboard-server.js` | Subtask 2 HTTP server (default `127.0.0.1:4200`): `GET /dashboard`, `/dashboard.html`, `/`, `/api/dashboard`, `/api/health`, `GET /api`; reads upstream outputs fresh on each dashboard request; safe headers; 400 unsupported reporting month, 404 unknown route, 405 non-GET, 500 safe render failure |
| `build-dashboard-snapshot.js` | Generates `public/dashboard.html` and `public/dashboard-data.json` using the connectors (falls back to labelled snapshots when local Task 2 / Task 3 APIs are not running) |
| `public/dashboard.html` | Generated Subtask 2 working dashboard screen |
| `public/dashboard-data.json` | Generated Subtask 2 dashboard data output where `dashboard.html` was served/built from; the server's `GET /api/dashboard` returns the same shape with live connection details |
| `data/README.md` | Provenance, column contracts, labels, verified figures, and privacy notes for the two aggregate snapshots |
| `data/website-sessions-2026-11-SYNTHETIC.csv` | 30 daily November 2026 rows filtered from the Task 2 synthetic GA4-style dataset; labelled `SYNTHETIC DATASET.`; also the D1 labelled fallback snapshot |
| `data/flodesk-email-open-rate-2026-11-SIMULATED.csv` | 5-campaign November 2026 simulated sample copied from the Task 3 sample; labelled `SIMULATED`; also the D2 labelled fallback sample |
| `dashboard-key-information.test.js` | 17 Subtask 1 `node:test` tests |
| `dashboard-server.test.js` | 10 Subtask 2 `node:test` tests covering saved screen, fallback mode, connected mode (Task 2 and Task 3 fixtures), live refresh re-read, incomplete-output rejection, contract rejection, routing/method/query handling, privacy/placeholder absence, and snapshot freshness/structure |
| `run-key-information-evidence.js` | Subtask 1 repeatable evidence script (21 checks) |
| `run-dashboard-evidence.js` | Subtask 2 repeatable evidence script (15 checks): saved screen, fallback mode, connected mode with contract-faithful local HTTP test doubles and altered values, refresh re-read, incomplete-output guard rail |
| `run-live-integration-evidence.js` | Optional Subtask 2 live integration evidence (6 checks): starts the real Task 2 Express API on a throwaway local PostgreSQL cluster and the real Task 3 manual upload server, uploads the sample, and verifies the dashboard reads both outputs connected; skips cleanly if sibling Task 2 dependencies are missing |
| `key-information-evidence.txt` | Captured Subtask 1 evidence output (21/21 checks passed) |
| `dashboard-evidence.txt` | Captured Subtask 2 evidence output (15/15 checks passed) |
| `live-integration-evidence.txt` | Captured Subtask 2 live integration output against real local Task 2 and Task 3 services (6/6 checks passed) |
| `package.json` | Local scripts only; no runtime dependencies |

## Run

Requires Node.js 20 or newer.

```bash
cd coding
npm run build            # rebuilds the Subtask 1 preview and Subtask 2 saved dashboard screen + JSON
npm test                 # 27/27 tests pass (17 key-information + 10 dashboard server)
npm run evidence         # 21/21 + 15/15 evidence checks pass
npm run verify           # build + all tests + all core evidence in one command
```

Optional live integration evidence (requires sibling `M2/TASK_2/Task-2-Automatic-Source` with its `node_modules` installed):

```bash
npm run evidence:live    # 6/6 checks against the real local Task 2 API and Task 3 manual upload server
```

To refresh the captured text files:

```bash
node run-key-information-evidence.js > key-information-evidence.txt
node run-dashboard-evidence.js > dashboard-evidence.txt
node run-live-integration-evidence.js > live-integration-evidence.txt
```

## Run the working dashboard screen locally

Default ports: Task 2 API `4000`, Task 3 manual import server `4100`, Task 4 dashboard `4200`.

```bash
# terminal 1: Task 2 automatic refresh API (see ../TASK_2/Task-2-Automatic-Source)
# terminal 2: Task 3 manual upload server (see ../TASK_3/Task-3-Manual-Import/coding)
# terminal 3: dashboard screen
cd coding
npm start
# open http://127.0.0.1:4200/dashboard
```

Endpoints:

| Method | Route | Purpose |
|---|---|---|
| GET | `/dashboard`, `/dashboard.html`, `/` | Rendered working dashboard screen (HTML) |
| GET | `/api/dashboard` (`?reportingMonth=2026-11`) | Dashboard data JSON: connections, fallback reasons, values, labels, provenance |
| GET | `/api/health` | Service health and task reference |
| GET | `/api` | Route index |

Environment variables: `PORT` (default `4200`), `HOST` (default `127.0.0.1`), `TASK2_API_URL` (default `http://127.0.0.1:4000`), `TASK3_API_URL` (default `http://127.0.0.1:4100`), `UPSTREAM_TIMEOUT_MS` (default `1500`).

To point the dashboard at non-default upstream URLs:

```bash
TASK2_API_URL=http://127.0.0.1:4000 TASK3_API_URL=http://127.0.0.1:4100 npm start
```

## Connection behaviour and fallback logic

| Display | Connected path | Validation before use | Fallback when unavailable or invalid |
|---|---|---|---|
| **D1 Website Sessions** | `GET {TASK2_API_URL}/api/website-sessions?limit=366` | Requires `sourceLabel: SYNTHETIC DATASET.`, `dataMode: SYNTHETIC`, `metric: website_sessions`, `liveIntegrationStatus: PENDING_AUTHORIZATION`; filters to 2026-11; requires exactly 30 unique daily records with integer sessions and ISO `refreshedAt`; uses latest `refreshedAt` as generated time; badge `CONNECTED · TASK 2 AUTOMATIC REFRESH API` | Loads `data/website-sessions-2026-11-SYNTHETIC.csv`; badge `FALLBACK · LABELLED TASK 2 SNAPSHOT`; records reason such as `Task 2 automatic refresh API request failed (ECONNREFUSED).` or `Task 2 automatic refresh API output rejected: expected 30 stored daily records for 2026-11, found 29` |
| **D2 Email Open Rate** | `GET {TASK3_API_URL}/api/dashboard/email-open-rate?reportingPeriod=2026-11` | Requires `status: OK`, `hasData: true`, `reportingPeriod: 2026-11`, `sourceSystem: Flodesk`, `metric: Email Open Rate`, `dataLabel: SIMULATED`, `sourceLabel: Flodesk campaign performance CSV (manual upload)`, `liveConnectionStatus: NOT_CONNECTED`, exactly 5 valid campaigns with `unique_opens <= emails_delivered` and reported vs computed rate within ±0.5 pp; carries `refresh.lastManualImportBatchId`; badge `CONNECTED · TASK 3 MANUAL IMPORT API` | Loads `data/flodesk-email-open-rate-2026-11-SIMULATED.csv`; badge `FALLBACK · LABELLED TASK 3 SAMPLE`; records reason such as `Task 3 manual import API request failed (ECONNREFUSED).` or a contract rejection message |

The screen loads upstream values fresh on each `/api/dashboard` or `/dashboard` request and the `Refresh data` control re-fetches `/api/dashboard`; it does not serve hard-coded figures. Fallback reasons, endpoint tried, origin used, checked time, batch provenance (when connected), data labels, and live-platform statuses are all visible on screen. If both displays fall back, the screen says so plainly; if both are connected to local Task 2 / Task 3 APIs, it says that too, while still showing honest `SYNTHETIC DATASET.` / `SIMULATED` labels and `LIVE GA4: PENDING AUTHORIZATION` / `LIVE FLODESK: NOT CONNECTED` statuses.

## What the working screen shows

- **Data connections panel:** the two connection cards for D1 and D2 with connected/fallback badge, origin used, endpoint tried, checked time, last refresh info, data label, live connection status, and fallback reason when used.
- **D1 Website Sessions panel:** KPI card (**16,381** sessions, 30/30 days, average 546.03/day, peak 674 on 2026-11-25, low 358 on 2026-11-08, weekday average 593.62, weekend average 435) + zero-based daily line chart + accessible 30-row daily table; who will use it, what it helps them understand, why this display, what it must not imply.
- **D2 Email Open Rate panel:** featured **39.82%** demonstration weighted aggregation (`SUM(unique_opens) / SUM(emails_delivered) × 100`; simple average 39.00%; pending CWS confirmation, Assumption A-04) + campaign horizontal bar chart ordered by send date (0–100% x-axis) + accessible 5-campaign table with reported vs computed rates and MATCH chips; users, understanding, rationale, guardrails.
- **Deferred measures:** the other 5 core metrics and supporting YouTube Watch Time with reasons and revisit conditions, no placeholder numbers.
- **Data safety rules DS-01 to DS-12:** applied to the working screen, including aggregate-only data, no cross-platform totals, visible source/refresh/period, honest labels and live statuses, no invented formula, IST calendar month, zero-baseline chart honesty, accessible text alternatives, no deferred placeholders, local prototype/credential safety, visible definitions, and working-screen labelling.
- **Disclaimer/footer:** task ref `TS2557`, labels, live statuses, and the statement that the screen is rendered from local data outputs only.

## Data labels and live status

| Display | Source | Label | Refresh when connected | Fallback label source | Live status |
|---|---|---|---|---|---|
| D1 Website Sessions | Google Analytics 4 (GA4) synthetic test source | `SYNTHETIC DATASET.` | Task 2 automatic refresh API output (`refreshedAt` shown) | `data/website-sessions-2026-11-SYNTHETIC.csv` | `LIVE GA4: PENDING AUTHORIZATION` |
| D2 Email Open Rate | Flodesk campaign performance CSV, manual upload | `SIMULATED` | Task 3 manual import API output (import batch ID shown) | `data/flodesk-email-open-rate-2026-11-SIMULATED.csv` | `LIVE FLODESK: NOT CONNECTED` |

Every dashboard panel, connection card, and CSV snapshot carries these labels. The snapshots are aggregate-only and contain no personal data.

Full rationale, traceability, and evidence are in `../docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` and `../docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` (and their `.docx` versions).
