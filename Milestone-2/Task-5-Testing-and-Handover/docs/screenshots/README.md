# Task 5 Subtask 1 — Refresh route test screenshots

Real screenshots of the Task 2 **Automatic Source Refresh Test Console** served from a fresh Task 2 app instance running the
automated refresh route (`POST /api/refresh/website-sessions`) against a throwaway local PostgreSQL cluster with the bundled
sample data (label `SYNTHETIC DATASET.`; live GA4 status `PENDING AUTHORIZATION`).

Captured by `coding/capture-refresh-route-screenshots.js` (`npm run screenshots`). The capture log is
`coding/refresh-route-screenshot-log.json`. No credentials, connection strings, or host:port values appear in these images.

| # | File | What it shows | Console status |
| - | ---- | ------------- | -------------- |
| 1 | `01-refresh-route-console-banner.png` | Refresh test console before any action: synthetic data banner and pending-authorization pills | ready |
| 2 | `02-refresh-route-first-refresh-200.png` | First refresh (Run refresh 30 days): HTTP 200, SUCCESS, 30 received, 30 inserted, 0 updated | 200 |
| 3 | `03-refresh-route-repeated-refresh-200.png` | Repeated refresh (upsert test): HTTP 200, SUCCESS, 0 inserted, 30 updated, run 2 | 200 |
| 4 | `04-refresh-route-invalid-date-422.png` | Invalid date payload (2026-02-30): HTTP 422, VALIDATION_FAILED with reportingDate detail | 422 |
| 5 | `05-refresh-route-run-history.png` | Load refresh runs: HTTP 200, 2 SUCCESS runs and 1 FAILED VALIDATION_FAILED audit run | 200 |
| 6 | `06-refresh-route-database-unavailable-503.png` | Refresh after local PostgreSQL stopped: HTTP 503, DATABASE_UNAVAILABLE, labels preserved | 503 |

Open each PNG at full size to read the response panel; the console displays the API JSON response for the action clicked.
