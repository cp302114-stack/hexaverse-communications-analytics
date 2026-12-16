#!/usr/bin/env node
'use strict';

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

function section(title) {
  console.log('');
  console.log('='.repeat(72));
  console.log(title);
  console.log('='.repeat(72));
}

async function getJson(url) {
  const response = await fetch(url);
  return { response, payload: await response.json() };
}

async function upload(baseUrl, csvContent, filename) {
  const form = new FormData();
  form.append('file', new Blob([csvContent], { type: 'text/csv' }), filename);
  const response = await fetch(`${baseUrl}${UPLOAD_ROUTE}`, {
    method: 'POST',
    body: form,
  });
  return { response, payload: await response.json() };
}

async function main() {
  console.log('CWS Communications Analytics Dashboard — Manual Upload Route Evidence');
  console.log(`Node.js: ${process.version}`);
  console.log('Import mode: MANUAL · Route type: MANUAL_UPLOAD · Source: Flodesk · Metric: Email Open Rate');
  console.log('Data label: SIMULATED sample only · Live Flodesk connection: NOT_CONNECTED');

  const started = await startServer({
    host: '127.0.0.1',
    port: 0,
    store: createManualImportStore(),
  });
  console.log(`Ephemeral local URL: ${started.url}`);

  try {
    section('1. Route metadata (GET /api)');
    const api = await getJson(`${started.url}/api`);
    console.log(`HTTP ${api.response.status}`);
    console.log(JSON.stringify({
      service: api.payload.service,
      status: api.payload.status,
      manual: api.payload.manual,
      importMode: api.payload.importMode,
      routeType: api.payload.routeType,
      importRouteLabel: api.payload.importRouteLabel,
      sourceSystem: api.payload.sourceSystem,
      metric: api.payload.metric,
      defaultDataLabel: api.payload.defaultDataLabel,
      liveConnectionStatus: api.payload.liveConnectionStatus,
      disclaimer: api.payload.disclaimer,
      endpoints: api.payload.endpoints,
    }, null, 2));

    section('2. Upload console HTML (GET /)');
    const htmlResponse = await fetch(`${started.url}/`);
    const html = await htmlResponse.text();
    console.log(`HTTP ${htmlResponse.status} · Content-Type ${htmlResponse.headers.get('content-type')}`);
    const markers = [
      'Manual upload route',
      'MANUAL IMPORT',
      'MANUAL_UPLOAD',
      'Flodesk',
      'Email Open Rate',
      'type="file"',
      `POST ${UPLOAD_ROUTE}`,
      'Reporting period',
      'Simulated sample only',
      'Live Flodesk: not connected',
    ];
    for (const marker of markers) {
      console.log(`  ${html.includes(marker) ? 'FOUND' : 'MISSING'}  ${marker}`);
    }

    section('3. First manual upload of the simulated sample (multipart file)');
    const first = await upload(started.url, SAMPLE_CSV, 'flodesk-email-open-rate-2026-11-SIMULATED.csv');
    console.log(`HTTP ${first.response.status} · status=${first.payload.status}`);
    console.log(JSON.stringify({
      manual: first.payload.manual,
      importMode: first.payload.importMode,
      routeType: first.payload.routeType,
      importRouteLabel: first.payload.importRouteLabel,
      sourceSystem: first.payload.sourceSystem,
      sourceLabel: first.payload.sourceLabel,
      metric: first.payload.metric,
      reportingPeriod: first.payload.reportingPeriod,
      dataLabel: first.payload.dataLabel,
      simulated: first.payload.simulated,
      liveConnectionStatus: first.payload.liveConnectionStatus,
      disclaimer: first.payload.disclaimer,
      importBatchId: first.payload.importBatchId,
      importedAt: first.payload.importedAt,
      fileName: first.payload.fileName,
      summary: first.payload.summary,
      firstRow: first.payload.rows[0],
    }, null, 2));

    section('4. Repeat upload of the same file (repeatable upsert)');
    const second = await upload(started.url, SAMPLE_CSV, 'flodesk-email-open-rate-2026-11-SIMULATED.csv');
    console.log(`HTTP ${second.response.status} · status=${second.payload.status}`);
    console.log(JSON.stringify({
      importBatchId: second.payload.importBatchId,
      summary: second.payload.summary,
      manual: second.payload.manual,
      reportingPeriod: second.payload.reportingPeriod,
    }, null, 2));

    section('5. Stored manual records (GET /api/manual-imports/flodesk-email-open-rate/records)');
    const records = await getJson(
      `${started.url}/api/manual-imports/flodesk-email-open-rate/records?reportingPeriod=2026-11`,
    );
    console.log(`HTTP ${records.response.status} · count=${records.payload.count}`);
    console.log(JSON.stringify({
      manual: records.payload.manual,
      importMode: records.payload.importMode,
      routeType: records.payload.routeType,
      sourceSystem: records.payload.sourceSystem,
      metric: records.payload.metric,
      reportingPeriod: records.payload.reportingPeriod,
      manualImportNotice: records.payload.manualImportNotice,
      latestImportBatch: records.payload.latestImport && records.payload.latestImport.batchId,
      records: records.payload.records.map((row) => ({
        campaign_id: row.campaign_id,
        reportingPeriod: row.reportingPeriod,
        sourceSystem: row.sourceSystem,
        importMode: row.importMode,
        routeType: row.routeType,
        importRouteLabel: row.importRouteLabel,
        dataLabel: row.dataLabel,
        importBatchId: row.importBatchId,
      })),
    }, null, 2));

    section('6. Manual import history, newest first (GET /api/manual-imports?limit=10)');
    const history = await getJson(`${started.url}/api/manual-imports?limit=10`);
    console.log(`HTTP ${history.response.status} · count=${history.payload.count}`);
    console.log(JSON.stringify(
      history.payload.batches.map((batch) => ({
        batchId: batch.batchId,
        status: batch.status,
        manual: batch.manual,
        importMode: batch.importMode,
        routeType: batch.routeType,
        sourceSystem: batch.sourceSystem,
        reportingPeriod: batch.reportingPeriod,
        dataLabel: batch.dataLabel,
        received: batch.received,
        inserted: batch.inserted,
        updated: batch.updated,
        rejected: batch.rejected,
        totalStoredRecords: batch.totalStoredRecords,
      })),
      null,
      2,
    ));

    section('7. Invalid date upload is rejected and leaves stored rows unchanged');
    const invalidCsv = SAMPLE_CSV.replace('2026-11-04', '2026-11-31');
    const failed = await upload(started.url, invalidCsv, 'bad-date-SIMULATED.csv');
    console.log(`HTTP ${failed.response.status} · status=${failed.payload.status}`);
    console.log(JSON.stringify({
      manual: failed.payload.manual,
      importMode: failed.payload.importMode,
      routeType: failed.payload.routeType,
      reportingPeriod: failed.payload.reportingPeriod,
      dataLabel: failed.payload.dataLabel,
      importBatchId: failed.payload.importBatchId,
      summary: failed.payload.summary,
      error: failed.payload.error,
      batchStatus: failed.payload.batch.status,
      batchManual: failed.payload.batch.manual,
    }, null, 2));

    section('8. Personal data column is rejected without echoing the value');
    const lines = SAMPLE_CSV.trimEnd().split('\n');
    const personalValue = 'person@example.com';
    const piiCsv = [lines[0] + ',subscriber_email']
      .concat(lines.slice(1).map((line) => line + ',' + personalValue))
      .join('\n') + '\n';
    const pii = await upload(started.url, piiCsv, 'with-pii.csv');
    console.log(`HTTP ${pii.response.status} · status=${pii.payload.status}`);
    console.log(JSON.stringify({
      errorCode: pii.payload.error.code,
      errorCodes: pii.payload.error.details.map((entry) => entry.code),
      personalDataColumnsFound: pii.payload.validation.privacy.personalDataColumnsFound,
      personalDataValueMatches: pii.payload.validation.privacy.personalDataValueMatches,
      storedRecords: pii.payload.summary.totalStoredRecords,
      personalValueEchoed: JSON.stringify(pii.payload).includes(personalValue),
    }, null, 2));

    section('9. Post-failure state check');
    const afterRecords = await getJson(`${started.url}/api/manual-imports/flodesk-email-open-rate/records`);
    const afterHistory = await getJson(`${started.url}/api/manual-imports?limit=10`);
    const health = await getJson(`${started.url}/api/health`);
    console.log(JSON.stringify({
      storedRecords: afterRecords.payload.count,
      allRecordsManual: afterRecords.payload.records.every((row) => row.manual === true && row.importMode === 'MANUAL'),
      historyStatuses: afterHistory.payload.batches.map((batch) => `${batch.batchId}:${batch.status}`),
      health: {
        status: health.payload.status,
        importMode: health.payload.importMode,
        routeType: health.payload.routeType,
        sourceSystem: health.payload.sourceSystem,
        liveConnectionStatus: health.payload.liveConnectionStatus,
        storedRecords: health.payload.storedRecords,
      },
    }, null, 2));
  } finally {
    await new Promise((resolve) => {
      started.server.close(() => resolve());
      if (typeof started.server.closeAllConnections === 'function') {
        started.server.closeAllConnections();
      }
    });
  }

  section('Evidence complete');
  console.log('All checks above executed against the real local manual upload route using the SIMULATED sample.');
  console.log('No live Flodesk connection, CWS credential, or real CWS data was used.');
}

main().catch((error) => {
  console.error('Evidence run failed:', error);
  process.exit(1);
});
