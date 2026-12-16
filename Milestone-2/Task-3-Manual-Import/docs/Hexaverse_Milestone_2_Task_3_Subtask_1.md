# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 3: Import and Validate One Manual Export

# Choose the Export and Define Its Import Rules

**Milestone 2 — Task 3 — Subtask 1**

**Flodesk Email Open Rate Campaign CSV (Simulated Sample) · Expected Columns · Value Rules · Privacy Exclusions · Assumptions**

**Document version 1.0 · 16 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 3 — Import and Validate One Manual Export |
| Subtask | Subtask 1 — Choose the Export and Define Its Import Rules |
| Task 3 assignee | CHIRANTH P |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Chosen dashboard metric | Email Open Rate (Flodesk) — one of the seven Version 1 core metrics |
| Chosen export / sample | Flodesk campaign performance export, campaign-level monthly CSV; **simulated example** used because no CWS export is available |
| Sample file | `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` |
| Simulated status | **SIMULATED** — fictional aggregate campaign rows; not real CWS Flodesk data |
| Primary evidence | `coding/validation-evidence.txt` — 20/20 validator tests passed; simulated sample accepted with 5/5 rows |
| Result | Export chosen, 8 expected columns, value rules, assumptions, privacy exclusions, and simulated status recorded |

> **SIMULATED SAMPLE ONLY.** No usable CWS Flodesk export is available to the team: CWS Flodesk account access, plan tier, export permissions, actual exported column names, and written approval for real data are not confirmed. The sample in this report and folder is fictional aggregate campaign data created to define and test the import rules. It is not CWS data, no live Flodesk connection or API call is made, and no CWS approval is claimed.

---

## Contents

1. Project Overview and Basis in the Dashboard Plan
2. Subtask Objective and Completion Criteria
3. Chosen Export and Simulated Status
4. Expected Columns
5. Import Rules and Acceptable Values
6. Personal Data Exclusion and Privacy Controls
7. Simulated Example
8. Assumptions and Open Confirmations
9. Validation Implementation and Evidence
10. Done-When Traceability
11. Limitations and Next Steps
12. Conclusion
13. References

---

## 1. Project Overview and Basis in the Dashboard Plan

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2, Task 3 covers importing and validating one manual export for a metric already defined in the dashboard plan. This subtask selects that export and records its source, expected columns, acceptable values, assumptions, privacy boundaries, and simulated status before any import code or database work begins.

The chosen metric is **Email Open Rate**, sourced from **Flodesk**. It is one of the seven Version 1 core metrics defined in Task 1 Subtask 2 and specified in Task 1 Subtask 3 (Section 4.5). Task 1 Subtask 4 (Section 4.5) states that Version 1 relies on a documented Flodesk dashboard review or monthly aggregate CSV export/import, with a standardized manual CSV template as the fallback route, because the Flodesk v1 REST API is not confirmed to expose campaign open statistics. Email Open Rate is therefore a direct fit for a manual-export task.

The dashboard definition of Email Open Rate is: the percentage of delivered campaign emails opened by subscribers during the reporting period, based on Flodesk's reported campaign statistics. Its required data fields are aggregate campaign-level figures only — campaign name/date, emails delivered, opens (or reported open rate), and reporting month — with **zero subscriber names or email addresses**.

### 1.1 Alignment with Task 1 source and metric records

| Task 1 record | What it requires for Email Open Rate | How this subtask responds |
|---|---|---|
| Subtask 2 — Metric selection | Email Open Rate (Flodesk) is a Version 1 core metric; manual CSV export; definitions unconfirmed | Selected Email Open Rate as the supported metric and Flodesk campaign CSV as the export |
| Subtask 3 — Metric definition | Aggregate campaign name/date, emails delivered, opens or reported open rate, reporting month; calendar month in IST; zero subscriber PII; do not invent an official formula | Defined an 8-column campaign-level template carrying those fields; recorded IST month and aggregation/open-basis assumptions explicitly |
| Subtask 4 — Source and refresh mapping | Manual fallback route uses a standardized manual CSV template; validate campaign dates, missing values, and unique vs. total open basis; zero subscriber-level PII | Defined header, value, cross-field, label, and privacy rules; validation checks per-row consistency only and leaves the official monthly aggregation unresolved pending CWS |

### 1.2 Status at a glance

| Item | Status |
|---|---|
| Chosen dashboard metric | Email Open Rate (Flodesk) — one of the seven Version 1 core metrics |
| Chosen export | Flodesk campaign performance export, campaign-level monthly CSV |
| Usable CWS export available | No — no CWS Flodesk access, export, credentials, or written approval |
| Example used | Simulated campaign-level CSV for reporting month `2026-11` |
| Simulated status | **SIMULATED** — fictional data, labelled on every row and in the filename, validator output, and report |
| Expected columns defined | 8 required columns; exact case-sensitive set, no extra columns |
| Value rules defined | File, header, row, cross-field, data-label, and privacy rules recorded and implemented in a local validator |
| Personal data excluded | Subscriber/donor names, emails, phones, IDs, and all other personal fields prohibited; sample contains none |
| Validator result | Simulated sample PASS — 5/5 rows accepted, 0 errors; 20/20 automated tests passed |
| Live Flodesk integration | **NOT CONNECTED — PENDING CWS CONFIRMATION** |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Objective

Select one export or sample that supports a metric already in the dashboard plan, and record its source, expected columns, acceptable value rules, assumptions, and whether its data is simulated, while excluding donor personal data. Because no usable CWS export is available, specify and use a clearly labelled simulated example.

### 2.2 Done-when checklist

| Done-when requirement from the task | Where satisfied | Evidence |
|---|---|---|
| The chosen export or sample is recorded | Section 3; sample file `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | Export identity table and 5-row simulated sample |
| It supports a metric already in the dashboard plan | Section 1 and Section 3 | Email Open Rate (Flodesk) from Task 1 Subtask 2/3/4 |
| Its source is recorded | Section 3; template column `data_label`; validator metadata | Source platform Flodesk; source route Flodesk campaign performance CSV |
| Its expected columns are recorded | Section 4 | 8-column table and validator `REQUIRED_COLUMNS` |
| Its acceptable values are recorded | Sections 4 and 5 | Column value rules and import rule table enforced by the validator |
| Its assumptions are recorded | Section 8 | Assumptions A-01 to A-10 with confirmation status |
| Whether its data is simulated is recorded | Sections 3, 7, and this report header, with every sample row labelled | `data_label=SIMULATED`; filename suffix `SIMULATED`; validator `simulated: true` and disclaimer |
| Donor personal data is excluded | Section 6 | Aggregate-only columns; PII header and value detection; negative-control test |

---

## 3. Chosen Export and Simulated Status

### 3.1 Export identity

| Attribute | Recorded value |
|---|---|
| Dashboard metric | Email Open Rate |
| Source platform | Flodesk |
| Chosen export | Flodesk campaign performance export, manually downloaded as a campaign-level monthly CSV |
| Import template | Standardized 8-column CSV template defined for this subtask (mapping from raw Flodesk export headers pending confirmation) |
| Data grain | One row per email campaign sent within the reporting month |
| Reporting period | Standard calendar month in IST, per Task 1 Subtask 3; sample uses `2026-11` |
| Required aggregate fields | Campaign identity, send date, reporting month, emails delivered, unique opens, reported open rate percentage, data label |
| Primary collection route in plan | Documented Flodesk dashboard review / monthly aggregate CSV export |
| Actual CWS export available | **No.** The team has no CWS Flodesk account access, plan-tier confirmation, export permission, credentials, or written data approval |
| Simulated status | **SIMULATED.** The chosen export is represented by a fictional sample; all rows carry `data_label=SIMULATED` |
| Live connection | None — no Flodesk API call, credential, or network connection exists |
| Task 3 assignee | CHIRANTH P |

### 3.2 Why Flodesk Email Open Rate was chosen

- It is already a Version 1 core metric in the dashboard plan (Task 1 Subtask 2, Section 4.5).
- Version 1 already designates a **manual monthly CSV export** as the route for Flodesk open-rate data, so a manual import task matches the dashboard metric plan rather than inventing an API route.
- The required data is naturally aggregate and campaign-level, which supports the project's strict privacy rule of excluding subscriber and donor personal data.
- Its unresolved points — exact Flodesk export columns, unique vs. total opens, and monthly aggregation method — can be recorded as explicit assumptions and confirmed later without blocking definition of the import rules.

### 3.3 What this subtask does and does not decide

This subtask defines the export choice and import contract. It does **not** claim that Flodesk exports these exact headers, that CWS has an eligible plan or export permission, that unique opens is Flodesk's confirmed basis, that a particular monthly aggregation formula is approved, or that any real data has been imported. The local validator proves that the rules are unambiguous and testable against the simulated sample; it does not connect to Flodesk or persist data.

---

## 4. Expected Columns

The import uses the following standardized CSV columns. They are the defined template headers for this project, **not** a claim about the exact raw column names in a Flodesk UI export; mapping from the real Flodesk export to this template remains to be confirmed with CWS (Assumption A-02).

Column names are case-sensitive, must each appear exactly once, and must form exactly this set — any missing, duplicate, or extra column rejects the file. Column order may vary.

| # | Column | Type | Required | Acceptable values and rules | Simulated example |
|---|---|---|---|---|---|
| 1 | `campaign_id` | Text | Yes | 3–40 characters; starts with a letter or digit; only letters, digits, underscore, or hyphen; unique within the file | `SIM-2026-11-01` |
| 2 | `campaign_name` | Text | Yes | 1–120 characters after trimming; no line breaks; must not contain an email-like (`@`) or phone-like (10+ digits) value; sample names are prefixed `[SIMULATED]` | `[SIMULATED] November Supporter Newsletter` |
| 3 | `send_date` | Date | Yes | Real calendar date in `YYYY-MM-DD`, year 2000–2099; its year-month must equal `reporting_month`; treated as IST calendar date pending confirmation | `2026-11-04` |
| 4 | `reporting_month` | Month | Yes | `YYYY-MM` with valid month, year 2000–2099; all rows in one file must share the same value | `2026-11` |
| 5 | `emails_delivered` | Integer | Yes | Whole number from 1 to 10,000,000; zero is rejected because an open rate needs a positive delivered denominator | `4200` |
| 6 | `unique_opens` | Integer | Yes | Whole number ≥ 0; must not exceed `emails_delivered`; assumes unique-opens basis (see A-03) | `1680` |
| 7 | `reported_open_rate_pct` | Decimal | Yes | Number from 0 to 100 with up to 2 decimals; must be within ±0.5 percentage points of `unique_opens / emails_delivered × 100` as an import consistency check (see A-04 and A-06) | `40.0` |
| 8 | `data_label` | Enum | Yes | Exactly `SIMULATED` or `MANUAL_EXPORT`; all rows in one file must share the same value. Only `SIMULATED` is accepted by default; `MANUAL_EXPORT` is rejected unless an explicit local flag is passed, and the flag does not imply CWS approval | `SIMULATED` |

### 4.1 Column mapping to Task 1 required data fields

| Task 1 Subtask 3 required field | Template column(s) |
|---|---|
| Campaign name/date | `campaign_id`, `campaign_name`, `send_date` |
| Emails delivered | `emails_delivered` |
| Opens (or reported open rate %) | `unique_opens`, `reported_open_rate_pct` |
| Reporting month (calendar month IST) | `reporting_month` |
| Traceability / label without PII | `campaign_id` (campaign-level only), `data_label` |

No subscriber-level fields are included.

---

## 5. Import Rules and Acceptable Values

Rules are enforced locally in `coding/validate-flodesk-email-open-rate.js` and covered by automated tests. Validation is **all-or-nothing**: a file is accepted only when every file-level and row-level check passes; otherwise the whole file is non-importable and no rows are eligible for import.

### 5.1 File and header rules

| ID | Rule | Rejection code |
|---|---|---|
| F-01 | File must exist, be readable, and be 100 KB or smaller | `FILE_NOT_FOUND`, `FILE_TOO_LARGE` |
| F-02 | File must be non-empty UTF-8 CSV with comma delimiter and a header row; quoted fields follow standard CSV quoting | `EMPTY_FILE`, `CSV_PARSE_ERROR` |
| F-03 | Header must contain every required column exactly once, case-sensitive, with no extra columns; column order is not significant | `MISSING_COLUMN`, `DUPLICATE_HEADER`, `UNEXPECTED_COLUMN`, `PERSONAL_DATA_COLUMN` |
| F-04 | File must contain 1 to 5,000 data rows; blank rows are not allowed | `NO_DATA_ROWS`, `TOO_MANY_ROWS`, `BLANK_ROW` |
| F-05 | Every row must have the same field count as the header | `ROW_COLUMN_COUNT` |
| F-06 | All rows in one file must share one `reporting_month` | `MIXED_REPORTING_MONTH` |
| F-07 | All rows in one file must share one `data_label` | `MIXED_DATA_LABEL` |

### 5.2 Row and value rules

| ID | Field(s) | Rule | Rejection code |
|---|---|---|---|
| R-01 | All columns | No field may be blank; surrounding whitespace is trimmed for value checks | `REQUIRED_FIELD` |
| R-02 | `campaign_id` | 3–40 characters matching `^[A-Za-z0-9][A-Za-z0-9_-]{2,39}$`; unique within the file | `INVALID_CAMPAIGN_ID`, `DUPLICATE_CAMPAIGN_ID` |
| R-03 | `campaign_name` | 1–120 characters; no line breaks; no email-like or phone-like personal data | `CAMPAIGN_NAME_TOO_LONG`, `CAMPAIGN_NAME_INVALID`, `PERSONAL_DATA_IN_VALUE` |
| R-04 | `send_date` | Real calendar date in `YYYY-MM-DD`, year 2000–2099 (for example, `2026-11-31` is rejected) | `INVALID_SEND_DATE` |
| R-05 | `reporting_month` | `YYYY-MM` with month `01`–`12`, year 2000–2099 | `INVALID_REPORTING_MONTH` |
| R-06 | `send_date` vs. `reporting_month` | Year-month of `send_date` must equal `reporting_month` | `MONTH_MISMATCH` |
| R-07 | `emails_delivered` | Whole number from 1 to 10,000,000; decimals, signs, text, and zero rejected | `INVALID_DELIVERED` |
| R-08 | `unique_opens` | Whole number ≥ 0 and ≤ `emails_delivered` | `INVALID_UNIQUE_OPENS`, `OPENS_EXCEED_DELIVERED` |
| R-09 | `reported_open_rate_pct` | Number 0–100 with up to 2 decimals | `INVALID_OPEN_RATE`, `RATE_OUT_OF_RANGE` |
| R-10 | `reported_open_rate_pct` vs. opens and delivered | Absolute difference from `unique_opens / emails_delivered × 100` must be ≤ 0.5 percentage points (internal consistency check only) | `RATE_MISMATCH` |
| R-11 | `data_label` | Must be `SIMULATED` or `MANUAL_EXPORT`; `MANUAL_EXPORT` rejected unless validator is explicitly invoked with `--allow-manual-export`; flag does not assert approval | `INVALID_DATA_LABEL`, `UNCONFIRMED_LIVE_LABEL` |

### 5.3 Simulated versus real label handling

- Every simulated sample row has `data_label=SIMULATED`; the validator reports `simulated: true` and a `SIMULATED SAMPLE` disclaimer.
- A file marked `MANUAL_EXPORT` is rejected by default because CWS written approval for real data is not recorded. Local testing can pass `--allow-manual-export`, but the validator still emits a disclaimer that validation does not confirm CWS access, approval, or real data.
- Mixed labels in one file are rejected to prevent accidental blending of fictional and real records.
- The label is part of the import contract, not a cosmetic field.

---

## 6. Personal Data Exclusion and Privacy Controls

The dashboard plan requires aggregate-only communication metrics and strict exclusion of donor and subscriber personal data. This import accepts **campaign-level aggregates only**. No donor personal data is requested, no subscriber personal data is accepted, and no contributor data is needed to support Email Open Rate.

### 6.1 Allowed versus prohibited data

| Category | Allowed in this import | Examples / notes |
|---|---|---|
| Campaign aggregate fields | Yes | `campaign_id`, `campaign_name` (campaign identity only), `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label` |
| Subscriber personal data | No | Subscriber or recipient name, email address, phone number, address, contact ID, IP address, cookie or user identifier |
| Donor personal data | No | Donor name, email, phone, address, PAN/payment details, individual donation or transaction records |
| Individual-level event data | No | One row per subscriber, per open, per click, or per email address |

### 6.2 Controls implemented

1. **Exact column allowlist** — only the 8 defined columns may appear. Any extra column rejects the whole file.
2. **PII column classification** — extra header names containing terms such as `email`, `subscriber`, `donor`, `phone`, `mobile`, `contact`, `address`, `pincode`, `recipient`, `customer`, `first_name`, `last_name`, `full_name`, `ip_address`, `cookie`, or `user_id` are rejected with `PERSONAL_DATA_COLUMN` and listed in the validator privacy result.
3. **PII value check** — `campaign_name` containing an email-like (`@`) or phone-like (10+ digits) value is rejected with `PERSONAL_DATA_IN_VALUE`.
4. **Aggregate campaign names** — sample names are fictional generic campaign titles prefixed `[SIMULATED]`; they contain no person names or contact details.
5. **Whole-file rejection** — if any PII column or value is detected, the file is non-importable and zero rows are accepted.
6. **No persistence claim** — this subtask does not store data in any database; the validator only reports pass/fail, counts, and privacy findings.

The negative-control test in `coding/validation-evidence.txt` adds a `subscriber_email` column with `person@example.com`, returns `FAIL`, `importable: false`, `rowsAccepted: 0`, and reports `personalDataColumnsFound: ["subscriber_email"]`.

---

## 7. Simulated Example

Because no usable CWS Flodesk export is available, the subtask allows a simulated example. The sample is deliberately fictional and labelled at every layer.

| Attribute | Detail |
|---|---|
| File | `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` |
| Simulated status | **SIMULATED** — fictional aggregate campaign data; not real CWS data |
| Origin | Hand-authored local sample for rule definition and validator testing; not derived from CWS Flodesk or any real subscriber activity |
| Reporting month | `2026-11` (November 2026) |
| Rows | 5 fictional campaigns |
| Identifier prefix | `SIM-` with `[SIMULATED]` campaign names; every row `data_label=SIMULATED` |
| Personal data | None — no subscriber/donor names, emails, phones, IDs, or individual events |
| Validation result | `PASS`; `importable: true`; `simulated: true`; 5 rows accepted; 0 rejected; 0 errors |
| Disclaimer in output | "SIMULATED SAMPLE. These campaign-level email metrics are fictional and are not real CWS Flodesk data or live platform data." |

### 7.1 Sample rows

| campaign_id | campaign_name | send_date | reporting_month | emails_delivered | unique_opens | reported_open_rate_pct | data_label |
|---|---|---|---|---|---|---|---|
| `SIM-2026-11-01` | `[SIMULATED] November Supporter Newsletter` | 2026-11-04 | 2026-11 | 4200 | 1680 | 40.0 | `SIMULATED` |
| `SIM-2026-11-02` | `[SIMULATED] Wild Seve Field Update` | 2026-11-11 | 2026-11 | 3900 | 1404 | 36.0 | `SIMULATED` |
| `SIM-2026-11-03` | `[SIMULATED] Year-End Appeal Preview` | 2026-11-18 | 2026-11 | 4500 | 1935 | 43.0 | `SIMULATED` |
| `SIM-2026-11-04` | `[SIMULATED] Giving Tuesday Reminder` | 2026-11-24 | 2026-11 | 5100 | 2244 | 44.0 | `SIMULATED` |
| `SIM-2026-11-05` | `[SIMULATED] November Volunteer Callout` | 2026-11-28 | 2026-11 | 2750 | 880 | 32.0 | `SIMULATED` |

Each row's reported open rate is internally consistent with its opens and delivered counts. Descriptive totals across the five fictional rows are 20,450 delivered and 8,143 unique opens; no official monthly open-rate aggregate is computed because the monthly aggregation rule remains pending CWS confirmation (A-04).

---

## 8. Assumptions and Open Confirmations

| ID | Assumption or open point | Status / handling | Confirmation needed |
|---|---|---|---|
| A-01 | No usable CWS Flodesk export is available | Simulated example used; labelled `SIMULATED` in filename, every row, validator output, and report | CWS Flodesk account access, plan tier, export permission, and a real sample export |
| A-02 | Actual Flodesk export header names differ from the standardized template or require mapping | Template columns are defined import headers, not claimed raw Flodesk headers; actual export-to-template mapping to be agreed | CWS / project staff to share actual Flodesk campaign export columns |
| A-03 | Open basis is unique opens | Sample uses `unique_opens` with `unique_opens ≤ emails_delivered`; if Flodesk reports total opens, template and rules must be revised and versioned before live use | Confirm whether Flodesk exported Open Rate uses unique or total opens |
| A-04 | Monthly aggregation method is not decided | Import validates per-campaign rows; official monthly Email Open Rate aggregation (weighted by delivered vs. simple average) is explicitly out of scope for this subtask | CWS confirmation on official aggregation method |
| A-05 | Reporting period is a standard calendar month in IST; `send_date` is treated as the IST calendar date shown in Flodesk | Month equality enforced; timezone and late-open cut-off not verified | Confirm Flodesk export timezone and late-open handling with CWS |
| A-06 | Source-reported percentage is rounded and should agree with opens/delivered within ±0.5 percentage points | Consistency check is an import quality rule only, not a new official metric formula; tolerance can be adjusted if actual exports differ | Validate tolerance against a real Flodesk export once available |
| A-07 | Aggregate-only data with zero subscriber or donor personal data | Exact allowlist, PII header patterns, value checks, whole-file rejection; sample contains no personal data | CWS confirmation that the agreed manual export excludes subscriber PII |
| A-08 | Real data is not yet approved or connected | `MANUAL_EXPORT` rows rejected by default; local flag exists only for future testing and does not imply approval | Written CWS approval before importing real data |
| A-09 | Local template bounds (100 KB, 5,000 rows, delivered ≤ 10,000,000, years 2000–2099) are adequate | Documented limits in validator; adjust only if a real export legitimately exceeds them | Review limits against first real export |
| A-10 | Input is UTF-8 comma-separated CSV with standard quoting | Parser supports quoted fields, escaped quotes, CRLF/LF and optional UTF-8 BOM; no Excel locale or semicolon variant accepted | Confirm export settings with CWS |

---

## 9. Validation Implementation and Evidence

### 9.1 Implementation files (all inside the coding folder)

| File | Purpose |
|---|---|
| `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | Simulated 5-row sample using the defined template |
| `coding/validate-flodesk-email-open-rate.js` | Zero-dependency Node.js validator implementing Sections 4–6 |
| `coding/validate-flodesk-email-open-rate.test.js` | 20 `node:test` tests for acceptance, value rules, headers, labels, privacy, and parsing |
| `coding/package.json` | Local `npm test` and `npm run validate` scripts; no dependencies |
| `coding/README.md` | Coding-folder usage and simulated-data notice |
| `coding/validation-evidence.txt` | Captured test, sample validation, and privacy negative-control output |

### 9.2 Captured validation results

Commands run in `coding/` on Node.js v24.16.0 (validator requires Node.js 20 or newer):

```text
node --test validate-flodesk-email-open-rate.test.js
tests 20
pass 20
fail 0

node validate-flodesk-email-open-rate.js samples/flodesk-email-open-rate-2026-11-SIMULATED.csv
status: PASS
importable: true
simulated: true
dataLabel: SIMULATED
reportingMonth: 2026-11
totalRows: 5
rowsAccepted: 5
rowsRejected: 0
privacy.personalDataColumnsFound: []
privacy.personalDataValueMatches: 0
```

### 9.3 Test coverage summary

| Test area | Evidence | Result |
|---|---|---|
| Simulated sample acceptance | Bundled sample accepted with 5 rows, `SIMULATED` label, 0 errors | PASS |
| Header rules | Reordered columns accepted; missing, duplicate, unexpected, and PII columns rejected | PASS |
| Date and month rules | Invalid calendar date and month mismatch rejected | PASS |
| Numeric and cross-field rules | Zero delivered, opens > delivered, rate > 100, and inconsistent rate rejected | PASS |
| Identity and file coherence | Duplicate `campaign_id`, mixed months, mixed labels, blank/empty/header-only files rejected | PASS |
| Data label governance | `MANUAL_EXPORT` rejected by default, accepted only with explicit option; unknown label rejected | PASS |
| Privacy controls | `subscriber_email` column and email-like campaign name rejected; PII findings reported | PASS |
| CSV parsing | Malformed unclosed quote rejected | PASS |
| Total | 20 tests, 0 failures | PASS |

---

## 10. Done-When Traceability

| Requirement | Recorded evidence | Status |
|---|---|---|
| Supports a metric already in the dashboard plan | Email Open Rate (Flodesk), Task 1 Subtask 2 Section 4.5 and Subtask 3 Section 4.5 | PASS |
| Export or sample chosen and recorded | Flodesk campaign performance export, campaign-level monthly CSV; simulated sample file | PASS |
| Source recorded | Flodesk; manual monthly campaign CSV export route; no live API or account connection | PASS |
| Expected columns recorded | 8 defined columns in Section 4 and validator `REQUIRED_COLUMNS` | PASS |
| Acceptable values recorded | Column rules in Section 4, F/R rules in Section 5, validator checks and 20 tests | PASS |
| Assumptions recorded | A-01 to A-10 in Section 8 | PASS |
| Simulated status recorded | `SIMULATED` in filename, every sample row, validator output, disclaimer, and report | PASS |
| Donor/subscriber personal data excluded | Section 6 controls; sample contains no PII; negative-control rejection verified | PASS |
| Evidence available to reviewer | `coding/validation-evidence.txt` and sample CSV in Task 3 coding folder | PASS |

---

## 11. Limitations and Next Steps

### 11.1 Limitations of this subtask

- No CWS Flodesk data, account access, export, credentials, or approval exists; all sample values are fictional.
- Actual Flodesk export column names, plan tier, export location, and whether the export reports unique or total opens are unconfirmed.
- Official monthly Email Open Rate aggregation and late-open cut-off rules are not decided here.
- No database schema, import endpoint, upload UI, or persistence is implemented in Subtask 1; only the export choice, rules, simulated sample, and local validator exist.
- The validator is a local rule check and quality gate, not proof that a real Flodesk export matches the template.

### 11.2 Next steps

1. Share this export definition and template with CWS/project staff to obtain a real (or redacted) Flodesk campaign export and confirm actual column names.
2. Confirm with CWS whether Flodesk reports unique or total opens, the official monthly aggregation method, timezone, and late-open cut-off; version the template if the basis differs.
3. Obtain written approval and confirm export permissions before importing any real data.
4. In later Task 3 subtasks, map the confirmed real export into this template, reuse the validation rules, and define storage and import workflow for validated aggregate campaign rows only.
5. Keep every simulated artifact labelled `SIMULATED`; never relabel synthetic rows as real CWS data.

---

## 12. Conclusion

Task 3 Subtask 1 is complete as a definition and simulated-example deliverable. The team has chosen **Flodesk Email Open Rate campaign CSV**, a manual export supporting a metric already in the Version 1 dashboard plan, and recorded its source, 8 expected columns, acceptable values, file and privacy rules, assumptions, and simulated status. No usable CWS Flodesk export exists, so a clearly labelled simulated 5-campaign November 2026 sample is used; it contains only fictional aggregate rows and no personal data. The local validator confirms the sample passes all rules (5/5 rows) and that 20/20 tests — including privacy and malformed-input cases — pass. Real Flodesk integration and import remain pending CWS confirmation and approval.

---

## 13. References

| Ref | Source |
|---|---|
| R1 | `M2/TASK_1/Hexaverse_Milestone_2_Task_1_Subtask_2_Final.docx` — Metric selection; Section 4.5 Email Open Rate (Flodesk), Version 1 core metric |
| R2 | `M2/TASK_1/Hexaverse_Milestone_2_Task_1_Subtask_3_Final.docx` — Metric definition; Section 4.5 Email Open Rate, required data fields and limitations |
| R3 | `M2/TASK_1/Hexaverse_Milestone_2_Task_1_Subtask_4_Final_Submission.docx` — Source and refresh mapping; Section 4.5 Flodesk manual CSV route, validation requirements, privacy |
| R4 | `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` — Simulated 5-row sample (this folder) |
| R5 | `coding/validate-flodesk-email-open-rate.js` and `coding/validate-flodesk-email-open-rate.test.js` — Local validator and 20 tests (this folder) |
| R6 | `coding/validation-evidence.txt` — Captured validator test, sample validation, and privacy negative-control output (this folder) |
