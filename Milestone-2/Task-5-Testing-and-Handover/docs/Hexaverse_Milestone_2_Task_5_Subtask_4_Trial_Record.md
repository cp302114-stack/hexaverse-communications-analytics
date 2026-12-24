# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 5: Test the Workflow and Write Handover Instructions

# Teammate Trial Record — Handover Guide

**Independent scripted non-builder trial and completed human teammate walkthrough · first pass on draft v1.0 and re-test on revised v1.1 · 24 December 2026**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 5 — Test the workflow and write handover instructions |
| Subtask | Subtask 4 — Write and trial the handover guide |
| Task reference / rubric | TS2565 (subtask) · TS2561 (parent Task 5) · rubric: Testing and handover (20) — the subtask uses its parent task rubric |
| Subtask assignee / guide owner | M Netravathi |
| Trial runners | Scripted trial: independent non-builder trial runner (`coding/handover-trial.js`), guide-only, fresh process. Human walkthrough: **Omkar (Task 4 tester)**, who did not write the handover guide |
| Guide versions trialled | Draft v1.0 (`coding/fixtures/handover-guide-v1.0-draft.md`) → revised v1.1 (`docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md`) |
| Date | 24 December 2026 |
| Data used | **Sample data only** — bundled synthetic GA4-style dataset (`SYNTHETIC DATASET.`, live GA4 `PENDING_AUTHORIZATION`) and bundled **SIMULATED** Flodesk Email Open Rate sample plus the changed-column fixture (`SIMULATED`, live Flodesk `NOT_CONNECTED`) |
| Basis | `coding/handover-trial-first-pass.txt` (draft v1.0 first pass); `coding/handover-trial-evidence.txt` (v1.1 re-test); completed human teammate walkthrough in Section 8; `docs/screenshots/subtask-4/01–05`; `coding/handover-screenshot-log.json`; full report `docs/Hexaverse_Milestone_2_Task_5_Subtask_4.md` |
| Done when | A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions. |
| Result | **Trial complete.** First pass on draft v1.0: 3/18 guide answer checks passed, 14/14 route steps passed, 7 stuck points recorded, 5/21 checks passed, 0 secrets/personal values. Revised to v1.1: 18/18 guide answer checks passed, 14/14 route steps passed, all 7 stuck points re-checked PASS, 21/21 checks passed, 0 secrets/personal values. **Human teammate walkthrough:** Omkar (Task 4 tester), who did not write the guide, followed v1.1 on both routes with sample data on 24 December 2026, confirmed the owner, column-change steps and credential-safety instructions, and reported no blocking stuck points; no further guide revision was required. |

> **SAMPLE DATA ONLY — LIVE ACCESS IS NOT APPROVED OR CONNECTED.** No live GA4 refresh and no live Flodesk or approved `MANUAL_EXPORT` upload was used in this trial. No credential, secret, or personal value appears in this record. Never put credentials or donor/subscriber personal data in code, screenshots, or shared documents.

---

## Contents

1. Purpose and honest trial disclosure
2. How the trial was run
3. Artifacts and how to reproduce
4. First pass on draft v1.0 — what happened
5. Stuck points recorded and revisions made
6. Second pass on revised v1.1 — actual results
7. Answer lookup for the done-when condition
8. Human teammate walkthrough record (completed)
9. Boundaries, limitations and what is not claimed
10. References

---

## 1. Purpose and honest trial disclosure

The done-when condition for this subtask is: **a teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions.**

The task description also says: **ask a teammate to follow it, note where they get stuck, and revise the guide.** This record shows exactly how that was done and where the limits are.

**What was actually done:**

- The guide owner and task assignee is **M Netravathi** (recorded in the Atria task record for `proj/TS2565`).
- An **independent scripted non-builder trial runner** (`coding/handover-trial.js`) was run in a fresh Node process, guide-only, against the guide and the real Task 2 and Task 3 code using sample data only.
- **First pass:** the runner tested **draft v1.0** (`coding/fixtures/handover-guide-v1.0-draft.md`). It recorded **3/18 guide answer checks passed**, **14/14 route steps passed**, **7 grouped stuck points**, and **5/21 overall checks** (`coding/handover-trial-first-pass.txt`).
- **Revision:** the guide was revised from **v1.0 to v1.1**, adding the missing owner names and escalation paths, cadence, exact eight-column template and column-change steps, size limits, failure-report fields, credential storage/checks/exposure steps, in-memory reset warning, open issues I-05 to I-10, and quick reference/checklist/glossary.
- **Second pass:** the same independent trial runner re-tested the revised guide. It recorded **18/18 guide answer checks passed**, **14/14 route steps passed**, all 7 stuck points resolved, and **21/21 overall checks** (`coding/handover-trial-evidence.txt`).
- **Human teammate walkthrough:** after the v1.1 re-test, **Omkar (Task 4 tester)**, who did not write the handover guide, followed the final guide on **both routes** with sample data on **24 December 2026**. He confirmed that the owner, column-change steps and credential-safety instructions are findable and reported **no blocking stuck points**. No further guide revision was required (Section 8).

**What the scripted trial is not:**

- The scripted pass is **not itself a human sign-off**. It is disclosed throughout as scripted. The human teammate walkthrough is recorded separately in Section 8 and is attributed only to the confirmations Omkar reported; no quote, clock time, machine detail or extra feedback is invented.
- The human walkthrough records the teammate's confirmations for the done-when condition (both routes, owner, column-change steps, credential-safety instructions) and the absence of blocking stuck points. It does not claim live access, live data, measured reading time or untested environments.
- The recorded trial did **not** use live GA4, live Flodesk, an approved `MANUAL_EXPORT`, live CWS data, or any live credential. It used only the bundled synthetic GA4-style dataset and the bundled SIMULATED Flodesk Email Open Rate sample plus the changed-column fixture.
- The scripted checks test guide answers by searching the guide text for each required answer (`H-01` to `H-18`) and execute the documented route steps against the real local servers. They do not measure human reading speed, personal preference, or general usability beyond those checks and the human confirmations recorded in Section 8.

**Independence statement:** the scripted trial runner did not write the guide. It received only the guide file, the bundled sample data, and the changed-column fixture; it used no author hint, no live route, and no live credential. Omkar did not write the guide either; he is the Task 4 tester and reviewed the final v1.1 guide as an independent teammate walkthrough. The first-pass and second-pass transcripts were produced by the same runner with no change to the answer checks between passes.

**How the human walkthrough is evidenced:** the teammate's confirmations were recorded on 24 December 2026 in Section 8 with the checked items, the date, the guide version and the walkthrough findings (HW-01 to HW-04). Unreported details such as clock time and machine environment are marked "Not recorded" rather than filled in. The walkthrough produced no blocking stuck point and therefore no post-walkthrough guide revision.

---

## 2. How the trial was run

| Step | What happened | Evidence |
|---|---|---|
| 1 | Trial runner received the guide under test only — draft v1.0 first, revised v1.1 second — plus the bundled sample files and changed-column fixture | `coding/handover-trial-first-pass.txt`; `coding/handover-trial-evidence.txt` |
| 2 | It ran 18 guide answer checks (`H-01` to `H-18`) over the guide text for owners, cadence, columns, failure reporting, credential safety, labels, restart warning, open limits, route steps and plain-language sections | Both transcripts, `--- Guide answer checks (H-01 to H-18) ---` |
| 3 | It ran 14 documented route steps on the real code: 6 on Task 2 (`HT-A1` to `HT-A6`) and 8 on Task 3 (`HT-B1` to `HT-B8`), in a fresh throwaway PostgreSQL cluster and a fresh in-memory Task 3 store | Both transcripts, `--- Route A trial ---` and `--- Route B trial ---` |
| 4 | It recorded 7 grouped stuck points (`T-01` to `T-07`) where the draft did not give a findable answer, and mapped each to failed checks | `coding/handover-trial-first-pass.txt`, `--- First-pass stuck points ---` |
| 5 | The guide was revised to v1.1 in direct response to all 7 stuck points | `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md`; Section 5 below |
| 6 | The same runner re-checked every stuck point and all 18 guide checks on v1.1 | `coding/handover-trial-evidence.txt`, `--- First-pass findings and revisions re-checked in v1.1 ---` |
| 7 | It scanned the complete record for credential-shaped patterns, connection strings, host:port values, keys/tokens, assigned secret literals and email-address values | Both transcripts, `--- Secrets and personal data in this record ---`: `Matches found: 0` |
| 8 | After the v1.1 scripted re-test, a human teammate who did not write the guide — **Omkar (Task 4 tester)** — followed the final guide on both routes with sample data on 24 December 2026 and confirmed the owner, column-change steps and credential-safety instructions, with no blocking stuck points | Section 8 of this record (completed human teammate walkthrough, findings HW-01 to HW-04) |

**Independence and safety controls during the trial:**

- The Task 2 run used a throwaway temporary PostgreSQL 18 cluster and generated its password in memory; no `.env` file and no live credential were used.
- The Task 3 run used a fresh in-memory store on an ephemeral loopback port; the real Task 3 code was exercised unmodified.
- The record never prints a database password, connection string, host:port, API key, token or personal value; the sensitive-data scan of each complete transcript returned `Matches found: 0`.
- No file outside the Task 5 workspace and repository clone was changed by the trial.

---

## 3. Artifacts and how to reproduce

| Artifact | Path | What it holds |
|---|---|---|
| Draft guide v1.0 | `coding/fixtures/handover-guide-v1.0-draft.md` | The plain-language first draft tested in the first pass |
| Final guide v1.1 | `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` / `.docx` | The revised guide that passes all 18 answer checks; delivered separately as the handover guide |
| Trial runner | `coding/handover-trial.js` | Answer checks, route steps, 7 findings, scanner and exports |
| Evidence runner | `coding/run-handover-evidence.js` | Runs the final trial and writes `handover-trial-evidence.txt`; exits non-zero if any check fails |
| First-pass transcript | `coding/handover-trial-first-pass.txt` | Captured first pass on draft v1.0: 3/18 guide checks, 14/14 route steps, 5/21 checks, 7 stuck points, 0 matches |
| Final transcript | `coding/handover-trial-evidence.txt` | Captured re-test on v1.1: 18/18 guide checks, 14/14 route steps, 21/21 checks, 0 matches |
| Screenshot capture script | `coding/capture-handover-screenshots.js` | Drives both consoles and the dashboard in Chrome; writes `docs/screenshots/subtask-4/` and the capture log |
| Screenshots | `docs/screenshots/subtask-4/01–05` and `README.md` | Real Chrome captures for the guide steps |
| Screenshot log | `coding/handover-screenshot-log.json` | Capture metadata for the 5 screenshots |
| Automated tests | `coding/handover-trial.test.js` | Checks the guide, first pass, findings, final trial, completed human walkthrough record, report and artifact scans |
| Human teammate walkthrough record | Section 8 of this trial record | Completed walkthrough by Omkar (Task 4 tester), 24 December 2026: both routes followed, owner / column-change / credential-safety instructions confirmed, no blocking stuck points |
| Full report | `docs/Hexaverse_Milestone_2_Task_5_Subtask_4.md` / `.docx` | Complete narrative, traceability and rubric alignment |

**Commands (from `M2/TASK_5/Task-5-Testing-and-Handover/coding`, or the repository clone's `Milestone-2/Task-5-Testing-and-Handover/coding`):**

```bash
npm run evidence:handover    # writes handover-trial-evidence.txt (final v1.1; 21/21)
npm run screenshots:handover # writes docs/screenshots/subtask-4 and handover-screenshot-log.json
npm run test:handover        # automated tests for Subtask 4
npm run verify:handover      # evidence, tests and screenshots in one command
```

To see the first-pass result without rewriting the retained transcript:

```bash
node handover-trial.js --first-pass
```

This prints `Guide answer checks: 3/18 passed.`, `Route trial steps: 14/14 passed.`, `Result: 5/21 checks passed.` and exits non-zero (1) because the draft fails the answer checks; that non-zero exit is intentional. The retained captured transcript is `coding/handover-trial-first-pass.txt`. Do not overwrite it with a later run unless you intentionally want a new timestamps capture.

---

## 4. First pass on draft v1.0 — what happened

**Trial under test:** `coding/fixtures/handover-guide-v1.0-draft.md` (draft v1.0).

**Captured transcript:** `coding/handover-trial-first-pass.txt`.
**Started:** `2026-12-24T15:35:45.587Z` · **Finished:** `2026-12-24T15:35:47.836Z`.

| First-pass measure | Result |
|---|---|
| Guide answer checks (H-01 to H-18) | **3/18 passed** — H-12, H-16 and H-17 passed; H-01 to H-11, H-13, H-14, H-15 and H-18 failed |
| Route trial steps (HT-A1 to HT-A6, HT-B1 to HT-B8) | **14/14 passed** |
| Stuck points recorded | **7** (T-01 to T-07) |
| Overall checks passed | **5/21** — HT-EV-19 passed, HT-EV-20 failed, HT-EV-21 passed |
| Secrets/personal data matches | **0** |

### 4.1 What the draft got right

- The draft had the correct commands and endpoints for both routes, so the independent runner executed all 14 route steps successfully: Task 2 health, first refresh (30 inserted), repeat refresh (30 updated), invalid date rejection, run history and stored synthetic labels; Task 3 health, sample download, valid upload (`MIMP-0001`, 5 rows), stored records, dashboard (`39.82%`, `MATCH`, `MANUALLY_REFRESHED`, `NOT_CONNECTED`), repeat upload (`MIMP-0002`, 5 updated), changed-column rejection and history.
- The draft named the exact sample/live labels (`SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`, `SIMULATED`, `NOT_CONNECTED`), the 39.82% demonstration figure as sample only, and the `MIMP-0001` result (checks H-12, H-16, H-17 passed).
- The draft contained no credentials, connection strings, host:port values or personal data (`Matches found: 0`).

### 4.2 Where the first-pass runner got stuck

The runner recorded 7 grouped stuck points where a first-time teammate could not find a required answer in the draft:

| ID | Area | Failed checks | Short stuck point | Why it matters |
|---|---|---|---|---|
| T-01 | Who to ask (owner names and escalation) | H-01, H-02, H-11 | Draft said only "report it to the owner"; no owner names, no approval contact, no credential-exposure first step | A teammate could not find who owns either route or who to tell when access or a secret is a problem |
| T-02 | How often to check each route | H-03, H-04 | Draft said only "check when needed"; no cadence and no distinction between sample-only now and live operation | A teammate could not tell how often a refresh or monthly upload should happen, or that nothing is scheduled |
| T-03 | Column-change steps and upload limits | H-05, H-06, H-07 | Draft said "use the template columns" without the eight column names, error codes, all-or-nothing rule, 100 KB safe limit or two size limits | A teammate facing a changed column could not compare headers or map error codes, and could misread the 422/413 boundary |
| T-04 | Failure report contents | H-08 | Draft said "write down the error message and code" without safe fields, run/batch IDs or forbidden values | A teammate might omit needed identifiers or paste `.env` or subscriber data into a report |
| T-05 | Credential storage, checks and exposure response | H-09, H-10 | Draft said keep credentials in `.env` without `.env.example`, local credentials file, safe status/scan commands or revoke-and-rotate steps | A teammate could not tell where local database details come from, how to check safely, or what to do first on exposure |
| T-06 | Sample/live labels, in-memory reset, open limits | H-13, H-14 | Draft did not warn that the Task 3 store is in memory and resets on restart, and did not list I-05 to I-10 | A teammate could lose uploaded rows after a restart or claim an open limitation works |
| T-07 | Plain-language quick reference and glossary | H-15, H-18 | Draft had no quick reference, printable checklist, glossary or clearly named answer sections | A non-programmer had to read the whole draft to find basic answers |

---

## 5. Stuck points recorded and revisions made

Each first-pass stuck point was revised in the guide (`docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md`). The revision column matches the `TRIAL_FINDINGS` record in `coding/handover-trial.js` and the re-check in `coding/handover-trial-evidence.txt`.

### T-01 — Who to ask (owner names and escalation)

- **Stuck point:** draft v1.0 said "report it to the owner" but did not name the Task 2 or Task 3 owner, did not say who approves live CWS access, and did not say who to tell first if a credential is exposed.
- **Impact:** a first-time teammate could not find the owner for either route or the safe escalation path when a failure or credential incident happened.
- **Revision:** the guide now names the Task 2 owner (Omkar), the Task 3 owner (CHIRANTH P), the Task 5 handover owner (M Netravathi), the repository maintainer, the mentor / programme staff and CWS account owner route, and the CWS Media contact for process questions; it adds a full contact table and the credential-exposure first step throughout (Sections 3, 8.4 and 9.4).
- **Re-test:** H-01, H-02, H-11 — PASS.

### T-02 — How often to check each route

- **Stuck point:** draft v1.0 said only "check when needed" and did not give a recommended cadence for either route or distinguish the current sample-only prototype from future live operation.
- **Impact:** a teammate could not tell how often an automatic refresh or a monthly manual upload should happen, or that nothing is scheduled today.
- **Revision:** the guide now has a cadence table (Section 4): automatic refresh is on demand now and once per day after live GA4 approval; manual upload is on demand now and once a month after the month ends with an approved export; both are manual-only and no scheduler exists (I-09).
- **Re-test:** H-03, H-04 — PASS.

### T-03 — Column-change steps and upload limits

- **Stuck point:** draft v1.0 said to "use the template columns" and rename the changed column, but did not list the eight required column names, the exact error codes, the all-or-nothing rule, the 100 KB safe upload limit, or the two size limits.
- **Impact:** a teammate facing a changed, missing, unexpected or personal-data column could not compare the header row to the template or know which error code means what, and could upload a CSV between 100 KB and 256 KiB and get an unexpected 422 instead of a 413.
- **Revision:** the guide now has the exact eight-column table, a before-upload checklist, a plain-language step-by-step for changed/missing/unexpected/personal-data columns, an error-label table with `Fix:` hint wording, the all-or-nothing rule, the changed-column fixture exercise, and the 102400-byte (100 KB) safe file limit plus the 262144-byte request limit (I-04) (Sections 6.5, 6.6 and 7).
- **Re-test:** H-05, H-06, H-07 — PASS.

### T-04 — Failure report contents

- **Stuck point:** draft v1.0 said "write down the error message and code" but did not list the safe fields to include, the run or batch identifiers, or the forbidden secret/personal values.
- **Impact:** a teammate would not know what to copy into a failure report or might paste `.env` contents, a connection string, or subscriber data into a message.
- **Revision:** the guide now has a safe failure report checklist (route, UTC timestamp, HTTP status, `error.code`, `error.message`, `error.details`, Fix hint, `refreshRunId` or `MIMP-` batch ID, labels, steps tried, file/column names only), a never-include list and a copyable message template with placeholders only (Section 8).
- **Re-test:** H-08 — PASS.

### T-05 — Credential storage, checks and exposure response

- **Stuck point:** draft v1.0 said "keep credentials in .env and do not share them" but did not name `.env.example`, the gitignored `.local-postgres/credentials.json`, the secret scan, the rotation steps, or what to do after exposure.
- **Impact:** a teammate could not tell where a local connection string comes from, how to check credential status without printing values, or what to do first if a secret leaks.
- **Revision:** the guide now has an approved storage table, the copy `.env.example` to `.env` setup, the gitignored local credentials file, `npm run credentials:status` and `npm run secrets:check`, the do/do-not list, the never-share list, and the revoke-and-rotate incident steps (Section 9).
- **Re-test:** H-09, H-10 — PASS.

### T-06 — Sample/live labels, in-memory reset and open limits

- **Stuck point:** draft v1.0 said the prototype uses sample data but did not name the exact labels, the 39.82% demonstration figure, the in-memory reset after a Task 3 restart, or the open issues I-05 to I-10.
- **Impact:** a teammate could mistake sample data for real CWS data, lose uploaded rows after a restart without knowing to upload the sample again, or report an open limitation as working.
- **Revision:** the guide now has the label and status table (`SYNTHETIC DATASET.`, `PENDING_AUTHORIZATION`, `SIMULATED`, `NOT_CONNECTED`, 39.82% sample only), the restart warning with "upload the sample again" (I-05) and a what-still-needs-testing section covering I-05 to I-10 (Sections 2, 6.4 and 10).
- **Re-test:** H-12, H-13, H-14 — PASS.

### T-07 — Plain-language quick reference and glossary

- **Stuck point:** draft v1.0 had no quick reference, printable checklist or glossary, so a non-programmer teammate had to read the whole guide to find the owner, cadence, column-change and credential-safety answers.
- **Impact:** answers existed in prose only and were slow to locate during a review or failure.
- **Revision:** the guide now has a one-page quick reference, a printable handover checklist, a glossary, clear section titles and a version history (Sections 11–15).
- **Re-test:** H-15, H-16, H-17, H-18 — PASS.

---

## 6. Second pass on revised v1.1 — actual results

**Guide under test:** `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` (v1.1).
**Captured transcript:** `coding/handover-trial-evidence.txt`.
**Started:** `2026-12-24T15:45:36.480Z` · **Finished:** `2026-12-24T15:45:38.652Z`.

| Second-pass measure | Result |
|---|---|
| Guide answer checks (H-01 to H-18) | **18/18 passed** |
| Route trial steps (HT-A1 to HT-A6, HT-B1 to HT-B8) | **14/14 passed** |
| First-pass findings re-checked (T-01 to T-07) | **7/7 resolved** — every mapped check PASS |
| Overall checks passed | **21/21** — HT-EV-19, HT-EV-20, HT-EV-21 all PASS |
| Secrets/personal data matches | **0** |

### 6.1 Guide answer checks — all 18 passed

| Check | What the guide must let the teammate find | Result |
|---|---|---|
| H-01 | Names the Task 2 automatic refresh owner (Omkar) | PASS |
| H-02 | Names the Task 3 manual upload owner (CHIRANTH P) | PASS |
| H-03 | States how often to check automatic refresh (on demand now; once per day after live GA4 approval) | PASS |
| H-04 | States how often to check manual upload (on demand now; once a month after the month ends) | PASS |
| H-05 | Lists all eight required upload columns | PASS |
| H-06 | Explains changed/missing/unexpected/personal-data columns with error codes, Fix hints, all-or-nothing rule and fixture exercise | PASS |
| H-07 | States both upload size limits (100 KB safe file limit, 256 KiB request limit) and `FILE_TOO_LARGE` / 413 | PASS |
| H-08 | Explains how to report a failure with safe details and what never to include | PASS |
| H-09 | Explains approved credential storage (gitignored `.env`, `.env.example`, local credentials file, not committed) | PASS |
| H-10 | Explains credential checks, secret scan, revoke-and-rotate and immediate escalation | PASS |
| H-11 | Names escalation routes (mentor, programme staff, CWS Media contact, repository maintainer, credential exposure) | PASS |
| H-12 | Shows exact sample/live labels and the 39.82% demonstration figure as sample only | PASS |
| H-13 | Warns that the Task 3 store is in-memory and resets on restart (I-05) | PASS |
| H-14 | Lists what still needs testing with open issues I-05 to I-10 | PASS |
| H-15 | Includes a quick reference, printable checklist and glossary | PASS |
| H-16 | Documents automatic refresh route commands and expected 30 inserted / 30 updated results | PASS |
| H-17 | Documents manual upload console, sample upload, dashboard and `MIMP-0001` result | PASS |
| H-18 | Uses plain-language sections for read-first, ownership, cadence, columns, failures and credentials | PASS |

### 6.2 Findings re-checked

| Finding | Area | Checks re-checked | Result |
|---|---|---|---|
| T-01 | Who to ask (owner names and escalation) | H-01, H-02, H-11 | PASS |
| T-02 | How often to check each route | H-03, H-04 | PASS |
| T-03 | Column-change steps and upload limits | H-05, H-06, H-07 | PASS |
| T-04 | Failure report contents | H-08 | PASS |
| T-05 | Credential storage, checks and exposure response | H-09, H-10 | PASS |
| T-06 | Sample/live labels, in-memory reset and open limits | H-12, H-13, H-14 | PASS |
| T-07 | Plain-language quick reference and glossary | H-15, H-16, H-17, H-18 | PASS |

### 6.3 Route A trial steps — Task 2 automatic refresh (6/6)

All steps ran against the real Task 2 Express app with a throwaway local PostgreSQL 18 cluster and the bundled synthetic GA4-style dataset. Each step used only the sample data; no live GA4 call or credential was used.

| Step | Action in the guide | Actual result | Result |
|---|---|---|---|
| HT-A1 | `GET /api/health` | HTTP 200; status `ok`; database `up`; `SYNTHETIC DATASET.`; `PENDING_AUTHORIZATION` | PASS |
| HT-A2 | `POST /api/refresh/website-sessions` body `{}` (first refresh) | HTTP 200; `SUCCESS`; received 30, inserted 30, updated 0, total stored 30; `refreshRunId` 1; labels kept | PASS |
| HT-A3 | Same `POST` again | HTTP 200; `SUCCESS`; received 30, inserted 0, updated 30, total stored 30; `refreshRunId` 2 | PASS |
| HT-A4 | `POST` invalid date `2026-02-30` | HTTP 422; `VALIDATION_FAILED`; detail field `reportingDate`; stored rows 30 | PASS |
| HT-A5 | `GET /api/refresh/runs?limit=5` | HTTP 200; count 3; 2 SUCCESS; 1 FAILED | PASS |
| HT-A6 | `GET /api/website-sessions?limit=3` | HTTP 200; count 3; rows 3; labels `SYNTHETIC DATASET.` / `SYNTHETIC` | PASS |

### 6.4 Route B trial steps — Task 3 manual upload (8/8)

All steps ran against the real Task 3 server with a fresh in-memory store and the bundled SIMULATED sample plus the changed-column fixture. No live Flodesk connection or credential was used.

| Step | Action in the guide | Actual result | Result |
|---|---|---|---|
| HT-B1 | `GET /api/health` | HTTP 200; `OK`; `MANUAL`; `MANUAL_UPLOAD`; `NOT_CONNECTED`; stored records 0 | PASS |
| HT-B2 | `GET /api/samples/flodesk-email-open-rate` | HTTP 200; exact eight-column header; 5 rows; 5 labelled `SIMULATED` | PASS |
| HT-B3 | Upload SIMULATED sample | HTTP 200; `SUCCESS`; `MIMP-0001`; reporting period `2026-11`; `SIMULATED`; `NOT_CONNECTED`; received 5, inserted 5, updated 0, stored 5 | PASS |
| HT-B4 | `GET .../records?reportingPeriod=2026-11` | HTTP 200; count 5; rows 5; MANUAL (`true`) / `SIMULATED` / `MIMP-0001` | PASS |
| HT-B5 | `GET /api/dashboard/email-open-rate?reportingPeriod=2026-11` | HTTP 200; `OK`; `hasData` true; `39.82%`; `MATCH`; `MANUALLY_REFRESHED`; `autoRefreshEnabled` false; `SIMULATED`; `NOT_CONNECTED`; last batch `MIMP-0001` | PASS |
| HT-B6 | Upload same sample again | HTTP 200; `SUCCESS`; `MIMP-0002`; inserted 0, updated 5, stored 5 | PASS |
| HT-B7 | Upload `changed-column-open-rate.csv` | HTTP 422; `FAILED`; `VALIDATION_FAILED`; details `UNEXPECTED_COLUMN`, `MISSING_COLUMN`; all details have Fix hints; reporting period `2026-11`; `SIMULATED`; batch `MIMP-0003` `FAILED`; stored records 5 | PASS |
| HT-B8 | `GET /api/manual-imports?limit=10` | HTTP 200; count 3; 2 SUCCESS; 1 FAILED; stored records 5 | PASS |

### 6.5 Overall checks

| Check | Result |
|---|---|
| HT-EV-19 — All 14 documented route trial steps passed (6 Task 2 + 8 Task 3) | PASS |
| HT-EV-20 — All 7 first-pass stuck points are recorded, revised, and resolved by passing guide checks (H-01 to H-18) | PASS |
| HT-EV-21 — Complete trial record contains 0 credentials, connection strings, or personal values | PASS |

**Final transcript result:** `Result: 21/21 checks passed.` (`coding/handover-trial-evidence.txt`, v1.1).

---

## 7. Answer lookup for the done-when condition

This table shows where a teammate can find each required answer in the final guide, which trial checks prove it is present, and which screenshots show the route working.

| Done-when answer | Where in the guide | Trial checks | Screenshot / evidence |
|---|---|---|---|
| Who owns the automatic refresh route? | Section 3, "Automatic refresh route (Task 2)" row — Task 2 owner, Omkar (Hexaverse project team); Section 11 Quick reference | H-01, H-11 | `handover-trial-evidence.txt` H-01 PASS |
| Who owns the manual upload route? | Section 3, "Manual upload route (Task 3)" row — Task 3 owner, CHIRANTH P; Section 11 Quick reference | H-02, H-11 | `handover-trial-evidence.txt` H-02 PASS |
| How often to check each route? | Section 4 cadence table (on demand now; once per day after live GA4 approval; once a month after the month ends with an approved export; no scheduler I-09) | H-03, H-04 | `handover-trial-evidence.txt` H-03/H-04 PASS |
| What to do when columns change? | Section 7: eight-column template, step-by-step, error labels with `Fix:` hints, all-or-nothing rule, changed-column fixture exercise, size limits (I-04) | H-05, H-06, H-07 | Screenshots 04; `handover-trial-evidence.txt` HT-B7 PASS |
| How to report a failure? | Section 8: steps, safe details, never-include list, who to tell, copyable template | H-08 | `handover-trial-evidence.txt` H-08 PASS |
| How to store and use credentials safely without sharing? | Section 9: approved storage, do/do-not rules, safe checks, revoke-and-rotate exposure steps; Section 3 and 8.4 escalation | H-09, H-10, H-11 | `handover-trial-evidence.txt` H-09/H-10/H-11 PASS |
| How to run or simulate the automatic refresh route? | Section 5: setup, health, first refresh, repeat refresh, failure paths; Section 12 checklist | H-16; HT-A1 to HT-A6 | Screenshots 01–02; `handover-trial-evidence.txt` HT-A1–A6 PASS |
| How to run or simulate the manual upload route? | Section 6: start console/dashboard, sample, upload, repeat, changed-column exercise, limits, restart warning; Section 12 checklist | H-17; HT-B1 to HT-B8 | Screenshots 03–05; `handover-trial-evidence.txt` HT-B1–B8 PASS |
| What is live and what is sample only? | Sections 2, 6.4 and 10; label table and open issues I-05 to I-10 | H-12, H-13, H-14 | Screenshots 01–05 banners and labels |
| Plain-language access to answers | Sections 1, 11, 12, 13 (read-first, quick reference, checklist, glossary) | H-15, H-18 | `handover-trial-evidence.txt` H-15/H-18 PASS |

**Human walkthrough confirmation (Omkar, Task 4 tester, 24 December 2026):** Omkar confirmed the **owner** answers (Task 2 owner Omkar; Task 3 owner CHIRANTH P), the **column-change steps** in Section 7 and the **credential-safety instructions** in Section 9, and followed **both routes** (Sections 5 and 6) with sample data and no blocking stuck points (Section 8). The other rows in this table are verified by the scripted checks H-01 to H-18 and HT-A1 to HT-B8.

---

## 8. Human teammate walkthrough record (completed)

**Status: completed.** A teammate who did not write this guide, **Omkar (Task 4 tester)**, followed the final guide (v1.1) on both routes using sample data on **24 December 2026**. He confirmed that the owner, column-change steps and credential-safety instructions are findable and reported **no blocking stuck points**. No further guide revision was required after this human walkthrough.

Only the confirmations reported by the teammate are recorded below. Clock times, machine details and other feedback that were not reported are marked **Not recorded**. The guide text was not changed after the walkthrough.

| Field | Teammate entry |
|---|---|
| Teammate name | Omkar |
| Role / team | Tester — Task 4 tester (Hexaverse project team) |
| I did not write this guide | [x] Confirmed — Omkar did not write the Task 5 handover guide |
| Guide version tested | v1.1 (`docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md`) |
| Date (UTC) | 24 December 2026 |
| Routes followed | [x] Route A — automatic refresh (Section 5) · [x] Route B — manual upload (Section 6), both with sample data |
| Data used | Sample only — synthetic GA4-style dataset and SIMULATED Flodesk sample |
| Machine and environment (OS, browser, Node version) | Not recorded |
| Start time (UTC) / Finish time (UTC) | Not recorded |
| Help needed from the guide writer? | [x] No — no blocking help needed reported |

### 8.1 Answer-finding confirmations

- [x] Found the Task 2 automatic refresh owner (Section 3 / Quick reference) — confirmed name: **Omkar (Hexaverse project team)**
- [x] Found the Task 3 manual upload owner (Section 3 / Quick reference) — confirmed name: **CHIRANTH P**
- [x] Found what to do when columns change, including the eight columns and Fix hints (Section 7) — [x] Yes [ ] No
- [x] Found how to store and use credentials safely and what to do on exposure (Section 9) — [x] Yes [ ] No

The remaining guide answers (cadence, failure reporting, labels, restart warning, open limits and quick reference) are verified by the scripted checks H-03, H-04, H-08, H-12 to H-18 and were not separately re-reported in the human walkthrough.

### 8.2 Route walkthrough confirmation

| Route | Guide section | Human teammate confirmation | Blocking stuck points |
|---|---|---|---|
| Route A — automatic refresh (Task 2) | Section 5 | [x] Followed with sample data; owner and credential-safety instructions found | None reported |
| Route B — manual upload (Task 3) | Sections 6 and 7 | [x] Followed with sample data; owner, column-change steps and credential-safety instructions found | None reported |

### 8.3 Human walkthrough findings

| ID | Area | Finding | Outcome / guide change |
|---|---|---|---|
| HW-01 | Owner and escalation | Confirmed the Task 2 owner (Omkar) and Task 3 owner (CHIRANTH P) are findable in guide Section 3 / Quick reference | Confirmed — no guide change |
| HW-02 | Column-change steps | Confirmed the column-change steps, eight-column template and Fix hints in Section 7 are findable | Confirmed — no guide change |
| HW-03 | Credential safety | Confirmed the safe credential storage, checks and exposure instructions in Section 9 are findable | Confirmed — no guide change |
| HW-04 | Both routes and stuck points | Followed both routes with sample data; reported no blocking stuck points | No further guide revision required; v1.1 remains final |

The earlier revision from v1.0 to v1.1 came from the scripted first-pass stuck points T-01 to T-07 (Section 5). The human walkthrough was conducted on v1.1 and raised no blocking stuck point, so there was no post-walkthrough revision.

### 8.4 Stuck points reported by the teammate

| # | Where in the guide (section/step) | What was unclear or slow | What would have helped | Time lost (minutes) |
|---|---|---|---|---|
| None reported | — | No blocking stuck points reported during the human walkthrough | — | Not recorded |

### 8.5 Confirmation record

Omkar followed the final handover guide without relying on the person who wrote it, used sample data only, and did not share any credential, secret or personal value. The confirmations above are the teammate's reported findings, recorded for the Task 5 Subtask 4 project file.

| Teammate | Role | Walkthrough result | Date (UTC) |
|---|---|---|---|
| Omkar | Task 4 tester | Confirmed — no blocking stuck points | 24 December 2026 |

---

## 9. Boundaries, limitations and what is not claimed

- **Human teammate walkthrough:** completed by **Omkar (Task 4 tester)** on **24 December 2026** using guide v1.1. He followed both routes with sample data, confirmed the owner, column-change steps and credential-safety instructions, and reported no blocking stuck points. The recorded scripted trial remains disclosed separately as scripted; the human walkthrough records only what Omkar confirmed and does not claim live access, measured reading time, machine details or clock times.
- **Live GA4 refresh (I-07):** not approved, not configured, not tested; every response is `PENDING_AUTHORIZATION` and uses the synthetic dataset. Do not claim live GA4 refresh works.
- **Live Flodesk and approved `MANUAL_EXPORT` upload (I-06):** not connected; no approved real export or `MANUAL_EXPORT` upload was used. The validator rejects `MANUAL_EXPORT` without `--allow-manual-export` and written CWS approval. Do not claim live manual upload works.
- **In-memory Task 3 store (I-05):** rows and history reset on server restart; no persistence is implemented or claimed. The guide tells the teammate to keep the server running or upload the sample again.
- **No scheduler (I-09):** both routes are manual-only; the recommended cadence after live access is a recommendation, not a configured schedule.
- **No authentication or rate limiting (I-08):** both routes are local loopback prototypes; never expose them publicly as-is.
- **Post-restart database retry (I-10):** the 503 failure path was verified in earlier Task 5 tests, but the restart-and-retry half has not been observed in a recorded run. The guide states this and gives a safe test.
- **Trial scope:** the scripted trial checks whether the guide contains the required answers (`H-01` to `H-18`) and whether the documented route steps execute on the real code with sample data (`HT-A1` to `HT-B8`). The human walkthrough confirms that the teammate could find the required answers and follow both routes. Neither measures reading time, personal preference, cross-browser or concurrent use; clock time and machine environment were not recorded for the human walkthrough.
- **Screenshots:** screenshots were captured against the final v1.1 guide state with sample data only. Draft v1.0 is evidenced by the retained first-pass transcript, not by separate draft screenshots.
- **Metric assumption:** the 39.82% Email Open Rate is a demonstration weighted figure and is sample only; the official monthly method is pending CWS confirmation (Assumption A-04). 39.00% is the simple average shown for comparison.
- **Secrets and personal data:** 0 matches in both transcripts and 0 matches in `handover-screenshot-log.json`; screenshots were checked for the synthetic personal-data fixture value and do not include any credential, connection string or personal value.

---

## 10. References

- `docs/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide.md` / `.docx` — final handover guide v1.1.
- `coding/fixtures/handover-guide-v1.0-draft.md` — first-pass draft guide v1.0.
- `coding/handover-trial.js` — scripted independent trial runner.
- `coding/handover-trial-first-pass.txt` — first-pass captured transcript.
- `coding/handover-trial-evidence.txt` — post-revision re-test captured transcript.
- Section 8 of this record — completed human teammate walkthrough by Omkar (Task 4 tester), 24 December 2026, with findings HW-01 to HW-04.
- `docs/screenshots/subtask-4/` and `coding/handover-screenshot-log.json` — Chrome screenshots and log.
- `docs/Hexaverse_Milestone_2_Task_5_Subtask_4.md` — full Subtask 4 report.
- `docs/Hexaverse_Milestone_2_Task_5_Subtask_3_Issue_Log.md` — issue log with I-01 to I-10.
- `docs/Hexaverse_Milestone_2_Task_5_Subtask_1.md` and `..._Subtask_2.md` — route test records.
- Task 2 folder `README.md` and `docs/secure-configuration.md` — Task 2 setup, credential controls and exposure steps.
- Task 3 folder `README.md` and `docs/Hexaverse_Milestone_2_Task_3_Subtask_4.md` — manual upload console, limits and assumptions.
- Task 4 `TEAMMATE_WALKTHROUGH.md` — example teammate walkthrough record format.
