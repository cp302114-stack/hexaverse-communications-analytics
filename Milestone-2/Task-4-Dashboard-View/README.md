# Milestone 2, Task 4 — Build the Dashboard View

This folder contains the **Milestone 2, Task 4** deliverables for the Hexaverse Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS):

- **Subtask 1 — Choose the dashboard's key information (TS2556):** used the agreed metric definitions (Task 1 Subtask 3) and source map (Task 1 Subtask 4) to select the measures this first dashboard will show, chose a clear chart or display for each, and recorded who will use it and what it should help them understand.
- **Subtask 2 — Build the dashboard screen (TS2557):** built the working dashboard screen around the two chosen measures, connected it to the Task 2 automatic refresh output and the Task 3 manual import output where available, and fell back to the already-available labelled snapshot or sample with an explicit visible reason when an output is not ready.
- **Subtask 3 — Show data source and refresh type (TS2558):** added a clear `Refresh type: Automatic` / `Refresh type: Manual` badge directly beside each measure title, a visible source-and-refresh label inside each measure panel, a manual-upload marking on D2, and last refreshed/uploaded time where available; exposed the same provenance through the dashboard API and saved snapshot.
- **Subtask 4 — Check and protect sensitive data (TS2559):** reviewed every displayed chart and table (D1 daily line chart/KPI/table and D2 campaign bar chart/KPI/table), confirmed only aggregate measures are displayed and no donor personal data appears in the CSV inputs, rendered HTML, or dashboard JSON, added a visible confirmation panel and API metadata, and recorded the review and changes with automated tests and captured evidence. No donor records are included or uploaded as evidence.
- **Subtask 5 — Test the dashboard with a teammate (TS2560):** the human teammate **Omkar (Tester, did not build the view)** completed the dashboard walkthrough on 2026-12-20 (time not recorded) and confirmed all four grouped checks (measures found; sources and Automatic/Manual refresh understood; D2 manual update and Reload screen understood; navigation, mobile layout, charts, and safety section usable), listing no new confusing labels, display problems, or unresolved gaps (*"its good actually pretty much"*). An earlier independent non-builder issue-finding walkthrough recorded 10 findings (5 confusing labels, 3 display problems, 2 unresolved gaps), 9 fixed and 1 partially fixed through screen/API fixes; 4 gaps were recorded, with 3 remaining open (UG-01 to UG-03) and UG-04 addressed by the human walkthrough. The walkthrough record is visible on screen with TS2560 metadata and captured evidence.

**Reporting month:** November 2026 (`2026-11`), standard calendar month in IST. **Rubric:** Dashboard and data safety (20).

> **WORKING DASHBOARD SCREEN WITH LABELLED SYNTHETIC / SIMULATED DATA.** The working screen displays only the labelled Task 2 synthetic GA4-style Website Sessions dataset/output (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the labelled Task 3 simulated Flodesk campaign sample/output (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection, credential, or CWS approval is used or claimed. The Email Open Rate headline 39.82% is a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04). No figure is invented; when an upstream output is unreachable or invalid, the screen shows the labelled fallback snapshot and the recorded reason.

## Dashboard evidence — source and refresh type for each displayed measure (TS2558)

Each displayed measure on the working dashboard carries its source and a clear **Automatic** or **Manual** refresh-type label. The screenshots below are real Chrome captures from the screen connected to the real local Task 2 automatic refresh API (Express + throwaway PostgreSQL) and Task 3 manual upload server.

| Display | Measure | Source shown on screen | Refresh type shown on screen | Evidence |
|---|---|---|---|---|
| **D1** | Website Sessions | `Google Analytics 4 (GA4)` · automatic synthetic GA4-style test route | **`Refresh type: Automatic`** · `AUTOMATIC REFRESH` · last refreshed `2026-12-19 18:42:47 UTC` (connected) / `2026-12-13 00:00:00 UTC` (fallback) | `docs/screenshots/17-dashboard-d1-source-refresh-live.png` (connected); `docs/screenshots/15-dashboard-d1-source-refresh-fallback.png` (fallback) |
| **D2** | Email Open Rate | `Flodesk` · campaign performance CSV (manual upload) | **`Refresh type: Manual`** · `MANUAL UPLOAD` · last uploaded `2026-12-19 18:42:47 UTC`, batch `MIMP-0001`, and file (connected); `Not available — no manual upload batch connected` (fallback) | `docs/screenshots/18-dashboard-d2-source-refresh-live.png` (connected); `docs/screenshots/16-dashboard-d2-source-refresh-fallback.png` (fallback) |

![D1 Website Sessions showing source Google Analytics 4 (GA4) and Refresh type: Automatic](docs/screenshots/17-dashboard-d1-source-refresh-live.png)

*D1 Website Sessions — source Google Analytics 4 (GA4); `Refresh type: Automatic`; `AUTOMATIC REFRESH`; last refreshed `2026-12-19 18:42:47 UTC`.*

![D2 Email Open Rate showing source Flodesk and Refresh type: Manual](docs/screenshots/18-dashboard-d2-source-refresh-live.png)

*D2 Email Open Rate — source Flodesk (manual CSV upload); `Refresh type: Manual`; `MANUAL UPLOAD`; last uploaded `2026-12-19 18:42:47 UTC`, batch `MIMP-0001`, and filename.*

Full-screen evidence: `docs/screenshots/09-dashboard-connected-full.png` (connected) and `docs/screenshots/07-dashboard-fallback-full.png` (fallback). Captured evidence output: `coding/dashboard-evidence.txt` (18/18 checks) and `coding/live-integration-evidence.txt` (7/7 checks). Dedicated evidence record: [`DASHBOARD_EVIDENCE.md`](DASHBOARD_EVIDENCE.md). Detailed report: `docs/Hexaverse_Milestone_2_Task_4_Subtask_3.md` / `.docx`.

## Sensitive data check — every displayed chart (TS2559)

**Confirmation — done when:** **The team has checked every chart and confirmed that donor personal data is not displayed.**

| Display | Measure | Chart / display checked | Aggregate input reviewed | Personal-data result |
|---|---|---|---|---|
| **D1** | Website Sessions | KPI card + daily line chart + 30-row accessible table | `coding/data/website-sessions-2026-11-SYNTHETIC.csv` — 30 daily aggregate rows; 5 aggregate columns (`reporting_date`, `sessions`, `source`, `generated_at`, `data_label`) | **PASS** — 0 donor/subscriber fields; 0 email-like hits; 0 phone-like hits; daily aggregate counts only |
| **D2** | Email Open Rate | Featured percentage KPI card + campaign bar chart + 5-campaign accessible table | `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv` — 5 campaign aggregate rows; 8 aggregate columns (`campaign_id`, `campaign_name`, `send_date`, `reporting_month`, `emails_delivered`, `unique_opens`, `reported_open_rate_pct`, `data_label`) | **PASS** — 0 donor/subscriber fields; 0 email-like hits; 0 phone-like hits; campaign names are fictional `[SIMULATED]` labels |

The working dashboard now shows `DONOR PERSONAL DATA: NOT DISPLAYED`, `AGGREGATE MEASURES ONLY`, `NO DONOR RECORDS UPLOADED AS EVIDENCE`, and the done-when confirmation inside a dedicated TS2559 panel at the top of the safety section, followed by the inherited rules DS-01 to DS-12. The server adds `X-ASIP-Data-Safety-Task: TS2559`; `GET /api`, `GET /api/health`, and `GET /api/dashboard` expose `dataSafetyTaskRef` and the `dataSafety` summary.

![Sensitive data check panel on the working dashboard](docs/screenshots/19-dashboard-sensitive-data-check.png)

*TS2559 sensitive-data check panel: per-chart review table, confirmation, protections applied, and changes made.*

![Full dashboard and data safety section](docs/screenshots/20-dashboard-safety-full.png)

*Complete safety section including the TS2559 check and rules DS-01 to DS-12.*

Review method: compared both CSV inputs against their exact aggregate column contracts; scanned CSVs, `coding/public/dashboard.html`, and `coding/public/dashboard-data.json` for donor/subscriber personal-data fields and email/phone-like patterns; confirmed D1 series rows expose only `date`, `day`, `sessions`, `isWeekend` and D2 campaign rows expose only aggregate campaign/rate fields; ran in-memory negative-control detector probes (no probe or donor record persisted or uploaded). Changes made: added `coding/dashboard-data-safety.js`, visible TS2559 panel/badge, API/header metadata, `coding/dashboard-data-safety.test.js` (8 tests), and `coding/run-data-safety-evidence.js` (15 checks). No chart values, measure definitions, labels, sources, refresh types, or safety rules changed. Captured evidence: `coding/data-safety-evidence.txt` (**15/15 checks passed**). Dedicated evidence record: [`DATA_SAFETY_EVIDENCE.md`](DATA_SAFETY_EVIDENCE.md). Detailed report: `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx`.

## Teammate walkthrough — human record, issues recorded, and fixes applied (TS2560)

**Done when:** **A teammate has followed the dashboard flow and recorded any confusing labels, display problems or unresolved gaps.**

**Human teammate walkthrough — COMPLETE.** **Omkar (Tester, did not build or modify the dashboard view)** completed the walkthrough on **2026-12-20** (time not recorded; date recorded as 2026-12-20) on the post-fix working screen:

| Check | Result |
|---|---|
| Found D1 Website Sessions and D2 Email Open Rate | **Yes — PASS** |
| Understood the sources and Automatic / Manual refresh types | **Yes — PASS** |
| Understood the D2 manual update and Reload screen | **Yes — PASS** |
| Could use navigation, mobile layout, charts, and safety section | **Yes — PASS** |
| Confusing labels / display problems / unresolved gaps | None listed — *"its good actually pretty much"*; other comments: none provided |

An earlier independent non-builder issue-finding reviewer (fresh context, real Chrome at 1440×900 and 390×844, fallback mode) followed the dashboard flow, recorded **10 findings** (5 confusing labels, 3 display problems, 2 unresolved gaps), and re-tested the fixes: **9 fixed, 1 partially fixed**. Of the **4 gaps recorded**, **3 remain open** and **UG-04 (human follow-up) is addressed** by the human walkthrough above.

| Finding group | Recorded issues | Outcome |
|---|---|---|
| **Confusing labels (5)** | Stale Subtask 3 page identity (TW-F-01); ambiguous Refresh data control (TW-F-05); raw build notes shown as user guidance (TW-F-07); D1 fallback wording over-emphasised automation (TW-F-08); connection-card terminology drift and unexplained A-04/status code (TW-F-09) | **FIXED** — Task 4 branding, Reload screen + helper, reader-facing `On this screen:` notes, fallback snapshot caveat, aligned AUTOMATIC REFRESH / MANUAL UPLOAD, plain-language Assumption A-04 and labelled/explained review status code |
| **Display problems (3)** | No wayfinding on long page / JSON replaces page (TW-F-02); 390px horizontal overflow (TW-F-03); tiny SVG chart labels (TW-F-04) | **FIXED** — skip link, sticky On this screen nav, back-to-top links, new-tab JSON; zero horizontal overflow at 360/375/390px with contained table/chart scrolling and sticky-nav scroll offset; SVG labels increased to 19–21 viewBox units (about 10–12 CSS px desktop) |
| **Gap fixes and partials (2)** | Manual update procedure missing on screen (TW-F-06); API omissions and favicon 404 (TW-F-10) | TW-F-06 **PARTIALLY_FIXED** — D2 guide explains Task 3 manual CSV upload path and reload limitation; in-dashboard upload stays out of scope (UG-01). TW-F-10 **FIXED** — API adds walkthrough, `deferredMeasures` (6), `dataSafetyRules` (12); inline favicon + `/favicon.ico` 204 |
| **Unresolved gaps (4 recorded — 3 remaining open, 1 addressed)** | UG-01 no in-dashboard CSV upload control; UG-02 live GA4/Flodesk access unavailable; UG-03 official monthly Email Open Rate aggregation pending CWS; UG-04 human teammate walkthrough completed (initial follow-up recommendation addressed) | Documented honestly on screen and in evidence |

The working screen now includes a **Teammate walkthrough** section (`#teammate-walkthrough`) leading with the human teammate walkthrough record (Omkar — Tester, did not build the view, 4/4 confirmations Yes, no new issues listed, reviewer comment), followed by the initial reviewer profile, 10 flow tasks, findings table with fix/re-test evidence, and unresolved gaps. The server adds `X-ASIP-Walkthrough-Task: TS2560`; `GET /api`, `GET /api/health`, and `GET /api/dashboard` expose `walkthroughTaskRef: "TS2560"` plus the `walkthrough` summary (including `humanWalkthrough`, `humanWalkthroughCompleted: true`, `unresolvedGapsRemaining: 3`, and `unresolvedGapsAddressed: 1`).

A separate read-only independent post-fix re-test passed all 10 re-test items and flagged two medium polish issues (D2 KPI status token overflow below 375px; sticky-nav anchor overlap on mobile). Both were fixed with `overflow-wrap:anywhere` on `.kpi-unit` and root `scroll-padding-top` (76px desktop / 118px mobile), then re-verified at 360, 375, 390, and 1440px with screenshots recaptured.

![Desktop dashboard top with Task 4 identity and On this screen navigation](docs/screenshots/22-dashboard-desktop-top-walkthrough-fixes.png)

*Desktop 1440×900 top — Task 4 identity, On this screen navigation, fallback caveats, Reload screen and helper, new-tab JSON link.*

![D2 manual data update guide and A-04 wording](docs/screenshots/23-dashboard-desktop-d2-manual-guide.png)

*D2 panel — manual-update guide naming the Task 3 upload route, Reload screen limitation, and plain-language Assumption A-04 / review status code.*

![Visible teammate walkthrough record](docs/screenshots/26-dashboard-desktop-walkthrough-record.png)

*Visible walkthrough record leading with the human teammate record (Omkar — Tester, did not build the view), followed by flow results, initial findings, fix/re-test evidence, and unresolved gaps.*

Captured evidence: `coding/teammate-walkthrough-evidence.txt` (**18/18 checks passed**, including `TW-EV-18` human walkthrough record); **47/47** tests (including 8 walkthrough tests). Dedicated evidence record: [`TEAMMATE_WALKTHROUGH.md`](TEAMMATE_WALKTHROUGH.md). Detailed report: `docs/Hexaverse_Milestone_2_Task_4_Subtask_5.md` / `.docx`. Additional screenshots: `docs/screenshots/22–29`.

## Selected measures and displays on the working screen

| Display | Measure | Source | Screen chart or display | Primary user | Label / live status |
|---|---|---|---|---|---|
| **D1** | Website Sessions | Google Analytics 4 (GA4), automatic synthetic test route (Task 2) | Monthly KPI summary card + single-series daily trend line chart (30 points, zero-based y-axis) + accessible 30-row daily table | CWS Media and Outreach team | `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` |
| **D2** | Email Open Rate | Flodesk, manual CSV upload (Task 3) | Featured percentage KPI card + campaign horizontal bar chart (5 campaigns ordered by send date, zero-based 0–100% x-axis) + accessible 5-campaign table | CWS Media and Outreach team and the manual-upload operator | `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |

Why these two: they are the only agreed Version 1 measures with an implemented, tested collection route and a validated aggregate for the November 2026 reporting month. The other five core measures (Organic Search Clicks, Instagram Reach, YouTube Video Views, Total Donation Amount (Aggregate), Successful Donation Count (Aggregate)) and supporting YouTube Watch Time (hours) remain in the agreed Version 1 plan but are **deferred** with a recorded reason and revisit condition — no placeholder, zero, or sample numbers appear for them. Each display is shown in its own panel; metrics are never summed, stacked, averaged together, or combined across platforms.

## How the Subtask 2 screen connects to upstream outputs

| Display | Upstream output tried first | Connected badge | Fallback when unavailable or invalid | Fallback badge |
|---|---|---|---|---|
| **D1 Website Sessions** | Task 2 automatic refresh API `GET /api/website-sessions?limit=366` (default base URL `http://127.0.0.1:4000`) | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` | Labelled Task 2 synthetic snapshot `coding/data/website-sessions-2026-11-SYNTHETIC.csv`; visible reason (connection error, timeout, or contract validation failure) | `FALLBACK · LABELLED TASK 2 SNAPSHOT` |
| **D2 Email Open Rate** | Task 3 manual import API `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` (default base URL `http://127.0.0.1:4100`) | `CONNECTED · TASK 3 MANUAL IMPORT API` | Labelled Task 3 simulated sample `coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv`; visible reason (connection error, timeout, or contract validation failure) | `FALLBACK · LABELLED TASK 3 SAMPLE` |

The connectors validate the exact upstream contract before displaying anything: D1 requires `sourceLabel: SYNTHETIC DATASET.`, `dataMode: SYNTHETIC`, `metric: website_sessions`, `liveIntegrationStatus: PENDING_AUTHORIZATION`, and exactly 30 unique November 2026 daily records with valid integer sessions and ISO refresh timestamps; D2 requires `status: OK`, `hasData: true`, `reportingPeriod: 2026-11`, `sourceSystem: Flodesk`, `metric: Email Open Rate`, `dataLabel: SIMULATED`, `sourceLabel: Flodesk campaign performance CSV (manual upload)`, `liveConnectionStatus: NOT_CONNECTED`, and exactly 5 valid campaigns within ±0.5 pp tolerance. An incomplete, mislabelled, or malformed upstream output is rejected and the screen falls back with the explicit reason shown — never with a fabricated value.

## Source and refresh labels beside each measure (Subtask 3)

Every displayed measure now has a prominent **Refresh type** badge directly beside its title — `Refresh type: Automatic` for D1 (green) and `Refresh type: Manual` for D2 (gold) — plus a visible **SOURCE & REFRESH** strip directly inside its panel, beneath the title:

| Display | Refresh type label beside title | Source shown | Refresh type in strip | Last refreshed / uploaded shown | Additional provenance |
|---|---|---|---|---|---|
| **D1 Website Sessions** | `Refresh type: Automatic` | `Google Analytics 4 (GA4)` · automatic synthetic GA4-style test route | `Automatic` (`AUTOMATIC REFRESH`) | Latest Task 2 `refreshedAt` when connected; snapshot `generated_at` (`2026-12-13 00:00:00 UTC`) in fallback | Refresh route names `GET /api/website-sessions?limit=366` when connected |
| **D2 Email Open Rate** | `Refresh type: Manual` | `Flodesk` · campaign performance CSV (manual upload) | `Manual` (`MANUAL UPLOAD`) | Task 3 import `importedAt` when connected; `Not available — no manual upload batch connected` in fallback | Batch ID and uploaded file name when connected |

The D2 strip states that the dashboard does not pull from Flodesk automatically, and its card pill reads `FLODESK · MANUAL UPLOAD`. The same provenance is carried in `GET /api/dashboard` under `sourceRefresh` (including `refreshTypeLabel: Automatic` / `Manual`), with `sourceRefreshTaskRef: TS2558`, and in the saved `coding/public/dashboard-data.json`.

## Folder guide

| Path | Contents |
|---|---|
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` / `.docx` | Subtask 1 report — selection method, D1/D2 display specification, intended users and understanding, deferred measures, data safety rules DS-01 to DS-12, evidence, done-when traceability |
| `DASHBOARD_EVIDENCE.md` | Concise evidence record for TS2558: each displayed measure's source, Automatic/Manual refresh type, timestamps, screenshots, saved output, and captured checks |
| `DATA_SAFETY_EVIDENCE.md` | Concise evidence record for TS2559: per-chart sensitive-data review, aggregate input columns, confirmation, screenshots 19–21, saved `dataSafety` output, method, changes, and captured checks |
| `TEAMMATE_WALKTHROUGH.md` | Concise evidence record for TS2560: human teammate walkthrough record (Omkar — Tester, did not build), initial reviewer independence and flow, 10 findings with fixes/re-test evidence, 4 gaps (3 open, UG-04 addressed), screenshots 22–29, changes, and captured checks |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_5.md` / `.docx` | Subtask 5 report — walkthrough method and reviewer independence, flow results, confusing labels, display problems, gap fixes, unresolved gaps, screen/API changes, technical verification, tests, evidence, screenshots, done-when traceability |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` / `.docx` | Subtask 2 report — working screen, Task 2 / Task 3 connector implementation, contract validation, fallback behaviour, live integration evidence, safety rules, done-when traceability |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_3.md` / `.docx` | Subtask 3 report — visible source/refresh labels beside each measure, automatic vs manual refresh, last refreshed/uploaded timestamps, API provenance, tests, evidence, screenshots, done-when traceability |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx` | Subtask 4 report — sensitive-data review method, charts/tables checked, aggregate contracts, privacy scans, negative controls, changes made, confirmation, tests, evidence, screenshots, done-when traceability |
| `docs/screenshots/01–06-*.png` | Six real Chrome screenshots of the Subtask 1 intended display preview |
| `docs/screenshots/07–14-*.png` | Eight real Chrome screenshots of the current working dashboard screen: fallback full page and connection cards; live-connected full page (real local Task 2 + Task 3 services), connection cards, D1 panel, D2 panel, deferred measures, safety rules |
| `docs/screenshots/15–18-*.png` | Four focused Chrome screenshots of the visible source/refresh strips: D1 and D2 in fallback mode, D1 and D2 connected to the real local Task 2 / Task 3 services |
| `docs/screenshots/19–21-*.png` | Three real Chrome screenshots of the Subtask 4 sensitive-data check: focused TS2559 panel, full safety section with DS-01 to DS-12, and full fallback page with the new section |
| `docs/screenshots/22–29-*.png` | Eight real Chrome screenshots of the Subtask 5 walkthrough fixes: desktop top/nav, D2 manual guide, A-04 KPI, connection cards, human + walkthrough record, mobile top, mobile D2 chart containment, mobile human + walkthrough record |
| `coding/dashboard-key-information.js` | Subtask 1 key information register: agreed measure set, selection criteria, D1/D2 display specs, users, understanding, guardrails, deferred list, data safety rules |
| `coding/preview-data.js` | CSV parser, validators, and Aggregators for the two November 2026 snapshots; computes verified figures for preview, fallback, and connectors |
| `coding/build-preview.js` | Generates `coding/public/key-information-preview.html` (Subtask 1 planning preview) |
| `coding/public/key-information-preview.html` | Subtask 1 intended display plan preview with D1 and D2 panels, SVG charts, accessible tables, deferred list, and safety rules |
| `coding/dashboard-connectors.js` | Subtask 2 connectors to the Task 2 and Task 3 HTTP APIs, strict response-contract parsers, labelled fallback loaders, and dashboard data model with Subtask 3 source/refresh summary |
| `coding/dashboard-source-refresh.js` | Subtask 3 source/refresh model: D1 automatic GA4 route, D2 manual Flodesk upload, refresh timestamps, batch/file provenance, and done-when statement |
| `coding/dashboard-data-safety.js` | Subtask 4 sensitive-data audit: TS2559 summary, chart review list, aggregate CSV/HTML/JSON scans, forbidden-field and email/phone-pattern detection, and in-memory negative controls |
| `coding/dashboard-walkthrough.js` | Subtask 5 walkthrough model: TS2560 summary, human teammate walkthrough record (Omkar — Tester, did not build), initial reviewer profile, 10 flow tasks, 10 findings with fixes/re-test evidence, 4 gaps (3 open, UG-04 addressed) |
| `coding/build-dashboard.js` | Working screen HTML renderer: connection cards, title-level `Refresh type: Automatic` / `Refresh type: Manual` badges, visible D1/D2 source-and-refresh strips, D1/D2 panels, inline SVG line and bar charts, accessible tables, deferred table, TS2559 sensitive-data confirmation panel, safety rules with reader-facing On this screen notes, visible walkthrough record, skip link/sticky navigation, responsive contained tables/charts, labels, fallback notices, Reload screen control |
| `coding/dashboard-server.js` | HTTP server: `GET /dashboard`, `/dashboard.html`, `/`, `/api/dashboard`, `/api/health`, `GET /api`, `GET /favicon.ico` (204); fresh upstream read per request; safe response headers including `X-ASIP-Source-Refresh-Task: TS2558`, `X-ASIP-Data-Safety-Task: TS2559`, and `X-ASIP-Walkthrough-Task: TS2560` |
| `coding/build-dashboard-snapshot.js` | Writes the saved working screen `coding/public/dashboard.html` and data output `coding/public/dashboard-data.json`, including `sourceRefresh` |
| `coding/public/dashboard.html` | Saved working dashboard screen (open in any browser); fallback captions when local upstream APIs are not running |
| `coding/public/dashboard-data.json` | Saved dashboard data output with connections, source/refresh summary, fallback reasons, values, labels, and provenance |
| `coding/dashboard-key-information.test.js` | 17 Subtask 1 automated tests |
| `coding/dashboard-source-refresh.test.js` | 4 Subtask 3 source/refresh automated tests |
| `coding/dashboard-data-safety.test.js` | 8 Subtask 4 sensitive-data automated tests (chart summary, CSV contracts, in-memory detectors/probes, injected PII detection, 15/15 saved-output audit, rendered screen, snapshot metadata) |
| `coding/dashboard-walkthrough.test.js` | 8 Subtask 5 automated tests (TS2560 metadata/counts, findings shape, dashboard data fields, rendered identity/nav/manual guide/record, responsive CSS and chart labels, saved outputs, server headers/API/favicon, optional live Chrome layout smoke test) |
| `coding/dashboard-server.test.js` | 10 dashboard server automated tests |
| `coding/run-key-information-evidence.js` | Subtask 1 repeatable evidence script (21 checks) |
| `coding/run-dashboard-evidence.js` | Repeatable dashboard evidence script (18 checks: saved screen, fallback mode, connected test doubles, refresh re-read, invalid-output guard rail, source/refresh labels and timestamps) |
| `coding/run-data-safety-evidence.js` | Repeatable Subtask 4 sensitive-data evidence script (15 checks); writes and prints `coding/data-safety-evidence.txt` |
| `coding/run-teammate-walkthrough-evidence.js` | Repeatable Subtask 5 walkthrough evidence script (18 checks, including TW-EV-18 human walkthrough record); writes and prints `coding/teammate-walkthrough-evidence.txt` |
| `coding/run-live-integration-evidence.js` | Optional live integration evidence script (7 checks) starting the real Task 2 Express + throwaway PostgreSQL API and real Task 3 manual upload server; skips cleanly when sibling Task 2 dependencies are not installed |
| `coding/key-information-evidence.txt` | Captured Subtask 1 evidence output (21/21 checks passed) |
| `coding/dashboard-evidence.txt` | Captured dashboard evidence output (18/18 checks passed) |
| `coding/data-safety-evidence.txt` | Captured Subtask 4 sensitive-data evidence output (15/15 checks passed) |
| `coding/teammate-walkthrough-evidence.txt` | Captured Subtask 5 walkthrough evidence output (18/18 checks passed) |
| `coding/live-integration-evidence.txt` | Captured live integration output against real local Task 2 and Task 3 services (7/7 checks passed) |
| `coding/data/` | Two aggregate-only November 2026 snapshots with provenance, labels, and privacy notes; also used as the labelled fallback sources |
| `coding/README.md` | Coding-folder usage instructions, endpoints, environment variables, and verification commands |
| `coding/package.json` | Local scripts only; no runtime dependencies |

## Quick verification

```bash
cd coding
npm run verify
```

Expected: preview HTML and dashboard snapshot rebuilt (`coding/public/key-information-preview.html`, `coding/public/dashboard.html`, `coding/public/dashboard-data.json`); **47/47** tests pass (17 Subtask 1 + 4 source/refresh + 10 dashboard server + 8 data safety + 8 walkthrough); **21/21** key-information checks, **18/18** dashboard evidence checks, **15/15** sensitive-data checks, and **18/18** teammate-walkthrough checks pass.

Optional live integration evidence (requires sibling `M2/TASK_2/Task-2-Automatic-Source` with its `node_modules` installed):

```bash
npm run evidence:live
```

Expected when sibling Task 2 dependencies are present: **7/7** live integration checks pass against the real local Task 2 API and real Task 3 manual upload server.

## Open the working dashboard

Static saved screen (no server needed): open `coding/public/dashboard.html` in any browser. It shows the labelled fallback badges/reasons because no local upstream APIs were running when the snapshot was built.

Live local screen connected to the real local Task 2 and Task 3 APIs:

```bash
# terminal 1 — Task 2 automatic refresh API (default http://127.0.0.1:4000)
# terminal 2 — Task 3 manual upload server (default http://127.0.0.1:4100)
# terminal 3 — Task 4 working dashboard screen (default http://127.0.0.1:4200)
cd coding
npm start
# open http://127.0.0.1:4200/dashboard
```

Environment variables: `PORT` (default `4200`), `HOST` (default `127.0.0.1`), `TASK2_API_URL` (default `http://127.0.0.1:4000`), `TASK3_API_URL` (default `http://127.0.0.1:4100`), `UPSTREAM_TIMEOUT_MS` (default `1500`).

## Headline November 2026 figures on the screen

- **Website Sessions (D1):** 16,381 sessions across 30 of 30 November days; average 546.03/day; peak 674 on 2026-11-25; low 358 on 2026-11-08; weekend average 435 vs weekday 593.62. Label: `SYNTHETIC DATASET.`
- **Email Open Rate (D2):** 39.82% demonstration weighted aggregation (8,143 unique opens ÷ 20,450 emails delivered × 100) across 5 campaigns; simple average of reported campaign rates 39.00% (difference 0.82 pp); all 5 campaign rows match reported input within ±0.5 pp. Label: `SIMULATED`; formula status `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`.

Full rationale, safe display rules, sensitive-data review, and evidence are in `docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` / `.docx`, `docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` / `.docx`, `docs/Hexaverse_Milestone_2_Task_4_Subtask_3.md` / `.docx`, and `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx`, plus [`DASHBOARD_EVIDENCE.md`](DASHBOARD_EVIDENCE.md) and [`DATA_SAFETY_EVIDENCE.md`](DATA_SAFETY_EVIDENCE.md).
