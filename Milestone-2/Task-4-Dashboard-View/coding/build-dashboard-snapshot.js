'use strict';

const fs = require('node:fs');
const path = require('node:path');

const connectors = require('./dashboard-connectors');
const { buildDashboardHtml } = require('./build-dashboard');

const OUTPUT_DIR = path.join(__dirname, 'public');
const OUTPUT_HTML = path.join(OUTPUT_DIR, 'dashboard.html');
const OUTPUT_JSON = path.join(OUTPUT_DIR, 'dashboard-data.json');

async function writeDashboardSnapshot(options = {}) {
  const data = await connectors.buildDashboardData({
    task2BaseUrl: options.task2BaseUrl || process.env.TASK2_API_URL,
    task3BaseUrl: options.task3BaseUrl || process.env.TASK3_API_URL,
    timeoutMs: options.timeoutMs || (process.env.UPSTREAM_TIMEOUT_MS ? Number(process.env.UPSTREAM_TIMEOUT_MS) : 700),
    dataDir: options.dataDir,
  });
  const html = buildDashboardHtml(data);
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_HTML, html, 'utf8');
  fs.writeFileSync(OUTPUT_JSON, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return { outputHtml: OUTPUT_HTML, outputJson: OUTPUT_JSON, bytes: Buffer.byteLength(html, 'utf8'), data };
}

if (require.main === module) {
  writeDashboardSnapshot()
    .then((result) => {
      const d1 = result.data.connections.websiteSessions;
      const d2 = result.data.connections.emailOpenRate;
      console.log(`Wrote ${result.outputHtml} (${result.bytes} bytes)`);
      console.log(`Wrote ${result.outputJson}`);
      console.log(`D1 connection: ${d1.badge} — ${d1.originUsed}`);
      console.log(`D1 source/refresh: ${result.data.sourceRefresh.websiteSessions.sourcePlatform} · ${result.data.sourceRefresh.websiteSessions.refreshModeDisplay} · last refreshed ${result.data.sourceRefresh.websiteSessions.lastRefreshLabel}`);
      if (d1.usedFallback) console.log(`D1 fallback reason: ${d1.fallbackReason}`);
      console.log(`D2 connection: ${d2.badge} — ${d2.originUsed}`);
      console.log(`D2 source/refresh: ${result.data.sourceRefresh.emailOpenRate.sourcePlatform} · ${result.data.sourceRefresh.emailOpenRate.refreshModeDisplay} · last uploaded ${result.data.sourceRefresh.emailOpenRate.lastRefreshLabel}`);
      if (d2.usedFallback) console.log(`D2 fallback reason: ${d2.fallbackReason}`);
      console.log(`Website Sessions total: ${result.data.websiteSessions.totals.sessions} (${result.data.websiteSessions.dataLabel})`);
      console.log(`Email Open Rate headline: ${result.data.emailOpenRate.totals.weightedOpenRateDisplay} (${result.data.emailOpenRate.dataLabel})`);
    })
    .catch((error) => {
      console.error(`Failed to build dashboard snapshot: ${error.message}`);
      process.exit(1);
    });
}

module.exports = {
  OUTPUT_DIR,
  OUTPUT_HTML,
  OUTPUT_JSON,
  writeDashboardSnapshot,
};
