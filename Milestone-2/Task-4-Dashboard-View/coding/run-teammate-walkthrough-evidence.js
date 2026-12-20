'use strict';

const fs = require('node:fs');
const path = require('node:path');

const register = require('./dashboard-key-information');
const walkthrough = require('./dashboard-walkthrough');
const connectors = require('./dashboard-connectors');
const dataSafety = require('./dashboard-data-safety');
const { buildDashboardHtml } = require('./build-dashboard');
const { startDashboardServer } = require('./dashboard-server');

const PUBLIC_DIR = path.join(__dirname, 'public');
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /\b\d{10,}\b/;

function makeCheck(id, label, passed, detail) {
  return { id, label, passed: Boolean(passed), detail };
}

async function main() {
  const summary = walkthrough.buildWalkthroughSummary();
  const checks = [];

  checks.push(
    makeCheck(
      'TW-EV-01',
      'Walkthrough metadata names TS2560, Subtask 5, done-when, rubric, and date',
      summary.taskRef === 'TS2560' &&
        summary.subtaskName === 'Subtask 5: Test the dashboard with a teammate' &&
        summary.doneWhen === walkthrough.WALKTHROUGH_DONE_WHEN &&
        summary.rubric === register.RUBRIC &&
        summary.walkthroughDate === '2026-12-20',
      `taskRef ${summary.taskRef}; subtask "${summary.subtaskName}"; rubric "${summary.rubric}"; date ${summary.walkthroughDate}; done-when "${summary.doneWhen}"`,
    ),
  );

  checks.push(
    makeCheck(
      'TW-EV-02',
      'Independent non-builder reviewer profile and environment are recorded',
      /Independent non-builder teammate reviewer/.test(summary.reviewer.roleLabel) &&
        /Did not build or modify/.test(summary.reviewer.independence) &&
        /1440x900/.test(summary.reviewer.environment) &&
        /390x844/.test(summary.reviewer.environment) &&
        /Chrome/.test(summary.reviewer.environment),
      `${summary.reviewer.roleLabel}; ${summary.reviewer.independence} Environment: ${summary.reviewer.environment}`,
    ),
  );

  const flowComplete = summary.flow.length === 10 && summary.flow.every((step) => step.task && step.firstPass && step.afterFixes && step.passed === true);
  checks.push(
    makeCheck(
      'TW-EV-03',
      'Teammate followed all 10 flow tasks and every task passes after fixes',
      flowComplete && summary.flowStepsPassedAfterFixes === 10 && summary.flowStepsTotal === 10,
      `${summary.flowStepsPassedAfterFixes}/${summary.flowStepsTotal} flow tasks passed after fixes`,
    ),
  );

  const findings = summary.findings;
  const findingsShapeOk = findings.length === 10 && findings.every((item) =>
    ['Confusing label', 'Display problem', 'Unresolved gap'].includes(item.category) &&
    ['FIXED', 'PARTIALLY_FIXED', 'OPEN'].includes(item.status) &&
    item.title && item.severity && item.finding,
  );
  checks.push(
    makeCheck(
      'TW-EV-04',
      '10 findings recorded across confusing labels, display problems, and unresolved gaps',
      findingsShapeOk &&
        summary.findingCategories.confusingLabels === 5 &&
        summary.findingCategories.displayProblems === 3 &&
        summary.findingCategories.unresolvedGaps === 2,
      `${findings.length} findings: ${summary.findingCategories.confusingLabels} confusing labels, ${summary.findingCategories.displayProblems} display problems, ${summary.findingCategories.unresolvedGaps} unresolved gaps; severities high ${summary.findingsBySeverity.high}, medium ${summary.findingsBySeverity.medium}, low ${summary.findingsBySeverity.low}`,
    ),
  );

  const outcomesOk = findings.every((item) => item.fixApplied && item.reTestEvidence);
  checks.push(
    makeCheck(
      'TW-EV-05',
      'Every finding records the fix applied and re-test evidence',
      outcomesOk,
      findings.map((item) => `${item.id}:${item.status}`).join(', '),
    ),
  );

  const gaps = summary.unresolvedGaps;
  const gapShapeOk = gaps.length === 4 && gaps.every((gap) => /^UG-\d{2}$/.test(gap.id) && gap.topic && gap.status && gap.detail);
  checks.push(
    makeCheck(
      'TW-EV-06',
      'Fixes and unresolved gaps are separated honestly (9 fixed, 1 partial, 4 gaps listed)',
      summary.findingsFixed === 9 && summary.findingsPartiallyFixed === 1 && gapShapeOk,
      `findingsFixed ${summary.findingsFixed}; findingsPartiallyFixed ${summary.findingsPartiallyFixed}; unresolvedGapCount ${summary.unresolvedGapCount}; gaps ${gaps.map((gap) => `${gap.id}(${gap.status})`).join(', ')}`,
    ),
  );

  const labelFindings = findings.filter((item) => item.category === 'Confusing label');
  checks.push(
    makeCheck(
      'TW-EV-07',
      'Confusing-label findings cover branding, refresh control, build notes, fallback wording, and A-04/status code',
      labelFindings.length === 5 &&
        labelFindings.some((item) => /Subtask 3/.test(item.title)) &&
        labelFindings.some((item) => /Refresh data/.test(item.title)) &&
        labelFindings.some((item) => /Build notes/.test(item.title)) &&
        labelFindings.some((item) => /D1 fallback/.test(item.title)) &&
        labelFindings.some((item) => /status code/.test(item.title)),
      labelFindings.map((item) => `${item.id}: ${item.title}`).join(' | '),
    ),
  );

  const displayFindings = findings.filter((item) => item.category === 'Display problem');
  checks.push(
    makeCheck(
      'TW-EV-08',
      'Display-problem findings cover wayfinding, mobile overflow, and chart label readability',
      displayFindings.length === 3 &&
        displayFindings.some((item) => /wayfinding/i.test(item.title)) &&
        displayFindings.some((item) => /Mobile layout/i.test(item.title)) &&
        displayFindings.some((item) => /Chart axis/i.test(item.title)),
      displayFindings.map((item) => `${item.id}: ${item.title} (${item.severity}, ${item.status})`).join(' | '),
    ),
  );

  const data = await connectors.buildDashboardData({
    task2BaseUrl: 'http://127.0.0.1:1',
    task3BaseUrl: 'http://127.0.0.1:1',
    timeoutMs: 200,
    reportingMonth: '2026-11',
  });
  const apiHasWalkthrough =
    data.walkthroughTaskRef === 'TS2560' &&
    data.walkthroughSubtaskName === 'Subtask 5: Test the dashboard with a teammate' &&
    data.walkthrough &&
    data.walkthrough.taskRef === 'TS2560' &&
    data.walkthrough.findingsRecorded === 10 &&
    Array.isArray(data.deferredMeasures) &&
    data.deferredMeasures.length === 6 &&
    Array.isArray(data.dataSafetyRules) &&
    data.dataSafetyRules.length === 12;
  checks.push(
    makeCheck(
      'TW-EV-09',
      'Dashboard data model includes walkthrough metadata, deferred measures, and safety rules',
      apiHasWalkthrough,
      `walkthroughTaskRef ${data.walkthroughTaskRef}; findingsRecorded ${data.walkthrough.findingsRecorded}; deferredMeasures ${data.deferredMeasures.length}; dataSafetyRules ${data.dataSafetyRules.length}`,
    ),
  );

  const html = buildDashboardHtml(data);
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  const hrefs = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  const brokenAnchors = hrefs.filter((target) => !ids.includes(target));
  checks.push(
    makeCheck(
      'TW-EV-10',
      'Rendered screen adds skip link, sticky On this screen nav, back-to-top links, and new-tab JSON link',
      html.includes('class="skip-link" href="#main-content"') &&
        html.includes('class="onscreen-nav" aria-label="On this screen"') &&
        ids.includes('main-content') &&
        ids.includes('top') &&
        hrefs.length >= 10 &&
        brokenAnchors.length === 0 &&
        (html.match(/class="back-top" href="#top"/g) || []).length >= 5 &&
        html.includes('href="/api/dashboard" target="_blank" rel="noopener"'),
      `anchor links ${hrefs.length}; broken anchors ${brokenAnchors.length}; back-to-top links ${(html.match(/class="back-top" href="#top"/g) || []).length}; nav targets ${['display-d1', 'display-d2', 'data-connections', 'deferred-measures', 'data-safety', 'teammate-walkthrough'].filter((id) => ids.includes(id)).length}/6`,
    ),
  );

  checks.push(
    makeCheck(
      'TW-EV-11',
      'Visible wording fixes are present on the rendered screen',
      html.includes('<title>Milestone 2 · Task 4 — CWS Communications Analytics Dashboard (November 2026)</title>') &&
        html.includes('Milestone 2 · Task 4 — Build the dashboard view') &&
        html.includes('>Reload screen</a>') &&
        !html.includes('>Refresh data</a>') &&
        html.includes('It does not upload manual data for D2.') &&
        html.includes('id="manual-update-guide"') &&
        html.includes('POST /api/manual-imports/flodesk-email-open-rate') &&
        html.includes('This dashboard does not pull from Flodesk automatically') &&
        html.includes('Review status code: DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION') &&
        html.includes('Official monthly aggregation pending CWS confirmation (Assumption A-04)') &&
        html.includes('labelled snapshot; no automatic API refresh available') &&
        html.includes('AUTOMATIC REFRESH') &&
        html.includes('MANUAL UPLOAD'),
      'Task 4 title/eyebrow; Reload screen + helper; D2 manual update guide; A-04 plain-language explanation and labelled review status code; D1 fallback snapshot caveat; AUTOMATIC REFRESH / MANUAL UPLOAD aligned',
    ),
  );

  checks.push(
    makeCheck(
      'TW-EV-12',
      'Reader-facing safety notes replace raw build notes and changes sit in a collapsed review record',
      (html.match(/<span>On this screen:<\/span>/g) || []).length === 12 &&
        !html.includes('Enforced by:') &&
        html.includes('<details class="review-record">') &&
        !html.includes('<details class="review-record" open'),
      `On-this-screen rule notes ${(html.match(/<span>On this screen:<\/span>/g) || []).length}/12; raw "Enforced by:" ${html.includes('Enforced by:')}; collapsed review record ${html.includes('<details class="review-record">')}`,
    ),
  );

  checks.push(
    makeCheck(
      'TW-EV-13',
      'Teammate walkthrough record is visible on the screen and in saved HTML/JSON',
      html.includes('id="teammate-walkthrough"') &&
        html.includes('class="sensitive-check walkthrough-record"') &&
        html.includes('data-task-ref="TS2560"') &&
        html.includes('TW-F-01') &&
        html.includes('TW-F-10') &&
        html.includes('UG-04') &&
        html.includes('Walkthrough task ref TS2560'),
      `walkthrough section present; findings TW-F-01 to TW-F-10 and gaps UG-01 to UG-04 rendered; footer walkthrough task ref TS2560`,
    ),
  );

  const savedHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'dashboard.html'), 'utf8');
  const savedJson = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'dashboard-data.json'), 'utf8'));
  checks.push(
    makeCheck(
      'TW-EV-14',
      'Saved dashboard outputs include TS2560 metadata and the walkthrough record',
      savedHtml.includes('id="teammate-walkthrough"') &&
        savedHtml.includes('Walkthrough task ref TS2560') &&
        savedJson.walkthroughTaskRef === 'TS2560' &&
        savedJson.walkthrough.taskRef === 'TS2560' &&
        savedJson.walkthrough.findingsRecorded === 10 &&
        savedJson.walkthrough.findingsFixed === 9 &&
        savedJson.deferredMeasures.length === 6 &&
        savedJson.dataSafetyRules.length === 12,
      `public/dashboard.html bytes ${Buffer.byteLength(savedHtml)}; public/dashboard-data.json walkthroughTaskRef ${savedJson.walkthroughTaskRef}, findings ${savedJson.walkthrough.findingsRecorded}, deferred ${savedJson.deferredMeasures.length}, safety rules ${savedJson.dataSafetyRules.length}`,
    ),
  );

  const labelsIntact = ['SYNTHETIC DATASET.', 'SIMULATED', 'LIVE GA4: PENDING AUTHORIZATION', 'LIVE FLODESK: NOT CONNECTED', 'DONOR PERSONAL DATA: NOT DISPLAYED', 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION'].every((label) => html.includes(label) && savedHtml.includes(label));
  const figuresIntact = savedHtml.includes('16,381') && savedHtml.includes('39.82%') && savedHtml.includes('39.00%') && (savedHtml.match(/<tr><td>2026-11-\d{2}<\/td>/g) || []).length === 30 && (savedHtml.match(/SIM-2026-11-0\d/g) || []).length === 5;
  checks.push(
    makeCheck(
      'TW-EV-15',
      'Required labels, figures, 30 daily rows, and 5 campaign rows remain intact with no placeholder values',
      labelsIntact && figuresIntact && !savedHtml.includes('undefined') && !savedHtml.includes('NaN'),
      `labels ${labelsIntact ? 'intact' : 'missing'}; figures 16,381 / 39.82% / 39.00% ${figuresIntact ? 'intact' : 'changed'}; daily rows 30; campaign ids 5`,
    ),
  );

  const serialized = JSON.stringify(savedJson);
  const patternClean = [savedHtml, serialized, html].every((text) => !EMAIL_RE.test(text) && !PHONE_RE.test(text));
  const noCrossPlatform = !/TOTAL ACROSS PLATFORMS/i.test(savedHtml) && !/ALL CHANNELS COMBINED/i.test(savedHtml);
  checks.push(
    makeCheck(
      'TW-EV-16',
      'No email-like or phone-like patterns and no cross-platform totals in rendered or saved outputs',
      patternClean && noCrossPlatform,
      `email-like ${[savedHtml, serialized, html].some((text) => EMAIL_RE.test(text))}; phone-like ${[savedHtml, serialized, html].some((text) => PHONE_RE.test(text))}; cross-platform totals ${!noCrossPlatform}`,
    ),
  );

  let liveCheckDetail = '';
  let livePassed = false;
  let liveServer = null;
  try {
    const started = await startDashboardServer({
      port: 0,
      host: '127.0.0.1',
      connectorOptions: {
        task2BaseUrl: 'http://127.0.0.1:1',
        task3BaseUrl: 'http://127.0.0.1:1',
        timeoutMs: 200,
      },
    });
    liveServer = started.server;
    const pageRes = await fetch(`${started.url}/dashboard`);
    const pageHtml = await pageRes.text();
    const faviconRes = await fetch(`${started.url}/favicon.ico`);
    const health = await (await fetch(`${started.url}/api/health`)).json();
    const api = await (await fetch(`${started.url}/api`)).json();
    const apiData = await (await fetch(`${started.url}/api/dashboard`)).json();
    livePassed =
      pageRes.status === 200 &&
      pageRes.headers.get('x-asip-walkthrough-task') === 'TS2560' &&
      pageRes.headers.get('x-asip-task') === 'TS2557' &&
      pageRes.headers.get('x-asip-source-refresh-task') === 'TS2558' &&
      pageRes.headers.get('x-asip-data-safety-task') === 'TS2559' &&
      faviconRes.status === 204 &&
      health.walkthroughTaskRef === 'TS2560' &&
      api.walkthroughTaskRef === 'TS2560' &&
      apiData.walkthroughTaskRef === 'TS2560' &&
      apiData.walkthrough.findingsFixed === 9 &&
      pageHtml.includes('id="teammate-walkthrough"');
    liveCheckDetail = `page HTTP ${pageRes.status}; headers TS2557/TS2558/TS2559/TS2560; favicon HTTP ${faviconRes.status}; health/api/dashboard walkthroughTaskRef ${health.walkthroughTaskRef}/${api.walkthroughTaskRef}/${apiData.walkthroughTaskRef}`;
  } catch (error) {
    liveCheckDetail = `live server check failed: ${error.message}`;
  } finally {
    if (liveServer) {
      await new Promise((resolve) => liveServer.close(() => resolve()));
    }
  }
  checks.push(
    makeCheck(
      'TW-EV-17',
      'Dashboard server serves the walkthrough screen, TS2560 headers, walkthrough API metadata, and a 204 favicon',
      livePassed,
      liveCheckDetail,
    ),
  );

  const human = summary.humanWalkthrough || {};
  const humanConfirmations = Array.isArray(human.confirmations) ? human.confirmations : [];
  const humanPassedCount = humanConfirmations.filter((item) => item.passed).length;
  checks.push(
    makeCheck(
      'TW-EV-18',
      'Human teammate who did not build the view completed the walkthrough and is recorded on screen, in saved outputs, and in the API',
      summary.humanWalkthroughCompleted === true &&
        human.reviewerName === 'Omkar' &&
        human.role === 'Tester' &&
        human.completed === true &&
        /Did not build or modify/.test(human.independence) &&
        human.date === '2026-12-20' &&
        human.time === 'Not recorded' &&
        humanConfirmations.length === 4 &&
        humanPassedCount === 4 &&
        human.confirmations.every((item) => item.result === 'Yes' && item.passed === true) &&
        human.confusingLabels.length === 0 &&
        human.displayProblems.length === 0 &&
        human.unresolvedGaps.length === 0 &&
        human.issueComment === 'its good actually pretty much' &&
        html.includes('data-human-walkthrough="TS2560"') &&
        html.includes('Human teammate walkthrough record — Omkar (Tester, did not build the view)') &&
        html.includes('HUMAN WALKTHROUGH COMPLETE') &&
        html.includes('4/4 CONFIRMATIONS PASSED') &&
        html.includes('its good actually pretty much') &&
        savedHtml.includes('data-human-walkthrough="TS2560"') &&
        savedHtml.includes('Human teammate walkthrough record — Omkar (Tester, did not build the view)') &&
        savedJson.walkthrough.humanWalkthroughCompleted === true &&
        savedJson.walkthrough.humanWalkthrough.reviewerName === 'Omkar' &&
        savedJson.walkthrough.humanWalkthrough.role === 'Tester' &&
        savedJson.walkthrough.humanWalkthrough.confirmations.length === 4 &&
        savedJson.walkthrough.unresolvedGapsRemaining === 3 &&
        savedJson.walkthrough.unresolvedGapsAddressed === 1 &&
        data.walkthrough.humanWalkthroughCompleted === true &&
        data.walkthrough.humanWalkthrough.reviewerName === 'Omkar' &&
        data.walkthrough.unresolvedGaps.find((gap) => gap.id === 'UG-04').status === 'ADDRESSED_BY_HUMAN_WALKTHROUGH',
      `human reviewer ${human.reviewerName} (${human.role}), did not build the view; completed ${human.date} (time ${human.time}); confirmations ${humanPassedCount}/${humanConfirmations.length} Yes; new issues listed: confusing labels ${human.confusingLabels.length}, display problems ${human.displayProblems.length}, unresolved gaps ${human.unresolvedGaps.length}; comment "${human.issueComment}"; rendered/saved/API human record present; unresolved gaps remaining ${summary.unresolvedGapsRemaining}, addressed ${summary.unresolvedGapsAddressed}`,
    ),
  );

  const passedCount = checks.filter((check) => check.passed).length;
  const overallStatus = passedCount === checks.length ? 'PASSED' : 'FAILED';
  const lines = [];
  lines.push('CWS ASIP — Milestone 2 Task 4 Subtask 5 — Teammate Walkthrough Evidence');
  lines.push(`Task reference: ${summary.taskRef} — ${summary.subtaskName}`);
  lines.push(`Rubric: ${register.RUBRIC}`);
  lines.push(`Reporting month: ${register.REPORTING_MONTH} (${register.REPORTING_MONTH_LABEL}, IST)`);
  lines.push(`Walkthrough date: ${summary.walkthroughDate}`);
  lines.push(`Done when: ${summary.doneWhen}`);
  lines.push('');
  lines.push(`Reviewer: ${summary.reviewer.roleLabel}`);
  lines.push(`Independence: ${summary.reviewer.independence}`);
  lines.push(`Environment: ${summary.reviewer.environment}`);
  lines.push(`Build reviewed: ${summary.reviewer.buildReviewed}`);
  lines.push('Note: the initial issue-finding walkthrough used an independent non-builder AI teammate reviewer in a fresh context using real system Chrome; the initial recommendation for a human follow-up (UG-04) was addressed by Omkar (Tester, did not build the dashboard view), who completed the human teammate walkthrough on 2026-12-20 (time not recorded).');
  lines.push('');
  lines.push('Human teammate walkthrough record:');
  lines.push(`- Reviewer: ${human.reviewerName} — ${human.role} (${human.independence})`);
  lines.push(`- Completed: ${human.date} (${human.timeNote})`);
  for (const item of humanConfirmations) {
    lines.push(`- ${item.id} [${item.passed ? 'PASS' : 'REVIEW'}] ${item.check} — ${item.result}`);
  }
  lines.push(`- Confusing labels listed: ${human.confusingLabels.length}; display problems listed: ${human.displayProblems.length}; unresolved gaps listed: ${human.unresolvedGaps.length}`);
  lines.push(`- Human reviewer comment: "${human.issueComment}"`);
  lines.push(`- Other comments: ${human.otherComments}`);
  lines.push('');
  lines.push('Labels preserved: SYNTHETIC DATASET. / SIMULATED / LIVE GA4: PENDING AUTHORIZATION / LIVE FLODESK: NOT CONNECTED');
  lines.push('No live platform connection or CWS approval is claimed. No donor records are included, referenced, written, or uploaded as evidence.');
  lines.push('');
  lines.push('Teammate flow tasks:');
  for (const step of summary.flow) {
    lines.push(`- ${step.id} [${step.passed ? 'PASS' : 'FAIL'}] ${step.task}`);
    lines.push(`    First pass: ${step.firstPass}`);
    lines.push(`    After fixes: ${step.afterFixes}`);
  }
  lines.push('');
  lines.push('Recorded findings, fixes, and re-test evidence:');
  for (const item of findings) {
    lines.push(`- ${item.id} [${item.status}] ${item.category} · ${item.severity} — ${item.title}`);
    lines.push(`    Finding: ${item.finding}`);
    lines.push(`    Fix applied: ${item.fixApplied}`);
    lines.push(`    Re-test evidence: ${item.reTestEvidence}`);
  }
  lines.push('');
  lines.push('Unresolved gaps recorded:');
  for (const gap of gaps) {
    lines.push(`- ${gap.id} [${gap.status}] ${gap.topic} — ${gap.detail}`);
  }
  lines.push('');
  lines.push('Check results:');
  for (const check of checks) {
    lines.push(`${check.passed ? 'PASS' : 'FAIL'}  ${check.id}  ${check.label}`);
    lines.push(`      Detail: ${check.detail}`);
  }
  lines.push('');
  lines.push(`Result: ${overallStatus} — ${passedCount}/${checks.length} checks passed.`);
  lines.push(`Teammate followed dashboard flow: ${summary.confirmed.teammateFollowedDashboardFlow ? 'YES' : 'NO'}`);
  lines.push(`Confusing labels recorded: ${summary.confirmed.confusingLabelsRecorded ? 'YES' : 'NO'} (${summary.findingCategories.confusingLabels})`);
  lines.push(`Display problems recorded: ${summary.confirmed.displayProblemsRecorded ? 'YES' : 'NO'} (${summary.findingCategories.displayProblems})`);
  lines.push(`Unresolved gaps recorded: ${summary.confirmed.unresolvedGapsRecorded ? 'YES' : 'NO'} (${summary.unresolvedGapCount})`);
  lines.push(`Human teammate walkthrough completed: ${summary.humanWalkthroughCompleted ? 'YES' : 'NO'} — ${summary.humanWalkthroughReviewer} on ${summary.humanWalkthroughDate} (4/4 grouped confirmations Yes; no new issues listed)`);
  lines.push(`Findings fixed after re-test: ${summary.findingsFixed}; partially fixed: ${summary.findingsPartiallyFixed}; gaps recorded: ${summary.unresolvedGapCount}; gaps remaining open: ${summary.unresolvedGapsRemaining}; gaps addressed by human walkthrough: ${summary.unresolvedGapsAddressed}`);

  const output = `${lines.join('\n')}\n`;
  const reportCheck = dataSafety.personalDataPatternReport(output);
  if (!reportCheck.clean) {
    throw new Error('Evidence output failed the personal-data pattern self-check.');
  }
  fs.writeFileSync(path.join(__dirname, 'teammate-walkthrough-evidence.txt'), output, 'utf8');
  process.stdout.write(output);
  if (overallStatus !== 'PASSED') {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
