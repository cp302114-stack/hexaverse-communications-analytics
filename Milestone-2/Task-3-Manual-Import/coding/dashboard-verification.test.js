'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  startServer,
  UPLOAD_ROUTE,
  DASHBOARD_VIEW_ROUTE,
  DASHBOARD_API_ROUTE,
} = require('./manual-upload-server');
const { createManualImportStore } = require('./manual-import-store');
const { round2, formatPct } = require('./dashboard-metric');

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

test('dashboard view shows a labelled empty state before any manual upload', async () => {
  await withServer(async ({ url }) => {
    const { response, payload } = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'NO_DATA');
    assert.equal(payload.view, 'EMAIL_OPEN_RATE_OVERVIEW');
    assert.equal(payload.metric, 'Email Open Rate');
    assert.equal(payload.hasData, false);
    assert.equal(payload.metricCard, null);
    assert.equal(payload.totals.campaigns, 0);
    assert.equal(payload.sourceSystem, 'Flodesk');
    assert.equal(payload.source.system, 'Flodesk');
    assert.equal(payload.source.liveConnectionStatus, 'NOT_CONNECTED');
    assert.equal(payload.refresh.mode, 'MANUAL');
    assert.equal(payload.refresh.refreshLabel, 'MANUAL REFRESH');
    assert.equal(payload.refresh.refreshStatus, 'AWAITING_MANUAL_UPLOAD');
    assert.equal(payload.refresh.autoRefreshEnabled, false);
    assert.equal(payload.refresh.liveConnectionStatus, 'NOT_CONNECTED');
    assert.equal(payload.refresh.lastManualImportBatchId, null);
    assert.match(payload.refresh.message, /manual upload route/i);
    assert.equal(payload.campaigns.length, 0);
  });
});

test('dashboard view displays Email Open Rate 39.82% matching the uploaded input', async () => {
  await withServer(async ({ url }) => {
    const upload = await uploadMultipart(url);
    assert.equal(upload.response.status, 200);

    const { response, payload } = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'OK');
    assert.equal(payload.view, 'EMAIL_OPEN_RATE_OVERVIEW');
    assert.equal(payload.metric, 'Email Open Rate');
    assert.equal(payload.reportingPeriod, '2026-11');
    assert.equal(payload.hasData, true);
    assert.equal(payload.manual, true);
    assert.equal(payload.importMode, 'MANUAL');
    assert.equal(payload.routeType, 'MANUAL_UPLOAD');
    assert.equal(payload.importRouteLabel, 'MANUAL IMPORT');
    assert.equal(payload.sourceSystem, 'Flodesk');
    assert.match(payload.sourceLabel, /manual upload/i);
    assert.equal(payload.dataLabel, 'SIMULATED');
    assert.equal(payload.simulated, true);
    assert.equal(payload.liveConnectionStatus, 'NOT_CONNECTED');
    assert.match(payload.disclaimer, /SIMULATED SAMPLE/);

    const card = payload.metricCard;
    assert.equal(card.metric, 'Email Open Rate');
    assert.equal(card.displayValue, '39.82%');
    assert.equal(card.valuePct, 39.82);
    assert.equal(card.expectedDisplayValue, '39.82%');
    assert.equal(card.expectedValuePct, 39.82);
    assert.equal(card.matchesExpected, true);
    assert.equal(card.comparison.displayedValue, '39.82%');
    assert.equal(card.comparison.expectedValue, '39.82%');
    assert.equal(card.comparison.differencePctPoints, 0);
    assert.equal(card.comparison.result, 'MATCH');
    assert.deepEqual(card.comparison.inputTotals, {
      campaigns: 5,
      emailsDelivered: 20450,
      uniqueOpens: 8143,
    });
    assert.equal(card.comparison.expression, '8,143 / 20,450 * 100');
    assert.equal(card.formula, 'SUM(unique_opens) / SUM(emails_delivered) * 100');
    assert.equal(card.formulaStatus, 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION');
    assert.equal(card.officialAggregationConfirmed, false);
    assert.match(card.formulaDescription, /Assumption A-04/);
    assert.equal(card.alternativeAggregation.method, 'SIMPLE_AVERAGE_OF_REPORTED_CAMPAIGN_RATES');
    assert.equal(card.alternativeAggregation.displayValue, '39.00%');
    assert.equal(card.alternativeAggregation.differenceVsDisplayedPctPoints, 0.82);
    assert.equal(payload.totals.campaigns, 5);
    assert.equal(payload.totals.emailsDelivered, 20450);
    assert.equal(payload.totals.uniqueOpens, 8143);
  });
});

test('dashboard visibly identifies source and manual refresh status with the last upload batch', async () => {
  await withServer(async ({ url }) => {
    const upload = await uploadMultipart(url);
    const { payload } = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(payload.source.system, 'Flodesk');
    assert.equal(payload.source.importRouteLabel, 'MANUAL IMPORT');
    assert.equal(payload.source.liveConnectionStatus, 'NOT_CONNECTED');
    assert.match(payload.source.connectionLabel, /NOT CONNECTED/);
    assert.equal(payload.refresh.mode, 'MANUAL');
    assert.equal(payload.refresh.refreshMode, 'MANUAL');
    assert.equal(payload.refresh.refreshLabel, 'MANUAL REFRESH');
    assert.equal(payload.refresh.refreshStatus, 'MANUALLY_REFRESHED');
    assert.equal(payload.refresh.manualRefreshRequired, true);
    assert.equal(payload.refresh.autoRefreshEnabled, false);
    assert.equal(payload.refresh.liveConnectionStatus, 'NOT_CONNECTED');
    assert.equal(payload.refresh.lastManualImportBatchId, 'MIMP-0001');
    assert.equal(payload.refresh.lastManualImportAt, upload.payload.importedAt);
    assert.equal(payload.refresh.lastManualImportFileName, SAMPLE_FILENAME);
    assert.match(payload.refresh.message, /manual upload route/i);
    assert.match(payload.refresh.message, /No automatic refresh/i);
  });
});

test('every campaign input row matches its displayed campaign open rate', async () => {
  await withServer(async ({ url }) => {
    await uploadMultipart(url);
    const { payload } = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(payload.campaigns.length, 5);
    const expectedInputs = [
      ['SIM-2026-11-01', 4200, 1680, 40],
      ['SIM-2026-11-02', 3900, 1404, 36],
      ['SIM-2026-11-03', 4500, 1935, 43],
      ['SIM-2026-11-04', 5100, 2244, 44],
      ['SIM-2026-11-05', 2750, 880, 32],
    ];
    payload.campaigns.forEach((campaign, index) => {
      const [campaignId, delivered, opens, reported] = expectedInputs[index];
      assert.equal(campaign.campaignId, campaignId);
      assert.equal(campaign.dataLabel, 'SIMULATED');
      assert.equal(campaign.manual, true);
      assert.equal(campaign.importMode, 'MANUAL');
      assert.equal(campaign.sourceSystem, 'Flodesk');
      assert.equal(campaign.input.emailsDelivered, delivered);
      assert.equal(campaign.input.uniqueOpens, opens);
      assert.equal(campaign.input.reportedOpenRatePct, reported);
      assert.equal(campaign.input.reportedOpenRateDisplay, `${reported.toFixed(2)}%`);
      assert.equal(campaign.displayed.computedOpenRatePct, reported);
      assert.equal(campaign.displayed.computedOpenRateDisplay, `${reported.toFixed(2)}%`);
      assert.equal(campaign.comparison.differencePctPoints, 0);
      assert.equal(campaign.comparison.matchesInput, true);
    });
  });
});

test('repeat upload updates the manual refresh batch without changing the displayed value', async () => {
  await withServer(async ({ url }) => {
    const first = await uploadMultipart(url);
    assert.equal(first.response.status, 200);
    const firstDash = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(firstDash.payload.refresh.lastManualImportBatchId, 'MIMP-0001');
    assert.equal(firstDash.payload.metricCard.displayValue, '39.82%');

    const second = await uploadMultipart(url);
    assert.equal(second.response.status, 200);
    assert.equal(second.payload.importBatchId, 'MIMP-0002');
    const secondDash = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(secondDash.payload.metricCard.displayValue, '39.82%');
    assert.equal(secondDash.payload.metricCard.matchesExpected, true);
    assert.equal(secondDash.payload.refresh.lastManualImportBatchId, 'MIMP-0002');
    assert.equal(secondDash.payload.totals.campaigns, 5);
    assert.equal(secondDash.payload.totals.emailsDelivered, 20450);
    assert.equal(secondDash.payload.totals.uniqueOpens, 8143);
  });
});

test('failed upload after success leaves the dashboard metric and last successful batch intact', async () => {
  await withServer(async ({ url }) => {
    const ok = await uploadMultipart(url);
    assert.equal(ok.response.status, 200);
    const failed = await uploadMultipart(
      url,
      SAMPLE_CSV.replace('2026-11-04', '2026-11-31'),
      'bad-date.csv',
    );
    assert.equal(failed.response.status, 422);

    const { payload } = await getJson(`${url}${DASHBOARD_API_ROUTE}`);
    assert.equal(payload.status, 'OK');
    assert.equal(payload.metricCard.displayValue, '39.82%');
    assert.equal(payload.metricCard.matchesExpected, true);
    assert.equal(payload.totals.campaigns, 5);
    assert.equal(payload.refresh.lastManualImportBatchId, 'MIMP-0001');
    assert.equal(payload.refresh.lastManualImportFileName, SAMPLE_FILENAME);
  });
});

test('dashboard supports reportingPeriod selection and validates the period', async () => {
  await withServer(async ({ url }) => {
    const empty = await getJson(`${url}${DASHBOARD_API_ROUTE}?reportingPeriod=2026-10`);
    assert.equal(empty.response.status, 200);
    assert.equal(empty.payload.status, 'NO_DATA');
    assert.equal(empty.payload.reportingPeriod, '2026-10');
    assert.equal(empty.payload.hasData, false);

    const invalid = await getJson(`${url}${DASHBOARD_API_ROUTE}?reportingPeriod=2026-13`);
    assert.equal(invalid.response.status, 400);
    assert.equal(invalid.payload.error.code, 'INVALID_REPORTING_PERIOD');

    await uploadMultipart(url);
    const selected = await getJson(`${url}${DASHBOARD_API_ROUTE}?reportingPeriod=2026-11`);
    assert.equal(selected.response.status, 200);
    assert.equal(selected.payload.status, 'OK');
    assert.equal(selected.payload.metricCard.displayValue, '39.82%');
  });
});

test('GET /dashboard serves the dashboard view and GET / links to it', async () => {
  await withServer(async ({ url }) => {
    const dashboard = await fetch(`${url}${DASHBOARD_VIEW_ROUTE}`);
    assert.equal(dashboard.status, 200);
    assert.match(dashboard.headers.get('content-type'), /text\/html/);
    const html = await dashboard.text();
    assert.match(html, /Email Open Rate/);
    assert.match(html, /MANUAL REFRESH/);
    assert.match(html, /Manual refresh/i);
    assert.match(html, /Flodesk/);
    assert.match(html, /Live Flodesk: not connected/i);
    assert.match(html, /SIMULATED/);
    assert.match(html, /Expected value from input/);
    assert.match(html, /Source and manual refresh status/);
    assert.match(html, /\/api\/dashboard\/email-open-rate/);
    assert.match(html, /Open manual upload console/);
    assert.match(html, /Remaining limitations/);

    const consoleResponse = await fetch(`${url}/`);
    const consoleHtml = await consoleResponse.text();
    assert.match(consoleHtml, /href="\/dashboard"/);
    assert.match(consoleHtml, /Open dashboard view/i);

    const api = await getJson(`${url}/api`);
    assert.ok(api.payload.endpoints.some((entry) => entry.path === DASHBOARD_VIEW_ROUTE));
    assert.ok(
      api.payload.endpoints.some((entry) => entry.path.startsWith(DASHBOARD_API_ROUTE)),
    );
  });
});

test('metric rounding helpers format percentages consistently', () => {
  assert.equal(round2(8143 / 20450 * 100), 39.82);
  assert.equal(formatPct(39.82), '39.82%');
  assert.equal(formatPct(40), '40.00%');
  assert.equal(formatPct(null), '—');
});
