'use strict';

const fs = require('fs');
const path = require('path');

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');
const { buildPreviewHtml, OUTPUT_PATH } = require('./build-preview');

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

lines.push('Task 4 Subtask 1 — dashboard key information evidence');
lines.push(`Captured at: ${new Date().toISOString()}`);
lines.push(`Node version: ${process.version}`);
lines.push(`Task reference: ${register.TASK_REF} · ${register.MILESTONE} · ${register.TASK_NAME} · ${register.SUBTASK_NAME}`);
lines.push(`Rubric: ${register.RUBRIC}`);
lines.push(`Reporting month: ${register.REPORTING_MONTH} (${register.REPORTING_MONTH_LABEL}), ${register.REPORTING_MONTH_RULE}`);
lines.push('Preview: planning record only — labelled SYNTHETIC DATASET. / SIMULATED data; no live platform claim');

const summary = register.getKeyInformationSummary();
const model = previewData.buildPreviewModel();
const html = buildPreviewHtml({ model });

section('1. Agreed metric set and first-dashboard selection');
info(`Agreed Version 1 core metrics: ${summary.agreedCoreMetricCount}; supporting measures: ${summary.agreedSupportingMetricCount}`);
info(`Selected for first dashboard: ${summary.selectedMeasureCount} — ${register.SELECTED_MEASURES.map((m) => `${m.displayId} ${m.measureName} (${m.sourcePlatform})`).join('; ')}`);
info(`Deferred: ${summary.deferredMeasureCount} — ${register.DEFERRED_MEASURES.map((m) => m.measureName).join('; ')}`);
check(
  register.getCoreAgreedMeasures().length === 7 && register.getSupportingAgreedMeasures().length === 1,
  'Agreed Version 1 metric set has 7 core metrics (Task 1 Subtask 2) and 1 supporting measure',
);
const selectedKeys = register.SELECTED_MEASURES.map((m) => m.measureKey);
check(
  selectedKeys.length === 2 && selectedKeys[0] === 'website_sessions' && selectedKeys[1] === 'email_open_rate',
  'First dashboard selects exactly 2 measures: Website Sessions (D1) and Email Open Rate (D2)',
);

section('2. Traceability to agreed metric definitions and source map');
for (const measure of register.SELECTED_MEASURES) {
  info(`${measure.displayId} ${measure.measureName} — definition: ${measure.agreedDefinitionRef}`);
  info(`${measure.displayId} ${measure.measureName} — source map: ${measure.sourceMapRef}`);
  info(`${measure.displayId} ${measure.measureName} — unit: ${measure.unit} · reporting period: ${measure.reportingPeriod.month} · ${measure.reportingPeriod.rule}`);
  check(
    /M2 Task 1 Subtask 3/.test(measure.agreedDefinitionRef) && /M2 Task 1 Subtask 4/.test(measure.sourceMapRef),
    `${measure.displayId} traces to the agreed Task 1 definition and source map`,
  );
}

section('3. Intended chart or display for each selected measure');
const d1 = register.getSelectedMeasure('website_sessions');
const d2 = register.getSelectedMeasure('email_open_rate');
info(`D1 ${d1.measureName}: ${d1.intendedDisplay.combination}`);
info(`    Chart: ${d1.intendedDisplay.chart.title} · ${d1.intendedDisplay.chart.dataGrain}`);
info(`    Axes: x = ${d1.intendedDisplay.chart.xAxis}; y = ${d1.intendedDisplay.chart.yAxis}`);
info(`    Text alternative: ${d1.intendedDisplay.chart.textAlternative}`);
check(
  d1.intendedDisplay.primaryChartType === 'line' &&
    /KPI summary card/i.test(d1.intendedDisplay.combination) &&
    d1.intendedDisplay.chart.zeroBaseline === true &&
    /30 points/.test(d1.intendedDisplay.chart.dataGrain),
  'D1 intended display recorded: monthly KPI summary card + daily trend line chart + accessible daily table',
);
info(`D2 ${d2.measureName}: ${d2.intendedDisplay.combination}`);
info(`    Chart: ${d2.intendedDisplay.chart.title} · ${d2.intendedDisplay.chart.dataGrain}`);
info(`    Axes: x = ${d2.intendedDisplay.chart.xAxis}; y = ${d2.intendedDisplay.chart.yAxis}`);
info(`    Formula status: ${d2.intendedDisplay.kpiCard.formulaStatus}`);
info(`    Text alternative: ${d2.intendedDisplay.chart.textAlternative}`);
check(
  d2.intendedDisplay.primaryChartType === 'horizontal_bar' &&
    /Featured percentage KPI card/i.test(d2.intendedDisplay.combination) &&
    /bar chart/i.test(d2.intendedDisplay.combination) &&
    d2.intendedDisplay.chart.zeroBaseline === true &&
    /5 campaigns/.test(d2.intendedDisplay.chart.dataGrain),
  'D2 intended display recorded: featured percentage KPI card + campaign horizontal bar chart + accessible table',
);

section('4. Intended users and what each display should help them understand');
for (const measure of [d1, d2]) {
  info(`${measure.displayId} ${measure.measureName} users:`);
  for (const user of measure.intendedUsers) {
    info(`    - ${user.role} (${user.usage}): ${user.whatTheyDoWithIt}`);
  }
  info(`${measure.displayId} ${measure.measureName} understanding:`);
  for (const item of measure.whatItHelpsUnderstand) {
    info(`    - ${item}`);
  }
  info(`${measure.displayId} ${measure.measureName} guardrails: ${measure.whatItDoesNotTell.length} interpretation limits, ${measure.intendedDisplay.avoid.length} chart avoid rules`);
  check(
    measure.intendedUsers.length >= 2 &&
      measure.intendedUsers.some((u) => /Primary/.test(u.usage)) &&
      measure.whatItHelpsUnderstand.length >= 2 &&
      measure.whatItDoesNotTell.length >= 2 &&
      measure.intendedDisplay.avoid.length >= 3,
    `${measure.displayId} records intended users, what it should help them understand, and interpretation guardrails`,
  );
}

section('5. Deferred agreed measures (no placeholder numbers)');
for (const item of register.DEFERRED_MEASURES) {
  info(`- ${item.measureName} (${item.sourcePlatform})${item.supportingOnly ? ' [supporting]' : ''} — deferred: ${item.reasonDeferred}`);
}
check(
  register.DEFERRED_MEASURES.length === 6 &&
    register.DEFERRED_MEASURES.every(
      (m) =>
        m.reasonDeferred.length > 40 &&
        m.revisitWhen.length > 20 &&
        !Object.keys(m).some((key) => /display|value/i.test(key)),
    ),
  'Deferred measures recorded: 5 core metrics + YouTube Watch Time (supporting) with reasons and revisit conditions; no placeholders',
);

section('6. Data safety rules for every display');
for (const rule of register.DATA_SAFETY_RULES) {
  info(`${rule.id} ${rule.topic}`);
}
check(
  register.DATA_SAFETY_RULES.length === 12 &&
    register.DATA_SAFETY_RULES.every((r) => r.rule.length > 40 && r.enforcement.length > 20),
  'Data safety rules DS-01 to DS-12 recorded with enforcement notes',
);

section('7. November 2026 Website Sessions snapshot (Task 2 source)');
const ws = model.websiteSessions;
info(`File: coding/data/${ws.file}`);
info(`Label: ${ws.dataLabel} · Source: ${ws.sourceSystem} · Live GA4: ${ws.liveStatusLabel}`);
info(`Completeness: ${ws.completeness} (${ws.totals.daysReported}/${ws.totals.daysInMonth})`);
info(`Total sessions: ${ws.totals.sessions.toLocaleString('en-US')} · Average/day: ${ws.totals.averageSessions}`);
info(`Peak: ${ws.totals.peak.sessions} on ${ws.totals.peak.date} · Low: ${ws.totals.low.sessions} on ${ws.totals.low.date}`);
info(`Weekday average: ${ws.totals.weekdayAverageSessions} · Weekend average: ${ws.totals.weekendAverageSessions}`);
info(`Dataset generated_at: ${ws.generatedAt}`);
check(
  ws.series.length === 30 &&
    ws.totals.sessions === 16381 &&
    ws.totals.missingDays.length === 0 &&
    ws.dataLabel === 'SYNTHETIC DATASET.' &&
    ws.completeness.startsWith('30 of 30 days'),
  'Website Sessions snapshot validated: 30/30 November days, 16,381 total sessions, SYNTHETIC DATASET. label',
);
check(
  ws.totals.averageSessions === 546.03 &&
    ws.totals.peak.date === '2026-11-25' &&
    ws.totals.peak.sessions === 674 &&
    ws.totals.low.date === '2026-11-08' &&
    ws.totals.low.sessions === 358,
  'Website Sessions daily range verified: low 358 (2026-11-08), peak 674 (2026-11-25), average 546.03',
);

section('8. November 2026 Email Open Rate snapshot (Task 3 sample)');
const eo = model.emailOpenRate;
info(`File: coding/data/${eo.file}`);
info(`Label: ${eo.dataLabel} · Source: ${eo.sourcePlatform} · Live Flodesk: ${eo.liveStatusLabel}`);
info(`Campaigns: ${eo.totals.campaigns} · Emails delivered: ${eo.totals.emailsDelivered.toLocaleString('en-US')} · Unique opens: ${eo.totals.uniqueOpens.toLocaleString('en-US')}`);
info(`Demonstration weighted open rate: ${eo.totals.weightedOpenRateDisplay} = ${eo.totals.uniqueOpens} / ${eo.totals.emailsDelivered} × 100 (${eo.formulaStatus})`);
info(`Simple average of reported campaign rates: ${eo.totals.simpleAverageReportedDisplay} (difference ${eo.totals.aggregationDeltaPctPoints} pp)`);
for (const c of eo.campaigns) {
  info(`    ${c.campaignId} · ${c.sendDate} · delivered=${c.emailsDelivered} · opens=${c.uniqueOpens} · reported=${c.reportedDisplay} · computed=${c.computedDisplay} · diff=${c.differencePctPoints} pp · ${c.matchesInput ? 'MATCH' : 'MISMATCH'}`);
}
check(
  eo.campaigns.length === 5 &&
    eo.totals.emailsDelivered === 20450 &&
    eo.totals.uniqueOpens === 8143 &&
    eo.dataLabel === 'SIMULATED' &&
    eo.liveStatus === 'NOT_CONNECTED',
  'Email Open Rate snapshot validated: 5 campaigns, 20,450 delivered, 8,143 unique opens, SIMULATED label, live NOT CONNECTED',
);
check(
  eo.totals.weightedOpenRateDisplay === '39.82%' &&
    eo.totals.simpleAverageReportedDisplay === '39.00%' &&
    eo.totals.aggregationDeltaPctPoints === 0.82 &&
    eo.officialAggregationConfirmed === false,
  'Email Open Rate headline recorded as demonstration aggregation 39.82% vs simple average 39.00% (pending CWS, A-04)',
);
check(
  eo.campaigns.every((c) => c.matchesInput && c.differencePctPoints === 0),
  'All 5 campaign rows match reported input within ±0.5 pp tolerance (0.00 pp each)',
);

section('9. Privacy and aggregate-only check on snapshots');
const wsRaw = fs.readFileSync(path.join(previewData.DEFAULT_DATA_DIR, previewData.WEBSITE_SESSIONS_FILE), 'utf8');
const eoRaw = fs.readFileSync(path.join(previewData.DEFAULT_DATA_DIR, previewData.EMAIL_OPEN_RATE_FILE), 'utf8');
const emailLike = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const phoneLike = /\b\d{10,}\b/;
check(
  !emailLike.test(wsRaw) &&
    !phoneLike.test(wsRaw) &&
    !emailLike.test(eoRaw) &&
    !phoneLike.test(eoRaw) &&
    !/subscriber|donor|phone|address/i.test(wsRaw.split('\n')[0]) &&
    !/subscriber|donor|phone|address|email_address/i.test(eoRaw.split('\n')[0]),
  'Snapshot files contain only aggregate fields and no personal-data patterns',
);

section('10. Intended dashboards preview HTML');
info(`Preview HTML: coding/public/key-information-preview.html (${Buffer.byteLength(html, 'utf8')} bytes)`);
info('Preview panels: D1 Website Sessions panel (KPI card + SVG line chart + 30-day table); D2 Email Open Rate panel (KPI card + SVG bar chart + 5-campaign table)');
check(
  html.includes('INTENDED DISPLAY PLAN') &&
    html.includes('id="display-d1"') &&
    html.includes('id="display-d2"') &&
    html.includes('<svg class="chart-svg"') &&
    html.includes('line-series') &&
    html.includes('bar-rect') &&
    html.includes('SYNTHETIC DATASET.') &&
    html.includes('SIMULATED') &&
    html.includes('LIVE GA4: PENDING AUTHORIZATION') &&
    html.includes('LIVE FLODESK: NOT CONNECTED') &&
    html.includes('Accessible text alternative — daily Website Sessions') &&
    html.includes('Accessible text alternative — campaign rows') &&
    html.includes('Data safety rules applied to every display'),
  'Preview HTML renders both selected displays, chart SVGs, labels, sources, refresh status, accessible tables, deferred list, and safety rules',
);
const htmlDailyRows = html.match(/<tr><td>2026-11-\d{2}<\/td>/g) || [];
check(
  htmlDailyRows.length === 30 &&
    (html.match(/class="bar-rect"/g) || []).length === 5 &&
    (html.match(/class="match-chip"/g) || []).length === 5,
  'Preview HTML contains 30 plotted daily values and 5 campaign bars with accessible table rows',
);
check(
  !emailLike.test(html) &&
    !phoneLike.test(html) &&
    html.includes('never summed, stacked, averaged together, or combined') &&
    !/TOTAL ACROSS PLATFORMS|ALL CHANNELS COMBINED/i.test(html),
  'Preview HTML contains no personal-data patterns and no blended cross-platform total',
);
check(
  !html.includes('undefined') && !html.includes('NaN'),
  'Preview HTML contains no unresolved placeholder values (no undefined or NaN)',
);
const savedHtml = fs.existsSync(OUTPUT_PATH) ? fs.readFileSync(OUTPUT_PATH, 'utf8') : '';
check(savedHtml === html, 'Preview HTML file on disk matches the current generated output');

lines.push('');
lines.push(`Summary: ${passed}/${passed + failed} key-information checks passed${failed ? ` — ${failed} FAILED` : ''}.`);
lines.push('');

process.stdout.write(`${lines.join('\n')}\n`);
if (failed > 0) process.exitCode = 1;
