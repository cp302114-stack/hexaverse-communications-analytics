#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  startServer,
  UPLOAD_ROUTE,
  DASHBOARD_VIEW_ROUTE,
  DASHBOARD_API_ROUTE,
} = require('./manual-upload-server');
const { createManualImportStore } = require('./manual-import-store');

const SAMPLE_PATH = path.join(
  __dirname,
  'samples',
  'flodesk-email-open-rate-2026-11-SIMULATED.csv',
);
const SAMPLE_FILENAME = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';

async function main() {
  const checks = [];
  const check = (name, condition, detail = '') => {
    checks.push({ name, pass: Boolean(condition) });
    console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  };

  console.log('Dashboard verification evidence');
  console.log(`Captured at: ${new Date().toISOString()}`);
  console.log(`Node version: ${process.version}`);
  console.log('Data label: SIMULATED fictional campaign sample only');
  console.log('Live Flodesk connection: NOT_CONNECTED');
  console.log('');

  const started = await startServer({
    host: '127.0.0.1',
    port: 0,
    store: createManualImportStore(),
  });
  const { url } = started;

  try {
    console.log(`Local route: ${url}`);
    console.log(`Dashboard view: GET ${url}${DASHBOARD_VIEW_ROUTE}`);
    console.log(`Dashboard API:  GET ${url}${DASHBOARD_API_ROUTE}`);
    console.log('');

    console.log('1. Dashboard before any manual upload');
    const emptyResponse = await fetch(`${url}${DASHBOARD_API_ROUTE}`);
    const empty = await emptyResponse.json();
    console.log(`   HTTP ${emptyResponse.status} · status=${empty.status} · hasData=${empty.hasData}`);
    console.log(`   source=${empty.source.system} · live=${empty.source.liveConnectionStatus} · refresh=${empty.refresh.refreshLabel} · refreshStatus=${empty.refresh.refreshStatus}`);
    check('Empty dashboard returns HTTP 200 NO_DATA', emptyResponse.status === 200 && empty.status === 'NO_DATA');
    check('Empty dashboard still labels source Flodesk and MANUAL REFRESH', empty.source.system === 'Flodesk' && empty.refresh.refreshLabel === 'MANUAL REFRESH');
    console.log('');

    console.log('2. Manual upload of the simulated sample');
    const csv = fs.readFileSync(SAMPLE_PATH, 'utf8');
    const form = new FormData();
    form.append('file', new Blob([csv], { type: 'text/csv' }), SAMPLE_FILENAME);
    const uploadResponse = await fetch(`${url}${UPLOAD_ROUTE}`, {
      method: 'POST',
      body: form,
    });
    const upload = await uploadResponse.json();
    console.log(`   HTTP ${uploadResponse.status} · status=${upload.status} · batch=${upload.importBatchId} · reportingPeriod=${upload.reportingPeriod}`);
    console.log(`   received=${upload.summary.received} inserted=${upload.summary.inserted} updated=${upload.summary.updated} stored=${upload.summary.totalStoredRecords}`);
    check('Manual upload accepted the simulated sample', uploadResponse.status === 200 && upload.status === 'SUCCESS' && upload.summary.totalStoredRecords === 5);
    console.log('');

    console.log('3. Dashboard after manual upload — chosen metric and expected value');
    const dashResponse = await fetch(`${url}${DASHBOARD_API_ROUTE}`);
    const dash = await dashResponse.json();
    console.log(`   HTTP ${dashResponse.status} · status=${dash.status} · view=${dash.view}`);
    console.log(`   metric=${dash.metric} · reportingPeriod=${dash.reportingPeriod} · dataLabel=${dash.dataLabel} · simulated=${dash.simulated}`);
    console.log(`   displayed=${dash.metricCard.displayValue} · expectedFromInput=${dash.metricCard.expectedDisplayValue} · differencePctPoints=${dash.metricCard.comparison.differencePctPoints} · result=${dash.metricCard.comparison.result}`);
    console.log(`   input totals: campaigns=${dash.metricCard.comparison.inputTotals.campaigns}, emailsDelivered=${dash.metricCard.comparison.inputTotals.emailsDelivered}, uniqueOpens=${dash.metricCard.comparison.inputTotals.uniqueOpens}`);
    console.log(`   calculation from input: ${dash.metricCard.comparison.expression} = ${dash.metricCard.comparison.expectedValue}`);
    console.log(`   formula: ${dash.metricCard.formula}`);
    console.log(`   formula status: ${dash.metricCard.formulaStatus} (officialAggregationConfirmed=${dash.metricCard.officialAggregationConfirmed})`);
    console.log(`   simple average transparency check: ${dash.metricCard.alternativeAggregation.displayValue} (difference vs displayed ${dash.metricCard.alternativeAggregation.differenceVsDisplayedPctPoints.toFixed(2)} pp)`);
    check('Chosen metric Email Open Rate appears with expected value 39.82%', dash.metric === 'Email Open Rate' && dash.metricCard.displayValue === '39.82%' && dash.metricCard.expectedDisplayValue === '39.82%');
    check('Displayed value matches input comparison', dash.metricCard.matchesExpected === true && dash.metricCard.comparison.result === 'MATCH' && dash.metricCard.comparison.differencePctPoints === 0);
    check('Input totals are 5 campaigns / 20,450 delivered / 8,143 opens', dash.metricCard.comparison.inputTotals.campaigns === 5 && dash.metricCard.comparison.inputTotals.emailsDelivered === 20450 && dash.metricCard.comparison.inputTotals.uniqueOpens === 8143);
    check('Aggregation limitation is explicit (Assumption A-04, demonstration only)', /Assumption A-04/.test(dash.metricCard.formulaDescription) && dash.metricCard.formulaStatus === 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION' && dash.metricCard.officialAggregationConfirmed === false);
    console.log('');

    console.log('4. Dashboard source and manual refresh status');
    console.log(`   source=${dash.source.system} · sourceLabel=${dash.source.label}`);
    console.log(`   importMode=${dash.importMode} · routeType=${dash.routeType} · importRouteLabel=${dash.importRouteLabel}`);
    console.log(`   refreshLabel=${dash.refresh.refreshLabel} · refreshStatus=${dash.refresh.refreshStatus} · autoRefreshEnabled=${dash.refresh.autoRefreshEnabled}`);
    console.log(`   lastManualImportBatchId=${dash.refresh.lastManualImportBatchId} · lastManualImportAt=${dash.refresh.lastManualImportAt} · file=${dash.refresh.lastManualImportFileName}`);
    console.log(`   liveConnectionStatus=${dash.refresh.liveConnectionStatus}`);
    console.log(`   refresh message: ${dash.refresh.message}`);
    check('Dashboard visibly identifies source Flodesk and manual import mode', dash.source.system === 'Flodesk' && dash.manual === true && dash.importMode === 'MANUAL' && dash.routeType === 'MANUAL_UPLOAD');
    check('Dashboard visibly identifies MANUAL REFRESH status and last batch', dash.refresh.refreshLabel === 'MANUAL REFRESH' && dash.refresh.refreshStatus === 'MANUALLY_REFRESHED' && dash.refresh.lastManualImportBatchId === 'MIMP-0001' && dash.refresh.autoRefreshEnabled === false);
    check('Dashboard keeps LIVE FLODESK: NOT CONNECTED visible', dash.liveConnectionStatus === 'NOT_CONNECTED' && dash.refresh.liveConnectionStatus === 'NOT_CONNECTED' && dash.source.liveConnectionStatus === 'NOT_CONNECTED');
    check('Dashboard keeps SIMULATED data label visible', dash.dataLabel === 'SIMULATED' && dash.simulated === true);
    console.log('');

    console.log('5. Campaign input rows compared with displayed campaign values');
    for (const campaign of dash.campaigns) {
      console.log(
        `   ${campaign.campaignId} · delivered=${campaign.input.emailsDelivered} · opens=${campaign.input.uniqueOpens} · inputReported=${campaign.input.reportedOpenRateDisplay} · displayed=${campaign.displayed.computedOpenRateDisplay} · match=${campaign.comparison.matchesInput}`,
      );
    }
    check('All 5 campaign rows display the expected computed rate and match input', dash.campaigns.length === 5 && dash.campaigns.every((campaign) => campaign.comparison.matchesInput === true && campaign.comparison.differencePctPoints === 0));
    console.log('');

    console.log('6. Remaining limitations printed by the dashboard payload');
    for (const limitation of dash.limitations) {
      console.log(`   - ${limitation}`);
    }
    check('Remaining limitations include aggregation rule, simulated data, manual in-memory refresh, and tolerance', dash.limitations.length === 4 && dash.limitations.some((item) => /Assumption A-04/.test(item)) && dash.limitations.some((item) => /SIMULATED/.test(item)) && dash.limitations.some((item) => /in-memory/.test(item)) && dash.limitations.some((item) => /0\.5 percentage-point/.test(item)));
    console.log('');

    console.log('7. Dashboard HTML view');
    const htmlResponse = await fetch(`${url}${DASHBOARD_VIEW_ROUTE}`);
    const html = await htmlResponse.text();
    console.log(`   HTTP ${htmlResponse.status} · content-type=${htmlResponse.headers.get('content-type')} · bytes=${Buffer.byteLength(html)}`);
    check('Dashboard HTML view serves visibly labelled metric, source, and manual refresh text', htmlResponse.status === 200 && /Email Open Rate/.test(html) && /MANUAL REFRESH/.test(html) && /Flodesk/.test(html) && /Live Flodesk: not connected/i.test(html) && /Expected value from input/.test(html) && /Source and manual refresh status/.test(html));
    const consoleHtml = await (await fetch(`${url}/`)).text();
    check('Manual upload console links to the dashboard view', /href="\/dashboard"/.test(consoleHtml));
    console.log('');

    const failed = checks.filter((entry) => !entry.pass);
    console.log(`Summary: ${checks.length - failed.length}/${checks.length} dashboard verification checks passed.`);
    if (failed.length > 0) {
      console.log(`Failed checks: ${failed.map((entry) => entry.name).join('; ')}`);
      process.exitCode = 1;
    }
  } finally {
    await new Promise((resolve) => {
      started.server.close(() => resolve());
      if (typeof started.server.closeAllConnections === 'function') {
        started.server.closeAllConnections();
      }
    });
  }
}

main().catch((error) => {
  console.error(`Dashboard verification evidence failed: ${error.stack || error.message}`);
  process.exit(1);
});
