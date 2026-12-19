'use strict';

const http = require('node:http');

const register = require('./dashboard-key-information');
const connectors = require('./dashboard-connectors');
const sourceRefresh = require('./dashboard-source-refresh');
const dataSafety = require('./dashboard-data-safety');
const walkthrough = require('./dashboard-walkthrough');
const { buildDashboardHtml } = require('./build-dashboard');

const DEFAULT_HOST = connectors.DEFAULT_HOST;
const DEFAULT_PORT = connectors.DEFAULT_PORT;
const PAGE_ROUTES = new Set(['/', '/dashboard', '/dashboard.html']);
const API_ROUTE = '/api/dashboard';

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

function sendHtml(res, status, html) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(html),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  res.end(html);
}

function requestedReportingMonth(url) {
  const value = url.searchParams.get('reportingMonth');
  if (value === null || value === '') return register.REPORTING_MONTH;
  return value;
}

function createDashboardRequestHandler(options = {}) {
  const connectorOptions = options.connectorOptions || options;
  const logger = options.logger || null;

  return async function handleDashboardRequest(req, res) {
    const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = url.pathname;

    res.setHeader('X-ASIP-Task', connectors.SCREEN_TASK_REF);
    res.setHeader('X-ASIP-Source-Refresh-Task', sourceRefresh.SOURCE_REFRESH_TASK_REF);
    res.setHeader('X-ASIP-Data-Safety-Task', dataSafety.DATA_SAFETY_TASK_REF);
    res.setHeader('X-ASIP-Walkthrough-Task', walkthrough.WALKTHROUGH_TASK_REF);
    res.setHeader('X-ASIP-Dashboard-Mode', 'WORKING_DASHBOARD_SCREEN');
    res.setHeader('X-ASIP-Data-Labels', 'SYNTHETIC DATASET. / SIMULATED');

    if (pathname === '/favicon.ico') {
      if (req.method !== 'GET') {
        sendJson(res, 405, {
          status: 'FAILED',
          error: { code: 'METHOD_NOT_ALLOWED', message: 'This route only accepts GET.' },
        }, { Allow: 'GET' });
        return;
      }
      res.writeHead(204, {
        'Cache-Control': 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end();
      return;
    }

    if (pathname === '/api/health') {
      if (req.method !== 'GET') {
        sendJson(res, 405, {
          status: 'FAILED',
          error: { code: 'METHOD_NOT_ALLOWED', message: 'This route only accepts GET.' },
        }, { Allow: 'GET' });
        return;
      }
      sendJson(res, 200, {
        status: 'ok',
        service: 'cws-asip-m2-task4-dashboard-view',
        view: 'FIRST_DASHBOARD_VIEW',
        taskRef: connectors.SCREEN_TASK_REF,
        taskName: register.TASK_NAME,
        sourceRefreshTaskRef: sourceRefresh.SOURCE_REFRESH_TASK_REF,
        dataSafetyTaskRef: dataSafety.DATA_SAFETY_TASK_REF,
        walkthroughTaskRef: walkthrough.WALKTHROUGH_TASK_REF,
        reportingMonth: register.REPORTING_MONTH,
        dataLabels: {
          d1: register.DATA_LABELS.WEBSITE_SESSIONS,
          d2: register.DATA_LABELS.EMAIL_OPEN_RATE,
        },
        liveStatus: {
          d1: register.DATA_LABELS.LIVE_GA4_LABEL,
          d2: register.DATA_LABELS.LIVE_FLODESK_LABEL,
        },
        upstreamEndpoints: {
          task2: connectors.task2Endpoint(connectorOptions.task2BaseUrl),
          task3: connectors.task3Endpoint(connectorOptions.task3BaseUrl),
        },
      });
      return;
    }

    if (pathname === '/api') {
      if (req.method !== 'GET') {
        sendJson(res, 405, {
          status: 'FAILED',
          error: { code: 'METHOD_NOT_ALLOWED', message: 'This route only accepts GET.' },
        }, { Allow: 'GET' });
        return;
      }
      sendJson(res, 200, {
        name: 'CWS ASIP — Milestone 2 Task 4 Dashboard View, Source/Refresh Labels, Sensitive-Data Check, and Teammate Walkthrough',
        status: 'READY',
        taskRef: connectors.SCREEN_TASK_REF,
        taskName: register.TASK_NAME,
        sourceRefreshTaskRef: sourceRefresh.SOURCE_REFRESH_TASK_REF,
        dataSafetyTaskRef: dataSafety.DATA_SAFETY_TASK_REF,
        walkthroughTaskRef: walkthrough.WALKTHROUGH_TASK_REF,
        sourceRefreshSubtaskName: sourceRefresh.SOURCE_REFRESH_SUBTASK_NAME,
        dataSafetySubtaskName: dataSafety.DATA_SAFETY_SUBTASK_NAME,
        walkthroughSubtaskName: walkthrough.WALKTHROUGH_SUBTASK_NAME,
        doneWhen: sourceRefresh.DONE_WHEN,
        dataSafetyDoneWhen: dataSafety.DATA_SAFETY_DONE_WHEN,
        walkthroughDoneWhen: walkthrough.WALKTHROUGH_DONE_WHEN,
        walkthrough: walkthrough.buildWalkthroughSummary(),
        dataSafety: {
          donorPersonalDataDisplayed: false,
          aggregateMeasuresOnly: true,
          donorRecordsUsedAsEvidence: false,
          confirmation: dataSafety.DATA_SAFETY_DONE_WHEN,
        },
        rubric: connectors.SCREEN_RUBRIC,
        reportingMonth: register.REPORTING_MONTH,
        endpoints: {
          dashboardScreen: 'GET /dashboard',
          dashboardData: 'GET /api/dashboard',
          health: 'GET /api/health',
          favicon: 'GET /favicon.ico',
        },
        connections: {
          d1: 'Task 2 automatic refresh API GET /api/website-sessions?limit=366, with labelled Task 2 snapshot fallback',
          d2: 'Task 3 manual import API GET /api/dashboard/email-open-rate?reportingPeriod=2026-11, with labelled Task 3 sample fallback',
        },
        sourceRefresh: {
          d1: 'Google Analytics 4 (GA4) · AUTOMATIC REFRESH · last refreshed timestamp shown where available',
          d2: 'Flodesk · MANUAL UPLOAD · last uploaded batch and timestamp shown where available',
        },
        note: 'Displays only D1 Website Sessions (SYNTHETIC DATASET.) and D2 Email Open Rate (SIMULATED). No live GA4 or Flodesk connection is claimed.',
      });
      return;
    }

    if (pathname === API_ROUTE || PAGE_ROUTES.has(pathname)) {
      if (req.method !== 'GET') {
        sendJson(res, 405, {
          status: 'FAILED',
          error: { code: 'METHOD_NOT_ALLOWED', message: 'This route only accepts GET.' },
        }, { Allow: 'GET' });
        return;
      }
      const reportingMonth = requestedReportingMonth(url);
      if (reportingMonth !== register.REPORTING_MONTH) {
        sendJson(res, 400, {
          status: 'FAILED',
          taskRef: connectors.SCREEN_TASK_REF,
          reportingMonth,
          error: {
            code: 'UNSUPPORTED_REPORTING_MONTH',
            message: `Only the ${register.REPORTING_MONTH} reporting month is implemented for this first dashboard screen.`,
          },
        });
        return;
      }

      try {
        const data = await connectors.buildDashboardData({
          ...connectorOptions,
          reportingMonth,
        });
        if (pathname === API_ROUTE) {
          sendJson(res, 200, data);
        } else {
          sendHtml(res, 200, buildDashboardHtml(data));
        }
      } catch (error) {
        if (logger) {
          logger.error('Dashboard render failed', { code: error.code || 'UNKNOWN', message: error.message });
        }
        sendJson(res, 500, {
          status: 'FAILED',
          taskRef: connectors.SCREEN_TASK_REF,
          error: {
            code: 'DASHBOARD_RENDER_FAILED',
            message: 'The dashboard screen could not be rendered. No fallback figures were invented.',
          },
        });
      }
      return;
    }

    sendJson(res, 404, {
      status: 'FAILED',
      taskRef: connectors.SCREEN_TASK_REF,
      error: {
        code: 'NOT_FOUND',
        message: `No dashboard route matches ${req.method} ${pathname}.`,
      },
    });
  };
}

function startDashboardServer(options = {}) {
  const host = options.host || process.env.HOST || DEFAULT_HOST;
  const port =
    options.port !== undefined
      ? options.port
      : process.env.PORT
        ? Number(process.env.PORT)
        : DEFAULT_PORT;
  const handler = createDashboardRequestHandler(options);
  const server = http.createServer(handler);

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const address = server.address();
      const actualPort = address && typeof address === 'object' ? address.port : port;
      resolve({
        server,
        host,
        port: actualPort,
        url: `http://${host}:${actualPort}`,
      });
    });
  });
}

function printBanner(url, connectorOptions = {}) {
  console.log('Hexaverse — CWS Communications Analytics Dashboard');
  console.log('Milestone 2 · Task 4 — Build the dashboard view (Subtask 5: Test the dashboard with a teammate)');
  console.log(`Base screen task ${connectors.SCREEN_TASK_REF} · Source/refresh task ${sourceRefresh.SOURCE_REFRESH_TASK_REF} · Data-safety task ${dataSafety.DATA_SAFETY_TASK_REF} · Walkthrough task ${walkthrough.WALKTHROUGH_TASK_REF}`);
  console.log('Selected measures: D1 Website Sessions (GA4, AUTOMATIC REFRESH) · D2 Email Open Rate (Flodesk, MANUAL UPLOAD)');
  console.log(`Dashboard screen: ${url}/dashboard`);
  console.log(`Dashboard JSON:   ${url}/api/dashboard`);
  console.log(`Task 2 automatic refresh API: ${connectors.task2Endpoint(connectorOptions.task2BaseUrl)}`);
  console.log(`Task 3 manual import API:     ${connectors.task3Endpoint(connectorOptions.task3BaseUrl)}`);
  console.log('If an upstream API is unavailable, the screen uses the labelled Task 2 snapshot / Task 3 sample and says so on screen.');
  console.log('LIVE GA4: PENDING AUTHORIZATION · LIVE FLODESK: NOT CONNECTED');
}

if (require.main === module) {
  const connectorOptions = {
    task2BaseUrl: process.env.TASK2_API_URL,
    task3BaseUrl: process.env.TASK3_API_URL,
    timeoutMs: process.env.UPSTREAM_TIMEOUT_MS ? Number(process.env.UPSTREAM_TIMEOUT_MS) : undefined,
  };
  startDashboardServer({ port: process.env.PORT ? Number(process.env.PORT) : undefined, host: process.env.HOST, connectorOptions })
    .then(({ server, url }) => {
      printBanner(url, connectorOptions);
      const shutdown = () => {
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(1), 2000).unref();
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((error) => {
      console.error(`Failed to start dashboard server: ${error.message}`);
      process.exit(1);
    });
}

module.exports = {
  DEFAULT_HOST,
  DEFAULT_PORT,
  PAGE_ROUTES,
  API_ROUTE,
  createDashboardRequestHandler,
  startDashboardServer,
};
