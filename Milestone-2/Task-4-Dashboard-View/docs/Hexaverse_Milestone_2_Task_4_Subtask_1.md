# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 4: Build the Dashboard View

# Choose the Dashboard's Key Information

**Milestone 2 — Task 4 — Subtask 1**

**First Dashboard Key Information Plan · Selected Measures Website Sessions (D1) and Email Open Rate (D2) · Intended Chart and Display Per Measure · Intended Users and Understanding · Dashboard and Data Safety Rules DS-01 to DS-12**

**Document version 1.0 · 19 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 4 — Build the Dashboard View |
| Subtask | Subtask 1 — Choose the dashboard's key information |
| Task reference / rubric | TS2556 · Dashboard and data safety (20) |
| Task 4 assignee | CHIRANTH P |
| Document version | 1.0 |
| Date | 19 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Agreed Version 1 metric definitions (Task 1 Subtask 3) and source map (Task 1 Subtask 4); implemented routes from Task 2 (automatic GA4 synthetic source) and Task 3 (manual Flodesk CSV import) |
| Dashboard view | First dashboard view — `FIRST_DASHBOARD_VIEW` (planning preview, not the finished dashboard) |
| Reporting month | 2026-11 (November 2026), standard calendar month in IST |
| Selected measures | **D1 Website Sessions** (Google Analytics 4) and **D2 Email Open Rate** (Flodesk) — 2 of the 7 agreed Version 1 core metrics |
| Deferred measures | 5 other Version 1 core metrics + supporting YouTube Watch Time (hours) — no placeholder, zero, or sample numbers |
| Data labels | D1: `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` · D2: `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |
| Primary evidence | `coding/key-information-evidence.txt` (21/21 checks passed); 17/17 automated tests passed; `coding/public/key-information-preview.html`; six real Chrome screenshots in `docs/screenshots/` |
| Result | Selected measures and the intended chart or display for each are recorded with intended users, understanding, guardrails, and data safety rules |

> **INTENDED DISPLAY PLAN — PLANNING PREVIEW WITH LABELLED SYNTHETIC / SIMULATED DATA.** This deliverable is the Task 4 Subtask 1 key information plan and its planning preview. It is not the finished dashboard. The preview renders only the labelled Task 2 synthetic GA4-style Website Sessions dataset (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the Task 3 simulated Flodesk campaign sample (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live platform connection, credential, or CWS approval is used or claimed. The Email Open Rate headline of 39.82% is a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04).

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Completion Criteria
3. Selection Method: Agreed Metric Set and Criteria
4. Selected Measure D1 — Website Sessions
5. Selected Measure D2 — Email Open Rate
6. Deferred Agreed Measures
7. Intended Dashboard Layout and Key Information Register
8. Dashboard and Data Safety Rules (DS-01 to DS-12)
9. Implementation, Preview, Tests, and Captured Evidence
10. Done-When Traceability
11. Remaining Limitations and Next Steps
12. Conclusion
13. References
14. Appendix A — Captured Evidence Output
15. Appendix B — November 2026 Snapshot Verification

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes, and Task 4 assembles the first dashboard view. Subtask 1 fixes **what the first dashboard will show and how**, before later Task 4 subtasks build the view itself.

| Prior deliverable | Output used by this subtask |
|---|---|
| **Task 1 Subtask 2 — Select the Version 1 metrics** | Agreed Version 1 set of 7 core metrics plus 1 supporting measure (YouTube Watch Time) |
| **Task 1 Subtask 3 — Define the metrics** | Plain-language definitions, units, reporting periods, limitations, and open CWS confirmations (including Assumption A-04 for Email Open Rate monthly aggregation) |
| **Task 1 Subtask 4 — Map the sources** | Agreed source platform and collection route for each metric (GA4, GSC, Instagram, YouTube, Flodesk, Razorpay) |
| **Task 2 — Automatic source** | Implemented and tested automatic source route for **Website Sessions** (Express + PostgreSQL, synthetic GA4-style test source, label `SYNTHETIC DATASET.`, 30 complete November 2026 daily rows available) |
| **Task 3 — Manual import** | Implemented and tested manual CSV import route for **Email Open Rate** (Flodesk 8-column aggregate contract, validator, simulated 5-campaign November 2026 sample, dashboard verification 39.82%, label `SIMULATED`) |

Only Website Sessions and Email Open Rate have both an implemented, tested collection route **and** a validated aggregate for the same reporting month (November 2026). Those are therefore the measures this first dashboard shows; the remaining agreed measures stay in the Version 1 plan as an explicit deferred list.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Agreed Version 1 set | 7 core metrics + 1 supporting measure |
| Measures selected for the first dashboard | **2** — D1 Website Sessions (GA4), D2 Email Open Rate (Flodesk) |
| Measures deferred | **6** — Organic Search Clicks, Instagram Reach, YouTube Video Views, YouTube Watch Time (hours) [supporting], Total Donation Amount (Aggregate), Successful Donation Count (Aggregate) |
| D1 intended display | Monthly KPI summary card (16,381 sessions) + single-series daily trend line chart (30 points, zero-based y-axis) + accessible 30-day table |
| D2 intended display | Featured percentage KPI card (39.82%, demonstration aggregation pending Assumption A-04) + campaign horizontal bar chart (5 campaigns ordered by send date, zero-based 0–100% x-axis) + accessible campaign table |
| Reporting month | 2026-11 (November 2026), standard calendar month in IST |
| Data safety rules | 12 rules DS-01 to DS-12 with enforcement notes |
| Planning preview | `coding/public/key-information-preview.html` — labelled `INTENDED DISPLAY PLAN` |
| Automated tests | 17/17 passed — `coding/dashboard-key-information.test.js` |
| Captured evidence | 21/21 key-information checks passed — `coding/key-information-evidence.txt` |
| Browser screenshots | 6 Chrome captures in `docs/screenshots/` |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Objective from the task

> Use the agreed metric definitions and source map to select the measures this first dashboard will show. Choose a clear chart or display for each, and note who will use it and what it should help them understand.

Done when: **The selected measures and the intended chart or display for each are recorded.**

### 2.2 Done-when checklist

| Done-when requirement | Where satisfied | Evidence |
|---|---|---|
| Used the agreed metric definitions and source map | Sections 3–5; `dashboard-key-information.js` `SELECTED_MEASURES` with `agreedDefinitionRef` and `sourceMapRef` on D1 and D2; selected measures filtered from `AGREED_MEASURES` | Tests assert 7 core metrics in the agreed set and that both selected measures trace to `M2 Task 1 Subtask 3` and `M2 Task 1 Subtask 4`; evidence section 2 |
| Selected measures the first dashboard will show | Section 3; exactly 2 of 7 core metrics selected under criteria C-01 to C-05; remaining 6 measures listed as deferred | Test asserts selected keys are exactly `website_sessions` and `email_open_rate`; evidence section 1; preview register table and deferred table |
| Selected measures and intended chart or display for each are recorded | Sections 4–5; `intendedDisplay` for D1 and D2 with combination, KPI card, chart title, type, grain, axes, ordering, value labels, zero baseline, text alternative, rationale, and avoid list; rendered in `key-information-preview.html` | Tests for complete chart specification, D1 line chart, D2 horizontal bar chart; evidence section 3; screenshots 02–05 |
| Who will use it is recorded | Sections 4.4 and 5.4; `intendedUsers` per display with role, usage (primary/reviewer/operator), and what they do with it | Tests assert each display has at least 2 users including a primary user; evidence section 4; "Who will use it" panels in preview |
| What it should help them understand is recorded | Sections 4.5 and 5.5; `whatItHelpsUnderstand` per display (3 statements each) | Tests assert at least 2 understanding statements per display; evidence section 4; "What it should help them understand" panels in preview |
| Clear chart or display chosen for each | D1 monthly KPI card + daily line chart + table; D2 featured percentage KPI card + campaign horizontal bar chart + table; rationale and anti-patterns recorded in `whyThisDisplay` and `avoid` | Sections 4.3 and 5.3; preview SVG charts and accessible tables; evidence sections 3 and 10 |
| Dashboard and data safety addressed | Section 8; 12 rules DS-01 to DS-12 with enforcement; labels, sources, refresh status, reporting period, aggregate-only privacy, no cross-platform totals, chart honesty, accessible tables, no invented formula, deferred placeholders excluded, planning preview labelling | Tests for safety topics and preview HTML labels; evidence sections 6, 9, 10; preview safety cards screenshot 06 |

---

## 3. Selection Method: Agreed Metric Set and Criteria

### 3.1 Agreed Version 1 metric set (Task 1 Subtask 2)

The register carries the full agreed set as `AGREED_MEASURES`: 7 core metrics and 1 supporting measure. Only two are flagged `selectedForFirstDashboard: true`.

| Measure | Source platform | Priority in agreed plan | Unit | Core metric | First dashboard |
|---|---|---|---|---|---|
| Website Sessions | Google Analytics 4 (GA4) | High | sessions | Yes | **Selected — D1** |
| Organic Search Clicks | Google Search Console (GSC) | High | clicks | Yes | Deferred |
| Instagram Reach | Instagram | High | accounts (unique) | Yes | Deferred |
| YouTube Video Views | YouTube | Medium | views | Yes | Deferred |
| Email Open Rate | Flodesk | Medium | percentage (%) | Yes | **Selected — D2** |
| Total Donation Amount (Aggregate) | Razorpay | High | INR (₹) | Yes | Deferred |
| Successful Donation Count (Aggregate) | Razorpay | Medium | transaction count | Yes | Deferred |
| YouTube Watch Time (hours) | YouTube | Supporting measure (not a core metric) | hours | No | Deferred |

### 3.2 Selection criteria

Each agreed measure was checked against five recorded criteria (`SELECTION_CRITERIA`, C-01 to C-05):

| ID | Criterion | What it requires |
|---|---|---|
| C-01 | Agreed Version 1 core measure | Must be one of the 7 Version 1 core metrics selected in Task 1 Subtask 2 and formally defined in Task 1 Subtask 3, keeping the first dashboard inside the agreed metric set. |
| C-02 | Implemented and tested collection route in Milestone 2 | Must already have a working, locally tested collection route (automatic source in Task 2 or manual CSV import in Task 3) with a validated aggregate record available for the reporting month. |
| C-03 | Aggregate-only data that passes the privacy boundary | Only aggregate counts or percentages may be displayed; no donor or subscriber names, emails, phones, addresses, IDs, or individual records may be requested, stored, or shown. |
| C-04 | Can be shown honestly with visible source, refresh, label, and period | Every display must be able to show its source platform, collection mode, last refresh information, data label, and IST calendar-month reporting period without inventing a live connection. |
| C-05 | Clear chart or display exists for the data shape and user question | The data grain and unit must support a clear, standard chart or display that answers a specific Media and Outreach question without misleading scales or cross-platform blending. |

### 3.3 Selection matrix

| Measure | C-01 agreed core | C-02 route + validated Nov 2026 aggregate | C-03 aggregate-only | C-04 honest labels/source/period | C-05 clear display | Decision |
|---|---|---|---|---|---|---|
| Website Sessions (GA4) | Pass | **Pass** — Task 2 automatic source route; 30/30 November days validated (16,381 sessions) | Pass — daily counts only | Pass — `SYNTHETIC DATASET.` / `LIVE GA4: PENDING AUTHORIZATION` | Pass — monthly KPI + daily line chart | **Selected (D1)** |
| Email Open Rate (Flodesk) | Pass | **Pass** — Task 3 manual CSV import route; 5 November campaigns validated (20,450 delivered / 8,143 unique opens) | Pass — 8-column aggregate contract, PII rejected | Pass — `SIMULATED` / `LIVE FLODESK: NOT CONNECTED`, Assumption A-04 disclosed | Pass — percentage KPI + campaign horizontal bar chart | **Selected (D2)** |
| Organic Search Clicks (GSC) | Pass | Not met — property access unconfirmed, no collection route or validated aggregate | Not applicable yet | Not applicable yet | Not applicable yet | Deferred |
| Instagram Reach | Pass | Not met — account type unconfirmed, no collection route or validated reach value | Not applicable yet | Not applicable yet | Not applicable yet | Deferred |
| YouTube Video Views | Pass | Not met — channel access unconfirmed, no collection route or validated monthly total | Not applicable yet | Not applicable yet | Not applicable yet | Deferred |
| YouTube Watch Time (hours) | Supporting only | Not met — depends on same unconfirmed YouTube access | Not applicable yet | Not applicable yet | Not applicable yet | Deferred |
| Total Donation Amount (Aggregate) (Razorpay) | Pass | Not met — Finance/IT approval and accounting rules unconfirmed, no collection route | Not applicable yet | Not applicable yet | Not applicable yet | Deferred |
| Successful Donation Count (Aggregate) (Razorpay) | Pass | Not met — same approval and transaction-status rules unconfirmed | Not applicable yet | Not applicable yet | Not applicable yet | Deferred |

**Why exactly these two measures:** they are the only agreed measures that satisfy C-02 for a shared reporting month. November 2026 is complete for both (30 of 30 calendar days for Website Sessions; 5 campaigns sent within November for Email Open Rate), so the first dashboard can show two complete, differently-shaped displays — a daily time series and a small set of named campaigns — without fabricating or placeholder-filling any deferred measure.

### 3.4 Measures not selected

Deferred measures are recorded in `DEFERRED_MEASURES` with a reason and a revisit condition only. They deliberately carry **no** `value`, `displayValue`, `placeholderValue`, `sampleValue`, `displayId`, or other display/value field; tests assert this and the preview shows them as a deferred list with no numbers (see Section 6).

---

## 4. Selected Measure D1 — Website Sessions

### 4.1 Agreed definition and source traceability

| Field | Recorded value |
|---|---|
| Display ID | **D1** — Website Sessions panel |
| Measure | Website Sessions |
| Agreed definition ref | `M2 Task 1 Subtask 3 — Section 4.1 Website Sessions` |
| Definition | Total user visit sessions initiated on the CWS website across all acquisition channels (official GA4 `session_start` definition; one person can start several sessions, so sessions are not users). |
| Agreed source map ref | `M2 Task 1 Subtask 4 — Section 4.1 Website Sessions (GA4)` |
| Source platform | Google Analytics 4 (GA4) |
| Agreed route | Authorized GA4 Data API v1 (read-only OAuth 2.0) with GA4 standard report CSV fallback — proposed, needs CWS confirmation |
| Implemented route | M2 Task 2 automatic source refresh workflow: `POST /api/refresh/website-sessions` (Express + PostgreSQL `analytics.website_sessions`); synthetic GA4-style test source for local testing |
| Collection mode | Automatic source (`AUTOMATIC_SOURCE`) · `AUTOMATIC SOURCE · SYNTHETIC TEST ROUTE` |
| Refresh status | `AUTOMATIC SOURCE REFRESH`; agreed cadence: proposed weekly retrieval with monthly consolidation — Needs Confirmation with CWS |
| Data label | `SYNTHETIC DATASET.` — daily website session values are generated locally by a synthetic GA4-style test source |
| Live status | `PENDING_AUTHORIZATION` · `LIVE GA4: PENDING AUTHORIZATION` |
| Reporting period | 2026-11 (November 2026), standard calendar month in IST; 30 of 30 days reported — complete calendar month |
| Time zone note | GA4 property time zone confirmation pending CWS (Task 1 Subtask 3, Section 6.1) |
| Unit | sessions |
| Priority in agreed plan | High |

### 4.2 What the November 2026 snapshot shows

The Task 2 synthetic dataset filtered to November 2026 (`coding/data/website-sessions-2026-11-SYNTHETIC.csv`) contains 30 daily rows with `data_label` `SYNTHETIC DATASET.`, `source` `synthetic_ga4`, and `generated_at` `2026-12-13T00:00:00.000Z`. Verified aggregates:

| Figure | Value |
|---|---|
| Total sessions (SUM of 30 daily values) | **16,381** |
| Reporting days | 30 of 30 (2026-11-01 to 2026-11-30), no missing days |
| Average per day | 546.03 |
| Peak | 674 sessions on 2026-11-25 |
| Low | 358 sessions on 2026-11-08 |
| Weekday average | 593.62 |
| Weekend average | 435 |

These numbers are synthetic test values for interface and workflow planning only; they appear in the preview strictly under the `SYNTHETIC DATASET.` label and are not real CWS analytics.

### 4.3 Intended chart or display

| Specification | Recorded plan |
|---|---|
| Display combination | **Monthly KPI summary card + daily trend line chart + accessible daily data table** |
| Primary chart type | `line` — Single-series daily line chart |
| KPI card label | `WEBSITE SESSIONS — MONTHLY TOTAL` |
| KPI card value expression | `SUM(sessions)` across all days of the reporting month (displayed November 2026 value: 16,381 sessions) |
| KPI card unit and caption | sessions · November 2026 · 30 of 30 days reported · `SYNTHETIC DATASET.` |
| KPI comparison rule | Month-over-month comparison is shown only when both calendar months are complete and validated; it is never inferred from a partial month. |
| Chart title | **Website Sessions by day — November 2026** |
| Chart type | Single-series daily line chart (`line`) |
| Data grain | One point per reporting date (day) in November 2026 — 30 points |
| X axis | Reporting date 2026-11-01 to 2026-11-30 (day-of-month tick labels at 1, 7, 14, 21, 28, 30) |
| Y axis | Website Sessions (count), linear scale starting at 0 |
| Series | Sessions (one series, one platform, one unit) |
| Ordering | Chronological by reporting date ascending |
| Value labels | Exact date and session count on hover/focus and in the accessible data table |
| Zero baseline | Yes (`zeroBaseline: true`) |
| Text alternative | Daily data table (reporting date and sessions) shown with the chart |

**Why this display (recorded rationale):** thirty daily observations form a time series, so a single-series line chart makes day-to-day movement, weekend dips, and mid-month peaks visible at a glance. The KPI card gives the monthly headline total that the Media and Outreach team reports. One series keeps one platform and one unit on one axis, and a zero-based y-axis prevents exaggerated swings.

**What the display must avoid (recorded anti-patterns):**

- Do not plot a second platform or unit on the same chart and never add GA4 sessions to Google Search Console clicks.
- Do not use a pie or donut chart: daily sessions are a time series, not parts of a whole.
- Do not truncate the y-axis or use 3D effects; keep the scale linear from zero.
- Do not fill missing days with zero; show "No data for this day" and flag the gap.
- Do not present synthetic values as real CWS analytics; keep the `SYNTHETIC DATASET.` label and pending live status visible.

### 4.4 Intended users

| Role | Usage | What they do with it |
|---|---|---|
| **CWS Media and Outreach team** | Primary — day-to-day monthly reporting user | Reviews the monthly website traffic baseline and checks whether outreach activity or media coverage coincided with traffic changes. |
| CWS Media Lead | Reviewer — verifies the monthly figure | Spot-checks the displayed monthly total against the native GA4 summary once live access and the report are confirmed. |
| CWS leadership | Secondary — occasional headline reader | Reads the monthly traffic total as one separate channel headline; never combined with other platform totals. |

### 4.5 What it should help them understand

1. How many website sessions were initiated on the CWS website during the calendar month — a single baseline for overall website traffic that the Media and Outreach team currently compiles by hand.
2. Whether visitor activity was steady, rising or falling across the days of the month, including weekend dips and mid-month peaks that may line up with a campaign, newsletter or media mention.
3. How the latest complete month compares with the previous complete month at headline level once a second validated month exists.

### 4.6 What it must not imply (interpretation guardrails)

- It does not count unique people: one visitor can start several sessions in a month, so sessions are not users or unique visitors.
- It does not break down traffic by acquisition channel and is never added to Google Search Console clicks, Instagram reach, YouTube views or any other platform metric.
- Synthetic values are for interface and workflow testing only and are not real CWS analytics.

---

## 5. Selected Measure D2 — Email Open Rate

### 5.1 Agreed definition and source traceability

| Field | Recorded value |
|---|---|
| Display ID | **D2** — Email Open Rate panel |
| Measure | Email Open Rate |
| Agreed definition ref | `M2 Task 1 Subtask 3 — Section 4.5 Email Open Rate` |
| Definition | Percentage of delivered campaign emails opened by subscribers during the reporting period, based on Flodesk reported campaign statistics. The official monthly roll-up and unique-versus-total open basis remain Needs confirmation from CWS. |
| Agreed source map ref | `M2 Task 1 Subtask 4 — Section 4.5 Email Open Rate (Flodesk)` |
| Source platform | Flodesk |
| Agreed route | Documented Flodesk campaign dashboard review or monthly aggregate CSV export/import (do not assume the Flodesk v1 REST API exposes campaign open statistics) — proposed, needs CWS confirmation |
| Implemented route | M2 Task 3 manual CSV import route: `POST /api/manual-imports/flodesk-email-open-rate` → validated 8-column campaign template → in-memory manual import store → `GET /api/dashboard/email-open-rate` |
| Collection mode | Manual CSV import (`MANUAL_CSV_IMPORT`) · `MANUAL IMPORT · FLODESK CAMPAIGN PERFORMANCE CSV` |
| Refresh status | `MANUAL REFRESH`; last manual upload batch `MIMP-0001` (Task 3 verification); local in-memory store; agreed cadence: manual monthly CSV export/import shortly after month-end — Proposed, Needs Confirmation with CWS |
| Data label | `SIMULATED` — fictional campaign-level email metrics; not real CWS Flodesk data or live platform data |
| Live status | `NOT_CONNECTED` · `LIVE FLODESK: NOT CONNECTED` |
| Reporting period | 2026-11 (November 2026), calendar month in IST covering campaigns sent within the month; 5 campaigns sent between 2026-11-04 and 2026-11-28 |
| Time zone note | Flodesk export time zone and late-open cut-off pending CWS (Task 3 Subtask 1, Assumption A-05) |
| Unit | percentage (%) |
| Priority in agreed plan | Medium |
| Privacy boundary | Campaign-level aggregates only through the exact 8-column import contract; any personal-data column or value rejects the whole file; zero subscriber or donor names, emails, phones, or IDs. |
| Formula status | `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` |

### 5.2 What the November 2026 snapshot shows

The Task 3 simulated sample (`coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv`) contains 5 fictional campaigns, each labelled `SIMULATED`:

| Campaign ID | Campaign name | Send date | Emails delivered | Unique opens | Reported rate | Computed rate | Difference | Result |
|---|---|---|---|---|---|---|---|---|
| SIM-2026-11-01 | [SIMULATED] November Supporter Newsletter | 2026-11-04 | 4,200 | 1,680 | 40.00% | 40.00% | 0.00 pp | MATCH |
| SIM-2026-11-02 | [SIMULATED] Wild Seve Field Update | 2026-11-11 | 3,900 | 1,404 | 36.00% | 36.00% | 0.00 pp | MATCH |
| SIM-2026-11-03 | [SIMULATED] Year-End Appeal Preview | 2026-11-18 | 4,500 | 1,935 | 43.00% | 43.00% | 0.00 pp | MATCH |
| SIM-2026-11-04 | [SIMULATED] Giving Tuesday Reminder | 2026-11-24 | 5,100 | 2,244 | 44.00% | 44.00% | 0.00 pp | MATCH |
| SIM-2026-11-05 | [SIMULATED] November Volunteer Callout | 2026-11-28 | 2,750 | 880 | 32.00% | 32.00% | 0.00 pp | MATCH |

| Monthly figure | Value |
|---|---|
| Campaigns | 5 |
| Emails delivered | **20,450** |
| Unique opens | **8,143** |
| Demonstration weighted open rate (displayed headline) | **39.82%** = 8,143 ÷ 20,450 × 100 (`DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`) |
| Simple average of reported campaign rates | 39.00% |
| Difference between the two aggregations | 0.82 pp (disclosed, not hidden) |
| Official aggregation method confirmed by CWS | No — pending (Assumption A-04) |

All five campaign rows match reported input within the ±0.5 percentage-point validation tolerance (0.00 pp difference each). The 39.82% headline is a demonstration weighted aggregation only; it is displayed with the pending confirmation note and the simple-average comparison.

### 5.3 Intended chart or display

| Specification | Recorded plan |
|---|---|
| Display combination | **Featured percentage KPI card + campaign comparison horizontal bar chart + accessible campaign table** |
| Primary chart type | `horizontal_bar` — Horizontal bar chart, one bar per campaign, ordered by send date |
| KPI card label | `EMAIL OPEN RATE — MONTHLY HEADLINE (DEMONSTRATION AGGREGATION)` |
| KPI card value expression | Weighted demonstration aggregation: `SUM(unique_opens) / SUM(emails_delivered) * 100`, rounded to two decimals (displayed November 2026 value: 39.82%) |
| KPI card unit and caption | percentage (%) · November 2026 · 5 campaigns · 20,450 emails delivered · 8,143 unique opens · `SIMULATED` |
| KPI card formula and status | `SUM(unique_opens) / SUM(emails_delivered) * 100` · `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` |
| Chart title | **Email Open Rate by campaign — November 2026** |
| Chart type | Horizontal bar chart (one bar per campaign, ordered by send date) |
| Data grain | One bar per campaign sent in November 2026 — 5 campaigns |
| X axis | Open rate percentage, linear scale 0–100% starting at 0 |
| Y axis | Campaign name, ordered by send date ascending (2026-11-04 to 2026-11-28) |
| Series | Computed open rate % = `unique_opens / emails_delivered * 100` |
| Ordering | Chronological by send date ascending |
| Value labels | Each bar shows its computed open rate to two decimals (for example 40.00%) |
| Tooltip | Campaign name, send date, emails delivered, unique opens, reported and computed open rate |
| Zero baseline | Yes (`zeroBaseline: true`, 0–100%) |
| Text alternative | Campaign table with campaign, send date, emails delivered, unique opens, reported rate, computed rate and match result |

**Why this display (recorded rationale):** a percentage headline card answers the first question — how many delivered campaign emails were opened this month — with the pending aggregation note attached. A horizontal bar chart compares a small number of named campaigns whose labels are long, and ordering bars by send date shows whether later campaigns in the month performed differently. A zero-based 0–100% axis avoids exaggerating gaps, and the campaign table supplies the exact counts as a text alternative.

**What the display must avoid (recorded anti-patterns):**

- Do not use a pie chart or stacked share: an open rate is a percentage of delivered emails, not a part of a monthly total.
- Do not use a line chart across campaigns: campaigns are discrete, irregularly spaced in time.
- Do not show subscriber-level or per-recipient data; only campaign aggregates are permitted.
- Do not present the monthly headline as an officially confirmed CWS figure; keep the demonstration aggregation label and Assumption A-04 visible.
- Do not invent total-opens or a different formula beyond the validated 8-column contract.

### 5.4 Intended users

| Role | Usage | What they do with it |
|---|---|---|
| **CWS Media and Outreach team** | Primary — day-to-day monthly reporting user | Reviews newsletter engagement across the month and compares campaigns to adjust subject lines, timing and cadence ahead of fundraising appeals. |
| CWS Media & Outreach Operator | Primary operator and maintainer | Uploads the monthly Flodesk campaign CSV through the manual upload route and confirms reporting month, source and SIMULATED / approved data label. |
| CWS Media Lead | Reviewer — verifies the monthly figure and campaign rows | Spot-checks the displayed monthly figure and campaign rates against the Flodesk campaign dashboard or export once real access is approved. |

### 5.5 What it should help them understand

1. The share of delivered campaign emails opened by subscribers during the month, as a single percentage headline (shown with the pending-aggregation limitation).
2. Which email campaigns in the month earned higher or lower open rates — for example comparing the Giving Tuesday Reminder with the Volunteer Callout — so the team can see what subject lines, send dates or formats landed better.
3. Whether open-rate engagement is moving up or down across months once multiple validated months are imported.

### 5.6 What it must not imply (interpretation guardrails)

- It is a directional engagement indicator, not proof that a person read the email: mail-client image pre-loading (for example Apple Mail Privacy Protection) can inflate open rates.
- It is not subscriber-level behaviour and never includes subscriber names, email addresses, or individual opens.
- The monthly headline is a demonstration weighted aggregation pending CWS confirmation (Assumption A-04); the official monthly aggregation method is not yet approved (a simple average of campaign rates would be 39.00%).
- It is not a fundraising outcome and is never blended with Total Donation Amount or Successful Donation Count.

---

## 6. Deferred Agreed Measures

The other five Version 1 core metrics and the supporting YouTube Watch Time measure stay in the agreed Version 1 plan but are **not shown on the first dashboard**. They are recorded with a reason and a revisit condition only; no placeholder, zero, or sample values appear for them in the register or the preview.

| Deferred measure | Source | Unit | Why it is not on the first dashboard | Revisit when |
|---|---|---|---|---|
| Organic Search Clicks | Google Search Console (GSC) | clicks | The agreed GSC Search Analytics API / Performance CSV route is proposed only: CWS property access and property type are unconfirmed and no Milestone 2 collection route or validated monthly clicks aggregate exists yet. | CWS confirms property access and a validated monthly clicks aggregate is ingested through an implemented route. |
| Instagram Reach | Instagram | accounts (unique) | Monthly unique reach must be an account-level figure and never a sum of post-level reach; CWS account type (Professional account and Facebook Page link) is unconfirmed and no collection route or validated reach value exists yet. | CWS confirms the account type and an account-level monthly reach figure is collected and validated. |
| YouTube Video Views | YouTube | views | Channel ownership and OAuth authorization are unconfirmed and no collection route or validated monthly views total exists yet. | CWS confirms channel access and a validated monthly views total is ingested (with Watch Time only if its field is reliable). |
| YouTube Watch Time (hours) — supporting measure only, not a core metric | YouTube | hours | Supporting measure only (not an eighth core metric); it depends on the same unconfirmed YouTube channel access and reliable field availability as YouTube Video Views. | YouTube channel access is confirmed and `estimatedMinutesWatched` is reliably available and validated. |
| Total Donation Amount (Aggregate) | Razorpay | INR (₹) | Mandatory CWS Finance/IT read-only approval and the accounting rules (gross vs net of fees, refunds, captured vs settled status) are unconfirmed; no collection route or approved aggregate total exists yet. | CWS Finance/IT approval is recorded and an approved pre-aggregated monthly INR total is validated. |
| Successful Donation Count (Aggregate) | Razorpay | transaction count | Same Razorpay Finance/IT approval and transaction-status rules as Total Donation Amount are unconfirmed; no collection route or approved aggregate count exists yet, and the count must never be labelled unique donors. | CWS Finance/IT approval is recorded and an approved pre-aggregated monthly transaction count is validated. |

**Enforcement:** automated tests assert each deferred entry has no `value`, `displayValue`, `placeholderValue`, `sampleValue`, or `displayId` property and no key matching `/display|value/i`; the preview renders them only as a deferred table (DS-09).

---

## 7. Intended Dashboard Layout and Key Information Register

### 7.1 Panel arrangement of the first dashboard view

The first dashboard view (`FIRST_DASHBOARD_VIEW` — "First dashboard view — CWS Communications Analytics") presents, in order:

1. **Header and status strip** — product identity, `INTENDED DISPLAY PLAN`, `REPORTING MONTH · NOVEMBER 2026 (IST)`, `SYNTHETIC DATASET.`, `SIMULATED`.
2. **Key information register** — selected measures, intended chart or display, primary user, what it should help them understand, and data label (D1 and D2).
3. **Display D1 — Website Sessions panel** — monthly KPI card, source/refresh fact list, daily line chart, Who will use it, What it should help them understand, Why this display, What it must not imply, and the accessible 30-day data table.
4. **Display D2 — Email Open Rate panel** — featured percentage KPI card with demonstration formula and pending note, source/refresh fact list, campaign horizontal bar chart, Who will use it, What it should help them understand, Why this display, What it must not imply, accessible 5-campaign table, and the remaining-limitation callout.
5. **Deferred measures table** — the other five core metrics and supporting Watch Time, with reasons and revisit conditions, no numbers.
6. **Data safety rules** — all 12 rules DS-01 to DS-12 with enforcement notes.
7. **Footer disclaimers** — planning-preview status, synthetic/simulated labels, no cross-platform blending.

### 7.2 Key information register summary

| Display | Selected measure | Source | Intended chart or display | Primary user | What it should help them understand | Data label |
|---|---|---|---|---|---|---|
| **D1** | Website Sessions | Google Analytics 4 (GA4) · sessions | Monthly KPI summary card + daily trend line chart + accessible daily data table | CWS Media and Outreach team | How many website sessions were initiated on the CWS website during the calendar month — a single baseline for overall website traffic that the Media and Outreach team currently compiles by hand. | `SYNTHETIC DATASET.` |
| **D2** | Email Open Rate | Flodesk · percentage (%) | Featured percentage KPI card + campaign comparison horizontal bar chart + accessible campaign table | CWS Media and Outreach team | The share of delivered campaign emails opened by subscribers during the month, as a single percentage headline (shown with the pending-aggregation limitation). | `SIMULATED` |

### 7.3 Planning preview

The register and display specifications are rendered into a self-contained HTML planning preview at `coding/public/key-information-preview.html` (generated by `coding/build-preview.js`; 51,611 bytes; no server or external asset required). The preview includes both SVG charts with `role="img"` and aria-labels, zero-based axes, weekend markers on the line chart, value labels on each campaign bar, and accessible data tables containing the exact plotted values.

Real Chrome captures are stored in `docs/screenshots/`:

| Screenshot | Content |
|---|---|
| `01-key-information-preview.png` | Full-page intended display preview (1440 × 7140 px) |
| `02-selected-measures-summary.png` | Header, status strip, hero summary and key information register |
| `03-website-sessions-panel.png` | D1 Website Sessions KPI card, daily line chart, intended users, understanding, rationale, guardrails |
| `04-email-open-rate-panel.png` | D2 Email Open Rate KPI card, campaign horizontal bar chart, intended users, understanding, rationale, guardrails |
| `05-email-open-rate-table.png` | D2 accessible 5-campaign table with reported vs computed rates and MATCH result |
| `06-deferred-measures-and-safety-rules.png` | Deferred measures table and data safety rules DS-01 to DS-12 |

---

## 8. Dashboard and Data Safety Rules (DS-01 to DS-12)

This subtask carries the rubric **Dashboard and data safety (20)**. Twelve rules are recorded in `DATA_SAFETY_RULES`, each with a topic, rule statement, and enforcement note. Every selected display references the applicable rules through `safetyTags`.

| ID | Topic | Rule | Enforcement |
|---|---|---|---|
| **DS-01** | Aggregate-only data and personal-data exclusion | Every selected display uses aggregate records only: daily session counts for Website Sessions and campaign-level email aggregates for Email Open Rate. No donor or subscriber names, emails, phones, addresses, IDs, or individual recipient or transaction rows may be requested, stored, or displayed. | Task 2 validates date + sessions only; Task 3 enforces the exact 8-column aggregate contract and rejects any PII column or value for the whole file. |
| **DS-02** | No cross-platform totals or blending | Each measure is shown in its own panel with its own platform and unit. GA4 Website Sessions (count) and Flodesk Email Open Rate (percentage) are never summed, stacked, averaged together, or combined into a blended headline. | Display register has one platform per panel (D1 GA4, D2 Flodesk); the preview has no combined metric card and tests assert no cross-platform total. |
| **DS-03** | Source, refresh status and period visible on every display | Each display shows its source platform, collection mode (automatic source or manual CSV), refresh status and last refresh information, and the IST calendar-month reporting period. | Register source metadata per display; preview renders a source/refresh fact list on D1 and D2 plus the status strip. |
| **DS-04** | Honest data labels and live status | Website Sessions carries the `SYNTHETIC DATASET.` label and live status `LIVE GA4: PENDING AUTHORIZATION`. Email Open Rate carries the `SIMULATED` label and live status `LIVE FLODESK: NOT CONNECTED`. No display claims a live platform connection or CWS approval. | Labels are part of each data file and register entry; preview header and each panel repeat them. |
| **DS-05** | No invented official formula | Email Open Rate monthly headline uses the labelled demonstration weighted aggregation `SUM(unique_opens) / SUM(emails_delivered) * 100` pending CWS confirmation (Assumption A-04), with the simple-average transparency value (39.00%) disclosed and never hidden. | Register formulaStatus `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`; preview and report show pending note and simple-average comparison. |
| **DS-06** | Consistent IST calendar-month reporting period | Both panels use the same complete calendar month (November 2026, IST) and show period completeness. Partial months are not presented as complete, and missing days or campaigns are flagged instead of being filled with zero. | Preview data validation checks 30 of 30 November days and 5 November campaigns; missing-day handling is a display rule. |
| **DS-07** | Chart honesty: correct chart type, zero baseline, clear units | Use a single-series line chart with a zero-based y-axis for daily sessions and a horizontal bar chart with a zero-based 0–100% x-axis for campaign open rates. No pie/donut misapplication, no 3D, no truncated axes, no dual axes. | Chart specs in the register state chart type, axes, ordering, zeroBaseline and series; preview SVG uses the same scales. |
| **DS-08** | Accessible text alternative for every chart | Each chart is paired with an accessible data table containing the exact plotted values, so the information is readable without colour or hover. | Preview renders a 30-day daily table for D1 and a 5-campaign table for D2 beneath the charts; tests assert both tables exist. |
| **DS-09** | Deferred measures carry no placeholder numbers | The five other Version 1 core metrics and the supporting YouTube Watch Time measure appear only as a deferred list with reasons and revisit conditions; they are not shown on the first dashboard with fabricated, zero, or sample values. | `DEFERRED_MEASURES` entries contain no value fields; tests assert no deferred entry has a numeric value or display ID. |
| **DS-10** | Local prototype and credential safety | The dashboard prototype remains a local-only prototype with no exposed credentials, no external API call, and no claim of authentication or production readiness. No secret or token is placed in the register, preview, or data files. | Task 2 keeps GA4 credentials blank; Task 3 uses no Flodesk connection; this subtask adds no network calls and only local files. |
| **DS-11** | Definitions and interpretation notes visible | Each panel shows its definition in plain language and what it does not tell the reader (sessions are not users; open rate is directional and not proof of reading), plus any Needs confirmation from CWS note. | Register `whatItDoesNotTell` and definition per display; preview renders these notes in each panel. |
| **DS-12** | Planning preview is labelled as a plan | The Task 4 Subtask 1 preview is labelled `INTENDED DISPLAY PLAN` and is not presented as the finished dashboard. Its numbers come only from the labelled Task 2 synthetic and Task 3 simulated data snapshots. | Preview banner, hero copy, and footer state the planning status and data labels. |

**Safety verification:** tests confirm the exact 12 topics in order, the `DS-01` to `DS-12` identifiers, non-trivial rule and enforcement text, and key phrases covering no cross-platform summing, no donor/subscriber names, `SYNTHETIC DATASET.`, `SIMULATED`, Assumption A-04, missing days, and accessible data tables. Evidence section 9 confirms the two snapshot files contain only aggregate columns and no email-like or phone-like personal-data patterns; section 10 confirms the generated preview HTML contains no such patterns, no `TOTAL ACROSS PLATFORMS` / `ALL CHANNELS COMBINED` headline, and no unresolved `undefined` or `NaN` value.

---

## 9. Implementation, Preview, Tests, and Captured Evidence

### 9.1 Implementation files

| File | Purpose |
|---|---|
| `coding/dashboard-key-information.js` | Key information register: constants, data labels, selection criteria C-01 to C-05, `SELECTED_MEASURES` (D1, D2), `AGREED_MEASURES` (7 core + 1 supporting), `DEFERRED_MEASURES` (6), `DATA_SAFETY_RULES` (DS-01 to DS-12), and summary helpers |
| `coding/preview-data.js` | Zero-dependency CSV parser and loaders for the November 2026 snapshots with strict column, grain, label, and reconciliation checks; computes Website Sessions aggregates and Email Open Rate weighted/simple aggregations and campaign match flags |
| `coding/build-preview.js` | Generates `coding/public/key-information-preview.html` with the register table, D1 and D2 panels, inline SVG line and horizontal bar charts, accessible data tables, deferred table, and safety rules |
| `coding/data/website-sessions-2026-11-SYNTHETIC.csv` | 30 November 2026 daily rows filtered from the Task 2 synthetic GA4-style dataset; exact 5-column header; label `SYNTHETIC DATASET.` |
| `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` | 5 fictional November 2026 campaigns copied from the Task 3 simulated sample; exact 8-column aggregate contract; label `SIMULATED` |
| `coding/data/README.md` | Provenance, column contracts, verified figures, labels, and privacy notes for the snapshots |
| `coding/dashboard-key-information.test.js` | 17 automated `node:test` tests |
| `coding/run-key-information-evidence.js` | Repeatable evidence script printing sectioned PASS/FAIL checks |
| `coding/key-information-evidence.txt` | Captured evidence output — 21/21 key-information checks passed |
| `coding/package.json` | Scripts `build`, `test`, `evidence`, `verify`; no dependencies |
| `coding/README.md` | Coding-folder usage instructions |
| `README.md` (task folder) | Task 4 Subtask 1 folder guide, quick verification, and headline figures |

### 9.2 Data flow of the planning preview

```text
Task 2 synthetic GA4-style dataset (November 2026 rows)          Task 3 simulated Flodesk sample (5 campaigns, November 2026)
        |  filter 30 daily rows, SYNTHETIC DATASET.                       |  copy unchanged, SIMULATED
        v                                                                 v
coding/data/website-sessions-2026-11-SYNTHETIC.csv        coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv
        |                                                                 |
        +----------------------------+------------------------------------+
                                     v
                         coding/preview-data.js
             validates exact columns, grain, labels, ranges, reconciliation
             computes 16,381 sessions / 546.03 avg / peak 674 / low 358
             computes 39.82% weighted, 39.00% simple avg, 0.82 pp delta, 5/5 MATCH
                                     |
                                     v
                       coding/dashboard-key-information.js
             register: selected measures D1/D2, agreed + deferred sets,
             intended displays, users, understanding, DS-01 to DS-12
                                     |
                                     v
                         coding/build-preview.js
                 -> coding/public/key-information-preview.html
                 -> docs/screenshots/ (Chrome captures of the preview)
```

### 9.3 Automated test suite — 17 tests

`node --test dashboard-key-information.test.js` — **17/17 passed**:

1. Agreed Version 1 measure set matches Task 1: 7 core metrics plus supporting YouTube Watch Time.
2. First dashboard selects exactly Website Sessions and Email Open Rate from the agreed set.
3. Every selected measure traces to the agreed metric definition and source map.
4. Every selected measure records a complete intended chart or display specification.
5. D1 intended display is a monthly KPI card plus a zero-based daily line chart.
6. D2 intended display is a featured percentage KPI card plus a campaign horizontal bar chart and table.
7. Every selected measure names intended users and what it should help them understand.
8. Every selected measure records interpretation guardrails in addition to the chart choice.
9. Deferred measures list the other 5 core metrics and supporting watch time with no placeholder numbers.
10. Data safety rules cover every required topic with an enforcement note.
11. Website Sessions snapshot is complete, valid, and labelled `SYNTHETIC DATASET.`
12. Email Open Rate snapshot is aggregate-only, valid, and labelled `SIMULATED`.
13. Preview model reports matching November 2026 headline figures for both displays.
14. Preview HTML contains both selected displays, intended charts, labels, users, deferred measures, and safety rules.
15. Preview HTML contains accessible data tables for both charts (30 daily rows, 5 campaign rows).
16. Preview HTML contains no personal-data patterns and no blended cross-platform headline (also no `undefined` or `NaN`).
17. Preview HTML file exists and matches the current build output.

### 9.4 Captured evidence — 21/21 checks passed

`node run-key-information-evidence.js > key-information-evidence.txt` prints ten sections and **21/21 key-information checks passed** (see Appendix A). The script checks the register counts, selection, traceability, chart specifications, users/understanding/guardrails, deferred entries without placeholders, all 12 safety rules, both November 2026 snapshots and their verified figures, privacy/aggregate-only compliance of the CSV files, the rendered preview HTML structure (both panels, two chart SVGs, 30 plotted daily values, 5 campaign bars and MATCH chips, accessible tables, labels, sources, live statuses, no personal-data patterns, no cross-platform total), and that the preview file on disk matches the freshly generated output.

### 9.5 Commands

```bash
cd coding
npm run verify
```

Equivalent steps:

```bash
node build-preview.js                                   # writes public/key-information-preview.html
node --test dashboard-key-information.test.js           # 17/17 tests pass
node run-key-information-evidence.js > key-information-evidence.txt   # 21/21 checks pass
```

---

## 10. Done-When Traceability

| Task / rubric expectation | Recorded artefact | Verification |
|---|---|---|
| Use the agreed metric definitions | `agreedDefinitionRef` on D1 (`M2 Task 1 Subtask 3 — Section 4.1`) and D2 (`Section 4.5`); `definition` text per display; preview "Definition" fact row | Test 3; evidence section 2 |
| Use the agreed source map | `sourceMapRef` on D1 (`M2 Task 1 Subtask 4 — Section 4.1`) and D2 (`Section 4.5`); `source.platform`, agreed route, implemented route, collection mode, refresh mode | Test 3; evidence section 2; preview source facts |
| Select the measures the first dashboard will show | `SELECTED_MEASURES` exactly two of seven core metrics; rationale and selection matrix in Section 3; deferred list for the rest | Test 2; evidence section 1; preview register and deferred table |
| Choose a clear chart or display for each | `intendedDisplay` combination, KPI card, chart title/type/grain/axes/series/ordering/value labels/zero baseline/text alternative, `whyThisDisplay`, and `avoid` for D1 and D2 | Tests 4–6; evidence section 3; preview charts and tables |
| Note who will use it | `intendedUsers` with role, usage, and what they do with it (D1: 3 roles; D2: 3 roles; primary user on both: CWS Media and Outreach team) | Test 7; evidence section 4; preview "Who will use it" |
| Note what it should help them understand | `whatItHelpsUnderstand` (3 statements each) and `whatItDoesNotTell` interpretation limits (3 for D1, 4 for D2) | Tests 7–8; evidence section 4; preview "What it should help them understand" and "What it must not imply" |
| Selected measures and intended displays are recorded | Register module + preview HTML + report (MD/DOCX) + screenshots + evidence file + READMEs | Test 17 (file matches build); evidence final checks |
| Dashboard and data safety (rubric 20) | DS-01 to DS-12 with enforcement; visible labels/live status/source/refresh/period; aggregate-only snapshots; no personal-data patterns; no blended cross-platform total; no invented formula; deferred no placeholders; accessible tables; planning preview labelling | Tests 9–12, 15–16; evidence sections 6, 9, 10; preview screenshots 03–06 |

---

## 11. Remaining Limitations and Next Steps

### 11.1 Recorded limitations

| Area | Limitation |
|---|---|
| Planning preview status | The preview is an `INTENDED DISPLAY PLAN` rendered from static November 2026 snapshots; it is not wired to the Task 2 Express/PostgreSQL route or the Task 3 manual import store. Building the live dashboard view is the next Task 4 subtask. |
| Website Sessions data | Values are synthetic (`SYNTHETIC DATASET.`), generated by a local GA4-style test source; live GA4 access is `PENDING AUTHORIZATION` and the GA4 property time zone is pending CWS confirmation. |
| Email Open Rate data | Values are fictional (`SIMULATED`); live Flodesk is `NOT CONNECTED`; the manual CSV refresh uses a local in-memory store in Task 3. |
| Email Open Rate aggregation | The 39.82% monthly headline is a demonstration weighted aggregation (`DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`, Assumption A-04); the official monthly method is not yet confirmed by CWS and a simple average of campaign rates would be 39.00% (0.82 pp difference). |
| Open rate meaning | Directional engagement indicator only; mail-client image pre-loading can inflate opens; not proof of reading and not subscriber-level behaviour. |
| Reporting period | Only November 2026 is available for both selected measures; month-over-month comparisons wait for a second complete validated month. |
| Deferred measures | Five core metrics and supporting YouTube Watch Time remain deferred pending CWS access/approval and implemented routes; no numbers are shown. |
| Snapshot copies | The two CSVs in `coding/data/` are static November 2026 slices copied from Task 2 and Task 3 sources; they do not replace those stores' refresh workflows. |
| Local prototype | No authentication, no production hosting, no external API calls, no credentials stored. |

### 11.2 Next steps in Task 4

1. Build the first dashboard view in the next Task 4 subtask using this register as the source of truth for selected measures, chart choices, users, understanding, and safety rules.
2. Connect D1 to the validated Task 2 Website Sessions aggregate and D2 to the Task 3 manual import store (keeping the `SYNTHETIC DATASET.` / `SIMULATED` labels, live statuses, and refresh metadata visible).
3. Preserve zero-based axes, accessible data tables, no cross-platform blending, and the Assumption A-04 pending note in the built view.
4. Revisit deferred measures only as their CWS confirmations and validated aggregates arrive; add them to the dashboard as new panels, never as placeholders.

---

## 12. Conclusion

This Subtask 1 deliverable records the first dashboard's key information from the agreed Task 1 definitions and source map. Two of the seven agreed Version 1 core metrics — **Website Sessions (D1, GA4)** and **Email Open Rate (D2, Flodesk)** — are selected because they are the only measures with an implemented, tested collection route and a validated November 2026 aggregate. Each has a clear, defensible display: a monthly KPI card with a zero-based daily line chart and accessible daily table for Website Sessions, and a featured percentage KPI card with a send-date-ordered campaign horizontal bar chart and accessible campaign table for Email Open Rate. Both displays record who will use them, what they should help those users understand, and what they must not imply. The remaining five core metrics and supporting YouTube Watch Time are explicitly deferred with reasons and revisit conditions and carry no placeholder numbers. Twelve data safety rules (DS-01 to DS-12), verified labels, sources, live statuses, and an aggregate-only private dataset boundary keep the plan honest and safe for CWS.

---

## 13. References

| Reference | Location |
|---|---|
| Task 1 Subtask 2 — Select the Version 1 metrics | `M2/TASK_1/` deliverable |
| Task 1 Subtask 3 — Define the metrics (Sections 4.1, 4.5, 6.1) | `M2/TASK_1/` deliverable |
| Task 1 Subtask 4 — Map the sources (Sections 4.1, 4.5) | `M2/TASK_1/` deliverable |
| Task 2 — Automatic source (synthetic GA4-style Website Sessions route and dataset) | `M2/TASK_2/Task-2-Automatic-Source/` |
| Task 3 — Manual import (Flodesk Email Open Rate validator, sample, store, and dashboard verification, Assumptions A-04 and A-05) | `M2/TASK_3/Task-3-Manual-Import/` |
| Key information register, loaders, preview builder, tests | `M2/TASK_4/Task-4-Dashboard-View/coding/` |
| Generated planning preview | `M2/TASK_4/Task-4-Dashboard-View/coding/public/key-information-preview.html` |
| Captured evidence | `M2/TASK_4/Task-4-Dashboard-View/coding/key-information-evidence.txt` |
| Screenshots | `M2/TASK_4/Task-4-Dashboard-View/docs/screenshots/` |

---

## 14. Appendix A — Captured Evidence Output

Captured by `node run-key-information-evidence.js > key-information-evidence.txt` on 19 December 2026 (Node v24.16.0):

```text
Task 4 Subtask 1 — dashboard key information evidence
Captured at: 2026-12-19T14:02:49.580Z
Node version: v24.16.0
Task reference: TS2556 · Milestone 2 · Task 4: Build the dashboard view · Subtask 1: Choose the dashboard's key information
Rubric: Dashboard and data safety (20)
Reporting month: 2026-11 (November 2026), Standard calendar month in IST
Preview: planning record only — labelled SYNTHETIC DATASET. / SIMULATED data; no live platform claim

1. Agreed metric set and first-dashboard selection
   Agreed Version 1 core metrics: 7; supporting measures: 1
   Selected for first dashboard: 2 — D1 Website Sessions (Google Analytics 4 (GA4)); D2 Email Open Rate (Flodesk)
   Deferred: 6 — Organic Search Clicks; Instagram Reach; YouTube Video Views; YouTube Watch Time (hours); Total Donation Amount (Aggregate); Successful Donation Count (Aggregate)
PASS  Agreed Version 1 metric set has 7 core metrics (Task 1 Subtask 2) and 1 supporting measure
PASS  First dashboard selects exactly 2 measures: Website Sessions (D1) and Email Open Rate (D2)

2. Traceability to agreed metric definitions and source map
   D1 Website Sessions — definition: M2 Task 1 Subtask 3 — Section 4.1 Website Sessions
   D1 Website Sessions — source map: M2 Task 1 Subtask 4 — Section 4.1 Website Sessions (GA4)
   D1 Website Sessions — unit: sessions · reporting period: 2026-11 · Standard calendar month in IST
PASS  D1 traces to the agreed Task 1 definition and source map
   D2 Email Open Rate — definition: M2 Task 1 Subtask 3 — Section 4.5 Email Open Rate
   D2 Email Open Rate — source map: M2 Task 1 Subtask 4 — Section 4.5 Email Open Rate (Flodesk)
   D2 Email Open Rate — unit: percentage (%) · reporting period: 2026-11 · Calendar month in IST covering campaigns sent within the month
PASS  D2 traces to the agreed Task 1 definition and source map

3. Intended chart or display for each selected measure
   D1 Website Sessions: Monthly KPI summary card + daily trend line chart + accessible daily data table
       Chart: Website Sessions by day — November 2026 · One point per reporting date (day) in November 2026 — 30 points
       Axes: x = Reporting date 2026-11-01 to 2026-11-30 (day of month tick labels at 1, 7, 14, 21, 28, 30); y = Website Sessions (count), linear scale starting at 0
       Text alternative: Daily data table (reporting date and sessions) shown with the chart
PASS  D1 intended display recorded: monthly KPI summary card + daily trend line chart + accessible daily table
   D2 Email Open Rate: Featured percentage KPI card + campaign comparison horizontal bar chart + accessible campaign table
       Chart: Email Open Rate by campaign — November 2026 · One bar per campaign sent in November 2026 — 5 campaigns
       Axes: x = Open rate percentage, linear scale 0–100% starting at 0; y = Campaign name, ordered by send date ascending (2026-11-04 to 2026-11-28)
       Formula status: DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION
       Text alternative: Campaign table with campaign, send date, emails delivered, unique opens, reported rate, computed rate and match result
PASS  D2 intended display recorded: featured percentage KPI card + campaign horizontal bar chart + accessible table

4. Intended users and what each display should help them understand
   D1 Website Sessions users:
       - CWS Media and Outreach team (Primary — day-to-day monthly reporting user): Reviews the monthly website traffic baseline and checks whether outreach activity or media coverage coincided with traffic changes.
       - CWS Media Lead (Reviewer — verifies the monthly figure): Spot-checks the displayed monthly total against the native GA4 summary once live access and the report are confirmed.
       - CWS leadership (Secondary — occasional headline reader): Reads the monthly traffic total as one separate channel headline; never combined with other platform totals.
   D1 Website Sessions understanding:
       - How many website sessions were initiated on the CWS website during the calendar month — a single baseline for overall website traffic that the Media and Outreach team currently compiles by hand.
       - Whether visitor activity was steady, rising or falling across the days of the month, including weekend dips and mid-month peaks that may line up with a campaign, newsletter or media mention.
       - How the latest complete month compares with the previous complete month at headline level once a second validated month exists.
   D1 Website Sessions guardrails: 3 interpretation limits, 5 chart avoid rules
PASS  D1 records intended users, what it should help them understand, and interpretation guardrails
   D2 Email Open Rate users:
       - CWS Media and Outreach team (Primary — day-to-day monthly reporting user): Reviews newsletter engagement across the month and compares campaigns to adjust subject lines, timing and cadence ahead of fundraising appeals.
       - CWS Media & Outreach Operator (Primary operator and maintainer): Uploads the monthly Flodesk campaign CSV through the manual upload route and confirms reporting month, source and SIMULATED / approved data label.
       - CWS Media Lead (Reviewer — verifies the monthly figure and campaign rows): Spot-checks the displayed monthly figure and campaign rates against the Flodesk campaign dashboard or export once real access is approved.
   D2 Email Open Rate understanding:
       - The share of delivered campaign emails opened by subscribers during the month, as a single percentage headline (shown with the pending-aggregation limitation).
       - Which email campaigns in the month earned higher or lower open rates — for example comparing the Giving Tuesday Reminder with the Volunteer Callout — so the team can see what subject lines, send dates or formats landed better.
       - Whether open-rate engagement is moving up or down across months once multiple validated months are imported.
   D2 Email Open Rate guardrails: 4 interpretation limits, 5 chart avoid rules
PASS  D2 records intended users, what it should help them understand, and interpretation guardrails

5. Deferred agreed measures (no placeholder numbers)
   - Organic Search Clicks (Google Search Console (GSC)) — deferred: The agreed GSC Search Analytics API / Performance CSV route is proposed only: CWS property access and property type are unconfirmed and no Milestone 2 collection route or validated monthly clicks aggregate exists yet.
   - Instagram Reach (Instagram) — deferred: Monthly unique reach must be an account-level figure and never a sum of post-level reach; CWS account type (Professional account and Facebook Page link) is unconfirmed and no collection route or validated reach value exists yet.
   - YouTube Video Views (YouTube) — deferred: Channel ownership and OAuth authorization are unconfirmed and no collection route or validated monthly views total exists yet.
   - YouTube Watch Time (hours) (YouTube) [supporting] — deferred: Supporting measure only (not an eighth core metric); it depends on the same unconfirmed YouTube channel access and reliable field availability as YouTube Video Views.
   - Total Donation Amount (Aggregate) (Razorpay) — deferred: Mandatory CWS Finance/IT read-only approval and the accounting rules (gross vs net of fees, refunds, captured vs settled status) are unconfirmed; no collection route or approved aggregate total exists yet.
   - Successful Donation Count (Aggregate) (Razorpay) — deferred: Same Razorpay Finance/IT approval and transaction-status rules as Total Donation Amount are unconfirmed; no collection route or approved aggregate count exists yet, and the count must never be labelled unique donors.
PASS  Deferred measures recorded: 5 core metrics + YouTube Watch Time (supporting) with reasons and revisit conditions; no placeholders

6. Data safety rules for every display
   DS-01 Aggregate-only data and personal-data exclusion
   DS-02 No cross-platform totals or blending
   DS-03 Source, refresh status and period visible on every display
   DS-04 Honest data labels and live status
   DS-05 No invented official formula
   DS-06 Consistent IST calendar-month reporting period
   DS-07 Chart honesty: correct chart type, zero baseline, clear units
   DS-08 Accessible text alternative for every chart
   DS-09 Deferred measures carry no placeholder numbers
   DS-10 Local prototype and credential safety
   DS-11 Definitions and interpretation notes visible
   DS-12 Planning preview is labelled as a plan
PASS  Data safety rules DS-01 to DS-12 recorded with enforcement notes

7. November 2026 Website Sessions snapshot (Task 2 source)
   File: coding/data/website-sessions-2026-11-SYNTHETIC.csv
   Label: SYNTHETIC DATASET. · Source: synthetic_ga4 · Live GA4: LIVE GA4: PENDING AUTHORIZATION
   Completeness: 30 of 30 days reported — complete calendar month (30/30)
   Total sessions: 16,381 · Average/day: 546.03
   Peak: 674 on 2026-11-25 · Low: 358 on 2026-11-08
   Weekday average: 593.62 · Weekend average: 435
   Dataset generated_at: 2026-12-13T00:00:00.000Z
PASS  Website Sessions snapshot validated: 30/30 November days, 16,381 total sessions, SYNTHETIC DATASET. label
PASS  Website Sessions daily range verified: low 358 (2026-11-08), peak 674 (2026-11-25), average 546.03

8. November 2026 Email Open Rate snapshot (Task 3 sample)
   File: coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv
   Label: SIMULATED · Source: Flodesk · Live Flodesk: LIVE FLODESK: NOT CONNECTED
   Campaigns: 5 · Emails delivered: 20,450 · Unique opens: 8,143
   Demonstration weighted open rate: 39.82% = 8143 / 20450 × 100 (DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION)
   Simple average of reported campaign rates: 39.00% (difference 0.82 pp)
       SIM-2026-11-01 · 2026-11-04 · delivered=4200 · opens=1680 · reported=40.00% · computed=40.00% · diff=0 pp · MATCH
       SIM-2026-11-02 · 2026-11-11 · delivered=3900 · opens=1404 · reported=36.00% · computed=36.00% · diff=0 pp · MATCH
       SIM-2026-11-03 · 2026-11-18 · delivered=4500 · opens=1935 · reported=43.00% · computed=43.00% · diff=0 pp · MATCH
       SIM-2026-11-04 · 2026-11-24 · delivered=5100 · opens=2244 · reported=44.00% · computed=44.00% · diff=0 pp · MATCH
       SIM-2026-11-05 · 2026-11-28 · delivered=2750 · opens=880 · reported=32.00% · computed=32.00% · diff=0 pp · MATCH
PASS  Email Open Rate snapshot validated: 5 campaigns, 20,450 delivered, 8,143 unique opens, SIMULATED label, live NOT CONNECTED
PASS  Email Open Rate headline recorded as demonstration aggregation 39.82% vs simple average 39.00% (pending CWS, A-04)
PASS  All 5 campaign rows match reported input within ±0.5 pp tolerance (0.00 pp each)

9. Privacy and aggregate-only check on snapshots
PASS  Snapshot files contain only aggregate fields and no personal-data patterns

10. Intended dashboards preview HTML
   Preview HTML: coding/public/key-information-preview.html (51611 bytes)
   Preview panels: D1 Website Sessions panel (KPI card + SVG line chart + 30-day table); D2 Email Open Rate panel (KPI card + SVG bar chart + 5-campaign table)
PASS  Preview HTML renders both selected displays, chart SVGs, labels, sources, refresh status, accessible tables, deferred list, and safety rules
PASS  Preview HTML contains 30 plotted daily values and 5 campaign bars with accessible table rows
PASS  Preview HTML contains no personal-data patterns and no blended cross-platform total
PASS  Preview HTML contains no unresolved placeholder values (no undefined or NaN)
PASS  Preview HTML file on disk matches the current generated output

Summary: 21/21 key-information checks passed.
```

The captured file `coding/key-information-evidence.txt` is authoritative; the appendix reproduces its content of 19 December 2026.

---

## 15. Appendix B — November 2026 Snapshot Verification

### B.1 Website Sessions — November 2026 daily values (synthetic, `SYNTHETIC DATASET.`)

| Date | Sessions | Date | Sessions | Date | Sessions |
|---|---|---|---|---|---|
| 2026-11-01 | 385 | 2026-11-11 | 502 | 2026-11-21 | 564 |
| 2026-11-02 | 574 | 2026-11-12 | 613 | 2026-11-22 | 447 |
| 2026-11-03 | 587 | 2026-11-13 | 597 | 2026-11-23 | 673 |
| 2026-11-04 | 604 | 2026-11-14 | 379 | 2026-11-24 | 621 |
| 2026-11-05 | 539 | 2026-11-15 | 419 | 2026-11-25 | 674 |
| 2026-11-06 | 567 | 2026-11-16 | 577 | 2026-11-26 | 610 |
| 2026-11-07 | 430 | 2026-11-17 | 600 | 2026-11-27 | 614 |
| 2026-11-08 | 358 | 2026-11-18 | 593 | 2026-11-28 | 475 |
| 2026-11-09 | 546 | 2026-11-19 | 586 | 2026-11-29 | 458 |
| 2026-11-10 | 533 | 2026-11-20 | 615 | 2026-11-30 | 641 |

Sum = **16,381** sessions across 30 days; average 546.03/day; weekday average 593.62; weekend average 435; peak 674 on 2026-11-25; low 358 on 2026-11-08. Values are reproducible from `coding/data/website-sessions-2026-11-SYNTHETIC.csv` and are rendered in full in the preview's accessible daily table.

### B.2 Snapshot contract and label checks

| Check | Website Sessions snapshot | Email Open Rate snapshot |
|---|---|---|
| File | `coding/data/website-sessions-2026-11-SYNTHETIC.csv` | `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` |
| Exact header | `reporting_date,sessions,source,generated_at,data_label` | `campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label` |
| Rows | 30 daily rows, 2026-11-01 to 2026-11-30, no duplicates or gaps | 5 campaign rows, send dates 2026-11-04 to 2026-11-28 |
| Label on every row | `SYNTHETIC DATASET.` | `SIMULATED` |
| Source field | `synthetic_ga4` | Flodesk (manual import, Task 3) |
| Live status | `PENDING_AUTHORIZATION` — `LIVE GA4: PENDING AUTHORIZATION` | `NOT_CONNECTED` — `LIVE FLODESK: NOT CONNECTED` |
| Personal-data patterns | None | None |
| Validation behaviour | Rejects wrong columns, row count ≠ 30, invalid/duplicate/out-of-month dates, non-integer or negative sessions, wrong label/source, invalid timestamp | Rejects wrong columns (aggregate-only contract), wrong month, invalid/out-of-month send date, wrong label, duplicate campaign ID, non-integer or non-positive delivered, opens > delivered, reported rate outside 0–100, reported vs computed difference > 0.5 pp |

---

*Prepared by Hexaverse, Atria Institute of Technology, for the Centre for Wildlife Studies — Milestone 2, Task 4, Subtask 1 (TS2556).*
