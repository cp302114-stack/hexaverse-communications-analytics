# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 3: Import and Validate One Manual Export

# Build the Manual Upload Route

**Milestone 2 — Task 3 — Subtask 2**

**Repeatable Local Manual CSV Route · Manual Route and Data Labels · Source and Reporting Period Display · Validation Reuse · Simulated Sample Evidence**

**Document version 1.0 · 16 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 3 — Import and Validate One Manual Export |
| Subtask | Subtask 2 — Build the manual upload route |
| Task 3 assignee | CHIRANTH P |
| Subtask 2 assignee | HRUTHIK J |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Chosen metric and export | Email Open Rate — Flodesk campaign-level monthly CSV, as defined in Subtask 1 |
| Implemented route | Local manual upload route: `POST /api/manual-imports/flodesk-email-open-rate` |
| Import console | `http://127.0.0.1:4100` (default local address) |
| Label on route and data | `MANUAL` / `MANUAL_UPLOAD` / `MANUAL IMPORT`, source `Flodesk`, reporting period from `reporting_month` |
| Simulated status | **SIMULATED** — tested with the fictional November 2026 sample; not real CWS Flodesk data |
| Live Flodesk connection | **NOT CONNECTED** — no API call, credential, or CWS account access |
| Primary evidence | `coding/manual-upload-evidence.txt`; 34/34 automated tests passed; four real browser screenshots in `docs/screenshots/` |
| Result | Repeatable manual upload route and console built, tested, documented, and demonstrated with the simulated sample |

> **SIMULATED SAMPLE ONLY. MANUAL IMPORT ROUTE.** The route, interface, and imported rows are tested with the fictional five-campaign November 2026 sample created in Subtask 1. No live Flodesk connection, CWS account access, credentials, or written approval for real data is claimed. Uploaded data is accepted only through the local manual upload route and is labelled `MANUAL` and `SIMULATED`.

---

## Contents

1. Project Overview and Continuity from Subtask 1
2. Subtask Objective and Completion Criteria
3. Solution Overview and Implementation Files
4. Route Contract and Manual Labelling
5. Upload Interface and Teammate Usage
6. Validation Reuse, Repeatable Import, and Failure Handling
7. Privacy, Safety, and Honest Simulated Status
8. Testing and Captured Evidence
9. Done-When Traceability
10. Limitations and Next Steps
11. Conclusion
12. References

---

## 1. Project Overview and Continuity from Subtask 1

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2, Task 3 covers importing and validating one manual export for a metric already defined in the dashboard plan.

Task 3 Subtask 1 selected the **Flodesk Email Open Rate campaign-level monthly CSV**, defined its eight-column template, value and privacy rules, and a fictional five-campaign November 2026 sample marked `SIMULATED`. Subtask 1 also delivered a zero-dependency validator, `coding/validate-flodesk-email-open-rate.js`, covered by 20 passing tests.

Subtask 2 takes that validated import contract and makes it usable: it implements a simple, repeatable local route and console where a teammate can provide the chosen CSV file, see that the route and imported rows are manual, and view the source system and reporting period. The existing validator remains the single source of truth for file validation; no validation rules were bypassed or weakened.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Chosen file contract | Reused unchanged from Subtask 1 — 8-column Flodesk Email Open Rate template |
| Manual upload route | Built — local Node.js HTTP route with zero runtime dependencies |
| Upload console | Built — responsive browser interface served at `/` |
| Repeatable import | Upsert by `reporting_month` + `campaign_id`; repeat upload updates 5 rows, inserts 0 duplicates |
| Manual route labels | `MANUAL`, `MANUAL_UPLOAD`, `MANUAL IMPORT` returned in every route response and shown in the interface |
| Manual row labels | Every imported row and batch carries `manual: true`, `importMode: MANUAL`, route label, source, metric, reporting period, data label, batch ID, and disclaimer |
| Source and reporting period shown | Source `Flodesk`; reporting period derived from `reporting_month` (sample: `2026-11`) and shown in result, records table, history, and API |
| Validation reuse | All-or-nothing existing validator reused before any row is stored |
| Automated tests | 34/34 passed — 20 validator tests + 14 route/interface tests |
| Browser evidence | Four real Chrome screenshots from the running console |
| Live Flodesk connection | **NOT_CONNECTED — PENDING CWS CONFIRMATION** |
| Data label used in demonstration | **SIMULATED** — fictional campaign metrics only |

---

## 2. Subtask Objective and Completion Criteria

### 2.1 Objective from the task

Implement a simple, repeatable way to provide the chosen file to the dashboard. Label the route and imported data as manual, and show the source and relevant reporting period where available.

### 2.2 Done-when checklist

| Done-when requirement from the task | Where satisfied | Evidence |
|---|---|---|
| A teammate can use the route to upload the chosen file | Sections 4 and 5; `coding/manual-upload-server.js`; `coding/public/index.html` | `npm start` console with file picker and simulated-sample button; upload tests; screenshots 01–03 |
| The interface identifies it as a manual import | Sections 4 and 5; interface header, badges, route contract card, result metadata, tables | `MANUAL IMPORT ROUTE` pill, `MANUAL` and `MANUAL_UPLOAD` badges, `MANUAL IMPORT` route label in screenshot 01 |
| Repeatable way to provide the file | Sections 3, 4, and 6; upsert keyed by `reporting_month` + `campaign_id` | Repeat upload test and screenshot 03 — `updated: 5`, `inserted: 0`, total stored remains 5 |
| Route labelled as manual | Section 4; every API response includes manual route metadata | `/api`, `/api/health`, upload success/failure, records, history, and error responses |
| Imported data labelled as manual | Sections 4 and 6; store attaches labels to every row and batch | `manual: true`, `importMode: MANUAL`, `routeType: MANUAL_UPLOAD`, `importRouteLabel: MANUAL IMPORT` on rows and batches |
| Source shown where available | Sections 4 and 5; `sourceSystem: Flodesk`, `sourceLabel` on route and rows | Result metadata, records table Source column, history Source column, API fields |
| Reporting period shown where available | Sections 4 and 5; `reportingPeriod` derived from `reporting_month` | Result metadata, records table Reporting Period column, history Reporting Period column, filter query |

---

## 3. Solution Overview and Implementation Files

### 3.1 Approach

The route is a local Node.js HTTP server with no external runtime dependencies, located entirely inside `coding/`. It reuses the Subtask 1 validator and adds three layers:

1. **Transport and parsing** — accepts the chosen CSV by browser multipart upload (`file` field), raw `text/csv` with optional `X-Filename`, or `application/json` with `csvContent` and optional `filename`. Filenames are sanitized to a base name. Request bodies are capped at 256 KiB, and the validator additionally enforces its 100 KiB content limit.
2. **Validation and labelling** — passes the CSV content through `validateContent(csvContent, { includeRows: true })`. Only a file that fully passes is stored. The route decorates batches and rows with manual, source, metric, reporting-period, data-label, and disclaimer metadata.
3. **Repeatable local storage and console** — an in-memory manual import store upserts accepted rows by `reporting_month` + `campaign_id` and keeps batch history. A single-page console at `/` lets a teammate select or drag a CSV, upload the built-in simulated sample, and view results, stored records, validation errors, and import history.

### 3.2 Request flow

```text
Browser console (GET /) or teammate curl request
        |
        v
POST /api/manual-imports/flodesk-email-open-rate
  multipart "file" | text/csv + X-Filename | application/json {csvContent, filename}
        |
        v
Parse and sanitize request  --400/413/415--> labelled JSON error
        |
        v
Subtasks 1 validator (all-or-nothing)   --FAIL--> 422, no rows written, FAILED batch recorded
        |
        v PASS
In-memory store upsert by reporting_month + campaign_id
        |
        v
200 response with manual labels, source, reporting period, counts, rows, batch
        |
        v
Console refreshes records (GET .../records) and history (GET /api/manual-imports)
```

### 3.3 Implementation files

| File | Purpose |
|---|---|
| `coding/manual-upload-server.js` | Zero-dependency Node.js HTTP route, request parsing, validation integration, API endpoints, and static console delivery |
| `coding/manual-import-store.js` | In-memory manual import store with shared route/row labels, disclaimers, repeatable upsert, records query, and batch history |
| `coding/public/index.html` | Responsive manual upload console with manual labels, upload form, result panel, records table, and history table |
| `coding/validate-flodesk-email-open-rate.js` | Reused Subtask 1 validator, extended with an optional `includeRows: true` output that returns normalized accepted rows without changing default CLI or test behaviour |
| `coding/manual-upload-server.test.js` | 14 `node:test` route and interface tests using a real ephemeral server and real HTTP requests |
| `coding/run-manual-upload-evidence.js` | Repeatable evidence script that exercises the real local route and prints the captured evidence |
| `coding/manual-upload-evidence.txt` | Captured output from the evidence script |
| `coding/package.json` | Local scripts: `start`, `validate`, `test`, `test:validation`, `test:upload`, `evidence`; no dependencies |
| `docs/screenshots/01-manual-upload-console.png` | Real console before upload, showing manual route labels and route contract |
| `docs/screenshots/02-manual-upload-success.png` | Simulated sample accepted: inserted 5, reporting period `2026-11`, manual rows |
| `docs/screenshots/03-manual-upload-repeat-updated.png` | Same file uploaded again: updated 5, inserted 0, total stored 5, two history batches |
| `docs/screenshots/04-manual-upload-validation-failed.png` | Invalid date rejected with 422-style error panel; stored rows remain intact |

### 3.4 Architecture notes

- The server binds to `127.0.0.1` by default on port `4100`; tests use port `0` to allocate an ephemeral port.
- No database is required for this subtask. The in-memory store resets when the server stops, and uploaded files are not written to disk.
- The validator is called for every upload attempt; a failing upload records a `FAILED` batch but does not modify stored rows.
- The front end renders all dynamic values with HTML escaping before inserting them into the page.

---

## 4. Route Contract and Manual Labelling

### 4.1 API endpoints

| Method | Path | Purpose | Success response |
|---|---|---|---|
| `GET` | `/` | Manual upload console | HTML interface with manual labels |
| `GET` | `/api` | Route metadata, disclaimer, endpoint list | JSON route contract |
| `GET` | `/api/health` | Local route status and stored row count | JSON status including `importMode: MANUAL`, `liveConnectionStatus: NOT_CONNECTED` |
| `GET` | `/api/samples/flodesk-email-open-rate` | Download the labelled simulated sample CSV | CSV with `X-Sample-Data-Label: SIMULATED` and `X-Source-System: Flodesk` |
| `POST` | `/api/manual-imports/flodesk-email-open-rate` | Upload the chosen CSV manually | `200` success or `422` validation failure, both with manual route metadata |
| `GET` | `/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=YYYY-MM` | Read stored manual rows, optionally filtered by reporting period | JSON with `manual: true`, source, metric, reporting period, records, latest import |
| `GET` | `/api/manual-imports?limit=10` | Read manual import history, newest first | JSON list of batches with manual labels |

### 4.2 Labels applied to the route and every import

| Label field | Value | Where it appears |
|---|---|---|
| `manual` | `true` | Route metadata, upload responses, rows, batches, records, history |
| `importMode` | `MANUAL` | Route metadata, rows, batches, API responses, UI |
| `routeType` | `MANUAL_UPLOAD` | Route metadata, rows, batches, API responses, UI badges |
| `importRouteLabel` | `MANUAL IMPORT` | Route metadata, rows, batches, result metadata, API |
| `sourceSystem` | `Flodesk` | Route metadata, rows, batches, records and history tables, result metadata |
| `sourceLabel` | `Flodesk campaign performance CSV (manual upload)` | Route metadata, rows, batches, result metadata |
| `metric` | `Email Open Rate` | Route metadata, rows, batches, result metadata |
| `reportingPeriod` | Derived from validated `reporting_month` (sample: `2026-11`) | Upload response, rows, batches, records filter, UI result and tables |
| `dataLabel` / `data_label` | `SIMULATED` for the sample; `MANUAL_EXPORT` rejected by default | Route/rows/batches, UI badges and disclaimer |
| `liveConnectionStatus` | `NOT_CONNECTED` | Route metadata, health, UI result metadata |

### 4.3 Disclaimers and interface identification

- The console header identifies the page as `MANUAL IMPORT ROUTE`, displays `SIMULATED SAMPLE ONLY`, and states `LIVE FLODESK: NOT CONNECTED`.
- The route contract card repeats `MANUAL_UPLOAD`, `MANUAL`, `MANUAL IMPORT`, source `Flodesk`, metric `Email Open Rate`, reporting period from `reporting_month`, and `SIMULATED by default`.
- The upload result panel shows status badges (`SUCCESS` or `FAILED`, `MANUAL`, `MANUAL_UPLOAD`, `SIMULATED`), counts, route label, source, reporting period, batch ID, file name, and disclaimer.
- Every stored row is shown with a `MANUAL` badge and `SIMULATED` badge alongside its source and reporting period.
- Import history shows each attempt with batch ID, time, file name, source, reporting period, result, row counts, labels, and route type.

---

## 5. Upload Interface and Teammate Usage

### 5.1 Starting the route

Requires Node.js 20 or newer. In a terminal:

```bash
cd coding
npm start
```

The server prints a startup banner confirming `Import mode: MANUAL`, `Route type: MANUAL_UPLOAD`, `Source: Flodesk`, `Metric: Email Open Rate`, `Data label: SIMULATED sample only`, and `Live Flodesk connection: NOT_CONNECTED`, then serves the console at `http://127.0.0.1:4100`.

### 5.2 Uploading through the console

1. Open `http://127.0.0.1:4100` in a browser.
2. Either click **Upload simulated sample** to load and upload the built-in labelled sample, or drag a CSV onto the drop zone / click to browse and then click **Upload manual CSV**.
3. Review the **Manual upload accepted** panel: received, inserted, updated, and total stored counts; import mode, route label, source, metric, reporting period, data label, batch ID, and disclaimer.
4. Review the **Campaign rows from manual imports** table: each row shows its campaign, send date, reporting period, counts, open rate, source, `MANUAL` + `SIMULATED` labels, and batch ID.
5. Review **Manual import history** for every upload attempt, including rejected attempts.
6. To verify repeatability, upload the same file again: the summary shows `updated: 5`, `inserted: 0`, and total stored remains 5.

### 5.3 Uploading from the command line

With the server running, a teammate can upload the chosen file with `curl`:

```bash
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate \
  -F "file=@samples/flodesk-email-open-rate-2026-11-SIMULATED.csv"
```

Inspect the stored manual rows and history:

```bash
curl -s "http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11"
curl -s "http://127.0.0.1:4100/api/manual-imports?limit=10"
```

Alternative uploads accepted by the route:

```bash
# Raw CSV body with optional filename header
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate \
  -H "Content-Type: text/csv" \
  -H "X-Filename: flodesk-2026-11.csv" \
  --data-binary @samples/flodesk-email-open-rate-2026-11-SIMULATED.csv

# JSON wrapper
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate \
  -H "Content-Type: application/json" \
  --data-binary @upload-payload.json
```

### 5.4 Expected labels in the response

A successful upload response includes `status: SUCCESS`, `manual: true`, `importMode: MANUAL`, `routeType: MANUAL_UPLOAD`, `importRouteLabel: MANUAL IMPORT`, `sourceSystem: Flodesk`, `sourceLabel`, `metric: Email Open Rate`, `reportingPeriod`, `dataLabel`, `simulated`, `disclaimer`, `importBatchId`, `importedAt`, `fileName`, `summary`, `rows`, and `batch`. A validation failure returns HTTP `422` with `status: FAILED`, the same manual route labels, error details, validation/privacy results, summary, and the recorded `FAILED` batch.

---

## 6. Validation Reuse, Repeatable Import, and Failure Handling

### 6.1 Existing validation rules remain authoritative

The route does not implement a second, weaker validation path. Every upload body is passed to `validateContent(csvContent, { includeRows: true })` from the Subtask 1 validator. This preserves all file, header, value, cross-field, label, and privacy rules, including:

- exact 8-column allowlist with case-sensitive required columns;
- real calendar send dates within the reporting month;
- delivered/unique-opens/open-rate consistency;
- one reporting month and one data label per file;
- all-or-nothing acceptance;
- personal-data column and value rejection;
- `MANUAL_EXPORT` rejected by default until written CWS approval is recorded.

Validation is performed before the store is called for success. If validation fails, the route records a `FAILED` batch only, writes no rows, and returns error details without echoing personal values.

### 6.2 Repeatable upsert behaviour

The store keys each accepted row by `reporting_month:campaign_id`. On first upload of the sample, five rows are inserted (`MIMP-0001`). On a second upload of the same file (`MIMP-0002`), the same five keys are updated instead of duplicated: `received: 5`, `inserted: 0`, `updated: 5`, `totalStoredRecords: 5`. Stored rows are updated to the newest batch ID and metadata, while both upload attempts remain in history.

### 6.3 Failure and error handling

| Scenario | HTTP result | Stored rows | History |
|---|---|---|---|
| Valid sample upload | `200 SUCCESS` | 5 inserted | `SUCCESS` batch with counts and labels |
| Repeat valid upload | `200 SUCCESS` | 5 updated, no duplicates | New `SUCCESS` batch |
| Invalid date (`2026-11-31`) | `422 VALIDATION_FAILED` | Unchanged (0 if first attempt, 5 after prior success) | `FAILED` batch with error details |
| Personal data column (`subscriber_email`) | `422 VALIDATION_FAILED` with `PERSONAL_DATA_COLUMN` | Unchanged | `FAILED` batch; personal value not echoed |
| `MANUAL_EXPORT` label without approval | `422 VALIDATION_FAILED` with `UNCONFIRMED_LIVE_LABEL` | Unchanged | `FAILED` batch |
| Missing file / malformed JSON / missing `csvContent` | `400 INVALID_REQUEST` or `INVALID_JSON` | Unchanged | No batch recorded |
| Unsupported media type | `415 UNSUPPORTED_MEDIA_TYPE` | Unchanged | No batch recorded |
| Body over 256 KiB | `413 PAYLOAD_TOO_LARGE` | Unchanged | No batch recorded |
| Wrong method / unknown route | `405 METHOD_NOT_ALLOWED` / `404 NOT_FOUND` | Unchanged | No batch recorded |

All error responses include manual route metadata and the manual route disclaimer.

---

## 7. Privacy, Safety, and Honest Simulated Status

1. **No live connection.** The route makes no outbound requests to Flodesk or any external service. `liveConnectionStatus` is `NOT_CONNECTED` throughout.
2. **Simulated data focus.** The sample and console are explicitly labelled `SIMULATED`; the default upload path rejects `MANUAL_EXPORT` unless a future approved flow exists.
3. **Personal data rejected.** The validator rejects personal-data columns and email/phone-like values; the route returns only rule codes and column names, never the detected personal value. Negative-control evidence confirms the submitted email value is not present in the response.
4. **Local prototype boundaries.** The server binds to `127.0.0.1` by default and uses an in-memory store; uploaded files are not written to disk. The route has no API authentication or rate limiting and is documented as local development use only.
5. **Input limits and safe handling.** Request size is capped at 256 KiB; filenames are reduced to a sanitized base name; the console escapes all dynamic text before rendering.
6. **No fabricated approval or credentials.** Nothing in the implementation, output, or documentation claims CWS account access, export permission, or written approval.

---

## 8. Testing and Captured Evidence

### 8.1 Commands and results

Commands were run in `coding/` on Node.js v24.16.0 (requires Node.js 20 or newer):

```text
npm test
tests 34
pass 34
fail 0

(node --test validate-flodesk-email-open-rate.test.js manual-upload-server.test.js)
- 20 validator tests passed
- 14 manual upload route and interface tests passed

npm run evidence
wrote coding/manual-upload-evidence.txt
```

### 8.2 Route test coverage

| Test area | What is verified | Result |
|---|---|---|
| Route metadata | `/api` advertises `manual: true`, `MANUAL`, `MANUAL_UPLOAD`, `MANUAL IMPORT`, Flodesk, Email Open Rate, `NOT_CONNECTED`, simulated default, upload endpoint | PASS |
| Console interface | `/` HTML includes manual route title, `MANUAL_UPLOAD`, `MANUAL IMPORT`, Flodesk, Email Open Rate, file input, upload endpoint, reporting period, simulated and not-connected labels | PASS |
| Simulated sample download | `/api/samples/flodesk-email-open-rate` returns the sample CSV with `X-Sample-Data-Label: SIMULATED` and `X-Source-System: Flodesk` | PASS |
| First multipart upload | Sample accepted; 5 inserted; route and every row carry manual labels, source, metric, reporting period, batch, disclaimer | PASS |
| Repeat upload | Same keys updated; 0 inserted; 5 updated; total remains 5; history shows both batches newest first | PASS |
| Stored records query | Records endpoint returns manual labels, source, metric, reporting period, latest batch; filters valid/empty/invalid reporting periods correctly | PASS |
| JSON and text/csv uploads | JSON `csvContent` upload and raw `text/csv` upload with encoded `X-Filename` path are accepted and sanitized | PASS |
| Validation failure | Invalid date returns 422, writes no rows, records failed manual batch with error details | PASS |
| Personal data rejection | Extra `subscriber_email` column returns 422 with `PERSONAL_DATA_COLUMN`; personal value is not echoed; no rows stored | PASS |
| Post-failure preservation | Failed upload after a success leaves the five stored rows intact and records a failed batch | PASS |
| Label governance | `MANUAL_EXPORT` upload rejected by default with `UNCONFIRMED_LIVE_LABEL` | PASS |
| Request errors | Missing file, invalid JSON, missing content, wrong media type, oversized body, wrong method, unknown route return labelled errors with expected status codes | PASS |
| Health endpoint | `/api/health` reports manual route status and updates stored row count from 0 to 5 | PASS |
| Total | 14 route/interface tests plus 20 validator tests, 0 failures | PASS |

### 8.3 Captured evidence file

`coding/manual-upload-evidence.txt` records a real run against an ephemeral local server: route metadata, console marker checks, first upload summary and row metadata, repeat upload (`updated: 5`, `inserted: 0`), stored records and history, invalid-date rejection, personal-data rejection without value echo, and post-failure state showing 5 intact manual rows with history `MIMP-0001:SUCCESS`, `MIMP-0002:SUCCESS`, `MIMP-0003:FAILED`, `MIMP-0004:FAILED`.

### 8.4 Browser screenshots from the running console

All screenshots were captured in Chrome via Playwright against the real local route using real HTTP requests; no response was mocked.

![Manual upload console before upload with manual route labels and route contract](screenshots/01-manual-upload-console.png)

*Figure 1 — Manual upload console before upload: `MANUAL IMPORT ROUTE`, `MANUAL_UPLOAD`, `MANUAL IMPORT`, source Flodesk, Email Open Rate, simulated default, and live connection not connected.*

![Simulated sample uploaded successfully with 5 inserted rows labelled MANUAL](screenshots/02-manual-upload-success.png)

*Figure 2 — Simulated sample accepted: batch `MIMP-0001`, 5 received, 5 inserted, 0 updated, reporting period `2026-11`, all rows labelled `MANUAL` and `SIMULATED`.*

![Repeated upload updates 5 rows without duplicates](screenshots/03-manual-upload-repeat-updated.png)

*Figure 3 — Repeat upload of the same file: batch `MIMP-0002`, 5 updated, 0 inserted, total stored remains 5; history records both successful batches.*

![Invalid date upload rejected and previously stored rows remain intact](screenshots/04-manual-upload-validation-failed.png)

*Figure 4 — Invalid date rejected (`INVALID_SEND_DATE` on row 2), batch `MIMP-0003` marked `FAILED`, no rows added, and the five previously stored manual rows remain intact.*

---

## 9. Done-When Traceability

| Requirement | Evidence | Status |
|---|---|---|
| Simple, repeatable way to provide the chosen file | Local upload route supports multipart, raw CSV, and JSON; console file picker and simulated-sample button; repeat upload updates same rows | PASS |
| A teammate can use the route to upload the chosen file | Section 5 start/console/curl instructions; tests and screenshots from real server; default local URL `http://127.0.0.1:4100` | PASS |
| Label the route as manual | `manual: true`, `importMode: MANUAL`, `routeType: MANUAL_UPLOAD`, `importRouteLabel: MANUAL IMPORT` in metadata, responses, and console | PASS |
| Label imported data as manual | Store attaches manual labels to every row and batch; UI shows `MANUAL` badges on rows and history; tested on all stored rows | PASS |
| Show the source where available | `sourceSystem: Flodesk` and `sourceLabel` on route, rows, batches; UI Source columns and metadata | PASS |
| Show the relevant reporting period where available | `reportingPeriod` from validated `reporting_month`; shown in upload response, records/history, UI, and query filter | PASS |
| Interface identifies it as a manual import | Console header pill `MANUAL IMPORT ROUTE`, route contract `MANUAL IMPORT`, result badges `MANUAL` / `MANUAL_UPLOAD`, screenshots 01–04 | PASS |
| Existing import rules and privacy preserved | Validator reused unchanged as single validation gate; invalid/PII/`MANUAL_EXPORT` uploads rejected with no row writes | PASS |
| Evidence available to reviewer | `coding/manual-upload-evidence.txt`, `npm test` 34/34, four screenshots in `docs/screenshots/` | PASS |

---

## 10. Limitations and Next Steps

### 10.1 Limitations

- Storage is in memory only for this subtask; stored rows and history reset when the server stops, and uploaded file contents are not saved to disk.
- The route is a local prototype with no authentication, authorization, or rate limiting, bound to localhost by default and not intended for public deployment.
- No CWS Flodesk data or live connection exists; the interface and evidence use the fictional simulated sample only.
- The upload route validates and stores campaign rows; it does not yet compute or display the official monthly Email Open Rate aggregate, which remains pending CWS confirmation from Subtask 1.
- The interface and route labels `MANUAL_EXPORT` as unsupported until written CWS approval and an approved real-data workflow exist.

### 10.2 Next steps

1. Connect the store to the chosen dashboard persistence layer in a later subtask so manual imports survive restarts and feed dashboard metric calculations.
2. Add an explicit approved workflow for `MANUAL_EXPORT` data once written CWS approval and a real Flodesk campaign export are available.
3. Confirm the official monthly Email Open Rate aggregation rule and display it on the dashboard from stored manual rows.
4. Add authentication and deployment hardening if the upload route is ever moved beyond local development.

---

## 11. Conclusion

Task 3 Subtask 2 is complete. The team built a simple, repeatable local manual upload route and browser console for the Flodesk Email Open Rate campaign CSV chosen in Subtask 1. The route reuses the existing all-or-nothing validator, accepts multipart, raw CSV, and JSON uploads, upserts accepted rows without duplicates, records success and failure history, and rejects invalid, personal-data, and unapproved-label files without changing stored rows. The route, interface, every imported row, and every batch are explicitly labelled manual; the source `Flodesk` and the reporting period from `reporting_month` are shown throughout. All 34 automated tests pass, and real browser screenshots and a captured evidence file demonstrate a teammate uploading the simulated sample, repeating the upload without duplicates, and recovering from a rejected upload. The route remains local, simulated-data focused, and not connected to CWS Flodesk.

---

## 12. References

| Ref | Source |
|---|---|
| R1 | `docs/Hexaverse_Milestone_2_Task_3_Subtask_1.md` — Subtask 1 export choice, 8-column template, value and privacy rules, simulated sample |
| R2 | `coding/validate-flodesk-email-open-rate.js` — Subtask 1 validator reused as the single validation gate |
| R3 | `coding/manual-upload-server.js` — local manual upload route and API endpoints |
| R4 | `coding/manual-import-store.js` — manual labels, disclaimers, repeatable upsert store, records, and history |
| R5 | `coding/public/index.html` — manual upload console interface |
| R6 | `coding/manual-upload-server.test.js` — 14 route and interface tests; `coding/validate-flodesk-email-open-rate.test.js` — 20 validator tests |
| R7 | `coding/manual-upload-evidence.txt` — captured evidence run output |
| R8 | `docs/screenshots/01`–`04` — Chrome screenshots from the running manual upload console |
| R9 | `coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv` — fictional simulated 5-campaign sample used for evidence |
