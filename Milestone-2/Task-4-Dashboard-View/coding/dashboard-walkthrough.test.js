'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const register = require('./dashboard-key-information');
const walkthrough = require('./dashboard-walkthrough');
const connectors = require('./dashboard-connectors');
const { buildDashboardHtml } = require('./build-dashboard');
const { startDashboardServer } = require('./dashboard-server');

const PUBLIC_DIR = path.join(__dirname, 'public');

test('walkthrough summary carries TS2560 metadata, done-when, and complete flow counts', () => {
  const summary = walkthrough.buildWalkthroughSummary();
  assert.equal(summary.taskRef, 'TS2560');
  assert.equal(summary.subtaskName, 'Subtask 5: Test the dashboard with a teammate');
  assert.equal(
    summary.doneWhen,
    'A teammate has followed the dashboard flow and recorded any confusing labels, display problems or unresolved gaps.',
  );
  assert.equal(summary.status, 'COMPLETE');
  assert.equal(summary.walkthroughDate, '2026-12-20');
  assert.equal(summary.flowStepsTotal, 10);
  assert.equal(summary.flowStepsPassedAfterFixes, 10);
  assert.equal(summary.findingsRecorded, 10);
  assert.equal(summary.findingsFixed, 9);
  assert.equal(summary.findingsPartiallyFixed, 1);
  assert.equal(summary.unresolvedGapCount, 4);
  assert.equal(summary.unresolvedGapsRemaining, 3);
  assert.equal(summary.unresolvedGapsAddressed, 1);
  assert.equal(summary.humanWalkthroughCompleted, true);
  assert.equal(summary.humanWalkthroughReviewer, 'Omkar (Tester)');
  assert.equal(summary.humanWalkthroughDate, '2026-12-20');
  assert.equal(summary.humanWalkthrough.reviewerName, 'Omkar');
  assert.equal(summary.humanWalkthrough.role, 'Tester');
  assert.equal(summary.humanWalkthrough.independence, 'Did not build or modify the dashboard view.');
  assert.equal(summary.humanWalkthrough.date, '2026-12-20');
  assert.equal(summary.humanWalkthrough.time, 'Not recorded');
  assert.equal(summary.humanWalkthrough.confirmations.length, 4);
  assert.equal(summary.humanWalkthrough.confirmations.every((item) => item.result === 'Yes' && item.passed === true), true);
  assert.deepEqual(summary.humanWalkthrough.confusingLabels, []);
  assert.deepEqual(summary.humanWalkthrough.displayProblems, []);
  assert.deepEqual(summary.humanWalkthrough.unresolvedGaps, []);
  assert.equal(summary.humanWalkthrough.issueComment, 'its good actually pretty much');
  assert.equal(summary.humanWalkthrough.completed, true);
  assert.equal(summary.unresolvedGaps.find((gap) => gap.id === 'UG-04').status, 'ADDRESSED_BY_HUMAN_WALKTHROUGH');
  assert.deepEqual(summary.findingCategories, {
    confusingLabels: 5,
    displayProblems: 3,
    unresolvedGaps: 2,
  });
  assert.deepEqual(summary.findingsBySeverity, { high: 1, medium: 6, low: 3 });
  assert.equal(Object.values(summary.confirmed).every(Boolean), true);
  assert.match(summary.reviewer.roleLabel, /Independent non-builder teammate reviewer/);
  assert.match(summary.reviewer.environment, /1440x900/);
  assert.match(summary.reviewer.environment, /390x844/);
});

test('every recorded finding covers labels, display problems, or unresolved gaps and has fix/re-test evidence', () => {
  const summary = walkthrough.buildWalkthroughSummary();
  const allowedCategories = new Set(['Confusing label', 'Display problem', 'Unresolved gap']);
  const allowedStatuses = new Set(['FIXED', 'PARTIALLY_FIXED', 'OPEN']);
  for (const item of summary.findings) {
    assert.match(item.id, /^TW-F-\d{2}$/);
    assert.equal(allowedCategories.has(item.category), true, `${item.id} category`);
    assert.equal(allowedStatuses.has(item.status), true, `${item.id} status`);
    for (const key of ['title', 'severity', 'finding', 'fixApplied', 'reTestEvidence']) {
      assert.equal(typeof item[key], 'string');
      assert.ok(item[key].trim().length > 0, `${item.id} ${key}`);
    }
  }
  for (const step of summary.flow) {
    assert.match(step.id, /^TW-FLOW-\d{2}$/);
    assert.equal(step.passed, true);
    assert.ok(step.task && step.firstPass && step.afterFixes);
  }
  const gapIds = summary.unresolvedGaps.map((gap) => gap.id);
  assert.deepEqual(gapIds, ['UG-01', 'UG-02', 'UG-03', 'UG-04']);
  for (const gap of summary.unresolvedGaps) {
    assert.ok(gap.topic && gap.status && gap.detail);
  }
  const topics = summary.findings.map((item) => item.category);
  assert.ok(topics.includes('Confusing label'));
  assert.ok(topics.includes('Display problem'));
  assert.ok(topics.includes('Unresolved gap'));
});

test('buildDashboardData exposes walkthrough, deferred measures, and safety rules for TS2560', async () => {
  const data = await connectors.buildDashboardData({
    task2BaseUrl: 'http://127.0.0.1:1',
    task3BaseUrl: 'http://127.0.0.1:1',
    timeoutMs: 200,
    reportingMonth: '2026-11',
  });
  assert.equal(data.walkthroughTaskRef, 'TS2560');
  assert.equal(data.walkthroughSubtaskName, 'Subtask 5: Test the dashboard with a teammate');
  assert.equal(data.walkthrough.taskRef, 'TS2560');
  assert.equal(data.walkthrough.findingsRecorded, 10);
  assert.equal(data.walkthrough.findingsFixed, 9);
  assert.equal(data.walkthrough.findingsPartiallyFixed, 1);
  assert.equal(Array.isArray(data.deferredMeasures), true);
  assert.equal(data.deferredMeasures.length, 6);
  assert.deepEqual(Object.keys(data.deferredMeasures[0]).sort(), [
    'measureName',
    'reasonDeferred',
    'revisitWhen',
    'sourcePlatform',
    'supportingOnly',
    'unit',
  ]);
  assert.equal(Array.isArray(data.dataSafetyRules), true);
  assert.equal(data.dataSafetyRules.length, 12);
  assert.equal(data.dataSafetyRules[0].id, 'DS-01');
  assert.equal(data.dataSafetyRules[11].id, 'DS-12');
  const serialized = JSON.stringify(data);
  assert.equal(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(serialized), false);
  assert.equal(/\b\d{10,}\b/.test(serialized), false);
});

test('rendered dashboard carries Task 4 identity, wayfinding, manual guide, A-04 explanation, and walkthrough record', async () => {
  const data = await connectors.buildDashboardData({
    task2BaseUrl: 'http://127.0.0.1:1',
    task3BaseUrl: 'http://127.0.0.1:1',
    timeoutMs: 200,
    reportingMonth: '2026-11',
  });
  const html = buildDashboardHtml(data);
  assert.ok(html.includes('<title>Milestone 2 · Task 4 — CWS Communications Analytics Dashboard (November 2026)</title>'));
  assert.ok(html.includes('Milestone 2 · Task 4 — Build the dashboard view'));
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml'));
  assert.ok(html.includes('class="skip-link" href="#main-content"'));
  assert.ok(html.includes('id="main-content"'));
  assert.ok(html.includes('id="top"'));
  assert.ok(html.includes('class="onscreen-nav" aria-label="On this screen"'));
  for (const id of ['display-d1', 'display-d2', 'data-connections', 'deferred-measures', 'data-safety', 'teammate-walkthrough']) {
    assert.ok(html.includes(`href="#${id}"`), `nav link ${id}`);
  }
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(match[1]), `anchor target exists: ${match[1]}`);
  }
  assert.ok((html.match(/class="back-top" href="#top"/g) || []).length >= 5);
  assert.ok(html.includes('href="/api/dashboard" target="_blank" rel="noopener"'));
  assert.ok(html.includes('>Reload screen</a>'));
  assert.ok(html.includes('re-reads the local Task 2 / Task 3 outputs and reloads this page. It does not upload manual data for D2.'));
  assert.equal(html.includes('>Refresh data</a>'), false);
  assert.ok(html.includes('id="manual-update-guide"'));
  assert.ok(html.includes('How manual data (D2) updates:'));
  assert.ok(html.includes('POST /api/manual-imports/flodesk-email-open-rate'));
  assert.ok(html.includes('This dashboard does not pull from Flodesk automatically'));
  assert.ok(html.includes('Review status code: DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION'));
  assert.ok(html.includes('Official monthly aggregation pending CWS confirmation (Assumption A-04)'));
  assert.ok(html.includes('id="teammate-walkthrough"'));
  assert.ok(html.includes('class="sensitive-check walkthrough-record"'));
  assert.ok(html.includes('data-task-ref="TS2560"'));
  assert.ok(html.includes('WALKTHROUGH COMPLETE'));
  assert.ok(html.includes('10 ISSUES RECORDED'));
  assert.ok(html.includes('9 FIXED · 1 PARTIAL'));
  assert.ok(html.includes('data-human-walkthrough="TS2560"'));
  assert.ok(html.includes('HUMAN WALKTHROUGH COMPLETE'));
  assert.ok(html.includes('4/4 CONFIRMATIONS PASSED'));
  assert.ok(html.includes('NO NEW ISSUES REPORTED'));
  assert.ok(html.includes('Human teammate walkthrough record — Omkar (Tester, did not build the view)'));
  assert.ok(html.includes('Did not build or modify the dashboard view.'));
  assert.ok(html.includes('Completed:</strong> 2026-12-20 (Time not recorded; date recorded as 2026-12-20.)'));
  assert.ok(html.includes('<strong>Found D1 Website Sessions and D2 Email Open Rate</strong> — Yes (PASS)'));
  assert.ok(html.includes('<strong>Understood the sources and Automatic / Manual refresh types</strong> — Yes (PASS)'));
  assert.ok(html.includes('<strong>Understood the D2 manual update and Reload screen</strong> — Yes (PASS)'));
  assert.ok(html.includes('<strong>Could use navigation, mobile layout, charts, and safety section</strong> — Yes (PASS)'));
  assert.ok(html.includes('its good actually pretty much'));
  assert.ok(html.includes('Other comments: None provided.'));
  assert.ok(html.includes('3 remain open and 1 (UG-04) is addressed by the human walkthrough'));
  assert.ok(html.includes('TW-F-01'));
  assert.ok(html.includes('TW-F-10'));
  assert.ok(html.includes('UG-01'));
  assert.ok(html.includes('UG-04'));
  assert.ok(html.includes('Walkthrough task ref TS2560'));
  assert.ok(html.includes('On this screen:'));
  assert.equal(html.includes('Enforced by:'), false);
  assert.ok(html.includes('<details class="review-record">'));
  assert.ok(html.includes('DONOR PERSONAL DATA: NOT DISPLAYED'));
  for (const label of [
    'SYNTHETIC DATASET.',
    'SIMULATED',
    'LIVE GA4: PENDING AUTHORIZATION',
    'LIVE FLODESK: NOT CONNECTED',
  ]) {
    assert.ok(html.includes(label), `label ${label}`);
  }
  assert.equal(html.includes('undefined'), false);
  assert.equal(html.includes('NaN'), false);
  assert.equal(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(html), false);
  assert.equal(/\b\d{10,}\b/.test(html), false);
});

test('responsive CSS keeps tables and charts contained and chart labels legible', () => {
  const html = fs.readFileSync(path.join(PUBLIC_DIR, 'dashboard.html'), 'utf8');
  assert.ok(html.includes('.table-scroll{width:100%;max-width:100%;overflow-x:auto'));
  assert.ok(html.includes('.chart-wrap{margin-top:16px;border:1px solid #e3e9e3;border-radius:12px;padding:12px 12px 6px;background:#fff;overflow-x:auto;max-width:100%}'));
  assert.ok(html.includes('@media (max-width:700px)'));
  assert.ok(html.includes('.axis-label{font-size:20px'));
  assert.ok(html.includes('.bar-label{font-size:20px'));
  assert.ok(html.includes('.bar-value{font-size:20px'));
  assert.ok(html.includes('.chart-svg{min-width:620px}'));
  assert.ok(html.includes('.two-col>*'));
  assert.ok(html.includes('min-width:0'));
  assert.ok(html.includes('.onscreen-nav{position:sticky;top:0'));
  assert.ok(html.includes('html{scroll-padding-top:76px}'));
  assert.ok(html.includes('.kpi .kpi-unit{font-size:13px;color:var(--muted);margin:4px 0 12px;overflow-wrap:anywhere;word-break:break-word}'));
  assert.ok(html.includes('html{scroll-padding-top:118px}'));
  assert.equal((html.match(/class="table-scroll"/g) || []).length >= 4, true);
});

test('saved dashboard HTML and JSON include the TS2560 walkthrough record and metadata', () => {
  const savedHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'dashboard.html'), 'utf8');
  const savedJson = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'dashboard-data.json'), 'utf8'));
  assert.ok(savedHtml.includes('id="teammate-walkthrough"'));
  assert.ok(savedHtml.includes('Walkthrough task ref TS2560'));
  assert.ok(savedHtml.includes('TW-F-01'));
  assert.ok(savedHtml.includes('UG-04'));
  assert.equal(savedJson.walkthroughTaskRef, 'TS2560');
  assert.equal(savedJson.walkthrough.taskRef, 'TS2560');
  assert.equal(savedJson.walkthrough.findingsRecorded, 10);
  assert.equal(savedJson.walkthrough.findingsFixed, 9);
  assert.equal(savedJson.walkthrough.findingsPartiallyFixed, 1);
  assert.equal(savedJson.walkthrough.unresolvedGaps.length, 4);
  assert.equal(savedJson.walkthrough.unresolvedGapsRemaining, 3);
  assert.equal(savedJson.walkthrough.unresolvedGapsAddressed, 1);
  assert.equal(savedJson.walkthrough.humanWalkthroughCompleted, true);
  assert.equal(savedJson.walkthrough.humanWalkthrough.reviewerName, 'Omkar');
  assert.equal(savedJson.walkthrough.humanWalkthrough.role, 'Tester');
  assert.equal(savedJson.walkthrough.humanWalkthrough.confirmations.length, 4);
  assert.equal(savedJson.walkthrough.humanWalkthrough.issueComment, 'its good actually pretty much');
  assert.ok(savedHtml.includes('data-human-walkthrough="TS2560"'));
  assert.ok(savedHtml.includes('Human teammate walkthrough record — Omkar (Tester, did not build the view)'));
  assert.equal(savedJson.deferredMeasures.length, 6);
  assert.equal(savedJson.dataSafetyRules.length, 12);
});

test('dashboard server exposes TS2560 headers, API metadata, and a 204 favicon route', async (t) => {
  const started = await startDashboardServer({
    port: 0,
    host: '127.0.0.1',
    connectorOptions: {
      task2BaseUrl: 'http://127.0.0.1:1',
      task3BaseUrl: 'http://127.0.0.1:1',
      timeoutMs: 200,
    },
  });
  t.after(() => new Promise((resolve) => started.server.close(() => resolve())));

  const pageRes = await fetch(`${started.url}/dashboard`);
  assert.equal(pageRes.status, 200);
  assert.equal(pageRes.headers.get('x-asip-walkthrough-task'), 'TS2560');
  assert.equal(pageRes.headers.get('x-asip-task'), 'TS2557');
  assert.equal(pageRes.headers.get('x-asip-source-refresh-task'), 'TS2558');
  assert.equal(pageRes.headers.get('x-asip-data-safety-task'), 'TS2559');

  const faviconRes = await fetch(`${started.url}/favicon.ico`);
  assert.equal(faviconRes.status, 204);

  const health = await (await fetch(`${started.url}/api/health`)).json();
  assert.equal(health.status, 'ok');
  assert.equal(health.taskRef, 'TS2557');
  assert.equal(health.sourceRefreshTaskRef, 'TS2558');
  assert.equal(health.dataSafetyTaskRef, 'TS2559');
  assert.equal(health.walkthroughTaskRef, 'TS2560');
  assert.equal(health.taskName, register.TASK_NAME);

  const api = await (await fetch(`${started.url}/api`)).json();
  assert.equal(api.walkthroughTaskRef, 'TS2560');
  assert.equal(api.walkthroughSubtaskName, 'Subtask 5: Test the dashboard with a teammate');
  assert.equal(api.walkthroughDoneWhen, walkthrough.WALKTHROUGH_DONE_WHEN);
  assert.equal(api.walkthrough.taskRef, 'TS2560');
  assert.equal(api.endpoints.favicon, 'GET /favicon.ico');

  const dashboard = await (await fetch(`${started.url}/api/dashboard`)).json();
  assert.equal(dashboard.walkthroughTaskRef, 'TS2560');
  assert.equal(dashboard.walkthrough.findingsFixed, 9);
  assert.equal(dashboard.walkthrough.humanWalkthroughCompleted, true);
  assert.equal(dashboard.walkthrough.humanWalkthrough.reviewerName, 'Omkar');
  assert.equal(dashboard.walkthrough.humanWalkthrough.role, 'Tester');
  assert.equal(dashboard.deferredMeasures.length, 6);
  assert.equal(dashboard.dataSafetyRules.length, 12);
  assert.equal(dashboard.dataSafety.donorPersonalDataDisplayed, false);
  assert.equal(dashboard.dataSafety.aggregateMeasuresOnly, true);
});

test('live layout smoke check passes when optional Playwright and Chrome are available', async (t) => {
  const playwrightPath = 'C:/Users/cp302/OneDrive/Desktop/ASIP/M2/TASK_2/Task-2-Automatic-Source/node_modules/playwright-core';
  if (!fs.existsSync(playwrightPath)) {
    t.skip('sibling Task 2 playwright-core not installed');
    return;
  }
  let chromium;
  try {
    ({ chromium } = require(playwrightPath));
  } catch {
    t.skip('playwright-core not loadable');
    return;
  }
  const started = await startDashboardServer({
    port: 0,
    host: '127.0.0.1',
    connectorOptions: {
      task2BaseUrl: 'http://127.0.0.1:1',
      task3BaseUrl: 'http://127.0.0.1:1',
      timeoutMs: 200,
    },
  });
  t.after(() => new Promise((resolve) => started.server.close(() => resolve())));
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    t.skip('system Chrome not available for Playwright');
    return;
  }
  t.after(() => browser.close());
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${started.url}/dashboard`, { waitUntil: 'domcontentloaded' });
    const info = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      innerWidth: window.innerWidth,
      anchorsResolve: [...document.querySelectorAll('.onscreen-nav a')].every((a) => Boolean(document.querySelector(a.getAttribute('href')))),
      labelSize: parseFloat(getComputedStyle(document.querySelector('.axis-label')).fontSize),
      labelHeight: document.querySelector('.axis-label').getBoundingClientRect().height,
      manualGuide: Boolean(document.getElementById('manual-update-guide')),
      walkthrough: Boolean(document.getElementById('teammate-walkthrough')),
    }));
    assert.equal(info.scrollWidth <= info.innerWidth, true, `${width}px no horizontal page overflow`);
    assert.equal(info.clientWidth, width);
    assert.equal(info.anchorsResolve, true);
    assert.ok(info.labelSize >= 18, 'axis label font-size');
    assert.ok(info.labelHeight >= 10, 'rendered axis label height');
    assert.equal(info.manualGuide, true);
    assert.equal(info.walkthrough, true);
    await page.close();
  }
});
