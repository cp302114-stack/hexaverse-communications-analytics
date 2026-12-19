'use strict';

const SOURCE_REFRESH_TASK_REF = 'TS2558';
const SOURCE_REFRESH_SUBTASK_NAME = 'Subtask 3: Show data source and refresh type';
const DONE_WHEN = 'Every displayed measure identifies its source and whether it is automatic or manual.';

function formatDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.toISOString().slice(0, 19).replace('T', ' ')} UTC`;
}

function buildWebsiteSessionsRefresh(model, connection) {
  const connected = connection.status === 'CONNECTED';
  const lastRefreshAt = model.generatedAt || null;
  return {
    displayId: 'D1',
    measureName: 'Website Sessions',
    sourcePlatform: 'Google Analytics 4 (GA4)',
    sourceLabel: connected
      ? 'Google Analytics 4 (GA4) · Task 2 automatic refresh API'
      : 'Google Analytics 4 (GA4) · labelled Task 2 synthetic snapshot',
    sourceDetail: 'Automatic synthetic GA4-style test route',
    refreshMode: 'AUTOMATIC',
    refreshModeDisplay: 'AUTOMATIC REFRESH',
    refreshTypeLabel: 'Automatic',
    refreshTypeDetail: 'Automatic refresh',
    isManual: false,
    refreshRoute: connected
      ? 'Task 2 automatic refresh API (GET /api/website-sessions?limit=366)'
      : 'Task 2 labelled synthetic snapshot (fallback)',
    refreshExplanation:
      'Refreshed automatically by the Task 2 source workflow; the dashboard re-reads the output on every page load and refresh.',
    lastRefreshKind: 'REFRESHED',
    lastRefreshAt,
    lastRefreshLabel: formatDateTime(lastRefreshAt) || 'Not available',
    lastRefreshAvailable: Boolean(formatDateTime(lastRefreshAt)),
    lastRefreshNote: connected
      ? 'Latest refreshedAt returned by the Task 2 automatic refresh API.'
      : 'generated_at in the labelled Task 2 snapshot; no API refresh was available.',
  };
}

function buildEmailOpenRateRefresh(model, connection) {
  const connected = connection.status === 'CONNECTED';
  const batch = connection.batch || {};
  const lastRefreshAt = connected ? batch.importedAt || null : null;
  return {
    displayId: 'D2',
    measureName: 'Email Open Rate',
    sourcePlatform: 'Flodesk',
    sourceLabel: connected
      ? 'Flodesk · Task 3 manual CSV upload'
      : 'Flodesk · labelled Task 3 simulated sample',
    sourceDetail: 'Flodesk campaign performance CSV (manual upload)',
    refreshMode: 'MANUAL',
    refreshModeDisplay: 'MANUAL UPLOAD',
    refreshTypeLabel: 'Manual',
    refreshTypeDetail: 'Manual upload',
    isManual: true,
    refreshRoute: 'Task 3 manual CSV import API',
    refreshExplanation:
      'Updated only when an operator uploads a validated Flodesk campaign CSV through Task 3; the dashboard does not pull from Flodesk automatically.',
    lastRefreshKind: 'UPLOADED',
    lastRefreshAt,
    lastRefreshLabel: formatDateTime(lastRefreshAt) || 'Not available — no manual upload batch connected',
    lastRefreshAvailable: Boolean(formatDateTime(lastRefreshAt)),
    lastRefreshNote: connected
      ? `Manual import batch ${batch.batchId || 'unknown'} · file ${batch.fileName || 'not recorded'}.`
      : 'The labelled Task 3 simulated sample is in use; no upload timestamp is recorded.',
  };
}

function buildSourceRefreshSummary({ websiteSessions, emailOpenRate, connections }) {
  return {
    taskRef: SOURCE_REFRESH_TASK_REF,
    subtaskName: SOURCE_REFRESH_SUBTASK_NAME,
    doneWhen: DONE_WHEN,
    websiteSessions: buildWebsiteSessionsRefresh(websiteSessions, connections.websiteSessions),
    emailOpenRate: buildEmailOpenRateRefresh(emailOpenRate, connections.emailOpenRate),
  };
}

module.exports = {
  SOURCE_REFRESH_TASK_REF,
  SOURCE_REFRESH_SUBTASK_NAME,
  DONE_WHEN,
  formatDateTime,
  buildWebsiteSessionsRefresh,
  buildEmailOpenRateRefresh,
  buildSourceRefreshSummary,
};