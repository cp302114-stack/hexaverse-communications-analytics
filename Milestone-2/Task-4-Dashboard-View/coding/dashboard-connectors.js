'use strict';

const register = require('./dashboard-key-information');
const previewData = require('./preview-data');
const sourceRefresh = require('./dashboard-source-refresh');
const dataSafety = require('./dashboard-data-safety');
const walkthrough = require('./dashboard-walkthrough');

const SCREEN_TASK_REF = 'TS2557';
const SCREEN_SUBTASK_NAME = 'Subtask 2: Build the dashboard screen';
const SCREEN_RUBRIC = register.RUBRIC;
const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 4200;
const DEFAULT_TIMEOUT_MS = 1500;

const DEFAULT_TASK2_API_URL = 'http://127.0.0.1:4000';
const DEFAULT_TASK3_API_URL = 'http://127.0.0.1:4100';

const TASK2_SESSIONS_PATH = '/api/website-sessions?limit=366';
const TASK3_DASHBOARD_PATH = '/api/dashboard/email-open-rate';

const {
  REPORTING_MONTH,
  REPORTING_MONTH_LABEL,
  REPORTING_MONTH_RULE,
  DAYS_IN_REPORTING_MONTH,
  DATA_LABELS,
} = register;

class ConnectorError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConnectorError';
    this.code = 'UPSTREAM_OUTPUT_UNAVAILABLE';
  }
}

function trimBaseUrl(value, fallback) {
  const raw = String(value || fallback || '').trim();
  return raw.replace(/\/+$/, '');
}

function safeEndpoint(url) {
  try {
    const parsed = new URL(url);
    parsed.username = '';
    parsed.password = '';
    return parsed.toString();
  } catch {
    return 'invalid upstream URL';
  }
}

function task2Endpoint(baseUrl) {
  return `${trimBaseUrl(baseUrl, DEFAULT_TASK2_API_URL)}${TASK2_SESSIONS_PATH}`;
}

function task3Endpoint(baseUrl, reportingMonth = REPORTING_MONTH) {
  return `${trimBaseUrl(baseUrl, DEFAULT_TASK3_API_URL)}${TASK3_DASHBOARD_PATH}?reportingPeriod=${encodeURIComponent(reportingMonth)}`;
}

function describeFetchFailure(error, label, timeoutMs) {
  if (error instanceof ConnectorError) {
    return error.message;
  }
  if (error && (error.name === 'AbortError' || error.name === 'TimeoutError' || error.code === 'ABORT_ERR')) {
    return `${label} did not respond within ${timeoutMs} ms.`;
  }
  const cause = error && error.cause;
  const code = cause && (cause.code || cause.message);
  if (code) {
    return `${label} request failed (${code}).`;
  }
  return `${label} request failed: ${error && error.message ? error.message : 'unknown error'}.`;
}

async function fetchJson(url, { label, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  let text;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });
    text = await response.text();
  } catch (error) {
    throw new ConnectorError(describeFetchFailure(error, label, timeoutMs));
  } finally {
    clearTimeout(timer);
  }

  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new ConnectorError(`${label} did not return valid JSON.`);
  }

  if (!response.ok) {
    const upstreamMessage =
      payload && payload.error && typeof payload.error.code === 'string' ? ` (${payload.error.code})` : '';
    throw new ConnectorError(`${label} returned HTTP ${response.status}${upstreamMessage}.`);
  }

  return payload;
}

function contractError(message) {
  return new ConnectorError(`Task 2 automatic refresh API output rejected: ${message}`);
}

function task3ContractError(message) {
  return new ConnectorError(`Task 3 manual import API output rejected: ${message}`);
}

function parseTask2WebsiteSessionsResponse(payload, options = {}) {
  const reportingMonth = options.reportingMonth || REPORTING_MONTH;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw contractError('response must be a JSON object');
  }
  if (payload.sourceLabel !== DATA_LABELS.WEBSITE_SESSIONS) {
    throw contractError(`sourceLabel must be "${DATA_LABELS.WEBSITE_SESSIONS}"`);
  }
  if (payload.dataMode !== 'SYNTHETIC') {
    throw contractError('dataMode must be SYNTHETIC');
  }
  if (payload.metric !== 'website_sessions') {
    throw contractError('metric must be website_sessions');
  }
  if (payload.liveIntegrationStatus !== DATA_LABELS.LIVE_GA4_STATUS) {
    throw contractError(`liveIntegrationStatus must be ${DATA_LABELS.LIVE_GA4_STATUS}`);
  }
  if (!Array.isArray(payload.records)) {
    throw contractError('records must be an array');
  }

  const monthRecords = payload.records.filter(
    (record) => record && typeof record.reportingDate === 'string' && record.reportingDate.startsWith(`${reportingMonth}-`),
  );
  if (monthRecords.length !== DAYS_IN_REPORTING_MONTH) {
    throw contractError(
      `expected ${DAYS_IN_REPORTING_MONTH} stored daily records for ${reportingMonth}, found ${monthRecords.length}`,
    );
  }

  const seenDates = new Set();
  let latestRefreshedAt = null;
  const series = monthRecords.map((record, index) => {
    const date = record.reportingDate;
    if (!/^(20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date) || !date.startsWith(`${reportingMonth}-`)) {
      throw contractError(`record ${index + 1}: reportingDate must be a valid date in ${reportingMonth}`);
    }
    if (seenDates.has(date)) {
      throw contractError(`record ${index + 1}: duplicate reportingDate ${date}`);
    }
    seenDates.add(date);
    if (!Number.isInteger(record.sessions) || record.sessions < 0) {
      throw contractError(`record ${date}: sessions must be a zero or positive whole number`);
    }
    if (record.sourceLabel !== DATA_LABELS.WEBSITE_SESSIONS) {
      throw contractError(`record ${date}: sourceLabel must be "${DATA_LABELS.WEBSITE_SESSIONS}"`);
    }
    if (!record.refreshedAt || Number.isNaN(new Date(record.refreshedAt).getTime())) {
      throw contractError(`record ${date}: refreshedAt must be an ISO timestamp`);
    }
    if (!latestRefreshedAt || record.refreshedAt > latestRefreshedAt) {
      latestRefreshedAt = record.refreshedAt;
    }
    const parsed = new Date(`${date}T00:00:00.000Z`);
    const dayOfWeek = parsed.getUTCDay();
    return {
      date,
      day: parsed.getUTCDate(),
      sessions: record.sessions,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    };
  });

  const expectedDays = [];
  for (let day = 1; day <= DAYS_IN_REPORTING_MONTH; day += 1) {
    expectedDays.push(`${reportingMonth}-${String(day).padStart(2, '0')}`);
  }
  const missingDays = expectedDays.filter((date) => !seenDates.has(date));
  if (missingDays.length > 0) {
    throw contractError(`missing days for ${reportingMonth}: ${missingDays.join(', ')}`);
  }

  return previewData.finalizeWebsiteSessions(series, {
    file: `Task 2 automatic refresh API — analytics.website_sessions (${reportingMonth})`,
    generatedAt: latestRefreshedAt,
    missingDays,
  });
}

function parseTask3EmailOpenRateResponse(payload, options = {}) {
  const reportingMonth = options.reportingMonth || REPORTING_MONTH;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw task3ContractError('response must be a JSON object');
  }
  if (payload.status !== 'OK' || payload.hasData !== true) {
    throw task3ContractError('response has no stored manual import rows for the reporting month');
  }
  if (payload.reportingPeriod !== reportingMonth) {
    throw task3ContractError(`reportingPeriod must be ${reportingMonth}`);
  }
  if (payload.sourceSystem !== 'Flodesk' || payload.metric !== 'Email Open Rate') {
    throw task3ContractError('sourceSystem/metric must be Flodesk / Email Open Rate');
  }
  if (payload.dataLabel !== DATA_LABELS.EMAIL_OPEN_RATE || payload.sourceLabel !== 'Flodesk campaign performance CSV (manual upload)') {
    throw task3ContractError('response must be labelled as the SIMULATED Flodesk manual import sample');
  }
  if (payload.liveConnectionStatus !== DATA_LABELS.LIVE_FLODESK_STATUS) {
    throw task3ContractError(`liveConnectionStatus must be ${DATA_LABELS.LIVE_FLODESK_STATUS}`);
  }
  if (!Array.isArray(payload.campaigns) || payload.campaigns.length !== 5) {
    throw task3ContractError('expected 5 stored campaign rows for the reporting month');
  }

  const seenIds = new Set();
  const campaigns = payload.campaigns.map((campaign, index) => {
    const line = index + 1;
    if (!campaign || typeof campaign !== 'object') {
      throw task3ContractError(`campaign ${line}: row must be an object`);
    }
    const id = campaign.campaignId;
    const name = campaign.campaignName;
    const sendDate = campaign.sendDate;
    if (typeof id !== 'string' || !id.trim()) {
      throw task3ContractError(`campaign ${line}: campaignId is required`);
    }
    if (seenIds.has(id)) {
      throw task3ContractError(`campaign ${line}: duplicate campaignId ${id}`);
    }
    seenIds.add(id);
    if (typeof name !== 'string' || !name.trim()) {
      throw task3ContractError(`campaign ${id}: campaignName is required`);
    }
    if (typeof sendDate !== 'string' || !sendDate.startsWith(`${reportingMonth}-`)) {
      throw task3ContractError(`campaign ${id}: sendDate must be in ${reportingMonth}`);
    }
    if (campaign.dataLabel !== DATA_LABELS.EMAIL_OPEN_RATE) {
      throw task3ContractError(`campaign ${id}: dataLabel must be "${DATA_LABELS.EMAIL_OPEN_RATE}"`);
    }
    if (campaign.reportingPeriod !== reportingMonth) {
      throw task3ContractError(`campaign ${id}: reportingPeriod must be ${reportingMonth}`);
    }
    const input = campaign.input || {};
    const delivered = input.emailsDelivered;
    const opens = input.uniqueOpens;
    const reported = input.reportedOpenRatePct;
    if (!Number.isInteger(delivered) || delivered <= 0) {
      throw task3ContractError(`campaign ${id}: emailsDelivered must be a positive whole number`);
    }
    if (!Number.isInteger(opens) || opens < 0 || opens > delivered) {
      throw task3ContractError(`campaign ${id}: uniqueOpens must be a whole number not exceeding emailsDelivered`);
    }
    if (typeof reported !== 'number' || !Number.isFinite(reported) || reported < 0 || reported > 100) {
      throw task3ContractError(`campaign ${id}: reportedOpenRatePct must be between 0 and 100`);
    }
    const reportedRounded = previewData.round2(reported);
    const computed = previewData.round2((opens / delivered) * 100);
    const differencePctPoints = previewData.round2(computed - reportedRounded);
    if (Math.abs(differencePctPoints) > 0.5) {
      throw task3ContractError(`campaign ${id}: reported rate differs from opens/delivered by more than 0.5 pp`);
    }
    return {
      campaignId: id,
      campaignName: name,
      sendDate,
      reportingMonth,
      emailsDelivered: delivered,
      uniqueOpens: opens,
      reportedOpenRatePct: reportedRounded,
      reportedDisplay: previewData.formatPct(reportedRounded),
      computedOpenRatePct: computed,
      computedDisplay: previewData.formatPct(computed),
      differencePctPoints,
      matchesInput: Math.abs(differencePctPoints) <= 0.5,
      dataLabel: campaign.dataLabel,
    };
  });

  const refresh = payload.refresh || {};
  const batchId = refresh.lastManualImportBatchId || null;
  const model = previewData.finalizeEmailOpenRate(campaigns, {
    file: `Task 3 manual import API — batch ${batchId || 'unknown'} (${reportingMonth})`,
  });

  return {
    model,
    batch: {
      batchId,
      importedAt: refresh.lastManualImportAt || null,
      fileName: refresh.lastManualImportFileName || null,
      refreshStatus: refresh.refreshStatus || null,
      refreshLabel: refresh.refreshLabel || 'MANUAL REFRESH',
    },
  };
}

async function connectWebsiteSessions(options = {}) {
  const reportingMonth = options.reportingMonth || REPORTING_MONTH;
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const baseUrl = trimBaseUrl(options.task2BaseUrl, DEFAULT_TASK2_API_URL);
  const endpoint = task2Endpoint(baseUrl);
  const checkedAt = options.now ? options.now() : new Date().toISOString();

  try {
    const payload = await fetchJson(endpoint, {
      label: 'Task 2 automatic refresh API',
      timeoutMs,
    });
    const model = parseTask2WebsiteSessionsResponse(payload, { reportingMonth });
    return {
      model,
      connection: {
        displayId: 'D1',
        status: 'CONNECTED',
        mode: 'AUTOMATIC_REFRESH_API',
        badge: 'CONNECTED · TASK 2 AUTOMATIC REFRESH API',
        endpointTried: safeEndpoint(endpoint),
        originUsed: 'Task 2 automatic refresh output via GET /api/website-sessions?limit=366',
        checkedAt,
        usedFallback: false,
        fallbackReason: null,
        batch: null,
      },
    };
  } catch (error) {
    const reason = error instanceof ConnectorError ? error.message : `Task 2 automatic refresh API request failed: ${error.message}`;
    const model = previewData.loadWebsiteSessions({ dataDir: options.dataDir });
    return {
      model,
      connection: {
        displayId: 'D1',
        status: 'FALLBACK',
        mode: 'LABELLED_SNAPSHOT',
        badge: 'FALLBACK · LABELLED TASK 2 SNAPSHOT',
        endpointTried: safeEndpoint(endpoint),
        originUsed: 'Labelled Task 2 synthetic dataset snapshot (coding/data/website-sessions-2026-11-SYNTHETIC.csv)',
        checkedAt,
        usedFallback: true,
        fallbackReason: reason,
        batch: null,
      },
    };
  }
}

async function connectEmailOpenRate(options = {}) {
  const reportingMonth = options.reportingMonth || REPORTING_MONTH;
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const baseUrl = trimBaseUrl(options.task3BaseUrl, DEFAULT_TASK3_API_URL);
  const endpoint = task3Endpoint(baseUrl, reportingMonth);
  const checkedAt = options.now ? options.now() : new Date().toISOString();

  try {
    const payload = await fetchJson(endpoint, {
      label: 'Task 3 manual import API',
      timeoutMs,
    });
    const { model, batch } = parseTask3EmailOpenRateResponse(payload, { reportingMonth });
    return {
      model,
      connection: {
        displayId: 'D2',
        status: 'CONNECTED',
        mode: 'MANUAL_IMPORT_API',
        badge: 'CONNECTED · TASK 3 MANUAL IMPORT API',
        endpointTried: safeEndpoint(endpoint),
        originUsed: 'Task 3 manual import output via GET /api/dashboard/email-open-rate?reportingPeriod=2026-11',
        checkedAt,
        usedFallback: false,
        fallbackReason: null,
        batch,
      },
    };
  } catch (error) {
    const reason = error instanceof ConnectorError ? error.message : `Task 3 manual import API request failed: ${error.message}`;
    const model = previewData.loadEmailOpenRate({ dataDir: options.dataDir });
    return {
      model,
      connection: {
        displayId: 'D2',
        status: 'FALLBACK',
        mode: 'LABELLED_SAMPLE',
        badge: 'FALLBACK · LABELLED TASK 3 SAMPLE',
        endpointTried: safeEndpoint(endpoint),
        originUsed: 'Labelled Task 3 simulated campaign sample (coding/data/flodesk-email-open-rate-2026-11-SIMULATED.csv)',
        checkedAt,
        usedFallback: true,
        fallbackReason: reason,
        batch: null,
      },
    };
  }
}

async function buildDashboardData(options = {}) {
  const reportingMonth = options.reportingMonth || REPORTING_MONTH;
  const [d1, d2] = await Promise.all([
    connectWebsiteSessions({ ...options, reportingMonth }),
    connectEmailOpenRate({ ...options, reportingMonth }),
  ]);
  const connections = {
    websiteSessions: d1.connection,
    emailOpenRate: d2.connection,
  };

  return {
    status: 'OK',
    view: 'FIRST_DASHBOARD_VIEW',
    viewTitle: register.DASHBOARD_VIEW_TITLE,
    taskRef: SCREEN_TASK_REF,
    taskName: register.TASK_NAME,
    sourceRefreshTaskRef: sourceRefresh.SOURCE_REFRESH_TASK_REF,
    dataSafetyTaskRef: dataSafety.DATA_SAFETY_TASK_REF,
    walkthroughTaskRef: walkthrough.WALKTHROUGH_TASK_REF,
    rubric: SCREEN_RUBRIC,
    subtaskName: SCREEN_SUBTASK_NAME,
    sourceRefreshSubtaskName: sourceRefresh.SOURCE_REFRESH_SUBTASK_NAME,
    dataSafetySubtaskName: dataSafety.DATA_SAFETY_SUBTASK_NAME,
    walkthroughSubtaskName: walkthrough.WALKTHROUGH_SUBTASK_NAME,
    reportingMonth,
    reportingMonthLabel: REPORTING_MONTH_LABEL,
    reportingMonthRule: REPORTING_MONTH_RULE,
    generatedAt: options.now ? options.now() : new Date().toISOString(),
    labels: {
      d1DataLabel: DATA_LABELS.WEBSITE_SESSIONS,
      d1LiveStatusLabel: DATA_LABELS.LIVE_GA4_LABEL,
      d2DataLabel: DATA_LABELS.EMAIL_OPEN_RATE,
      d2LiveStatusLabel: DATA_LABELS.LIVE_FLODESK_LABEL,
    },
    websiteSessions: d1.model,
    emailOpenRate: d2.model,
    connections,
    sourceRefresh: sourceRefresh.buildSourceRefreshSummary({
      websiteSessions: d1.model,
      emailOpenRate: d2.model,
      connections,
    }),
    dataSafety: dataSafety.buildDataSafetySummary({
      websiteSessions: d1.model,
      emailOpenRate: d2.model,
    }),
    walkthrough: walkthrough.buildWalkthroughSummary(),
    deferredMeasures: register.DEFERRED_MEASURES.map((measure) => ({
      measureName: measure.measureName,
      sourcePlatform: measure.sourcePlatform,
      unit: measure.unit,
      supportingOnly: Boolean(measure.supportingOnly),
      reasonDeferred: measure.reasonDeferred,
      revisitWhen: measure.revisitWhen,
    })),
    dataSafetyRules: register.DATA_SAFETY_RULES.map((rule) => ({
      id: rule.id,
      topic: rule.topic,
      rule: rule.rule,
    })),
  };
}

module.exports = {
  SCREEN_TASK_REF,
  SCREEN_SUBTASK_NAME,
  SCREEN_RUBRIC,
  DEFAULT_HOST,
  DEFAULT_PORT,
  DEFAULT_TIMEOUT_MS,
  DEFAULT_TASK2_API_URL,
  DEFAULT_TASK3_API_URL,
  TASK2_SESSIONS_PATH,
  TASK3_DASHBOARD_PATH,
  ConnectorError,
  task2Endpoint,
  task3Endpoint,
  parseTask2WebsiteSessionsResponse,
  parseTask3EmailOpenRateResponse,
  connectWebsiteSessions,
  connectEmailOpenRate,
  buildDashboardData,
};
