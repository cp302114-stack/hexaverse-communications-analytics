'use strict';

const path = require('path');
const dotenv = require('dotenv');
const { registerSecretsFromUrl, registerSecret } = require('../utils/redaction');
const { isPlaceholder } = require('./credentials');

// Always load the task folder's .env, regardless of the shell's current directory.
// Shell environment variables take precedence over values in .env.
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function configError(message) {
  const error = new Error(message);
  error.code = 'CONFIG_ERROR';
  return error;
}

function toBoolean(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function loadConfig(env = process.env) {
  const databaseUrl = String(env.DATABASE_URL || '').trim();
  if (!databaseUrl) {
    throw configError(
      'DATABASE_URL is not set. Copy .env.example to .env and fill in your PostgreSQL connection string.'
    );
  }

  if (isPlaceholder(databaseUrl)) {
    throw configError(
      'DATABASE_URL still contains placeholder values. Replace it with your own local or managed database connection string.'
    );
  }

  let parsed;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw configError('DATABASE_URL must be a valid postgresql:// connection string.');
  }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw configError('DATABASE_URL must start with postgresql:// or postgres://.');
  }

  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw configError('PORT must be an integer between 1 and 65535.');
  }

  const syntheticDays = Number(env.SYNTHETIC_REFRESH_DAYS || 30);
  if (!Number.isInteger(syntheticDays) || syntheticDays < 1 || syntheticDays > 366) {
    throw configError('SYNTHETIC_REFRESH_DAYS must be an integer between 1 and 366.');
  }

  const connectionTimeoutMs = Number(env.PG_CONNECTION_TIMEOUT_MS || 5000);
  if (!Number.isInteger(connectionTimeoutMs) || connectionTimeoutMs < 100) {
    throw configError('PG_CONNECTION_TIMEOUT_MS must be an integer of at least 100.');
  }

  // Register credentials so the logger and error paths can scrub them.
  registerSecretsFromUrl(databaseUrl);
  for (const key of ['GA4_PROPERTY_ID', 'GA4_CLIENT_ID', 'GA4_CLIENT_SECRET', 'GA4_REFRESH_TOKEN']) {
    const value = String(env[key] || '').trim();
    if (value && !isPlaceholder(value)) registerSecret(value);
  }

  return {
    nodeEnv: env.NODE_ENV || 'development',
    port,
    databaseUrl,
    pgSsl: toBoolean(env.PGSSL, false),
    connectionTimeoutMs,
    syntheticDays,
  };
}

module.exports = { loadConfig };
