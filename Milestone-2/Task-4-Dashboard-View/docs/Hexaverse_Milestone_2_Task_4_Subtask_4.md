# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 4: Build the Dashboard View

# Check and Protect Sensitive Data

**Milestone 2 — Task 4 — Subtask 4**

**Every Displayed Chart and Table Reviewed · Aggregate Measures Only · Donor Personal Data Not Displayed · No Donor Records Used or Uploaded as Evidence**

**Document version 1.0 · 20 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 4 — Build the Dashboard View |
| Subtask | Subtask 4 — Check and protect sensitive data |
| Task reference / rubric | TS2559 · Dashboard and data safety (20) |
| Base screen task reference | TS2557 — Task 4 Subtask 2 working dashboard screen |
| Source/refresh task reference | TS2558 — Task 4 Subtask 3 source and refresh labels |
| Dashboard assignee | CHIRANTH P |
| Document version | 1.0 |
| Date | 20 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Task 4 Subtask 1 key-information register; Task 4 Subtask 2 working dashboard screen; Task 4 Subtask 3 source/refresh labels; labelled November 2026 snapshots in `coding/data/`; generated `coding/public/dashboard.html` and `coding/public/dashboard-data.json` |
| Reporting month | 2026-11 (November 2026), standard calendar month in IST |
| Measures displayed | **D1 Website Sessions** (Google Analytics 4, automatic synthetic route) and **D2 Email Open Rate** (Flodesk, manual CSV import) |
| Data labels | D1: `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` · D2: `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |
| Working screen artefact | `coding/public/dashboard.html` (67,867 bytes) + `coding/public/dashboard-data.json` (11,428 bytes); served by `coding/dashboard-server.js` at `http://127.0.0.1:4200/dashboard` |
| Primary evidence | `coding/data-safety-evidence.txt` (**15/15** checks passed); **39/39** automated tests (17 key-information + 4 source/refresh + 10 dashboard server + 8 data safety); **21/21** key-information and **18/18** dashboard checks still pass; Chrome screenshots `docs/screenshots/19–21` |
| Result | Every displayed chart and table was checked. Only aggregate measures are displayed; **donor personal data is not displayed**; **no donor records are used or uploaded as evidence**. A visible TS2559 confirmation panel, API metadata, tests, and captured evidence document the review |

> **WORKING DASHBOARD SCREEN — LABELLED SYNTHETIC / SIMULATED DATA ONLY.** This deliverable is the Task 4 Subtask 4 sensitive-data review of the working dashboard screen. It renders only the labelled Task 2 synthetic GA4-style Website Sessions dataset/output (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the labelled Task 3 simulated Flodesk campaign sample/output (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection, credential, or CWS approval is used or claimed. No figure is invented. The Email Open Rate headline 39.82% remains a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04). No donor record, subscriber record, or personal-data file is included or uploaded as evidence.

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Done-When Requirement
3. Scope, Review Method, and Sensitive-Data Rules
4. Charts and Displays Reviewed
5. Aggregate Data Contracts and Privacy Protections
6. Visible Dashboard Confirmation and API Provenance
7. Checks Performed and Results
8. Automated Tests and Repeatable Evidence
9. Changes Made in This Subtask
10. Done-When Traceability
11. Remaining Limitations and Boundaries
12. Maintenance and Next Steps
13. Conclusion
14. References
15. Appendix A — Per-Chart Review Matrix
16. Appendix B — Captured Sensitive-Data Evidence Output (15/15)
17. Appendix C — Reproduce and Inspect Commands

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes. Task 4 assembles the first dashboard view and verifies that it can be shown safely:

| Task 4 deliverable | Output used or extended by this subtask |
|---|---|
| **Subtask 1 — Choose the dashboard's key information (TS2556)** | Selected **D1 Website Sessions** and **D2 Email Open Rate**; recorded display specifications, users, interpretation guardrails, deferred measures, and data safety rules DS-01 to DS-12 in `coding/dashboard-key-information.js` |
| **Subtask 2 — Build the dashboard screen (TS2557)** | Built the working screen connected to the Task 2 automatic refresh API and Task 3 manual import API, with labelled fallbacks and visible reasons when an output is not ready |
| **Subtask 3 — Show data source and refresh type (TS2558)** | Added `Refresh type: Automatic` / `Refresh type: Manual` labels beside each measure title, visible source/refresh strips, and last refreshed/uploaded provenance |
| **Subtask 4 — Check and protect sensitive data (TS2559)** | Reviewed every displayed chart and table, confirmed aggregate-only data and absence of donor personal data, added visible confirmation and API metadata, and recorded the review, changes, tests, and evidence |

The two displayed measures, their figures, labels, refresh types, fallback rules, and data safety rules are unchanged. Subtask 4 adds a documented security and privacy check, not new data or new chart values.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Displayed measures / charts reviewed | **2** — D1 Website Sessions (KPI card, daily line chart, 30-row table) and D2 Email Open Rate (KPI card, campaign bar chart, 5-campaign table) |
| Other displayed measures | **0** — the 5 remaining core metrics and supporting YouTube Watch Time are deferred with no placeholder numbers |
| Aggregate CSV inputs reviewed | **2** — D1 30 daily rows × 5 aggregate columns; D2 5 campaign rows × 8 aggregate columns |
| Forbidden donor/subscriber personal-data fields found | **0** in both CSV inputs and in the saved dashboard JSON |
| Email-like or phone-like value patterns found | **0** in both CSV inputs, the rendered HTML screen, and the saved JSON output |
| Visible sensitive-data confirmation | `DONOR PERSONAL DATA: NOT DISPLAYED` · `AGGREGATE MEASURES ONLY` · `NO DONOR RECORDS UPLOADED AS EVIDENCE` · exact done-when sentence |
| Dashboard server task provenance | `X-ASIP-Data-Safety-Task: TS2559`; `dataSafetyTaskRef: "TS2559"` in `/api`, `/api/health`, and `/api/dashboard` |
| Automated tests | **39/39** — 17 key-information + 4 source/refresh + 10 dashboard server + 8 data safety |
| Sensitive-data evidence | **15/15** checks passed — `coding/data-safety-evidence.txt` |
| Earlier evidence still passing | **21/21** key-information checks; **18/18** dashboard checks; optional **7/7** live integration evidence not rerun for this subtask |
| Browser screenshots | **3** new real Chrome captures (`docs/screenshots/19–21`) |
| Donor records used or uploaded as evidence | **NO** |

---

## 2. Subtask Objective and Done-When Requirement

### 2.1 Requirement

> **Check and protect sensitive data.**
>
> Review the dashboard and the data used in its charts. Keep donor personal data out of every chart and use aggregate measures. Record what you checked and any changes made; do not upload donor records as evidence.
>
> **Done when:** The team has checked every chart and confirmed that donor personal data is not displayed.
>
> **Rubric:** Dashboard and data safety (20).

### 2.2 Done-when checklist

| Requirement | Where satisfied | Evidence |
|---|---|---|
| Review the dashboard and the data used in its charts | Sections 3–4 and 7; `coding/dashboard-data-safety.js` inspects both aggregate CSV inputs, the rendered HTML screen, and the saved dashboard JSON; all 2 displayed charts reviewed | 15/15 sensitive-data checks; Section 4 tables; Appendix A |
| Keep donor personal data out of every chart | Section 4 and 5; only aggregate columns and aggregate JSON fields are exposed for D1 and D2; no donor/subscriber/recipient/contact/email/phone/address/identifier fields exist in either input | `coding/data-safety-evidence.txt` checks DS-AUDIT-01 to DS-AUDIT-09, DS-AUDIT-15 |
| Use aggregate measures | D1 = 30 daily website-session totals (16,381 sessions); D2 = 5 campaign-level email aggregates (20,450 delivered, 8,143 unique opens, 39.82% demonstration weighted rate); no individual-level, per-person, or transaction rows | Exact column contracts and JSON key checks; evidence DS-AUDIT-04 and DS-AUDIT-08 |
| Record what was checked | Sections 3, 4, 7, Appendix A, and `coding/data-safety-evidence.txt`; chart-by-chart input columns, scan results, and checks recorded | `DATA_SAFETY_EVIDENCE.md`; report sections 4 and 7 |
| Record any changes made | Section 9 and visible screen panel "Changes made in this check"; new audit module, visible panel/badge, API metadata, tests, evidence script, screenshots, report | `coding/dashboard-data-safety.js`, `coding/build-dashboard.js`, `coding/dashboard-server.js`, test file, evidence script |
| Do not upload donor records as evidence | Section 3.3, 5.4, and 9; evidence contains only aggregate CSVs, generated dashboard outputs, and check summaries; negative-control probes are in memory only and never persisted; no donor records are created or referenced | Evidence DS-AUDIT-10 to DS-AUDIT-12; `coding/data-safety-evidence.txt`; `DATA_SAFETY_EVIDENCE.md` |
| Confirm donor personal data is not displayed | Visible confirmation panel `DONOR PERSONAL DATA: NOT DISPLAYED` and exact sentence "The team has checked every chart and confirmed that donor personal data is not displayed." on the working screen, in the saved JSON, and in evidence; screenshots 19–20 | Evidence DS-AUDIT-09, DS-AUDIT-14, DS-AUDIT-15; screenshots 19–20; test assertions |
| Dashboard and data safety rubric preserved | Labels `SYNTHETIC DATASET.` / `SIMULATED`, live statuses, A-04 caveat, no cross-platform totals, 12 safety rules DS-01 to DS-12, accessible tables, and zero-baseline charts remain intact | Tests and evidence DS-AUDIT-13; all earlier 21/21 + 18/18 evidence checks still pass |

---

## 3. Scope, Review Method, and Sensitive-Data Rules

### 3.1 Scope of the review

**In scope**

- The working dashboard screen generated by `coding/build-dashboard.js` and saved at `coding/public/dashboard.html`.
- The saved dashboard data output `coding/public/dashboard-data.json` and live `GET /api/dashboard` shape from `coding/dashboard-connectors.js`.
- The two chart input snapshots in `coding/data/`:
  - `website-sessions-2026-11-SYNTHETIC.csv` (D1 Website Sessions).
  - `flodesk-email-open-rate-2026-11-SIMULATED.csv` (D2 Email Open Rate).
- All displayed charts, KPI cards, and accessible tables derived from those inputs.
- The visible safety section and the server/API metadata that exposes the sensitive-data task reference.

**Out of scope**

- Live GA4 or Flodesk accounts, credentials, or CWS production data — no such access exists in this task.
- Individual donor, subscriber, recipient, payment, or transaction records — no such records are stored, requested, or used.
- The five deferred core measures and supporting YouTube Watch Time — they are not displayed and carry no placeholder values.
- Legal certification or a formal privacy audit — this is a project-level sensitive-data check for the working dashboard screen.

### 3.2 Review method

The review followed eight repeatable steps, implemented in `coding/dashboard-data-safety.js`:

1. **Enumerate displayed charts and tables.** Confirmed the screen contains exactly two SVG charts — D1 daily line chart and D2 horizontal bar chart — plus their KPI cards and accessible tables. No deferred measure has a chart, value, or placeholder.
2. **Verify exact aggregate CSV contracts.** Parsed both CSV snapshots and compared headers against the contracts in `coding/preview-data.js`: D1 requires exactly 5 columns with 30 November daily rows; D2 requires exactly 8 columns with 5 campaign rows.
3. **Check field names against forbidden personal-data categories.** Field-name patterns reject donor, subscriber, recipient, email/e-mail, phone, mobile, contact, first/last/full name, surname, address, pincode, postal, Aadhaar, PAN/tax ID, payment ID, transaction ID, customer ID, user ID, contact ID, and member ID fields.
4. **Scan values for personal-data-like patterns.** Scanned every CSV header and cell, the rendered HTML, and the serialized JSON for email-like and phone-like patterns; recorded only hit counts, never matched values.
5. **Verify aggregate-only JSON fields.** Confirmed each D1 series row exposes only `date`, `day`, `sessions`, `isWeekend`; each D2 campaign row exposes only `campaignId`, `campaignName`, `sendDate`, `reportingMonth`, `emailsDelivered`, `uniqueOpens`, `reportedOpenRatePct`, `reportedDisplay`, `computedOpenRatePct`, `computedDisplay`, `differencePctPoints`, `matchesInput`, `dataLabel`.
6. **Run in-memory negative controls.** Fed forbidden column names and runtime-constructed email-shaped and phone-shaped probe values to the detectors to prove they would be rejected if present. The probes exist only in memory; none is written to a file, printed in evidence, or uploaded.
7. **Confirm visible protection and provenance.** Verified the rendered screen includes the TS2559 panel, the three badges, the done-when confirmation, labels, live statuses, A-04 caveat, and DS-01 to DS-12, and that `dataSafetyTaskRef` / `X-ASIP-Data-Safety-Task` are present.
8. **Capture and preserve evidence.** `coding/run-data-safety-evidence.js` records the chart inputs, scan counts, 15 check results, and confirmation in `coding/data-safety-evidence.txt`; real Chrome screenshots `19–21` capture the visible panel and safety section.

### 3.3 What counts as sensitive donor personal data

| Category | Examples of fields checked for | Found on dashboard? |
|---|---|---|
| Direct identifiers | Donor/subscriber/recipient name, email address, phone/mobile number, postal address, pincode | **No** |
| Government / tax identifiers | Aadhaar number, PAN/tax ID | **No** |
| Payment / transaction identifiers | Payment ID, transaction ID, customer ID, member ID, contact ID, user ID | **No** |
| Individual-level giving or email behaviour | Per-donor donation amount, per-donor donation count, per-subscriber open/click history | **No** — only aggregate session totals and campaign-level delivered/unique-open counts |
| Free-text personal data | Donor notes, messages, or names inside campaign labels | **No** — D2 campaign names are fictional `[SIMULATED]` labels |

### 3.4 Evidence boundary

- Evidence files contain only aggregate snapshots, generated dashboard HTML/JSON, and check summaries.
- No donor records are created, stored, copied, screenshotted, or uploaded.
- Negative-control probes are constructed at runtime in memory and are not echoed into output; the evidence records only that the detectors rejected/detected them.
- The dashboard itself displays only two aggregate measures and no donor-level records.

---

## 4. Charts and Displays Reviewed

### 4.1 D1 Website Sessions

| Review item | Detail |
|---|---|
| Display ID / measure | **D1 Website Sessions** |
| Chart / display checked | Monthly KPI summary card + single-series daily trend line chart (30 points, zero-based y-axis) + 30-row accessible daily table |
| Source platform | Google Analytics 4 (GA4) — labelled Task 2 synthetic GA4-style automatic test route |
| Input file | `coding/data/website-sessions-2026-11-SYNTHETIC.csv` |
| Rows reviewed | 30 daily rows for 2026-11-01 to 2026-11-30 (complete calendar month) |
| Exact columns | `reporting_date`, `sessions`, `source`, `generated_at`, `data_label` |
| Displayed values (aggregate) | **16,381** total sessions; average 546.03/day; peak 674 on 2026-11-25; low 358 on 2026-11-08; weekday average 593.62; weekend average 435 |
| JSON chart fields | `date`, `day`, `sessions`, `isWeekend` only |
| Personal-data finding | 0 donor/subscriber fields; 0 email-like hits; 0 phone-like hits; no individual-level records |
| Result | **PASS** — no donor personal data displayed; daily aggregate counts only |

### 4.2 D2 Email Open Rate

| Review item | Detail |
|---|---|
| Display ID / measure | **D2 Email Open Rate** |
| Chart / display checked | Featured percentage KPI card + campaign horizontal bar chart (5 campaigns ordered by send date, zero-based 0–100% x-axis) + accessible 5-campaign table |
| Source platform | Flodesk — labelled Task 3 simulated manual-upload campaign sample |
| Input file | `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` |
| Rows reviewed | 5 campaign rows (`SIM-2026-11-01` to `SIM-2026-11-05`) |
| Exact columns | `campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label` |
| Displayed values (aggregate) | **20,450** emails delivered; **8,143** unique opens; **39.82%** demonstration weighted open rate (`8,143 ÷ 20,450 × 100`, pending CWS confirmation, A-04); simple average of reported campaign rates 39.00% |
| Campaign names reviewed | Fictional labels such as `[SIMULATED] November Supporter Newsletter`; no subscriber or donor names |
| JSON chart fields | Aggregate campaign identifiers, dates, delivered count, unique opens, reported/computed rates, difference, match flag, data label |
| Personal-data finding | 0 donor/subscriber/recipient fields; 0 email-like hits; 0 phone-like hits; only campaign-level aggregates |
| Result | **PASS** — no donor personal data displayed; campaign aggregates only |

### 4.3 Measures with no chart or data

The other five core measures — Organic Search Clicks, Instagram Reach, YouTube Video Views, Total Donation Amount (Aggregate), Successful Donation Count (Aggregate) — and supporting YouTube Watch Time (hours) remain deferred. They appear only as a deferred-measures table with reasons and revisit conditions; no chart, zero, placeholder, or sample number is displayed for them. The sensitive-data review therefore covers exactly the two displayed charts.

---

## 5. Aggregate Data Contracts and Privacy Protections

### 5.1 D1 input contract

`coding/data/website-sessions-2026-11-SYNTHETIC.csv` — exactly 5 columns, 30 daily rows:

```text
reporting_date,sessions,source,generated_at,data_label
```

- `reporting_date` — IST calendar date in November 2026, one row per day.
- `sessions` — aggregate daily website session count (integer).
- `source` — synthetic GA4-style test source identifier.
- `generated_at` — snapshot generation timestamp.
- `data_label` — `SYNTHETIC DATASET.`

No user ID, session ID, IP address, device ID, donor ID, email address, or phone number is stored.

### 5.2 D2 input contract

`coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` — exactly 8 columns, 5 campaign rows:

```text
campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label
```

- `campaign_id` — fictional campaign identifier (`SIM-2026-11-01` to `SIM-2026-11-05`).
- `campaign_name` — fictional campaign label prefixed `[SIMULATED]`.
- `send_date` — campaign send date within November 2026.
- `reporting_month` — `2026-11`.
- `emails_delivered` — aggregate delivered count for the campaign.
- `unique_opens` — aggregate unique opens for the campaign.
- `reported_open_rate_pct` — reported campaign open rate percentage.
- `data_label` — `SIMULATED`.

No subscriber email address, subscriber name, recipient list, segment ID, individual open event, or individual click event is stored.

### 5.3 Protection rules applied

| Protection | Implementation |
|---|---|
| Aggregate-only input contracts | `preview-data.js` rejects any header deviation from the exact D1/D2 column lists before building chart data |
| Forbidden field-name detection | `dashboard-data-safety.js` rejects donor/subscriber/recipient/email/phone/address/identifier-style field names in CSV headers and JSON chart rows |
| Value-pattern scanning | Email-like and phone-like pattern scanners run across both CSV inputs, rendered HTML, and serialized JSON; evidence records hit counts only |
| Aggregate JSON allow-list | D1 series rows allow only four display fields; D2 campaign rows allow only aggregate campaign/rate fields |
| No donor evidence | Evidence stores only aggregate snapshots, generated outputs, and check summaries; negative controls are runtime-only and not persisted |
| Labels and statuses preserved | `SYNTHETIC DATASET.` / `SIMULATED`; `LIVE GA4: PENDING AUTHORIZATION` / `LIVE FLODESK: NOT CONNECTED`; A-04 caveat `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` |
| Existing DS rules preserved | DS-01 to DS-12 remain visible on the working screen and unchanged in `dashboard-key-information.js` |
| No cross-platform totals | D1 and D2 remain in separate panels with separate units; no combined metric or headline |
| Accessible alternatives | Both charts retain accessible tables containing only the same aggregate values |

### 5.4 Negative controls — no donor records

To show the checks are not vacuous, `runNegativeControls()` supplies runtime-only probes:

- Two forbidden header names assembled from string parts (`donor` + `_email`, `subscriber` + `_phone`) — both rejected by the field-name detector.
- An email-shaped probe assembled at runtime from parts — detected by the email-pattern detector.
- A phone-shaped probe assembled at runtime from repeated digits — detected by the phone-pattern detector.

The probe values are never written to disk, never printed in evidence, and never uploaded. The evidence records only boolean detector results and `persisted: false`.

---

## 6. Visible Dashboard Confirmation and API Provenance

### 6.1 Visible screen changes

The working dashboard screen now includes, inside the **Dashboard and data safety** section and as a top-bar pill:

- A dedicated panel headed **Sensitive data check · TS2559** and **Donor personal data check — every displayed chart reviewed**.
- Three badges: `DONOR PERSONAL DATA: NOT DISPLAYED`, `AGGREGATE MEASURES ONLY`, `NO DONOR RECORDS UPLOADED AS EVIDENCE`.
- The visible confirmation sentence: **"The team has checked every chart and confirmed that donor personal data is not displayed."**
- A per-chart review table showing D1 and D2 chart type, aggregate data reviewed (including input file and exact columns), and `PASS` result.
- Lists of sensitive-data protections applied and changes made in this check.
- A top-bar pill `DONOR PERSONAL DATA: NOT DISPLAYED`.
- Footer task refs `TS2557`, `TS2558`, and `TS2559`.

The existing D1/D2 panels, charts, tables, source/refresh strips, `Refresh type: Automatic` / `Refresh type: Manual` title badges, labels, live statuses, deferred-measures table, A-04 caveat, and all 12 safety rules remain unchanged.

![Focused TS2559 sensitive-data check panel](screenshots/19-dashboard-sensitive-data-check.png)

*Figure 1 — Focused Chrome capture of the TS2559 sensitive-data check panel on the running dashboard (`docs/screenshots/19-dashboard-sensitive-data-check.png`).*

![Full dashboard and data safety section](screenshots/20-dashboard-safety-full.png)

*Figure 2 — Full safety section: TS2559 sensitive-data check followed by the 12 inherited rules DS-01 to DS-12 (`docs/screenshots/20-dashboard-safety-full.png`).*

Additional full-page fallback capture: `docs/screenshots/21-dashboard-fallback-full-subtask4.png`.

### 6.2 API and saved output changes

- Dashboard server responses include header **`X-ASIP-Data-Safety-Task: TS2559`** alongside existing `X-ASIP-Task: TS2557` and `X-ASIP-Source-Refresh-Task: TS2558`.
- `GET /api` and `GET /api/health` return `dataSafetyTaskRef: "TS2559"`; `/api` also returns `dataSafetySubtaskName`, `dataSafetyDoneWhen`, and a `dataSafety` summary.
- `GET /api/dashboard` and `coding/public/dashboard-data.json` include `dataSafetyTaskRef: "TS2559"`, `dataSafetySubtaskName`, and `dataSafety`:

```json
{
  "dataSafetyTaskRef": "TS2559",
  "dataSafetySubtaskName": "Subtask 4: Check and protect sensitive data",
  "dataSafety": {
    "taskRef": "TS2559",
    "doneWhen": "The team has checked every chart and confirmed that donor personal data is not displayed.",
    "status": "CHECKED",
    "confirmation": "The team has checked every chart and confirmed that donor personal data is not displayed.",
    "badge": "DONOR PERSONAL DATA: NOT DISPLAYED",
    "donorPersonalDataDisplayed": false,
    "aggregateMeasuresOnly": true,
    "donorRecordsUsedAsEvidence": false
  }
}
```

The saved `dataSafety` object also lists the two checked charts, method, changes made, and the preserved labels.

---

## 7. Checks Performed and Results

`coding/run-data-safety-evidence.js` runs 15 checks and writes `coding/data-safety-evidence.txt`. All 15 passed:

| # | Check ID | Check | Result |
|---|---|---|---|
| 1 | DS-AUDIT-01 | D1 chart data reviewed: 30 daily aggregate rows, exact aggregate-only columns, no donor personal-data fields | **PASS** |
| 2 | DS-AUDIT-02 | D2 chart data reviewed: 5 campaign aggregate rows, exact aggregate-only columns, no subscriber/recipient fields | **PASS** |
| 3 | DS-AUDIT-03 | Every displayed chart reviewed: exactly 2 charts (D1 line, D2 bar), no other displayed measures | **PASS** |
| 4 | DS-AUDIT-04 | All chart values are aggregate measures only: daily session totals and campaign-level email aggregates, no individual rows | **PASS** |
| 5 | DS-AUDIT-05 | CSV chart inputs contain no email-like or phone-like personal-data patterns | **PASS** |
| 6 | DS-AUDIT-06 | Rendered dashboard HTML contains no email-like or phone-like personal-data patterns | **PASS** |
| 7 | DS-AUDIT-07 | Dashboard JSON output contains no email-like, phone-like, or donor/subscriber personal-data fields or values | **PASS** |
| 8 | DS-AUDIT-08 | Dashboard JSON exposes only aggregate D1 series fields and D2 campaign fields for chart values | **PASS** |
| 9 | DS-AUDIT-09 | Dashboard screen visibly confirms donor personal data is not displayed and all chart values are aggregate measures | **PASS** |
| 10 | DS-AUDIT-10 | Detector rejects forbidden donor/subscriber column names in an in-memory negative-control probe | **PASS** |
| 11 | DS-AUDIT-11 | Detector rejects email-like and phone-like values in in-memory negative-control probes | **PASS** |
| 12 | DS-AUDIT-12 | No donor records are used or uploaded as evidence; only aggregate values, labels, and check results are recorded | **PASS** |
| 13 | DS-AUDIT-13 | Existing synthetic/simulated labels, live statuses, and data safety rules DS-01 to DS-12 remain visible | **PASS** |
| 14 | DS-AUDIT-14 | Subtask 4 confirmation and data-safety task reference are present in the saved dashboard output | **PASS** |
| 15 | DS-AUDIT-15 | Final confirmation: every displayed chart checked and donor personal data is not displayed | **PASS** |

**Captured result:** `PASSED — 15/15 checks passed.` · Donor personal data displayed: **NO** · Aggregate measures only: **YES** · Donor records used or uploaded as evidence: **NO**.

Scan summary recorded in `coding/data-safety-evidence.txt`:

| Artefact | Size / rows | Chart / table evidence | Email-like hits | Phone-like hits | Forbidden fields |
|---|---|---|---|---|---|
| `website-sessions-2026-11-SYNTHETIC.csv` | 30 rows | 5 aggregate columns; 0 forbidden fields | 0 | 0 | 0 |
| `flodesk-email-open-rate-2026-11-SIMULATED.csv` | 5 rows | 8 aggregate columns; 0 forbidden fields | 0 | 0 | 0 |
| `public/dashboard.html` | 67,867 bytes | 2 SVG charts; 30 daily table rows; 5 campaign IDs; confirmation visible | 0 | 0 | 0 |
| `public/dashboard-data.json` | 11,428 bytes | 30 D1 series rows; 5 D2 campaigns; aggregate fields only | 0 | 0 | 0 |

---

## 8. Automated Tests and Repeatable Evidence

### 8.1 Test summary

| Test file | Tests | Focus |
|---|---|---|
| `dashboard-key-information.test.js` | 17 | Subtask 1 register, display specs, deferred measures, safety rules, snapshots, preview HTML |
| `dashboard-source-refresh.test.js` | 4 | Subtask 3 automatic/manual refresh types, timestamps, route wording |
| `dashboard-server.test.js` | 10 | Fallback, connected stubs, refresh re-read, contract rejection, routing, privacy, snapshot, TS2557/TS2558/TS2559 headers |
| `dashboard-data-safety.test.js` | **8** | TS2559 summary/chart list, CSV contracts, forbidden-column detection, email/phone detectors and in-memory probes, injected probe detection, 15/15 saved-output audit, rendered screen, snapshot metadata |
| **Total** | **39/39 passing** | No failures, no skipped tests |

### 8.2 New data-safety tests

`coding/dashboard-data-safety.test.js` contains 8 `node:test` tests:

1. Sensitive-data summary names both displayed charts and confirms donor personal data is not displayed.
2. Both aggregate CSV inputs match exact column contracts and contain no personal-data fields or values.
3. Sensitive-data detectors reject forbidden donor/subscriber column names in memory.
4. Sensitive-data detectors reject email-like and phone-like values in memory without persisting probes.
5. Injected personal-data-like values in memory are detected by JSON and HTML scanners.
6. Saved working dashboard HTML and JSON pass every TS2559 sensitive-data check (15/15).
7. Rendered dashboard includes visible sensitive-data check, confirmation, and retained labels and figures.
8. Saved snapshot carries TS2559 metadata and keeps required Subtask 1 to 3 content intact.

### 8.3 Evidence scripts

| Script | Checks | Output |
|---|---|---|
| `run-key-information-evidence.js` | 21 | `coding/key-information-evidence.txt` — still 21/21 passing |
| `run-dashboard-evidence.js` | 18 | `coding/dashboard-evidence.txt` — still 18/18 passing |
| `run-data-safety-evidence.js` | **15** | `coding/data-safety-evidence.txt` — **15/15 passing** (writes and prints output) |
| `run-live-integration-evidence.js` | 7 (optional) | `coding/live-integration-evidence.txt` — not rerun in this subtask; no live platform claim |

### 8.4 Chrome screenshots

| Screenshot | Content |
|---|---|
| `docs/screenshots/19-dashboard-sensitive-data-check.png` | Focused TS2559 panel captured from the running dashboard server in Chrome: badges, confirmation, chart table, protections, changes made |
| `docs/screenshots/20-dashboard-safety-full.png` | Full `#data-safety` section: TS2559 panel plus all 12 DS rules |
| `docs/screenshots/21-dashboard-fallback-full-subtask4.png` | Full-page fallback dashboard with the new section in context |

---

## 9. Changes Made in This Subtask

### 9.1 Files added

| File | Purpose |
|---|---|
| `coding/dashboard-data-safety.js` | TS2559 constants, sensitive-data summary, chart review list, CSV/HTML/JSON scanners, forbidden-field detector, email/phone pattern detectors, in-memory negative controls, 15-check audit builder |
| `coding/dashboard-data-safety.test.js` | 8 automated tests for the sensitive-data check |
| `coding/run-data-safety-evidence.js` | Repeatable evidence runner; writes and prints `coding/data-safety-evidence.txt`; exits non-zero on failure |
| `coding/data-safety-evidence.txt` | Captured 15/15 evidence output |
| `DATA_SAFETY_EVIDENCE.md` | Concise evidence record with per-chart table, screenshots, saved output excerpt, method, changes, reproduce commands |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx` | This report |
| `docs/screenshots/19-dashboard-sensitive-data-check.png` | Chrome capture of the focused TS2559 panel |
| `docs/screenshots/20-dashboard-safety-full.png` | Chrome capture of the full safety section |
| `docs/screenshots/21-dashboard-fallback-full-subtask4.png` | Chrome capture of the full fallback page |

### 9.2 Files updated

| File | Change |
|---|---|
| `coding/dashboard-connectors.js` | Adds `dataSafetyTaskRef`, `dataSafetySubtaskName`, and `dataSafety` summary to dashboard data |
| `coding/build-dashboard.js` | Renders the visible TS2559 panel, top-bar badge, footer data-safety task ref, and supporting styles |
| `coding/dashboard-server.js` | Adds `X-ASIP-Data-Safety-Task: TS2559` header and `dataSafetyTaskRef` / `dataSafety` fields to `/api`, `/api/health`, and metadata |
| `coding/dashboard-server.test.js` | Adds TS2559 header, HTML, API, and snapshot assertions while retaining all prior assertions |
| `coding/build-dashboard-snapshot.js` output | Rebuilt `coding/public/dashboard.html` (67,867 bytes) and `coding/public/dashboard-data.json` (11,428 bytes) with `dataSafety` |
| `coding/package.json` | Adds `test:data-safety`, `evidence:data-safety`, and includes the new test and evidence runner in `test`, `evidence`, and `verify` |
| `README.md`, `coding/README.md`, `DASHBOARD_EVIDENCE.md` | Documents Subtask 4, evidence, updated verification counts, and folder contents |

### 9.3 Deliberately unchanged

- No chart values changed: D1 remains 16,381 sessions and D2 remains 39.82% demonstration weighted open rate (A-04 caveat intact).
- No measure definitions, display specifications, units, reporting period, or deferred-measures list changed.
- No source platform, refresh type, timestamp logic, or fallback behaviour changed.
- No labels or live statuses changed (`SYNTHETIC DATASET.`, `SIMULATED`, `LIVE GA4: PENDING AUTHORIZATION`, `LIVE FLODESK: NOT CONNECTED`).
- No data safety rule DS-01 to DS-12 changed or removed.
- No donor record, subscriber data, credential, or live platform access was added, used, or uploaded.

---

## 10. Done-When Traceability

**Done-when statement:** *The team has checked every chart and confirmed that donor personal data is not displayed.*

| Trace item | Evidence |
|---|---|
| Every chart enumerated and checked | 2 charts: D1 daily line chart + D2 campaign bar chart; `buildSensitiveDataAudit` `chartsReviewed.length === 2`; DS-AUDIT-03 |
| Chart input data checked | D1 CSV 30 rows × 5 columns; D2 CSV 5 rows × 8 columns; exact aggregate contracts true; DS-AUDIT-01, DS-AUDIT-02, DS-AUDIT-04 |
| Chart output data checked | D1 JSON series keys `date, day, sessions, isWeekend`; D2 campaign aggregate keys; DS-AUDIT-07, DS-AUDIT-08 |
| No donor personal data displayed | 0 forbidden fields; 0 email-like hits; 0 phone-like hits in CSVs, HTML, JSON; DS-AUDIT-05 to DS-AUDIT-09; screenshots 19–20 |
| Confirmation recorded visibly | `donorPersonalDataDisplayed: false`, panel badge `DONOR PERSONAL DATA: NOT DISPLAYED`, exact done-when sentence; DS-AUDIT-09, DS-AUDIT-14, DS-AUDIT-15 |
| No donor records uploaded as evidence | Evidence limited to aggregate snapshots/outputs/check summaries; probe persisted false; DS-AUDIT-10 to DS-AUDIT-12; `donorRecordsUsedAsEvidence: false` |

---

## 11. Remaining Limitations and Boundaries

| Limitation | Current position |
|---|---|
| Data is synthetic / simulated | D1 is labelled `SYNTHETIC DATASET.` from the Task 2 synthetic GA4-style test route; D2 is labelled `SIMULATED` from the Task 3 sample. No live CWS data is used or claimed. |
| Live platform authorization pending | `LIVE GA4: PENDING AUTHORIZATION` and `LIVE FLODESK: NOT CONNECTED`; formal CWS permissions AR-01 / PV-01 remain pending. |
| A-04 formula confirmation pending | Email Open Rate 39.82% is a demonstration weighted aggregation; simple average 39.00%; pending CWS confirmation. |
| Future live adapters not yet audited | The audit covers the current dashboard inputs and outputs. A future live GA4 or Flodesk adapter must be added only after authorization and must be re-audited with the same checks before being described as live. |
| Scope of scan patterns | Pattern detectors check for email-like and phone-like values and forbidden field-name categories; this is a targeted sensitive-data check, not a full legal privacy impact assessment or exhaustive DLP system. |
| No donor-record testing | No donor records are used to test the detectors; negative controls are synthetic in-memory probes only. |

---

## 12. Maintenance and Next Steps

1. Re-run `npm run verify` after any change to chart inputs, data connectors, dashboard rendering, or security rules; it rebuilds outputs, runs 39 tests, and refreshes all three core evidence outputs.
2. When a new displayed measure or chart is added, extend `buildChartReviewList()` and the audit checks so every new chart is reviewed before display.
3. Before integrating live GA4 or Flodesk data: obtain written CWS approval and credentials through the approved process, confirm no subscriber/donor-level fields are imported, keep only aggregate chart inputs, and re-run the sensitive-data evidence check.
4. Keep screenshots and `coding/data-safety-evidence.txt` synchronized with the saved dashboard output after any visual or data-contract change.
5. Do not add donor records, subscriber exports, or individual-level rows to the repository or to evidence folders.

---

## 13. Conclusion

The Milestone 2 Task 4 working dashboard displays exactly two charts: D1 Website Sessions and D2 Email Open Rate. Both were reviewed together with their KPI cards, accessible tables, aggregate CSV inputs, rendered HTML screen, and saved JSON output. No donor or subscriber personal data is displayed: neither input contains donor/subscriber/contact fields or personal-data-like values, and the chart data contains only aggregate daily session counts and campaign-level email aggregates. The dashboard now visibly confirms **"The team has checked every chart and confirmed that donor personal data is not displayed."** No donor records were used or uploaded as evidence. The sensitive-data review passes **15/15** checks and the complete Task 4 verification passes **39/39** automated tests plus **21/21**, **18/18**, and **15/15** core evidence checks.

---

## 14. References

1. `README.md` — Task 4 overview and quick verification.
2. `DATA_SAFETY_EVIDENCE.md` — concise TS2559 evidence record.
3. `DASHBOARD_EVIDENCE.md` — TS2558 source/refresh evidence record.
4. `coding/dashboard-data-safety.js` — sensitive-data summary, scans, and 15-check audit.
5. `coding/dashboard-data-safety.test.js` — 8 automated tests.
6. `coding/run-data-safety-evidence.js` — evidence runner.
7. `coding/data-safety-evidence.txt` — captured 15/15 evidence output.
8. `coding/dashboard-key-information.js` — Subtask 1 data safety rules DS-01 to DS-12.
9. `coding/data/README.md` — aggregate snapshot provenance and privacy notes.
10. `docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` / `.docx` — key-information and data safety rules.
11. `docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` / `.docx` — working dashboard screen.
12. `docs/Hexaverse_Milestone_2_Task_4_Subtask_3.md` / `.docx` — source and refresh labels.
13. `docs/screenshots/19-dashboard-sensitive-data-check.png`, `20-dashboard-safety-full.png`, `21-dashboard-fallback-full-subtask4.png`.
14. `coding/dashboard-server.js`, `coding/build-dashboard.js`, `coding/dashboard-connectors.js`, `coding/build-dashboard-snapshot.js`.
15. `coding/public/dashboard.html`, `coding/public/dashboard-data.json` — saved working screen and data output.

---

## 15. Appendix A — Per-Chart Review Matrix

| Display | Measure | Chart / display | Input rows | Input columns | JSON chart fields | Donor personal data displayed? | Evidence check IDs |
|---|---|---|---|---|---|---|---|
| D1 | Website Sessions | Monthly KPI card + daily line chart + 30-row table | 30 daily aggregates | `reporting_date`, `sessions`, `source`, `generated_at`, `data_label` | `date`, `day`, `sessions`, `isWeekend` | **No** | DS-AUDIT-01, 03–09 |
| D2 | Email Open Rate | Featured percentage KPI card + campaign bar chart + 5-campaign table | 5 campaign aggregates | `campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label` | `campaignId`, `campaignName`, `sendDate`, `reportingMonth`, `emailsDelivered`, `uniqueOpens`, `reportedOpenRatePct`, `reportedDisplay`, `computedOpenRatePct`, `computedDisplay`, `differencePctPoints`, `matchesInput`, `dataLabel` | **No** | DS-AUDIT-02, 03–09 |

No other charts or displayed measures exist on the working screen.

---

## 16. Appendix B — Captured Sensitive-Data Evidence Output (15/15)

```text
CWS ASIP — Milestone 2 Task 4 Subtask 4 — Sensitive Data Check Evidence
Task reference: TS2559 — Subtask 4: Check and protect sensitive data
Rubric: Dashboard and data safety (20)
Reporting month: 2026-11 (November 2026, IST)
Done when: The team has checked every chart and confirmed that donor personal data is not displayed.

Labels preserved: SYNTHETIC DATASET. / SIMULATED / LIVE GA4: PENDING AUTHORIZATION / LIVE FLODESK: NOT CONNECTED
Evidence subject: aggregate chart inputs, rendered dashboard HTML, saved dashboard JSON, and detector check summaries only.
No donor records are included, referenced, written, or uploaded as evidence.

Charts reviewed:
- D1 Website Sessions: Monthly KPI card + single-series daily trend line chart + 30-row accessible daily table | input website-sessions-2026-11-SYNTHETIC.csv | columns: reporting_date, sessions, source, generated_at, data_label | No donor personal data displayed — daily aggregate counts only
- D2 Email Open Rate: Featured percentage KPI card + campaign horizontal bar chart + 5-campaign accessible table | input flodesk-email-open-rate-2026-11-SIMULATED.csv | columns: campaign_id, campaign_name, send_date, reporting_month, emails_delivered, unique_opens, reported_open_rate_pct, data_label | No donor personal data displayed — campaign aggregates only; campaign names are fictional [SIMULATED] labels

Aggregate CSV input review:
- websiteSessions: website-sessions-2026-11-SYNTHETIC.csv | rows 30 | exact aggregate contract true | forbidden personal-data fields 0 | email-like hits 0 | phone-like hits 0
- emailOpenRate: flodesk-email-open-rate-2026-11-SIMULATED.csv | rows 5 | exact aggregate contract true | forbidden personal-data fields 0 | email-like hits 0 | phone-like hits 0

Saved output review:
- HTML: public/dashboard.html | bytes 67867 | chart SVGs 2 | daily table rows 30 | campaign ids 5 | email-like hits 0 | phone-like hits 0 | confirmation visible true
- JSON: public/dashboard-data.json | bytes 11428 | D1 series rows 30 | D2 campaigns 5 | forbidden fields 0 | email-like hits 0 | phone-like hits 0

In-memory negative controls:
- Forbidden header probe rejected: true (2 of 2) | email-shaped probe detected: true | phone-shaped probe detected: true | persisted: false
- In-memory detector probes only; no donor records were created, written, or uploaded as evidence.

Result: PASSED — 15/15 checks passed.
Confirmation: The team has checked every chart and confirmed that donor personal data is not displayed.
Donor personal data displayed: NO
Aggregate measures only: YES
Donor records used or uploaded as evidence: NO
```

The full check-by-check detail is stored in `coding/data-safety-evidence.txt`.

---

## 17. Appendix C — Reproduce and Inspect Commands

```bash
# from M2/TASK_4/Task-4-Dashboard-View/coding
npm run test:data-safety      # 8/8 sensitive-data tests
npm run evidence:data-safety  # writes and prints 15/15 evidence checks
npm run verify                # rebuilds outputs; 39/39 tests; 21/21 + 18/18 + 15/15 evidence
npm start                     # open http://127.0.0.1:4200/dashboard (safety section: #data-safety)
```

To inspect the saved output without a server: open `coding/public/dashboard.html` in a browser, or read `coding/public/dashboard-data.json` under `dataSafety`.
