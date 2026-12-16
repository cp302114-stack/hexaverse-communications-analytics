# Milestone 2, Task 3 — Import and Validate One Manual Export

This folder contains the **Milestone 2, Task 3, Subtask 1** deliverables for the Hexaverse Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS).

**Chosen export:** Flodesk Email Open Rate campaign performance export — monthly campaign-level CSV, supporting the Email Open Rate metric already defined in the Version 1 dashboard plan.

> **SIMULATED SAMPLE ONLY.** No usable CWS Flodesk export, account access, credentials, or written approval for real data is available. The sample CSV in `coding/samples/` is fictional aggregate campaign data created to define and test the import rules. It is not CWS data and no live Flodesk connection is claimed.

## Folder guide

| Path | Contents |
|---|---|
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md` | Main report — chosen export, expected columns, acceptable values, assumptions, privacy exclusions, simulated status, evidence |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.docx` | Professional A4 DOCX version of the report |
| `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | Fictional 5-campaign November 2026 simulated sample |
| `coding/validate-flodesk-email-open-rate.js` | Zero-dependency validator implementing the import rules |
| `coding/validate-flodesk-email-open-rate.test.js` | 20 automated tests (all passing) |
| `coding/validation-evidence.txt` | Captured test, sample-validation, and privacy negative-control output |
| `coding/README.md` | Coding-folder usage instructions |

## Quick verification

```bash
cd coding
npm test
npm run validate
```

Expected: 20/20 tests pass; simulated sample returns `PASS`, `simulated: true`, 5/5 rows accepted, 0 errors, no personal data columns or values.

## Key recorded rules

- Required columns: `campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label`
- Reporting period: calendar month in IST (`YYYY-MM`); all rows in a file share one month.
- Values: real `YYYY-MM-DD` send date within month; delivered 1–10,000,000; unique opens 0–delivered; reported open rate 0–100% within ±0.5 percentage points of opens/delivered; unique campaign ID.
- Label: every sample row is `SIMULATED`; `MANUAL_EXPORT` is rejected by default until CWS approval is recorded.
- Privacy: campaign-level aggregate fields only; no subscriber or donor names, emails, phones, IDs, or individual records; PII columns or values reject the whole file.
- Validation is all-or-nothing; any error makes the whole file non-importable.
