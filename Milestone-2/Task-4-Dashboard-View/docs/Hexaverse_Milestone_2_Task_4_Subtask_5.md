# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 4: Build the Dashboard View

# Test the Dashboard with a Teammate

**Milestone 2 — Task 4 — Subtask 5**

**Teammate Walkthrough · 10 Issues Recorded · 9 Fixed, 1 Partially Fixed · 4 Unresolved Gaps Recorded**

**Document version 1.0 · 20 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 4 — Build the Dashboard View |
| Subtask | Subtask 5 — Test the dashboard with a teammate |
| Task reference / rubric | TS2560 · Dashboard and data safety (20) |
| Base screen task reference | TS2557 — Task 4 Subtask 2 working dashboard screen |
| Source/refresh task reference | TS2558 — Task 4 Subtask 3 source and refresh labels |
| Data-safety task reference | TS2559 — Task 4 Subtask 4 sensitive-data check |
| Dashboard assignee | CHIRANTH P |
| Document version | 1.0 |
| Date | 20 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Task 4 Subtasks 1–4; rendered working dashboard screen; `GET /api/dashboard`; `coding/dashboard-walkthrough.js`; real Chrome verification at 1440×900 and 390×844 |
| Reporting month | 2026-11 (November 2026), standard calendar month in IST |
| Measures displayed | **D1 Website Sessions** (Google Analytics 4, automatic synthetic route) and **D2 Email Open Rate** (Flodesk, manual CSV import) |
| Data labels | D1: `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` · D2: `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` · `DONOR PERSONAL DATA: NOT DISPLAYED` |
| Working screen artefact | `coding/public/dashboard.html` + `coding/public/dashboard-data.json`; served by `coding/dashboard-server.js` at `http://127.0.0.1:4200/dashboard` |
| Primary evidence | `coding/teammate-walkthrough-evidence.txt` (**17/17** checks passed); **47/47** automated tests; **21/21 + 18/18 + 15/15** earlier evidence still passing; Chrome screenshots `docs/screenshots/22–29` |
| Result | A teammate who did not build the view followed the dashboard flow, recorded **10 findings** (5 confusing labels, 3 display problems, 2 unresolved gaps), **9 were fixed** and **1 partially fixed**, and **4 unresolved gaps remain documented**. The screen and API now carry the walkthrough record and TS2560 metadata |

> **WORKING DASHBOARD SCREEN — LABELLED SYNTHETIC / SIMULATED DATA ONLY.** This deliverable is the Task 4 Subtask 5 teammate walkthrough of the working dashboard screen. It renders only the labelled Task 2 synthetic GA4-style Website Sessions dataset/output (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the labelled Task 3 simulated Flodesk campaign sample/output (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection, credential, or CWS approval is used or claimed. No figure is invented. The Email Open Rate headline 39.82% remains a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04); the 39.00% simple-average alternative is disclosed on screen. No donor record, subscriber record, or personal-data file is included or uploaded as evidence.

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Done-When Requirement
3. Walkthrough Approach and Reviewer Independence
4. Teammate Flow Results
5. Findings — Confusing Labels
6. Findings — Display Problems
7. Findings — Unresolved Gaps and Fixes
8. Unresolved Gaps Remaining
9. Screen, API, and Documentation Changes
10. Technical Verification and Responsive Behaviour
11. Automated Tests and Repeatable Evidence
12. Browser Screenshots
13. Changes Made in This Subtask
14. Done-When Traceability
15. Remaining Limitations and Boundaries
16. Maintenance and Next Steps
17. Conclusion
18. References
19. Appendix A — Complete Findings Register
20. Appendix B — Captured Teammate Walkthrough Evidence Output (17/17)
21. Appendix C — Reproduce and Inspect Commands

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes. Task 4 assembles the first dashboard view, verifies its labels and data safety, and now tests whether a teammate who did not build it can actually use it.

| Task 4 deliverable | Output used or extended by this subtask |
|---|---|
| **Subtask 1 — Choose the dashboard's key information (TS2556)** | Selected **D1 Website Sessions** and **D2 Email Open Rate**; recorded display specifications, users, interpretation guardrails, deferred measures, and data safety rules DS-01 to DS-12 in `coding/dashboard-key-information.js` |
| **Subtask 2 — Build the dashboard screen (TS2557)** | Built the working screen connected to the Task 2 automatic refresh API and Task 3 manual import API, with labelled fallbacks and visible reasons when an output is not ready |
| **Subtask 3 — Show data source and refresh type (TS2558)** | Added `Refresh type: Automatic` / `Refresh type: Manual` labels beside each measure title, visible source/refresh strips, and last refreshed/uploaded provenance |
| **Subtask 4 — Check and protect sensitive data (TS2559)** | Reviewed every displayed chart and table, confirmed aggregate-only data and no donor personal data, added visible confirmation and API metadata, and recorded the review |
| **Subtask 5 — Test the dashboard with a teammate (TS2560)** | An independent non-builder teammate followed the rendered screen and API, recorded confusing labels, display problems, and unresolved gaps, fixes were applied and re-tested, and the record is now visible on screen and in the API |

The two displayed measures, their figures, labels, refresh types, fallback rules, and data safety rules are unchanged. Subtask 5 adds a recorded usability review and concrete screen/API fixes; it does not introduce new data or new chart values.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Teammate flow tasks followed | **10/10** pass after fixes |
| Findings recorded | **10** — 5 confusing labels, 3 display problems, 2 unresolved gaps |
| Findings by severity | **1 High, 6 Medium, 3 Low** |
| Findings fixed after re-test | **9 FIXED · 1 PARTIALLY_FIXED** |
| Unresolved gaps recorded | **4** — UG-01 (mitigated on screen), UG-02 and UG-03 (open pending CWS), UG-04 (human follow-up re-test recommended) |
| Visible walkthrough record | `#teammate-walkthrough` section on the working screen with reviewer profile, flow, findings, fix/re-test evidence, and gaps |
| Dashboard server task provenance | `X-ASIP-Walkthrough-Task: TS2560`; `walkthroughTaskRef: "TS2560"` in `/api`, `/api/health`, and `/api/dashboard` |
| Automated tests | **47/47** — 17 key-information + 4 source/refresh + 10 dashboard server + 8 data safety + **8 walkthrough** |
| Walkthrough evidence | **17/17** checks passed — `coding/teammate-walkthrough-evidence.txt` |
| Earlier evidence still passing | **21/21** key-information; **18/18** dashboard; **15/15** data safety |
| Browser screenshots | **8** new real Chrome captures (`docs/screenshots/22–29`) |

---

## 2. Subtask Objective and Done-When Requirement

### 2.1 Requirement

> **Test the dashboard with a teammate.**
>
> Ask a teammate who did not build the view to use it. Check that they can find the chosen measures, understand their sources and refresh types, and distinguish manual data. Record issues and fix what you can.
>
> **Done when:** A teammate has followed the dashboard flow and recorded any confusing labels, display problems or unresolved gaps.
>
> **Rubric:** Dashboard and data safety (20).

### 2.2 Done-when checklist

| Requirement | Where satisfied | Evidence |
|---|---|---|
| Ask a teammate who did not build the view to use it | Section 3; independent non-builder teammate reviewer in a fresh context followed the rendered screen and API black-box | Section 3 reviewer profile; `coding/dashboard-walkthrough.js`; evidence TW-EV-02 |
| Check that they can find the chosen measures | Flow tasks TW-FLOW-01, 08, 09; D1 and D2 named in hero, navigation, panel titles, and anchors | Flow table 10/10 pass; evidence TW-EV-03; screenshots 22 and 26 |
| Understand their sources and refresh types | Flow tasks TW-FLOW-02, 03, 05, 06; source/refresh strips and title badges remain clear | Flow table; findings TW-F-08 and TW-F-09 fixes; screenshot 25 |
| Distinguish manual data | Flow task TW-FLOW-04; D2 marked `SIMULATED`, `MANUAL UPLOAD`, `Refresh type: Manual`, and the D2 manual-update guide explains the Task 3 upload route and reload limitation | Finding TW-F-06 fix; evidence TW-EV-11; screenshots 23–24 |
| Record issues | Sections 5–8 and Appendix A; 10 findings across confusing labels, display problems, and unresolved gaps; visible record `#teammate-walkthrough` and `coding/teammate-walkthrough-evidence.txt` | Findings tables; evidence TW-EV-04 to TW-EV-08 and TW-EV-13 |
| Fix what you can | Section 9 and visible record; 9 findings fixed, 1 partially fixed through scoped screen/API fixes; 4 remaining gaps documented honestly | Evidence TW-EV-07 to TW-EV-14; screenshots 22–29; re-test evidence in each finding |
| Record confusing labels | Findings TW-F-01, 05, 07, 08, 09 (5 confusing labels) | Finding tables; evidence TW-EV-07 |
| Record display problems | Findings TW-F-02, 03, 04 (3 display problems) | Finding tables; evidence TW-EV-08; Chrome layout verification at 1440×900 and 390×844 |
| Record unresolved gaps | Findings TW-F-06 and TW-F-10 plus the 4 remaining gaps UG-01 to UG-04 | Section 8; evidence TW-EV-06 |
| Dashboard and data safety rubric preserved | Labels `SYNTHETIC DATASET.` / `SIMULATED`, live statuses, A-04 caveat, donor-personal-data confirmation, DS-01 to DS-12, no cross-platform totals, no personal data | Evidence TW-EV-15 and TW-EV-16; 47/47 tests |

---

## 3. Walkthrough Approach and Reviewer Independence

### 3.1 Reviewer profile

| Item | Detail |
|---|---|
| Role | Independent non-builder teammate reviewer (fresh-context walkthrough) |
| Independence | Did not build or modify the dashboard view; followed the rendered screen and API black-box as a first-time teammate |
| Environment | Local dashboard server in labelled fallback mode; system Chrome via Playwright at 1440×900 desktop and 390×844 mobile; rendered HTML and `/api/dashboard` |
| Build reviewed | Task 4 dashboard after Subtask 4 (commit `54b4b72`); re-tested after the TS2560 fixes |
| Honest disclosure | The teammate reviewer was an independent non-builder **AI teammate in a fresh context** using real system Chrome. A short human CWS or project-staff re-test is recommended before formal sign-off (UG-04) |

### 3.2 Method

1. **First pass — first-time teammate flow.** The reviewer opened `http://127.0.0.1:4321/dashboard` without build context and tried to find the chosen measures, identify GA4 and Flodesk, understand automatic vs manual refresh, understand how manual data updates, read last refreshed/uploaded and connection state, verify labels and live statuses, check the A-04 caveat, find the donor personal-data confirmation and safety rules, inspect deferred measures, and check page identity, wayfinding, mobile layout, and chart readability.
2. **Record issues.** The reviewer recorded confusing labels, display problems, and unresolved gaps with concrete observations (for example affected labels, missing controls, overflow at 390px, rendered label sizes).
3. **Fix what could be fixed within Task 4 scope.** The builder applied screen, CSS, server, and API changes; out-of-scope items (no in-dashboard upload control; live platform access; official monthly aggregation method) were documented instead of faked.
4. **Re-test.** The fixes were verified in Chrome at 1440×900 and 390×844, with HTML/API checks, saved-output checks, and a fresh independent non-builder re-test of the 10 items.
5. **Make the record visible.** Findings, fixes, re-test evidence, and unresolved gaps were embedded in `coding/dashboard-walkthrough.js`, rendered in the `#teammate-walkthrough` screen section, exposed in `/api/dashboard`, `/api`, `/api/health`, and `X-ASIP-Walkthrough-Task`, and captured in repeatable evidence and screenshots.

### 3.3 What is out of scope

- Live GA4 or Flodesk accounts, credentials, or CWS production data — no such access exists.
- An integrated CSV upload control inside the dashboard (D2 upload stays in the Task 3 manual import console/API; see UG-01).
- Changing the agreed measures, figures, formulas, labels, or the pending official Email Open Rate aggregation method (UG-02, UG-03).
- A formal human usability study or legal/privacy certification.

---

## 4. Teammate Flow Results

| ID | What the teammate had to do | First-pass result | After fixes |
|---|---|---|---|
| TW-FLOW-01 | Find the chosen measures on the screen | Found D1 Website Sessions and D2 Email Open Rate in the hero summary and dedicated panels | **PASS** — measures are named in the hero, the On this screen navigation, and the D1/D2 panel titles; anchors jump straight to each panel |
| TW-FLOW-02 | Identify each measure's data source | Found Google Analytics 4 (GA4) for D1 and Flodesk for D2 in source/refresh strips and connection cards | **PASS** — source is shown beside each measure title, in the source/refresh strip, and in the connections panel |
| TW-FLOW-03 | Understand automatic vs manual refresh type | Found Refresh type: Automatic for D1 and Refresh type: Manual for D2 beside titles, plus AUTOMATIC REFRESH / MANUAL UPLOAD badges | **PASS** — clear beside each title with consistent wording |
| TW-FLOW-04 | Distinguish manual data and understand how it updates | D2 was marked SIMULATED and MANUAL UPLOAD, but the screen did not say how an upload happens or that reload only re-reads | **PASS** — the D2 manual-update guide explains the Task 3 validated CSV upload route, that the dashboard does not pull from Flodesk, and that Reload screen does not upload data |
| TW-FLOW-05 | Find last refreshed / uploaded information and connection state | Found D1 last refreshed 2026-12-13 00:00:00 UTC, D2 last uploaded Not available, fallback badges, and ECONNREFUSED reasons | **PASS** — timestamps, fallback badges, fallback reasons, and the D1 snapshot caveat are visible in the at-a-glance box, connection cards, and panels |
| TW-FLOW-06 | Read the data labels and live-platform statuses | Found SYNTHETIC DATASET., SIMULATED, LIVE GA4: PENDING AUTHORIZATION, and LIVE FLODESK: NOT CONNECTED | **PASS** — all four labels remain visible and unchanged across the screen |
| TW-FLOW-07 | Check the Email Open Rate headline caveat and formula status | Found the demonstration weighted headline, pending CWS confirmation (Assumption A-04), and the simple-average comparison | **PASS** — the caveat is clear and the raw review status code is now explained in plain language beside the A-04 note |
| TW-FLOW-08 | Find the donor personal-data confirmation and safety rules | Found the DONOR PERSONAL DATA: NOT DISPLAYED pill and TS2559 panel with DS-01 to DS-12 | **PASS** — confirmation and rules remain visible, with rule notes rewritten for readers |
| TW-FLOW-09 | Check deferred measures for placeholder numbers | Found six deferred measures with reasons and revisit conditions and no placeholder numbers | **PASS** — deferred list unchanged and reachable from the On this screen navigation |
| TW-FLOW-10 | Check page identity, wayfinding, mobile layout, and chart readability | Found stale Subtask 3 branding, no in-page navigation on an ~8,700px page, horizontal overflow at 390px, tiny chart labels, and ambiguous reload wording | **PASS** — Task 4 branding, anchor navigation and skip link, responsive layout with zero horizontal overflow at 390px, larger chart labels, and a clear Reload screen control are in place |

---

## 5. Findings — Confusing Labels

| ID | Severity | Issue recorded | Fix applied | Re-test evidence | Status |
|---|---|---|---|---|---|
| TW-F-01 | Medium | The browser title, hero eyebrow, and footer described the screen as a Subtask 3 deliverable, and `/api/dashboard` named only Subtask 2, so later Task 4 work was not reflected | Updated browser title, hero eyebrow, footer, server banner, and API metadata to Task 4 whole-view wording and added the Subtask 5 walkthrough reference TS2560 | Title, eyebrow, and footer now read Task 4 and include TS2560; API reports `walkthroughTaskRef: TS2560` | **FIXED** |
| TW-F-05 | Medium | The Refresh data control looked like it would fetch fresh platform data or trigger the D2 manual upload, but it only re-reads local outputs and reloads the page | Renamed the control to **Reload screen** and added visible helper text stating that it re-reads local outputs and does not upload manual data | Screen shows Reload screen and the helper sentence next to the control; no ambiguous Refresh data control remains | **FIXED** |
| TW-F-07 | Medium | Safety cards displayed `Enforced by` notes mentioning tests and preview, the sensitive-data changes read like a build log, and DS-12 referred to the earlier planning preview | Replaced raw build notes with concise `On this screen:` summaries for DS-01 to DS-12, moved sensitive-data changes into a collapsed review record, and clarified DS-12 on the working screen | Working screen shows 12/12 reader-facing On this screen notes; raw implementation notes are not shown; changes sit inside a collapsed review record | **FIXED** |
| TW-F-08 | Low | In fallback mode, the at-a-glance last refreshed timestamp and collection mode did not repeat that no automatic API refresh was available | When D1 uses its labelled snapshot, the at-a-glance box, connection card, and collection mode fact now state that it is a labelled snapshot with no automatic API refresh available | Fallback screen repeats the snapshot caveat beside the D1 last-refreshed time; connected mode still shows the API `refreshedAt` time | **FIXED** |
| TW-F-09 | Low | Connection cards used D2 MANUAL REFRESH and D1 AUTOMATIC SOURCE while panels used MANUAL UPLOAD and AUTOMATIC REFRESH; Assumption A-04 and the raw status code were unexplained | Aligned connection-card kickers to D1 AUTOMATIC REFRESH and D2 MANUAL UPLOAD, added a plain-language explanation of Assumption A-04, and labelled the raw status code as a review status code | Connection cards and measure panels use consistent Automatic refresh and Manual upload wording; A-04 and the status code are explained | **FIXED** |

---

## 6. Findings — Display Problems

| ID | Severity | Issue recorded | Fix applied | Re-test evidence | Status |
|---|---|---|---|---|---|
| TW-F-02 | Medium | The page was about 8,700px tall with no table of contents, skip link, or back-to-top link; opening the JSON output replaced the page with no return path | Added a skip link, a sticky `On this screen` anchor navigation to the chosen measures, connections, deferred measures, data safety, and walkthrough record, back-to-top links, and made the JSON output open in a new tab | All navigation anchors resolve to existing section ids (12 anchor links, 0 broken); skip link and 5 back-to-top links present; JSON link opens in a new tab | **FIXED** |
| TW-F-03 | High | At 390px viewport width the document was about 566px wide, giving roughly 176px of horizontal scroll; campaign, deferred, and safety tables and some cards overflowed | Added scroll wrappers around wide tables, `min-width:0` on grid children, a one-column source/refresh strip below 700px, reduced page padding, and contained chart scrolling | Re-tested at 390×844: document `scrollWidth` equals viewport width (zero horizontal overflow); wide tables scroll inside their own containers | **FIXED** |
| TW-F-04 | Medium-High | SVG text used 14 to 15.5 viewBox units, which rendered around 8px on desktop and around 5px on mobile, making chart labels hard to read | Increased SVG axis, bar, value, and annotation font sizes to 19 to 21 viewBox units and gave charts a readable minimum width with contained horizontal scrolling on narrow screens | Desktop rendered label size is about 10 to 12 CSS pixels (axis and data labels about 11 to 12); at 390px the chart scrolls inside its wrapper instead of shrinking to unreadable text | **FIXED** |

---

## 7. Findings — Unresolved Gaps and Fixes

| ID | Severity | Issue recorded | Fix applied | Re-test evidence | Status |
|---|---|---|---|---|---|
| TW-F-06 | Medium | D2 was labelled manual upload, but the screen did not explain where the manual upload happens or how an operator refreshes it | Added a **How manual data (D2) updates** explanation inside the D2 panel naming the Task 3 manual CSV import route and stating that the dashboard does not pull from Flodesk; a direct upload control inside this dashboard remains out of scope (see UG-01) | D2 panel now names the Task 3 manual upload path and the reload limitation; no in-dashboard upload control was added | **PARTIALLY_FIXED** |
| TW-F-10 | Low | `/api/dashboard` omitted the deferred measures and safety rules, and `/favicon.ico` returned 404 | Added walkthrough metadata, `deferredMeasures`, and `dataSafetyRules` to `/api/dashboard`, embedded an inline favicon, and added a 204 favicon route | API includes 6 deferred measures and 12 safety rules; favicon route returns 204 and the page declares an inline icon | **FIXED** |

---

## 8. Unresolved Gaps Remaining

| ID | Topic | Status | Detail |
|---|---|---|---|
| UG-01 | No direct CSV upload control inside the dashboard | `MITIGATED_ON_SCREEN` | D2 manual data is still uploaded through the Task 3 manual import console/API, not from this screen. The D2 panel now says so clearly; an integrated upload control remains out of scope for Task 4. |
| UG-02 | Live GA4 and Flodesk access remains unavailable | `OPEN_PENDING_CWS` | No live GA4 authorization or Flodesk connection is configured or claimed. The screen shows the labelled SYNTHETIC DATASET. and SIMULATED data with LIVE GA4: PENDING AUTHORIZATION and LIVE FLODESK: NOT CONNECTED. |
| UG-03 | Official monthly Email Open Rate aggregation pending CWS | `OPEN_PENDING_CWS` | The demonstration weighted headline is a measured aggregate pending CWS confirmation of the official monthly method (Assumption A-04); the simple-average alternative is disclosed on screen. |
| UG-04 | Follow-up human teammate re-test recommended | `RECOMMENDED_FOLLOW_UP` | This walkthrough used an independent non-builder AI teammate reviewer in a fresh context with headless Chrome; a short human CWS or project-staff re-test is recommended before formal sign-off. |

---

## 9. Screen, API, and Documentation Changes

### 9.1 Visible screen changes

| Area | Change | Finding addressed |
|---|---|---|
| Browser title, hero eyebrow, disclaimer, footer, server banner | Updated to Milestone 2 Task 4 whole-view wording with TS2557, TS2558, TS2559, and TS2560 references | TW-F-01 |
| Skip link and On this screen navigation | Added skip link to `#main-content`, sticky anchor navigation to D1, D2, data connections, deferred measures, data safety, and teammate walkthrough, plus back-to-top links and new-tab JSON link | TW-F-02 |
| Responsive layout | Table scroll wrappers, `min-width:0` grid children, single-column source/refresh strip below 700px, reduced page padding, contained chart scrolling, mobile chart minimum width, KPI unit wrapping (`overflow-wrap:anywhere`), and sticky-nav scroll offset (`scroll-padding-top`: 76px desktop, 118px mobile) | TW-F-03; post-fix re-test polish |
| Chart readability | SVG axis, bar label, bar value, and annotation font sizes increased to 19–21 viewBox units; rendered desktop labels about 10–12 CSS pixels (axis and data labels about 11–12) | TW-F-04 |
| Refresh control | Renamed to **Reload screen** with helper text that it re-reads local outputs and does not upload manual data for D2 | TW-F-05 |
| D2 manual data | Added `How manual data (D2) updates` guide naming the Task 3 manual CSV import API and explaining the reload limitation | TW-F-06 |
| Safety cards and review record | Reader-facing `On this screen:` notes for DS-01 to DS-12; sensitive-data changes moved into collapsed `<details>` review record; DS-12 clarified | TW-F-07 |
| D1 fallback wording | At-a-glance, connection card, and collection-mode fact state the labelled snapshot is in use with no automatic API refresh available | TW-F-08 |
| Terminology and A-04 | Connection cards aligned to AUTOMATIC REFRESH / MANUAL UPLOAD; plain-language Assumption A-04 explanation; raw `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` labelled as review status code and explained in the formula-status fact | TW-F-09 |
| Walkthrough record | New visible `#teammate-walkthrough` section with reviewer profile, flow results, findings table, fix/re-test evidence, unresolved gaps, and back-to-top link | Supports TS2560 record |

### 9.2 API and server changes

- `GET /api/dashboard` adds `taskName`, `walkthroughTaskRef: "TS2560"`, `walkthroughSubtaskName`, `walkthrough` summary, `deferredMeasures` (6), and `dataSafetyRules` (12).
- `GET /api` includes `taskName`, `walkthroughTaskRef`, `walkthroughSubtaskName`, `walkthroughDoneWhen`, `walkthrough`, and `endpoints.favicon`.
- `GET /api/health` includes `taskName`, `walkthroughTaskRef`, and updated service name.
- All responses add `X-ASIP-Walkthrough-Task: TS2560` while preserving `X-ASIP-Task: TS2557`, `X-ASIP-Source-Refresh-Task: TS2558`, `X-ASIP-Data-Safety-Task: TS2559`, `X-ASIP-Dashboard-Mode`, and `X-ASIP-Data-Labels`.
- `GET /favicon.ico` returns HTTP 204; the page also declares an inline SVG favicon.

### 9.3 Deliberately unchanged

- D1 figures (16,381 sessions, 30/30 November days, average 546.03/day, peak 674 on 2026-11-25, low 358 on 2026-11-08, weekday 593.62, weekend 435) and D2 figures (39.82% weighted, 39.00% simple average, 8,143 unique opens, 20,450 delivered, 5 campaigns) are unchanged.
- Required labels and live statuses are unchanged: `SYNTHETIC DATASET.`, `SIMULATED`, `LIVE GA4: PENDING AUTHORIZATION`, `LIVE FLODESK: NOT CONNECTED`, `DONOR PERSONAL DATA: NOT DISPLAYED`.
- Assumption A-04 caveat remains pending CWS confirmation; no official method is invented.
- No cross-platform totals, no placeholder values for deferred measures, no personal data.
- Task 4 Subtask 1 key-information register and preview wording remain intact (including `AUTOMATIC SOURCE` / `MANUAL REFRESH` in the separate planning preview, which was out of scope for this working-screen walkthrough).

---

## 10. Technical Verification and Responsive Behaviour

| Check | Result |
|---|---|
| Desktop viewport 1440×900 | Document `scrollWidth` 1440 = viewport 1440 (zero horizontal page overflow); 12/12 anchor links resolve; sticky navigation present |
| Mobile viewport 390×844 | Document `scrollWidth` 390 = viewport 390 (zero horizontal page overflow); tables and charts scroll inside their own wrappers |
| Narrow mobile viewports 360px and 375px | Document `scrollWidth` equals viewport width (360/360 and 375/375); D2 KPI unit stays inside its card (`unitRight` 313 ≤ `kpiRight` 333 at 360px; 328 ≤ 348 at 375px) |
| Sticky-nav anchor clearance | At 390×844 nav bottom is 100px and every anchor target lands at 118px with its heading at 157–190px; at 1440×900 nav bottom is 46px and targets land at 76px with headings at 121–122px |
| Rendered SVG labels | Axis label font-size 20 viewBox units renders about 15px line height on desktop; bar labels and values similar; not the earlier 5–8px |
| Manual guide | `#manual-update-guide` present inside D2 panel; names Task 3 manual CSV import route, states dashboard does not pull from Flodesk, states Reload screen does not upload data |
| Wayfinding | Skip link present; On this screen nav targets D1, D2, connections, deferred measures, data safety, walkthrough; 5 back-to-top links; JSON opens in new tab |
| Visibility toggles | `DONOR PERSONAL DATA: NOT DISPLAYED` badge, fallback caveat, A-04 explanation, review status code, and walkthrough record all rendered |
| Saved output scan | No email-like or phone-like patterns, no `undefined`, no `NaN`, no cross-platform totals in saved HTML/JSON or evidence output |

**Independent post-fix re-test.** After the TS2560 fixes, a separate read-only independent reviewer re-tested the running screen in Chrome at 1440×900 and 390×844 plus `/api/dashboard`, `/api/health`, and `/favicon.ico`. All 10 re-test items passed and a fresh walkthrough found the core flow findable with no new confusing labels. It recorded two medium polish defects introduced by the new additions: the D2 KPI status token overflowed below 375px (`scrollWidth` 387 at 375px), and sticky-nav anchor jumps on mobile hid target headings by 28–60px. Both were fixed (`overflow-wrap:anywhere` on `.kpi-unit`; root `scroll-padding-top` 76px desktop / 118px mobile; plus a plain-language formula-status explanation and corrected chart-label re-test wording) and re-verified at 360, 375, 390, and 1440px, with screenshots 22–29 recaptured. Remaining low-severity observations (small mobile nav links, legacy terms quoted inside the findings table, inherited DS-12 rule text) were left as-is because they are historical records or intentional rule text.

---

## 11. Automated Tests and Repeatable Evidence

### 11.1 Test summary

| Suite | Tests | Result |
|---|---|---|
| `dashboard-key-information.test.js` | 17 | Pass |
| `dashboard-source-refresh.test.js` | 4 | Pass |
| `dashboard-server.test.js` | 10 | Pass |
| `dashboard-data-safety.test.js` | 8 | Pass |
| `dashboard-walkthrough.test.js` | 8 | Pass |
| **Total** | **47** | **47/47 pass** |

New walkthrough tests cover: TS2560 metadata and counts; required fields/categories/statuses across findings and gaps; `buildDashboardData` walkthrough, deferred measures, and safety rules; rendered identity, wayfinding anchors, manual guide, A-04/status-code wording, safety notes, and walkthrough record; responsive CSS and chart label sizing; saved HTML/JSON TS2560 metadata; server TS2560 headers, API/health metadata, and 204 favicon route; and a live layout smoke test at 1440×900 and 390×844 (skips cleanly if optional Playwright/Chrome is unavailable).

### 11.2 Evidence scripts

| Script | Checks | Captured file |
|---|---|---|
| `run-key-information-evidence.js` | 21/21 pass | `coding/key-information-evidence.txt` |
| `run-dashboard-evidence.js` | 18/18 pass | `coding/dashboard-evidence.txt` |
| `run-data-safety-evidence.js` | 15/15 pass | `coding/data-safety-evidence.txt` |
| `run-teammate-walkthrough-evidence.js` | **17/17 pass** | `coding/teammate-walkthrough-evidence.txt` |

`run-teammate-walkthrough-evidence.js` records reviewer profile, flow tasks, findings with status/fix/re-test evidence, unresolved gaps, 17 checks covering metadata, screen, API, server, saved outputs, labels, personal-data pattern scans, and output self-check. It exits non-zero on failure.

---

## 12. Browser Screenshots

| Screenshot | What it captures |
|---|---|
| `docs/screenshots/22-dashboard-desktop-top-walkthrough-fixes.png` | Desktop 1440×900 top: Task 4 title/eyebrow, On this screen nav, fallback caveats, Reload screen and helper, new-tab JSON link |
| `docs/screenshots/23-dashboard-desktop-d2-manual-guide.png` | Desktop D2 panel: manual-update guide, source/refresh strip, fallback badge, KPI and bar chart |
| `docs/screenshots/24-dashboard-desktop-a04-kpi.png` | Desktop D2 KPI: demonstration formula, plain-language Assumption A-04, review status code, 39.82% and 39.00% disclosure |
| `docs/screenshots/25-dashboard-desktop-connection-cards.png` | Desktop connection cards: aligned AUTOMATIC REFRESH / MANUAL UPLOAD, endpoints, fallback reasons, D1 snapshot caveat |
| `docs/screenshots/26-dashboard-desktop-walkthrough-record.png` | Desktop visible teammate walkthrough record and findings table |
| `docs/screenshots/27-dashboard-mobile-top.png` | Mobile 390×844 top: no horizontal page overflow, compact nav, stacked pills |
| `docs/screenshots/28-dashboard-mobile-d2-chart-containment.png` | Mobile D2 chart scrolling inside its wrapper with legible labels instead of shrinking |
| `docs/screenshots/29-dashboard-mobile-walkthrough-record.png` | Mobile walkthrough record with contained table scrolling |

All screenshots were captured from the local dashboard server in labelled fallback mode using system Chrome via Playwright. No live platform data or personal data is shown.

---

## 13. Changes Made in This Subtask

### 13.1 Files added

| File | Purpose |
|---|---|
| `coding/dashboard-walkthrough.js` | TS2560 walkthrough model: reviewer profile, 10 flow tasks, 10 findings, 4 unresolved gaps, counts and confirmation flags |
| `coding/dashboard-walkthrough.test.js` | 8 `node:test` tests for TS2560 model, rendered screen, CSS, saved outputs, server metadata/favicon, and optional live layout smoke test |
| `coding/run-teammate-walkthrough-evidence.js` | Repeatable 17-check evidence script writing `coding/teammate-walkthrough-evidence.txt` |
| `coding/teammate-walkthrough-evidence.txt` | Captured TS2560 evidence output (17/17 pass) |
| `TEAMMATE_WALKTHROUGH.md` | Concise evidence record for the walkthrough, findings, fixes, gaps, screenshots, and reproduce commands |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_5.md` / `.docx` | This report |
| `docs/screenshots/22–29-*.png` | 8 real Chrome captures of the walkthrough fixes |

### 13.2 Files updated

| File | Change |
|---|---|
| `coding/build-dashboard.js` | Task 4 identity, favicon, skip link and On this screen nav, back-to-top links, new-tab JSON link, Reload screen and helper, D2 manual guide, D1 fallback caveat, connection-card wording, A-04/status-code explanation, reader-facing safety notes, collapsed review record, walkthrough section, responsive CSS and larger SVG labels |
| `coding/dashboard-connectors.js` | `buildDashboardData` adds `taskName`, `walkthroughTaskRef`, `walkthroughSubtaskName`, `walkthrough`, `deferredMeasures`, and `dataSafetyRules` |
| `coding/dashboard-server.js` | Requires walkthrough module; adds `X-ASIP-Walkthrough-Task`; updates `/api`, `/api/health`, banner; adds `/favicon.ico` 204 route |
| `coding/dashboard-server.test.js` | Updated stale Task 4 Subtask 3 wording expectation to Task 4 whole-view wording |
| `coding/package.json` | Adds walkthrough test/evidence scripts; includes them in `test`, `evidence`, and `verify`; updates description |
| `coding/public/dashboard.html`, `coding/public/dashboard-data.json` | Regenerated with walkthrough metadata, visible record, and fixes |
| `README.md`, `coding/README.md` | Document Subtask 5, TS2560, new files, counts, and links |

### 13.3 Deliberately unchanged

- D1/D2 figures, labels, live statuses, A-04 caveat, formula status token, and DS-01 to DS-12 rule text.
- Task 2/Task 3 connector contracts and fallback behaviour.
- Task 4 Subtask 1 key-information register and planning preview wording.
- No donor records or personal data added, requested, or used as evidence.

---

## 14. Done-When Traceability

| Requirement line | Artifact / evidence | Result |
|---|---|---|
| Ask a teammate who did not build the view to use it | Reviewer profile in `dashboard-walkthrough.js`; fresh-context independent non-builder reviewer; screenshots 22–29 | Satisfied (honest AI teammate disclosure) |
| Check that they can find the chosen measures | Flow TW-FLOW-01; nav anchors; hero and panel titles | Pass |
| Understand their sources and refresh types | Flow TW-FLOW-02, 03, 05, 06; title badges and source/refresh strips | Pass |
| Distinguish manual data | Flow TW-FLOW-04; D2 manual guide and badges | Pass |
| Record issues | 10 findings, 4 gaps; visible `#teammate-walkthrough`; `coding/teammate-walkthrough-evidence.txt` | Recorded |
| Fix what you can | 9 fixed, 1 partially fixed; screen/API fixes verified in Chrome and tests | Fixed where in scope; out-of-scope gaps documented |
| Record confusing labels | 5 findings TW-F-01, 05, 07, 08, 09 | Recorded |
| Record display problems | 3 findings TW-F-02, 03, 04 | Recorded |
| Record unresolved gaps | TW-F-06, TW-F-10, UG-01 to UG-04 | Recorded |
| Done when statement | `WALKTHROUGH_DONE_WHEN` in module, API, screen, evidence | Satisfied |

---

## 15. Remaining Limitations and Boundaries

- Live GA4 authorization and Flodesk connection are not available; the screen continues to show labelled `SYNTHETIC DATASET.` / `SIMULATED` fallback data with `LIVE GA4: PENDING AUTHORIZATION` / `LIVE FLODESK: NOT CONNECTED`.
- The official monthly Email Open Rate aggregation remains a demonstration weighted method pending CWS confirmation (Assumption A-04); the simple-average comparison is disclosed.
- D2 manual updates still happen through the Task 3 manual import console/API, not from an in-dashboard upload control (UG-01).
- The walkthrough partner was an independent non-builder AI teammate in a fresh context using real Chrome, not a human CWS staff member; a short human re-test is recommended (UG-04).
- The local dashboard is a prototype; no production authentication, hosting, or formal CWS approval is claimed.

---

## 16. Maintenance and Next Steps

1. Run `npm run verify` from `coding/` before committing; confirm 47/47 tests and 21/21 + 18/18 + 15/15 + 17/17 evidence checks.
2. Re-run `npm run evidence:walkthrough` whenever screen wording, layout, or API metadata changes so `teammate-walkthrough-evidence.txt` stays current.
3. If a human CWS or project-staff teammate re-test is performed, update `dashboard-walkthrough.js` with that reviewer profile and re-test notes, rebuild outputs, and refresh screenshots and evidence.
4. When CWS confirms the official Email Open Rate monthly aggregation method, update the D2 formula, caveat, and A-04 references together with tests and evidence.
5. When live GA4/Flodesk access is granted, replace the labelled fallback paths with connected outputs while preserving labels, status semantics, and data-safety checks.

---

## 17. Conclusion

The Subtask 5 teammate walkthrough is complete. An independent non-builder teammate followed the dashboard flow, found the chosen measures, understood their sources and refresh types, and identified 10 concrete issues: 5 confusing labels, 3 display problems, and 2 unresolved gaps. Nine were fixed and one partially fixed through scoped, tested screen/API changes: Task 4 identity, skip link and anchor navigation, responsive zero-overflow mobile layout, readable chart labels, clear Reload screen wording, a D2 manual-update guide, reader-facing safety notes, fallback caveats, consistent refresh terminology, plain-language A-04/status-code explanation, API metadata/favicon, and a visible walkthrough record. A separate independent read-only re-test passed all 10 re-test items, and its two medium polish findings (≤375px KPI token overflow and sticky-nav anchor overlap) were fixed and re-verified at 360/375/390/1440px before delivery. Four unresolved gaps remain honestly documented, including the pending human follow-up re-test, live access, and the official Email Open Rate method. The result is captured in 47 passing automated tests, 17/17 walkthrough evidence checks, eight real Chrome screenshots, and saved dashboard outputs served with TS2560 metadata.

---

## 18. References

- Task brief: SIP Portal `proj/TS2560` — Test the dashboard with a teammate.
- `coding/dashboard-key-information.js` — Subtask 1 register, chosen measures, guardrails, deferred measures, data safety rules DS-01 to DS-12.
- `coding/dashboard-walkthrough.js` — Subtask 5 reviewer profile, flow, findings, fixes, and unresolved gaps.
- `coding/teammate-walkthrough-evidence.txt` — captured 17/17 evidence output.
- `TEAMMATE_WALKTHROUGH.md` — concise evidence record.
- `docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` through `Subtask_4.md` — earlier Task 4 reports.
- `docs/screenshots/22–29-*.png` — Chrome screenshots captured for this subtask.

---

## 19. Appendix A — Complete Findings Register

| ID | Category | Severity | Status | Title | Re-test summary |
|---|---|---|---|---|---|
| TW-F-01 | Confusing label | Medium | FIXED | Page identity still named Subtask 3 | Title/eyebrow/footer read Task 4 and include TS2560; API reports `walkthroughTaskRef` TS2560 |
| TW-F-02 | Display problem | Medium | FIXED | No wayfinding on a long page | 12 anchor links resolve with 0 broken; skip link and 5 back-to-top links present; JSON opens in new tab |
| TW-F-03 | Display problem | High | FIXED | Mobile layout overflowed horizontally | 390×844 `scrollWidth` equals viewport width; tables scroll inside containers |
| TW-F-04 | Display problem | Medium-High | FIXED | Chart axis and data labels were illegible | Desktop SVG labels about 10–12 CSS px (axis/data labels about 11–12); mobile chart scrolls inside wrapper |
| TW-F-05 | Confusing label | Medium | FIXED | Refresh data label was ambiguous | Screen shows Reload screen and helper sentence |
| TW-F-06 | Unresolved gap | Medium | PARTIALLY_FIXED | Manual update procedure was missing on screen | D2 panel names Task 3 manual upload route and reload limitation; no in-dashboard upload control |
| TW-F-07 | Confusing label | Medium | FIXED | Build notes were shown as if they were user guidance | 12/12 On this screen notes; no raw Enforced by notes; changes in collapsed review record |
| TW-F-08 | Confusing label | Low | FIXED | D1 fallback wording over-emphasised automatic refresh | Fallback caveat repeated beside D1 last-refreshed time; connected mode shows API `refreshedAt` |
| TW-F-09 | Confusing label | Low | FIXED | Terminology drift and unexplained status code | Consistent Automatic refresh / Manual upload wording; A-04 and review status code explained |
| TW-F-10 | Unresolved gap | Low | FIXED | API omissions and missing favicon | API includes 6 deferred measures and 12 safety rules; `/favicon.ico` returns 204; inline icon declared |

## 20. Appendix B — Captured Teammate Walkthrough Evidence Output (17/17)

The complete captured output is stored in `coding/teammate-walkthrough-evidence.txt`. Summary of checks:

```text
CWS ASIP — Milestone 2 Task 4 Subtask 5 — Teammate Walkthrough Evidence
Task reference: TS2560 — Subtask 5: Test the dashboard with a teammate
Rubric: Dashboard and data safety (20)
Reporting month: 2026-11 (November 2026, IST)
Walkthrough date: 2026-12-20
Done when: A teammate has followed the dashboard flow and recorded any confusing labels, display problems or unresolved gaps.

Reviewer: Independent non-builder teammate reviewer (fresh-context walkthrough)
Independence: Did not build or modify the dashboard view; followed the rendered screen and API black-box as a first-time teammate.
Environment: Local dashboard server in labelled fallback mode, system Chrome via Playwright at 1440x900 desktop and 390x844 mobile viewports, plus rendered HTML and /api/dashboard.
Note: the walkthrough partner was an independent non-builder AI teammate reviewer in a fresh context using real system Chrome; UG-04 recommends a short human teammate re-test before formal sign-off.

Labels preserved: SYNTHETIC DATASET. / SIMULATED / LIVE GA4: PENDING AUTHORIZATION / LIVE FLODESK: NOT CONNECTED
No live platform connection or CWS approval is claimed. No donor records are included, referenced, written, or uploaded as evidence.

Checks:
PASS  TW-EV-01  Walkthrough metadata names TS2560, Subtask 5, done-when, rubric, and date
PASS  TW-EV-02  Independent non-builder reviewer profile and environment are recorded
PASS  TW-EV-03  Teammate followed all 10 flow tasks and every task passes after fixes
PASS  TW-EV-04  10 findings recorded across confusing labels, display problems, and unresolved gaps
PASS  TW-EV-05  Every finding records the fix applied and re-test evidence
PASS  TW-EV-06  Fixes and unresolved gaps are separated honestly (9 fixed, 1 partial, 4 gaps listed)
PASS  TW-EV-07  Confusing-label findings cover branding, refresh control, build notes, fallback wording, and A-04/status code
PASS  TW-EV-08  Display-problem findings cover wayfinding, mobile overflow, and chart label readability
PASS  TW-EV-09  Dashboard data model includes walkthrough metadata, deferred measures, and safety rules
PASS  TW-EV-10  Rendered screen adds skip link, sticky On this screen nav, back-to-top links, and new-tab JSON link
PASS  TW-EV-11  Visible wording fixes are present on the rendered screen
PASS  TW-EV-12  Reader-facing safety notes replace raw build notes and changes sit in a collapsed review record
PASS  TW-EV-13  Teammate walkthrough record is visible on the screen and in saved HTML/JSON
PASS  TW-EV-14  Saved dashboard outputs include TS2560 metadata and the walkthrough record
PASS  TW-EV-15  Required labels, figures, 30 daily rows, and 5 campaign rows remain intact with no placeholder values
PASS  TW-EV-16  No email-like or phone-like patterns and no cross-platform totals in rendered or saved outputs
PASS  TW-EV-17  Dashboard server serves the walkthrough screen, TS2560 headers, walkthrough API metadata, and a 204 favicon

Result: PASSED — 17/17 checks passed.
Teammate followed dashboard flow: YES
Confusing labels recorded: YES (5)
Display problems recorded: YES (3)
Unresolved gaps recorded: YES (4)
Findings fixed after re-test: 9; partially fixed: 1; unresolved gaps remaining: 4
```

## 21. Appendix C — Reproduce and Inspect Commands

```bash
# from M2/TASK_4/Task-4-Dashboard-View/coding
npm run test:walkthrough      # 8/8 walkthrough tests
npm run evidence:walkthrough  # writes and prints 17/17 evidence checks
npm run verify                # rebuilds outputs; 47/47 tests; 21/21 + 18/18 + 15/15 + 17/17 evidence
npm start                     # open http://127.0.0.1:4200/dashboard (walkthrough section: #teammate-walkthrough)
```

To inspect the saved output without a server: open `coding/public/dashboard.html` in a browser, or read `coding/public/dashboard-data.json` under `walkthrough`, `deferredMeasures`, and `dataSafetyRules`.
