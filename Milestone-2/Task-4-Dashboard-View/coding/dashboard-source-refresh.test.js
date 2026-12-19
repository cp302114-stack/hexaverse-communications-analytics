'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const previewData = require('./preview-data');
const sourceRefresh = require('./dashboard-source-refresh');

function fallbackConnections() {
  return {
    websiteSessions: { status: 'FALLBACK', batch: null },
    emailOpenRate: { status: 'FALLBACK', batch: null },
  };
}

test('fallback source and refresh summary identifies D1 automatic and D2 manual with available timestamps', () => {
  const summary = sourceRefresh.buildSourceRefreshSummary({
    websiteSessions: previewData.loadWebsiteSessions(),
    emailOpenRate: previewData.loadEmailOpenRate(),
    connections: fallbackConnections(),
  });

  assert.equal(summary.taskRef, 'TS2558');
  assert.equal(summary.subtaskName, 'Subtask 3: Show data source and refresh type');
  assert.equal(
    summary.doneWhen,
    'Every displayed measure identifies its source and whether it is automatic or manual.',
  );
  assert.equal(summary.websiteSessions.sourcePlatform, 'Google Analytics 4 (GA4)');
  assert.equal(summary.websiteSessions.refreshMode, 'AUTOMATIC');
  assert.equal(summary.websiteSessions.refreshModeDisplay, 'AUTOMATIC REFRESH');
  assert.equal(summary.websiteSessions.refreshTypeLabel, 'Automatic');
  assert.equal(summary.websiteSessions.refreshTypeDetail, 'Automatic refresh');
  assert.equal(summary.websiteSessions.isManual, false);
  assert.equal(summary.websiteSessions.lastRefreshAt, '2026-12-13T00:00:00.000Z');
  assert.equal(summary.websiteSessions.lastRefreshLabel, '2026-12-13 00:00:00 UTC');
  assert.equal(summary.websiteSessions.lastRefreshAvailable, true);

  assert.equal(summary.emailOpenRate.sourcePlatform, 'Flodesk');
  assert.equal(summary.emailOpenRate.refreshMode, 'MANUAL');
  assert.equal(summary.emailOpenRate.refreshModeDisplay, 'MANUAL UPLOAD');
  assert.equal(summary.emailOpenRate.refreshTypeLabel, 'Manual');
  assert.equal(summary.emailOpenRate.refreshTypeDetail, 'Manual upload');
  assert.equal(summary.emailOpenRate.isManual, true);
  assert.equal(summary.emailOpenRate.lastRefreshKind, 'UPLOADED');
  assert.equal(summary.emailOpenRate.lastRefreshAt, null);
  assert.match(summary.emailOpenRate.lastRefreshLabel, /Not available — no manual upload batch connected/);
  assert.equal(summary.emailOpenRate.lastRefreshAvailable, false);
});

test('connected D1 and D2 refresh summary carries automatic refresh time and manual upload batch', () => {
  const summary = sourceRefresh.buildSourceRefreshSummary({
    websiteSessions: { ...previewData.loadWebsiteSessions(), generatedAt: '2026-12-19T10:15:00.000Z' },
    emailOpenRate: previewData.loadEmailOpenRate(),
    connections: {
      websiteSessions: { status: 'CONNECTED' },
      emailOpenRate: {
        status: 'CONNECTED',
        batch: {
          batchId: 'MIMP-0007',
          importedAt: '2026-12-19T11:30:00.000Z',
          fileName: 'flodesk-nov-2026-upload.csv',
        },
      },
    },
  });

  assert.equal(summary.websiteSessions.lastRefreshLabel, '2026-12-19 10:15:00 UTC');
  assert.match(summary.websiteSessions.lastRefreshNote, /Latest refreshedAt returned by the Task 2 automatic refresh API/);
  assert.equal(summary.emailOpenRate.lastRefreshLabel, '2026-12-19 11:30:00 UTC');
  assert.match(summary.emailOpenRate.lastRefreshNote, /MIMP-0007/);
  assert.match(summary.emailOpenRate.lastRefreshNote, /flodesk-nov-2026-upload\.csv/);
  assert.equal(summary.emailOpenRate.isManual, true);
  assert.equal(summary.emailOpenRate.refreshModeDisplay, 'MANUAL UPLOAD');
});

test('missing or invalid refresh timestamps are reported as not available rather than undefined', () => {
  const summary = sourceRefresh.buildSourceRefreshSummary({
    websiteSessions: { ...previewData.loadWebsiteSessions(), generatedAt: 'not-a-date' },
    emailOpenRate: previewData.loadEmailOpenRate(),
    connections: {
      websiteSessions: { status: 'CONNECTED' },
      emailOpenRate: {
        status: 'CONNECTED',
        batch: { batchId: 'MIMP-0008', importedAt: null, fileName: null },
      },
    },
  });

  assert.equal(summary.websiteSessions.lastRefreshLabel, 'Not available');
  assert.equal(summary.websiteSessions.lastRefreshAvailable, false);
  assert.equal(summary.emailOpenRate.lastRefreshLabel, 'Not available — no manual upload batch connected');
  assert.match(summary.emailOpenRate.lastRefreshNote, /MIMP-0008/);
  assert.match(summary.emailOpenRate.lastRefreshNote, /not recorded/);
  assert.equal(JSON.stringify(summary).includes('undefined'), false);
});

test('source refresh summary is explicit about automatic versus manual route wording', () => {
  const summary = sourceRefresh.buildSourceRefreshSummary({
    websiteSessions: previewData.loadWebsiteSessions(),
    emailOpenRate: previewData.loadEmailOpenRate(),
    connections: fallbackConnections(),
  });
  assert.match(summary.websiteSessions.refreshRoute, /Task 2 automatic refresh API|Task 2 labelled synthetic snapshot/);
  assert.match(summary.websiteSessions.refreshExplanation, /Refreshed automatically/);
  assert.equal(summary.emailOpenRate.refreshRoute, 'Task 3 manual CSV import API');
  assert.match(summary.emailOpenRate.refreshExplanation, /operator uploads a validated Flodesk campaign CSV/);
  assert.match(summary.emailOpenRate.refreshExplanation, /does not pull from Flodesk automatically/);
});