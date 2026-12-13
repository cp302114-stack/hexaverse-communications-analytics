'use strict';

/**
 * Handover smoke test against a running API (default http://127.0.0.1:4000).
 * Every response is printed exactly as returned, with its HTTP status.
 *
 * SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.
 */

const BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:4000';

async function waitForApi() {
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      const response = await fetch(`${BASE_URL}/api/health`);
      if (response.ok) return;
    } catch {
      // Server not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`API did not become ready at ${BASE_URL}`);
}

async function call(method, path, body, expectedStatus) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = text;
  }

  console.log('');
  console.log('------------------------------------------------------------');
  console.log(`${method} ${path} -> HTTP ${response.status}`);
  console.log('------------------------------------------------------------');
  console.log(typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2));

  if (response.status !== expectedStatus) {
    throw new Error(`Expected HTTP ${expectedStatus} for ${method} ${path}, received ${response.status}`);
  }

  return payload;
}

async function main() {
  console.log('CWS ASIP — Milestone 2 Task 2 handover smoke test');
  console.log(`API: ${BASE_URL}`);
  console.log('SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.');
  console.log('GA4 live integration: PENDING AUTHORIZATION');

  await waitForApi();

  await call('GET', '/api/health', undefined, 200);
  await call('POST', '/api/refresh/website-sessions', {}, 200);
  await call('POST', '/api/refresh/website-sessions', {}, 200);
  await call('GET', '/api/website-sessions?limit=5', undefined, 200);
  await call('GET', '/api/refresh/runs?limit=5', undefined, 200);
  await call(
    'POST',
    '/api/refresh/website-sessions',
    { records: [{ reportingDate: '2026-02-30', sessions: 120 }] },
    422
  );
  await call(
    'POST',
    '/api/refresh/website-sessions',
    { records: [{ reportingDate: '2024-05-01', sessions: -5 }] },
    422
  );
  await call('POST', '/api/refresh/website-sessions', { records: [] }, 422);

  console.log('');
  console.log('Smoke test passed: success, repeatable upsert, read, and validation paths.');
  console.log('SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.');
}

main().catch((error) => {
  console.error('');
  console.error(`Smoke test failed: ${error.message}`);
  process.exit(1);
});
