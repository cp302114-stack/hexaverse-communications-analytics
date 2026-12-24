# Hexaverse — CWS Communications Analytics Dashboard

## Milestone 2 — Task 5 — Subtask 4 — Handover Guide (Draft v1.0)

**Draft for the first-pass teammate trial · 24 December 2026**

> **SAMPLE DATA ONLY.** Live GA4 access is not approved or connected (`PENDING_AUTHORIZATION`) and live Flodesk is not connected (`NOT_CONNECTED`). Use only the bundled synthetic GA4-style sample and the SIMULATED Flodesk Email Open Rate sample. Do not put credentials or donor/subscriber personal data in code, screenshots, or shared documents.

## 1. Who owns each route

- The Task 2 owner looks after the automatic refresh route.
- The Task 3 owner looks after the manual upload route.
- If something fails, report it to the owner.

## 2. How often to check

- Check the automatic refresh route when a refresh is needed.
- Check the manual upload route when a CSV upload is needed.
- Keep the dashboard labels visible.

## 3. Run the automatic refresh route (Task 2)

```bash
cd M2/TASK_2/Task-2-Automatic-Source
npm install
cp .env.example .env
npm run postgres:local
npm run db:init
npm run credentials:status
npm start
```

Open `http://localhost:4000`, click **Run refresh (30 days)** once, then click it again to confirm the same 30 rows are updated rather than duplicated. You can also call:

```bash
curl -X POST http://localhost:4000/api/refresh/website-sessions -H "Content-Type: application/json" -d "{}"
curl http://localhost:4000/api/website-sessions?limit=3
curl http://localhost:4000/api/refresh/runs?limit=5
```

Endpoints used:

- `POST /api/refresh/website-sessions` with body `{}`
- `GET /api/website-sessions?limit=3`
- `GET /api/refresh/runs?limit=5`
- `GET /api/health`

Expected: HTTP 200, `SUCCESS`, 30 received, 30 inserted on the first run; 0 inserted and 30 updated on the repeat run.

## 4. Run the manual upload route (Task 3)

```bash
cd M2/TASK_3/Task-3-Manual-Import/coding
npm start
```

Open `http://127.0.0.1:4100`, click **Upload simulated sample**, and check the result panel. The CLI equivalent is:

```bash
curl -s -X POST http://127.0.0.1:4100/api/manual-imports/flodesk-email-open-rate -F "file=@samples/flodesk-email-open-rate-2026-11-SIMULATED.csv"
```

The upload endpoint is `POST /api/manual-imports/flodesk-email-open-rate`. A valid upload of the sample returns batch `MIMP-0001`, 5 rows received, 5 inserted, 5 stored.

Open `http://127.0.0.1:4100/dashboard` to see the Email Open Rate view.

## 5. When columns change

The upload CSV should use the import template columns. If a file has a different column name, remove it and rename the correct column. If the file has an extra or personal-data column, fix the file and upload again. The console shows an error list with a Fix hint. You can try the changed-column file:

```bash
# upload coding/fixtures/changed-column-open-rate.csv in the Task 3 console
```

## 6. Report a failure

Write down the error message and code, then send it to the owner. You can also take a screenshot of the result panel.

## 7. Credentials

Keep credentials in `.env` and do not share them. Never commit secrets or paste them into chat, documents, or screenshots. Use `npm run credentials:status` to check configuration.

## 8. What is live

This is a local prototype using sample data only. Check the labels in each response: `SYNTHETIC DATASET.` and `PENDING_AUTHORIZATION` on the automatic route; `SIMULATED` and `NOT_CONNECTED` on the manual route. The demo Email Open Rate figure is 39.82% and is sample only.
