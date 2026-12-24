#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const REQUIRED_COLUMNS = Object.freeze([
  'campaign_id',
  'campaign_name',
  'send_date',
  'reporting_month',
  'emails_delivered',
  'unique_opens',
  'reported_open_rate_pct',
  'data_label',
]);

const ALLOWED_DATA_LABELS = new Set(['SIMULATED', 'MANUAL_EXPORT']);
const MAX_FILE_BYTES = 100 * 1024;
const MAX_DATA_ROWS = 5000;
const MAX_DELIVERED = 10000000;
const RATE_TOLERANCE_PP = 0.5;

const PII_COLUMN_PATTERNS = [
  /email/,
  /e_mail/,
  /phone/,
  /mobile/,
  /whatsapp/,
  /contact/,
  /address/,
  /pincode/,
  /postal/,
  /subscriber/,
  /donor/,
  /first_name/,
  /last_name/,
  /full_name/,
  /recipient/,
  /customer/,
  /ip_address/,
  /cookie/,
  /user_id/,
];

const DISCLAIMERS = Object.freeze({
  SIMULATED:
    'SIMULATED SAMPLE. These campaign-level email metrics are fictional and are not real CWS Flodesk data or live platform data.',
  MANUAL_EXPORT:
    'MANUAL CSV IMPORT VALIDATION. Passing validation does not confirm CWS access, written approval, or that the data is real.',
  UNKNOWN:
    'IMPORT VALIDATION ONLY. No live Flodesk connection or CWS approval is claimed.',
});

const ERROR_FIXES = Object.freeze({
  FILE_NOT_FOUND: () =>
    'Check that the file path exists and is readable, then run validation again.',
  FILE_TOO_LARGE: () =>
    `Reduce the file to ${MAX_FILE_BYTES} bytes (100 KB) or fewer, then upload again.`,
  CSV_PARSE_ERROR: () =>
    'Fix the CSV quoting near the reported problem and export a comma-separated UTF-8 CSV.',
  EMPTY_FILE: () =>
    'Upload a CSV containing the required header row and at least one campaign row.',
  PERSONAL_DATA_COLUMN: (context) =>
    `Remove column "${context.column || 'unknown'}" and keep only the campaign-level aggregate columns from the import template.`,
  UNEXPECTED_COLUMN: (context) =>
    `Remove column "${context.column || 'unknown'}" or rename it to one of the required columns: ${REQUIRED_COLUMNS.join(', ')}.`,
  DUPLICATE_HEADER: (context) =>
    `Keep only one "${context.column || 'duplicate'}" column in the header row.`,
  MISSING_COLUMN: (context) =>
    `Add the missing required column(s) to the header row: ${(context.columns || []).join(', ')}.`,
  NO_DATA_ROWS: () =>
    'Add at least one campaign data row below the header row.',
  TOO_MANY_ROWS: () =>
    `Split the file so each upload contains ${MAX_DATA_ROWS} data rows or fewer.`,
  BLANK_ROW: () =>
    'Delete the blank row or fill it with a complete campaign row.',
  ROW_COLUMN_COUNT: (context) =>
    `Make this row contain exactly ${context.expected ?? 'the same number of'} fields as the header row.`,
  REQUIRED_FIELD: (context) =>
    `Provide a non-empty value for ${context.field || 'the required field'}.`,
  INVALID_CAMPAIGN_ID: () =>
    'Use 3-40 characters starting with a letter or digit, containing only letters, digits, underscore or hyphen.',
  DUPLICATE_CAMPAIGN_ID: () =>
    'Give every campaign a unique campaign_id within the file.',
  CAMPAIGN_NAME_TOO_LONG: () =>
    'Shorten campaign_name to 120 characters or fewer.',
  CAMPAIGN_NAME_INVALID: () =>
    'Remove line breaks from campaign_name.',
  PERSONAL_DATA_IN_VALUE: () =>
    'Remove email-like or phone-like personal data from campaign_name.',
  INVALID_SEND_DATE: () =>
    'Use a real calendar date in YYYY-MM-DD format (for example 2026-11-04).',
  INVALID_REPORTING_MONTH: () =>
    'Use YYYY-MM with a valid month from 01 to 12 (for example 2026-11).',
  MONTH_MISMATCH: (context) =>
    `Change send_date so its year-month matches reporting_month${context.reportingMonth ? ` (${context.reportingMonth})` : ''}, or move the campaign to the correct reporting_month file.`,
  INVALID_DELIVERED: () =>
    `Enter emails_delivered as a whole number from 1 to ${MAX_DELIVERED}.`,
  INVALID_UNIQUE_OPENS: () =>
    'Enter unique_opens as a whole number of zero or more.',
  OPENS_EXCEED_DELIVERED: () =>
    'Reduce unique_opens so it is not greater than emails_delivered.',
  INVALID_OPEN_RATE: () =>
    'Enter reported_open_rate_pct as a number from 0 to 100 with up to 2 decimals.',
  RATE_OUT_OF_RANGE: () =>
    'Enter reported_open_rate_pct between 0 and 100.',
  RATE_MISMATCH: (context) =>
    `Set reported_open_rate_pct to about ${context.expectedRate ?? 'unique_opens/emails_delivered*100'}% (within ${RATE_TOLERANCE_PP} percentage points) or correct unique_opens/emails_delivered.`,
  INVALID_DATA_LABEL: () =>
    'Use data_label SIMULATED or MANUAL_EXPORT.',
  UNCONFIRMED_LIVE_LABEL: () =>
    'Use data_label SIMULATED until CWS written approval for real MANUAL_EXPORT data is recorded.',
  MIXED_REPORTING_MONTH: () =>
    'Split rows by reporting_month so every row in one file has the same month.',
  MIXED_DATA_LABEL: () =>
    'Split rows by data_label so every row in one file has the same label.',
});

function buildFix(code, context = {}) {
  const builder = ERROR_FIXES[code];
  return builder ? builder(context) : 'Correct the reported problem and run validation again.';
}

function isPiiColumn(name) {
  const normalized = String(name).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return PII_COLUMN_PATTERNS.some((pattern) => pattern.test(normalized));
}

// Header-level failures return before the row loop, so read only the reporting
// month and data label columns to keep the file's true metadata on the response.
function deriveHeaderFailureMetadata(header, dataRows) {
  const index = Object.fromEntries(header.map((name, i) => [name, i]));
  const hasMonth = Object.prototype.hasOwnProperty.call(index, 'reporting_month');
  const hasLabel = Object.prototype.hasOwnProperty.call(index, 'data_label');
  const reportingMonths = new Set();
  const labels = new Set();

  if (!hasMonth && !hasLabel) {
    return { labels, reportingMonth: null };
  }

  for (const row of dataRows) {
    if (row.length !== header.length || row.every((cell) => cell.trim() === '')) {
      continue;
    }
    if (hasMonth) {
      const month = parseMonth(String(row[index.reporting_month] ?? '').trim());
      if (month) {
        reportingMonths.add(month);
      }
    }
    if (hasLabel) {
      const label = String(row[index.data_label] ?? '').trim();
      if (ALLOWED_DATA_LABELS.has(label)) {
        labels.add(label);
      }
    }
  }

  return {
    labels,
    reportingMonth: reportingMonths.size === 1 ? [...reportingMonths][0] : null,
  };
}

function parseCsv(text) {
  let input = text;
  if (input.charCodeAt(0) === 0xfeff) {
    input = input.slice(1);
  }

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let justClosedQuote = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
          justClosedQuote = true;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (justClosedQuote) {
      if (ch === ',') {
        row.push(field);
        field = '';
        justClosedQuote = false;
        continue;
      }
      if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && input[i + 1] === '\n') {
          i += 1;
        }
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        justClosedQuote = false;
        continue;
      }
      throw new Error('Unexpected character after a closing quote.');
    }

    if (ch === '"') {
      if (field.length === 0) {
        inQuotes = true;
        continue;
      }
      throw new Error('Unexpected quote inside an unquoted field.');
    }

    if (ch === ',') {
      row.push(field);
      field = '';
      continue;
    }

    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && input[i + 1] === '\n') {
        i += 1;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    field += ch;
  }

  if (inQuotes) {
    throw new Error('Unterminated quoted field.');
  }

  if (justClosedQuote) {
    row.push(field);
    rows.push(row);
  } else if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function parseIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 2000 || year > 2099) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day, monthKey: `${match[1]}-${match[2]}` };
}

function parseMonth(value) {
  return /^(20\d{2})-(0[1-9]|1[0-2])$/.test(value) ? value : null;
}

function containsPhoneLike(value) {
  const digits = value.replace(/[^\d]/g, '');
  return digits.length >= 10;
}

function validateContent(content, options = {}) {
  const errors = [];
  const addFileError = (code, message, context = {}) => {
    errors.push({
      scope: 'file',
      code,
      message,
      fix: buildFix(code, context),
    });
  };
  const addRowError = (rowNumber, field, code, message, context = {}) => {
    errors.push({
      scope: 'row',
      row: rowNumber,
      field,
      code,
      message,
      fix: buildFix(code, { field, ...context }),
    });
  };

  const finish = (result) => {
    const status = errors.length === 0 ? 'PASS' : 'FAIL';
    const totalRows = result.totalRows || 0;
    const labels = result.labels || new Set();
    const onlySimulated = labels.size === 1 && labels.has('SIMULATED');
    const onlyManual = labels.size === 1 && labels.has('MANUAL_EXPORT');
    return {
      status,
      importable: status === 'PASS',
      mode: 'FLODESK_EMAIL_OPEN_RATE_IMPORT',
      sourceSystem: 'Flodesk',
      metric: 'Email Open Rate',
      simulated: onlySimulated ? true : onlyManual ? false : null,
      dataLabel: onlySimulated ? 'SIMULATED' : onlyManual ? 'MANUAL_EXPORT' : null,
      disclaimer: onlySimulated
        ? DISCLAIMERS.SIMULATED
        : onlyManual
          ? DISCLAIMERS.MANUAL_EXPORT
          : DISCLAIMERS.UNKNOWN,
      expectedColumns: REQUIRED_COLUMNS,
      columns: result.columns || null,
      reportingMonth: result.reportingMonth || null,
      totalRows,
      rowsAccepted: status === 'PASS' ? totalRows : 0,
      rowsRejected: status === 'PASS' ? 0 : totalRows,
      rowErrorCount: errors.filter((entry) => entry.scope === 'row').length,
      fileErrorCount: errors.filter((entry) => entry.scope === 'file').length,
      privacy: {
        personalDataColumnsFound: result.piiColumns || [],
        personalDataValueMatches: result.personalDataValueMatches || 0,
      },
      errors,
      ...(options.includeRows === true
        ? { rows: status === 'PASS' ? result.acceptedRows || [] : [] }
        : {}),
    };
  };

  if (Buffer.byteLength(content, 'utf8') > MAX_FILE_BYTES) {
    addFileError('FILE_TOO_LARGE', `File exceeds the ${MAX_FILE_BYTES}-byte limit.`);
    return finish({ totalRows: 0 });
  }

  let rows;
  try {
    rows = parseCsv(content);
  } catch (error) {
    addFileError('CSV_PARSE_ERROR', error.message);
    return finish({ totalRows: 0 });
  }

  if (rows.length === 0) {
    addFileError('EMPTY_FILE', 'The file is empty.');
    return finish({ totalRows: 0 });
  }

  const header = rows[0];
  const piiColumns = [];
  const seenHeaders = new Set();
  const duplicateHeaders = [];
  for (const column of header) {
    if (seenHeaders.has(column)) {
      duplicateHeaders.push(column);
    }
    seenHeaders.add(column);
  }

  const missingColumns = REQUIRED_COLUMNS.filter((column) => !seenHeaders.has(column));
  const extraColumns = header.filter((column) => !REQUIRED_COLUMNS.includes(column));
  for (const column of extraColumns) {
    if (isPiiColumn(column)) {
      piiColumns.push(column);
      addFileError(
        'PERSONAL_DATA_COLUMN',
        `Column "${column}" looks like personal data and is not allowed.`,
        { column },
      );
    } else {
      addFileError(
        'UNEXPECTED_COLUMN',
        `Column "${column}" is not part of the defined import template.`,
        { column },
      );
    }
  }
  for (const column of duplicateHeaders) {
    addFileError('DUPLICATE_HEADER', `Column "${column}" appears more than once.`, {
      column,
    });
  }
  if (missingColumns.length > 0) {
    addFileError(
      'MISSING_COLUMN',
      `Missing required column(s): ${missingColumns.join(', ')}.`,
      { columns: missingColumns },
    );
  }
  if (
    missingColumns.length > 0 ||
    extraColumns.length > 0 ||
    duplicateHeaders.length > 0
  ) {
    const headerMeta = deriveHeaderFailureMetadata(header, rows.slice(1));
    return finish({
      totalRows: rows.length - 1,
      columns: header,
      piiColumns,
      reportingMonth: headerMeta.reportingMonth,
      labels: headerMeta.labels,
    });
  }

  const dataRows = rows.slice(1);
  if (dataRows.length === 0) {
    addFileError('NO_DATA_ROWS', 'The file has a header but no campaign rows.');
    return finish({ totalRows: 0, columns: header });
  }
  if (dataRows.length > MAX_DATA_ROWS) {
    addFileError(
      'TOO_MANY_ROWS',
      `The file has ${dataRows.length} rows; the limit is ${MAX_DATA_ROWS}.`,
    );
    return finish({ totalRows: dataRows.length, columns: header });
  }

  const index = Object.fromEntries(header.map((name, i) => [name, i]));
  const seenCampaignIds = new Set();
  const reportingMonths = new Set();
  const labels = new Set();
  const acceptedRows = [];
  let personalDataValueMatches = 0;

  dataRows.forEach((row, rowIndex) => {
    const rowNumber = rowIndex + 2;

    if (row.every((cell) => cell.trim() === '')) {
      addRowError(rowNumber, '', 'BLANK_ROW', 'Blank rows are not allowed.');
      return;
    }
    if (row.length !== header.length) {
      addRowError(
        rowNumber,
        '',
        'ROW_COLUMN_COUNT',
        `Row has ${row.length} fields; expected ${header.length}.`,
        { expected: header.length },
      );
      return;
    }

    const rowErrorStartIndex = errors.length;
    const value = (name) => String(row[index[name]] ?? '').trim();

    const campaignId = value('campaign_id');
    if (!campaignId) {
      addRowError(rowNumber, 'campaign_id', 'REQUIRED_FIELD', 'campaign_id is required.');
    } else if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,39}$/.test(campaignId)) {
      addRowError(
        rowNumber,
        'campaign_id',
        'INVALID_CAMPAIGN_ID',
        'campaign_id must be 3-40 characters using letters, digits, underscore or hyphen.',
      );
    } else if (seenCampaignIds.has(campaignId)) {
      addRowError(
        rowNumber,
        'campaign_id',
        'DUPLICATE_CAMPAIGN_ID',
        `campaign_id "${campaignId}" appears more than once.`,
      );
    } else {
      seenCampaignIds.add(campaignId);
    }

    const campaignName = value('campaign_name');
    if (!campaignName) {
      addRowError(rowNumber, 'campaign_name', 'REQUIRED_FIELD', 'campaign_name is required.');
    } else {
      if (campaignName.length > 120) {
        addRowError(
          rowNumber,
          'campaign_name',
          'CAMPAIGN_NAME_TOO_LONG',
          'campaign_name must be 120 characters or fewer.',
        );
      }
      if (/[\r\n]/.test(campaignName)) {
        addRowError(
          rowNumber,
          'campaign_name',
          'CAMPAIGN_NAME_INVALID',
          'campaign_name must not contain line breaks.',
        );
      }
      if (campaignName.includes('@') || containsPhoneLike(campaignName)) {
        personalDataValueMatches += 1;
        addRowError(
          rowNumber,
          'campaign_name',
          'PERSONAL_DATA_IN_VALUE',
          'campaign_name contains an email-like or phone-like value; remove personal data.',
        );
      }
    }

    const sendDateRaw = value('send_date');
    const sendDate = sendDateRaw ? parseIsoDate(sendDateRaw) : null;
    if (!sendDateRaw) {
      addRowError(rowNumber, 'send_date', 'REQUIRED_FIELD', 'send_date is required.');
    } else if (!sendDate) {
      addRowError(
        rowNumber,
        'send_date',
        'INVALID_SEND_DATE',
        'send_date must be a real calendar date in YYYY-MM-DD format.',
      );
    }

    const reportingMonthRaw = value('reporting_month');
    const reportingMonth = reportingMonthRaw ? parseMonth(reportingMonthRaw) : null;
    if (!reportingMonthRaw) {
      addRowError(rowNumber, 'reporting_month', 'REQUIRED_FIELD', 'reporting_month is required.');
    } else if (!reportingMonth) {
      addRowError(
        rowNumber,
        'reporting_month',
        'INVALID_REPORTING_MONTH',
        'reporting_month must use YYYY-MM with a valid month.',
      );
    } else {
      reportingMonths.add(reportingMonth);
      if (sendDate && sendDate.monthKey !== reportingMonth) {
        addRowError(
          rowNumber,
          'send_date',
          'MONTH_MISMATCH',
          `send_date ${sendDateRaw} is not inside reporting_month ${reportingMonth}.`,
          { reportingMonth },
        );
      }
    }

    const deliveredRaw = value('emails_delivered');
    let delivered = null;
    if (!deliveredRaw) {
      addRowError(rowNumber, 'emails_delivered', 'REQUIRED_FIELD', 'emails_delivered is required.');
    } else if (!/^\d+$/.test(deliveredRaw)) {
      addRowError(
        rowNumber,
        'emails_delivered',
        'INVALID_DELIVERED',
        `emails_delivered must be a whole number from 1 to ${MAX_DELIVERED}.`,
      );
    } else {
      const parsed = Number(deliveredRaw);
      if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_DELIVERED) {
        addRowError(
          rowNumber,
          'emails_delivered',
          'INVALID_DELIVERED',
          `emails_delivered must be a whole number from 1 to ${MAX_DELIVERED}.`,
        );
      } else {
        delivered = parsed;
      }
    }

    const opensRaw = value('unique_opens');
    let opens = null;
    if (!opensRaw) {
      addRowError(rowNumber, 'unique_opens', 'REQUIRED_FIELD', 'unique_opens is required.');
    } else if (!/^\d+$/.test(opensRaw)) {
      addRowError(
        rowNumber,
        'unique_opens',
        'INVALID_UNIQUE_OPENS',
        'unique_opens must be a whole number of zero or more.',
      );
    } else {
      const parsed = Number(opensRaw);
      if (!Number.isSafeInteger(parsed) || parsed < 0) {
        addRowError(
          rowNumber,
          'unique_opens',
          'INVALID_UNIQUE_OPENS',
          'unique_opens must be a whole number of zero or more.',
        );
      } else {
        opens = parsed;
        if (delivered !== null && opens > delivered) {
          addRowError(
            rowNumber,
            'unique_opens',
            'OPENS_EXCEED_DELIVERED',
            'unique_opens must not exceed emails_delivered.',
          );
        }
      }
    }

    const rateRaw = value('reported_open_rate_pct');
    if (!rateRaw) {
      addRowError(
        rowNumber,
        'reported_open_rate_pct',
        'REQUIRED_FIELD',
        'reported_open_rate_pct is required.',
      );
    } else if (!/^\d+(\.\d{1,2})?$/.test(rateRaw)) {
      addRowError(
        rowNumber,
        'reported_open_rate_pct',
        'INVALID_OPEN_RATE',
        'reported_open_rate_pct must be a number from 0 to 100 with up to 2 decimals.',
      );
    } else {
      const rate = Number(rateRaw);
      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        addRowError(
          rowNumber,
          'reported_open_rate_pct',
          'RATE_OUT_OF_RANGE',
          'reported_open_rate_pct must be from 0 to 100.',
        );
      } else if (delivered !== null && opens !== null) {
        const expectedRate = (opens / delivered) * 100;
        if (Math.abs(rate - expectedRate) > RATE_TOLERANCE_PP + 1e-9) {
          addRowError(
            rowNumber,
            'reported_open_rate_pct',
            'RATE_MISMATCH',
            `reported_open_rate_pct ${rate} differs from unique_opens/emails_delivered*100 (${expectedRate.toFixed(2)}%) by more than ${RATE_TOLERANCE_PP} percentage points.`,
            { expectedRate: expectedRate.toFixed(2) },
          );
        }
      }
    }

    const dataLabel = value('data_label');
    if (!dataLabel) {
      addRowError(rowNumber, 'data_label', 'REQUIRED_FIELD', 'data_label is required.');
    } else if (!ALLOWED_DATA_LABELS.has(dataLabel)) {
      addRowError(
        rowNumber,
        'data_label',
        'INVALID_DATA_LABEL',
        'data_label must be SIMULATED or MANUAL_EXPORT.',
      );
    } else {
      labels.add(dataLabel);
      if (dataLabel === 'MANUAL_EXPORT' && options.allowManualExport !== true) {
        addRowError(
          rowNumber,
          'data_label',
          'UNCONFIRMED_LIVE_LABEL',
          'MANUAL_EXPORT is not accepted by default because CWS approval for real data is not recorded.',
        );
      }
    }

    if (options.includeRows === true && errors.length === rowErrorStartIndex) {
      acceptedRows.push({
        campaign_id: campaignId,
        campaign_name: campaignName,
        send_date: sendDateRaw,
        reporting_month: reportingMonthRaw,
        emails_delivered: Number(deliveredRaw),
        unique_opens: Number(opensRaw),
        reported_open_rate_pct: Number(rateRaw),
        data_label: dataLabel,
      });
    }
  });

  if (reportingMonths.size > 1) {
    addFileError(
      'MIXED_REPORTING_MONTH',
      `All rows in one import file must share one reporting_month; found ${[...reportingMonths].sort().join(', ')}.`,
    );
  }
  if (labels.size > 1) {
    addFileError(
      'MIXED_DATA_LABEL',
      'All rows in one import file must share one data_label.',
    );
  }

  const reportingMonth =
    reportingMonths.size === 1 ? [...reportingMonths][0] : null;

  return finish({
    totalRows: dataRows.length,
    columns: header,
    reportingMonth,
    piiColumns,
    personalDataValueMatches,
    labels,
    acceptedRows,
  });
}

function validateFile(filePath, options = {}) {
  let stats;
  try {
    stats = fs.statSync(filePath);
  } catch (error) {
    const result = validateContent('', options);
    return {
      ...result,
      file: path.basename(filePath),
      status: 'FAIL',
      importable: false,
      rowsAccepted: 0,
      rowErrorCount: 0,
      fileErrorCount: 1,
      errors: [
        {
          scope: 'file',
          code: 'FILE_NOT_FOUND',
          message: `Could not read file: ${error.code || error.message}.`,
          fix: buildFix('FILE_NOT_FOUND'),
        },
      ],
      disclaimer: DISCLAIMERS.UNKNOWN,
    };
  }
  if (stats.size > MAX_FILE_BYTES) {
    const result = validateContent('', options);
    return {
      ...result,
      file: path.basename(filePath),
      status: 'FAIL',
      importable: false,
      rowsAccepted: 0,
      rowErrorCount: 0,
      fileErrorCount: 1,
      errors: [
        {
          scope: 'file',
          code: 'FILE_TOO_LARGE',
          message: `File exceeds the ${MAX_FILE_BYTES}-byte limit.`,
          fix: buildFix('FILE_TOO_LARGE'),
        },
      ],
      disclaimer: DISCLAIMERS.UNKNOWN,
    };
  }
  const content = fs.readFileSync(filePath, 'utf8');
  return {
    ...validateContent(content, options),
    file: path.basename(filePath),
  };
}

function main() {
  const args = process.argv.slice(2);
  const allowManualExport = args.includes('--allow-manual-export');
  const fileArg = args.find((arg) => !arg.startsWith('--'));
  if (!fileArg) {
    console.error(
      'Usage: node validate-flodesk-email-open-rate.js <csv-file> [--allow-manual-export]',
    );
    process.exitCode = 2;
    return;
  }
  const result = validateFile(path.resolve(fileArg), { allowManualExport });
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.status === 'PASS' ? 0 : 1;
}

if (require.main === module) {
  main();
}

module.exports = {
  REQUIRED_COLUMNS,
  MAX_FILE_BYTES,
  MAX_DATA_ROWS,
  MAX_DELIVERED,
  RATE_TOLERANCE_PP,
  parseCsv,
  validateContent,
  validateFile,
  isPiiColumn,
  buildFix,
};
