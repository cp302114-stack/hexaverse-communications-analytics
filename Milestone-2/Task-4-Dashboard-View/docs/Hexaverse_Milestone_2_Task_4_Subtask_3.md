# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 4: Build the Dashboard View

# Show Data Source and Refresh Type

**Milestone 2 — Task 4 — Subtask 3**

**Visible Source and Refresh Labels Beside D1 Website Sessions and D2 Email Open Rate · Automatic vs Manual Refresh Made Explicit · Last Refreshed / Last Uploaded Timestamps Where Available · Dashboard and Data Safety Rules DS-01 to DS-12 Preserved**

**Document version 1.0 · 19 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 4 — Build the Dashboard View |
| Subtask | Subtask 3 — Show data source and refresh type |
| Task reference / rubric | TS2558 · Dashboard and data safety (20) |
| Base screen task reference | TS2557 — Task 4 Subtask 2 working dashboard screen |
| Dashboard assignee | VEDANTH J |
| Document version | 1.0 |
| Date | 19 December 2026 |
| Client | Centre for Wildlife Studies |
| Basis | Task 4 Subtask 1 key-information register; Task 4 Subtask 2 working dashboard screen; Task 2 automatic refresh API output; Task 3 manual import API output; labelled November 2026 snapshot and sample in `coding/data/` |
| Reporting month | 2026-11 (November 2026), standard calendar month in IST |
| Measures displayed | **D1 Website Sessions** (Google Analytics 4, automatic synthetic route) and **D2 Email Open Rate** (Flodesk, manual CSV import) |
| Data labels | D1: `SYNTHETIC DATASET.` · `LIVE GA4: PENDING AUTHORIZATION` · D2: `SIMULATED` · `LIVE FLODESK: NOT CONNECTED` |
| Working screen artefact | `coding/public/dashboard.html` (61,994 bytes) + `coding/public/dashboard-data.json`; served by `coding/dashboard-server.js` at `http://127.0.0.1:4200/dashboard` |
| Primary evidence | `coding/dashboard-evidence.txt` (**18/18** checks); `coding/live-integration-evidence.txt` (**7/7** checks against the real local Task 2 API and Task 3 manual upload server); **31/31** automated tests (17 key-information + 4 source/refresh + 10 server); **12** Chrome screenshots (`docs/screenshots/07–18`) |
| Result | Every displayed measure now carries a visible source-and-refresh label beside it: D1 is explicitly automatic with a refresh timestamp; D2 is explicitly manual with an upload timestamp and batch provenance when connected, or an honest "not available" note when no upload exists |

> **WORKING DASHBOARD SCREEN — LABELLED SYNTHETIC / SIMULATED DATA ONLY.** This deliverable is the Task 4 Subtask 3 working dashboard screen. It renders only the labelled Task 2 synthetic GA4-style Website Sessions dataset/output (`SYNTHETIC DATASET.`, `LIVE GA4: PENDING AUTHORIZATION`) and the labelled Task 3 simulated Flodesk campaign sample/output (`SIMULATED`, `LIVE FLODESK: NOT CONNECTED`). No live GA4 or Flodesk connection, credential, or CWS approval is used or claimed. When a local upstream output is unreachable or fails contract validation, the screen falls back to the already-available labelled snapshot or sample and displays the reason. No figure is invented. The Email Open Rate headline 39.82% is a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04).

---

## Contents

1. Project Overview and Continuity
2. Subtask Objective and Done-When Requirement
3. What Subtask 3 Adds to the Working Screen
4. D1 Website Sessions — Source and Automatic Refresh
5. D2 Email Open Rate — Source and Manual Upload
6. Visible Screen Implementation
7. API and Server Provenance
8. Dashboard and Data Safety
9. Tests, Evidence, and Screenshots
10. Done-When Traceability
11. Remaining Limitations and Next Steps
12. Conclusion
13. References
14. Appendix A — Captured Dashboard Evidence Output
15. Appendix B — Captured Live Integration Evidence Output

---

## 1. Project Overview and Continuity

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). Milestone 2 moves from the agreed metric plan to working data routes. Task 4 assembles the first dashboard view in three steps:

| Task 4 deliverable | Output used or extended by this subtask |
|---|---|
| **Subtask 1 — Choose the dashboard's key information (TS2556)** | Selected **D1 Website Sessions** and **D2 Email Open Rate**; recorded display specifications, users, interpretation guardrails, deferred measures, and data safety rules DS-01 to DS-12 in `coding/dashboard-key-information.js` |
| **Subtask 2 — Build the dashboard screen (TS2557)** | Built the working screen and connected it to the Task 2 automatic refresh API and Task 3 manual import API, with labelled fallbacks and visible reasons when an output is not ready |
| **Subtask 3 — Show data source and refresh type (TS2558)** | Added a visible source-and-refresh strip beside each measure; made automatic vs manual refresh explicit; showed last refreshed/uploaded time where available; extended tests and evidence |

The measures, figures, labels, fallback rules, and data safety rules are unchanged. Subtask 3 adds provenance visibility, not new data.

### 1.1 Status at a glance

| Item | Status |
|---|---|
| Measures displayed | **2** — D1 Website Sessions (GA4), D2 Email Open Rate (Flodesk) |
| Source label beside D1 | `Google Analytics 4 (GA4)` — automatic synthetic GA4-style test route |
| Source label beside D2 | `Flodesk` — campaign performance CSV, manual upload |
| D1 refresh type | `AUTOMATIC REFRESH` |
| D2 refresh type | `MANUAL UPLOAD` |
| D1 last refreshed | Task 2 latest `refreshedAt` when connected; labelled snapshot `generated_at` in fallback (`2026-12-13 00:00:00 UTC`) |
| D2 last uploaded | Task 3 import batch `importedAt` when connected, with batch ID and file name; `Not available — no manual upload batch connected` in fallback |
| Visible source/refresh blocks | Exactly **2** — one inside each display panel |
| Automated tests | **31/31** — 17 key-information + 4 source/refresh + 10 dashboard server |
| Core evidence | **18/18** dashboard checks — `coding/dashboard-evidence.txt` |
| Live integration evidence | **7/7** checks against real local Task 2 API (throwaway PostgreSQL) and real Task 3 manual upload server — `coding/live-integration-evidence.txt` |
| Browser screenshots | **12** current working-screen captures (`docs/screenshots/07–18`); four dedicated source/refresh crops `15–18` |

---

## 2. Subtask Objective and Done-When Requirement

### 2.1 Requirement

> **Show data source and refresh type.**
>
> - Add a clear label beside each measure showing where its data comes from and how it is refreshed.
> - Mark manual uploads as manual.
> - Where available, show when the data was last refreshed or uploaded.
>
> **Done when:** Every displayed measure identifies its source and whether it is automatic or manual.
>
> **Rubric:** Dashboard and data safety (20).

### 2.2 Done-when checklist

| Requirement | Where satisfied | Evidence |
|---|---|---|
| A clear label beside each measure | Sections 4–6; a bordered source/refresh strip sits directly beneath each D1 and D2 panel title, before the KPI card | Screenshots 15–18; tests assert exactly two `.source-refresh` blocks and the visible labels |
| Shows where the data comes from | D1: `Google Analytics 4 (GA4)`; D2: `Flodesk`; each with a short source-detail line | API `sourceRefresh` fields; rendered HTML checks; screenshots 15–18 |
| Shows how it is refreshed | D1: `AUTOMATIC REFRESH`; D2: `MANUAL UPLOAD`; each with refresh-route detail | Tests for route wording; evidence sections 2 and 3; screenshots 15–18 |
| Manual uploads marked as manual | D2 uses a gold `MANUAL UPLOAD` badge, `FLODESK · MANUAL REFRESH` pill, and explanatory text that the dashboard does not pull from Flodesk automatically | Test "source refresh summary is explicit about automatic versus manual route wording"; screenshot 16 and 18 |
| Last refreshed / uploaded shown where available | D1 shows a UTC timestamp in both connected and fallback modes; D2 shows import timestamp, batch ID, and file name when connected and an explicit no-upload note in fallback | Tests for fallback and connected timestamps; evidence sections 2 and 3; live integration 7/7; screenshots 15–18 |
| Every displayed measure identifies source and automatic/manual status | Both of the two displayed measures have a visible strip; there are no other displayed measures on the screen | Evidence 18/18; test asserting exactly two source/refresh blocks |
| Dashboard and data safety preserved | Source/refresh labels reinforce DS-03 and DS-04; no PII, no cross-platform totals, no invented figures; labels and live statuses remain visible | Privacy/placeholder assertions in tests and evidence; Section 8 |

---

## 3. What Subtask 3 Adds to the Working Screen

### 3.1 New central data model

A new module, `coding/dashboard-source-refresh.js`, builds a consistent source/refresh summary for both displays:

| Field group | D1 Website Sessions | D2 Email Open Rate |
|---|---|---|
| Identity | `displayId: D1`, `measureName: Website Sessions` | `displayId: D2`, `measureName: Email Open Rate` |
| Source | `sourcePlatform: Google Analytics 4 (GA4)` | `sourcePlatform: Flodesk` |
| Source detail | Automatic synthetic GA4-style test route | Flodesk campaign performance CSV (manual upload) |
| Refresh mode | `refreshMode: AUTOMATIC`, `refreshModeDisplay: AUTOMATIC REFRESH` | `refreshMode: MANUAL`, `refreshModeDisplay: MANUAL UPLOAD` |
| Manual flag | `isManual: false` | `isManual: true` |
| Refresh route | Task 2 automatic refresh API `GET /api/website-sessions?limit=366` when connected; labelled synthetic snapshot in fallback | Task 3 manual CSV import API |
| Explanation | Refreshed automatically by the Task 2 source workflow; the dashboard re-reads the output on every page load and refresh | Updated only when an operator uploads a validated Flodesk CSV through Task 3; the dashboard does not pull from Flodesk automatically |
| Last refresh kind | `REFRESHED` | `UPLOADED` |
| Last refresh value | Latest Task 2 `refreshedAt` when connected; snapshot `generated_at` in fallback | Task 3 batch `importedAt` when connected; otherwise not available |
| Note | Names the upstream `refreshedAt` or snapshot `generated_at` | Names the import batch ID and file name when connected, or states that no upload timestamp is recorded |

The connectors attach this summary to every dashboard data response as `sourceRefresh`, with `sourceRefreshTaskRef: TS2558`. The `/api/dashboard` response therefore carries the same provenance that the page displays.

### 3.2 Visible strips on the screen

Two source/refresh panels are rendered:

1. Inside the **D1 Website Sessions** card, immediately below the title row.
2. Inside the **D2 Email Open Rate** card, immediately below the title row.

Each strip has:

- A heading such as `D1 · SOURCE & REFRESH`.
- A refresh-type badge: green `AUTOMATIC REFRESH` for D1, gold `MANUAL UPLOAD` for D2.
- Three labelled fields: **Source**, **How refreshed**, and **Last refreshed** / **Last uploaded**.
- A short explanatory line under each field.

The strip is part of the measure card, so a reader does not have to scroll to a separate connections panel to learn where the number came from.

### 3.3 Screen identity update

The page title, eyebrow, hero copy, disclaimer, and footer now identify this as the **Task 4 Subtask 3** deliverable and show both task references:

- Base screen task ref: `TS2557`.
- Source/refresh task ref: `TS2558`.

---

## 4. D1 Website Sessions — Source and Automatic Refresh

### 4.1 What the screen shows

| Field | Value |
|---|---|
| Measure | Website Sessions |
| Source | Google Analytics 4 (GA4) |
| Source detail | Automatic synthetic GA4-style test route |
| How refreshed | `AUTOMATIC REFRESH` |
| Refresh route (connected) | Task 2 automatic refresh API (`GET /api/website-sessions?limit=366`) |
| Refresh route (fallback) | Task 2 labelled synthetic snapshot |
| Last refreshed (connected) | Latest `refreshedAt` returned by the Task 2 API, formatted as a UTC timestamp |
| Last refreshed (fallback) | `2026-12-13 00:00:00 UTC` from the labelled snapshot `generated_at` |
| Data label | `SYNTHETIC DATASET.` |
| Live status | `LIVE GA4: PENDING AUTHORIZATION` |
| Connection badge | `CONNECTED · TASK 2 AUTOMATIC REFRESH API` or `FALLBACK · LABELLED TASK 2 SNAPSHOT` |

### 4.2 Why D1 is automatic

Website Sessions is the Task 2 automatic source. The Task 2 workflow refreshes a synthetic GA4-style dataset into PostgreSQL and exposes it through `GET /api/website-sessions?limit=366`. The dashboard re-reads that output on every page load and refresh. It does not require a person to upload a file, so the correct refresh type is **automatic**.

### 4.3 Timestamp honesty

In connected mode, the dashboard takes the latest valid `refreshedAt` from the 30 returned November records. In fallback mode, no API refresh was available, so the screen uses the snapshot's `generated_at` and says:

- `generated_at in the labelled Task 2 snapshot; no API refresh was available.`

This is a genuine timestamp from the labelled snapshot, not a fabricated "now" value. If the timestamp is missing or invalid, the model returns `Not available` rather than `undefined`, `NaN`, or a misleading current time.

### 4.4 D1 verification evidence

- Test: fallback summary identifies D1 as automatic and shows `2026-12-13 00:00:00 UTC`.
- Test: connected summary shows `2026-12-19 10:15:00 UTC` from the upstream fixture.
- Test: invalid timestamps become `Not available` and `lastRefreshAvailable: false`.
- Evidence 18/18: fallback screenshot labels `AUTOMATIC REFRESH`; connected screenshot labels `AUTOMATIC REFRESH` and shows a real Task 2 refresh timestamp.
- Live integration 7/7: the dashboard reads the real Task 2 API and shows `D1 · Google Analytics 4 (GA4) · AUTOMATIC REFRESH` with the latest refresh timestamp.

---

## 5. D2 Email Open Rate — Source and Manual Upload

### 5.1 What the screen shows

| Field | Value |
|---|---|
| Measure | Email Open Rate |
| Source | Flodesk |
| Source detail | Flodesk campaign performance CSV (manual upload) |
| How refreshed | `MANUAL UPLOAD` |
| Refresh route | Task 3 manual CSV import API |
| Last uploaded (connected) | Task 3 import batch `importedAt`, formatted as a UTC timestamp, with batch ID and file name |
| Last uploaded (fallback) | `Not available — no manual upload batch connected` |
| Data label | `SIMULATED` |
| Live status | `LIVE FLODESK: NOT CONNECTED` |
| Connection badge | `CONNECTED · TASK 3 MANUAL IMPORT API` or `FALLBACK · LABELLED TASK 3 SAMPLE` |

### 5.2 Why D2 is manual

Email Open Rate comes from Flodesk campaign performance exports. Task 3 accepts a validated 8-column aggregate CSV uploaded by an operator. The dashboard does not pull from Flodesk automatically, so the correct refresh type is **manual**. The screen states this explicitly:

- The refresh badge reads `MANUAL UPLOAD`.
- The D2 card includes the pill `FLODESK · MANUAL REFRESH`.
- The source/refresh explanation says: "Updated only when an operator uploads a validated Flodesk campaign CSV through Task 3; the dashboard does not pull from Flodesk automatically."

### 5.3 Upload provenance when connected

When Task 3 is connected, the dashboard reads:

- The import batch ID, for example `MIMP-0001` in the live integration run or `MIMP-0007` in the contract-faithful test double.
- The import timestamp (`importedAt`), formatted as a UTC timestamp.
- The uploaded file name, for example `flodesk-email-open-rate-2026-11-SIMULATED.csv`.

The screen shows these in the **Last uploaded** field and its note, so a reviewer can trace the displayed headline back to a specific upload.

### 5.4 No upload in fallback

If no manual upload batch is connected, the screen does **not** invent an upload time or reuse the snapshot build time. It says:

> `Not available — no manual upload batch connected`

and explains that the labelled Task 3 simulated sample is in use and no upload timestamp is recorded. This satisfies "where available" without overclaiming.

### 5.5 D2 verification evidence

- Test: fallback summary identifies D2 as manual and reports no upload timestamp.
- Test: connected summary shows `2026-12-19 11:30:00 UTC`, `MIMP-0007`, and the uploaded file name.
- Test: missing import time becomes `Not available — no manual upload batch connected` with a note naming the batch and stating the timestamp was not recorded.
- Evidence 18/18: fallback and connected screens show `MANUAL UPLOAD`; connected screen shows the upload timestamp and batch provenance.
- Live integration 7/7: the real Task 3 upload produced batch `MIMP-0001`; the dashboard showed `D2 · Flodesk · MANUAL UPLOAD` with the upload timestamp.

---

## 6. Visible Screen Implementation

### 6.1 Where the labels sit

```
D1 card
├── Card head: "Website Sessions — Google Analytics 4 (GA4)"
├── SOURCE & REFRESH strip
│   ├── Source: Google Analytics 4 (GA4)
│   ├── How refreshed: AUTOMATIC REFRESH
│   └── Last refreshed: <timestamp or Not available>
├── Connection pills
├── KPI card + chart + accessible table
└── Users / understanding / rationale / guardrails

D2 card
├── Card head: "Email Open Rate — Flodesk"
├── SOURCE & REFRESH strip
│   ├── Source: Flodesk
│   ├── How refreshed: MANUAL UPLOAD
│   └── Last uploaded: <timestamp and batch> or no-upload note
├── Connection pills
├── KPI card + chart + accessible table
└── Users / understanding / rationale / guardrails
```

### 6.2 Styling and accessibility

- D1 uses a green left border; D2 uses a gold left border to distinguish the two measures.
- The refresh-type badge has a distinct automatic (green) or manual (gold) style and text, not colour alone.
- Each strip has `aria-label` text naming the display and measure, for example `D1 Website Sessions data source and refresh type`.
- Labels and values are real text in the HTML, not images, so they remain readable, selectable, and screen-reader accessible.
- The screen still provides accessible table alternatives for both charts; the source/refresh labels do not replace any existing accessibility feature.

### 6.3 Summary line and footer

The screen note now states:

> `D1 AUTOMATIC REFRESH · D2 MANUAL UPLOAD. Every displayed measure identifies its source and whether it is automatic or manual.`

The footer shows:

- Task 4 Subtask 3.
- Base screen task ref `TS2557`.
- Source/refresh task ref `TS2558`.
- Rubric: Dashboard and data safety (20).

---

## 7. API and Server Provenance

### 7.1 Dashboard data response

`GET /api/dashboard` now includes:

| Field | Meaning |
|---|---|
| `sourceRefreshTaskRef` | `TS2558` |
| `sourceRefreshSubtaskName` | `Subtask 3: Show data source and refresh type` |
| `sourceRefresh.doneWhen` | `Every displayed measure identifies its source and whether it is automatic or manual.` |
| `sourceRefresh.websiteSessions` | Full D1 source/refresh object (source, mode, route, timestamps, note) |
| `sourceRefresh.emailOpenRate` | Full D2 source/refresh object (source, mode, route, timestamps, batch note) |

The existing base `taskRef` remains `TS2557`.

### 7.2 Response headers

The dashboard server adds:

| Header | Value |
|---|---|
| `X-ASIP-Task` | `TS2557` |
| `X-ASIP-Source-Refresh-Task` | `TS2558` |

### 7.3 Health and route index

- `/api/health` reports both task refs and the service name `cws-asip-m2-task4-subtask3-dashboard-source-refresh`.
- `/api` lists the source/refresh subtask name, done-when statement, and a short summary of D1 automatic refresh and D2 manual upload.

### 7.4 Saved snapshot

`coding/public/dashboard-data.json` contains the same `sourceRefresh` object. The saved HTML therefore carries visible labels even when opened directly from disk without a server.

---

## 8. Dashboard and Data Safety

### 8.1 Rules reinforced by this subtask

| Rule | How Subtask 3 applies it |
|---|---|
| **DS-03** — Source, refresh status and period visible on every display | Each measure now has a dedicated visible source/refresh strip beside its title |
| **DS-04** — Honest data labels and live status | `SYNTHETIC DATASET.`, `SIMULATED`, `LIVE GA4: PENDING AUTHORIZATION`, and `LIVE FLODESK: NOT CONNECTED` remain visible; no live connection is claimed |
| **DS-05** — No invented official formula | The `DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION` caveat and A-04 note remain visible |
| **DS-09** — Deferred measures carry no placeholder numbers | The deferred table is unchanged; no source/refresh metadata creates a placeholder figure |
| **DS-10** — Local prototype and credential safety | No credentials, `.env` file, or live platform access is added; all runs use local files and local APIs |

### 8.2 Data and privacy

- Both displays remain aggregate-only.
- No donor, subscriber, campaign-recipient, or other personal data is displayed or added.
- No cross-platform total is created; D1 and D2 remain separate.
- Tests assert the rendered screen contains no email-address pattern, no long digit sequence that could resemble a phone or account number, and no `undefined` or `NaN`.

### 8.3 Honest limitations

- `LIVE GA4: PENDING AUTHORIZATION` remains accurate; the dashboard reads a synthetic Task 2 route, not CWS GA4.
- `LIVE FLODESK: NOT CONNECTED` remains accurate; D2 is a manual import of a simulated sample, not a Flodesk API connection.
- The 39.82% headline remains a demonstration weighted aggregation pending CWS confirmation.
- Formal CWS approval and permission verification (AR-01 / PV-01) remain pending and are not claimed by this subtask.

---

## 9. Tests, Evidence, and Screenshots

### 9.1 Automated tests

**31/31 tests pass:**

| Suite | Tests | Coverage added by Subtask 3 |
|---|---|---|
| `dashboard-key-information.test.js` | 17 | Unchanged Subtask 1 register tests |
| `dashboard-source-refresh.test.js` | 4 | Fallback and connected summaries; missing/invalid timestamps; automatic vs manual route wording |
| `dashboard-server.test.js` | 10 | Header `X-ASIP-Source-Refresh-Task`; exactly two visible source/refresh blocks; D1/D2 labels and timestamps; API `sourceRefresh` fields; snapshot content |

Run:

```bash
cd coding
npm test
```

### 9.2 Core evidence — 18/18

`coding/dashboard-evidence.txt` now includes three Subtask 3 checks:

1. API output carries TS2558 source/refresh labels: D1 automatic with timestamp; D2 manual with no upload recorded.
2. Rendered screen places a visible source-and-refresh label beside D1 and D2, marking D2 as a manual upload.
3. Connected screen shows D1 last automatic refresh and D2 last manual upload timestamp with batch and file provenance.

The evidence run covers:

- Saved screen and key-information register.
- Fallback mode with both APIs unreachable.
- Connected mode with contract-faithful HTTP test doubles and deliberately changed values.
- Refresh re-read.
- Incomplete-output guard rail.

Run:

```bash
npm run evidence:dashboard
```

### 9.3 Live integration evidence — 7/7

`coding/live-integration-evidence.txt` starts the real Task 2 Express API on a throwaway local PostgreSQL cluster and the real Task 3 manual upload server, uploads the sample CSV, and verifies the dashboard against both. It adds a source/refresh check:

> Live-connected screen labels each measure with source and refresh type, showing real Task 2 refresh and Task 3 manual upload timestamps.

Run:

```bash
npm run evidence:live
```

### 9.4 Screenshots

All screenshots are real Chrome captures at 1440 px viewport width. The full-page and connected-state captures use the real local Task 2 and Task 3 services; the fallback captures use the saved screen with both upstream APIs unreachable.

| Screenshot | What it shows |
|---|---|
| `07-dashboard-fallback-full.png` | Full screen in fallback mode with visible source/refresh strips |
| `08-dashboard-fallback-connections.png` | Fallback connection cards |
| `09-dashboard-connected-full.png` | Full screen connected to real local Task 2 and Task 3 services |
| `10-dashboard-connections-live.png` | Connected connection cards |
| `11-dashboard-d1-live.png` | D1 panel connected to Task 2 |
| `12-dashboard-d2-live.png` | D2 panel connected to Task 3 |
| `13-dashboard-deferred-measures.png` | Deferred measures with no placeholder numbers |
| `14-dashboard-safety-rules.png` | Data safety rules DS-01 to DS-12 |
| **`15-dashboard-d1-source-refresh-fallback.png`** | **D1 title and visible strip: GA4 · AUTOMATIC REFRESH · last refreshed 2026-12-13 00:00:00 UTC** |
| **`16-dashboard-d2-source-refresh-fallback.png`** | **D2 title and visible strip: Flodesk · MANUAL UPLOAD · no upload batch connected** |
| **`17-dashboard-d1-source-refresh-live.png`** | **D1 title and visible strip connected to Task 2: GA4 · AUTOMATIC REFRESH · real refresh timestamp** |
| **`18-dashboard-d2-source-refresh-live.png`** | **D2 title and visible strip connected to Task 3: Flodesk · MANUAL UPLOAD · real upload timestamp, batch, and file** |

The connected screenshots show the capture-run timestamp; it changes on re-run, as expected for live data.

![D1 website sessions source and refresh label in fallback mode](screenshots/15-dashboard-d1-source-refresh-fallback.png)

*Figure 1 — D1 Website Sessions: source GA4, AUTOMATIC REFRESH, last refreshed 2026-12-13 00:00:00 UTC (labelled snapshot, no API refresh).*

![D2 email open rate source and refresh label in fallback mode](screenshots/16-dashboard-d2-source-refresh-fallback.png)

*Figure 2 — D2 Email Open Rate: source Flodesk, MANUAL UPLOAD, no manual upload batch connected.*

![D1 website sessions source and refresh label connected to Task 2](screenshots/17-dashboard-d1-source-refresh-live.png)

*Figure 3 — D1 connected to the real local Task 2 API: GA4, AUTOMATIC REFRESH, real refresh timestamp.*

![D2 email open rate source and refresh label connected to Task 3](screenshots/18-dashboard-d2-source-refresh-live.png)

*Figure 4 — D2 connected to the real local Task 3 manual upload server: Flodesk, MANUAL UPLOAD, upload timestamp, batch and file.*

![Full working dashboard screen connected to the real local Task 2 and Task 3 services](screenshots/09-dashboard-connected-full.png)

*Figure 5 — Full working screen connected to the real local Task 2 and Task 3 services, showing both source/refresh labels, charts, accessible tables, deferred measures, and safety rules.*

### 9.5 Verification command

```bash
cd coding
npm run verify
```

This rebuilds the preview and dashboard snapshot, runs all 31 tests, and runs both core evidence scripts.

Expected output:

- `key-information-evidence.txt` — 21/21 checks.
- `dashboard-evidence.txt` — 18/18 checks.
- 31/31 tests.

The optional live integration run is expected to produce 7/7 when the sibling Task 2 dependencies are installed.

---

## 10. Done-When Traceability

| Requirement | Implementation | Test / evidence | Screenshot |
|---|---|---|---|
| Add a clear label beside each measure showing where its data comes from | `renderSourceRefreshPanel` in `coding/build-dashboard.js`; source fields in `coding/dashboard-source-refresh.js` | 18/18 evidence checks; server tests assert two `.source-refresh` blocks | 15–18 |
| Show how the data is refreshed | `refreshModeDisplay`, `refreshRoute`, and `refreshExplanation` fields | Unit tests for automatic vs manual route wording | 15–18 |
| Mark manual uploads as manual | D2 `refreshMode: MANUAL`, `MANUAL UPLOAD` badge, `FLODESK · MANUAL REFRESH` pill, explanatory text | Test asserting manual route wording; HTML checks for `MANUAL UPLOAD` | 16, 18 |
| Show when data was last refreshed or uploaded where available | D1 `lastRefreshLabel` from `refreshedAt`/`generated_at`; D2 `lastRefreshLabel` from batch `importedAt` | Fallback/connected timestamp tests; live integration 7/7 | 15–18 |
| Every displayed measure identifies its source and whether it is automatic or manual | Only D1 and D2 are displayed; both have a strip | Evidence 18/18; exactly two source/refresh blocks | 15–18 |
| Dashboard and data safety | Honest labels, no PII, no cross-platform totals, A-04 caveat, fallback reasons visible | Privacy/placeholder assertions; Section 8 | 07–18 |

---

## 11. Remaining Limitations and Next Steps

1. **Live platform access remains unavailable.** D1 is a synthetic GA4-style route and D2 is a simulated manual import. `LIVE GA4: PENDING AUTHORIZATION` and `LIVE FLODESK: NOT CONNECTED` must remain visible until CWS provides access and approval.
2. **Formal CWS confirmation remains pending.** The Email Open Rate aggregation formula is demonstration-only (A-04), and AR-01 / PV-01 permission verification is not complete.
3. **Task 3 upload timestamp is only available after a real upload.** The fallback screen correctly says no upload batch is connected; once a validated upload runs, the batch ID, file name, and import time appear.
4. **Timestamp semantics.** D1 `refreshedAt` describes when the Task 2 source refreshed its stored rows; it is not a claim that GA4 was contacted live. D2 `importedAt` describes when the manual batch was accepted; it is not a Flodesk sync time.
5. **Future measures.** Any deferred measure added later must receive the same source/refresh treatment before it is displayed.

---

## 12. Conclusion

Task 4 Subtask 3 is complete. Both measures on the working dashboard now carry a visible source-and-refresh label directly beside the measure:

- **D1 Website Sessions** — `Google Analytics 4 (GA4)` · `AUTOMATIC REFRESH` · last refreshed timestamp where available.
- **D2 Email Open Rate** — `Flodesk` · `MANUAL UPLOAD` · last uploaded timestamp, batch ID, and file name when connected, or an honest no-upload note in fallback.

The implementation is covered by 31 automated tests, 18 core evidence checks, and 7 live integration checks, and is documented with 12 current Chrome screenshots. No live GA4 or Flodesk connection, credential, CWS approval, or invented figure is claimed.

---

## 13. References

| Reference | Location |
|---|---|
| Task 4 Subtask 1 report | `docs/Hexaverse_Milestone_2_Task_4_Subtask_1.md` / `.docx` |
| Task 4 Subtask 2 report | `docs/Hexaverse_Milestone_2_Task_4_Subtask_2.md` / `.docx` |
| Key-information register | `coding/dashboard-key-information.js` |
| Source/refresh model | `coding/dashboard-source-refresh.js` |
| Dashboard connectors | `coding/dashboard-connectors.js` |
| Dashboard renderer | `coding/build-dashboard.js` |
| Dashboard server | `coding/dashboard-server.js` |
| Saved dashboard screen | `coding/public/dashboard.html` |
| Saved dashboard data | `coding/public/dashboard-data.json` |
| Key-information tests | `coding/dashboard-key-information.test.js` |
| Source/refresh tests | `coding/dashboard-source-refresh.test.js` |
| Server tests | `coding/dashboard-server.test.js` |
| Core evidence | `coding/run-dashboard-evidence.js` / `coding/dashboard-evidence.txt` |
| Live integration evidence | `coding/run-live-integration-evidence.js` / `coding/live-integration-evidence.txt` |
| Task 2 automatic source | `M2/TASK_2/Task-2-Automatic-Source` |
| Task 3 manual import | `M2/TASK_3/Task-3-Manual-Import` |
| Screenshots | `docs/screenshots/07–18` |

---

## 14. Appendix A — Captured Dashboard Evidence Output

The complete captured output is stored in `coding/dashboard-evidence.txt`. The Subtask 3 checks and result are:

```text
PASS  API output carries TS2558 source/refresh labels: D1 AUTOMATIC REFRESH with timestamp; D2 MANUAL UPLOAD with no upload recorded
PASS  Rendered screen places a visible source-and-refresh label beside D1 and D2, marking D2 as a manual upload
PASS  Connected screen shows D1 last automatic refresh and D2 last manual upload timestamp with batch and file provenance
...
Checks passed: 18/18
```

## 15. Appendix B — Captured Live Integration Evidence Output

The complete captured output is stored in `coding/live-integration-evidence.txt`. The Subtask 3 check and result are:

```text
PASS  Live-connected screen labels each measure with source and refresh type, showing real Task 2 refresh and Task 3 manual upload timestamps
...
Checks passed: 7/7
```