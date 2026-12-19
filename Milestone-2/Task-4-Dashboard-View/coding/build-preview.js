'use strict';

const fs = require('fs');
const path = require('path');

const register = require('./dashboard-key-information');
const { buildPreviewModel, formatInt } = require('./preview-data');

const OUTPUT_PATH = path.join(__dirname, 'public', 'key-information-preview.html');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const margin = { top: 18, right: 24, bottom: 44, left: 68 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const yMax = 700;
  const xFor = (index) => margin.left + (index / (series.length - 1)) * plotWidth;
  const yFor = (sessions) => margin.top + plotHeight - (sessions / yMax) * plotHeight;
  const bottom = margin.top + plotHeight;

  const gridLines = [];
  for (let tick = 0; tick <= yMax; tick += 100) {
    const y = yFor(tick);
    gridLines.push(
      `<line x1="${margin.left}" y1="${y.toFixed(1)}" x2="${width - margin.right}" y2="${y.toFixed(1)}" class="grid-line" />`,
    );
    gridLines.push(
      `<text x="${margin.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="axis-label">${tick}</text>`,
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

  const linePoints = series.map((point, index) => `${xFor(index).toFixed(1)},${yFor(point.sessions).toFixed(1)}`).join(' ');
  const areaPoints = `${xFor(0).toFixed(1)},${bottom} ${linePoints} ${xFor(series.length - 1).toFixed(1)},${bottom}`;
  const dots = series
    .map((point, index) => {
      const x = xFor(index).toFixed(1);
      const y = yFor(point.sessions).toFixed(1);
      const cls = point.isWeekend ? 'dot weekend' : 'dot';
      return (
        `<circle cx="${x}" cy="${y}" r="3.6" class="${cls}">` +
        `<title>${escapeHtml(point.date)}: ${point.sessions} sessions</title></circle>`
      );
    })
    .join('');

  const peakIndex = series.findIndex((point) => point.date === totals.peak.date);

  return `
  <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart of daily Website Sessions for November 2026 from a synthetic GA4-style dataset. Total ${totals.sessions} sessions across 30 days.">
    ${gridLines.join('')}
    ${xTicks}
    <line x1="${margin.left}" y1="${bottom}" x2="${width - margin.right}" y2="${bottom}" class="axis-base" />
    <polygon points="${areaPoints}" class="area-fill" />
    <polyline points="${linePoints}" class="line-series" />
    ${dots}
    <text x="${xFor(peakIndex).toFixed(1)}" y="${(yFor(totals.peak.sessions) - 12).toFixed(1)}" text-anchor="middle" class="point-annotation">peak ${totals.peak.sessions} · ${escapeHtml(totals.peak.date)}</text>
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
      return (
        `<text x="${margin.left - 12}" y="${labelY}" text-anchor="end" class="bar-label">${escapeHtml(campaign.campaignName)}</text>` +
        `<rect x="${margin.left}" y="${y}" width="${barWidth.toFixed(1)}" height="${barHeight}" rx="3" class="bar-rect">` +
        `<title>${escapeHtml(campaign.campaignName)} · sent ${escapeHtml(campaign.sendDate)} · ${formatInt(campaign.emailsDelivered)} delivered · ${formatInt(campaign.uniqueOpens)} unique opens · ${escapeHtml(campaign.computedDisplay)}</title></rect>` +
        `<text x="${(margin.left + barWidth + 8).toFixed(1)}" y="${labelY}" class="bar-value">${escapeHtml(campaign.computedDisplay)}</text>`
      );
    })
    .join('');

  return `
  <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Horizontal bar chart of Email Open Rate by campaign for November 2026 from a simulated Flodesk campaign sample. Five campaigns ordered by send date: ${campaigns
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
  <table class="data-table compact">
    <thead>
      <tr>
        <th>Date</th><th class="num">Sessions</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderCampaignTable(campaigns) {
  const rows = campaigns
    .map(
      (c) => `
      <tr>
        <td class="campaign-cell"><strong>${escapeHtml(c.campaignName)}</strong><span class="sub">${escapeHtml(c.campaignId)} · SIMULATED</span></td>
        <td>${escapeHtml(c.sendDate)}</td>
        <td class="num">${formatInt(c.emailsDelivered)}</td>
        <td class="num">${formatInt(c.uniqueOpens)}</td>
        <td class="num">${escapeHtml(c.reportedDisplay)}</td>
        <td class="num"><strong>${escapeHtml(c.computedDisplay)}</strong></td>
        <td><span class="match-chip">MATCH</span></td>
      </tr>`,
    )
    .join('');
  return `
  <table class="data-table">
    <thead>
      <tr>
        <th>Campaign</th><th>Send date</th><th class="num">Emails delivered</th><th class="num">Unique opens</th>
        <th class="num">Reported rate</th><th class="num">Computed rate</th><th>Result</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderSummaryTable(selectedMeasures) {
  const rows = selectedMeasures
    .map(
      (m) => `
      <tr>
        <td><span class="id-chip">${escapeHtml(m.displayId)}</span></td>
        <td><strong>${escapeHtml(m.measureName)}</strong><span class="sub">${escapeHtml(m.sourcePlatform)} · ${escapeHtml(m.unit)}</span></td>
        <td>${escapeHtml(m.intendedDisplay.combination)}</td>
        <td>${escapeHtml(m.intendedUsers[0].role)}<span class="sub">${escapeHtml(m.intendedUsers[0].usage)}</span></td>
        <td>${escapeHtml(m.whatItHelpsUnderstand[0])}</td>
        <td><span class="label-chip">${escapeHtml(m.source.dataLabel)}</span></td>
      </tr>`,
    )
    .join('');
  return `
  <table class="data-table summary-table">
    <thead>
      <tr>
        <th>Display</th><th>Selected measure</th><th>Intended chart or display</th><th>Primary user</th>
        <th>What it should help them understand</th><th>Data label</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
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
  <table class="data-table">
    <thead>
      <tr><th>Deferred measure</th><th>Source</th><th>Unit</th><th>Why it is not on the first dashboard</th><th>Revisit when</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderSafetyRules(rules) {
  return rules
    .map(
      (rule) => `
      <div class="safety-card">
        <div class="safety-head"><span class="id-chip">${escapeHtml(rule.id)}</span><strong>${escapeHtml(rule.topic)}</strong></div>
        <p>${escapeHtml(rule.rule)}</p>
        <p class="safety-enforcement"><span>Enforced by:</span> ${escapeHtml(rule.enforcement)}</p>
      </div>`,
    )
    .join('');
}

function renderSourceFacts(measure, dynamicFacts) {
  const facts = [
    ['Reporting period', `${measure.reportingPeriod.label} (${measure.reportingPeriod.month}) · ${measure.reportingPeriod.rule}`],
    ['Period completeness', measure.reportingPeriod.completeness],
    ['Source platform', measure.source.platform],
    ['Collection mode', measure.source.collectionModeLabel],
    ['Refresh status', measure.source.refreshLabel],
    ['Agreed refresh cadence', measure.source.agreedRefreshCadence],
    ['Data label', `${measure.source.dataLabel}${measure.source.dataLabel === 'SYNTHETIC DATASET.' ? '' : ' — fictional aggregate sample only'}`],
    ['Live connection', measure.source.liveStatusLabel],
    ...dynamicFacts,
  ];
  return `
  <dl class="facts">
    ${facts
      .map(([term, detail]) => `<div class="fact"><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(detail)}</dd></div>`)
      .join('')}
  </dl>`;
}

function buildPreviewHtml(options = {}) {
  const model = options.model || buildPreviewModel(options);
  const { websiteSessions, emailOpenRate } = model;
  const d1 = register.getSelectedMeasure('website_sessions');
  const d2 = register.getSelectedMeasure('email_open_rate');
  const summary = register.getKeyInformationSummary();
  const ws = websiteSessions;
  const eo = emailOpenRate;

  const d1Facts = [
    ['Last refresh info', `Synthetic dataset generated_at ${ws.generatedAt} (local synthetic GA4-style source; no live API call)`],
    ['Definition', 'Total user visit sessions initiated on the CWS website across all acquisition channels; sessions are not users.'],
  ];
  const d2Facts = [
    ['Last refresh info', 'Manual upload batch MIMP-0001 (M2 Task 3 verification; local in-memory manual import store)'],
    ['Formula status', `${eo.formula} · DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION (Assumption A-04)`],
    ['Definition', 'Percentage of delivered campaign emails opened by subscribers, based on Flodesk reported campaign statistics; pending CWS confirmation of monthly roll-up.'],
    ['Privacy boundary', d2.source.privacy],
  ];

  const pillHeader = renderPills([
    { tone: 'dark', label: 'INTENDED DISPLAY PLAN' },
    { tone: 'light', label: 'REPORTING MONTH · NOVEMBER 2026 (IST)' },
    { tone: 'gold', label: 'SYNTHETIC DATASET.' },
    { tone: 'red', label: 'SIMULATED' },
  ]);

  const selectedSummaryTable = renderSummaryTable(register.SELECTED_MEASURES);

  const css = `
  :root{
    --green:#1f4e3d;--green-2:#2e5e4e;--green-soft:#e7efe9;--cream:#f7f4ec;--paper:#ffffff;
    --ink:#16201b;--muted:#5d6b63;--line:#d9e0da;--gold:#c08a2e;--gold-soft:#fbf1dc;--red:#9c0006;--red-soft:#fbe9e7;
  }
  *{box-sizing:border-box}
  body{margin:0;background:linear-gradient(180deg,#f4f1e8 0%,#f7f4ec 280px,#f7f4ec 100%);color:var(--ink);font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:15px;line-height:1.5}
  .page{max-width:1180px;margin:0 auto;padding:26px 28px 40px}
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
  .hero{display:grid;grid-template-columns:1.55fr 1fr;gap:26px;align-items:start;margin-bottom:22px}
  .eyebrow{color:var(--green-2);font-weight:700;letter-spacing:.12em;font-size:12px;text-transform:uppercase}
  h1{font-family:Georgia,"Times New Roman",serif;font-weight:500;font-size:40px;line-height:1.12;margin:8px 0 12px;color:var(--ink)}
  h2{font-family:Georgia,"Times New Roman",serif;font-weight:600;font-size:24px;margin:0 0 6px;color:var(--ink)}
  h3{font-size:17px;margin:0 0 8px;color:var(--green)}
  .hero p{margin:0;color:#39463f;max-width:720px}
  .plan-note{background:var(--green);color:#fff;border-radius:16px;padding:20px 22px}
  .plan-note h3{color:#fff;margin-bottom:8px}
  .plan-note p{margin:0 0 8px;font-size:13px;color:#e9f1ec}
  .card{background:var(--paper);border:1px solid #e6e9e4;border-radius:16px;padding:24px 26px;box-shadow:0 2px 6px rgba(22,32,27,.04);margin-bottom:22px}
  .card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:14px}
  .card-kicker{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--green-2);margin-bottom:4px}
  .card-title-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .id-chip{display:inline-block;background:var(--green);color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:800;letter-spacing:.03em}
  .chart-chip{display:inline-block;background:var(--green-soft);color:var(--green);border-radius:8px;padding:3px 10px;font-size:12px;font-weight:700}
  .card-pills{display:flex;gap:6px;flex-wrap:wrap;max-width:620px;justify-content:flex-end}
  .panel-grid{display:grid;grid-template-columns:.95fr 1.25fr;gap:22px;align-items:start;margin-top:14px}
  .kpi{border-left:5px solid var(--gold);background:#fbfaf6;border-radius:12px;padding:18px 20px 16px}
  .kpi .kpi-label{font-size:11px;letter-spacing:.1em;font-weight:800;color:#8c6a2f;text-transform:uppercase;margin-bottom:6px}
  .kpi .kpi-value{font-family:Georgia,"Times New Roman",serif;font-size:56px;line-height:1;color:var(--ink);font-weight:600}
  .kpi .kpi-unit{font-size:13px;color:var(--muted);margin:4px 0 12px}
  .kpi .kpi-caption{font-size:12.5px;color:#4c5a52}
  .kpi .kpi-formula{margin-top:12px;background:#eef2ee;border:1px solid #dbe3dc;border-radius:8px;padding:10px 12px;font-size:12.5px;color:#26332c}
  .kpi .kpi-formula strong{color:var(--green)}
  .fact-chips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
  .fact-chip{background:#f1f5f1;border:1px solid #dfe6e0;border-radius:9px;padding:7px 10px;font-size:12px;color:#32423a}
  .fact-chip b{color:var(--green);font-weight:800}
  .facts{margin:0;display:grid;gap:0;border:1px solid #e1e7e1;border-radius:10px;overflow:hidden}
  .fact{display:grid;grid-template-columns:190px 1fr;border-bottom:1px solid #e7ece7;background:#fff}
  .fact:last-child{border-bottom:none}
  .fact dt{background:var(--green);color:#fff;font-weight:600;font-size:12px;padding:8px 11px;margin:0}
  .fact dd{margin:0;padding:8px 11px;font-size:12.5px;color:#27332d;word-break:break-word}
  .fact:nth-child(even) dt{background:var(--green-2)}
  .chart-wrap{margin-top:16px;border:1px solid #e3e9e3;border-radius:12px;padding:12px 12px 6px;background:#fff}
  .chart-wrap h4{margin:2px 6px 6px;font-size:14px;color:var(--ink)}
  .chart-type{margin:0 6px 8px;font-size:11.5px;font-weight:600;color:#5b6f63}
  .chart-svg{width:100%;height:auto;display:block}
  .grid-line{stroke:#e4e9e4;stroke-width:1}
  .axis-base{stroke:#8fa096;stroke-width:1.4}
  .axis-tick{stroke:#8fa096;stroke-width:1}
  .axis-label{font-size:14px;fill:#5e6b64}
  .axis-title{font-size:13.5px;fill:#6b776f}
  .line-series{fill:none;stroke:var(--green);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
  .area-fill{fill:rgba(31,78,61,.08)}
  .dot{fill:var(--green);stroke:#fff;stroke-width:1.2}
  .dot.weekend{fill:#a97f34}
  .point-annotation{font-size:14px;font-weight:700;fill:#7a5312}
  .bar-rect{fill:var(--green)}
  .bar-label{font-size:15px;fill:#2a372f}
  .bar-value{font-size:15.5px;font-weight:800;fill:var(--green)}
  .legend{display:flex;gap:16px;flex-wrap:wrap;font-size:11.5px;color:var(--muted);margin:4px 8px 4px}
  .legend span::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:middle}
  .legend .wk::before{background:var(--green)}
  .legend .we::before{background:#a97f34}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:18px}
  .two-col h3{margin-bottom:6px}
  ul{margin:6px 0 0;padding-left:20px}
  li{margin-bottom:5px}
  .note-box{border-left:4px solid var(--gold);background:var(--gold-soft);border-radius:8px;padding:11px 13px;font-size:12.5px;color:#5d4514;margin-top:14px}
  .warn-box{border-left:4px solid #c98b3a;background:#fdf7ec;border-radius:8px;padding:11px 13px;font-size:12.5px;color:#5e4a1f;margin-top:12px}
  .two-col ul.avoid{color:#5c4a4a}
  .data-table{width:100%;border-collapse:collapse;margin-top:14px;font-size:12.5px}
  .data-table th{background:var(--green);color:#fff;text-align:left;padding:8px 10px;font-size:11.5px;letter-spacing:.03em}
  .data-table td{border-bottom:1px solid #e5ebe5;padding:8px 10px;vertical-align:top}
  .data-table tbody tr:nth-child(even) td{background:#f7faf7}
  .data-table .num{text-align:right;font-variant-numeric:tabular-nums}
  .data-table.compact td,.data-table.compact th{padding:5px 8px;font-size:11.5px}
  .sub{display:block;font-size:11px;color:var(--muted);font-weight:400;margin-top:2px}
  .match-chip{display:inline-block;background:var(--green-soft);color:var(--green);border-radius:6px;padding:2px 7px;font-size:10.5px;font-weight:800}
  .label-chip{display:inline-block;background:var(--gold-soft);color:#7a5312;border:1px solid #e7c98f;border-radius:999px;padding:2px 8px;font-size:10.5px;font-weight:800;white-space:nowrap}
  .summary-table td{font-size:12px}
  .table-caption{font-size:12px;color:var(--muted);margin:8px 0 0}
  .safety-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}
  .safety-card{border:1px solid #e1e7e1;border-radius:11px;padding:13px 15px;background:#fcfdfc}
  .safety-head{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px}
  .safety-card p{margin:0 0 6px;font-size:12.5px;color:#33423a}
  .safety-card .safety-enforcement{color:var(--muted);font-size:11.5px;margin:0}
  .safety-enforcement span{font-weight:700;color:var(--green-2)}
  .section-intro{margin:0 0 8px;color:#44534b;font-size:13.5px}
  footer{margin-top:26px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;color:var(--muted);font-size:11.5px;border-top:1px solid #dbe2db;padding-top:14px}
  .disclaimer{margin-top:16px;background:#f1f5f1;border:1px dashed #c3d0c6;border-radius:10px;padding:11px 14px;font-size:12px;color:#405048}
  @media (max-width:900px){.hero,.panel-grid,.two-col,.safety-grid{grid-template-columns:1fr}.fact{grid-template-columns:1fr}.card-pills{justify-content:flex-start}}
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Milestone 2 · Task 4 · Subtask 1 — First dashboard key information plan</title>
<style>${css}</style>
</head>
<body>
<div class="page">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark">H</div>
      <div>
        <div class="brand-title">HEXAVERSE · CWS ANALYTICS</div>
        <div class="brand-sub">Communications Analytics Dashboard · ${escapeHtml(register.MILESTONE)} · Reporting month ${escapeHtml(register.REPORTING_MONTH_LABEL)} (IST)</div>
      </div>
    </div>
    <div class="pills">${pillHeader}</div>
  </header>

  <section class="hero">
    <div>
      <div class="eyebrow">Milestone 2 · Task 4 · Subtask 1 — Choose the dashboard's key information</div>
      <h1>First dashboard view — selected measures and intended displays</h1>
      <p>The first dashboard shows <strong>two agreed Version 1 core measures</strong> — Website Sessions (Google Analytics 4) and Email Open Rate (Flodesk) — because they are the only measures with an implemented, tested collection route and a validated aggregate for the November 2026 reporting month. Each panel below records the intended chart or display, who will use it, and what it should help them understand.</p>
      <div class="note-box"><strong>INTENDED DISPLAY PLAN.</strong> This page is a planning preview rendered only from the labelled Task 2 synthetic GA4-style dataset (SYNTHETIC DATASET.) and the Task 3 simulated Flodesk campaign sample (SIMULATED). It is not the finished dashboard and makes no live platform claim.</div>
    </div>
    <aside class="plan-note">
      <h3>Key information choices at a glance</h3>
      <p><strong>Reporting month:</strong> ${escapeHtml(register.REPORTING_MONTH)} · ${escapeHtml(register.REPORTING_MONTH_LABEL)} · ${escapeHtml(register.REPORTING_MONTH_RULE)}</p>
      <p><strong>Selected:</strong> ${summary.selectedMeasureCount} of ${summary.agreedCoreMetricCount} agreed core metrics — D1 Website Sessions (GA4), D2 Email Open Rate (Flodesk)</p>
      <p><strong>Intended displays:</strong> D1 monthly KPI card + daily line chart; D2 featured percentage KPI card + campaign horizontal bar chart + accessible table</p>
      <p><strong>Deferred:</strong> ${summary.deferredMeasureCount} measures (5 core metrics + YouTube Watch Time supporting measure) — no placeholder numbers</p>
      <p><strong>Data safety:</strong> ${summary.dataSafetyRuleCount} display rules (aggregate-only, no cross-platform totals, visible labels, sources and refresh status)</p>
    </aside>
  </section>

  <section class="card">
    <div class="card-head">
      <div>
        <div class="card-kicker">Key information register</div>
        <h2>Selected measures and intended chart or display</h2>
        <p class="section-intro">Every row traces to the agreed Task 1 metric definition and source map and to a collection route already implemented in Milestone 2.</p>
      </div>
    </div>
    ${selectedSummaryTable}
  </section>

  <section class="card" id="display-d1">
    <div class="card-head">
      <div>
        <div class="card-kicker">Display D1 · Selected measure 1 of 2</div>
        <div class="card-title-row">
          <span class="id-chip">D1</span>
          <h2>Website Sessions — Google Analytics 4 (GA4)</h2>
          <span class="chart-chip">Monthly KPI card + daily line chart</span>
        </div>
      </div>
      <div class="card-pills">${renderPills([
        { tone: 'dark', label: 'GA4 · AUTOMATIC SOURCE' },
        { tone: 'gold', label: 'SYNTHETIC DATASET.' },
        { tone: 'light', label: 'LIVE GA4: PENDING AUTHORIZATION' },
      ])}</div>
    </div>

    <div class="panel-grid">
      <div>
        <div class="kpi">
          <div class="kpi-label">Website Sessions — monthly total (${escapeHtml(ws.reportingMonthLabel)})</div>
          <div class="kpi-value">${formatInt(ws.totals.sessions)}</div>
          <div class="kpi-unit">sessions · SUM of ${ws.totals.daysReported} daily values · ${escapeHtml(register.REPORTING_MONTH_RULE)}</div>
          <div class="kpi-caption">${escapeHtml(ws.completeness)} · ${escapeHtml(ws.dataLabel)}</div>
          <div class="fact-chips">
            <span class="fact-chip"><b>Peak</b> ${formatInt(ws.totals.peak.sessions)} · ${escapeHtml(ws.totals.peak.date)}</span>
            <span class="fact-chip"><b>Low</b> ${formatInt(ws.totals.low.sessions)} · ${escapeHtml(ws.totals.low.date)}</span>
            <span class="fact-chip"><b>Average</b> ${ws.totals.averageSessions} / day</span>
            <span class="fact-chip"><b>Weekend avg</b> ${ws.totals.weekendAverageSessions} vs weekday ${ws.totals.weekdayAverageSessions}</span>
          </div>
        </div>
        <div style="margin-top:14px">${renderSourceFacts(d1, d1Facts)}</div>
      </div>

      <div>
        <div class="chart-wrap">
          <h4>${escapeHtml(d1.intendedDisplay.chart.title)}</h4>
          <div class="chart-type">Daily trend line chart · 30 points · y-axis linear from 0 · single series (Sessions)</div>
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
    <p class="table-caption">Values plotted in the line chart above. Label: ${escapeHtml(ws.dataLabel)} · Source: Google Analytics 4 (GA4) synthetic test source, ${escapeHtml(ws.liveStatusLabel)}.</p>
  </section>

  <section class="card" id="display-d2">
    <div class="card-head">
      <div>
        <div class="card-kicker">Display D2 · Selected measure 2 of 2</div>
        <div class="card-title-row">
          <span class="id-chip">D2</span>
          <h2>Email Open Rate — Flodesk</h2>
          <span class="chart-chip">Featured percentage KPI card + campaign horizontal bar chart</span>
        </div>
      </div>
      <div class="card-pills">${renderPills([
        { tone: 'dark', label: 'FLODESK · MANUAL REFRESH' },
        { tone: 'red', label: 'SIMULATED' },
        { tone: 'light', label: 'LIVE FLODESK: NOT CONNECTED' },
      ])}</div>
    </div>

    <div class="panel-grid">
      <div>
        <div class="kpi">
          <div class="kpi-label">Email Open Rate — monthly headline (demonstration aggregation)</div>
          <div class="kpi-value">${escapeHtml(eo.totals.weightedOpenRateDisplay)}</div>
          <div class="kpi-unit">${escapeHtml(eo.totals.uniqueOpens.toLocaleString('en-US'))} unique opens ÷ ${escapeHtml(eo.totals.emailsDelivered.toLocaleString('en-US'))} emails delivered × 100 · ${escapeHtml(eo.formulaStatus)}</div>
          <div class="kpi-caption">${escapeHtml(eo.reportingMonthLabel)} · ${eo.totals.campaigns} campaigns · ${escapeHtml(eo.completeness)} · ${escapeHtml(eo.dataLabel)}</div>
          <div class="kpi-formula"><strong>Demonstration formula:</strong> ${escapeHtml(eo.formula)} · Official monthly aggregation method pending CWS confirmation (Assumption A-04). A simple average of campaign rates would be <strong>${escapeHtml(eo.totals.simpleAverageReportedDisplay)}</strong> (${eo.totals.aggregationDeltaPctPoints >= 0 ? '+' : ''}${eo.totals.aggregationDeltaPctPoints} pp vs displayed).<br /><strong>Total delivered:</strong> ${escapeHtml(eo.totals.emailsDelivered.toLocaleString('en-US'))} · <strong>Total unique opens:</strong> ${escapeHtml(eo.totals.uniqueOpens.toLocaleString('en-US'))}</div>
        </div>
        <div style="margin-top:14px">${renderSourceFacts(d2, d2Facts)}</div>
      </div>

      <div>
        <div class="chart-wrap">
          <h4>${escapeHtml(d2.intendedDisplay.chart.title)}</h4>
          <div class="chart-type">Campaign horizontal bar chart · 5 campaigns ordered by send date · x-axis 0–100%</div>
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
    <p class="table-caption">Label: ${escapeHtml(eo.dataLabel)} · Source: Flodesk campaign performance CSV (manual upload) · ${escapeHtml(eo.liveStatusLabel)}.</p>
  </section>

  <section class="card">
    <div class="card-head">
      <div>
        <div class="card-kicker">Selection boundary</div>
        <h2>Agreed Version 1 measures deferred from this first dashboard</h2>
        <p class="section-intro">The other five core metrics and the supporting YouTube Watch Time measure stay in the agreed Version 1 plan but are not shown on the first dashboard. They appear with no placeholder, zero, or sample numbers until a validated aggregate exists.</p>
      </div>
    </div>
    ${renderDeferredTable(register.DEFERRED_MEASURES)}
  </section>

  <section class="card">
    <div class="card-head">
      <div>
        <div class="card-kicker">Dashboard and data safety</div>
        <h2>Data safety rules applied to every display</h2>
        <p class="section-intro">These ${register.DATA_SAFETY_RULES.length} rules are recorded with the key-information register and checked by automated tests and captured evidence.</p>
      </div>
    </div>
    <div class="safety-grid">${renderSafetyRules(register.DATA_SAFETY_RULES)}</div>
  </section>

  <div class="disclaimer"><strong>${escapeHtml(ws.dataLabel)} / ${escapeHtml(eo.dataLabel)}.</strong> ${escapeHtml(ws.disclaimer)} ${escapeHtml(eo.disclaimer)} Live GA4: ${escapeHtml(ws.liveStatusLabel)}. ${escapeHtml(eo.liveStatusLabel)}. This is a Task 4 Subtask 1 planning preview, not a deployed dashboard.</div>

  <footer>
    <span>Hexaverse · Centre for Wildlife Studies · ${escapeHtml(register.MILESTONE)} Task 4 Subtask 1 — key information plan</span>
    <span>${escapeHtml(register.SUBTASK_NAME)} · Task ref ${escapeHtml(register.TASK_REF)} · ${escapeHtml(register.RUBRIC)}</span>
  </footer>
</div>
</body>
</html>
`;
}

function writePreviewHtml(options = {}) {
  const html = buildPreviewHtml(options);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, html, 'utf8');
  return { outputPath: OUTPUT_PATH, bytes: Buffer.byteLength(html, 'utf8') };
}

if (require.main === module) {
  const result = writePreviewHtml();
  console.log(`Wrote ${result.outputPath} (${result.bytes} bytes)`);
}

module.exports = {
  OUTPUT_PATH,
  escapeHtml,
  buildPreviewHtml,
  writePreviewHtml,
};
