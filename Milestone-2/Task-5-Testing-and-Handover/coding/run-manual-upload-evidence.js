'use strict';

/**
 * Runs the Task 5 Subtask 2 manual upload route test and writes the transcript
 * to manual-upload-test-evidence.txt next to this script.
 */

const fs = require('node:fs');
const path = require('node:path');
const { runManualUploadTest } = require('./manual-upload-test');

const evidencePath = path.join(__dirname, 'manual-upload-test-evidence.txt');

runManualUploadTest()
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
    console.error(`Manual upload evidence run failed: ${error && error.stack ? error.stack : error}`);
    process.exitCode = 1;
  });
