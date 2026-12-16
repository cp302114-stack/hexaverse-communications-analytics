# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 3: Import and Validate One Manual Export

# Verify the Imported Data in the Dashboard

**Milestone 2 — Task 3 — Subtask 4**

**Dashboard Verification View · Email Open Rate 39.82% · Input vs Displayed Comparison · Visible Source and Manual Refresh Status · Simulated Sample Evidence**

**Document version 1.0 · 16 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 3 — Import and Validate One Manual Export |
| Subtask | Subtask 4 — Verify the imported data in the dashboard |
| Task 3 assignee | CHIRANTH P |
| Subtask 4 assignee | CHIRANTH P |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Chosen metric and export | Email Open Rate — Flodesk campaign-level monthly CSV, as defined in Subtask 1 |
| Dashboard view | Local dashboard verification view at `/dashboard` served by the manual upload route |
| Dashboard API | `GET /api/dashboard/email-open-rate` (optional `?reportingPeriod=YYYY-MM`) |
| Reporting period verified | 2026-11 (November 2026, simulated five-campaign sample) |
| Expected displayed value | **39.82%** Email Open Rate — 8,143 unique opens / 20,450 emails delivered, demonstration weighted aggregation |
| Simulated status | **SIMULATED** — fictional aggregate campaign data only; not real CWS Flodesk data |
| Live Flodesk connection | **NOT CONNECTED** — no API call, credential, account access, or claimed approval |
| Primary evidence | `coding/dashboard-verification-evidence.txt` (15/15 checks passed); 55/55 automated tests passed (9 dashboard tests); real Chrome screenshot `docs/screenshots/09-dashboard-email-open-rate-verified.png` |
| Result | Imported data appears in the dashboard view with the expected Email Open Rate value, matching input comparison, visible Flodesk source, and visible MANUAL REFRESH status; remaining limitations recorded |

> **SIMULATED SAMPLE ONLY. MANUAL REFRESH ONLY. NO LIVE CONNECTION.** The dashboard verification uses the fictional five-campaign November 2026 simulated CSV uploaded through the local manual upload route. No real CWS Flodesk data, account access, credentials, API responses, or written approval is used or claimed. The displayed 39.82% is a clearly labelled demonstration weighted aggregation because the official monthly aggregation method is still pending CWS confirmation (Subtask 1 Assumption A-04).

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Completion Criteria
3. Solution Overview and Implementation Files
4. Dashboard View and Displayed Metric
5. Source and Manual Refresh Status Identification
6. Verification Procedure and Comparison Result
7. Automated Tests and Captured Evidence
8. Done-When Traceability
9. Remaining Limitations and Next Steps
10. Conclusion
11. References
12. Appendix A — Captured Dashboard Verification Evidence

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2, Task 3 imports and validates one manual export for a metric defined in the dashboard plan, then verifies that the imported data appears in the intended dashboard view.

- **Subtask 1** selected the **Flodesk Email Open Rate campaign-level monthly CSV**, defined the exact 8-column template, value, label, and privacy rules, and created a fictional five-campaign November 2026 sample labelled `SIMULATED`.
- **Subtask 2** built the local manual upload route and browser console, reused the validator as the single validation gate, added manual route and row labels, displayed the source and reporting period, and supported repeatable upsert.
- **Subtask 3** added actionable error `fix` hints, valid and altered CSV test files, a fixture check runner, and tests proving altered files are rejected without silent acceptance.
- **Subtask 4** (this report) runs the upload route, verifies that the imported Email Open Rate data appears in a dashboard view, compares the displayed value with the uploaded input, and records the result including the remaining limitation.

The Task 2 test console is explicitly a development tool rather than a dashboard, and Task 3 previously had only the manual upload console. Subtask 4 therefore adds a dedicated **dashboard verification view** at `/dashboard` on the same local route, backed by `GET /api/dashboard/email-open-rate`. The view reads the same in-memory manual import store written by the upload route; it does not introduce a second data path or bypass the Subtask 1 validator.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Upload route exercised | `POST /api/manual-imports/flodesk-email-open-rate` accepted the simulated sample — 5 received, 5 inserted, 5 stored |
| Dashboard view served | `GET /dashboard` returns HTTP 200 and renders the Email Open Rate dashboard verification view |
| Chosen metric displayed | **Email Open Rate — 39.82%** for reporting period 2026-11 |
| Expected value from input | **39.82%** (8,143 unique opens / 20,450 emails delivered × 100, rounded to 2 decimals) |
| Input vs displayed comparison | Difference **0.00 percentage points** — result **MATCH** |
| Campaign-level comparison | All 5 campaign rows match: 40.00%, 36.00%, 43.00%, 44.00%, 32.00% input reported and displayed |
| Source visibly identified | **Flodesk** — Flodesk campaign performance CSV (manual upload) · MANUAL IMPORT |
| Manual refresh status visibly identified | **MANUAL REFRESH** · MANUALLY REFRESHED · automatic refresh disabled · last batch `MIMP-0001` |
| Live connection status | **NOT CONNECTED** — no live Flodesk API connection |
| Data label | **SIMULATED** — fictional campaign-level sample data only |
| Remaining limitation recorded | Official monthly aggregation method pending CWS confirmation (Assumption A-04); demonstration weighted formula 39.82% vs simple average 39.00%; in-memory manual refresh only |
| Dashboard verification evidence | 15/15 checks passed — `coding/dashboard-verification-evidence.txt` |
| Automated tests | 55/55 passed — 20 validator + 14 upload route/interface + 12 import checks + 9 dashboard verification |
| Browser screenshot | `docs/screenshots/09-dashboard-email-open-rate-verified.png` |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Objective from the task

Run the upload route and check that the imported data appears in the intended dashboard view. Compare the displayed value with the input and record the result, including any remaining limitation.

### 2.2 Done-when checklist

| Done-when requirement from the task | Where satisfied | Evidence |
|---|---|---|
| The chosen metric appears with the expected value | Section 4; `coding/dashboard-metric.js`; `GET /api/dashboard/email-open-rate`; `/dashboard` metric card | Email Open Rate card shows **39.82%**, expected value from input **39.82%**, difference 0.00 pp, result MATCH; 9 dashboard tests; 15/15 evidence checks; screenshot 09 |
| The dashboard visibly identifies its source | Sections 4–5; source fact card, pills, refresh table, campaign row labels in `coding/public/dashboard.html` | Dashboard shows **Flodesk**, **Flodesk campaign performance CSV (manual upload)**, **MANUAL IMPORT**, and **LIVE FLODESK: NOT CONNECTED** |
| The dashboard visibly identifies its manual refresh status | Sections 4–5; top pill, metric fact list, source and manual refresh status table, refresh message | Dashboard shows **MANUAL REFRESH**, **Refreshed by manual upload**, **MANUALLY REFRESHED**, automatic refresh disabled, last batch `MIMP-0001`, last manual upload time and file name |
| Displayed value is compared with the input and the result is recorded | Sections 4 and 6; input totals, calculation expression, expected vs displayed, difference, per-campaign input vs displayed table; evidence file | Input 8,143 / 20,450 × 100 = 39.82%; displayed 39.82%; difference 0.00 pp; MATCH; all 5 campaign rows match; recorded in `coding/dashboard-verification-evidence.txt` and this report |
| Remaining limitation is recorded | Sections 4, 6, and 9; amber limitation callout and limitations list in the dashboard view; API `limitations` array | Official aggregation rule pending CWS confirmation (Assumption A-04); weighted 39.82% vs simple average 39.00%; SIMULATED sample only; in-memory manual refresh only; ±0.5 pp validation tolerance |

---

## 3. Solution Overview and Implementation Files

### 3.1 Approach

Subtask 4 adds four connected pieces on top of the existing manual upload route and store:

1. **Dashboard metric and comparison module** — `coding/dashboard-metric.js` takes the stored manual import rows and latest successful manual batch, calculates the Email Open Rate metric card, compares the displayed value with the input totals, builds per-campaign input-versus-displayed comparisons, and attaches source, manual refresh, labels, and limitations.
2. **Dashboard API endpoint** — `GET /api/dashboard/email-open-rate` in `coding/manual-upload-server.js` reads stored records for the requested or latest successful reporting period and returns the dashboard payload. It supports optional `?reportingPeriod=YYYY-MM` validation and returns a labelled `NO_DATA` empty state before any upload.
3. **Dashboard verification view** — `coding/public/dashboard.html` is served at `GET /dashboard`. It visibly presents the Email Open Rate metric card, expected value match, input-versus-displayed comparison, Flodesk source, MANUAL REFRESH status, last manual upload batch, SIMULATED label, Not Connected live status, campaign comparison table, and remaining limitations.
4. **Tests, evidence runner, and screenshot** — `coding/dashboard-verification.test.js` adds 9 automated tests; `coding/run-dashboard-verification-evidence.js` exercises the real upload route and dashboard endpoint and its captured output is `coding/dashboard-verification-evidence.txt`; the Chrome screenshot is `docs/screenshots/09-dashboard-email-open-rate-verified.png`.

The upload console at `/` was also updated with an **Open dashboard view** link to `/dashboard`. The store helper `getLatestSuccessfulBatch(reportingPeriod)` now accepts an optional reporting period so the dashboard can report the correct last successful manual batch for a selected period.

### 3.2 Dashboard data flow

```text
Simulated CSV (5 fictional campaigns, November 2026, SIMULATED)
        |
        v
POST /api/manual-imports/flodesk-email-open-rate
  - Subtask 1 validator accepts all 5 rows (all-or-nothing)
  - store records manual rows with source Flodesk and reportingPeriod 2026-11
        |
        v
In-memory manual import store (records + latest successful batch MIMP-0001)
        |
        v
GET /api/dashboard/email-open-rate
  - dashboard-metric.js builds metric card, input comparison, campaign rows
  - attaches source Flodesk, MANUAL REFRESH status, SIMULATED label, limitations
        |
        v
GET /dashboard (coding/public/dashboard.html)
  - displays Email Open Rate 39.82% and expected value 39.82% (MATCH)
  - visibly shows source Flodesk and manual refresh status
  - shows input vs displayed values and remaining limitations
```

### 3.3 Implementation files

| File | Purpose |
|---|---|
| `coding/dashboard-metric.js` | Pure dashboard metric builder: weighted Email Open Rate calculation, expected-value comparison, per-campaign input-vs-displayed comparison, source/refresh metadata, and limitations |
| `coding/public/dashboard.html` | Responsive dashboard verification view at `/dashboard` with metric card, comparison tables, source/refresh facts, campaign comparison, limitations, and empty/error states |
| `coding/manual-upload-server.js` | Serves `/dashboard` and `GET /api/dashboard/email-open-rate`; advertises both in `GET /api`; updates startup banner |
| `coding/manual-import-store.js` | Optional reporting-period filter in `getLatestSuccessfulBatch(reportingPeriod)` for dashboard refresh metadata |
| `coding/public/index.html` | Adds the **Open dashboard view** link to the manual upload console |
| `coding/dashboard-verification.test.js` | 9 automated tests covering empty state, displayed value, input match, source/refresh visibility, campaign comparison, repeat upload, failed upload, reporting-period selection, view HTML, and rounding helpers |
| `coding/run-dashboard-verification-evidence.js` | Repeatable evidence script: starts the real route, checks empty state, uploads the sample, and verifies the dashboard API and HTML |
| `coding/dashboard-verification-evidence.txt` | Captured output of the evidence script — 15/15 checks passed |
| `coding/package.json` | Adds `test:dashboard` and `evidence:dashboard` scripts; `npm test` now runs 55 tests |
| `docs/screenshots/09-dashboard-email-open-rate-verified.png` | Real Chrome screenshot of `/dashboard` after uploading the simulated sample, showing 39.82%, expected match, Flodesk source, MANUAL REFRESH status, campaign comparison, and limitations |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_4.md` | This Markdown report |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_4.docx` | Professional A4 DOCX version of this report with the dashboard screenshot |

---

## 4. Dashboard View and Displayed Metric

### 4.1 Chosen metric card

The dashboard view is served at `GET /dashboard`. After uploading the simulated sample through the manual upload route, its main metric card visibly shows:

| Metric card element | Displayed value |
|---|---|
| Chosen metric | **Email Open Rate** |
| Reporting period | 2026-11 |
| Displayed value | **39.82%** |
| Expected value from input | **39.82%** |
| Comparison badge | **MATCHES INPUT** |
| Input totals | 5 campaigns · 20,450 emails delivered · 8,143 unique opens |
| Calculation from input | 8,143 / 20,450 × 100 = 39.82% |
| Difference | 0.00 percentage points |
| Result | **MATCH** |
| Formula label | SUM(unique_opens) / SUM(emails_delivered) × 100 — demonstration aggregation; official CWS monthly aggregation method pending confirmation (Assumption A-04) |

The metric card therefore satisfies the core done-when condition: the chosen metric, Email Open Rate, appears with the expected value **39.82%** calculated directly from the uploaded input rows.

### 4.2 Input values used in the comparison

The simulated sample contains five fictional campaign rows for reporting period 2026-11. These are the values uploaded in `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`:

| Campaign ID | Send date | Emails delivered (input) | Unique opens (input) | Reported open rate (input) | Displayed campaign rate (computed) | Result |
|---|---|---:|---:|---:|---:|---|
| SIM-2026-11-01 | 2026-11-04 | 4,200 | 1,680 | 40.00% | 40.00% | MATCH |
| SIM-2026-11-02 | 2026-11-11 | 3,900 | 1,404 | 36.00% | 36.00% | MATCH |
| SIM-2026-11-03 | 2026-11-18 | 4,500 | 1,935 | 43.00% | 43.00% | MATCH |
| SIM-2026-11-04 | 2026-11-24 | 5,100 | 2,244 | 44.00% | 44.00% | MATCH |
| SIM-2026-11-05 | 2026-11-28 | 2,750 | 880 | 32.00% | 32.00% | MATCH |
| **Total / aggregate** | — | **20,450** | **8,143** | Simple average 39.00% | **Weighted display 39.82%** | **MATCH (0.00 pp)** |

The aggregate calculation is:

**Email Open Rate = SUM(unique_opens) / SUM(emails_delivered) × 100 = 8,143 / 20,450 × 100 = 39.819…% → 39.82%**

The displayed value equals the expected value computed from the input totals with a difference of **0.00 percentage points**. The displayed value is also consistent with every individual campaign row, each matching its input reported rate within the validator's ±0.5 percentage-point tolerance (in this sample the difference is exactly 0.00 pp for all five rows).

### 4.3 Aggregation limitation recorded on the dashboard

Subtask 1 Assumption A-04 records that the official monthly Email Open Rate aggregation method is not yet decided by CWS. The dashboard therefore does not claim that 39.82% is the officially approved monthly figure. Instead it visibly labels the calculation as a demonstration and records the limitation in three places: the metric card formula line, the amber limitation callout in the input-versus-displayed panel, and the remaining limitations list.

| Aggregation view | Value | Status |
|---|---:|---|
| Displayed metric card — weighted total opens / total delivered | **39.82%** | Demonstration formula shown in dashboard; pending CWS confirmation (A-04) |
| Simple average of the five reported campaign rates | 39.00% | Shown for transparency only; difference +0.82 percentage points versus displayed |
| Official monthly aggregation method | Not confirmed | **Remaining limitation** recorded in API payload, dashboard view, evidence, and this report |

The API exposes this explicitly as `formulaStatus: "DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION"` and `officialAggregationConfirmed: false`, so the limitation is machine-readable as well as visible in the interface.

---

## 5. Source and Manual Refresh Status Identification

### 5.1 Visible source identification

The dashboard view visibly identifies its source in the top status pills, the metric card fact list, the source and manual refresh status table, and on every campaign row:

| Visible element | Displayed value |
|---|---|
| Top status area | HEXAVERSE · CWS ANALYTICS · Milestone 2 |
| Source fact card | **Flodesk** — Flodesk campaign performance CSV (manual upload) · MANUAL IMPORT |
| Source status table | Source system **Flodesk**; import mode `MANUAL`; route type `MANUAL_UPLOAD`; import route label `MANUAL IMPORT`; reporting period 2026-11 |
| Live connection indicator | **LIVE FLODESK: NOT CONNECTED** — no live API connection |
| Campaign row sub-label | `SIMULATED · MANUAL` |

The source is not inferred or guessed: it comes from the stored manual import rows created by Subtask 2 (`sourceSystem: "Flodesk"`), and the dashboard builder checks that stored rows are manual and from Flodesk before reporting them.

### 5.2 Visible manual refresh status

The dashboard clearly states that it refreshes manually, not automatically or live:

| Visible element | Displayed value |
|---|---|
| Top status pill | **MANUAL REFRESH** |
| Metric card fact | **MANUAL REFRESH · Refreshed by manual upload** — Last manual upload timestamp and batch `MIMP-0001` |
| Refresh status table | Manual refresh status **MANUAL REFRESH · MANUALLY REFRESHED** |
| Automatic refresh | **Disabled — manual refresh only** |
| Last manual upload batch | `MIMP-0001` |
| Last manual upload time | Captured timestamp of the accepted upload (for example `2026-12-16T12:35:23.573Z` in screenshot 09) |
| Last manual upload file | `flodesk-email-open-rate-2026-11-SIMULATED.csv` |
| Live Flodesk connection | **NOT CONNECTED** — no live API connection |
| Data label | **SIMULATED** — fictional sample data only |
| Refresh message in API | This dashboard view updates only when a CSV file is uploaded through the manual upload route. No automatic refresh or live Flodesk API connection is active. |

Before any upload, the dashboard API returns `status: "NO_DATA"`, `hasData: false`, `refreshStatus: "AWAITING_MANUAL_UPLOAD"`, and the view shows an empty state with a link to the manual upload console. The empty state still labels the source as Flodesk and the refresh mode as MANUAL REFRESH.

### 5.3 Repeat upload and failed upload behaviour

- **Repeat upload:** uploading the sample again updates the same five rows by reporting period + campaign ID and creates a new successful manual batch (`MIMP-0002`). The displayed Email Open Rate remains 39.82% with MATCH, and the dashboard refresh fact updates to the newest successful batch and time.
- **Failed upload after success:** an altered or invalid upload returns HTTP 422 and writes no rows. The dashboard continues to show the previous successful five-row metric (39.82%) and keeps the last successful manual batch `MIMP-0001` as its refresh source.

---

## 6. Verification Procedure and Comparison Result

### 6.1 Procedure followed

1. Start the local route (`npm start`, default `http://127.0.0.1:4100`) or an ephemeral test server used by the evidence script.
2. Open the manual upload console at `/` and upload the simulated sample through **Upload simulated sample**, or upload it with the command-line route `POST /api/manual-imports/flodesk-email-open-rate`.
3. Confirm the upload response is HTTP 200, status SUCCESS, 5 rows stored, reporting period 2026-11, data label SIMULATED.
4. Open the dashboard verification view at `/dashboard` (or request `GET /api/dashboard/email-open-rate`).
5. Read the displayed metric card and compare it with the uploaded input totals and campaign rows.
6. Confirm visible source and manual refresh identification.
7. Record the captured output and screenshot, including remaining limitations.
8. Re-run `npm test`, `npm run checks`, and `npm run evidence:dashboard` to prove repeatability.

### 6.2 Comparison result recorded

| Comparison item | Uploaded input / expected | Displayed in dashboard | Difference | Result |
|---|---|---|---|---|
| Aggregate Email Open Rate (weighted) | 8,143 / 20,450 × 100 = **39.82%** | **39.82%** | 0.00 percentage points | **MATCH** |
| Campaign SIM-2026-11-01 | 1,680 / 4,200 × 100 = 40.00% | 40.00% | 0.00 pp | MATCH |
| Campaign SIM-2026-11-02 | 1,404 / 3,900 × 100 = 36.00% | 36.00% | 0.00 pp | MATCH |
| Campaign SIM-2026-11-03 | 1,935 / 4,500 × 100 = 43.00% | 43.00% | 0.00 pp | MATCH |
| Campaign SIM-2026-11-04 | 2,244 / 5,100 × 100 = 44.00% | 44.00% | 0.00 pp | MATCH |
| Campaign SIM-2026-11-05 | 880 / 2,750 × 100 = 32.00% | 32.00% | 0.00 pp | MATCH |
| Source | Flodesk manual CSV import | Flodesk · MANUAL IMPORT | — | VISIBLE |
| Refresh status | Manual upload only | MANUAL REFRESH · batch MIMP-0001 · auto refresh disabled | — | VISIBLE |
| Data label | SIMULATED | SIMULATED | — | VISIBLE |
| Live connection | Not connected | LIVE FLODESK: NOT CONNECTED | — | VISIBLE |

The result of the Subtask 4 verification is: **PASS — the uploaded simulated data appears in the dashboard view with the expected Email Open Rate value of 39.82%, matches the input, and visibly identifies source Flodesk and MANUAL REFRESH status.** The remaining official-aggregation limitation is recorded explicitly and is not hidden.

### 6.3 Commands to reproduce

```bash
cd coding
npm test
npm run checks
npm run evidence:dashboard
npm start
# open http://127.0.0.1:4100/ → Upload simulated sample → Open dashboard view
# or open directly after upload: http://127.0.0.1:4100/dashboard
```

---

## 7. Automated Tests and Captured Evidence

### 7.1 Automated test suite

`npm test` now runs **55/55 tests** with zero failures: 20 validator tests, 14 manual upload route/interface tests, 12 import-check tests, and 9 new dashboard verification tests.

| Dashboard test | What it proves |
|---|---|
| Dashboard view shows a labelled empty state before any manual upload | `NO_DATA`, no metric card, source Flodesk, MANUAL REFRESH, AWAITING_MANUAL_UPLOAD, auto refresh false, Not Connected, limitations intact |
| Dashboard view displays Email Open Rate 39.82% matching the uploaded input | Metric card 39.82%, expected 39.82%, difference 0 pp, MATCH, totals 20,450 / 8,143 / 5, formula status pending CWS confirmation, simple average 39.00% |
| Dashboard visibly identifies source and manual refresh status with the last upload batch | Source Flodesk, MANUAL IMPORT, MANUAL REFRESH, MANUALLY_REFRESHED, batch MIMP-0001, last upload time and file name, auto refresh disabled, Not Connected |
| Every campaign input row matches its displayed campaign open rate | Five campaigns with input counts, reported input rates, computed displayed rates, zero difference, all MATCH |
| Repeat upload updates the manual refresh batch without changing the displayed value | Second upload yields batch MIMP-0002, value remains 39.82%, totals remain 5 / 20,450 / 8,143 |
| Failed upload after success leaves the dashboard metric and last successful batch intact | Invalid upload returns 422; dashboard remains 39.82% MATCH with batch MIMP-0001 and 5 campaigns |
| Dashboard supports reportingPeriod selection and validates the period | Unknown period returns NO_DATA; invalid 2026-13 returns 400 `INVALID_REPORTING_PERIOD`; 2026-11 returns 39.82% |
| GET /dashboard serves the dashboard view and GET / links to it | Dashboard HTML contains metric, MANUAL REFRESH, Flodesk, Not Connected, expected value, source/refresh table, limitations; console links to `/dashboard`; `/api` advertises both endpoints |
| Metric rounding helpers format percentages consistently | Rounding 8,143 / 20,450 × 100 to 39.82 and formatting 40 as 40.00% |

### 7.2 Dashboard verification evidence script

`npm run evidence:dashboard` runs `coding/run-dashboard-verification-evidence.js`. It starts the real local route, verifies the empty dashboard state, uploads the simulated sample through `POST /api/manual-imports/flodesk-email-open-rate`, then checks the dashboard API and HTML view. Captured output in `coding/dashboard-verification-evidence.txt` records **15/15 checks passed**, including:

- Empty dashboard returns HTTP 200 `NO_DATA` while still labelling Flodesk and MANUAL REFRESH.
- Manual upload is accepted with 5 rows stored and batch `MIMP-0001`.
- Dashboard displays Email Open Rate **39.82%**, expected from input **39.82%**, difference 0 pp, result MATCH.
- Input totals are 5 campaigns / 20,450 emails delivered / 8,143 unique opens; calculation from input is 8,143 / 20,450 × 100 = 39.82%.
- Aggregation limitation is explicit (Assumption A-04, demonstration only; simple average 39.00% shown for transparency).
- Source Flodesk, manual import mode, MANUAL REFRESH status, last batch, auto refresh disabled, and Not Connected are all present.
- All five campaign rows display the expected computed rate and match input.
- Remaining limitations include aggregation rule, simulated data, in-memory manual refresh, and validation tolerance.
- Dashboard HTML serves visibly labelled metric, source, and manual refresh text, and the upload console links to it.

### 7.3 Browser screenshot

![Figure 1 — Real Chrome screenshot of the dashboard verification view after uploading the simulated sample: Email Open Rate 39.82%, expected value from input 39.82%, MATCH, source Flodesk, MANUAL REFRESH status with batch MIMP-0001, campaign comparison table, and remaining limitations.](screenshots/09-dashboard-email-open-rate-verified.png)

*Figure 1 — Real Chrome screenshot of the dashboard view after uploading the simulated sample through the manual upload route. The view shows the chosen metric Email Open Rate 39.82%, expected value 39.82% with MATCH, source Flodesk, MANUAL REFRESH status and last manual upload batch, the input-vs-displayed comparison, all five campaign rows matching, and the remaining limitations including the pending CWS aggregation rule.*

---

## 8. Done-When Traceability

| Done-when requirement | Concrete implementation | Captured proof | Status |
|---|---|---|---|
| Chosen metric appears with expected value | `coding/dashboard-metric.js` computes Email Open Rate from stored rows; `coding/public/dashboard.html` renders the metric card; `GET /api/dashboard/email-open-rate` returns `displayValue: "39.82%"` and `expectedDisplayValue: "39.82%"` | Dashboard test 2; evidence checks 3; screenshot 09; Appendix A | **MET** |
| Displayed value compared with input | `metricCard.comparison` exposes input totals, expression, expected value, displayed value, difference, result; per-campaign `campaigns[]` exposes input vs displayed; dashboard shows both tables | Dashboard tests 2 and 4; evidence checks 3 and 5; screenshot 09; Section 6.2 table | **MET** |
| Dashboard visibly identifies source | Header pills, source fact card, source/refresh table, campaign row labels, API `source` and `sourceSystem` show Flodesk / MANUAL IMPORT / NOT CONNECTED | Dashboard tests 3 and 8; evidence checks 4 and 7; screenshot 09 | **MET** |
| Dashboard visibly identifies manual refresh status | Top pill, metric refresh fact, refresh table show MANUAL REFRESH, MANUALLY_REFRESHED, auto refresh disabled, last batch/time/file, refresh message; API `refresh` object carries same fields | Dashboard tests 3 and 5; evidence checks 4 and 7; screenshot 09 | **MET** |
| Result and remaining limitation recorded | This report Section 6.2 and 9; `coding/dashboard-verification-evidence.txt` limitations section; dashboard amber callout and limitations list; API `limitations` and `formulaStatus` | Evidence check 6; dashboard test 2; screenshot 09; Appendix A | **MET** |
| No fabricated live data or approval | All displayed rows are `SIMULATED`; `liveConnectionStatus` is `NOT_CONNECTED`; formula status is pending CWS confirmation; no API call or credential used | Validator/store tests; dashboard tests; evidence file; screenshot 09 | **MET** |

---

## 9. Remaining Limitations and Next Steps

### 9.1 Remaining limitations recorded

1. **Official monthly aggregation method pending CWS confirmation (Subtask 1 Assumption A-04).** The 39.82% dashboard card uses a clearly labelled demonstration weighted formula: SUM(unique_opens) / SUM(emails_delivered) × 100. A simple average of the five campaign reported rates would be 39.00%, a difference of 0.82 percentage points. Until CWS confirms the official monthly method, 39.82% must not be read as an approved official monthly figure.
2. **SIMULATED fictional data only.** The five campaign rows are fictional aggregate campaign-level data created in Subtask 1. They are not real CWS Flodesk data, and no CWS account, credential, API response, or written approval is claimed. Every stored row and dashboard surface carries the SIMULATED label.
3. **Manual refresh only; in-memory store.** The dashboard updates only when a CSV is uploaded through the manual upload route. It has no automatic refresh and no live Flodesk connection. Imported rows live in memory for local prototyping and reset when the server stops.
4. **Campaign-level privacy boundary.** The dashboard only displays the eight approved aggregate campaign columns. It contains no subscriber or donor names, emails, phones, IDs, or individual records, and the validator rejects PII columns or values before any row is stored.
5. **Validation tolerance.** The Subtask 1 validator accepts a campaign reported rate within ±0.5 percentage points of unique opens / emails delivered. In the simulated sample all five rows match exactly, but future real data could differ by up to 0.5 pp and still display both values in the comparison table.
6. **Local prototype security scope.** The route has no authentication, authorization, or production-grade rate limiting and is intended for local development use. It must not be exposed as a production dashboard without authentication, persistent storage, and security review.

### 9.2 Next steps

- Ask CWS to confirm the official monthly Email Open Rate aggregation method (weighted vs simple average) and record the decision in Assumption A-04 and the metric definition; update `dashboard-metric.js`, tests, dashboard copy, and this report if the formula changes.
- When written CWS approval and an approved real Flodesk export exist, validate a real `MANUAL_EXPORT` file through the same route, then re-run the dashboard comparison to confirm the displayed value with real aggregate data; never label real data SIMULATED or simulated data live.
- Replace the in-memory prototype store with persistent storage and add authentication before sharing the dashboard beyond local development.
- Extend the dashboard view to other Version 1 metrics and views in later tasks while keeping source, refresh mode, data label, and limitations visible on every metric surface.

---

## 10. Conclusion

Subtask 4 is complete. Running the manual upload route with the simulated five-campaign Flodesk sample and opening the dashboard view shows **Email Open Rate 39.82%** for reporting period 2026-11, which matches the expected value calculated from the uploaded input totals (8,143 unique opens / 20,450 emails delivered = 39.82%, difference 0.00 pp, MATCH). All five campaign rows also match their input reported rates. The dashboard visibly identifies its source as **Flodesk** manual CSV import and its refresh status as **MANUAL REFRESH** with automatic refresh disabled, last manual upload batch `MIMP-0001`, and **LIVE FLODESK: NOT CONNECTED**. The remaining limitation — official monthly aggregation method pending CWS confirmation under Assumption A-04, with the weighted 39.82% versus simple average 39.00% difference — is recorded in the dashboard, API payload, captured evidence, and this report.

---

## 11. References

- Milestone 2, Task 3, Subtask 1 report — `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md` (chosen Flodesk Email Open Rate export, 8-column template, privacy exclusions, Assumption A-04).
- Milestone 2, Task 3, Subtask 2 report — `docs/Hexaverse_Milestone_2_Task_3_Subtask_2.md` (manual upload route, console, manual labels, source and reporting period).
- Milestone 2, Task 3, Subtask 3 report — `docs/Hexaverse_Milestone_2_Task_3_Subtask_3.md` (actionable import checks, valid and altered test files, fixture runner).
- Dashboard metric module — `coding/dashboard-metric.js`.
- Dashboard view — `coding/public/dashboard.html`.
- Manual upload route and dashboard endpoints — `coding/manual-upload-server.js`.
- Manual import store — `coding/manual-import-store.js`.
- Dashboard tests — `coding/dashboard-verification.test.js`.
- Dashboard evidence runner and captured output — `coding/run-dashboard-verification-evidence.js`, `coding/dashboard-verification-evidence.txt`.
- Simulated sample CSV — `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`.
- Dashboard screenshot — `docs/screenshots/09-dashboard-email-open-rate-verified.png`.
- Task definition — Milestone 2, Task 3, Subtask 4: Verify the imported data in the dashboard (task reference TS2554).

---

## 12. Appendix A — Captured Dashboard Verification Evidence

The following is the captured output of `node run-dashboard-verification-evidence.js` (also stored in `coding/dashboard-verification-evidence.txt`). The local port and timestamps are from the captured local run.

```text
Dashboard verification evidence
Captured at: 2026-12-16T12:35:16.682Z
Node version: v24.16.0
Data label: SIMULATED fictional campaign sample only
Live Flodesk connection: NOT_CONNECTED

Local route: http://127.0.0.1:59066
Dashboard view: GET http://127.0.0.1:59066/dashboard
Dashboard API:  GET http://127.0.0.1:59066/api/dashboard/email-open-rate

1. Dashboard before any manual upload
   HTTP 200 · status=NO_DATA · hasData=false
   source=Flodesk · live=NOT_CONNECTED · refresh=MANUAL REFRESH · refreshStatus=AWAITING_MANUAL_UPLOAD
PASS  Empty dashboard returns HTTP 200 NO_DATA
PASS  Empty dashboard still labels source Flodesk and MANUAL REFRESH

2. Manual upload of the simulated sample
   HTTP 200 · status=SUCCESS · batch=MIMP-0001 · reportingPeriod=2026-11
   received=5 inserted=5 updated=0 stored=5
PASS  Manual upload accepted the simulated sample

3. Dashboard after manual upload — chosen metric and expected value
   HTTP 200 · status=OK · view=EMAIL_OPEN_RATE_OVERVIEW
   metric=Email Open Rate · reportingPeriod=2026-11 · dataLabel=SIMULATED · simulated=true
   displayed=39.82% · expectedFromInput=39.82% · differencePctPoints=0 · result=MATCH
   input totals: campaigns=5, emailsDelivered=20450, uniqueOpens=8143
   calculation from input: 8,143 / 20,450 * 100 = 39.82%
   formula: SUM(unique_opens) / SUM(emails_delivered) * 100
   formula status: DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION (officialAggregationConfirmed=false)
   simple average transparency check: 39.00% (difference vs displayed 0.82 pp)
PASS  Chosen metric Email Open Rate appears with expected value 39.82%
PASS  Displayed value matches input comparison
PASS  Input totals are 5 campaigns / 20,450 delivered / 8,143 opens
PASS  Aggregation limitation is explicit (Assumption A-04, demonstration only)

4. Dashboard source and manual refresh status
   source=Flodesk · sourceLabel=Flodesk campaign performance CSV (manual upload)
   importMode=MANUAL · routeType=MANUAL_UPLOAD · importRouteLabel=MANUAL IMPORT
   refreshLabel=MANUAL REFRESH · refreshStatus=MANUALLY_REFRESHED · autoRefreshEnabled=false
   lastManualImportBatchId=MIMP-0001 · lastManualImportAt=2026-12-16T12:35:16.771Z · file=flodesk-email-open-rate-2026-11-SIMULATED.csv
   liveConnectionStatus=NOT_CONNECTED
   refresh message: This dashboard view updates only when a CSV file is uploaded through the manual upload route. No automatic refresh or live Flodesk API connection is active.
PASS  Dashboard visibly identifies source Flodesk and manual import mode
PASS  Dashboard visibly identifies MANUAL REFRESH status and last batch
PASS  Dashboard keeps LIVE FLODESK: NOT CONNECTED visible
PASS  Dashboard keeps SIMULATED data label visible

5. Campaign input rows compared with displayed campaign values
   SIM-2026-11-01 · delivered=4200 · opens=1680 · inputReported=40.00% · displayed=40.00% · match=true
   SIM-2026-11-02 · delivered=3900 · opens=1404 · inputReported=36.00% · displayed=36.00% · match=true
   SIM-2026-11-03 · delivered=4500 · opens=1935 · inputReported=43.00% · displayed=43.00% · match=true
   SIM-2026-11-04 · delivered=5100 · opens=2244 · inputReported=44.00% · displayed=44.00% · match=true
   SIM-2026-11-05 · delivered=2750 · opens=880 · inputReported=32.00% · displayed=32.00% · match=true
PASS  All 5 campaign rows display the expected computed rate and match input

6. Remaining limitations printed by the dashboard payload
   - Official monthly aggregation method pending CWS confirmation (Subtask 1 Assumption A-04): the 39.82% card uses a demonstration weighted formula, while a simple average of campaign rates would be 39.00%.
   - Data is SIMULATED fictional campaign-level sample data only. It is not real CWS Flodesk data and no CWS account, credential, API response, or written approval is claimed.
   - Manual refresh only: the dashboard reads the local in-memory manual import store, has no automatic refresh or live Flodesk connection, and resets when the local server stops.
   - Campaign-level validation uses a ±0.5 percentage-point tolerance between the reported rate and unique opens / emails delivered; the per-campaign comparison table shows both values.
PASS  Remaining limitations include aggregation rule, simulated data, manual in-memory refresh, and tolerance

7. Dashboard HTML view
   HTTP 200 · content-type=text/html; charset=utf-8 · bytes=25310
PASS  Dashboard HTML view serves visibly labelled metric, source, and manual refresh text
PASS  Manual upload console links to the dashboard view

Summary: 15/15 dashboard verification checks passed.
```
