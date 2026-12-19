# Subtask 1 — Source and Access Route Decision

**Project:** Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Team:** Hexaverse
**Milestone:** 2, Task 2 — Automatic Source Refresh
**Date recorded:** 2026-12-13
**Implementation status:** Synthetic-data workflow built and tested. GA4 integration **not authorized and not connected**. The local synthetic route is team-selected; formal CWS or project-staff approval is pending.

> No CWS GA4 property, Google credential, API response, or approval is used anywhere in this task.

---

## 1. Decision summary

| Item | Decision / status |
|---|---|
| Proposed first source | Google Analytics 4 (GA4) |
| Selected metric | Website Sessions (GA4 `sessions`) |
| Grain | One row per calendar reporting date |
| Intended period | Trailing 30 complete days ending yesterday; the schema accepts up to 366 daily rows per refresh |
| Proposed access route | Read-only GA4 Data API using OAuth 2.0 with `analytics.readonly` scope |
| Permission status | **Not available — no CWS authorization; local test route not formally approved** |
| Access blocker | No approved CWS GA4 property, no approved test property, no credentials, no written permission |
| Current development route | Team-selected local synthetic dataset (60 records) with deterministic generator fallback |
| Permission verification record | PV-01 — no contact or response recorded; pending confirmation |
| Synthetic route approval record | AR-01 — pending written confirmation |
| Ready-to-send messages | Message A (`docs/message-a-permission-request.md`), Message B (`docs/message-b-synthetic-route-approval-request.md`) — drafted, not sent |
| Formal CWS/staff approval | **Pending confirmation — no written approval documented** |
| Next action | Obtain written approval of the local test route, then CWS approval, an approved GA4 property (test preferred), and read-only access |

This is a development decision, not an approval claim. Nothing in this document or the repository says CWS has granted access.

---

## 2. Why GA4 and Website Sessions

GA4 was selected as the first proposed source because:

1. It is already in the project's documented source landscape (Task 1 / Milestone 1).
2. Website Sessions is a foundational, aggregate metric that supports later cross-channel reporting.
3. GA4 exposes a documented read-only Data API, so the future authorized route is technically credible.
4. It gives the team a realistic test of the whole refresh lifecycle: source read → validation → storage → upsert → refresh summary.

Website Sessions is deliberately narrow. This task does not attempt users, engagement, conversions, campaign attribution, or fundraising data.

---

## 3. Intended metric definition

| Field | Intended value |
|---|---|
| Metric name | Website Sessions |
| GA4 metric | `sessions` |
| GA4 dimension | `date` |
| Grain | Daily |
| Value type | Non-negative whole number |
| Reporting date | ISO calendar date `YYYY-MM-DD` |
| Source system label | `GA4` |
| Data mode | `SYNTHETIC` for this task; `LIVE` reserved for authorized data |
| Intended window | Last 30 complete days (yesterday and the 29 days before it) |

Definitions still to confirm with CWS and Google documentation during authorization:

- Property time zone: GA4's `date` dimension follows the property's reporting time zone. CWS must confirm the property time zone before dates are compared with other sources.
- Data freshness: recent GA4 data can change before it settles. The refresh workflow must tolerate re-reading recent dates and updating them.
- Session definition: GA4 session counting rules are property settings, not a universal standard. The metric dictionary must record the CWS property's settings.
- Thresholding / privacy: GA4 can withhold data in some configurations. Aggregate session counts may be affected. This must be documented if it occurs.
- Historical retention: accessible history depends on the property's data-retention settings.

The local synthetic source does not model any of these GA4 behaviours; it only exercises the refresh mechanics.

---

## 4. Proposed authorized access route (future, not implemented)

| Element | Proposal |
|---|---|
| API | Google Analytics Data API (currently `v1beta`) |
| Call | `properties/{propertyId}:runReport` |
| Auth | OAuth 2.0 user consent **or** a service account granted property access, whichever CWS approves |
| Scope | `https://www.googleapis.com/auth/analytics.readonly` |
| Access level | Read-only. No write, admin, or configuration scope. |
| Requested data | Dimension `date`, metric `sessions`; aggregate counts only; no user-level or personal data |
| Storage | PostgreSQL table `analytics.website_sessions`, one row per date, with `data_mode = 'LIVE'` only when authorized |
| Refresh trigger | Manual HTTP trigger first; scheduler later |

A service account is not automatically the right choice. CWS may prefer OAuth consent with a named owner, or may restrict service-account access. That decision belongs to CWS and is unresolved.

### What would count as authorization

- Written approval from the CWS owner of the GA4 property.
- The GA4 property ID (a numeric property ID, not a measurement ID).
- Read-only access granted to the team's Google identity or approved service account.
- Confirmation of the reporting time zone and data-handling expectations.
- Confirmation that aggregate session counts may be stored in the project database.

### What would not count as authorization

- A verbal "it should be fine".
- A screenshot of the GA4 interface.
- Access to a public demo property that CWS does not own.
- A measurement ID (`G-...`) without property-level read access.
- Reusing credentials from another project.

---

## 5. Current access blockers

| Blocker | Effect on Task 2 |
|---|---|
| No CWS GA4 property access | Cannot query real sessions |
| No approved test property | Cannot validate against a real GA4 response |
| No OAuth client / service-account credentials | Cannot authenticate to Google |
| No confirmed permission | Cannot treat any real data as authorized; no permission response is recorded (PV-01 pending) |
| No CWS metric-owner sign-off | Cannot lock the metric definition |

Because of these blockers, Task 2 implements and tests a **local synthetic GA4-style source**. The synthetic source is not an imitation of a specific CWS property, and no real GA4 response was invented.

---

## 6. Current development route

The synthetic source is a team-selected prototype testing measure:

- Loads `data/synthetic-ga4-website-sessions.json`, a bundled fictional dataset of 60 daily records (2026-10-14 to 2026-12-12) with lower weekend volumes and occasional increases and decreases.
- Falls back to the deterministic generator when a requested window exceeds the bundled dataset or the file is unavailable.
- Uses dates ending yesterday in generator mode (no future dates).
- Labels every API response, database row, log line, screenshot, and document with **SYNTHETIC DATASET.**
- Sets `data_mode = 'SYNTHETIC'` in PostgreSQL and records the input mode (`SYNTHETIC_DATASET` or `SYNTHETIC_GENERATOR`).
- Exposes the same `resolveRecords` boundary that a future authorized GA4 adapter will implement.

The stored rows therefore cannot be mistaken for live CWS data even if they are exported later.

> **Route statement.** This synthetic-data route is a controlled development and testing alternative. It does not constitute a live GA4 connection or formal CWS authorization.

---

## 7. Permission and approval records

No project record contains a permission response from a CWS account owner or project staff member. The status is recorded, not assumed:

| Record | Purpose | Current status |
|---|---|---|
| PV-01 (`docs/permission-verification-record.md`) | Permission verification with the account owner or project staff | Pending confirmation — no contact or response recorded |
| AR-01 (`docs/synthetic-route-approval-record.md`) | Approval of the local synthetic test route | Approval pending — written confirmation required |
| Message A (`docs/message-a-permission-request.md`) | Permission-verification request | Drafted, not sent |
| Message B (`docs/message-b-synthetic-route-approval-request.md`) | Synthetic-route approval request | Drafted, not sent |

Selection of the synthetic route is a team decision and is not approval. A drafted message does not change the status; only a written response from an authorized person can.

---

## 8. Next actions

1. Obtain written approval of the local test route and the intended live integration, naming the approver and date.
2. CWS names the GA4 property owner and confirms whether a **test property** can be used first.
3. CWS approves a read-only access route and supplies the property ID.
4. The team confirms the metric definition, property time zone, and data-handling rules in writing.
5. Only then: add a `createGa4Source` adapter, store credentials outside the repository, set `data_mode = 'LIVE'`, and reconcile a sample date range against the GA4 interface.
6. Keep the synthetic source available for automated tests after live integration.

Until steps 1–4 are complete, the GA4 status remains:

**PENDING AUTHORIZATION — NOT CONNECTED.**
