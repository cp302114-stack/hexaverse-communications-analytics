'use strict';

const { checkDatabase } = require('../config/db');
const { executeRefresh, safeMeta } = require('../services/refreshService');
const repository = require('../services/websiteSessionsRepository');
const { ValidationError } = require('../utils/errors');

function parseLimit(value, fallback = 14) {
  if (value === undefined) return fallback;

  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 366) {
    throw new ValidationError('limit must be an integer between 1 and 366.', [
      { index: null, field: 'limit', message: `received ${JSON.stringify(value)}.` },
    ]);
  }

  return limit;
}

function createRefreshController({ pool, source, logger }) {
  return {
    async refresh(req, res, next) {
      try {
        const summary = await executeRefresh({ pool, source, payload: req.body, logger });
        res.status(200).json(summary);
      } catch (error) {
        next(error);
      }
    },

    async listSessions(req, res, next) {
      try {
        const limit = parseLimit(req.query.limit, 14);
        const records = await repository.listWebsiteSessions(pool, limit);

        res.status(200).json({
          ...safeMeta(),
          count: records.length,
          records,
        });
      } catch (error) {
        next(error);
      }
    },

    async listRuns(req, res, next) {
      try {
        const limit = parseLimit(req.query.limit, 10);
        const runs = await repository.listRefreshRuns(pool, limit);

        res.status(200).json({
          ...safeMeta(),
          count: runs.length,
          runs,
        });
      } catch (error) {
        next(error);
      }
    },

    async health(req, res) {
      try {
        await checkDatabase(pool);
        res.status(200).json({
          status: 'ok',
          database: 'up',
          ...safeMeta(),
          uptimeSeconds: Math.round(process.uptime()),
        });
      } catch (error) {
        res.status(503).json({
          status: 'degraded',
          database: 'down',
          ...safeMeta(),
          message: 'PostgreSQL is not reachable. Refresh requests will return 503.',
        });
      }
    },
  };
}

module.exports = { createRefreshController, parseLimit };
