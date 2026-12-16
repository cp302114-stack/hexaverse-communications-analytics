# Milestone 2, Task 3 — Import and Validate One Manual Export

This folder contains the **Milestone 2, Task 3** deliverables for the Hexaverse Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS):

- **Subtask 1 — Choose the export and define its import rules:** selected the Flodesk Email Open Rate campaign-level monthly CSV, defined the 8-column template, value and privacy rules, and a simulated sample.
- **Subtask 2 — Build the manual upload route:** implemented a simple, repeatable local manual upload route and console that reuses the validator, labels the route and imported rows as manual, and shows source and reporting period.
- **Subtask 3 — Add and test import checks:** added actionable row/field/fix hints to every validation error, created valid and altered CSV test files, and built a fixture check runner and tests proving valid files pass and missing-column, unexpected-column, and invalid-value files are clearly flagged and never silently accepted.

**Chosen export:** Flodesk Email Open Rate campaign performance export — monthly campaign-level CSV, supporting the Email Open Rate metric already defined in the Version 1 dashboard plan.

> **SIMULATED SAMPLE ONLY. MANUAL IMPORT ROUTE.** No usable CWS Flodesk export, account access, credentials, or written approval for real data is available. The sample CSV in `coding/samples/` is fictional aggregate campaign data created to define and test the import rules and upload route. It is not CWS data, no live Flodesk connection or API call is made, and no CWS approval is claimed.

## Folder guide

| Path | Contents |
|---|---|
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md` | Subtask 1 report — chosen export, expected columns, acceptable values, assumptions, privacy exclusions, simulated status, evidence |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.docx` | Professional A4 DOCX version of the Subtask 1 report |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_2.md` | Subtask 2 report — manual upload route, interface, manual labels, source/reporting period display, teammate usage, evidence |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_2.docx` | Professional A4 DOCX version of the Subtask 2 report with screenshots |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_3.md` | Subtask 3 report — import checks, actionable error/fix design, fixture matrix, runner output, done-when traceability |
| `docs/Hexaverse_Milestone_2_Task_3_Subtask_3.docx` | Professional A4 DOCX version of the Subtask 3 report with screenshots |
| `docs/screenshots/` | Eight real Chrome screenshots of the running manual upload console (four from Subtask 2 and four import-check captures from Subtask 3, including valid-file success and altered-file errors) |
| `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | Fictional 5-campaign November 2026 simulated sample |
| `coding/validate-flodesk-email-open-rate.js` | Zero-dependency validator implementing the Subtask 1 import rules with actionable error `fix` hints |
| `coding/validate-flodesk-email-open-rate.test.js` | 20 validator tests |
| `coding/manual-upload-server.js` | Local manual upload route and API endpoints |
| `coding/manual-import-store.js` | In-memory manual import store with labels, upsert, records, and history |
| `coding/public/index.html` | Manual upload console interface showing error `Fix:` guidance |
| `coding/manual-upload-server.test.js` | 14 route and interface tests |
| `coding/test-files/` | Valid and altered CSV fixtures for import checks, with fixture README |
| `coding/run-import-checks.js` | Fixture check runner that validates each test file against expectations and prints actionable errors |
| `coding/import-checks.test.js` | 12 import-check tests covering fixtures, error details, and fix hints |
| `coding/run-manual-upload-evidence.js` | Repeatable evidence script for the manual upload route |
| `coding/manual-upload-evidence.txt` | Captured evidence output from the real local route |
| `coding/import-checks-evidence.txt` | Captured output of the import-check fixture runner |
| `coding/validation-evidence.txt` | Captured validator test, sample-validation, and privacy negative-control output |
| `coding/README.md` | Coding-folder usage instructions |

## Quick verification

```bash
cd coding
npm test
npm run validate
npm run checks
npm run evidence
```

Expected: 46/46 tests pass (20 validator + 14 route/interface + 12 import checks); 6/6 fixture checks match expectations (valid sample accepted with 5 rows, five altered files rejected with 0 rows accepted); simulated sample returns `PASS`, `simulated: true`, 5/5 rows accepted, 0 errors, no personal data columns or values.

## Run the manual upload route

Requires Node.js 20 or newer.

```bash
cd coding
npm start
```

Open `http://127.0.0.1:4100` in a browser and click **Upload simulated sample**, or upload the sample CSV manually. The console identifies the route as `MANUAL IMPORT ROUTE` / `MANUAL_UPLOAD` / `MANUAL IMPORT`, shows source `Flodesk` and reporting period `2026-11`, and labels every stored row `MANUAL` and `SIMULATED`. A repeat upload updates the same five rows instead of creating duplicates.

Command-line upload:

```bash
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate \
  -F "file=@samples/flodesk-email-open-rate-2026-11-SIMULATED.csv"
```

## Import checks (Subtask 3)

```bash
cd coding
npm run checks
```

Runs the validator against six simulated CSV fixtures in `test-files/`: one valid file and five altered files (missing required column, unexpected column, invalid `send_date`, inconsistent open rate, and personal-data column). Every altered file is rejected with `rowsAccepted: 0` and an error object containing `scope`, `code`, `message`, and a teammate-readable `fix` hint (plus `row` and `field` for row errors). The result covers: valid file accepted, missing/unexpected columns flagged, invalid values flagged, and no silent acceptance of unexpected data.

## Key recorded rules

- Required columns: `campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label`
- Reporting period: calendar month in IST (`YYYY-MM`); all rows in a file share one month.
- Values: real `YYYY-MM-DD` send date within month; delivered 1–10,000,000; unique opens 0–delivered; reported open rate 0–100% within ±0.5 percentage points of opens/delivered; unique campaign ID.
- Label: every sample row is `SIMULATED`; `MANUAL_EXPORT` is rejected by default until CWS approval is recorded.
- Privacy: campaign-level aggregate fields only; no subscriber or donor names, emails, phones, IDs, or individual records; PII columns or values reject the whole file.
- Validation is all-or-nothing; any error makes the whole file non-importable.
- Manual upload route reuses the same validator, upserts by `reporting_month` + `campaign_id`, stores data in memory for local prototyping only, and has no live Flodesk connection.
