'use strict';

/**
 * Runtime secret registry and text redaction. Values registered here are
 * scrubbed from log messages and errors before they are written anywhere.
 */
const registeredSecrets = new Set();
const MIN_SECRET_LENGTH = 4;

function registerSecret(value) {
  if (typeof value !== 'string') return;
  const trimmed = value.trim();
  if (trimmed.length >= MIN_SECRET_LENGTH) registeredSecrets.add(trimmed);
}

function registerSecretsFromUrl(connectionString) {
  if (typeof connectionString !== 'string' || !connectionString.trim()) return;
  const url = connectionString.trim();
  registerSecret(url);
  try {
    const parsed = new URL(url);
    if (parsed.password) {
      registerSecret(parsed.password);
      try {
        registerSecret(decodeURIComponent(parsed.password));
      } catch {
        // Keep the raw password registered if it is not valid percent-encoding.
      }
    }
  } catch {
    // The URL validator reports malformed URLs separately.
  }
}

function resetRegisteredSecrets() {
  registeredSecrets.clear();
}

function redactText(value) {
  if (value === undefined || value === null) return value;
  let text = String(value);

  const ordered = Array.from(registeredSecrets).sort((a, b) => b.length - a.length);
  for (const secret of ordered) {
    if (text.includes(secret)) text = text.split(secret).join('[redacted]');
  }

  text = text.replace(/\b(postgres(?:ql)?:\/\/)([^:\s/@]+):([^@\s/]+)@/gi, '$1$2:[redacted]@');
  text = text.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, '$1 [redacted]');
  text = text.replace(
    /\b(password|passwd|pwd|token|secret|client_secret|refresh_token|api[_-]?key|authorization|connection[_-]?string)(\s*[:=]\s*)([^\s,;]+)/gi,
    '$1$2[redacted]'
  );

  return text;
}

module.exports = {
  registerSecret,
  registerSecretsFromUrl,
  resetRegisteredSecrets,
  redactText,
};
