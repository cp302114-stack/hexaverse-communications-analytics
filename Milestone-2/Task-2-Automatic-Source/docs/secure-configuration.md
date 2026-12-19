# Subtask 2 — Secure Configuration and Credential Storage

**Project:** Hexaverse — CWS Communications Analytics Dashboard
**Task:** Milestone 2, Task 2 — Automatic Source Refresh
**Subtask:** Subtask 2 — Set Up Credentials Safely
**Date:** 2026-12-16

> No CWS credential, Google OAuth token, API key, or service-account file exists in this task.

---

## 1. Approved secret-storage method

The project stores credentials **only through environment variables**. Secret values are never written into source files, documentation, test fixtures, screenshots, logs, or shared submissions.

| Environment | Approved storage location | Notes |
|---|---|---|
| Local development | A gitignored `.env` file in the task folder, created from `.env.example` | `.env` is never committed or shared. Shell environment variables override `.env` values. |
| Local test runs | Random credentials generated at runtime inside the test process | No fixed test password exists in source code. |
| Local PostgreSQL helper | `.local-postgres/credentials.json`, gitignored | Generated on first run and never printed to the console. |
| Future deployment | Hosting platform secret manager or encrypted environment settings; CI encrypted secrets | Documented plan only; no production deployment exists in Task 2. |
| Future GA4 integration | Secret manager entries injected as `GA4_*` environment variables after written CWS authorization | Variables remain blank in `.env.example`; not read by the current code. |

The runtime entry point is `backend/src/config/env.js`. It loads the task folder's `.env` (if present), reads `process.env`, validates the required values, and registers configured secret values with the redaction layer. No credential value is returned by any API response or status output.

---

## 2. Credential inventory

| Variable | Required now | Secret? | Used by Task 2 | Current status |
|---|---|---|---|---|
| `DATABASE_URL` | **Yes** | **Yes** | Refresh workflow and database scripts | Read from environment / local `.env`; validated at startup |
| `PGSSL` | No | No | Database pool | Boolean flag only |
| `GA4_PROPERTY_ID` | No | Confidential config (future) | **No** | Blank in `.env.example`; pending CWS authorization |
| `GA4_CLIENT_ID` | No | Confidential config (future) | **No** | Blank in `.env.example`; pending CWS authorization |
| `GA4_CLIENT_SECRET` | No | **Yes (future)** | **No** | Blank in `.env.example`; no value created |
| `GA4_REFRESH_TOKEN` | No | **Yes (future)** | **No** | Blank in `.env.example`; no value created |

The synthetic workflow needs only `DATABASE_URL`. No GA4 credential was invented, generated, or requested. The four `GA4_*` entries are reserved placeholders for a future authorized integration.

---

## 3. How the refresh accesses its credentials

```text
Shell environment / local .env (gitignored)
        |
        v
backend/src/config/env.js  (dotenv loads .env; validates DATABASE_URL; rejects placeholders)
        |
        +--> registers secret values with backend/src/utils/redaction.js
        |
        v
backend/src/server.js / scripts  ->  createPool(config)
        |
        v
PostgreSQL connection -> refresh workflow (POST /api/refresh/website-sessions)
```

- `env.js` rejects a missing `DATABASE_URL`, placeholder values copied from `.env.example`, malformed URLs, and non-PostgreSQL protocols.
- `db.js` receives the validated connection string and never logs it. Its idle-client error handler strips connection details and the logger redacts any credential shapes.
- `logger.js` redacts sensitive key names **and** scrubs registered secret values, connection-string passwords, bearer/basic tokens, and `password=`/`token=` patterns from free-text messages and error messages.
- API error responses are generic: a database outage returns HTTP 503 with no host, user, password, or connection string.
- `npm run credentials:status` prints each variable's status (`CONFIGURED`, `MISSING`, `NOT SET`) and never prints a value.

---

## 4. Controls that keep credentials out of code and shared files

| Control | Implementation | Status |
|---|---|---|
| Local secrets excluded from git | `.gitignore` contains `.env`, `.env.*` (except `.env.example`), `.local-postgres/`, `node_modules/` | Verified |
| Safe template only | `.env.example` contains placeholder `DATABASE_URL` and blank `GA4_*` values | Verified |
| No hardcoded passwords | Local PostgreSQL password generated randomly and stored in `.local-postgres/credentials.json`; test and evidence databases use `crypto.randomBytes` per run | Implemented |
| Runtime redaction | `backend/src/utils/redaction.js` + `backend/src/utils/logger.js` | Implemented and tested |
| Safe configuration status | `scripts/credential-status.js` (`npm run credentials:status`) prints statuses only | Implemented |
| Automated secret scan | `scripts/verify-secret-hygiene.js` (`npm run secrets:check`) scans source, tests, docs, data, and evidence JSON; checks `.env` ignore/tracking and `.env.example` | Implemented and passing |
| Screenshots and logs | Captured UI shows only synthetic-data API responses; manifest log scanned; logger redacts secrets | Verified |
| No invented GA4 credentials | `GA4_*` entries remain blank; no property ID, client, or token exists | Verified |

---

## 5. Local setup

1. Copy the template: `cp .env.example .env` (on Windows, `copy .env.example .env`).
2. Open `.env` locally and set your own PostgreSQL connection string for `DATABASE_URL`. Keep every value in `.env` on your machine only.
3. Optional local database: run `npm run postgres:local`. It generates a random password on first run and saves connection details to `.local-postgres/credentials.json` (gitignored, never printed). Copy `DATABASE_URL` from that file into `.env`.
4. Run `npm run credentials:status` to confirm the required credential is available without displaying it.
5. Run `npm run db:init`, then `npm start`.
6. Run `npm run secrets:check` before sharing or submitting the project.

Never paste `.env` contents, connection strings, screenshots of `.env`, or tokens into chat, documents, or commits.

---

## 6. Verification performed

Full command transcripts are stored in `docs/subtask-2-evidence.txt`.

| Check | Command | Result |
|---|---|---|
| Secret hygiene scan | `npm run secrets:check` | PASS — 0 credential patterns in all scanned text files; `.env` ignored and untracked; `.env.example` contains placeholders only |
| Credential configuration unit tests | `npm run test:unit` | PASS — includes validation, status summaries, redaction, scanner tests |
| Full test suite | `npm test` | PASS — includes integration test that loads `DATABASE_URL` from environment configuration, runs a real refresh, and asserts the password/connection string never appears in API responses |
| Credential status output | `npm run credentials:status` | Status labels only; no value printed |
| Local `.env` handling | repository check | No `.env` is tracked in git; local `.env` content is excluded from scans and never read by the scanner |

---

## 7. Future authorized GA4 credentials

These steps apply only after CWS provides written authorization and an approved property:

1. Obtain the property ID, approved authorization method (OAuth consent or approved service account), and read-only access.
2. Store any `GA4_*` values in a secret manager or encrypted environment/CI secret store, never in `.env.example`, source code, or documentation.
3. Keep the GA4 adapter read-only (`analytics.readonly`). Do not request admin or write scopes.
4. Do not commit service-account JSON files; reference them through an approved secret mount or environment variable.
5. Rotate credentials after handover or whenever access changes.
6. Verify with a sample date range against the GA4 interface before setting `data_mode = 'LIVE'`.

---

## 8. If a secret is exposed

1. Revoke and rotate it at the provider immediately.
2. Remove it from the working tree and from git history if it was committed.
3. Notify the team and CWS contact if CWS data or access could be affected.
4. Record the incident and remediation in the project log and re-run `npm run secrets:check`.

No credential exposure incident has occurred in this task.

---

## 9. Current limitations

- No production secret manager is configured; this is a local student project.
- The API is unauthenticated and intended for local development only.
- GA4 credential variables are blank placeholders pending CWS authorization; no live Google API call exists.
- The local test database password is generated and stored in a gitignored file because embedded PostgreSQL requires one; it is local-only and not a CWS credential.
- PNG screenshots are verified as UI captures of API responses and listed in `screenshots/README.md`; the text-based manifest and all repository text files are machine-scanned.
