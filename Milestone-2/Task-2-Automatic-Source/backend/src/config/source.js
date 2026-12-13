'use strict';

/**
 * Single source of truth for the source and metric this task implements.
 * The label and disclaimer are written to every API response and database row
 * so synthetic data can never be mistaken for a live CWS platform connection.
 */
const SOURCE_SYSTEM = 'GA4';
const SOURCE_SYSTEM_LABEL = 'Google Analytics 4';
const METRIC_KEY = 'website_sessions';
const METRIC_LABEL = 'Website Sessions';
const DATA_MODE = 'SYNTHETIC';
const SOURCE_LABEL = 'SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS.';
const DISCLAIMER =
  'SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS. ' +
  'These daily website session values are generated locally by a synthetic GA4-style test source. ' +
  'No CWS GA4 property, Google credential, or Google API is used.';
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
