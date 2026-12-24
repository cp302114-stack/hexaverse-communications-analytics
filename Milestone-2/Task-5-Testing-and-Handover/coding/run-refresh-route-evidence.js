'use strict';

/**
 * Runs the Task 5 Subtask 1 automated refresh route test and writes the
 * transcript to refresh-route-test-evidence.txt next to this script.
 */

const fs = require('node:fs');
const path = require('node:path');
const { runRefreshRouteTest } = require('./refresh-route-test');

const evidencePath = path.join(__dirname, 'refresh-route-test-evidence.txt');

runRefreshRouteTest()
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
    console.error(`Refresh route evidence run failed: ${error && error.stack ? error.stack : error}`);
    process.exitCode = 1;
  });
