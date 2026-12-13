'use strict';

const path = require('path');
const dotenv = require('dotenv');

// Always load the task folder's .env, regardless of the shell's current directory.
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function toBoolean(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function loadConfig(env = process.env) {
  const databaseUrl = String(env.DATABASE_URL || '').trim();
  if (!databaseUrl) {
    const error = new Error(
      'DATABASE_URL is not set. Copy .env.example to .env and fill in your PostgreSQL connection string.'
    );
    error.code = 'CONFIG_ERROR';
    throw error;
  }

  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error('PORT must be an integer between 1 and 65535.');
    error.code = 'CONFIG_ERROR';
    throw error;
  }

  const syntheticDays = Number(env.SYNTHETIC_REFRESH_DAYS || 30);
  if (!Number.isInteger(syntheticDays) || syntheticDays < 1 || syntheticDays > 366) {
    const error = new Error('SYNTHETIC_REFRESH_DAYS must be an integer between 1 and 366.');
    error.code = 'CONFIG_ERROR';
    throw error;
  }

  const connectionTimeoutMs = Number(env.PG_CONNECTION_TIMEOUT_MS || 5000);
  if (!Number.isInteger(connectionTimeoutMs) || connectionTimeoutMs < 100) {
    const error = new Error('PG_CONNECTION_TIMEOUT_MS must be an integer of at least 100.');
    error.code = 'CONFIG_ERROR';
    throw error;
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
