'use strict';

const crypto = require('crypto');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const EmbeddedPostgres = require('embedded-postgres').default;
const { Pool } = require('pg');

const SCHEMA_SQL = fs.readFileSync(path.resolve(__dirname, '../../database/schema.sql'), 'utf8');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/**
 * Starts a throwaway real PostgreSQL 18 cluster for the integration suite.
 * The data directory lives in the OS temp folder and is deleted afterwards.
 */
async function startTestDatabase() {
  const databaseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asip-m2t2-pg-'));
  const port = await getFreePort();
  const password = crypto.randomBytes(24).toString('hex');

  const postgres = new EmbeddedPostgres({
    databaseDir,
    port,
    user: 'postgres',
    password,
    persistent: false,
    // PG18's default worker IO leaves an orphan process on Windows after stop().
    postgresFlags: ['-c', 'io_method=sync'],
    onLog: () => {},
    onError: () => {},
  });

  await postgres.initialise();
  await postgres.start();
  await postgres.createDatabase('asip_test');

  const pool = new Pool({
    connectionString: `postgresql://postgres:${password}@127.0.0.1:${port}/asip_test`,
    max: 5,
    connectionTimeoutMillis: 3000,
  });
  pool.on('error', () => {});

  await pool.query(SCHEMA_SQL);

  let postgresRunning = true;

  async function stopPostgres() {
    if (!postgresRunning) {
      return;
    }
    postgresRunning = false;
    await postgres.stop().catch(() => {});
  }

  return {
    pool,
    connectionString: `postgresql://postgres:${password}@127.0.0.1:${port}/asip_test`,
    stopPostgres,
    async stop() {
      await stopPostgres();
      try {
        await pool.end();
      } catch {
        // Ignore cleanup errors so the temporary cluster is still removed.
      }
      fs.rmSync(databaseDir, { recursive: true, force: true });
    },
  };
}

module.exports = { startTestDatabase, getFreePort };
