'use strict';

/**
 * Only log safe, caller-provided fields. Keys that could carry connection
 * strings, passwords, tokens, or authorization headers are redacted even if a
 * caller accidentally passes them.
 */
const SENSITIVE_KEYS = ['password', 'databaseurl', 'database_url', 'token', 'secret', 'authorization', 'connectionstring'];

function sanitize(value) {
  if (Array.isArray(value)) return value.map(sanitize);
  if (!value || typeof value !== 'object') return value;

  const clean = {};
  for (const [key, item] of Object.entries(value)) {
    if (SENSITIVE_KEYS.includes(key.toLowerCase())) {
      clean[key] = '[redacted]';
    } else if (item instanceof Error) {
      clean[key] = { name: item.name, code: item.code, message: item.message };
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
    const line = `[${timestamp}] ${level.toUpperCase()} ${message}${suffix}`;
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
