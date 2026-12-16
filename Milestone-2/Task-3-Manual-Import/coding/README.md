# Coding — Flodesk Email Open Rate Simulated Sample and Import Validator

This folder contains the simulated example and validation code for **Milestone 2, Task 3, Subtask 1 — Choose the export and define its import rules**.

> **SIMULATED SAMPLE ONLY.** Every row in `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` is fictional, aggregate campaign-level data created for this subtask. It is not real CWS Flodesk data, no CWS account or credential is used, and no live Flodesk connection or CWS approval is claimed.

## Files

| File | Purpose |
|---|---|
| `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | Fictional 5-campaign, November 2026 sample using the defined 8-column import template and `SIMULATED` label on every row |
| `validate-flodesk-email-open-rate.js` | Zero-dependency Node.js validator implementing the header, value, cross-field, privacy, and label rules |
| `validate-flodesk-email-open-rate.test.js` | 20 tests covering acceptance of the sample and rejection of invalid or personal-data inputs |
| `validation-evidence.txt` | Captured test, sample-validation, and privacy negative-control output |
| `package.json` | Local scripts only; no runtime dependencies |

## Run

Requires Node.js 20 or newer.

```bash
cd coding
npm test
npm run validate
```

Or directly:

```bash
node validate-flodesk-email-open-rate.js samples/flodesk-email-open-rate-2026-11-SIMULATED.csv
```

The validator exits `0` only when the whole file passes. Any file-level or row-level error causes exit `1` and makes the whole file non-importable (all-or-nothing).

Optional flag for a future authorized real export:

```bash
node validate-flodesk-email-open-rate.js <file.csv> --allow-manual-export
```

`MANUAL_EXPORT` is rejected by default because written CWS approval for real data is not recorded; the flag only permits local validation testing and does not imply approval or connection.

## Defined template columns

`campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label`

Full rules, assumptions, privacy exclusions, and evidence are in `../docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md`.
