'use strict';

const { loadConfig } = require('./config/env');
const { summarizeCredentials } = require('./config/credentials');
const { createPool, checkDatabase } = require('./config/db');
const { createLogger } = require('./utils/logger');
const { createApp } = require('./app');
const { SOURCE_LABEL, LIVE_INTEGRATION_STATUS } = require('./config/source');

async function main() {
  let config;

  try {
    config = loadConfig();
  } catch (error) {
    console.error(`[config] ${error.message}`);
    process.exit(1);
  }

  const logger = createLogger();
  const credentialSummary = summarizeCredentials();
  logger.info('Credential status', {
    variables: credentialSummary.map((item) => `${item.name}=${item.status}`),
  });
  const pool = createPool(config);

  try {
    await checkDatabase(pool);
    logger.info('PostgreSQL connection verified');
  } catch (error) {
    logger.error('PostgreSQL is not reachable at startup', { code: error.code || 'UNKNOWN' });
    logger.warn('The API will still start; refresh requests will return 503 until PostgreSQL is available.');
  }

  const app = createApp({ pool, config, logger });
  const server = app.listen(config.port, () => {
    console.log('');
    console.log('============================================================');
    console.log(' CWS ASIP — Milestone 2, Task 2: Automatic Source Refresh');
    console.log(` API:       http://localhost:${config.port}`);
    console.log(' Source:    GA4 website_sessions (daily)');
    console.log(' Data mode: SYNTHETIC');
    console.log(' Secrets:   loaded from environment/.env (values never displayed)');
    console.log(` ${SOURCE_LABEL}`);
    console.log(` GA4 live integration: ${LIVE_INTEGRATION_STATUS}`);
    console.log('============================================================');
    console.log('');
  });

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`Received ${signal}; shutting down`);

    server.close(async () => {
      try {
        await pool.end();
      } finally {
        process.exit(0);
      }
    });

    setTimeout(() => process.exit(1), 5000).unref();
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error('[startup] Unexpected failure:', error.code || 'UNKNOWN', error.message);
  process.exit(1);
});
