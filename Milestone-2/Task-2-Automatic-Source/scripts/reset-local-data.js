'use strict';

/**
 * Deletes only the Task 2 synthetic rows from a LOCAL PostgreSQL database.
 * Refuses to run against a non-local host so it cannot be pointed at shared or
 * CWS-managed infrastructure by accident.
 */

const { loadConfig } = require('../backend/src/config/env');
const { createPool } = require('../backend/src/config/db');
const { SOURCE_LABEL } = require('../backend/src/config/source');

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

async function main() {
  if (!process.argv.includes('--yes')) {
    console.error('Refusing to delete rows. Re-run with: npm run db:reset -- --yes');
    process.exit(1);
  }

  let config;
  try {
    config = loadConfig();
  } catch (error) {
    console.error(`[db:reset] ${error.message}`);
    process.exit(1);
  }

  const parsed = new URL(config.databaseUrl);
  if (!LOCAL_HOSTS.has(parsed.hostname)) {
    console.error(`[db:reset] Refusing: ${parsed.hostname} is not a local host.`);
    process.exit(1);
  }

  const pool = createPool(config);

  try {
    await pool.query(
      'TRUNCATE analytics.refresh_runs, analytics.website_sessions RESTART IDENTITY CASCADE'
    );
    console.log(`[db:reset] Cleared Task 2 rows on ${parsed.hostname}:${parsed.port || 5432}${parsed.pathname}.`);
    console.log(`[db:reset] ${SOURCE_LABEL}`);
  } catch (error) {
    console.error(`[db:reset] Failed: ${error.code || 'UNKNOWN'} ${error.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
