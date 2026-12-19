# Dashboard Evidence — Each Measure's Source and Automatic/Manual Refresh Type

This evidence record shows the source and refresh-type labels for every displayed measure on the Milestone 2, Task 4 working dashboard screen, as required by **Task 4, Subtask 3 — Show data source and refresh type (`TS2558`)**.

> **Working screen with labelled synthetic / simulated data.** D1 uses the labelled Task 2 synthetic GA4-style output (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`); D2 uses the labelled Task 3 simulated Flodesk sample (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk access, credential, or CWS approval is claimed.

## Label evidence for each displayed measure

| Display | Measure | Source on screen | Automatic or manual refresh type on screen | Last refreshed / uploaded on screen | Route and evidence |
|---|---|---|---|---|---|
| **D1** | Website Sessions | **Google Analytics 4 (GA4)** — automatic synthetic GA4-style test route | **Refresh type: Automatic** (green title badge) · **AUTOMATIC REFRESH** strip badge · `isManual: false` | Last refreshed `2026-12-19 18:42:47 UTC` in the captured connected run (Task 2 `refreshedAt`); snapshot `generated_at` `2026-12-13 00:00:00 UTC` in fallback | Task 2 automatic refresh API `GET /api/website-sessions?limit=366`; screenshot `docs/screenshots/17-dashboard-d1-source-refresh-live.png` (connected) and `15-dashboard-d1-source-refresh-fallback.png` (fallback) |
| **D2** | Email Open Rate | **Flodesk** — campaign performance CSV (manual upload) | **Refresh type: Manual** (gold title badge) · **MANUAL UPLOAD** strip badge · `isManual: true` | Last uploaded `2026-12-19 18:42:47 UTC` in the captured connected run (Task 3 `importedAt`), batch `MIMP-0001`, and file name; `Not available — no manual upload batch connected` in fallback | Task 3 manual CSV import API (`POST /api/manual-imports/flodesk-email-open-rate`); the dashboard does not pull from Flodesk automatically; screenshot `docs/screenshots/18-dashboard-d2-source-refresh-live.png` (connected) and `16-dashboard-d2-source-refresh-fallback.png` (fallback) |

## Captured dashboard screenshots

### D1 Website Sessions — Automatic

![D1 Website Sessions showing source Google Analytics 4 (GA4) and Refresh type: Automatic](docs/screenshots/17-dashboard-d1-source-refresh-live.png)

*Connected D1 card: green `Refresh type: Automatic` badge beside the title; strip shows source `Google Analytics 4 (GA4)`, `Refresh type` `Automatic`, `AUTOMATIC REFRESH`, and last refreshed `2026-12-19 18:42:47 UTC`.*

### D2 Email Open Rate — Manual

![D2 Email Open Rate showing source Flodesk and Refresh type: Manual](docs/screenshots/18-dashboard-d2-source-refresh-live.png)

*Connected D2 card: gold `Refresh type: Manual` badge beside the title; strip shows source `Flodesk`, `Refresh type` `Manual`, `MANUAL UPLOAD`, last uploaded `2026-12-19 18:42:47 UTC`, batch `MIMP-0001`, and file name.*

### Fallback state (both measures still labelled)

![D1 fallback source and refresh label](docs/screenshots/15-dashboard-d1-source-refresh-fallback.png)

*Fallback D1: `Refresh type: Automatic`, `Google Analytics 4 (GA4)`, `AUTOMATIC REFRESH`, last refreshed `2026-12-13 00:00:00 UTC` from the labelled snapshot.*

![D2 fallback source and refresh label](docs/screenshots/16-dashboard-d2-source-refresh-fallback.png)

*Fallback D2: `Refresh type: Manual`, `Flodesk`, `MANUAL UPLOAD`, and `Not available — no manual upload batch connected`.*

## Saved dashboard output evidence

`coding/public/dashboard-data.json` carries the same labels per measure under `sourceRefresh`:

```json
{
  "taskRef": "TS2558",
  "doneWhen": "Every displayed measure identifies its source and whether it is automatic or manual.",
  "websiteSessions": {
    "displayId": "D1",
    "measureName": "Website Sessions",
    "sourcePlatform": "Google Analytics 4 (GA4)",
    "refreshMode": "AUTOMATIC",
    "refreshModeDisplay": "AUTOMATIC REFRESH",
    "refreshTypeLabel": "Automatic",
    "refreshTypeDetail": "Automatic refresh",
    "isManual": false
  },
  "emailOpenRate": {
    "displayId": "D2",
    "measureName": "Email Open Rate",
    "sourcePlatform": "Flodesk",
    "refreshMode": "MANUAL",
    "refreshModeDisplay": "MANUAL UPLOAD",
    "refreshTypeLabel": "Manual",
    "refreshTypeDetail": "Manual upload",
    "isManual": true
  }
}
```

## Captured evidence output

`coding/dashboard-evidence.txt` (18/18 checks passed) includes:

```text
PASS  API output carries TS2558 source/refresh labels: D1 Automatic with timestamp; D2 Manual upload with no upload recorded
PASS  Rendered screen shows a clear Automatic label on D1 and Manual label on D2 beside each measure, with visible source and refresh details
PASS  Connected screen shows D1 Automatic refresh and D2 Manual upload labels with both timestamps and batch/file provenance
```

`coding/live-integration-evidence.txt` (7/7 checks passed against the real local Task 2 API and Task 3 manual upload server) includes:

```text
D1: CONNECTED · TASK 2 AUTOMATIC REFRESH API · sessions 16381 · SYNTHETIC DATASET. · LIVE GA4: PENDING AUTHORIZATION
   refresh type: Automatic (AUTOMATIC REFRESH) · source Google Analytics 4 (GA4) · last refreshed 2026-12-19 18:42:47 UTC
D2: CONNECTED · TASK 3 MANUAL IMPORT API · headline 39.82% · batch MIMP-0001 · SIMULATED · LIVE FLODESK: NOT CONNECTED
   refresh type: Manual (MANUAL UPLOAD) · source Flodesk · last uploaded 2026-12-19 18:42:47 UTC
PASS  Live-connected screen labels each measure Automatic or Manual, with source, refresh type, and real refresh/upload timestamps
```

## Reproduce

```bash
cd coding
npm run verify            # rebuilds snapshot; 31/31 tests; 18/18 dashboard evidence; 21/21 key-information checks
npm run evidence:live     # 7/7 checks against real local Task 2 and Task 3 services
```

Open the saved working screen `coding/public/dashboard.html`, or run `npm start` and open `http://127.0.0.1:4200/dashboard` to view both labelled measures.

Sensitive-data review for every displayed chart: [`DATA_SAFETY_EVIDENCE.md`](DATA_SAFETY_EVIDENCE.md) (`TS2559`, 15/15 checks, screenshots `19`–`21`).

Full report: `docs/Hexaverse_Milestone_2_Task_4_Subtask_3.md` / `.docx`, and `docs/Hexaverse_Milestone_2_Task_4_Subtask_4.md` / `.docx`.
