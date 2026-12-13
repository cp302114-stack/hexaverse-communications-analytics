'use strict';

const express = require('express');

function createRefreshRoutes({ controller }) {
  const router = express.Router();

  router.post('/refresh/website-sessions', controller.refresh);
  router.get('/website-sessions', controller.listSessions);
  router.get('/refresh/runs', controller.listRuns);

  return router;
}

function createHealthRoutes({ controller }) {
  const router = express.Router();
  router.get('/health', controller.health);
  return router;
}

module.exports = { createRefreshRoutes, createHealthRoutes };
