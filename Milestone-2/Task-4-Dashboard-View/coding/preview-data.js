'use strict';

const fs = require('fs');
const path = require('path');

const {
  REPORTING_MONTH,
  REPORTING_MONTH_LABEL,
  DAYS_IN_REPORTING_MONTH,
  DATA_LABELS,
} = require('./dashboard-key-information');

const DEFAULT_DATA_DIR = path.join(__dirname, 'data');
const WEBSITE_SESSIONS_FILE = 'website-sessions-2026-11-SYNTHETIC.csv';
const EMAIL_OPEN_RATE_FILE = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';

const WEBSITE_SESSIONS_COLUMNS = [
  'reporting_date',
  'sessions',
  'source',
  'generated_at',
  'data_label',
];

const EMAIL_OPEN_RATE_COLUMNS = [
  'campaign_id',
  'campaign_name',
  'send_date',
  'reporting_month',
  'emails_delivered',
  'unique_opens',
  'reported_open_rate_pct',
  'data_label',
];

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatInt(value) {
  return Number(value).toLocaleString('en-US');
}

function formatPct(value) {
  return `${value.toFixed(2)}%`;
}

function parseCsv(content) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    if (inQuotes) {
      if (ch === '"') {
        if (content[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && content[i + 1] === '\n') i += 1;
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (inQuotes) throw new Error('Malformed CSV: unterminated quoted field');
  row.push(field);
  if (row.length > 1 || row[0] !== '') rows.push(row);
  if (rows.length === 0) return { header: [], records: [] };
  const header = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((cells) => {
    if (cells.length !== header.length) {
      throw new Error(
        `Malformed CSV: expected ${header.length} fields, received ${cells.length}`,
      );
    }
    const record = {};
    header.forEach((name, idx) => {
      record[name] = cells[idx].trim();
    });
    return record;
  });
  return { header, records };
}

function sameColumnSet(actual, expected) {
  if (actual.length !== expected.length) return false;
  const a = [...actual].sort();
  const b = [...expected].sort();
  return a.every((name, idx) => name === b[idx]);
}

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isIsoTimestamp(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

function finalizeWebsiteSessions(series, options = {}) {
  const sorted = [...series].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const missingDays = options.missingDays || [];
  const totalSessions = sorted.reduce((sum, point) => sum + point.sessions, 0);
  const peak = sorted.reduce((best, point) => (point.sessions > best.sessions ? point : best));
  const low = sorted.reduce((worst, point) => (point.sessions < worst.sessions ? point : worst));
  const weekendPoints = sorted.filter((point) => point.isWeekend);
  const weekdayPoints = sorted.filter((point) => !point.isWeekend);
  const average = (points) =>
    points.length === 0
      ? null
      : round2(points.reduce((sum, p) => sum + p.sessions, 0) / points.length);

  return {
    file: options.file || null,
    measureName: 'Website Sessions',
    sourcePlatform: 'Google Analytics 4 (GA4)',
    sourceSystem: options.sourceSystem || 'synthetic_ga4',
    reportingMonth: REPORTING_MONTH,
    reportingMonthLabel: REPORTING_MONTH_LABEL,
    dataLabel: DATA_LABELS.WEBSITE_SESSIONS,
    disclaimer: DATA_LABELS.WEBSITE_SESSIONS_DISCLAIMER,
    liveStatus: DATA_LABELS.LIVE_GA4_STATUS,
    liveStatusLabel: DATA_LABELS.LIVE_GA4_LABEL,
    generatedAt: options.generatedAt || null,
    series: sorted,
    totals: {
      sessions: totalSessions,
      daysReported: sorted.length,
      daysInMonth: DAYS_IN_REPORTING_MONTH,
      missingDays,
      averageSessions: round2(totalSessions / sorted.length),
      weekdayAverageSessions: average(weekdayPoints),
      weekendAverageSessions: average(weekendPoints),
      peak: { date: peak.date, sessions: peak.sessions },
      low: { date: low.date, sessions: low.sessions },
    },
    completeness: `${sorted.length} of ${DAYS_IN_REPORTING_MONTH} days reported — complete calendar month`,
  };
}

function finalizeEmailOpenRate(campaigns, options = {}) {
  const sorted = [...campaigns].sort((a, b) => (a.sendDate < b.sendDate ? -1 : a.sendDate > b.sendDate ? 1 : 0));
  const totalDelivered = sorted.reduce((sum, c) => sum + c.emailsDelivered, 0);
  const totalUniqueOpens = sorted.reduce((sum, c) => sum + c.uniqueOpens, 0);
  const weightedOpenRatePct = round2((totalUniqueOpens / totalDelivered) * 100);
  const simpleAverageReportedPct = round2(
    sorted.reduce((sum, c) => sum + c.reportedOpenRatePct, 0) / sorted.length,
  );
  const aggregationDeltaPctPoints = round2(weightedOpenRatePct - simpleAverageReportedPct);

  return {
    file: options.file || null,
    measureName: 'Email Open Rate',
    sourcePlatform: 'Flodesk',
    reportingMonth: REPORTING_MONTH,
    reportingMonthLabel: REPORTING_MONTH_LABEL,
    dataLabel: DATA_LABELS.EMAIL_OPEN_RATE,
    disclaimer: DATA_LABELS.EMAIL_OPEN_RATE_DISCLAIMER,
    liveStatus: DATA_LABELS.LIVE_FLODESK_STATUS,
    liveStatusLabel: DATA_LABELS.LIVE_FLODESK_LABEL,
    formula: 'SUM(unique_opens) / SUM(emails_delivered) * 100',
    formulaStatus: 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION',
    officialAggregationConfirmed: false,
    campaigns: sorted,
    totals: {
      campaigns: sorted.length,
      emailsDelivered: totalDelivered,
      uniqueOpens: totalUniqueOpens,
      weightedOpenRatePct,
      weightedOpenRateDisplay: formatPct(weightedOpenRatePct),
      simpleAverageReportedPct,
      simpleAverageReportedDisplay: formatPct(simpleAverageReportedPct),
      aggregationDeltaPctPoints,
    },
    completeness: `${sorted.length} campaigns sent between ${sorted[0].sendDate} and ${
      sorted[sorted.length - 1].sendDate
    }`,
  };
}

function loadWebsiteSessions(options = {}) {
  const dataDir = options.dataDir || DEFAULT_DATA_DIR;
  const filePath = path.join(dataDir, WEBSITE_SESSIONS_FILE);
  const raw = fs.readFileSync(filePath, 'utf8');
  const { header, records } = parseCsv(raw);

  if (!sameColumnSet(header, WEBSITE_SESSIONS_COLUMNS)) {
    throw new Error(
      `Website Sessions snapshot columns must be exactly ${WEBSITE_SESSIONS_COLUMNS.join(', ')}`,
    );
  }
  if (records.length !== DAYS_IN_REPORTING_MONTH) {
    throw new Error(
      `Website Sessions snapshot must contain ${DAYS_IN_REPORTING_MONTH} daily rows for ${REPORTING_MONTH}, found ${records.length}`,
    );
  }

  const seenDates = new Set();
  const series = records.map((record, index) => {
    const date = record.reporting_date;
    if (!isValidIsoDate(date) || !date.startsWith(`${REPORTING_MONTH}-`)) {
      throw new Error(`Website Sessions row ${index + 2}: reporting_date must be in ${REPORTING_MONTH}`);
    }
    if (seenDates.has(date)) {
      throw new Error(`Website Sessions row ${index + 2}: duplicate reporting_date ${date}`);
    }
    seenDates.add(date);
    if (!/^\d+$/.test(record.sessions)) {
      throw new Error(`Website Sessions row ${index + 2}: sessions must be a whole number`);
    }
    const sessions = Number(record.sessions);
    if (!Number.isSafeInteger(sessions) || sessions < 0) {
      throw new Error(`Website Sessions row ${index + 2}: sessions must be zero or a positive integer`);
    }
    if (record.data_label !== DATA_LABELS.WEBSITE_SESSIONS) {
      throw new Error(
        `Website Sessions row ${index + 2}: data_label must be "${DATA_LABELS.WEBSITE_SESSIONS}"`,
      );
    }
    if (record.source !== 'synthetic_ga4') {
      throw new Error(`Website Sessions row ${index + 2}: source must be synthetic_ga4`);
    }
    if (!isIsoTimestamp(record.generated_at)) {
      throw new Error(`Website Sessions row ${index + 2}: generated_at must be an ISO timestamp`);
    }
    const parsed = new Date(`${date}T00:00:00.000Z`);
    const dayOfWeek = parsed.getUTCDay();
    return {
      date,
      day: parsed.getUTCDate(),
      sessions,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    };
  });

  series.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const expectedDays = [];
  for (let day = 1; day <= DAYS_IN_REPORTING_MONTH; day += 1) {
    expectedDays.push(`${REPORTING_MONTH}-${String(day).padStart(2, '0')}`);
  }
  const missingDays = expectedDays.filter((date) => !seenDates.has(date));
  if (missingDays.length > 0) {
    throw new Error(`Website Sessions snapshot is missing days: ${missingDays.join(', ')}`);
  }

  return finalizeWebsiteSessions(series, {
    file: WEBSITE_SESSIONS_FILE,
    generatedAt: records[0].generated_at,
    missingDays,
  });
}

function loadEmailOpenRate(options = {}) {
  const dataDir = options.dataDir || DEFAULT_DATA_DIR;
  const filePath = path.join(dataDir, EMAIL_OPEN_RATE_FILE);
  const raw = fs.readFileSync(filePath, 'utf8');
  const { header, records } = parseCsv(raw);

  if (!sameColumnSet(header, EMAIL_OPEN_RATE_COLUMNS)) {
    throw new Error(
      `Email Open Rate snapshot columns must be exactly ${EMAIL_OPEN_RATE_COLUMNS.join(', ')} (aggregate-only contract)`,
    );
  }
  if (records.length === 0) {
    throw new Error('Email Open Rate snapshot contains no campaign rows');
  }

  const seenIds = new Set();
  const campaigns = records.map((record, index) => {
    const line = index + 2;
    if (record.reporting_month !== REPORTING_MONTH) {
      throw new Error(`Email Open Rate row ${line}: reporting_month must be ${REPORTING_MONTH}`);
    }
    if (!isValidIsoDate(record.send_date) || !record.send_date.startsWith(`${REPORTING_MONTH}-`)) {
      throw new Error(`Email Open Rate row ${line}: send_date must be a valid date in ${REPORTING_MONTH}`);
    }
    if (record.data_label !== DATA_LABELS.EMAIL_OPEN_RATE) {
      throw new Error(`Email Open Rate row ${line}: data_label must be "${DATA_LABELS.EMAIL_OPEN_RATE}"`);
    }
    if (seenIds.has(record.campaign_id)) {
      throw new Error(`Email Open Rate row ${line}: duplicate campaign_id ${record.campaign_id}`);
    }
    seenIds.add(record.campaign_id);
    if (!/^\d+$/.test(record.emails_delivered) || !/^\d+$/.test(record.unique_opens)) {
      throw new Error(`Email Open Rate row ${line}: delivered and opens must be whole numbers`);
    }
    const emailsDelivered = Number(record.emails_delivered);
    const uniqueOpens = Number(record.unique_opens);
    if (emailsDelivered <= 0) {
      throw new Error(`Email Open Rate row ${line}: emails_delivered must be positive`);
    }
    if (uniqueOpens > emailsDelivered) {
      throw new Error(`Email Open Rate row ${line}: unique_opens must not exceed emails_delivered`);
    }
    const reported = Number(record.reported_open_rate_pct);
    if (!Number.isFinite(reported) || reported < 0 || reported > 100) {
      throw new Error(`Email Open Rate row ${line}: reported_open_rate_pct must be between 0 and 100`);
    }
    const computed = round2((uniqueOpens / emailsDelivered) * 100);
    const differencePctPoints = round2(computed - reported);
    if (Math.abs(differencePctPoints) > 0.5) {
      throw new Error(
        `Email Open Rate row ${line}: reported rate differs from opens/delivered by more than 0.5 percentage points`,
      );
    }
    return {
      campaignId: record.campaign_id,
      campaignName: record.campaign_name,
      sendDate: record.send_date,
      reportingMonth: record.reporting_month,
      emailsDelivered,
      uniqueOpens,
      reportedOpenRatePct: round2(reported),
      reportedDisplay: formatPct(round2(reported)),
      computedOpenRatePct: computed,
      computedDisplay: formatPct(computed),
      differencePctPoints,
      matchesInput: Math.abs(differencePctPoints) <= 0.5,
      dataLabel: record.data_label,
    };
  });

  return finalizeEmailOpenRate(campaigns, { file: EMAIL_OPEN_RATE_FILE });
}

function buildPreviewModel(options = {}) {
  const websiteSessions = loadWebsiteSessions(options);
  const emailOpenRate = loadEmailOpenRate(options);
  return {
    reportingMonth: REPORTING_MONTH,
    reportingMonthLabel: REPORTING_MONTH_LABEL,
    websiteSessions,
    emailOpenRate,
  };
}

module.exports = {
  DEFAULT_DATA_DIR,
  WEBSITE_SESSIONS_FILE,
  EMAIL_OPEN_RATE_FILE,
  WEBSITE_SESSIONS_COLUMNS,
  EMAIL_OPEN_RATE_COLUMNS,
  round2,
  formatInt,
  formatPct,
  parseCsv,
  loadWebsiteSessions,
  loadEmailOpenRate,
  finalizeWebsiteSessions,
  finalizeEmailOpenRate,
  buildPreviewModel,
};
