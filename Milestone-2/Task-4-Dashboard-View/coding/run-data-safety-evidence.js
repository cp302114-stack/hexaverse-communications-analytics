'use strict';

const fs = require('node:fs');
const path = require('node:path');

const dataSafety = require('./dashboard-data-safety');

function main() {
  const audit = dataSafety.buildSensitiveDataAudit();
  const lines = [];
  lines.push('CWS ASIP — Milestone 2 Task 4 Subtask 4 — Sensitive Data Check Evidence');
  lines.push(`Task reference: ${audit.taskRef} — ${audit.subtaskName}`);
  lines.push(`Rubric: ${audit.rubric}`);
  lines.push(`Reporting month: ${audit.reportingMonth} (November 2026, IST)`);
  lines.push(`Reviewed at: ${audit.reviewedAt}`);
  lines.push(`Done when: ${audit.doneWhen}`);
  lines.push('');
  lines.push('Labels preserved: SYNTHETIC DATASET. / SIMULATED / LIVE GA4: PENDING AUTHORIZATION / LIVE FLODESK: NOT CONNECTED');
  lines.push('Evidence subject: aggregate chart inputs, rendered dashboard HTML, saved dashboard JSON, and detector check summaries only.');
  lines.push('No donor records are included, referenced, written, or uploaded as evidence.');
  lines.push('');
  lines.push('Charts reviewed:');
  for (const chart of audit.chartsReviewed) {
    lines.push(
      `- ${chart.displayId} ${chart.measureName}: ${chart.chartType} | input ${chart.inputFile} | columns: ${chart.inputColumns.join(', ')} | ${chart.result}`,
    );
  }
  lines.push('');
  lines.push('Aggregate CSV input review:');
  for (const [key, review] of Object.entries(audit.datasetReviews)) {
    lines.push(
      `- ${key}: ${review.file} | rows ${review.rowCount} | exact aggregate contract ${review.exactAggregateContract} | forbidden personal-data fields ${review.forbiddenFields.length} | email-like hits ${review.patternReport.emailPatternHits} | phone-like hits ${review.patternReport.phonePatternHits}`,
    );
  }
  lines.push('');
  lines.push('Saved output review:');
  lines.push(
    `- HTML: ${audit.outputReviews.html.file} | bytes ${audit.outputReviews.html.bytes} | chart SVGs ${audit.outputReviews.html.chartSvgCount} | daily table rows ${audit.outputReviews.html.dailyTableRowCount} | campaign ids ${audit.outputReviews.html.campaignIdCount} | email-like hits ${audit.outputReviews.html.patternReport.emailPatternHits} | phone-like hits ${audit.outputReviews.html.patternReport.phonePatternHits} | confirmation visible ${audit.outputReviews.html.confirmationVisible}`,
  );
  lines.push(
    `- JSON: ${audit.outputReviews.json.file} | bytes ${audit.outputReviews.json.serializedBytes} | D1 series rows ${audit.outputReviews.json.seriesCount} | D2 campaigns ${audit.outputReviews.json.campaignCount} | forbidden fields ${audit.outputReviews.json.forbiddenFields.length} | email-like hits ${audit.outputReviews.json.patternReport.emailPatternHits} | phone-like hits ${audit.outputReviews.json.patternReport.phonePatternHits}`,
  );
  lines.push('');
  lines.push('In-memory negative controls:');
  lines.push(
    `- Forbidden header probe rejected: ${audit.negativeControls.forbiddenHeaderProbeRejected} (${audit.negativeControls.rejectedHeaderCount} of 2) | email-shaped probe detected: ${audit.negativeControls.emailProbeDetected} | phone-shaped probe detected: ${audit.negativeControls.phoneProbeDetected} | persisted: ${audit.negativeControls.persisted}`,
  );
  lines.push(`- ${audit.negativeControls.note}`);
  lines.push('');
  lines.push('Check results:');
  for (const check of audit.checks) {
    lines.push(`${check.passed ? 'PASS' : 'FAIL'}  ${check.id}  ${check.label}`);
    lines.push(`      Detail: ${check.detail}`);
  }
  lines.push('');
  lines.push(`Result: ${audit.overallStatus} — ${audit.passedCount}/${audit.totalCount} checks passed.`);
  lines.push(`Confirmation: ${audit.confirmation}`);
  lines.push(`Donor personal data displayed: ${audit.donorPersonalDataDisplayed ? 'YES' : 'NO'}`);
  lines.push(`Aggregate measures only: ${audit.aggregateMeasuresOnly ? 'YES' : 'NO'}`);
  lines.push(`Donor records used or uploaded as evidence: ${audit.donorRecordsUsedAsEvidence ? 'YES' : 'NO'}`);

  const output = `${lines.join('\n')}\n`;
  const reportCheck = dataSafety.personalDataPatternReport(output);
  if (!reportCheck.clean) {
    throw new Error('Evidence output failed the personal-data pattern self-check.');
  }
  const outPath = path.join(__dirname, 'data-safety-evidence.txt');
  fs.writeFileSync(outPath, output, 'utf8');
  process.stdout.write(output);
  if (audit.overallStatus !== 'PASSED') {
    process.exitCode = 1;
  }
}

main();
