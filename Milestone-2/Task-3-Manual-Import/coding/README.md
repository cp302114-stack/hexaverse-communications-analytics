# Coding — Flodesk Email Open Rate Validator and Manual Upload Route

This folder contains the simulated example, validation code, and local manual upload route for **Milestone 2, Task 3 — Import and Validate One Manual Export**:

- **Subtask 1:** choose the export and define its import rules (`validate-flodesk-email-open-rate.js`).
- **Subtask 2:** build the manual upload route and interface (`manual-upload-server.js`, `manual-import-store.js`, `public/index.html`).
- **Subtask 3:** add and test import checks (`test-files/`, `run-import-checks.js`, `import-checks.test.js`) with actionable error `fix` hints in the validator and console.

> **SIMULATED SAMPLE ONLY. MANUAL IMPORT ROUTE.** Every row in `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` is fictional, aggregate campaign-level data. It is not real CWS Flodesk data, no CWS account or credential is used, and no live Flodesk connection or CWS approval is claimed. Imported records are stored in memory for local prototyping only and reset when the server stops.

## Files

| File | Purpose |
|---|---|
| `samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` | Fictional 5-campaign, November 2026 sample using the defined 8-column import template and `SIMULATED` label on every row |
| `validate-flodesk-email-open-rate.js` | Zero-dependency Node.js validator implementing the header, value, cross-field, privacy, and label rules; every error includes `scope`, `code`, `message`, and an actionable `fix` hint; optional `includeRows: true` returns normalized accepted rows |
| `validate-flodesk-email-open-rate.test.js` | 20 tests covering acceptance of the sample and rejection of invalid or personal-data inputs |
| `test-files/` | Valid and altered simulated CSV fixtures used by the import checks, each with an expected outcome documented in `test-files/README.md` |
| `run-import-checks.js` | Fixture check runner: validates each fixture, compares actual status/rows/error codes/row/field/fix against expectations, and prints a clear PASS/FAIL report |
| `import-checks.test.js` | 12 tests covering every fixture case, clear error/fix details, no personal-value echo, and consistent error shape |
| `manual-import-store.js` | In-memory manual import store with route/row labels, disclaimers, repeatable upsert, records query, and batch history |
| `manual-upload-server.js` | Zero-dependency local Node.js HTTP route serving the manual upload console and API endpoints |
| `public/index.html` | Responsive manual upload console showing manual labels, source, reporting period, results, validation errors with `Fix:` hints, stored rows, and history |
| `manual-upload-server.test.js` | 14 route and interface tests using real HTTP requests against an ephemeral server |
| `run-manual-upload-evidence.js` | Evidence script that exercises the real route and prints captured evidence |
| `manual-upload-evidence.txt` | Captured output from the evidence script |
| `import-checks-evidence.txt` | Captured output from `run-import-checks.js` (6/6 fixture checks matched) |
| `validation-evidence.txt` | Captured validator test, sample-validation, and privacy negative-control output |
| `package.json` | Local scripts only; no runtime dependencies |

## Run

Requires Node.js 20 or newer.

```bash
cd coding
npm test
npm run validate
npm run checks
npm run evidence
```

Or run the individual suites:

```bash
npm run test:validation
npm run test:upload
npm run test:checks
```

`npm test` runs 46 tests across the validator (20), manual upload route (14), and import checks (12). `npm run checks` accepts the valid fixture with 5 rows and rejects all five altered fixtures with 0 rows accepted, clear row/field details, and a fix hint for each error.

### Manual upload console and route

```bash
npm start
```

The server starts on `http://127.0.0.1:4100` by default (override with `HOST`/`PORT`). Open the URL, click **Upload simulated sample** or choose a CSV, and review the result, stored rows, and history. The interface shows `MANUAL IMPORT ROUTE`, `MANUAL_UPLOAD`, `MANUAL IMPORT`, source `Flodesk`, reporting period `2026-11` for the sample, and `SIMULATED` labels.

Command-line upload:

```bash
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate \
  -F "file=@samples/flodesk-email-open-rate-2026-11-SIMULATED.csv"
```

Other accepted upload formats are raw `text/csv` with an optional `X-Filename` header, or `application/json` with `{ "csvContent": "...", "filename": "..." }`.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Manual upload console |
| `GET` | `/api` | Route metadata, manual labels, endpoint list |
| `GET` | `/api/health` | Local route status and stored row count |
| `GET` | `/api/samples/flodesk-email-open-rate` | Download the labelled simulated sample CSV |
| `POST` | `/api/manual-imports/flodesk-email-open-rate` | Upload a manual CSV (multipart `file` field, `text/csv`, or JSON) |
| `GET` | `/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=YYYY-MM` | Read stored manual records for a reporting period |
| `GET` | `/api/manual-imports?limit=10` | Read manual import history, newest first |

## Behaviour notes

- **Manual labels:** route metadata, successful/failed responses, stored rows, and batches include `manual: true`, `importMode: "MANUAL"`, `routeType: "MANUAL_UPLOAD"`, `importRouteLabel: "MANUAL IMPORT"`, `sourceSystem: "Flodesk"`, `metric: "Email Open Rate"`, and `liveConnectionStatus: "NOT_CONNECTED"`.
- **Source and reporting period:** each stored row and batch records source `Flodesk` and `reportingPeriod` derived from the validated `reporting_month`. Records can be filtered by `reportingPeriod`.
- **Repeatable upsert:** accepted rows are keyed by `reporting_month` + `campaign_id`; uploading the same file again updates the same five rows and creates no duplicates.
- **Validation failure:** the existing validator is reused; an invalid, personal-data, or unapproved-label upload returns HTTP 422, writes no rows, leaves previously stored rows intact, and records a `FAILED` batch. Every validation error in CLI, API, and console output includes `scope`, `code`, `message`, and a `fix` hint, with `row` and `field` for row errors.
- **Import checks:** `npm run checks` runs six simulated fixtures: one valid file and five altered files (missing column, unexpected column, invalid send date, inconsistent open rate, personal-data column). Altered files are never partially accepted: `rowsAccepted` is 0 and the error names the row/field and what to correct.
- **Privacy:** personal-data columns and values are rejected without echoing detected personal values. Uploaded files are not stored on disk.
- **Local prototype limits:** in-memory storage, 256 KiB request body limit (validator content limit 100 KiB), sanitized file names, no authentication or rate limiting; intended for local development use only.

The validator exits `0` only when the whole file passes. Any file-level or row-level error causes exit `1` and makes the whole file non-importable (all-or-nothing).

Optional flag for a future authorized real export:

```bash
node validate-flodesk-email-open-rate.js <file.csv> --allow-manual-export
```

`MANUAL_EXPORT` is rejected by default because written CWS approval for real data is not recorded; the flag only permits local validation testing and does not imply approval or connection.

## Defined template columns

`campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label`

Full rules, assumptions, privacy exclusions, and evidence are in `../docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md`, `../docs/Hexaverse_Milestone_2_Task_3_Subtask_2.md`, and `../docs/Hexaverse_Milestone_2_Task_3_Subtask_3.md`.
