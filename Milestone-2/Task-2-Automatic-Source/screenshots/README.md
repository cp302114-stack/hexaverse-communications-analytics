# Screenshot Manifest

All images in this folder were captured from the real running applications, at a local display resolution, using Google Chrome driven by Playwright. They are not mockups. Images `01`–`11` were captured on 2026-12-16 from the Task 2 local test console and API; images `12`–`16` were refreshed on 2026-12-20 from the working dashboard screen reading the real local Task 2 API and Task 3 manual import server, and include the title-level `Refresh type: Automatic` (D1) and `Refresh type: Manual` (D2) badges and source/refresh strips.

---

## How they were produced

```bash
npm run evidence
```

`scripts/run-evidence.js` performs the following, in order:

1. Starts a real temporary PostgreSQL 18.4 process.
2. Applies `database/schema.sql`.
3. Starts the actual Express application on a local port.
4. Opens the actual local test console in Chrome via Playwright.
5. Clicks the real buttons and waits for each real HTTP response.
6. Stops the PostgreSQL process, then triggers a refresh to capture the real 503.
7. Writes `evidence-api-log.json` with the captured responses.

The database-down screenshots therefore show a genuine connection failure, not a simulated error response.

Images `12`–`16` were produced separately with the local Task 2 Express API on a throwaway PostgreSQL 18 cluster (after `POST /api/refresh/website-sessions` saved the 30 November 2026 synthetic daily rows), the real local Task 3 manual upload server (after uploading the simulated campaign CSV), and the Task 4 dashboard server (`http://127.0.0.1:4200/dashboard`) pointed at both. The fallback screenshot (`13`) was captured from the same dashboard server with both upstream APIs stopped, so the screen's labelled fallback reasons are real.

---

## Files

| File | What it shows | Key evidence |
|---|---|---|
| `01-test-console-synthetic-banner.png` | The local test console at `http://localhost:<port>/` | "DATA MODE: SYNTHETIC" pill and "GA4 live integration: PENDING AUTHORIZATION" |
| `02-refresh-success-inserted.png` | First refresh, `POST /api/refresh/website-sessions` with `{}` | HTTP 200; received 30, inserted 30, updated 0, total 30; run ID 1 |
| `03-repeated-refresh-updated.png` | Second identical refresh | HTTP 200; inserted 0, updated 30, total 30; run ID 2; proves idempotent upsert |
| `04-stored-website-sessions.png` | `GET /api/website-sessions` | Stored rows with `dataMode: SYNTHETIC`, the mandatory source label, and `refreshedAt` timestamps |
| `05-validation-invalid-date.png` | Refresh with `reportingDate: "2026-02-30"` | HTTP 422; `VALIDATION_FAILED`; detail on `reportingDate`; nothing saved |
| `06-validation-negative-sessions.png` | Refresh with `sessions: -5` | HTTP 422; `VALIDATION_FAILED`; `sessions` "cannot be negative." |
| `07-validation-missing-input.png` | Refresh with `{ "records": [] }` | HTTP 422; `records` "must contain at least one daily session object." |
| `08-refresh-runs-history.png` | `GET /api/refresh/runs` | Two `SUCCESS` runs and three `FAILED` / `VALIDATION_FAILED` runs with counts |
| `09-health-database-up.png` | `GET /api/health` with PostgreSQL running | HTTP 200; `database: up` |
| `10-database-unavailable-refresh.png` | Refresh after PostgreSQL was stopped | HTTP 503; `DATABASE_UNAVAILABLE`; no credentials in the response |
| `11-health-database-down.png` | `GET /api/health` with PostgreSQL stopped | HTTP 503; `database: down`; "Refresh requests will return 503." |
| `12-dashboard-screen-connected.png` | Full working dashboard screen connected to the real local Task 2 API and Task 3 manual upload server | Shows D1 Website Sessions **16,381** with `Refresh type: Automatic` (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and D2 Email Open Rate **39.82%** with `Refresh type: Manual` (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`), source/refresh strips, connection cards, charts, tables, deferred measures, and safety rules |
| `13-dashboard-screen-fallback.png` | Full working dashboard screen with both upstream APIs stopped | Shows the same chosen measures with their `Refresh type: Automatic` / `Refresh type: Manual` badges from labelled snapshots and the visible fallback reasons (`Task 2 automatic refresh API request failed (ECONNREFUSED).`, `Task 3 manual import API request failed (ECONNREFUSED).`) |
| `14-dashboard-screen-website-sessions.png` | D1 Website Sessions panel on the connected screen | `Refresh type: Automatic` badge beside the title, source/refresh strip with last refreshed time, KPI 16,381 sessions, 30/30 days, peak/low/averages, zero-based daily line chart, 30-row table, labels, and guardrails |
| `15-dashboard-screen-email-open-rate.png` | D2 Email Open Rate panel on the connected screen | `Refresh type: Manual` badge beside the title, `MANUAL UPLOAD` source/refresh strip with batch, file, and upload time, KPI 39.82% demonstration weighted aggregation, A-04 caveat, 0–100% campaign bar chart, 5-campaign table, labels |
| `16-dashboard-screen-connections.png` | Data connections panel on the connected screen | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` and `CONNECTED · TASK 3 MANUAL IMPORT API`, origins, endpoints tried, checked time, last refresh/batch, labels, and live-platform statuses |

---

## Response log

`screenshots/evidence-api-log.json` records the method, URL, HTTP status, and full response body for every numbered interaction above. It was written by the same script run, so the images and the log describe the same execution.

---

## Notes

- Dates in the generated dataset end yesterday relative to the run date: `2026-11-13` to `2026-12-12`.
- The three 422 cases created failed audit runs (runs 3–5). Stored session rows were not changed by them.
- The 500 operation-failure path is covered by an automated integration test, not a screenshot, because it requires renaming a table mid-test.
- Screenshots contain no secrets. No `.env` contents, connection string, or password appear in any image.
