'use strict';

const { beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');

const { loadConfig } = require('../../backend/src/config/env');
const { summarizeCredentials } = require('../../backend/src/config/credentials');
const { redactText, resetRegisteredSecrets } = require('../../backend/src/utils/redaction');
const { sanitize } = require('../../backend/src/utils/logger');
const { scanText, runChecks } = require('../../scripts/verify-secret-hygiene');

function randomSecret() {
  return `s_${crypto.randomBytes(12).toString('hex')}`;
}

function databaseUrlWith(secret) {
  return `postgresql://appuser:${secret}@127.0.0.1:5432/appdb`;
}

beforeEach(() => {
  resetRegisteredSecrets();
});

describe('credential status summary', () => {
  it('reports configured status without exposing credential values', () => {
    const secret = randomSecret();
    const summary = summarizeCredentials({ DATABASE_URL: databaseUrlWith(secret) });
    const serialized = JSON.stringify(summary);

    assert.equal(serialized.includes(secret), false);
    assert.equal(serialized.includes('postgresql://'), false);
    assert.equal(summary.find((item) => item.name === 'DATABASE_URL').status, 'CONFIGURED');
    assert.equal(summary.find((item) => item.name === 'GA4_CLIENT_SECRET').status, 'NOT SET');
    assert.equal(summary.find((item) => item.name === 'GA4_CLIENT_SECRET').required, false);
  });

  it('distinguishes missing and placeholder database credentials', () => {
    assert.equal(summarizeCredentials({}).find((item) => item.name === 'DATABASE_URL').status, 'MISSING');
    const placeholder = summarizeCredentials({
      DATABASE_URL: 'postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_HOST:5432/YOUR_DATABASE',
    });
    assert.equal(placeholder.find((item) => item.name === 'DATABASE_URL').status, 'PLACEHOLDER');
  });
});

describe('configuration loading', () => {
  it('validates required credentials and accepts a configured connection string', () => {
    const url = databaseUrlWith(randomSecret());

    assert.throws(() => loadConfig({}), /DATABASE_URL is not set/);
    assert.throws(
      () => loadConfig({ DATABASE_URL: 'postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_HOST:5432/YOUR_DATABASE' }),
      /placeholder/
    );
    assert.throws(() => loadConfig({ DATABASE_URL: 'http://example.com/db' }), /postgresql/);
    assert.throws(() => loadConfig({ DATABASE_URL: url, PORT: '99999' }), /PORT/);

    const config = loadConfig({
      DATABASE_URL: url,
      PORT: '4000',
      SYNTHETIC_REFRESH_DAYS: '14',
    });
    assert.equal(config.databaseUrl, url);
    assert.equal(config.port, 4000);
    assert.equal(config.syntheticDays, 14);
  });
});

describe('secret redaction', () => {
  it('scrubs registered connection strings, passwords, and bearer tokens from text', () => {
    const secret = randomSecret();
    const url = databaseUrlWith(secret);
    loadConfig({ DATABASE_URL: url });

    const fromUrl = redactText(`connection failed for ${url}`);
    assert.equal(fromUrl.includes(secret), false);
    assert.match(fromUrl, /\[redacted\]/);

    const fromKey = redactText(`password=${secret} token=${secret}`);
    assert.equal(fromKey.includes(secret), false);

    const bearer = redactText('Authorization: Bearer abc.def-123');
    assert.equal(bearer.includes('abc.def-123'), false);
    assert.match(bearer, /Authorization: \[redacted\]/);
  });

  it('sanitizes logger metadata and error messages without dropping structure', () => {
    const secret = randomSecret();
    const url = databaseUrlWith(secret);
    loadConfig({ DATABASE_URL: url });

    const sanitized = sanitize({
      databaseUrl: url,
      nested: { token: 'plain-token-value', message: `failed for ${url}` },
      error: new Error(`boom ${secret}`),
    });
    const serialized = JSON.stringify(sanitized);

    assert.equal(serialized.includes(secret), false);
    assert.equal(serialized.includes('plain-token-value'), false);
    assert.equal(sanitized.databaseUrl, '[redacted]');
    assert.equal(sanitized.nested.token, '[redacted]');
    assert.equal(sanitized.error.message.includes('[redacted]'), true);
  });
});

describe('secret hygiene scanner', () => {
  it('detects credential-shaped values and allows env template placeholders', () => {
    const secret = randomSecret();
    const fakeGoogleKey = ['AI', 'za', crypto.randomBytes(18).toString('hex')].join('');

    assert.equal(
      scanText(`const key = '${fakeGoogleKey}';`, 'fixture.js').some((m) => m.pattern === 'google-api-key'),
      true
    );
    assert.equal(
      scanText(`DATABASE_URL=${databaseUrlWith(secret)}`, 'fixture.txt').some(
        (m) => m.pattern === 'connection-string-with-password'
      ),
      true
    );
    assert.deepEqual(
      scanText(
        'DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_HOST:5432/YOUR_DATABASE',
        '.env.example'
      ),
      []
    );
  });

  it('passes on the project files, gitignore rules, and .env.example', () => {
    const report = runChecks();
    assert.equal(report.ok, true, report.failures.join('; '));
    assert.ok(report.scannedFiles > 10);
  });
});
