# Task 5 Subtask 3 — Workflow issue fix screenshots

Real screenshots of the Task 3 **Manual Upload Console** served from a fresh Task 3 server (in-memory store) after the
prototype-scope fixes recorded in the Subtask 3 issue log. The console first accepts the bundled **SIMULATED** sample
(batch MIMP-0001, 5 stored rows), then rejects a changed-column file, a missing-column file, and a 300 KiB upload body.

Captured by `coding/capture-workflow-issue-screenshots.js` (`npm run screenshots:issues`). The capture log is
`coding/workflow-issue-screenshot-log.json`. No credentials and no donor or subscriber personal values appear in these images.

| # | File | What it shows | Reporting period | Data label | Console result |
| - | ---- | ------------- | ---------------- | ---------- | -------------- |
| 1 | `01-changed-column-rejected-metadata.png` | Changed column (reported_open_rate_pct renamed to open_rate_pct): rejected panel now shows Reporting period 2026-11 and Data label SIMULATED, with UNEXPECTED_COLUMN and MISSING_COLUMN Fix hints; 5 stored rows unchanged | 2026-11 | SIMULATED | Manual upload rejected |
| 2 | `02-missing-column-rejected-metadata.png` | Missing column (data_label removed): rejected panel shows Reporting period 2026-11 and Data label "Not available" (no "Unknown"), with MISSING_COLUMN and a Fix hint; stored rows unchanged | 2026-11 | Not available | Manual upload rejected |
| 3 | `03-oversized-413-fix-hint.png` | Oversized upload (300 KiB): HTTP 413 rejected panel now lists PAYLOAD_TOO_LARGE with a 102400-byte Fix hint; hint states the request was rejected before the import checks and not recorded in history; history stays at 3 rows | — | Not available | Manual upload rejected |

Screenshots 01 and 02 show the fixed I-02 behaviour: a header-level rejection keeps Reporting period 2026-11 and the file's Data label (or "Not available" when the data_label column itself is missing). Screenshot 03 shows the fixed I-03 behaviour: the HTTP 413 rejection shows PAYLOAD_TOO_LARGE with a Fix hint and the hint line states the attempt was not recorded in history.
