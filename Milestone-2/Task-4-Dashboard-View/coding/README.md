# Coding — Task 4 Dashboard View (Subtask 1 Key Information, Subtask 2 Working Screen, Subtask 3 Source and Refresh Labels, Subtask 4 Sensitive Data Check, Subtask 5 Teammate Walkthrough)

This folder contains the zero-dependency Node.js code, generated outputs, tests, and repeatable evidence scripts for **Milestone 2, Task 4 — Build the Dashboard View**:

- **Subtask 1 — Choose the dashboard's key information (TS2556):** key information register and intended display preview.
- **Subtask 2 — Build the dashboard screen (TS2557):** working dashboard screen around D1 Website Sessions and D2 Email Open Rate, connected to the Task 2 automatic refresh output and Task 3 manual import output where available, with honest labelled fallbacks and visible reasons when an output is not ready.
- **Subtask 3 — Show data source and refresh type (TS2558):** clear `Refresh type: Automatic` / `Refresh type: Manual` badge beside each measure title, visible source/refresh strip inside each measure card, explicit automatic vs manual refresh, last refreshed/uploaded timestamps where available, and the same provenance in the dashboard API and saved data output.
- **Subtask 4 — Check and protect sensitive data (TS2559):** every displayed chart and table reviewed for donor personal data; exact aggregate-only CSV contracts and HTML/JSON outputs scanned; visible `DONOR PERSONAL DATA: NOT DISPLAYED` confirmation added; no donor records used or uploaded as evidence.
- **Subtask 5 — Test the dashboard with a teammate (TS2560):** the human teammate **Omkar (Tester, did not build the view)** completed the dashboard walkthrough on 2026-12-20 (time not recorded) and confirmed all four grouped checks (measures found; sources and Automatic/Manual refresh understood; D2 manual update and Reload screen understood; navigation, mobile layout, charts, and safety section usable), listing no new confusing labels, display problems, or unresolved gaps (*"its good actually pretty much"*). An earlier independent non-builder issue-finding walkthrough recorded 10 findings (5 confusing labels, 3 display problems, 2 unresolved gaps), fixes were applied and re-tested (9 fixed, 1 partially fixed); 4 gaps were recorded, with 3 remaining open (UG-01 to UG-03) and UG-04 addressed by the human walkthrough. The walkthrough record is visible on screen with TS2560 metadata and captured evidence.

> **WORKING SCREEN WITH LABELLED SYNTHETIC / SIMULATED DATA.** `public/dashboard.html` (and the server at `/dashboard`) renders only the Task 2 synthetic GA4-style Website Sessions data (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the Task 3 simulated Flodesk campaign sample (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection is claimed. No figure is invented; fallback reasons are shown on screen.

## Files

| File | Purpose |
|---|---|
| `dashboard-key-information.js` | Subtask 1 register: agreed Version 1 metric set (7 core + 1 supporting), selection decision and criteria, D1/D2 selected measures with traceability to Task 1 definition and source map, intended display and chart specification, intended users, understanding, guardrails, deferred measures (no placeholder values), and 12 data safety rules DS-01 to DS-12 |
| `preview-data.js` | Zero-dependency CSV parser, validators, and pure aggregators (`finalizeWebsiteSessions`, `finalizeEmailOpenRate`) for the November 2026 snapshots; computes Website Sessions totals/peak/low/averages and Email Open Rate weighted aggregation, simple average, campaign consistency, and match flags |
| `build-preview.js` | Generates `public/key-information-preview.html` (Subtask 1 planning preview): summary register, D1 Website Sessions panel (KPI card, SVG line chart, 30-day table), D2 Email Open Rate panel (KPI card, SVG horizontal bar chart, 5-campaign table), deferred measures, safety rules, labels, sources |
| `public/key-information-preview.html` | Generated Subtask 1 planning preview |
| `dashboard-connectors.js` | Connectors to Task 2 (`GET /api/website-sessions?limit=366`) and Task 3 (`GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`); `AbortController` timeouts; strict response-contract parsers; labelled fallback loaders; `buildDashboardData` model with connection records, fallback reasons, and the Subtask 3 `sourceRefresh` summary |
| `dashboard-source-refresh.js` | Subtask 3 source/refresh model: D1 GA4 automatic refresh, D2 Flodesk manual upload, refresh-mode display, route text, last refresh/upload timestamp, batch/file provenance, and the done-when statement |
| `dashboard-data-safety.js` | Subtask 4 sensitive-data audit: TS2559 summary, chart review list, exact aggregate CSV checks, forbidden donor/subscriber field detection, email/phone pattern scans on CSV/HTML/JSON, and in-memory negative-control probes |
| `dashboard-walkthrough.js` | Subtask 5 walkthrough model: TS2560 summary, human teammate walkthrough record (Omkar — Tester, did not build), initial reviewer profile, 10 flow tasks, 10 findings with fixes/re-test evidence, and 4 gaps (3 open, UG-04 addressed) |
| `build-dashboard.js` | Working screen HTML renderer: Task 4 header/title, fallback caveats, Reload screen and helper, connection cards with aligned AUTOMATIC REFRESH / MANUAL UPLOAD, visible D1/D2 source-and-refresh strips, D2 manual-update guide, D1/D2 panels, inline SVG line and bar charts with larger labels, scroll-contained accessible tables, deferred measures, TS2559 sensitive-data check panel, reader-facing DS-01 to DS-12 On this screen notes, visible teammate walkthrough record, skip link/sticky On this screen nav/back-to-top links, responsive CSS, disclaimer |
| `dashboard-server.js` | HTTP server (default `127.0.0.1:4200`): `GET /dashboard`, `/dashboard.html`, `/`, `/api/dashboard`, `/api/health`, `GET /api`, `GET /favicon.ico` (204); reads upstream outputs fresh on each dashboard request; safe headers including `X-ASIP-Task: TS2557`, `X-ASIP-Source-Refresh-Task: TS2558`, `X-ASIP-Data-Safety-Task: TS2559`, and `X-ASIP-Walkthrough-Task: TS2560`; 400 unsupported reporting month, 404 unknown route, 405 non-GET, 500 safe render failure |
| `build-dashboard-snapshot.js` | Generates `public/dashboard.html` and `public/dashboard-data.json` using the connectors (falls back to labelled snapshots when local Task 2 / Task 3 APIs are not running); prints D1/D2 source/refresh summary lines |
| `public/dashboard.html` | Generated working dashboard screen with visible source/refresh strips and TS2559 sensitive-data confirmation |
| `public/dashboard-data.json` | Generated dashboard data output where `dashboard.html` was served/built from, including `sourceRefreshTaskRef: TS2558`, `dataSafetyTaskRef: TS2559`, the D1/D2 `sourceRefresh` objects, and the `dataSafety` summary |
| `data/README.md` | Provenance, column contracts, labels, verified figures, and privacy notes for the two aggregate snapshots |
| `data/website-sessions-2026-11-SYNTHETIC.csv` | 30 daily November 2026 rows filtered from the Task 2 synthetic GA4-style dataset; labelled `SYNTHETIC DATASET.`; also the D1 labelled fallback snapshot |
| `data/flodesk-email-open-rate-2026-11-SIMULATED.csv` | 5-campaign November 2026 simulated sample copied from the Task 3 sample; labelled `SIMULATED`; also the D2 labelled fallback sample |
| `dashboard-key-information.test.js` | 17 Subtask 1 `node:test` tests |
| `dashboard-source-refresh.test.js` | 4 Subtask 3 `node:test` tests: fallback/connected summaries, missing or invalid timestamps, automatic vs manual wording, and no `undefined` values |
| `dashboard-server.test.js` | 10 dashboard server `node:test` tests covering saved screen, fallback mode, connected mode (Task 2 and Task 3 fixtures), live refresh re-read, incomplete-output rejection, contract rejection, routing/method/query handling, privacy/placeholder absence, snapshot freshness, visible source/refresh strips, and the TS2558/TS2559 API/header fields |
| `dashboard-data-safety.test.js` | 8 Subtask 4 `node:test` tests covering TS2559 summary/chart list, aggregate CSV contracts, forbidden-column detection, email/phone detectors and in-memory probes, injected probe detection in JSON/HTML scanners, 15/15 saved-output audit, rendered screen, and snapshot metadata |
| `dashboard-walkthrough.test.js` | 8 Subtask 5 `node:test` tests covering TS2560 metadata/counts, findings/gaps shape, dashboard data fields, rendered Task 4 identity/wayfinding/manual guide/A-04/record, responsive CSS and chart labels, saved outputs, server headers/API/favicon, and optional live Chrome layout smoke test at 1440×900 and 390×844 |
| `run-key-information-evidence.js` | Subtask 1 repeatable evidence script (21 checks) |
| `run-dashboard-evidence.js` | Repeatable dashboard evidence script (18 checks): saved screen, fallback mode, connected mode with contract-faithful local HTTP test doubles and altered values, refresh re-read, incomplete-output guard rail, visible D1/D2 source/refresh labels, and last refreshed/uploaded timestamps |
| `run-data-safety-evidence.js` | Repeatable Subtask 4 evidence script (15 checks); writes and prints `data-safety-evidence.txt` with chart review, CSV/HTML/JSON scans, negative controls, and final confirmation; exits non-zero on failure |
| `run-teammate-walkthrough-evidence.js` | Repeatable Subtask 5 evidence script (18 checks, including TW-EV-18 human walkthrough record); writes and prints `teammate-walkthrough-evidence.txt` with human record, initial reviewer profile, flow tasks, findings, fixes/re-test evidence, unresolved gaps, screen/API/saved-output checks, and self-check; exits non-zero on failure |
| `run-live-integration-evidence.js` | Optional live integration evidence (7 checks): starts the real Task 2 Express API on a throwaway local PostgreSQL cluster and the real Task 3 manual upload server, uploads the sample, and verifies the dashboard reads both outputs connected with source/refresh labels and timestamps; skips cleanly if sibling Task 2 dependencies are missing |
| `key-information-evidence.txt` | Captured Subtask 1 evidence output (21/21 checks passed) |
| `dashboard-evidence.txt` | Captured dashboard evidence output (18/18 checks passed) |
| `data-safety-evidence.txt` | Captured Subtask 4 sensitive-data evidence output (15/15 checks passed) |
| `teammate-walkthrough-evidence.txt` | Captured Subtask 5 walkthrough evidence output (18/18 checks passed) |
| `live-integration-evidence.txt` | Captured live integration output against real local Task 2 and Task 3 services (7/7 checks passed) |
| `package.json` | Local scripts only; no runtime dependencies |

## Run

Requires Node.js 20 or newer.

```bash
cd coding
npm run build            # rebuilds the Subtask 1 preview and saved dashboard screen + JSON with source/refresh labels and TS2559 confirmation
npm test                 # 47/47 tests pass (17 key-information + 4 source/refresh + 10 dashboard server + 8 data safety + 8 walkthrough)
npm run evidence         # 21/21 + 18/18 + 15/15 + 18/18 evidence checks pass
npm run verify           # build + all tests + all core evidence in one command
```

Optional live integration evidence (requires sibling `M2/TASK_2/Task-2-Automatic-Source` with its `node_modules` installed):

```bash
npm run evidence:live    # 7/7 checks against the real local Task 2 API and Task 3 manual upload server
```

To refresh the captured text files:

```bash
node run-key-information-evidence.js > key-information-evidence.txt
node run-dashboard-evidence.js > dashboard-evidence.txt
node run-data-safety-evidence.js > data-safety-evidence.txt
node run-teammate-walkthrough-evidence.js > teammate-walkthrough-evidence.txt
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
| GET | `/api/dashboard` (`?reportingMonth=2026-11`) | Dashboard data JSON: connections, fallback reasons, values, labels, provenance, sourceRefresh, dataSafety, walkthrough, deferredMeasures, dataSafetyRules |
| GET | `/api/health` | Service health, task references, labels, and upstream endpoints |
| GET | `/favicon.ico` | Returns HTTP 204 (page also declares an inline SVG favicon) |
| GET | `/api` | Route index and TS2557/TS2558/TS2559/TS2560 metadata |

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

The screen loads upstream values fresh on each `/api/dashboard` or `/dashboard` request and the `Reload screen` control re-fetches `/api/dashboard` and reloads the page; it does not upload manual data for D2. Fallback reasons, endpoint tried, origin used, checked time, batch provenance (when connected), data labels, and live-platform statuses are all visible on screen. If both displays fall back, the screen says so plainly; if both are connected to local Task 2 / Task 3 APIs, it says that too, while still showing honest `SYNTHETIC DATASET.` / `SIMULATED` labels and `LIVE GA4: PENDING AUTHORIZATION` / `LIVE FLODESK: NOT CONNECTED` statuses.

## Source and refresh type (Subtask 3)

`dashboard-source-refresh.js` builds a summary with `taskRef: TS2558` and two display entries:

| Display | Title refresh-type label | Source | Refresh mode | Last refreshed / uploaded | Route |
|---|---|---|---|---|---|
| D1 Website Sessions | `Refresh type: Automatic` (`refreshTypeLabel: Automatic`) | Google Analytics 4 (GA4), automatic synthetic GA4-style test route | `Automatic` · `AUTOMATIC REFRESH` (`isManual: false`) | Latest Task 2 `refreshedAt` when connected; labelled snapshot `generated_at` (`2026-12-13 00:00:00 UTC`) in fallback; `Not available` if invalid | Task 2 automatic refresh API `GET /api/website-sessions?limit=366` |
| D2 Email Open Rate | `Refresh type: Manual` (`refreshTypeLabel: Manual`) | Flodesk, campaign performance CSV (manual upload) | `Manual` · `MANUAL UPLOAD` (`isManual: true`) | Task 3 batch `importedAt` plus batch ID and file name when connected; `Not available — no manual upload batch connected` in fallback | Task 3 manual CSV import API; the dashboard does not pull from Flodesk automatically |

`build-dashboard.js` renders a prominent `.measure-refresh` badge beside each measure title (`aria-label="Refresh type: Automatic"` / `aria-label="Refresh type: Manual"`; cards carry `data-refresh-type="automatic"` / `"manual"`) and both entries as visible `.source-refresh` strips inside the D1 and D2 cards. `GET /api/dashboard` and `public/dashboard-data.json` carry the same object under `sourceRefresh`.

## Sensitive data check (Subtask 4)

`dashboard-data-safety.js` builds the TS2559 summary and a 15-check audit. The working screen renders a dedicated **Donor personal data check — every displayed chart reviewed** panel inside `#data-safety` with badges `DONOR PERSONAL DATA: NOT DISPLAYED`, `AGGREGATE MEASURES ONLY`, and `NO DONOR RECORDS UPLOADED AS EVIDENCE`, the confirmation sentence, a per-chart table for D1 and D2, protections applied, and changes made. The saved output carries `dataSafetyTaskRef: "TS2559"` and `dataSafety`; the server sets `X-ASIP-Data-Safety-Task: TS2559` and returns the summary from `/api` and `/api/health`.

The audit checks:

- Both aggregate CSV inputs match their exact column contracts (D1: 5 columns / 30 daily rows; D2: 8 columns / 5 campaign rows) and contain no forbidden donor/subscriber/recipient/email/phone/address/identifier field names.
- D1 series rows expose only `date`, `day`, `sessions`, `isWeekend`; D2 campaign rows expose only aggregate campaign/rate fields.
- No email-like or phone-like value patterns appear in either CSV, the rendered `public/dashboard.html`, or `public/dashboard-data.json`.
- In-memory negative-control probes prove forbidden headers and email/phone-shaped values would be detected; no probe values or donor records are persisted, written, or uploaded as evidence.
- Labels (`SYNTHETIC DATASET.` / `SIMULATED`), live statuses (`LIVE GA4: PENDING AUTHORIZATION` / `LIVE FLODESK: NOT CONNECTED`), A-04 caveat, and rules DS-01 to DS-12 remain visible.

## Teammate walkthrough (Subtask 5)

`dashboard-walkthrough.js` builds the TS2560 summary: human teammate walkthrough record (Omkar — Tester, did not build the view, completed 2026-12-20 with time not recorded, 4/4 grouped confirmations Yes, no new issues listed, comment *"its good actually pretty much"*), initial reviewer profile (independent non-builder teammate, fresh context, real Chrome at 1440×900 and 390×844), 10 flow tasks, 10 findings across confusing labels (5), display problems (3), and unresolved gaps (2), 4 gaps recorded, and confirmation flags. Status: **9 fixed, 1 partially fixed; 3 gaps remaining open, UG-04 addressed by the human walkthrough**.

The working screen renders this record in `#teammate-walkthrough` with task ref `TS2560`, a leading human walkthrough block (`HUMAN WALKTHROUGH COMPLETE` / `4/4 CONFIRMATIONS PASSED` / `NO NEW ISSUES REPORTED`, `data-human-walkthrough="TS2560"`), then the initial record badges `WALKTHROUGH COMPLETE` / `10 ISSUES RECORDED` / `9 FIXED · 1 PARTIAL`, flow results, unresolved gaps, and a findings table with fix and re-test evidence. `GET /api/dashboard` carries the same object under `walkthrough` (including `humanWalkthrough`, `humanWalkthroughCompleted: true`, `humanWalkthroughReviewer: "Omkar (Tester)"`, `unresolvedGapsRemaining: 3`, `unresolvedGapsAddressed: 1`), plus `deferredMeasures` (6) and `dataSafetyRules` (12); the server sets `X-ASIP-Walkthrough-Task: TS2560` and returns the summary from `/api` and `/api/health`.

Fixes applied after the initial issue-finding walkthrough include: Task 4 title/eyebrow/footer/API wording; skip link, sticky On this screen nav, back-to-top links, new-tab JSON link; responsive zero-overflow layout at 390px with contained table/chart scrolling; larger SVG labels (19–21 viewBox units); Reload screen with helper text; D2 manual-update guide; reader-facing `On this screen:` notes for DS-01 to DS-12 with changes in a collapsed review record; D1 fallback snapshot caveat; consistent AUTOMATIC REFRESH / MANUAL UPLOAD wording; plain-language Assumption A-04 with labelled review status code; and a 204 favicon route plus inline favicon. Three gaps remain documented (UG-01 upload control out of scope, UG-02 live access pending CWS, UG-03 official monthly method pending CWS); UG-04 (human follow-up) is addressed by Omkar's completed human walkthrough.

## What the working screen shows

- **Data connections panel:** the two connection cards for D1 and D2 with connected/fallback badge, origin used, endpoint tried, checked time, last refresh info, data label, live connection status, and fallback reason when used.
- **Measure title labels:** directly beside the D1 title is a green `Refresh type: Automatic` badge; directly beside the D2 title is a gold `Refresh type: Manual` badge. Both cards also expose `data-refresh-type`.
- **Source/refresh strips:** directly inside each measure card, D1 shows `Google Analytics 4 (GA4)` · `Refresh type: Automatic` · `AUTOMATIC REFRESH` · last refreshed; D2 shows `Flodesk` · `Refresh type: Manual` · `MANUAL UPLOAD` · last uploaded/batch or an explicit no-upload note.
- **D1 Website Sessions panel:** KPI card (**16,381** sessions, 30/30 days, average 546.03/day, peak 674 on 2026-11-25, low 358 on 2026-11-08, weekday average 593.62, weekend average 435) + zero-based daily line chart + accessible 30-row daily table; who will use it, what it helps them understand, why this display, what it must not imply.
- **D2 Email Open Rate panel:** featured **39.82%** demonstration weighted aggregation (`SUM(unique_opens) / SUM(emails_delivered) × 100`; simple average 39.00%; pending CWS confirmation, Assumption A-04) + campaign horizontal bar chart ordered by send date (0–100% x-axis) + accessible 5-campaign table with reported vs computed rates and MATCH chips; users, understanding, rationale, guardrails.
- **Deferred measures:** the other 5 core metrics and supporting YouTube Watch Time with reasons and revisit conditions, no placeholder numbers.
- **Data safety rules DS-01 to DS-12:** applied to the working screen, including aggregate-only data, no cross-platform totals, visible source/refresh/period, honest labels and live statuses, no invented formula, IST calendar month, zero-baseline chart honesty, accessible text alternatives, no deferred placeholders, local prototype/credential safety, visible definitions, and working-screen labelling.
- **Sensitive-data check (TS2559):** visible per-chart review table, confirmation that donor personal data is not displayed, aggregate-only and no-donor-records-as-evidence badges, protections applied, and collapsed changes record.
- **Teammate walkthrough (TS2560):** visible human teammate walkthrough record (Omkar — Tester, did not build the view, 4/4 confirmations Yes, no new issues listed, reviewer comment), initial reviewer profile, 10 flow results, 10 findings with fix/re-test evidence, and 4 gaps (3 remaining open, UG-04 addressed), reachable from the On this screen navigation.
- **Disclaimer/footer:** task refs `TS2557`, `TS2558`, `TS2559`, and `TS2560`, labels, live statuses, and the statement that the screen is rendered from local data outputs only.

## Data labels and live status

| Display | Source | Label | Refresh when connected | Fallback label source | Live status |
|---|---|---|---|---|---|
| D1 Website Sessions | Google Analytics 4 (GA4) synthetic test source | `SYNTHETIC DATASET.` | Task 2 automatic refresh API output (`refreshedAt` shown) | `data/website-sessions-2026-11-SYNTHETIC.csv` | `LIVE GA4: PENDING AUTHORIZATION` |
| D2 Email Open Rate | Flodesk campaign performance CSV, manual upload | `SIMULATED` | Task 3 manual import API output (import batch ID shown) | `data/flodesk-email-open-rate-2026-11-SIMULATED.csv` | `LIVE FLODESK: NOT CONNECTED` |

Every dashboard panel, connection card, and CSV snapshot carries these labels. The snapshots are aggregate-only and contain no personal data.

Full rationale, traceability, and evidence are in `../docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md`, `../docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md`, `../docs/Hexaverse_Milestone_2_Task_4_Subtask_3.md`, `../docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md`, and `../docs/Hexaverse_Milestone_2_Task_4_Subtask_5.md` (and their `.docx` versions), plus `../TEAMMATE_WALKTHROUGH.md`.
