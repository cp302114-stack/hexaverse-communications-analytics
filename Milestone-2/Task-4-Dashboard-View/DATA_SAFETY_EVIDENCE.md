# Sensitive Data Check Evidence — Every Displayed Chart Reviewed

This evidence record documents the Milestone 2, Task 4, Subtask 4 sensitive-data review (**`TS2559` — Check and protect sensitive data**) for the working dashboard screen.

> **Confirmation — done when:** **The team has checked every chart and confirmed that donor personal data is not displayed.**
>
> **Result:** Every displayed chart and table was reviewed against its aggregate-only input contract, the rendered dashboard HTML, and the saved dashboard JSON output. No donor or subscriber personal data is displayed. No donor records were created, written, or uploaded as evidence. Labels remain `SYNTHETIC DATASET.` / `SIMULATED`, with live statuses `LIVE GA4: PENDING AUTHORIZATION` / `LIVE FLODESK: NOT CONNECTED`.

## Charts and tables checked

| Display | Measure | Chart / display checked | Aggregate input reviewed | Personal-data finding | Result |
|---|---|---|---|---|---|
| **D1** | Website Sessions | Monthly KPI card + single-series daily trend line chart + 30-row accessible daily table | `coding/data/website-sessions-2026-11-SYNTHETIC.csv` — 30 daily aggregate rows; columns `reporting_date`, `sessions`, `source`, `generated_at`, `data_label` | 0 donor/subscriber fields; 0 email-like hits; 0 phone-like hits | **PASS** — daily aggregate session counts only; no donor personal data displayed |
| **D2** | Email Open Rate | Featured percentage KPI card + campaign horizontal bar chart + 5-campaign accessible table | `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` — 5 campaign aggregate rows; columns `campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label` | 0 donor/subscriber fields; 0 email-like hits; 0 phone-like hits; campaign names are fictional `[SIMULATED]` labels | **PASS** — campaign aggregates only; no donor personal data displayed |

No other measures, charts, or datasets are displayed on the working dashboard. The five other core measures and supporting YouTube Watch Time remain deferred with no values.

## Screenshots of the visible sensitive-data confirmation

![Sensitive data check panel on the working dashboard](docs/screenshots/19-dashboard-sensitive-data-check.png)

*Dedicated TS2559 panel inside the working dashboard safety section: `DONOR PERSONAL DATA: NOT DISPLAYED`, `AGGREGATE MEASURES ONLY`, `NO DONOR RECORDS UPLOADED AS EVIDENCE`, the confirmation sentence, the per-chart review table, protections applied, and changes made.*

![Full dashboard and data safety section](docs/screenshots/20-dashboard-safety-full.png)

*Complete safety section: TS2559 sensitive-data check followed by the 12 inherited data safety rules DS-01 to DS-12.*

Full-page fallback capture with the new section: `docs/screenshots/21-dashboard-fallback-full-subtask4.png`.

## Saved dashboard output evidence

`coding/public/dashboard-data.json` now carries the TS2559 summary under `dataSafetyTaskRef` and `dataSafety`:

```json
{
  "dataSafetyTaskRef": "TS2559",
  "dataSafety": {
    "taskRef": "TS2559",
    "subtaskName": "Subtask 4: Check and protect sensitive data",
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

The dashboard server exposes `X-ASIP-Data-Safety-Task: TS2559` on responses, and `GET /api` / `GET /api/health` return `dataSafetyTaskRef: "TS2559"`.

## Reviewer method and changes made

**Method**

1. Confirmed the complete set of displayed charts and tables on the working screen: exactly two SVG charts (D1 daily line chart and D2 campaign bar chart), their KPI cards, and their accessible tables.
2. Compared both aggregate CSV inputs against the exact column contracts enforced by `coding/preview-data.js`; checked for forbidden donor, subscriber, recipient, email, phone, address, and identifier field names.
3. Scanned both CSVs, the rendered `public/dashboard.html`, and the saved `public/dashboard-data.json` for email-like and phone-like value patterns.
4. Verified that D1 series rows contain only `date`, `day`, `sessions`, `isWeekend` and D2 campaign rows contain only aggregate campaign/rate fields.
5. Ran in-memory negative-control probes against the detectors (forbidden column names, an email-shaped probe, and a phone-shaped probe) to prove that disallowed data would be rejected. **No probe values or donor records were written to files or uploaded as evidence.**
6. Added a visible confirmation panel to the dashboard and recorded the review in automated tests and evidence output.

**Changes made**

- Added `coding/dashboard-data-safety.js` — TS2559 summary, CSV/HTML/JSON scanners, aggregate-field checks, and in-memory negative-control helpers.
- Added a visible **Donor personal data check — every displayed chart reviewed** panel and top-bar badge inside the working dashboard screen.
- Added `X-ASIP-Data-Safety-Task: TS2559`, `dataSafetyTaskRef`, and `dataSafety` to the dashboard server/API and saved dashboard output.
- Added `coding/dashboard-data-safety.test.js` (8 tests) and `coding/run-data-safety-evidence.js` (15 checks), and wired both into `npm test`, `npm run evidence`, and `npm run verify`.
- Added report `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx` and screenshots `19`–`21`.
- **No chart values, measure definitions, data labels, sources, refresh types, or safety rules were changed.**

## Captured evidence output

`coding/data-safety-evidence.txt` records **15/15 checks passed**:

```text
PASS  DS-AUDIT-01  D1 Website Sessions chart data reviewed: 30 daily aggregate rows; exact aggregate-only columns; no donor personal-data fields
PASS  DS-AUDIT-02  D2 Email Open Rate chart data reviewed: 5 campaign aggregate rows; exact aggregate-only columns; no subscriber/recipient fields
PASS  DS-AUDIT-03  Every displayed chart reviewed: exactly 2 charts (D1 line chart and D2 bar chart), with no other displayed measures
PASS  DS-AUDIT-04  All chart values are aggregate measures only: daily session totals and campaign-level email aggregates; no individual-level rows
PASS  DS-AUDIT-05  CSV chart inputs contain no email-like or phone-like personal-data patterns
PASS  DS-AUDIT-06  Rendered dashboard HTML contains no email-like or phone-like personal-data patterns
PASS  DS-AUDIT-07  Dashboard JSON output contains no email-like, phone-like, or donor/subscriber personal-data fields or values
PASS  DS-AUDIT-08  Dashboard JSON exposes only aggregate D1 series fields and D2 campaign fields for chart values
PASS  DS-AUDIT-09  Dashboard screen visibly confirms donor personal data is not displayed and all chart values are aggregate measures
PASS  DS-AUDIT-10  Sensitive-data detector rejects forbidden donor/subscriber column names in an in-memory negative-control probe
PASS  DS-AUDIT-11  Sensitive-data detector rejects email-like and phone-like values in in-memory negative-control probes
PASS  DS-AUDIT-12  No donor records are used or uploaded as evidence; only aggregate values, labels, and check results are recorded
PASS  DS-AUDIT-13  Existing synthetic/simulated labels, live statuses, and data safety rules DS-01 to DS-12 remain visible
PASS  DS-AUDIT-14  Subtask 4 confirmation and data-safety task reference are present in the saved dashboard output
PASS  DS-AUDIT-15  Final confirmation: every displayed chart has been checked and donor personal data is not displayed

Result: PASSED — 15/15 checks passed.
Donor personal data displayed: NO
Aggregate measures only: YES
Donor records used or uploaded as evidence: NO
```

## Reproduce

```bash
cd coding
npm run test:data-safety   # 8/8 sensitive-data tests
npm run evidence:data-safety  # rewrites and prints 15/15 evidence checks
npm run verify             # rebuilds outputs; 39/39 tests; 21/21 + 18/18 + 15/15 evidence
```

Full report: `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx`.
