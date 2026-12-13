'use strict';

const fs = require('fs');
const path = require('path');
const { loadConfig } = require('../backend/src/config/env');
const { createPool } = require('../backend/src/config/db');
const { SOURCE_LABEL } = require('../backend/src/config/source');

const SCHEMA_PATH = path.resolve(__dirname, '../database/schema.sql');
const MAX_ATTEMPTS = 5;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDatabase(pool) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_ATTEMPTS) {
        console.log(`[db:init] PostgreSQL not ready (attempt ${attempt}/${MAX_ATTEMPTS}); retrying in 1s...`);
        await wait(1000);
      }
    }
  }

  throw lastError;
}

async function main() {
  let config;
  try {
    config = loadConfig();
  } catch (error) {
    console.error(`[db:init] ${error.message}`);
    process.exit(1);
  }

  const pool = createPool(config);

  try {
    await waitForDatabase(pool);

    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    await pool.query(schema);

    const parsed = new URL(config.databaseUrl);
    console.log('');
    console.log('[db:init] Schema applied successfully.');
    console.log(`[db:init] Target: ${parsed.hostname}:${parsed.port || 5432}${parsed.pathname}`);
    console.log('[db:init] Tables: analytics.website_sessions, analytics.refresh_runs');
    console.log(`[db:init] ${SOURCE_LABEL}`);
    console.log('');
  } catch (error) {
    console.error(`[db:init] Failed: ${error.code || 'UNKNOWN'} ${error.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
