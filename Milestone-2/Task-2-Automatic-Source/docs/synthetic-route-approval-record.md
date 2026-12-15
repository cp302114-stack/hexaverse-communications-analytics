# Synthetic Test Route — Approval Record

**Record ID:** AR-01
**Project:** Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Team:** Hexaverse, Atria Institute of Technology
**Milestone / Task:** Milestone 2, Task 2 — Automatic Source Refresh
**Subtask:** Subtask 1 — Confirm the Approved Source and Access Route
**Record date:** 13 December 2026
**Current status:** **Approval pending — written confirmation required from the project supervisor or authorized project staff.**

---

## 1. Proposed route

The team proposes to use a locally generated synthetic GA4-style dataset for backend development and testing until authorized GA4 access becomes available.

| Element | Proposal |
|---|---|
| Data | Fictional daily Website Sessions values with weekday and weekend variation |
| Source identifier | `synthetic_ga4` |
| Storage | Local PostgreSQL database, table `analytics.website_sessions` |
| Refresh | Repeatable backend process triggered manually by HTTP request |
| Validation | ISO date, real calendar date, non-negative whole number, duplicate, future-date, and size checks |
| Duplicate prevention | Transactional upsert on the unique reporting date |
| Audit | One refresh-attempt row per run in `analytics.refresh_runs` |
| Privacy | No real CWS, donor, subscriber, or visitor data |
| Labelling | Mandatory disclaimer on every response, row, log, screenshot, and document |

---

## 2. Approval record

| Field | Record |
|---|---|
| Record ID | AR-01 |
| Proposed route | Local synthetic GA4-style dataset for backend development and testing |
| Person responsible for approval | Project supervisor or authorized CWS project staff; name not recorded |
| Approval status | **Approval pending — written confirmation required from the project supervisor or authorized project staff.** |
| Date of approval | Not approved |
| Scope proposed | Local backend development and testing only; no CWS data; no live GA4 connection |
| Conditions or restrictions | None documented |
| Supporting evidence | E-07 draft approval request; E-09 approval pending; no written approval exists |

---

## 3. Selection is not approval

The synthetic route is a **team-selected development approach**. It is implemented and locally tested. It is not a CWS-approved route, and it must not be described as approved until written confirmation is recorded.

The team may state:

- the route is selected, implemented, and tested locally;
- the route uses fictional data and is clearly labelled;
- no CWS account or data is accessed.

The team may not state:

- that CWS or project staff approved the route;
- that the synthetic route is an authorized substitute for live GA4 access;
- that any approval condition has been satisfied.

---

## 4. Approval criteria

Written approval should identify:

1. The approver's name and role.
2. The date of approval.
3. The approved scope: local backend development and testing only.
4. Any conditions or restrictions.
5. The period for which the approval applies.
6. A reference to the written evidence.

A verbal comment, an assumption, or a drafted message does not satisfy these criteria.

---

## 5. Approval block

This block must remain blank until genuine written approval is received.

```text
Approved by:
Role:
Date:
Scope and conditions:
Period of approval:
Evidence reference:
```

---

## 6. Required next action

1. Send Message B to the project supervisor or authorized project staff.
2. Record the recipient's name, role, date, and method.
3. Attach or reference the written approval or denial.
4. Complete the approval block only if approval is granted in writing.
5. Update Section 9 and the evidence register in the Subtask 1 report.

Until then, the correct status remains:

**APPROVAL PENDING — WRITTEN CONFIRMATION REQUIRED.**

---

## 7. Decision log

| Date | Approver and role | Decision | Scope and conditions | Evidence reference |
|---|---|---|---|---|
| To be recorded | To be recorded | Pending | To be recorded | E-09 |

This row must be completed only after a genuine written decision is received.

---

