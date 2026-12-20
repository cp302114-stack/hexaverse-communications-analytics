'use strict';

const register = require('./dashboard-key-information');
const connectors = require('./dashboard-connectors');
const sourceRefresh = require('./dashboard-source-refresh');
const dataSafety = require('./dashboard-data-safety');
const walkthrough = require('./dashboard-walkthrough');
const { formatInt } = require('./preview-data');

const WORKING_SCREEN_RULE_NOTES = {
  'DS-01': 'Only aggregate daily session counts and campaign totals are shown; no donor or subscriber rows are requested, stored, or displayed.',
  'DS-02': 'D1 GA4 sessions and D2 Flodesk open rate stay in separate panels; no combined cross-platform total is calculated or shown.',
  'DS-03': 'Each panel shows its source, Automatic or Manual refresh type, last refreshed or uploaded time, and the November 2026 IST reporting period.',
  'DS-04': 'SYNTHETIC DATASET. with LIVE GA4: PENDING AUTHORIZATION and SIMULATED with LIVE FLODESK: NOT CONNECTED appear on every panel; no live connection is claimed.',
  'DS-05': 'The displayed Email Open Rate is a demonstration weighted aggregation; the simple-average comparison is disclosed and the official monthly method is pending CWS confirmation (Assumption A-04).',
  'DS-06': 'Both panels cover the same November 2026 calendar month (30 of 30 days, 5 campaigns); missing data would be flagged rather than zero-filled.',
  'DS-07': 'The daily line chart uses a zero-based y-axis and the campaign bars use a zero-based 0-100% x-axis; no dual axes, 3D, or truncated scale.',
  'DS-08': 'Each chart is paired with an accessible data table containing the exact plotted values, so the screen can be read without colour or hover.',
  'DS-09': 'Six deferred measures are listed with reasons and revisit conditions and carry no placeholder, zero, or sample values.',
  'DS-10': 'This is a local-only prototype: no credentials or secrets are shown and no live platform call or production-readiness claim is made.',
  'DS-11': 'Each panel states the measure definition in plain language and what the display must not imply.',
  'DS-12': 'The Subtask 1 planning preview remains separately labelled INTENDED DISPLAY PLAN; this working screen is labelled WORKING DASHBOARD SCREEN with the same data labels.',
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${date.toISOString().slice(0, 19).replace('T', ' ')} UTC`;
}

function renderPills(items) {
  return items
    .map((pill) => `<span class="pill ${escapeHtml(pill.tone)}">${escapeHtml(pill.label)}</span>`)
    .join('');
}

function renderList(items, className = '') {
  return `<ul class="${className}">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function renderLineChart(websiteSessions) {
  const { series, totals } = websiteSessions;
  const width = 1000;
  const height = 330;
  const margin = { top: 22, right: 24, bottom: 44, left: 68 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const maxSessions = Math.max(...series.map((point) => point.sessions));
  const tickStep = maxSessions > 650 ? Math.ceil((maxSessions * 1.12) / 5 / 100) * 100 : 100;
  const tickCount = Math.max(5, Math.ceil((maxSessions * 1.12) / tickStep));
  const yMax = tickCount * tickStep;
  const xFor = (index) => margin.left + (index / (series.length - 1)) * plotWidth;
  const yFor = (sessions) => margin.top + plotHeight - (sessions / yMax) * plotHeight;
  const bottom = margin.top + plotHeight;

  const gridLines = [];
  for (let tick = 0; tick <= yMax; tick += tickStep) {
    const y = yFor(tick);
    gridLines.push(
      `<line x1="${margin.left}" y1="${y.toFixed(1)}" x2="${width - margin.right}" y2="${y.toFixed(1)}" class="grid-line" />`,
    );
    gridLines.push(
      `<text x="${margin.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="axis-label">${formatInt(tick)}</text>`,
    );
  }

  const xTickDays = new Set([1, 5, 10, 15, 20, 25, 30]);
  const xTicks = series
    .map((point, index) => {
      if (!xTickDays.has(point.day)) return '';
      const x = xFor(index).toFixed(1);
      return (
        `<line x1="${x}" y1="${bottom}" x2="${x}" y2="${bottom + 5}" class="axis-tick" />` +
        `<text x="${x}" y="${bottom + 20}" text-anchor="middle" class="axis-label">${point.day}</text>`
      );
    })
    .join('');

  const linePoints = series
    .map((point, index) => `${xFor(index).toFixed(1)},${yFor(point.sessions).toFixed(1)}`)
    .join(' ');
  const areaPoints = `${xFor(0).toFixed(1)},${bottom} ${linePoints} ${xFor(series.length - 1).toFixed(1)},${bottom}`;
  const dots = series
    .map((point, index) => {
      const x = xFor(index).toFixed(1);
      const y = yFor(point.sessions).toFixed(1);
      const cls = point.isWeekend ? 'dot weekend' : 'dot';
      return (
        `<circle cx="${x}" cy="${y}" r="3.6" class="${cls}">` +
        `<title>${escapeHtml(point.date)}: ${formatInt(point.sessions)} sessions</title></circle>`
      );
    })
    .join('');

  const peakIndex = series.findIndex((point) => point.date === totals.peak.date);

  return `
  <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart of daily Website Sessions for November 2026 from the synthetic GA4-style dataset. Total ${totals.sessions} sessions across 30 days on a zero-based y-axis.">
    ${gridLines.join('')}
    ${xTicks}
    <line x1="${margin.left}" y1="${bottom}" x2="${width - margin.right}" y2="${bottom}" class="axis-base" />
    <polygon points="${areaPoints}" class="area-fill" />
    <polyline points="${linePoints}" class="line-series" />
    ${dots}
    <text x="${xFor(peakIndex).toFixed(1)}" y="${(yFor(totals.peak.sessions) - 12).toFixed(1)}" text-anchor="middle" class="point-annotation">peak ${formatInt(totals.peak.sessions)} · ${escapeHtml(totals.peak.date)}</text>
    <text x="${margin.left}" y="${height - 6}" class="axis-title">Day of November 2026 (reporting date) · linear y-axis from 0 · SYNTHETIC DATASET.</text>
  </svg>`;
}

function renderBarChart(emailOpenRate) {
  const { campaigns } = emailOpenRate;
  const width = 1000;
  const height = 320;
  const margin = { top: 14, right: 86, bottom: 46, left: 336 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const rowHeight = plotHeight / campaigns.length;
  const barHeight = Math.min(30, rowHeight - 14);
  const xFor = (pct) => margin.left + (pct / 100) * plotWidth;
  const bottom = margin.top + plotHeight;

  const gridLines = [];
  [0, 20, 40, 60, 80, 100].forEach((tick) => {
    const x = xFor(tick).toFixed(1);
    gridLines.push(
      `<line x1="${x}" y1="${margin.top}" x2="${x}" y2="${bottom}" class="grid-line" />` +
        `<line x1="${x}" y1="${bottom}" x2="${x}" y2="${bottom + 5}" class="axis-tick" />` +
        `<text x="${x}" y="${bottom + 20}" text-anchor="middle" class="axis-label">${tick}%</text>`,
    );
  });

  const bars = campaigns
    .map((campaign, index) => {
      const yCenter = margin.top + rowHeight * index + rowHeight / 2;
      const y = (yCenter - barHeight / 2).toFixed(1);
      const labelY = (yCenter + 4).toFixed(1);
      const barWidth = Math.max(2, (campaign.computedOpenRatePct / 100) * plotWidth);
      const shortName = campaign.campaignName.replace(/^\[SIMULATED\]\s*/, '');
      return (
        `<text x="${margin.left - 12}" y="${labelY}" text-anchor="end" class="bar-label">${escapeHtml(shortName)}</text>` +
        `<rect x="${margin.left}" y="${y}" width="${barWidth.toFixed(1)}" height="${barHeight}" rx="3" class="bar-rect">` +
        `<title>${escapeHtml(campaign.campaignName)} · sent ${escapeHtml(campaign.sendDate)} · ${formatInt(campaign.emailsDelivered)} delivered · ${formatInt(campaign.uniqueOpens)} unique opens · ${escapeHtml(campaign.computedDisplay)}</title></rect>` +
        `<text x="${(margin.left + barWidth + 8).toFixed(1)}" y="${labelY}" class="bar-value">${escapeHtml(campaign.computedDisplay)}</text>`
      );
    })
    .join('');

  return `
  <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Horizontal bar chart of Email Open Rate by campaign for November 2026 from the simulated Flodesk campaign sample. Five campaigns ordered by send date: ${campaigns
    .map((c) => `${escapeHtml(c.campaignName)} ${escapeHtml(c.computedDisplay)}`)
    .join('; ')}.">
    ${gridLines.join('')}
    <line x1="${margin.left}" y1="${margin.top}" x2="${margin.left}" y2="${bottom}" class="axis-base" />
    ${bars}
    <text x="${margin.left}" y="${height - 6}" class="axis-title">Computed open rate (unique_opens ÷ emails_delivered × 100) · linear x-axis 0–100% · SIMULATED</text>
  </svg>`;
}

function renderDailyTable(series) {
  const rows = series
    .map(
      (point) =>
        `<tr><td>${escapeHtml(point.date)}</td><td class="num">${formatInt(point.sessions)}</td></tr>`,
    )
    .join('');
  return `
  <div class="table-scroll">
  <table class="data-table compact">
    <thead><tr><th>Reporting date</th><th class="num">Website Sessions</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  </div>`;
}

function renderCampaignTable(campaigns) {
  const rows = campaigns
    .map(
      (c) => `
      <tr>
        <td class="campaign-cell"><strong>${escapeHtml(c.campaignName)}</strong><span class="sub">${escapeHtml(c.campaignId)} · ${escapeHtml(c.dataLabel)}</span></td>
        <td>${escapeHtml(c.sendDate)}</td>
        <td class="num">${formatInt(c.emailsDelivered)}</td>
        <td class="num">${formatInt(c.uniqueOpens)}</td>
        <td class="num">${escapeHtml(c.reportedDisplay)}</td>
        <td class="num"><strong>${escapeHtml(c.computedDisplay)}</strong></td>
        <td><span class="match-chip">${c.matchesInput ? 'MATCH' : 'REVIEW'}</span></td>
      </tr>`,
    )
    .join('');
  return `
  <div class="table-scroll">
  <table class="data-table">
    <thead>
      <tr>
        <th>Campaign</th><th>Send date</th><th class="num">Emails delivered</th><th class="num">Unique opens</th>
        <th class="num">Reported rate</th><th class="num">Computed rate</th><th>Result</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  </div>`;
}

function renderDeferredTable(deferredMeasures) {
  const rows = deferredMeasures
    .map(
      (m) => `
      <tr>
        <td><strong>${escapeHtml(m.measureName)}</strong>${m.supportingOnly ? '<span class="sub">Supporting measure only — not a core metric</span>' : ''}</td>
        <td>${escapeHtml(m.sourcePlatform)}</td>
        <td>${escapeHtml(m.unit)}</td>
        <td>${escapeHtml(m.reasonDeferred)}</td>
        <td>${escapeHtml(m.revisitWhen)}</td>
      </tr>`,
    )
    .join('');
  return `
  <div class="table-scroll">
  <table class="data-table">
    <thead>
      <tr><th>Deferred measure</th><th>Source</th><th>Unit</th><th>Why it is not on this first dashboard</th><th>Revisit when</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  </div>`;
}

function renderSensitiveDataCheck(ds) {
  const charts = Array.isArray(ds.checkedCharts) ? ds.checkedCharts : [];
  const chartRows = charts
    .map(
      (chart) => `
      <tr>
        <td><strong>${escapeHtml(chart.displayId)}</strong></td>
        <td>${escapeHtml(chart.measureName)}</td>
        <td>${escapeHtml(chart.chartType)}</td>
        <td>${escapeHtml(chart.aggregateGranularity)}<span class="sub">${escapeHtml(chart.inputFile)} · ${escapeHtml((chart.inputColumns || []).join(', '))}</span></td>
        <td><span class="match-chip">PASS</span><span class="sub">${escapeHtml(chart.result)}</span></td>
      </tr>`,
    )
    .join('');
  return `
    <div class="sensitive-check" data-task-ref="${escapeHtml(ds.taskRef)}" aria-label="${escapeHtml(ds.doneWhen)}">
      <div class="sensitive-head">
        <div>
          <div class="card-kicker">Sensitive data check · ${escapeHtml(ds.taskRef)}</div>
          <h3>Donor personal data check — every displayed chart reviewed</h3>
        </div>
        <div class="sensitive-badges">
          <span class="sensitive-badge">${escapeHtml(ds.badge)}</span>
          <span class="sensitive-badge alt">${escapeHtml(dataSafety.DATA_SAFETY_AGGREGATE_BADGE)}</span>
          <span class="sensitive-badge alt">${escapeHtml(dataSafety.DATA_SAFETY_NO_EVIDENCE_BADGE)}</span>
        </div>
      </div>
      <p class="sensitive-confirmation"><strong>Confirmed:</strong> ${escapeHtml(ds.confirmation)}</p>
      <p class="sensitive-summary">${escapeHtml(ds.method)} Only the aggregate values, labels, and check results are recorded; no donor records are used or uploaded as evidence.</p>
      <div class="table-scroll">
      <table class="data-table compact sensitive-table">
        <thead><tr><th>Display</th><th>Measure</th><th>Chart / display checked</th><th>Aggregate data reviewed</th><th>Result</th></tr></thead>
        <tbody>${chartRows}</tbody>
      </table>
      </div>
      <div class="two-col sensitive-cols">
        <div>
          <h3>Sensitive-data protections applied</h3>
          ${renderList([
            'Aggregate-only inputs: D1 daily session totals and D2 campaign-level delivered/unique-open aggregates.',
            'Forbidden donor, subscriber, recipient, email, phone, address, and identifier fields rejected by the audit.',
            'Email-like and phone-like pattern scans on both CSV inputs, the rendered HTML screen, and dashboard JSON output.',
            'Automated negative-control probes run in memory only; no probe or donor record is written or uploaded as evidence.',
          ])}
        </div>
        <div>
          <details class="review-record">
            <summary>Sensitive-data review record and changes made</summary>
            <h3>Changes made in this check</h3>
            ${renderList(Array.isArray(ds.changesMade) ? ds.changesMade : [])}
          </details>
        </div>
      </div>
    </div>`;
}

function renderWalkthroughRecord(wt) {
  const findings = Array.isArray(wt.findings) ? wt.findings : [];
  const gaps = Array.isArray(wt.unresolvedGaps) ? wt.unresolvedGaps : [];
  const flow = Array.isArray(wt.flow) ? wt.flow : [];
  const human = wt.humanWalkthrough || {};
  const humanConfirmations = Array.isArray(human.confirmations) ? human.confirmations : [];
  const humanPassed = humanConfirmations.filter((item) => item.passed).length;
  const humanBlock = human.completed
    ? `
    <div class="human-walkthrough" data-human-walkthrough="${escapeHtml(wt.taskRef)}">
      <div class="sensitive-head">
        <div>
          <div class="card-kicker">Human teammate walkthrough · ${escapeHtml(wt.taskRef)}</div>
          <h3>Human teammate walkthrough record — ${escapeHtml(human.reviewerName)} (${escapeHtml(human.role)}, did not build the view)</h3>
        </div>
        <div class="sensitive-badges">
          <span class="sensitive-badge">HUMAN WALKTHROUGH COMPLETE</span>
          <span class="sensitive-badge alt">${humanPassed}/${humanConfirmations.length} CONFIRMATIONS PASSED</span>
          <span class="sensitive-badge alt">NO NEW ISSUES REPORTED</span>
        </div>
      </div>
      <p><strong>Reviewer:</strong> ${escapeHtml(human.reviewerName)} · ${escapeHtml(human.role)} · ${escapeHtml(human.independence)} <strong>Completed:</strong> ${escapeHtml(human.date)} (${escapeHtml(human.timeNote)})</p>
      <ul>${humanConfirmations
        .map(
          (item) =>
            `<li><strong>${escapeHtml(item.check)}</strong> — ${escapeHtml(item.result)} (${item.passed ? 'PASS' : 'REVIEW'})</li>`,
        )
        .join('')}</ul>
      <p class="human-quote"><strong>Human reviewer comment:</strong> “${escapeHtml(human.issueComment)}” — no new confusing labels, display problems, or unresolved gaps listed. Other comments: ${escapeHtml(human.otherComments)}</p>
      <p><strong>Outcome:</strong> ${escapeHtml(human.summary)}</p>
    </div>`
    : '';
  const findingRows = findings
    .map(
      (item) => `
      <tr>
        <td><strong>${escapeHtml(item.id)}</strong><span class="sub">${escapeHtml(item.severity)}</span></td>
        <td>${escapeHtml(item.category)}</td>
        <td>${escapeHtml(item.title)}<span class="sub">${escapeHtml(item.finding)}</span></td>
        <td><span class="match-chip">${escapeHtml(item.status)}</span></td>
        <td>${escapeHtml(item.fixApplied)}<span class="sub">Re-test: ${escapeHtml(item.reTestEvidence)}</span></td>
      </tr>`,
    )
    .join('');
  return `
    <div class="sensitive-check walkthrough-record" data-task-ref="${escapeHtml(wt.taskRef)}" aria-label="${escapeHtml(wt.doneWhen)}">
      <div class="sensitive-head">
        <div>
          <div class="card-kicker">Initial issue-finding walkthrough · ${escapeHtml(wt.taskRef)}</div>
          <h3>Initial teammate walkthrough record (AI reviewer) — issues found and fixes applied</h3>
        </div>
        <div class="sensitive-badges">
          <span class="sensitive-badge">WALKTHROUGH COMPLETE</span>
          <span class="sensitive-badge alt">${findings.length} ISSUES RECORDED</span>
          <span class="sensitive-badge alt">${wt.findingsFixed} FIXED · ${wt.findingsPartiallyFixed} PARTIAL</span>
        </div>
      </div>
      ${humanBlock}
      <p class="sensitive-confirmation"><strong>Done when:</strong> ${escapeHtml(wt.doneWhen)}</p>
      <p class="sensitive-summary"><strong>Initial issue-finding walkthrough (historical AI reviewer):</strong> ${escapeHtml(wt.reviewer.roleLabel)}. ${escapeHtml(wt.reviewer.independence)} ${escapeHtml(wt.reviewer.environment)}</p>
      <p class="sensitive-summary">Recorded ${wt.findingsRecorded} findings (${wt.findingCategories.confusingLabels} confusing labels, ${wt.findingCategories.displayProblems} display problems, ${wt.findingCategories.unresolvedGaps} unresolved gaps); after fixes, ${wt.flowStepsPassedAfterFixes}/${wt.flowStepsTotal} walkthrough tasks pass. ${wt.unresolvedGapCount} gaps were recorded in the initial walkthrough; ${wt.unresolvedGapsRemaining} remain open and ${wt.unresolvedGapsAddressed} (UG-04) is addressed by the human walkthrough above.</p>
      <div class="two-col sensitive-cols">
        <div>
          <h3>Teammate flow after fixes (${wt.flowStepsPassedAfterFixes}/${wt.flowStepsTotal} pass)</h3>
          <ul>${flow.map((step) => `<li><strong>${escapeHtml(step.task)}</strong> — ${escapeHtml(step.afterFixes)}</li>`).join('')}</ul>
        </div>
        <div>
          <h3>Unresolved gaps recorded (${gaps.length})</h3>
          <ul>${gaps
            .map(
              (gap) =>
                `<li><strong>${escapeHtml(gap.id)} · ${escapeHtml(gap.topic)}</strong> (${escapeHtml(gap.status)}) — ${escapeHtml(gap.detail)}</li>`,
            )
            .join('')}</ul>
        </div>
      </div>
      <div class="table-scroll">
      <table class="data-table compact sensitive-table walkthrough-table">
        <thead><tr><th>ID</th><th>Category</th><th>Issue recorded by teammate</th><th>Status after fixes</th><th>Fix applied and re-test evidence</th></tr></thead>
        <tbody>${findingRows}</tbody>
      </table>
      </div>
      <a class="back-top" href="#top">Back to top</a>
    </div>`;
}

function renderSafetyRules(rules) {
  return rules
    .map(
      (rule) => `
      <div class="safety-card" data-rule-id="${escapeHtml(rule.id)}">
        <div class="safety-head"><span class="id-chip">${escapeHtml(rule.id)}</span><strong>${escapeHtml(rule.topic)}</strong></div>
        <p>${escapeHtml(rule.rule)}</p>
        <p class="safety-enforcement"><span>On this screen:</span> ${escapeHtml(WORKING_SCREEN_RULE_NOTES[rule.id] || rule.enforcement)}</p>
      </div>`,
    )
    .join('');
}

function renderFacts(rows) {
  return `
  <dl class="facts">
    ${rows
      .map(([term, detail]) => `<div class="fact"><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(detail)}</dd></div>`)
      .join('')}
  </dl>`;
}

function renderConnectionCard(displayId, title, connection, modeLabel, labelText, liveStatusLabel, extraRows = []) {
  const tone = connection.status === 'CONNECTED' ? 'ok' : 'fallback';
  const reason = connection.usedFallback
    ? `<div class="fallback-note"><strong>Why fallback is in use:</strong> ${escapeHtml(connection.fallbackReason)}</div>`
    : '';
  return `
  <div class="connection-card ${tone}">
    <div class="connection-head">
      <div>
        <div class="connection-kicker">${escapeHtml(displayId)} · ${escapeHtml(modeLabel)}</div>
        <h3>${escapeHtml(title)}</h3>
      </div>
      <span class="conn-chip ${tone}">${escapeHtml(connection.badge)}</span>
    </div>
    <dl class="connection-facts">
      <div><dt>Origin used</dt><dd>${escapeHtml(connection.originUsed)}</dd></div>
      <div><dt>Endpoint tried</dt><dd><code>${escapeHtml(connection.endpointTried)}</code></dd></div>
      <div><dt>Checked at</dt><dd>${escapeHtml(formatDateTime(connection.checkedAt))}</dd></div>
      ${extraRows.map(([term, detail]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(detail)}</dd></div>`).join('')}
      <div><dt>Data label</dt><dd>${escapeHtml(labelText)}</dd></div>
      <div><dt>Live connection</dt><dd>${escapeHtml(liveStatusLabel)}</dd></div>
    </dl>
    ${reason}
  </div>`;
}

function renderSourceRefreshPanel(item) {
  const modeClass = item.isManual ? 'manual' : 'automatic';
  return `
    <div class="source-refresh" data-display-id="${escapeHtml(item.displayId)}" data-refresh-type="${escapeHtml(item.refreshMode.toLowerCase())}" aria-label="${escapeHtml(
      `${item.displayId} ${item.measureName} data source and refresh type: ${item.refreshModeDisplay}`,
    )}">
      <div class="source-refresh-head">
        <span class="source-refresh-title">${escapeHtml(item.displayId)} · SOURCE &amp; REFRESH</span>
        <span class="refresh-mode ${modeClass}">${escapeHtml(item.refreshModeDisplay)}</span>
      </div>
      <div class="source-refresh-grid">
        <div class="source-refresh-field">
          <span class="source-refresh-label">Source</span>
          <span class="source-refresh-value">${escapeHtml(item.sourcePlatform)}</span>
          <span class="source-refresh-sub">${escapeHtml(item.sourceDetail)}</span>
        </div>
        <div class="source-refresh-field">
          <span class="source-refresh-label">Refresh type</span>
          <span class="source-refresh-value">${escapeHtml(item.refreshTypeLabel)}</span>
          <span class="source-refresh-sub">${escapeHtml(item.refreshTypeDetail)} · ${escapeHtml(item.refreshRoute)}</span>
        </div>
        <div class="source-refresh-field">
          <span class="source-refresh-label">${item.lastRefreshKind === 'UPLOADED' ? 'Last uploaded' : 'Last refreshed'}</span>
          <span class="source-refresh-value">${escapeHtml(item.lastRefreshLabel)}</span>
          <span class="source-refresh-sub">${escapeHtml(item.lastRefreshNote)}</span>
        </div>
      </div>
    </div>`;
}

function renderMeasureRefreshType(item) {
  const modeClass = item.isManual ? 'manual' : 'automatic';
  return `<span class="measure-refresh ${modeClass}" data-refresh-type="${escapeHtml(item.refreshMode.toLowerCase())}" aria-label="${escapeHtml(
    `Refresh type: ${item.refreshTypeLabel}`,
  )}"><span class="measure-refresh-kicker">Refresh type:</span> ${escapeHtml(item.refreshTypeLabel)}</span>`;
}

function buildDashboardHtml(data) {
  const ws = data.websiteSessions;
  const eo = data.emailOpenRate;
  const d1 = register.getSelectedMeasure('website_sessions');
  const d2 = register.getSelectedMeasure('email_open_rate');
  const c1 = data.connections.websiteSessions;
  const c2 = data.connections.emailOpenRate;
  const sr1 = data.sourceRefresh.websiteSessions;
  const sr2 = data.sourceRefresh.emailOpenRate;
  const ds = data.dataSafety;
  const wt = data.walkthrough || walkthrough.buildWalkthroughSummary();
  const bothConnected = c1.status === 'CONNECTED' && c2.status === 'CONNECTED';
  const connectionSummary = bothConnected
    ? 'Both outputs are connected to their local Task 2 / Task 3 APIs.'
    : c1.status === 'CONNECTED' || c2.status === 'CONNECTED'
      ? 'One output is connected to its local API; the other is using its labelled fallback snapshot.'
      : 'Task 2 / Task 3 local APIs are not reachable on their default ports; both displays are using the labelled Task 2 export snapshot and Task 3 sample export.';

  const d1Facts = [
    ['Reporting period', `${data.reportingMonthLabel} (${data.reportingMonth}) · ${data.reportingMonthRule}`],
    ['Period completeness', ws.completeness],
    [
      'Collection mode',
      c1.usedFallback
        ? 'Automatic refresh route · Task 2 automatic source output (currently using the labelled snapshot fallback; no automatic API refresh was available)'
        : 'Automatic refresh · Task 2 automatic source output (connected to the local Task 2 API)',
    ],
    ['Data connection', c1.badge],
    ['Origin used', c1.originUsed],
    ['Endpoint tried', c1.endpointTried],
    ['Connection checked', formatDateTime(c1.checkedAt)],
    [
      'Last data refresh',
      c1.usedFallback
        ? `${formatDateTime(ws.generatedAt)} (labelled snapshot; no automatic API refresh available)`
        : `${formatDateTime(ws.generatedAt)} (latest refreshedAt from the Task 2 automatic refresh API)`,
    ],
    ['Data label', `${ws.dataLabel} — synthetic GA4-style test source; not a live GA4 response`],
    ['Live connection', ws.liveStatusLabel],
    ['Definition', 'Total user visit sessions initiated on the CWS website across all acquisition channels; sessions are not users.'],
  ];
  if (c1.usedFallback) {
    d1Facts.splice(5, 0, ['Fallback reason', c1.fallbackReason]);
  }

  const d2Facts = [
    ['Reporting period', `${data.reportingMonthLabel} (${data.reportingMonth}) · ${data.reportingMonthRule}`],
    ['Period completeness', eo.completeness],
    ['Collection mode', 'Manual upload · Task 3 manual CSV import route (updated only by a validated operator upload)'],
    ['Data connection', c2.badge],
    ['Origin used', c2.originUsed],
    ['Endpoint tried', c2.endpointTried],
    ['Connection checked', formatDateTime(c2.checkedAt)],
  ];
  if (c2.usedFallback) {
    d2Facts.push(['Fallback reason', c2.fallbackReason]);
    d2Facts.push(['Last data refresh', 'Labelled Task 3 sample export — no manual import batch connected']);
  } else {
    const batch = c2.batch || {};
    d2Facts.push([
      'Last manual import batch',
      `${batch.batchId || '—'} · imported ${formatDateTime(batch.importedAt)} · file ${batch.fileName || '—'}`,
    ]);
  }
  d2Facts.push(
    ['Formula status', `${eo.formula} · Pending CWS confirmation (Assumption A-04); see the review status code below, which records that official CWS confirmation is still pending`],
    ['Data label', `${eo.dataLabel} — fictional aggregate sample only; not a live Flodesk response`],
    ['Live connection', eo.liveStatusLabel],
    ['Privacy boundary', 'Aggregate-only campaign rows; no subscriber names, email addresses, phone numbers, or individual-level records.'],
    ['Definition', 'Percentage of delivered campaign emails opened by subscribers, based on Flodesk reported campaign statistics; official monthly roll-up pending CWS confirmation.'],
  );

  const css = `
  :root{
    --green:#1f4e3d;--green-2:#2e5e4e;--green-soft:#e7efe9;--cream:#f7f4ec;--paper:#ffffff;
    --ink:#16201b;--muted:#5d6b63;--line:#d9e0da;--gold:#c08a2e;--gold-soft:#fbf1dc;--red:#9c0006;--red-soft:#fbe9e7;
    --amber:#8a5a12;--amber-soft:#fdf3e2;--amber-line:#ebc98d;
  }
  *{box-sizing:border-box}
  html{scroll-padding-top:76px}
  body{margin:0;background:linear-gradient(180deg,#f4f1e8 0%,#f7f4ec 280px,#f7f4ec 100%);color:var(--ink);font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:15px;line-height:1.5}
  .skip-link{position:absolute;left:-9999px;top:0;z-index:100;background:var(--green);color:#fff;padding:9px 14px;border-radius:0 0 8px 0;font-weight:700;font-size:13px}
  .skip-link:focus{left:0}
  .page{max-width:1180px;margin:0 auto;padding:26px 28px 40px}
  .onscreen-nav{position:sticky;top:0;z-index:30;display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:rgba(247,244,236,.97);border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0 0 18px;box-shadow:0 2px 8px rgba(22,32,27,.06)}
  .onscreen-nav .nav-label{font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-right:2px}
  .onscreen-nav a{font-size:12px;font-weight:700;text-decoration:none;color:var(--green);background:#fff;border:1px solid var(--line);border-radius:999px;padding:4px 10px;white-space:nowrap}
  .onscreen-nav a:hover,.onscreen-nav a:focus{background:var(--green-soft);text-decoration:underline}
  .table-scroll{width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:14px}
  .table-scroll .data-table{margin-top:0;min-width:640px}
  .table-scroll .sensitive-table{min-width:680px}
  .back-top{display:inline-block;font-size:11.5px;font-weight:700;color:var(--green);text-decoration:none;margin-top:12px}
  .back-top:hover{text-decoration:underline}
  .topbar{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:24px}
  .brand{display:flex;align-items:center;gap:12px}
  .brand-mark{width:42px;height:42px;border-radius:10px;background:var(--green);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px}
  .brand-title{font-weight:800;letter-spacing:.06em;font-size:15px;color:var(--green)}
  .brand-sub{font-size:12px;color:var(--muted)}
  .pills{display:flex;gap:8px;flex-wrap:wrap}
  .pill{display:inline-block;padding:6px 12px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.04em;border:1px solid transparent;white-space:nowrap}
  .pill.dark{background:var(--green);color:#fff}
  .pill.light{background:#fff;color:var(--green);border-color:var(--line)}
  .pill.gold{background:var(--gold-soft);color:#7a5312;border-color:#e7c98f}
  .pill.red{background:var(--red-soft);color:var(--red);border-color:#e8b6b2}
  .pill.green{background:var(--green-soft);color:var(--green);border-color:#bfd6c4}
  .hero{display:grid;grid-template-columns:1.55fr 1fr;gap:26px;align-items:start;margin-bottom:22px}
  .eyebrow{color:var(--green-2);font-weight:700;letter-spacing:.12em;font-size:12px;text-transform:uppercase}
  h1{font-family:Georgia,"Times New Roman",serif;font-weight:500;font-size:40px;line-height:1.12;margin:8px 0 12px;color:var(--ink)}
  h2{font-family:Georgia,"Times New Roman",serif;font-weight:600;font-size:24px;margin:0 0 6px;color:var(--ink)}
  h3{font-size:17px;margin:0 0 8px;color:var(--green)}
  .hero p{margin:0;color:#39463f;max-width:720px}
  .screen-note{background:var(--green);color:#fff;border-radius:16px;padding:20px 22px}
  .screen-note h3{color:#fff;margin-bottom:8px}
  .screen-note p{margin:0 0 9px;font-size:13px;color:#e9f1ec}
  .screen-note .conn-line{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:9px 11px;margin-top:6px;font-size:12.5px}
  .refresh-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
  .refresh-btn{display:inline-block;background:#fff;color:var(--green);font-weight:800;text-decoration:none;border-radius:9px;padding:8px 14px;font-size:12.5px}
  .refresh-btn.secondary{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45)}
  .refresh-help{margin:8px 0 0;font-size:11.5px;color:#e3eee7;line-height:1.4}
  .card{background:var(--paper);border:1px solid #e6e9e4;border-radius:16px;padding:24px 26px;box-shadow:0 2px 6px rgba(22,32,27,.04);margin-bottom:22px}
  .card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:14px}
  .card-kicker{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--green-2);margin-bottom:4px}
  .card-title-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .source-refresh{margin-top:12px;border:1px solid #dfe6df;border-left:5px solid var(--green);border-radius:12px;background:#f8fbf8;padding:12px 14px}
  .source-refresh[data-display-id="D2"]{border-left-color:var(--gold);background:#fbfaf4}
  .source-refresh-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:9px}
  .source-refresh-title{font-size:10.5px;font-weight:800;letter-spacing:.1em;color:var(--green-2);text-transform:uppercase}
  .measure-refresh{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;letter-spacing:.03em;white-space:nowrap}
  .measure-refresh-kicker{font-weight:700;opacity:.85}
  .measure-refresh.automatic{background:var(--green);color:#fff}
  .measure-refresh.manual{background:var(--gold-soft);color:#7a5312;border:1px solid #e7c98f}
  .refresh-mode{display:inline-block;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:800;letter-spacing:.04em;white-space:nowrap}
  .refresh-mode.automatic{background:var(--green);color:#fff}
  .refresh-mode.manual{background:var(--gold-soft);color:#7a5312;border:1px solid #e7c98f}
  .source-refresh-grid{display:grid;grid-template-columns:1fr 1.2fr 1.35fr;gap:10px}
  .source-refresh-field{display:flex;flex-direction:column;gap:2px;min-width:0}
  .source-refresh-label{font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
  .source-refresh-value{font-size:12.5px;font-weight:700;color:var(--ink);overflow-wrap:anywhere}
  .source-refresh-sub{font-size:11px;color:#5e6b64;line-height:1.35}
  .id-chip{display:inline-block;background:var(--green);color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:800;letter-spacing:.03em}
  .chart-chip{display:inline-block;background:var(--green-soft);color:var(--green);border-radius:8px;padding:3px 10px;font-size:12px;font-weight:700}
  .card-pills{display:flex;gap:6px;flex-wrap:wrap;max-width:620px;justify-content:flex-end}
  .section-intro{margin:0 0 8px;color:#44534b;font-size:13.5px}
  .connection-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:14px}
  .connection-card{border:1px solid #dfe6df;border-radius:12px;padding:15px 17px;background:#fcfdfc}
  .connection-card.ok{border-left:5px solid var(--green)}
  .connection-card.fallback{border-left:5px solid var(--amber);background:#fffdf8}
  .connection-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:10px}
  .connection-kicker{font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:3px}
  .connection-card h3{font-size:15px;margin:0}
  .conn-chip{display:inline-block;border-radius:999px;padding:4px 9px;font-size:10.5px;font-weight:800;letter-spacing:.02em;white-space:nowrap}
  .conn-chip.ok{background:var(--green);color:#fff}
  .conn-chip.fallback{background:var(--amber-soft);color:var(--amber);border:1px solid var(--amber-line)}
  .connection-facts{margin:0;display:grid;gap:5px}
  .connection-facts>div{display:grid;grid-template-columns:112px 1fr;gap:9px;font-size:12px}
  .connection-facts dt{color:var(--muted);font-weight:700}
  .connection-facts dd{margin:0;color:#27332d;word-break:break-word}
  .connection-facts code{font-family:Consolas,"Courier New",monospace;font-size:11px;background:#eef2ee;border-radius:4px;padding:1px 4px}
  .fallback-note{margin-top:10px;border-left:3px solid var(--amber);background:var(--amber-soft);border-radius:6px;padding:8px 10px;font-size:12px;color:#5e4a1f}
  .panel-grid{display:grid;grid-template-columns:.95fr 1.25fr;gap:22px;align-items:start;margin-top:14px}
  .kpi{border-left:5px solid var(--gold);background:#fbfaf6;border-radius:12px;padding:18px 20px 16px}
  .kpi .kpi-label{font-size:11px;letter-spacing:.1em;font-weight:800;color:#8c6a2f;text-transform:uppercase;margin-bottom:6px}
  .kpi .kpi-value{font-family:Georgia,"Times New Roman",serif;font-size:56px;line-height:1;color:var(--ink);font-weight:600}
  .kpi .kpi-unit{font-size:13px;color:var(--muted);margin:4px 0 12px;overflow-wrap:anywhere;word-break:break-word}
  .kpi .kpi-caption{font-size:12.5px;color:#4c5a52}
  .kpi .kpi-formula{margin-top:12px;background:#eef2ee;border:1px solid #dbe3dc;border-radius:8px;padding:10px 12px;font-size:12.5px;color:#26332c}
  .kpi .kpi-formula strong{color:var(--green)}
  .fact-chips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
  .fact-chip{background:#f1f5f1;border:1px solid #dfe6e0;border-radius:9px;padding:7px 10px;font-size:12px;color:#32423a}
  .fact-chip b{color:var(--green);font-weight:800}
  .facts{margin:0;display:grid;gap:0;border:1px solid #e1e7e1;border-radius:10px;overflow:hidden}
  .fact{display:grid;grid-template-columns:178px 1fr;border-bottom:1px solid #e7ece7;background:#fff}
  .fact:last-child{border-bottom:none}
  .fact dt{background:var(--green);color:#fff;font-weight:600;font-size:12px;padding:8px 11px;margin:0}
  .fact dd{margin:0;padding:8px 11px;font-size:12.5px;color:#27332d;word-break:break-word}
  .fact:nth-child(even) dt{background:var(--green-2)}
  .chart-wrap{margin-top:16px;border:1px solid #e3e9e3;border-radius:12px;padding:12px 12px 6px;background:#fff;overflow-x:auto;max-width:100%}
  .chart-wrap h4{margin:2px 6px 6px;font-size:14px;color:var(--ink)}
  .chart-type{margin:0 6px 8px;font-size:11.5px;font-weight:600;color:#5b6f63}
  .chart-svg{width:100%;height:auto;display:block;min-width:0}
  .grid-line{stroke:#e4e9e4;stroke-width:1}
  .axis-base{stroke:#8fa096;stroke-width:1.4}
  .axis-tick{stroke:#8fa096;stroke-width:1}
  .axis-label{font-size:20px;fill:#4f5d55}
  .axis-title{font-size:18px;fill:#5c6a62}
  .line-series{fill:none;stroke:var(--green);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
  .area-fill{fill:rgba(31,78,61,.08)}
  .dot{fill:var(--green);stroke:#fff;stroke-width:1.2}
  .dot.weekend{fill:#a97f34}
  .point-annotation{font-size:19px;font-weight:700;fill:#7a5312}
  .bar-rect{fill:var(--green)}
  .bar-label{font-size:20px;fill:#2a372f}
  .bar-value{font-size:20px;font-weight:800;fill:var(--green)}
  .legend{display:flex;gap:16px;flex-wrap:wrap;font-size:11.5px;color:var(--muted);margin:4px 8px 4px}
  .legend span::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:middle}
  .legend .wk::before{background:var(--green)}
  .legend .we::before{background:#a97f34}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:18px}
  .two-col>*{min-width:0}
  .panel-grid>*{min-width:0}
  .hero>*{min-width:0}
  .connection-grid>*{min-width:0}
  .safety-grid>*{min-width:0}
  .card{min-width:0}
  .two-col h3{margin-bottom:6px}
  .manual-guide{border-left:4px solid var(--gold);background:#fbf7ea;border-radius:8px;padding:11px 13px;font-size:12.5px;color:#5d4514;margin-top:14px}
  .manual-guide strong{color:#5d4514}
  .review-record{margin-top:8px;border:1px solid #dbe6de;border-radius:8px;padding:9px 12px;background:#fff}
  .review-record summary{cursor:pointer;font-weight:700;font-size:12.5px;color:var(--green)}
  .review-record h3{font-size:13px;margin:9px 0 4px}
  .review-record li{font-size:12.5px;color:#33423a}
  ul{margin:6px 0 0;padding-left:20px}
  li{margin-bottom:5px}
  .note-box{border-left:4px solid var(--gold);background:var(--gold-soft);border-radius:8px;padding:11px 13px;font-size:12.5px;color:#5d4514;margin-top:14px}
  .warn-box{border-left:4px solid #c98b3a;background:#fdf7ec;border-radius:8px;padding:11px 13px;font-size:12.5px;color:#5e4a1f;margin-top:12px}
  .kpi-usage{margin-top:14px;border:1px solid #e3e9e3;border-radius:10px;padding:11px 13px;background:#fbfcfa}
  .kpi-usage p{margin:0 0 5px;font-size:12.5px;color:#33423a}
  .kpi-usage strong{color:var(--green)}
  .data-table{width:100%;border-collapse:collapse;margin-top:14px;font-size:12.5px}
  .data-table th{background:var(--green);color:#fff;text-align:left;padding:8px 10px;font-size:11.5px;letter-spacing:.03em}
  .data-table td{border-bottom:1px solid #e5ebe5;padding:8px 10px;vertical-align:top}
  .data-table tbody tr:nth-child(even) td{background:#f7faf7}
  .data-table .num{text-align:right;font-variant-numeric:tabular-nums}
  .data-table.compact td,.data-table.compact th{padding:5px 8px;font-size:11.5px}
  .sub{display:block;font-size:11px;color:var(--muted);font-weight:400;margin-top:2px}
  .match-chip{display:inline-block;background:var(--green-soft);color:var(--green);border-radius:6px;padding:2px 7px;font-size:10.5px;font-weight:800}
  .table-caption{font-size:12px;color:var(--muted);margin:8px 0 0}
  .safety-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}
  .safety-card{border:1px solid #e1e7e1;border-radius:11px;padding:13px 15px;background:#fcfdfc}
  .safety-head{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px}
  .safety-card p{margin:0 0 6px;font-size:12.5px;color:#33423a}
  .safety-card .safety-enforcement{color:var(--muted);font-size:11.5px;margin:0}
  .safety-enforcement span{font-weight:700;color:var(--green-2)}
  .sensitive-check{margin-top:16px;border:1px solid #b9d3c0;border-left:5px solid var(--green);border-radius:12px;padding:16px 18px;background:#f6fbf7}
  .human-walkthrough{margin-top:14px;border:1px solid #9fc2aa;border-left:5px solid var(--green);border-radius:12px;padding:14px 16px;background:#eef7f0}
  .human-walkthrough h3{margin:2px 0 6px;font-size:16px}
  .human-walkthrough p{margin:0 0 6px;font-size:12.5px;color:#26382d}
  .human-walkthrough ul{margin:6px 0 8px;padding-left:20px}
  .human-walkthrough li{font-size:12.5px;color:#26382d;margin-bottom:4px}
  .human-walkthrough .human-quote{background:#fff;border:1px solid #cfe0d4;border-radius:8px;padding:8px 10px;margin:6px 0 8px}
  .sensitive-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;flex-wrap:wrap}
  .sensitive-head h3{margin:2px 0 0}
  .sensitive-badges{display:flex;gap:7px;flex-wrap:wrap}
  .sensitive-badge{display:inline-block;background:var(--green);color:#fff;border-radius:999px;padding:5px 10px;font-size:10.5px;font-weight:800;letter-spacing:.03em}
  .sensitive-badge.alt{background:#fff;color:var(--green);border:1px solid #b9d3c0}
  .sensitive-confirmation{margin:12px 0 6px;font-size:13.5px;color:#1d3a2a}
  .sensitive-summary{margin:0;font-size:12.5px;color:#33423a}
  .sensitive-table{margin-top:12px;background:#fff}
  .sensitive-cols{margin-top:14px;gap:18px}
  .sensitive-cols h3{font-size:13px;margin:0 0 4px}
  .sensitive-cols li{font-size:12.5px;color:#33423a}
  footer{margin-top:26px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;color:var(--muted);font-size:11.5px;border-top:1px solid #dbe2db;padding-top:14px}
  .disclaimer{margin-top:16px;background:#f1f5f1;border:1px dashed #c3d0c6;border-radius:10px;padding:11px 14px;font-size:12px;color:#405048}
  @media (max-width:900px){.hero,.panel-grid,.two-col,.safety-grid,.connection-grid{grid-template-columns:1fr}.fact,.connection-facts>div{grid-template-columns:1fr}.card-pills{justify-content:flex-start}}
  @media (max-width:700px){
    html{scroll-padding-top:118px}
    .page{padding:16px 12px 28px}
    h1{font-size:30px}
    .card{padding:18px 14px}
    .kpi .kpi-value{font-size:44px}
    .source-refresh-grid{grid-template-columns:1fr}
    .onscreen-nav{padding:7px 8px;gap:5px}
    .onscreen-nav a{font-size:11px;padding:3px 8px}
    .chart-svg{min-width:620px}
    .table-scroll .data-table{min-width:620px}
    .table-scroll .sensitive-table{min-width:620px}
    .connection-card{padding:13px 12px}
    .sensitive-check{padding:13px 12px}
  }
  `;

  const d1ConnectionCard = renderConnectionCard(
    'D1',
    'Task 2 automatic refresh output → Website Sessions',
    c1,
    'AUTOMATIC REFRESH',
    `${ws.dataLabel} · synthetic GA4-style test source`,
    ws.liveStatusLabel,
    [
      [
        'Last data refresh',
        c1.usedFallback
          ? `${formatDateTime(ws.generatedAt)} (labelled snapshot; no automatic API refresh available)`
          : formatDateTime(ws.generatedAt),
      ],
      ['Stored records used', `${ws.totals.daysReported} daily rows for ${ws.totals.daysInMonth} of ${ws.totals.daysInMonth} November days`],
    ],
  );
  const d2ConnectionCard = renderConnectionCard(
    'D2',
    'Task 3 manual import output → Email Open Rate',
    c2,
    'MANUAL UPLOAD',
    `${eo.dataLabel} · fictitious campaign sample only`,
    eo.liveStatusLabel,
    c2.usedFallback
      ? [['Last data refresh', 'Labelled Task 3 sample export — no manual import batch connected']]
      : [
          ['Manual import batch', `${(c2.batch && c2.batch.batchId) || '—'} · ${formatDateTime(c2.batch && c2.batch.importedAt)}`],
          ['Uploaded file', (c2.batch && c2.batch.fileName) || '—'],
          ['Refresh status', (c2.batch && c2.batch.refreshStatus) || 'MANUALLY_REFRESHED'],
        ],
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Milestone 2 · Task 4 — CWS Communications Analytics Dashboard (November 2026)</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%231f4e3d'/%3E%3Ctext x='32' y='44' font-size='38' font-family='Arial' font-weight='700' fill='%23ffffff' text-anchor='middle'%3EH%3C/text%3E%3C/svg%3E" />
<style>${css}</style>
</head>
<body id="top">
<a class="skip-link" href="#main-content">Skip to dashboard content</a>
<div class="page" id="main-content">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark">H</div>
      <div>
        <div class="brand-title">HEXAVERSE · CWS ANALYTICS</div>
        <div class="brand-sub">Communications Analytics Dashboard · ${escapeHtml(register.MILESTONE)} · Reporting month ${escapeHtml(data.reportingMonthLabel)} (IST)</div>
      </div>
    </div>
    <div class="pills">${renderPills([
      { tone: 'dark', label: 'WORKING DASHBOARD SCREEN' },
      { tone: 'light', label: 'REPORTING MONTH · NOVEMBER 2026 (IST)' },
      { tone: 'gold', label: 'SYNTHETIC DATASET.' },
      { tone: 'red', label: 'SIMULATED' },
      { tone: 'green', label: dataSafety.DATA_SAFETY_BADGE },
    ])}</div>
  </header>

  <nav class="onscreen-nav" aria-label="On this screen">
    <span class="nav-label">On this screen:</span>
    <a href="#display-d1">D1 Website Sessions</a>
    <a href="#display-d2">D2 Email Open Rate</a>
    <a href="#data-connections">Data connections</a>
    <a href="#deferred-measures">Deferred measures</a>
    <a href="#data-safety">Data safety</a>
    <a href="#teammate-walkthrough">Teammate walkthrough</a>
  </nav>

  <section class="hero">
    <div>
      <div class="eyebrow">Milestone 2 · Task 4 — Build the dashboard view</div>
      <h1>CWS Communications Analytics Dashboard — November 2026</h1>
      <p>This working dashboard screen is built around the two measures selected in Subtask 1: <strong>D1 Website Sessions</strong> (Google Analytics 4) and <strong>D2 Email Open Rate</strong> (Flodesk). Each measure title carries a clear <strong>Automatic</strong> or <strong>Manual</strong> refresh-type label, and each panel also shows its source, refresh route, and when the data was last refreshed or uploaded where available. Each panel reads the Task 2 automatic refresh output or Task 3 manual import output when its local API is available; when an output is not available it uses the labelled export snapshot or sample already in the project and says so on the screen.</p>
      <div class="note-box"><strong>WORKING SCREEN — LABELLED SYNTHETIC / SIMULATED DATA.</strong> D1 is <strong>SYNTHETIC DATASET.</strong> from the Task 2 synthetic GA4-style test route (<strong>LIVE GA4: PENDING AUTHORIZATION</strong>). D2 is <strong>SIMULATED</strong> from the Task 3 manual CSV sample (<strong>LIVE FLODESK: NOT CONNECTED</strong>). No figures are made up and no live platform connection or CWS approval is claimed.</div>
    </div>
    <aside class="screen-note">
      <h3>Screen status at a glance</h3>
      <p><strong>Reporting month:</strong> ${escapeHtml(data.reportingMonth)} · ${escapeHtml(data.reportingMonthLabel)} · ${escapeHtml(data.reportingMonthRule)}</p>
      <p><strong>Selected measures:</strong> D1 Website Sessions · D2 Email Open Rate (2 of 7 agreed core metrics; the other 5 and YouTube Watch Time are deferred with no placeholder numbers)</p>
      <p><strong>Refresh type:</strong> D1 <strong>Automatic</strong> · D2 <strong>Manual</strong> (manual upload). Every displayed measure carries a clear Automatic or Manual label beside its title, plus its source and last refresh/upload time.</p>
      <div class="conn-line"><strong>D1 connection:</strong> ${escapeHtml(c1.badge)}</div>
      <div class="conn-line"><strong>D2 connection:</strong> ${escapeHtml(c2.badge)}</div>
      <div class="conn-line"><strong>D1 refresh type:</strong> ${escapeHtml(sr1.refreshTypeLabel)} (${escapeHtml(sr1.refreshTypeDetail)}) · last refreshed ${escapeHtml(sr1.lastRefreshLabel)}${c1.usedFallback ? ' (labelled snapshot; no automatic API refresh available)' : ' (from Task 2 automatic refresh API)'}</div>
      <div class="conn-line"><strong>D2 refresh type:</strong> ${escapeHtml(sr2.refreshTypeLabel)} (${escapeHtml(sr2.refreshTypeDetail)}) · last uploaded ${escapeHtml(sr2.lastRefreshLabel)}</div>
      <p style="margin-top:9px">${escapeHtml(connectionSummary)}</p>
      <p><strong>Screen rendered:</strong> ${escapeHtml(formatDateTime(data.generatedAt))}</p>
      <div class="refresh-row">
        <a class="refresh-btn" id="refresh-dashboard" href="/dashboard" title="Re-reads local outputs and reloads this screen; does not upload manual data">Reload screen</a>
        <a class="refresh-btn secondary" href="/api/dashboard" target="_blank" rel="noopener">Open JSON output in new tab</a>
      </div>
      <p class="refresh-help"><strong>Reload screen</strong> re-reads the local Task 2 / Task 3 outputs and reloads this page. It does not upload manual data for D2.</p>
    </aside>
  </section>

  <section class="card" id="data-connections">
    <div class="card-head">
      <div>
        <div class="card-kicker">Data connections · Checked at page render</div>
        <h2>Task 2 automatic refresh and Task 3 manual import connections</h2>
        <p class="section-intro">The screen checks each upstream local output on every request. A connected display shows the upstream API values; a display in fallback shows the labelled available snapshot/sample and records the exact reason. No cross-platform combination is performed.</p>
      </div>
      <div class="card-pills">${renderPills([
        { tone: c1.status === 'CONNECTED' ? 'dark' : 'gold', label: c1.status === 'CONNECTED' ? 'D1 CONNECTED' : 'D1 FALLBACK' },
        { tone: c2.status === 'CONNECTED' ? 'dark' : 'gold', label: c2.status === 'CONNECTED' ? 'D2 CONNECTED' : 'D2 FALLBACK' },
      ])}</div>
    </div>
    <div class="connection-grid">
      ${d1ConnectionCard}
      ${d2ConnectionCard}
    </div>
  </section>

  <section class="card" id="display-d1" data-display-id="D1" data-refresh-type="automatic">
    <div class="card-head">
      <div>
        <div class="card-kicker">Display D1 · Selected measure 1 of 2</div>
        <div class="card-title-row">
          <span class="id-chip">D1</span>
          <h2>Website Sessions — Google Analytics 4 (GA4)</h2>
          ${renderMeasureRefreshType(sr1)}
          <span class="chart-chip">Monthly KPI card + daily line chart</span>
        </div>
        ${renderSourceRefreshPanel(sr1)}
      </div>
      <div class="card-pills">${renderPills([
        { tone: 'dark', label: 'GA4 · AUTOMATIC REFRESH' },
        { tone: 'gold', label: 'SYNTHETIC DATASET.' },
        { tone: 'light', label: 'LIVE GA4: PENDING AUTHORIZATION' },
        { tone: c1.status === 'CONNECTED' ? 'dark' : 'gold', label: c1.badge },
      ])}</div>
    </div>

    <div class="panel-grid">
      <div>
        <div class="kpi">
          <div class="kpi-label">Website Sessions — monthly total (${escapeHtml(ws.reportingMonthLabel)})</div>
          <div class="kpi-value">${formatInt(ws.totals.sessions)}</div>
          <div class="kpi-unit">sessions · SUM of ${ws.totals.daysReported} daily values · ${escapeHtml(data.reportingMonthRule)}</div>
          <div class="kpi-caption">${escapeHtml(ws.completeness)} · ${escapeHtml(ws.dataLabel)}</div>
          <div class="fact-chips">
            <span class="fact-chip"><b>Peak</b> ${formatInt(ws.totals.peak.sessions)} · ${escapeHtml(ws.totals.peak.date)}</span>
            <span class="fact-chip"><b>Low</b> ${formatInt(ws.totals.low.sessions)} · ${escapeHtml(ws.totals.low.date)}</span>
            <span class="fact-chip"><b>Average</b> ${ws.totals.averageSessions} / day</span>
            <span class="fact-chip"><b>Weekend avg</b> ${ws.totals.weekendAverageSessions} vs weekday ${ws.totals.weekdayAverageSessions}</span>
          </div>
        </div>
        <div class="kpi-usage">
          <p><strong>Source used:</strong> ${escapeHtml(c1.originUsed)}</p>
          <p><strong>Refresh type:</strong> ${escapeHtml(sr1.refreshTypeLabel)} (${escapeHtml(sr1.refreshTypeDetail)}) · <strong>Checked:</strong> ${escapeHtml(formatDateTime(c1.checkedAt))}</p>
          <p><strong>Live status:</strong> ${escapeHtml(ws.liveStatusLabel)} · <strong>Label:</strong> ${escapeHtml(ws.dataLabel)}</p>
        </div>
        <div style="margin-top:14px">${renderFacts(d1Facts)}</div>
      </div>

      <div>
        <div class="chart-wrap">
          <h4>${escapeHtml(d1.intendedDisplay.chart.title)}</h4>
          <div class="chart-type">Daily trend line chart · 30 points · y-axis linear from 0 · single series (Sessions) · zero baseline</div>
          ${renderLineChart(ws)}
          <div class="legend"><span class="wk">Weekday session</span><span class="we">Weekend session</span></div>
        </div>
        <div class="two-col" style="margin-top:16px">
          <div>
            <h3>Who will use it</h3>
            ${renderList(d1.intendedUsers.map((u) => `${u.role} — ${u.usage}`))}
          </div>
          <div>
            <h3>What it should help them understand</h3>
            ${renderList(d1.whatItHelpsUnderstand)}
          </div>
        </div>
        <div class="two-col" style="margin-top:10px">
          <div>
            <h3>Why this display</h3>
            <p style="margin:6px 0 0;font-size:12.5px;color:#33423a">${escapeHtml(d1.intendedDisplay.whyThisDisplay)}</p>
          </div>
          <div>
            <h3>What it must not imply</h3>
            ${renderList(d1.whatItDoesNotTell, 'avoid')}
          </div>
        </div>
      </div>
    </div>
    <h3 style="margin-top:20px">Accessible text alternative — daily Website Sessions (${escapeHtml(ws.completeness)})</h3>
    ${renderDailyTable(ws.series)}
    <p class="table-caption">Values plotted in the line chart above. Label: ${escapeHtml(ws.dataLabel)} · Source: Google Analytics 4 (GA4) synthetic test source · ${escapeHtml(ws.liveStatusLabel)} · Connection: ${escapeHtml(c1.badge)}.</p>
    <a class="back-top" href="#top">Back to top</a>
  </section>

  <section class="card" id="display-d2" data-display-id="D2" data-refresh-type="manual">
    <div class="card-head">
      <div>
        <div class="card-kicker">Display D2 · Selected measure 2 of 2</div>
        <div class="card-title-row">
          <span class="id-chip">D2</span>
          <h2>Email Open Rate — Flodesk</h2>
          ${renderMeasureRefreshType(sr2)}
          <span class="chart-chip">Featured percentage KPI card + campaign horizontal bar chart</span>
        </div>
        ${renderSourceRefreshPanel(sr2)}
      </div>
      <div class="card-pills">${renderPills([
        { tone: 'dark', label: 'FLODESK · MANUAL UPLOAD' },
        { tone: 'red', label: 'SIMULATED' },
        { tone: 'light', label: 'LIVE FLODESK: NOT CONNECTED' },
        { tone: c2.status === 'CONNECTED' ? 'dark' : 'gold', label: c2.badge },
      ])}</div>
    </div>
    <div class="manual-guide" id="manual-update-guide">
      <strong>How manual data (D2) updates:</strong> D2 is manual-upload data. Updates arrive only when an operator uploads a validated Flodesk campaign performance CSV through the Task 3 manual import console or API (<code>POST /api/manual-imports/flodesk-email-open-rate</code>). This dashboard does not pull from Flodesk automatically, and <strong>Reload screen</strong> only re-reads the stored Task 3 output — it does not upload or change manual data.${c2.usedFallback ? ' No manual import batch is connected right now, so the labelled Task 3 simulated sample is shown.' : ` Connected batch: ${escapeHtml((c2.batch && c2.batch.batchId) || '—')}.`}
    </div>

    <div class="panel-grid">
      <div>
        <div class="kpi">
          <div class="kpi-label">Email Open Rate — monthly headline (demonstration aggregation)</div>
          <div class="kpi-value">${escapeHtml(eo.totals.weightedOpenRateDisplay)}</div>
          <div class="kpi-unit">${escapeHtml(eo.totals.uniqueOpens.toLocaleString('en-US'))} unique opens ÷ ${escapeHtml(eo.totals.emailsDelivered.toLocaleString('en-US'))} emails delivered × 100 · Official monthly aggregation pending CWS confirmation (Assumption A-04) · Review status code: ${escapeHtml(eo.formulaStatus)}</div>
          <div class="kpi-caption">${escapeHtml(eo.reportingMonthLabel)} · ${eo.totals.campaigns} campaigns · ${escapeHtml(eo.completeness)} · ${escapeHtml(eo.dataLabel)}</div>
          <div class="kpi-formula"><strong>Demonstration formula:</strong> ${escapeHtml(eo.formula)} · Official monthly aggregation method pending CWS confirmation (Assumption A-04). A simple average of campaign rates would be <strong>${escapeHtml(eo.totals.simpleAverageReportedDisplay)}</strong> (${eo.totals.aggregationDeltaPctPoints >= 0 ? '+' : ''}${eo.totals.aggregationDeltaPctPoints} pp vs displayed).<br /><strong>Total delivered:</strong> ${escapeHtml(eo.totals.emailsDelivered.toLocaleString('en-US'))} · <strong>Total unique opens:</strong> ${escapeHtml(eo.totals.uniqueOpens.toLocaleString('en-US'))}</div>
        </div>
        <div class="kpi-usage">
          <p><strong>Source used:</strong> ${escapeHtml(c2.originUsed)}</p>
          <p><strong>Refresh type:</strong> ${escapeHtml(sr2.refreshTypeLabel)} (${escapeHtml(sr2.refreshTypeDetail)}) · <strong>Checked:</strong> ${escapeHtml(formatDateTime(c2.checkedAt))}</p>
          <p><strong>Live status:</strong> ${escapeHtml(eo.liveStatusLabel)} · <strong>Label:</strong> ${escapeHtml(eo.dataLabel)}</p>
        </div>
        <div style="margin-top:14px">${renderFacts(d2Facts)}</div>
      </div>

      <div>
        <div class="chart-wrap">
          <h4>${escapeHtml(d2.intendedDisplay.chart.title)}</h4>
          <div class="chart-type">Campaign horizontal bar chart · 5 campaigns ordered by send date · x-axis 0–100% starting at 0</div>
          ${renderBarChart(eo)}
        </div>
        <div class="two-col" style="margin-top:16px">
          <div>
            <h3>Who will use it</h3>
            ${renderList(d2.intendedUsers.map((u) => `${u.role} — ${u.usage}`))}
          </div>
          <div>
            <h3>What it should help them understand</h3>
            ${renderList(d2.whatItHelpsUnderstand)}
          </div>
        </div>
        <div class="two-col" style="margin-top:10px">
          <div>
            <h3>Why this display</h3>
            <p style="margin:6px 0 0;font-size:12.5px;color:#33423a">${escapeHtml(d2.intendedDisplay.whyThisDisplay)}</p>
          </div>
          <div>
            <h3>What it must not imply</h3>
            ${renderList(d2.whatItDoesNotTell, 'avoid')}
          </div>
        </div>
      </div>
    </div>
    <h3 style="margin-top:20px">Accessible text alternative — campaign rows (${escapeHtml(eo.completeness)})</h3>
    ${renderCampaignTable(eo.campaigns)}
    <div class="warn-box"><strong>Remaining limitation:</strong> the ${escapeHtml(eo.totals.weightedOpenRateDisplay)} headline is a demonstration weighted aggregation pending CWS confirmation of the official monthly method (Task 3 Subtask 1, Assumption A-04). The simple average of the five campaign reported rates is ${escapeHtml(eo.totals.simpleAverageReportedDisplay)}. Campaigns are fictional simulated aggregates; they are not real CWS Flodesk data.</div>
    <p class="table-caption">Label: ${escapeHtml(eo.dataLabel)} · Source: Flodesk campaign performance CSV (manual upload) · ${escapeHtml(eo.liveStatusLabel)} · Connection: ${escapeHtml(c2.badge)}.</p>
    <a class="back-top" href="#top">Back to top</a>
  </section>

  <section class="card" id="deferred-measures">
    <div class="card-head">
      <div>
        <div class="card-kicker">Selection boundary</div>
        <h2>Agreed Version 1 measures deferred from this first dashboard</h2>
        <p class="section-intro">The other five core metrics and the supporting YouTube Watch Time measure stay in the agreed Version 1 plan but are not shown on this working screen. They appear with no placeholder, zero, or sample numbers until a validated aggregate exists.</p>
      </div>
    </div>
    ${renderDeferredTable(register.DEFERRED_MEASURES)}
    <a class="back-top" href="#top">Back to top</a>
  </section>

  <section class="card" id="data-safety">
    <div class="card-head">
      <div>
        <div class="card-kicker">Dashboard and data safety</div>
        <h2>Data safety rules applied to this working screen</h2>
        <p class="section-intro">These ${register.DATA_SAFETY_RULES.length} rules are inherited from the Subtask 1 key-information register and apply to every value, chart, connection status, and fallback notice on this screen.</p>
      </div>
    </div>
    ${renderSensitiveDataCheck(ds)}
    <div class="safety-grid">${renderSafetyRules(register.DATA_SAFETY_RULES)}</div>
    <a class="back-top" href="#top">Back to top</a>
  </section>

  <section class="card" id="teammate-walkthrough">
    <div class="card-head">
      <div>
        <div class="card-kicker">Subtask 5 · Test the dashboard with a teammate · ${escapeHtml(wt.taskRef)}</div>
        <h2>Teammate walkthrough — human teammate record and initial issue findings</h2>
        <p class="section-intro">A human teammate who did not build this view completed the dashboard walkthrough on 2026-12-20. The earlier issue-finding walkthrough, the fixes applied, and the remaining gaps stay visible below beside the screen they describe.</p>
      </div>
    </div>
    ${renderWalkthroughRecord(wt)}
  </section>

  <div class="disclaimer"><strong>${escapeHtml(ws.dataLabel)} / ${escapeHtml(eo.dataLabel)}.</strong> ${escapeHtml(ws.disclaimer)} ${escapeHtml(eo.disclaimer)} ${escapeHtml(ws.liveStatusLabel)}. ${escapeHtml(eo.liveStatusLabel)}. This working screen is part of the Milestone 2 Task 4 deliverable (Subtask 2 screen TS2557, Subtask 3 source and refresh labels TS2558, Subtask 4 sensitive-data check TS2559, Subtask 5 teammate walkthrough TS2560) and is rendered from local data outputs only. D1 source/refresh: ${escapeHtml(sr1.sourcePlatform)} · ${escapeHtml(sr1.refreshTypeLabel)} (${escapeHtml(sr1.refreshModeDisplay)}) · last refreshed ${escapeHtml(sr1.lastRefreshLabel)}. D2 source/refresh: ${escapeHtml(sr2.sourcePlatform)} · ${escapeHtml(sr2.refreshTypeLabel)} (${escapeHtml(sr2.refreshModeDisplay)}) · last uploaded ${escapeHtml(sr2.lastRefreshLabel)}.</div>

  <footer>
    <span>Hexaverse · Centre for Wildlife Studies · ${escapeHtml(register.MILESTONE)} Task 4 — build the dashboard view · Subtask 4 sensitive-data check (${escapeHtml(ds.taskRef)}) · Subtask 5 teammate walkthrough (${escapeHtml(wt.taskRef)})</span>
    <span>Screen task ref ${escapeHtml(connectors.SCREEN_TASK_REF)} · Source/refresh task ref ${escapeHtml(sourceRefresh.SOURCE_REFRESH_TASK_REF)} · Data-safety task ref ${escapeHtml(dataSafety.DATA_SAFETY_TASK_REF)} · Walkthrough task ref ${escapeHtml(wt.taskRef)} · ${escapeHtml(connectors.SCREEN_RUBRIC)}</span>
  </footer>
</div>
<script>
(function () {
  var button = document.getElementById('refresh-dashboard');
  if (!button) return;
  button.addEventListener('click', function (event) {
    event.preventDefault();
    button.textContent = 'Reloading…';
    fetch('/api/dashboard', { cache: 'no-store' })
      .then(function () { window.location.reload(); })
      .catch(function () { window.location.reload(); });
  });
})();
</script>
</body>
</html>
`;
}

module.exports = {
  escapeHtml,
  formatDateTime,
  renderLineChart,
  renderBarChart,
  renderSourceRefreshPanel,
  renderMeasureRefreshType,
  buildDashboardHtml,
};
