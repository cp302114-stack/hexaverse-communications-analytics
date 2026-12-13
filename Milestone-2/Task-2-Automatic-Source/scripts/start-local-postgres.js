'use strict';

/**
 * Optional zero-install local PostgreSQL for teammates who do not have a
 * PostgreSQL server. It runs the real PostgreSQL engine from node_modules on
 * localhost only. Data lives in .local-postgres/ and is gitignored.
 *
 * This database is local development infrastructure, not CWS infrastructure.
 */

const fs = require('fs');
const path = require('path');
const EmbeddedPostgres = require('embedded-postgres').default;

const DATA_DIR = path.resolve(__dirname, '../.local-postgres/data');
const PORT = Number(process.env.LOCAL_PG_PORT || 55432);
const USER = 'postgres';
const PASSWORD = 'local_dev_password';
const DATABASE = 'cws_asip';

async function main() {
  const alreadyInitialised = fs.existsSync(path.join(DATA_DIR, 'PG_VERSION'));

  const postgres = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    port: PORT,
    user: USER,
    password: PASSWORD,
    persistent: true,
    onLog: (message) => {
      const text = String(message).trim();
      if (text) console.log(`[local-postgres] ${text.split('\n')[0]}`);
    },
    onError: (message) => console.error(`[local-postgres] ${String(message).slice(0, 300)}`),
  });

  if (!alreadyInitialised) {
    console.log('[local-postgres] Initialising a new local cluster...');
    await postgres.initialise();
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
  console.log('Add this line to .env:');
  console.log(`DATABASE_URL=postgresql://${USER}:${PASSWORD}@127.0.0.1:${PORT}/${DATABASE}`);
  console.log('');
  console.log('Then run: npm run db:init');
  console.log('Press Ctrl+C to stop the local database.');
  console.log('');
  console.log('SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.');

  let stopping = false;
  async function shutdown() {
    if (stopping) return;
    stopping = true;
    console.log('\n[local-postgres] Stopping...');
    try {
      await postgres.stop();
    } catch (error) {
      console.error(`[local-postgres] Stop warning: ${error.message}`);
    }
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error(`[local-postgres] Failed: ${error.code || 'UNKNOWN'} ${error.message}`);
  process.exit(1);
});
