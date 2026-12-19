'use strict';

const fs = require('node:fs');
const http = require('node:http');

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');
const connectors = require('./dashboard-connectors');
const { startDashboardServer } = require('./dashboard-server');
const snapshot = require('./build-dashboard-snapshot');

const lines = [];
let passed = 0;
let failed = 0;

function section(title) {
  lines.push('');
  lines.push(title);
}

function info(text) {
  lines.push(`   ${text}`);
}

function check(condition, label) {
  if (condition) {
    passed += 1;
    lines.push(`PASS  ${label}`);
  } else {
    failed += 1;
    lines.push(`FAIL  ${label}`);
  }
}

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

function buildTask2Payload(deltaPerDay, omitLast = false) {
  const ws = previewData.loadWebsiteSessions();
  let records = ws.series.map((point) => ({
    reportingDate: point.date,
    sessions: point.sessions + deltaPerDay,
    sourceSystem: 'GA4',
    dataMode: 'SYNTHETIC',
    sourceLabel: 'SYNTHETIC DATASET.',
    refreshedAt: point.date === '2026-11-30' ? '2026-12-19T10:15:00.000Z' : '2026-12-19T10:00:00.000Z',
  }));
  if (omitLast) records = records.slice(0, -1);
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
    sourceLabel: 'SYNTHETIC DATASET.',
    liveIntegrationStatus: 'PENDING_AUTHORIZATION',
    count: records.length,
    records,
  };
}

function buildTask3Payload(opensDelta) {
  const eo = previewData.loadEmailOpenRate();
  const campaigns = eo.campaigns.map((c) => {
    const opens = Math.min(c.emailsDelivered, c.uniqueOpens + opensDelta);
    const computed = previewData.round2((opens / c.emailsDelivered) * 100);
    return {
      campaignId: c.campaignId,
      campaignName: c.campaignName,
      sendDate: c.sendDate,
      reportingPeriod: '2026-11',
      dataLabel: 'SIMULATED',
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
    sourceLabel: 'Flodesk campaign performance CSV (manual upload)',
    metric: 'Email Open Rate',
    dataLabel: 'SIMULATED',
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

async function startStub(getPayload) {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push({ method: req.method, url: req.url });
    const payload = getPayload();
    const body = JSON.stringify(payload);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
    });
    res.end(body);
  });
  const started = await listen(server);
  return { ...started, requests, close: () => closeServer(started.server) };
}

async function startDashboard(connectorOptions) {
  const started = await startDashboardServer({ host: '127.0.0.1', port: 0, connectorOptions });
  return { ...started, close: () => closeServer(started.server) };
}

async function main() {
  lines.push('Task 4 Subtask 3 — dashboard source and refresh type evidence');
  lines.push(`Captured at: ${new Date().toISOString()}`);
  lines.push(`Node version: ${process.version}`);
  lines.push(`Base screen task: ${connectors.SCREEN_TASK_REF} · Source/refresh task: TS2558 · ${register.MILESTONE} · ${register.TASK_NAME}`);
  lines.push('Subtask 3: Show data source and refresh type — every displayed measure shows its source and whether it is automatic or manual');
  lines.push(`Rubric: ${connectors.SCREEN_RUBRIC}`);
  lines.push(`Reporting month: ${register.REPORTING_MONTH} (${register.REPORTING_MONTH_LABEL}), ${register.REPORTING_MONTH_RULE}`);
  lines.push('Data: D1 SYNTHETIC DATASET. (synthetic GA4-style test route) · D2 SIMULATED (Flodesk manual CSV sample)');
  lines.push('Live platform status: LIVE GA4: PENDING AUTHORIZATION · LIVE FLODESK: NOT CONNECTED');

  const snapshotHtml = fs.readFileSync(snapshot.OUTPUT_HTML, 'utf8');
  const snapshotData = JSON.parse(fs.readFileSync(snapshot.OUTPUT_JSON, 'utf8'));

  section('1. Working screen artefact and key-information register');
  info(`Saved working screen: coding/public/dashboard.html (${Buffer.byteLength(snapshotHtml)} bytes)`);
  info(`Saved data output:   coding/public/dashboard-data.json (${Buffer.byteLength(JSON.stringify(snapshotData))} bytes)`);
  info(`Selected measures: D1 Website Sessions (${register.DATA_LABELS.WEBSITE_SESSIONS}) · D2 Email Open Rate (${register.DATA_LABELS.EMAIL_OPEN_RATE})`);
  check(
    fs.existsSync(snapshot.OUTPUT_HTML) &&
      snapshotHtml.includes('WORKING DASHBOARD SCREEN') &&
      snapshotHtml.includes('Website Sessions') &&
      snapshotHtml.includes('Email Open Rate'),
    'Working dashboard HTML exists and displays both chosen measures',
  );
  check(
    snapshotData.reportingMonth === '2026-11' &&
      snapshotData.websiteSessions.totals.sessions === 16381 &&
      snapshotData.emailOpenRate.totals.weightedOpenRateDisplay === '39.82%',
    'Saved data output carries the validated November 2026 figures (16,381 sessions; 39.82% demonstration open rate)',
  );
  check(
    snapshotHtml.includes('Accessible text alternative — daily Website Sessions') &&
      snapshotHtml.includes('Accessible text alternative — campaign rows') &&
      (snapshotHtml.match(/<svg class="chart-svg"/g) || []).length === 2 &&
      (snapshotHtml.match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length === 30,
    'Working screen includes both zero-based charts with accessible 30-day and 5-campaign text alternatives',
  );
  check(
    snapshotHtml.includes('DS-01') &&
      snapshotHtml.includes('DS-12') &&
      snapshotHtml.includes('Organic Search Clicks') &&
      snapshotHtml.includes('LIVE GA4: PENDING AUTHORIZATION') &&
      snapshotHtml.includes('LIVE FLODESK: NOT CONNECTED') &&
      snapshotHtml.includes('DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION'),
    'Working screen shows visible labels, live statuses, deferred measures, A-04 formula caveat, and 12 safety rules',
  );

  const closedPort = await getClosedPort();
  const fallbackDashboard = await startDashboard({
    task2BaseUrl: `http://127.0.0.1:${closedPort}`,
    task3BaseUrl: `http://127.0.0.1:${closedPort}`,
    timeoutMs: 500,
  });

  try {
    section('2. Fallback mode (Task 2 / Task 3 local APIs not reachable)');
    const response = await fetch(`${fallbackDashboard.url}/api/dashboard`);
    const data = await response.json();
    const html = await (await fetch(`${fallbackDashboard.url}/dashboard`)).text();
    info(`GET /api/dashboard -> HTTP ${response.status}`);
    info(`D1 connection: ${data.connections.websiteSessions.badge}`);
    info(`   origin used: ${data.connections.websiteSessions.originUsed}`);
    info(`   endpoint tried: ${data.connections.websiteSessions.endpointTried}`);
    info(`   fallback reason: ${data.connections.websiteSessions.fallbackReason}`);
    info(`   values: ${data.websiteSessions.totals.sessions} sessions across ${data.websiteSessions.totals.daysReported}/30 days · ${data.websiteSessions.dataLabel} · ${data.websiteSessions.liveStatusLabel}`);
    info(`D2 connection: ${data.connections.emailOpenRate.badge}`);
    info(`   origin used: ${data.connections.emailOpenRate.originUsed}`);
    info(`   endpoint tried: ${data.connections.emailOpenRate.endpointTried}`);
    info(`   fallback reason: ${data.connections.emailOpenRate.fallbackReason}`);
    info(`   values: ${data.emailOpenRate.totals.weightedOpenRateDisplay} demonstration weighted open rate · ${data.emailOpenRate.dataLabel} · ${data.emailOpenRate.liveStatusLabel}`);
    check(
      data.connections.websiteSessions.status === 'FALLBACK' &&
        data.connections.websiteSessions.usedFallback === true &&
        data.websiteSessions.totals.sessions === 16381 &&
        /ECONNREFUSED/.test(data.connections.websiteSessions.fallbackReason),
      'When Task 2 API is unreachable, D1 falls back to the labelled Task 2 snapshot (16,381 sessions) and records the reason',
    );
    check(
      data.connections.emailOpenRate.status === 'FALLBACK' &&
        data.connections.emailOpenRate.usedFallback === true &&
        data.emailOpenRate.totals.weightedOpenRateDisplay === '39.82%' &&
        /ECONNREFUSED/.test(data.connections.emailOpenRate.fallbackReason),
      'When Task 3 API is unreachable, D2 falls back to the labelled Task 3 sample (39.82%) and records the reason',
    );
    check(
      html.includes('FALLBACK · LABELLED TASK 2 SNAPSHOT') &&
        html.includes('FALLBACK · LABELLED TASK 3 SAMPLE') &&
        html.includes('Task 2 automatic refresh API request failed (ECONNREFUSED)') &&
        html.includes('Task 3 manual import API request failed (ECONNREFUSED)'),
      'Rendered fallback screen visibly shows fallback badges and reasons for both displays',
    );
    check(
      (html.match(/<svg class="chart-svg"/g) || []).length === 2 &&
        (html.match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length === 30 &&
        html.includes('16,381') &&
        html.includes('39.82%') &&
        html.includes('SIM-2026-11-05') &&
        !html.includes('undefined') &&
        !html.includes('NaN'),
      'Fallback screen renders both charts, 30 daily table rows, 5 campaign rows, and no placeholder values',
    );
    check(
      response.headers.get('x-asip-source-refresh-task') === 'TS2558' &&
        data.sourceRefreshTaskRef === 'TS2558' &&
        data.sourceRefresh.websiteSessions.refreshMode === 'AUTOMATIC' &&
        data.sourceRefresh.websiteSessions.refreshModeDisplay === 'AUTOMATIC REFRESH' &&
        data.sourceRefresh.websiteSessions.refreshTypeLabel === 'Automatic' &&
        data.sourceRefresh.websiteSessions.lastRefreshLabel === '2026-12-13 00:00:00 UTC' &&
        data.sourceRefresh.emailOpenRate.refreshMode === 'MANUAL' &&
        data.sourceRefresh.emailOpenRate.refreshModeDisplay === 'MANUAL UPLOAD' &&
        data.sourceRefresh.emailOpenRate.refreshTypeLabel === 'Manual' &&
        data.sourceRefresh.emailOpenRate.lastRefreshAt === null,
      'API output carries TS2558 source/refresh labels: D1 Automatic with timestamp; D2 Manual upload with no upload recorded',
    );
    check(
      (html.match(/class="source-refresh"/g) || []).length === 2 &&
        (html.match(/class="measure-refresh /g) || []).length === 2 &&
        html.includes('data-display-id="D1" data-refresh-type="automatic"') &&
        html.includes('data-display-id="D2" data-refresh-type="manual"') &&
        html.includes('aria-label="Refresh type: Automatic"') &&
        html.includes('aria-label="Refresh type: Manual"') &&
        html.includes('D1 · SOURCE &amp; REFRESH') &&
        html.includes('D2 · SOURCE &amp; REFRESH') &&
        html.includes('Google Analytics 4 (GA4)') &&
        html.includes('AUTOMATIC REFRESH') &&
        html.includes('Flodesk') &&
        html.includes('MANUAL UPLOAD') &&
        html.includes('Last refreshed') &&
        html.includes('Last uploaded') &&
        html.includes('Not available — no manual upload batch connected'),
      'Rendered screen shows a clear Automatic label on D1 and Manual label on D2 beside each measure, with visible source and refresh details',
    );
    check(
      !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html) &&
        !/\b\d{10,}\b/.test(html) &&
        !/TOTAL ACROSS PLATFORMS/i.test(html) &&
        !/ALL CHANNELS COMBINED/i.test(html),
      'Fallback screen contains no personal-data patterns and no cross-platform combined total',
    );
  } finally {
    await fallbackDashboard.close();
  }

  let task2Delta = 100;
  let task3Delta = 100;
  const task2Stub = await startStub(() => buildTask2Payload(task2Delta));
  const task3Stub = await startStub(() => buildTask3Payload(task3Delta));
  const connectedDashboard = await startDashboard({
    task2BaseUrl: task2Stub.url,
    task3BaseUrl: task3Stub.url,
    timeoutMs: 1000,
  });

  try {
    section('3. Connected mode (contract-faithful local HTTP test doubles for Task 2 / Task 3 output shapes)');
    info('Note: these upstream servers are local HTTP test doubles that mirror the Task 2 and Task 3 API response contracts,');
    info('      with deliberately adjusted values to prove the screen displays upstream values rather than hard-coded snapshot values.');
    const response = await fetch(`${connectedDashboard.url}/api/dashboard`);
    const data = await response.json();
    const html = await (await fetch(`${connectedDashboard.url}/dashboard`)).text();
    info(`Task 2 double requests: ${task2Stub.requests.map((r) => `${r.method} ${r.url}`).join(', ')}`);
    info(`Task 3 double requests: ${task3Stub.requests.map((r) => `${r.method} ${r.url}`).join(', ')}`);
    info(`D1 connection: ${data.connections.websiteSessions.badge}`);
    info(`   values from upstream: ${data.websiteSessions.totals.sessions} sessions (base snapshot 16,381 + 100/day × 30 days)`);
    info(`   latest refreshedAt used: ${data.websiteSessions.generatedAt}`);
    info(`D2 connection: ${data.connections.emailOpenRate.badge}`);
    info(`   batch: ${data.connections.emailOpenRate.batch.batchId} · ${data.connections.emailOpenRate.batch.fileName}`);
    info(`   values from upstream: ${data.emailOpenRate.totals.weightedOpenRateDisplay} weighted open rate (adjusted test value)`);
    check(
      task2Stub.requests.some((r) => r.method === 'GET' && r.url === '/api/website-sessions?limit=366') &&
        data.connections.websiteSessions.status === 'CONNECTED' &&
        data.connections.websiteSessions.mode === 'AUTOMATIC_REFRESH_API' &&
        data.websiteSessions.totals.sessions === 19381,
      'D1 reads the Task 2 GET /api/website-sessions output; connected screen uses the upstream value 19,381',
    );
    check(
      task3Stub.requests.some((r) => r.method === 'GET' && r.url === '/api/dashboard/email-open-rate?reportingPeriod=2026-11') &&
        data.connections.emailOpenRate.status === 'CONNECTED' &&
        data.connections.emailOpenRate.mode === 'MANUAL_IMPORT_API' &&
        data.emailOpenRate.totals.weightedOpenRateDisplay === '42.26%' &&
        data.connections.emailOpenRate.batch.batchId === 'MIMP-0007',
      'D2 reads the Task 3 GET /api/dashboard/email-open-rate output; connected screen uses the upstream value 42.26% and batch MIMP-0007',
    );
    check(
      html.includes('CONNECTED · TASK 2 AUTOMATIC REFRESH API') &&
        html.includes('CONNECTED · TASK 3 MANUAL IMPORT API') &&
        html.includes('19,381') &&
        html.includes('42.26%') &&
        !html.includes('16,381') &&
        !html.includes('39.82%') &&
        !html.includes('FALLBACK ·'),
      'Rendered connected screen shows connected badges and upstream values on both panels without fallback badges',
    );
    check(
      html.includes('SYNTHETIC DATASET.') &&
        html.includes('SIMULATED') &&
        html.includes('LIVE GA4: PENDING AUTHORIZATION') &&
        html.includes('LIVE FLODESK: NOT CONNECTED') &&
        html.includes('DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION') &&
        html.includes('MIMP-0007') &&
        html.includes('Both outputs are connected to their local Task 2 / Task 3 APIs.'),
      'Connected screen keeps honest data labels, live-platform statuses, A-04 caveat, and batch provenance visible',
    );
    check(
      data.sourceRefresh.websiteSessions.lastRefreshLabel === '2026-12-19 10:15:00 UTC' &&
        data.sourceRefresh.emailOpenRate.lastRefreshLabel === '2026-12-19 11:30:00 UTC' &&
        /MIMP-0007/.test(data.sourceRefresh.emailOpenRate.lastRefreshNote) &&
        /flodesk-nov-2026-upload\.csv/.test(data.sourceRefresh.emailOpenRate.lastRefreshNote) &&
        html.includes('2026-12-19 10:15:00 UTC') &&
        html.includes('2026-12-19 11:30:00 UTC') &&
        html.includes('MANUAL UPLOAD') &&
        html.includes('AUTOMATIC REFRESH') &&
        html.includes('aria-label="Refresh type: Automatic"') &&
        html.includes('aria-label="Refresh type: Manual"'),
      'Connected screen shows D1 Automatic refresh and D2 Manual upload labels with both timestamps and batch/file provenance',
    );

    task2Delta = 10;
    task3Delta = 50;
    const refreshed = await (await fetch(`${connectedDashboard.url}/api/dashboard`)).json();
    info(`After upstream values changed: D1 ${refreshed.websiteSessions.totals.sessions} sessions · D2 ${refreshed.emailOpenRate.totals.weightedOpenRateDisplay}`);
    check(
      refreshed.websiteSessions.totals.sessions === 16681 &&
        refreshed.emailOpenRate.totals.weightedOpenRateDisplay !== '42.26%' &&
        refreshed.emailOpenRate.totals.weightedOpenRateDisplay !== '39.82%',
      'Refreshing the screen re-reads upstream outputs on request (16,681 sessions and changed open rate appear)',
    );
  } finally {
    await connectedDashboard.close();
    await task2Stub.close();
    await task3Stub.close();
  }

  const malformedTask2 = await startStub(() => buildTask2Payload(100, true));
  const closedPort2 = await getClosedPort();
  const malformedDashboard = await startDashboard({
    task2BaseUrl: malformedTask2.url,
    task3BaseUrl: `http://127.0.0.1:${closedPort2}`,
    timeoutMs: 500,
  });
  try {
    section('4. Guard rails when an upstream output is not ready or invalid');
    const data = await (await fetch(`${malformedDashboard.url}/api/dashboard`)).json();
    info(`Task 2 incomplete output (29 of 30 November rows) -> ${data.connections.websiteSessions.badge}`);
    info(`   reason: ${data.connections.websiteSessions.fallbackReason}`);
    info(`   value used: ${data.websiteSessions.totals.sessions} (labelled fallback snapshot, not a fabricated value)`);
    check(
      data.connections.websiteSessions.status === 'FALLBACK' &&
        data.websiteSessions.totals.sessions === 16381 &&
        /expected 30 stored daily records for 2026-11, found 29/.test(data.connections.websiteSessions.fallbackReason),
      'Incomplete Task 2 output is rejected and the screen falls back to the labelled snapshot with an explicit reason',
    );
  } finally {
    await malformedDashboard.close();
    await malformedTask2.close();
  }

  section('5. Result');
  info(`Checks passed: ${passed}/${passed + failed}`);
  info('The working screen displays the two chosen measures using available automatic, manual, or labelled sample data.');
  info('Every displayed measure shows its data source and refresh type; manual uploads are marked MANUAL UPLOAD and timestamps are shown where available.');
  info('No live GA4 or Flodesk connection is claimed; all fallback reasons are visible on screen.');

  console.log(lines.join('\n'));
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`Dashboard evidence run failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
