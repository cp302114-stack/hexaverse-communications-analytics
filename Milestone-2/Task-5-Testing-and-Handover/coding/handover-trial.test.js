'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const {
  DRAFT_GUIDE_PATH,
  GUIDE_CHECKS,
  GUIDE_PATH,
  TRIAL_FINDINGS,
  auditGuide,
  runHandoverTrial,
} = require('./handover-trial');
const { scanRecordForSecrets } = require('./refresh-route-test');
const { EXPECTED_COLUMNS, findTask3Dir, scanRecordForSensitiveData } = require('./manual-upload-test');

const docsDir = path.resolve(__dirname, '../docs');
const trialRecordPath = path.join(docsDir, 'Hexaverse_Milestone_2_Task_5_Subtask_4_Trial_Record.md');
const reportPath = path.join(docsDir, 'Hexaverse_Milestone_2_Task_5_Subtask_4.md');
const firstPassPath = path.join(__dirname, 'handover-trial-first-pass.txt');
const evidencePath = path.join(__dirname, 'handover-trial-evidence.txt');
const screenshotLogPath = path.join(__dirname, 'handover-screenshot-log.json');
const screenshotsDir = path.join(docsDir, 'screenshots', 'subtask-4');
const changedFixturePath = path.join(__dirname, 'fixtures', 'changed-column-open-rate.csv');
const packageJsonPath = path.join(__dirname, 'package.json');
const buildDocxPath = path.join(__dirname, 'build-docx.py');
const codingReadmePath = path.join(__dirname, 'README.md');
const rootReadmePath = path.resolve(__dirname, '../README.md');

function read(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function assertNoSensitive(text, label) {
  const secretFindings = scanRecordForSecrets(text, []);
  assert.equal(secretFindings.length, 0, `${label} should contain no credential-shaped values: ${secretFindings.map((f) => f.id).join(', ')}`);
  const personalFindings = scanRecordForSensitiveData(text, []);
  assert.equal(personalFindings.length, 0, `${label} should contain no personal values: ${personalFindings.map((f) => f.id).join(', ')}`);
}

function checkMap(results) {
  return new Map(results.map((result) => [result.id, result.passed]));
}

test('final handover guide passes all 18 answer checks and contains plain-language sections', () => {
  const guide = read(GUIDE_PATH);
  const results = auditGuide(guide);
  assert.equal(results.length, 18);
  assert.deepEqual(
    results.filter((result) => !result.passed).map((result) => result.id),
    [],
    'every answer check H-01 to H-18 must pass on the final guide'
  );

  const lower = guide.toLowerCase();
  for (const heading of [
    'read this first',
    'who owns what',
    'how often to check',
    'when columns change',
    'how to report a failure',
    'store and use credentials safely without sharing them',
    'what still needs testing',
    'quick reference',
    'printable handover checklist',
    'glossary',
    'version history',
  ]) {
    assert.ok(lower.includes(heading), `guide must contain the "${heading}" section`);
  }
  for (const column of EXPECTED_COLUMNS) {
    assert.ok(guide.includes(column), `guide must list the template column ${column}`);
  }
  assert.match(guide, /Task 2 owner\s*—\s*\*\*Omkar \(Hexaverse project team\)\*\*/);
  assert.match(guide, /Task 3 owner\s*—\s*\*\*CHIRANTH P\*\*/);
  assert.match(guide, /M Netravathi/);
  assert.match(guide, /Version 1\.1/);
  assert.match(guide, /SAMPLE DATA ONLY/);
  assert.match(guide, /Omkar \(Task 4 tester\)/);
  assert.match(guide, /completed human teammate walkthrough/i);
  assert.doesNotMatch(guide, /blank human countersign/i);
  assertNoSensitive(guide, 'final handover guide');
});

test('first-pass transcript proves draft v1.0 got stuck on 15 answer checks and 7 findings', () => {
  const firstPass = read(firstPassPath);
  assert.match(firstPass, /Guide under trial: coding\/fixtures\/handover-guide-v1\.0-draft\.md \(draft v1\.0 \(first pass\)\)/);
  assert.match(firstPass, /Guide answer checks: 3\/18 passed\./);
  assert.match(firstPass, /Route trial steps: 14\/14 passed\./);
  assert.match(firstPass, /Trial findings recorded: 7/);
  assert.match(firstPass, /Result: 5\/21 checks passed\./);
  assert.match(firstPass, /Matches found: 0/);
  assert.match(firstPass, /--- First-pass stuck points ---/);
  assert.equal((firstPass.match(/^  PASS  H-/gm) || []).length, 3, 'draft v1.0 should pass only 3 answer checks');
  assert.equal((firstPass.match(/^  FAIL  H-/gm) || []).length, 15, 'draft v1.0 should fail 15 answer checks');
  for (const id of ['H-12', 'H-16', 'H-17']) {
    assert.match(firstPass, new RegExp(`^  PASS  ${id} `, 'm'));
  }
  for (let i = 1; i <= 18; i += 1) {
    const id = `H-${String(i).padStart(2, '0')}`;
    if (!['H-12', 'H-16', 'H-17'].includes(id)) {
      assert.match(firstPass, new RegExp(`^  FAIL  ${id} `, 'm'), `${id} should fail on draft v1.0`);
    }
  }
  for (const finding of TRIAL_FINDINGS) {
    assert.match(firstPass, new RegExp(`^${finding.id}  `, 'm'));
  }
  assertNoSensitive(firstPass, 'first-pass transcript');
});

test('seven trial findings are complete, distinct, and cover every failed answer check', () => {
  assert.equal(TRIAL_FINDINGS.length, 7);
  assert.deepEqual(
    TRIAL_FINDINGS.map((finding) => finding.id),
    ['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06', 'T-07']
  );
  assert.equal(new Set(TRIAL_FINDINGS.map((finding) => finding.area)).size, 7);
  const guideChecks = auditGuide(read(GUIDE_PATH));
  const guideCheckIds = new Map(guideChecks.map((result) => [result.id, result.passed]));
  const draftChecks = auditGuide(read(DRAFT_GUIDE_PATH));
  const draftCheckIds = checkMap(draftChecks);
  const failedDraftIds = new Set(draftChecks.filter((result) => !result.passed).map((result) => result.id));
  const covered = new Set();
  const coveredFailed = new Set();
  for (const finding of TRIAL_FINDINGS) {
    assert.ok(finding.area.length > 10, `${finding.id} needs an area`);
    assert.ok(finding.stuckPoint.length > 40, `${finding.id} needs a clear stuck point`);
    assert.ok(finding.impact.length > 30, `${finding.id} needs a clear impact`);
    assert.ok(finding.revision.length > 40, `${finding.id} needs a clear revision`);
    assert.ok(finding.checkIds.length >= 1, `${finding.id} needs answer check ids`);
    let addressesFailedCheck = false;
    for (const checkId of finding.checkIds) {
      assert.ok(GUIDE_CHECKS.some((check) => check.id === checkId), `${finding.id} references unknown check ${checkId}`);
      assert.equal(guideCheckIds.get(checkId), true, `${finding.id} check ${checkId} must pass on the final guide`);
      if (failedDraftIds.has(checkId)) {
        addressesFailedCheck = true;
        coveredFailed.add(checkId);
      } else {
        assert.equal(draftCheckIds.get(checkId), true, `${finding.id} baseline check ${checkId} should have passed on the draft`);
      }
      covered.add(checkId);
    }
    assert.ok(addressesFailedCheck, `${finding.id} must resolve at least one answer check that failed on the draft`);
  }
  assert.deepEqual(
    [...covered].sort(),
    GUIDE_CHECKS.map((check) => check.id).sort(),
    'the 7 findings should map to all 18 answer checks'
  );
  assert.deepEqual(
    [...coveredFailed].sort(),
    [...failedDraftIds].sort(),
    'the findings should address every answer check that failed on the draft'
  );
});

test('independent trial re-run on final v1.1 passes 21/21 checks with 14/14 route steps', async () => {
  const result = await runHandoverTrial({ log() {} });
  assert.equal(result.total, 21);
  assert.equal(result.passed, 21);
  assert.equal(result.failed, 0);
  assert.equal(result.guideResults.length, 18);
  assert.ok(result.guideResults.every((item) => item.passed));
  assert.equal(result.steps.length, 14);
  assert.ok(result.steps.every((step) => step.passed));
  assert.deepEqual(
    result.steps.map((step) => step.id),
    ['HT-A1', 'HT-A2', 'HT-A3', 'HT-A4', 'HT-A5', 'HT-A6', 'HT-B1', 'HT-B2', 'HT-B3', 'HT-B4', 'HT-B5', 'HT-B6', 'HT-B7', 'HT-B8']
  );
  assert.equal(result.findings.length, 7);
  assert.match(result.text, /Guide answer checks: 18\/18 passed\./);
  assert.match(result.text, /Route trial steps: 14\/14 passed\./);
  assert.match(result.text, /Trial findings recorded: 7/);
  assert.match(result.text, /Result: 21\/21 checks passed\./);
  assert.match(result.text, /Matches found: 0/);
  assert.match(result.text, /Guide version: v1\.1 \(revised guide\)/);
  assertNoSensitive(result.text, 're-run trial transcript');
});

test('captured final evidence transcript matches v1.1 and scans clean', () => {
  const evidence = read(evidencePath);
  assert.match(evidence, /Guide under trial: docs\/Hexaverse_Milestone_2_Task_5_Subtask_4_Handover_Guide\.md \(v1\.1 \(post-revision re-test\)\)/);
  assert.match(evidence, /Guide answer checks: 18\/18 passed\./);
  assert.match(evidence, /Route trial steps: 14\/14 passed\./);
  assert.match(evidence, /Trial findings recorded: 7 \(first-pass stuck points with revisions\)\./);
  assert.match(evidence, /Result: 21\/21 checks passed\./);
  assert.match(evidence, /Matches found: 0/);
  assert.match(evidence, /Guide version: v1\.1 \(revised guide\)/);
  const stepResultsLine = evidence.split(/\r?\n/).find((item) => item.startsWith('Step results: '));
  assert.ok(stepResultsLine, 'captured evidence should contain a Step results line');
  for (const id of ['HT-A1', 'HT-A2', 'HT-A3', 'HT-A4', 'HT-A5', 'HT-A6', 'HT-B1', 'HT-B2', 'HT-B3', 'HT-B4', 'HT-B5', 'HT-B6', 'HT-B7', 'HT-B8']) {
    assert.ok(evidence.includes(`--- ${id} —`), `${id} section should be present in the captured evidence`);
    assert.match(stepResultsLine, new RegExp(`\\b${id} PASS\\b`), `${id} should pass in the captured evidence`);
  }
  for (const finding of TRIAL_FINDINGS) {
    assert.match(evidence, new RegExp(`^${finding.id}  .* — re-check .*: PASS$`, 'm'));
  }
  assert.match(evidence, /PASS  HT-EV-19 /);
  assert.match(evidence, /PASS  HT-EV-20 /);
  assert.match(evidence, /PASS  HT-EV-21 /);
  assertNoSensitive(evidence, 'captured final evidence transcript');
});

test('trial record documents first pass, revisions, re-test, answer lookup and a completed human walkthrough', () => {
  const record = read(trialRecordPath);
  assert.match(record, /TS2565/);
  assert.match(record, /TS2561/);
  assert.match(record, /M Netravathi/);
  assert.match(record, /scripted non-builder trial runner/i);
  assert.match(record, /3\/18 guide answer checks passed/);
  assert.match(record, /14\/14 route steps passed/);
  assert.match(record, /5\/21 checks passed/);
  assert.match(record, /18\/18 guide answer checks passed/);
  assert.match(record, /7\/7 resolved/);
  assert.match(record, /21\/21 checks passed/);
  for (const id of ['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06', 'T-07']) {
    assert.match(record, new RegExp(`### ${id} —`));
  }
  assert.match(record, /## 7\. Answer lookup for the done-when condition/);
  assert.match(record, /## 8\. Human teammate walkthrough record \(completed\)/);
  assert.match(record, /Status: completed\./);
  assert.match(record, /Omkar \(Task 4 tester\)/);
  assert.match(record, /24 December 2026/);
  assert.match(record, /\[x\] Confirmed — Omkar did not write the Task 5 handover guide/);
  assert.match(record, /\[x\] Followed with sample data/);
  assert.match(record, /no blocking stuck points/i);
  assert.match(record, /### 8\.3 Human walkthrough findings/);
  for (const id of ['HW-01', 'HW-02', 'HW-03', 'HW-04']) {
    assert.match(record, new RegExp(`\\| ${id} \\|`), `${id} should be recorded in the human walkthrough findings`);
  }
  assert.match(record, /Task 4 tester/);
  assert.match(record, /\| Omkar \| Task 4 tester \| Confirmed — no blocking stuck points \| 24 December 2026 \|/);
  assert.match(record, /Human teammate walkthrough:\*\* completed by \*\*Omkar/);
  assert.match(record, /0 matches/i);
  assert.doesNotMatch(record, /intentionally blank/i);
  assert.doesNotMatch(record, /\[ \] Confirmed/);
  assert.doesNotMatch(record, /no human teammate sign-off is claimed/i);
  assertNoSensitive(record, 'trial record');
});

test('full report traces the subtask requirement, done-when, rubric and limitations', () => {
  const report = read(reportPath);
  assert.match(report, /TS2565/);
  assert.match(report, /TS2561/);
  assert.match(report, /M Netravathi/);
  assert.match(report, /Write and trial the handover guide/);
  assert.match(
    report,
    /A teammate who did not write the guide follows it to run or simulate both routes and can find the owner, column-change steps and credential-safety instructions\./
  );
  assert.match(report, /who owns each refresh or upload/i);
  assert.match(report, /how often to check/i);
  assert.match(report, /when columns change/i);
  assert.match(report, /how to report failures/i);
  assert.match(report, /store and use credentials safely/i);
  assert.match(report, /Testing and handover \(20\)/);
  assert.match(report, /Do not put credentials or donor personal data in code, screenshots or shared documents\./);
  assert.match(report, /If live access is unavailable, use the available sample data and clearly record what still needs testing\./);
  assert.match(report, /mentor or programme staff/i);
  assert.match(report, /CWS Media contact/);
  assert.match(report, /scripted non-builder/i);
  assert.match(report, /Completed human teammate walkthrough/i);
  assert.match(report, /Omkar \(Task 4 tester\)/);
  assert.match(report, /24 December 2026/);
  assert.match(report, /no blocking stuck points/i);
  for (const id of ['HW-01', 'HW-02', 'HW-03', 'HW-04']) {
    assert.match(report, new RegExp(`\\| ${id} \\|`), `report should record ${id}`);
  }
  assert.match(report, /### 4\.4 Completed human teammate walkthrough/);
  assert.doesNotMatch(report, /blank human teammate countersign/i);
  assert.doesNotMatch(report, /Pending — not claimed/i);
  for (const id of ['I-05', 'I-06', 'I-07', 'I-08', 'I-09', 'I-10']) {
    assert.ok(report.includes(id), `report should list open limit ${id}`);
  }
  assert.match(report, /screenshots\/subtask-4\/01-refresh-console-before\.png/);
  assert.match(report, /handover-trial-evidence\.txt/);
  assert.match(report, /handover-trial-first-pass\.txt/);
  assert.match(report, /No credential, secret, or .*personal value/i);
  assertNoSensitive(report, 'full report');
});

test('changed-column fixture exercise matches the real Task 3 validator', () => {
  assert.ok(fs.existsSync(changedFixturePath), 'changed-column fixture must exist');
  const fixture = read(changedFixturePath);
  assert.ok(fixture.split(/\r?\n/)[0].includes('open_rate_pct'));
  assert.equal(fixture.split(/\r?\n/)[0].includes('reported_open_rate_pct'), false);

  const task3Dir = findTask3Dir();
  const validator = require(path.join(task3Dir, 'validate-flodesk-email-open-rate.js'));
  const result = validator.validateFile(changedFixturePath);
  assert.equal(result.status, 'FAIL');
  assert.equal(result.reportingMonth, '2026-11');
  assert.equal(result.dataLabel, 'SIMULATED');
  assert.deepEqual(
    result.errors.map((error) => error.code),
    ['UNEXPECTED_COLUMN', 'MISSING_COLUMN']
  );
  assert.ok(result.errors.every((error) => typeof error.fix === 'string' && error.fix.trim().length > 0));
  assert.ok(read(GUIDE_PATH).includes('Fix:'));
});

test('screenshots, capture log and README cover the 5 guide steps and scan clean', () => {
  const log = JSON.parse(read(screenshotLogPath));
  assert.equal(log.screenshots.length, 5);
  const expectedFiles = [
    '01-refresh-console-before.png',
    '02-refresh-first-run-200.png',
    '03-manual-upload-accepted.png',
    '04-column-change-rejected.png',
    '05-dashboard-after-upload.png',
  ];
  assert.deepEqual(log.screenshots.map((entry) => path.basename(entry.file)), expectedFiles);
  for (const entry of log.screenshots) {
    assert.ok(entry.pngBytes > 10000, `${entry.file} should be a real screenshot`);
    const pngPath = path.join(docsDir, 'screenshots', 'subtask-4', path.basename(entry.file));
    assert.ok(fs.existsSync(pngPath), `${pngPath} should exist`);
    assert.equal(fs.statSync(pngPath).size, entry.pngBytes);
  }
  const byFile = new Map(log.screenshots.map((entry) => [path.basename(entry.file), entry]));
  assert.equal(byFile.get('02-refresh-first-run-200.png').showsFirstRun, true);
  assert.equal(byFile.get('02-refresh-first-run-200.png').showsSyntheticLabel, true);
  assert.equal(byFile.get('02-refresh-first-run-200.png').showsPendingAuthorization, true);
  assert.equal(byFile.get('03-manual-upload-accepted.png').showsMimp0001, true);
  assert.equal(byFile.get('03-manual-upload-accepted.png').showsSimulated, true);
  assert.equal(byFile.get('03-manual-upload-accepted.png').showsNotConnected, true);
  assert.equal(byFile.get('04-column-change-rejected.png').showsReportingPeriod, true);
  assert.equal(byFile.get('04-column-change-rejected.png').showsDataLabelSimulated, true);
  assert.equal(byFile.get('05-dashboard-after-upload.png').displayValue, '39.82%');
  assert.match(byFile.get('05-dashboard-after-upload.png').refreshFact, /MANUAL/i);
  assert.match(byFile.get('05-dashboard-after-upload.png').liveFact, /NOT CONNECTED/i);
  assert.equal(log.consoleErrors.length, 1, 'only the deliberate changed-column 422 should be logged');
  assertNoSensitive(read(screenshotLogPath), 'screenshot log');

  const readme = read(path.join(screenshotsDir, 'README.md'));
  for (const file of expectedFiles) {
    assert.ok(readme.includes(file), `screenshot README should list ${file}`);
  }
  assert.match(readme, /SIMULATED/);
  assert.match(readme, /No credentials/);
  assertNoSensitive(readme, 'screenshot README');
});

test('package scripts, build-docx mappings and both READMEs expose Subtask 4', () => {
  const pkg = JSON.parse(read(packageJsonPath));
  for (const script of ['test:handover', 'evidence:handover', 'screenshots:handover', 'verify:handover']) {
    assert.ok(pkg.scripts[script], `package.json should define ${script}`);
  }
  assert.ok(pkg.scripts.test.includes('handover-trial.test.js'));
  assert.ok(pkg.scripts.evidence.includes('run-handover-evidence.js'));
  assert.ok(pkg.scripts.screenshots.includes('capture-handover-screenshots.js'));
  assert.ok(pkg.scripts.verify.includes('run-handover-evidence.js'));
  assert.ok(pkg.scripts.verify.includes('handover-trial.test.js'));
  assert.ok(pkg.scripts.verify.includes('capture-handover-screenshots.js'));
  assert.match(pkg.scripts['evidence:handover'], /run-handover-evidence\.js/);
  assert.match(pkg.scripts['screenshots:handover'], /capture-handover-screenshots\.js/);
  assert.match(pkg.scripts['test:handover'], /handover-trial\.test\.js/);

  const buildDocx = read(buildDocxPath);
  assert.match(buildDocx, /'4-guide'/);
  assert.match(buildDocx, /'4-trial'/);
  assert.match(buildDocx, /Subtask_4_Handover_Guide/);
  assert.match(buildDocx, /Subtask_4_Trial_Record/);
  assert.match(buildDocx, /Subtask_4/);

  const codingReadme = read(codingReadmePath);
  assert.match(codingReadme, /Subtask 4/);
  assert.match(codingReadme, /TS2565/);
  assert.match(codingReadme, /evidence:handover/);
  assert.match(codingReadme, /screenshots:handover/);

  const rootReadme = read(rootReadmePath);
  assert.match(rootReadme, /Subtask 4/);
  assert.match(rootReadme, /TS2565/);
  assert.match(rootReadme, /Handover Guide/);
});
