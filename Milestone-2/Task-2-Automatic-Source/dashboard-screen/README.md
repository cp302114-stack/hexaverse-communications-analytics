# Dashboard screen — chosen measures dashboard view

This folder puts the working dashboard screen alongside the Task 2 Subtasks 3–4 deliverable so the repeatable refresh work and its visible dashboard output are reviewed together.

The screen is **Task 4, Subtask 2 (`TS2557`)** with the **Task 4, Subtask 3 (`TS2558`)** source and refresh labels, built around the chosen measures from Task 4 Subtask 1 (`TS2556`): **D1 Website Sessions** (this Task 2 automatic synthetic source) and **D2 Email Open Rate** (Task 3 manual CSV import). The screen itself is authored and maintained in `M2/TASK_4/Task-4-Dashboard-View/`; this folder holds a saved copy for Task 2 handover and review.

## Files

| File | Purpose |
|---|---|
| `dashboard-screen.html` | Saved working dashboard screen displaying the chosen measures, charts, tables, title-level `Refresh type: Automatic` / `Refresh type: Manual` badges, source/refresh strips, labels, connection cards, fallback reasons, deferred measures, and safety rules. |
| `dashboard-data.json` | Dashboard data output used to render the saved screen (`dashboard-data.json` from the Task 4 build, including `refreshTypeLabel` and `sourceRefreshTaskRef: TS2558`). |

Open `dashboard-screen.html` directly in a browser to view the screen without running any server. The saved copy is the **labelled fallback state**: it still displays both chosen measures from the labelled aggregate snapshots, and it shows the honest fallback reasons (`Task 2 automatic refresh API request failed (ECONNREFUSED).` and `Task 3 manual import API request failed (ECONNREFUSED).`) because no upstream API was running when the snapshot was generated.

## Automatic / manual refresh label for each measure

Each displayed measure carries a clear refresh-type badge directly beside its title, plus a visible source/refresh strip inside its card:

| Measure | Badge beside title | Source/refresh strip | Last refreshed / uploaded |
|---|---|---|---|
| **D1 Website Sessions** | `Refresh type: Automatic` (green) | `Google Analytics 4 (GA4)` · `Refresh type` `Automatic` (`AUTOMATIC REFRESH`) · Task 2 automatic refresh route | Latest Task 2 `refreshedAt` when connected; snapshot `generated_at` (`2026-12-13 00:00:00 UTC`) in fallback |
| **D2 Email Open Rate** | `Refresh type: Manual` (gold) | `Flodesk` · `Refresh type` `Manual` (`MANUAL UPLOAD`) · manual CSV upload route; states the dashboard does not pull from Flodesk automatically | Task 3 upload `importedAt` plus batch ID and file name when connected; `Not available — no manual upload batch connected` in fallback |

The cards also expose `data-display-id="D1"` / `"D2"` and `data-refresh-type="automatic"` / `"manual"`. The same provenance is carried in `dashboard-data.json` under `sourceRefresh`.

## What the screen shows

| Measure | Displayed figure | Label / live status |
|---|---|---|
| **D1 Website Sessions** | **16,381** sessions; 30/30 November 2026 days; average 546.03/day; weekday average 593.62; weekend average 435; peak 674 on 2026-11-25; low 358 on 2026-11-08 | `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` |
| **D2 Email Open Rate** | **39.82%** demonstration weighted aggregation `SUM(unique_opens) / SUM(emails_delivered) × 100` (8,143 / 20,450); simple average 39.00%; 5 campaigns | `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` · formula status `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` (Assumption A-04) |

The screen also shows the zero-based daily Website Sessions line chart, the 0–100% campaign Email Open Rate bar chart, accessible daily and campaign tables, deferred measures with no placeholder values, data safety rules DS-01 to DS-12, and the reporting month `2026-11`.

No figure is invented. Both measures use labelled aggregate data only: `SYNTHETIC DATASET.` for the local synthetic GA4-style route (`PENDING AUTHORIZATION`) and `SIMULATED` for the fictional Flodesk campaign sample (`NOT CONNECTED`). No live CWS platform connection or CWS approval is claimed, and the files contain no personal data.

## View the connected state

The connected screens are captured in `../screenshots/12-dashboard-screen-connected.png`, `14-dashboard-screen-website-sessions.png`, `15-dashboard-screen-email-open-rate.png`, and `16-dashboard-screen-connections.png`. Those captures were produced with the real local Task 2 Express API and throwaway PostgreSQL cluster (after POSTing the 30 November 2026 synthetic daily rows to `/api/refresh/website-sessions`) and the real local Task 3 manual upload server after uploading the simulated campaign CSV. In that capture the connection cards show `CONNECTED · TASK 2 AUTOMATIC REFRESH API` and `CONNECTED · TASK 3 MANUAL IMPORT API`, while the data labels and live-platform statuses remain honest.

To run the connected screen yourself:

```bash
# terminal 1: Task 2 automatic refresh API on 127.0.0.1:4000 (see Task 2 README)
# terminal 2: Task 3 manual upload server on 127.0.0.1:4100 (see Task 3 README)
# terminal 3: Task 4 dashboard server
cd M2/TASK_4/Task-4-Dashboard-View/coding
npm start
# open http://127.0.0.1:4200/dashboard and use "Refresh data" to re-read upstream outputs
```

The dashboard server reads the Task 2 and Task 3 outputs fresh on each `/dashboard` or `/api/dashboard` request. If an upstream output is unreachable or fails contract validation, the screen falls back to the labelled snapshots and shows the reason.

## Provenance

- Screen source: `M2/TASK_4/Task-4-Dashboard-View/coding/` (`build-dashboard.js`, `dashboard-connectors.js`, `dashboard-server.js`, `build-dashboard-snapshot.js`).
- Task 4 reports: `M2/TASK_4/Task-4-Dashboard-View/docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` / `.docx` and `Hexaverse_Milestone_2_Task_4_Subtask_3.md` / `.docx`.
- Task 2 refresh output feeding D1: `GET /api/website-sessions?limit=366` in `backend/src/`.
- Task 3 dashboard input feeding D2: `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11`.
