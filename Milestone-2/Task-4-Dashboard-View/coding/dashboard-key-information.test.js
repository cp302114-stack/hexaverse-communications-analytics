'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');
const { buildPreviewHtml, OUTPUT_PATH } = require('./build-preview');

const EXPECTED_CORE_METRICS = [
  'Website Sessions',
  'Organic Search Clicks',
  'Instagram Reach',
  'YouTube Video Views',
  'Email Open Rate',
  'Total Donation Amount (Aggregate)',
  'Successful Donation Count (Aggregate)',
];

test('agreed Version 1 measure set matches Task 1: 7 core metrics plus supporting YouTube Watch Time', () => {
  const core = register.getCoreAgreedMeasures();
  const supporting = register.getSupportingAgreedMeasures();
  assert.equal(core.length, 7);
  assert.deepEqual(core.map((m) => m.measureName), EXPECTED_CORE_METRICS);
  assert.equal(supporting.length, 1);
  assert.equal(supporting[0].measureName, 'YouTube Watch Time (hours)');
  assert.equal(supporting[0].isCoreMetric, false);
});

test('first dashboard selects exactly Website Sessions and Email Open Rate from the agreed set', () => {
  const selected = register.AGREED_MEASURES.filter((m) => m.selectedForFirstDashboard);
  assert.equal(selected.length, 2);
  assert.equal(register.SELECTED_MEASURES.length, 2);
  assert.deepEqual(
    register.SELECTED_MEASURES.map((m) => m.measureKey),
    ['website_sessions', 'email_open_rate'],
  );
  assert.deepEqual(selected.map((m) => m.displayId), ['D1', 'D2']);
  assert.equal(register.getKeyInformationSummary().selectedMeasureCount, 2);
});

test('every selected measure traces to the agreed metric definition and source map', () => {
  for (const measure of register.SELECTED_MEASURES) {
    assert.match(measure.agreedDefinitionRef, /M2 Task 1 Subtask 3 — Section 4\./);
    assert.match(measure.sourceMapRef, /M2 Task 1 Subtask 4 — Section 4\./);
    assert.ok(measure.definition && measure.definition.length > 40);
    assert.ok(measure.source.platform && measure.source.agreedRoute);
    assert.ok(measure.source.implementedRoute);
    assert.equal(measure.reportingPeriod.month, register.REPORTING_MONTH);
    assert.match(measure.reportingPeriod.rule, /IST/);
  }
});

test('every selected measure records a complete intended chart or display specification', () => {
  for (const measure of register.SELECTED_MEASURES) {
    const display = measure.intendedDisplay;
    assert.equal(display.displayId, measure.displayId);
    assert.ok(display.combination && display.combination.length > 10);
    assert.ok(['line', 'horizontal_bar'].includes(display.primaryChartType));
    assert.ok(display.primaryChartTypeLabel);
    assert.ok(display.kpiCard && display.kpiCard.metric && display.kpiCard.valueExpression);
    assert.ok(display.kpiCard.unit && display.kpiCard.caption);
    const chart = display.chart;
    assert.ok(chart.title);
    assert.equal(chart.chartType, display.primaryChartType);
    assert.ok(chart.dataGrain && chart.xAxis && chart.yAxis);
    assert.ok(Array.isArray(chart.series) && chart.series.length === 1);
    assert.ok(chart.ordering && chart.valueLabels && chart.textAlternative);
    assert.equal(chart.zeroBaseline, true);
    assert.ok(display.whyThisDisplay.length > 60);
  }
});

test('D1 intended display is a monthly KPI card plus a zero-based daily line chart', () => {
  const d1 = register.getSelectedMeasure('website_sessions');
  assert.equal(d1.displayId, 'D1');
  assert.equal(d1.intendedDisplay.primaryChartType, 'line');
  assert.equal(d1.intendedDisplay.chart.chartType, 'line');
  assert.match(d1.intendedDisplay.combination, /KPI summary card/i);
  assert.match(d1.intendedDisplay.combination, /daily trend line chart/i);
  assert.match(d1.intendedDisplay.chart.dataGrain, /One point per reporting date \(day\)/);
  assert.match(d1.intendedDisplay.chart.yAxis, /starting at 0/);
  assert.match(d1.intendedDisplay.chart.yAxis, /count/i);
  assert.match(d1.intendedDisplay.chart.dataGrain, /30 points/);
  assert.ok(d1.intendedDisplay.avoid.some((item) => /pie/i.test(item)));
  assert.ok(d1.intendedDisplay.avoid.some((item) => /never add GA4 sessions to Google Search Console clicks/i.test(item)));
});

test('D2 intended display is a featured percentage KPI card plus a campaign horizontal bar chart and table', () => {
  const d2 = register.getSelectedMeasure('email_open_rate');
  assert.equal(d2.displayId, 'D2');
  assert.equal(d2.intendedDisplay.primaryChartType, 'horizontal_bar');
  assert.equal(d2.intendedDisplay.chart.chartType, 'horizontal_bar');
  assert.match(d2.intendedDisplay.combination, /Featured percentage KPI card/i);
  assert.match(d2.intendedDisplay.combination, /horizontal bar chart/i);
  assert.match(d2.intendedDisplay.chart.xAxis, /0–100% starting at 0/);
  assert.match(d2.intendedDisplay.chart.dataGrain, /5 campaigns/);
  assert.match(d2.intendedDisplay.chart.ordering, /send date ascending/i);
  assert.equal(d2.intendedDisplay.kpiCard.formulaStatus, 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION');
  assert.ok(d2.intendedDisplay.avoid.some((item) => /pie chart/i.test(item)));
  assert.ok(d2.intendedDisplay.avoid.some((item) => /officially confirmed/i.test(item)));
});

test('every selected measure names intended users and what it should help them understand', () => {
  for (const measure of register.SELECTED_MEASURES) {
    assert.ok(Array.isArray(measure.intendedUsers) && measure.intendedUsers.length >= 2);
    assert.ok(measure.intendedUsers.some((user) => /Primary/.test(user.usage)));
    for (const user of measure.intendedUsers) {
      assert.ok(user.role && user.usage && user.whatTheyDoWithIt);
    }
    assert.ok(Array.isArray(measure.whatItHelpsUnderstand));
    assert.ok(measure.whatItHelpsUnderstand.length >= 2);
    assert.ok(measure.whatItHelpsUnderstand.every((item) => item.length > 30));
  }
});

test('every selected measure records interpretation guardrails in addition to the chart choice', () => {
  for (const measure of register.SELECTED_MEASURES) {
    assert.ok(Array.isArray(measure.whatItDoesNotTell) && measure.whatItDoesNotTell.length >= 2);
    assert.ok(Array.isArray(measure.intendedDisplay.avoid) && measure.intendedDisplay.avoid.length >= 3);
    assert.ok(measure.safetyTags.length >= 6);
  }
  const d1 = register.getSelectedMeasure('website_sessions');
  const d2 = register.getSelectedMeasure('email_open_rate');
  assert.ok(d1.whatItDoesNotTell.some((item) => /not users/i.test(item)));
  assert.ok(d2.whatItDoesNotTell.some((item) => /Apple Mail/i.test(item)));
  assert.ok(d2.whatItDoesNotTell.some((item) => /Assumption A-04/.test(item)));
});

test('deferred measures list the other 5 core metrics and supporting watch time with no placeholder numbers', () => {
  assert.equal(register.DEFERRED_MEASURES.length, 6);
  assert.equal(register.DEFERRED_MEASURES.filter((m) => m.isCoreMetric).length, 5);
  assert.equal(
    register.DEFERRED_MEASURES.filter((m) => m.supportingOnly === true).length,
    1,
  );
  for (const item of register.DEFERRED_MEASURES) {
    assert.equal(item.selectedForFirstDashboard, undefined);
    assert.ok(item.reasonDeferred.length > 40);
    assert.ok(item.revisitWhen.length > 20);
    for (const key of ['value', 'displayValue', 'placeholderValue', 'sampleValue', 'displayId']) {
      assert.equal(item[key], undefined, `${item.measureName} must not carry ${key}`);
    }
    assert.equal(Object.keys(item).some((key) => /display|value/i.test(key)), false);
  }
  const deferredKeys = new Set(register.DEFERRED_MEASURES.map((m) => m.measureKey));
  for (const measure of register.SELECTED_MEASURES) {
    assert.equal(deferredKeys.has(measure.measureKey), false);
  }
});

test('data safety rules cover every required topic with an enforcement note', () => {
  assert.equal(register.DATA_SAFETY_RULES.length, 12);
  assert.deepEqual(
    register.DATA_SAFETY_RULES.map((rule) => rule.topic),
    register.SAFETY_TOPICS_REQUIRED,
  );
  for (const rule of register.DATA_SAFETY_RULES) {
    assert.match(rule.id, /^DS-\d{2}$/);
    assert.ok(rule.rule.length > 40);
    assert.ok(rule.enforcement.length > 20);
  }
  const joined = register.DATA_SAFETY_RULES.map((r) => r.rule).join(' ');
  assert.match(joined, /never summed/);
  assert.match(joined, /No donor or subscriber names/);
  assert.match(joined, /SYNTHETIC DATASET\./);
  assert.match(joined, /SIMULATED/);
  assert.match(joined, /Assumption A-04/);
  assert.match(joined, /missing days/);
  assert.match(joined, /accessible data table/i);
});

test('Website Sessions snapshot is complete, valid, and labelled SYNTHETIC DATASET.', () => {
  const ws = previewData.loadWebsiteSessions();
  assert.equal(ws.file, previewData.WEBSITE_SESSIONS_FILE);
  assert.equal(ws.reportingMonth, '2026-11');
  assert.equal(ws.dataLabel, 'SYNTHETIC DATASET.');
  assert.equal(ws.liveStatus, 'PENDING_AUTHORIZATION');
  assert.equal(ws.series.length, 30);
  assert.equal(ws.series[0].date, '2026-11-01');
  assert.equal(ws.series[29].date, '2026-11-30');
  assert.equal(ws.totals.sessions, 16381);
  assert.equal(ws.totals.daysInMonth, 30);
  assert.equal(ws.totals.daysReported, 30);
  assert.deepEqual(ws.totals.missingDays, []);
  assert.equal(ws.totals.averageSessions, 546.03);
  assert.equal(ws.totals.peak.date, '2026-11-25');
  assert.equal(ws.totals.peak.sessions, 674);
  assert.equal(ws.totals.low.date, '2026-11-08');
  assert.equal(ws.totals.low.sessions, 358);
  assert.equal(ws.totals.weekdayAverageSessions, 593.62);
  assert.equal(ws.totals.weekendAverageSessions, 435);
  assert.match(ws.completeness, /30 of 30 days/);
  assert.ok(ws.series.every((point) => point.sessions > 0));
});

test('Email Open Rate snapshot is aggregate-only, valid, and labelled SIMULATED', () => {
  const eo = previewData.loadEmailOpenRate();
  assert.equal(eo.file, previewData.EMAIL_OPEN_RATE_FILE);
  assert.equal(eo.reportingMonth, '2026-11');
  assert.equal(eo.dataLabel, 'SIMULATED');
  assert.equal(eo.liveStatus, 'NOT_CONNECTED');
  assert.equal(eo.officialAggregationConfirmed, false);
  assert.equal(eo.campaigns.length, 5);
  assert.equal(eo.campaigns[0].sendDate, '2026-11-04');
  assert.equal(eo.campaigns[4].sendDate, '2026-11-28');
  assert.equal(eo.totals.emailsDelivered, 20450);
  assert.equal(eo.totals.uniqueOpens, 8143);
  assert.equal(eo.totals.weightedOpenRatePct, 39.82);
  assert.equal(eo.totals.weightedOpenRateDisplay, '39.82%');
  assert.equal(eo.totals.simpleAverageReportedPct, 39.0);
  assert.equal(eo.totals.simpleAverageReportedDisplay, '39.00%');
  assert.equal(eo.totals.aggregationDeltaPctPoints, 0.82);
  assert.ok(eo.campaigns.every((c) => c.matchesInput));
  assert.deepEqual(
    eo.campaigns.map((c) => c.computedDisplay),
    ['40.00%', '36.00%', '43.00%', '44.00%', '32.00%'],
  );
  assert.ok(eo.campaigns.every((c) => c.dataLabel === 'SIMULATED'));
});

test('preview model reports matching November 2026 headline figures for both displays', () => {
  const model = previewData.buildPreviewModel();
  assert.equal(model.reportingMonth, '2026-11');
  assert.equal(model.websiteSessions.totals.sessions, 16381);
  assert.equal(model.emailOpenRate.totals.weightedOpenRateDisplay, '39.82%');
  assert.equal(model.websiteSessions.totals.daysReported, model.websiteSessions.totals.daysInMonth);
  assert.equal(model.emailOpenRate.totals.campaigns, 5);
  const summary = register.getKeyInformationSummary();
  assert.equal(summary.selectedMeasureCount, 2);
  assert.equal(summary.deferredMeasureCount, 6);
  assert.equal(summary.dataSafetyRuleCount, 12);
  assert.equal(summary.agreedCoreMetricCount, 7);
});

test('preview HTML contains both selected displays, intended charts, labels, users, deferred measures, and safety rules', () => {
  const html = buildPreviewHtml();
  for (const required of [
    'INTENDED DISPLAY PLAN',
    'Website Sessions',
    'Email Open Rate',
    'Monthly KPI card + daily line chart',
    'Featured percentage KPI card + campaign horizontal bar chart',
    '16,381',
    '39.82%',
    'SYNTHETIC DATASET.',
    'SIMULATED',
    'AUTOMATIC SOURCE',
    'MANUAL REFRESH',
    'LIVE GA4: PENDING AUTHORIZATION',
    'LIVE FLODESK: NOT CONNECTED',
    'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION',
    'Assumption A-04',
    'Who will use it',
    'What it should help them understand',
    'What it must not imply',
    'Organic Search Clicks',
    'Instagram Reach',
    'YouTube Video Views',
    'YouTube Watch Time (hours)',
    'Total Donation Amount (Aggregate)',
    'Successful Donation Count (Aggregate)',
    'DS-01',
    'DS-12',
    'No cross-platform totals or blending',
    'Planning preview is labelled as a plan',
    'Campaign horizontal bar chart',
    'Website Sessions by day — November 2026',
    'Email Open Rate by campaign — November 2026',
  ]) {
    assert.ok(html.includes(required), `preview HTML should include: ${required}`);
  }
  assert.ok(html.includes('<svg class="chart-svg"'));
  assert.ok(html.includes('role="img"'));
  assert.ok(html.includes('line-series'));
  assert.ok(html.includes('bar-rect'));
  assert.equal(html.includes('Email Open Rate by campaign — November 2026'), true);
});

test('preview HTML contains accessible data tables for both charts', () => {
  const html = buildPreviewHtml();
  assert.ok(html.includes('Accessible text alternative — daily Website Sessions'));
  assert.ok(html.includes('Accessible text alternative — campaign rows'));
  const dailyRows = html.match(/<tr><td>2026-11-\d{2}<\/td>/g) || [];
  assert.equal(dailyRows.length, 30);
  assert.ok(html.includes('SIM-2026-11-05'));
  assert.ok(html.includes('MATCH'));
  assert.ok(html.includes('compact'));
});

test('preview HTML contains no personal-data patterns and no blended cross-platform headline', () => {
  const html = buildPreviewHtml();
  assert.equal(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), false);
  assert.equal(/\b\d{10,}\b/.test(html), false);
  assert.ok(html.includes('never summed, stacked, averaged together, or combined'));
  assert.ok(html.includes('Sessions are not users'.toLowerCase()) || html.includes('sessions are not users'));
  assert.equal(/TOTAL ACROSS PLATFORMS/i.test(html), false);
  assert.equal(/ALL CHANNELS COMBINED/i.test(html), false);
  assert.equal(html.includes('undefined'), false);
  assert.equal(html.includes('NaN'), false);
});

test('preview HTML file exists and matches the current build output', () => {
  assert.ok(fs.existsSync(OUTPUT_PATH), 'public/key-information-preview.html should exist');
  const saved = fs.readFileSync(OUTPUT_PATH, 'utf8');
  assert.equal(saved, buildPreviewHtml());
  assert.ok(saved.length > 30000);
});
