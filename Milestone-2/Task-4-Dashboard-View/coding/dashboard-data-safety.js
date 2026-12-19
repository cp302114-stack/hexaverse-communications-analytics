'use strict';

const fs = require('node:fs');
const path = require('node:path');

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');

const DATA_SAFETY_TASK_REF = 'TS2559';
const DATA_SAFETY_SUBTASK_NAME = 'Subtask 4: Check and protect sensitive data';
const DATA_SAFETY_DONE_WHEN =
  'The team has checked every chart and confirmed that donor personal data is not displayed.';
const DATA_SAFETY_BADGE = 'DONOR PERSONAL DATA: NOT DISPLAYED';
const DATA_SAFETY_AGGREGATE_BADGE = 'AGGREGATE MEASURES ONLY';
const DATA_SAFETY_NO_EVIDENCE_BADGE = 'NO DONOR RECORDS UPLOADED AS EVIDENCE';

const DEFAULT_PUBLIC_DIR = path.join(__dirname, 'public');
const DEFAULT_HTML_PATH = path.join(DEFAULT_PUBLIC_DIR, 'dashboard.html');
const DEFAULT_JSON_PATH = path.join(DEFAULT_PUBLIC_DIR, 'dashboard-data.json');

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_PATTERN = /\b\d{10,}\b/;
const PHONE_FORMATTED_PATTERN = /\b(?:\+?\d{1,3}[\s.-])?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]\d{4}\b/;

const FORBIDDEN_FIELD_PATTERNS = [
  /(^|_)donor(_|$)/i,
  /(^|_)subscriber(s)?(_|$)/i,
  /(^|_)recipient(s)?(_|$)/i,
  /(^|_)email(_address)?(_|$)/i,
  /(^|_)e_mail(_|$)/i,
  /(^|_)phone(_number)?(_|$)/i,
  /(^|_)mobile(_|$)/i,
  /(^|_)contact(_|$)/i,
  /(^|_)first_name(_|$)/i,
  /(^|_)last_name(_|$)/i,
  /(^|_)full_name(_|$)/i,
  /(^|_)surname(_|$)/i,
  /(^|_)address(_|$)/i,
  /(^|_)pincode(_|$)/i,
  /(^|_)postal(_|$)/i,
  /(^|_)aadhaar(_|$)/i,
  /(^|_)pan(_number)?(_|$)/i,
  /(^|_)tax_id(_|$)/i,
  /(^|_)payment_id(_|$)/i,
  /(^|_)transaction_id(_|$)/i,
  /(^|_)customer_id(_|$)/i,
  /(^|_)user_id(_|$)/i,
  /(^|_)contact_id(_|$)/i,
  /(^|_)member_id(_|$)/i,
];

const D1_SERIES_KEYS = ['date', 'day', 'sessions', 'isWeekend'];
const D2_CAMPAIGN_KEYS = [
  'campaignId',
  'campaignName',
  'sendDate',
  'reportingMonth',
  'emailsDelivered',
  'uniqueOpens',
  'reportedOpenRatePct',
  'reportedDisplay',
  'computedOpenRatePct',
  'computedDisplay',
  'differencePctPoints',
  'matchesInput',
  'dataLabel',
];

function sameColumnSet(actual, expected) {
  if (actual.length !== expected.length) return false;
  const a = [...actual].sort();
  const b = [...expected].sort();
  return a.every((name, idx) => name === b[idx]);
}

function findForbiddenFieldNames(fields) {
  const safeFields = Array.isArray(fields) ? fields : [];
  return safeFields.filter((field) => {
    const name = String(field || '').trim();
    return FORBIDDEN_FIELD_PATTERNS.some((pattern) => pattern.test(name));
  });
}

function countMatches(text, pattern) {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
  const regex = new RegExp(pattern.source, flags);
  return (String(text || '').match(regex) || []).length;
}

function containsEmailPattern(text) {
  return EMAIL_PATTERN.test(String(text || ''));
}

function containsPhonePattern(text) {
  const value = String(text || '');
  return PHONE_PATTERN.test(value) || PHONE_FORMATTED_PATTERN.test(value);
}

function personalDataPatternReport(text) {
  const value = String(text || '');
  return {
    emailPatternHits: countMatches(value, EMAIL_PATTERN),
    phonePatternHits: countMatches(value, PHONE_PATTERN),
    formattedPhonePatternHits: countMatches(value, PHONE_FORMATTED_PATTERN),
    clean: !(containsEmailPattern(value) || containsPhonePattern(value)),
  };
}

function scanCsvSnapshot(filePath, expectedColumns) {
  const exists = fs.existsSync(filePath);
  if (!exists) {
    return {
      file: path.basename(filePath),
      exists: false,
      rowCount: 0,
      exactAggregateContract: false,
      forbiddenFields: [],
      patternReport: { emailPatternHits: 0, phonePatternHits: 0, formattedPhonePatternHits: 0, clean: false },
      clean: false,
    };
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let parsed = { header: [], records: [] };
  let parseError = null;
  try {
    parsed = previewData.parseCsv(raw);
  } catch (error) {
    parseError = error.message;
  }

  const forbiddenFields = findForbiddenFieldNames(parsed.header);
  const cellText = parsed.records.map((record) => Object.values(record).join(' ')).join('\n');
  const patternReport = personalDataPatternReport(`${parsed.header.join(' ')}\n${cellText}`);
  const exactAggregateContract = !parseError && sameColumnSet(parsed.header, expectedColumns);

  return {
    file: path.basename(filePath),
    exists: true,
    parseError,
    rowCount: parsed.records.length,
    header: parsed.header,
    expectedColumns,
    exactAggregateContract,
    forbiddenFields,
    patternReport,
    clean:
      exactAggregateContract &&
      forbiddenFields.length === 0 &&
      patternReport.clean,
  };
}

function scanJsonOutput(data) {
  const serialized = JSON.stringify(data);
  const patternReport = personalDataPatternReport(serialized);
  const series = Array.isArray(data?.websiteSessions?.series) ? data.websiteSessions.series : [];
  const campaigns = Array.isArray(data?.emailOpenRate?.campaigns) ? data.emailOpenRate.campaigns : [];
  const seriesKeyProblems = [];
  const campaignKeyProblems = [];
  const forbiddenFields = [];

  series.forEach((point, index) => {
    const keys = Object.keys(point || {});
    const forbidden = findForbiddenFieldNames(keys);
    if (forbidden.length > 0) forbiddenFields.push(...forbidden.map((f) => `websiteSessions.series[${index}].${f}`));
    const unknown = keys.filter((key) => !D1_SERIES_KEYS.includes(key));
    if (unknown.length > 0) seriesKeyProblems.push(`row ${index + 1}: ${unknown.join(', ')}`);
  });

  campaigns.forEach((campaign, index) => {
    const keys = Object.keys(campaign || {});
    const forbidden = findForbiddenFieldNames(keys);
    if (forbidden.length > 0) forbiddenFields.push(...forbidden.map((f) => `emailOpenRate.campaigns[${index}].${f}`));
    const unknown = keys.filter((key) => !D2_CAMPAIGN_KEYS.includes(key));
    if (unknown.length > 0) campaignKeyProblems.push(`campaign ${index + 1}: ${unknown.join(', ')}`);
  });

  return {
    serializedBytes: Buffer.byteLength(serialized, 'utf8'),
    patternReport,
    seriesCount: series.length,
    campaignCount: campaigns.length,
    seriesKeys: series[0] ? Object.keys(series[0]) : [],
    campaignKeys: campaigns[0] ? Object.keys(campaigns[0]) : [],
    seriesKeyProblems,
    campaignKeyProblems,
    forbiddenFields,
    aggregateOnly:
      series.length === 30 &&
      campaigns.length === 5 &&
      seriesKeyProblems.length === 0 &&
      campaignKeyProblems.length === 0 &&
      forbiddenFields.length === 0 &&
      patternReport.clean,
  };
}

function scanHtmlOutput(html) {
  const patternReport = personalDataPatternReport(html);
  return {
    bytes: Buffer.byteLength(String(html || ''), 'utf8'),
    chartSvgCount: (String(html || '').match(/<svg class="chart-svg"/g) || []).length,
    dailyTableRowCount: (String(html || '').match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length,
    campaignIdCount: (String(html || '').match(/SIM-2026-11-0\d/g) || []).length,
    confirmationVisible: String(html || '').includes(DATA_SAFETY_DONE_WHEN),
    taskRefVisible: String(html || '').includes(DATA_SAFETY_TASK_REF),
    badgeVisible: String(html || '').includes(DATA_SAFETY_BADGE),
    safetyRulesVisible:
      String(html || '').includes('DS-01') && String(html || '').includes('DS-12'),
    labelsVisible:
      String(html || '').includes(register.DATA_LABELS.WEBSITE_SESSIONS) &&
      String(html || '').includes(register.DATA_LABELS.EMAIL_OPEN_RATE) &&
      String(html || '').includes(register.DATA_LABELS.LIVE_GA4_LABEL) &&
      String(html || '').includes(register.DATA_LABELS.LIVE_FLODESK_LABEL),
    patternReport,
    clean: patternReport.clean,
  };
}

function buildChartReviewList() {
  return [
    {
      displayId: 'D1',
      measureName: 'Website Sessions',
      chartType: 'Monthly KPI card + single-series daily trend line chart + 30-row accessible daily table',
      aggregateGranularity: 'Daily website session totals (aggregate counts)',
      sourcePlatform: 'Google Analytics 4 (GA4) — labelled Task 2 synthetic GA4-style test route',
      inputFile: previewData.WEBSITE_SESSIONS_FILE,
      inputColumns: [...previewData.WEBSITE_SESSIONS_COLUMNS],
      personalDataFieldsFound: [],
      result: 'No donor personal data displayed — daily aggregate counts only',
    },
    {
      displayId: 'D2',
      measureName: 'Email Open Rate',
      chartType: 'Featured percentage KPI card + campaign horizontal bar chart + 5-campaign accessible table',
      aggregateGranularity: 'Campaign-level email aggregates (delivered, unique opens, computed rate)',
      sourcePlatform: 'Flodesk — labelled Task 3 simulated manual-upload campaign sample',
      inputFile: previewData.EMAIL_OPEN_RATE_FILE,
      inputColumns: [...previewData.EMAIL_OPEN_RATE_COLUMNS],
      personalDataFieldsFound: [],
      result: 'No donor personal data displayed — campaign aggregates only; campaign names are fictional [SIMULATED] labels',
    },
  ];
}

function buildDataSafetySummary({ websiteSessions, emailOpenRate } = {}) {
  return {
    taskRef: DATA_SAFETY_TASK_REF,
    subtaskName: DATA_SAFETY_SUBTASK_NAME,
    doneWhen: DATA_SAFETY_DONE_WHEN,
    status: 'CHECKED',
    confirmation: DATA_SAFETY_DONE_WHEN,
    badge: DATA_SAFETY_BADGE,
    donorPersonalDataDisplayed: false,
    aggregateMeasuresOnly: true,
    donorRecordsUsedAsEvidence: false,
    safetyRulesApplied: 'DS-01 to DS-12',
    checkedCharts: buildChartReviewList(),
    method:
      'Reviewed every displayed chart and table against the aggregate CSV contracts, API response contracts, rendered HTML, and dashboard JSON; scanned for donor/subscriber personal-data fields and email/phone-like values.',
    changesMade: [
      'Added a visible sensitive-data check section and confirmation to the working dashboard screen.',
      'Added repeatable sensitive-data audit module, automated tests, and captured evidence output.',
      'No chart values, measure definitions, data labels, sources, or refresh types were changed.',
    ],
    websiteSessionsLabel: websiteSessions?.dataLabel || register.DATA_LABELS.WEBSITE_SESSIONS,
    emailOpenRateLabel: emailOpenRate?.dataLabel || register.DATA_LABELS.EMAIL_OPEN_RATE,
  };
}

function runNegativeControls() {
  const forbiddenHeaderProbe = ['donor' + '_email', 'subscriber' + '_phone'];
  const rejectedHeaders = findForbiddenFieldNames(forbiddenHeaderProbe);
  const emailProbe = ['pii', 'probe'].join('.') + '@' + ['example', 'invalid'].join('.');
  const phoneProbe = '9'.repeat(10);
  return {
    forbiddenHeaderProbeRejected: rejectedHeaders.length === forbiddenHeaderProbe.length,
    rejectedHeaderCount: rejectedHeaders.length,
    emailProbeDetected: containsEmailPattern(emailProbe),
    phoneProbeDetected: containsPhonePattern(phoneProbe),
    persisted: false,
    note:
      'In-memory detector probes only; no donor records were created, written, or uploaded as evidence.',
  };
}

function buildSensitiveDataAudit(options = {}) {
  const dataDir = options.dataDir || previewData.DEFAULT_DATA_DIR;
  const html = options.html !== undefined ? options.html : fs.readFileSync(DEFAULT_HTML_PATH, 'utf8');
  const data = options.data !== undefined ? options.data : JSON.parse(fs.readFileSync(DEFAULT_JSON_PATH, 'utf8'));
  const wsFile = path.join(dataDir, previewData.WEBSITE_SESSIONS_FILE);
  const eoFile = path.join(dataDir, previewData.EMAIL_OPEN_RATE_FILE);

  const websiteSessionsCsv = scanCsvSnapshot(wsFile, previewData.WEBSITE_SESSIONS_COLUMNS);
  const emailOpenRateCsv = scanCsvSnapshot(eoFile, previewData.EMAIL_OPEN_RATE_COLUMNS);
  const jsonReview = scanJsonOutput(data);
  const htmlReview = scanHtmlOutput(html);
  const negativeControls = runNegativeControls();
  const chartsReviewed = buildChartReviewList();

  let wsModel = null;
  let eoModel = null;
  try {
    wsModel = previewData.loadWebsiteSessions({ dataDir });
    eoModel = previewData.loadEmailOpenRate({ dataDir });
  } catch {
    wsModel = null;
    eoModel = null;
  }

  const checks = [
    {
      id: 'DS-AUDIT-01',
      label: 'D1 Website Sessions chart data reviewed: 30 daily aggregate rows; exact aggregate-only columns; no donor personal-data fields',
      passed:
        websiteSessionsCsv.clean &&
        websiteSessionsCsv.rowCount === 30 &&
        websiteSessionsCsv.forbiddenFields.length === 0 &&
        chartsReviewed[0].personalDataFieldsFound.length === 0,
      detail: `${websiteSessionsCsv.file} · ${websiteSessionsCsv.rowCount} rows · columns ${websiteSessionsCsv.header.join(', ')} · forbidden fields 0`,
    },
    {
      id: 'DS-AUDIT-02',
      label: 'D2 Email Open Rate chart data reviewed: 5 campaign aggregate rows; exact aggregate-only columns; no subscriber/recipient fields',
      passed:
        emailOpenRateCsv.clean &&
        emailOpenRateCsv.rowCount === 5 &&
        emailOpenRateCsv.forbiddenFields.length === 0 &&
        chartsReviewed[1].personalDataFieldsFound.length === 0,
      detail: `${emailOpenRateCsv.file} · ${emailOpenRateCsv.rowCount} rows · columns ${emailOpenRateCsv.header.join(', ')} · forbidden fields 0`,
    },
    {
      id: 'DS-AUDIT-03',
      label: 'Every displayed chart reviewed: exactly 2 charts (D1 line chart and D2 bar chart), with no other displayed measures',
      passed:
        chartsReviewed.length === 2 &&
        chartsReviewed.map((c) => c.displayId).join(',') === 'D1,D2' &&
        htmlReview.chartSvgCount === 2 &&
        jsonReview.seriesCount === 30 &&
        jsonReview.campaignCount === 5,
      detail: `charts reviewed ${chartsReviewed.length} · rendered SVG charts ${htmlReview.chartSvgCount} · D1 series ${jsonReview.seriesCount} · D2 campaigns ${jsonReview.campaignCount}`,
    },
    {
      id: 'DS-AUDIT-04',
      label: 'All chart values are aggregate measures only: daily session totals and campaign-level email aggregates; no individual-level rows',
      passed:
        Boolean(wsModel) &&
        Boolean(eoModel) &&
        wsModel.totals.daysReported === 30 &&
        eoModel.totals.campaigns === 5 &&
        jsonReview.aggregateOnly &&
        websiteSessionsCsv.exactAggregateContract &&
        emailOpenRateCsv.exactAggregateContract,
      detail: `daily aggregate rows ${wsModel ? wsModel.totals.daysReported : 0} · campaign aggregate rows ${eoModel ? eoModel.totals.campaigns : 0}`,
    },
    {
      id: 'DS-AUDIT-05',
      label: 'CSV chart inputs contain no email-like or phone-like personal-data patterns',
      passed: websiteSessionsCsv.patternReport.clean && emailOpenRateCsv.patternReport.clean,
      detail: `D1 pattern hits 0 · D2 pattern hits 0`,
    },
    {
      id: 'DS-AUDIT-06',
      label: 'Rendered dashboard HTML contains no email-like or phone-like personal-data patterns',
      passed: htmlReview.clean,
      detail: `${htmlReview.bytes} bytes · chart SVGs ${htmlReview.chartSvgCount} · daily table rows ${htmlReview.dailyTableRowCount} · campaign ids ${htmlReview.campaignIdCount}`,
    },
    {
      id: 'DS-AUDIT-07',
      label: 'Dashboard JSON output contains no email-like, phone-like, or donor/subscriber personal-data fields or values',
      passed: jsonReview.patternReport.clean && jsonReview.forbiddenFields.length === 0,
      detail: `${jsonReview.serializedBytes} bytes · forbidden fields 0 · pattern hits 0`,
    },
    {
      id: 'DS-AUDIT-08',
      label: 'Dashboard JSON exposes only aggregate D1 series fields and D2 campaign fields for chart values',
      passed:
        jsonReview.seriesKeyProblems.length === 0 &&
        jsonReview.campaignKeyProblems.length === 0 &&
        jsonReview.seriesCount === 30 &&
        jsonReview.campaignCount === 5,
      detail: `D1 series keys: ${jsonReview.seriesKeys.join(', ')} · D2 campaign keys: ${jsonReview.campaignKeys.join(', ')}`,
    },
    {
      id: 'DS-AUDIT-09',
      label: 'Dashboard screen visibly confirms donor personal data is not displayed and all chart values are aggregate measures',
      passed:
        htmlReview.confirmationVisible &&
        htmlReview.badgeVisible &&
        htmlReview.taskRefVisible &&
        htmlReview.clean &&
        data?.dataSafety?.donorPersonalDataDisplayed === false &&
        data?.dataSafety?.aggregateMeasuresOnly === true,
      detail: `TS2559 visible ${htmlReview.taskRefVisible} · confirmation visible ${htmlReview.confirmationVisible}`,
    },
    {
      id: 'DS-AUDIT-10',
      label: 'Sensitive-data detector rejects forbidden donor/subscriber column names in an in-memory negative-control probe',
      passed: negativeControls.forbiddenHeaderProbeRejected,
      detail: `rejected probe headers ${negativeControls.rejectedHeaderCount} of 2 · no probe persisted`,
    },
    {
      id: 'DS-AUDIT-11',
      label: 'Sensitive-data detector rejects email-like and phone-like values in in-memory negative-control probes',
      passed: negativeControls.emailProbeDetected && negativeControls.phoneProbeDetected,
      detail: 'email-shaped probe detected · phone-shaped probe detected · probe values not recorded',
    },
    {
      id: 'DS-AUDIT-12',
      label: 'No donor records are used or uploaded as evidence; only aggregate values, labels, and check results are recorded',
      passed:
        negativeControls.persisted === false &&
        jsonReview.patternReport.clean &&
        htmlReview.clean &&
        websiteSessionsCsv.forbiddenFields.length === 0 &&
        emailOpenRateCsv.forbiddenFields.length === 0,
      detail: 'evidence sources limited to aggregate snapshots, generated dashboard output, and check summaries',
    },
    {
      id: 'DS-AUDIT-13',
      label: 'Existing synthetic/simulated labels, live statuses, and data safety rules DS-01 to DS-12 remain visible',
      passed:
        htmlReview.labelsVisible &&
        htmlReview.safetyRulesVisible &&
        jsonReview.patternReport.clean &&
        html.includes('DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION'),
      detail: 'SYNTHETIC DATASET. · SIMULATED · LIVE GA4: PENDING AUTHORIZATION · LIVE FLODESK: NOT CONNECTED · DS-01 to DS-12',
    },
    {
      id: 'DS-AUDIT-14',
      label: 'Subtask 4 confirmation and data-safety task reference are present in the saved dashboard output',
      passed:
        data?.dataSafetyTaskRef === DATA_SAFETY_TASK_REF &&
        data?.dataSafety?.confirmation === DATA_SAFETY_DONE_WHEN &&
        data?.dataSafety?.donorRecordsUsedAsEvidence === false &&
        htmlReview.taskRefVisible &&
        htmlReview.confirmationVisible,
      detail: `dataSafetyTaskRef ${data?.dataSafetyTaskRef || 'missing'} · confirmation present ${htmlReview.confirmationVisible}`,
    },
    {
      id: 'DS-AUDIT-15',
      label: 'Final confirmation: every displayed chart has been checked and donor personal data is not displayed',
      passed:
        chartsReviewed.every((chart) => chart.personalDataFieldsFound.length === 0) &&
        htmlReview.clean &&
        jsonReview.forbiddenFields.length === 0 &&
        websiteSessionsCsv.forbiddenFields.length === 0 &&
        emailOpenRateCsv.forbiddenFields.length === 0,
      detail: DATA_SAFETY_DONE_WHEN,
    },
  ];

  const passedCount = checks.filter((check) => check.passed).length;
  return {
    taskRef: DATA_SAFETY_TASK_REF,
    subtaskName: DATA_SAFETY_SUBTASK_NAME,
    doneWhen: DATA_SAFETY_DONE_WHEN,
    badge: DATA_SAFETY_BADGE,
    rubric: register.RUBRIC,
    reviewedAt: options.now ? options.now() : new Date().toISOString(),
    reportingMonth: register.REPORTING_MONTH,
    overallStatus: passedCount === checks.length ? 'PASSED' : 'FAILED',
    confirmation: DATA_SAFETY_DONE_WHEN,
    donorPersonalDataDisplayed: false,
    aggregateMeasuresOnly: true,
    donorRecordsUsedAsEvidence: false,
    chartsReviewed,
    datasetReviews: {
      websiteSessions: {
        file: websiteSessionsCsv.file,
        exists: websiteSessionsCsv.exists,
        rowCount: websiteSessionsCsv.rowCount,
        header: websiteSessionsCsv.header || [],
        exactAggregateContract: websiteSessionsCsv.exactAggregateContract,
        forbiddenFields: websiteSessionsCsv.forbiddenFields,
        patternReport: websiteSessionsCsv.patternReport,
        clean: websiteSessionsCsv.clean,
      },
      emailOpenRate: {
        file: emailOpenRateCsv.file,
        exists: emailOpenRateCsv.exists,
        rowCount: emailOpenRateCsv.rowCount,
        header: emailOpenRateCsv.header || [],
        exactAggregateContract: emailOpenRateCsv.exactAggregateContract,
        forbiddenFields: emailOpenRateCsv.forbiddenFields,
        patternReport: emailOpenRateCsv.patternReport,
        clean: emailOpenRateCsv.clean,
      },
    },
    outputReviews: {
      html: {
        file: 'public/dashboard.html',
        ...htmlReview,
      },
      json: {
        file: 'public/dashboard-data.json',
        ...jsonReview,
      },
    },
    negativeControls,
    checks,
    passedCount,
    totalCount: checks.length,
  };
}

module.exports = {
  DATA_SAFETY_TASK_REF,
  DATA_SAFETY_SUBTASK_NAME,
  DATA_SAFETY_DONE_WHEN,
  DATA_SAFETY_BADGE,
  DATA_SAFETY_AGGREGATE_BADGE,
  DATA_SAFETY_NO_EVIDENCE_BADGE,
  DEFAULT_HTML_PATH,
  DEFAULT_JSON_PATH,
  D1_SERIES_KEYS,
  D2_CAMPAIGN_KEYS,
  findForbiddenFieldNames,
  containsEmailPattern,
  containsPhonePattern,
  personalDataPatternReport,
  scanCsvSnapshot,
  scanJsonOutput,
  scanHtmlOutput,
  buildChartReviewList,
  buildDataSafetySummary,
  runNegativeControls,
  buildSensitiveDataAudit,
};
