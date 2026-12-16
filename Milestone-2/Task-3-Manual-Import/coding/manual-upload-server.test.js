'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer, UPLOAD_ROUTE } = require('./manual-upload-server');
const { createManualImportStore } = require('./manual-import-store');

const SAMPLE_PATH = path.join(
  __dirname,
  'samples',
  'flodesk-email-open-rate-2026-11-SIMULATED.csv',
);
const SAMPLE_CSV = fs.readFileSync(SAMPLE_PATH, 'utf8');
const SAMPLE_FILENAME = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';

async function withServer(fn) {
  const started = await startServer({
    host: '127.0.0.1',
    port: 0,
    store: createManualImportStore(),
  });
  try {
    await fn(started);
  } finally {
    await new Promise((resolve) => {
      started.server.close(() => resolve());
      if (typeof started.server.closeAllConnections === 'function') {
        started.server.closeAllConnections();
      }
    });
  }
}

async function uploadMultipart(baseUrl, csvContent = SAMPLE_CSV, filename = SAMPLE_FILENAME) {
  const form = new FormData();
  form.append('file', new Blob([csvContent], { type: 'text/csv' }), filename);
  const response = await fetch(`${baseUrl}${UPLOAD_ROUTE}`, {
    method: 'POST',
    body: form,
  });
  return { response, payload: await response.json() };
}

async function getJson(url) {
  const response = await fetch(url);
  return { response, payload: await response.json() };
}

test('GET /api advertises a manual upload route with no live connection', async () => {
  await withServer(async ({ url }) => {
    const { response, payload } = await getJson(`${url}/api`);
    assert.equal(response.status, 200);
    assert.equal(payload.manual, true);
    assert.equal(payload.importMode, 'MANUAL');
    assert.equal(payload.routeType, 'MANUAL_UPLOAD');
    assert.equal(payload.importRouteLabel, 'MANUAL IMPORT');
    assert.equal(payload.sourceSystem, 'Flodesk');
    assert.equal(payload.metric, 'Email Open Rate');
    assert.equal(payload.liveConnectionStatus, 'NOT_CONNECTED');
    assert.equal(payload.defaultDataLabel, 'SIMULATED');
    assert.match(payload.disclaimer, /MANUAL IMPORT ROUTE/);
    const uploadEndpoint = payload.endpoints.find((entry) => entry.path === UPLOAD_ROUTE);
    assert.ok(uploadEndpoint);
    assert.equal(uploadEndpoint.method, 'POST');
  });
});

test('GET / serves the manual upload interface with manual labels and file input', async () => {
  await withServer(async ({ url }) => {
    const response = await fetch(`${url}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    const html = await response.text();
    assert.match(html, /Manual upload route/i);
    assert.match(html, /MANUAL_UPLOAD/);
    assert.match(html, /MANUAL IMPORT/);
    assert.match(html, /Flodesk/);
    assert.match(html, /Email Open Rate/);
    assert.match(html, /type="file"/);
    assert.match(html, /POST \/api\/manual-imports\/flodesk-email-open-rate/);
    assert.match(html, /Reporting period/);
    assert.match(html, /Simulated sample only/i);
    assert.match(html, /Live Flodesk: not connected/i);
  });
});

test('GET /api/samples/flodesk-email-open-rate returns the labelled simulated sample', async () => {
  await withServer(async ({ url }) => {
    const response = await fetch(`${url}/api/samples/flodesk-email-open-rate`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/csv/);
    assert.equal(response.headers.get('x-sample-data-label'), 'SIMULATED');
    assert.equal(response.headers.get('x-source-system'), 'Flodesk');
    const csv = await response.text();
    assert.equal(csv, SAMPLE_CSV);
    assert.match(csv, /data_label/);
    assert.match(csv, /,SIMULATED/);
  });
});

test('POST upload accepts the simulated sample and labels route and rows as manual', async () => {
  await withServer(async ({ url }) => {
    const { response, payload } = await uploadMultipart(url);
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'SUCCESS');
    assert.equal(payload.manual, true);
    assert.equal(payload.importMode, 'MANUAL');
    assert.equal(payload.routeType, 'MANUAL_UPLOAD');
    assert.equal(payload.importRouteLabel, 'MANUAL IMPORT');
    assert.equal(payload.sourceSystem, 'Flodesk');
    assert.match(payload.sourceLabel, /manual upload/i);
    assert.equal(payload.metric, 'Email Open Rate');
    assert.equal(payload.reportingPeriod, '2026-11');
    assert.equal(payload.dataLabel, 'SIMULATED');
    assert.equal(payload.simulated, true);
    assert.equal(payload.liveConnectionStatus, 'NOT_CONNECTED');
    assert.match(payload.disclaimer, /SIMULATED SAMPLE/);
    assert.equal(payload.importBatchId, 'MIMP-0001');
    assert.ok(!Number.isNaN(Date.parse(payload.importedAt)));
    assert.equal(payload.fileName, SAMPLE_FILENAME);
    assert.deepEqual(payload.summary, {
      received: 5,
      inserted: 5,
      updated: 0,
      rejected: 0,
      totalStoredRecords: 5,
    });
    assert.equal(payload.rows.length, 5);
    for (const row of payload.rows) {
      assert.equal(row.manual, true);
      assert.equal(row.importMode, 'MANUAL');
      assert.equal(row.routeType, 'MANUAL_UPLOAD');
      assert.equal(row.importRouteLabel, 'MANUAL IMPORT');
      assert.equal(row.sourceSystem, 'Flodesk');
      assert.equal(row.reportingPeriod, '2026-11');
      assert.equal(row.dataLabel, 'SIMULATED');
      assert.match(row.disclaimer, /SIMULATED SAMPLE/);
      assert.equal(row.importBatchId, 'MIMP-0001');
    }
    assert.equal(payload.batch.status, 'SUCCESS');
    assert.equal(payload.batch.manual, true);
    assert.equal(payload.batch.reportingPeriod, '2026-11');
  });
});

test('repeated upload updates the same five rows without creating duplicates', async () => {
  await withServer(async ({ url }) => {
    const first = await uploadMultipart(url);
    assert.equal(first.response.status, 200);
    assert.equal(first.payload.summary.inserted, 5);

    const second = await uploadMultipart(url);
    assert.equal(second.response.status, 200);
    assert.equal(second.payload.summary.received, 5);
    assert.equal(second.payload.summary.inserted, 0);
    assert.equal(second.payload.summary.updated, 5);
    assert.equal(second.payload.summary.totalStoredRecords, 5);
    assert.equal(second.payload.importBatchId, 'MIMP-0002');
    assert.equal(second.payload.rows.length, 5);

    const records = await getJson(`${url}/api/manual-imports/flodesk-email-open-rate/records`);
    assert.equal(records.payload.count, 5);
    assert.equal(records.payload.records.length, 5);
    assert.equal(records.payload.reportingPeriod, '2026-11');
    assert.equal(records.payload.latestImport.batchId, 'MIMP-0002');
    for (const row of records.payload.records) {
      assert.equal(row.importBatchId, 'MIMP-0002');
      assert.equal(row.manual, true);
    }

    const history = await getJson(`${url}/api/manual-imports?limit=10`);
    assert.equal(history.payload.count, 2);
    assert.equal(history.payload.batches[0].batchId, 'MIMP-0002');
    assert.equal(history.payload.batches[1].batchId, 'MIMP-0001');
    assert.equal(history.payload.batches[0].status, 'SUCCESS');
    assert.equal(history.payload.batches[0].importMode, 'MANUAL');
    assert.equal(history.payload.batches[0].reportingPeriod, '2026-11');
  });
});

test('stored records endpoint exposes manual labels, source, and reporting period', async () => {
  await withServer(async ({ url }) => {
    await uploadMultipart(url);
    const { response, payload } = await getJson(
      `${url}/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11`,
    );
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'OK');
    assert.equal(payload.manual, true);
    assert.equal(payload.importMode, 'MANUAL');
    assert.equal(payload.routeType, 'MANUAL_UPLOAD');
    assert.equal(payload.sourceSystem, 'Flodesk');
    assert.equal(payload.metric, 'Email Open Rate');
    assert.equal(payload.reportingPeriod, '2026-11');
    assert.equal(payload.count, 5);
    assert.match(payload.manualImportNotice, /manual upload route/i);
    const first = payload.records[0];
    assert.equal(first.campaign_id, 'SIM-2026-11-01');
    assert.equal(first.reportingPeriod, '2026-11');
    assert.equal(first.sourceSystem, 'Flodesk');
    assert.equal(first.importMode, 'MANUAL');
    assert.equal(first.routeType, 'MANUAL_UPLOAD');
    assert.equal(first.importRouteLabel, 'MANUAL IMPORT');
    assert.equal(first.dataLabel, 'SIMULATED');

    const emptyPeriod = await getJson(
      `${url}/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-10`,
    );
    assert.equal(emptyPeriod.response.status, 200);
    assert.equal(emptyPeriod.payload.count, 0);
    assert.equal(emptyPeriod.payload.records.length, 0);

    const invalidPeriod = await getJson(
      `${url}/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-13`,
    );
    assert.equal(invalidPeriod.response.status, 400);
    assert.equal(invalidPeriod.payload.error.code, 'INVALID_REPORTING_PERIOD');
  });
});

test('JSON upload accepts csvContent and preserves manual labels', async () => {
  await withServer(async ({ url }) => {
    const response = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: 'flodesk-november.json-upload.csv',
        csvContent: SAMPLE_CSV,
      }),
    });
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'SUCCESS');
    assert.equal(payload.fileName, 'flodesk-november.json-upload.csv');
    assert.equal(payload.importMode, 'MANUAL');
    assert.equal(payload.reportingPeriod, '2026-11');
    assert.equal(payload.summary.inserted, 5);
  });
});

test('text/csv upload accepts X-Filename and sanitizes the path', async () => {
  await withServer(async ({ url }) => {
    const response = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'X-Filename': encodeURIComponent('../uploads/my manual.csv'),
      },
      body: SAMPLE_CSV,
    });
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'SUCCESS');
    assert.equal(payload.fileName, 'my manual.csv');
    assert.equal(payload.summary.inserted, 5);
  });
});

test('invalid upload returns 422, writes no rows, and records a failed manual batch', async () => {
  await withServer(async ({ url }) => {
    const invalidCsv = SAMPLE_CSV.replace('2026-11-04', '2026-11-31');
    const { response, payload } = await uploadMultipart(url, invalidCsv, 'bad-date.csv');
    assert.equal(response.status, 422);
    assert.equal(payload.status, 'FAILED');
    assert.equal(payload.manual, true);
    assert.equal(payload.importMode, 'MANUAL');
    assert.equal(payload.routeType, 'MANUAL_UPLOAD');
    assert.equal(payload.importRouteLabel, 'MANUAL IMPORT');
    assert.equal(payload.sourceSystem, 'Flodesk');
    assert.equal(payload.metric, 'Email Open Rate');
    assert.equal(payload.reportingPeriod, '2026-11');
    assert.equal(payload.dataLabel, 'SIMULATED');
    assert.match(payload.disclaimer, /SIMULATED SAMPLE/);
    assert.equal(payload.error.code, 'VALIDATION_FAILED');
    assert.ok(Array.isArray(payload.error.details));
    const invalidDateError = payload.error.details.find((entry) => entry.code === 'INVALID_SEND_DATE');
    assert.ok(invalidDateError);
    assert.equal(invalidDateError.row, 2);
    assert.equal(invalidDateError.field, 'send_date');
    assert.match(invalidDateError.fix, /real calendar date in YYYY-MM-DD/);
    assert.equal(payload.summary.inserted, 0);
    assert.equal(payload.summary.totalStoredRecords, 0);
    assert.equal(payload.batch.status, 'FAILED');
    assert.equal(payload.batch.manual, true);
    assert.equal(payload.batch.importMode, 'MANUAL');
    assert.equal(payload.batch.reportingPeriod, '2026-11');

    const records = await getJson(`${url}/api/manual-imports/flodesk-email-open-rate/records`);
    assert.equal(records.payload.count, 0);
    assert.equal(records.payload.records.length, 0);

    const history = await getJson(`${url}/api/manual-imports?limit=10`);
    assert.equal(history.payload.count, 1);
    assert.equal(history.payload.batches[0].status, 'FAILED');
    assert.equal(history.payload.batches[0].fileName, 'bad-date.csv');
    assert.equal(history.payload.batches[0].manual, true);
    assert.equal(history.payload.batches[0].totalStoredRecords, 0);
  });
});

test('personal data upload is rejected and does not echo the personal value', async () => {
  await withServer(async ({ url }) => {
    const lines = SAMPLE_CSV.trimEnd().split('\n');
    const piiCsv = [lines[0] + ',subscriber_email']
      .concat(lines.slice(1).map((line) => line + ',person@example.com'))
      .join('\n') + '\n';
    const { response, payload } = await uploadMultipart(url, piiCsv, 'with-pii.csv');
    assert.equal(response.status, 422);
    assert.equal(payload.status, 'FAILED');
    assert.equal(payload.error.code, 'VALIDATION_FAILED');
    assert.ok(payload.error.details.some((entry) => entry.code === 'PERSONAL_DATA_COLUMN'));
    assert.deepEqual(payload.validation.privacy.personalDataColumnsFound, ['subscriber_email']);
    assert.equal(payload.validation.privacy.personalDataValueMatches, 0);
    assert.equal(payload.summary.totalStoredRecords, 0);
    assert.ok(!JSON.stringify(payload).includes('person@example.com'));
  });
});

test('failed upload after a success leaves previously stored rows intact', async () => {
  await withServer(async ({ url }) => {
    const ok = await uploadMultipart(url);
    assert.equal(ok.response.status, 200);
    assert.equal(ok.payload.summary.totalStoredRecords, 5);

    const failed = await uploadMultipart(
      url,
      SAMPLE_CSV.replace('2026-11-11', '2026-11-32'),
      'bad-date-after-success.csv',
    );
    assert.equal(failed.response.status, 422);
    assert.equal(failed.payload.summary.totalStoredRecords, 5);

    const records = await getJson(`${url}/api/manual-imports/flodesk-email-open-rate/records`);
    assert.equal(records.payload.count, 5);
    assert.equal(records.payload.records.length, 5);
    assert.ok(records.payload.records.every((row) => row.importMode === 'MANUAL'));

    const history = await getJson(`${url}/api/manual-imports?limit=10`);
    assert.equal(history.payload.count, 2);
    assert.equal(history.payload.batches[0].status, 'FAILED');
    assert.equal(history.payload.batches[0].totalStoredRecords, 5);
    assert.equal(history.payload.batches[1].status, 'SUCCESS');
  });
});

test('MANUAL_EXPORT label is rejected by default until approval is recorded', async () => {
  await withServer(async ({ url }) => {
    const manualExportCsv = SAMPLE_CSV.replaceAll(',SIMULATED', ',MANUAL_EXPORT');
    const { response, payload } = await uploadMultipart(url, manualExportCsv, 'manual-export.csv');
    assert.equal(response.status, 422);
    assert.equal(payload.status, 'FAILED');
    assert.equal(payload.dataLabel, 'MANUAL_EXPORT');
    assert.equal(payload.simulated, false);
    assert.ok(payload.error.details.some((entry) => entry.code === 'UNCONFIRMED_LIVE_LABEL'));
    assert.match(payload.disclaimer, /MANUAL CSV IMPORT/);
    assert.equal(payload.summary.totalStoredRecords, 0);
  });
});

test('request errors are visible and labelled without leaking internals', async () => {
  await withServer(async ({ url }) => {
    const missingFile = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=abc' },
      body: '--abc--\r\n',
    });
    const missingFilePayload = await missingFile.json();
    assert.equal(missingFile.status, 400);
    assert.equal(missingFilePayload.error.code, 'INVALID_REQUEST');
    assert.equal(missingFilePayload.importMode, 'MANUAL');

    const invalidJson = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    const invalidJsonPayload = await invalidJson.json();
    assert.equal(invalidJson.status, 400);
    assert.equal(invalidJsonPayload.error.code, 'INVALID_JSON');

    const missingContent = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: 'missing.csv' }),
    });
    const missingContentPayload = await missingContent.json();
    assert.equal(missingContent.status, 400);
    assert.equal(missingContentPayload.error.code, 'INVALID_REQUEST');

    const badType = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/xml' },
      body: '<csv/>',
    });
    const badTypePayload = await badType.json();
    assert.equal(badType.status, 415);
    assert.equal(badTypePayload.error.code, 'UNSUPPORTED_MEDIA_TYPE');

    const tooLarge = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/csv' },
      body: 'a'.repeat(300 * 1024),
    });
    const tooLargePayload = await tooLarge.json();
    assert.equal(tooLarge.status, 413);
    assert.equal(tooLargePayload.error.code, 'PAYLOAD_TOO_LARGE');
    assert.equal(tooLargePayload.importMode, 'MANUAL');

    const wrongMethod = await fetch(`${url}${UPLOAD_ROUTE}`, { method: 'GET' });
    const wrongMethodPayload = await wrongMethod.json();
    assert.equal(wrongMethod.status, 405);
    assert.equal(wrongMethodPayload.error.code, 'METHOD_NOT_ALLOWED');

    const notFound = await fetch(`${url}/api/unknown`);
    const notFoundPayload = await notFound.json();
    assert.equal(notFound.status, 404);
    assert.equal(notFoundPayload.error.code, 'NOT_FOUND');
  });
});

test('GET /api/health reports manual route status and stored count', async () => {
  await withServer(async ({ url }) => {
    const empty = await getJson(`${url}/api/health`);
    assert.equal(empty.response.status, 200);
    assert.equal(empty.payload.status, 'OK');
    assert.equal(empty.payload.importMode, 'MANUAL');
    assert.equal(empty.payload.routeType, 'MANUAL_UPLOAD');
    assert.equal(empty.payload.sourceSystem, 'Flodesk');
    assert.equal(empty.payload.liveConnectionStatus, 'NOT_CONNECTED');
    assert.equal(empty.payload.storedRecords, 0);

    await uploadMultipart(url);
    const after = await getJson(`${url}/api/health`);
    assert.equal(after.payload.storedRecords, 5);
  });
});
