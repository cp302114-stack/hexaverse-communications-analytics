'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');
const connectors = require('./dashboard-connectors');
const { startDashboardServer } = require('./dashboard-server');
const snapshot = require('./build-dashboard-snapshot');

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port, url: `http://127.0.0.1:${port}` });
    });
  });
}

async function closeServer(server) {
  if (!server) return;
  if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}

async function getClosedPort() {
  const probe = http.createServer();
  const { port } = await listen(probe);
  await closeServer(probe);
  return port;
}

async function startStub(handler) {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push({ method: req.method, url: req.url });
    handler(req, res);
  });
  const started = await listen(server);
  return {
    ...started,
    requests,
    close: () => closeServer(started.server),
  };
}

async function startDashboard(connectorOptions) {
  const started = await startDashboardServer({
    host: '127.0.0.1',
    port: 0,
    connectorOptions,
  });
  return {
    ...started,
    close: () => closeServer(started.server),
  };
}

function buildTask2Payload(options = {}) {
  const delta = options.deltaPerDay === undefined ? 100 : options.deltaPerDay;
  const ws = previewData.loadWebsiteSessions();
  let records = ws.series.map((point) => ({
    reportingDate: point.date,
    sessions: point.sessions + delta,
    sourceSystem: 'GA4',
    dataMode: 'SYNTHETIC',
    sourceLabel: 'SYNTHETIC DATASET.',
    refreshedAt: point.date === '2026-11-30' ? '2026-12-19T10:15:00.000Z' : '2026-12-19T10:00:00.000Z',
  }));
  if (options.omitLast) records = records.slice(0, -1);
  records.reverse();
  records.unshift({
    reportingDate: '2026-12-12',
    sessions: 999,
    sourceSystem: 'GA4',
    dataMode: 'SYNTHETIC',
    sourceLabel: 'SYNTHETIC DATASET.',
    refreshedAt: '2026-12-19T10:20:00.000Z',
  });
  return {
    sourceSystem: 'GA4',
    metric: 'website_sessions',
    dataMode: 'SYNTHETIC',
    sourceLabel: options.sourceLabel || 'SYNTHETIC DATASET.',
    liveIntegrationStatus: 'PENDING_AUTHORIZATION',
    count: records.length,
    records,
  };
}

function buildTask3Payload(options = {}) {
  const opensDelta = options.opensDelta === undefined ? 100 : options.opensDelta;
  const eo = previewData.loadEmailOpenRate();
  const campaigns = eo.campaigns.map((c) => {
    const opens = Math.min(c.emailsDelivered, c.uniqueOpens + opensDelta);
    const computed = previewData.round2((opens / c.emailsDelivered) * 100);
    return {
      campaignId: c.campaignId,
      campaignName: c.campaignName,
      sendDate: c.sendDate,
      reportingPeriod: '2026-11',
      dataLabel: options.dataLabel || 'SIMULATED',
      input: {
        emailsDelivered: c.emailsDelivered,
        uniqueOpens: opens,
        reportedOpenRatePct: computed,
        reportedOpenRateDisplay: previewData.formatPct(computed),
      },
      displayed: {
        computedOpenRatePct: computed,
        computedOpenRateDisplay: previewData.formatPct(computed),
      },
      comparison: { differencePctPoints: 0, matchesInput: true, note: 'ok' },
    };
  });
  return {
    status: 'OK',
    reportingPeriod: '2026-11',
    hasData: true,
    sourceSystem: 'Flodesk',
    sourceLabel: options.sourceLabel || 'Flodesk campaign performance CSV (manual upload)',
    metric: 'Email Open Rate',
    dataLabel: options.dataLabel || 'SIMULATED',
    liveConnectionStatus: 'NOT_CONNECTED',
    campaigns,
    refresh: {
      lastManualImportBatchId: 'MIMP-0007',
      lastManualImportAt: '2026-12-19T11:30:00.000Z',
      lastManualImportFileName: 'flodesk-nov-2026-upload.csv',
      refreshStatus: 'MANUALLY_REFRESHED',
      refreshLabel: 'MANUAL REFRESH',
    },
  };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

test('fallback mode uses labelled Task 2 snapshot and Task 3 sample with visible reasons', async (t) => {
  const closedPort = await getClosedPort();
  const dashboard = await startDashboard({
    task2BaseUrl: `http://127.0.0.1:${closedPort}`,
    task3BaseUrl: `http://127.0.0.1:${closedPort}`,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());

  const pageRes = await fetch(`${dashboard.url}/dashboard`);
  assert.equal(pageRes.status, 200);
  assert.match(pageRes.headers.get('content-type'), /text\/html/);
  assert.equal(pageRes.headers.get('x-asip-task'), 'TS2557');
  assert.equal(pageRes.headers.get('x-asip-source-refresh-task'), 'TS2558');
  assert.equal(pageRes.headers.get('x-asip-data-safety-task'), 'TS2559');
  const html = await pageRes.text();

  for (const required of [
    'WORKING DASHBOARD SCREEN',
    'CWS Communications Analytics Dashboard — November 2026',
    'Task 4 — build the dashboard view',
    'D1 · SOURCE &amp; REFRESH',
    'D2 · SOURCE &amp; REFRESH',
    'Refresh type: Automatic',
    'Refresh type: Manual',
    'data-refresh-type="automatic"',
    'data-refresh-type="manual"',
    'AUTOMATIC REFRESH',
    'MANUAL UPLOAD',
    'Last refreshed',
    'Last uploaded',
    'Task 2 automatic refresh API',
    'Task 3 manual CSV import API',
    'FALLBACK · LABELLED TASK 2 SNAPSHOT',
    'FALLBACK · LABELLED TASK 3 SAMPLE',
    'Task 2 automatic refresh API request failed (ECONNREFUSED)',
    'Task 3 manual import API request failed (ECONNREFUSED)',
    'Labelled Task 2 synthetic dataset snapshot',
    'Labelled Task 3 simulated campaign sample',
    '16,381',
    '39.82%',
    'SYNTHETIC DATASET.',
    'SIMULATED',
    'LIVE GA4: PENDING AUTHORIZATION',
    'LIVE FLODESK: NOT CONNECTED',
    'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION',
    'Assumption A-04',
    'Accessible text alternative — daily Website Sessions',
    'Accessible text alternative — campaign rows',
    'DS-01',
    'DS-12',
    'TS2559',
    'Donor personal data check — every displayed chart reviewed',
    'DONOR PERSONAL DATA: NOT DISPLAYED',
    'The team has checked every chart and confirmed that donor personal data is not displayed.',
  ]) {
    assert.ok(html.includes(required), `fallback dashboard HTML should include: ${required}`);
  }
  assert.equal((html.match(/<svg class="chart-svg"/g) || []).length, 2);
  assert.equal((html.match(/class="source-refresh"/g) || []).length, 2);
  assert.equal((html.match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length, 30);
  assert.equal((html.match(/SIM-2026-11-0\d/g) || []).length, 5);
  assert.ok(html.includes('line-series'));
  assert.ok(html.includes('bar-rect'));
  assert.equal(html.includes('undefined'), false);
  assert.equal(html.includes('NaN'), false);
  assert.equal(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), false);
  assert.equal(/\b\d{10,}\b/.test(html), false);
  assert.equal(/TOTAL ACROSS PLATFORMS/i.test(html), false);
  assert.equal(/ALL CHANNELS COMBINED/i.test(html), false);

  const apiRes = await fetch(`${dashboard.url}/api/dashboard`);
  assert.equal(apiRes.status, 200);
  const data = await apiRes.json();
  assert.equal(data.status, 'OK');
  assert.equal(data.reportingMonth, '2026-11');
  assert.equal(data.websiteSessions.totals.sessions, 16381);
  assert.equal(data.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
  assert.equal(data.connections.websiteSessions.status, 'FALLBACK');
  assert.equal(data.connections.websiteSessions.usedFallback, true);
  assert.equal(data.connections.websiteSessions.mode, 'LABELLED_SNAPSHOT');
  assert.equal(data.connections.emailOpenRate.status, 'FALLBACK');
  assert.equal(data.connections.emailOpenRate.usedFallback, true);
  assert.equal(data.connections.emailOpenRate.mode, 'LABELLED_SAMPLE');
  assert.match(data.connections.websiteSessions.fallbackReason, /Task 2 automatic refresh API request failed/);
  assert.match(data.connections.emailOpenRate.fallbackReason, /Task 3 manual import API request failed/);
  assert.equal(data.taskRef, 'TS2557');
  assert.equal(data.sourceRefreshTaskRef, 'TS2558');
  assert.equal(data.dataSafetyTaskRef, 'TS2559');
  assert.equal(data.dataSafety.donorPersonalDataDisplayed, false);
  assert.equal(data.dataSafety.aggregateMeasuresOnly, true);
  assert.equal(data.dataSafety.donorRecordsUsedAsEvidence, false);
  assert.equal(data.sourceRefresh.websiteSessions.refreshMode, 'AUTOMATIC');
  assert.equal(data.sourceRefresh.websiteSessions.refreshModeDisplay, 'AUTOMATIC REFRESH');
  assert.equal(data.sourceRefresh.websiteSessions.refreshTypeLabel, 'Automatic');
  assert.equal(data.sourceRefresh.websiteSessions.lastRefreshLabel, '2026-12-13 00:00:00 UTC');
  assert.equal(data.sourceRefresh.emailOpenRate.refreshMode, 'MANUAL');
  assert.equal(data.sourceRefresh.emailOpenRate.refreshModeDisplay, 'MANUAL UPLOAD');
  assert.equal(data.sourceRefresh.emailOpenRate.refreshTypeLabel, 'Manual');
  assert.match(data.sourceRefresh.emailOpenRate.lastRefreshLabel, /Not available — no manual upload batch connected/);
});

test('connected Task 2 API output is read, validated, sorted, and displayed instead of fallback values', async (t) => {
  const closedPort = await getClosedPort();
  const task2 = await startStub((req, res) => sendJson(res, 200, buildTask2Payload({ deltaPerDay: 100 })));
  t.after(() => task2.close());
  const dashboard = await startDashboard({
    task2BaseUrl: task2.url,
    task3BaseUrl: `http://127.0.0.1:${closedPort}`,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());

  const apiRes = await fetch(`${dashboard.url}/api/dashboard`);
  const data = await apiRes.json();
  assert.deepEqual(task2.requests, [{ method: 'GET', url: '/api/website-sessions?limit=366' }]);
  assert.equal(data.connections.websiteSessions.status, 'CONNECTED');
  assert.equal(data.connections.websiteSessions.mode, 'AUTOMATIC_REFRESH_API');
  assert.equal(data.connections.websiteSessions.usedFallback, false);
  assert.equal(data.websiteSessions.totals.sessions, 19381);
  assert.equal(data.websiteSessions.totals.daysReported, 30);
  assert.equal(data.websiteSessions.series[0].date, '2026-11-01');
  assert.equal(data.websiteSessions.series[29].date, '2026-11-30');
  assert.equal(data.websiteSessions.series[0].sessions, 485);
  assert.equal(data.websiteSessions.generatedAt, '2026-12-19T10:15:00.000Z');
  assert.equal(data.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
  assert.equal(data.connections.emailOpenRate.status, 'FALLBACK');

  const html = await (await fetch(`${dashboard.url}/dashboard`)).text();
  assert.ok(html.includes('19,381'));
  assert.ok(html.includes('CONNECTED · TASK 2 AUTOMATIC REFRESH API'));
  assert.ok(html.includes('FALLBACK · LABELLED TASK 3 SAMPLE'));
  assert.equal(html.includes('16,381'), false);
  assert.ok(html.includes('LIVE GA4: PENDING AUTHORIZATION'));
  assert.ok(html.includes('SYNTHETIC DATASET.'));
});

test('connected Task 3 manual import API output is read, validated, and displayed instead of sample values', async (t) => {
  const closedPort = await getClosedPort();
  const task3 = await startStub((req, res) => sendJson(res, 200, buildTask3Payload({ opensDelta: 100 })));
  t.after(() => task3.close());
  const dashboard = await startDashboard({
    task2BaseUrl: `http://127.0.0.1:${closedPort}`,
    task3BaseUrl: task3.url,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());

  const apiRes = await fetch(`${dashboard.url}/api/dashboard`);
  const data = await apiRes.json();
  assert.deepEqual(task3.requests, [{ method: 'GET', url: '/api/dashboard/email-open-rate?reportingPeriod=2026-11' }]);
  assert.equal(data.connections.emailOpenRate.status, 'CONNECTED');
  assert.equal(data.connections.emailOpenRate.mode, 'MANUAL_IMPORT_API');
  assert.equal(data.connections.emailOpenRate.usedFallback, false);
  assert.equal(data.connections.emailOpenRate.batch.batchId, 'MIMP-0007');
  assert.equal(data.emailOpenRate.totals.uniqueOpens, 8643);
  assert.equal(data.emailOpenRate.totals.weightedOpenRatePct, 42.26);
  assert.equal(data.emailOpenRate.totals.weightedOpenRateDisplay, '42.26%');
  assert.equal(data.emailOpenRate.totals.simpleAverageReportedPct, 41.55);
  assert.equal(data.emailOpenRate.campaigns.length, 5);
  assert.equal(data.websiteSessions.totals.sessions, 16381);
  assert.equal(data.connections.websiteSessions.status, 'FALLBACK');

  const html = await (await fetch(`${dashboard.url}/dashboard`)).text();
  assert.ok(html.includes('42.26%'));
  assert.ok(html.includes('MIMP-0007'));
  assert.ok(html.includes('flodesk-nov-2026-upload.csv'));
  assert.ok(html.includes('CONNECTED · TASK 3 MANUAL IMPORT API'));
  assert.equal(html.includes('39.82%'), false);
  assert.ok(html.includes('SIMULATED'));
  assert.ok(html.includes('LIVE FLODESK: NOT CONNECTED'));
  assert.ok(html.includes('DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION'));
});

test('both upstreams connected shows both live local outputs and connected summary', async (t) => {
  const task2 = await startStub((req, res) => sendJson(res, 200, buildTask2Payload({ deltaPerDay: 100 })));
  const task3 = await startStub((req, res) => sendJson(res, 200, buildTask3Payload({ opensDelta: 100 })));
  t.after(() => task2.close());
  t.after(() => task3.close());
  const dashboard = await startDashboard({
    task2BaseUrl: task2.url,
    task3BaseUrl: task3.url,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());

  const res = await fetch(`${dashboard.url}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  const api = await (await fetch(`${dashboard.url}/api`)).json();
  assert.equal(api.status, 'READY');
  assert.equal(api.endpoints.dashboardScreen, 'GET /dashboard');
  assert.equal(api.sourceRefreshTaskRef, 'TS2558');
  assert.equal(api.dataSafetyTaskRef, 'TS2559');
  assert.equal(api.dataSafety.donorPersonalDataDisplayed, false);
  assert.equal(api.dataSafety.aggregateMeasuresOnly, true);
  assert.equal(api.dataSafety.donorRecordsUsedAsEvidence, false);
  const data = await (await fetch(`${dashboard.url}/api/dashboard`)).json();
  assert.equal(data.sourceRefresh.websiteSessions.lastRefreshLabel, '2026-12-19 10:15:00 UTC');
  assert.equal(data.sourceRefresh.emailOpenRate.lastRefreshLabel, '2026-12-19 11:30:00 UTC');
  assert.match(data.sourceRefresh.emailOpenRate.lastRefreshNote, /MIMP-0007/);

  for (const required of [
    'Both outputs are connected to their local Task 2 / Task 3 APIs.',
    'CONNECTED · TASK 2 AUTOMATIC REFRESH API',
    'CONNECTED · TASK 3 MANUAL IMPORT API',
    '19,381',
    '42.26%',
    'MIMP-0007',
    'Refresh type: Automatic',
    'Refresh type: Manual',
    'AUTOMATIC REFRESH',
    'MANUAL UPLOAD',
    '2026-12-19 10:15:00 UTC',
    '2026-12-19 11:30:00 UTC',
  ]) {
    assert.ok(html.includes(required), `connected dashboard should include: ${required}`);
  }
  assert.equal(html.includes('FALLBACK ·'), false);
  assert.equal((html.match(/connection-card ok/g) || []).length, 2);
  assert.equal((html.match(/connection-card fallback/g) || []).length, 0);

  const health = await (await fetch(`${dashboard.url}/api/health`)).json();
  assert.equal(health.status, 'ok');
  assert.equal(health.liveStatus.d1, 'LIVE GA4: PENDING AUTHORIZATION');
  assert.equal(health.liveStatus.d2, 'LIVE FLODESK: NOT CONNECTED');
});

test('dashboard re-reads upstream outputs on every request so refresh is real', async (t) => {
  let delta = 0;
  let opensDelta = 0;
  const task2 = await startStub((req, res) => sendJson(res, 200, buildTask2Payload({ deltaPerDay: delta })));
  const task3 = await startStub((req, res) => sendJson(res, 200, buildTask3Payload({ opensDelta })));
  t.after(() => task2.close());
  t.after(() => task3.close());
  const dashboard = await startDashboard({
    task2BaseUrl: task2.url,
    task3BaseUrl: task3.url,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());

  const first = await (await fetch(`${dashboard.url}/api/dashboard`)).json();
  assert.equal(first.websiteSessions.totals.sessions, 16381);
  assert.equal(first.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');

  delta = 10;
  opensDelta = 50;
  const second = await (await fetch(`${dashboard.url}/api/dashboard`)).json();
  assert.equal(second.websiteSessions.totals.sessions, 16681);
  assert.notEqual(second.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
  assert.ok(second.websiteSessions.totals.sessions !== first.websiteSessions.totals.sessions);
  assert.ok(second.emailOpenRate.totals.uniqueOpens !== first.emailOpenRate.totals.uniqueOpens);
});

test('incomplete or mislabelled Task 2 output is rejected and fallback is shown with reason', async (t) => {
  const closedPort = await getClosedPort();
  const task2 = await startStub((req, res) => sendJson(res, 200, buildTask2Payload({ omitLast: true })));
  t.after(() => task2.close());
  const dashboard = await startDashboard({
    task2BaseUrl: task2.url,
    task3BaseUrl: `http://127.0.0.1:${closedPort}`,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());

  const data = await (await fetch(`${dashboard.url}/api/dashboard`)).json();
  assert.equal(data.connections.websiteSessions.status, 'FALLBACK');
  assert.equal(data.connections.websiteSessions.usedFallback, true);
  assert.match(data.connections.websiteSessions.fallbackReason, /expected 30 stored daily records for 2026-11, found 29/);
  assert.equal(data.websiteSessions.totals.sessions, 16381);
  const html = await (await fetch(`${dashboard.url}/dashboard`)).text();
  assert.ok(html.includes('FALLBACK · LABELLED TASK 2 SNAPSHOT'));
  assert.ok(html.includes('expected 30 stored daily records for 2026-11, found 29'));
});

test('mislabelled and invalid Task 3 rows are rejected by contract validators', async (t) => {
  assert.throws(
    () => connectors.parseTask2WebsiteSessionsResponse(buildTask2Payload({ sourceLabel: 'REAL GA4 DATA' })),
    /sourceLabel must be "SYNTHETIC DATASET\."/,
  );
  const badOpenPayload = buildTask3Payload();
  badOpenPayload.campaigns[0].input.reportedOpenRatePct = 30;
  badOpenPayload.campaigns[0].input.uniqueOpens = 100;
  assert.throws(
    () => connectors.parseTask3EmailOpenRateResponse(badOpenPayload),
    /differs from opens\/delivered by more than 0\.5 pp/,
  );
  assert.throws(
    () => connectors.parseTask3EmailOpenRateResponse(buildTask3Payload({ dataLabel: 'REAL' })),
    /must be labelled as the SIMULATED Flodesk manual import sample/,
  );

  const closedPort = await getClosedPort();
  const task3 = await startStub((req, res) =>
    sendJson(res, 200, { status: 'NO_DATA', hasData: false, reportingPeriod: '2026-11' }),
  );
  t.after(() => task3.close());
  const dashboard = await startDashboard({
    task2BaseUrl: `http://127.0.0.1:${closedPort}`,
    task3BaseUrl: task3.url,
    timeoutMs: 500,
  });
  t.after(() => dashboard.close());
  const data = await (await fetch(`${dashboard.url}/api/dashboard`)).json();
  assert.equal(data.connections.emailOpenRate.status, 'FALLBACK');
  assert.match(data.connections.emailOpenRate.fallbackReason, /no stored manual import rows/);
  assert.equal(data.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
});

test('routing, method handling, reporting month validation, and no-store headers are enforced', async (t) => {
  const closedPort = await getClosedPort();
  const dashboard = await startDashboard({
    task2BaseUrl: `http://127.0.0.1:${closedPort}`,
    task3BaseUrl: `http://127.0.0.1:${closedPort}`,
    timeoutMs: 300,
  });
  t.after(() => dashboard.close());

  const pageRes = await fetch(`${dashboard.url}/dashboard?reportingMonth=2026-11`);
  assert.equal(pageRes.status, 200);
  assert.equal(pageRes.headers.get('cache-control'), 'no-store');
  assert.equal(pageRes.headers.get('x-content-type-options'), 'nosniff');

  const apiRes = await fetch(`${dashboard.url}/api/dashboard?reportingMonth=2026-11`);
  assert.equal(apiRes.status, 200);
  assert.match(apiRes.headers.get('content-type'), /application\/json/);
  assert.equal(apiRes.headers.get('cache-control'), 'no-store');

  const badMonth = await fetch(`${dashboard.url}/api/dashboard?reportingMonth=2026-12`);
  assert.equal(badMonth.status, 400);
  assert.equal((await badMonth.json()).error.code, 'UNSUPPORTED_REPORTING_MONTH');

  const post = await fetch(`${dashboard.url}/api/dashboard`, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET');

  const missing = await fetch(`${dashboard.url}/no-such-route`);
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'NOT_FOUND');
});

test('served screen never leaks personal data or placeholder values', async (t) => {
  const closedPort = await getClosedPort();
  const dashboard = await startDashboard({
    task2BaseUrl: `http://127.0.0.1:${closedPort}`,
    task3BaseUrl: `http://127.0.0.1:${closedPort}`,
    timeoutMs: 300,
  });
  t.after(() => dashboard.close());

  const html = await (await fetch(`${dashboard.url}/dashboard`)).text();
  const jsonText = await (await fetch(`${dashboard.url}/api/dashboard`)).text();
  for (const [name, text] of [['html', html], ['json', jsonText]]) {
    assert.equal(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text), false, `${name} must not contain email-like patterns`);
    assert.equal(/\b\d{10,}\b/.test(text), false, `${name} must not contain phone-like digit runs`);
    assert.equal(text.includes('undefined'), false, `${name} must not contain undefined`);
    assert.equal(text.includes('NaN'), false, `${name} must not contain NaN`);
  }
  const data = JSON.parse(jsonText);
  assert.deepEqual(Object.keys(data.websiteSessions.totals).sort(), [
    'averageSessions',
    'daysInMonth',
    'daysReported',
    'low',
    'missingDays',
    'peak',
    'sessions',
    'weekdayAverageSessions',
    'weekendAverageSessions',
  ]);
  assert.equal(Array.isArray(data.websiteSessions.series), true);
  assert.equal(data.websiteSessions.series.length, 30);
  assert.equal(data.emailOpenRate.campaigns.length, 5);
  assert.equal(data.emailOpenRate.officialAggregationConfirmed, false);
  assert.equal(data.websiteSessions.liveStatusLabel, 'LIVE GA4: PENDING AUTHORIZATION');
  assert.equal(data.emailOpenRate.liveStatusLabel, 'LIVE FLODESK: NOT CONNECTED');
});

test('saved working screen snapshot exists, is current in structure, and carries both displays and safety content', () => {
  assert.ok(fs.existsSync(snapshot.OUTPUT_HTML), 'public/dashboard.html should exist');
  assert.ok(fs.existsSync(snapshot.OUTPUT_JSON), 'public/dashboard-data.json should exist');
  const html = fs.readFileSync(snapshot.OUTPUT_HTML, 'utf8');
  const data = JSON.parse(fs.readFileSync(snapshot.OUTPUT_JSON, 'utf8'));
  assert.ok(html.length > 40000);
  for (const required of [
    'WORKING DASHBOARD SCREEN',
    'Website Sessions',
    'Email Open Rate',
    '16,381',
    '39.82%',
    'D1 · SOURCE &amp; REFRESH',
    'D2 · SOURCE &amp; REFRESH',
    'Refresh type: Automatic',
    'Refresh type: Manual',
    'AUTOMATIC REFRESH',
    'MANUAL UPLOAD',
    'Last refreshed',
    'Last uploaded',
    'SYNTHETIC DATASET.',
    'SIMULATED',
    'LIVE GA4: PENDING AUTHORIZATION',
    'LIVE FLODESK: NOT CONNECTED',
    'Task 2 automatic refresh',
    'Task 3 manual import',
    'Data connections',
    'Accessible text alternative — daily Website Sessions',
    'Accessible text alternative — campaign rows',
    'Organic Search Clicks',
    'Instagram Reach',
    'YouTube Video Views',
    'YouTube Watch Time (hours)',
    'Total Donation Amount (Aggregate)',
    'Successful Donation Count (Aggregate)',
    'DS-01',
    'DS-12',
    'TS2559',
    'Donor personal data check — every displayed chart reviewed',
  ]) {
    assert.ok(html.includes(required), `saved dashboard snapshot should include: ${required}`);
  }
  assert.equal((html.match(/<svg class="chart-svg"/g) || []).length, 2);
  assert.equal((html.match(/class="source-refresh"/g) || []).length, 2);
  assert.equal((html.match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length, 30);
  assert.equal(html.includes('undefined'), false);
  assert.equal(html.includes('NaN'), false);
  assert.equal(data.reportingMonth, '2026-11');
  assert.equal(data.websiteSessions.totals.sessions, 16381);
  assert.equal(data.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
  assert.ok(['CONNECTED', 'FALLBACK'].includes(data.connections.websiteSessions.status));
  assert.ok(['CONNECTED', 'FALLBACK'].includes(data.connections.emailOpenRate.status));
  assert.equal(data.sourceRefreshTaskRef, 'TS2558');
  assert.equal(data.dataSafetyTaskRef, 'TS2559');
  assert.equal(data.dataSafety.donorPersonalDataDisplayed, false);
  assert.equal(data.dataSafety.aggregateMeasuresOnly, true);
  assert.equal(data.dataSafety.donorRecordsUsedAsEvidence, false);
  assert.equal(data.sourceRefresh.websiteSessions.refreshModeDisplay, 'AUTOMATIC REFRESH');
  assert.equal(data.sourceRefresh.websiteSessions.refreshTypeLabel, 'Automatic');
  assert.equal(data.sourceRefresh.emailOpenRate.refreshModeDisplay, 'MANUAL UPLOAD');
  assert.equal(data.sourceRefresh.emailOpenRate.refreshTypeLabel, 'Manual');
  assert.equal(register.DATA_SAFETY_RULES.length, 12);
});
