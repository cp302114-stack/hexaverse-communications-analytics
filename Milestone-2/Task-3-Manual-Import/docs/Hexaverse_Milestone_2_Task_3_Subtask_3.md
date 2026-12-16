# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 3: Import and Validate One Manual Export

# Add and Test Import Checks

**Milestone 2 — Task 3 — Subtask 3**

**Actionable Import Checks · Valid and Altered Test Files · Clear Row/Field/Error/Fix Messages · No Silent Acceptance · Simulated Sample Evidence**

**Document version 1.0 · 16 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 3 — Import and Validate One Manual Export |
| Subtask | Subtask 3 — Add and test import checks |
| Task 3 assignee | CHIRANTH P |
| Subtask 3 assignee | CHUKKI K P |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Chosen metric and export | Email Open Rate — Flodesk campaign-level monthly CSV, as defined in Subtask 1 |
| Check surfaces | Validator CLI, fixture check runner (`npm run checks`), upload route API, and manual upload console |
| Test fixtures | `coding/test-files/` — one valid simulated file and five altered simulated files |
| Simulated status | **SIMULATED** — all fixtures are fictional aggregate campaign data; not real CWS Flodesk data |
| Live Flodesk connection | **NOT CONNECTED** — no API call, credential, or CWS account access |
| Primary evidence | `coding/import-checks-evidence.txt`; 46/46 automated tests passed (12 import-check tests); 6/6 fixture checks matched; four real browser screenshots in `docs/screenshots/` |
| Result | Import checks added and tested: valid file accepted; altered files with missing column, unexpected column, or invalid values rejected with clear, actionable correction guidance and zero rows accepted |

> **SIMULATED TEST FILES ONLY. NO LIVE CONNECTION.** All CSV files in `coding/test-files/` are fictional, aggregate campaign-level data created to exercise the import checks. No real CWS Flodesk data, CWS account access, credentials, API response, or written approval is used or claimed. No unexpected data is silently accepted.

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Completion Criteria
3. Solution Overview and Implementation Files
4. Import Check Design and Actionable Error Model
5. Test Files and Check Matrix
6. Check Runner, Teammate Workflow, and CLI Usage
7. Testing and Captured Evidence
8. Done-When Traceability
9. Limitations and Next Steps
10. Conclusion
11. References
12. Appendix A — Captured Runner Output and Error Object

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2, Task 3 imports and validates one manual export for a metric defined in the dashboard plan.

- **Subtask 1** selected the **Flodesk Email Open Rate campaign-level monthly CSV**, defined the exact 8-column template, value, label, and privacy rules, and created a fictional five-campaign November 2026 sample labelled `SIMULATED`.
- **Subtask 2** built the local manual upload route and browser console, reused the validator as the single validation gate, added manual route and row labels, showed the source and reporting period, and supported repeatable upsert.
- **Subtask 3** (this report) adds and tests the import checks themselves: it makes validation errors actionable for a teammate, creates concrete valid and altered test files, and provides an automated fixture runner plus tests that prove the valid file is accepted and altered files are clearly flagged without silently accepting any unexpected data.

The import rules themselves were not weakened or replaced. The Subtask 1 validator remains the single source of truth; Subtask 3 enriches its error output with a `fix` hint for every error and verifies behaviour against real fixture files and the running route.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Valid file accepted | `valid-2026-11-SIMULATED.csv` — `PASS`, `importable: true`, 5 rows accepted, 0 errors |
| Missing-column check | `altered-missing-column.csv` — `FAIL`, `MISSING_COLUMN`, 0 rows accepted, names `data_label` and how to add it |
| Unexpected-column check | `altered-unexpected-column.csv` — `FAIL`, `UNEXPECTED_COLUMN`, 0 rows accepted, names `internal_note` and how to remove/rename it |
| Invalid-value checks | `altered-invalid-send-date.csv` — `FAIL`, `INVALID_SEND_DATE` on Row 2 · `send_date`; `altered-invalid-open-rate.csv` — `FAIL`, `RATE_MISMATCH` on Row 2 · `reported_open_rate_pct` |
| Privacy check | `altered-personal-data-column.csv` — `FAIL`, `PERSONAL_DATA_COLUMN`, fix hint given, personal value not echoed |
| Error clarity | Every validation error includes `scope`, `code`, `message`, and `fix`; row errors also include `row` and `field` |
| Fixture check runner | `npm run checks` — 6/6 fixture checks matched expectations, exit code 0 |
| Automated tests | 46/46 passed — 20 validator tests + 14 route/interface tests + 12 import-check tests |
| Browser evidence | Real Chrome screenshots showing missing-column and invalid-value errors with visible `Fix:` lines |
| Live Flodesk connection | **NOT_CONNECTED — PENDING CWS CONFIRMATION** |
| Data label used in all fixtures | **SIMULATED** — fictional campaign metrics only |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Objective from the task

Add checks based on the import rules. Test with a valid file and altered test files that contain column or value problems. Make errors clear enough for a teammate to identify what needs correcting; do not silently accept unexpected data.

### 2.2 Done-when checklist

| Done-when requirement from the task | Where satisfied | Evidence |
|---|---|---|
| The import accepts a valid file | Sections 5 and 7; `coding/test-files/valid-2026-11-SIMULATED.csv`; `coding/run-import-checks.js`; existing validator and upload route | Fixture check PASS with 5 accepted rows and 0 errors; `npm test` 46/46; validator and upload tests |
| Test files with a missing column are clearly flagged | Sections 4 and 5; `altered-missing-column.csv`; `MISSING_COLUMN` with `data_label` named in message and fix | Runner output and import-check test; screenshot 05 showing the rejection panel and `Fix:` line |
| Test files with an unexpected column are clearly flagged | Sections 4 and 5; `altered-unexpected-column.csv`; `UNEXPECTED_COLUMN` naming `internal_note` | Runner output, validator exit code 1 with JSON error, import-check test |
| Test files with an invalid value are clearly flagged | Sections 4 and 5; `altered-invalid-send-date.csv` (`INVALID_SEND_DATE`) and `altered-invalid-open-rate.csv` (`RATE_MISMATCH`) | Runner output and import-check tests identifying row, field, rule, and fix; screenshot 06 |
| Checks are based on the import rules | Sections 3–5; same validator rules from Subtask 1 (template columns, real dates, rate consistency, privacy, labels) | Check matrix maps each fixture to a defined rule and error code; existing 20 validator tests still pass |
| Errors are clear enough for a teammate to identify what needs correcting | Section 4; every error carries `scope`, `code`, `message`, `fix`, and row errors carry `row` + `field`; console renders `Fix:` line | Captured error objects, runner `Fix:` lines, tests asserting row/field/message/fix, screenshots 05–08 |
| Unexpected data is not silently accepted | All-or-nothing validation: any error yields `importable: false`, `rowsAccepted: 0`, and failed upload writes no stored rows | Every altered fixture has `rowsAccepted: 0`; upload failure test leaves stored rows unchanged; no partial acceptance |

---

## 3. Solution Overview and Implementation Files

### 3.1 Approach

Subtask 3 adds three connected pieces on top of the existing validator and manual upload route:

1. **Actionable error model in the validator** — every file-level and row-level error now includes a `fix` hint explaining what a teammate should change. Row errors include `scope: "row"`, `row`, and `field`; file errors include `scope: "file"` and the affected column(s) in context. The fix text is generated by `buildFix(code, context)` from an `ERROR_FIXES` map, with dynamic values such as the missing column name, unexpected column name, expected open rate, field name, and reporting month substituted where useful.
2. **Valid and altered test files** — `coding/test-files/` contains one valid simulated CSV and five altered CSVs, each isolating a specific column or value problem. A fixture README records each file's purpose and expected result.
3. **Automated fixture runner and tests** — `coding/run-import-checks.js` validates every fixture with the same validator used by the upload route, compares actual status, row count, error codes, row, field, and fix hint against explicit expectations, and prints a clear PASS/FAIL report with each actionable error. `coding/import-checks.test.js` adds 12 automated tests covering every fixture and the error contract.

The upload console was also updated to render each error's `fix` hint as a visible `Fix:` line, so a teammate using the browser sees the same correction guidance as the CLI.

### 3.2 Error flow

```text
CSV file (valid or altered fixture)
        |
        v
validate-flodesk-email-open-rate.js
  - file checks: columns, privacy, labels, row count
  - row checks: dates, counts, open-rate consistency, required fields
        |
        +--> PASS: importable=true, rowsAccepted=N, errors=[]
        |
        +--> FAIL: errors=[{ scope, row?, field?, code, message, fix }]
                     |
                     v
        CLI JSON / node exit 1
        GET/POST route validation.details + HTTP 422 (no rows stored)
        Console "VALIDATION DETAILS" with visible Fix: line
        run-import-checks.js compares against expectations and prints report
```

### 3.3 Implementation files

All implementation files are inside `coding/` and are included in the submission package alongside this report.

| File | Purpose |
|---|---|
| `coding/validate-flodesk-email-open-rate.js` | Subtask 1 validator extended with `ERROR_FIXES`, `buildFix(code, context)`, `fix` on every file/row error, and exported `buildFix`; validation rules themselves unchanged |
| `coding/test-files/valid-2026-11-SIMULATED.csv` | Valid five-campaign simulated sample used as the positive control |
| `coding/test-files/altered-missing-column.csv` | Removes required `data_label` column |
| `coding/test-files/altered-unexpected-column.csv` | Adds non-template `internal_note` column |
| `coding/test-files/altered-invalid-send-date.csv` | Row 2 `send_date` changed to impossible date `2026-11-31` |
| `coding/test-files/altered-invalid-open-rate.csv` | Row 2 `reported_open_rate_pct` changed to `55.0` while opens/delivered imply `40.00%` |
| `coding/test-files/altered-personal-data-column.csv` | Adds `subscriber_email` column with a sample personal value |
| `coding/test-files/README.md` | Documents each fixture's purpose and expected result |
| `coding/run-import-checks.js` | Fixture check runner: expectations array, per-fixture evaluation, PASS/FAIL report with actionable errors and fixes, CLI exit code |
| `coding/import-checks.test.js` | 12 `node:test` tests covering every fixture, error/fix details, whole-file rejection, privacy non-echo, and error shape |
| `coding/import-checks-evidence.txt` | Captured output of a real `node run-import-checks.js` run |
| `coding/public/index.html` | Console updated to show `Fix:` hint in `VALIDATION DETAILS` and neutral Task 3 eyebrow heading |
| `coding/manual-upload-server.test.js` | Route tests extended to assert invalid upload error includes row, field, and fix hint |
| `coding/package.json` | Scripts updated with `checks`, `evidence:checks`, `test:checks`, and `test` running all three suites |
| `coding/README.md`, `README.md` | Updated usage and expected results for Subtask 3 |

---

## 4. Import Check Design and Actionable Error Model

### 4.1 Checks retained from the import rules

Subtask 3 tests the existing rules rather than inventing new acceptance behaviour. The checked rules include:

- exact required header columns (`campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label`) and rejection of missing, duplicate, unexpected, or personal-data columns;
- real `YYYY-MM-DD` send dates within the row's reporting month and valid `YYYY-MM` reporting months;
- positive delivered counts, unique opens not exceeding delivered, open rate between 0 and 100, and reported open rate consistent with `unique_opens / emails_delivered * 100` within ±0.5 percentage points;
- one reporting month and one data label per file; `SIMULATED` accepted, unknown labels rejected, `MANUAL_EXPORT` rejected by default;
- all-or-nothing acceptance: any error makes the file non-importable with zero rows accepted;
- aggregate-only privacy: personal-data columns and personal values rejected without echoing the value.

### 4.2 Actionable error object

Every validation entry now follows a stable shape so a teammate, the console, and tests can rely on it:

```json
{
  "scope": "row",
  "row": 2,
  "field": "send_date",
  "code": "INVALID_SEND_DATE",
  "message": "send_date must be a real calendar date in YYYY-MM-DD format.",
  "fix": "Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04)."
}
```

- **scope** — `"file"` for header/whole-file problems, `"row"` for per-record value problems.
- **row / field** — present on row errors so the teammate knows exactly which line and column to edit; file errors name the affected column in the message/fix instead.
- **code** — stable rule identifier used by tests and UI.
- **message** — what failed, in plain language.
- **fix** — what to change to correct it, generated by `buildFix` from `ERROR_FIXES` with dynamic context. Examples: missing columns are listed by name; an unexpected column is named and the valid alternatives are listed; a rate mismatch states the expected percentage (`40.00%`); a personal-data column is named without echoing its values.

### 4.3 Why this is clear for a teammate

A teammate does not need to read validator source code to fix a file. Running `npm run checks` or uploading through the console surfaces lines such as:

```text
  - [File] MISSING_COLUMN: Missing required column(s): data_label.
    Fix: Add the missing required column(s) to the header row: data_label.

  - [Row 2 · send_date] INVALID_SEND_DATE: send_date must be a real calendar date in YYYY-MM-DD format.
    Fix: Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04).

  - [Row 2 · reported_open_rate_pct] RATE_MISMATCH: reported_open_rate_pct 55 differs from unique_opens/emails_delivered*100 (40.00%) by more than 0.5 percentage points.
    Fix: Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered.
```

The same `Fix:` text appears in the browser console's validation details panel (screenshots 05, 06, and 08), and the same error object is returned in the upload API's `error.details` array.

---

## 5. Test Files and Check Matrix

### 5.1 Fixture set

All fixtures live in `coding/test-files/` and are fictional aggregate data marked `SIMULATED` where the label column is present. The fixture README describes each file and its expected result.

| Fixture file | Change from valid sample | Expected outcome |
|---|---|---|
| `valid-2026-11-SIMULATED.csv` | None — valid five-campaign sample | `PASS`, `importable: true`, 5 rows accepted, 0 errors |
| `altered-missing-column.csv` | Removes `data_label` column | `FAIL`, `MISSING_COLUMN`, 0 rows accepted |
| `altered-unexpected-column.csv` | Adds `internal_note` column | `FAIL`, `UNEXPECTED_COLUMN`, 0 rows accepted |
| `altered-invalid-send-date.csv` | Row 2 `send_date` set to `2026-11-31` | `FAIL`, `INVALID_SEND_DATE` on Row 2 · `send_date`, 0 rows accepted |
| `altered-invalid-open-rate.csv` | Row 2 `reported_open_rate_pct` set to `55.0` (opens/delivered imply `40.00%`) | `FAIL`, `RATE_MISMATCH` on Row 2 · `reported_open_rate_pct`, 0 rows accepted |
| `altered-personal-data-column.csv` | Adds `subscriber_email` column with sample value | `FAIL`, `PERSONAL_DATA_COLUMN`, 0 rows accepted, personal value not echoed |

### 5.2 Check matrix with observed results

The table records the actual results captured in `coding/import-checks-evidence.txt`.

| Check | Rule tested | Observed result | Teammate-facing message and fix |
|---|---|---|---|
| Valid file accepted | Template, date, count, rate, label, privacy rules all satisfied | `PASS` · `importable=true` · 5 rows accepted · 0 errors | No errors; file importable |
| Missing required column | Header must contain all 8 required columns | `FAIL` · `importable=false` · 0 rows accepted · `MISSING_COLUMN` [File] | Message names `data_label`; Fix: “Add the missing required column(s) to the header row: data_label.” |
| Unexpected column | Header may contain only the defined template columns | `FAIL` · `importable=false` · 0 rows accepted · `UNEXPECTED_COLUMN` [File] | Message names `"internal_note"`; Fix: remove it or rename to one of the required columns |
| Invalid send date | `send_date` must be a real calendar date in `YYYY-MM-DD` within the reporting month | `FAIL` · `importable=false` · 0 rows accepted · `INVALID_SEND_DATE` [Row 2 · `send_date`] | Fix: “Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04).” |
| Inconsistent open rate | Reported rate must match opens/delivered within ±0.5 percentage points | `FAIL` · `importable=false` · 0 rows accepted · `RATE_MISMATCH` [Row 2 · `reported_open_rate_pct`] | Message states actual 55 vs expected `40.00%`; Fix: set rate to about `40.00%` or correct opens/delivered |
| Personal-data column | Aggregate-only privacy; personal-data columns rejected | `FAIL` · `importable=false` · 0 rows accepted · `PERSONAL_DATA_COLUMN` [File] | Message names `"subscriber_email"`; Fix: remove column; personal value not echoed |

Every altered fixture results in **zero accepted rows**, demonstrating that unexpected or invalid data is never silently accepted or partially imported.

---

## 6. Check Runner, Teammate Workflow, and CLI Usage

### 6.1 Running the fixture checks

Requires Node.js 20 or newer. From the task folder:

```bash
cd coding
npm run checks
```

`run-import-checks.js` validates each fixture using the same `validateFile` function used by the CLI and upload route, then checks:

- actual status equals expected (`PASS` or `FAIL`);
- `importable` matches expected acceptance;
- for valid files: row count is 5 and error count is 0;
- for failed files: row count accepted is 0, expected error code is present, error has a readable `message` and `fix`, fix matches the expected correction pattern, and expected `row`/`field` match when applicable.

If any expectation fails, the runner prints the problem and exits with code 1. When all fixtures match, it exits 0 and prints a clear summary.

### 6.2 Running an individual fixture through the validator CLI

```bash
node validate-flodesk-email-open-rate.js test-files/altered-unexpected-column.csv
```

This prints JSON with `status: "FAIL"`, `importable: false`, `rowsAccepted: 0`, and an `errors` array containing `code`, `message`, and `fix`. The process exits 1 for failed files and 0 for the valid file.

### 6.3 Teammate correction workflow

1. Run `npm run checks` or upload the CSV in the console (`npm start`, `http://127.0.0.1:4100`).
2. Read the error location and `Fix:` line, for example `[Row 2 · send_date] INVALID_SEND_DATE` with “Use a real calendar date in YYYY-MM-DD format”.
3. Correct the identified column or cell in the CSV.
4. Re-run the checks or upload again. The file is accepted only when it returns `PASS` / `SUCCESS`; previously stored manual rows are unaffected by rejected uploads.

### 6.4 Running all automated tests

```bash
npm test
```

Runs the validator tests, manual upload route tests, and import-check tests in one command (46 tests total).

---

## 7. Testing and Captured Evidence

### 7.1 Commands and results

Commands were run in `coding/` on Node.js v24.16.0:

```text
npm test
tests 46
pass 46
fail 0

Suites included:
- validate-flodesk-email-open-rate.test.js  (20 validator tests)
- manual-upload-server.test.js             (14 route and interface tests)
- import-checks.test.js                    (12 import-check tests)

npm run checks
Summary: 6/6 fixture checks matched expectations; failed=0
exit code 0

node run-import-checks.js > import-checks-evidence.txt
captured real fixture check output
```

### 7.2 Import-check test coverage

`coding/import-checks.test.js` contains 12 tests:

| Test area | What is verified | Result |
|---|---|---|
| Per-fixture outcome tests (6 tests) | Each fixture matches its expected status, importable flag, row count, error codes, non-empty message, and non-empty fix | PASS |
| All fixtures summary | `runChecks()` reports 6 total, 0 failed, all passed | PASS |
| Missing-column detail | `MISSING_COLUMN` has file scope, names `data_label` in message and fix | PASS |
| Unexpected-column detail | `UNEXPECTED_COLUMN` names `internal_note`, whole file rejected, 0 rows accepted | PASS |
| Invalid-value detail | Invalid date and rate mismatch identify correct row (2), field, expected rule, and fix with `40.00%` | PASS |
| Personal-data detail | `PERSONAL_DATA_COLUMN` fix names `subscriber_email`, file rejected, submitted personal value not echoed | PASS |
| Error shape contract | Every error exposes `scope`, non-empty `code`, `message`, and `fix` | PASS |

In addition, the existing 20 validator tests and 14 route/interface tests still pass; the route test for invalid upload now also asserts the error has `row: 2`, `field: "send_date"`, and a fix matching the real-date guidance.

### 7.3 Captured evidence file

`coding/import-checks-evidence.txt` records the real output of `node run-import-checks.js`: all six fixtures with expected and actual results, each actionable error line with its `Fix:` line, and the final summary `6/6 fixture checks matched expectations; failed=0`. Appendix A reproduces representative excerpts including the exact observed error objects and messages.

### 7.4 Browser screenshots from the running console

Four screenshots were captured in Chrome via Playwright against the real local manual upload route using real HTTP POST requests; no response was mocked. Each fixture file was selected through the console's file input and uploaded; the valid-file screenshot uses a fresh server and the altered-file screenshots show rejected uploads with zero rows stored.

![Valid simulated file accepted with five rows and clear labels](screenshots/07-import-check-valid-accepted.png)

*Figure 1 — valid-2026-11-SIMULATED.csv uploaded through the console: manual upload accepted, 5 received, 5 inserted, 0 updated, 5 total stored, reporting period 2026-11, and all five rows labelled MANUAL and SIMULATED.*

![Missing required data_label column rejected with a clear Fix line](screenshots/05-import-check-missing-column.png)

*Figure 2 — altered-missing-column.csv uploaded through the console: manual upload rejected, 0 inserted, 0 total stored; VALIDATION DETAILS shows MISSING_COLUMN — File: Missing required column(s): data_label. with the visible line Fix: Add the missing required column(s) to the header row: data_label.*

![Invalid send_date rejected with row, field, and Fix guidance](screenshots/06-import-check-invalid-value.png)

*Figure 3 — altered-invalid-send-date.csv uploaded through the console: manual upload rejected, 0 inserted; VALIDATION DETAILS shows INVALID_SEND_DATE — Row 2 · send_date: send_date must be a real calendar date in YYYY-MM-DD format. with Fix: Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04). The history shows both rejected attempts recorded as FAILED.*

![Unexpected internal_note column rejected with clear removal guidance](screenshots/08-import-check-unexpected-column.png)

*Figure 4 — altered-unexpected-column.csv uploaded through the console: manual upload rejected, 0 inserted, 0 total stored; VALIDATION DETAILS shows UNEXPECTED_COLUMN — File: Column "internal_note" is not part of the defined import template. with Fix: Remove column "internal_note" or rename it to one of the required columns.*

---

## 8. Done-When Traceability

| Done-when requirement | Implementation | Test / captured evidence | Status |
|---|---|---|---|
| Import accepts a valid file | Validator PASS path unchanged; upload route accepts valid sample; fixture runner validates `valid-2026-11-SIMULATED.csv` | `npm run checks` PASS with 5 rows, 0 errors; 46/46 tests; upload success tests; screenshot 07 showing accepted upload with 5 stored rows | PASS |
| Clearly flags test files with a missing column | `MISSING_COLUMN` error with missing column list and dynamic fix listing `data_label` | Fixture check, import-check tests, screenshot 05 with `Fix:` line | PASS |
| Clearly flags test files with an unexpected column | `UNEXPECTED_COLUMN` error naming `internal_note` and listing required columns in fix | Fixture check, import-check test, validator CLI exit 1 JSON output, screenshot 08 with `Fix:` line | PASS |
| Clearly flags test files with an invalid value | `INVALID_SEND_DATE` (row/field/message/fix) and `RATE_MISMATCH` (row/field/expected rate/fix) | Fixture checks, import-check tests, screenshot 06 with `Fix:` line | PASS |
| Errors clear enough for a teammate to identify what needs correcting | Every error has `scope`, `code`, `message`, `fix`; row errors add `row` + `field`; console shows `Fix:`; runner prints `[Row · field]` and `Fix:` | Error shape test, per-fixture tests, screenshots 05–08, runner output | PASS |
| Do not silently accept unexpected data | All-or-nothing validation: failed files return `importable: false`, `rowsAccepted: 0`, HTTP 422, and write no rows | Every altered fixture has 0 accepted rows; failed upload leaves stored rows unchanged; no partial acceptance test | PASS |
| Checks based on import rules | Reuses Subtask 1 validator rules; no separate weaker path | 20 validator tests remain passing; check matrix maps each fixture to a rule and error code | PASS |
| Evidence available to reviewer | Implementation under `coding/`; report and screenshots under `docs/`; full package zip | `import-checks-evidence.txt`, `npm test` 46/46, `npm run checks` 6/6, screenshots 05–08 | PASS |

---

## 9. Limitations and Next Steps

### 9.1 Limitations

- All fixtures are fictional `SIMULATED` aggregate campaign data; no real CWS Flodesk export, account access, credential, or live connection is used. Testing against a real export remains pending CWS confirmation and approval.
- The validator remains a local prototype with no authentication or rate limiting on the upload route, and the store remains in memory for local prototyping.
- Altered fixtures cover representative column and value problems (missing/extra/PII column, invalid date, inconsistent open rate); the validator's other rule codes also carry `fix` hints, but the dedicated fixture set intentionally covers the done-when scenarios rather than one fixture per rule code.
- The console and API display the actionable error details; automated email/notification to teammates is not part of this local prototype.

### 9.2 Next steps

1. When a CWS-approved real Flodesk export is available, add an anonymized/altered copy as an additional fixture under the approved label workflow and confirm the same checks behave correctly.
2. Extend the fixture set for any newly agreed import rule or future metric export, reusing the same `IMPORT_CHECK_CASES` pattern and error/fix contract.
3. Keep `npm test` and `npm run checks` as the required pre-import verification step in later milestones.
4. If the route moves beyond local prototyping, add authentication, persistent storage, and deployment hardening without weakening the all-or-nothing validation gate.

---

## 10. Conclusion

Task 3 Subtask 3 is complete. The import checks are now explicit, automated, and easy to act on. A valid simulated file is accepted with five rows and zero errors, while every altered test file — missing `data_label` column, unexpected `internal_note` column, impossible `send_date`, inconsistent `reported_open_rate_pct`, or personal-data `subscriber_email` column — is rejected as a whole with zero rows accepted, a clear error code and location, and a teammate-readable `Fix:` hint in the CLI, API, runner output, and browser console. All 46 automated tests pass (including 12 import-check tests), all 6 fixture checks match expectations, and real captured output and screenshots document the behaviour. All data remains simulated, labelled `SIMULATED`, and not connected to CWS Flodesk.

---

## 11. References

| Ref | Source |
|---|---|
| R1 | `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md` — Subtask 1 export choice, 8-column template, value, label, and privacy rules |
| R2 | `docs/Hexaverse_Milestone_2_Task_3_Subtask_2.md` — Subtask 2 manual upload route and console |
| R3 | `coding/validate-flodesk-email-open-rate.js` — validator implementing the import rules with actionable `fix` hints |
| R4 | `coding/test-files/` and `coding/test-files/README.md` — valid and altered CSV fixtures |
| R5 | `coding/run-import-checks.js` — fixture check runner and expectations |
| R6 | `coding/import-checks.test.js` — 12 import-check tests; `coding/validate-flodesk-email-open-rate.test.js` — 20 validator tests; `coding/manual-upload-server.test.js` — 14 route/interface tests |
| R7 | `coding/import-checks-evidence.txt` — captured runner output |
| R8 | `docs/screenshots/05-import-check-missing-column.png`, `docs/screenshots/06-import-check-invalid-value.png`, `docs/screenshots/07-import-check-valid-accepted.png`, `docs/screenshots/08-import-check-unexpected-column.png` — Chrome screenshots of successful validation and clear import-check errors in the console |
| R9 | `coding/public/index.html` — manual upload console displaying `Fix:` guidance |
| R10 | `coding/package.json` — scripts `checks`, `test:checks`, `test`, and evidence commands |

---

## 12. Appendix A — Captured Runner Output and Error Object

Representative captured output from `coding/import-checks-evidence.txt` (Node v24.16.0):

```text
CWS ASIP - Milestone 2 Task 3 Subtask 3 - Import Checks Evidence
Node: v24.16.0
Label: SIMULATED test files only - no real CWS Flodesk data, no live connection, no CWS approval claimed
Fixture directory: test-files/

========================================================================
PASS · Valid simulated sample is accepted
File: test-files/valid-2026-11-SIMULATED.csv
Expected: PASS
Actual:   PASS · importable=true · rowsAccepted=5 · errors=0

========================================================================
PASS · Altered file with missing required column is flagged
File: test-files/altered-missing-column.csv
Expected: FAIL (MISSING_COLUMN)
Actual:   FAIL · importable=false · rowsAccepted=0 · errors=1
Errors (actionable details):
  - [File] MISSING_COLUMN: Missing required column(s): data_label.
    Fix: Add the missing required column(s) to the header row: data_label.

========================================================================
PASS · Altered file with invalid send_date value is flagged
File: test-files/altered-invalid-send-date.csv
Expected: FAIL (INVALID_SEND_DATE)
Actual:   FAIL · importable=false · rowsAccepted=0 · errors=1
Errors (actionable details):
  - [Row 2 · send_date] INVALID_SEND_DATE: send_date must be a real calendar date in YYYY-MM-DD format.
    Fix: Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04).

========================================================================
Summary: 6/6 fixture checks matched expectations; failed=0
The valid file is accepted; every altered file is rejected with a clear row/field/error/fix explanation.
No unexpected data was silently accepted.
```

Representative error object returned by the validator for the inconsistent open-rate fixture:

```json
{
  "scope": "row",
  "row": 2,
  "field": "reported_open_rate_pct",
  "code": "RATE_MISMATCH",
  "message": "reported_open_rate_pct 55 differs from unique_opens/emails_delivered*100 (40.00%) by more than 0.5 percentage points.",
  "fix": "Set reported_open_rate_pct to about 40.00% (within 0.5 percentage points) or correct unique_opens/emails_delivered."
}
```
