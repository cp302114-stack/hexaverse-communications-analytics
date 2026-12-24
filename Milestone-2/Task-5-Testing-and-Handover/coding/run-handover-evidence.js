'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { runHandoverTrial } = require('./handover-trial');

const OUTPUT_PATH = path.join(__dirname, 'handover-trial-evidence.txt');

async function main() {
  const result = await runHandoverTrial();
  fs.writeFileSync(OUTPUT_PATH, `${result.text}\n`, 'utf8');
  const guidePassed = result.guideResults.filter((item) => item.passed).length;
  const stepsPassed = result.steps.filter((step) => step.passed).length;
  console.log(`Wrote ${path.relative(process.cwd(), OUTPUT_PATH)}`);
  console.log(`Guide answer checks: ${guidePassed}/${result.guideResults.length} passed.`);
  console.log(`Route trial steps: ${stepsPassed}/${result.steps.length} passed.`);
  console.log(`Trial findings recorded: ${result.findings.length}.`);
  console.log(`Result: ${result.passed}/${result.total} checks passed.`);
  if (result.failed > 0) {
    console.error(`Handover trial failed: ${result.failed} check(s) did not pass.`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(`Handover trial failed: ${error && error.stack ? error.stack : error}`);
  process.exit(1);
});
