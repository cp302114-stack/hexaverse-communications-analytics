# Task 5 Subtask 2 — Manual upload route test screenshots

Real screenshots of the Task 3 **Manual Upload Console** served from a fresh Task 3 server (in-memory store) running the
manual upload route (`POST /api/manual-imports/flodesk-email-open-rate`) with the bundled **SIMULATED** Flodesk Email Open
Rate sample and altered copies (missing column, changed column, rate mismatch, personal-data column).

Captured by `coding/capture-manual-upload-screenshots.js` (`npm run screenshots:manual-upload`). The capture log is
`coding/manual-upload-screenshot-log.json`. No credentials and no donor or subscriber personal values appear in these images.

| # | File | What it shows | Console result |
| - | ---- | ------------- | -------------- |
| 1 | `01-manual-upload-console-banner.png` | Manual upload console before any upload: MANUAL IMPORT ROUTE labels, SIMULATED sample button, empty records and history | Upload result |
| 2 | `02-valid-sample-upload-accepted.png` | Valid upload of the SIMULATED sample: "Manual upload accepted", 5 received, 5 inserted, 0 updated, 5 stored, rows labelled MANUAL and SIMULATED | Manual upload accepted |
| 3 | `03-missing-column-rejected.png` | Missing required column (data_label removed): "Manual upload rejected" with MISSING_COLUMN and a Fix hint, stored rows unchanged | Manual upload rejected |
| 4 | `04-changed-column-rejected.png` | Changed column (reported_open_rate_pct renamed to open_rate_pct): UNEXPECTED_COLUMN and MISSING_COLUMN with Fix hints | Manual upload rejected |
| 5 | `05-row-validation-rate-mismatch-rejected.png` | Row validation error (Row 2 open rate 55.0 does not match 40.00%): RATE_MISMATCH with a Fix hint | Manual upload rejected |
| 6 | `06-personal-data-column-rejected.png` | Personal-data column rejected: PERSONAL_DATA_COLUMN with a Fix hint; no subscriber value is shown on screen | Manual upload rejected |
| 7 | `07-dashboard-unchanged-after-rejected-uploads.png` | Dashboard verification view after the rejected uploads: Email Open Rate 39.82% MATCHES INPUT, MANUAL REFRESH (manual refresh only), LIVE FLODESK: NOT CONNECTED | 39.82% |

Open each PNG at full size to read the result panel; screenshots 03 to 06 show the console "Manual upload rejected" panel with the error list and its `Fix:` hints.
