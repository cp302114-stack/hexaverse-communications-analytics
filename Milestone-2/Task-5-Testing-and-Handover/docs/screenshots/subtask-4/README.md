# Task 5 Subtask 4 — Handover guide trial screenshots

Real Chrome screenshots of the two routes in the final handover guide (v1.1), captured on throwaway local instances with sample data only:

- **Route A (Task 2):** the automatic refresh console before any action and after the documented first refresh with the bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`).
- **Route B (Task 3):** the manual upload console after uploading the bundled **SIMULATED** Flodesk Email Open Rate sample (`MIMP-0001`, 5 stored rows), after the documented changed-column rejection exercise (reporting period `2026-11`, data label `SIMULATED`, stored rows still 5), and the dashboard view (`39.82%`, `MANUAL REFRESH`, `LIVE FLODESK: NOT CONNECTED`).

Captured by `coding/capture-handover-screenshots.js` (`npm run screenshots:handover`). The capture log is
`coding/handover-screenshot-log.json`. No credentials, connection strings, host:port values, or donor/subscriber personal values appear in these images.

| # | File | What it shows | Status / result |
| - | ---- | ------------- | --------------- |
| 1 | `01-refresh-console-before.png` | Task 2 refresh console before any action: synthetic sample banner and pending-authorization pills | ready |
| 2 | `02-refresh-first-run-200.png` | First refresh from the guide (Run refresh 30 days): HTTP 200, SUCCESS, 30 received, 30 inserted, run 1, SYNTHETIC DATASET. | 200 |
| 3 | `03-manual-upload-accepted.png` | Manual upload console after the guide sample upload: accepted, batch MIMP-0001, 5 rows stored, MANUAL / SIMULATED / NOT CONNECTED | Manual upload accepted |
| 4 | `04-column-change-rejected.png` | Changed-column file rejected using the guide exercise: UNEXPECTED_COLUMN and MISSING_COLUMN with Fix hints; reporting period 2026-11 and data label SIMULATED kept; stored rows stay 5 | Manual upload rejected |
| 5 | `05-dashboard-after-upload.png` | Dashboard verification view after the upload: Email Open Rate 39.82% MATCHES INPUT, MANUAL REFRESH (manual only), LIVE FLODESK: NOT CONNECTED | 39.82% |

Open each PNG at full size to read the response and result panels. Screenshot 02 corresponds to the first-refresh step in Guide Section 5.3; screenshots 03 and 04 correspond to the sample upload and changed-column exercise in Guide Sections 6.3 and 6.6; screenshot 05 corresponds to the dashboard check in Guide Section 6.3.
