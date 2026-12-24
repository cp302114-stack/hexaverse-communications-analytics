'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const { runRefreshRouteTest, scanRecordForSecrets } = require('./refresh-route-test');

const evidencePath = path.join(__dirname, 'refresh-route-test-evidence.txt');

test('secret scanner flags a connection string built at runtime', () => {
  const probe = ['postgres', 'ql://postgres:', 'abc123def456', '@127.0.0.1:5432/example'].join('');
  const findings = scanRecordForSecrets(`DATABASE_URL=${probe}`);
  assert.ok(findings.some((finding) => finding.id === 'postgres-connection-string'));
});

test('secret scanner flags an API key shaped like a Google key', () => {
  const probe = ['AIza', 'SyA1234567890abcdefghijklmnopqrstuv'].join('');
  const findings = scanRecordForSecrets(`key: ${probe}`);
  assert.ok(findings.some((finding) => finding.id === 'google-api-key'));
});

test('secret scanner flags a runtime secret value and ignores clean text', () => {
  const runtimeSecret = ['runtime', 'Only', 'Value', '98765'].join('');
  assert.equal(scanRecordForSecrets('plain evidence line', [runtimeSecret]).length, 0);
  assert.ok(
    scanRecordForSecrets(`leaked ${runtimeSecret} here`, [runtimeSecret]).some(
      (finding) => finding.id === 'runtime-secret-value'
    )
  );
});

test('secret scanner does not flag status labels or placeholders', () => {
  const clean = [
    'Credential status: GA4_CLIENT_SECRET NOT SET; GA4_PROPERTY_ID NOT SET.',
    'liveIntegrationStatus: PENDING_AUTHORIZATION',
    'sourceLabel: SYNTHETIC DATASET.',
    'The connection string is held in memory only and is never printed.',
    'DATABASE_URL: CONFIGURED',
  ].join('\n');
  assert.deepEqual(scanRecordForSecrets(clean), []);
});

test('automated refresh route test passes every step against the Task 2 API with sample data', async () => {
  const result = await runRefreshRouteTest();
  assert.equal(result.failed, 0, result.text.split('\n').filter((line) => line.startsWith('FAIL')).join('\n'));
  assert.equal(result.passed, result.total);
  assert.equal(result.total, 18);
  assert.equal(result.steps.length, 12);
  assert.ok(result.steps.every((step) => step.passed));
  assert.match(result.text, /Task reference: TS2562/);
  assert.match(result.text, /Expected result:/);
  assert.match(result.text, /Actual result:/);
  assert.match(result.text, /Errors recorded/);
  assert.match(result.text, /Access limits recorded/);
  assert.match(result.text, /HTTP 422; error\.code "VALIDATION_FAILED"/);
  assert.match(result.text, /HTTP 400; error\.code "INVALID_JSON"/);
  assert.match(result.text, /HTTP 413; error\.code "PAYLOAD_TOO_LARGE"/);
  assert.match(result.text, /HTTP 503; error\.code "DATABASE_UNAVAILABLE"/);
  assert.match(result.text, /liveIntegrationStatus PENDING_AUTHORIZATION/);
  assert.match(result.text, /SAMPLE DATA/);
  assert.match(result.text, /Matches found: 0/);
});

test('captured evidence file exists and records steps, results, errors, access limits, and no secrets', () => {
  assert.ok(fs.existsSync(evidencePath), 'Run "npm run evidence" first to create refresh-route-test-evidence.txt');
  const text = fs.readFileSync(evidencePath, 'utf8');
  assert.match(text, /Task reference: TS2562/);
  assert.match(text, /Parent task: TS2561/);
  assert.match(text, /Rubric: Testing and handover/);
  assert.match(text, /Done when: A teammate can check the refresh test steps and see the result and any failure recorded\./);
  assert.match(text, /SAMPLE DATA/);
  assert.match(text, /liveIntegrationStatus PENDING_AUTHORIZATION/);
  assert.equal((text.match(/Expected result:/g) || []).length, 12);
  assert.equal((text.match(/Actual result:/g) || []).length, 12);
  assert.match(text, /--- Errors recorded ---/);
  assert.match(text, /--- Access limits recorded ---/);
  assert.match(text, /Matches found: 0/);
  assert.match(text, /Result: 18\/18 checks passed\./);
  assert.doesNotMatch(text, /Step result:\s+FAIL/, 'no step should have failed in the recorded run');
  assert.doesNotMatch(text, /postgres(?:ql)?:\/\//i);
  assert.doesNotMatch(text, /not connected to CWS platforms/i);
  assert.deepEqual(scanRecordForSecrets(text), []);
});
