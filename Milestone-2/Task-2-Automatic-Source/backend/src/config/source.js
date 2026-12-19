'use strict';

/**
 * Single source of truth for the source and metric this task implements.
 * The label and disclaimer are written to every API response and database row
 * so every response is clearly identified as using the synthetic dataset.
 */
const SOURCE_SYSTEM = 'GA4';
const SOURCE_SYSTEM_LABEL = 'Google Analytics 4';
const METRIC_KEY = 'website_sessions';
const METRIC_LABEL = 'Website Sessions';
const DATA_MODE = 'SYNTHETIC';
const SOURCE_LABEL = 'SYNTHETIC DATASET.';
const DISCLAIMER =
  'SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.';
const LIVE_INTEGRATION_STATUS = 'PENDING_AUTHORIZATION';

module.exports = {
  SOURCE_SYSTEM,
  SOURCE_SYSTEM_LABEL,
  METRIC_KEY,
  METRIC_LABEL,
  DATA_MODE,
  SOURCE_LABEL,
  DISCLAIMER,
  LIVE_INTEGRATION_STATUS,
};
