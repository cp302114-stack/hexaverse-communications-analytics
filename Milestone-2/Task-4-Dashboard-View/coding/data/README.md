# Data snapshots — Task 4 planning preview and working dashboard fallback

This folder holds the two November 2026 aggregate snapshots read by the Task 4 Subtask 1 preview and used by the Task 4 Subtask 2 working dashboard screen as its labelled fallback when the local Task 2 or Task 3 API output is unavailable or invalid. Both files are copies of already validated Milestone 2 sources and contain no personal data.

> **Planning preview only.** `website-sessions-2026-11-SYNTHETIC.csv` carries the label `SYNTHETIC DATASET.` from the Task 2 synthetic GA4-style test source (`LIVE GA4: PENDING AUTHORIZATION`). `flodesk-email-open-rate-2026-11-SIMULATED.csv` carries the label `SIMULATED` from the Task 3 fictional Flodesk campaign sample (`LIVE FLODESK: NOT CONNECTED`). Neither file is real CWS analytics, and no live platform connection or CWS approval is claimed.

## Files

| File | Source | Rows | Reporting month | Label / live status |
|---|---|---|---|---|
| `website-sessions-2026-11-SYNTHETIC.csv` | Task 2 synthetic GA4-style dataset (`M2/TASK_2/Task-2-Automatic-Source/data/synthetic-ga4-website-sessions.csv`), filtered to the 30 November 2026 rows | 30 daily rows (2026-11-01 to 2026-11-30) | 2026-11 (IST calendar month) | `SYNTHETIC DATASET.` · `PENDING_AUTHORIZATION` · `LIVE GA4: PENDING AUTHORIZATION` |
| `flodesk-email-open-rate-2026-11-SIMULATED.csv` | Task 3 simulated sample (`M2/TASK_3/Task-3-Manual-Import/coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv`), copied unchanged | 5 campaign rows (send dates 2026-11-04 to 2026-11-28) | 2026-11 | `SIMULATED` · `NOT_CONNECTED` · `LIVE FLODESK: NOT CONNECTED` |

## Column contracts

`website-sessions-2026-11-SYNTHETIC.csv` — exact 5-column header:

`reporting_date,sessions,source,generated_at,data_label`

- `reporting_date`: unique ISO date within 2026-11; every calendar day present, no gaps.
- `sessions`: zero or positive whole number (aggregate daily session count).
- `source`: `synthetic_ga4`.
- `generated_at`: `2026-12-13T00:00:00.000Z`.
- `data_label`: `SYNTHETIC DATASET.`

`flodesk-email-open-rate-2026-11-SIMULATED.csv` — exact 8-column aggregate-only header from the Task 3 Subtask 1 contract:

`campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label`

- `campaign_id`: unique `SIM-2026-11-01` to `SIM-2026-11-05`.
- `send_date`: ISO date within 2026-11, ascending by campaign order.
- `reporting_month`: `2026-11`.
- `emails_delivered` and `unique_opens`: whole numbers with `unique_opens <= emails_delivered`.
- `reported_open_rate_pct`: between 0 and 100 and within ±0.5 percentage points of `unique_opens / emails_delivered * 100`.
- `data_label`: `SIMULATED`.

## Verified November 2026 figures used by the preview

Website Sessions (Task 2 synthetic source): 30 of 30 days reported, total **16,381** sessions, average **546.03** per day, peak **674** on 2026-11-25, low **358** on 2026-11-08, weekend average **435**, weekday average **593.62**.

Email Open Rate (Task 3 simulated sample): **20,450** emails delivered, **8,143** unique opens across 5 campaigns. Demonstration weighted aggregation `SUM(unique_opens) / SUM(emails_delivered) × 100` = **39.82%**; simple average of reported campaign rates = **39.00%** (difference 0.82 pp). Official monthly aggregation method is pending CWS confirmation (Task 3 Subtask 1, Assumption A-04); the headline is labelled `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION`.

## Privacy

Both snapshots are aggregate-only. They contain no donor or subscriber names, email addresses, phone numbers, stakeholder names, or individual-level records. `preview-data.js` rejects any file whose header differs from the exact contracts above, and the automated tests assert that the CSV files and generated preview HTML contain no email-like or phone-like personal-data patterns.

## Provenance and updates

These files are read-only snapshots for Task 4. They serve the Subtask 1 preview directly and act as the labelled fallback sources for the Subtask 2 working dashboard screen when the Task 2 automatic refresh API or Task 3 manual import API is not reachable or its output fails contract validation. To refresh them, re-export from the validated Task 2 / Task 3 sources and re-run `npm run verify` in `coding/` so both HTML outputs, tests, and evidence outputs are regenerated together. They do not replace the Task 2 database or Task 3 manual import store.
