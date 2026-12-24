#!/usr/bin/env node
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { validateContent, MAX_FILE_BYTES } = require('./validate-flodesk-email-open-rate');
const {
  LABELS,
  DISCLAIMERS,
  createManualImportStore,
} = require('./manual-import-store');
const {
  DASHBOARD_VIEW_ROUTE,
  DASHBOARD_API_ROUTE,
  buildEmailOpenRateDashboard,
} = require('./dashboard-metric');

const DEFAULT_PORT = 4100;
const DEFAULT_HOST = '127.0.0.1';
const MAX_UPLOAD_BYTES = 256 * 1024;
const UPLOAD_ROUTE = '/api/manual-imports/flodesk-email-open-rate';
const RECORDS_ROUTE = '/api/manual-imports/flodesk-email-open-rate/records';
const HISTORY_ROUTE = '/api/manual-imports';
const SAMPLE_ROUTE = '/api/samples/flodesk-email-open-rate';
const SAMPLE_FILENAME = 'flodesk-email-open-rate-2026-11-SIMULATED.csv';
const SAMPLE_PATH = path.join(__dirname, 'samples', SAMPLE_FILENAME);
const INDEX_PATH = path.join(__dirname, 'public', 'index.html');
const DASHBOARD_HTML_PATH = path.join(__dirname, 'public', 'dashboard.html');

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    if (details) {
      this.details = details;
    }
  }
}

function payloadTooLargeError() {
  const message = `The upload body exceeds the ${MAX_UPLOAD_BYTES}-byte request limit.`;
  return new HttpError(413, 'PAYLOAD_TOO_LARGE', message, [
    {
      scope: 'file',
      code: 'PAYLOAD_TOO_LARGE',
      message,
      fix: `Reduce the file to ${MAX_FILE_BYTES} bytes (100 KB) or fewer, then upload again.`,
    },
  ]);
}

function routeMeta() {
  return {
    manual: true,
    importMode: LABELS.IMPORT_MODE,
    routeType: LABELS.ROUTE_TYPE,
    importRouteLabel: LABELS.ROUTE_LABEL,
    sourceSystem: LABELS.SOURCE_SYSTEM,
    sourceLabel: LABELS.SOURCE_LABEL,
    metric: LABELS.METRIC,
    liveConnectionStatus: LABELS.LIVE_CONNECTION_STATUS,
  };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function sendHtml(res, html) {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(html),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  res.end(html);
}

function sendMethodNotAllowed(res, allowed) {
  const body = JSON.stringify(
    {
      status: 'FAILED',
      ...routeMeta(),
      disclaimer: DISCLAIMERS.ROUTE,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: `This route only accepts ${allowed.join(', ')}.`,
      },
    },
    null,
    2,
  );
  res.writeHead(405, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    Allow: allowed.join(', '),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function sanitizeFileName(name) {
  const base = path
    .basename(String(name || '').replace(/\\/g, '/'))
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim();
  return (base || 'manual-upload.csv').slice(0, 180);
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) {
        return;
      }
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(payloadTooLargeError());
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!settled) {
        settled = true;
        resolve(Buffer.concat(chunks));
      }
    });
    req.on('error', (error) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
  });
}

function parseMultipartFile(buffer, contentType) {
  const boundaryMatch = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!boundaryMatch) {
    throw new HttpError(
      400,
      'INVALID_REQUEST',
      'Multipart upload is missing a form boundary.',
    );
  }
  const boundary = (boundaryMatch[1] || boundaryMatch[2]).trim();
  const text = buffer.toString('utf8');
  const sections = text.split(`--${boundary}`);

  for (let section of sections) {
    if (!section || section.startsWith('--')) {
      continue;
    }
    if (section.startsWith('\r\n')) {
      section = section.slice(2);
    }
    const headerEnd = section.indexOf('\r\n\r\n');
    if (headerEnd === -1) {
      continue;
    }
    const headerBlock = section.slice(0, headerEnd);
    let content = section.slice(headerEnd + 4);
    if (content.endsWith('\r\n')) {
      content = content.slice(0, -2);
    }
    const disposition = /content-disposition:[^\r\n]*/i.exec(headerBlock);
    if (!disposition) {
      continue;
    }
    const nameMatch = /name="([^"]+)"/i.exec(disposition[0]);
    const filenameMatch = /filename="([^"]*)"/i.exec(disposition[0]);
    if (nameMatch && nameMatch[1] === 'file' && filenameMatch) {
      return {
        fileName: sanitizeFileName(filenameMatch[1]),
        content,
      };
    }
  }

  throw new HttpError(
    400,
    'INVALID_REQUEST',
    'Multipart upload must include a file field named "file".',
  );
}

async function parseUploadRequest(req) {
  const contentType = String(req.headers['content-type'] || '');
  const lowerType = contentType.toLowerCase();

  const declaredLength = Number(req.headers['content-length'] || 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_UPLOAD_BYTES) {
    req.resume();
    throw payloadTooLargeError();
  }

  const body = await readBody(req, MAX_UPLOAD_BYTES);
  let fileName = 'manual-upload.csv';
  let csvContent;

  if (lowerType.startsWith('multipart/form-data')) {
    const part = parseMultipartFile(body, contentType);
    fileName = part.fileName;
    csvContent = part.content;
  } else if (lowerType.startsWith('application/json')) {
    let parsed;
    try {
      parsed = JSON.parse(body.toString('utf8'));
    } catch {
      throw new HttpError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(
        400,
        'INVALID_REQUEST',
        'JSON upload requires an object with "csvContent" and an optional "filename".',
      );
    }
    if (typeof parsed.csvContent !== 'string') {
      throw new HttpError(
        400,
        'INVALID_REQUEST',
        'JSON upload requires a string field named "csvContent".',
      );
    }
    csvContent = parsed.csvContent;
    if (typeof parsed.filename === 'string' && parsed.filename.trim()) {
      fileName = sanitizeFileName(parsed.filename);
    }
  } else if (lowerType.startsWith('text/csv') || lowerType.startsWith('text/plain')) {
    csvContent = body.toString('utf8');
    const headerName = req.headers['x-filename'];
    if (typeof headerName === 'string' && headerName.trim()) {
      let decoded = headerName.trim();
      try {
        decoded = decodeURIComponent(decoded);
      } catch {
        // Keep the supplied header value when it is not URI-encoded.
      }
      fileName = sanitizeFileName(decoded);
    }
  } else {
    throw new HttpError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'Use multipart/form-data with a "file" field, text/csv, or application/json.',
    );
  }

  return { fileName, csvContent };
}

function buildUploadSuccessResponse(store, result, upload) {
  const { batch, rows } = store.recordSuccess(result, upload);
  return {
    status: 'SUCCESS',
    ...routeMeta(),
    reportingPeriod: batch.reportingPeriod,
    dataLabel: batch.dataLabel,
    simulated: batch.simulated,
    disclaimer: batch.disclaimer,
    importBatchId: batch.batchId,
    importedAt: batch.importedAt,
    fileName: batch.fileName,
    summary: {
      received: batch.received,
      inserted: batch.inserted,
      updated: batch.updated,
      rejected: 0,
      totalStoredRecords: batch.totalStoredRecords,
    },
    manualImportNotice:
      'Uploaded through the manual upload route. Every imported row is labelled MANUAL and carries its source and reporting period.',
    rows,
    batch,
  };
}

function buildUploadFailureResponse(store, result, upload) {
  const batch = store.recordFailure(result, upload);
  return {
    status: 'FAILED',
    ...routeMeta(),
    reportingPeriod: result.reportingMonth || null,
    dataLabel: result.dataLabel || null,
    simulated: result.simulated ?? null,
    disclaimer: batch.disclaimer,
    importBatchId: batch.batchId,
    importedAt: batch.importedAt,
    fileName: batch.fileName,
    summary: {
      received: result.totalRows || 0,
      inserted: 0,
      updated: 0,
      rejected: result.totalRows || 0,
      totalStoredRecords: store.countRecords(),
    },
    error: {
      code: 'VALIDATION_FAILED',
      message: 'The manual upload failed validation. No records were imported.',
      details: result.errors,
    },
    validation: {
      totalRows: result.totalRows || 0,
      rowsAccepted: 0,
      rowsRejected: result.rowsRejected || 0,
      privacy: result.privacy,
    },
    batch,
  };
}

function createRequestHandler(options = {}) {
  const store = options.store || createManualImportStore();
  const indexPath = options.indexPath || INDEX_PATH;
  const dashboardHtmlPath = options.dashboardHtmlPath || DASHBOARD_HTML_PATH;
  const sampleFilePath = options.sampleFilePath || SAMPLE_PATH;

  return async function handleRequest(req, res) {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const rawPath = url.pathname;
      const pathname = rawPath.length > 1 && rawPath.endsWith('/')
        ? rawPath.slice(0, -1)
        : rawPath;

      if (pathname === '/' || pathname === '/index.html') {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        sendHtml(res, fs.readFileSync(indexPath, 'utf8'));
        return;
      }

      if (pathname === DASHBOARD_VIEW_ROUTE || pathname === `${DASHBOARD_VIEW_ROUTE}.html`) {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        sendHtml(res, fs.readFileSync(dashboardHtmlPath, 'utf8'));
        return;
      }

      if (pathname === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }

      if (pathname === '/api') {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        sendJson(res, 200, {
          service: 'CWS Communications Analytics Dashboard - Manual Upload Route',
          status: 'LOCAL_PROTOTYPE',
          ...routeMeta(),
          defaultDataLabel: 'SIMULATED',
          disclaimer: DISCLAIMERS.ROUTE,
          manualImportNotice:
            'This route is for manual CSV uploads only. The uploaded file and imported records are labelled MANUAL, with source and reporting period shown where available.',
          endpoints: [
            { method: 'GET', path: '/', purpose: 'Manual upload console' },
            {
              method: 'GET',
              path: DASHBOARD_VIEW_ROUTE,
              purpose: 'Email Open Rate dashboard verification view (reads manual import store)',
            },
            { method: 'GET', path: '/api', purpose: 'Route metadata and disclaimer' },
            { method: 'GET', path: '/api/health', purpose: 'Local route and store health' },
            {
              method: 'GET',
              path: SAMPLE_ROUTE,
              purpose: 'Download the labelled simulated sample CSV',
            },
            {
              method: 'POST',
              path: UPLOAD_ROUTE,
              purpose: 'Upload a manual Flodesk Email Open Rate CSV (multipart file field, text/csv, or JSON)',
            },
            {
              method: 'GET',
              path: `${RECORDS_ROUTE}?reportingPeriod=YYYY-MM`,
              purpose: 'Read stored manual-import records for a reporting period',
            },
            {
              method: 'GET',
              path: `${HISTORY_ROUTE}?limit=10`,
              purpose: 'Read manual import history, newest first',
            },
            {
              method: 'GET',
              path: `${DASHBOARD_API_ROUTE}?reportingPeriod=YYYY-MM`,
              purpose: 'Read the Email Open Rate dashboard view with input comparison, source, and manual refresh status',
            },
          ],
        });
        return;
      }

      if (pathname === '/api/health') {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        sendJson(res, 200, {
          status: 'OK',
          ...routeMeta(),
          storedRecords: store.countRecords(),
          disclaimer: DISCLAIMERS.ROUTE,
        });
        return;
      }

      if (pathname === SAMPLE_ROUTE) {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        const csv = fs.readFileSync(sampleFilePath, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Length': Buffer.byteLength(csv),
          'Content-Disposition': `inline; filename="${SAMPLE_FILENAME}"`,
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'X-Sample-Data-Label': 'SIMULATED',
          'X-Source-System': 'Flodesk',
        });
        res.end(csv);
        return;
      }

      if (pathname === RECORDS_ROUTE) {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        const reportingPeriod = url.searchParams.get('reportingPeriod') || null;
        if (
          reportingPeriod !== null &&
          !/^(20\d{2})-(0[1-9]|1[0-2])$/.test(reportingPeriod)
        ) {
          throw new HttpError(
            400,
            'INVALID_REPORTING_PERIOD',
            'reportingPeriod must use YYYY-MM with a valid month.',
          );
        }
        const records = store.getRecords({
          reportingPeriod: reportingPeriod || undefined,
        });
        const latest = store.getLatestSuccessfulBatch();
        sendJson(res, 200, {
          status: 'OK',
          ...routeMeta(),
          reportingPeriod: reportingPeriod || (latest ? latest.reportingPeriod : null),
          count: records.length,
          records,
          latestImport: latest,
          disclaimer: DISCLAIMERS.ROUTE,
          manualImportNotice:
            'Every record listed here was created through the manual upload route and is labelled MANUAL.',
        });
        return;
      }

      if (pathname === DASHBOARD_API_ROUTE) {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        const requestedPeriod = url.searchParams.get('reportingPeriod') || null;
        if (
          requestedPeriod !== null &&
          !/^(20\d{2})-(0[1-9]|1[0-2])$/.test(requestedPeriod)
        ) {
          throw new HttpError(
            400,
            'INVALID_REPORTING_PERIOD',
            'reportingPeriod must use YYYY-MM with a valid month.',
          );
        }
        const latestOverall = store.getLatestSuccessfulBatch();
        const reportingPeriod =
          requestedPeriod || (latestOverall ? latestOverall.reportingPeriod : null);
        const records = store.getRecords({
          reportingPeriod: reportingPeriod || undefined,
        });
        const latestBatch = reportingPeriod
          ? store.getLatestSuccessfulBatch(reportingPeriod)
          : latestOverall;
        const dashboard = buildEmailOpenRateDashboard({
          records,
          latestBatch,
          reportingPeriod,
        });
        sendJson(res, 200, {
          ...dashboard,
          ...routeMeta(),
          dashboard: {
            view: dashboard.view,
            dashboardView: dashboard.dashboardView,
            path: DASHBOARD_VIEW_ROUTE,
          },
          manualImportNotice:
            'This dashboard view reads stored manual import rows only. Values change only after a manual CSV upload through the manual upload route.',
        });
        return;
      }

      if (pathname === HISTORY_ROUTE) {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, ['GET']);
          return;
        }
        const limitParam = url.searchParams.get('limit');
        let limit = 10;
        if (limitParam !== null) {
          const parsed = Number(limitParam);
          if (!Number.isInteger(parsed) || parsed < 1 || parsed > 50) {
            throw new HttpError(
              400,
              'INVALID_LIMIT',
              'limit must be a whole number from 1 to 50.',
            );
          }
          limit = parsed;
        }
        const batches = store.getBatches(limit);
        sendJson(res, 200, {
          status: 'OK',
          ...routeMeta(),
          count: batches.length,
          batches,
          disclaimer: DISCLAIMERS.ROUTE,
          manualImportNotice:
            'Every batch listed here is a manual upload attempt recorded by this local route.',
        });
        return;
      }

      if (pathname === UPLOAD_ROUTE) {
        if (req.method !== 'POST') {
          sendMethodNotAllowed(res, ['POST']);
          return;
        }
        const upload = await parseUploadRequest(req);
        const result = validateContent(upload.csvContent, { includeRows: true });
        const uploadedAt = new Date().toISOString();
        if (result.status === 'PASS') {
          const payload = buildUploadSuccessResponse(store, result, {
            fileName: upload.fileName,
            uploadedAt,
          });
          sendJson(res, 200, payload);
        } else {
          const payload = buildUploadFailureResponse(store, result, {
            fileName: upload.fileName,
            uploadedAt,
          });
          sendJson(res, 422, payload);
        }
        return;
      }

      sendJson(res, 404, {
        status: 'FAILED',
        ...routeMeta(),
        disclaimer: DISCLAIMERS.ROUTE,
        error: {
          code: 'NOT_FOUND',
          message: 'The requested route does not exist.',
        },
      });
    } catch (error) {
      if (res.headersSent) {
        res.end();
        return;
      }
      if (error instanceof HttpError) {
        sendJson(res, error.status, {
          status: 'FAILED',
          ...routeMeta(),
          disclaimer: DISCLAIMERS.ROUTE,
          error: {
            code: error.code,
            message: error.message,
            ...(error.details ? { details: error.details } : {}),
          },
        });
        return;
      }
      console.error('Manual upload route error:', error.message);
      sendJson(res, 500, {
        status: 'FAILED',
        ...routeMeta(),
        disclaimer: DISCLAIMERS.ROUTE,
        error: {
          code: 'MANUAL_UPLOAD_FAILED',
          message: 'The manual upload route failed unexpectedly.',
        },
      });
    }
  };
}

function startServer(options = {}) {
  const host = options.host || process.env.HOST || DEFAULT_HOST;
  const port =
    options.port !== undefined
      ? options.port
      : process.env.PORT
        ? Number(process.env.PORT)
        : DEFAULT_PORT;
  const store = options.store || createManualImportStore();
  const handler = createRequestHandler({
    ...options,
    store,
  });
  const server = http.createServer(handler);

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const address = server.address();
      const actualPort = address && typeof address === 'object' ? address.port : port;
      resolve({
        server,
        store,
        host,
        port: actualPort,
        url: `http://${host}:${actualPort}`,
      });
    });
  });
}

function printBanner(url) {
  console.log('Hexaverse — CWS Communications Analytics Dashboard');
  console.log('Milestone 2 · Task 3 · Subtasks 2–4 — Manual Upload Route & Dashboard View');
  console.log('Import mode: MANUAL · Route type: MANUAL_UPLOAD · Source: Flodesk · Metric: Email Open Rate');
  console.log('Data label: SIMULATED sample only · Live Flodesk connection: NOT_CONNECTED');
  console.log(`Manual upload console: ${url}`);
  console.log(`Dashboard verification view: ${url}${DASHBOARD_VIEW_ROUTE}`);
  console.log(`Upload endpoint: POST ${UPLOAD_ROUTE}`);
  console.log('Manual uploads only. No API authentication or rate limiting; local development use.');
}

if (require.main === module) {
  startServer()
    .then(({ server, url }) => {
      printBanner(url);
      const shutdown = () => {
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(1), 2000).unref();
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((error) => {
      console.error(`Failed to start manual upload route: ${error.message}`);
      process.exit(1);
    });
}

module.exports = {
  DEFAULT_PORT,
  DEFAULT_HOST,
  MAX_UPLOAD_BYTES,
  UPLOAD_ROUTE,
  RECORDS_ROUTE,
  HISTORY_ROUTE,
  SAMPLE_ROUTE,
  DASHBOARD_VIEW_ROUTE,
  DASHBOARD_API_ROUTE,
  createRequestHandler,
  startServer,
};
