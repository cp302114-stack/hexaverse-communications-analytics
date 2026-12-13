# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 2 — Subtask 1

# Confirm the Approved Source and Access Route

| Document control | |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse |
| Milestone / Task | Milestone 2, Task 2 — Automatic Source Refresh |
| Subtask | Subtask 1 — Confirm the Approved Source and Access Route |
| Document version | 1.0 |
| Date | 13 December 2026 |
| Client | Centre for Wildlife Studies |
| Integration status | Proposed access route; pending CWS authorization |

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS**
>
> No CWS GA4 property, API credential, or CWS authorization is available to the team. This document describes a proposed integration and a labelled synthetic testing approach. It does not report a live connection.

---

## 1. Introduction

The Hexaverse project is developing a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). The dashboard is intended to bring together communication and fundraising data from supported platforms, reduce repetitive manual reporting, and provide clear, consistent reporting for the organisation.

The project follows this proposed architecture:

```text
Data Sources → Data Ingestion → Validation and Processing
             → PostgreSQL Database → Analytics → Dashboard
```

This subtask concerns the first stage of that architecture: the selection of one automatic data source and the confirmation of how the team proposes to access it. The selected source is Google Analytics 4 (GA4), and the selected metric is Website Sessions.

The document records the source and metric, the data required, the proposed API and authorization route, the actual access and permission status, the current blockers, the interim synthetic testing approach, and the next steps. It is a planning and access-confirmation document. It is not a report of a completed live integration.

---

## 2. Objective of Subtask 1

The objective of Subtask 1 is to establish a clear and accurate starting point for the automatic refresh work by:

1. Selecting one automatic data source and one metric.
2. Defining the data that must be retrieved and stored.
3. Describing a technically credible access route.
4. Recording the permissions that the route requires.
5. Documenting the current access status without overstating it.
6. Identifying the blockers that prevent live integration.
7. Defining a safe interim approach for development and testing.
8. Setting out the steps required before a live connection can be attempted.

### Scope

| In scope | Out of scope |
|---|---|
| Selection of GA4 and the Website Sessions metric | A live GA4 connection |
| Proposed API and OAuth 2.0 access route | Real CWS analytics data |
| Required permissions and current access status | API credentials or property IDs |
| Access blockers and mitigation | Dashboard visual design |
| Interim synthetic testing approach | Integration of the other supported platforms |

---

## 3. Selected Automatic Data Source

The selected source is **Google Analytics 4 (GA4)**, Google's web and app analytics platform.

GA4 was selected for the following reasons:

- It is already part of the project's documented source landscape.
- Website Sessions is a foundational aggregate metric for communication reporting.
- GA4 provides an official, documented reporting interface, the Google Analytics Data API.
- Daily session data supports a realistic test of the full refresh lifecycle: source retrieval, validation, storage, repeatable refresh, and error handling.

The selection is a project decision. It is **not** a statement that CWS has approved the integration or provided access to a GA4 property.

---

## 4. Selected Metric and Required Data

### 4.1 Metric definition

| Item | Definition |
|---|---|
| Metric | Website Sessions |
| GA4 metric | `sessions` |
| GA4 dimension | `date` |
| Grain | One row per calendar reporting date |
| Value type | Non-negative whole number |
| Reporting date format | `YYYY-MM-DD` |
| Proposed reporting period | Trailing 30 complete days, ending yesterday |
| Maximum records per refresh | 366 daily records |

### 4.2 Required data fields

| Field | Purpose | Expected form |
|---|---|---|
| Reporting date | Identifies the calendar day for the measurement | ISO date, for example `2026-12-01` |
| Daily website session count | The metric value for that day | Non-negative integer |
| Source identification | Records where the data came from | Constant value `GA4` |
| Retrieval or refresh timestamp | Records when the row was retrieved or refreshed | ISO 8601 timestamp with time zone |

### 4.3 Definition details to confirm during authorization

The following details depend on the CWS property configuration and must be confirmed before any live data is treated as final:

- The property's reporting time zone, because the GA4 `date` dimension follows it.
- The property's session-counting settings, because session definitions are configuration-dependent.
- Data freshness and late-arriving data, because recent dates can change before they settle.
- Thresholding, privacy settings, and data-retention limits, which can affect available aggregates.

The synthetic source used for development does not model these behaviours. It exercises the refresh workflow only.

---

## 5. Proposed API and Access Route

### 5.1 Overview

The proposed route is a **read-only integration** with the Google Analytics Data API, authorized through **OAuth 2.0**.

```text
Approved CWS GA4 property
        ↓
Google Analytics Data API (runReport)
        ↓
OAuth 2.0 read-only authorization
        ↓
Refresh service (ingestion)
        ↓
Validation and processing
        ↓
PostgreSQL (analytics.website_sessions)
        ↓
Analytics and dashboard
```

This is the **proposed** route. No part of the Google portion of this diagram is currently connected.

### 5.2 Purpose of the Google Analytics Data API

The Google Analytics Data API is the reporting interface for GA4. It accepts a reporting request that specifies a property, a date range, dimensions, and metrics, and returns aggregate rows.

For this project, the API would be used to request:

- Dimension: `date`.
- Metric: `sessions`.
- Date range: the selected reporting period.
- Property: a property approved by CWS.

The API is suitable because it is read-only for reporting, returns aggregate counts rather than user-level records, and is the supported interface for programmatic GA4 reporting.

### 5.3 Proposed authorization process

OAuth 2.0 allows the team's application to access reporting data with the property owner's consent, without sharing a password.

The proposed process is:

1. A Google Cloud project and OAuth client are created for the integration, under an identity approved by CWS.
2. CWS grants that identity read access to the approved GA4 property.
3. A user with authority over the property completes the Google consent screen.
4. The application receives an authorization code and exchanges it for access and refresh tokens.
5. Tokens are stored outside the source repository, in environment variables or a secret manager.
6. The application uses the access token for reporting calls and the refresh token to obtain new access tokens when required.

The proposed scope is:

```text
https://www.googleapis.com/auth/analytics.readonly
```

This scope permits read-only analytics access. No write, administrative, or configuration scope is proposed.

### 5.4 Proposed request shape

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

A future implementation would convert the GA4 `YYYYMMDD` date response into `YYYY-MM-DD` before validation and storage, and would record the retrieval timestamp with each refresh.

### 5.5 Route summary

| Element | Proposal |
|---|---|
| API | Google Analytics Data API (currently `v1beta`) |
| Call | `properties/{propertyId}:runReport` |
| Authorization | OAuth 2.0 |
| Scope | `analytics.readonly` |
| Access level | Read-only |
| Data requested | Daily aggregate session counts |
| Storage | PostgreSQL, one row per reporting date |
| Trigger | Manual refresh first; scheduling later |

---

## 6. Permissions and Current Access Status

The integration requires property-level read access and a completed OAuth authorization. Neither is currently available.

### 6.1 Required permissions

| Requirement | Purpose |
|---|---|
| Access to an approved GA4 property | Allows the team to request that property's data |
| Read-only property permission | Allows reporting without changing settings or data |
| `analytics.readonly` OAuth scope | Limits the application to read operations |
| OAuth client configuration | Identifies the application during consent |
| Secure token storage | Prevents credential exposure |

### 6.2 Confirmed access status

As at 13 December 2026:

- No CWS GA4 property access has been provided to the student team.
- No approved GA4 test property is currently available.
- No authorized API credentials have been provided.
- No CWS authorization or permission has been confirmed.
- No live API connection or successful live data retrieval has been completed.

This document does not claim that CWS approved the integration, that credentials exist, or that the API has been tested successfully. The proposed route is technically credible, but it remains unverified against a real property.

---

## 7. Current Access Blockers

| # | Blocker | Effect on the project | Resolution required |
|---|---|---|---|
| 1 | Access to an approved GA4 property is required | The team cannot query real session data | CWS identifies an approved property and grants access |
| 2 | Appropriate read-only permissions must be granted | Reporting calls would be rejected without property access | CWS grants read-only property permission to the approved identity |
| 3 | OAuth authorization and credential configuration must be completed securely | No authorized tokens exist, so no API call can be authenticated | Complete consent, configure the client, and store tokens outside the repository |
| 4 | A permitted test environment or authorized property is needed | Live integration cannot be validated safely | CWS provides a test property or explicitly authorizes testing against a named property |

These blockers are organisational and access-related, not defects in the proposed design. They must be resolved before live integration work begins.

---

## 8. Interim Synthetic Testing Approach

Because live CWS access is unavailable, the team plans to use **locally generated synthetic GA4-style daily session records** to develop and test the backend workflow.

The proposed synthetic source will:

- Generate deterministic daily session records without any network call.
- Use dates ending yesterday, so no future dates are produced.
- Return the same record shape that an authorized GA4 adapter will return.
- Allow the workflow to be tested without Google credentials.

The synthetic data will be used to test:

- Date and numeric validation.
- Database insertion and the unique reporting-date constraint.
- Repeatable refreshes that update rather than duplicate rows.
- Refresh summaries and audit history.
- Validation failures, database-unavailable responses, and operation failures.

### Conditions of use

1. Synthetic data must be clearly labelled in every response, database row, screen, log, and document.
2. It must never be presented as actual CWS analytics.
3. Stored rows must carry `data_mode = SYNTHETIC` and the mandatory source label.
4. Synthetic testing does not count as a successful live GA4 connection.
5. Before live data is loaded, overlapping synthetic rows must be cleared or isolated in a separate environment or schema.
6. The synthetic source must remain available for automated testing after live integration.

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS**
>
> The interim synthetic data will be locally generated. It is not CWS data, will not be retrieved from Google, and must not be reported as live analytics.

---

## 9. Source and Access Status Summary

| Item | Status |
|---|---|
| Source selected | Google Analytics 4 (GA4) |
| Metric selected | Website Sessions |
| Proposed API route identified | Yes |
| Proposed authorization method | OAuth 2.0 |
| CWS property access | Pending / Not available |
| Approved test property | Not available |
| API credentials | Not provided |
| CWS authorization | Not confirmed |
| Live API connection | Not established |
| Interim synthetic testing | Proposed |

---

## 10. Next Steps

1. **Obtain access to an approved GA4 property or an authorized test property.** CWS must identify the property and the responsible owner.
2. **Confirm read-only permissions.** The approved identity must have property-level reporting access.
3. **Complete OAuth authorization.** Consent must be given by an authorized property user, and the client configuration must be completed.
4. **Configure credentials securely.** Tokens and identifiers must be stored in environment variables or a secret manager, never in the repository.
5. **Implement and test the live GA4 Data API integration.** This includes converting dates, validating responses, and reconciling sample dates against the GA4 interface.
6. **Continue synthetic-data testing until authorized access becomes available.** Synthetic tests remain part of the automated suite after live integration.

Steps 1 to 4 are prerequisites. Live integration testing should not begin until they are complete and confirmed in writing.

---

## 11. Conclusion

The project has selected Google Analytics 4 and the Website Sessions metric as the first automatic source for the Communications Analytics Dashboard. A read-only integration through the Google Analytics Data API, authorized with OAuth 2.0, is the proposed access route.

No CWS property access, approved test property, API credentials, or CWS authorization is currently available. Consequently, no live API connection has been established and no live data has been retrieved. The team plans to develop and test the refresh workflow with clearly labelled local synthetic data. Synthetic testing will verify backend behaviour but does not substitute for an authorized live connection.

The source selection and proposed route are therefore documented and ready for review, while the integration itself remains **PENDING AUTHORIZATION — NOT CONNECTED**.

---

## 12. References

- Google, "Google Analytics Data API," Google for Developers. https://developers.google.com/analytics/devguides/reporting/data/v1
- Google, "Method: properties.runReport," Google Analytics Data API reference. https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
- Google, "Using OAuth 2.0 to Access Google APIs," Google Identity. https://developers.google.com/identity/protocols/oauth2
- Google, "GA4 dimensions and metrics," Google Analytics Help. https://support.google.com/analytics/answer/9143382
- Google, "Add, edit, and delete users and user groups," Google Analytics Help. https://support.google.com/analytics/answer/9305587
- Hexaverse, "Subtask 3 — Refresh Implementation," `docs/refresh-implementation.md`, 2026.
- Hexaverse, "Subtask 4 — Success and Failure Test Report," `docs/success-failure-test-report.md`, 2026.

---

**SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS**
