'use strict';

const { loadConfig } = require('../backend/src/config/env');
const { summarizeCredentials } = require('../backend/src/config/credentials');
const { redactText } = require('../backend/src/utils/redaction');

function main() {
  console.log('CWS ASIP — Milestone 2, Task 2: Credential status');
  console.log('Only status labels are printed. Secret values are never displayed.');
  console.log('');

  const summary = summarizeCredentials(process.env);
  for (const item of summary) {
    console.log(
      `${item.name.padEnd(18)} ${item.status.padEnd(12)} required=${item.required ? 'yes' : 'no'}  ${item.purpose}`
    );
  }

  console.log('');
  try {
    loadConfig(process.env);
    console.log('Configuration: READY — required refresh credentials are available to the application (values hidden).');
  } catch (error) {
    console.log(`Configuration: NOT READY — ${redactText(error.message)}`);
    process.exitCode = 1;
  }

  console.log('GA4 live integration: PENDING AUTHORIZATION — GA4 variables are optional in this task and not used.');
}

main();
