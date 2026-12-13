# Subtask 2 — Secure Configuration

**Project:** Hexaverse — CWS Communications Analytics Dashboard
**Task:** Milestone 2, Task 2 — Automatic Source Refresh
**Date:** 2026-12-13

> **SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.**
> This task uses no CWS credential, Google OAuth token, API key, or service-account file.

---

## 1. What was set up

| Control | File / location | Status |
|---|---|---|
| Environment template with placeholders only | `.env.example` | Committed-ready |
| Real local values excluded from git | `.env` | Ignored, not tracked |
| Dependency folders excluded | `.gitignore` | `node_modules/` ignored |
| Local database folders excluded | `.gitignore` | `.local-postgres/` ignored |
| Configuration validation | `backend/src/config/env.js` | Required values checked at startup |
| Log redaction | `backend/src/utils/logger.js` | Sensitive keys redacted |
| Credentials absent from code | repository scan | No real secret found |
| GA4 variables | `.env.example` | Present but blank; not read by Task 2 code |

The synthetic workflow runs with **no GA4 credentials at all**. Only a PostgreSQL connection string is required.

---

## 2. Environment variables

| Variable | Required | Default | Secret? | Purpose |
|---|---|---|---|---|
| `PORT` | No | `4000` | No | Express HTTP port |
| `NODE_ENV` | No | `development` | No | Runtime label |
| `DATABASE_URL` | **Yes** | — | **Yes** | PostgreSQL connection string |
| `PGSSL` | No | `false` | No | Use SSL for a managed database |
| `PG_CONNECTION_TIMEOUT_MS` | No | `5000` | No | Connection timeout |
| `SYNTHETIC_REFRESH_DAYS` | No | `30` | No | Default generated days when no records are supplied |
| `GA4_PROPERTY_ID` | No | blank | Yes (future) | Reserved for authorized integration |
| `GA4_CLIENT_ID` | No | blank | Yes (future) | Reserved for authorized OAuth |
| `GA4_CLIENT_SECRET` | No | blank | **Yes (future)** | Reserved for authorized OAuth |
| `GA4_REFRESH_TOKEN` | No | blank | **Yes (future)** | Reserved for authorized OAuth |

The four `GA4_*` variables are intentionally **blank** in `.env.example` and are **not read** by the current implementation. No fake key, token, property ID, or client was created.

`env.js` fails fast with a clear message if `DATABASE_URL` is missing or invalid. It never prints the connection string.

---

## 3. Rules followed

1. **No hardcoded credentials.** The application reads PostgreSQL configuration only from environment variables.
2. **No committed secrets.** `.env` is ignored; `.env.example` contains placeholders only.
3. **No invented credentials.** There are no placeholder GA4 tokens disguised as real values.
4. **Least privilege.** The future GA4 route is read-only (`analytics.readonly`). The database user should only need access to the `analytics` schema.
5. **Separate environments.** Development, test, and a future deployment should use different databases and different credentials.
6. **Logs stay safe.** The logger redacts keys named `password`, `databaseUrl`, `token`, `secret`, `authorization`, and `connectionString`. API errors are generic; they never return connection strings or credentials.
7. **Validation errors are safe.** A 503 response says the database is unavailable; it does not echo the host, user, or password.

---

## 4. Intended secret-storage approach

### Local development (current)

- Copy `.env.example` to `.env`.
- Keep `.env` on the developer machine only.
- Do not send `.env` through chat, email, screenshots, or commits.
- The local embedded PostgreSQL password (`local_dev_password`) in `scripts/start-local-postgres.js` is **local test infrastructure only**. It is not a CWS or production credential and the server listens on localhost.

### Future authorized deployment (not implemented in Task 2)

- Store `DATABASE_URL` and any future `GA4_*` values in the hosting platform's secret manager or encrypted environment settings.
- In CI, use encrypted repository/organisation secrets. Never print them in logs.
- Give the GA4 integration its own dedicated read-only identity.
- Do not place a service-account JSON file in the repository. If one is ever approved, store it as a secret and reference it through an environment variable or mounted secret.
- Rotate credentials after a pilot and whenever a team member with access leaves.
- Use separate database roles for migration (DDL) and runtime (DML), if the deployment supports it.

---

## 5. Verification performed

Commands were run from the cloned repository root on 2026-12-13, before the task folder was relocated to `ASIP/M2/TASK_2/`. The output is preserved as executed.

```text
$ git check-ignore -v "Milestone-2/Task-2-Automatic-Source/.env" \
                   "Milestone-2/Task-2-Automatic-Source/node_modules"
Milestone-2/Task-2-Automatic-Source/.gitignore:5:.env    Milestone-2/Task-2-Automatic-Source/.env
Milestone-2/Task-2-Automatic-Source/.gitignore:2:node_modules/    Milestone-2/Task-2-Automatic-Source/node_modules

$ git ls-files | grep -E "(^|/)\.env$"
No .env file is tracked
```

At that time, `git status --short` showed only the new `Milestone-2/` folder; the local `.env`, database folder, and `node_modules` were not listed. The folder's `.gitignore` still excludes them after relocation.

---

## 6. If a secret is ever exposed

1. Revoke/rotate it immediately at the provider.
2. Remove it from the working tree and from git history if it was committed.
3. Notify the team and CWS contact if CWS data or access could be affected.
4. Record what happened and the remediation in the project log.

No such incident occurred in Task 2.

---

## 7. Current limitations

- No production secret manager is configured; this is a local student project.
- The API endpoint is unauthenticated and intended for local development only. Authentication and rate limiting are future work.
- The GA4 credential variables are placeholders for a future approved integration. They are not tested against Google.
- A local `.env` exists on the development machine used for Task 2 and is excluded from git, as verified above.
