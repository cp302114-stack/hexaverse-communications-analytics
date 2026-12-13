'use strict';

const path = require('path');
const express = require('express');

const { DATA_MODE, SOURCE_LABEL } = require('./config/source');
const { createRefreshController } = require('./controllers/refresh.controller');
const { createRefreshRoutes, createHealthRoutes } = require('./routes/refresh.routes');
const { createSyntheticSource } = require('./services/syntheticGa4Source');
const { safeMeta } = require('./services/refreshService');
const { AppError } = require('./utils/errors');

function createApp({ pool, config, logger, source }) {
  const app = express();
  const activeSource =
    source || createSyntheticSource({ defaultDays: config.syntheticDays || 30 });

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb', strict: true }));

  app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on('finish', () => {
      logger.info('HTTP request', {
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - startedAt,
      });
    });
    res.setHeader('X-ASIP-Data-Mode', DATA_MODE);
    res.setHeader('X-ASIP-Source-Label', encodeURIComponent(SOURCE_LABEL));
    next();
  });

  app.use(express.static(path.join(__dirname, 'public')));

  const controller = createRefreshController({ pool, source: activeSource, logger });

  app.get('/api', (req, res) => {
    res.status(200).json({
      name: 'CWS ASIP — Milestone 2 Task 2 Automatic Source Refresh',
      status: 'READY',
      ...safeMeta(),
      endpoints: {
        refresh: 'POST /api/refresh/website-sessions',
        storedSessions: 'GET /api/website-sessions?limit=31',
        refreshHistory: 'GET /api/refresh/runs?limit=10',
        health: 'GET /api/health',
      },
      note:
        'This workflow uses a locally generated synthetic GA4-style source. ' +
        'A live GA4 Data API integration is documented but NOT authorized or connected.',
    });
  });

  app.use('/api', createRefreshRoutes({ controller }));
  app.use('/api', createHealthRoutes({ controller }));

  app.use((req, res) => {
    res.status(404).json({
      ...safeMeta(),
      error: { code: 'NOT_FOUND', message: `No API route matches ${req.method} ${req.path}.` },
    });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      res.status(400).json({
        ...safeMeta(),
        error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
      });
      return;
    }

    if (error.type === 'entity.too.large') {
      res.status(413).json({
        ...safeMeta(),
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body cannot exceed 100 KB.' },
      });
      return;
    }

    if (error instanceof AppError) {
      res.status(error.status).json({
        ...safeMeta(),
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      });
      return;
    }

    logger.error('Unhandled API error', {
      code: error.code || 'UNKNOWN',
      message: error.message,
    });

    res.status(500).json({
      ...safeMeta(),
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred. No credentials or connection details are exposed.',
      },
    });
  });

  return app;
}

module.exports = { createApp };
