# Hexaverse

## Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)

### Milestone 2 — Task 2: Connect and Test One Automatic Source

# Set Up Credentials Safely

**Milestone 2 — Task 2 — Subtask 2**

**Automatic Source Refresh · Local Synthetic Test Setup · Environment-Based Secret Storage**

**Document control**

| Document control | Detail |
|---|---|
| Project | Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS) |
| Project team | Hexaverse, Atria Institute of Technology |
| Milestone / Task | Milestone 2, Task 2 — Connect and Test One Automatic Source |
| Subtask | Subtask 2 — Set Up Credentials Safely |
| Document version | 1.0 |
| Date | 16 December 2026 |
| Client | Centre for Wildlife Studies |
| Approved secret-storage method | Environment variables and a local gitignored `.env`; hosting/CI secret manager for future deployments |
| Required credential in this subtask | `DATABASE_URL` only (local PostgreSQL connection string for the synthetic refresh) |
| Live GA4 credentials | Not created — `GA4_*` variables remain blank while CWS authorization is pending |
| Verification | 37 tests passed, 0 failed; secret hygiene scan passed with 0 credential patterns |

> This report documents credential handling for the local synthetic-data refresh only. No CWS GA4 credential, Google OAuth token, API key, or service-account file exists in this repository. No credential value is printed in this report or its evidence.

---

## 1. Project Overview

The Hexaverse team at Atria Institute of Technology is building a Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS). The dashboard brings communication and fundraising data from supported platforms into one place and follows a layered pipeline:

```text
Data Sources → Data Retrieval → Validation → Standardization
             → PostgreSQL → Dashboard
```

Milestone 2, Task 2 connects one automatic source — **GA4 Website Sessions** — using a repeatable refresh workflow. Subtask 2 covers the credential layer for that workflow: how the refresh gets its required credential safely, and how credentials are kept out of source code, logs, screenshots, and shared submissions.

The synthetic refresh needs only one secret: the local PostgreSQL connection string stored in `DATABASE_URL`. The selected live source, GA4, cannot be connected yet because CWS authorization and a property ID are still pending. In line with the subtask rule not to invent or expose credentials, no Google credential was created. The four reserved `GA4_*` entries remain blank placeholders and are not used by the current code.

This report is limited to Subtask 2. The source selection and pending approval records are covered in the Subtask 1 report; the refresh implementation and its validation rules are covered in the implementation and test documentation.

### 1.1 Status terms used in this report

| Term | Meaning |
|---|---|
| Documented method | A secret-storage approach written in project documentation and applied by the implementation |
| Configured | The variable has a usable value supplied through the shell environment or a local gitignored `.env`; the value is never displayed |
| Verified | Behaviour observed by running the project tests, scanner, or status command locally |
| Runtime-generated | A random value created inside the process at run time and never hardcoded in a file |
| Pending authorization | Written CWS approval or access has not been granted; no credential is created while pending |
| Not used | Reserved configuration for a future authorized integration; ignored by the current refresh workflow |

### 1.2 Current status at a glance

| Item | Status |
|---|---|
| Approved secret-storage method | Documented and implemented: environment variables / gitignored `.env`; secret manager planned for hosting and CI |
| Refresh credential required now | `DATABASE_URL` — validated at startup and used only to open the PostgreSQL pool |
| Refresh access to credential | Verified — integration test loads the credential from environment configuration and runs a real refresh |
| Secrets in source code or shared files | None found — secret hygiene scan passed with 0 credential patterns |
| Secrets in logs or API responses | None — logger redaction implemented and tested; integration test asserts absence of the connection string and password |
| Secrets in screenshots | None — UI screenshots show synthetic API responses only; manifest and API log were scanned |
| GA4 credentials | Not created — `GA4_*` variables are blank and reported as `NOT SET` |
| Automated tests | 37 passed, 0 failed (26 unit tests and 11 integration tests) |
| Secret hygiene scan | PASS — 0 credential patterns in all scanned text files |

---

## 2. Subtask Objective and Scope

The objective of Subtask 2 is to make the refresh able to access its required credential without exposing any secret in source code, logs, screenshots, or shared submissions. This is achieved by:

1. Identifying the credential the refresh actually requires in this task.
2. Applying the project's approved secret-storage method: environment variables, with a local gitignored `.env` for development.
3. Loading and validating the credential in one configuration entry point.
4. Registering secret values with a runtime redaction layer used by the logger and error paths.
5. Removing hardcoded passwords from scripts, tests, and evidence tooling and generating them at run time instead.
6. Verifying `.env` exclusion, placeholder-only templates, and absence of credential patterns using an automated scanner.
7. Documenting the local test setup for the situation where CWS access is not yet available, without inventing or exposing credentials.
8. Recording genuine verification results in a separate evidence file.

### 2.1 Scope

| In scope | Out of scope |
|---|---|
| Credential inventory for the synthetic refresh | Live GA4 OAuth flow or property ID |
| Environment-based secret storage and gitignore rules | Provisioning a production secret manager |
| Credential loading, validation, and runtime redaction | Creating or requesting real CWS credentials |
| Local PostgreSQL test credential generated at run time | Adding API authentication or user accounts |
| Secret hygiene scan and automated verification | Changing source-selection decisions or approval status |
| Documenting the approved local test setup | Claiming CWS approval that has not been received |

---

## 3. Credential Requirements and Inventory

The synthetic refresh reads daily website-session records from a labelled local source and writes them to PostgreSQL. It does not call an external API, so no API key, OAuth client, or refresh token is needed for the workflow to run. The only secret required now is the database connection string.

### 3.1 Credential inventory

| Variable | Required now | Secret? | Used by refresh | Current status |
|---|---|---|---|---|
| `DATABASE_URL` | Yes | Yes | Yes — PostgreSQL connection pool | Configured from environment or local `.env`; validation and redaction implemented |
| `PGSSL` | No | No | Boolean flag for managed PostgreSQL | Optional; defaults to `false` |
| `GA4_PROPERTY_ID` | No | Confidential config | No | Blank placeholder; pending CWS authorization |
| `GA4_CLIENT_ID` | No | Confidential config | No | Blank placeholder; pending CWS authorization |
| `GA4_CLIENT_SECRET` | No | Yes | No | Blank placeholder; no value created |
| `GA4_REFRESH_TOKEN` | No | Yes | No | Blank placeholder; no value created |

`PORT`, `NODE_ENV`, `SYNTHETIC_REFRESH_DAYS`, and `PG_CONNECTION_TIMEOUT_MS` are ordinary non-secret application settings. They are validated alongside `DATABASE_URL` but are not credentials.

### 3.2 Why GA4 credentials were not created

Live GA4 access is still pending written authorization and an approved property ID. Creating a Google Cloud project, OAuth client, refresh token, or service-account key without that authorization would invent an access route and could create a security liability. The project therefore leaves all four `GA4_*` variables blank in `.env.example` and documents the future storage method in `docs/secure-configuration.md`. The current refresh never reads those variables and makes no live Google API call.

---

## 4. Approved Secret-Storage Method

The project stores credentials **only through environment variables**. Secret values are never written into source files, documentation, test fixtures, screenshots, logs, or shared submissions.

| Environment | Approved storage location | Key controls |
|---|---|---|
| Local development | Gitignored `.env` in the task folder, created from `.env.example` | `.env` is excluded by `.gitignore`; shell environment variables take precedence over `.env`; never committed, pasted, or screenshotted |
| Local test and evidence runs | Random password generated inside the process at run time | No fixed test password exists in source code; password lives only in memory for that run |
| Local PostgreSQL helper | `.local-postgres/credentials.json`, gitignored | Generated on first run with a random password; never printed to the console; the developer copies `DATABASE_URL` into their own `.env` |
| Future deployment | Hosting-platform secret manager or encrypted environment settings; CI encrypted secrets | Documented plan only; no hosted deployment exists in Task 2 |
| Future GA4 integration | Secret manager entries injected as `GA4_*` environment variables after written CWS authorization | Variables remain blank now; not read by the current code |

### 4.1 Safe template file

`.env.example` is the only environment file shared with the project. It contains explanatory comments, a placeholder connection string, non-secret defaults, and blank GA4 placeholders:

```text
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_HOST:5432/YOUR_DATABASE
PGSSL=false
GA4_PROPERTY_ID=
GA4_CLIENT_ID=
GA4_CLIENT_SECRET=
GA4_REFRESH_TOKEN=
```

The placeholder connection string is deliberately obvious and is rejected by the configuration loader if copied unchanged into `.env`. The four `GA4_*` lines are intentionally empty. The secret scanner checks that these expectations remain true.

### 4.2 Rules for handling local secrets

- Create `.env` locally from `.env.example`; never commit or share it.
- Never paste `.env` contents, connection strings, passwords, or tokens into chat, documents, screenshots, or commits.
- Do not reuse a CWS or personal password for the local database; let the helper or test runner generate a random one.
- Rotate or replace local credentials if a machine is shared, and rerun `npm run secrets:check` before submitting.

---

## 5. How the Refresh Accesses Its Credentials

Credential loading is centralised in `backend/src/config/env.js`. The module loads the task folder's `.env` if present (while allowing shell environment variables to override it), validates the required values, and registers secret values with the redaction layer. No credential value is returned by any API response or status output.

```text
Shell environment / local .env (gitignored)
        |
        v
backend/src/config/env.js
  dotenv loads .env; process.env takes precedence;
  validates DATABASE_URL; rejects placeholders and non-PostgreSQL URLs;
  registers secret values for redaction
        |
        +--> backend/src/utils/redaction.js
        |
        v
backend/src/server.js  ->  createPool(config)  ->  PostgreSQL
        |
        v
POST /api/refresh/website-sessions  (synthetic refresh workflow)
```

### 5.1 Configuration validation

| Check in `backend/src/config/env.js` | Behaviour when invalid |
|---|---|
| `DATABASE_URL` is present and non-blank | Throws a configuration error: `DATABASE_URL is not set` |
| Value is not a template placeholder | Rejects placeholder values copied from `.env.example` |
| Value is a valid URL with `postgres://` or `postgresql://` protocol | Rejects malformed strings and non-PostgreSQL protocols |
| `PORT` is an integer between 1 and 65535 | Throws a configuration error |
| `SYNTHETIC_REFRESH_DAYS` is an integer between 1 and 366 | Throws a configuration error |
| `PG_CONNECTION_TIMEOUT_MS` is an integer of at least 100 | Throws a configuration error |

On success, `loadConfig()` returns the validated settings and registers the connection string and its password (plus any configured `GA4_*` value) with the redaction module. The password is never logged.

### 5.2 Safe use in the database pool and API

- `backend/src/config/db.js` receives the validated connection string and passes it directly to the PostgreSQL pool. It never logs the connection string.
- The pool's idle-client error handler logs only an error code and message; the logger redacts credential shapes.
- API error responses are generic. A database outage returns HTTP 503 `DATABASE_UNAVAILABLE` with no host, user, password, or connection string.
- The startup log shows credential **status labels only** (`DATABASE_URL=CONFIGURED`, `GA4_*=NOT SET`), never values. The console header shows only data-mode and authorization status pills (`DATA MODE: SYNTHETIC`, `GA4 LIVE: PENDING AUTHORIZATION`) and contains no credential input.
- `npm run credentials:status` prints each variable's status (`CONFIGURED`, `MISSING`, `NOT SET`, `PLACEHOLDER`) and never prints a value.

### 5.3 What the integration test proves

The integration test `loads refresh credentials from environment configuration without exposing them in responses` runs against a real temporary PostgreSQL cluster:

1. It builds an environment object containing the cluster's runtime-generated `DATABASE_URL`.
2. It calls `loadConfig(env)` and creates the real application pool with `createPool(config)`.
3. It calls `GET /api/health` and confirms the database is `up`.
4. It calls `POST /api/refresh/website-sessions` with three records and confirms the refresh inserts them.
5. It serialises both responses and asserts that the connection string, the raw password, and the URL-decoded password do **not** appear.

This directly demonstrates the subtask completion condition: the refresh can access its required credential, yet no secret appears in its responses or logs.

---

## 6. Controls That Keep Credentials Out of Code and Shared Files

| Control | Implementation | Verified result |
|---|---|---|
| Local secrets excluded from git | `.gitignore` contains `.env`, `.env.*` (except `.env.example`), `.local-postgres/`, and `node_modules/` | `git check-ignore -v .env` matches `.gitignore`; `git ls-files -- .env` is empty |
| Safe template only | `.env.example` contains placeholder `DATABASE_URL` and blank `GA4_*` values | Scanner checks placeholders/blank values; PASS |
| No hardcoded passwords | Local PostgreSQL helper, test database helper, evidence runner, and the unreachable-database test generate random values at run time | Source scan finds no credential patterns; tests pass |
| Runtime secret redaction | `backend/src/utils/redaction.js` registers secret values and scrubs text; `backend/src/utils/logger.js` sanitises metadata and errors | Unit tests for redaction and logger sanitisation pass |
| Startup validation | `backend/src/config/env.js` rejects missing, placeholder, malformed, or non-PostgreSQL connection strings | Unit tests cover valid and invalid configurations |
| Status-only inspection | `scripts/credential-status.js` prints labels only | Observed `DATABASE_URL CONFIGURED` and `GA4_* NOT SET`; no value printed |
| Automated secret scan | `scripts/verify-secret-hygiene.js` scans source, tests, docs, data, and JSON evidence; verifies `.env` handling and `.env.example` | PASS — 0 credential patterns in all scanned text files |
| Logs and shared files | `screenshots/evidence-api-log.json` and all text documents are included in the scan; logger scrubs registered values | PASS — no credential patterns found |
| Screenshots | 11 UI screenshots show synthetic API responses; no `.env` or credential-entry screen is captured | Manifest and API log scanned; scanner reports only PNG UI captures are not machine-read |

### 6.1 Patterns detected by the scanner

`npm run secrets:check` fails if any scanned text file contains credential-shaped content. The scanner covers the repository's text file types (`.js`, `.json`, `.md`, `.txt`, `.html`, `.css`, `.sql`, `.example`, `.yml`, `.yaml`, `.gitignore`, `.env.example`) while deliberately skipping local `.env` files without reading their contents.

| Pattern ID | Detects |
|---|---|
| `google-api-key` | Google API key shapes beginning with `AIza` |
| `google-oauth-token` | Google OAuth access token shapes beginning with `ya29.` |
| `private-key-block` | PEM private-key block headers |
| `github-token` | GitHub personal access token shapes |
| `aws-access-key` | AWS access key ID shapes beginning with `AKIA` |
| `connection-string-with-password` | PostgreSQL URLs containing an embedded password (except documented placeholders or redaction markers) |
| `assigned-secret-literal` | Long literal values assigned to sensitive keys such as `DATABASE_URL`, `GA4_CLIENT_SECRET`, `GA4_REFRESH_TOKEN`, or `PGPASSWORD` |

The scanner also verifies three structural controls:

- `.gitignore` excludes `.env`.
- `git ls-files` reports no tracked file named `.env`.
- `.env.example` has blank `GA4_*` entries and a placeholder `DATABASE_URL`.

The local `.env` status is reported without reading or printing its contents.

### 6.2 Runtime redaction details

| Layer | What it removes or hides |
|---|---|
| Registered secret values | Exact registered secrets are replaced with `[redacted]`, longest first, including the full connection string and decoded/raw password |
| Connection-string pattern | Password inside any `postgres://` or `postgresql://` URL is replaced with `[redacted]`, keeping the URL shape recognisable |
| Authorization pattern | `Authorization: Bearer ...` and `Basic ...` values are replaced |
| Key/value pattern | `password=`, `token=`, `secret=`, `api_key=`, `authorization=`, `connection_string=` and similar assignments are scrubbed |
| Structured logger metadata | Sensitive keys such as `password`, `databaseUrl`, `token`, `secret`, `authorization`, `connectionString`, `clientSecret`, `refresh_token`, and `apiKey` become `[redacted]`; error messages are scrubbed too |

The API error test confirms that a failed database connection never returns the connection string, host, user, or password. The unreachable-database test uses a runtime-generated password and asserts it is absent from the serialised response.

---

## 7. Local Test Setup When CWS Access Is Not Available

CWS GA4 access is not yet available, so this subtask documents and verifies the approved local test setup instead of inventing live credentials. The setup uses the synthetic refresh and a local PostgreSQL database whose password is generated on the machine and kept outside version control.

### 7.1 Setup steps

| Step | Command or action | Expected result |
|---|---|---|
| 1 | Copy `.env.example` to `.env` in the task folder | Local gitignored `.env` exists; template remains unchanged |
| 2 | Optional local engine: `npm run postgres:local` | PostgreSQL 18 starts on `127.0.0.1:55432`; a random password is stored in gitignored `.local-postgres/credentials.json`, not printed |
| 3 | Copy the `DATABASE_URL` value from `.local-postgres/credentials.json` into your own `.env` | The connection string stays on the local machine only |
| 4 | Run `npm run credentials:status` | Shows `DATABASE_URL CONFIGURED` and `GA4_* NOT SET`; no value is displayed |
| 5 | Run `npm run db:init`, then `npm start` | Schema applied; server starts and logs credential status labels only |
| 6 | Trigger a refresh from the local console or `POST /api/refresh/website-sessions` | Synthetic refresh succeeds with `dataMode: SYNTHETIC` |
| 7 | Run `npm run secrets:check` before sharing the project | Secret hygiene scan passes with 0 credential patterns |

If the developer prefers their own PostgreSQL instance, Option A in `README.md` sets `DATABASE_URL` directly in the local `.env`. Either way, only the local `.env` and the gitignored `.local-postgres/credentials.json` hold the local password.

### 7.2 What the test setup proves and does not prove

| Proves | Does not prove |
|---|---|
| The refresh reads `DATABASE_URL` from environment configuration | That CWS has approved a live GA4 connection |
| Invalid, missing, or placeholder configuration is rejected at startup | That a GA4 property ID or OAuth client exists |
| The database pool connects and the refresh completes | That live GA4 credentials have been tested or stored in a production secret manager |
| API responses and logs do not expose the connection string or password | That the local API is ready for public deployment |

### 7.3 Future authorized GA4 credential handling

These steps apply only after CWS provides written authorization and an approved property:

1. Obtain the property ID, the approved authorization method, and read-only access.
2. Store any `GA4_*` values in a secret manager or encrypted environment/CI secret store — never in `.env.example`, source code, documentation, or screenshots.
3. Keep the adapter read-only (`analytics.readonly`); do not request admin or write scopes.
4. Do not commit service-account JSON files; reference them through an approved secret mount or environment variable.
5. Rotate credentials after handover or whenever access changes.
6. Reconcile a sample date range against the GA4 interface before setting `data_mode = 'LIVE'`.

---

## 8. Verification and Evidence

### 8.1 Requirement status

| Requirement | Status | Evidence |
|---|---|---|
| Approved secret-storage method used for the project | Verified | Environment variables / local gitignored `.env`; documented in `docs/secure-configuration.md` and `.env.example`; no hosted deployment exists yet |
| Refresh can access its required credential | Verified | Integration test loads `DATABASE_URL` via `loadConfig(env)` and runs a real refresh; 11/11 integration tests pass |
| No secret in source code | Verified | `npm run secrets:check` PASS — 0 credential patterns in all scanned text files |
| No secret in logs or API responses | Verified | Logger redaction unit tests pass; integration test asserts connection string and password absent from health and refresh responses |
| No secret in screenshots | Verified | 11 screenshots are UI captures of synthetic API responses; manifest and API log scanned; no `.env` screen exists |
| No secret in shared submissions | Verified | `.env` ignored and untracked; `.env.example` placeholders only; local credentials live in gitignored files |
| No invented or exposed GA4 credentials | Verified | `GA4_*` blank in `.env.example`; credential status reports `NOT SET`; no GA4 adapter call exists |
| Written CWS authorization | Pending external | Not granted; tracked separately as AR-01/PV-01 in Subtask 1 records |

### 8.2 Verified implementation results

| Check | Observed result |
|---|---|
| `npm run credentials:status` with a runtime-generated local database URL | `DATABASE_URL CONFIGURED`; all `GA4_* NOT SET`; `Configuration: READY`; no value printed |
| `npm run credentials:status` with no `DATABASE_URL` | `DATABASE_URL MISSING`; `Configuration: NOT READY`; exit code 1; no value printed |
| `npm run secrets:check` | PASS — 0 credential patterns in all scanned text files; `.env` excluded and untracked; `.env.example` placeholders only |
| `git check-ignore -v .env` | Matches `.gitignore:5:.env` |
| `git ls-files -- .env` | Empty — no `.env` tracked |
| `npm run test:unit` | 26 tests, 26 pass, 0 fail |
| `npm test` | 37 tests, 9 suites, 37 pass, 0 fail (about 11–13 seconds) |
| Integration test: credentials from environment configuration | Pass — health `up`, refresh inserted 3 records, responses exclude connection string, raw password, and decoded password |

The full command transcripts are stored verbatim in `docs/subtask-2-evidence.txt`.

### 8.3 Evidence register

| Artifact | Location | Contents |
|---|---|---|
| Subtask 2 evidence transcript | `docs/subtask-2-evidence.txt` | Captured outputs for credential status, secret scan, git ignore checks, unit tests, and full test suite |
| Secure configuration document | `docs/secure-configuration.md` | Storage method, inventory, credential flow, controls, local setup, future GA4 steps, incident response |
| Redaction utility | `backend/src/utils/redaction.js` | Secret registry and text scrubbing for URLs, authorization headers, key/value patterns, and registered values |
| Credential summary | `backend/src/config/credentials.js` | Status labels only: `CONFIGURED`, `MISSING`, `NOT SET`, `PLACEHOLDER` |
| Configuration loader | `backend/src/config/env.js` | `.env` loading, validation, placeholder rejection, secret registration |
| Safe logger | `backend/src/utils/logger.js` | Sensitive-key sanitisation and message scrubbing |
| Credential status command | `scripts/credential-status.js` | Prints statuses only, never values |
| Secret hygiene scanner | `scripts/verify-secret-hygiene.js` | Pattern scan plus `.gitignore`, tracked `.env`, and `.env.example` checks |
| Credential unit tests | `tests/unit/credentials.test.js` | Status summary, configuration validation, redaction, logger sanitisation, scanner behaviour |
| Refresh integration test | `tests/integration/refresh.int.test.js` | Real PostgreSQL refresh using env-loaded credentials with absence assertions |
| Test database helper | `tests/helpers/testDb.js` | Temporary cluster with runtime-generated random password |
| Local PostgreSQL helper | `scripts/start-local-postgres.js` | Random password in gitignored credentials file, never printed |
| Environment template | `.env.example` | Placeholder and blank values only |
| Screenshot manifest and API log | `screenshots/README.md`, `screenshots/evidence-api-log.json` | Describes 11 UI screenshots; API log is included in secret scan |
| Subtask 1 report | `docs/Hexaverse_Milestone_2_Task_2_Subtask_1.md` / `.docx` | Source selection, pending permission and approval status |

---

## 9. Current Limitations and Pending Items

- **No production secret manager is configured.** This is a local academic project. The hosting-platform secret manager is the documented plan for future deployment, not an existing configuration.
- **Live GA4 access remains pending.** No CWS property ID, OAuth client, refresh token, or service-account file exists. The `GA4_*` variables are blank and unused.
- **API authentication is not implemented.** The local API is intended for development on the developer's machine only and must not be exposed publicly as-is.
- **Local database credential exists on the developer's machine.** The local PostgreSQL helper stores its random password in gitignored `.local-postgres/credentials.json`; this is local test infrastructure, not a CWS credential, and is excluded from the submission. Removing the folder or changing `LOCAL_PG_PASSWORD` rotates it.
- **Screenshot scanning is limited to text artifacts.** PNG files are not OCR-scanned by the secret scanner; they are verified as UI captures of synthetic API responses and contain no `.env` or credential screen. The screenshot manifest and API response log are machine-scanned.
- **Pattern scanning is a control, not a proof.** `npm run secrets:check` catches common credential shapes and literal assignments; it complements manual review and does not replace a production secret manager.
- **Approval records remain pending.** Written approval of the synthetic route and permission confirmation are tracked separately in Subtask 1 records (AR-01 and PV-01). This subtask does not create or imply that approval.

---

## 10. Conclusion

Subtask 2 is complete for the synthetic refresh workflow. The refresh obtains its only required credential, `DATABASE_URL`, from environment configuration, validates it at startup, connects to PostgreSQL through the normal pool, and completes a real refresh. Secret values are registered with a runtime redaction layer, excluded from logs and API responses, and kept out of source code and shared files through gitignore rules, placeholder-only templates, runtime-generated test credentials, status-only inspection, and an automated secret hygiene scan.

Verification is genuine and reproducible: 37 tests pass, the secret scan reports 0 credential patterns in all scanned text files, `.env` is ignored and untracked, and the evidence file contains the raw command outputs without exposing any credential value. No GA4 credential was invented; live integration remains pending written CWS authorization, and the approved local test setup is documented for that period.

---

## 11. References

- Hexaverse, "Secure Configuration and Credential Storage," `docs/secure-configuration.md`, 2026.
- Hexaverse, "Subtask 2 Evidence — Secure Credential Configuration," `docs/subtask-2-evidence.txt`, 2026.
- Hexaverse, "Confirm the Approved Source and Access Route," `docs/Hexaverse_Milestone_2_Task_2_Subtask_1.md` and `.docx`, 2026.
- Hexaverse, "Source and Access Route Decision," `docs/source-access-decision.md`, 2026.
- Hexaverse, "Refresh Implementation," `docs/refresh-implementation.md`, 2026.
- Hexaverse, "Success and Failure Test Report," `docs/success-failure-test-report.md`, 2026.
- Hexaverse, "Synthetic Route Approval Record," `docs/synthetic-route-approval-record.md`, 2026 (approval pending).
- Hexaverse, "Permission Verification Record," `docs/permission-verification-record.md`, 2026 (confirmation pending).
- OWASP Cheat Sheet Series, "Secrets Management Cheat Sheet," https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- dotenv, "dotenv — npm," https://www.npmjs.com/package/dotenv
- node-postgres, "Connecting," https://node-postgres.com/features/connecting
