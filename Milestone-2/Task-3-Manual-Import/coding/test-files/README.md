# Import Check Test Files

These fictional test files exercise the Flodesk Email Open Rate import checks defined in Subtask 1. They are for local validation only and are not real CWS Flodesk data.

| File | Purpose | Expected result |
|---|---|---|
| `valid-2026-11-SIMULATED.csv` | Valid 5-campaign simulated sample | `PASS` — 5 rows accepted, 0 errors |
| `altered-missing-column.csv` | Removes the required `data_label` column | `FAIL` — `MISSING_COLUMN` with fix hint listing `data_label` |
| `altered-unexpected-column.csv` | Adds an unexpected `internal_note` column | `FAIL` — `UNEXPECTED_COLUMN` with fix hint naming `internal_note` |
| `altered-invalid-send-date.csv` | Changes row 2 `send_date` to `2026-11-31` | `FAIL` — `INVALID_SEND_DATE` on Row 2 · `send_date` with fix hint |
| `altered-invalid-open-rate.csv` | Changes row 2 `reported_open_rate_pct` to `55.0` while opens/delivered imply `40.00%` | `FAIL` — `RATE_MISMATCH` on Row 2 · `reported_open_rate_pct` with fix hint |
| `altered-personal-data-column.csv` | Adds a `subscriber_email` column with a sample value | `FAIL` — `PERSONAL_DATA_COLUMN` with fix hint; personal value not echoed |

Run all fixtures with:

```bash
npm run checks
```

Or inspect a single file:

```bash
node validate-flodesk-email-open-rate.js test-files/altered-missing-column.csv
```
