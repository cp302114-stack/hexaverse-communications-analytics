'use strict';

/**
 * Runs the Task 5 Subtask 3 workflow issue review and writes the transcript
 * to workflow-issues-evidence.txt next to this script.
 */

const fs = require('node:fs');
const path = require('node:path');
const { runWorkflowIssuesTest } = require('./workflow-issues-test');

const evidencePath = path.join(__dirname, 'workflow-issues-evidence.txt');

runWorkflowIssuesTest()
  .then((result) => {
    fs.writeFileSync(evidencePath, `${result.text}\n`, 'utf8');
    console.log(result.text);
    console.log('');
    console.log(`Evidence written to ${evidencePath}`);
    if (result.failed > 0) {
      process.exitCode = 1;
    }
  })
  .catch((error) => {
    console.error(`Workflow issues evidence run failed: ${error && error.stack ? error.stack : error}`);
    process.exitCode = 1;
  });
