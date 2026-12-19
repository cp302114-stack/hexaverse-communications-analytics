'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');
const dataSafety = require('./dashboard-data-safety');
const connectors = require('./dashboard-connectors');
const { buildDashboardHtml } = require('./build-dashboard');
const snapshot = require('./build-dashboard-snapshot');

function runtimeEmailProbe() {
  return ['sample', 'probe'].join('.') + '@' + ['example', 'invalid'].join('.');
}

function runtimePhoneProbe() {
  return '9'.repeat(10);
}

test('sensitive-data summary names both displayed charts and confirms donor personal data is not displayed', () => {
  const summary = dataSafety.buildDataSafetySummary({
    websiteSessions: previewData.loadWebsiteSessions(),
    emailOpenRate: previewData.loadEmailOpenRate(),
  });
  assert.equal(summary.taskRef, 'TS2559');
  assert.equal(summary.subtaskName, 'Subtask 4: Check and protect sensitive data');
  assert.equal(
    summary.doneWhen,
    'The team has checked every chart and confirmed that donor personal data is not displayed.',
  );
  assert.equal(summary.donorPersonalDataDisplayed, false);
  assert.equal(summary.aggregateMeasuresOnly, true);
  assert.equal(summary.donorRecordsUsedAsEvidence, false);
  assert.equal(summary.badge, 'DONOR PERSONAL DATA: NOT DISPLAYED');
  assert.equal(summary.checkedCharts.length, 2);
  assert.equal(summary.checkedCharts[0].displayId, 'D1');
  assert.equal(summary.checkedCharts[1].displayId, 'D2');
  assert.deepEqual(summary.checkedCharts[0].inputColumns, [...previewData.WEBSITE_SESSIONS_COLUMNS]);
  assert.deepEqual(summary.checkedCharts[1].inputColumns, [...previewData.EMAIL_OPEN_RATE_COLUMNS]);
  assert.equal(summary.checkedCharts.every((chart) => chart.personalDataFieldsFound.length === 0), true);
});

test('both aggregate CSV inputs match their exact column contracts and contain no personal-data fields or values', () => {
  const ws = dataSafety.scanCsvSnapshot(
    require('node:path').join(previewData.DEFAULT_DATA_DIR, previewData.WEBSITE_SESSIONS_FILE),
    previewData.WEBSITE_SESSIONS_COLUMNS,
  );
  const eo = dataSafety.scanCsvSnapshot(
    require('node:path').join(previewData.DEFAULT_DATA_DIR, previewData.EMAIL_OPEN_RATE_FILE),
    previewData.EMAIL_OPEN_RATE_COLUMNS,
  );
  assert.equal(ws.clean, true);
  assert.equal(ws.rowCount, 30);
  assert.equal(ws.exactAggregateContract, true);
  assert.deepEqual(ws.forbiddenFields, []);
  assert.equal(ws.patternReport.clean, true);
  assert.equal(eo.clean, true);
  assert.equal(eo.rowCount, 5);
  assert.equal(eo.exactAggregateContract, true);
  assert.deepEqual(eo.forbiddenFields, []);
  assert.equal(eo.patternReport.clean, true);
  assert.equal(ws.header.includes('sessions'), true);
  assert.equal(eo.header.includes('unique_opens'), true);
});

test('sensitive-data detectors reject forbidden donor/subscriber column names in memory', () => {
  const forbiddenProbe = ['donor' + '_email', 'subscriber' + '_phone', 'first' + '_name', 'contact' + '_id', 'aadhaar'];
  const found = dataSafety.findForbiddenFieldNames(forbiddenProbe);
  assert.deepEqual(found, forbiddenProbe);
  for (const safeColumn of ['reporting_date', 'sessions', 'campaign_id', 'unique_opens', 'emails_delivered', 'reported_open_rate_pct']) {
    assert.deepEqual(dataSafety.findForbiddenFieldNames([safeColumn]), [], `${safeColumn} should not be treated as a personal-data field`);
  }
});

test('sensitive-data detectors reject email-like and phone-like values in memory without persisting probes', () => {
  assert.equal(dataSafety.containsEmailPattern(runtimeEmailProbe()), true);
  assert.equal(dataSafety.containsPhonePattern(runtimePhoneProbe()), true);
  assert.equal(dataSafety.containsEmailPattern('SYNTHETIC DATASET. 2026-11-01'), false);
  assert.equal(dataSafety.containsPhonePattern('2026-11-01 16,381 39.82%'), false);
  const controls = dataSafety.runNegativeControls();
  assert.equal(controls.forbiddenHeaderProbeRejected, true);
  assert.equal(controls.emailProbeDetected, true);
  assert.equal(controls.phoneProbeDetected, true);
  assert.equal(controls.persisted, false);
  assert.match(controls.note, /no donor records were created, written, or uploaded as evidence/);
});

test('injected personal-data-like values in memory are detected by JSON and HTML scanners', () => {
  const emailProbe = runtimeEmailProbe();
  const phoneProbe = runtimePhoneProbe();
  const badData = {
    websiteSessions: {
      series: Array.from({ length: 30 }, (_, idx) => ({
        date: `2026-11-${String(idx + 1).padStart(2, '0')}`,
        day: idx + 1,
        sessions: 385 + idx,
        isWeekend: false,
        donor_email: emailProbe,
      })),
    },
    emailOpenRate: {
      campaigns: Array.from({ length: 5 }, (_, idx) => ({
        campaignId: `SIM-2026-11-0${idx + 1}`,
        campaignName: `[SIMULATED] Campaign ${idx + 1} ${phoneProbe}`,
        sendDate: '2026-11-01',
        reportingMonth: '2026-11',
        emailsDelivered: 100,
        uniqueOpens: 50,
        reportedOpenRatePct: 50,
        reportedDisplay: '50.00%',
        computedOpenRatePct: 50,
        computedDisplay: '50.00%',
        differencePctPoints: 0,
        matchesInput: true,
        dataLabel: 'SIMULATED',
      })),
    },
  };
  const jsonScan = dataSafety.scanJsonOutput(badData);
  assert.equal(jsonScan.aggregateOnly, false);
  assert.equal(jsonScan.forbiddenFields.length > 0, true);
  assert.equal(jsonScan.patternReport.clean, false);
  assert.equal(jsonScan.patternReport.emailPatternHits > 0, true);
  assert.equal(jsonScan.patternReport.phonePatternHits > 0, true);

  const htmlScan = dataSafety.scanHtmlOutput(`<html><body>${emailProbe} ${phoneProbe}</body></html>`);
  assert.equal(htmlScan.clean, false);
  assert.equal(htmlScan.confirmationVisible, false);
});

test('saved working dashboard HTML and JSON pass every TS2559 sensitive-data check', () => {
  const audit = dataSafety.buildSensitiveDataAudit();
  assert.equal(audit.taskRef, 'TS2559');
  assert.equal(audit.overallStatus, 'PASSED');
  assert.equal(audit.passedCount, 15);
  assert.equal(audit.totalCount, 15);
  assert.equal(audit.checks.every((check) => check.passed), true);
  assert.equal(audit.donorPersonalDataDisplayed, false);
  assert.equal(audit.aggregateMeasuresOnly, true);
  assert.equal(audit.donorRecordsUsedAsEvidence, false);
  assert.equal(audit.datasetReviews.websiteSessions.rowCount, 30);
  assert.equal(audit.datasetReviews.emailOpenRate.rowCount, 5);
  assert.equal(audit.outputReviews.html.chartSvgCount, 2);
  assert.equal(audit.outputReviews.html.confirmationVisible, true);
  assert.equal(audit.outputReviews.html.taskRefVisible, true);
  assert.equal(audit.outputReviews.html.badgeVisible, true);
  assert.equal(audit.outputReviews.json.aggregateOnly, true);
  assert.equal(audit.outputReviews.json.patternReport.clean, true);
  assert.equal(audit.negativeControls.persisted, false);
});

test('rendered dashboard includes visible sensitive-data check, confirmation, and retained labels and figures', async () => {
  const data = await connectors.buildDashboardData({
    task2BaseUrl: 'http://127.0.0.1:1',
    task3BaseUrl: 'http://127.0.0.1:1',
    timeoutMs: 200,
  });
  const html = buildDashboardHtml(data);
  for (const required of [
    'TS2559',
    'Donor personal data check — every displayed chart reviewed',
    'DONOR PERSONAL DATA: NOT DISPLAYED',
    'AGGREGATE MEASURES ONLY',
    'NO DONOR RECORDS UPLOADED AS EVIDENCE',
    'The team has checked every chart and confirmed that donor personal data is not displayed.',
    'Sensitive-data protections applied',
    'Changes made in this check',
    '16,381',
    '39.82%',
    'SYNTHETIC DATASET.',
    'SIMULATED',
    'LIVE GA4: PENDING AUTHORIZATION',
    'LIVE FLODESK: NOT CONNECTED',
    'Refresh type: Automatic',
    'Refresh type: Manual',
    'DS-01',
    'DS-12',
  ]) {
    assert.ok(html.includes(required), `rendered dashboard should include: ${required}`);
  }
  assert.equal(data.dataSafetyTaskRef, 'TS2559');
  assert.equal(data.dataSafety.donorPersonalDataDisplayed, false);
  assert.equal(data.dataSafety.aggregateMeasuresOnly, true);
  assert.equal(data.dataSafety.donorRecordsUsedAsEvidence, false);
  assert.equal((html.match(/<svg class="chart-svg"/g) || []).length, 2);
  assert.equal((html.match(/class="source-refresh"/g) || []).length, 2);
  assert.equal((html.match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length, 30);
  assert.equal(dataSafety.containsEmailPattern(html), false);
  assert.equal(dataSafety.containsPhonePattern(html), false);
  assert.equal(html.includes('undefined'), false);
  assert.equal(html.includes('NaN'), false);
  assert.equal(/TOTAL ACROSS PLATFORMS/i.test(html), false);
});

test('saved snapshot carries TS2559 metadata and keeps required Subtask 1 to 3 content intact', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(snapshot.OUTPUT_HTML, 'utf8');
  const data = JSON.parse(fs.readFileSync(snapshot.OUTPUT_JSON, 'utf8'));
  assert.equal(data.dataSafetyTaskRef, 'TS2559');
  assert.equal(data.dataSafety.confirmation, dataSafety.DATA_SAFETY_DONE_WHEN);
  assert.equal(data.dataSafety.donorPersonalDataDisplayed, false);
  assert.equal(data.dataSafety.aggregateMeasuresOnly, true);
  assert.equal(data.dataSafety.donorRecordsUsedAsEvidence, false);
  assert.equal(data.dataSafety.checkedCharts.length, 2);
  assert.equal(data.websiteSessions.totals.sessions, 16381);
  assert.equal(data.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
  assert.equal(data.sourceRefreshTaskRef, 'TS2558');
  assert.equal(register.DATA_SAFETY_RULES.length, 12);
  assert.ok(html.includes('Donor personal data check — every displayed chart reviewed'));
  assert.ok(html.includes('DONOR PERSONAL DATA: NOT DISPLAYED'));
  assert.ok(html.includes('Data-safety task ref TS2559'));
  assert.equal(dataSafety.containsEmailPattern(html), false);
  assert.equal(dataSafety.containsPhonePattern(html), false);
});
