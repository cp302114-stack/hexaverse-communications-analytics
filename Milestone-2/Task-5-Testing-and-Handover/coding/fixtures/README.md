# Fixtures — Task 5 Subtask 2 (manual upload route test)

| File | Purpose | Expected result |
| ---- | ------- | --------------- |
| `changed-column-open-rate.csv` | Copy of the Task 3 SIMULATED valid sample (`M2/TASK_3/Task-3-Manual-Import/coding/test-files/valid-2026-11-SIMULATED.csv`) with the header column `reported_open_rate_pct` renamed to `open_rate_pct` — a changed column | `FAIL` — `UNEXPECTED_COLUMN` naming `open_rate_pct` **and** `MISSING_COLUMN` naming `reported_open_rate_pct`, each with a fix hint |

All values are fictional simulated campaign-level data (label `SIMULATED`). They are not real CWS Flodesk data.
The other altered fixtures used by the test (`altered-missing-column.csv`, `altered-unexpected-column.csv`,
`altered-invalid-send-date.csv`, `altered-invalid-open-rate.csv`, `altered-personal-data-column.csv`) and the valid
sample are read directly from the sibling Task 3 folder at test time.
