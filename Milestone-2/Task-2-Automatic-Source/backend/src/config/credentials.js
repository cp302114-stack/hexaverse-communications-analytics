'use strict';

/**
 * Credential inventory and non-secret status summaries. This module reports
 * whether a variable is configured without ever returning its value.
 */
const SECRET_VARIABLES = [
  {
    name: 'DATABASE_URL',
    required: true,
    usedInCurrentTask: true,
    purpose: 'PostgreSQL connection string required by the refresh workflow',
  },
  {
    name: 'GA4_PROPERTY_ID',
    required: false,
    usedInCurrentTask: false,
    purpose: 'Future authorized GA4 integration only; pending CWS authorization',
  },
  {
    name: 'GA4_CLIENT_ID',
    required: false,
    usedInCurrentTask: false,
    purpose: 'Future authorized GA4 OAuth only; pending CWS authorization',
  },
  {
    name: 'GA4_CLIENT_SECRET',
    required: false,
    usedInCurrentTask: false,
    purpose: 'Future authorized GA4 OAuth only; pending CWS authorization',
  },
  {
    name: 'GA4_REFRESH_TOKEN',
    required: false,
    usedInCurrentTask: false,
    purpose: 'Future authorized GA4 OAuth only; pending CWS authorization',
  },
];

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

function isPlaceholder(value) {
  if (isBlank(value)) return false;
  const text = String(value).trim();
  return (
    /YOUR_[A-Z_]+/.test(text) ||
    /\b(YOUR|PLACEHOLDER|CHANGE_ME|REPLACE_ME)\b/i.test(text) ||
    /^\[.*\]$/.test(text) ||
    /^<.*>$/.test(text)
  );
}

function credentialStatus(value, required) {
  if (isBlank(value)) return required ? 'MISSING' : 'NOT SET';
  if (isPlaceholder(value)) return required ? 'PLACEHOLDER' : 'NOT SET';
  return 'CONFIGURED';
}

function summarizeCredentials(env = process.env) {
  return SECRET_VARIABLES.map((item) => ({
    name: item.name,
    required: item.required,
    usedInCurrentTask: item.usedInCurrentTask,
    purpose: item.purpose,
    status: credentialStatus(env[item.name], item.required),
  }));
}

module.exports = {
  SECRET_VARIABLES,
  isBlank,
  isPlaceholder,
  summarizeCredentials,
};
