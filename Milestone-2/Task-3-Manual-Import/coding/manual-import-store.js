'use strict';

const LABELS = Object.freeze({
  IMPORT_MODE: 'MANUAL',
  ROUTE_TYPE: 'MANUAL_UPLOAD',
  ROUTE_LABEL: 'MANUAL IMPORT',
  SOURCE_SYSTEM: 'Flodesk',
  SOURCE_LABEL: 'Flodesk campaign performance CSV (manual upload)',
  METRIC: 'Email Open Rate',
  LIVE_CONNECTION_STATUS: 'NOT_CONNECTED',
});

const DISCLAIMERS = Object.freeze({
  ROUTE:
    'MANUAL IMPORT ROUTE. Files are uploaded by hand to this local route. No live Flodesk API connection or CWS approval is claimed.',
  SIMULATED:
    'SIMULATED SAMPLE. These campaign-level email metrics are fictional and are not real CWS Flodesk data or live platform data.',
  MANUAL_EXPORT:
    'MANUAL CSV IMPORT. Passing validation does not confirm CWS access, written approval, or that the data is real.',
});

function disclaimerForLabel(dataLabel) {
  if (dataLabel === 'SIMULATED') {
    return DISCLAIMERS.SIMULATED;
  }
  if (dataLabel === 'MANUAL_EXPORT') {
    return DISCLAIMERS.MANUAL_EXPORT;
  }
  return DISCLAIMERS.ROUTE;
}

function createManualImportStore(options = {}) {
  const now = options.now || (() => new Date());
  let nextBatchNumber = 1;
  const batches = [];
  const records = new Map();

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const nextBatchId = () => `MIMP-${String(nextBatchNumber++).padStart(4, '0')}`;

  function recordFailure(validationResult, meta = {}) {
    const importedAt = meta.uploadedAt || now().toISOString();
    const batchId = nextBatchId();
    const dataLabel = validationResult.dataLabel || null;
    const batch = {
      batchId,
      status: 'FAILED',
      manual: true,
      importMode: LABELS.IMPORT_MODE,
      routeType: LABELS.ROUTE_TYPE,
      importRouteLabel: LABELS.ROUTE_LABEL,
      sourceSystem: LABELS.SOURCE_SYSTEM,
      sourceLabel: LABELS.SOURCE_LABEL,
      metric: LABELS.METRIC,
      fileName: meta.fileName || null,
      reportingPeriod: validationResult.reportingMonth || null,
      dataLabel,
      simulated: validationResult.simulated ?? null,
      received: validationResult.totalRows || 0,
      inserted: 0,
      updated: 0,
      rejected: validationResult.totalRows || 0,
      totalStoredRecords: records.size,
      errorCode: 'VALIDATION_FAILED',
      errorCount: validationResult.errors.length,
      errors: validationResult.errors,
      importedAt,
      liveConnectionStatus: LABELS.LIVE_CONNECTION_STATUS,
      disclaimer: disclaimerForLabel(dataLabel),
    };
    batches.push(batch);
    return clone(batch);
  }

  function recordSuccess(validationResult, meta = {}) {
    const importedAt = meta.uploadedAt || now().toISOString();
    const batchId = nextBatchId();
    const rows = validationResult.rows || [];
    const dataLabel = validationResult.dataLabel;
    let inserted = 0;
    let updated = 0;
    const storedRows = [];

    for (const row of rows) {
      const key = `${row.reporting_month}:${row.campaign_id}`;
      const existed = records.has(key);
      if (existed) {
        updated += 1;
      } else {
        inserted += 1;
      }
      const storedRow = {
        campaign_id: row.campaign_id,
        campaign_name: row.campaign_name,
        send_date: row.send_date,
        reporting_month: row.reporting_month,
        reportingPeriod: row.reporting_month,
        emails_delivered: row.emails_delivered,
        unique_opens: row.unique_opens,
        reported_open_rate_pct: row.reported_open_rate_pct,
        data_label: row.data_label,
        dataLabel: row.data_label,
        simulated: row.data_label === 'SIMULATED',
        manual: true,
        sourceSystem: LABELS.SOURCE_SYSTEM,
        sourceLabel: LABELS.SOURCE_LABEL,
        metric: LABELS.METRIC,
        importMode: LABELS.IMPORT_MODE,
        routeType: LABELS.ROUTE_TYPE,
        importRouteLabel: LABELS.ROUTE_LABEL,
        importBatchId: batchId,
        importedAt,
        fileName: meta.fileName || null,
        disclaimer: disclaimerForLabel(row.data_label),
      };
      records.set(key, storedRow);
      storedRows.push(storedRow);
    }

    const batch = {
      batchId,
      status: 'SUCCESS',
      manual: true,
      importMode: LABELS.IMPORT_MODE,
      routeType: LABELS.ROUTE_TYPE,
      importRouteLabel: LABELS.ROUTE_LABEL,
      sourceSystem: LABELS.SOURCE_SYSTEM,
      sourceLabel: LABELS.SOURCE_LABEL,
      metric: LABELS.METRIC,
      fileName: meta.fileName || null,
      reportingPeriod: validationResult.reportingMonth,
      dataLabel,
      simulated: validationResult.simulated,
      received: validationResult.totalRows,
      inserted,
      updated,
      rejected: 0,
      totalStoredRecords: records.size,
      importedAt,
      liveConnectionStatus: LABELS.LIVE_CONNECTION_STATUS,
      disclaimer: disclaimerForLabel(dataLabel),
    };
    batches.push(batch);

    return {
      batch: clone(batch),
      rows: clone(storedRows),
    };
  }

  function getBatches(limit = 10) {
    const safeLimit = Math.max(1, Math.min(50, Number(limit) || 10));
    return clone(batches.slice(-safeLimit).reverse());
  }

  function getLatestSuccessfulBatch(reportingPeriod) {
    for (let i = batches.length - 1; i >= 0; i -= 1) {
      if (
        batches[i].status === 'SUCCESS' &&
        (!reportingPeriod || batches[i].reportingPeriod === reportingPeriod)
      ) {
        return clone(batches[i]);
      }
    }
    return null;
  }

  function getRecords(filter = {}) {
    let list = [...records.values()];
    if (filter.reportingPeriod) {
      list = list.filter((row) => row.reportingPeriod === filter.reportingPeriod);
    }
    if (filter.dataLabel) {
      list = list.filter((row) => row.dataLabel === filter.dataLabel);
    }
    list.sort((a, b) => {
      if (a.reportingPeriod !== b.reportingPeriod) {
        return a.reportingPeriod.localeCompare(b.reportingPeriod);
      }
      if (a.send_date !== b.send_date) {
        return a.send_date.localeCompare(b.send_date);
      }
      return a.campaign_id.localeCompare(b.campaign_id);
    });
    return clone(list);
  }

  function countRecords() {
    return records.size;
  }

  return {
    recordSuccess,
    recordFailure,
    getBatches,
    getLatestSuccessfulBatch,
    getRecords,
    countRecords,
  };
}

module.exports = {
  LABELS,
  DISCLAIMERS,
  disclaimerForLabel,
  createManualImportStore,
};
