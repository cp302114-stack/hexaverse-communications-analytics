'use strict';

/**
 * Only log safe, caller-provided fields. Keys that could carry connection
 * strings, passwords, tokens, or authorization headers are redacted even if a
 * caller accidentally passes them. Values registered as secrets and common
 * credential shapes are also scrubbed from free-text messages.
 */
const { redactText } = require('./redaction');

const SENSITIVE_KEYS = [
  'password',
  'databaseurl',
  'database_url',
  'token',
  'secret',
  'authorization',
  'connectionstring',
  'clientsecret',
  'refresh_token',
  'apikey',
];

function sanitize(value) {
  if (Array.isArray(value)) return value.map(sanitize);
  if (!value || typeof value !== 'object') {
    return typeof value === 'string' ? redactText(value) : value;
  }

  const clean = {};
  for (const [key, item] of Object.entries(value)) {
    const normalized = key.toLowerCase().replace(/[-\s]/g, '');
    if (SENSITIVE_KEYS.includes(normalized)) {
      clean[key] = '[redacted]';
    } else if (item instanceof Error) {
      clean[key] = { name: item.name, code: item.code, message: redactText(item.message) };
    } else {
      clean[key] = sanitize(item);
    }
  }
  return clean;
}

function createLogger({ silent = false } = {}) {
  function write(level, message, meta) {
    if (silent) return;
    const timestamp = new Date().toISOString();
    const suffix = meta ? ` ${JSON.stringify(sanitize(meta))}` : '';
    const line = `[${timestamp}] ${level.toUpperCase()} ${redactText(message)}${suffix}`;
    if (level === 'error') console.error(line);
    else console.log(line);
  }

  return {
    info: (message, meta) => write('info', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    error: (message, meta) => write('error', message, meta),
  };
}

module.exports = { createLogger, sanitize };
