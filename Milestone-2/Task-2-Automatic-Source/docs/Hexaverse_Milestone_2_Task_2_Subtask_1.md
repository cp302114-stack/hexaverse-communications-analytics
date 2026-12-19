# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 2: Connect and Test One Automatic Source

# Confirm the Approved Source and Access Route

**Milestone 2 — Task 2 — Subtask 1**

**Google Analytics 4 (GA4) · Website Sessions**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 2 — Connect and Test One Automatic Source |
| Subtask | Subtask 1 — Confirm the Approved Source and Access Route |
| Document version | 2.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Live GA4 integration | Proposed; pending authorization; not connected or tested |
| Synthetic testing route | Team-selected, implemented and locally tested; written approval pending |
| Synthetic dataset | 60 fictional daily records, provided as CSV and JSON |

> This report uses a clearly labelled synthetic dataset for local development and testing. It describes a proposed GA4 integration and does not report a live GA4 connection, real CWS analytics, or a completed permission check.

---

## 1. Project Overview

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). The dashboard is intended to bring communication and fundraising data from supported platforms into one place, reduce repetitive manual reporting, and give the organisation clear, consistent reporting.

The project follows a simple layered architecture:

```text
Data Sources → Data Retrieval → Validation → Standardization
             → PostgreSQL → Dashboard
```

Milestone 2, Task 2 introduces one automatic data source into this architecture. Subtask 1 is the starting point: it confirms which source is selected, which metric is required, how the team proposes to access the source, and what permissions that route needs. The selected source is **Google Analytics 4 (GA4)** and the selected metric is **Website Sessions**.

This report is limited to Subtask 1. The backend refresh workflow, secure configuration, and testing were completed under the other subtasks of Task 2 and are referred to only where they provide evidence for this report.

### 1.1 Status terms used in this report

Different stages of work are kept separate throughout this document:

| Term | Meaning |
|---|---|
| Proposed | A design or route the team recommends but has not implemented for live data |
| Implemented | Code, configuration, or data that exists in the repository |
| Tested | Behaviour observed by running the implementation locally |
| Requested | A message prepared for a recipient, but not necessarily sent |
| Approved | Written confirmation from an authorised person, referenced to evidence |

### 1.2 Current status at a glance

| Item | Status |
|---|---|
| Selected source and metric | GA4 Website Sessions (completed) |
| API and authorization route | Planned: GA4 Data API with read-only OAuth 2.0 |
| Permission verification | Pending confirmation — no contact or response recorded |
| Synthetic testing dataset | Prepared and verified: 60 fictional daily records (CSV and JSON) |
| Synthetic testing route | Team-selected, implemented, and locally tested; written approval pending |
| Automated tests | 37 passed, 0 failed (26 unit + 11 integration) |
| Live GA4 connection | Not demonstrated; no live API call has been made |

---

## 2. Subtask Objective

The objective of Subtask 1 is to establish a clear and accurate starting point for the automatic refresh work by:

1. Selecting one automatic data source and one metric.
2. Defining the data that must be retrieved, processed, and stored.
3. Describing a technically credible API and authorization route.
4. Recording the permissions that the route requires.
5. Checking the available project records for permission confirmation and stating what is still missing.
6. Identifying the blockers that prevent live integration.
7. Preparing a clearly labelled synthetic dataset for local development and testing.
8. Recording the approval status of the synthetic testing route.
9. Setting out the steps required before a live connection can be attempted.

### 2.1 Scope

| In scope | Out of scope |
|---|---|
| Selection of GA4 and the Website Sessions metric | A live GA4 connection |
| Proposed API and OAuth 2.0 access route | Real CWS analytics data |
| Permission requirements and current permission status | API credentials or property IDs |
| Access blockers and the permission process | Dashboard visual design and build |
| Synthetic dataset, implementation route, and synthetic-route approval status | Integration of other supported platforms |

---

## 3. Selected Automatic Source

The selected source is **Google Analytics 4 (GA4)**, Google's web and app analytics platform.

GA4 was selected for the following reasons:

- It is already part of the project's documented source landscape.
- Website Sessions is a foundational aggregate metric for communication reporting.
- GA4 provides an official, documented reporting interface: the Google Analytics Data API.
- Daily session data exercises the complete refresh lifecycle: source retrieval, validation, standardization, storage, repeatable refresh, and error handling.
- It provides aggregate counts only, which keeps the first integration small and privacy-conscious.

The selection is a project decision. It is **not** a statement that CWS has approved the integration or supplied access to a GA4 property.

### 3.1 Why this is a small and useful first dataset

The first automatic source is deliberately narrow:

- **One source:** GA4 only.
- **One metric:** Website Sessions (`sessions`).
- **One dimension:** `date`.
- **One row per day:** a daily aggregate count, not user-level records.
- **Latest 30 complete days:** enough to show daily variation and a repeatable refresh without building a large historical extract.

This scope is sufficient to demonstrate source resolution, validation, storage, duplicate prevention, and refresh reporting. It avoids users, engagement, conversions, campaign attribution, or fundraising data until the access route and metric definitions are confirmed.

---

## 4. Selected Metric and Technical Details

### 4.1 Metric definition

| Item | Definition |
|---|---|
| Metric | Website Sessions |
| GA4 metric | `sessions` |
| GA4 dimension | `date` |
| Grain | One row per calendar reporting date |
| Value type | Non-negative whole number |
| Reporting date format | `YYYY-MM-DD` |
| Intended reporting period | Latest 30 complete days, ending yesterday |
| Maximum records per refresh | 366 daily records |

### 4.2 Required data fields

| Field | Purpose | Form |
|---|---|---|
| `reporting_date` | Identifies the calendar day of the measurement | ISO date, for example `2026-12-01` |
| `sessions` | Daily website session count | Non-negative integer |
| `source` | Records where the row came from | `GA4` for live data; `synthetic_ga4` for the test dataset |
| `generated_at` | Records when the data was generated or retrieved | ISO 8601 timestamp with time zone |

### 4.3 How the data will be retrieved, processed, and stored

| Stage | Proposed behaviour for live GA4 data |
|---|---|
| Retrieval | Call the Google Analytics Data API with the approved property ID, the `date` dimension, the `sessions` metric, and the selected date range, using read-only OAuth 2.0 credentials |
| Processing | Convert the GA4 `YYYYMMDD` date format to `YYYY-MM-DD`; validate that every date is real, not in the future, and not duplicated; confirm every session count is a non-negative whole number |
| Standardization | Normalize each row to the common internal record shape `{ reportingDate, sessions }` used by the refresh workflow |
| Storage | Upsert one row per reporting date into PostgreSQL table `analytics.website_sessions`; record each attempt in `analytics.refresh_runs` |
| Presentation | Expose stored rows through the backend API so the dashboard can read them |

The synthetic workflow follows the same validation, standardization, storage, and presentation steps; only the source of the records differs.

### 4.4 Definition details to confirm during authorization

The following details depend on the GA4 property configuration and must be confirmed before any live data is treated as final:

- The property's reporting time zone, because the GA4 `date` dimension follows it.
- The property's session-counting settings, because the session definition is property-specific.
- Data freshness and late-arriving data, because recent dates can change before they settle.
- Thresholding, privacy settings, and data-retention limits, which can affect available aggregates.

The synthetic dataset does not model these behaviours; it exercises the refresh workflow only.

---

## 5. Proposed API and Authorization Route

### 5.1 Overview

The proposed route is a **read-only integration** with the Google Analytics Data API, authorized through **OAuth 2.0** with the read-only analytics scope.

```text
Approved CWS GA4 property
        ↓
Google Analytics Data API (properties.runReport)
        ↓
OAuth 2.0 read-only authorization
        ↓
Refresh service (retrieval)
        ↓
Validation and standardization
        ↓
PostgreSQL (analytics.website_sessions)
        ↓
Backend API → Dashboard
```

This is the **proposed** route. The Google portion of this diagram has not been connected or tested.

### 5.2 Google Analytics Data API

The Google Analytics Data API is the reporting interface for GA4. A reporting request specifies a property, a date range, dimensions, and metrics, and returns aggregate rows.

For this project, the API would be used to request:

- Dimension: `date`.
- Metric: `sessions`.
- Date range: the latest 30 complete days.
- Property: a GA4 property approved by CWS.

The API is suitable because it returns aggregate counts rather than user-level records and is the supported interface for programmatic GA4 reporting.

The following is an illustrative request shape only. It has not been executed, and no real property identifier is included.

```http
POST https://analyticsdata.googleapis.com/v1beta/properties/{PROPERTY_ID}:runReport
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json

{
  "dateRanges": [{ "startDate": "30daysAgo", "endDate": "yesterday" }],
  "dimensions": [{ "name": "date" }],
  "metrics": [{ "name": "sessions" }],
  "limit": 366
}
```

### 5.3 Authorization process

OAuth 2.0 allows the team's application to access reporting data with the property owner's consent, without sharing a password.

1. The GA4 property owner or authorized account administrator is identified.
2. Written permission is requested for the approved property (a test property if preferred by CWS).
3. A Google Cloud project and OAuth client are configured under an identity approved by CWS.
4. The property owner grants that identity read-only access to the approved GA4 property.
5. A user with authority over the property completes the Google consent screen.
6. The application receives an authorization code and exchanges it for access and refresh tokens.
7. Tokens are stored outside the repository, in environment variables or a secret manager.
8. The application uses the access token for reporting calls and the refresh token to obtain new tokens when required.

The proposed scope is:

```text
https://www.googleapis.com/auth/analytics.readonly
```

This scope permits read-only analytics access. No write, administrative, or configuration scope is proposed.

### 5.4 Route summary

| Element | Proposal |
|---|---|
| API | Google Analytics Data API (currently `v1beta`) |
| Call | `properties/{propertyId}:runReport` |
| Authorization | OAuth 2.0 |
| Scope | `https://www.googleapis.com/auth/analytics.readonly` |
| Access level | Read-only |
| Data requested | Daily aggregate `sessions` by `date`; no user-level data |
| Storage | PostgreSQL, one row per reporting date |
| Trigger | Manual HTTP refresh first; scheduling later |

---

## 6. Permission and Access Process

### 6.1 Proposed access process

| Step | Action | Output |
|---|---|---|
| 1 | Identify the GA4 property owner or authorized account administrator | A named contact with authority over the property |
| 2 | Request permission in writing | Written confirmation of the permitted property, scope, and restrictions |
| 3 | Obtain read-only property access | The approved identity can view reports for the property |
| 4 | Authorize the application with OAuth 2.0 using `analytics.readonly` | Access and refresh tokens held outside the repository |
| 5 | Store credentials securely | Values supplied through environment variables or a secret manager; never in source code or GitHub |
| 6 | Configure the application | Property ID, time zone, and retention or handling restrictions recorded |

A ready-to-send permission request (Message A) is provided at `docs/message-a-permission-request.md`. **Status: drafted, not sent.**

### 6.2 Current permission status

On 13 December 2026 the team checked the available project records for any evidence that permission had been requested or granted. The check covered the report, source-decision documents, secure-configuration notes, the Milestone 1 missing-evidence register, test logs, screenshots, and the repository file list. No email, message, meeting note, signed approval, or other written communication about GA4 access was found. This was an internal records check, not a completed external permission verification.

| Field | Recorded status |
|---|---|
| Record ID | PV-01 (`docs/permission-verification-record.md`) |
| Contact person | Not identified in project records; no contact name available |
| Role or relationship | Project supervisor or authorized CWS account owner would be appropriate; not recorded |
| Date and method of contact | No contact recorded |
| Permission requested | GA4 test or CWS property access, authorization method and account, read-only Data API permission, and any restrictions |
| Access granted, denied, or pending | **Pending confirmation — not granted and not denied** |
| GA4 test property available | Unknown; no test property has been identified or provided |
| CWS GA4 property available | Unknown; no property ID or access has been provided |
| Restrictions communicated | None communicated, because no response has been received |
| Supporting evidence | E-06 draft request; E-08 response pending; no written response exists |

### 6.3 Request, response, and authorization are separate

| Stage | Status |
|---|---|
| Permission request drafted | Complete — Message A and E-06 |
| Permission request sent | Not done |
| Response received | None |
| Permission granted | Not granted |
| Written authorization received | None |

A drafted message is not a sent request, and a sent request is not an approval. Only a written response from an authorized person can change the permission status.

### 6.4 What would count as confirmation

- A written reply from the CWS property owner or authorized project staff.
- A named property ID, or explicit approval to use a named test property.
- Read-only access granted to the team's Google identity or approved service account.
- Confirmation of the reporting time zone and any data-handling restrictions.

A verbal comment, a screenshot of the GA4 interface, or access to a property CWS does not own would not be sufficient.

### 6.5 Access blockers

| # | Blocker | Effect on the project | Resolution required |
|---|---|---|---|
| 1 | No written permission response | The team cannot confirm whether access is permitted | Send Message A and record the written response |
| 2 | No approved GA4 property or test property | The team cannot query real session data | CWS identifies an approved property and grants access |
| 3 | Read-only property permission not granted | Reporting calls would be rejected | CWS grants read-only property access to the approved identity |
| 4 | No OAuth client or credentials | No API call can be authenticated | Complete consent, configure the client, and store credentials outside the repository |
| 5 | Synthetic route approval pending | The current development route lacks formal written approval | Send Message B and record the written decision |

No access restriction has been communicated, because no permission response has been received. The absence of a communicated restriction is not permission to proceed.

---

## 7. Synthetic Testing Dataset

### 7.1 Purpose and justification

Authorized GA4 access is not currently available. To continue development without touching CWS accounts, the team prepared a **synthetic GA4-style dataset** for local development and testing. It exists to develop and validate the refresh workflow: dataset loading, validation, PostgreSQL persistence, repeatable refresh, duplicate prevention, audit history, and success and failure responses. It is not presented as actual CWS analytics and is not a substitute for a live GA4 connection.

### 7.2 Dataset files and fields

| File | Role |
|---|---|
| `data/synthetic-ga4-website-sessions.csv` | Flat-file dataset for inspection, import, and local development and testing |
| `data/synthetic-ga4-website-sessions.json` | Equivalent bundled dataset loaded by the implemented refresh source |

Both files contain the same 60 records. The CSV has the following columns:

| Column | Description | Example |
|---|---|---|
| `reporting_date` | Calendar date of the fictional measurement | `2026-12-12` |
| `sessions` | Fictional daily website sessions | `452` |
| `source` | Synthetic source identifier | `synthetic_ga4` |
| `generated_at` | Timestamp when the dataset was generated | `2026-12-13T00:00:00.000Z` |
| `data_label` | Required synthetic label carried on every row | `SYNTHETIC DATASET.` |

Every row is labelled `SYNTHETIC DATASET.`

### 7.3 Dataset content and verification

| Property | Verified value |
|---|---|
| Records | 60 daily records |
| Date range | 2026-10-14 to 2026-12-12 (60 consecutive days) |
| Unique dates | 60; no duplicate reporting dates |
| Date format | ISO `YYYY-MM-DD` |
| Sessions | Whole numbers from 358 to 674 |
| Weekday average | 592.1 sessions |
| Weekend average | 428.6 sessions |
| Day-to-day movement | 25 increases and 34 decreases, giving realistic variation |
| Source identifier | `synthetic_ga4` |
| Generation timestamp | `2026-12-13T00:00:00.000Z` |

The dataset deliberately shows lower weekend volumes and occasional increases and decreases. A unit test verifies the bundled dataset for record count, unique ordered ISO dates, non-negative integer sessions, weekday and weekend variation, the `synthetic_ga4` source label, the generation timestamp, and the exact disclaimer. The CSV was checked separately against the same requirements and against the JSON records; the verification output is saved in `docs/csv-dataset-verification.txt`.

First rows of the CSV:

| reporting_date | sessions | source | generated_at | data_label |
|---|---|---|---|---|
| 2026-10-14 | 538 | `synthetic_ga4` | `2026-12-13T00:00:00.000Z` | SYNTHETIC DATASET. |
| 2026-10-15 | 553 | `synthetic_ga4` | `2026-12-13T00:00:00.000Z` | SYNTHETIC DATASET. |
| 2026-10-16 | 550 | `synthetic_ga4` | `2026-12-13T00:00:00.000Z` | SYNTHETIC DATASET. |
| 2026-10-17 | 408 | `synthetic_ga4` | `2026-12-13T00:00:00.000Z` | SYNTHETIC DATASET. |
| 2026-10-18 | 409 | `synthetic_ga4` | `2026-12-13T00:00:00.000Z` | SYNTHETIC DATASET. |

### 7.4 How the synthetic data is used

- The implemented refresh source reads the bundled JSON dataset and returns records in the common internal shape `{ reportingDate, sessions }`.
- Rows written to PostgreSQL receive `data_mode = 'SYNTHETIC'` and the mandatory `source_label`; a caller cannot override the synthetic label.
- Windows longer than the 60-day dataset fall back to a deterministic generator, so the same date always produces the same fictional value.
- The CSV is the tabular form of the same data for local development, review, and import; it follows the same field rules as the stored records.
- Every API response, database row, log line, screenshot, and document generated by the workflow carries the synthetic label.

### 7.5 Synthetic route approval status

| Field | Record |
|---|---|
| Record ID | AR-01 (`docs/synthetic-route-approval-record.md`) |
| Proposed route | Locally prepared synthetic GA4-style dataset for local development and testing |
| Person responsible for approval | Project supervisor or authorized CWS project staff; name not recorded |
| Approval status | **Approval pending — written confirmation required from the project supervisor or authorized project staff** |
| Date of approval | Not approved |
| Scope proposed | Local development and testing only; no CWS data; no live GA4 connection |
| Conditions or restrictions | None documented |
| Supporting evidence | E-07 draft approval request; E-09 approval pending; no written approval exists |

The synthetic route is a **team-selected development approach**. It is implemented and locally tested, but it is not a CWS-approved route and must not be described as approved until written confirmation is recorded.

A ready-to-send approval request (Message B) is provided at `docs/message-b-synthetic-route-approval-request.md`. **Status: drafted, not sent.**

The approval block below remains blank until genuine written approval is received:

```text
Approved by:
Role:
Date:
Scope and conditions:
Period of approval:
Evidence reference:
```

---

## 8. Proposed Data Flow and Architecture

### 8.1 Technology stack

| Layer | Technology | Role | Status |
|---|---|---|---|
| Frontend | React and Tailwind CSS | Dashboard user interface that will read stored metrics through the backend API | Planned dashboard layer; not part of Subtask 1 |
| Backend | Node.js and Express | REST API, refresh orchestration, validation, error handling | Implemented and locally tested |
| Storage | PostgreSQL | Persistent storage of daily sessions and refresh audit runs | Implemented and locally tested |
| Future live source | Google Analytics Data API | Read-only GA4 reporting after written authorization | Planned; not connected or tested |
| Local development source | Synthetic CSV/JSON dataset | Fictional daily Website Sessions for local development and testing | Prepared; JSON loaded by the refresh source |

The current backend also serves a small static HTML test console used for manual checks and screenshots. The React and Tailwind dashboard frontend is part of the wider project architecture and has not been built in this subtask.

### 8.2 Workflow

```text
Data Source → Data Retrieval → Validation → Standardization → PostgreSQL → Dashboard
```

| Stage | Synthetic workflow (current) | Authorized GA4 workflow (future) |
|---|---|---|
| Data Source | Bundled synthetic dataset (`synthetic_ga4`) | Approved CWS GA4 property |
| Data Retrieval | Refresh source loads latest N records or uses the deterministic generator | GA4 Data API `runReport` with read-only OAuth 2.0 token |
| Validation | ISO date, real calendar date, non-negative whole number, duplicate, future-date, and size checks | Same validator |
| Standardization | Map `reporting_date` to `reportingDate` and keep `sessions` | Convert GA4 `YYYYMMDD` dates to `YYYY-MM-DD` and return the same record shape |
| PostgreSQL | Upsert into `analytics.website_sessions`; audit in `analytics.refresh_runs` | Same tables and repository |
| Dashboard | Backend API and local test console | React and Tailwind dashboard reading the same API endpoints |

### 8.3 Implemented refresh path

```text
POST /api/refresh/website-sessions
  → refreshService.executeRefresh()
  → source.resolveRecords()
  → validateSessionRecords()          (validation before any write)
  → createRefreshRun()               (status RUNNING)
  → transaction: upsert + mark SUCCESS
  → JSON summary (200) or controlled error (4xx/5xx)
```

The backend exposes the following endpoints:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/refresh/website-sessions` | Run a refresh |
| `GET` | `/api/website-sessions` | Read stored daily sessions |
| `GET` | `/api/refresh/runs` | Read refresh history |
| `GET` | `/api/health` | API and database health |
| `GET` | `/` | Local test console |

### 8.4 Storage design

| Table | Purpose | Key design |
|---|---|---|
| `analytics.website_sessions` | One row per reporting date | `reporting_date` is `UNIQUE`; `sessions >= 0` check; `data_mode`, `source_label`, and `refreshed_at` columns |
| `analytics.refresh_runs` | One row per refresh attempt | Status (`RUNNING`, `SUCCESS`, `FAILED`), input mode, counts, error code, timestamps |

`INSERT ... ON CONFLICT (reporting_date) DO UPDATE` inside a transaction makes the refresh repeatable. A second identical refresh updates the existing dates instead of duplicating them, and a failed transaction is rolled back without partial data.

### 8.5 Replacing the synthetic source with authorized GA4

The synthetic source implements the same `resolveRecords()` boundary that a future `createGa4Source` adapter will implement. Swapping the adapter changes only the source module:

1. Authenticate with the approved read-only identity.
2. Call `properties/{propertyId}:runReport` with the `date` dimension and `sessions` metric.
3. Convert each GA4 date from `YYYYMMDD` to `YYYY-MM-DD`.
4. Return the same `{ reportingDate, sessions }` records with `inputMode: 'GA4_DATA_API'`.

Validation, the repository, the transaction, the audit table, the API contract, and the dashboard do not need to change. Before a live run, the team must decide how existing synthetic rows for the same dates are handled, for example by clearing them or using a separate environment, and `data_mode` must be switched to `LIVE` only after authorization is confirmed.

---

## 9. Security and Privacy Considerations

### 9.1 Credential handling

| Control | Implementation |
|---|---|
| No credentials in source code | The application reads configuration from environment variables only |
| No secrets in GitHub | `.env` is ignored by `.gitignore`; `.env.example` contains placeholders only |
| No invented credentials | Future `GA4_PROPERTY_ID`, `GA4_CLIENT_ID`, `GA4_CLIENT_SECRET`, and `GA4_REFRESH_TOKEN` entries are blank and are not read by the current code |
| Startup validation | `env.js` fails clearly if `DATABASE_URL` is missing or invalid, without printing the connection string |
| Ignored local files | `node_modules/` and `.local-postgres/` are excluded from version control |

The synthetic workflow runs with no GA4 credentials at all. Only a PostgreSQL connection string is required for local operation.

### 9.2 Access and least privilege

- The future GA4 route requests only the read-only scope `https://www.googleapis.com/auth/analytics.readonly`.
- No write, administrative, or configuration scope is requested.
- The database user should have access only to the `analytics` schema.
- In a future deployment, the GA4 integration should use a dedicated read-only identity, with tokens held in a secret manager and rotated after a pilot or when access changes.
- A service-account JSON file must never be placed in the repository; if CWS approves a service account, it would be stored as a managed secret.

### 9.3 Privacy

- Only daily aggregate session counts and the reporting date are requested; no user-level or personal data is collected.
- The synthetic dataset contains fictional counts only. No CWS, donor, subscriber, or visitor data is used.
- Every stored synthetic row carries the synthetic label, so it cannot be mistaken for live CWS data if exported or displayed.

### 9.4 Application safeguards

- Validation runs before any database write, so an invalid payload cannot partially overwrite stored data.
- Logs redact sensitive keys such as password, token, secret, authorization, and connection string.
- Error responses are generic: a database outage returns 503 without the host, user, or password.
- Database writes occur inside a transaction with controlled rollback.

### 9.5 Security limitations

- The API is unauthenticated and intended for local development only.
- No production secret manager is configured for this student project.
- The GA4 credential variables are placeholders for a future approved integration and have not been tested against Google.

---

## 10. Evidence and Implementation Status

### 10.1 Requirement status

| Requirement | Status | Evidence |
|---|---|---|
| Source selection | Completed | GA4 Website Sessions selected (Sections 3–4; `docs/source-access-decision.md`) |
| API route | Planned | GA4 Data API and read-only OAuth 2.0 (`analytics.readonly`); proposed request shape in Section 5; `docs/source-access-decision.md` |
| Permission verification | Pending confirmation — no contact or written response recorded | PV-01 (`docs/permission-verification-record.md`); Message A drafted, not sent (E-06); response evidence pending (E-08) |
| Synthetic testing route | Team-selected; implemented and locally tested; written approval pending | AR-01 (`docs/synthetic-route-approval-record.md`); Message B drafted, not sent (E-07); approval pending (E-09); dataset E-01/E-12; tests E-02/E-05 |
| Live API connection | Not demonstrated — not tested | No live API call exists in the code; no property ID, OAuth credential, or API response is available (E-10) |

### 10.2 Verified implementation results

| Check | Verified result |
|---|---|
| First refresh | HTTP 200; `inputMode: SYNTHETIC_DATASET`; 30 inserted; 30 total stored |
| Repeated refresh | HTTP 200; 0 inserted; 30 updated; 30 total stored (no duplicates) |
| Stored records | 30 rows; 30 distinct dates; all `dataMode: SYNTHETIC`; one synthetic label |
| Stored date range | 2026-11-13 to 2026-12-12 |
| Invalid date | HTTP 422; no rows written; failed run recorded |
| Negative sessions | HTTP 422; no rows written |
| Missing or empty input | HTTP 422; no rows written |
| Rejected payload protection | Existing stored value unchanged after a 422 response |
| Database unavailable | HTTP 503; no credentials in the response |
| Save failure | HTTP 500; transaction rolled back; run marked failed |
| Automated test suite | 37 passed, 0 failed (26 unit + 11 integration) |
| Screenshots | 11 captured from the running local application (recaptured 2026-12-16) |

### 10.3 Evidence register

| Evidence ID | Evidence description | Date | Status | Location |
|---|---|---|---|---|
| E-01 | Synthetic GA4-style dataset, 60 fictional daily records (JSON) | 2026-12-13 | Available and verified | `data/synthetic-ga4-website-sessions.json` |
| E-02 | Dataset validation tests, 4 cases | 2026-12-13 | Passed | `tests/unit/syntheticDataset.test.js` |
| E-03 | Refresh execution output, including insert and update runs | 2026-12-13 | Verified | `docs/relevance-improvement-evidence.txt` |
| E-04 | Database verification of rows, dates, and labels | 2026-12-13 | Verified | `docs/database-verification.txt` |
| E-05 | Full automated test suite, 37 tests | 2026-12-16 | 37 passed, 0 failed | `docs/test-run-output.txt` |
| E-06 | Permission-request message, Message A | 2026-12-13 | Drafted, not sent | `docs/message-a-permission-request.md` |
| E-07 | Synthetic-route approval request, Message B | 2026-12-13 | Drafted, not sent | `docs/message-b-synthetic-route-approval-request.md` |
| E-08 | Permission response from CWS or project staff | — | Pending; no response exists | None |
| E-09 | Written approval of the synthetic route | — | Pending; no approval exists | None |
| E-10 | CWS GA4 property access or credentials | — | Pending; not provided | None |
| E-11 | Local implementation screenshots | 2026-12-16 | Available (11 screenshots) | `screenshots/` |
| E-12 | Synthetic GA4-style dataset, 60 fictional daily records (CSV) | 2026-12-16 | Available and verified | `data/synthetic-ga4-website-sessions.csv` |

Unavailable evidence is marked pending. No evidence ID refers to a document or message that does not exist.

### 10.4 Pending confirmations and limitations

- No written permission response from the CWS account owner or project staff exists (PV-01 pending).
- No written approval of the synthetic testing route exists (AR-01 pending).
- No CWS GA4 property, approved test property, property ID, or credentials are available.
- No live GA4 API call or live data retrieval has been performed.
- The synthetic dataset does not model CWS traffic, time zone, session settings, thresholding, or late-arriving data.
- The refresh is manually triggered; no scheduler or concurrent-refresh lock is included.
- The API is unauthenticated and intended for local development only.
- The unique key is the reporting date alone; overlapping synthetic rows must be cleared or isolated before live data is loaded.

### 10.5 Permission verification and approval status

This section consolidates the permission and approval evidence for Subtask 1 and Task 2. Both records remain pending; no external permission verification or written approval is claimed.

| Check or record | Evidence and current status |
|---|---|
| Internal records check — 13 December 2026 | The team checked the available project records for any evidence that permission had been requested or granted: this report, the source-access decision, secure-configuration notes, the Milestone 1 missing-evidence register, test logs, screenshots, and the repository file list. No email, message, meeting note, signed approval, or other written communication about GA4 access or the synthetic test route was found. |
| PV-01 — permission verification (`docs/permission-verification-record.md`) | **Pending confirmation.** Contact person, role, date, and method are not recorded. No request is recorded as sent and no response has been received. GA4 property access, test-property availability, and any restrictions remain unknown. Evidence: E-06 draft request; E-08 response pending. |
| AR-01 — synthetic test route approval (`docs/synthetic-route-approval-record.md`) | **Approval pending.** The route is team-selected, implemented, and locally tested only. The approving person is not recorded, the date of approval is "Not approved", and no conditions or written approval exist. Evidence: E-07 draft request; E-09 approval pending. |
| Message A — permission request (`docs/message-a-permission-request.md`) | Prepared 13 December 2026. **Status: drafted, not sent.** |
| Message B — synthetic-route approval request (`docs/message-b-synthetic-route-approval-request.md`) | Prepared 13 December 2026. **Status: drafted, not sent.** |
| External verification with CWS or project staff | **Not performed.** No contact record exists, and the internal records check is not a substitute for a response from the CWS account owner or project staff. |

**Required next action:** send Message A and Message B, record the recipient's name, role, date, method, and written response, and update PV-01 and AR-01 only when genuine written confirmation is received. Until then, the authorised access route remains the proposed read-only GA4 Data API route, and the current implementation remains a labelled synthetic refresh with no live platform connection.

---

## 11. Conclusion

Subtask 1 has established the starting point for the automatic source refresh work.

**Completed:** Google Analytics 4 and the Website Sessions metric are selected. The metric definition, required fields, and the proposed read-only GA4 Data API route with OAuth 2.0 are documented. The permission and access process is defined, and the current permission status is recorded accurately as pending confirmation. A clearly labelled synthetic dataset of 60 consecutive fictional days is prepared and verified in CSV and JSON. The refresh workflow is implemented and tested locally, with 37 automated tests passing and 11 genuine screenshots captured (recaptured on 16 December 2026).

**Pending:** Written permission from the CWS account owner or project staff and written approval of the synthetic testing route have not been received. Both request messages are drafted but not sent. No GA4 property, credential, or live API response exists, so no live connection is claimed.

The next actions are to send Message A (permission verification) and Message B (synthetic-route approval), record the responses, and update PV-01 and AR-01. If permission is granted, the team will obtain the property ID, reporting time zone, and read-only access, then add the GA4 adapter behind the existing `resolveRecords()` boundary without changing the database or dashboard architecture.

---

## 12. References

- Google, "Google Analytics Data API," Google for Developers. https://developers.google.com/analytics/devguides/reporting/data/v1
- Google, "Method: properties.runReport," Google Analytics Data API reference. https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
- Google, "Using OAuth 2.0 to Access Google APIs," Google Identity. https://developers.google.com/identity/protocols/oauth2
- Google, "GA4 dimensions and metrics," Google Analytics Help. https://support.google.com/analytics/answer/9143382
- Google, "Add, edit, and delete users and user groups," Google Analytics Help. https://support.google.com/analytics/answer/9305587
- Hexaverse, "Source and Access Route Decision," `docs/source-access-decision.md`, 2026.
- Hexaverse, "Permission Verification Record," `docs/permission-verification-record.md`, 2026.
- Hexaverse, "Synthetic Route Approval Record," `docs/synthetic-route-approval-record.md`, 2026.
- Hexaverse, "Refresh Implementation," `docs/refresh-implementation.md`, 2026.
- Hexaverse, "Secure Configuration," `docs/secure-configuration.md`, 2026.
- Hexaverse, "Success and Failure Test Report," `docs/success-failure-test-report.md`, 2026.
- Hexaverse, "Synthetic dataset," `data/synthetic-ga4-website-sessions.csv` and `data/synthetic-ga4-website-sessions.json`, 2026.
