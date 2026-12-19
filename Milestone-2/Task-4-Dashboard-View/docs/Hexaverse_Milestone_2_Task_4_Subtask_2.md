# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 4: Build the Dashboard View

# Build the Dashboard Screen

**Milestone 2 — Task 4 — Subtask 2**

**Working Dashboard Screen · D1 Website Sessions and D2 Email Open Rate · Connection to Task 2 Automatic Refresh Output and Task 3 Manual Import Output · Honest Labelled Fallback · Dashboard and Data Safety Rules DS-01 to DS-12 Applied**

**Document version 1.0 · 19 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 4 — Build the Dashboard View |
| Subtask | Subtask 2 — Build the dashboard screen |
| Task reference / rubric | TS2557 · Dashboard and data safety (20) |
| Task 4 assignee | CHIRANTH P (Subtask 1) · VEDANTH J (Subtask 2) |
| Document version | 1.0 |
| Date | 19 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Task 4 Subtask 1 key information register (`coding/dashboard-key-information.js`); Task 2 automatic refresh API output; Task 3 manual import API output; labelled November 2026 snapshot and sample in `coding/data/` |
| Dashboard view | Working dashboard screen — `WORKING_DASHBOARD_SCREEN`, view `FIRST_DASHBOARD_VIEW` |
| Reporting month | 2026-11 (November 2026), standard calendar month in IST |
| Measures displayed | **D1 Website Sessions** (Google Analytics 4, automatic synthetic route) and **D2 Email Open Rate** (Flodesk, manual CSV import) — the two measures selected in Subtask 1 |
| Data labels | D1: `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` · D2: `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |
| Working screen artefact | `coding/public/dashboard.html` (57,122 bytes) saved screen rendered from `coding/public/dashboard-data.json`; served live by `coding/dashboard-server.js` at `http://127.0.0.1:4200/dashboard` |
| Primary evidence | `coding/dashboard-evidence.txt` (15/15 checks passed); `coding/live-integration-evidence.txt` (6/6 checks passed against the real local Task 2 API and real Task 3 manual upload server); 27/27 automated tests passed (17 Subtask 1 + 10 Subtask 2); eight real Chrome screenshots `docs/screenshots/07–14` |
| Result | A working screen displays both chosen measures using available automatic, manual, or labelled sample data, connects to the Task 2 and Task 3 outputs where available, labels every fallback honestly, and invents no figures |

> **WORKING DASHBOARD SCREEN — LABELLED SYNTHETIC / SIMULATED DATA ONLY.** This deliverable is the Task 4 Subtask 2 working dashboard screen. It renders only the labelled Task 2 synthetic GA4-style Website Sessions dataset/output (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the labelled Task 3 simulated Flodesk campaign sample/output (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection, credential, or CWS approval is used or claimed. When a local upstream output is unreachable or fails contract validation, the screen falls back to the already-available labelled snapshot or sample and displays the reason. No figure is invented. The Email Open Rate headline 39.82% is a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04).

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Completion Criteria
3. The Working Dashboard Screen
4. Automatic Refresh Connection — Task 2 Website Sessions Output
5. Manual Import Connection — Task 3 Email Open Rate Output
6. Honest Fallback When an Output Is Not Ready
7. Dashboard and Data Safety Rules on the Working Screen
8. Implementation, Tests, Evidence, and Screenshots
9. Done-When Traceability
10. Remaining Limitations and Next Steps
11. Conclusion
12. References
13. Appendix A — Captured Dashboard Evidence Output
14. Appendix B — Captured Live Integration Evidence Output

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes. Task 4 assembles the first dashboard view: Subtask 1 recorded which measures the first dashboard shows and how, and this Subtask 2 builds the working screen around those measures.

| Prior deliverable | Output used by this subtask |
|---|---|
| **Task 1 Subtask 2 / 3 / 4 — Metric set, definitions, source map** | Agreed Version 1 measures: 7 core metrics plus supporting YouTube Watch Time (hours); definitions, units, limitations, and open confirmations (including Assumption A-04) |
| **Task 2 — Automatic source** | Implemented and tested automatic source route for **Website Sessions**: Express + PostgreSQL, synthetic GA4-style test source, `GET /api/website-sessions?limit=366`, label `SYNTHETIC DATASET.`, live status `PENDING_AUTHORIZATION` |
| **Task 3 — Manual import** | Implemented and tested manual CSV import route for **Email Open Rate**: Flodesk 8-column aggregate contract, validator, simulated 5-campaign November 2026 sample, `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`, label `SIMULATED`, live status `NOT_CONNECTED` |
| **Task 4 Subtask 1 — Choose the dashboard's key information** | Selected **D1 Website Sessions** and **D2 Email Open Rate**; recorded the KPI cards, charts, accessible tables, users, understanding, guardrails, deferred measures, and data safety rules DS-01 to DS-12 (`coding/dashboard-key-information.js`) |

Only Website Sessions and Email Open Rate have both an implemented, tested collection route **and** a validated aggregate for the same reporting month (November 2026). The working screen is therefore built around those two measures only.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Measures displayed | **2** — D1 Website Sessions (GA4), D2 Email Open Rate (Flodesk) |
| Saved working screen | `coding/public/dashboard.html` (57,122 bytes) + `coding/public/dashboard-data.json` |
| Live local server | `coding/dashboard-server.js` — `GET /dashboard` at `http://127.0.0.1:4200` |
| D1 connection source | Task 2 automatic refresh API `GET /api/website-sessions?limit=366`; fallback labelled snapshot |
| D2 connection source | Task 3 manual import API `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`; fallback labelled sample |
| Connected badges | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` · `CONNECTED · TASK 3 MANUAL IMPORT API` |
| Fallback badges | `FALLBACK · LABELLED TASK 2 SNAPSHOT` · `FALLBACK · LABELLED TASK 3 SAMPLE` |
| D1 November 2026 figure | 16,381 sessions across 30/30 days; label `SYNTHETIC DATASET.`; `LIVE GA4: PENDING AUTHORIZATION` |
| D2 November 2026 figure | 39.82% demonstration weighted open rate across 5 campaigns; label `SIMULATED`; `LIVE FLODESK: NOT CONNECTED`; Assumption A-04 pending |
| Deferred measures | 5 other Version 1 core metrics + supporting YouTube Watch Time — no placeholder numbers |
| Data safety rules | 12 rules DS-01 to DS-12 applied to the working screen |
| Automated tests | 27/27 passed — 17 Subtask 1 (`dashboard-key-information.test.js`) + 10 Subtask 2 (`dashboard-server.test.js`) |
| Core evidence | 15/15 dashboard checks passed — `coding/dashboard-evidence.txt` |
| Live integration evidence | 6/6 checks passed against real local Task 2 API (throwaway PostgreSQL) and real Task 3 manual upload server — `coding/live-integration-evidence.txt` |
| Browser screenshots | 8 Chrome captures for Subtask 2 (`docs/screenshots/07–14`), plus 6 Subtask 1 captures (`01–06`) |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Objective from the task

> Build the dashboard view around the chosen measures. Connect the outputs from the automatic refresh and manual import where available. If an output is not ready, use the sample or export data already available and label it honestly. Do not make up figures.

Done when: **A working screen displays the chosen measures using available automatic, manual or sample data.**

### 2.2 Done-when checklist

| Done-when requirement | Where satisfied | Evidence |
|---|---|---|
| Built the dashboard view around the chosen measures | Section 3; D1 Website Sessions and D2 Email Open Rate panels each with KPI card, chart, accessible table, users, understanding, rationale, guardrails; other 5 core + watch time deferred without numbers | Test "Saved dashboard snapshot and HTML show both chosen measures..." and "Rendered fallback dashboard..." checks; evidence section 1; screenshots 07, 09, 11, 12, 13 |
| Connected the automatic refresh output where available | Section 4; D1 connector calls Task 2 `GET /api/website-sessions?limit=366`, validates the response contract, displays upstream totals and latest `refreshedAt`, badge `CONNECTED · TASK 2 AUTOMATIC REFRESH API` | Test "Connected mode reads Task 2..." and live refresh re-read test; evidence section 3 (altered test-double values 19,381 and 16,681 prove upstream values are read, not hard-coded); live integration evidence sections 1 and 3 (real Task 2 API connected); screenshots 09–11 |
| Connected the manual import output where available | Section 5; D2 connector calls Task 3 `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`, validates the response contract, displays upstream headline and batch provenance, badge `CONNECTED · TASK 3 MANUAL IMPORT API` | Test "Connected mode reads Task 3..." and live refresh re-read test; evidence section 3 (altered test-double value 42.26% and batch `MIMP-0007`, then 41.04%); live integration evidence sections 2 and 3 (real Task 3 upload batch `MIMP-0001` connected); screenshots 09, 10, 12 |
| If an output is not ready, use already-available sample or export data | Section 6; fallback loads `coding/data/website-sessions-2026-11-SYNTHETIC.csv` (Task 2 snapshot) and `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` (Task 3 sample) | Tests "Fallback mode..." and "Incomplete Task 2 output is rejected..."; evidence section 2 and section 4; screenshot 07 and 08 |
| Label it honestly | Sections 3, 6, 7; every connection card and panel shows badge, origin used, endpoint tried, checked time, label, live status, and fallback reason when used; data labels `SYNTHETIC DATASET.` / `SIMULATED` and live statuses remain visible in both connected and fallback modes | Tests asserting honest labels, live statuses, A-04 caveat, and fallback reasons in HTML; evidence sections 2 and 3; live integration evidence section 3; screenshots 07–14 |
| Do not make up figures | Section 6.3; upstream outputs are rejected unless they pass strict contract validation (30 November daily records; 5 valid campaigns; labels; metric; live status; tolerance); invalid output falls back with an explicit reason and never a fabricated value | Test "Incomplete Task 2 output..." (29 rows rejected, fallback 16,381 with reason); contract rejection unit tests; evidence section 4; tests confirm no `undefined`, `NaN`, or personal-data patterns |
| Working screen displays the chosen measures | Sections 3 and 8; `coding/public/dashboard.html` and live server `GET /dashboard` render both measures with charts and tables | 27/27 tests; 15/15 evidence checks; 6/6 live integration checks; eight Chrome screenshots |

---

## 3. The Working Dashboard Screen

### 3.1 Screen identity and visible status

The working screen is generated by `coding/build-dashboard.js` and served by `coding/dashboard-server.js` at `/dashboard`. It is labelled `WORKING DASHBOARD SCREEN` with reporting month `2026-11 (NOVEMBER 2026)`, and pills for `SYNTHETIC DATASET.` and `SIMULATED`. The hero states that the screen is built around the two measures selected in Subtask 1 and explains that each panel reads the Task 2 automatic refresh output or Task 3 manual import output when its local API is available, and otherwise uses the labelled export snapshot or sample already in the project and says so on the screen.

The **Screen status at a glance** card shows:

- D1 Website Sessions: connected/fallback badge, data label, live status `LIVE GA4: PENDING AUTHORIZATION`.
- D2 Email Open Rate: connected/fallback badge, data label, live status `LIVE FLODESK: NOT CONNECTED`.
- A summary line: either `Both outputs are connected to their local Task 2 / Task 3 APIs.`, `Both displays are using labelled fallback data because the local Task 2 / Task 3 APIs were not reachable or their outputs were rejected.`, or a mixed status naming which display uses fallback.
- A `Refresh data` control that re-fetches `/api/dashboard` and reloads the screen, and a `View JSON output` link to `/api/dashboard`.

### 3.2 Data connections panel

The `Data connections` card renders one connection card per display with:

| Field | D1 Website Sessions | D2 Email Open Rate |
|---|---|---|
| Display badge | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` or `FALLBACK · LABELLED TASK 2 SNAPSHOT` | `CONNECTED · TASK 3 MANUAL IMPORT API` or `FALLBACK · LABELLED TASK 3 SAMPLE` |
| Origin used | Connected: `Task 2 automatic refresh output via GET /api/website-sessions?limit=366`; Fallback: `Labelled Task 2 synthetic dataset snapshot (coding/data/website-sessions-2026-11-SYNTHETIC.csv)` | Connected: `Task 3 manual import output via GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`; Fallback: `Labelled Task 3 simulated campaign sample (coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv)` |
| Endpoint tried | Full Task 2 URL with credentials stripped if any | Full Task 3 URL with credentials stripped if any |
| Checked at | UTC timestamp of the connector check | UTC timestamp of the connector check |
| Last refresh / batch | Task 2 latest `refreshedAt` across the 30 November records when connected; otherwise `Labelled snapshot — no automatic refresh API reachable` | Task 3 `refresh.lastManualImportBatchId` (for example `MIMP-0001`) with import time and file name when connected; otherwise `Labelled sample — no manual import API reachable` |
| Data label | `SYNTHETIC DATASET.` | `SIMULATED` |
| Live connection | `LIVE GA4: PENDING AUTHORIZATION` | `LIVE FLODESK: NOT CONNECTED` |
| Fallback reason | Shown only when fallback is used, for example `Task 2 automatic refresh API request failed (ECONNREFUSED).` or a contract rejection message | Shown only when fallback is used, for example `Task 3 manual import API request failed (ECONNREFUSED).` or a contract rejection message |

### 3.3 D1 Website Sessions panel

The D1 panel renders the Subtask 1 display specification against the validated model:

- **Monthly KPI summary card:** `16,381` sessions (or the connected upstream total when it differs), 30/30 days, average 546.03/day, weekday average 593.62, weekend average 435, peak 674 on 2026-11-25, low 358 on 2026-11-08; completeness `30 of 30 days reported — complete calendar month`.
- **Facts:** field `Website sessions`, reporting period `2026-11 (November 2026) — Standard calendar month in IST`, source platform `Google Analytics 4 (GA4)`, collection mode `AUTOMATIC_SOURCE`, refresh status, data label, live status, source file or upstream origin, generated/refreshed time, definition and full accounting.
- **Chart:** single-series daily line chart, 30 plotted November points, zero-based y-axis (0–700 dynamically scaled for larger connected values), weekend markers, inline SVG with `role="img"` and `aria-label`.
- **Accessible text alternative:** 30-row daily table from 2026-11-01 to 2026-11-30 with sessions, weekday/weekend and day classification.
- **Interpretation notes:** Who will use it, What it should help them understand, Why this display, What it must not imply.

### 3.4 D2 Email Open Rate panel

The D2 panel renders the Subtask 1 display specification:

- **Featured percentage KPI card:** `39.82%` demonstration weighted open rate (or the connected upstream value when it differs); formula `SUM(unique_opens) / SUM(emails_delivered) * 100`; formula status `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`; 20,450 emails delivered; 8,143 unique opens; 5 campaigns; simple average of reported campaign rates 39.00%; difference 0.82 pp.
- **Facts:** field `Email open rate`, reporting period, source platform `Flodesk`, collection mode `MANUAL_IMPORT`, refresh status and batch provenance when connected, data label, live status, source file or upstream origin, definition and full accounting.
- **Chart:** campaign horizontal bar chart with 5 campaigns ordered by send date (2026-11-04 to 2026-11-28), zero-based 0–100% x-axis, value labels at the end of each bar, inline SVG with `role="img"` and `aria-label`.
- **Accessible text alternative:** 5-campaign table with campaign ID, campaign name, send date, delivered, unique opens, reported rate, computed rate, difference, and MATCH result.
- **A-04 warning:** the headline is a demonstration weighted aggregation pending CWS confirmation; the simple average is disclosed and not hidden; campaigns are fictional simulated aggregates.
- **Interpretation notes:** Who will use it, What it should help them understand, Why this display, What it must not imply.

### 3.5 Deferred measures and safety rules

- **Deferred measures table:** the other five core metrics (Organic Search Clicks, Instagram Reach, YouTube Video Views, Total Donation Amount (Aggregate), Successful Donation Count (Aggregate)) and supporting YouTube Watch Time (hours), each with source platform, why not on this screen, and revisit condition. No placeholder, zero, or sample values appear for them.
- **Data safety rules:** cards for all 12 rules DS-01 to DS-12 inherited from the Subtask 1 register.
- **Disclaimer and footer:** data labels and disclaimers for both displays, live statuses, statement that the screen is rendered from local data outputs only, and footer with task ref `TS2557` and rubric `Dashboard and data safety (20)`.

---

## 4. Automatic Refresh Connection — Task 2 Website Sessions Output

### 4.1 Upstream endpoint

| Field | Value |
|---|---|
| Upstream service | Task 2 automatic source — Express API (`M2/TASK_2/Task-2-Automatic-Source/backend`) |
| Default base URL | `http://127.0.0.1:4000` (override with `TASK2_API_URL`) |
| Request | `GET /api/website-sessions?limit=366` with `Accept: application/json`, `cache: no-store`, `AbortController` timeout (default 1500 ms, override with `UPSTREAM_TIMEOUT_MS`) |
| Response shape used | Top-level `sourceSystem`, `metric`, `dataMode`, `sourceLabel`, `liveIntegrationStatus`, `count`, `records[]` ordered newest first; each record `reportingDate`, `sessions`, `sourceSystem`, `dataMode`, `sourceLabel`, `refreshedAt` |
| Why `limit=366` | Retrieves a full year of stored daily rows so the November 2026 reporting month can be isolated even when other months exist |

### 4.2 Contract validation before display

`parseTask2WebsiteSessionsResponse` in `coding/dashboard-connectors.js` rejects the output (falling back honestly) unless all of the following hold:

1. Response is a JSON object.
2. `sourceLabel` is exactly `SYNTHETIC DATASET.`; `dataMode` is `SYNTHETIC`; `metric` is `website_sessions`; `liveIntegrationStatus` is `PENDING_AUTHORIZATION`.
3. `records` is an array; after filtering to `2026-11-` dates there are exactly **30** records (the full November 2026 calendar month).
4. Each record has a valid ISO date in 2026-11, no duplicate dates, `sessions` is a zero or positive whole number, `sourceLabel` is `SYNTHETIC DATASET.`, and `refreshedAt` is a valid ISO timestamp.
5. No expected day 2026-11-01 to 2026-11-30 is missing.
6. Extra records outside November 2026 (for example December) are filtered out and do not break the month selection.

A failure produces a clear `ConnectorError` message such as `Task 2 automatic refresh API output rejected: expected 30 stored daily records for 2026-11, found 29` or `Task 2 automatic refresh API request failed (ECONNREFUSED).` The connector never fills missing days with zero and never fabricates values.

### 4.3 Mapping to the dashboard model

Valid records are sorted by date and passed through the shared `finalizeWebsiteSessions` aggregator in `coding/preview-data.js`, the same logic used by the Subtask 1 preview and the fallback snapshot loader. This guarantees identical definitions and figures for connected and fallback paths:

- Source label `Task 2 automatic refresh API — analytics.website_sessions (2026-11)`.
- Generated time = latest `refreshedAt` among the 30 November records.
- Totals: sessions sum, days reported, days in month, missing days, average, weekday and weekend averages, peak, low, completeness.
- Connection record: `status: CONNECTED`, `mode: AUTOMATIC_REFRESH_API`, badge `CONNECTED · TASK 2 AUTOMATIC REFRESH API`, endpoint tried, origin used, checked timestamp, `usedFallback: false`, `fallbackReason: null`, `batch: null`.

### 4.4 Verification with real Task 2 service

The live integration script `coding/run-live-integration-evidence.js` starts the real Task 2 Express app against a throwaway local PostgreSQL 18 test cluster (`tests/helpers/testDb.js`), injects the 30 November 2026 synthetic rows through the real `POST /api/refresh/website-sessions` route (HTTP 200, `status SUCCESS`, `inputMode INJECTED_TEST_PAYLOAD`, inserted 30, updated 0), reads `GET /api/website-sessions?limit=366` (HTTP 200, count 30), and confirms the dashboard screen shows D1 `CONNECTED · TASK 2 AUTOMATIC REFRESH API`, 16,381 sessions across 30 November days, `SYNTHETIC DATASET.`, and `LIVE GA4: PENDING AUTHORIZATION`.

In addition, the core evidence script uses contract-faithful local HTTP test doubles with deliberately altered values: when every November day is +100 sessions, the connected screen displays **19,381** sessions; after the test double is changed to +10 per day, a fresh request displays **16,681** sessions. This proves the screen displays upstream values rather than hard-coded snapshot values.

---

## 5. Manual Import Connection — Task 3 Email Open Rate Output

### 5.1 Upstream endpoint

| Field | Value |
|---|---|
| Upstream service | Task 3 manual import server (`M2/TASK_3/Task-3-Manual-Import/coding/manual-upload-server.js`) |
| Default base URL | `http://127.0.0.1:4100` (override with `TASK3_API_URL`) |
| Request | `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` with `Accept: application/json`, `cache: no-store`, `AbortController` timeout |
| Response shape used | Top-level `status`, `hasData`, `reportingPeriod`, `sourceSystem`, `sourceLabel`, `metric`, `dataLabel`, `liveConnectionStatus`, `campaigns[]`, `refresh{lastManualImportBatchId, lastManualImportAt, lastManualImportFileName, refreshStatus, refreshLabel}` |
| Campaign fields used | `campaignId`, `campaignName`, `sendDate`, `reportingPeriod`, `dataLabel`, `input{emailsDelivered, uniqueOpens, reportedOpenRatePct, reportedOpenRateDisplay}`, `displayed{computedOpenRatePct, computedOpenRateDisplay}`, `comparison{differencePctPoints, matchesInput, note}` |

### 5.2 Contract validation before display

`parseTask3EmailOpenRateResponse` rejects the output (falling back honestly) unless all of the following hold:

1. Response is a JSON object with `status === 'OK'` and `hasData === true`.
2. `reportingPeriod` is `2026-11`; `sourceSystem` is `Flodesk`; `metric` is `Email Open Rate`.
3. `dataLabel` is exactly `SIMULATED`; `sourceLabel` is `Flodesk campaign performance CSV (manual upload)`; `liveConnectionStatus` is `NOT_CONNECTED`.
4. `campaigns` is an array of exactly **5** campaigns.
5. Each campaign has a non-empty `campaignId` (unique), `reportingPeriod` 2026-11, send date within 2026-11, `dataLabel` `SIMULATED`, whole-number `emailsDelivered > 0` and `uniqueOpens <= emailsDelivered`, and a reported open rate between 0 and 100 within ±0.5 percentage points of `uniqueOpens / emailsDelivered * 100`.
6. The refresh batch object is present with a batch ID when connected.

Failures produce clear messages such as `Task 3 manual import API output rejected: expected 5 stored campaign rows for the reporting month` or `Task 3 manual import API request failed (ECONNREFUSED).` A `NO_DATA` response is not treated as zero open rate; it is rejected and the screen falls back to the labelled sample and states the reason.

### 5.3 Mapping to the dashboard model

Valid campaigns are sorted by send date and passed through the shared `finalizeEmailOpenRate` aggregator in `coding/preview-data.js`, the same logic used for the Subtask 1 preview and fallback sample:

- Headline demonstration weighted open rate = `SUM(unique_opens) / SUM(emails_delivered) * 100`, labelled `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`, plus simple average and difference in percentage points.
- Source label `Task 3 manual import API — batch <batchId> (2026-11)` when connected.
- Connection record: `status: CONNECTED`, `mode: MANUAL_IMPORT_API`, badge `CONNECTED · TASK 3 MANUAL IMPORT API`, endpoint tried, origin used, checked timestamp, `usedFallback: false`, `fallbackReason: null`, `batch: {batchId, importedAt, fileName, refreshStatus, refreshLabel}`.

The batch provenance (`batchId`, import timestamp, uploaded file name) is displayed in the D2 connection card and D2 facts so the screen shows which manual import produced the numbers.

### 5.4 Verification with real Task 3 service and test doubles

The live integration script starts the real Task 3 manual upload server with its in-memory store, posts the 5-campaign `SIMULATED` sample CSV to the real `POST /api/manual-imports/flodesk-email-open-rate` route (HTTP 200, `status SUCCESS`, batch `MIMP-0001`, received 5, inserted 5, `dataLabel SIMULATED`), reads `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` (HTTP 200, `status OK`, 5 campaigns), and confirms the dashboard shows D2 `CONNECTED · TASK 3 MANUAL IMPORT API`, 39.82%, batch `MIMP-0001`, `SIMULATED`, and `LIVE FLODESK: NOT CONNECTED`.

In the core evidence script, contract-faithful local HTTP test doubles with +100 unique opens per campaign produce a connected headline of **42.26%** with batch `MIMP-0007` and file `flodesk-nov-2026-upload.csv`, and after changing to +50 opens per campaign a fresh request shows **41.04%**. Connected HTML does not contain the fallback snapshot figures 16,381 or 39.82%, proving upstream values are displayed.

---

## 6. Honest Fallback When an Output Is Not Ready

### 6.1 Fallback sources already available in the project

| Display | Fallback source | Origin | Label | Live status |
|---|---|---|---|---|
| D1 Website Sessions | `coding/data/website-sessions-2026-11-SYNTHETIC.csv` | 30 November 2026 daily rows from the Task 2 synthetic GA4-style dataset | `SYNTHETIC DATASET.` | `LIVE GA4: PENDING AUTHORIZATION` |
| D2 Email Open Rate | `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` | 5 fictional November 2026 campaigns from the Task 3 simulated sample | `SIMULATED` | `LIVE FLODESK: NOT CONNECTED` |

Both files were validated in Subtask 1 by `preview-data.js` loaders (`loadWebsiteSessions`, `loadEmailOpenRate`) and carry aggregate-only data with no personal data.

### 6.2 Fallback triggers and visible reasons

| Trigger | Example visible reason | Result |
|---|---|---|
| Task 2 API not running / connection refused | `Task 2 automatic refresh API request failed (ECONNREFUSED).` | D1 badge `FALLBACK · LABELLED TASK 2 SNAPSHOT`; 16,381 sessions from the labelled snapshot; endpoint tried and reason shown |
| Task 2 API timeout | `Task 2 automatic refresh API did not respond within 1500 ms.` | Same fallback with timeout reason shown |
| Task 2 API HTTP error or invalid JSON | `Task 2 automatic refresh API returned HTTP 500.` or `... did not return valid JSON.` | Same fallback with reason shown |
| Task 2 output incomplete or mislabelled | `Task 2 automatic refresh API output rejected: expected 30 stored daily records for 2026-11, found 29` | Same fallback; the incomplete upstream output is not shown or zero-filled |
| Task 3 API not running / connection refused | `Task 3 manual import API request failed (ECONNREFUSED).` | D2 badge `FALLBACK · LABELLED TASK 3 SAMPLE`; 39.82% from the labelled sample; endpoint tried and reason shown |
| Task 3 output has no data (`NO_DATA`) or invalid contract | `Task 3 manual import API output rejected: response has no stored manual import rows for the reporting month` | Same fallback with reason shown; no zero or invented rate |
| Task 3 output invalid campaign values | e.g. `expected 5 stored campaign rows for the reporting month` or tolerance/delivery validation message | Same fallback with reason shown |

Fallback is decided independently per display. One display can be `CONNECTED` while the other is `FALLBACK`; the screen status summary names the actual state and shows both reasons where applicable.

### 6.3 No invented figures

- The fallback uses only the two already-validated labelled files in `coding/data/`; no synthetic or placeholder values are generated at request time.
- Missing days or campaigns in an upstream output cause rejection with a reason, never zero-filling or extrapolation.
- An empty Task 3 store returns `NO_DATA`; the screen falls back to the labelled sample rather than showing 0% or a blank unlabelled rate.
- The validation checks enforce exact labels (`SYNTHETIC DATASET.` / `SIMULATED`), exact live statuses, the reporting month, 30 daily records, 5 campaigns, integer counts, opens not exceeding delivered, and reported rate within ±0.5 pp of computed rate.
- Automated tests assert the rendered HTML contains no `undefined`, no `NaN`, no fallback badges in connected mode, and no personal-data patterns in either mode.

---

## 7. Dashboard and Data Safety Rules on the Working Screen

The 12 rules from Subtask 1 are applied to the working screen as follows:

| ID | Rule | How the working screen applies it |
|---|---|---|
| **DS-01** | Aggregate-only data and personal-data exclusion | Connectors read aggregate JSON only; Task 2 records contain date/sessions/labels/refreshedAt; Task 3 campaigns contain aggregate delivered/opens/rates; rendered HTML is checked for email-like and long-digit personal-data patterns; no individual records are requested or displayed. |
| **DS-02** | No cross-platform totals or blending | D1 (GA4, sessions) and D2 (Flodesk, percentage) remain in separate panels and connection cards; no combined headline is rendered; tests assert no `TOTAL ACROSS PLATFORMS` or `ALL CHANNELS COMBINED`. |
| **DS-03** | Source, refresh status and period visible on every display | Connection cards show origin used, endpoint tried, checked time, last refresh / batch; panel facts show source platform, collection mode, refresh status, reporting period `2026-11` and IST calendar-month rule. |
| **DS-04** | Honest data labels and live status | Labels `SYNTHETIC DATASET.` and `SIMULATED` appear in header pills, connection cards, panel facts, captions, and disclaimer. Live statuses `LIVE GA4: PENDING AUTHORIZATION` and `LIVE FLODESK: NOT CONNECTED` stay visible even when connected to local APIs. |
| **DS-05** | No invented official formula | D2 shows the demonstration weighted aggregation formula with `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`, simple average disclosure, and Assumption A-04 warning. The formula is not presented as official. |
| **DS-06** | Consistent IST calendar-month reporting period | Connectors filter to 2026-11 and require 30 unique November days and November-only campaign send dates; the reporting month and reminder rule are shown on screen. Unsupported `reportingMonth` query values return HTTP 400. |
| **DS-07** | Chart honesty: zero baseline and correct chart types | D1 uses a single-series line chart with zero-based y-axis and zero step; D2 uses a horizontal bar chart with zero-based 0–100% x-axis; no dual axes, no 3D, no pie chart misapplication. |
| **DS-08** | Accessible text alternative for every chart | Each chart is followed by an accessible table with the exact plotted values (30 daily rows; 5 campaign rows); SVG elements carry `role="img"` and meaningful `aria-label`. |
| **DS-09** | Deferred measures carry no placeholder numbers | Deferred table shows only name, platform, reason, and revisit condition; no values appear; tests assert deferred entries carry no value fields. |
| **DS-10** | Local prototype and credential safety | Dashboard binds to `127.0.0.1` by default, calls only local Task 2 / Task 3 URLs, strips credentials from any displayed endpoint, adds safe response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store`), uses no external API or credential, and makes no authentication claim. |
| **DS-11** | Definitions and interpretation notes visible | D1 and D2 panels show definition, who will use it, what it helps them understand, why this display, and what it must not imply. |
| **DS-12** | Working screen labelling | The screen is labelled `WORKING DASHBOARD SCREEN` (no longer a planning preview) and clearly states it renders local data outputs only with labelled synthetic/simulated data; the Subtask 1 planning preview remains separately labelled `INTENDED DISPLAY PLAN`. |

---

## 8. Implementation, Tests, Evidence, and Screenshots

### 8.1 Implementation files

| File | Purpose |
|---|---|
| `coding/dashboard-connectors.js` | Task 2 and Task 3 HTTP connectors, strict contract parsers, labelled fallback loaders, connection metadata, `buildDashboardData` |
| `coding/build-dashboard.js` | Working screen HTML renderer with inline SVG line/bar charts, accessible tables, connection cards, deferred table, safety rules |
| `coding/dashboard-server.js` | HTTP server exposing `/dashboard`, `/dashboard.html`, `/`, `/api/dashboard`, `/api/health`, `/api`; fresh upstream read on each dashboard request; safe headers and error handling |
| `coding/build-dashboard-snapshot.js` | Writes `coding/public/dashboard.html` and `coding/public/dashboard-data.json` |
| `coding/preview-data.js` | Shared CSV parser, validators, and pure aggregators (`finalizeWebsiteSessions`, `finalizeEmailOpenRate`) reused across preview, fallback, and connected paths |
| `coding/dashboard-key-information.js` | Subtask 1 register reused for selected measures, labels, reporting month, deferred list, and DS-01 to DS-12 |
| `coding/dashboard-server.test.js` | 10 automated `node:test` tests |
| `coding/run-dashboard-evidence.js` | Repeatable core evidence script (15 checks) with contract-faithful test doubles for connected mode |
| `coding/run-live-integration-evidence.js` | Optional live integration evidence script (6 checks) using the real Task 2 Express + PostgreSQL test API and real Task 3 manual upload server |
| `coding/live-integration-evidence.txt` | Captured live integration output (6/6 checks passed) |
| `coding/dashboard-evidence.txt` | Captured core evidence output (15/15 checks passed) |
| `coding/public/dashboard.html` | Saved working screen (57,122 bytes) rendered from the fallback state |
| `coding/public/dashboard-data.json` | Saved dashboard data output with connection status, reasons, values, labels |
| `coding/package.json` | Scripts: `build`, `build:preview`, `build:dashboard`, `start`, `test`, `test:key-information`, `test:dashboard`, `evidence`, `evidence:key-information`, `evidence:dashboard`, `evidence:live`, `verify` |

### 8.2 Data flow

```text
Task 2 automatic refresh API                 Task 3 manual import API
GET /api/website-sessions?limit=366          GET /api/dashboard/email-open-rate?reportingPeriod=2026-11
            |                                             |
            v                                             v
  parseTask2WebsiteSessionsResponse            parseTask3EmailOpenRateResponse
  (labels, 30 Nov days, integers, ISO)        (labels, 5 campaigns, tolerance, batch)
            |                                             |
   success  |  failure -> labelled Task 2 CSV    success   |  failure -> labelled Task 3 CSV
            v                                             v
     finalizeWebsiteSessions                     finalizeEmailOpenRate
            \                                             /
             \                                           /
              v                                         v
              buildDashboardData -> connection records + validated display models
                                         |
                         +---------------+---------------+
                         |                               |
                         v                               v
        GET /api/dashboard JSON                GET /dashboard HTML (buildDashboardHtml)
                         |                               |
                         v                               v
        public/dashboard-data.json              public/dashboard.html + screenshots
```

### 8.3 Server endpoints and behaviour

| Method | Route | Behaviour |
|---|---|---|
| GET | `/dashboard`, `/dashboard.html`, `/` | Renders the working screen fresh on each request; reads upstream outputs with timeout; falls back with visible reasons if needed |
| GET | `/api/dashboard` (`?reportingMonth=2026-11`) | Returns the dashboard JSON model including connections, fallback reasons, values, labels, provenance; unsupported reporting month returns HTTP 400 with error code `UNSUPPORTED_REPORTING_MONTH` |
| GET | `/api/health` | Returns service status, task reference `TS2557`, and reporting month |
| GET | `/api` | Returns a small route index |
| non-GET | any route | HTTP 405 with `Allow: GET` |
| GET | unknown | HTTP 404 with error code `NOT_FOUND` |

Every response includes `X-ASIP-Task: TS2557`, `X-ASIP-Dashboard-Mode: WORKING_DASHBOARD_SCREEN`, `X-ASIP-Data-Labels: SYNTHETIC DATASET. / SIMULATED`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Cache-Control: no-store`. On an unexpected render failure the server returns HTTP 500 `DASHBOARD_RENDER_FAILED` stating that no fallback figures were invented.

### 8.4 Automated tests — 27/27 passed

`node --test dashboard-key-information.test.js` — **17/17 passed** (Subtask 1 register, snapshots, preview HTML, privacy, freshness).

`node --test dashboard-server.test.js` — **10/10 passed**:

1. Fallback mode returns both displays from the labelled snapshots with explicit fallback badges, reasons, labels, and no placeholder or PII leaks.
2. Connected mode reads Task 2 API output (19,381 sessions from the altered fixture; sorted dates; latest `refreshedAt`; CONNECTED badge; no fallback badge).
3. Connected mode reads Task 3 API output (42.26% weighted open rate; batch `MIMP-0007`; file provenance; CONNECTED badge; fallback headline 39.82% absent).
4. Both displays connected show the connected summary and preserve labels, live statuses, A-04 caveat, and batch provenance.
5. Refresh re-reads upstream outputs on request (after fixture changes: 16,681 sessions and 41.04%).
6. Incomplete Task 2 output (29 of 30 November rows) is rejected and the labelled fallback snapshot with explicit reason is used.
7. Contract rejection tests cover mislabelled Task 2/3 outputs, wrong metric, wrong data mode, malformed rows, duplicate dates, missing days, wrong campaign count, invalid campaign values, tolerance violations, and Task 3 `NO_DATA` fallback.
8. Routing, method, reporting-month query validation, headers, and API index behave as specified.
9. Rendered HTML in both modes has no personal-data patterns, no `undefined`, and no `NaN`.
10. Saved snapshot on disk matches current requirements (HTML size, two SVG charts, 30 daily rows, 5 campaigns, labels, deferred measures, DS-01 to DS-12).

### 8.5 Core evidence — 15/15 checks passed

`node run-dashboard-evidence.js` prints five sections and **15/15 checks passed** (Appendix A):

- Saved working screen HTML (57,122 bytes), data output, chosen measures, charts, labels, statuses, deferred measures, A-04 caveat, and 12 safety rules.
- Fallback mode (upstream ports closed): both displays `FALLBACK` to labelled snapshot/sample with ECONNREFUSED reasons visible on screen; 2 SVG charts; 30 daily rows; 5 campaign rows; no placeholders or PII.
- Connected mode (contract-faithful local HTTP test doubles): D1 reads `GET /api/website-sessions?limit=366` and displays **19,381**; D2 reads `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` and displays **42.26%** with batch `MIMP-0007`; honest labels remain; no fallback badges; after fixture change, fresh request displays **16,681** and **41.04%**.
- Guard rails: Task 2 output with 29 of 30 days is rejected and fallback reason states `expected 30 stored daily records for 2026-11, found 29`; value used is the labelled snapshot 16,381, not fabricated.

### 8.6 Live integration evidence — 6/6 checks passed with real Task 2 and Task 3 services

`node run-live-integration-evidence.js` prints four sections and **6/6 checks passed** (Appendix B):

1. Real Task 2 Express API + throwaway local PostgreSQL 18: `POST /api/refresh/website-sessions` with 30 November synthetic rows returned HTTP 200 `SUCCESS` (`INJECTED_TEST_PAYLOAD`, inserted 30, updated 0, `SYNTHETIC DATASET.`); `GET /api/website-sessions?limit=366` returned HTTP 200 count 30.
2. Real Task 3 manual upload server (in-memory store): `POST /api/manual-imports/flodesk-email-open-rate` with the simulated sample CSV returned HTTP 200 `SUCCESS`, batch `MIMP-0001`, received 5, inserted 5, `SIMULATED`; `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` returned HTTP 200 `OK` with 5 campaigns.
3. Dashboard connected to both real local services: `GET /api/dashboard` returned HTTP 200; D1 `CONNECTED · TASK 2 AUTOMATIC REFRESH API` with 16,381 sessions; D2 `CONNECTED · TASK 3 MANUAL IMPORT API` with 39.82% and batch `MIMP-0001`; rendered HTML shows both connected badges, verified values, honest labels, live statuses, and no fallback badges; no PII or placeholder values.
4. Both upstream services ran locally only for that verification; no live GA4 or Flodesk platform was contacted. The script skips cleanly with a message when sibling Task 2 dependencies are not installed.

### 8.7 Commands

```bash
cd coding
npm run verify            # build preview + dashboard snapshot, 27/27 tests, 21/21 + 15/15 evidence checks
npm run evidence:live     # optional: 6/6 live integration checks against real local Task 2 / Task 3 services
npm start                 # dashboard server on http://127.0.0.1:4200/dashboard
```

Environment variables: `PORT` (default 4200), `HOST` (default `127.0.0.1`), `TASK2_API_URL` (default `http://127.0.0.1:4000`), `TASK3_API_URL` (default `http://127.0.0.1:4100`), `UPSTREAM_TIMEOUT_MS` (default 1500).

### 8.8 Browser screenshots

Real Chrome captures via Playwright (system Chrome) are stored in `docs/screenshots/`. Connected-state screenshots were captured with the real local Task 2 Express API (throwaway PostgreSQL cluster, 30 November rows refreshed) and the real local Task 3 manual upload server (sample CSV uploaded as batch `MIMP-0001`) both running, with the dashboard server pointed at them. Fallback-state screenshots were captured with the dashboard server running while both upstream APIs were unreachable.

| Screenshot | Content |
|---|---|
| `07-dashboard-fallback-full.png` | Full working screen in fallback mode: both badges `FALLBACK · LABELLED TASK 2 SNAPSHOT` / `FALLBACK · LABELLED TASK 3 SAMPLE`, ECONNREFUSED reasons visible, 16,381 sessions and 39.82%, D1/D2 charts and tables, deferred measures, safety rules |
| `08-dashboard-fallback-connections.png` | Fallback data-connections panel showing origin used, endpoint tried, fallback reasons, labels, live statuses |
| `09-dashboard-connected-full.png` | Full working screen connected to the real local Task 2 and Task 3 services: both `CONNECTED` badges, 16,381 sessions, 39.82%, batch `MIMP-0001`, honest labels and live statuses, charts and tables, deferred measures, safety rules |
| `10-dashboard-connections-live.png` | Connected data-connections panel showing endpoints tried, origin used, checked time, latest Task 2 refresh, Task 3 import batch `MIMP-0001`, file name and import time, labels, live statuses, and mixed/connected summary line |
| `11-dashboard-d1-live.png` | D1 Website Sessions panel connected to Task 2 API: KPI card, facts with Task 2 origin, zero-based daily line chart, accessible 30-row table, users, understanding, rationale, guardrails |
| `12-dashboard-d2-live.png` | D2 Email Open Rate panel connected to Task 3 API: 39.82% KPI card with A-04 caveat, facts with batch `MIMP-0001`, 0–100% campaign bar chart, accessible 5-campaign table with MATCH chips, users, understanding, rationale, guardrails |
| `13-dashboard-deferred-measures.png` | Deferred measures table: 5 core metrics + supporting YouTube Watch Time with reasons and revisit conditions, no placeholder numbers |
| `14-dashboard-safety-rules.png` | Data safety rules DS-01 to DS-12 applied to the working screen |

![Working dashboard screen connected to the real local Task 2 and Task 3 services — full page](screenshots/09-dashboard-connected-full.png)

*Figure 1 — Full working dashboard screen connected to the real local Task 2 automatic refresh API and Task 3 manual import API.*

![Working dashboard screen in fallback mode — full page](screenshots/07-dashboard-fallback-full.png)

*Figure 2 — Full working dashboard screen in fallback mode when both upstream APIs are unreachable; fallback badges and reasons are visible on screen.*

![Connected data connections panel](screenshots/10-dashboard-connections-live.png)

*Figure 3 — Data connections panel in connected state showing endpoints tried, origins used, refresh/batch provenance, labels, live statuses, and connected summary.*

![D1 Website Sessions panel connected to Task 2 output](screenshots/11-dashboard-d1-live.png)

*Figure 4 — D1 Website Sessions panel with KPI card, zero-based daily line chart, accessible 30-day table, users, understanding, rationale, and guardrails.*

![D2 Email Open Rate panel connected to Task 3 output](screenshots/12-dashboard-d2-live.png)

*Figure 5 — D2 Email Open Rate panel with 39.82% demonstration KPI card, A-04 caveat, campaign horizontal bar chart, accessible 5-campaign table, and batch provenance.*

![Deferred measures table](screenshots/13-dashboard-deferred-measures.png)

*Figure 6 — Deferred Version 1 measures shown with no placeholder numbers.*

![Data safety rules applied to the working screen](screenshots/14-dashboard-safety-rules.png)

*Figure 7 — Data safety rules DS-01 to DS-12 applied to the working screen.*

---

## 9. Done-When Traceability

| Task / rubric expectation | Recorded artefact | Verification |
|---|---|---|
| Working screen displays the chosen measures | `coding/public/dashboard.html` (57,122 bytes); live server `/dashboard`; built by `coding/build-dashboard.js` | Tests 1–5, 10; evidence section 1; screenshots 07, 09, 11, 12 |
| Built around measures selected in Subtask 1 | `coding/dashboard-key-information.js` imported by connectors/renderer; only D1 and D2 panels; 6 deferred measures without numbers | Tests 1, 8, 10; evidence section 1; screenshot 13 |
| Connect outputs from automatic refresh where available | Task 2 connector `GET /api/website-sessions?limit=366`, strict contract parser, connected badge, upstream figure handling | Test 2 and 5; evidence section 3 (19,381 then 16,681); live integration section 1 and 3 (real Task 2 API connected); screenshots 09–11 |
| Connect outputs from manual import where available | Task 3 connector `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`, strict contract parser, batch provenance, connected badge | Test 3 and 5; evidence section 3 (42.26%, `MIMP-0007`, then 41.04%); live integration section 2 and 3 (real Task 3 upload batch `MIMP-0001` connected); screenshots 09, 10, 12 |
| Use sample or export data already available if output is not ready | Fallback loaders for `coding/data/website-sessions-2026-11-SYNTHETIC.csv` and `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv`; per-display independent fallback | Tests 1 and 6; evidence sections 2 and 4; screenshots 07 and 08 |
| Label fallback honestly | Badges `FALLBACK · LABELLED TASK 2 SNAPSHOT` / `FALLBACK · LABELLED TASK 3 SAMPLE`, origin used, endpoint tried, fallback reason, checked time, labels, live statuses | Test 1; evidence section 2; screenshot 07 and 08; HTML checks in tests 8–9 |
| Do not make up figures | Strict validation of labels, month, 30 days, 5 campaigns, integers, opens ≤ delivered, ±0.5 pp tolerance; rejection falls back with reason; no zero fill | Tests 6–7; evidence section 4; contract checks; HTML tests assert no `undefined`/`NaN` |
| Dashboard and data safety (rubric 20) | DS-01 to DS-12 applied to working screen; aggregate-only; no cross-platform totals; visible provenance; honest labels/live statuses; A-04 disclosure; zero-baseline charts; accessible tables; deferred no placeholders; local-only credentials safety; definitions visible; working-screen labelling | Tests 1–10; evidence sections 1–4; live integration section 3; screenshots 07–14 |
| Docs and reviewable evidence | This report MD + DOCX, READMEs, captured evidence text files, eight Chrome screenshots, live integration evidence | Files listed in Section 8.1 and folder guide; appendices A and B |

---

## 10. Remaining Limitations and Next Steps

### 10.1 Recorded limitations

- **No live platform connection.** The screen reads local Task 2 (synthetic GA4-style) and Task 3 (simulated Flodesk sample) outputs only. `LIVE GA4: PENDING AUTHORIZATION` and `LIVE FLODESK: NOT CONNECTED` remain accurate; no CWS approval or credentials are used or claimed.
- **Demonstration Email Open Rate aggregation.** The 39.82% headline uses the weighted aggregation pending CWS confirmation (Assumption A-04); the simple average 39.00% is shown alongside.
- **Deferred measures.** Five other core measures and supporting YouTube Watch Time are not shown on this screen because they have no implemented collection route and validated November 2026 aggregate; they appear only as deferred entries without numbers.
- **Local prototype scope.** The server is intended for local use (`127.0.0.1`), has no authentication, and is not a production deployment.
- **Live integration script depends on sibling Task 2 dependencies.** `npm run evidence:live` requires the sibling Task 2 folder with `node_modules` installed; otherwise it prints a `SKIPPED` message. The captured `live-integration-evidence.txt` records the successful local run.

### 10.2 Next steps in Task 4

1. Add the remaining Task 4 subtasks (refinement, QA, handover) as they are assigned.
2. When CWS confirms GA4 authorization and Flodesk access, replace the labelled synthetic/simulated outputs behind Task 2 and Task 3 with real outputs while keeping the same response contracts, labels, live statuses, and connector validation.
3. When CWS confirms the official monthly Email Open Rate aggregation (A-04), update the demonstration formula status and label accordingly.
4. Continue to keep the saved snapshot, tests, evidence files, and docs in sync through `npm run verify`.

---

## 11. Conclusion

The Task 4 Subtask 2 working dashboard screen displays **D1 Website Sessions** (16,381 sessions across 30 November 2026 days, `SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and **D2 Email Open Rate** (39.82% demonstration weighted open rate across 5 campaigns, `SIMULATED`, `LIVE FLODESK: NOT CONNECTED`) using the displays recorded in Subtask 1. It connects to the Task 2 automatic refresh output and Task 3 manual import output through validated HTTP connectors, proves the display is driven by upstream values (altered test doubles 19,381 / 42.26% and real local services 16,381 / 39.82% with batch `MIMP-0001`), and falls back honestly to the already-available labelled snapshot and sample with visible reasons when an output is unreachable or invalid. No figure is invented, the deferred measures remain unpopulated, and all 12 dashboard and data safety rules are applied and verified. All 27 automated tests, 15/15 core evidence checks, and 6/6 live integration checks pass.

---

## 12. References

| Reference | Location |
|---|---|
| Task 4 Subtask 1 report | `M2/TASK_4/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` / `.docx` |
| Key information register | `M2/TASK_4/Task-4-Dashboard-View/coding/dashboard-key-information.js` |
| Task 2 automatic source | `M2/TASK_2/Task-2-Automatic-Source/` (`backend/src/app.js`, `routes/refresh.routes.js`, `data/synthetic-ga4-website-sessions.json`) |
| Task 3 manual import | `M2/TASK_3/Task-3-Manual-Import/coding/` (`manual-upload-server.js`, `dashboard-metric.js`, `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`) |
| Data snapshots and fallback files | `M2/TASK_4/Task-4-Dashboard-View/coding/data/` |
| Saved working screen and data | `M2/TASK_4/Task-4-Dashboard-View/coding/public/dashboard.html`, `dashboard-data.json` |
| Evidence files | `coding/dashboard-evidence.txt`, `coding/live-integration-evidence.txt`, `coding/key-information-evidence.txt` |
| Screenshots | `M2/TASK_4/Task-4-Dashboard-View/docs/screenshots/07–14` |

---

## 13. Appendix A — Captured Dashboard Evidence Output

```text
Task 4 Subtask 2 — working dashboard screen evidence
Captured at: 2026-12-19T14:20:41.789Z
Node version: v24.16.0
Task reference: TS2557 · Milestone 2 · Task 4: Build the dashboard view · Subtask 2: Build the dashboard screen
Rubric: Dashboard and data safety (20)
Reporting month: 2026-11 (November 2026), Standard calendar month in IST
Data: D1 SYNTHETIC DATASET. (synthetic GA4-style test route) · D2 SIMULATED (Flodesk manual CSV sample)
Live platform status: LIVE GA4: PENDING AUTHORIZATION · LIVE FLODESK: NOT CONNECTED

1. Working screen artefact and key-information register
   Saved working screen: coding/public/dashboard.html (57122 bytes)
   Saved data output:   coding/public/dashboard-data.json (6957 bytes)
   Selected measures: D1 Website Sessions (SYNTHETIC DATASET.) · D2 Email Open Rate (SIMULATED)
PASS  Working dashboard HTML exists and displays both chosen measures
PASS  Saved data output carries the validated November 2026 figures (16,381 sessions; 39.82% demonstration open rate)
PASS  Working screen includes both zero-based charts with accessible 30-day and 5-campaign text alternatives
PASS  Working screen shows visible labels, live statuses, deferred measures, A-04 formula caveat, and 12 safety rules

2. Fallback mode (Task 2 / Task 3 local APIs not reachable)
   GET /api/dashboard -> HTTP 200
   D1 connection: FALLBACK · LABELLED TASK 2 SNAPSHOT
      origin used: Labelled Task 2 synthetic dataset snapshot (coding/data/website-sessions-2026-11-SYNTHETIC.csv)
      endpoint tried: http://127.0.0.1:53775/api/website-sessions?limit=366
      fallback reason: Task 2 automatic refresh API request failed (ECONNREFUSED).
      values: 16381 sessions across 30/30 days · SYNTHETIC DATASET. · LIVE GA4: PENDING AUTHORIZATION
   D2 connection: FALLBACK · LABELLED TASK 3 SAMPLE
      origin used: Labelled Task 3 simulated campaign sample (coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv)
      endpoint tried: http://127.0.0.1:53775/api/dashboard/email-open-rate?reportingPeriod=2026-11
      fallback reason: Task 3 manual import API request failed (ECONNREFUSED).
      values: 39.82% demonstration weighted open rate · SIMULATED · LIVE FLODESK: NOT CONNECTED
PASS  When Task 2 API is unreachable, D1 falls back to the labelled Task 2 snapshot (16,381 sessions) and records the reason
PASS  When Task 3 API is unreachable, D2 falls back to the labelled Task 3 sample (39.82%) and records the reason
PASS  Rendered fallback screen visibly shows fallback badges and reasons for both displays
PASS  Fallback screen renders both charts, 30 daily table rows, 5 campaign rows, and no placeholder values
PASS  Fallback screen contains no personal-data patterns and no cross-platform combined total

3. Connected mode (contract-faithful local HTTP test doubles for Task 2 / Task 3 output shapes)
   Note: these upstream servers are local HTTP test doubles that mirror the Task 2 and Task 3 API response contracts,
         with deliberately adjusted values to prove the screen displays upstream values rather than hard-coded snapshot values.
   Task 2 double requests: GET /api/website-sessions?limit=366, GET /api/website-sessions?limit=366
   Task 3 double requests: GET /api/dashboard/email-open-rate?reportingPeriod=2026-11, GET /api/dashboard/email-open-rate?reportingPeriod=2026-11
   D1 connection: CONNECTED · TASK 2 AUTOMATIC REFRESH API
      values from upstream: 19381 sessions (base snapshot 16,381 + 100/day × 30 days)
      latest refreshedAt used: 2026-12-19T10:15:00.000Z
   D2 connection: CONNECTED · TASK 3 MANUAL IMPORT API
      batch: MIMP-0007 · flodesk-nov-2026-upload.csv
      values from upstream: 42.26% weighted open rate (adjusted test value)
PASS  D1 reads the Task 2 GET /api/website-sessions output; connected screen uses the upstream value 19,381
PASS  D2 reads the Task 3 GET /api/dashboard/email-open-rate output; connected screen uses the upstream value 42.26% and batch MIMP-0007
PASS  Rendered connected screen shows connected badges and upstream values on both panels without fallback badges
PASS  Connected screen keeps honest data labels, live-platform statuses, A-04 caveat, and batch provenance visible
   After upstream values changed: D1 16681 sessions · D2 41.04%
PASS  Refreshing the screen re-reads upstream outputs on request (16,681 sessions and changed open rate appear)

4. Guard rails when an upstream output is not ready or invalid
   Task 2 incomplete output (29 of 30 November rows) -> FALLBACK · LABELLED TASK 2 SNAPSHOT
      reason: Task 2 automatic refresh API output rejected: expected 30 stored daily records for 2026-11, found 29
      value used: 16381 (labelled fallback snapshot, not a fabricated value)
PASS  Incomplete Task 2 output is rejected and the screen falls back to the labelled snapshot with an explicit reason

5. Result
   Checks passed: 15/15
   The working screen displays the two chosen measures using available automatic, manual, or labelled sample data.
   No live GA4 or Flodesk connection is claimed; all fallback reasons are visible on screen.
```

The captured file `coding/dashboard-evidence.txt` is authoritative; the appendix reproduces its content of 19 December 2026.

---

## 14. Appendix B — Captured Live Integration Evidence Output

```text
Task 4 Subtask 2 — live integration evidence with real Task 2 and Task 3 services
Captured at: 2026-12-19T14:22:20.138Z
Node version: v24.16.0
Task reference: TS2557

1. Real Task 2 automatic refresh API (Express + throwaway local PostgreSQL 18)
   POST http://127.0.0.1:57681/api/refresh/website-sessions -> HTTP 200 · status SUCCESS
      inputMode: INJECTED_TEST_PAYLOAD · date range: 2026-11-01 to 2026-11-30
      inserted: 30 · updated: 0 · sourceLabel: SYNTHETIC DATASET.
   GET http://127.0.0.1:57681/api/website-sessions?limit=366 -> HTTP 200 · count 30
PASS  Real Task 2 API refreshed and returned 30 stored November 2026 synthetic daily rows

2. Real Task 3 manual import server (in-memory store, real CSV upload route)
   POST http://127.0.0.1:57686/api/manual-imports/flodesk-email-open-rate -> HTTP 200 · status SUCCESS
      importBatchId: MIMP-0001 · fileName: flodesk-email-open-rate-2026-11-SIMULATED.csv · reportingPeriod: 2026-11
      received: 5 · inserted: 5 · dataLabel: SIMULATED
   GET http://127.0.0.1:57686/api/dashboard/email-open-rate?reportingPeriod=2026-11 -> HTTP 200 · status OK · campaigns 5
PASS  Real Task 3 manual upload route accepted the SIMULATED sample and served 5 campaigns from its dashboard API

3. Dashboard screen connected to the real local Task 2 and Task 3 services
   GET http://127.0.0.1:57689/api/dashboard -> HTTP 200
   D1: CONNECTED · TASK 2 AUTOMATIC REFRESH API · sessions 16381 · SYNTHETIC DATASET. · LIVE GA4: PENDING AUTHORIZATION
   D2: CONNECTED · TASK 3 MANUAL IMPORT API · headline 39.82% · batch MIMP-0001 · SIMULATED · LIVE FLODESK: NOT CONNECTED
PASS  Dashboard screen reads the real Task 2 API output: D1 CONNECTED, 16,381 sessions across 30 November days
PASS  Dashboard screen reads the real Task 3 manual import API output: D2 CONNECTED, 39.82% and real import batch ID
PASS  Rendered dashboard HTML shows both real connections, verified values, honest labels, and no fallback badges
PASS  Live-connected rendered dashboard HTML contains no personal-data patterns or placeholder values

4. Result
   Checks passed: 6/6
   Both upstream services were started locally for this run (Task 2 throwaway PostgreSQL cluster and Task 3 in-memory store); no live GA4 or Flodesk platform was contacted.
```

The captured file `coding/live-integration-evidence.txt` is authoritative; the appendix reproduces its content of 19 December 2026.

---

*Prepared by Hexaverse, Atria Institute of Technology, for the Centre for Wildlife Studies — Milestone 2, Task 4, Subtask 2 (TS2557).*
