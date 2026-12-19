# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 4: Build the Dashboard View

# Working Dashboard Screen — Task 4, Subtask 2

**Milestone 2 — Task 4 — Subtask 2**

**Dashboard Screen Documentation · Chosen Measures Display · Automatic/Manual Refresh Labels · Connection and Fallback Behaviour · Inclusion in Task 2 Subtasks 3–4**

**Document version 1.1 · 20 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 4 — Build the Dashboard View |
| Subtask covered | Subtask 2 — Build the dashboard screen (TS2557) |
| Document purpose | Document the Task 4, Subtask 2 working dashboard screen built around the chosen measures and record its inclusion in the Task 2 Subtasks 3–4 deliverable so the screen is visible alongside the refresh work |
| Document version | 1.1 |
| Date | 20 December 2026 |
| Client | Centre for Wildlife Studies |
| Chosen measures shown | D1 Website Sessions and D2 Email Open Rate |
| D1 source and label | Task 2 automatic synthetic GA4-style source — `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` |
| D2 source and label | Task 3 manual Flodesk campaign CSV import — `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |
| Refresh-type labels | `Refresh type: Automatic` beside the D1 Website Sessions title (green badge) and `Refresh type: Manual` beside the D2 Email Open Rate title (gold badge), each with a matching field in its visible source/refresh strip |
| Screen ownership | Screen implementation is authored and maintained under Task 4, Subtask 2 (`TS2557`); the saved copy and captures are also included in the Task 2 Subtasks 3–4 deliverable for evaluation visibility |
| Status | Added, documented, mirrored, and pushed to GitHub |

> This document records the Task 4, Subtask 2 working dashboard screen and its inclusion in the Task 2 Subtasks 3–4 deliverable. No CWS GA4 or Flodesk access, live platform connection, or CWS approval is claimed or used anywhere. Formal synthetic-route approval (AR-01) and permission verification (PV-01) remain pending in the Task 2 Subtask 1 records.

---

## Contents

1. Purpose and Evaluation Feedback Addressed
2. Summary of What Was Added
3. Chosen Measures and Displayed Figures
4. Screen Views
5. Connection and Fallback Behaviour
6. Reproducing the Screen Locally
7. Documentation and README Updates
8. Verification and Evidence
9. Data Safety and Integrity
10. GitHub Delivery
11. Limitations and Pending Items
12. References

---

## 1. Purpose and Evaluation Feedback Addressed

Evaluation feedback on **Milestone 2 Task 2 Subtasks 3–4: Repeatable refresh and success/failure handling** stated that the deliverable showed work related to the analytics dashboard's refresh process, but no dashboard screen was shown, and asked to add the screen displaying the chosen measures. The screen is the **Task 4, Subtask 2 (`TS2557`) dashboard screen deliverable**; this Task 4, Subtask 2 report documents that screen and its inclusion in the Task 2 Subtasks 3–4 folder.

This addresses that feedback directly:

- The Task 4, Subtask 2 working dashboard screen is built around the chosen measures from Task 4, Subtask 1 (`TS2556`) and is visibly included in the Task 2 Subtasks 3–4 folder and GitHub branch.
- The screen shows **D1 Website Sessions** (the automatic source implemented and tested in Task 2) and **D2 Email Open Rate** (Task 3 manual CSV import) on one screen with charts, accessible tables, honest labels, connection details, fallback reasons, deferred measures, and data safety rules.
- No Task 2 refresh or validation code was changed by this addition. The refresh implementation and its recorded 37/37 tests and 8/8 Subtask 4 checks remain as documented in the Subtask 3 and Subtask 4 reports.

---

## 2. Summary of What Was Added

| Addition | Location | Purpose |
|---|---|---|
| Standalone saved dashboard screen | `dashboard-screen/dashboard-screen.html` | Opens directly in a browser and displays the chosen measures in the labelled fallback state |
| Dashboard data output | `dashboard-screen/dashboard-data.json` | Data output used to render the saved screen |
| Screen provenance README | `dashboard-screen/README.md` | Explains figures, labels, fallback state, connected-state reproduction, and provenance |
| Connected and fallback screen captures | `screenshots/12-dashboard-screen-connected.png`, `13-dashboard-screen-fallback.png` | Shows the full working screen in both connected and labelled fallback states |
| Panel and connection captures | `screenshots/14-dashboard-screen-website-sessions.png`, `15-dashboard-screen-email-open-rate.png`, `16-dashboard-screen-connections.png` | Shows D1, D2, and the data connections panel in the connected state |
| Dashboard screen section in Task 2 README | `README.md` | Puts the connected screen and chosen-measure figures at the top of the Task 2 folder |
| Dashboard screen sections in Subtask reports | `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` / `.docx`, `docs/Hexaverse_Milestone_2_Task_2_Subtask_4.md` / `.docx` | Embeds the screen views and requirement traceability inside the evaluated reports |
| Screenshot manifest update | `screenshots/README.md` | Documents how captures 12–16 were produced and what each shows |
| Completion report update | `docs/task-2-completion-report.md` | Lists the working screen copy and captures in deliverables and evidence |
| This report | `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` / `.docx` | Task 4, Subtask 2 consolidated record of the working dashboard screen, displayed figures, verification, and GitHub delivery |

---

## 3. Chosen Measures and Displayed Figures

| Measure | What the screen shows | Label and live-platform status |
|---|---|---|
| **D1 Website Sessions** | **16,381** sessions across **30/30** November 2026 days; average **546.03** per day; weekday average **593.62**; weekend average **435**; peak **674** on 2026-11-25; low **358** on 2026-11-08; zero-based daily line chart and 30-row daily table | `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` |
| **D2 Email Open Rate** | **39.82%** demonstration weighted aggregation `SUM(unique_opens) / SUM(emails_delivered) × 100` = **8,143 / 20,450**; simple average of reported campaign rates **39.00%**; 0–100% horizontal campaign bar chart ordered by send date; 5-campaign table with reported and computed rates and `MATCH` chips | `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` · formula status `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` (Assumption A-04) |

The reporting month is **2026-11**, treated as a standard calendar month in IST. The screen also shows the other 5 core metrics and supporting YouTube Watch Time as deferred measures with reasons and revisit conditions and **no placeholder values**, followed by data safety rules DS-01 to DS-12 and a task reference footer for `TS2557`.

No figure on the screen is invented or hard-coded as an unlabelled live value. D1 comes from the labelled synthetic Task 2 source and D2 from the labelled simulated Task 3 sample.

---

## 4. Screen Views

### 4.1 Connected working dashboard screen

![Working dashboard screen connected to the local Task 2 automatic refresh API and Task 3 manual import API](../screenshots/12-dashboard-screen-connected.png)

*Figure 1. Working dashboard screen connected to the real local Task 2 Express API and throwaway PostgreSQL cluster after refreshing the 30 November 2026 synthetic daily rows, and the real local Task 3 manual upload server after uploading the simulated campaign CSV. D1 shows 16,381 Website Sessions with a `Refresh type: Automatic` badge; D2 shows 39.82% Email Open Rate with a `Refresh type: Manual` badge; both labels and live-platform statuses remain visible.*

### 4.2 Labelled fallback state

![Working dashboard screen in labelled fallback state](../screenshots/13-dashboard-screen-fallback.png)

*Figure 2. Same working dashboard screen with both upstream APIs stopped. The chosen measures still display with their `Refresh type: Automatic` / `Refresh type: Manual` badges from the labelled snapshots and the screen states the real fallback reasons: `Task 2 automatic refresh API request failed (ECONNREFUSED).` and `Task 3 manual import API request failed (ECONNREFUSED).`*

### 4.3 D1 Website Sessions panel

![D1 Website Sessions panel](../screenshots/14-dashboard-screen-website-sessions.png)

*Figure 3. D1 Website Sessions panel: `Refresh type: Automatic` badge beside the title, source/refresh strip with `Refresh type` `Automatic` (`AUTOMATIC REFRESH`) and last refreshed time, KPI 16,381 sessions, 30/30 days, peak/low/averages, zero-based daily line chart, 30-row accessible table, users, understanding, rationale, and guardrails.*

### 4.4 D2 Email Open Rate panel

![D2 Email Open Rate panel](../screenshots/15-dashboard-screen-email-open-rate.png)

*Figure 4. D2 Email Open Rate panel: `Refresh type: Manual` badge beside the title, `MANUAL UPLOAD` source/refresh strip with batch, file, and upload time, KPI 39.82% demonstration weighted aggregation, A-04 caveat, 0–100% campaign bar chart, 5-campaign accessible table with reported vs computed rates, labels, users, understanding, rationale, and guardrails.*

| Capture | Location | Shows |
|---|---|---|
| Connected full screen | `screenshots/12-dashboard-screen-connected.png` | Full screen with both chosen measures connected to local Task 2 and Task 3 outputs |
| Fallback full screen | `screenshots/13-dashboard-screen-fallback.png` | Same chosen measures from labelled snapshots with visible fallback reasons |
| D1 panel | `screenshots/14-dashboard-screen-website-sessions.png` | `Refresh type: Automatic` badge, source/refresh strip, Website Sessions KPI, line chart, and 30-row table |
| D2 panel | `screenshots/15-dashboard-screen-email-open-rate.png` | `Refresh type: Manual` badge, `MANUAL UPLOAD` source/refresh strip with batch/file/time, Email Open Rate KPI, bar chart, and 5-campaign table |
| Connections panel | `screenshots/16-dashboard-screen-connections.png` | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` and `CONNECTED · TASK 3 MANUAL IMPORT API`, origins, endpoints tried, checked time, last refresh/batch, labels, and live statuses |

---

## 5. Connection and Fallback Behaviour

The screen loads upstream outputs fresh on each `/dashboard` or `/api/dashboard` request; the `Refresh data` control re-fetches `/api/dashboard`. If an upstream output is unavailable or fails contract validation, the screen falls back to the labelled snapshots and shows the reason instead of presenting stale or invented values.

| Display | Connected path and contract checks | Connected badge | Fallback when unavailable or invalid | Fallback badge |
|---|---|---|---|---|
| **D1 Website Sessions** | `GET {TASK2_API_URL}/api/website-sessions?limit=366`; requires `sourceLabel: SYNTHETIC DATASET.`, `dataMode: SYNTHETIC`, `metric: website_sessions`, `liveIntegrationStatus: PENDING_AUTHORIZATION`; filters to 2026-11; requires exactly 30 unique daily records with integer sessions and ISO `refreshedAt`; latest `refreshedAt` becomes generated time | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` | Loads `data/website-sessions-2026-11-SYNTHETIC.csv`; records reason such as `Task 2 automatic refresh API request failed (ECONNREFUSED).` or a contract rejection message | `FALLBACK · LABELLED TASK 2 SNAPSHOT` |
| **D2 Email Open Rate** | `GET {TASK3_API_URL}/api/dashboard/email-open-rate?reportingPeriod=2026-11`; requires `status: OK`, `hasData: true`, `reportingPeriod: 2026-11`, `sourceSystem: Flodesk`, `metric: Email Open Rate`, `dataLabel: SIMULATED`, `sourceLabel: Flodesk campaign performance CSV (manual upload)`, `liveConnectionStatus: NOT_CONNECTED`; exactly 5 valid campaigns with `unique_opens <= emails_delivered` and reported vs computed rate within ±0.5 pp; carries `refresh.lastManualImportBatchId` | `CONNECTED · TASK 3 MANUAL IMPORT API` | Loads `data/flodesk-email-open-rate-2026-11-SIMULATED.csv`; records reason such as `Task 3 manual import API request failed (ECONNREFUSED).` or a contract rejection message | `FALLBACK · LABELLED TASK 3 SAMPLE` |

In the captured connected run, the Task 2 API responded from the throwaway local PostgreSQL cluster with the 30 refreshed November 2026 synthetic rows, and the Task 3 manual upload server returned the uploaded 5-campaign sample with manual import batch ID `MIMP-0001`. The data labels remain `SYNTHETIC DATASET.` and `SIMULATED`, and the live-platform statuses remain `LIVE GA4: PENDING AUTHORIZATION` and `LIVE FLODESK: NOT CONNECTED`.

---

## 6. Reproducing the Screen Locally

### 6.1 Open the saved screen

Open `dashboard-screen/dashboard-screen.html` directly in a browser. It displays both chosen measures, charts, tables, connection cards, deferred measures, and data safety rules in the labelled fallback state (`ECONNREFUSED` reasons reflect no running upstream APIs when the snapshot was generated).

### 6.2 Run the connected screen

Default local ports: Task 2 API `127.0.0.1:4000`, Task 3 manual upload server `127.0.0.1:4100`, Task 4 dashboard server `127.0.0.1:4200`.

```text
Terminal 1: Task 2 automatic refresh API (see Task 2 README: install, .env, db:init, npm start)
Terminal 2: Task 3 manual upload server (see Task 3 README / coding server on 127.0.0.1:4100)
Terminal 3:
  cd Milestone-2/Task-4-Dashboard-View/coding
  npm start
  open http://127.0.0.1:4200/dashboard
```

The same Task 4 folder is mirrored at `M2/TASK_4/Task-4-Dashboard-View/coding` in the course workspace. The dashboard server reads the Task 2 and Task 3 outputs fresh and supports optional environment variables `PORT`, `HOST`, `TASK2_API_URL`, `TASK3_API_URL`, and `UPSTREAM_TIMEOUT_MS`.

---

## 7. Documentation and README Updates

| Document | Update made |
|---|---|
| `README.md` | Added a top-level "Dashboard screen — the chosen measures" section with the connected screenshot, chosen-measure table, saved-screen link, panel capture links, reproduction note, and honest-label statement; updated project structure, screenshots, docs table, and limitations |
| `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` and `.docx` | Added Section 3.1 with three embedded screen captures, a screen-view table, status-at-a-glance row, requirement-to-evidence row, evidence register row, scope clarification, and Task 4 reference |
| `docs/Hexaverse_Milestone_2_Task_2_Subtask_4.md` and `.docx` | Added Section 2.3 with three embedded screen captures, a screen-view table, status-at-a-glance row, requirement-to-evidence row, evidence register rows, limitations note, and references |
| `docs/task-2-completion-report.md` | Recorded the dashboard screen copy and 5 captures in summary, subtask table, deliverables checklist, evidence summary, and repository status; dated the dashboard screen visibility update 2026-12-19 |
| `screenshots/README.md` | Added manifest rows for captures 12–16, documented their connected/fallback capture method, and refreshed captures 12–16 on 2026-12-20 to show the title-level automatic/manual badges and source/refresh strips |
| `dashboard-screen/README.md` | Added provenance, displayed figures, fallback-state explanation, connected-state reproduction, screen ownership note, and the automatic/manual refresh label table |
| `dashboard-screen/dashboard-screen.html` and `dashboard-data.json` | Replaced the saved screen copy and data output with the updated Task 4 build (62,960-byte HTML) including the title-level `Refresh type: Automatic` / `Refresh type: Manual` badges, source/refresh strips, `refreshTypeLabel`, and `sourceRefreshTaskRef: TS2558` |
| `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` and `.docx` | Added this Task 4, Subtask 2 consolidated record of the dashboard screen and its inclusion in the Task 2 Subtasks 3–4 deliverable |

The DOCX reports embed the same three images each (connected full screen, D1 panel, and D2 panel) with captions; the Markdown reports reference the screenshot files directly. All image references were checked to resolve to existing files.

---

## 8. Verification and Evidence

| Check | Result |
|---|---|
| Workspace and GitHub clone copies | Byte-identical for all modified and added files before commit |
| Image references in Markdown documents | All referenced screenshot paths exist |
| Saved HTML content | Contains `D1 Website Sessions`, `Email Open Rate`, `16,381`, `39.82%`, `SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`, `SIMULATED`, `LIVE FLODESK: NOT CONNECTED`, `Refresh type: Automatic`, `Refresh type: Manual`, `data-refresh-type="automatic"`, and `data-refresh-type="manual"` |
| DOCX integrity | Dedicated Task 4, Subtask 2 DOCX opens cleanly with 4 embedded screen images and 8 tables; both updated Task 2 DOCX reports each contain 3 embedded screen images; zip integrity checks passed |
| Secret hygiene in repository clone | `node scripts/verify-secret-hygiene.js`: PASS — 0 credential leaks in 66 scanned text files; `.env` excluded and not tracked |
| Existing Task 2 code and tests | No application code, schema, or test files changed by this addition; existing documented results remain 37/37 tests passed and 8/8 Subtask 4 checks passed |
| Data honesty | No invented figures; D1 uses labelled synthetic data and D2 uses labelled simulated data; no live connection or CWS approval claimed |

---

## 9. Data Safety and Integrity

- The screen uses aggregate-only data: no donor or subscriber names, email addresses, phone numbers, or individual-level records are present in the saved screen, data output, or captures.
- D1 carries `SYNTHETIC DATASET.` and `LIVE GA4: PENDING AUTHORIZATION`; D2 carries `SIMULATED` and `LIVE FLODESK: NOT CONNECTED`.
- The official monthly Email Open Rate aggregation method is pending CWS confirmation (Task 3 Subtask 1, Assumption A-04); the screen labels the 39.82% weighted aggregation as demonstration-only and shows the simple average of 39.00% alongside it.
- Fallback reasons are visible on screen when upstream outputs are unavailable or rejected, and the screen never substitutes unlabelled or fabricated values.
- The screen implementation is the Task 4, Subtask 2 (`TS2557`) deliverable; including a saved copy and captures in the Task 2 Subtasks 3–4 folder does not change Task 2's scope or claim that the Task 2 refresh built the dashboard screen.
- No credentials, `.env` contents, connection strings, or local database passwords are included in any added document, HTML file, JSON file, or screenshot.

---

## 10. GitHub Delivery

Repository: `https://github.com/cp302114-stack/hexaverse-communications-analytics`

| Branch | Commit | Content |
|---|---|---|
| `milestone-2/task-2-subtask-3` | `d1e0727` | Added working dashboard screen copy, captures 12–16, and updated Task 2 README, Subtask 3/4 reports (MD and DOCX), screenshot manifest, and completion report |
| `main` | `3a12769` | Merged `milestone-2/task-2-subtask-3` into main so the Task 2 Subtasks 3–4 deliverable on main also shows the chosen-measures dashboard screen |
| `milestone-2/task-2-subtask-3` | `cad9216` | Added this dedicated dashboard screen documentation report |
| `main` | `77111ee` | Merged the dashboard screen documentation report into main |

The Task 2 branch and `main` both include `Milestone-2/Task-2-Automatic-Source/dashboard-screen/` and `Milestone-2/Task-2-Automatic-Source/screenshots/12`–`16`. This Task 4, Subtask 2 dashboard screen documentation is stored at `docs/Hexaverse_Milestone_2_Task_4_Subtask_2_Dashboard_Screen.md` / `.docx` inside the Task 2 deliverable so reviewers of Task 2 Subtasks 3–4 find it alongside the screen. The files and titles were renamed to Task 4, Subtask 2 in a follow-up commit. A further follow-up update on 20 December 2026 refreshed the saved screen copy, screenshots `12`–`16`, Task 2 README and reports, and this report (version 1.1) to show the Task 4, Subtask 3 title-level `Refresh type: Automatic` / `Refresh type: Manual` badges and source/refresh strips.

---

## 11. Limitations and Pending Items

- **Synthetic / simulated data only.** No live GA4 or Flodesk connection exists; labels and live-platform statuses are shown on every panel, connection card, snapshot, and capture.
- **Formal approvals pending.** Synthetic-route approval (AR-01) and permission verification (PV-01) remain pending in the Task 2 Subtask 1 records; no CWS approval is claimed.
- **Saved screen is a fallback-state snapshot.** The standalone HTML in `dashboard-screen/` is a saved copy generated with no upstream APIs running; the connected state is captured in screenshots `12`, `14`, `15`, and `16` and reproduced by running the Task 2 API, Task 3 server, and Task 4 dashboard server.
- **Screens are local prototype views.** The dashboard server is a local, unauthenticated development server; production deployment and authentication are outside Milestone 2 Task 2 and Task 4 Subtask 2.
- **Email Open Rate monthly formula pending.** The weighted 39.82% headline is a labelled demonstration pending CWS confirmation of the official monthly aggregation method (A-04).
- **No changes to refresh behaviour.** This addition is documentation and visibility only; it does not alter the Task 2 refresh API, validation, database schema, or test results.

---

## 12. References

- Hexaverse, "Implement a Repeatable Refresh — Task 2, Subtask 3," `docs/Hexaverse_Milestone_2_Task_2_Subtask_3.md` and `.docx`, 2026.
- Hexaverse, "Test Success and Failure Handling — Task 2, Subtask 4," `docs/Hexaverse_Milestone_2_Task_2_Subtask_4.md` and `.docx`, 2026.
- Hexaverse, "Task 2 — Automatic Source Refresh," `README.md`, 2026.
- Hexaverse, "Dashboard screen — chosen measures," `dashboard-screen/README.md`, 2026.
- Hexaverse, "Screenshot Manifest," `screenshots/README.md`, 2026.
- Hexaverse, "Task 2 — Completion Report," `docs/task-2-completion-report.md`, 2026.
- Hexaverse, "Choose the dashboard's key information — Task 4, Subtask 1," `../TASK_4/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` and `.docx`, 2026.
- Hexaverse, "Build the dashboard screen — Task 4, Subtask 2," `../TASK_4/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` and `.docx`, 2026.
- Hexaverse, "Manual export selection and import rules — Task 3, Subtask 1," `../TASK_3/Task-3-Manual-Import/docs/` (Task 3 reports), 2026.
- Hexaverse ASIP GitHub repository, `https://github.com/cp302114-stack/hexaverse-communications-analytics`, branches `milestone-2/task-2-subtask-3` and `main`.
