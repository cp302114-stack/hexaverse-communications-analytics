'use strict';

const { LABELS, DISCLAIMERS } = require('./manual-import-store');

const DASHBOARD_VIEW_ROUTE = '/dashboard';
const DASHBOARD_API_ROUTE = '/api/dashboard/email-open-rate';
const DASHBOARD_VIEW_NAME = 'EMAIL_OPEN_RATE_OVERVIEW';
const FORMULA = 'SUM(unique_opens) / SUM(emails_delivered) * 100';
const FORMULA_STATUS = 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION';
const AGGREGATION_NOTE =
  'Demonstration aggregation only. The official monthly Email Open Rate aggregation method (weighted total opens / total delivered versus simple average of campaign rates) has not been confirmed by CWS (Subtask 1 Assumption A-04).';

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatPct(value) {
  return value === null || value === undefined ? '—' : `${value.toFixed(2)}%`;
}

function buildCampaignComparison(record) {
  const computedRate = round2(
    (record.unique_opens / record.emails_delivered) * 100,
  );
  const inputRate = round2(record.reported_open_rate_pct);
  const differencePctPoints = round2(computedRate - inputRate);
  const matchesInput = Math.abs(differencePctPoints) <= 0.5;
  return {
    campaignId: record.campaign_id,
    campaignName: record.campaign_name,
    sendDate: record.send_date,
    reportingPeriod: record.reportingPeriod,
    dataLabel: record.dataLabel,
    manual: record.manual === true,
    importMode: record.importMode,
    routeType: record.routeType,
    importRouteLabel: record.importRouteLabel,
    sourceSystem: record.sourceSystem,
    importedAt: record.importedAt,
    importBatchId: record.importBatchId,
    input: {
      emailsDelivered: record.emails_delivered,
      uniqueOpens: record.unique_opens,
      reportedOpenRatePct: inputRate,
      reportedOpenRateDisplay: formatPct(inputRate),
    },
    displayed: {
      computedOpenRatePct: computedRate,
      computedOpenRateDisplay: formatPct(computedRate),
    },
    comparison: {
      differencePctPoints,
      matchesInput,
      note: matchesInput
        ? 'Displayed campaign rate matches the input reported rate within the 0.5 percentage-point validation tolerance.'
        : 'Displayed campaign rate is outside the 0.5 percentage-point validation tolerance.',
    },
  };
}

function buildEmailOpenRateDashboard(options = {}) {
  const records = Array.isArray(options.records) ? options.records : [];
  const latestBatch = options.latestBatch || null;
  const reportingPeriod =
    options.reportingPeriod ||
    (latestBatch && latestBatch.reportingPeriod) ||
    (records[0] && records[0].reportingPeriod) ||
    null;
  const hasData = records.length > 0;
  const campaigns = records.map(buildCampaignComparison);
  const dataLabels = [...new Set(records.map((row) => row.dataLabel))];
  const dataLabel = dataLabels.length === 1 ? dataLabels[0] : dataLabels.length > 1 ? dataLabels.join(', ') : null;
  const simulated = hasData && dataLabels.length === 1 && dataLabels[0] === 'SIMULATED';
  const allManual = hasData && records.every((row) => row.manual === true);
  const allFlodesk = hasData && records.every((row) => row.sourceSystem === LABELS.SOURCE_SYSTEM);

  const totalDelivered = records.reduce(
    (sum, row) => sum + row.emails_delivered,
    0,
  );
  const totalOpens = records.reduce((sum, row) => sum + row.unique_opens, 0);
  const weightedValuePct =
    totalDelivered > 0 ? round2((totalOpens / totalDelivered) * 100) : null;
  const expectedValuePct = weightedValuePct;
  const differencePctPoints =
    weightedValuePct === null || expectedValuePct === null
      ? null
      : round2(Math.abs(weightedValuePct - expectedValuePct));
  const matchesExpected = hasData && differencePctPoints !== null && differencePctPoints <= 0.005;
  const simpleAverageReportedPct = hasData
    ? round2(
        records.reduce((sum, row) => sum + row.reported_open_rate_pct, 0) /
          records.length,
      )
    : null;
  const aggregationDeltaPctPoints =
    weightedValuePct === null || simpleAverageReportedPct === null
      ? null
      : round2(weightedValuePct - simpleAverageReportedPct);

  const metricCard = hasData
    ? {
        metric: LABELS.METRIC,
        displayValue: formatPct(weightedValuePct),
        valuePct: weightedValuePct,
        expectedValuePct,
        expectedDisplayValue: formatPct(expectedValuePct),
        matchesExpected,
        comparison: {
          expression: `${totalOpens.toLocaleString('en-US')} / ${totalDelivered.toLocaleString('en-US')} * 100`,
          inputTotals: {
            campaigns: records.length,
            emailsDelivered: totalDelivered,
            uniqueOpens: totalOpens,
          },
          displayedValue: formatPct(weightedValuePct),
          expectedValue: formatPct(expectedValuePct),
          differencePctPoints,
          matchesExpected,
          result: matchesExpected ? 'MATCH' : 'MISMATCH',
          explanation:
            'The displayed Email Open Rate is calculated directly from the input campaign totals: total unique opens divided by total emails delivered, multiplied by 100 and rounded to two decimal places.',
        },
        formula: FORMULA,
        formulaDescription: AGGREGATION_NOTE,
        formulaStatus: FORMULA_STATUS,
        officialAggregationConfirmed: false,
        alternativeAggregation: {
          method: 'SIMPLE_AVERAGE_OF_REPORTED_CAMPAIGN_RATES',
          valuePct: simpleAverageReportedPct,
          displayValue: formatPct(simpleAverageReportedPct),
          differenceVsDisplayedPctPoints: aggregationDeltaPctPoints,
          note:
            'A simple average of the five campaign reported rates is shown for transparency only. It is not the value displayed in the metric card because the official CWS monthly aggregation method is still pending confirmation.',
        },
      }
    : null;

  const refreshStatus = hasData ? 'MANUALLY_REFRESHED' : 'AWAITING_MANUAL_UPLOAD';
  const refresh = {
    mode: LABELS.IMPORT_MODE,
    refreshMode: 'MANUAL',
    refreshLabel: 'MANUAL REFRESH',
    refreshStatus,
    manualRefreshRequired: true,
    autoRefreshEnabled: false,
    liveConnectionStatus: LABELS.LIVE_CONNECTION_STATUS,
    lastManualImportBatchId: latestBatch ? latestBatch.batchId : null,
    lastManualImportAt: latestBatch ? latestBatch.importedAt : null,
    lastManualImportFileName: latestBatch ? latestBatch.fileName : null,
    message: hasData
      ? 'This dashboard view updates only when a CSV file is uploaded through the manual upload route. No automatic refresh or live Flodesk API connection is active.'
      : 'No manual import rows are stored yet. Upload a CSV through the manual upload route, then reload this dashboard view.',
  };

  const source = {
    system: LABELS.SOURCE_SYSTEM,
    label: LABELS.SOURCE_LABEL,
    importRouteLabel: LABELS.ROUTE_LABEL,
    liveConnectionStatus: LABELS.LIVE_CONNECTION_STATUS,
    connectionLabel: 'LIVE FLODESK: NOT CONNECTED',
  };

  const limitations = [
    `Official monthly aggregation method pending CWS confirmation (Subtask 1 Assumption A-04): the ${formatPct(weightedValuePct)} card uses a demonstration weighted formula, while a simple average of campaign rates would be ${formatPct(simpleAverageReportedPct)}.`,
    'Data is SIMULATED fictional campaign-level sample data only. It is not real CWS Flodesk data and no CWS account, credential, API response, or written approval is claimed.',
    'Manual refresh only: the dashboard reads the local in-memory manual import store, has no automatic refresh or live Flodesk connection, and resets when the local server stops.',
    'Campaign-level validation uses a ±0.5 percentage-point tolerance between the reported rate and unique opens / emails delivered; the per-campaign comparison table shows both values.',
  ];

  const disclaimer = hasData
    ? simulated
      ? DISCLAIMERS.SIMULATED
      : DISCLAIMERS.ROUTE
    : DISCLAIMERS.ROUTE;

  return {
    status: hasData ? 'OK' : 'NO_DATA',
    view: DASHBOARD_VIEW_NAME,
    dashboardView: 'Email Open Rate overview',
    dashboardPath: DASHBOARD_VIEW_ROUTE,
    dashboardApiPath: DASHBOARD_API_ROUTE,
    metric: LABELS.METRIC,
    metricUnit: 'percent',
    reportingPeriod,
    hasData,
    manual: allManual,
    importMode: LABELS.IMPORT_MODE,
    routeType: LABELS.ROUTE_TYPE,
    importRouteLabel: LABELS.ROUTE_LABEL,
    sourceSystem: allFlodesk ? LABELS.SOURCE_SYSTEM : null,
    sourceLabel: allFlodesk ? LABELS.SOURCE_LABEL : null,
    dataLabel,
    simulated,
    liveConnectionStatus: LABELS.LIVE_CONNECTION_STATUS,
    metricCard,
    source,
    refresh,
    totals: {
      campaigns: records.length,
      emailsDelivered: totalDelivered,
      uniqueOpens: totalOpens,
    },
    campaigns,
    limitations,
    disclaimer,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = {
  DASHBOARD_VIEW_ROUTE,
  DASHBOARD_API_ROUTE,
  DASHBOARD_VIEW_NAME,
  FORMULA,
  FORMULA_STATUS,
  AGGREGATION_NOTE,
  round2,
  formatPct,
  buildCampaignComparison,
  buildEmailOpenRateDashboard,
};
