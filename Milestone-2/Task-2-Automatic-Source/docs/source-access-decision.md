# Subtask 1 — Source and Access Route Decision

**Project:** Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Team:** Hexaverse
**Milestone:** 2, Task 2 — Automatic Source Refresh
**Date recorded:** 2026-12-13
**Implementation status:** Synthetic-data workflow built and tested. GA4 integration **not authorized and not connected**.

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.**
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
| Permission status | **Not available — awaiting CWS authorization** |
| Access blocker | No approved CWS GA4 property, no approved test property, no credentials, no written permission |
| Current development route | Local synthetic GA4-style source (clearly labelled) |
| Next action | Obtain written CWS approval, an approved GA4 property (test preferred), and read-only access |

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
| No confirmed permission | Cannot treat any real data as authorized |
| No CWS metric-owner sign-off | Cannot lock the metric definition |

Because of these blockers, Task 2 implements and tests a **local synthetic GA4-style source**. The synthetic source is not an imitation of a specific CWS property, and no real GA4 response was invented.

---

## 6. Current development route

The synthetic source:

- Generates deterministic daily session values for a requested number of days.
- Uses dates ending yesterday (no future dates).
- Labels every API response, database row, log line, screenshot, and document with **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.**
- Sets `data_mode = 'SYNTHETIC'` in PostgreSQL.
- Exposes the same `resolveRecords` boundary that a future authorized GA4 adapter will implement.

The stored rows therefore cannot be mistaken for live CWS data even if they are exported later.

---

## 7. Next actions

1. CWS names the GA4 property owner and confirms whether a **test property** can be used first.
2. CWS approves a read-only access route and supplies the property ID.
3. The team confirms the metric definition, property time zone, and data-handling rules in writing.
4. Only then: add a `createGa4Source` adapter, store credentials outside the repository, set `data_mode = 'LIVE'`, and reconcile a sample date range against the GA4 interface.
5. Keep the synthetic source available for automated tests after live integration.

Until steps 1–4 are complete, the GA4 status remains:

**PENDING AUTHORIZATION — NOT CONNECTED.**
