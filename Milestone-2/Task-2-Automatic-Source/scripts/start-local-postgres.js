'use strict';

/**
 * Optional zero-install local PostgreSQL for teammates who do not have a
 * PostgreSQL server. It runs the real PostgreSQL engine from node_modules on
 * localhost only. Data and generated local credentials live in .local-postgres/
 * and are gitignored.
 *
 * This database is local development infrastructure, not CWS infrastructure.
 * No password is hardcoded in this file and no credential is printed.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const EmbeddedPostgres = require('embedded-postgres').default;
const { redactText } = require('../backend/src/utils/redaction');

const DATA_DIR = path.resolve(__dirname, '../.local-postgres/data');
const CREDENTIALS_PATH = path.resolve(__dirname, '../.local-postgres/credentials.json');
const PORT = Number(process.env.LOCAL_PG_PORT || 55432);
const USER = 'postgres';
const DATABASE = 'cws_asip';

function readStoredPassword() {
  try {
    const stored = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
    return typeof stored.password === 'string' && stored.password ? stored.password : null;
  } catch {
    return null;
  }
}

function storeLocalCredentials(password) {
  fs.mkdirSync(path.dirname(CREDENTIALS_PATH), { recursive: true });
  const url = `postgresql://${USER}:${encodeURIComponent(password)}@127.0.0.1:${PORT}/${DATABASE}`;
  const payload = {
    note: 'Local test database only. Gitignored. Never share or commit this file.',
    username: USER,
    database: DATABASE,
    port: PORT,
    password,
    url,
  };
  fs.writeFileSync(CREDENTIALS_PATH, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
}

async function main() {
  const alreadyInitialised = fs.existsSync(path.join(DATA_DIR, 'PG_VERSION'));
  let password = process.env.LOCAL_PG_PASSWORD || readStoredPassword();

  if (!password) {
    if (alreadyInitialised) {
      console.error('[local-postgres] Existing cluster found but no local credential file exists.');
      console.error('Set LOCAL_PG_PASSWORD for that cluster, or remove .local-postgres to create a new local cluster.');
      process.exit(1);
    }
    password = crypto.randomBytes(24).toString('hex');
  }

  const postgres = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    port: PORT,
    user: USER,
    password,
    persistent: true,
    postgresFlags: ['-c', 'io_method=sync'],
    onLog: (message) => {
      const text = String(message).trim();
      if (text) console.log(`[local-postgres] ${redactText(text.split('\n')[0])}`);
    },
    onError: (message) => console.error(`[local-postgres] ${redactText(String(message).slice(0, 300))}`),
  });

  if (!alreadyInitialised) {
    console.log('[local-postgres] Initialising a new local cluster...');
    await postgres.initialise();
  }

  if (!readStoredPassword()) {
    storeLocalCredentials(password);
  }

  await postgres.start();

  try {
    await postgres.createDatabase(DATABASE);
    console.log(`[local-postgres] Created database ${DATABASE}.`);
  } catch (error) {
    if (/already exists/i.test(String(error.message))) {
      console.log(`[local-postgres] Database ${DATABASE} already exists.`);
    } else {
      throw error;
    }
  }

  console.log('');
  console.log('Local PostgreSQL is ready (localhost only).');
  console.log('');
  console.log('Connection details were saved to .local-postgres/credentials.json (gitignored, local only).');
  console.log('Copy the DATABASE_URL from that file into your own .env; it is not printed here.');
  console.log('');
  console.log('Then run: npm run db:init');
  console.log('Press Ctrl+C to stop the local database.');
  console.log('');

  let stopping = false;
  async function shutdown() {
    if (stopping) return;
    stopping = true;
    console.log('\n[local-postgres] Stopping...');
    try {
      await postgres.stop();
    } catch (error) {
      console.error(`[local-postgres] Stop warning: ${redactText(error.message)}`);
    }
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error(`[local-postgres] Failed: ${error.code || 'UNKNOWN'} ${redactText(error.message)}`);
  process.exit(1);
});
