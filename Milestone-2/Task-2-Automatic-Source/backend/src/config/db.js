'use strict';

const { Pool } = require('pg');

// Errors that mean "PostgreSQL cannot be reached / is not usable right now".
const UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EPIPE',
  'ENOTFOUND',
  'EHOSTUNREACH',
  'ETIMEDOUT',
  '08000', // connection_exception
  '08001', // sqlclient_unable_to_establish_sqlconnection
  '08003', // connection_does_not_exist
  '08006', // connection_failure
  '08004', // sqlserver_rejected_establishment_of_sqlconnection
  '57P01', // admin_shutdown
  '57P02', // crash_shutdown
  '57P03', // cannot_connect_now
  '53300', // too_many_connections
  '28P01', // invalid_password (configuration problem; do not expose details)
  '3D000', // invalid_catalog_name (database does not exist)
]);

function createPool(config) {
  const pool = new Pool({
    connectionString: config.databaseUrl,
    ssl: config.pgSsl ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: config.connectionTimeoutMs || 5000,
    max: 10,
    idleTimeoutMillis: 30000,
  });

  // An idle client can fail after the server shuts down. Log without the
  // connection string so credentials never reach the logs.
  pool.on('error', (error) => {
    console.error(`[db] idle client error: ${error.code || 'UNKNOWN'} ${error.message}`);
  });

  return pool;
}

async function checkDatabase(pool) {
  const result = await pool.query('SELECT 1 AS ok');
  return result.rows[0].ok === 1;
}

function isDatabaseUnavailableError(error) {
  if (!error) return false;
  if (UNAVAILABLE_CODES.has(error.code)) return true;

  const message = String(error.message || '');
  return (
    /ECONNREFUSED|ECONNRESET|EPIPE|ENOTFOUND|EHOSTUNREACH|ETIMEDOUT/i.test(message) ||
    /connection terminated|connection closed|server closed the connection|client has encountered a connection error/i.test(
      message
    )
  );
}

module.exports = { createPool, checkDatabase, isDatabaseUnavailableError };
