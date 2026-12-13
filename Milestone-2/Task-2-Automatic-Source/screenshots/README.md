# Screenshot Manifest

All images in this folder were captured from the real running application on 2026-12-13, at a local display resolution, using Google Chrome driven by Playwright. They are not mockups.

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.**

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

---

## Files

| File | What it shows | Key evidence |
|---|---|---|
| `01-test-console-synthetic-banner.png` | The local test console at `http://localhost:<port>/` | Prominent synthetic banner and "GA4 live integration: PENDING AUTHORIZATION" |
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

---

## Response log

`screenshots/evidence-api-log.json` records the method, URL, HTTP status, and full response body for every numbered interaction above. It was written by the same script run, so the images and the log describe the same execution.

---

## Notes

- Dates in the generated dataset end yesterday relative to the run date: `2026-11-13` to `2026-12-12`.
- The three 422 cases created failed audit runs (runs 3–5). Stored session rows were not changed by them.
- The 500 operation-failure path is covered by an automated integration test, not a screenshot, because it requires renaming a table mid-test.
- Screenshots contain no secrets. No `.env` contents, connection string, or password appear in any image.
