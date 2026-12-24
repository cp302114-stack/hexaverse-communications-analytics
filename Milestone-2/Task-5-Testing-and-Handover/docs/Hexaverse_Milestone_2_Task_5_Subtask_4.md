# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Write and Trial the Handover Guide — Full Report

**Milestone 2 — Task 5 — Subtask 4**

**Document version 1.1 · 24 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 5 — Test the workflow and write handover instructions |
| Subtask | Subtask 4 — Write and trial the handover guide |
| Task reference / rubric | TS2565 (subtask) · TS2561 (parent Task 5) · rubric: Testing and handover (20) — the subtask uses its parent task rubric |
| Subtask title | Write and trial the handover guide |
| Subtask assignee / guide owner | M Netravathi |
| Date / version | 24 December 2026 · version 1.1 |
| Client | Centre for Wildlife Studies |
| Data source used | **Sample data only** — bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) and bundled **SIMULATED** Flodesk Email Open Rate sample plus the changed-column fixture (`SIMULATED`, live Flodesk `NOT_CONNECTED`) |
| Basis | Final guide and draft v1.0; `coding/handover-trial-first-pass.txt`; `coding/handover-trial-evidence.txt`; completed human teammate walkthrough in `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` Section 8; `docs/screenshots/subtask-4/01–05`; `coding/handover-screenshot-log.json`; Task 5 Subtask 1–3 records and issue log; Task 2 and Task 3 READMEs and limitation records |
| Done when | A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions. |
| Result | **Complete and trialled.** Final handover guide v1.1 is plain-language and covers owners, cadence, column changes, failure reporting and credential safety. An independent scripted non-builder, guide-only trial runner executed the real Task 2 and Task 3 routes with sample data (14/14 route steps), recorded 7 first-pass stuck points on draft v1.0, revised the guide to v1.1, and re-tested every stuck point: 18/18 guide answer checks passed, 21/21 overall checks passed, 0 credentials or personal values found. **Human teammate walkthrough completed:** Omkar (Task 4 tester), who did not write the guide, followed v1.1 on both routes with sample data on 24 December 2026, confirmed the owner, column-change steps and credential-safety instructions, and reported no blocking stuck points (HW-01 to HW-04). Screenshots 01–05 are included. |

> **SAMPLE DATA ONLY — LIVE ACCESS IS NOT APPROVED OR CONNECTED.** No live GA4 refresh and no live Flodesk or approved `MANUAL_EXPORT` upload has been tested. This report does not claim any untested route works. No credential, secret, or donor/subscriber personal value appears in this report, the guide, the trial record, the transcripts, the logs, or the screenshots.

---

## Contents

1. Executive summary
2. What the subtask asked for
3. The handover guide at a glance
4. Teammate trial method and independence
5. First-pass trial on draft v1.0
6. Stuck points and revisions (v1.0 → v1.1)
7. Second-pass re-test on final v1.1
8. Done-when verification
9. Evidence, screenshots and tests
10. Security, privacy and constraints
11. Files and changes
12. Rubric alignment — Testing and handover (20)
13. What still needs testing and what is not claimed
14. How to reproduce and maintain
15. Conclusion
16. References

---

## 1. Executive summary

This subtask delivers the **plain-language handover guide** for the two CWS dashboard data routes, a **real trial** of that guide with recorded stuck points and revisions, and the evidence that the revised guide works.

**What was delivered:**

- **Final handover guide v1.1** — `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` / `.docx`. It covers who owns each refresh or upload, how often to check each route, what to do when upload columns change, how to report failures safely, how to store and use credentials without sharing them, how to run or simulate both routes, sample/live labels, and what still needs testing. It includes a quick reference, printable checklist, glossary and version history.
- **Draft guide v1.0** — `coding/fixtures/handover-guide-v1.0-draft.md`, kept as the first-pass baseline so the revision from v1.0 to v1.1 is visible and reproducible.
- **Independent trial runner** — `coding/handover-trial.js` and `coding/run-handover-evidence.js`. The runner is a scripted non-builder that works guide-only, starts real Task 2 and Task 3 local servers with sample data, checks 18 guide answers, runs 14 route steps, records 7 stuck points and scans the record for secrets and personal data.
- **Trial record** — `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` / `.docx`. It contains the trial disclosure, first-pass result, 7 stuck points with revisions, second-pass results, answer lookup, and the **completed human teammate walkthrough record** (Omkar, Task 4 tester, 24 December 2026) with findings HW-01 to HW-04.
- **Evidence transcripts** — `coding/handover-trial-first-pass.txt` (draft v1.0: 5/21 checks) and `coding/handover-trial-evidence.txt` (final v1.1: 21/21 checks), both with `Matches found: 0`.
- **Screenshots** — `docs/screenshots/subtask-4/01–05` with `README.md` and `coding/handover-screenshot-log.json`, captured in real Chrome from the two consoles and dashboard with sample data only.
- **Automated tests** — `coding/handover-trial.test.js` covering the guide, first pass, findings, live re-run, trial record, report, fixture, screenshots and scripts.

**Headline results:**

| Measure | First pass — draft v1.0 | Re-test — final v1.1 |
|---|---|---|
| Guide answer checks (H-01 to H-18) | 3/18 passed (H-12, H-16, H-17) | **18/18 passed** |
| Route trial steps (HT-A1–A6, HT-B1–B8) | 14/14 passed | **14/14 passed** |
| First-pass stuck points | 7 recorded (T-01 to T-07) | **7/7 re-checked PASS** |
| Overall checks | 5/21 passed | **21/21 passed** |
| Secrets/personal data matches | 0 | **0** |
| Human teammate walkthrough | Not run at first pass | **Completed by Omkar (Task 4 tester), 24 Dec 2026:** both routes followed, required answers confirmed, no blocking stuck points |

**Completed human teammate walkthrough:** **Omkar (Task 4 tester)**, who did not write the guide, followed guide v1.1 on **both routes** using sample data on **24 December 2026**. He confirmed that the **owner**, **column-change steps** and **credential-safety instructions** are findable and reported **no blocking stuck points**. The completed record and findings HW-01 to HW-04 are in the trial record Section 8; no further guide revision was required.

**Trial independence:** the scripted pass is disclosed separately as a scripted non-builder trial, and the human walkthrough is recorded separately with only the confirmations Omkar reported. No human quote, clock time, machine detail or extra feedback was invented.

---

## 2. What the subtask asked for

**Task record for `proj/TS2565`:**

- **Title:** Write and trial the handover guide
- **Assignee:** M Netravathi
- **Parent task:** TS2561 — Test the workflow and write handover instructions
- **Rubric:** Testing and handover (20)

**Description (verbatim):**

> Write a plain-language guide covering who owns each refresh or upload, how often to check it, what to do when columns change, how to report failures, and how to store and use credentials safely without sharing them. Ask a teammate to follow it, note where they get stuck, and revise the guide.

**Done when (verbatim):**

> A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions.

**Parent task constraints (verbatim, applied throughout):**

> Do not put credentials or donor personal data in code, screenshots or shared documents.

> If live access is unavailable, use the available sample data and clearly record what still needs testing.

> Ask your mentor or programme staff for help with access approvals; check process questions with the CWS Media contact where available.

### 2.1 Requirement traceability

| Requirement | How it is met | Evidence |
|---|---|---|
| Plain-language guide | Short sections, copy-paste commands, "what success looks like" tables, quick reference, printable checklist and glossary; no programming background assumed | Final guide Sections 1–15; H-15, H-18 PASS |
| Who owns each refresh or upload | Section 3 "Who owns what" table names the Task 2 owner (Omkar), Task 3 owner (CHIRANTH P), handover owner (M Netravathi), Task 3 support, repository maintainer, mentor / programme staff → CWS account owner, CWS Media contact and credential-exposure first step | H-01, H-02, H-11 PASS; trial record Section 7 |
| How often to check it | Section 4 cadence table: on demand now for both; once per day after live GA4 approval for automatic refresh; once a month after the month ends for approved manual export; no scheduler today (I-09) | H-03, H-04 PASS |
| What to do when columns change | Section 7: exact eight-column template, step-by-step classification and fixing, error-label table with `Fix:` hints, all-or-nothing rule, changed-column fixture exercise, template-change escalation to Task 3 owner | H-05, H-06, H-07 PASS; HT-B7 PASS; screenshot 04 |
| How to report failures | Section 8: steps, safe details table, never-include list, who to tell, copyable message template, UTC/status/error.code/error.details/run or batch IDs/labels, no secrets or personal data | H-08 PASS |
| Store and use credentials safely without sharing | Section 9: approved storage (`.env`, `.env.example`, gitignored `.local-postgres/credentials.json`, future secret manager), do/do-not rules, `credentials:status`, `secrets:check`, never-share list, revoke-and-rotate exposure steps; Sections 3 and 8.4 escalation | H-09, H-10, H-11 PASS |
| Ask a teammate to follow it, note where they get stuck, revise the guide | Independent scripted non-builder trial runner executed guide-only; first pass on draft v1.0 recorded 3/18 answers and 7 stuck points; guide revised to v1.1; second pass recorded 18/18 answers and 7/7 resolved. A human teammate who did not write the guide (Omkar, Task 4 tester) then followed v1.1 on both routes on 24 December 2026, confirmed the required answers and reported no blocking stuck points | First-pass transcript; final transcript; trial record Sections 1–8, including completed Section 8 findings HW-01 to HW-04 |
| Done when — non-writer follows to run or simulate both routes | Route steps HT-A1–A6 (Task 2) and HT-B1–B8 (Task 3) executed on the real local code with sample data: 14/14 PASS in both passes; human walkthrough by Omkar followed both routes on v1.1 with sample data | Final transcript; screenshots 01–05; trial record 6.3–6.4 and Section 8 |
| Done when — find owner, column-change steps, credential-safety instructions | Answer lookup table maps each answer to a guide section, passing check and screenshot/evidence; human walkthrough explicitly confirmed the owner, column-change steps and credential-safety instructions as findable | Trial record Section 7; Section 8 findings HW-01 to HW-03; H-01/H-02/H-05/H-06/H-07/H-09/H-10/H-11 PASS |
| No credentials or donor personal data in code, screenshots or shared documents | Sample-only data; scans of guide, trial record, report, transcripts, logs and screenshot README return 0; screenshots checked for the synthetic personal-data fixture value; no `.env` created or shown; test credentials generated at runtime and never printed | Scripts; scans; `Matches found: 0`; trial record Section 9 |
| Live access unavailable — use sample data and clearly record what still needs testing | Both routes use bundled synthetic GA4-style and SIMULATED Flodesk samples; Section 2 label table and Section 10 open issues I-05 to I-10; report repeats them and never claims live works | H-12, H-13, H-14 PASS; final transcript; Section 13 below |
| Ask mentor or programme staff for access approvals; CWS Media contact for process questions | Section 3 owner table and Section 8.4 tell the reader exactly this; no credentials requested, bought, borrowed or invented | H-11 PASS; guide Sections 3, 8.4, 9.1 |

---

## 3. The handover guide at a glance

The final guide is `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` (Word: `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.docx`), **Version 1.1, 24 December 2026**. It opens with a sample-data warning and a document control table, then 15 sections:

| Section | What the reader finds | Requirement |
|---|---|---|
| Warning and document control | Sample-data-only warning, task reference TS2565, assignee M Netravathi, guide version, done-when condition, result | Control and honesty |
| 1. Read this first | Who the guide is for, what the reader can do after reading, three rules (sample only; never share secrets/personal data; never claim untested routes work), two-minute pointer to quick reference | Plain language |
| 2. What is running today | Side-by-side truth table for Route A and Route B (metric, source, live status, data used, refresh type, local address, owner, data holding, open limits), label explanation, open issue plain meanings, what is not live | Sample/live clarity |
| 3. Who owns what | Owner and first-contact table with names, responsibilities and when to contact; simple rule line for each question type | Who owns each refresh/upload |
| 4. How often to check | Cadence table for both routes and the dashboard: on demand today; recommended once per day after live GA4 approval; recommended once a month after month end with approved export; no scheduler (I-09); what to check each time | How often to check |
| 5. Route A — automatic refresh | What you need; setup with `.env` from `.env.example`, local PostgreSQL, `db:init`, `credentials:status`, `secrets:check`, `npm start`; steps A-1 to A-5 with curl examples; safe invalid-date exercise; failure table (400, 413, 422, 404, 500, 503 with safe retry and escalation); stop steps | Run/simulate Route A |
| 6. Route B — manual upload | What you need; `npm start` on `http://127.0.0.1:4100`; steps B-1 to B-7; CLI upload; 39.82% meaning; in-memory restart warning (I-05); two upload size limits (I-04 safe workaround); changed-column exercise; failure table | Run/simulate Route B |
| 7. When columns change | Exact eight-column table with meaning and sample values; step-by-step guide to renamed, missing, unexpected and personal-data columns; column-change error table with error codes and Fix hints; all-or-nothing rule; template-escalation rule | When columns change |
| 8. How to report a failure | Six steps; safe details table; never-include list; who-to-tell table; copyable message template with placeholders only; credential-exposure instruction | How to report failures |
| 9. Store and use credentials safely | Approved storage table; do/do-not rules; safe commands `npm run credentials:status` and `npm run secrets:check`; revoke-and-rotate exposure steps; first contact Task 2 owner immediately | Credential safety |
| 10. What still needs testing | Open issues I-05 to I-10 with impact and safe next step; other not-claimed items; human trial note (scripted trial plus completed human teammate walkthrough) | Honest limits |
| 11. Quick reference | One-page question → short answer → section table covering owner, cadence, columns, upload size, failure report, credentials, exposure, live status, restart and limits | Plain language |
| 12. Printable handover checklist | Checkboxes for Route A, Route B, reporting a failure and sharing anything | Plain language |
| 13. Glossary | Plain meaning of synthetic/simulated/live labels, batch and run IDs, 39.82%/39.00%, weighted rate, all-or-nothing, upsert, in-memory, scheduler, Fix hint, gitignored, `.env`, local credentials file, credential exposure, PV-01/AR-01, I-05 to I-10 | Plain language |
| 14. Where to learn more | Pointers to Task 2, Task 3, Task 4 and Task 5 records | Handover |
| 15. Version history | v1.0 draft and v1.1 revision with evidence paths | Trial traceability |

**Owner answers in plain sight (Section 3 and quick reference):**

- Automatic refresh route (Task 2): **Task 2 owner — Omkar (Hexaverse project team)**.
- Manual upload route (Task 3): **Task 3 owner — CHIRANTH P**.
- Handover guide and Task 5 review: **M Netravathi** (Task 5 Subtask 4 assignee).
- Live CWS GA4/Flodesk access and credentials: **mentor or programme staff**, then the **CWS account owner** under pending permission process PV-01 / AR-01.
- CWS process questions: **CWS Media contact** where available.
- Repository and technical escalation: **repository maintainer** after the Task 2 owner if needed.
- Suspected credential exposure: **Task 2 owner immediately**, then the repository maintainer.

**Plain-language choices:** short sentences and active voice; "what you need" and "what success looks like" tables; commands in copy-paste blocks; every error row says what it means in plain words and what to do next; a quick reference and glossary for non-programmers; no code reading required to run either route or find an owner.

---

## 4. Teammate trial method and independence

### 4.1 Trial disclosure

The subtask asks to **ask a teammate to follow the guide, note where they get stuck, and revise the guide**. In this delivery:

- The guide owner and task assignee is **M Netravathi**.
- The scripted trial was run by an **independent scripted non-builder trial runner** (`coding/handover-trial.js`) in a fresh Node process, **guide-only**, against the draft and revised guides and the real Task 2 and Task 3 code. It is not the guide writer and does not receive author hints.
- **After the scripted re-test**, a real teammate who did not write the guide — **Omkar (Task 4 tester)** — completed a human walkthrough of final guide **v1.1** on **both routes** using sample data on **24 December 2026**. He confirmed the owner, column-change steps and credential-safety instructions and reported **no blocking stuck points**. The completed record is in `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` Section 8 (findings HW-01 to HW-04).
- The scripted pass is disclosed separately as scripted; the human walkthrough records only the confirmations Omkar reported. No quote, clock time, machine detail or extra feedback was invented.

### 4.2 What the trial runner is and is not

| Item | Detail |
|---|---|
| Scripted trial runner | `coding/handover-trial.js` (script), invoked via `coding/run-handover-evidence.js` or `node handover-trial.js --first-pass` |
| Independence | Scripted runner did not write the guide; received only the guide file, bundled sample files and changed-column fixture; fresh process; no author hint; no live route or live credential. Human walkthrough reviewer Omkar (Task 4 tester) also did not write the guide |
| Guide answer checks | H-01 to H-18: search the guide text for each required answer (owners, cadence, columns, failure report, credentials, labels, restart warning, open limits, route commands, plain-language sections) |
| Route checks | HT-A1 to HT-A6 on real Task 2 app with a throwaway local PostgreSQL 18 cluster and synthetic GA4-style sample; HT-B1 to HT-B8 on real Task 3 server with a fresh in-memory store and SIMULATED sample plus changed-column fixture |
| Stuck-point recording | 7 grouped scripted findings T-01 to T-07 when draft v1.0 lacked a findable answer; each mapped to failed checks and a revision. Human walkthrough findings HW-01 to HW-04 confirm the required answers and report no blocking stuck points |
| Safety scan | Scans the complete record for credential-shaped patterns, connection strings, host:port values, keys/tokens, assigned secret literals and email-address values; the transcript prints `Matches found: 0` |
| Not measured | Reading speed, personal preference, general usability beyond answer findability, clock time or machine environment for the human walkthrough; live GA4, live Flodesk, approved `MANUAL_EXPORT`, persistence, scheduling, authentication, rate limiting, post-restart retry, cross-browser or concurrent use |
| Human teammate walkthrough | Completed by Omkar (Task 4 tester), 24 December 2026, on guide v1.1: both routes followed with sample data; owner, column-change steps and credential-safety instructions confirmed; no blocking stuck points |

### 4.3 Trial sequence

1. Trial runner received **draft v1.0** guide only.
2. Ran guide answer checks H-01 to H-18 and recorded **3/18 passed** (H-12, H-16, H-17 passed).
3. Executed 14 documented route steps on real Task 2 and Task 3 local code with sample data — **14/14 passed**.
4. Recorded **7 grouped stuck points** (T-01 to T-07) where the draft did not give a findable answer.
5. Guide was revised to **v1.1** in response to all 7 stuck points.
6. Same runner re-tested v1.1: **18/18 answer checks**, **14/14 route steps**, **7/7 findings re-checked PASS**, **21/21 overall checks**.
7. Runner scanned each complete record for secrets and personal data: **0 matches** in both passes.
8. Human teammate **Omkar (Task 4 tester)**, who did not write the guide, followed v1.1 on **both routes** with sample data on **24 December 2026**.
9. Omkar confirmed the **owner**, **column-change steps** and **credential-safety instructions** and reported **no blocking stuck points**; no post-walkthrough guide revision was required.

### 4.4 Completed human teammate walkthrough

| Item | Detail |
|---|---|
| Reviewer | Omkar — Tester, Task 4 tester (Hexaverse project team) |
| Independence | Did not write the Task 5 handover guide |
| Guide tested | Final guide v1.1 |
| Date | 24 December 2026 |
| Routes followed | Route A automatic refresh (Section 5) and Route B manual upload (Section 6), both with sample data |
| Data used | Sample only — synthetic GA4-style dataset and SIMULATED Flodesk sample |
| Confirmed answers | Owner (Task 2 owner Omkar; Task 3 owner CHIRANTH P), column-change steps (Section 7), credential-safety instructions (Section 9) |
| Stuck points | None reported — no blocking stuck points; no further guide revision required |
| Unreported details | Clock time, machine/environment and any additional feedback were not recorded and are not invented |
| Evidence | Trial record Section 8 (completed record, answer confirmations, route confirmations and findings HW-01 to HW-04) |

**Human walkthrough findings:**

| ID | Area | Finding | Outcome / guide change |
|---|---|---|---|
| HW-01 | Owner and escalation | Confirmed the Task 2 owner (Omkar) and Task 3 owner (CHIRANTH P) are findable | Confirmed — no guide change |
| HW-02 | Column-change steps | Confirmed the column-change steps, eight-column template and Fix hints are findable | Confirmed — no guide change |
| HW-03 | Credential safety | Confirmed the safe credential storage, checks and exposure instructions are findable | Confirmed — no guide change |
| HW-04 | Both routes and stuck points | Followed both routes with sample data and reported no blocking stuck points | No further guide revision required; v1.1 remains final |

The guide revision from v1.0 to v1.1 came from the scripted first-pass findings T-01 to T-07 (Section 6). The human walkthrough took place on v1.1 and found no blocking stuck point, so there was no post-walkthrough revision.

---

## 5. First-pass trial on draft v1.0

**Guide under test:** `coding/fixtures/handover-guide-v1.0-draft.md`.
**Captured transcript:** `coding/handover-trial-first-pass.txt`.
**Started:** `2026-12-24T15:35:45.587Z` · **Finished:** `2026-12-24T15:35:47.836Z`.

| First-pass measure | Result |
|---|---|
| Guide answer checks (H-01 to H-18) | **3/18 passed** — H-12, H-16, H-17 passed; 15 failed |
| Route trial steps (HT-A1 to HT-A6, HT-B1 to HT-B8) | **14/14 passed** |
| Stuck points recorded | **7** (T-01 to T-07) |
| Overall checks | **5/21 passed** — HT-EV-19 PASS, HT-EV-20 FAIL, HT-EV-21 PASS |
| Secrets/personal data matches | **0** |

### 5.1 What the draft got right

- Correct route commands and endpoints meant the runner could execute **all 14 route steps**: Task 2 health, first refresh (30 inserted), repeat refresh (30 updated), invalid date 422, run history (2 SUCCESS + 1 FAILED), stored synthetic rows; Task 3 health, sample download (8 columns, 5 SIMULATED rows), valid upload (`MIMP-0001`, 5 rows), records read, dashboard (`39.82%`, `MATCH`, `MANUALLY_REFRESHED`, `NOT_CONNECTED`, last batch `MIMP-0001`), repeat upload (`MIMP-0002`, 5 updated), changed-column rejection (`UNEXPECTED_COLUMN` + `MISSING_COLUMN` with Fix hints, stored rows still 5, FAILED batch `MIMP-0003`), history (2 SUCCESS + 1 FAILED).
- Exact sample/live labels were listed: `SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`, `SIMULATED`, `NOT_CONNECTED`, and 39.82% as sample only (H-12 passed).
- Route A commands/endpoints and expected 30 inserted / 30 updated were present (H-16 passed).
- Route B console, sample upload, `/dashboard` and `MIMP-0001` were present (H-17 passed).
- The draft contained no credentials, connection strings or personal values (`Matches found: 0`).

### 5.2 Where the first-pass runner got stuck

| ID | Area | Failed checks | Stuck point in draft v1.0 | Why it matters |
|---|---|---|---|---|
| T-01 | Who to ask (owner names and escalation) | H-01, H-02, H-11 | Draft said "report it to the owner" but did not name the Task 2 or Task 3 owner, did not say who approves live CWS access, and did not say who to tell first if a credential is exposed | A teammate could not find the owner for either route or the safe escalation path on a failure or credential incident |
| T-02 | How often to check each route | H-03, H-04 | Draft said only "check when needed"; no cadence and no distinction between sample-only now and live operation | A teammate could not tell how often a refresh or monthly upload should happen, or that nothing is scheduled |
| T-03 | Column-change steps and upload limits | H-05, H-06, H-07 | Draft said "use the template columns" and rename the changed column without the eight column names, exact error codes, all-or-nothing rule, 100 KB safe limit or two size limits | A teammate facing a changed, missing, unexpected or personal-data column could not compare headers or map errors, and could misread the 422/413 boundary |
| T-04 | Failure report contents | H-08 | Draft said "write down the error message and code" without safe fields, run/batch IDs or forbidden secret/personal values | A teammate might omit needed identifiers or paste `.env` contents, a connection string or subscriber data into a report |
| T-05 | Credential storage, checks and exposure response | H-09, H-10 | Draft said "keep credentials in .env and do not share them" without `.env.example`, gitignored `.local-postgres/credentials.json`, secret scan commands or revoke-and-rotate steps | A teammate could not tell where a local connection string comes from, how to check safely, or what to do first on exposure |
| T-06 | Sample/live labels, in-memory reset and open limits | H-13, H-14 | Draft did not warn that the Task 3 store is in memory and resets on restart, and did not list I-05 to I-10 | A teammate could lose uploaded rows after a restart or claim an open limitation works |
| T-07 | Plain-language quick reference and glossary | H-15, H-18 | Draft had no quick reference, printable checklist, glossary or clearly named answer sections | A non-programmer had to read the whole draft to find basic answers |

---

## 6. Stuck points and revisions (v1.0 → v1.1)

Every stuck point was revised in the final guide and re-checked. Full wording is in the trial record Section 5 and in `TRIAL_FINDINGS` in `coding/handover-trial.js`.

| ID | Revision in final guide v1.1 | Guide sections | Re-test |
|---|---|---|---|
| T-01 | Named the Task 2 owner (Omkar), Task 3 owner (CHIRANTH P), handover owner (M Netravathi), Task 3 validation/test support, repository maintainer, mentor / programme staff → CWS account owner route, CWS Media contact for process questions; added a full owner/first-contact table and "credential exposure → Task 2 owner immediately" | Sections 3, 8.4, 9.4 | H-01, H-02, H-11 PASS |
| T-02 | Added cadence table: on demand now for both routes; recommended once per day after live GA4 approval for automatic refresh; recommended once a month after the month ends with an approved export for manual upload; no scheduler today (I-09) | Section 4 | H-03, H-04 PASS |
| T-03 | Added exact eight-column template table, before-upload checklist, step-by-step for changed/missing/unexpected/personal-data columns, error-label table with Fix hint wording, all-or-nothing rule, changed-column fixture exercise, 102400-byte (100 KB) safe file limit and 262144-byte request limit (I-04) | Sections 6.5, 6.6, 7 | H-05, H-06, H-07 PASS |
| T-04 | Added safe failure report fields (route, UTC time, HTTP status, `error.code`, `error.message`, `error.details`, Fix hints, `refreshRunId` or `MIMP-` batch ID, labels, steps tried, file/column names only), never-include list and copyable template with placeholders only | Section 8 | H-08 PASS |
| T-05 | Added approved storage table (gitignored `.env` from `.env.example`, gitignored `.local-postgres/credentials.json`, local tests, future secret manager), do/do-not rules, safe `npm run credentials:status` and `npm run secrets:check`, never-share list, revoke-and-rotate steps and Task 2 owner escalation | Section 9 | H-09, H-10 PASS |
| T-06 | Added exact labels and status table (`SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`, `SIMULATED`, `NOT_CONNECTED`, 39.82% sample only), in-memory reset warning with "upload the sample again" (I-05), and what-still-needs-testing section with I-05 to I-10 | Sections 2, 6.4, 10 | H-12, H-13, H-14 PASS |
| T-07 | Added one-page quick reference, printable handover checklist, glossary, clear section titles and version history | Sections 11–15 | H-15, H-16, H-17, H-18 PASS |

The draft remains in `coding/fixtures/handover-guide-v1.0-draft.md`; the revised guide is the delivered **Version 1.1** with a version history table at the end. The guide's own version history records the v1.0 draft and v1.1 revision with evidence paths.

---

## 7. Second-pass re-test on final v1.1

**Guide under test:** `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` (v1.1).
**Captured transcript:** `coding/handover-trial-evidence.txt`.
**Started:** `2026-12-24T15:45:36.480Z` · **Finished:** `2026-12-24T15:45:38.652Z`.

| Second-pass measure | Result |
|---|---|
| Guide answer checks (H-01 to H-18) | **18/18 passed** |
| Route trial steps (HT-A1 to HT-A6, HT-B1 to HT-B8) | **14/14 passed** |
| First-pass findings re-checked (T-01 to T-07) | **7/7 resolved** — every mapped check PASS |
| Overall checks | **21/21 passed** — HT-EV-19, HT-EV-20, HT-EV-21 all PASS |
| Secrets/personal data matches | **0** |

**All 18 guide answer checks passed:** H-01 owner Task 2 (Omkar); H-02 owner Task 3 (CHIRANTH P); H-03 automatic cadence; H-04 manual cadence; H-05 eight columns; H-06 column-change errors/Fix hints/all-or-nothing/fixture; H-07 size limits and `FILE_TOO_LARGE`/413; H-08 failure reporting; H-09 credential storage; H-10 credential checks/scan/revoke-and-rotate/escalation; H-11 escalation routes; H-12 labels and 39.82% sample only; H-13 in-memory reset I-05; H-14 I-05 to I-10; H-15 quick reference/checklist/glossary; H-16 Route A commands and 30 inserted/30 updated; H-17 Route B console/sample/dashboard/MIMP-0001; H-18 plain-language sections.

### 7.1 Route A re-test — Task 2 automatic refresh (6/6)

Real Task 2 Express app, throwaway local PostgreSQL 18 cluster, bundled synthetic GA4-style dataset; no live GA4 call or credential.

| Step | Action | Actual result | Result |
|---|---|---|---|
| HT-A1 | `GET /api/health` | HTTP 200; status `ok`; database `up`; `SYNTHETIC DATASET.`; `PENDING_AUTHORIZATION` | PASS |
| HT-A2 | `POST /api/refresh/website-sessions` body `{}` | HTTP 200; `SUCCESS`; received 30, inserted 30, updated 0, total stored 30; `refreshRunId` 1; labels kept | PASS |
| HT-A3 | Same `POST` again | HTTP 200; `SUCCESS`; received 30, inserted 0, updated 30, total stored 30; `refreshRunId` 2 | PASS |
| HT-A4 | `POST` invalid date `2026-02-30` | HTTP 422; `VALIDATION_FAILED`; detail field `reportingDate`; stored rows 30 | PASS |
| HT-A5 | `GET /api/refresh/runs?limit=5` | HTTP 200; count 3; 2 SUCCESS; 1 FAILED | PASS |
| HT-A6 | `GET /api/website-sessions?limit=3` | HTTP 200; count 3; rows 3; labels `SYNTHETIC DATASET.` / `SYNTHETIC` | PASS |

### 7.2 Route B re-test — Task 3 manual upload (8/8)

Real Task 3 server, fresh in-memory store, bundled SIMULATED sample plus changed-column fixture; no live Flodesk connection or credential.

| Step | Action | Actual result | Result |
|---|---|---|---|
| HT-B1 | `GET /api/health` | HTTP 200; `OK`; `MANUAL`; `MANUAL_UPLOAD`; `NOT_CONNECTED`; stored records 0 | PASS |
| HT-B2 | `GET /api/samples/flodesk-email-open-rate` | HTTP 200; exact eight-column header; 5 rows; 5 labelled `SIMULATED` | PASS |
| HT-B3 | Upload SIMULATED sample | HTTP 200; `SUCCESS`; `MIMP-0001`; reporting period `2026-11`; `SIMULATED`; `NOT_CONNECTED`; received 5, inserted 5, updated 0, stored 5 | PASS |
| HT-B4 | `GET .../records?reportingPeriod=2026-11` | HTTP 200; count 5; rows 5; MANUAL / `SIMULATED` / `MIMP-0001` | PASS |
| HT-B5 | `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` | HTTP 200; `OK`; `hasData` true; `39.82%`; `MATCH`; `MANUALLY_REFRESHED`; `autoRefreshEnabled` false; `SIMULATED`; `NOT_CONNECTED`; last batch `MIMP-0001` | PASS |
| HT-B6 | Upload same sample again | HTTP 200; `SUCCESS`; `MIMP-0002`; inserted 0, updated 5, stored 5 | PASS |
| HT-B7 | Upload `changed-column-open-rate.csv` | HTTP 422; `FAILED`; `VALIDATION_FAILED`; details `UNEXPECTED_COLUMN`, `MISSING_COLUMN`; all details have Fix hints; reporting period `2026-11`; `SIMULATED`; batch `MIMP-0003` `FAILED`; stored records 5 | PASS |
| HT-B8 | `GET /api/manual-imports?limit=10` | HTTP 200; count 3; 2 SUCCESS; 1 FAILED; stored records 5 | PASS |

### 7.3 Overall checks

- **HT-EV-19** — All 14 documented route trial steps passed (6 Task 2 + 8 Task 3): **PASS**.
- **HT-EV-20** — All 7 first-pass stuck points are recorded, revised, and resolved by passing guide checks (H-01 to H-18): **PASS**.
- **HT-EV-21** — Complete trial record contains 0 credentials, connection strings, or personal values: **PASS**.

Transcript footer: `Result: 21/21 checks passed.`, `Matches found: 0`, `Guide version: v1.1 (revised guide)`.

---

## 8. Done-when verification

**Done when:** "A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions."

| Done-when element | Where the guide gives it | Trial proof | Screenshot / transcript | Status |
|---|---|---|---|---|
| Non-writer runs/simulates **Route A automatic refresh** | Section 5 (steps, endpoints, expected results, failure table) and Section 12 checklist | HT-A1 to HT-A6 all PASS in first and second passes; human walkthrough by Omkar followed Route A on v1.1 with sample data | Screenshots 01–02; `handover-trial-evidence.txt`; trial record Section 8 | Verified by scripted trial and completed human walkthrough |
| Non-writer runs/simulates **Route B manual upload** | Section 6 (console, sample, upload, records, dashboard, repeat, changed-column exercise, limits, restart) and Section 12 checklist | HT-B1 to HT-B8 all PASS in first and second passes; human walkthrough by Omkar followed Route B on v1.1 with sample data | Screenshots 03–05; `handover-trial-evidence.txt`; trial record Section 8 | Verified by scripted trial and completed human walkthrough |
| Finds the **owner** | Section 3 "Who owns what" table; Section 11 Quick reference; Section 8.4 who-to-tell | H-01 (Task 2 owner Omkar), H-02 (Task 3 owner CHIRANTH P), H-11 (escalation) all PASS; human walkthrough confirmed owner instructions (HW-01) | `handover-trial-evidence.txt`; trial record Section 8 | Verified by scripted trial and completed human walkthrough |
| Finds the **column-change steps** | Section 7: eight-column template, step-by-step, error-label table, Fix hints, all-or-nothing rule, fixture exercise, escalation; Section 6.6 changed-column exercise | H-05, H-06, H-07 all PASS; HT-B7 PASS; human walkthrough confirmed column-change steps (HW-02) | Screenshot 04; `handover-trial-evidence.txt`; trial record Section 8 | Verified by scripted trial and completed human walkthrough |
| Finds the **credential-safety instructions** | Section 9: approved storage, do/do-not rules, `credentials:status`, `secrets:check`, exposure steps; Section 3/8.4 contacts | H-09, H-10, H-11 all PASS; human walkthrough confirmed credential-safety instructions (HW-03) | `handover-trial-evidence.txt`; trial record Section 8 | Verified by scripted trial and completed human walkthrough |
| Can find how often to check and failure-report rules | Section 4 cadence table; Section 8 failure report steps, fields, never-include list and template | H-03, H-04, H-08 all PASS | `handover-trial-evidence.txt` | Verified by scripted trial |
| Written by someone other than the trial runner | Guide owner M Netravathi per task record; scripted trial runner (`coding/handover-trial.js`) and human reviewer Omkar (Task 4 tester) did not write the guide | Independence statements in transcripts and trial record Sections 1, 4 and 8 | `handover-trial-first-pass.txt`; `handover-trial-evidence.txt`; trial record Section 8 | Verified for scripted and human reviewers |
| Human teammate follow-through | Completed human teammate walkthrough record in trial record Section 8 | Omkar (Task 4 tester) followed both routes on v1.1 with sample data on 24 December 2026; confirmed owner, column-change steps and credential-safety instructions; no blocking stuck points (HW-01 to HW-04) | `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` Section 8 | **Completed** |

**Summary:** the guide, the independent scripted non-builder trial and the completed human teammate walkthrough satisfy the done-when condition: a teammate who did not write the guide followed the guide to run or simulate both routes with sample data and confirmed that the owner, column-change steps and credential-safety instructions are findable. The scripted pass recorded and resolved 7 findings on draft v1.0; the human walkthrough on v1.1 reported no blocking stuck points, so no further guide revision was needed.

---

## 9. Evidence, screenshots and tests

### 9.1 Captured transcripts

| Transcript | What it shows | Key footer |
|---|---|---|
| `coding/handover-trial-first-pass.txt` | First pass on draft v1.0: 3/18 answer checks (H-12, H-16, H-17 PASS; 15 FAIL), 14/14 route steps PASS, 7 findings T-01 to T-07, 5/21 checks, scan clean | `Result: 5/21 checks passed.` · `Matches found: 0` |
| `coding/handover-trial-evidence.txt` | Re-test on final v1.1: 18/18 answer checks PASS, 14/14 route steps PASS, 7/7 findings re-checked PASS, 21/21 checks, scan clean | `Result: 21/21 checks passed.` · `Matches found: 0` |
| Trial record Section 8 | Completed human teammate walkthrough on final v1.1 by Omkar (Task 4 tester), 24 December 2026: both routes followed with sample data, owner / column-change / credential-safety instructions confirmed, no blocking stuck points, findings HW-01 to HW-04 | `Confirmed — no blocking stuck points` · scan clean |

Both transcripts record the exact route responses, expected vs actual results, step results, guide checks, findings, and a secrets/personal-data scan. The first-pass transcript is retained as captured; do not overwrite it when re-running the final evidence command.

### 9.2 Screenshots — `docs/screenshots/subtask-4/`

Captured in real Chrome via Playwright channel `chrome` (headless), viewport 1440×1024, from throwaway local Task 2 and Task 3 servers with sample data only. Capture script: `coding/capture-handover-screenshots.js`; log: `coding/handover-screenshot-log.json`; README: `docs/screenshots/subtask-4/README.md`. No credentials, connection strings, host:port values, or donor/subscriber personal values appear; the script refuses to capture if the synthetic personal-data fixture value is visible.

| # | File | What it shows | Guide step | Console/result |
|---|---|---|---|---|
| 01 | `01-refresh-console-before.png` | Task 2 refresh console before any action: synthetic sample banner and pending-authorization pills | Section 5.2–5.3 | Before any action |
| 02 | `02-refresh-first-run-200.png` | First refresh from the guide: HTTP 200, SUCCESS, 30 received, 30 inserted, run 1, `SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION` | Section 5.3 (A-2) | 200 |
| 03 | `03-manual-upload-accepted.png` | Manual upload console after sample upload: accepted, batch `MIMP-0001`, 5 stored rows, MANUAL / SIMULATED / NOT CONNECTED | Section 6.3 (B-3) | Manual upload accepted |
| 04 | `04-column-change-rejected.png` | Changed-column file rejected: `UNEXPECTED_COLUMN` and `MISSING_COLUMN` with Fix hints, reporting period `2026-11`, data label `SIMULATED`, stored rows stay 5 | Section 6.6 / Section 7 | Manual upload rejected |
| 05 | `05-dashboard-after-upload.png` | Dashboard verification view after upload: Email Open Rate 39.82% MATCHES INPUT, MANUAL REFRESH (manual only), LIVE FLODESK: NOT CONNECTED | Section 6.3 (B-6) | 39.82% |

The capture logged one browser console error, the deliberate HTTP 422 changed-column rejection used as the guide exercise; no script errors occurred.

### 9.3 Automated tests

`coding/handover-trial.test.js` adds 10 automated tests for this subtask (run with `npm run test:handover`; also included in `npm test`):

1. Final handover guide passes all 18 answer checks and contains the plain-language sections, owner names and eight template columns; scan clean.
2. First-pass transcript proves draft v1.0 got stuck (3/18 answer checks, 15 FAIL, 7 findings, 14/14 route steps, 5/21 overall, scan 0).
3. The 7 findings are complete, distinct, map to all 18 answer checks, and each mapped check failed on the draft and passes on the final guide.
4. A fresh live re-run of the independent trial passes 21/21 checks with 18/18 answers, 14/14 route steps and 7 findings; scan clean.
5. Captured `handover-trial-evidence.txt` matches v1.1, all 14 route steps, 7 findings and 21/21 checks; scan clean.
6. Trial record documents first pass, revisions, re-test, answer lookup and the completed human teammate walkthrough (Omkar, 24 December 2026, findings HW-01 to HW-04, no blocking stuck points); scan clean.
7. Full report traces the subtask description, done-when, parent constraints, rubric, limitations and artifacts; scan clean.
8. Changed-column fixture exercise matches the real Task 3 validator (`UNEXPECTED_COLUMN`, `MISSING_COLUMN`, `2026-11`, `SIMULATED`).
9. Screenshots, capture log and README cover the 5 guide steps; PNGs exist; metadata confirms labels; scan clean; only the deliberate 422 console error logged.
10. Package scripts, `build-docx.py` mappings and both READMEs expose Subtask 4.

The existing Task 5 suite (refresh route, manual upload route, workflow issues) remains in `npm test`; `npm run verify:handover` runs the final handover evidence, the 10 Subtask 4 tests and the screenshot capture in one command.

---

## 10. Security, privacy and constraints

| Constraint | How it is met in this delivery |
|---|---|
| **Do not put credentials or donor personal data in code, screenshots or shared documents** | The guide, trial record, report, transcripts, screenshot log, screenshot README and tests contain no credential value, connection string, database host:port, password, API key, token or personal value. Scans of each text record report 0 matches. The capture script checks the page body for the synthetic personal-data fixture value before every screenshot and refuses to capture if present. No `.env` file is created in Task 5. Test runtime credentials are generated in memory and never printed. |
| **No credentials in the trial record** | Both trial transcripts run the secret scanner over the complete record (`Matches found: 0`). The trial runner prints only labels and sample data. `handover-screenshot-log.json`, screenshot README, guide and trial record also scan clean. |
| **If live access is unavailable, use sample data and clearly record what still needs testing** | All route steps use only the bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`) and the bundled SIMULATED Flodesk sample plus changed-column fixture (`SIMULATED`, `NOT_CONNECTED`). Guide Section 10 and report Section 13 list I-05 to I-10 and other untested items. No live route is claimed. |
| **Ask mentor or programme staff for access approvals; CWS Media contact for process questions** | Guide Section 3 and Section 8.4 tell the reader to ask mentor or programme staff and the CWS account owner under PV-01/AR-01 for live access, and the CWS Media contact where available for process questions. |
| **Do not claim untested routes work** | The guide, trial record and report explicitly state what is not live, what is open (I-05 to I-10) and what is not claimed. The trial route steps ran only against local sample instances. |
| **Honesty about the trials** | Scripted independent non-builder trial disclosed separately from the completed human teammate walkthrough; human walkthrough attributed only to Omkar's reported confirmations (24 December 2026) with unreported details marked not recorded; no quote, clock time or environment invented. |
| **Prototype boundaries** | No authentication or rate limiting; loopback only (I-08). No persistence for Task 3 (I-05); no scheduler (I-09); no live source (I-06, I-07); post-restart retry unverified (I-10). |

---

## 11. Files and changes

### 11.1 New files in Task 5

| File | Purpose |
|---|---|
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` / `.docx` | Final handover guide v1.1 |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` / `.docx` | Trial record with stuck points, revisions, re-test, answer lookup and completed human teammate walkthrough record (Omkar, 24 December 2026) |
| `docs/Hexaverse_Milestone_2_Task_5_Subtask_4.md` / `.docx` | This full report |
| `coding/fixtures/handover-guide-v1.0-draft.md` | Draft guide v1.0 tested in the first pass |
| `coding/handover-trial.js` | Independent scripted non-builder trial runner (answer checks, route steps, findings, scanner) |
| `coding/run-handover-evidence.js` | Runs final trial and writes `handover-trial-evidence.txt`; exits non-zero on failure |
| `coding/handover-trial.test.js` | 10 automated tests for Subtask 4 |
| `coding/capture-handover-screenshots.js` | Chrome capture of both consoles and dashboard; writes logs and README |
| `coding/handover-trial-first-pass.txt` | Captured first-pass transcript on draft v1.0 |
| `coding/handover-trial-evidence.txt` | Captured re-test transcript on final v1.1 |
| `coding/handover-screenshot-log.json` | Capture metadata for 5 screenshots |
| `docs/screenshots/subtask-4/01-refresh-console-before.png` | Screenshot 01 |
| `docs/screenshots/subtask-4/02-refresh-first-run-200.png` | Screenshot 02 |
| `docs/screenshots/subtask-4/03-manual-upload-accepted.png` | Screenshot 03 |
| `docs/screenshots/subtask-4/04-column-change-rejected.png` | Screenshot 04 |
| `docs/screenshots/subtask-4/05-dashboard-after-upload.png` | Screenshot 05 |
| `docs/screenshots/subtask-4/README.md` | Screenshot manifest and notes |

### 11.2 Updated files

| File | Change |
|---|---|
| `coding/package.json` | Added `test:handover`, `evidence:handover`, `screenshots:handover`, `verify:handover`; included Subtask 4 in `test`, `evidence`, `screenshots` and `verify`; updated description |
| `coding/build-docx.py` | Added `4`, `4-guide` and `4-trial` mappings and usage lines |
| `coding/README.md` | Added Subtask 4 row, commands, section, file list and notes |
| `README.md` (Task 5 root) | Added Subtask 4 to the task table, deliverables, quick checks and artifact list |

### 11.3 Not changed

- No Task 2 or Task 3 source file was changed for this subtask. The trial exercises the existing Task 2 and Task 3 code as-is (the Task 5 Subtask 3 fixes remain as previously delivered).
- Existing Subtask 1–3 reports, transcripts, logs and screenshots remain point-in-time records and were not regenerated.

### 11.4 Mirroring

All new and updated Task 5 files are mirrored identically from the workspace folder `M2/TASK_5/Task-5-Testing-and-Handover/` to the repository clone `Milestone-2/Task-5-Testing-and-Handover/` (line endings normalised by git; content compared with trailing-CR ignored) and committed with the Task 5 Subtask 4 change.

---

## 12. Rubric alignment — Testing and handover (20)

| Rubric expectation | Evidence in this delivery |
|---|---|
| Both routes are actually tested with expected vs actual results | Independent trial runner executes 6 real Task 2 steps and 8 real Task 3 steps; all 14 PASS with captured responses; screenshots 01–05 from real Chrome consoles |
| Edge cases and error paths are covered | Task 2 invalid date 422 with unchanged rows and FAILED run; Task 3 repeat upload update, changed-column rejection with metadata and Fix hints, 422/413 limits documented; guide failure tables cover 400, 413, 422, 404, 500, 503 and Task 3 validation codes |
| Sample data only is used and labelled honestly | `SYNTHETIC DATASET.` / `PENDING_AUTHORIZATION` and `SIMULATED` / `NOT_CONNECTED` on every response and screenshot; 39.82% labelled sample only (A-04); no live claim |
| Handover guide is plain language and complete | Guide sections 1–15; quick reference, checklist and glossary; owner, cadence, column-change, failure-report and credential-safety content all checked by H-01 to H-18 |
| Trial by a non-writer, stuck points noted, guide revised | Independent scripted non-builder trial: 3/18 answer checks and 7 findings on draft v1.0; revised to v1.1; 18/18 answer checks and 7/7 rechecked PASS; first-pass transcript retained. Completed human teammate walkthrough on v1.1 by Omkar (Task 4 tester): both routes followed, required answers confirmed, no blocking stuck points (HW-01 to HW-04) |
| Done-when traceability | Answer lookup table maps owner, column-change steps and credential safety to guide sections, checks and evidence; route steps prove both routes run; completed human teammate walkthrough record in trial record Section 8 confirms both routes and the required answers |
| Honest limits and next steps | Guide Section 10, trial record Section 9, report Section 13 list I-05 to I-10, live access, persistence, scheduling, auth and post-restart retry; human walkthrough confirms required answers with sample data only; unreported walkthrough details marked not recorded; no overclaim |
| Security and privacy | No credentials or personal values in code, docs, transcripts, logs or screenshots; 0 scan matches; completed human walkthrough used sample data only; sample-only data; runtime test credentials only |
| Reproducibility and evidence quality | Commands in guide and README; scripts rerun evidence/tests/screenshots; captured transcripts retained with raw responses; 10 automated tests; build-docx for Word copies |

---

## 13. What still needs testing and what is not claimed

These limits are listed in guide Section 10, trial record Section 9 and the Task 5 Subtask 3 issue log. **Do not claim any of these works.**

| Item | Status and impact | Safe next step |
|---|---|---|
| **Human walkthrough scope and further feedback** | Completed on v1.1 by Omkar (Task 4 tester): both routes followed with sample data, owner / column-change / credential-safety instructions confirmed, no blocking stuck points. Reading time, machine environment, clock time and wider usability were not measured or recorded | Repeat a walkthrough with another teammate and additional browsers/sessions if needed; record any new stuck points, revise the guide and bump its version if the guide changes |
| **I-05** — Task 3 in-memory store | Rows and history reset on server restart; persistence not implemented or claimed. The guide warns the reader to upload the sample again | Keep the Task 3 server running for review or re-upload the sample; add a persistent store behind the same routes and test upload, restart, and confirm rows and history remain |
| **I-06** — Live Flodesk / `MANUAL_EXPORT` | Live Flodesk is not connected (`NOT_CONNECTED`); `MANUAL_EXPORT` rejected without `--allow-manual-export` and written CWS approval not recorded. Only the SIMULATED sample and altered copies have been uploaded | Continue using the SIMULATED sample; ask mentor or programme staff for written CWS approval, start the route with `--allow-manual-export`, upload the approved export and confirm the real data label and values |
| **I-07** — Live GA4 | Live GA4 access not approved or configured; GA4 entries are `NOT SET`; every response is `PENDING_AUTHORIZATION` and refreshes use the synthetic dataset. No figure is real CWS website traffic | Continue using the synthetic dataset with its label; request approved GA4 read access through mentor or programme staff, configure credentials outside the repository, run a live refresh and confirm the status changes |
| **I-08** — Authentication and rate limiting | Neither route implements authentication, authorization or rate limiting; both are local loopback prototypes. Anyone who can reach the local server can trigger a refresh or upload | Run on `127.0.0.1` for local review only; never expose publicly. Add authentication, rate limiting, TLS/reverse proxy and access logging before shared hosting, then retest both routes |
| **I-09** — Scheduler | No scheduler or unattended refresh; Task 2 refreshes only when `POST /api/refresh/website-sessions` is called; Task 3 dashboard shows `autoRefreshEnabled` false and `MANUALLY_REFRESHED`. The cadence in Guide Section 4 is a recommendation, not a configured schedule | Follow the manual steps; after authentication, live access and persistence exist, add a scheduled job or task runner, verify runs do not overlap and record the result |
| **I-10** — Post-restart database retry | The 503 failure path was verified in earlier Task 5 tests, but the restart-and-retry half has not been observed in a recorded run | After a 503, start PostgreSQL, confirm `GET /api/health` returns 200 with database `up`, retry the refresh and compare results; record the outcome |
| **Live GA4 refresh, live Flodesk upload, approved `MANUAL_EXPORT` upload, persistence, scheduling, auth, rate limiting** | Not tested or not implemented; not claimed anywhere in this delivery | Treat as future work behind the approval and security gates above |
| **Official monthly Email Open Rate method (Assumption A-04)** | Pending CWS confirmation; the guide and screenshots use the demonstration weighted 39.82% with a 39.00% simple-average comparison and label both as sample only | Confirm the official formula with CWS through the CWS Media contact where available; update guide, dashboard and tests if the method changes |
| **Cross-browser, concurrent use and wider usability** | Not tested; scripted trial uses one fresh process and the human walkthrough used one teammate on sample data; screenshots use Chrome headless on one viewport. Reading speed, preference and machine details were not measured | Repeat with additional teammates, browsers and sessions if needed; record results |
| **Draft v1.0 screenshots** | Draft v1.0 is evidenced by the retained first-pass transcript only; screenshots were captured on the final v1.1 state | Capture additional screenshots only if a reviewer asks for draft-state images |

---

## 14. How to reproduce and maintain

From `M2/TASK_5/Task-5-Testing-and-Handover/coding` (workspace) or `Milestone-2/Task-5-Testing-and-Handover/coding` (repository clone):

```bash
npm run verify:handover      # final evidence (21/21) + 10 tests + 5 screenshots
npm run evidence:handover    # rewrite handover-trial-evidence.txt (final v1.1; exits non-zero on failure)
npm run screenshots:handover # rewrite docs/screenshots/subtask-4 and handover-screenshot-log.json
npm run test:handover        # 10 Subtask 4 tests
node handover-trial.js --first-pass  # print first-pass result on draft v1.0; exits 1 (expected)
```

To rebuild Word copies from Markdown (needs Python with `python-docx`):

```bash
python build-docx.py 4        # -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_4.docx
python build-docx.py 4-guide  # -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.docx
python build-docx.py 4-trial  # -> ../docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.docx
```

**Maintenance rule:** if Task 2 or Task 3 behaviour, ownership, cadence, columns, size limits or open issues change, update the handover guide, bump its version (and version history), re-run `npm run verify:handover`, and update the trial record and this report. Do not overwrite `handover-trial-first-pass.txt` unless you intentionally want a new first-pass capture; it is the evidence of what got stuck on draft v1.0. If you change the guide after the completed human walkthrough on v1.1, record the new version and repeat the teammate walkthrough.

---

## 15. Conclusion

Subtask 4 delivers a plain-language handover guide that names the owner of each route, states how often to check each route, explains column-change handling with exact template columns and error codes, gives safe failure-report and credential-safety instructions, and clearly records the sample-only limits. The guide was trialled by an independent scripted non-builder trial runner: the first pass on draft v1.0 found 7 stuck points and 15 failed answer checks; the guide was revised to v1.1; the second pass resolved all 7 stuck points with 18/18 answer checks, 14/14 route steps and 21/21 overall checks, with 0 credentials or personal values in the record. **Omkar (Task 4 tester), who did not write the guide, then completed a human teammate walkthrough of v1.1 on 24 December 2026:** he followed both routes with sample data, confirmed the owner, column-change steps and credential-safety instructions, and reported no blocking stuck points (findings HW-01 to HW-04); no further guide revision was required. Both routes were run/simulated on the real local code with sample data and captured in screenshots 01–05. No live GA4, live Flodesk, approved `MANUAL_EXPORT`, persistence, scheduling, authentication or rate limiting is claimed to work.

---

## 16. References

- `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` / `.docx` — final handover guide v1.1.
- `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md` / `.docx` — trial record with first pass, revisions, re-test, answer lookup and completed human teammate walkthrough record (Omkar, 24 December 2026).
- `coding/fixtures/handover-guide-v1.0-draft.md` — first-pass draft guide v1.0.
- `coding/handover-trial.js`, `coding/run-handover-evidence.js`, `coding/handover-trial.test.js`, `coding/capture-handover-screenshots.js` — trial, evidence, tests and screenshots.
- `coding/handover-trial-first-pass.txt`, `coding/handover-trial-evidence.txt`, `coding/handover-screenshot-log.json` — captured evidence.
- `docs/screenshots/subtask-4/01–05` and `README.md` — screenshot set and manifest.
- `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md`, `..._Subtask_2.md`, `..._Subtask_3.md`, `..._Subtask_3_Issue_Log.md` — earlier Task 5 route tests and issue log (I-01 to I-10).
- Task 2 folder `README.md` and `docs/secure-configuration.md` — Task 2 setup, credential storage controls and exposure steps.
- Task 3 folder `README.md` and `docs/Hexaverse_Milestone_2_Task_3_Subtask_4.md` — manual upload console, limits, assumptions and sample-only scope.
- Task 4 `TEAMMATE_WALKTHROUGH.md` — teammate walkthrough format and unresolved-gap record.
