(() => {
  'use strict';

  const LS_STATE = 'cws_console_state_v1';
  const DATA_SCHEMA_VERSION = 2;
  const LS_SESSION = 'cws_console_session_v1';
  const SS_SESSION = 'cws_console_session_v1';
  const MAX_UPLOAD_BYTES = 102400;
  const MAX_UPLOAD_ROWS = 5000;
  const SYNTHETIC_BANNER = 'SYNTHETIC DATA – NOT CONNECTED TO CWS PLATFORMS';
  const IMPORTED_BANNER = 'IMPORTED CSV DATA – NOT CONNECTED TO CWS PLATFORMS';

  const PALETTE = {
    rust: '#b53a1f', blue: '#2f5368', ochre: '#b07a1f', plum: '#7a4b63',
    ink: '#1c1916', muted: '#6d6457', surface: '#fbf7ee', grid: 'rgba(28,25,22,.085)', sand: '#e9dfcc'
  };
  const COLORS = { rust: 'var(--accent)', blue: 'var(--blue)', ochre: 'var(--ochre)', plum: 'var(--plum)' };
  const COLOR_NAMES = ['rust', 'blue', 'ochre', 'plum'];
  const HEX = { rust: PALETTE.rust, blue: PALETTE.blue, ochre: PALETTE.ochre, plum: PALETTE.plum };

  let uid = 0;
  const nextId = (prefix = 'c') => `${prefix}${++uid}`;

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);

  const fmt = new Intl.NumberFormat('en-US');
  const fmtInt = (n) => fmt.format(Math.round(Number.isFinite(Number(n)) ? Number(n) : 0));
  const fmt1 = (n) => Number.isFinite(Number(n)) ? Number(n).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '—';
  const fmt2 = (n) => Number.isFinite(Number(n)) ? Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—';
  const fmtCompact = (n) => {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (Math.abs(v) >= 10000) return `${Math.round(v / 1000)}K`;
    if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}K`;
    return fmtInt(v);
  };
  const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const formatInr = (n) => inr.format(Number(n) || 0);
  const formatInrShort = (n) => {
    const v = Number(n) || 0;
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)}Cr`;
    if (v >= 100000) return `₹${(v / 100000).toFixed(2)}L`;
    if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
    return `₹${fmtInt(v)}`;
  };
  const formatInrTick = (n) => {
    const v = Number(n) || 0;
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`;
    if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
    if (v >= 1000) return `₹${Math.round(v / 1000)}K`;
    return `₹${fmtInt(v)}`;
  };

  const sum = (items, getter) => items.reduce((total, item) => total + (Number(getter ? getter(item) : item) || 0), 0);
  const mean = (values) => values.length ? sum(values) / values.length : 0;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const parseDate = (value) => new Date(`${value}T00:00:00Z`);
  const formatDay = (value) => {
    const date = parseDate(value);
    if (Number.isNaN(date.getTime())) return String(value || '—');
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date);
  };
  const formatDateLong = (value) => {
    const date = parseDate(value);
    if (Number.isNaN(date.getTime())) return String(value || '—');
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  };
  const formatTimestamp = (iso) => {
    const date = iso ? new Date(iso) : new Date();
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  };
  const weekShort = (week) => String(week || '').replace(/^\d{4}-W/, 'W');
  const formatDuration = (seconds) => {
    const sec = Math.max(0, Math.round(Number(seconds) || 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  };
  const cleanCampaignName = (name) => String(name || '').replace(/^\[(SIMULATED|SYNTHETIC)\]\s*/i, '');
  const truncate = (text, max = 24) => {
    const str = String(text || '');
    return str.length > max ? `${str.slice(0, max - 1)}…` : str;
  };
  const slugify = (text) => String(text || 'report').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'report';

  /* ---------- Default sample datasets ---------- */
  const WEB_COUNTS = [385, 574, 587, 604, 539, 567, 430, 358, 546, 533, 502, 613, 597, 379, 419, 577, 600, 593, 586, 615, 564, 447, 673, 621, 674, 610, 614, 475, 458, 641];

  const buildWebsiteRows = () => WEB_COUNTS.map((sessions, i) => ({
    reporting_date: `2026-11-${String(i + 1).padStart(2, '0')}`,
    sessions,
    source: 'synthetic_ga4',
    generated_at: '2026-12-13T00:00:00.000Z',
    data_label: 'SYNTHETIC DATASET.'
  }));

  const SEARCH_QUERIES = [
    ['wildlife conservation courses', 4800, 236, 6.2],
    ['wildlife volunteer opportunities', 3650, 154, 7.8],
    ['snake rescue training', 2940, 178, 4.9],
    ['wildlife photography workshop', 2210, 92, 9.4],
    ['forest trail field trip', 1680, 71, 8.1],
    ['wildlife volunteer india', 1480, 66, 8.7],
    ['nature education programs', 1210, 49, 9.6],
    ['conservation internship', 980, 38, 10.8],
    ['elephant conflict workshop', 760, 31, 11.2]
  ];
  const SEARCH_DATES = ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'];
  const SEARCH_WEIGHTS = [0.16, 0.19, 0.21, 0.22, 0.22];

  function distributeInt(total, weights) {
    const out = [];
    let used = 0;
    weights.forEach((w, i) => {
      if (i === weights.length - 1) out.push(total - used);
      else {
        const part = Math.round(total * w);
        out.push(part);
        used += part;
      }
    });
    return out;
  }

  function buildSearchRows() {
    const rows = [];
    SEARCH_QUERIES.forEach(([query, impressions, clicks, avg_position], qIdx) => {
      const weights = SEARCH_WEIGHTS.map((_, i) => SEARCH_WEIGHTS[(i + qIdx) % SEARCH_WEIGHTS.length]);
      const weightTotal = sum(weights);
      const normalized = weights.map((w) => w / weightTotal);
      const impParts = distributeInt(impressions, normalized);
      const clickParts = distributeInt(clicks, normalized);
      SEARCH_DATES.forEach((date, i) => {
        const imp = Math.max(0, impParts[i]);
        const clk = Math.min(imp, Math.max(0, clickParts[i]));
        rows.push({
          reporting_date: date,
          query,
          impressions: imp,
          clicks: clk,
          ctr_pct: Number((imp ? (clk / imp) * 100 : 0).toFixed(2)),
          avg_position,
          data_label: 'SIMULATED SAMPLE'
        });
      });
    });
    return rows;
  }

  const SOCIAL_BASE = [
    ['2026-W45', 'Instagram', 18400, 14800, 1420, 86],
    ['2026-W45', 'LinkedIn', 5200, 4100, 410, 24],
    ['2026-W46', 'Instagram', 20100, 16200, 1580, 94],
    ['2026-W46', 'LinkedIn', 6100, 4800, 470, 31],
    ['2026-W47', 'Instagram', 17600, 14100, 1310, 75],
    ['2026-W47', 'LinkedIn', 5700, 4500, 420, 27],
    ['2026-W48', 'Instagram', 22900, 18400, 1840, 112],
    ['2026-W48', 'LinkedIn', 6800, 5300, 540, 38]
  ];

  const FUND_BASE = [
    ['2026-W45', 'Email', 48, 86400, 1800],
    ['2026-W45', 'Website', 36, 72000, 2000],
    ['2026-W45', 'Events', 14, 35000, 2500],
    ['2026-W46', 'Email', 52, 93600, 1800],
    ['2026-W46', 'Website', 41, 82000, 2000],
    ['2026-W46', 'Events', 18, 45000, 2500],
    ['2026-W47', 'Email', 61, 109800, 1800],
    ['2026-W47', 'Website', 45, 90000, 2000],
    ['2026-W47', 'Events', 21, 52500, 2500],
    ['2026-W48', 'Email', 74, 133200, 1800],
    ['2026-W48', 'Website', 57, 114000, 2000],
    ['2026-W48', 'Events', 29, 72500, 2500]
  ];

  const DEFAULT_ROWS = {
    website: buildWebsiteRows(),
    search: buildSearchRows(),
    social: SOCIAL_BASE.map(([week, channel, impressions, reach, engagements, followers_gained]) => ({
      week, channel, impressions, reach, engagements, followers_gained, data_label: 'SIMULATED SAMPLE'
    })),
    youtube: [
      { video_title: 'Inside the Western Ghats field station', published_date: '2026-11-02', views: 18400, watch_hours: 1960, avg_view_duration_sec: 384, subscribers_gained: 212, data_label: 'SIMULATED SAMPLE' },
      { video_title: 'Meet the Wild Seve response team', published_date: '2026-11-09', views: 12900, watch_hours: 1260, avg_view_duration_sec: 352, subscribers_gained: 141, data_label: 'SIMULATED SAMPLE' },
      { video_title: 'A morning on the wildlife corridor', published_date: '2026-11-16', views: 9700, watch_hours: 1040, avg_view_duration_sec: 386, subscribers_gained: 98, data_label: 'SIMULATED SAMPLE' },
      { video_title: 'Why coexistence matters', published_date: '2026-11-21', views: 7200, watch_hours: 610, avg_view_duration_sec: 305, subscribers_gained: 64, data_label: 'SIMULATED SAMPLE' },
      { video_title: 'Volunteer diaries: first survey', published_date: '2026-11-26', views: 5400, watch_hours: 430, avg_view_duration_sec: 286, subscribers_gained: 47, data_label: 'SIMULATED SAMPLE' },
      { video_title: 'November field notes', published_date: '2026-11-30', views: 3800, watch_hours: 270, avg_view_duration_sec: 256, subscribers_gained: 29, data_label: 'SIMULATED SAMPLE' }
    ],
    email: [
      { campaign_id: 'SIM-2026-11-01', campaign_name: '[SIMULATED] November Supporter Newsletter', send_date: '2026-11-04', reporting_month: '2026-11', emails_delivered: 4200, unique_opens: 1680, reported_open_rate_pct: 40.0, data_label: 'SIMULATED' },
      { campaign_id: 'SIM-2026-11-02', campaign_name: '[SIMULATED] Wild Seve Field Update', send_date: '2026-11-11', reporting_month: '2026-11', emails_delivered: 3900, unique_opens: 1404, reported_open_rate_pct: 36.0, data_label: 'SIMULATED' },
      { campaign_id: 'SIM-2026-11-03', campaign_name: '[SIMULATED] Year-End Appeal Preview', send_date: '2026-11-18', reporting_month: '2026-11', emails_delivered: 4500, unique_opens: 1935, reported_open_rate_pct: 43.0, data_label: 'SIMULATED' },
      { campaign_id: 'SIM-2026-11-04', campaign_name: '[SIMULATED] Giving Tuesday Reminder', send_date: '2026-11-24', reporting_month: '2026-11', emails_delivered: 5100, unique_opens: 2244, reported_open_rate_pct: 44.0, data_label: 'SIMULATED' },
      { campaign_id: 'SIM-2026-11-05', campaign_name: '[SIMULATED] November Volunteer Callout', send_date: '2026-11-28', reporting_month: '2026-11', emails_delivered: 2750, unique_opens: 880, reported_open_rate_pct: 32.0, data_label: 'SIMULATED' }
    ],
    fundraising: FUND_BASE.map(([week, channel, transactions, amount_inr, avg_gift_inr]) => ({
      week, channel, transactions, amount_inr, avg_gift_inr, data_label: 'SIMULATED SAMPLE'
    })),
    campaigns: [
      { campaign_name: 'Month of Giving', primary_channel: 'Multi-channel', start_date: '2026-11-01', end_date: '2026-12-10', website_sessions: 8420, email_open_rate_pct: 41.2, video_views: 16800, aggregate_donations_inr: 412000, audience_reached: 18600, engagements: 2980, conversions: 412, status: 'Active', data_label: 'SIMULATED SAMPLE' },
      { campaign_name: 'Wild Seve Field Update', primary_channel: 'Email + Social', start_date: '2026-11-04', end_date: '2026-11-12', website_sessions: 2340, email_open_rate_pct: 36.0, video_views: 6200, aggregate_donations_inr: 148000, audience_reached: 12400, engagements: 2110, conversions: 268, status: 'Completed', data_label: 'SIMULATED SAMPLE' },
      { campaign_name: 'Giving Tuesday Reminder', primary_channel: 'Email', start_date: '2026-11-22', end_date: '2026-11-26', website_sessions: 1680, email_open_rate_pct: 44.0, video_views: 2400, aggregate_donations_inr: 96500, audience_reached: 5100, engagements: 2244, conversions: 196, status: 'Completed', data_label: 'SIMULATED SAMPLE' },
      { campaign_name: 'Western Ghats Film Series', primary_channel: 'YouTube + Social', start_date: '2026-11-05', end_date: '2026-12-15', website_sessions: 6100, email_open_rate_pct: 38.5, video_views: 35600, aggregate_donations_inr: 238000, audience_reached: 34600, engagements: 4310, conversions: 274, status: 'Active', data_label: 'SIMULATED SAMPLE' },
      { campaign_name: 'Wildlife Volunteer Callout', primary_channel: 'Email + LinkedIn', start_date: '2026-11-15', end_date: '2026-11-30', website_sessions: 1190, email_open_rate_pct: 32.0, video_views: 1400, aggregate_donations_inr: 42000, audience_reached: 8750, engagements: 1480, conversions: 164, status: 'Completed', data_label: 'SIMULATED SAMPLE' },
      { campaign_name: 'Year-End Appeal Preview', primary_channel: 'Email + Website', start_date: '2026-11-18', end_date: '2026-12-31', website_sessions: 4260, email_open_rate_pct: 43.0, video_views: 5100, aggregate_donations_inr: 305000, audience_reached: 16200, engagements: 2860, conversions: 351, status: 'Active', data_label: 'SIMULATED SAMPLE' }
    ]
  };

  /* ---------- Validation helpers ---------- */
  const isIntString = (v) => /^\d+$/.test(String(v)) && Number.isSafeInteger(Number(v));
  const isNumeric = (v) => String(v) !== '' && Number.isFinite(Number(v));
  const validDateString = (v) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return false;
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  };
  const fail = (error) => ({ ok: false, error });
  const okRow = (row) => ({ ok: true, row });

  function normalizeWebsite(r) {
    if (!validDateString(r.reporting_date)) return fail('reporting_date must be a valid YYYY-MM-DD date.');
    if (!isIntString(r.sessions)) return fail('sessions must be a non-negative integer.');
    if (!r.source) return fail('source is required.');
    if (!r.generated_at) return fail('generated_at is required.');
    if (!r.data_label) return fail('data_label is required.');
    return okRow({ reporting_date: r.reporting_date, sessions: Number(r.sessions), source: r.source, generated_at: r.generated_at, data_label: r.data_label });
  }

  function normalizeSearch(r, schema = { enriched: true }) {
    if (schema.enriched && !validDateString(r.reporting_date)) return fail('reporting_date must be a valid YYYY-MM-DD date.');
    if (!r.query) return fail('query is required.');
    if (!isIntString(r.impressions)) return fail('impressions must be a non-negative integer.');
    if (!isIntString(r.clicks)) return fail('clicks must be a non-negative integer.');
    if (Number(r.clicks) > Number(r.impressions)) return fail('clicks cannot exceed impressions.');
    if (!isNumeric(r.ctr_pct)) return fail('ctr_pct must be numeric.');
    const ctr = Number(r.ctr_pct);
    if (ctr < 0 || ctr > 100) return fail('ctr_pct must be between 0 and 100.');
    const implied = Number(r.impressions) > 0 ? (Number(r.clicks) / Number(r.impressions)) * 100 : 0;
    if (Math.abs(ctr - implied) > 0.05) return fail(`ctr_pct ${ctr} does not match implied CTR ${implied.toFixed(2)}.`);
    if (!isNumeric(r.avg_position) || Number(r.avg_position) < 0) return fail('avg_position must be a non-negative number.');
    if (!r.data_label) return fail('data_label is required.');
    const row = { query: r.query, impressions: Number(r.impressions), clicks: Number(r.clicks), ctr_pct: ctr, avg_position: Number(r.avg_position), data_label: r.data_label };
    if (r.reporting_date) row.reporting_date = r.reporting_date;
    return okRow(row);
  }

  function normalizeSocial(r, schema = { enriched: true }) {
    if (!r.week) return fail('week is required.');
    if (!r.channel) return fail('channel is required.');
    if (!isIntString(r.impressions)) return fail('impressions must be a non-negative integer.');
    let reach = null;
    if (schema.enriched) {
      if (!isIntString(r.reach)) return fail('reach must be a non-negative integer.');
      reach = Number(r.reach);
      if (reach > Number(r.impressions)) return fail('reach cannot exceed impressions.');
    }
    if (!isIntString(r.engagements)) return fail('engagements must be a non-negative integer.');
    if (Number(r.engagements) > Number(r.impressions)) return fail('engagements cannot exceed impressions.');
    if (!isIntString(r.followers_gained)) return fail('followers_gained must be a non-negative integer.');
    if (!r.data_label) return fail('data_label is required.');
    return okRow({ week: r.week, channel: r.channel, impressions: Number(r.impressions), reach, engagements: Number(r.engagements), followers_gained: Number(r.followers_gained), data_label: r.data_label });
  }

  function normalizeYoutube(r) {
    if (!r.video_title) return fail('video_title is required.');
    if (!validDateString(r.published_date)) return fail('published_date must be a valid YYYY-MM-DD date.');
    if (!isIntString(r.views)) return fail('views must be a non-negative integer.');
    if (!isNumeric(r.watch_hours) || Number(r.watch_hours) < 0) return fail('watch_hours must be a non-negative number.');
    if (!isNumeric(r.avg_view_duration_sec) || Number(r.avg_view_duration_sec) < 0) return fail('avg_view_duration_sec must be a non-negative number.');
    if (!isIntString(r.subscribers_gained)) return fail('subscribers_gained must be a non-negative integer.');
    if (!r.data_label) return fail('data_label is required.');
    return okRow({ video_title: r.video_title, published_date: r.published_date, views: Number(r.views), watch_hours: Number(r.watch_hours), avg_view_duration_sec: Number(r.avg_view_duration_sec), subscribers_gained: Number(r.subscribers_gained), data_label: r.data_label });
  }

  function normalizeEmail(r) {
    if (!r.campaign_id) return fail('campaign_id is required.');
    if (!r.campaign_name) return fail('campaign_name is required.');
    if (!validDateString(r.send_date)) return fail('send_date must be a valid YYYY-MM-DD date.');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.reporting_month)) return fail('reporting_month must use YYYY-MM.');
    if (!isIntString(r.emails_delivered) || Number(r.emails_delivered) <= 0) return fail('emails_delivered must be a positive integer.');
    if (!isIntString(r.unique_opens)) return fail('unique_opens must be a non-negative integer.');
    const delivered = Number(r.emails_delivered);
    const opens = Number(r.unique_opens);
    if (opens > delivered) return fail('unique_opens cannot exceed emails_delivered.');
    if (!isNumeric(r.reported_open_rate_pct)) return fail('reported_open_rate_pct must be numeric.');
    const rate = Number(r.reported_open_rate_pct);
    if (rate < 0 || rate > 100) return fail('reported_open_rate_pct must be between 0 and 100.');
    const implied = (opens / delivered) * 100;
    if (Math.abs(rate - implied) > 0.05) return fail(`reported_open_rate_pct ${rate} does not match implied rate ${implied.toFixed(2)}.`);
    if (!r.data_label) return fail('data_label is required.');
    return okRow({ campaign_id: r.campaign_id, campaign_name: r.campaign_name, send_date: r.send_date, reporting_month: r.reporting_month, emails_delivered: delivered, unique_opens: opens, reported_open_rate_pct: rate, data_label: r.data_label });
  }

  function normalizeFundraising(r) {
    if (!r.week) return fail('week is required.');
    if (!r.channel) return fail('channel is required.');
    if (!isIntString(r.transactions)) return fail('transactions must be a non-negative integer.');
    if (!isNumeric(r.amount_inr) || Number(r.amount_inr) < 0) return fail('amount_inr must be a non-negative number.');
    if (!isNumeric(r.avg_gift_inr) || Number(r.avg_gift_inr) < 0) return fail('avg_gift_inr must be a non-negative number.');
    const transactions = Number(r.transactions);
    const amount = Number(r.amount_inr);
    const avg = Number(r.avg_gift_inr);
    if (transactions > 0 && Math.abs(avg - amount / transactions) > 1) return fail(`avg_gift_inr ${avg} does not match amount_inr ÷ transactions (${(amount / transactions).toFixed(2)}).`);
    if (!r.data_label) return fail('data_label is required.');
    return okRow({ week: r.week, channel: r.channel, transactions, amount_inr: amount, avg_gift_inr: avg, data_label: r.data_label });
  }

  function normalizeCampaigns(r, schema = { enriched: true }) {
    if (!r.campaign_name) return fail('campaign_name is required.');
    if (!r.primary_channel) return fail('primary_channel is required.');
    if (!isIntString(r.audience_reached)) return fail('audience_reached must be a non-negative integer.');
    if (!isIntString(r.engagements)) return fail('engagements must be a non-negative integer.');
    if (!isIntString(r.conversions)) return fail('conversions must be a non-negative integer.');
    if (Number(r.conversions) > Number(r.audience_reached)) return fail('conversions cannot exceed audience_reached.');
    if (!r.status) return fail('status is required.');
    if (!r.data_label) return fail('data_label is required.');
    const row = {
      campaign_name: r.campaign_name,
      primary_channel: r.primary_channel,
      audience_reached: Number(r.audience_reached),
      engagements: Number(r.engagements),
      conversions: Number(r.conversions),
      status: r.status,
      data_label: r.data_label
    };
    if (schema.enriched) {
      if (!validDateString(r.start_date)) return fail('start_date must be a valid YYYY-MM-DD date.');
      if (!validDateString(r.end_date)) return fail('end_date must be a valid YYYY-MM-DD date.');
      if (r.end_date < r.start_date) return fail('end_date cannot be earlier than start_date.');
      if (!isIntString(r.website_sessions)) return fail('website_sessions must be a non-negative integer.');
      if (!isNumeric(r.email_open_rate_pct) || Number(r.email_open_rate_pct) < 0 || Number(r.email_open_rate_pct) > 100) return fail('email_open_rate_pct must be a number between 0 and 100.');
      if (!isIntString(r.video_views)) return fail('video_views must be a non-negative integer.');
      if (!isNumeric(r.aggregate_donations_inr) || Number(r.aggregate_donations_inr) < 0) return fail('aggregate_donations_inr must be a non-negative number.');
      row.start_date = r.start_date;
      row.end_date = r.end_date;
      row.website_sessions = Number(r.website_sessions);
      row.email_open_rate_pct = Number(r.email_open_rate_pct);
      row.video_views = Number(r.video_views);
      row.aggregate_donations_inr = Number(r.aggregate_donations_inr);
    } else {
      row.start_date = null;
      row.end_date = null;
      row.website_sessions = null;
      row.email_open_rate_pct = null;
      row.video_views = null;
      row.aggregate_donations_inr = null;
    }
    return okRow(row);
  }

  const DATASETS = {
    website: {
      name: 'Website sessions', icon: 'i-globe', page: 'website', platform: 'GA4',
      file: 'website-sessions-2026-11-SYNTHETIC.csv', rowsLabel: '30 daily rows',
      schemas: [{ enriched: true, headers: ['reporting_date', 'sessions', 'source', 'generated_at', 'data_label'], contract: 'reporting_date,sessions,source,generated_at,data_label', normalize: normalizeWebsite }],
      headers: ['reporting_date', 'sessions', 'source', 'generated_at', 'data_label'],
      contract: 'reporting_date,sessions,source,generated_at,data_label',
      defaultLabel: 'SYNTHETIC DATASET.',
      defaultRows: DEFAULT_ROWS.website
    },
    search: {
      name: 'Search visibility', icon: 'i-search', page: 'website', platform: 'Google Search Console',
      file: 'search-console-2026-11-SIMULATED.csv', rowsLabel: '45 dated query rows',
      schemas: [
        { enriched: true, headers: ['reporting_date', 'query', 'impressions', 'clicks', 'ctr_pct', 'avg_position', 'data_label'], contract: 'reporting_date,query,impressions,clicks,ctr_pct,avg_position,data_label', normalize: normalizeSearch },
        { enriched: false, headers: ['query', 'impressions', 'clicks', 'ctr_pct', 'avg_position', 'data_label'], contract: 'query,impressions,clicks,ctr_pct,avg_position,data_label', normalize: normalizeSearch }
      ],
      headers: ['reporting_date', 'query', 'impressions', 'clicks', 'ctr_pct', 'avg_position', 'data_label'],
      contract: 'reporting_date,query,impressions,clicks,ctr_pct,avg_position,data_label',
      legacyContract: 'query,impressions,clicks,ctr_pct,avg_position,data_label',
      defaultLabel: 'SIMULATED SAMPLE',
      defaultRows: DEFAULT_ROWS.search
    },
    social: {
      name: 'Social media', icon: 'i-users', page: 'social', platform: 'Instagram + LinkedIn',
      file: 'social-media-2026-11-SIMULATED.csv', rowsLabel: '8 channel-week rows',
      schemas: [
        { enriched: true, headers: ['week', 'channel', 'impressions', 'reach', 'engagements', 'followers_gained', 'data_label'], contract: 'week,channel,impressions,reach,engagements,followers_gained,data_label', normalize: normalizeSocial },
        { enriched: false, headers: ['week', 'channel', 'impressions', 'engagements', 'followers_gained', 'data_label'], contract: 'week,channel,impressions,engagements,followers_gained,data_label', normalize: normalizeSocial }
      ],
      headers: ['week', 'channel', 'impressions', 'reach', 'engagements', 'followers_gained', 'data_label'],
      contract: 'week,channel,impressions,reach,engagements,followers_gained,data_label',
      legacyContract: 'week,channel,impressions,engagements,followers_gained,data_label',
      defaultLabel: 'SIMULATED SAMPLE',
      defaultRows: DEFAULT_ROWS.social
    },
    youtube: {
      name: 'YouTube analytics', icon: 'i-video', page: 'youtube', platform: 'YouTube Analytics',
      file: 'youtube-analytics-2026-11-SIMULATED.csv', rowsLabel: '6 video rows',
      schemas: [{ enriched: true, headers: ['video_title', 'published_date', 'views', 'watch_hours', 'avg_view_duration_sec', 'subscribers_gained', 'data_label'], contract: 'video_title,published_date,views,watch_hours,avg_view_duration_sec,subscribers_gained,data_label', normalize: normalizeYoutube }],
      headers: ['video_title', 'published_date', 'views', 'watch_hours', 'avg_view_duration_sec', 'subscribers_gained', 'data_label'],
      contract: 'video_title,published_date,views,watch_hours,avg_view_duration_sec,subscribers_gained,data_label',
      defaultLabel: 'SIMULATED SAMPLE',
      defaultRows: DEFAULT_ROWS.youtube
    },
    email: {
      name: 'Email open rate', icon: 'i-mail', page: 'email', platform: 'Flodesk',
      file: 'flodesk-email-open-rate-2026-11-SIMULATED.csv', rowsLabel: '5 campaign rows',
      schemas: [{ enriched: true, headers: ['campaign_id', 'campaign_name', 'send_date', 'reporting_month', 'emails_delivered', 'unique_opens', 'reported_open_rate_pct', 'data_label'], contract: 'campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label', normalize: normalizeEmail }],
      headers: ['campaign_id', 'campaign_name', 'send_date', 'reporting_month', 'emails_delivered', 'unique_opens', 'reported_open_rate_pct', 'data_label'],
      contract: 'campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label',
      defaultLabel: 'SIMULATED',
      defaultRows: DEFAULT_ROWS.email
    },
    fundraising: {
      name: 'Fundraising', icon: 'i-heart', page: 'fundraising', platform: 'Razorpay',
      file: 'razorpay-fundraising-2026-11-SIMULATED.csv', rowsLabel: '12 channel-week rows',
      schemas: [{ enriched: true, headers: ['week', 'channel', 'transactions', 'amount_inr', 'avg_gift_inr', 'data_label'], contract: 'week,channel,transactions,amount_inr,avg_gift_inr,data_label', normalize: normalizeFundraising }],
      headers: ['week', 'channel', 'transactions', 'amount_inr', 'avg_gift_inr', 'data_label'],
      contract: 'week,channel,transactions,amount_inr,avg_gift_inr,data_label',
      defaultLabel: 'SIMULATED SAMPLE',
      defaultRows: DEFAULT_ROWS.fundraising
    },
    campaigns: {
      name: 'Campaign performance', icon: 'i-megaphone', page: 'campaigns', platform: 'CWS campaign tracker',
      file: 'campaign-performance-2026-11-SIMULATED.csv', rowsLabel: '6 campaign rows',
      schemas: [
        { enriched: true, headers: ['campaign_name', 'primary_channel', 'start_date', 'end_date', 'website_sessions', 'email_open_rate_pct', 'video_views', 'aggregate_donations_inr', 'audience_reached', 'engagements', 'conversions', 'status', 'data_label'], contract: 'campaign_name,primary_channel,start_date,end_date,website_sessions,email_open_rate_pct,video_views,aggregate_donations_inr,audience_reached,engagements,conversions,status,data_label', normalize: normalizeCampaigns },
        { enriched: false, headers: ['campaign_name', 'primary_channel', 'audience_reached', 'engagements', 'conversions', 'status', 'data_label'], contract: 'campaign_name,primary_channel,audience_reached,engagements,conversions,status,data_label', normalize: normalizeCampaigns }
      ],
      headers: ['campaign_name', 'primary_channel', 'start_date', 'end_date', 'website_sessions', 'email_open_rate_pct', 'video_views', 'aggregate_donations_inr', 'audience_reached', 'engagements', 'conversions', 'status', 'data_label'],
      contract: 'campaign_name,primary_channel,start_date,end_date,website_sessions,email_open_rate_pct,video_views,aggregate_donations_inr,audience_reached,engagements,conversions,status,data_label',
      legacyContract: 'campaign_name,primary_channel,audience_reached,engagements,conversions,status,data_label',
      defaultLabel: 'SIMULATED SAMPLE',
      defaultRows: DEFAULT_ROWS.campaigns
    }
  };

  const DATASET_ORDER = ['website', 'search', 'social', 'youtube', 'email', 'fundraising', 'campaigns'];

  const SOURCE_META = {
    website: { platform: 'GA4', connectionType: 'API', apiStatus: 'Not connected', requirement: 'GA4 property access approval pending.' },
    search: { platform: 'Google Search Console', connectionType: 'API', apiStatus: 'Not connected', requirement: 'Search Console property access approval pending.' },
    social: { platform: 'Instagram + LinkedIn', connectionType: 'API', apiStatus: 'Not connected', requirement: 'Instagram API access pending. LinkedIn remains a future integration until access and API requirements are verified.' },
    youtube: { platform: 'YouTube Analytics', connectionType: 'API', apiStatus: 'Not connected', requirement: 'YouTube channel OAuth access pending.' },
    email: { platform: 'Flodesk', connectionType: 'API', apiStatus: 'Not connected', requirement: 'Flodesk API key and export approval pending. Click-rate fields are not in the current dataset.' },
    fundraising: { platform: 'Razorpay', connectionType: 'API', apiStatus: 'Not connected', requirement: 'Razorpay aggregate reporting access pending. Donor-level fields are intentionally excluded.' },
    campaigns: { platform: 'CWS campaign tracker', connectionType: 'CSV', apiStatus: 'No API configured', requirement: 'Campaign rows are imported from CSV/sample data; no campaign API exists in this console.' }
  };

  const REPORT_SECTIONS = [
    { id: 'summary', label: 'Executive summary' },
    { id: 'website', label: 'Website & search' },
    { id: 'social', label: 'Social media' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'email', label: 'Email' },
    { id: 'fundraising', label: 'Fundraising' },
    { id: 'campaigns', label: 'Campaign performance' },
    { id: 'provenance', label: 'Data provenance' }
  ];

  const REPORT_TYPES = [
    { id: 'monthly', label: 'Monthly communications report', sections: REPORT_SECTIONS.map((s) => s.id) },
    { id: 'website', label: 'Website performance report', sections: ['website', 'provenance'] },
    { id: 'social', label: 'Social media report', sections: ['social', 'provenance'] },
    { id: 'youtube', label: 'YouTube report', sections: ['youtube', 'provenance'] },
    { id: 'email', label: 'Email report', sections: ['email', 'provenance'] },
    { id: 'fundraising', label: 'Aggregate fundraising report', sections: ['fundraising', 'provenance'] },
    { id: 'campaigns', label: 'Campaign performance report', sections: ['campaigns', 'provenance'] }
  ];

  const PERSONAL_HEADER_PATTERNS = [
    /e-?mail/i, /phone/i, /mobile/i, /whatsapp/i, /donor/i, /subscriber/i,
    /contact/i, /address/i, /pincode/i, /postal/i, /\bpan\b/i, /gstin/i, /full_?name/i, /first_?name/i, /last_?name/i
  ];

  /* ---------- State ---------- */
  const defaultPrefs = () => ({
    overviewMode: 'area',
    socialMode: 'grouped',
    fundraisingMode: 'stacked',
    selectedEmail: 3,
    campaignFilter: 'all',
    campaignSearch: '',
    campaignPlatform: 'all',
    campaignSortKey: 'audience_reached',
    campaignSortDir: 'desc',
    campaignCompare: [],
    websiteTrend: 'daily',
    period: 'all',
    customStart: '2026-11-01',
    customEnd: '2026-11-30',
    compare: false,
    reportType: 'monthly',
    reportTitle: 'CWS Communications Performance Brief',
    reportSections: REPORT_SECTIONS.map((s) => s.id)
  });

  function defaultDatasets() {
    const out = {};
    DATASET_ORDER.forEach((key) => {
      const config = DATASETS[key];
      out[key] = {
        rows: config.defaultRows.map((row) => ({ ...row })),
        filename: config.file,
        source: 'Sample pack',
        uploadedAt: null,
        label: config.defaultLabel
      };
    });
    return out;
  }

  const freshState = () => ({
    datasets: defaultDatasets(),
    uploads: [],
    refreshes: [],
    reports: [],
    prefs: defaultPrefs(),
    page: 'overview',
    ui: { uploadKey: 'website', lastUpload: null, currentReport: null, userEmail: '' },
    meta: { sampleLoadedAt: new Date().toISOString(), schemaVersion: DATA_SCHEMA_VERSION }
  });

  function loadState() {
    const base = freshState();
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(LS_STATE) || 'null');
    } catch (err) {
      saved = null;
    }
    if (!saved || typeof saved !== 'object') return base;
    const savedSchema = saved.meta && typeof saved.meta.schemaVersion === 'number' ? saved.meta.schemaVersion : 0;
    if (saved.meta && typeof saved.meta === 'object' && typeof saved.meta.sampleLoadedAt === 'string') {
      base.meta.sampleLoadedAt = saved.meta.sampleLoadedAt;
    }
    base.meta.schemaVersion = DATA_SCHEMA_VERSION;
    if (saved.datasets && typeof saved.datasets === 'object') {
      DATASET_ORDER.forEach((key) => {
        const entry = saved.datasets[key];
        const canKeepSample = savedSchema >= DATA_SCHEMA_VERSION && entry && entry.source !== 'upload';
        if (entry && (entry.source === 'upload' || canKeepSample) && Array.isArray(entry.rows) && entry.rows.length) {
          base.datasets[key] = {
            rows: entry.rows,
            filename: typeof entry.filename === 'string' ? entry.filename : DATASETS[key].file,
            source: entry.source === 'upload' ? 'upload' : 'Sample pack',
            uploadedAt: typeof entry.uploadedAt === 'string' ? entry.uploadedAt : null,
            label: typeof entry.label === 'string' ? entry.label : DATASETS[key].defaultLabel
          };
        }
      });
    }
    if (Array.isArray(saved.uploads)) base.uploads = saved.uploads.slice(0, 30);
    if (Array.isArray(saved.refreshes)) base.refreshes = saved.refreshes.filter((r) => r && typeof r === 'object').slice(0, 30);
    if (Array.isArray(saved.reports)) {
      base.reports = saved.reports.filter((r) => r && typeof r === 'object' && typeof r.id === 'string').slice(0, 5);
    }
    if (saved.prefs && typeof saved.prefs === 'object') {
      base.prefs = { ...base.prefs, ...saved.prefs };
      if (!Array.isArray(base.prefs.reportSections)) base.prefs.reportSections = REPORT_SECTIONS.map((s) => s.id);
      base.prefs.reportSections = base.prefs.reportSections.filter((id) => REPORT_SECTIONS.some((s) => s.id === id));
      if (!Array.isArray(base.prefs.campaignCompare)) base.prefs.campaignCompare = [];
      if (!REPORT_TYPES.some((t) => t.id === base.prefs.reportType)) base.prefs.reportType = 'monthly';
      if (!['all', 'last7', 'last30', 'last90', 'this_month', 'previous_month', 'custom'].includes(base.prefs.period)) base.prefs.period = 'all';
    }
    return base;
  }

  function persist() {
    try {
      localStorage.setItem(LS_STATE, JSON.stringify({
        datasets: state.datasets,
        uploads: state.uploads,
        refreshes: state.refreshes,
        reports: state.reports,
        prefs: state.prefs,
        meta: state.meta
      }));
    } catch (err) {
      showToast('Browser storage is full. Reset to the sample pack or clear older uploads.', 'error');
    }
  }

  const state = loadState();

  const PAGE_TITLES = {
    overview: 'Overview',
    website: 'Website & Search',
    social: 'Social Media',
    youtube: 'YouTube Analytics',
    email: 'Email Analytics',
    fundraising: 'Fundraising Analytics',
    campaigns: 'Campaign Performance',
    reports: 'Reports',
    data: 'Data Management'
  };

  /* ---------- Reporting period + filtering ---------- */
  const DAY_MS = 86400000;
  const isoOfMs = (ms) => new Date(ms).toISOString().slice(0, 10);
  const dayMs = (iso) => parseDate(iso).getTime();
  const addDays = (iso, n) => isoOfMs(dayMs(iso) + n * DAY_MS);
  const daysInclusive = (start, end) => Math.max(1, Math.round((dayMs(end) - dayMs(start)) / DAY_MS) + 1);

  function todayIso() {
    const now = new Date();
    return isoOfMs(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  function isoWeekMonday(week) {
    const match = /^(\d{4})-W(\d{2})$/.exec(String(week || ''));
    if (!match) return null;
    const year = Number(match[1]);
    const weekNo = Number(match[2]);
    const jan4 = Date.UTC(year, 0, 4);
    const dow = new Date(jan4).getUTCDay() || 7;
    const week1Monday = jan4 - (dow - 1) * DAY_MS;
    return isoOfMs(week1Monday + (weekNo - 1) * 7 * DAY_MS);
  }

  function primaryDate(row, key) {
    if (!row) return null;
    if (key === 'website' || key === 'search') return validDateString(row.reporting_date) ? row.reporting_date : null;
    if (key === 'social' || key === 'fundraising') return isoWeekMonday(row.week);
    if (key === 'youtube') return validDateString(row.published_date) ? row.published_date : null;
    if (key === 'email') return validDateString(row.send_date) ? row.send_date : null;
    if (key === 'campaigns') return validDateString(row.start_date) ? row.start_date : null;
    return null;
  }

  function allDatedRange() {
    let min = null;
    let max = null;
    DATASET_ORDER.forEach((key) => {
      state.datasets[key].rows.forEach((row) => {
        const d = primaryDate(row, key);
        if (!d) return;
        if (!min || d < min) min = d;
        if (!max || d > max) max = d;
      });
    });
    if (!min || !max) {
      const t = todayIso();
      return { start: t, end: t };
    }
    return { start: min, end: max };
  }

  function formatLongRange(start, end) {
    const s = parseDate(start);
    const e = parseDate(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return '—';
    if (start === end) return formatDateLong(start);
    const sameYear = s.getUTCFullYear() === e.getUTCFullYear();
    const sameMonth = sameYear && s.getUTCMonth() === e.getUTCMonth();
    if (sameMonth) {
      return `${s.getUTCDate()}–${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(e)}`;
    }
    if (sameYear) {
      const sFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(s);
      const eFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(e);
      return `${sFmt} – ${eFmt}`;
    }
    return `${formatDay(start)} ${s.getUTCFullYear()} – ${formatDay(end)} ${e.getUTCFullYear()}`;
  }

  function monthKeyLabel(monthKey) {
    const [y, m] = String(monthKey || '').split('-').map(Number);
    if (!y || !m) return String(monthKey || '—');
    return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  }

  function getPeriodSpec(presetOverride) {
    const preset = presetOverride || state.prefs.period || 'all';
    const today = todayIso();
    const now = new Date();
    let start;
    let end;
    let presetLabel;
    if (preset === 'last7') { start = addDays(today, -6); end = today; presetLabel = 'Last 7 days'; }
    else if (preset === 'last30') { start = addDays(today, -29); end = today; presetLabel = 'Last 30 days'; }
    else if (preset === 'last90') { start = addDays(today, -89); end = today; presetLabel = 'Last 90 days'; }
    else if (preset === 'this_month') {
      start = isoOfMs(Date.UTC(now.getFullYear(), now.getMonth(), 1));
      end = today;
      presetLabel = 'This month';
    } else if (preset === 'previous_month') {
      const firstCurrent = Date.UTC(now.getFullYear(), now.getMonth(), 1);
      start = isoOfMs(Date.UTC(now.getFullYear(), now.getMonth() - 1, 1));
      end = isoOfMs(firstCurrent - DAY_MS);
      presetLabel = 'Previous month';
    } else if (preset === 'custom' && validDateString(state.prefs.customStart) && validDateString(state.prefs.customEnd) && state.prefs.customStart <= state.prefs.customEnd) {
      start = state.prefs.customStart;
      end = state.prefs.customEnd;
      presetLabel = 'Custom date range';
    } else {
      const range = allDatedRange();
      start = range.start;
      end = range.end;
      presetLabel = preset === 'all' ? 'All available dates' : 'All available dates';
    }
    const days = daysInclusive(start, end);
    const prevEnd = addDays(start, -1);
    const prevStart = addDays(prevEnd, -(days - 1));
    const sDate = parseDate(start);
    const eDate = parseDate(end);
    const lastDayOfMonth = new Date(Date.UTC(sDate.getUTCFullYear(), sDate.getUTCMonth() + 1, 0)).getUTCDate();
    const isFullMonth = sDate.getUTCDate() === 1 && eDate.getUTCDate() === lastDayOfMonth && sDate.getUTCMonth() === eDate.getUTCMonth() && sDate.getUTCFullYear() === eDate.getUTCFullYear();
    const fullMonthLabel = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(sDate);
    const label = isFullMonth ? fullMonthLabel : formatLongRange(start, end);
    return {
      preset,
      presetLabel: preset === 'custom' ? presetLabel : presetLabel,
      start,
      end,
      days,
      compare: Boolean(state.prefs.compare),
      prevStart,
      prevEnd,
      prevLabel: formatLongRange(prevStart, prevEnd),
      label,
      isFullMonth
    };
  }

  function filterRowsByDate(rows, key, start, end) {
    const list = Array.isArray(rows) ? rows : [];
    let datedCount = 0;
    list.forEach((row) => { if (primaryDate(row, key)) datedCount += 1; });
    if (!datedCount) {
      return { rows: list.slice(), applied: false, undated: true, undatedCount: list.length, total: list.length, included: list.length };
    }
    let undatedCount = 0;
    const included = [];
    list.forEach((row) => {
      const d = primaryDate(row, key);
      if (!d) {
        undatedCount += 1;
        included.push(row);
      } else if (d >= start && d <= end) {
        included.push(row);
      }
    });
    return {
      rows: included,
      applied: true,
      undated: undatedCount > 0,
      undatedCount,
      total: list.length,
      included: included.length
    };
  }

  function datasetPeriodSummary(key) {
    const rows = state.datasets[key].rows;
    let min = null;
    let max = null;
    let undated = 0;
    rows.forEach((row) => {
      const d = primaryDate(row, key);
      if (!d) { undated += 1; return; }
      if (!min || d < min) min = d;
      if (!max || d > max) max = d;
    });
    if (!min) return { label: 'Undated aggregate rows', start: null, end: null, undated };
    return { label: `${formatLongRange(min, max)}${undated ? ` · ${undated} undated` : ''}`, start: min, end: max, undated };
  }

  function anySyntheticActive() {
    return DATASET_ORDER.some((key) => {
      const entry = state.datasets[key];
      return entry.source !== 'upload' || /synthetic|simulated/i.test(String(entry.label || ''));
    });
  }

  function transparencyLabel() {
    return anySyntheticActive() ? SYNTHETIC_BANNER : IMPORTED_BANNER;
  }

  /* ---------- Metrics ---------- */
  function computeMetricsForRange(start, end) {
    const filters = {};
    const take = (key) => {
      const res = filterRowsByDate(state.datasets[key].rows, key, start, end);
      filters[key] = res;
      return res.rows;
    };

    const web = take('website');
    const sessions = web.map((r) => r.sessions);
    const totalSessions = sum(web, (r) => r.sessions);
    const avgSessions = web.length ? totalSessions / web.length : 0;
    let peak = web[0] || { reporting_date: '', sessions: 0 };
    let low = web[0] || { reporting_date: '', sessions: 0 };
    web.forEach((row) => {
      if (row.sessions > peak.sessions) peak = row;
      if (row.sessions < low.sessions) low = row;
    });
    const weekdayValues = [];
    const weekendValues = [];
    web.forEach((row) => {
      if (!validDateString(row.reporting_date)) return;
      const day = parseDate(row.reporting_date).getUTCDay();
      if (day === 0 || day === 6) weekendValues.push(row.sessions);
      else weekdayValues.push(row.sessions);
    });
    const weekdayAvg = mean(weekdayValues);
    const weekendAvg = mean(weekendValues);
    const weekdayLift = weekendAvg > 0 ? ((weekdayAvg - weekendAvg) / weekendAvg) * 100 : 0;
    const webDated = web.slice().sort((a, b) => String(a.reporting_date).localeCompare(String(b.reporting_date)));

    const searchRows = take('search');
    const searchImpressions = sum(searchRows, (r) => r.impressions);
    const searchClicks = sum(searchRows, (r) => r.clicks);
    const searchCtr = searchImpressions ? (searchClicks / searchImpressions) * 100 : 0;
    const searchAvgPosition = mean(searchRows.map((r) => r.avg_position));
    const topQuery = searchRows.slice().sort((a, b) => b.clicks - a.clicks)[0] || null;
    const searchHasDates = searchRows.some((r) => validDateString(r.reporting_date));
    const searchQueryMap = new Map();
    const searchDateMap = new Map();
    searchRows.forEach((row) => {
      if (!searchQueryMap.has(row.query)) searchQueryMap.set(row.query, { query: row.query, impressions: 0, clicks: 0, positions: [] });
      const q = searchQueryMap.get(row.query);
      q.impressions += row.impressions;
      q.clicks += row.clicks;
      q.positions.push(row.avg_position);
      if (validDateString(row.reporting_date)) {
        if (!searchDateMap.has(row.reporting_date)) searchDateMap.set(row.reporting_date, { date: row.reporting_date, clicks: 0, impressions: 0 });
        const d = searchDateMap.get(row.reporting_date);
        d.clicks += row.clicks;
        d.impressions += row.impressions;
      }
    });
    const searchQueries = [...searchQueryMap.values()]
      .map((q) => ({ query: q.query, impressions: q.impressions, clicks: q.clicks, ctr: q.impressions ? (q.clicks / q.impressions) * 100 : 0, avgPosition: mean(q.positions) }))
      .sort((a, b) => b.clicks - a.clicks);
    const searchTrend = [...searchDateMap.values()].sort((a, b) => a.date.localeCompare(b.date));

    const socialRows = take('social');
    const socialImpressions = sum(socialRows, (r) => r.impressions);
    const socialEngagements = sum(socialRows, (r) => r.engagements);
    const socialFollowers = sum(socialRows, (r) => r.followers_gained);
    const socialRate = socialImpressions ? (socialEngagements / socialImpressions) * 100 : 0;
    const socialHasReach = state.datasets.social.rows.some((r) => r.reach !== null && r.reach !== undefined && Number.isFinite(Number(r.reach)));
    const socialReachTotal = sum(socialRows.filter((r) => Number.isFinite(Number(r.reach)) && r.reach !== null && r.reach !== undefined), (r) => r.reach);
    const socialReachInstagram = sum(
      socialRows.filter((r) => /instagram/i.test(r.channel) && r.reach !== null && r.reach !== undefined && Number.isFinite(Number(r.reach))),
      (r) => r.reach
    );
    const channelsMap = new Map();
    const weeksSocialMap = new Map();
    socialRows.forEach((row) => {
      if (!channelsMap.has(row.channel)) channelsMap.set(row.channel, { channel: row.channel, impressions: 0, engagements: 0, followers: 0, reach: 0, hasReach: false });
      const ch = channelsMap.get(row.channel);
      ch.impressions += row.impressions;
      ch.engagements += row.engagements;
      ch.followers += row.followers_gained;
      if (row.reach !== null && row.reach !== undefined && Number.isFinite(Number(row.reach))) {
        ch.reach += Number(row.reach);
        ch.hasReach = true;
      }
      if (!weeksSocialMap.has(row.week)) weeksSocialMap.set(row.week, new Map());
      const week = weeksSocialMap.get(row.week);
      week.set(row.channel, (week.get(row.channel) || 0) + row.impressions);
    });
    const socialChannels = [...channelsMap.values()].sort((a, b) => b.impressions - a.impressions);
    const socialWeeks = [...weeksSocialMap.keys()].sort();
    const socialWeekMap = new Map();
    socialRows.forEach((row) => {
      const monday = isoWeekMonday(row.week) || row.week;
      if (!socialWeekMap.has(row.week)) socialWeekMap.set(row.week, { week: row.week, monday, order: monday, impressions: 0, reach: 0, hasReach: false, engagements: 0 });
      const wk = socialWeekMap.get(row.week);
      wk.impressions += row.impressions;
      wk.engagements += row.engagements;
      if (row.reach !== null && row.reach !== undefined && Number.isFinite(Number(row.reach))) {
        wk.reach += Number(row.reach);
        wk.hasReach = true;
      }
    });
    const socialWeekTotals = [...socialWeekMap.values()].sort((a, b) => String(a.order).localeCompare(String(b.order)));

    const ytRows = take('youtube');
    const ytViews = sum(ytRows, (r) => r.views);
    const ytWatchHours = sum(ytRows, (r) => r.watch_hours);
    const ytSubs = sum(ytRows, (r) => r.subscribers_gained);
    const ytAvgDuration = mean(ytRows.map((r) => r.avg_view_duration_sec));
    const ytSorted = ytRows.slice().sort((a, b) => b.views - a.views);
    const topVideo = ytSorted[0] || null;
    const topVideoShare = topVideo && ytViews ? (topVideo.views / ytViews) * 100 : 0;
    const ytTrend = ytRows.slice().sort((a, b) => String(a.published_date).localeCompare(String(b.published_date)));

    const emailRows = take('email');
    const emailDelivered = sum(emailRows, (r) => r.emails_delivered);
    const emailOpens = sum(emailRows, (r) => r.unique_opens);
    const weightedOpenRate = emailDelivered ? (emailOpens / emailDelivered) * 100 : 0;
    const simpleOpenRate = mean(emailRows.map((r) => r.reported_open_rate_pct));
    const openRateGap = weightedOpenRate - simpleOpenRate;
    const selectedEmailIndex = emailRows.length
      ? clamp(Number.isInteger(Number(state.prefs.selectedEmail)) ? Number(state.prefs.selectedEmail) : 0, 0, emailRows.length - 1)
      : 0;
    const selectedEmail = emailRows[selectedEmailIndex] || null;
    const topEmail = emailRows.slice().sort((a, b) => b.reported_open_rate_pct - a.reported_open_rate_pct)[0] || null;
    const emailTrend = emailRows.slice().sort((a, b) => String(a.send_date).localeCompare(String(b.send_date)));
    const emailHasClickRate = false;

    const fundRows = take('fundraising');
    const fundTotal = sum(fundRows, (r) => r.amount_inr);
    const fundTransactions = sum(fundRows, (r) => r.transactions);
    const fundAvgGift = fundTransactions ? fundTotal / fundTransactions : 0;
    const fundChannelsMap = new Map();
    const fundWeeksMap = new Map();
    const fundMonthsMap = new Map();
    fundRows.forEach((row) => {
      if (!fundChannelsMap.has(row.channel)) fundChannelsMap.set(row.channel, { channel: row.channel, transactions: 0, amount: 0 });
      const ch = fundChannelsMap.get(row.channel);
      ch.transactions += row.transactions;
      ch.amount += row.amount_inr;
      if (!fundWeeksMap.has(row.week)) fundWeeksMap.set(row.week, { week: row.week, transactions: 0, amount: 0, channels: new Map() });
      const wk = fundWeeksMap.get(row.week);
      wk.transactions += row.transactions;
      wk.amount += row.amount_inr;
      wk.channels.set(row.channel, (wk.channels.get(row.channel) || 0) + row.amount_inr);
      const monday = isoWeekMonday(row.week);
      const monthKey = monday ? monday.slice(0, 7) : 'unknown';
      if (!fundMonthsMap.has(monthKey)) fundMonthsMap.set(monthKey, { month: monthKey, transactions: 0, amount: 0 });
      const mo = fundMonthsMap.get(monthKey);
      mo.transactions += row.transactions;
      mo.amount += row.amount_inr;
    });
    const fundChannels = [...fundChannelsMap.values()].sort((a, b) => b.amount - a.amount);
    const fundWeeks = [...fundWeeksMap.values()].sort((a, b) => String(a.week).localeCompare(String(b.week)));
    const fundWeeksKeys = [...fundWeeksMap.keys()].sort();
    const fundMonths = [...fundMonthsMap.values()].filter((m) => m.month !== 'unknown').sort((a, b) => a.month.localeCompare(b.month));
    const topFundChannel = fundChannels[0] || null;

    const allCampaigns = take('campaigns');
    const campaignReach = sum(allCampaigns, (r) => r.audience_reached);
    const campaignEngagements = sum(allCampaigns, (r) => r.engagements);
    const campaignConversions = sum(allCampaigns, (r) => r.conversions);
    const campaignEngRate = campaignReach ? (campaignEngagements / campaignReach) * 100 : 0;
    const campaignConvRate = campaignReach ? (campaignConversions / campaignReach) * 100 : 0;
    const activeCampaigns = allCampaigns.filter((r) => /active|running|live/i.test(String(r.status))).length;
    const completedCampaigns = allCampaigns.filter((r) => /complete|done|closed/i.test(String(r.status))).length;
    const filter = ['all', 'Active', 'Completed'].includes(state.prefs.campaignFilter) ? state.prefs.campaignFilter : 'all';
    const statusFilteredCampaigns = allCampaigns.filter((r) => {
      if (filter === 'all') return true;
      return filter === 'Active' ? /active|running|live/i.test(String(r.status)) : /complete|done|closed/i.test(String(r.status));
    });
    const platformOptions = ['all'];
    allCampaigns.forEach((row) => {
      String(row.primary_channel || '').split(/\s*\+\s*|\s*,\s*/).forEach((part) => {
        const name = part.trim();
        if (name && !platformOptions.some((p) => p.toLowerCase() === name.toLowerCase())) platformOptions.push(name);
      });
    });
    const prefsPlatform = state.prefs.campaignPlatform || 'all';
    const platformMatch = platformOptions.find((p) => p.toLowerCase() === String(prefsPlatform).toLowerCase()) || 'all';
    const searchText = String(state.prefs.campaignSearch || '').trim().toLowerCase();
    const sortKey = state.prefs.campaignSortKey || 'audience_reached';
    const sortDir = state.prefs.campaignSortDir === 'asc' ? 'asc' : 'desc';
    const sortGetters = {
      campaign_name: (r) => String(r.campaign_name || '').toLowerCase(),
      primary_channel: (r) => String(r.primary_channel || '').toLowerCase(),
      start_date: (r) => r.start_date || '',
      end_date: (r) => r.end_date || '',
      audience_reached: (r) => r.audience_reached,
      website_sessions: (r) => r.website_sessions ?? -1,
      email_open_rate_pct: (r) => r.email_open_rate_pct ?? -1,
      video_views: (r) => r.video_views ?? -1,
      aggregate_donations_inr: (r) => r.aggregate_donations_inr ?? -1,
      status: (r) => String(r.status || '').toLowerCase()
    };
    const sortGetter = sortGetters[sortKey] || sortGetters.audience_reached;
    const filteredCampaigns = statusFilteredCampaigns
      .filter((r) => {
        if (platformMatch === 'all') return true;
        return String(r.primary_channel || '').toLowerCase().split(/\s*\+\s*|\s*,\s*/).map((p) => p.trim()).includes(platformMatch.toLowerCase());
      })
      .filter((r) => !searchText || String(r.campaign_name || '').toLowerCase().includes(searchText) || String(r.primary_channel || '').toLowerCase().includes(searchText))
      .slice()
      .sort((a, b) => {
        const av = sortGetter(a);
        const bv = sortGetter(b);
        let cmp;
        if (typeof av === 'string' || typeof bv === 'string') cmp = String(av).localeCompare(String(bv));
        else cmp = Number(av) - Number(bv);
        return sortDir === 'asc' ? cmp : -cmp;
      });
    const campaignHasDates = allCampaigns.some((r) => validDateString(r.start_date) && validDateString(r.end_date));
    const campaignHasDonations = allCampaigns.some((r) => r.aggregate_donations_inr !== null && r.aggregate_donations_inr !== undefined);
    const campaignHasWebsite = allCampaigns.some((r) => r.website_sessions !== null && r.website_sessions !== undefined);
    const campaignHasEmailRate = allCampaigns.some((r) => r.email_open_rate_pct !== null && r.email_open_rate_pct !== undefined);
    const campaignHasVideo = allCampaigns.some((r) => r.video_views !== null && r.video_views !== undefined);
    const campaignDonationsTotal = sum(allCampaigns.filter((r) => r.aggregate_donations_inr !== null && r.aggregate_donations_inr !== undefined), (r) => r.aggregate_donations_inr);
    const campaignWebsiteSessionsTotal = sum(allCampaigns.filter((r) => r.website_sessions !== null && r.website_sessions !== undefined), (r) => r.website_sessions);
    const campaignVideoViewsTotal = sum(allCampaigns.filter((r) => r.video_views !== null && r.video_views !== undefined), (r) => r.video_views);
    const campaignOpenRates = allCampaigns.map((r) => r.email_open_rate_pct).filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
    const campaignAvgEmailOpen = mean(campaignOpenRates.map(Number));

    const undatedKeys = DATASET_ORDER.filter((key) => filters[key] && filters[key].applied && filters[key].undated);

    return {
      filters, undatedKeys,
      web, webDated, sessions, totalSessions, avgSessions, peak, low, weekdayAvg, weekendAvg, weekdayLift,
      searchRows, searchImpressions, searchClicks, searchCtr, searchAvgPosition, topQuery, searchHasDates, searchQueries, searchTrend,
      socialRows, socialImpressions, socialEngagements, socialFollowers, socialRate, socialChannels, socialWeeks, socialWeekTotals,
      socialHasReach, socialReachTotal, socialReachInstagram,
      ytRows, ytViews, ytWatchHours, ytSubs, ytAvgDuration, ytSorted, topVideo, topVideoShare, ytTrend,
      emailRows, emailDelivered, emailOpens, weightedOpenRate, simpleOpenRate, openRateGap, selectedEmailIndex, selectedEmail, topEmail, emailTrend, emailHasClickRate,
      fundRows, fundTotal, fundTransactions, fundAvgGift, fundChannels, fundWeeks, fundWeeksKeys, fundMonths, topFundChannel,
      allCampaigns, campaignReach, campaignEngagements, campaignConversions, campaignEngRate, campaignConvRate, activeCampaigns, completedCampaigns,
      campaignFilter: filter, statusFilteredCampaigns, filteredCampaigns, platformOptions, selectedPlatform: platformMatch,
      campaignHasDates, campaignHasDonations, campaignHasWebsite, campaignHasEmailRate, campaignHasVideo,
      campaignDonationsTotal, campaignWebsiteSessionsTotal, campaignVideoViewsTotal, campaignAvgEmailOpen
    };
  }

  function computeMetrics(periodOverride) {
    const period = periodOverride || getPeriodSpec();
    const current = computeMetricsForRange(period.start, period.end);
    let previous = null;
    if (period.compare) {
      const prevRange = computeMetricsForRange(period.prevStart, period.prevEnd);
      const prevHasAny = Object.values(prevRange.filters).some((f) => f.applied && f.included > 0);
      previous = prevHasAny ? prevRange : null;
    }
    return { ...current, period, previous };
  }

  function pctDelta(curr, prev) {
    if (!Number.isFinite(Number(curr)) || !Number.isFinite(Number(prev)) || Number(prev) === 0) return null;
    return ((Number(curr) - Number(prev)) / Number(prev)) * 100;
  }

  function trendBadge(text, dir) {
    const arrow = dir === 'up' ? '▲' : dir === 'down' ? '▼' : '■';
    return `<span class="trend-chip ${dir || 'flat'}" aria-hidden="true">${arrow} ${esc(text)}</span>`;
  }

  function compareFoot(curr, prev, opts = {}) {
    if (!opts.compare) return 'Period comparison off';
    if (prev === null || prev === undefined) return 'No previous-period data';
    const kind = opts.kind || 'pct';
    if (kind === 'pp') {
      const diff = Number(curr) - Number(prev);
      const dir = diff > 0.01 ? 'up' : diff < -0.01 ? 'down' : 'flat';
      const decimals = opts.decimals ?? 2;
      return `${trendBadge(`${diff >= 0 ? '+' : ''}${diff.toFixed(decimals)} pp`, dir)} <span class="muted-inline">vs prior period</span>`;
    }
    if (kind === 'abs') {
      const diff = Number(curr) - Number(prev);
      const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
      return `${trendBadge(`${opts.formatter ? opts.formatter(Math.abs(diff)) : fmtInt(Math.abs(diff))} ${dir === 'up' ? 'higher' : dir === 'down' ? 'lower' : 'flat'}`, dir)} <span class="muted-inline">vs prior period</span>`;
    }
    const delta = pctDelta(curr, prev);
    if (delta === null) return 'No valid prior comparison';
    const dir = delta > 0.05 ? 'up' : delta < -0.05 ? 'down' : 'flat';
    return `${trendBadge(`${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%`, dir)} <span class="muted-inline">vs prior period</span>`;
  }

  function sourceLabelFor(key, entry = state.datasets[key]) {
    if (!entry || !entry.rows || !entry.rows.length) return 'Data Unavailable';
    if (entry.source === 'upload') return 'CSV Imported';
    return 'Synthetic';
  }

  function sourceBadgeFor(key, entry = state.datasets[key]) {
    const label = sourceLabelFor(key, entry);
    const cls = label === 'CSV Imported' ? 'imported' : label === 'Data Unavailable' ? 'pending' : 'sample';
    return `<span class="source-badge ${cls}">${esc(label)}</span>`;
  }

  /* ---------- Icon + HTML helpers ---------- */
  const icon = (name, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${name}"></use></svg>`;
  const dataStamp = (text = 'Simulated sample', cls = '') => `<span class="data-stamp ${cls}">${esc(text)}</span>`;
  const sampleLink = (key, label = 'Sample') => {
    const d = DATASETS[key];
    return `<a class="btn btn-ghost btn-sm" href="samples/${encodeURIComponent(d.file)}" download title="Download ${esc(d.file)}">${icon('i-download')}${esc(label)}</a>`;
  };
  const uploadBtn = (key, label = 'Upload CSV', primary = false) => `<button class="${primary ? 'btn btn-primary' : 'btn'}" type="button" data-upload="${key}">${icon('i-upload')}${esc(label)}</button>`;
  const uploadBtnSmall = (key, label = 'Upload') => `<button class="btn btn-ghost btn-sm" type="button" data-upload="${key}">${icon('i-upload')}${esc(label)}</button>`;
  const sampleLinkSmall = (key, label = 'Sample') => {
    const d = DATASETS[key];
    return `<a class="btn btn-ghost btn-sm" href="samples/${encodeURIComponent(d.file)}" download title="Download ${esc(d.file)}">${icon('i-download')}${esc(label)}</a>`;
  };
  const foot = (...parts) => parts.filter(Boolean).map((p) => `<span>${esc(p)}</span>`).join(' <span class="dot-sep">·</span> ');
  const campaignStatusPill = (status) => {
    const text = String(status || '');
    const cls = /active|running|live/i.test(text) ? 'ok' : /complete|done|closed/i.test(text) ? 'neutral' : 'pending';
    return `<span class="status-pill ${cls}">${esc(text || '—')}</span>`;
  };

  function kpiCard({ label, value, unit = '', footHtml = '', iconName = 'i-grid', tone = 'accent', metaHtml = '', trendHtml = '' }) {
    return `<article class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}">${icon(iconName)}</span></div>
      <div class="kpi-value">${value}${unit ? `<small>${esc(unit)}</small>` : ''}</div>
      ${metaHtml ? `<div class="kpi-meta">${metaHtml}</div>` : ''}
      <div class="kpi-foot">${trendHtml || ''}${footHtml}</div>
    </article>`;
  }

  function pageHead(eyebrow, title, desc, actions = '') {
    return `<div class="page-head">
      <div class="page-title">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h1>${esc(title)}</h1>
        <p>${desc}</p>
      </div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ''}
    </div>`;
  }

  const pageFootNote = (text) => `<div class="page-foot"><p>${icon('i-shield')}${descHtml(text)}</p><div class="page-foot-tags"><span class="synthetic-banner-inline">${esc(transparencyLabel())}</span>${dataStamp('Local prototype · no live connections')}</div></div>`;
  const descHtml = (text) => esc(text);

  function emptyState(title, body, iconName = 'i-database', action = '') {
    return `<div class="empty-state">${icon(iconName, 'icon empty-icon')}<strong>${esc(title)}</strong><p>${esc(body)}</p>${action || ''}</div>`;
  }

  function periodNote(metrics, keys, short = false) {
    const period = metrics.period;
    const undated = (keys || []).filter((key) => metrics.undatedKeys.includes(key));
    let text = `${period.label}${period.compare ? ` · compared with ${period.prevLabel}` : ''}`;
    if (undated.length) {
      text += ` · ${undated.map((k) => DATASETS[k].name).join(', ')} ${undated.length === 1 ? 'is' : 'are'} undated and not period-filtered`;
    }
    if (short) return `<span class="period-note">${esc(text)}</span>`;
    return `<p class="period-note">${icon('i-calendar')}<span>${esc(text)}</span></p>`;
  }

  function futurePeriodEmpty(metrics, key, label = 'dataset') {
    const f = metrics.filters[key];
    if (!f) return false;
    return state.datasets[key].rows.length > 0 && f.applied && f.included === 0;
  }

  function periodResetBtn() {
    return state.prefs.period && state.prefs.period !== 'all'
      ? '<button type="button" class="btn btn-sm" data-action="reset-period">Show all available dates</button>'
      : '';
  }

  function noRowsBlock(key, title, body) {
    return emptyState(title || 'No rows in this reporting period', body || `No ${DATASETS[key].name.toLowerCase()} rows fall inside the selected dates. Choose another period or reset to all available dates.`, DATASETS[key].icon, periodResetBtn());
  }

  /* ---------- Chart.js helpers ---------- */
  let chartQueue = [];
  let chartInstances = [];
  let chartMountTimer = null;
  let chartSeq = 0;
  const CHART_COLORS = [PALETTE.rust, PALETTE.blue, PALETTE.ochre, PALETTE.plum, '#6f8f7a', '#8a6f4d'];
  let chartDefaultsApplied = false;

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length !== 6) return hex;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  const nextChartId = (prefix = 'chart') => `${prefix}-${++chartSeq}`;

  function chartWrap(id, ariaLabel) {
    return `<div class="chart-wrap chartjs-wrap" data-chart-id="${id}">
      <div class="chart-skeleton" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <canvas id="${id}" role="img" aria-label="${esc(ariaLabel)}"></canvas>
    </div>`;
  }

  function registerChart(id, config) {
    chartQueue.push({ id, config });
  }

  function applyChartDefaults() {
    if (chartDefaultsApplied || typeof Chart === 'undefined') return;
    Chart.defaults.font.family = "'Segoe UI', system-ui, -apple-system, sans-serif";
    Chart.defaults.font.size = 11;
    Chart.defaults.color = PALETTE.muted;
    Chart.defaults.borderColor = PALETTE.grid;
    Chart.defaults.plugins.tooltip.backgroundColor = PALETTE.ink;
    Chart.defaults.plugins.tooltip.titleColor = '#fff8ed';
    Chart.defaults.plugins.tooltip.bodyColor = '#fff8ed';
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 4;
    Chart.defaults.plugins.tooltip.titleFont = { weight: '600', size: 11 };
    Chart.defaults.plugins.tooltip.bodyFont = { size: 11 };
    Chart.defaults.plugins.tooltip.boxPadding = 4;
    chartDefaultsApplied = true;
  }

  function destroyCharts() {
    if (chartMountTimer) {
      clearTimeout(chartMountTimer);
      chartMountTimer = null;
    }
    chartInstances.forEach((chart) => {
      try { chart.destroy(); } catch (err) { /* already disposed */ }
    });
    chartInstances = [];
    chartQueue = [];
  }

  function mountCharts(panel) {
    const queue = chartQueue.slice();
    chartQueue = [];
    if (!queue.length) return;
    if (chartMountTimer) {
      clearTimeout(chartMountTimer);
      chartMountTimer = null;
    }
    const mount = () => {
      applyChartDefaults();
      queue.forEach((item) => {
        const canvas = document.getElementById(item.id);
        if (!canvas || !canvas.isConnected) return;
        const wrap = canvas.closest('.chartjs-wrap');
        if (typeof Chart === 'undefined') {
          if (wrap) wrap.innerHTML = '<div class="chart-empty chart-error">Chart library unavailable. Re-check vendor/chart.umd.min.js.</div>';
          return;
        }
        try {
          const existing = Chart.getChart(canvas);
          if (existing) existing.destroy();
          const chart = new Chart(canvas, item.config);
          chartInstances.push(chart);
          if (wrap) wrap.classList.add('is-ready');
          const skeleton = wrap && wrap.querySelector('.chart-skeleton');
          if (skeleton) skeleton.remove();
        } catch (err) {
          if (wrap) wrap.innerHTML = `<div class="chart-empty chart-error">Chart could not be rendered: ${esc(err && err.message ? err.message : 'unknown error')}</div>`;
        }
      });
      document.dispatchEvent(new CustomEvent('cws-charts-ready'));
    };
    chartMountTimer = setTimeout(mount, 45);
  }

  const centerTextPlugin = {
    id: 'cwsCenterText',
    afterDraw(chart, args, options) {
      if (!options || options.value === undefined) return;
      const meta = chart.getDatasetMeta(0);
      const first = meta && meta.data && meta.data[0];
      if (!first) return;
      const ctx = chart.ctx;
      const x = first.x;
      const y = first.y;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `600 ${options.valueSize || 28}px 'Segoe UI', system-ui, sans-serif`;
      ctx.fillText(String(options.value), x, y - (options.label ? 8 : 0));
      if (options.label) {
        ctx.fillStyle = PALETTE.muted;
        ctx.font = "500 10px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText(String(options.label).toUpperCase(), x, y + (options.valueSize || 28) / 2 + 4);
      }
      ctx.restore();
    }
  };

  const emptyDoughnutPlugin = {
    id: 'cwsEmptyDoughnut',
    afterDraw(chart, args, options) {
      if (!options || !options.text) return;
      const area = chart.chartArea;
      if (!area) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.muted;
      ctx.font = "500 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(options.text, (area.left + area.right) / 2, (area.top + area.bottom) / 2);
      ctx.restore();
    }
  };

  function baseTooltip(opts = {}) {
    return {
      enabled: opts.tooltip !== false,
      backgroundColor: PALETTE.ink,
      titleColor: '#fff8ed',
      bodyColor: '#fff8ed',
      padding: 10,
      cornerRadius: 4,
      displayColors: true,
      callbacks: {
        label: (ctx) => {
          if (opts.tooltipLabel) return opts.tooltipLabel(ctx);
          const name = ctx.dataset.label ? `${ctx.dataset.label}: ` : '';
          const value = opts.tooltipValue ? opts.tooltipValue(ctx.parsed.y ?? ctx.parsed.x ?? ctx.parsed, ctx) : ctx.formattedValue;
          return `${name}${value}`;
        }
      }
    };
  }

  function chartLine(id, { labels, datasets, ariaLabel = 'Line chart', legend = false, yTickFormatter = fmtCompact, tooltipValue = null, tooltipLabel = null, xTitle = '', yTitle = '', beginAtZero = true, tooltipMode = 'index', pointRadius = 2.6, fill = false, stacked = false, suggestedMax = undefined }) {
    const prepared = datasets.map((ds, i) => {
      const color = ds.borderColor || CHART_COLORS[i % CHART_COLORS.length];
      return {
        label: ds.label || `Series ${i + 1}`,
        data: ds.data,
        borderColor: color,
        backgroundColor: fill ? hexToRgba(color, 0.14) : (ds.backgroundColor || color),
        fill: ds.fill !== undefined ? ds.fill : fill,
        tension: ds.tension !== undefined ? ds.tension : 0.32,
        borderWidth: ds.borderWidth || 2,
        pointRadius: ds.pointRadius !== undefined ? ds.pointRadius : pointRadius,
        pointHoverRadius: 5,
        pointBackgroundColor: ds.pointBackgroundColor || color,
        pointBorderColor: PALETTE.surface,
        pointBorderWidth: 1.5,
        spanGaps: true,
        borderDash: ds.borderDash || undefined
      };
    });
    const config = {
      type: 'line',
      data: { labels, datasets: prepared },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        interaction: { mode: tooltipMode, intersect: false },
        plugins: {
          legend: {
            display: legend && prepared.length > 1,
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 14, font: { size: 11 } }
          },
          tooltip: baseTooltip({ tooltipValue, tooltipLabel })
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: PALETTE.grid },
            ticks: { autoSkip: true, maxTicksLimit: 10, maxRotation: 0, font: { size: 10 } },
            title: xTitle ? { display: true, text: xTitle, color: PALETTE.muted, font: { size: 10 } } : undefined
          },
          y: {
            beginAtZero,
            stacked,
            suggestedMax,
            grid: { color: PALETTE.grid },
            border: { display: false },
            ticks: { callback: (value) => yTickFormatter(value), font: { size: 10 } },
            title: yTitle ? { display: true, text: yTitle, color: PALETTE.muted, font: { size: 10 } } : undefined
          }
        }
      }
    };
    registerChart(id, config);
    return chartWrap(id, ariaLabel);
  }

  function chartBar(id, { labels, datasets, ariaLabel = 'Bar chart', legend = false, stacked = false, horizontal = false, yTickFormatter = fmtCompact, tooltipValue = null, tooltipLabel = null, maxRotation = 0, autoSkip = true, categoryFormatter = null, maxBarThickness = 34, tooltipMode = null, gridDisplay = true, beginAtZero = true }) {
    const prepared = datasets.map((ds, i) => {
      const color = ds.backgroundColor || CHART_COLORS[i % CHART_COLORS.length];
      return {
        label: ds.label || `Series ${i + 1}`,
        data: ds.data,
        backgroundColor: ds.backgroundColor || color,
        borderColor: ds.borderColor || color,
        borderWidth: ds.borderWidth || 0,
        borderRadius: ds.borderRadius !== undefined ? ds.borderRadius : 3,
        borderSkipped: false,
        maxBarThickness: ds.maxBarThickness || maxBarThickness,
        stack: ds.stack || undefined
      };
    });
    const valueAxis = horizontal ? 'x' : 'y';
    const catAxis = horizontal ? 'y' : 'x';
    const scales = {};
    scales[valueAxis] = {
      beginAtZero,
      stacked,
      grid: { display: gridDisplay, color: PALETTE.grid },
      border: { display: false },
      ticks: { callback: (value) => yTickFormatter(value), font: { size: 10 } }
    };
    scales[catAxis] = {
      stacked,
      grid: { display: false },
      border: { color: PALETTE.grid },
      ticks: {
        autoSkip,
        maxRotation,
        font: { size: 10 },
        callback(value) {
          const label = this.getLabelForValue(value);
          return categoryFormatter ? categoryFormatter(label, value) : label;
        }
      }
    };
    const config = {
      type: 'bar',
      data: { labels, datasets: prepared },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        interaction: tooltipMode ? { mode: tooltipMode, intersect: false } : (horizontal ? { mode: 'nearest', intersect: true } : { mode: 'index', intersect: false }),
        plugins: {
          legend: {
            display: legend && prepared.length > 1,
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 14, font: { size: 11 } }
          },
          tooltip: baseTooltip({ tooltipValue, tooltipLabel })
        },
        scales
      }
    };
    registerChart(id, config);
    return chartWrap(id, ariaLabel);
  }

  function chartFloatBar(id, { labels, ranges, colors, ariaLabel = 'Timeline chart', tooltipLabel = null, tickFormatter = null, xMin = 0, xMax = 10 }) {
    const prepared = [{
      label: 'Campaign window',
      data: ranges,
      backgroundColor: colors || CHART_COLORS.map((c) => hexToRgba(c, 0.75)),
      borderColor: colors || CHART_COLORS,
      borderWidth: 1,
      borderRadius: 4,
      borderSkipped: false,
      maxBarThickness: 20
    }];
    const config = {
      type: 'bar',
      data: { labels, datasets: prepared },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        interaction: { mode: 'nearest', intersect: true },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...baseTooltip({ tooltipLabel }),
            callbacks: {
              title: (items) => (items[0] ? String(items[0].label) : ''),
              label: (ctx) => {
                if (tooltipLabel) return tooltipLabel(ctx);
                const raw = ctx.raw;
                if (Array.isArray(raw)) return `${tickFormatter ? tickFormatter(raw[0]) : raw[0]} → ${tickFormatter ? tickFormatter(raw[1]) : raw[1]}`;
                return ctx.formattedValue;
              }
            }
          }
        },
        scales: {
          x: {
            min: xMin,
            max: xMax,
            grid: { color: PALETTE.grid },
            border: { display: false },
            ticks: { callback: (value) => (tickFormatter ? tickFormatter(value) : value), font: { size: 10 } }
          },
          y: {
            grid: { display: false },
            border: { color: PALETTE.grid },
            ticks: { autoSkip: false, font: { size: 10 } }
          }
        }
      }
    };
    registerChart(id, config);
    return chartWrap(id, ariaLabel);
  }

  function chartDoughnut(id, { labels, values, colors = null, ariaLabel = 'Doughnut chart', legend = true, tooltipValue = null, cutout = '62%', centerText = '', tooltipExtra = null }) {
    const palette = colors || CHART_COLORS;
    const total = sum(values);
    const config = {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: labels.map((_, i) => palette[i % palette.length]),
          borderColor: PALETTE.surface,
          borderWidth: 2,
          hoverOffset: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout,
        animation: { duration: 260 },
        plugins: {
          legend: {
            display: legend,
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 12, font: { size: 11 } }
          },
          tooltip: {
            ...baseTooltip({
              tooltipLabel: (ctx) => {
                const value = Number(ctx.raw) || 0;
                const formatted = tooltipValue ? tooltipValue(value, ctx) : fmtInt(value);
                const share = total ? ((value / total) * 100).toFixed(1) : '0.0';
                const extra = tooltipExtra ? tooltipExtra(value, ctx) : '';
                return `${ctx.label}: ${formatted} (${share}%)${extra ? ` · ${extra}` : ''}`;
              }
            })
          },
          cwsEmptyDoughnut: { text: total === 0 ? (centerText || 'No data') : '' }
        }
      },
      plugins: [emptyDoughnutPlugin]
    };
    registerChart(id, config);
    return chartWrap(id, ariaLabel);
  }

  function chartGauge(id, { percent, centerValue = '', centerLabel = '', color = PALETTE.rust, ariaLabel = 'Gauge chart' }) {
    const value = clamp(Number(percent) || 0, 0, 100);
    const config = {
      type: 'doughnut',
      data: {
        labels: ['Value', 'Remaining'],
        datasets: [{
          data: [value, Math.max(0, 100 - value)],
          backgroundColor: [color, PALETTE.sand],
          borderColor: PALETTE.surface,
          borderWidth: 2,
          hoverBackgroundColor: [color, PALETTE.sand]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '76%',
        animation: { duration: 260 },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
          cwsCenterText: { value: centerValue, label: centerLabel, valueSize: 26 }
        }
      },
      plugins: [centerTextPlugin]
    };
    registerChart(id, config);
    return chartWrap(id, ariaLabel);
  }

  function chartBubble(id, { points, ariaLabel = 'Bubble chart', xLabel = 'Conversion rate', yLabel = 'Audience reached' }) {
    const config = {
      type: 'bubble',
      data: {
        datasets: [{
          label: 'Campaigns',
          data: points.map((p) => ({ x: p.x, y: p.y, r: p.r, name: p.name, meta: p.meta || '' })),
          backgroundColor: points.map((p) => hexToRgba(p.color || PALETTE.rust, 0.55)),
          borderColor: points.map((p) => p.color || PALETTE.rust),
          borderWidth: 1.5,
          hoverBackgroundColor: points.map((p) => hexToRgba(p.color || PALETTE.rust, 0.75))
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...baseTooltip({}),
            callbacks: {
              title: (items) => (items[0] && items[0].raw && items[0].raw.name ? String(items[0].raw.name) : ''),
              label: (ctx) => {
                const raw = ctx.raw || {};
                return [
                  `${yLabel}: ${fmtInt(raw.y)}`,
                  `${xLabel}: ${fmt2(raw.x)}%${raw.meta ? ` · ${raw.meta}` : ''}`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: PALETTE.grid },
            border: { display: false },
            ticks: { callback: (v) => `${Number(v).toFixed(1)}%`, font: { size: 10 } },
            title: { display: true, text: xLabel, color: PALETTE.muted, font: { size: 10 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: PALETTE.grid },
            border: { display: false },
            ticks: { callback: (v) => fmtCompact(v), font: { size: 10 } },
            title: { display: true, text: yLabel, color: PALETTE.muted, font: { size: 10 } }
          }
        }
      }
    };
    registerChart(id, config);
    return chartWrap(id, ariaLabel);
  }

  function chartEmpty(message, iconName = 'i-grid') {
    const id = nextChartId('empty');
    registerChart(id, {
      type: 'line',
      data: { labels: [], datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { grid: { display: false }, ticks: { display: false }, border: { display: false } },
          y: { grid: { display: false }, ticks: { display: false }, border: { display: false } }
        }
      }
    });
    const showReset = state.prefs.period && state.prefs.period !== 'all' && /reporting period|selected dates|in this period/i.test(String(message || ''));
    return `<div class="chart-wrap chartjs-wrap chartjs-empty-wrap" data-chart-id="${id}">
      <canvas id="${id}" role="img" aria-label="${esc(message)}"></canvas>
      <div class="chart-empty chart-empty-overlay">${icon(iconName, 'icon empty-icon')}<span>${esc(message)}</span>${showReset ? periodResetBtn() : ''}</div>
    </div>`;
  }

  /* ---------- Page renderers ---------- */
  const kpiMeta = (source, periodLabel) => `<span class="kpi-source">Source · ${esc(source)}</span><span class="kpi-period">${esc(periodLabel)}</span>`;
  const frame = (html, size = '') => `<div class="chart-frame ${size}">${html}</div>`;

  function prevMetric(prev, getter, hasData) {
    if (!prev) return null;
    if (hasData && !hasData(prev)) return null;
    const value = getter(prev);
    return value === undefined ? null : value;
  }

  function monthsFromWebsite(rows) {
    const map = new Map();
    rows.forEach((row) => {
      if (!validDateString(row.reporting_date)) return;
      const key = row.reporting_date.slice(0, 7);
      map.set(key, (map.get(key) || 0) + row.sessions);
    });
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }

  function renderOverview() {
    const m = computeMetrics();
    const prev = m.previous;
    const mode = state.prefs.overviewMode === 'bars' ? 'bars' : 'area';
    const compare = m.period.compare;

    const kpis = [
      {
        label: 'Website sessions', value: fmtInt(m.totalSessions), iconName: 'i-globe', tone: 'accent',
        source: 'GA4', period: m.period.label,
        compareHtml: compareFoot(m.totalSessions, prevMetric(prev, (p) => p.totalSessions, (p) => p.web.length > 0), { compare, kind: 'pct' })
      },
      {
        label: 'Organic search clicks', value: fmtInt(m.searchClicks), iconName: 'i-search', tone: 'blue',
        source: 'Google Search Console', period: m.period.label,
        compareHtml: compareFoot(m.searchClicks, prevMetric(prev, (p) => p.searchClicks, (p) => p.searchRows.length > 0), { compare, kind: 'pct' })
      },
      {
        label: 'Instagram reach', value: m.socialHasReach ? fmtInt(m.socialReachInstagram) : '—', iconName: 'i-users', tone: 'plum',
        source: 'Instagram', period: m.period.label,
        compareHtml: m.socialHasReach
          ? compareFoot(m.socialReachInstagram, prevMetric(prev, (p) => p.socialReachInstagram, (p) => p.socialHasReach && p.socialRows.length > 0), { compare, kind: 'pct' })
          : 'Reach not available in current dataset'
      },
      {
        label: 'YouTube video views', value: fmtInt(m.ytViews), iconName: 'i-video', tone: 'accent',
        source: 'YouTube', period: m.period.label,
        compareHtml: compareFoot(m.ytViews, prevMetric(prev, (p) => p.ytViews, (p) => p.ytRows.length > 0), { compare, kind: 'pct' })
      },
      {
        label: 'Email open rate', value: `${fmt2(m.weightedOpenRate)}<small>%</small>`, iconName: 'i-mail', tone: 'ochre',
        source: 'Flodesk', period: m.period.label,
        compareHtml: compareFoot(m.weightedOpenRate, prevMetric(prev, (p) => p.weightedOpenRate, (p) => p.emailRows.length > 0 && p.emailDelivered > 0), { compare, kind: 'pp' })
      },
      {
        label: 'Total donation amount (aggregate)', value: formatInrShort(m.fundTotal), iconName: 'i-heart', tone: 'blue',
        source: 'Razorpay', period: m.period.label,
        compareHtml: compareFoot(m.fundTotal, prevMetric(prev, (p) => p.fundTotal, (p) => p.fundRows.length > 0), { compare, kind: 'pct' })
      },
      {
        label: 'Successful donation count (aggregate)', value: fmtInt(m.fundTransactions), iconName: 'i-grid', tone: 'plum',
        source: 'Razorpay', period: m.period.label,
        compareHtml: compareFoot(m.fundTransactions, prevMetric(prev, (p) => p.fundTransactions, (p) => p.fundRows.length > 0), { compare, kind: 'pct' })
      }
    ];

    const coreKpis = kpis.map((k) => kpiCard({
      label: k.label,
      value: k.value,
      footHtml: `<span class="kpi-compare">${k.compareHtml}</span>`,
      metaHtml: kpiMeta(k.source, k.period),
      iconName: k.iconName,
      tone: k.tone
    })).join('');

    const totalRows = DATASET_ORDER.reduce((total, key) => total + state.datasets[key].rows.length, 0);
    const rowsInPeriod = DATASET_ORDER.reduce((total, key) => total + (m.filters[key] ? m.filters[key].included : 0), 0);

    /* Website sessions trend */
    const webChart = m.web.length
      ? (mode === 'bars'
        ? chartBar(nextChartId('ov-web'), {
          labels: m.webDated.map((r) => formatDay(r.reporting_date)),
          datasets: [{ label: 'Daily sessions', data: m.webDated.map((r) => r.sessions), backgroundColor: hexToRgba(PALETTE.rust, 0.78), borderColor: PALETTE.rust }],
          ariaLabel: 'Website sessions trend',
          yTickFormatter: fmtCompact,
          maxRotation: 0,
          tooltipValue: (v) => `${fmtInt(v)} sessions`
        })
        : chartLine(nextChartId('ov-web'), {
          labels: m.webDated.map((r) => formatDay(r.reporting_date)),
          datasets: [{ label: 'Daily sessions', data: m.webDated.map((r) => r.sessions), borderColor: PALETTE.rust }],
          ariaLabel: 'Website sessions trend',
          fill: true,
          tooltipValue: (v) => `${fmtInt(v)} sessions`
        }))
      : chartEmpty(noRowsMessage(m, 'website', 'No website sessions in this reporting period.'));

    /* Email open rate trend */
    const emailTrendChart = m.emailTrend.length
      ? frame(chartLine(nextChartId('ov-email'), {
        labels: m.emailTrend.map((r) => formatDay(r.send_date)),
        datasets: [{ label: 'Open rate', data: m.emailTrend.map((r) => r.reported_open_rate_pct), borderColor: PALETTE.ochre }],
        ariaLabel: 'Email open rate trend by send date',
        fill: true,
        yTickFormatter: (v) => `${v}%`,
        tooltipLabel: (ctx) => {
          const row = m.emailTrend[ctx.dataIndex];
          return `${cleanCampaignName(row.campaign_name)}: ${row.reported_open_rate_pct.toFixed(1)}%`;
        }
      }), 'medium')
      : chartEmpty('No email campaigns in this reporting period.', 'i-mail');

    /* Search clicks trend */
    const searchTrendChart = !m.searchRows.length
      ? chartEmpty('No organic search clicks in this reporting period.', 'i-search')
      : !m.searchHasDates
        ? chartEmpty('Search rows are undated, so a click trend cannot be plotted. Upload dated rows to enable it.', 'i-search')
        : frame(chartLine(nextChartId('ov-search'), {
          labels: m.searchTrend.map((r) => formatDay(r.date)),
          datasets: [{ label: 'Clicks', data: m.searchTrend.map((r) => r.clicks), borderColor: PALETTE.blue }],
          ariaLabel: 'Organic search clicks trend',
          fill: true,
          tooltipValue: (v) => `${fmtInt(v)} clicks`
        }), 'medium');

    const instaRows = m.socialRows
      .filter((r) => /instagram/i.test(r.channel) && r.reach !== null && r.reach !== undefined)
      .map((r) => ({ ...r, monday: isoWeekMonday(r.week) || r.week }))
      .sort((a, b) => a.monday.localeCompare(b.monday));
    const instaReachChart = !m.socialHasReach
      ? chartEmpty('Reach data unavailable — the current social dataset has no reach column.', 'i-users')
      : !instaRows.length
        ? chartEmpty('No Instagram reach rows in this reporting period.', 'i-users')
        : frame(chartLine(nextChartId('ov-reach'), {
          labels: instaRows.map((r) => weekShort(r.week)),
          datasets: [{ label: 'Instagram reach', data: instaRows.map((r) => r.reach), borderColor: PALETTE.plum }],
          ariaLabel: 'Instagram reach trend',
          fill: true,
          tooltipLabel: (ctx) => `${instaRows[ctx.dataIndex].week}: ${fmtInt(ctx.raw)} reach`
        }), 'medium');

    const ytTrendChart = m.ytTrend.length
      ? frame(chartLine(nextChartId('ov-yt'), {
        labels: m.ytTrend.map((r) => formatDay(r.published_date)),
        datasets: [{ label: 'Views', data: m.ytTrend.map((r) => r.views), borderColor: PALETTE.rust }],
        ariaLabel: 'YouTube views by publish date',
        fill: true,
        tooltipLabel: (ctx) => `${m.ytTrend[ctx.dataIndex].video_title}: ${fmtInt(ctx.raw)} views`
      }), 'medium')
      : chartEmpty('No YouTube videos in this reporting period.', 'i-video');

    const fundTrendChart = m.fundWeeks.length
      ? frame(chartLine(nextChartId('ov-fund'), {
        labels: m.fundWeeks.map((w) => weekShort(w.week)),
        datasets: [{ label: 'Aggregate donations', data: m.fundWeeks.map((w) => w.amount), borderColor: PALETTE.blue }],
        ariaLabel: 'Aggregate donation trend by week',
        fill: true,
        yTickFormatter: formatInrTick,
        tooltipValue: (v) => formatInr(v)
      }), 'medium')
      : chartEmpty('No aggregate donation rows in this reporting period.', 'i-heart');

    /* Platform performance comparison — indexed to the highest available platform value */
    const platformRaw = [
      { label: 'Website sessions', value: m.web.length ? m.totalSessions : null, display: `${fmtInt(m.totalSessions)} sessions`, color: PALETTE.rust },
      { label: 'Search clicks', value: m.searchClicks, display: `${fmtInt(m.searchClicks)} clicks`, color: PALETTE.blue },
      { label: 'Instagram reach', value: m.socialHasReach ? m.socialReachInstagram : null, display: m.socialHasReach ? `${fmtInt(m.socialReachInstagram)} reach` : 'Unavailable', color: PALETTE.plum },
      { label: 'YouTube views', value: m.ytRows.length ? m.ytViews : null, display: `${fmtInt(m.ytViews)} views`, color: PALETTE.ochre },
      { label: 'Email unique opens', value: m.emailRows.length ? m.emailOpens : null, display: `${fmtInt(m.emailOpens)} opens`, color: '#6f8f7a' },
      { label: 'Donations (count)', value: m.fundRows.length ? m.fundTransactions : null, display: `${fmtInt(m.fundTransactions)} donations`, color: '#8a6f4d' }
    ].filter((item) => item.value !== null && Number(item.value) > 0);
    const platformMax = Math.max(...platformRaw.map((item) => Number(item.value)), 1);
    const platformChart = platformRaw.length
      ? chartBar(nextChartId('ov-platform'), {
        labels: platformRaw.map((item) => item.label),
        datasets: [{
          label: 'Relative index',
          data: platformRaw.map((item) => Number(((Number(item.value) / platformMax) * 100).toFixed(1))),
          backgroundColor: platformRaw.map((item) => hexToRgba(item.color, 0.78)),
          borderColor: platformRaw.map((item) => item.color)
        }],
        ariaLabel: 'Platform performance comparison index',
        horizontal: true,
        yTickFormatter: (v) => `${Math.round(Number(v))}`,
        tooltipLabel: (ctx) => {
          const item = platformRaw[ctx.dataIndex];
          return `${item.label}: ${item.display} · index ${Number(ctx.raw).toFixed(1)} (highest = 100)`;
        },
        maxBarThickness: 24
      })
      : chartEmpty('No platform metrics available in this reporting period.');

    /* Campaign performance summary */
    const summaryCampaigns = m.allCampaigns.slice().sort((a, b) => b.audience_reached - a.audience_reached).slice(0, 6);
    const campaignSummaryChart = summaryCampaigns.length
      ? chartBar(nextChartId('ov-campaign'), {
        labels: summaryCampaigns.map((r) => cleanCampaignName(r.campaign_name)),
        datasets: [{
          label: 'Audience reached',
          data: summaryCampaigns.map((r) => r.audience_reached),
          backgroundColor: summaryCampaigns.map((r) => /active|running|live/i.test(String(r.status)) ? hexToRgba(PALETTE.rust, 0.78) : hexToRgba(PALETTE.blue, 0.7)),
          borderColor: summaryCampaigns.map((r) => /active|running|live/i.test(String(r.status)) ? PALETTE.rust : PALETTE.blue)
        }],
        ariaLabel: 'Campaign performance summary by audience reached',
        horizontal: true,
        categoryFormatter: (label) => truncate(label, 22),
        tooltipLabel: (ctx) => {
          const row = summaryCampaigns[ctx.dataIndex];
          return `${cleanCampaignName(row.campaign_name)}: ${fmtInt(row.audience_reached)} reached · ${row.status}`;
        },
        maxBarThickness: 22
      })
      : chartEmpty('No campaign rows in this reporting period.', 'i-megaphone');

    const topCampaigns = m.allCampaigns.slice().sort((a, b) => b.audience_reached - a.audience_reached).slice(0, 5);
    const campaignRows = topCampaigns.map((r) => {
      const engRate = r.audience_reached ? (r.engagements / r.audience_reached) * 100 : 0;
      return `<tr>
        <td class="strong truncate" title="${esc(cleanCampaignName(r.campaign_name))}">${esc(cleanCampaignName(r.campaign_name))}</td>
        <td>${esc(r.primary_channel)}</td>
        <td class="num">${esc(fmtInt(r.audience_reached))}</td>
        <td class="num">${r.website_sessions !== null && r.website_sessions !== undefined ? esc(fmtInt(r.website_sessions)) : '—'}</td>
        <td class="num">${r.aggregate_donations_inr !== null && r.aggregate_donations_inr !== undefined ? esc(formatInrShort(r.aggregate_donations_inr)) : '—'}</td>
        <td>${campaignStatusPill(r.status)}</td>
      </tr>`;
    }).join('');

    const readinessItems = [
      { key: 'website', iconName: 'i-globe' },
      { key: 'search', iconName: 'i-search' },
      { key: 'social', iconName: 'i-users' },
      { key: 'youtube', iconName: 'i-video' },
      { key: 'email', iconName: 'i-mail' },
      { key: 'fundraising', iconName: 'i-heart' },
      { key: 'campaigns', iconName: 'i-megaphone' }
    ];
    const readiness = readinessItems.map((item) => {
      const meta = SOURCE_META[item.key];
      return `<div class="status-row">
        <div class="status-row-name"><span class="status-ico">${icon(item.iconName)}</span><div><strong>${esc(DATASETS[item.key].name)}</strong><small>${esc(meta.platform)} · ${esc(meta.connectionType === 'API' ? 'API not connected' : 'CSV source')}</small></div></div>
        ${sourceBadgeFor(item.key)}
      </div>`;
    }).join('');

    const undatedNote = m.undatedKeys.length
      ? `<div class="callout blue">${icon('i-alert')}<span><strong>Undated rows kept in view.</strong> ${esc(m.undatedKeys.map((k) => DATASETS[k].name).join(', '))} ${m.undatedKeys.length === 1 ? 'has' : 'have'} no reporting dates in the active data and are not period-filtered.</span></div>`
      : '';

    return `${pageHead('Workspace overview', 'Communications at a glance',
      `Seven core performance measures across channels, shown for ${esc(m.period.label)}. Every figure is labelled by source and synthetic/import status.`,
      `<button class="btn" type="button" data-page="reports">${icon('i-report')}Build report</button><button class="btn btn-primary" type="button" data-page="data">${icon('i-upload')}Upload data</button>`)}

      ${periodNote(m, DATASET_ORDER)}
      <div class="kpi-grid core-kpi-grid">
        ${coreKpis}
        <div class="support-strip" aria-label="Supporting metrics">
          <div class="support-metric"><span>Unique email opens</span><strong>${fmtInt(m.emailOpens)}</strong><small>Secondary · Flodesk · ${fmtInt(m.emailRows.length)} campaigns</small></div>
          <div class="support-metric"><span>YouTube watch time</span><strong>${fmtInt(m.ytWatchHours)} <small>hrs</small></strong><small>Secondary · YouTube · ${fmtInt(m.ytRows.length)} videos</small></div>
          <div class="support-metric"><span>Active campaigns</span><strong>${fmtInt(m.activeCampaigns)} <small>of ${fmtInt(m.allCampaigns.length)}</small></strong><small>Supporting · campaign tracker</small></div>
          <div class="support-metric"><span>Rows in view</span><strong>${fmtInt(totalRows)}</strong><small>${fmtInt(rowsInPeriod)} period rows · 7 datasets</small></div>
        </div>
      </div>
      ${undatedNote}

      <div class="grid-12">
        <article class="card span-8">
          <div class="card-head">
            <div class="card-title"><h3>Website sessions trend</h3><p class="card-sub">GA4 sample · ${esc(m.period.label)} · ${m.web.length} days ${m.web[0]?.data_label ? `· ${esc(m.web[0].data_label)}` : ''}</p></div>
            <div class="card-tools">
              <div class="seg-control" role="group" aria-label="Website chart style">
                <button type="button" class="${mode === 'area' ? 'is-active' : ''}" data-pref="overviewMode" data-value="area" aria-pressed="${mode === 'area'}">Area</button>
                <button type="button" class="${mode === 'bars' ? 'is-active' : ''}" data-pref="overviewMode" data-value="bars" aria-pressed="${mode === 'bars'}">Bars</button>
              </div>
            </div>
          </div>
          ${frame(webChart, 'tall')}
          <div class="chart-legend">
            <span><i class="legend-key" style="background:var(--accent)"></i>Daily sessions</span>
            <span>${mode === 'bars' ? 'Bar view' : 'Area view'}</span>
            <span>Peak ${esc(formatDay(m.peak.reporting_date))} · ${esc(fmtInt(m.peak.sessions))}</span>
            ${m.weekendAvg ? `<span>Weekend avg ${fmtInt(m.weekendAvg)}</span>` : ''}
          </div>
        </article>

        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Email open rate trend</h3><p class="card-sub">Weighted campaign rate by send date · Flodesk sample</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('email'))}</span>
          </div>
          ${emailTrendChart}
          <div class="readout">
            <div><span>Weighted</span><strong>${fmt2(m.weightedOpenRate)}%</strong></div>
            <div><span>Simple avg</span><strong>${fmt2(m.simpleOpenRate)}%</strong></div>
            <div><span>Gap</span><strong>${m.openRateGap >= 0 ? '+' : ''}${fmt2(m.openRateGap)} pp</strong></div>
          </div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Organic search clicks trend</h3><p class="card-sub">Google Search Console sample · clicks by date</p></div>
          </div>
          ${searchTrendChart}
        </article>
        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Instagram reach trend</h3><p class="card-sub">Weekly Instagram reach · Instagram sample</p></div>
          </div>
          ${instaReachChart}
        </article>
        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>YouTube views trend</h3><p class="card-sub">Views by publish date · YouTube sample</p></div>
          </div>
          ${ytTrendChart}
          <div class="chart-legend"><span>Publish-date cohort view · daily view history is not provided in the sample</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-6">
          <div class="card-head">
            <div class="card-title"><h3>Aggregate donation trend</h3><p class="card-sub">Weekly totals in INR · Razorpay-style aggregate sample</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('fundraising'))}</span>
          </div>
          ${fundTrendChart}
        </article>
        <article class="card span-6">
          <div class="card-head">
            <div class="card-title"><h3>Platform performance comparison</h3><p class="card-sub">Relative index · highest available platform value = 100</p></div>
          </div>
          ${frame(platformChart, 'medium')}
          <div class="chart-legend"><span>Each platform uses its own core unit; bars show relative scale and tooltips show raw values. Mixing units in one axis is avoided.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Campaign performance summary</h3><p class="card-sub">Top campaigns by audience reached · simulated unified sample</p></div>
            <div class="card-tools"><button class="btn btn-ghost btn-sm" type="button" data-page="campaigns">Open campaign view ${icon('i-arrow')}</button></div>
          </div>
          ${frame(campaignSummaryChart, 'medium')}
          <div class="chart-legend">
            <span><i class="legend-key" style="background:var(--accent)"></i>Active</span>
            <span><i class="legend-key" style="background:var(--blue)"></i>Completed</span>
            <span>${m.allCampaigns.length} campaigns in period</span>
          </div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Source readiness</h3><p class="card-sub">Active rows are labelled; live APIs remain not connected</p></div>
            <span class="status-pill pending">No live APIs</span>
          </div>
          <div class="status-list">${readiness}</div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Top campaigns</h3><p class="card-sub">Unified simulated sample · ranked by audience reached · not live attribution</p></div>
            <div class="card-tools"><button class="btn btn-ghost btn-sm" type="button" data-page="campaigns">View all campaigns ${icon('i-arrow')}</button></div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Campaign</th><th scope="col">Channel</th><th scope="col" class="num">Reach</th><th scope="col" class="num">Website sessions</th><th scope="col" class="num">Donations (agg.)</th><th scope="col">Status</th></tr></thead>
              <tbody>${campaignRows || '<tr><td colspan="6">No campaign rows in this reporting period.</td></tr>'}</tbody>
            </table>
          </div>
        </article>
      </div>
      ${pageFootNote('All figures on this screen come from labelled synthetic or imported datasets. Live CWS platform access is not connected, no live integration is claimed, and campaign-level donations are illustrative aggregate sample values only.')}`;
  }

  function noRowsMessage(m, key, fallback) {
    if (state.datasets[key].rows.length === 0) return fallback;
    const f = m.filters[key];
    if (f && f.applied && f.included === 0) return `No ${DATASETS[key].name.toLowerCase()} rows fall inside ${m.period.label}.`;
    return fallback;
  }

  function renderWebsite() {
    const m = computeMetrics();
    const prev = m.previous;
    const compare = m.period.compare;
    const chartMode = state.prefs.overviewMode === 'bars' ? 'bars' : 'area';
    const trendMode = state.prefs.websiteTrend === 'monthly' ? 'monthly' : 'daily';
    const monthly = monthsFromWebsite(m.webDated);
    const trendLabels = trendMode === 'monthly' ? monthly.map(([key]) => monthKeyLabel(key)) : m.webDated.map((r) => formatDay(r.reporting_date));
    const trendValues = trendMode === 'monthly' ? monthly.map(([, value]) => value) : m.webDated.map((r) => r.sessions);
    const trendAria = trendMode === 'monthly' ? 'Monthly website sessions trend' : 'Daily website sessions trend';

    let websiteChart;
    if (!m.web.length) websiteChart = chartEmpty(noRowsMessage(m, 'website', 'No website sessions in this reporting period.'));
    else if (chartMode === 'bars') {
      websiteChart = chartBar(nextChartId('web-sessions'), {
        labels: trendLabels,
        datasets: [{ label: 'Sessions', data: trendValues, backgroundColor: hexToRgba(PALETTE.rust, 0.78), borderColor: PALETTE.rust }],
        ariaLabel: trendAria,
        tooltipValue: (v) => `${fmtInt(v)} sessions`,
        maxRotation: trendMode === 'monthly' ? 0 : 35
      });
    } else {
      websiteChart = chartLine(nextChartId('web-sessions'), {
        labels: trendLabels,
        datasets: [{ label: 'Sessions', data: trendValues, borderColor: PALETTE.rust }],
        ariaLabel: trendAria,
        fill: true,
        tooltipValue: (v) => `${fmtInt(v)} sessions`
      });
    }

    const weekdayChart = chartBar(nextChartId('web-weekday'), {
      labels: ['Weekday', 'Weekend'],
      datasets: [{ label: 'Avg sessions', data: [Number(m.weekdayAvg.toFixed(1)), Number(m.weekendAvg.toFixed(1))], backgroundColor: [hexToRgba(PALETTE.rust, 0.78), hexToRgba(PALETTE.blue, 0.75)], borderColor: [PALETTE.rust, PALETTE.blue] }],
      ariaLabel: 'Weekday versus weekend average sessions',
      tooltipValue: (v) => `${fmt1(v)} sessions / day`,
      maxBarThickness: 54
    });

    const searchChart = !m.searchRows.length
      ? chartEmpty(noRowsMessage(m, 'search', 'No search rows in this reporting period.'), 'i-search')
      : !m.searchHasDates
        ? chartEmpty('Search rows are undated, so a date trend is unavailable. Upload dated rows to enable it.', 'i-search')
        : frame(chartLine(nextChartId('web-search-trend'), {
          labels: m.searchTrend.map((r) => formatDay(r.date)),
          datasets: [{ label: 'Clicks', data: m.searchTrend.map((r) => r.clicks), borderColor: PALETTE.blue }],
          ariaLabel: 'Organic search clicks trend',
          fill: true,
          tooltipValue: (v) => `${fmtInt(v)} clicks`
        }), 'medium');

    const queryChart = m.searchQueries.length
      ? frame(chartBar(nextChartId('web-queries'), {
        labels: m.searchQueries.slice(0, 6).map((q) => q.query),
        datasets: [{ label: 'Clicks', data: m.searchQueries.slice(0, 6).map((q) => q.clicks), backgroundColor: hexToRgba(PALETTE.rust, 0.78), borderColor: PALETTE.rust }],
        ariaLabel: 'Top search queries by clicks',
        horizontal: true,
        categoryFormatter: (label) => truncate(label, 22),
        tooltipLabel: (ctx) => {
          const q = m.searchQueries[ctx.dataIndex];
          return `${q.query}: ${fmtInt(q.clicks)} clicks · ${fmtInt(q.impressions)} impressions · CTR ${q.ctr.toFixed(2)}%`;
        },
        maxBarThickness: 22
      }), 'medium')
      : chartEmpty('No search queries loaded.', 'i-search');

    const tableRows = m.searchQueries.slice(0, 10).map((q) => `<tr>
      <td class="strong">${esc(q.query)}</td>
      <td class="num">${esc(fmtInt(q.impressions))}</td>
      <td class="num">${esc(fmtInt(q.clicks))}</td>
      <td class="num">${q.ctr.toFixed(2)}%</td>
      <td class="num">${q.avgPosition.toFixed(1)}</td>
    </tr>`).join('');

    return `${pageHead('Website & Search', 'Website & Search',
      'Website sessions and organic search visibility in one view, with separate manual upload paths for each dataset.',
      `${sampleLink('website', 'Website sample')}${uploadBtn('website', 'Upload website', true)}`)}

      ${periodNote(m, ['website', 'search'])}
      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'Website sessions', value: fmtInt(m.totalSessions), footHtml: `<span class="kpi-compare">${compareFoot(m.totalSessions, prevMetric(prev, (p) => p.totalSessions, (p) => p.web.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('GA4', m.period.label), iconName: 'i-globe', tone: 'accent' })}
        ${kpiCard({ label: 'Organic search clicks', value: fmtInt(m.searchClicks), footHtml: `<span class="kpi-compare">${compareFoot(m.searchClicks, prevMetric(prev, (p) => p.searchClicks, (p) => p.searchRows.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('Google Search Console', m.period.label), iconName: 'i-search', tone: 'blue' })}
        ${kpiCard({ label: 'Search impressions', value: fmtInt(m.searchImpressions), footHtml: foot(`${m.searchRows.length} rows`, `CTR ${m.searchCtr.toFixed(2)}%`), metaHtml: kpiMeta('Google Search Console', m.period.label), iconName: 'i-arrow', tone: 'ochre' })}
        ${kpiCard({ label: 'Daily average sessions', value: fmtInt(m.avgSessions), footHtml: foot(`${m.web.length} reporting days`, `peak ${fmtInt(m.peak.sessions)}`), metaHtml: kpiMeta('GA4', m.period.label), iconName: 'i-grid', tone: 'plum' })}
      </div>

      <div class="grid-12">
        <article class="card span-8">
          <div class="card-head">
            <div class="card-title"><h3>Website sessions trend</h3><p class="card-sub">${trendMode === 'monthly' ? 'Monthly' : 'Daily'} sessions · ${esc(m.period.label)} · ${esc(m.web[0]?.data_label || 'SYNTHETIC DATASET.')}</p></div>
            <div class="card-tools">
              <div class="seg-control" role="group" aria-label="Website trend grouping">
                <button type="button" class="${trendMode === 'daily' ? 'is-active' : ''}" data-pref="websiteTrend" data-value="daily" aria-pressed="${trendMode === 'daily'}">Daily</button>
                <button type="button" class="${trendMode === 'monthly' ? 'is-active' : ''}" data-pref="websiteTrend" data-value="monthly" aria-pressed="${trendMode === 'monthly'}">Monthly</button>
              </div>
              <div class="seg-control" role="group" aria-label="Website chart style">
                <button type="button" class="${chartMode === 'area' ? 'is-active' : ''}" data-pref="overviewMode" data-value="area" aria-pressed="${chartMode === 'area'}">Area</button>
                <button type="button" class="${chartMode === 'bars' ? 'is-active' : ''}" data-pref="overviewMode" data-value="bars" aria-pressed="${chartMode === 'bars'}">Bars</button>
              </div>
            </div>
          </div>
          ${frame(websiteChart, 'tall')}
          <div class="chart-legend">
            <span><i class="legend-key" style="background:var(--accent)"></i>${trendMode === 'monthly' ? 'Monthly sessions' : 'Daily sessions'}</span>
            <span>Peak ${esc(formatDay(m.peak.reporting_date))} · ${esc(fmtInt(m.peak.sessions))}</span>
            <span>Low ${esc(formatDay(m.low.reporting_date))} · ${esc(fmtInt(m.low.sessions))}</span>
          </div>
        </article>

        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Weekday vs weekend</h3><p class="card-sub">Average sessions per reporting day</p></div>
          </div>
          ${frame(weekdayChart, 'medium')}
          <div class="readout">
            <div><span>Weekday avg</span><strong>${esc(fmt1(m.weekdayAvg))}</strong></div>
            <div><span>Weekend avg</span><strong>${esc(fmt1(m.weekendAvg))}</strong></div>
            <div><span>Weekday lift</span><strong>${m.weekendAvg ? `${m.weekdayLift >= 0 ? '+' : ''}${fmt1(m.weekdayLift)}%` : '—'}</strong></div>
          </div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Organic search clicks trend</h3><p class="card-sub">Search Console-style sample · ${m.searchHasDates ? `${m.searchTrend.length} dates` : 'undated rows'}</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('search'))}</span>
          </div>
          ${searchChart}
          <div class="readout">
            <div><span>Impressions</span><strong>${esc(fmtInt(m.searchImpressions))}</strong></div>
            <div><span>Clicks</span><strong>${esc(fmtInt(m.searchClicks))}</strong></div>
            <div><span>CTR</span><strong>${m.searchCtr.toFixed(2)}%</strong></div>
          </div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Top queries by clicks</h3><p class="card-sub">Search Console-style sample · ranked by clicks</p></div>
          </div>
          ${queryChart}
          <div class="callout blue">${icon('i-alert')}<span><strong>Search access pending.</strong> Query rows come from labelled local data; no Search Console property is connected.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Search query performance</h3><p class="card-sub">Top ${Math.min(10, m.searchQueries.length)} of ${m.searchQueries.length} queries · ${esc(m.period.label)}</p></div>
            <div class="card-tools">${sampleLinkSmall('search')}${uploadBtnSmall('search', 'Upload search')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Query</th><th scope="col" class="num">Impressions</th><th scope="col" class="num">Clicks</th><th scope="col" class="num">CTR</th><th scope="col" class="num">Avg pos.</th></tr></thead>
              <tbody>${tableRows || '<tr><td colspan="5">No search rows in this reporting period.</td></tr>'}</tbody>
            </table>
          </div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Search visibility snapshot</h3><p class="card-sub">Aggregate query metrics · labelled sample</p></div>
          </div>
          <div class="readout">
            <div><span>Top query</span><strong>${esc(m.topQuery ? truncate(m.topQuery.query, 24) : '—')}</strong></div>
            <div><span>Avg position</span><strong>${m.searchRows.length ? m.searchAvgPosition.toFixed(1) : '—'}</strong></div>
            <div><span>Rows</span><strong>${esc(fmtInt(m.searchRows.length))}</strong></div>
          </div>
          <div class="callout">${icon('i-shield')}<span>Search queries are aggregate terms only — no user identifiers are present.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-6">
          <div class="card-head">
            <div class="card-title"><h3>Traffic sources</h3><p class="card-sub">Acquisition channel breakdown</p></div>
            <span class="source-badge pending">Data Unavailable</span>
          </div>
          ${emptyState('Traffic sources are not available', 'The current website dataset contains daily session totals only. Traffic-source rows are not supplied and GA4 is not connected, so no channel split is invented.', 'i-globe')}
        </article>
        <article class="card span-6">
          <div class="card-head">
            <div class="card-title"><h3>Top landing pages</h3><p class="card-sub">Page-level behaviour</p></div>
            <span class="source-badge pending">Data Unavailable</span>
          </div>
          ${emptyState('Top landing pages are not available', 'No page-path rows are present in the active website dataset. Landing-page performance will appear here once verified GA4 or CSV page data is supplied.', 'i-report')}
        </article>
      </div>
      ${pageFootNote(`Website rows carry ${m.web[0]?.data_label || 'SYNTHETIC DATASET.'}; search rows carry ${m.searchRows[0]?.data_label || 'SIMULATED SAMPLE'}. Live GA4 and Search Console access is not connected. A rejected upload never replaces active data.`)}`;
  }

  function renderSocial() {
    const m = computeMetrics();
    const prev = m.previous;
    const compare = m.period.compare;
    const mode = state.prefs.socialMode === 'stacked' ? 'stacked' : 'grouped';
    const colorFor = (channel) => {
      const stable = m.socialChannels.findIndex((c) => c.channel === channel);
      return CHART_COLORS[(stable >= 0 ? stable : 0) % CHART_COLORS.length];
    };
    const weekKeys = m.socialWeeks;
    const series = m.socialChannels.map((ch) => ({
      label: ch.channel,
      data: weekKeys.map((week) => {
        const entry = m.socialWeekTotals.find((w) => w.week === week);
        if (!entry) return 0;
        const rows = m.socialRows.filter((r) => r.week === week && r.channel === ch.channel);
        return sum(rows, (r) => r.impressions);
      }),
      backgroundColor: hexToRgba(colorFor(ch.channel), 0.78),
      borderColor: colorFor(ch.channel)
    }));
    const weeklyChart = weekKeys.length
      ? chartBar(nextChartId('social-weeks'), {
        labels: weekKeys.map(weekShort),
        datasets: series,
        ariaLabel: 'Weekly social impressions by channel',
        legend: true,
        stacked: mode === 'stacked',
        yTickFormatter: fmtCompact,
        tooltipValue: (v) => `${fmtInt(v)} impressions`,
        maxBarThickness: 30
      })
      : chartEmpty(noRowsMessage(m, 'social', 'No social rows in this reporting period.'), 'i-users');

    const instaRows = m.socialRows
      .filter((r) => /instagram/i.test(r.channel) && r.reach !== null && r.reach !== undefined)
      .map((r) => ({ ...r, monday: isoWeekMonday(r.week) || r.week }))
      .sort((a, b) => a.monday.localeCompare(b.monday));
    const reachChart = !m.socialHasReach
      ? chartEmpty('Reach data unavailable — the current social dataset has no reach column.', 'i-users')
      : !instaRows.length
        ? chartEmpty('No Instagram reach rows in this reporting period.', 'i-users')
        : chartLine(nextChartId('social-reach'), {
          labels: instaRows.map((r) => weekShort(r.week)),
          datasets: [{ label: 'Instagram reach', data: instaRows.map((r) => r.reach), borderColor: PALETTE.plum }],
          ariaLabel: 'Instagram reach trend by week',
          fill: true,
          tooltipLabel: (ctx) => `${instaRows[ctx.dataIndex].week}: ${fmtInt(ctx.raw)} reach`
        });

    const engChart = m.socialChannels.length
      ? chartDoughnut(nextChartId('social-eng'), {
        labels: m.socialChannels.map((ch) => ch.channel),
        values: m.socialChannels.map((ch) => ch.engagements),
        colors: m.socialChannels.map((ch) => colorFor(ch.channel)),
        ariaLabel: 'Engagement share by channel',
        tooltipValue: (v) => `${fmtInt(v)} engagements`,
        centerText: 'No engagements'
      })
      : chartEmpty('No engagement rows in this reporting period.', 'i-users');

    const topChannel = m.socialChannels[0];
    const channelCards = m.socialChannels.map((ch) => {
      const color = colorFor(ch.channel);
      const rate = ch.impressions ? (ch.engagements / ch.impressions) * 100 : 0;
      const share = m.socialImpressions ? (ch.impressions / m.socialImpressions) * 100 : 0;
      return `<div class="channel-card">
        <div class="channel-card-head"><span class="channel-dot" style="background:${color}"></span>${esc(ch.channel)}</div>
        <div class="channel-stats">
          <div><span>Impressions</span><strong>${esc(fmtInt(ch.impressions))}</strong></div>
          <div><span>Reach</span><strong>${ch.hasReach ? esc(fmtInt(ch.reach)) : '<span class="muted-inline">Unavailable</span>'}</strong></div>
          <div><span>Eng. rate</span><strong>${rate.toFixed(1)}%</strong></div>
          <div><span>Followers</span><strong>+${esc(fmtInt(ch.followers))}</strong></div>
        </div>
      </div>`;
    }).join('');

    const weeklyRows = m.socialRows.slice().sort((a, b) => String(a.week).localeCompare(String(b.week)) || String(a.channel).localeCompare(String(b.channel))).map((r) => `<tr>
      <td>${esc(r.week)}</td>
      <td class="strong">${esc(r.channel)}</td>
      <td class="num">${esc(fmtInt(r.impressions))}</td>
      <td class="num">${r.reach !== null && r.reach !== undefined ? esc(fmtInt(r.reach)) : '<span class="muted-inline">Unavailable</span>'}</td>
      <td class="num">${esc(fmtInt(r.engagements))}</td>
      <td class="num">${r.impressions ? ((r.engagements / r.impressions) * 100).toFixed(1) : '0.0'}%</td>
      <td class="num">+${esc(fmtInt(r.followers_gained))}</td>
    </tr>`).join('');

    return `${pageHead('Social Media', 'Social Media',
      'Weekly reach, impressions, engagement and follower growth across the sample social channels.',
      `${sampleLink('social', 'Social sample')}${uploadBtn('social', 'Upload social', true)}`)}

      ${periodNote(m, ['social'])}
      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'Instagram reach', value: m.socialHasReach ? fmtInt(m.socialReachInstagram) : '—', footHtml: m.socialHasReach ? `<span class="kpi-compare">${compareFoot(m.socialReachInstagram, prevMetric(prev, (p) => p.socialReachInstagram, (p) => p.socialHasReach && p.socialRows.length > 0), { compare, kind: 'pct' })}</span>` : 'Reach not available in current dataset', metaHtml: kpiMeta('Instagram', m.period.label), iconName: 'i-users', tone: 'accent' })}
        ${kpiCard({ label: 'Impressions', value: fmtInt(m.socialImpressions), footHtml: `<span class="kpi-compare">${compareFoot(m.socialImpressions, prevMetric(prev, (p) => p.socialImpressions, (p) => p.socialRows.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('Instagram + LinkedIn', m.period.label), iconName: 'i-grid', tone: 'blue' })}
        ${kpiCard({ label: 'Engagements', value: fmtInt(m.socialEngagements), footHtml: foot(`${m.socialRate.toFixed(1)}% engagement rate`, `${m.socialChannels.length} channels`), metaHtml: kpiMeta('Instagram + LinkedIn', m.period.label), iconName: 'i-heart', tone: 'ochre' })}
        ${kpiCard({ label: 'Followers gained', value: fmtInt(m.socialFollowers), footHtml: foot('net additions in period', 'aggregate only'), metaHtml: kpiMeta('Instagram + LinkedIn', m.period.label), iconName: 'i-arrow', tone: 'plum' })}
      </div>

      <div class="grid-12">
        <article class="card span-8">
          <div class="card-head">
            <div class="card-title"><h3>Impressions by week</h3><p class="card-sub">${esc(m.socialChannels.map((c) => c.channel).join(' vs ') || 'Channels')} · ${esc(m.socialRows[0]?.data_label || 'SIMULATED SAMPLE')}</p></div>
            <div class="card-tools">
              <div class="seg-control" role="group" aria-label="Social chart style">
                <button type="button" class="${mode === 'grouped' ? 'is-active' : ''}" data-pref="socialMode" data-value="grouped" aria-pressed="${mode === 'grouped'}">Grouped</button>
                <button type="button" class="${mode === 'stacked' ? 'is-active' : ''}" data-pref="socialMode" data-value="stacked" aria-pressed="${mode === 'stacked'}">Stacked</button>
              </div>
            </div>
          </div>
          ${frame(weeklyChart, 'tall')}
        </article>

        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Instagram reach trend</h3><p class="card-sub">Weekly reach · ${esc(m.socialHasReach ? 'sample reach values' : 'reach unavailable')}</p></div>
            <span class="source-badge ${m.socialHasReach ? 'sample' : 'pending'}">${m.socialHasReach ? esc(sourceLabelFor('social')) : 'Data Unavailable'}</span>
          </div>
          ${frame(reachChart, 'tall')}
          <div class="chart-legend"><span>LinkedIn reach and live API access are not verified; LinkedIn remains a future integration.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Engagement share</h3><p class="card-sub">Share of total sample engagements</p></div>
          </div>
          ${frame(engChart, 'medium')}
          <div class="callout">${icon('i-shield')}<span>Rows are aggregate channel-week records with no personal profile data.</span></div>
        </article>

        <article class="card span-8">
          <div class="card-head">
            <div class="card-title"><h3>Channel snapshot</h3><p class="card-sub">Sample totals by channel · ${topChannel ? `${esc(topChannel.channel)} leads impressions` : 'no rows in period'}</p></div>
          </div>
          <div class="channel-pair">${channelCards || '<div class="empty-mini">No channel rows loaded for this reporting period.</div>'}</div>
          <div class="readout">
            <div><span>Top channel</span><strong>${esc(topChannel?.channel || '—')}</strong></div>
            <div><span>Impressions share</span><strong>${topChannel && m.socialImpressions ? `${((topChannel.impressions / m.socialImpressions) * 100).toFixed(1)}%` : '—'}</strong></div>
            <div><span>Engagement rate</span><strong>${m.socialRate.toFixed(1)}%</strong></div>
          </div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Weekly detail</h3><p class="card-sub">${esc(m.socialRows[0]?.data_label || 'SIMULATED SAMPLE')} · ${m.socialRows.length} records</p></div>
            <div class="card-tools">${sampleLinkSmall('social')}${uploadBtnSmall('social', 'Upload')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Week</th><th scope="col">Channel</th><th scope="col" class="num">Impressions</th><th scope="col" class="num">Reach</th><th scope="col" class="num">Engagements</th><th scope="col" class="num">Eng. rate</th><th scope="col" class="num">Followers</th></tr></thead>
              <tbody>${weeklyRows || '<tr><td colspan="7">No social rows in this reporting period.</td></tr>'}</tbody>
            </table>
          </div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Post-wise performance</h3><p class="card-sub">Post-level reach and engagement</p></div>
            <span class="source-badge pending">Data Unavailable</span>
          </div>
          ${emptyState('Post-wise rows are not available', 'The active social dataset contains weekly channel aggregates only; no post-level identifiers or per-post metrics are present. Post-wise performance will appear once an Instagram API or verified CSV supplies post rows.', 'i-users')}
          <div class="callout blue">${icon('i-alert')}<span><strong>LinkedIn:</strong> kept as a future integration until access and API requirements are verified.</span></div>
        </article>
      </div>
      ${pageFootNote(`Social rows carry ${m.socialRows[0]?.data_label || 'SIMULATED SAMPLE'}. Live Instagram and LinkedIn access is not connected. Top posts are not shown because no post-level dataset is present.`)}`;
  }

  const YOUTUBE_THUMBNAILS = {
    'inside the western ghats field station': 'assets/thumbnails/western-ghats-field-station.jpg',
    'meet the wild seve response team': 'assets/thumbnails/wild-seve-response-team.jpg',
    'a morning on the wildlife corridor': 'assets/thumbnails/wildlife-corridor-morning.jpg',
    'why coexistence matters': 'assets/thumbnails/why-coexistence-matters.jpg',
    'volunteer diaries: first survey': 'assets/thumbnails/volunteer-diaries-first-survey.jpg',
    'november field notes': 'assets/thumbnails/november-field-notes.jpg'
  };

  function youtubeThumbnailFor(title) {
    return YOUTUBE_THUMBNAILS[String(title || '').trim().toLowerCase()] || '';
  }

  function renderYoutube() {
    const m = computeMetrics();
    const prev = m.previous;
    const compare = m.period.compare;
    const tableRows = m.ytSorted.map((r) => `<tr>
      <td class="strong truncate" title="${esc(r.video_title)}">${esc(r.video_title)}</td>
      <td>${esc(formatDay(r.published_date))}</td>
      <td class="num">${esc(fmtInt(r.views))}</td>
      <td class="num">${esc(fmt1(r.watch_hours))}</td>
      <td class="num">${esc(formatDuration(r.avg_view_duration_sec))}</td>
      <td class="num">+${esc(fmtInt(r.subscribers_gained))}</td>
    </tr>`).join('');

    const topTwoShare = m.ytViews ? (sum(m.ytSorted.slice(0, 2), (r) => r.views) / m.ytViews) * 100 : 0;
    const subsPerThousand = m.ytViews ? (m.ytSubs / m.ytViews) * 1000 : 0;
    const watchHoursPerThousand = m.ytViews ? (m.ytWatchHours / m.ytViews) * 1000 : 0;
    const top = m.topVideo;
    const insights = [
      { title: top ? `"${truncate(top.video_title, 42)}" leads views` : 'No video rows in period', text: top ? `${fmtInt(top.views)} views, or ${m.topVideoShare.toFixed(1)}% of all views in ${m.period.label}.` : 'Choose another date range or upload a YouTube sample CSV.' },
      { title: `Top two videos drive ${topTwoShare.toFixed(1)}% of views`, text: `${fmtInt(m.ytSorted[0]?.views || 0)} and ${fmtInt(m.ytSorted[1]?.views || 0)} views in the selected period.` },
      { title: `${fmt1(subsPerThousand)} subscribers per 1,000 views`, text: `Watch time equals ${fmt1(watchHoursPerThousand)} hours per 1,000 views across the sample.` }
    ].map((item, i) => `<li><span class="insight-num">${i + 1}</span><div><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p></div></li>`).join('');

    const trendChart = m.ytTrend.length
      ? chartLine(nextChartId('yt-trend'), {
        labels: m.ytTrend.map((r) => formatDay(r.published_date)),
        datasets: [{ label: 'Views', data: m.ytTrend.map((r) => r.views), borderColor: PALETTE.rust }],
        ariaLabel: 'YouTube views over time by publish date',
        fill: true,
        tooltipLabel: (ctx) => `${m.ytTrend[ctx.dataIndex].video_title}: ${fmtInt(ctx.raw)} views`
      })
      : chartEmpty(noRowsMessage(m, 'youtube', 'No YouTube rows in this reporting period.'), 'i-video');

    const videoChart = m.ytSorted.length
      ? chartBar(nextChartId('yt-videos'), {
        labels: m.ytSorted.map((r) => r.video_title),
        datasets: [{ label: 'Views', data: m.ytSorted.map((r) => r.views), backgroundColor: hexToRgba(PALETTE.rust, 0.78), borderColor: PALETTE.rust }],
        ariaLabel: 'Views by video',
        horizontal: true,
        categoryFormatter: (label) => truncate(label, 24),
        tooltipLabel: (ctx) => {
          const r = m.ytSorted[ctx.dataIndex];
          return `${r.video_title}: ${fmtInt(r.views)} views · ${fmtInt(r.watch_hours)} watch hours · ${formatDuration(r.avg_view_duration_sec)} avg`;
        },
        maxBarThickness: 22
      })
      : chartEmpty('No video rows in this reporting period.', 'i-video');

    const gauge = top
      ? chartGauge(nextChartId('yt-gauge'), { percent: m.topVideoShare, centerValue: fmtCompact(top.views), centerLabel: 'of all views', color: PALETTE.rust, ariaLabel: 'Top video share of views' })
      : chartEmpty('No top video', 'i-video');

    const recentVideos = m.ytRows.slice()
      .sort((a, b) => String(b.published_date).localeCompare(String(a.published_date)))
      .slice(0, 8);
    const videoCards = recentVideos.map((r) => {
      const thumb = youtubeThumbnailFor(r.video_title);
      return `<article class="video-card" role="button" tabindex="0" data-action="open-video" data-video="${esc(r.video_title)}" aria-label="View details for ${esc(r.video_title)}">
      <div class="video-thumb${thumb ? ' has-image' : ''}">
        ${thumb ? `<img class="video-thumb-img" src="${esc(thumb)}" alt="${esc(r.video_title)}" loading="lazy">` : ''}
        <span class="video-thumb-play" aria-hidden="true">${icon('i-video')}</span>
        <span class="video-thumb-tag">${esc(formatDuration(r.avg_view_duration_sec))}</span>
      </div>
      <div class="video-card-body">
        <p class="video-card-date">${esc(formatDay(r.published_date))} · ${esc(r.data_label || 'SIMULATED SAMPLE')}</p>
        <h4 class="video-card-title" title="${esc(r.video_title)}">${esc(r.video_title)}</h4>
        <div class="video-metric-chips">
          <span>${icon('i-video')}${esc(fmtCompact(r.views))} views</span>
          <span>${icon('i-arrow')}${esc(fmt1(r.watch_hours))} watch hrs</span>
          <span>${icon('i-users')}+${esc(fmtInt(r.subscribers_gained))} subs</span>
        </div>
      </div>
    </article>`;
    }).join('');

    return `${pageHead('YouTube Analytics', 'YouTube Analytics',
      'Video views, watch time and subscriber growth from the labelled video sample.',
      `${sampleLink('youtube', 'YouTube sample')}${uploadBtn('youtube', 'Upload YouTube', true)}`)}

      ${periodNote(m, ['youtube'])}
      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'YouTube video views', value: fmtInt(m.ytViews), footHtml: `<span class="kpi-compare">${compareFoot(m.ytViews, prevMetric(prev, (p) => p.ytViews, (p) => p.ytRows.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('YouTube', m.period.label), iconName: 'i-video', tone: 'accent' })}
        ${kpiCard({ label: 'Watch hours', value: fmtInt(m.ytWatchHours), footHtml: foot(`${fmt1(watchHoursPerThousand)} hours / 1K views`, 'sample'), metaHtml: kpiMeta('YouTube', m.period.label), iconName: 'i-arrow', tone: 'blue' })}
        ${kpiCard({ label: 'Subscribers gained', value: fmtInt(m.ytSubs), footHtml: foot(`${fmt1(subsPerThousand)} per 1K views`, 'sample'), metaHtml: kpiMeta('YouTube', m.period.label), iconName: 'i-users', tone: 'ochre' })}
        ${kpiCard({ label: 'Avg view duration', value: formatDuration(m.ytAvgDuration), footHtml: foot(`${m.ytRows.length} videos`, 'aggregate only'), metaHtml: kpiMeta('YouTube', m.period.label), iconName: 'i-grid', tone: 'plum' })}
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Recent videos</h3><p class="card-sub">${recentVideos.length} most recent by publish date · ${esc(m.period.label)}</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('youtube'))}</span>
          </div>
          ${recentVideos.length
            ? `<div class="video-card-grid">${videoCards}</div>`
            : emptyState('No videos in this reporting period', 'Upload a YouTube sample CSV or choose another date range to populate the video cards.', 'i-video', periodResetBtn())}
          <p class="video-card-note">${icon('i-alert')}<span>Click any video card to view its detailed metrics summary. Likes and comments are not included in the current sample dataset.</span></p>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Views over time</h3><p class="card-sub">By publish date · ${esc(m.period.label)} · ${esc(m.ytRows[0]?.data_label || 'SIMULATED SAMPLE')}</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('youtube'))}</span>
          </div>
          ${frame(trendChart, 'tall')}
          <div class="chart-legend"><span>Publish-date cohort view; daily view history is not included in the available dataset.</span></div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Top-performing video</h3><p class="card-sub">Highest-view video · share of period views</p></div>
          </div>
          <div class="gauge-layout">
            <div class="gauge-col">${frame(gauge, 'gauge')}</div>
            <div class="selected-campaign">
              <p class="eyebrow">${top ? esc(formatDay(top.published_date)) : 'No video'}</p>
              <h4>${esc(top?.video_title || 'No video rows loaded')}</h4>
              <p>${top ? `${esc(top.video_title)} accounts for ${m.topVideoShare.toFixed(1)}% of views in ${esc(m.period.label)}.` : 'Choose another period or upload a YouTube sample CSV to populate this card.'}</p>
              <div class="readout">
                <div><span>Views</span><strong>${esc(fmtInt(top?.views || 0))}</strong></div>
                <div><span>Watch hrs</span><strong>${esc(fmt1(top?.watch_hours || 0))}</strong></div>
                <div><span>Subs</span><strong>+${esc(fmtInt(top?.subscribers_gained || 0))}</strong></div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-8">
          <div class="card-head">
            <div class="card-title"><h3>Views by video</h3><p class="card-sub">${m.ytSorted.length} videos · ranked by views</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('youtube'))}</span>
          </div>
          ${frame(videoChart, 'medium')}
        </article>

        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>What stands out</h3><p class="card-sub">Descriptive highlights from the selected period</p></div>
          </div>
          <ul class="insight-list">${insights}</ul>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Video-level performance</h3><p class="card-sub">${m.ytRows.length} videos in ${esc(m.period.label)} · ${esc(m.ytRows[0]?.data_label || 'SIMULATED SAMPLE')}</p></div>
            <div class="card-tools">${sampleLinkSmall('youtube')}${uploadBtnSmall('youtube', 'Upload')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Video</th><th scope="col">Published</th><th scope="col" class="num">Views</th><th scope="col" class="num">Watch hrs</th><th scope="col" class="num">Avg duration</th><th scope="col" class="num">Subs</th></tr></thead>
              <tbody>${tableRows || '<tr><td colspan="6">No video rows in this reporting period.</td></tr>'}</tbody>
            </table>
          </div>
        </article>
      </div>
      ${pageFootNote(`Video rows carry ${m.ytRows[0]?.data_label || 'SIMULATED SAMPLE'}. Live YouTube Analytics access is not connected. Views over time reflect publish dates, not daily view history.`)}`;
  }

  function renderEmail() {
    const m = computeMetrics();
    const prev = m.previous;
    const compare = m.period.compare;
    const selected = m.selectedEmail;
    const maxRate = Math.max(...m.emailRows.map((r) => r.reported_open_rate_pct), 1);
    const barRows = m.emailRows.map((r, i) => {
      const active = i === m.selectedEmailIndex;
      const width = clamp((r.reported_open_rate_pct / maxRate) * 100, 0, 100);
      return `<button type="button" class="bar-row ${active ? 'is-active' : ''}" data-email-index="${i}" aria-pressed="${active}">
        <span class="bar-meta"><strong>${esc(cleanCampaignName(r.campaign_name))}</strong><span>${r.reported_open_rate_pct.toFixed(1)}%</span></span>
        <span class="bar-track"><span class="bar-fill" style="width:${width.toFixed(1)}%"></span></span>
      </button>`;
    }).join('');
    const tableRows = m.emailRows.map((r, i) => `<tr data-email-index="${i}" class="${i === m.selectedEmailIndex ? 'is-active' : ''}">
      <td class="strong">${esc(cleanCampaignName(r.campaign_name))}</td>
      <td>${esc(formatDay(r.send_date))}</td>
      <td class="num">${esc(fmtInt(r.emails_delivered))}</td>
      <td class="num">${esc(fmtInt(r.unique_opens))}</td>
      <td class="num">${r.reported_open_rate_pct.toFixed(1)}%</td>
      <td class="num"><span class="muted-inline" title="Unique clicks are not supplied in the email dataset">Unavailable</span></td>
      <td class="num">${m.emailOpens ? ((r.unique_opens / m.emailOpens) * 100).toFixed(1) : '0.0'}%</td>
    </tr>`).join('');
    const selectedName = selected ? cleanCampaignName(selected.campaign_name) : 'No campaign selected';

    const trendChart = m.emailTrend.length
      ? chartLine(nextChartId('email-trend'), {
        labels: m.emailTrend.map((r) => formatDay(r.send_date)),
        datasets: [{ label: 'Open rate', data: m.emailTrend.map((r) => r.reported_open_rate_pct), borderColor: PALETTE.rust }],
        ariaLabel: 'Email open rate trend by send date',
        fill: true,
        yTickFormatter: (v) => `${v}%`,
        tooltipLabel: (ctx) => {
          const row = m.emailTrend[ctx.dataIndex];
          return `${cleanCampaignName(row.campaign_name)}: ${row.reported_open_rate_pct.toFixed(1)}%`;
        }
      })
      : chartEmpty(noRowsMessage(m, 'email', 'No email campaigns in this reporting period.'), 'i-mail');

    const compareChart = m.emailRows.length
      ? chartBar(nextChartId('email-compare'), {
        labels: m.emailRows.map((r) => cleanCampaignName(r.campaign_name)),
        datasets: [{
          label: 'Open rate',
          data: m.emailRows.map((r) => r.reported_open_rate_pct),
          backgroundColor: m.emailRows.map((_, i) => i === m.selectedEmailIndex ? PALETTE.rust : hexToRgba(PALETTE.blue, 0.7)),
          borderColor: m.emailRows.map((_, i) => i === m.selectedEmailIndex ? PALETTE.rust : PALETTE.blue)
        }],
        ariaLabel: 'Open rate by campaign comparison',
        horizontal: true,
        categoryFormatter: (label) => truncate(label, 24),
        yTickFormatter: (v) => `${v}%`,
        tooltipValue: (v) => `${Number(v).toFixed(1)}% open rate`,
        maxBarThickness: 20
      })
      : chartEmpty('No campaign comparison available.', 'i-mail');

    const gauge = selected
      ? chartGauge(nextChartId('email-gauge'), { percent: selected.reported_open_rate_pct, centerValue: `${selected.reported_open_rate_pct.toFixed(1)}%`, centerLabel: 'open rate', color: PALETTE.rust, ariaLabel: 'Selected campaign open rate' })
      : chartEmpty('No selection', 'i-mail');

    return `${pageHead('Email Analytics', 'Email Analytics',
      'Campaign-level delivery and unique opens with a weighted open rate across the labelled email sample.',
      `${sampleLink('email', 'Email sample')}${uploadBtn('email', 'Upload email', true)}`)}

      ${periodNote(m, ['email'])}
      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'Email open rate', value: `${fmt2(m.weightedOpenRate)}<small>%</small>`, footHtml: `<span class="kpi-compare">${compareFoot(m.weightedOpenRate, prevMetric(prev, (p) => p.weightedOpenRate, (p) => p.emailRows.length > 0 && p.emailDelivered > 0), { compare, kind: 'pp' })}</span>`, metaHtml: kpiMeta('Flodesk', m.period.label), iconName: 'i-mail', tone: 'accent' })}
        ${kpiCard({ label: 'Unique email opens', value: fmtInt(m.emailOpens), footHtml: foot(`${m.emailRows.length} campaigns`, `${fmtInt(m.emailDelivered)} delivered`), metaHtml: kpiMeta('Flodesk', m.period.label), iconName: 'i-arrow', tone: 'blue' })}
        ${kpiCard({ label: 'Simple average open rate', value: `${fmt2(m.simpleOpenRate)}<small>%</small>`, footHtml: foot(`gap ${m.openRateGap >= 0 ? '+' : ''}${fmt2(m.openRateGap)} pp`, 'vs weighted'), metaHtml: kpiMeta('Flodesk', m.period.label), iconName: 'i-grid', tone: 'plum' })}
        ${kpiCard({ label: 'Click rate', value: '—', footHtml: foot('Not supported by current data', 'unique clicks not provided'), metaHtml: kpiMeta('Flodesk', m.period.label), iconName: 'i-filter', tone: 'ochre' })}
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Campaign open rates</h3><p class="card-sub">Reported rate per campaign · select a row to inspect</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('email'))}</span>
          </div>
          <div class="bar-list">${barRows || '<div class="empty-mini">No email rows in this reporting period.</div>'}</div>
          <div class="callout blue" style="margin-top:10px">${icon('i-shield')}<span><strong>Weighted, not simple.</strong> The headline rate uses total unique opens ÷ total delivered, so larger sends carry more weight.</span></div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Selected campaign</h3><p class="card-sub">Click a campaign bar or table row to update</p></div>
          </div>
          <div class="gauge-layout">
            <div class="gauge-col">${gauge}</div>
            <div class="selected-campaign">
              <p class="eyebrow">${selected ? `Sent ${esc(formatDay(selected.send_date))}` : 'No selection'}</p>
              <h4>${esc(selectedName)}</h4>
              <p>${selected ? `${esc(selected.campaign_id)} · reporting month ${esc(selected.reporting_month)} · ${esc(selected.data_label)}` : 'Upload an email sample CSV or choose another period to populate campaigns.'}</p>
              <div class="readout">
                <div><span>Delivered</span><strong>${esc(fmtInt(selected?.emails_delivered || 0))}</strong></div>
                <div><span>Opens</span><strong>${esc(fmtInt(selected?.unique_opens || 0))}</strong></div>
                <div><span>Rate</span><strong>${selected ? `${selected.reported_open_rate_pct.toFixed(1)}%` : '—'}</strong></div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Email open rate trend</h3><p class="card-sub">By send date · ${esc(m.period.label)}</p></div>
          </div>
          ${frame(trendChart, 'medium')}
          <div class="chart-legend"><span>Click rate is unavailable because the email dataset contract does not include unique clicks.</span></div>
        </article>
        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Campaign-wise comparison</h3><p class="card-sub">Reported open rate by campaign</p></div>
          </div>
          ${frame(compareChart, 'medium')}
          <div class="callout">${icon('i-alert')}<span><strong>Click rate:</strong> data unavailable. No click or conversion rate is calculated without click fields.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Campaign table</h3><p class="card-sub">${m.emailRows.length} campaign rows · click any row to inspect</p></div>
            <div class="card-tools">${sampleLinkSmall('email')}${uploadBtnSmall('email', 'Upload')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Campaign</th><th scope="col">Send date</th><th scope="col" class="num">Delivered</th><th scope="col" class="num">Unique opens</th><th scope="col" class="num">Reported rate</th><th scope="col" class="num">Click rate</th><th scope="col" class="num">Share of opens</th></tr></thead>
              <tbody>${tableRows || '<tr><td colspan="7">No email rows in this reporting period.</td></tr>'}</tbody>
            </table>
          </div>
        </article>
      </div>
      ${pageFootNote(`Email rows carry ${m.emailRows[0]?.data_label || 'SIMULATED'}. Weighted ${fmt2(m.weightedOpenRate)}% vs simple average ${fmt2(m.simpleOpenRate)}% (${m.openRateGap >= 0 ? '+' : ''}${fmt2(m.openRateGap)} pp). Live Flodesk access is not connected. Click rate is shown as unavailable because clicks are not provided.`)}`;
  }

  function renderFundraising() {
    const m = computeMetrics();
    const prev = m.previous;
    const compare = m.period.compare;
    const mode = state.prefs.fundraisingMode === 'grouped' ? 'grouped' : 'stacked';
    const colorFor = (channel) => {
      const idx = m.fundChannels.findIndex((c) => c.channel === channel);
      return CHART_COLORS[(idx >= 0 ? idx : 0) % CHART_COLORS.length];
    };
    const series = m.fundChannels.map((ch) => ({
      label: ch.channel,
      data: m.fundWeeksKeys.map((week) => sum(m.fundRows.filter((r) => r.week === week && r.channel === ch.channel), (r) => r.amount_inr)),
      backgroundColor: hexToRgba(colorFor(ch.channel), 0.78),
      borderColor: colorFor(ch.channel)
    }));
    const weeklyChart = m.fundWeeksKeys.length
      ? chartBar(nextChartId('fund-weeks'), {
        labels: m.fundWeeksKeys.map(weekShort),
        datasets: series,
        ariaLabel: 'Fundraising by week and channel',
        legend: true,
        stacked: mode === 'stacked',
        yTickFormatter: formatInrTick,
        tooltipValue: (v) => formatInr(v),
        maxBarThickness: 30
      })
      : chartEmpty(noRowsMessage(m, 'fundraising', 'No aggregate fundraising rows in this reporting period.'), 'i-heart');

    const channelChart = m.fundChannels.length
      ? chartDoughnut(nextChartId('fund-channels'), {
        labels: m.fundChannels.map((ch) => ch.channel),
        values: m.fundChannels.map((ch) => ch.amount),
        colors: m.fundChannels.map((ch) => colorFor(ch.channel)),
        ariaLabel: 'Fundraising channel mix',
        tooltipValue: (v) => formatInr(v),
        centerText: 'No donations'
      })
      : chartEmpty('No channel rows in this reporting period.', 'i-heart');

    const monthChart = m.fundMonths.length
      ? chartBar(nextChartId('fund-months'), {
        labels: m.fundMonths.map((mo) => monthKeyLabel(mo.month)),
        datasets: [{
          label: 'Donations (aggregate)',
          data: m.fundMonths.map((mo) => mo.amount),
          backgroundColor: hexToRgba(PALETTE.blue, 0.78),
          borderColor: PALETTE.blue
        }],
        ariaLabel: 'Monthly aggregate donation comparison',
        yTickFormatter: formatInrTick,
        tooltipValue: (v) => formatInr(v),
        maxBarThickness: 48
      })
      : chartEmpty('No dated fundraising rows in this reporting period.', 'i-heart');

    const topChannel = m.topFundChannel;
    const topChannelShare = topChannel && m.fundTotal ? (topChannel.amount / m.fundTotal) * 100 : 0;
    const weeklyRows = m.fundWeeks.map((wk) => {
      const topCh = [...wk.channels.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
      const avg = wk.transactions ? wk.amount / wk.transactions : 0;
      const share = m.fundTotal ? (wk.amount / m.fundTotal) * 100 : 0;
      const monday = isoWeekMonday(wk.week);
      return `<tr>
        <td class="strong">${esc(wk.week)}${monday ? `<small class="cell-sub">${esc(formatDay(monday))}</small>` : ''}</td>
        <td class="num">${esc(fmtInt(wk.transactions))}</td>
        <td class="num">${esc(formatInr(wk.amount))}</td>
        <td class="num">${esc(formatInr(avg))}</td>
        <td>${esc(topCh)}</td>
        <td class="num">${share.toFixed(1)}%</td>
      </tr>`;
    }).join('');
    const channelSteps = m.fundChannels.map((ch) => {
      const share = m.fundTotal ? (ch.amount / m.fundTotal) * 100 : 0;
      const color = colorFor(ch.channel);
      return `<div class="funnel-step">
        <span>${esc(ch.channel)}</span>
        <div class="funnel-track"><div class="funnel-fill" style="width:${clamp(share, 2, 100).toFixed(1)}%;background:${color}"></div></div>
        <strong>${esc(formatInrShort(ch.amount))}</strong>
      </div>`;
    }).join('');

    return `${pageHead('Fundraising Analytics', 'Fundraising Analytics',
      'Aggregate fundraising by week and channel, with no donor-level or payment records shown or stored.',
      `${sampleLink('fundraising', 'Fundraising sample')}${uploadBtn('fundraising', 'Upload fundraising', true)}`)}

      ${periodNote(m, ['fundraising'])}
      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'Total donation amount (aggregate)', value: formatInrShort(m.fundTotal), footHtml: `<span class="kpi-compare">${compareFoot(m.fundTotal, prevMetric(prev, (p) => p.fundTotal, (p) => p.fundRows.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('Razorpay', m.period.label), iconName: 'i-heart', tone: 'accent' })}
        ${kpiCard({ label: 'Successful donation count (aggregate)', value: fmtInt(m.fundTransactions), footHtml: `<span class="kpi-compare">${compareFoot(m.fundTransactions, prevMetric(prev, (p) => p.fundTransactions, (p) => p.fundRows.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('Razorpay', m.period.label), iconName: 'i-grid', tone: 'blue' })}
        ${kpiCard({ label: 'Average gift', value: formatInrShort(m.fundAvgGift), footHtml: foot('total ÷ transactions', `${m.fundWeeks.length} weeks`), metaHtml: kpiMeta('Razorpay', m.period.label), iconName: 'i-arrow', tone: 'ochre' })}
        ${kpiCard({ label: 'Top channel', value: esc(topChannel?.channel || '—'), footHtml: topChannel ? foot(`${topChannelShare.toFixed(1)}% of raised`, formatInrShort(topChannel.amount)) : foot('no rows'), metaHtml: kpiMeta('Razorpay', m.period.label), iconName: 'i-megaphone', tone: 'plum' })}
      </div>

      <div class="grid-12">
        <article class="card span-8">
          <div class="card-head">
            <div class="card-title"><h3>Donation amount by week</h3><p class="card-sub">${esc(m.fundRows[0]?.data_label || 'SIMULATED SAMPLE')} · INR by channel · ${esc(m.period.label)}</p></div>
            <div class="card-tools">
              <div class="seg-control" role="group" aria-label="Fundraising chart style">
                <button type="button" class="${mode === 'stacked' ? 'is-active' : ''}" data-pref="fundraisingMode" data-value="stacked" aria-pressed="${mode === 'stacked'}">Stacked</button>
                <button type="button" class="${mode === 'grouped' ? 'is-active' : ''}" data-pref="fundraisingMode" data-value="grouped" aria-pressed="${mode === 'grouped'}">Grouped</button>
              </div>
            </div>
          </div>
          ${frame(weeklyChart, 'tall')}
          <div class="chart-legend">
            <span>Total in period: ${esc(formatInrShort(m.fundTotal))} (${esc(formatInr(m.fundTotal))})</span>
            <span>${mode === 'stacked' ? 'Stacked' : 'Grouped'} columns</span>
          </div>
        </article>

        <article class="card span-4">
          <div class="card-head">
            <div class="card-title"><h3>Channel mix</h3><p class="card-sub">Share of aggregate amount raised</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('fundraising'))}</span>
          </div>
          ${frame(channelChart, 'tall')}
          <div class="callout">${icon('i-shield')}<span><strong>Aggregate only.</strong> Rows contain weekly totals by channel — no donor names, email addresses, phone numbers or payment identifiers.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-6">
          <div class="card-head">
            <div class="card-title"><h3>Monthly comparison</h3><p class="card-sub">Aggregate donations grouped by ISO week month</p></div>
          </div>
          ${frame(monthChart, 'medium')}
          <div class="chart-legend"><span>${m.fundMonths.length <= 1 ? 'Only one month is present in the current rows; upload multi-month data to compare months.' : `${m.fundMonths.length} months available`}</span></div>
        </article>
        <article class="card span-6">
          <div class="card-head">
            <div class="card-title"><h3>Campaign-wise donation performance</h3><p class="card-sub">Aggregate donations attributed to campaigns</p></div>
            <span class="source-badge pending">Data Unavailable</span>
          </div>
          ${emptyState('Campaign attribution is not available in this dataset', 'Fundraising rows contain weekly channel totals and no campaign attribution key. No donation amount is assigned to a campaign here; campaign-level aggregate sample values are shown separately on Campaign Performance and are labelled synthetic.', 'i-heart')}
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Weekly totals</h3><p class="card-sub">${m.fundWeeks.length} weeks · INR · aggregate rows</p></div>
            <div class="card-tools">${sampleLinkSmall('fundraising')}${uploadBtnSmall('fundraising', 'Upload')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Week</th><th scope="col" class="num">Successful donations</th><th scope="col" class="num">Amount raised</th><th scope="col" class="num">Avg gift</th><th scope="col">Top channel</th><th scope="col" class="num">Share</th></tr></thead>
              <tbody>${weeklyRows || '<tr><td colspan="6">No fundraising rows in this reporting period.</td></tr>'}</tbody>
            </table>
          </div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Channel totals</h3><p class="card-sub">Amount raised and share of total</p></div>
          </div>
          <div class="funnel-list">${channelSteps || '<div class="empty-mini">No channel rows in this reporting period.</div>'}</div>
          <div class="readout">
            <div><span>Email</span><strong>${esc(formatInrShort(m.fundChannels.find((c) => /email/i.test(c.channel))?.amount || 0))}</strong></div>
            <div><span>Website</span><strong>${esc(formatInrShort(m.fundChannels.find((c) => /web/i.test(c.channel))?.amount || 0))}</strong></div>
            <div><span>Events</span><strong>${esc(formatInrShort(m.fundChannels.find((c) => /event/i.test(c.channel))?.amount || 0))}</strong></div>
          </div>
        </article>
      </div>
      ${pageFootNote(`Fundraising rows carry ${m.fundRows[0]?.data_label || 'SIMULATED SAMPLE'}. Live Razorpay access is not connected. Only aggregate donation counts and amounts are stored and displayed; donor personal data is never requested.`)}`;
  }

  function campaignMetricCell(value, formatter, fallback) {
    if (value === null || value === undefined) return `<span class="muted-inline">${esc(fallback || 'Not available')}</span>`;
    return formatter(value);
  }

  function renderCampaigns() {
    const m = computeMetrics();
    const prev = m.previous;
    const compare = m.period.compare;
    const filtered = m.filteredCampaigns;
    const filter = m.campaignFilter;
    const selectedNames = Array.isArray(state.prefs.campaignCompare) ? state.prefs.campaignCompare : [];
    const selectedCampaigns = selectedNames.map((name) => m.allCampaigns.find((r) => r.campaign_name === name)).filter(Boolean);
    const colorForStatus = (status) => /active|running|live/i.test(String(status)) ? PALETTE.rust : PALETTE.blue;

    const bubblePoints = filtered.map((r) => ({
      x: r.audience_reached ? (r.conversions / r.audience_reached) * 100 : 0,
      y: r.audience_reached,
      r: clamp(Math.sqrt(Math.max(1, r.conversions)) * 0.95, 6, 24),
      name: cleanCampaignName(r.campaign_name),
      color: colorForStatus(r.status),
      meta: `${r.status} · ${fmtInt(r.conversions)} conversions`
    }));
    const bubbleChart = bubblePoints.length
      ? chartBubble(nextChartId('camp-bubble'), { points: bubblePoints, ariaLabel: 'Reach versus conversion rate bubble chart', xLabel: 'Conversion rate', yLabel: 'Audience reached' })
      : chartEmpty('No campaigns match the current filters.', 'i-megaphone');

    const reachSorted = filtered.slice().sort((a, b) => b.audience_reached - a.audience_reached);
    const reachChart = reachSorted.length
      ? chartBar(nextChartId('camp-reach'), {
        labels: reachSorted.map((r) => cleanCampaignName(r.campaign_name)),
        datasets: [{
          label: 'Audience reached',
          data: reachSorted.map((r) => r.audience_reached),
          backgroundColor: reachSorted.map((r) => hexToRgba(colorForStatus(r.status), 0.78)),
          borderColor: reachSorted.map((r) => colorForStatus(r.status))
        }],
        ariaLabel: 'Campaign audience reached',
        horizontal: true,
        categoryFormatter: (label) => truncate(label, 20),
        tooltipLabel: (ctx) => {
          const r = reachSorted[ctx.dataIndex];
          return `${cleanCampaignName(r.campaign_name)}: ${fmtInt(r.audience_reached)} reached · ${r.status}`;
        },
        maxBarThickness: 22
      })
      : chartEmpty('No campaigns match the current filters.', 'i-megaphone');

    /* Timeline + platform-wise performance */
    const dated = filtered.filter((r) => validDateString(r.start_date) && validDateString(r.end_date));
    let timelineChart;
    if (!dated.length) {
      timelineChart = chartEmpty('Campaign start/end dates are not available in the current dataset.', 'i-calendar');
    } else {
      const minStart = dated.reduce((min, r) => r.start_date < min ? r.start_date : min, dated[0].start_date);
      const maxEnd = dated.reduce((max, r) => r.end_date > max ? r.end_date : max, dated[0].end_date);
      const timelineRows = dated.slice().sort((a, b) => a.start_date.localeCompare(b.start_date));
      const startDay = dayMs(minStart);
      const ranges = timelineRows.map((r) => [Math.round((dayMs(r.start_date) - startDay) / DAY_MS), Math.round((dayMs(r.end_date) - startDay) / DAY_MS)]);
      const maxOffset = Math.max(1, Math.round((dayMs(maxEnd) - startDay) / DAY_MS));
      timelineChart = chartFloatBar(nextChartId('camp-timeline'), {
        labels: timelineRows.map((r) => truncate(cleanCampaignName(r.campaign_name), 22)),
        ranges,
        colors: timelineRows.map((r) => hexToRgba(colorForStatus(r.status), 0.75)),
        ariaLabel: 'Campaign timeline',
        xMin: 0,
        xMax: maxOffset,
        tickFormatter: (offset) => formatDay(isoOfMs(startDay + Number(offset) * DAY_MS)),
        tooltipLabel: (ctx) => {
          const r = timelineRows[ctx.dataIndex];
          return `${formatDateLong(r.start_date)} → ${formatDateLong(r.end_date)}${r.end_date >= todayIso() ? ' · Active/ongoing' : ''}`;
        }
      });
    }

    const channelMap = new Map();
    filtered.forEach((r) => {
      const key = r.primary_channel || 'Unspecified';
      if (!channelMap.has(key)) channelMap.set(key, { channel: key, reach: 0, campaigns: 0 });
      const entry = channelMap.get(key);
      entry.reach += r.audience_reached;
      entry.campaigns += 1;
    });
    const channelTotals = [...channelMap.values()].sort((a, b) => b.reach - a.reach);
    const channelChart = channelTotals.length
      ? chartBar(nextChartId('camp-channel'), {
        labels: channelTotals.map((c) => c.channel),
        datasets: [{ label: 'Audience reached', data: channelTotals.map((c) => c.reach), backgroundColor: hexToRgba(PALETTE.blue, 0.75), borderColor: PALETTE.blue }],
        ariaLabel: 'Audience reached by campaign channel mix',
        horizontal: true,
        categoryFormatter: (label) => truncate(label, 20),
        tooltipLabel: (ctx) => {
          const c = channelTotals[ctx.dataIndex];
          return `${c.channel}: ${fmtInt(c.reach)} reached · ${c.campaigns} campaigns`;
        },
        maxBarThickness: 22
      })
      : chartEmpty('No channel breakdown available.', 'i-megaphone');

    const filterButtons = [
      { value: 'all', label: 'All' },
      { value: 'Active', label: 'Active' },
      { value: 'Completed', label: 'Completed' }
    ].map((f) => `<button type="button" class="${filter === f.value ? 'is-active' : ''}" data-pref="campaignFilter" data-value="${f.value}" aria-pressed="${filter === f.value}">${f.label}</button>`).join('');

    const platformOptionsHtml = m.platformOptions.map((p) => `<option value="${esc(p)}" ${m.selectedPlatform === p ? 'selected' : ''}>${esc(p === 'all' ? 'All platforms / channels' : p)}</option>`).join('');

    const sortButton = (key, label, numeric = false, className = '') => {
      const active = (state.prefs.campaignSortKey || 'audience_reached') === key;
      const dir = state.prefs.campaignSortDir === 'asc' ? 'asc' : 'desc';
      const arrow = active ? (dir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<button type="button" class="sort-btn ${active ? 'is-active' : ''} ${className}" data-action="sort-campaigns" data-campaign-sort="${key}" title="Sort by ${esc(label)}">${esc(label)}${arrow}</button>`;
    };

    const tableRows = filtered.map((r) => {
      const selected = selectedNames.includes(r.campaign_name);
      return `<tr data-campaign-row="${esc(r.campaign_name)}" class="${selected ? 'is-compared' : ''}">
        <td class="strong"><span class="campaign-name-cell">${esc(cleanCampaignName(r.campaign_name))}</span></td>
        <td>${campaignMetricCell(r.start_date, (v) => esc(formatDay(v)), 'Not available')}</td>
        <td>${campaignMetricCell(r.end_date, (v) => esc(formatDay(v)), 'Not available')}</td>
        <td>${esc(r.primary_channel)}</td>
        <td class="num">${esc(fmtInt(r.audience_reached))}</td>
        <td class="num">${campaignMetricCell(r.website_sessions, (v) => esc(fmtInt(v)), 'Not available')}</td>
        <td class="num">${campaignMetricCell(r.email_open_rate_pct, (v) => `${Number(v).toFixed(1)}%`, 'Not available')}</td>
        <td class="num">${campaignMetricCell(r.video_views, (v) => esc(fmtInt(v)), 'Not available')}</td>
        <td class="num">${campaignMetricCell(r.aggregate_donations_inr, (v) => `<span title="${esc(formatInr(v))}">${esc(formatInrShort(v))}</span>`, 'Not attributed')}</td>
        <td>${campaignStatusPill(r.status)}</td>
        <td class="compare-cell"><input type="checkbox" class="compare-check" data-compare-campaign="${esc(r.campaign_name)}" ${selected ? 'checked' : ''} aria-label="Compare ${esc(r.campaign_name)}"></td>
        <td><button type="button" class="btn btn-ghost btn-sm" data-action="open-campaign" data-campaign="${esc(r.campaign_name)}">${icon('i-arrow')}Details</button></td>
      </tr>`;
    }).join('');

    const comparePanel = selectedCampaigns.length
      ? `<div class="compare-panel" id="campaign-compare">
          <div class="compare-head">
            <div><h3>Compare campaigns</h3><p>${selectedCampaigns.length} selected · side-by-side metrics · no ROI is calculated.</p></div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="clear-compare">${icon('i-close')}Clear comparison</button>
          </div>
          <div class="table-wrap">
            <table class="data-table compare-table">
              <thead><tr><th scope="col">Metric</th>${selectedCampaigns.map((r) => `<th scope="col">${esc(cleanCampaignName(r.campaign_name))}</th>`).join('')}</tr></thead>
              <tbody>
                <tr><td class="strong">Channel</td>${selectedCampaigns.map((r) => `<td>${esc(r.primary_channel)}</td>`).join('')}</tr>
                <tr><td class="strong">Start date</td>${selectedCampaigns.map((r) => `<td>${campaignMetricCell(r.start_date, (v) => esc(formatDateLong(v)), 'Not available')}</td>`).join('')}</tr>
                <tr><td class="strong">End date</td>${selectedCampaigns.map((r) => `<td>${campaignMetricCell(r.end_date, (v) => esc(formatDateLong(v)), 'Not available')}</td>`).join('')}</tr>
                <tr><td class="strong">Status</td>${selectedCampaigns.map((r) => `<td>${campaignStatusPill(r.status)}</td>`).join('')}</tr>
                <tr><td class="strong">Reach</td>${selectedCampaigns.map((r) => `<td class="num">${esc(fmtInt(r.audience_reached))}</td>`).join('')}</tr>
                <tr><td class="strong">Engagements</td>${selectedCampaigns.map((r) => `<td class="num">${esc(fmtInt(r.engagements))}</td>`).join('')}</tr>
                <tr><td class="strong">Conversions</td>${selectedCampaigns.map((r) => `<td class="num">${esc(fmtInt(r.conversions))}</td>`).join('')}</tr>
                <tr><td class="strong">Website sessions</td>${selectedCampaigns.map((r) => `<td class="num">${campaignMetricCell(r.website_sessions, (v) => esc(fmtInt(v)), 'Not available')}</td>`).join('')}</tr>
                <tr><td class="strong">Email open rate</td>${selectedCampaigns.map((r) => `<td class="num">${campaignMetricCell(r.email_open_rate_pct, (v) => `${Number(v).toFixed(1)}%`, 'Not available')}</td>`).join('')}</tr>
                <tr><td class="strong">Video views</td>${selectedCampaigns.map((r) => `<td class="num">${campaignMetricCell(r.video_views, (v) => esc(fmtInt(v)), 'Not available')}</td>`).join('')}</tr>
                <tr><td class="strong">Aggregate donations</td>${selectedCampaigns.map((r) => `<td class="num">${campaignMetricCell(r.aggregate_donations_inr, (v) => esc(formatInr(v)), 'Not attributed')}</td>`).join('')}</tr>
              </tbody>
            </table>
          </div>
          <p class="compare-note">${icon('i-shield')}Comparison is descriptive only. No ROI, cost-per-conversion or return figure is calculated because reliable campaign cost and conversion-value data are not present.</p>
        </div>`
      : `<div class="compare-hint" id="campaign-compare">${icon('i-grid')}<span>Select 2–3 campaigns with the compare checkboxes to see a side-by-side comparison and chart-ready totals. <button type="button" class="text-btn" data-action="compare-top">Compare top 2 by reach</button></span></div>`;

    return `${pageHead('Campaign Performance', 'Campaign Performance',
      'A unified sample view of campaign timelines, reach, traffic, email, video and aggregate donations across channels.',
      `${sampleLink('campaigns', 'Campaign sample')}${uploadBtn('campaigns', 'Upload campaigns', true)}`)}

      ${periodNote(m, ['campaigns'])}
      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'Audience reached', value: fmtInt(m.campaignReach), footHtml: `<span class="kpi-compare">${compareFoot(m.campaignReach, prevMetric(prev, (p) => p.campaignReach, (p) => p.allCampaigns.length > 0), { compare, kind: 'pct' })}</span>`, metaHtml: kpiMeta('Campaign tracker', m.period.label), iconName: 'i-megaphone', tone: 'accent' })}
        ${kpiCard({ label: 'Attributed donations (aggregate)', value: m.campaignHasDonations ? formatInrShort(m.campaignDonationsTotal) : '—', footHtml: m.campaignHasDonations ? foot('synthetic attribution', `${filtered.length} campaigns shown`) : foot('not present in dataset', 'no attribution invented'), metaHtml: kpiMeta('Campaign tracker', m.period.label), iconName: 'i-heart', tone: 'blue' })}
        ${kpiCard({ label: 'Website sessions', value: m.campaignHasWebsite ? fmtInt(m.campaignWebsiteSessionsTotal) : '—', footHtml: m.campaignHasWebsite ? foot('attributed to campaigns', `${filtered.length} campaigns shown`) : foot('not present in dataset', 'no attribution invented'), metaHtml: kpiMeta('Campaign tracker', m.period.label), iconName: 'i-globe', tone: 'ochre' })}
        ${kpiCard({ label: 'Active campaigns', value: fmtInt(m.activeCampaigns), footHtml: foot(`${m.completedCampaigns} completed`, `of ${m.allCampaigns.length} in period`), metaHtml: kpiMeta('Campaign tracker', m.period.label), iconName: 'i-grid', tone: 'plum' })}
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Reach vs conversion rate</h3><p class="card-sub">Bubble size = conversions · filtered campaigns · ${esc(m.period.label)}</p></div>
            <div class="card-tools"><div class="seg-control" role="group" aria-label="Campaign status filter">${filterButtons}</div></div>
          </div>
          <div class="chart-frame tall">${bubbleChart}</div>
          <div class="chart-legend">
            <span><i class="legend-key" style="background:var(--accent)"></i>Active</span>
            <span><i class="legend-key" style="background:var(--blue)"></i>Completed</span>
            <span>${filtered.length} of ${m.allCampaigns.length} campaigns in period shown</span>
          </div>
        </article>

        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Audience reached</h3><p class="card-sub">Filtered campaigns · ranked by reach</p></div>
            <span class="source-badge sample">${esc(sourceLabelFor('campaigns'))}</span>
          </div>
          ${frame(reachChart, 'tall')}
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Campaign timeline</h3><p class="card-sub">Start and end dates for filtered campaigns · ${dated.length} dated rows</p></div>
            <span class="soft-label">${esc(m.period.label)}</span>
          </div>
          ${frame(timelineChart, 'medium')}
          <div class="chart-legend"><span>Bars span each campaign's start-to-end window. Axis ticks mark calendar dates derived from the dataset.</span></div>
        </article>
        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Platform-wise performance</h3><p class="card-sub">Audience reached grouped by campaign channel mix</p></div>
          </div>
          ${frame(channelChart, 'medium')}
          <div class="chart-legend"><span>Grouped by each campaign's primary channel label; mixed channels are not double-counted.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Campaign table</h3><p class="card-sub">${filter === 'all' ? 'All statuses' : `${filter} campaigns`} · ${filtered.length} rows shown · search, filter, sort, inspect or compare</p></div>
            <div class="card-tools">${sampleLinkSmall('campaigns')}${uploadBtnSmall('campaigns', 'Upload')}</div>
          </div>
          <div class="campaign-controls">
            <div class="field-inline">
              <label for="campaign-search">Search campaigns</label>
              <input id="campaign-search" type="search" placeholder="Name or channel" value="${esc(state.prefs.campaignSearch || '')}" autocomplete="off">
            </div>
            <div class="field-inline">
              <label for="campaign-platform">Platform / channel</label>
              <select id="campaign-platform">${platformOptionsHtml}</select>
            </div>
            <div class="campaign-control-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-action="clear-campaign-filters">${icon('i-close')}Clear filters</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="compare-top">${icon('i-grid')}Compare top 2</button>
            </div>
          </div>
          ${comparePanel}
          <div class="table-wrap campaign-table-wrap">
            <table class="data-table campaign-table">
              <thead><tr>
                <th scope="col">${sortButton('campaign_name', 'Campaign')}</th>
                <th scope="col">${sortButton('start_date', 'Start date')}</th>
                <th scope="col">${sortButton('end_date', 'End date')}</th>
                <th scope="col">${sortButton('primary_channel', 'Platform / channel')}</th>
                <th scope="col" class="num">${sortButton('audience_reached', 'Reach', true)}</th>
                <th scope="col" class="num">${sortButton('website_sessions', 'Website sessions', true)}</th>
                <th scope="col" class="num">${sortButton('email_open_rate_pct', 'Email open rate', true)}</th>
                <th scope="col" class="num">${sortButton('video_views', 'Video views', true)}</th>
                <th scope="col" class="num">${sortButton('aggregate_donations_inr', 'Aggregate donations', true)}</th>
                <th scope="col">${sortButton('status', 'Status')}</th>
                <th scope="col">Compare</th>
                <th scope="col">Details</th>
              </tr></thead>
              <tbody>${tableRows || `<tr><td colspan="12">No campaigns match the current search, platform or status filters in ${esc(m.period.label)}. <button type="button" class="text-btn" data-action="clear-campaign-filters">Clear filters</button></td></tr>`}</tbody>
            </table>
          </div>
          <div class="table-foot">
            <span>${icon('i-shield')}Attributed values exist only where the campaign CSV/sample supplies them. No ROI is calculated without reliable campaign cost and conversion data.</span>
            <span>${m.campaignHasEmailRate ? `Mean campaign email open rate: ${m.campaignAvgEmailOpen.toFixed(1)}%` : 'Email open rate unavailable'}</span>
          </div>
        </article>
      </div>
      ${pageFootNote('Campaign rows carry the label SIMULATED SAMPLE and are illustrative aggregate values; they are not reconciled to live platforms or donations. This is a unified prototype view, not live attribution and not donor-level data. No ROI is calculated.')}`;
  }

  /* ---------- Reports ---------- */
  const REPORT_CSS = `
    body{margin:0;background:#fff;color:#1c1916;font-family:"Segoe UI","Helvetica Neue",Arial,sans-serif;font-size:12px;line-height:1.55}
    .report-doc{max-width:780px;margin:0 auto;padding:34px 30px;color:#1c1916}
    .report-doc *{box-sizing:border-box}
    .report-banner{padding:8px 10px;margin-bottom:14px;border:1px solid #b53a1f;background:#fdf1ec;color:#8a2a14;font-size:10px;font-weight:700;letter-spacing:.08em;text-align:center;text-transform:uppercase}
    .report-doc-head{display:flex;justify-content:space-between;gap:18px;padding-bottom:14px;margin-bottom:14px;border-bottom:2px solid #1c1916}
    .eyebrow{margin:0 0 4px;font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#b53a1f;font-family:"Segoe UI",Arial,sans-serif}
    .report-doc-head h2{margin:0 0 5px;font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-size:27px;line-height:1.12;font-weight:500;letter-spacing:-.02em}
    .report-doc-head p{margin:0;font-size:10.5px;color:#6d6457}
    .report-meta{flex:none;text-align:right;font-size:9.5px;color:#6d6457;line-height:1.6}
    .report-meta strong{display:block;color:#1c1916;font-size:10.5px}
    .report-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:16px}
    .report-kpi{padding:9px 10px;border:1px solid #d7c9b2;border-radius:2px;background:#f6f0e4}
    .report-kpi span{display:block;font-size:8px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6d6457}
    .report-kpi strong{display:block;margin-top:2px;font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:17px;font-weight:500;line-height:1.15;overflow-wrap:anywhere}
    .report-kpi small{display:block;margin-top:2px;font-size:8px;color:#6d6457}
    .report-section{margin-bottom:14px;break-inside:avoid}
    .report-section h3{margin:0 0 5px;padding-bottom:4px;border-bottom:1px solid #d7c9b2;font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:15px;font-weight:600}
    .report-section p{margin:0 0 6px;font-size:10.5px;line-height:1.6;color:#403931}
    .report-section ul{margin:0;padding-left:17px;font-size:10.5px;line-height:1.65;color:#403931}
    .report-section li{margin-bottom:3px}
    .report-section table{width:100%;border-collapse:collapse;font-size:10px;margin-top:4px}
    .report-section th{text-align:left;padding:5px 6px;border-bottom:1px solid #d7c9b2;font-size:8px;text-transform:uppercase;letter-spacing:.06em;color:#6d6457}
    .report-section td{padding:5px 6px;border-bottom:1px solid #e6dcc9}
    .report-section td.num,.report-section th.num{text-align:right}
    .report-note{margin-top:6px;font-size:9.5px;color:#6d6457}
    .report-doc-foot{margin-top:16px;padding-top:10px;border-top:1px solid #d7c9b2;font-size:9px;line-height:1.55;color:#6d6457}
    @media print{@page{margin:16mm}.report-doc{padding:0;max-width:none}}
  `;

  const reportKpi = (label, value, meta = '') => `<div class="report-kpi"><span>${esc(label)}</span><strong>${esc(value)}</strong>${meta ? `<small>${esc(meta)}</small>` : ''}</div>`;
  const mdTable = (headers, rows) => `| ${headers.join(' | ')} |\n| ${headers.map(() => '---').join(' | ')} |\n${rows.map((r) => `| ${r.map((cell) => String(cell).replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ')} |`).join('\n')}`;
  const csvCell = (value) => {
    const str = String(value ?? '');
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  function buildRangeSpec(start, end, presetLabel, compare = false) {
    const days = daysInclusive(start, end);
    const prevEnd = addDays(start, -1);
    const prevStart = addDays(prevEnd, -(days - 1));
    const sDate = parseDate(start);
    const eDate = parseDate(end);
    const lastDayOfMonth = new Date(Date.UTC(sDate.getUTCFullYear(), sDate.getUTCMonth() + 1, 0)).getUTCDate();
    const isFullMonth = sDate.getUTCDate() === 1 && eDate.getUTCDate() === lastDayOfMonth && sDate.getUTCMonth() === eDate.getUTCMonth() && sDate.getUTCFullYear() === eDate.getUTCFullYear();
    const fullMonthLabel = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(sDate);
    return {
      preset: 'report',
      presetLabel,
      start,
      end,
      days,
      compare: Boolean(compare),
      prevStart,
      prevEnd,
      prevLabel: formatLongRange(prevStart, prevEnd),
      label: isFullMonth ? fullMonthLabel : formatLongRange(start, end),
      isFullMonth
    };
  }

  function reportPeriodSpec() {
    const choice = state.prefs.reportPeriod || 'current';
    if (choice === 'current') return getPeriodSpec();
    if (choice === 'custom') {
      const s = state.prefs.reportStart || state.prefs.customStart || '2026-11-01';
      const e = state.prefs.reportEnd || state.prefs.customEnd || '2026-11-30';
      if (validDateString(s) && validDateString(e) && s <= e) {
        return buildRangeSpec(s, e, 'Custom date range', false);
      }
      return getPeriodSpec('all');
    }
    return getPeriodSpec(choice);
  }

  function reportSectionTitle(id) {
    const found = REPORT_SECTIONS.find((s) => s.id === id);
    return found ? found.label : id;
  }

  function buildReport(options = {}) {
    const periodSpec = options.periodSpec || reportPeriodSpec();
    const m = computeMetrics(periodSpec);
    const typeObj = REPORT_TYPES.find((t) => t.id === (options.reportType || state.prefs.reportType)) || REPORT_TYPES[0];
    const title = String(options.title || state.prefs.reportTitle || 'CWS Communications Performance Brief').trim() || 'CWS Communications Performance Brief';
    const sections = Array.isArray(options.sectionIds) ? options.sectionIds.filter((id) => REPORT_SECTIONS.some((s) => s.id === id)) : state.prefs.reportSections;
    const generatedAt = new Date().toISOString();
    const generatedLabel = formatTimestamp(generatedAt);
    const periodLabel = periodSpec.label;
    const banner = transparencyLabel();
    const mPrev = m.previous;
    const kpis = [
      ['Website sessions', fmtInt(m.totalSessions), 'GA4 · ' + sourceLabelFor('website')],
      ['Organic search clicks', fmtInt(m.searchClicks), 'Search Console · ' + sourceLabelFor('search')],
      ['Instagram reach', m.socialHasReach ? fmtInt(m.socialReachInstagram) : 'Unavailable', 'Instagram · ' + sourceLabelFor('social')],
      ['YouTube video views', fmtInt(m.ytViews), 'YouTube · ' + sourceLabelFor('youtube')],
      ['Email open rate', `${fmt2(m.weightedOpenRate)}%`, 'Flodesk weighted · ' + sourceLabelFor('email')],
      ['Total donations', formatInrShort(m.fundTotal), 'Razorpay aggregate · ' + sourceLabelFor('fundraising')],
      ['Successful donations', fmtInt(m.fundTransactions), 'Razorpay aggregate · ' + sourceLabelFor('fundraising')],
      ['Campaign reach', fmtInt(m.campaignReach), 'Campaign sample · ' + sourceLabelFor('campaigns')]
    ];
    let html = '';
    let md = '';

    html += `<div class="report-banner">${esc(banner)}</div>`;
    html += `<div class="report-doc-head">
      <div><p class="eyebrow">CWS Communications Analytics · ${esc(typeObj.label)}</p><h2>${esc(title)}</h2><p>Reporting period: ${esc(periodLabel)} · ${sections.length} sections selected</p></div>
      <div class="report-meta"><strong>Generated locally</strong>${esc(generatedLabel)}<br>${esc(sourceLabelFor('website'))}/${esc(sourceLabelFor('campaigns'))} workspace · v2</div>
    </div>`;
    html += `<div class="report-kpis">${kpis.map(([l, v, meta]) => reportKpi(l, v, meta)).join('')}</div>`;
    md += `# ${title}\n\n**Transparency label:** ${banner}  \n**Report type:** ${typeObj.label}  \n**Reporting period:** ${periodLabel}  \n**Generated:** ${generatedLabel}  \n**Workspace:** CWS Communications Analytics · local prototype · labelled sample/imported data\n\n`;
    md += mdTable(['Metric', 'Value', 'Source'], kpis.map(([l, v, meta]) => [l, v, meta])) + '\n\n';

    const blocks = [];
    const sectionHas = (id) => sections.includes(id);

    if (sectionHas('summary')) {
      const high = [
        `Website sessions totalled ${fmtInt(m.totalSessions)} across ${m.web.length} reporting days in ${periodLabel}.`,
        `Organic search recorded ${fmtInt(m.searchClicks)} clicks from ${fmtInt(m.searchImpressions)} impressions (${m.searchCtr.toFixed(2)}% CTR).`,
        `Instagram reach was ${m.socialHasReach ? fmtInt(m.socialReachInstagram) : 'unavailable in the current dataset'}; social channels recorded ${fmtInt(m.socialImpressions)} impressions and ${fmtInt(m.socialEngagements)} engagements.`,
        `YouTube videos recorded ${fmtInt(m.ytViews)} views, ${fmtInt(m.ytWatchHours)} watch hours and ${fmtInt(m.ytSubs)} subscribers gained.`,
        `Weighted email open rate is ${fmt2(m.weightedOpenRate)}% across ${m.emailRows.length} campaigns, compared with a simple average of ${fmt2(m.simpleOpenRate)}% (${m.openRateGap >= 0 ? '+' : ''}${fmt2(m.openRateGap)} pp).`,
        `Aggregate fundraising totals ${formatInr(m.fundTotal)} across ${fmtInt(m.fundTransactions)} successful donations (average gift ${formatInr(m.fundAvgGift)}).`,
        `Campaign tracker rows cover ${m.allCampaigns.length} campaigns with ${fmtInt(m.campaignReach)} audience reached; ${m.activeCampaigns} are marked active.`
      ];
      const sectionHtml = `<div class="report-section"><h3>Executive summary</h3>
        <p>This ${esc(typeObj.label.toLowerCase())} covers ${esc(periodLabel)} for CWS communications. Every dataset is labelled by origin and current transparency status: <strong>${esc(banner)}</strong>.</p>
        <ul>${high.map((line) => `<li>${esc(line)}</li>`).join('')}</ul></div>`;
      const sectionMd = `## Executive summary\n\nThis ${typeObj.label.toLowerCase()} covers ${periodLabel} for CWS communications. Current transparency status: **${banner}**.\n\n${high.map((line) => `- ${line}`).join('\n')}\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('website')) {
      const topQueries = m.searchQueries.slice(0, 5);
      const qTableHtml = topQueries.length
        ? `<table><thead><tr><th>Query</th><th class="num">Impressions</th><th class="num">Clicks</th><th class="num">CTR</th><th class="num">Avg pos.</th></tr></thead><tbody>${topQueries.map((r) => `<tr><td>${esc(r.query)}</td><td class="num">${fmtInt(r.impressions)}</td><td class="num">${fmtInt(r.clicks)}</td><td class="num">${r.ctr.toFixed(2)}%</td><td class="num">${r.avgPosition.toFixed(1)}</td></tr>`).join('')}</tbody></table>`
        : '<p class="report-note">No search query rows are available for this period.</p>';
      const peakText = m.web.length ? `Daily website sessions reached a peak of ${fmtInt(m.peak.sessions)} on ${formatDateLong(m.peak.reporting_date)} and a low of ${fmtInt(m.low.sessions)} on ${formatDateLong(m.low.reporting_date)}. The weekday average was ${fmt1(m.weekdayAvg)} sessions versus ${fmt1(m.weekendAvg)} at weekends.` : 'No website session rows are available for this period.';
      const sectionHtml = `<div class="report-section"><h3>Website &amp; search</h3>
        <p>${esc(peakText)}</p>
        <p>Search rows total ${fmtInt(m.searchImpressions)} impressions and ${fmtInt(m.searchClicks)} clicks (${m.searchCtr.toFixed(2)}% CTR; mean position ${m.searchAvgPosition.toFixed(1)}). Top query by clicks: ${esc(m.topQuery?.query || '—')}. Traffic sources and landing-page rows are not present in the active dataset and are shown as unavailable rather than estimated.</p>
        ${qTableHtml}
        <p class="report-note">Source: ${esc(sourceLabelFor('website'))} website rows (${esc(state.datasets.website.label)}) and ${esc(sourceLabelFor('search'))} search rows (${esc(state.datasets.search.label)}). GA4 and Search Console live access remains not connected.</p></div>`;
      const sectionMd = `## Website & search\n\n${peakText}\n\nSearch rows total ${fmtInt(m.searchImpressions)} impressions and ${fmtInt(m.searchClicks)} clicks (${m.searchCtr.toFixed(2)}% CTR; mean position ${m.searchAvgPosition.toFixed(1)}). Top query by clicks: ${m.topQuery?.query || '—'}. Traffic sources and landing pages are unavailable in the active dataset.\n\n${topQueries.length ? mdTable(['Query', 'Impressions', 'Clicks', 'CTR', 'Avg pos.'], topQueries.map((r) => [r.query, fmtInt(r.impressions), fmtInt(r.clicks), `${r.ctr.toFixed(2)}%`, r.avgPosition.toFixed(1)])) : 'No search query rows available.'}\n\nSource: ${sourceLabelFor('website')} website rows and ${sourceLabelFor('search')} search rows. Live platform access remains pending.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('social')) {
      const channelLines = m.socialChannels.map((ch) => `${ch.channel}: ${fmtInt(ch.impressions)} impressions, ${ch.hasReach ? `${fmtInt(ch.reach)} reach` : 'reach unavailable'}, ${fmtInt(ch.engagements)} engagements (+${fmtInt(ch.followers)} followers).`);
      const sectionHtml = `<div class="report-section"><h3>Social media</h3>
        <p>Across ${m.socialWeeks.length} sample weeks, social channels recorded ${fmtInt(m.socialImpressions)} impressions, ${m.socialHasReach ? `${fmtInt(m.socialReachInstagram)} Instagram reach, ` : 'Instagram reach unavailable, '}${fmtInt(m.socialEngagements)} engagements (${m.socialRate.toFixed(1)}%) and ${fmtInt(m.socialFollowers)} net followers gained. Post-wise rows are not present in the active dataset.</p>
        <ul>${channelLines.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
        <p class="report-note">Source: ${esc(sourceLabelFor('social'))} social rows (${esc(state.datasets.social.label)}). LinkedIn remains a future integration until access and API requirements are verified.</p></div>`;
      const sectionMd = `## Social media\n\nAcross ${m.socialWeeks.length} sample weeks, social channels recorded ${fmtInt(m.socialImpressions)} impressions, ${m.socialHasReach ? `${fmtInt(m.socialReachInstagram)} Instagram reach, ` : 'Instagram reach unavailable, '}${fmtInt(m.socialEngagements)} engagements (${m.socialRate.toFixed(1)}%) and ${fmtInt(m.socialFollowers)} net followers gained. Post-wise rows are unavailable in the active dataset.\n\n${channelLines.map((line) => `- ${line}`).join('\n')}\n\nSource: ${sourceLabelFor('social')} social rows. LinkedIn remains a future integration until access and API requirements are verified. Live platform access remains pending.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('youtube')) {
      const topVideos = m.ytSorted.slice(0, 5);
      const sectionHtml = `<div class="report-section"><h3>YouTube</h3>
        <p>YouTube sample rows total ${fmtInt(m.ytViews)} views, ${fmtInt(m.ytWatchHours)} watch hours and ${fmtInt(m.ytSubs)} subscribers gained across ${m.ytRows.length} videos. Mean view duration is ${esc(formatDuration(m.ytAvgDuration))}. Views over time reflect publish-date rows; daily view history is not provided.</p>
        <ul>${topVideos.map((v) => `<li>${esc(v.video_title)} — ${fmtInt(v.views)} views, ${fmtInt(v.watch_hours)} watch hours, ${formatDuration(v.avg_view_duration_sec)} avg duration, +${fmtInt(v.subscribers_gained)} subscribers.</li>`).join('')}</ul>
        <p class="report-note">Source: ${esc(sourceLabelFor('youtube'))} YouTube rows (${esc(state.datasets.youtube.label)}).</p></div>`;
      const sectionMd = `## YouTube\n\nYouTube sample rows total ${fmtInt(m.ytViews)} views, ${fmtInt(m.ytWatchHours)} watch hours and ${fmtInt(m.ytSubs)} subscribers gained across ${m.ytRows.length} videos. Mean view duration is ${formatDuration(m.ytAvgDuration)}. Daily view history is not provided.\n\n${topVideos.map((v) => `- ${v.video_title} — ${fmtInt(v.views)} views, ${fmtInt(v.watch_hours)} watch hours, +${fmtInt(v.subscribers_gained)} subscribers.`).join('\n')}\n\nSource: ${sourceLabelFor('youtube')} YouTube rows. Live platform access remains pending.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('email')) {
      const emailTableRows = m.emailRows.map((r) => [cleanCampaignName(r.campaign_name), r.send_date || '—', fmtInt(r.emails_delivered), fmtInt(r.unique_opens), `${r.reported_open_rate_pct.toFixed(1)}%`, 'Unavailable']);
      const sectionHtml = `<div class="report-section"><h3>Email</h3>
        <p>Across ${m.emailRows.length} labelled campaigns, ${fmtInt(m.emailOpens)} unique opens were recorded from ${fmtInt(m.emailDelivered)} delivered emails. The weighted open rate is ${fmt2(m.weightedOpenRate)}%; the simple campaign average is ${fmt2(m.simpleOpenRate)}% (difference ${m.openRateGap >= 0 ? '+' : ''}${fmt2(m.openRateGap)} pp). Click rate is unavailable because unique clicks are not supplied in the email dataset.</p>
        <table><thead><tr><th>Campaign</th><th>Send date</th><th class="num">Delivered</th><th class="num">Unique opens</th><th class="num">Reported rate</th><th>Click rate</th></tr></thead><tbody>${emailTableRows.map((r) => `<tr>${r.map((cell, i) => `<td${i >= 2 && i <= 4 ? ' class="num"' : ''}>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="report-note">Source: ${esc(sourceLabelFor('email'))} email rows (${esc(state.datasets.email.label)}). No subscriber personal data is present.</p></div>`;
      const sectionMd = `## Email\n\nAcross ${m.emailRows.length} labelled campaigns, ${fmtInt(m.emailOpens)} unique opens were recorded from ${fmtInt(m.emailDelivered)} delivered emails. The weighted open rate is ${fmt2(m.weightedOpenRate)}%; the simple campaign average is ${fmt2(m.simpleOpenRate)}% (difference ${m.openRateGap >= 0 ? '+' : ''}${fmt2(m.openRateGap)} pp). Click rate is unavailable.\n\n${mdTable(['Campaign', 'Send date', 'Delivered', 'Unique opens', 'Reported rate', 'Click rate'], emailTableRows)}\n\nSource: ${sourceLabelFor('email')} email rows. Live platform access remains pending.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('fundraising')) {
      const channelRows = m.fundChannels.map((ch) => [ch.channel, fmtInt(ch.transactions), formatInr(ch.amount), m.fundTotal ? `${((ch.amount / m.fundTotal) * 100).toFixed(1)}%` : '0.0%']);
      const sectionHtml = `<div class="report-section"><h3>Fundraising</h3>
        <p>Aggregate fundraising totals ${formatInr(m.fundTotal)} across ${fmtInt(m.fundTransactions)} successful donations, with an average gift of ${formatInr(m.fundAvgGift)}. ${m.topFundChannel ? `${esc(m.topFundChannel.channel)} is the largest channel at ${((m.topFundChannel.amount / (m.fundTotal || 1)) * 100).toFixed(1)}% of the amount raised.` : ''} Campaign-wise attribution is unavailable in aggregate rows and is not estimated; only aggregate totals are reported.</p>
        <table><thead><tr><th>Channel</th><th class="num">Successful donations</th><th class="num">Amount</th><th class="num">Share</th></tr></thead><tbody>${channelRows.map((r) => `<tr><td>${esc(r[0])}</td><td class="num">${esc(r[1])}</td><td class="num">${esc(r[2])}</td><td class="num">${esc(r[3])}</td></tr>`).join('')}</tbody></table>
        <p class="report-note">Source: ${esc(sourceLabelFor('fundraising'))} aggregate rows (${esc(state.datasets.fundraising.label)}). No donor names, email addresses, phone numbers or payment identifiers are included.</p></div>`;
      const sectionMd = `## Fundraising\n\nAggregate fundraising totals ${formatInr(m.fundTotal)} across ${fmtInt(m.fundTransactions)} successful donations, with an average gift of ${formatInr(m.fundAvgGift)}.${m.topFundChannel ? ` ${m.topFundChannel.channel} is the largest channel at ${((m.topFundChannel.amount / (m.fundTotal || 1)) * 100).toFixed(1)}% of the amount raised.` : ''} Campaign-wise attribution is unavailable in aggregate rows.\n\n${mdTable(['Channel', 'Successful donations', 'Amount', 'Share'], channelRows)}\n\nAggregate-only rows; no donor personal data is included. Live platform access remains pending.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('campaigns')) {
      const campaignRows = m.allCampaigns.map((r) => [
        cleanCampaignName(r.campaign_name),
        r.start_date || 'Not available',
        r.end_date || 'Not available',
        r.primary_channel,
        fmtInt(r.audience_reached),
        r.website_sessions !== null && r.website_sessions !== undefined ? fmtInt(r.website_sessions) : 'Not available',
        r.email_open_rate_pct !== null && r.email_open_rate_pct !== undefined ? `${Number(r.email_open_rate_pct).toFixed(1)}%` : 'Not available',
        r.video_views !== null && r.video_views !== undefined ? fmtInt(r.video_views) : 'Not available',
        r.aggregate_donations_inr !== null && r.aggregate_donations_inr !== undefined ? formatInr(r.aggregate_donations_inr) : 'Not attributed',
        r.status
      ]);
      const campaignHeads = ['Campaign', 'Start', 'End', 'Channel', 'Reach', 'Website sessions', 'Email open rate', 'Video views', 'Aggregate donations', 'Status'];
      const numCols = [4, 5, 6, 7, 8];
      const sectionHtml = `<div class="report-section"><h3>Campaign performance</h3>
        <p>The unified campaign sample covers ${m.allCampaigns.length} campaigns with ${fmtInt(m.campaignReach)} audience reached, ${fmtInt(m.campaignEngagements)} engagements and ${fmtInt(m.campaignConversions)} conversions. ${m.activeCampaigns} campaigns are marked active. ${m.campaignHasDonations ? `Aggregate attributed donations in the sample total ${formatInr(m.campaignDonationsTotal)}.` : 'Campaign-attributed donations are not present in the current dataset and are not estimated.'} No ROI or cost-per-outcome is calculated because reliable campaign cost data are not present.</p>
        <table><thead><tr>${campaignHeads.map((h, i) => `<th${numCols.includes(i) ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${campaignRows.map((r) => `<tr>${r.map((cell, i) => `<td${numCols.includes(i) ? ' class="num"' : ''}>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="report-note">Source: ${esc(sourceLabelFor('campaigns'))} campaign rows (${esc(state.datasets.campaigns.label)}). Values are illustrative sample aggregates, not live attribution.</p></div>`;
      const sectionMd = `## Campaign performance\n\nThe unified campaign sample covers ${m.allCampaigns.length} campaigns with ${fmtInt(m.campaignReach)} audience reached, ${fmtInt(m.campaignEngagements)} engagements and ${fmtInt(m.campaignConversions)} conversions. ${m.activeCampaigns} campaigns are marked active. No ROI is calculated.\n\n${mdTable(campaignHeads, campaignRows)}\n\nSource: ${sourceLabelFor('campaigns')} campaign rows. Live platform access remains pending.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    if (sectionHas('provenance')) {
      const datasetLines = DATASET_ORDER.map((key) => {
        const entry = state.datasets[key];
        const meta = SOURCE_META[key];
        const sourceText = entry.source === 'upload' ? `uploaded ${formatTimestamp(entry.uploadedAt)}` : 'bundled sample pack';
        const periodText = datasetPeriodSummary(key).label;
        const status = sourceLabelFor(key);
        return `${DATASETS[key].name}: ${entry.filename} · ${entry.rows.length} rows · ${entry.label} · ${status} · ${periodText} · ${sourceText} · connection ${meta.connectionType}: ${meta.apiStatus}`;
      });
      const sectionHtml = `<div class="report-section"><h3>Data provenance</h3>
        <p><strong>Transparency:</strong> ${esc(banner)}. Active datasets in this report:</p>
        <ul>${datasetLines.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
        <p>All datasets are aggregate-only labelled samples or validated manual CSV imports stored in this browser only; no file is sent to a server. Live GA4, Search Console, Instagram, YouTube, Flodesk, Razorpay and campaign API connections remain pending and are shown as not connected. No donor personal data or subscriber-level records are included.</p>
        <p class="report-note">Generated ${esc(generatedLabel)} for ${esc(typeObj.label)} · ${esc(periodLabel)}.</p></div>`;
      const sectionMd = `## Data provenance\n\n**Transparency:** ${banner}\n\nActive datasets in this report:\n\n${datasetLines.map((line) => `- ${line}`).join('\n')}\n\nAll datasets are aggregate-only samples or validated manual CSV imports stored in this browser only. Live platform access remains pending. No credentials, donor personal data or subscriber-level records are included.\n\n`;
      blocks.push([sectionHtml, sectionMd]);
    }

    blocks.forEach(([sectionHtml, sectionMd]) => {
      html += sectionHtml;
      md += sectionMd;
    });

    const footer = `Generated ${generatedLabel} in the local CWS Communications Analytics prototype for ${periodLabel}. ${banner}. Live platform access remains pending. No credentials, donor personal data or subscriber-level records are included.`;
    html += `<div class="report-doc-foot">${esc(footer)}</div>`;
    md += `---\n${footer}\n`;

    return {
      id: `r${Date.now()}`,
      title,
      reportType: typeObj.id,
      reportTypeLabel: typeObj.label,
      period: periodLabel,
      periodStart: periodSpec.start,
      periodEnd: periodSpec.end,
      generatedAt,
      sectionIds: sections,
      html,
      markdown: md
    };
  }

  function standaloneReportHtml(report) {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(report.title)}</title><style>${REPORT_CSS}</style></head><body><article class="report-doc">${report.html}</article></body></html>`;
  }

  function getActiveReport() {
    if (state.ui.currentReport && state.ui.currentReport.html) return state.ui.currentReport;
    return buildReport({ title: state.prefs.reportTitle, sectionIds: state.prefs.reportSections, periodSpec: reportPeriodSpec() });
  }

  function reportCsv(report) {
    const periodSpec = {
      preset: 'report',
      start: report.periodStart || getPeriodSpec().start,
      end: report.periodEnd || getPeriodSpec().end,
      prevStart: null,
      prevEnd: null,
      compare: false,
      label: report.period || ''
    };
    const m = computeMetrics(periodSpec);
    const rows = [];
    const push = (section, metric, value, dataLabel, source) => rows.push([report.title, report.generatedAt, report.period || periodSpec.label, report.reportTypeLabel || 'Report', section, metric, value, dataLabel, source, transparencyLabel()]);
    const sectionIds = report.sectionIds || [];
    if (sectionIds.includes('summary')) {
      push('Executive summary', 'Website sessions', fmtInt(m.totalSessions), state.datasets.website.label, sourceLabelFor('website'));
      push('Executive summary', 'Organic search clicks', fmtInt(m.searchClicks), state.datasets.search.label, sourceLabelFor('search'));
      push('Executive summary', 'Instagram reach', m.socialHasReach ? fmtInt(m.socialReachInstagram) : 'Unavailable', state.datasets.social.label, sourceLabelFor('social'));
      push('Executive summary', 'YouTube video views', fmtInt(m.ytViews), state.datasets.youtube.label, sourceLabelFor('youtube'));
      push('Executive summary', 'Email open rate (%)', m.weightedOpenRate.toFixed(2), state.datasets.email.label, sourceLabelFor('email'));
      push('Executive summary', 'Total donation amount (INR, aggregate)', Math.round(m.fundTotal), state.datasets.fundraising.label, sourceLabelFor('fundraising'));
      push('Executive summary', 'Successful donation count (aggregate)', fmtInt(m.fundTransactions), state.datasets.fundraising.label, sourceLabelFor('fundraising'));
    }
    if (sectionIds.includes('website')) {
      push('Website & search', 'Website sessions', fmtInt(m.totalSessions), state.datasets.website.label, sourceLabelFor('website'));
      push('Website & search', 'Website avg daily sessions', fmt1(m.avgSessions), state.datasets.website.label, sourceLabelFor('website'));
      push('Website & search', 'Search impressions', fmtInt(m.searchImpressions), state.datasets.search.label, sourceLabelFor('search'));
      push('Website & search', 'Search clicks', fmtInt(m.searchClicks), state.datasets.search.label, sourceLabelFor('search'));
      push('Website & search', 'Search CTR (%)', m.searchCtr.toFixed(2), state.datasets.search.label, sourceLabelFor('search'));
      m.searchQueries.slice(0, 10).forEach((q) => {
        push('Website & search', `Query clicks: ${q.query}`, fmtInt(q.clicks), state.datasets.search.label, sourceLabelFor('search'));
      });
    }
    if (sectionIds.includes('social')) {
      push('Social media', 'Impressions', fmtInt(m.socialImpressions), state.datasets.social.label, sourceLabelFor('social'));
      push('Social media', 'Instagram reach', m.socialHasReach ? fmtInt(m.socialReachInstagram) : 'Unavailable', state.datasets.social.label, sourceLabelFor('social'));
      push('Social media', 'Engagements', fmtInt(m.socialEngagements), state.datasets.social.label, sourceLabelFor('social'));
      push('Social media', 'Followers gained', fmtInt(m.socialFollowers), state.datasets.social.label, sourceLabelFor('social'));
      m.socialChannels.forEach((ch) => push('Social media', `Channel impressions: ${ch.channel}`, fmtInt(ch.impressions), state.datasets.social.label, sourceLabelFor('social')));
    }
    if (sectionIds.includes('youtube')) {
      push('YouTube', 'Views', fmtInt(m.ytViews), state.datasets.youtube.label, sourceLabelFor('youtube'));
      push('YouTube', 'Watch hours', fmtInt(m.ytWatchHours), state.datasets.youtube.label, sourceLabelFor('youtube'));
      push('YouTube', 'Subscribers gained', fmtInt(m.ytSubs), state.datasets.youtube.label, sourceLabelFor('youtube'));
      m.ytSorted.forEach((v) => push('YouTube', `Video views: ${v.video_title}`, fmtInt(v.views), v.data_label || state.datasets.youtube.label, sourceLabelFor('youtube')));
    }
    if (sectionIds.includes('email')) {
      push('Email', 'Weighted open rate (%)', m.weightedOpenRate.toFixed(2), state.datasets.email.label, sourceLabelFor('email'));
      push('Email', 'Simple average open rate (%)', m.simpleOpenRate.toFixed(2), state.datasets.email.label, sourceLabelFor('email'));
      push('Email', 'Emails delivered', fmtInt(m.emailDelivered), state.datasets.email.label, sourceLabelFor('email'));
      push('Email', 'Unique opens', fmtInt(m.emailOpens), state.datasets.email.label, sourceLabelFor('email'));
      push('Email', 'Click rate', 'Unavailable', state.datasets.email.label, sourceLabelFor('email'));
      m.emailRows.forEach((r) => push('Email', `Campaign open rate: ${cleanCampaignName(r.campaign_name)}`, r.reported_open_rate_pct.toFixed(1), r.data_label || state.datasets.email.label, sourceLabelFor('email')));
    }
    if (sectionIds.includes('fundraising')) {
      push('Fundraising', 'Total donation amount (INR, aggregate)', Math.round(m.fundTotal), state.datasets.fundraising.label, sourceLabelFor('fundraising'));
      push('Fundraising', 'Successful donation count (aggregate)', fmtInt(m.fundTransactions), state.datasets.fundraising.label, sourceLabelFor('fundraising'));
      push('Fundraising', 'Average gift (INR)', Math.round(m.fundAvgGift), state.datasets.fundraising.label, sourceLabelFor('fundraising'));
      m.fundChannels.forEach((ch) => push('Fundraising', `Channel amount (INR): ${ch.channel}`, Math.round(ch.amount), state.datasets.fundraising.label, sourceLabelFor('fundraising')));
    }
    if (sectionIds.includes('campaigns')) {
      m.allCampaigns.forEach((r) => {
        push('Campaign performance', `Campaign reach: ${cleanCampaignName(r.campaign_name)}`, fmtInt(r.audience_reached), r.data_label || state.datasets.campaigns.label, sourceLabelFor('campaigns'));
        push('Campaign performance', `Campaign website sessions: ${cleanCampaignName(r.campaign_name)}`, r.website_sessions !== null && r.website_sessions !== undefined ? fmtInt(r.website_sessions) : 'Not available', r.data_label || state.datasets.campaigns.label, sourceLabelFor('campaigns'));
        push('Campaign performance', `Campaign aggregate donations (INR): ${cleanCampaignName(r.campaign_name)}`, r.aggregate_donations_inr !== null && r.aggregate_donations_inr !== undefined ? Math.round(r.aggregate_donations_inr) : 'Not attributed', r.data_label || state.datasets.campaigns.label, sourceLabelFor('campaigns'));
      });
    }
    if (sectionIds.includes('provenance')) {
      DATASET_ORDER.forEach((key) => {
        const entry = state.datasets[key];
        push('Data provenance', `Dataset rows: ${DATASETS[key].name}`, entry.rows.length, entry.label, sourceLabelFor(key));
      });
    }
    const header = ['report_title', 'generated_at', 'reporting_period', 'report_type', 'section', 'metric', 'value', 'record_label', 'source_label', 'transparency_label'];
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  }

  function renderReports() {
    const active = getActiveReport();
    const checked = new Set(state.prefs.reportSections);
    const checkboxHtml = REPORT_SECTIONS.map((s) => `<label><input type="checkbox" data-report-section value="${s.id}" ${checked.has(s.id) ? 'checked' : ''}> ${esc(s.label)}</label>`).join('');
    const historyHtml = state.reports.length
      ? state.reports.map((r) => `<button type="button" class="history-item" data-report-id="${esc(r.id)}"><span><strong>${esc(r.title)}</strong><span>${esc(formatTimestamp(r.generatedAt))} · ${(r.sectionIds || []).length} sections · ${esc(r.period || '')}</span></span>${icon('i-arrow')}</button>`).join('')
      : '<div class="empty-mini">No saved reports yet. Generate one to add it here.</div>';
    const typeOptions = REPORT_TYPES.map((t) => `<option value="${t.id}" ${state.prefs.reportType === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('');
    const currentPeriod = getPeriodSpec();
    const reportChoice = state.prefs.reportPeriod || 'current';
    const periodChoices = [
      ['current', `Follow workspace filter (${currentPeriod.label})`],
      ['all', 'All available dates'],
      ['last7', 'Last 7 days'],
      ['last30', 'Last 30 days'],
      ['last90', 'Last 90 days'],
      ['this_month', 'This month'],
      ['previous_month', 'Previous month'],
      ['custom', 'Custom date range']
    ];
    const periodOptions = periodChoices.map(([value, label]) => `<option value="${value}" ${reportChoice === value ? 'selected' : ''}>${esc(label)}</option>`).join('');
    const customStart = state.prefs.reportStart || state.prefs.customStart || '2026-11-01';
    const customEnd = state.prefs.reportEnd || state.prefs.customEnd || '2026-11-30';
    const activePeriod = active.period || reportPeriodSpec().label;

    return `${pageHead('Reports', 'Report builder',
      'Choose a report type and reporting dates, preview the brief from active datasets, then download Markdown, HTML, CSV or print / save as PDF.',
      `<button class="btn btn-ghost" type="button" data-action="download-csv">${icon('i-download')}CSV</button><button class="btn btn-ghost" type="button" data-action="download-md">${icon('i-download')}Markdown</button><button class="btn btn-primary" type="button" data-action="print-report">${icon('i-printer')}Print / PDF</button>`)}

      <div class="grid-12">
        <article class="card span-4 report-builder-wrap">
          <div class="card-head">
            <div class="card-title"><h3>Report setup</h3><p class="card-sub">Built in this browser from current data</p></div>
          </div>
          <div class="report-builder">
            <div class="field">
              <label for="report-title">Report title</label>
              <input id="report-title" type="text" value="${esc(state.prefs.reportTitle)}" maxlength="90" autocomplete="off">
            </div>
            <div class="field">
              <label for="report-type">Report type</label>
              <select id="report-type">${typeOptions}</select>
            </div>
            <div class="field">
              <label for="report-period">Reporting period</label>
              <select id="report-period">${periodOptions}</select>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="report-start">Range start</label>
                <input id="report-start" type="date" value="${esc(customStart)}" ${reportChoice === 'custom' ? '' : 'disabled'}>
              </div>
              <div class="field">
                <label for="report-end">Range end</label>
                <input id="report-end" type="date" value="${esc(customEnd)}" ${reportChoice === 'custom' ? '' : 'disabled'}>
              </div>
            </div>
            <span class="field-label">Sections</span>
            <div class="checkbox-grid">${checkboxHtml}</div>
            <div class="report-actions">
              <button class="btn btn-primary" type="button" data-action="generate-report">${icon('i-plus')}Generate report</button>
              <button class="btn" type="button" data-action="download-md">${icon('i-download')}Markdown</button>
              <button class="btn" type="button" data-action="download-html">${icon('i-download')}HTML</button>
              <button class="btn" type="button" data-action="download-csv">${icon('i-download')}CSV</button>
              <button class="btn" type="button" data-action="print-report">${icon('i-printer')}Print / PDF</button>
            </div>
            <div class="callout">${icon('i-shield')}<span><strong>Local report.</strong> The report reads the active sample/uploaded rows for ${esc(activePeriod)} and never calls a live platform. Exports carry the active transparency label.</span></div>
            <div class="report-history">
              <h4>Saved reports</h4>
              <div class="history-list">${historyHtml}</div>
            </div>
          </div>
        </article>

        <article class="card span-8 report-preview-wrap">
          <div class="card-head">
            <div class="card-title"><h3>Preview</h3><p class="card-sub">${state.ui.currentReport ? 'Loaded report snapshot' : 'Auto preview from current settings'}</p></div>
            <div class="card-tools">${dataStamp(transparencyLabel())}</div>
          </div>
          <div class="report-doc" id="report-preview">${active.html}</div>
        </article>
      </div>
      ${pageFootNote('Reports are generated client-side from the current browser workspace for the selected dates. Markdown, HTML and CSV downloads are static snapshots; Print / PDF opens the browser print dialog where Save as PDF produces a PDF. Synthetic/imported labels are preserved in every export.')}`;
  }

  /* ---------- Data management ---------- */
  function latestUploadFor(key) {
    return state.uploads.find((u) => u.dataset === key) || null;
  }

  function latestRefreshFor(key) {
    return state.refreshes.find((r) => r.dataset === key) || null;
  }

  function sourceStatusFor(key) {
    const config = DATASETS[key];
    const meta = SOURCE_META[key];
    const entry = state.datasets[key];
    const upload = latestUploadFor(key);
    const refresh = latestRefreshFor(key);
    const sampleLoaded = state.meta && state.meta.sampleLoadedAt ? state.meta.sampleLoadedAt : null;
    const lastSuccess = entry.source === 'upload' ? (entry.uploadedAt || upload?.time || sampleLoaded) : sampleLoaded;
    const attempts = [lastSuccess, upload?.time, refresh?.time].filter(Boolean).sort();
    const lastAttempt = attempts.length ? attempts[attempts.length - 1] : null;
    const dismissed = state.ui.dismissedUploads && state.ui.dismissedUploads[key];
    const rejected = upload && upload.status === 'rejected' && dismissed !== upload.id ? upload : null;
    const period = datasetPeriodSummary(key);
    return {
      key,
      config,
      meta,
      entry,
      upload,
      refresh,
      lastSuccess,
      lastAttempt,
      rejected,
      period,
      validation: rejected ? 'Latest upload rejected' : 'Validated',
      errorInfo: rejected ? rejected.message : ''
    };
  }

  function renderData() {
    const uploadKey = DATASETS[state.ui.uploadKey] ? state.ui.uploadKey : 'website';
    const totalRows = DATASET_ORDER.reduce((total, key) => total + state.datasets[key].rows.length, 0);
    const acceptedUploads = state.uploads.filter((u) => u.status === 'accepted').length;
    const uploadConfig = DATASETS[uploadKey];
    const options = DATASET_ORDER.map((key) => `<option value="${key}" ${key === uploadKey ? 'selected' : ''}>${esc(DATASETS[key].name)}</option>`).join('');
    const last = state.ui.lastUpload;
    const resultHtml = last
      ? `<div class="upload-result ${last.ok ? 'ok' : 'error'}" id="upload-result"><strong>${last.ok ? 'Accepted' : 'Rejected'} · ${esc(last.filename)}</strong>${esc(last.message)}${last.ok ? '' : `<button class="btn btn-ghost btn-sm" type="button" data-action="clear-upload-result">${icon('i-close')}Dismiss error</button>`}</div>`
      : '<div class="upload-result" id="upload-result"><span>No upload in this session yet. Choose a dataset, download a sample file and drop it above.</span></div>';
    const contractNote = uploadConfig.legacyContract
      ? `${uploadConfig.contract} (legacy export also accepted: ${uploadConfig.legacyContract})`
      : uploadConfig.contract;

    const packRows = DATASET_ORDER.map((key) => {
      const d = DATASETS[key];
      return `<div class="pack-row">
        <div class="pack-info"><strong>${esc(d.name)}</strong><span>${esc(d.file)} · ${esc(d.rowsLabel)}</span></div>
        <div class="pack-actions">${sampleLinkSmall(key, 'Sample')}${uploadBtnSmall(key, 'Upload')}</div>
      </div>`;
    }).join('');

    const sourceRows = DATASET_ORDER.map((key) => {
      const s = sourceStatusFor(key);
      const sourceName = `<strong>${esc(s.config.name)}</strong><span class="sample-name">${esc(s.meta.platform)} · ${esc(s.entry.filename)}</span>`;
      const typeBadge = s.meta.connectionType === 'API'
        ? '<span class="source-badge sample">API</span>'
        : '<span class="source-badge imported">CSV</span>';
      const connectionCell = s.meta.connectionType === 'API'
        ? `<span class="status-pill pending">${esc(s.meta.apiStatus)}</span><span class="cell-sub">${esc(s.meta.requirement)}</span>`
        : `<span class="status-pill neutral">${esc(s.meta.apiStatus)}</span><span class="cell-sub">${esc(s.meta.requirement)}</span>`;
      const successNote = s.entry.source === 'upload'
        ? `CSV accepted · ${esc(s.entry.filename)}`
        : 'Sample pack loaded locally';
      const successCell = s.lastSuccess
        ? `${esc(formatTimestamp(s.lastSuccess))}<span class="cell-sub">${successNote}</span>`
        : 'Never';
      const attemptCell = s.lastAttempt ? esc(formatTimestamp(s.lastAttempt)) : 'Never';
      const validationCell = s.rejected
        ? `<span class="status-pill sample">Latest upload rejected</span><span class="cell-sub">Active data unchanged</span>`
        : `<span class="status-pill ok">${esc(s.validation)}</span><span class="cell-sub">${esc(sourceLabelFor(key))}</span>`;
      const errorCell = s.errorInfo
        ? `<span class="cell-error">${esc(s.errorInfo)}</span><button class="text-btn" type="button" data-action="clear-upload-result" data-dataset="${key}">Clear</button>`
        : (s.refresh ? `<span class="cell-sub">Last refresh attempt: ${esc(s.refresh.status === 'not_connected' ? 'not connected' : s.refresh.status)}</span>` : '—');
      const openPage = s.config.page && s.config.page !== 'data'
        ? `<button class="btn btn-ghost btn-sm" type="button" data-page="${s.config.page}">Open</button>`
        : '';
      const refreshControl = s.meta.connectionType === 'API'
        ? `<button class="btn btn-ghost btn-sm" type="button" data-action="refresh-source" data-source="${key}" title="Check ${esc(s.meta.platform)} connection">${icon('i-refresh')}Refresh</button>`
        : '';
      return `<tr data-source-row="${key}" data-connection="not-connected">
        <td>${sourceName}</td>
        <td>${typeBadge}</td>
        <td>${connectionCell}</td>
        <td>${successCell}</td>
        <td>${attemptCell}</td>
        <td class="num">${esc(fmtInt(s.entry.rows.length))}<span class="cell-sub">records</span></td>
        <td>${esc(s.period.label)}</td>
        <td>${validationCell}</td>
        <td>${errorCell}</td>
        <td><div class="dataset-actions">${openPage}${sampleLinkSmall(key, 'Sample')}${uploadBtnSmall(key, 'Upload')}${refreshControl}</div></td>
      </tr>`;
    }).join('');

    const datasetRows = DATASET_ORDER.map((key) => {
      const d = DATASETS[key];
      const entry = state.datasets[key];
      const uploaded = entry.source === 'upload';
      const sourceText = uploaded ? `Uploaded ${esc(formatTimestamp(entry.uploadedAt))}` : 'Sample pack';
      const badge = uploaded ? '<span class="status-pill uploaded">Uploaded CSV</span>' : `<span class="status-pill sample">${esc(entry.label)}</span>`;
      const openPage = d.page && d.page !== 'data' ? `<button class="btn btn-ghost btn-sm" type="button" data-page="${d.page}">Open</button>` : '';
      return `<tr>
        <td><strong>${esc(d.name)}</strong><span class="sample-name">${esc(entry.filename)}</span></td>
        <td class="num">${esc(fmtInt(entry.rows.length))}</td>
        <td>${badge}</td>
        <td>${sourceText}</td>
        <td><div class="dataset-actions">${openPage}${sampleLinkSmall(key, 'Sample')}${uploadBtnSmall(key, 'Upload')}</div></td>
      </tr>`;
    }).join('');

    const historyRows = state.uploads.slice(0, 8).map((u) => `<tr>
      <td>${esc(formatTimestamp(u.time))}</td>
      <td>${esc(DATASETS[u.dataset]?.name || u.dataset)}</td>
      <td class="truncate" title="${esc(u.filename)}">${esc(u.filename)}</td>
      <td>${u.status === 'accepted' ? '<span class="status-pill ok">Accepted</span>' : '<span class="status-pill sample">Rejected</span>'}</td>
      <td>${esc(u.message)}</td>
    </tr>`).join('');

    const refreshRows = state.refreshes.slice(0, 8).map((r) => `<tr>
      <td>${esc(formatTimestamp(r.time))}</td>
      <td>${esc(DATASETS[r.dataset]?.name || r.dataset)}</td>
      <td><span class="status-pill pending">Not connected</span></td>
      <td>${esc(r.message)}</td>
    </tr>`).join('');
    const rejectedCount = state.uploads.filter((u) => u.status === 'rejected').length;

    return `${pageHead('Data Management', 'Data Management',
      'Download sample CSVs, upload aggregate files, inspect the seven active datasets and review source connection status, validation results and refresh history.',
      `<button class="btn btn-ghost" type="button" data-action="reset-samples">${icon('i-refresh')}Reset to sample pack</button>${uploadBtn('website', 'Upload CSV', true)}`)}

      <div class="kpi-grid cols-4">
        ${kpiCard({ label: 'Datasets ready', value: '7<small>/ 7</small>', footHtml: foot('validated active rows', 'sample or upload'), iconName: 'i-database', tone: 'accent' })}
        ${kpiCard({ label: 'Rows in active data', value: fmtInt(totalRows), footHtml: foot('across seven datasets', 'local browser'), iconName: 'i-grid', tone: 'blue' })}
        ${kpiCard({ label: 'Accepted uploads', value: fmtInt(acceptedUploads), footHtml: foot(`of ${state.uploads.length} attempts`, 'this browser'), iconName: 'i-upload', tone: 'ochre' })}
        ${kpiCard({ label: 'Storage mode', value: 'Local', footHtml: foot('browser storage only', 'no server upload'), iconName: 'i-shield', tone: 'plum' })}
      </div>

      <div class="grid-12">
        <article class="card span-5">
          <div class="card-head">
            <div class="card-title"><h3>Upload a CSV</h3><p class="card-sub">Manual import · aggregate-only rows · max 100 KB</p></div>
            <span class="status-pill sample">Local validator</span>
          </div>
          <div class="upload-controls">
            <label class="visually-hidden" for="upload-dataset">Dataset to upload</label>
            <select id="upload-dataset">${options}</select>
            <button class="btn btn-dark" type="button" data-action="browse-upload">${icon('i-upload')}Choose file</button>
          </div>
          <label class="dropzone" id="dropzone" for="file-input" tabindex="0" aria-label="Upload a CSV file for the selected dataset">
            <span class="dropzone-icon">${icon('i-upload')}</span>
            <strong>Drop a CSV file here</strong>
            <p>or click to browse your files. Headers must match the dataset contract exactly.</p>
          </label>
          <p class="upload-contract" id="upload-contract">Required columns: ${esc(contractNote)}</p>
          ${resultHtml}
          <div class="callout" style="margin-top:9px">${icon('i-shield')}<span><strong>Stays local.</strong> The file is parsed and validated in this browser; nothing is sent to a server or live platform.</span></div>
        </article>

        <article class="card span-7">
          <div class="card-head">
            <div class="card-title"><h3>Sample files</h3><p class="card-sub">Download a CSV, then upload it above to see validation and charts update</p></div>
            <div class="card-tools"><a class="btn btn-ghost btn-sm" href="samples/README.md" target="_blank" rel="noopener">${icon('i-report')}Pack notes</a></div>
          </div>
          <div class="pack-list">${packRows}</div>
          <div class="callout blue" style="margin-top:9px">${icon('i-alert')}<span><strong>Rejection fixtures:</strong> try <code>altered-invalid-open-rate.csv</code> or <code>altered-personal-column.csv</code> from the samples folder to see a rejected upload leave active data unchanged.</span></div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Source status &amp; connection health</h3><p class="card-sub">Every dataset is sample or manual CSV data · no live platform connection has been tested or claimed</p></div>
            <div class="card-tools">${dataStamp('No live API connected')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table source-status-table">
              <thead><tr><th scope="col">Source</th><th scope="col">Type</th><th scope="col">Connection status</th><th scope="col">Last successful refresh</th><th scope="col">Last attempted refresh</th><th scope="col" class="num">Records</th><th scope="col">Reporting period</th><th scope="col">Validation</th><th scope="col">Error info</th><th scope="col" class="num">Actions</th></tr></thead>
              <tbody>${sourceRows}</tbody>
            </table>
          </div>
          <p class="table-foot">Refresh buttons on API sources only record an honest connection attempt — they do not call GA4, Search Console, Instagram, YouTube, Flodesk or Razorpay because no credentials or approvals are configured in this local prototype.</p>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Active datasets</h3><p class="card-sub">Exactly seven dataset contracts · ${fmtInt(totalRows)} rows currently loaded</p></div>
            <div class="card-tools">${dataStamp('All labelled')}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table dataset-table">
              <thead><tr><th scope="col">Dataset</th><th scope="col" class="num">Rows</th><th scope="col">Label</th><th scope="col">Source</th><th scope="col" class="num">Actions</th></tr></thead>
              <tbody>${datasetRows}</tbody>
            </table>
          </div>
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Upload history</h3><p class="card-sub">Accepted and rejected attempts · latest 8 shown</p></div>
            <span class="status-pill ${state.uploads.length ? 'uploaded' : 'pending'}">${state.uploads.length ? `${state.uploads.length} attempts` : 'No uploads yet'}</span>
          </div>
          <div class="table-wrap">
            <table class="data-table history-table">
              <thead><tr><th scope="col">Time</th><th scope="col">Dataset</th><th scope="col">File</th><th scope="col">Result</th><th scope="col">Detail</th></tr></thead>
              <tbody>${historyRows || '<tr><td colspan="5">No uploads yet. Accepted and rejected attempts will appear here.</td></tr>'}</tbody>
            </table>
          </div>
          ${rejectedCount ? `<p class="table-foot">${icon('i-alert')} ${rejectedCount} rejected ${rejectedCount === 1 ? 'attempt' : 'attempts'} left active data unchanged. Clear the latest error above once you have reviewed it.</p>` : ''}
        </article>
      </div>

      <div class="grid-12">
        <article class="card span-12">
          <div class="card-head">
            <div class="card-title"><h3>Refresh history</h3><p class="card-sub">Manual refresh attempts recorded in this browser · no live data requests were made</p></div>
            <span class="status-pill ${state.refreshes.length ? 'pending' : 'neutral'}">${state.refreshes.length ? `${state.refreshes.length} attempts` : 'No attempts yet'}</span>
          </div>
          <div class="table-wrap">
            <table class="data-table refresh-history">
              <thead><tr><th scope="col">Time</th><th scope="col">Source</th><th scope="col">Result</th><th scope="col">Detail</th></tr></thead>
              <tbody>${refreshRows || '<tr><td colspan="4">No refresh attempts yet. Refresh controls on API sources record a not-connected result until platform access is approved.</td></tr>'}</tbody>
            </table>
          </div>
        </article>
      </div>
      ${pageFootNote('The validator enforces exact headers, 100 KB size limit, date/number consistency and rejects personal-data-like columns. Active data changes only when a file passes. API connection status is shown as not connected because no live credentials have been configured or tested.')}`;
  }

  /* ---------- CSV parsing + validation ---------- */
  function parseCSV(text) {
    const input = String(text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < input.length; i += 1) {
      const ch = input[i];
      if (inQuotes) {
        if (ch === '"') {
          if (input[i + 1] === '"') {
            cell += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && input[i + 1] === '\n') i += 1;
        row.push(cell);
        cell = '';
        if (row.some((val) => String(val).trim() !== '')) rows.push(row);
        row = [];
      } else {
        cell += ch;
      }
    }
    if (cell !== '' || row.length) {
      row.push(cell);
      if (row.some((val) => String(val).trim() !== '')) rows.push(row);
    }
    return rows;
  }

  function validateDataset(key, text) {
    const config = DATASETS[key];
    if (!config) return { ok: false, error: 'Unknown dataset.' };
    const matrix = parseCSV(text);
    if (matrix.length < 2) return { ok: false, error: 'CSV needs a header row and at least one data row.' };
    const headers = matrix[0].map((h) => String(h).trim());
    const dataRows = matrix.slice(1);
    if (!dataRows.length) return { ok: false, error: 'CSV needs at least one data row.' };
    if (dataRows.length > MAX_UPLOAD_ROWS) return { ok: false, error: `CSV has more than ${fmtInt(MAX_UPLOAD_ROWS)} rows. Split it into a smaller aggregate file.` };

    const schemas = Array.isArray(config.schemas) && config.schemas.length
      ? config.schemas
      : [{ enriched: true, headers: config.headers, contract: config.contract, normalize: config.normalize }];
    const allowedHeaders = new Set();
    schemas.forEach((schema) => schema.headers.forEach((h) => allowedHeaders.add(h)));
    const personal = headers.filter((h) => !allowedHeaders.has(h) && PERSONAL_HEADER_PATTERNS.some((pattern) => pattern.test(h)));
    if (personal.length) {
      return { ok: false, error: `Personal-data-like column rejected: ${personal.join(', ')}. Upload aggregate-only rows.` };
    }
    if (new Set(headers).size !== headers.length) return { ok: false, error: 'Duplicate column names are not accepted.' };

    const matched = schemas.find((schema) => headers.length === schema.headers.length && schema.headers.every((h) => headers.includes(h)));
    if (!matched) {
      const primaryHeaders = schemas[0].headers;
      const missing = primaryHeaders.filter((h) => !headers.includes(h));
      const extra = headers.filter((h) => !primaryHeaders.includes(h));
      const parts = [];
      if (missing.length) parts.push(`missing ${missing.join(', ')}`);
      if (extra.length) parts.push(`unexpected ${extra.join(', ')}`);
      if (!parts.length) parts.push('unexpected column count');
      return { ok: false, error: `Header mismatch: ${parts.join('; ')}. Expected exactly: ${schemas[0].contract}` };
    }

    const out = [];
    const errors = [];
    for (let i = 0; i < dataRows.length; i += 1) {
      const cells = dataRows[i];
      if (cells.length !== headers.length) {
        errors.push(`Row ${i + 2}: found ${cells.length} values, expected ${headers.length}.`);
      } else {
        const raw = {};
        headers.forEach((h, j) => { raw[h] = String(cells[j]).trim(); });
        const result = matched.normalize(raw, matched);
        if (!result.ok) errors.push(`Row ${i + 2}: ${result.error}`);
        else out.push(result.row);
      }
      if (errors.length >= 3) break;
    }
    if (errors.length) return { ok: false, error: errors.join(' ') };
    if (!out.length) return { ok: false, error: 'No valid rows found.' };
    return { ok: true, rows: out };
  }

  function updateSidebarDataMode() {
    const modeEl = document.getElementById('sidebar-data-mode');
    if (!modeEl) return;
    const uploadedCount = DATASET_ORDER.filter((key) => state.datasets[key].source === 'upload').length;
    modeEl.textContent = uploadedCount ? (uploadedCount === DATASET_ORDER.length ? 'Uploaded CSVs' : 'Sample + uploaded') : 'Simulated sample';
  }

  function recordUpload(key, filename, ok, message, rows = 0) {
    const entry = {
      id: `u${Date.now()}`,
      time: new Date().toISOString(),
      dataset: key,
      filename,
      status: ok ? 'accepted' : 'rejected',
      rows: ok ? rows.length : 0,
      message
    };
    state.uploads.unshift(entry);
    if (state.uploads.length > 30) state.uploads.length = 30;
    if (state.ui.dismissedUploads) delete state.ui.dismissedUploads[key];
    state.ui.lastUpload = { id: entry.id, ok, filename, message, dataset: key };
    if (ok) {
      state.datasets[key] = {
        rows,
        filename,
        source: 'upload',
        uploadedAt: entry.time,
        label: rows[0]?.data_label || DATASETS[key].defaultLabel
      };
      state.ui.currentReport = null;
    }
    persist();
    updateSidebarDataMode();
    renderPage(state.page);
    showToast(ok ? `${DATASETS[key].name} updated from ${filename} (${rows.length} rows).` : `Upload rejected: ${message}`, ok ? 'success' : 'error');
  }

  function handleFile(file) {
    if (!file) return;
    const key = state.ui.uploadKey;
    if (!DATASETS[key]) return;
    if (!/\.csv$/i.test(file.name)) {
      recordUpload(key, file.name, false, 'Only .csv files are accepted.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      recordUpload(key, file.name, false, `File is ${(file.size / 1024).toFixed(1)} KB; the limit is 100 KB.`);
      return;
    }
    file.text().then((text) => {
      const result = validateDataset(key, text);
      if (!result.ok) {
        recordUpload(key, file.name, false, result.error);
      } else {
        recordUpload(key, file.name, true, `${result.rows.length} rows passed contract, date, numeric and aggregate-only checks.`, result.rows);
      }
    }).catch(() => {
      recordUpload(key, file.name, false, 'The file could not be read as text. Check that it is a CSV export.');
    });
  }

  function clearUploadResult(datasetKey) {
    const key = DATASETS[datasetKey] ? datasetKey : (state.ui.lastUpload?.dataset && DATASETS[state.ui.lastUpload.dataset] ? state.ui.lastUpload.dataset : null);
    if (key) {
      const latest = latestUploadFor(key);
      if (latest && latest.status === 'rejected') {
        if (!state.ui.dismissedUploads) state.ui.dismissedUploads = {};
        state.ui.dismissedUploads[key] = latest.id;
      }
    }
    if (!datasetKey || state.ui.lastUpload?.dataset === datasetKey) state.ui.lastUpload = null;
    if (state.page === 'data') renderPage('data');
    showToast('Upload message dismissed. Import history was not changed.');
  }

  function recordRefresh(key) {
    if (!DATASETS[key]) return;
    const meta = SOURCE_META[key];
    const message = meta.connectionType === 'API'
      ? `${meta.platform} API is not connected in this local prototype. No live request was made and no data changed. ${meta.requirement}`
      : 'Manual CSV source. Use Upload CSV to replace rows; no API refresh is available.';
    const entry = {
      id: `r${Date.now()}`,
      time: new Date().toISOString(),
      dataset: key,
      status: 'not_connected',
      message
    };
    state.refreshes.unshift(entry);
    if (state.refreshes.length > 30) state.refreshes.length = 30;
    persist();
    if (state.page === 'data') renderPage('data');
    showToast(`${DATASETS[key].name}: no live API is connected. Refresh attempt recorded without changing data.`, 'sample');
  }

  /* ---------- Reports actions ---------- */
  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function currentReportOrBuild() {
    if (state.ui.currentReport) return state.ui.currentReport;
    return buildReport({
      title: state.prefs.reportTitle,
      sectionIds: state.prefs.reportSections,
      reportType: state.prefs.reportType,
      periodSpec: reportPeriodSpec()
    });
  }

  function downloadReport(kind) {
    const report = currentReportOrBuild();
    const base = `${slugify(report.title || 'cws-report')}-${slugify(report.period || 'report')}`;
    if (kind === 'md') {
      downloadBlob(`${base}.md`, report.markdown, 'text/markdown;charset=utf-8');
      showToast('Markdown report downloaded.', 'success');
    } else if (kind === 'csv') {
      downloadBlob(`${base}.csv`, reportCsv(report), 'text/csv;charset=utf-8');
      showToast('CSV report downloaded.', 'success');
    } else if (kind === 'pdf') {
      printReport();
    } else {
      downloadBlob(`${base}.html`, standaloneReportHtml(report), 'text/html;charset=utf-8');
      showToast('HTML report downloaded.', 'success');
    }
  }

  function printReport() {
    const report = currentReportOrBuild();
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(standaloneReportHtml(report));
    doc.close();
    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (err) {
        showToast('Could not open the print dialog in this browser.', 'error');
      }
      setTimeout(() => iframe.remove(), 1200);
    }, 120);
  }

  /* ---------- Render dispatch ---------- */
  const RENDERERS = {
    overview: renderOverview,
    website: renderWebsite,
    social: renderSocial,
    youtube: renderYouTubePage,
    email: renderEmail,
    fundraising: renderFundraising,
    campaigns: renderCampaigns,
    reports: renderReports,
    data: renderData
  };

  function renderYouTubePage() { return renderYoutube(); }

  function renderPage(page) {
    const panel = document.querySelector(`[data-page-panel="${page}"]`);
    if (!panel) return;
    const renderer = RENDERERS[page];
    if (!renderer) return;
    destroyCharts();
    panel.innerHTML = renderer();
    if (page === 'data') bindDataPage();
    if (page === 'reports') bindReportPage();
    if (page === 'campaigns') bindCampaignPage();
    mountCharts(panel);
  }

  function navigate(page) {
    if (!PAGE_TITLES[page]) page = 'overview';
    state.page = page;
    document.querySelectorAll('[data-page-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.pagePanel !== page;
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const active = btn.dataset.page === page;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    renderPage(page);
    const main = document.getElementById('main-content');
    if (main) main.scrollTop = 0;
    document.title = `${PAGE_TITLES[page]} · CWS Communications Analytics`;
    closeAllPopovers();
    closeSidebar();
  }

  function bindDataPage() {
    const dz = document.getElementById('dropzone');
    if (dz) {
      dz.addEventListener('dragover', (e) => {
        e.preventDefault();
        dz.classList.add('is-dragover');
      });
      dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
      dz.addEventListener('drop', (e) => {
        e.preventDefault();
        dz.classList.remove('is-dragover');
        const file = e.dataTransfer?.files?.[0];
        if (file) handleFile(file);
      });
      dz.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openFilePicker();
        }
      });
    }
    const select = document.getElementById('upload-dataset');
    if (select) {
      select.value = state.ui.uploadKey;
      select.addEventListener('change', () => {
        state.ui.uploadKey = select.value;
        const contract = document.getElementById('upload-contract');
        if (contract) {
          const config = DATASETS[select.value];
          contract.textContent = `Required columns: ${config.contract}${config.legacyContract ? ` (legacy export also accepted: ${config.legacyContract})` : ''}`;
        }
      });
    }
  }

  function bindReportPage() {
    const titleInput = document.getElementById('report-title');
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        state.prefs.reportTitle = titleInput.value;
        state.ui.currentReport = null;
        persist();
      });
    }
    const checkboxes = document.querySelectorAll('[data-report-section]');
    checkboxes.forEach((cb) => {
      cb.addEventListener('change', () => {
        state.prefs.reportSections = [...document.querySelectorAll('[data-report-section]:checked')].map((el) => el.value);
        state.ui.currentReport = null;
        persist();
      });
    });
    const typeSelect = document.getElementById('report-type');
    if (typeSelect) {
      typeSelect.addEventListener('change', () => {
        const typeObj = REPORT_TYPES.find((t) => t.id === typeSelect.value) || REPORT_TYPES[0];
        state.prefs.reportType = typeObj.id;
        state.prefs.reportSections = typeObj.sections.slice();
        state.ui.currentReport = null;
        persist();
        renderPage('reports');
      });
    }
    const periodSelect = document.getElementById('report-period');
    const startInput = document.getElementById('report-start');
    const endInput = document.getElementById('report-end');
    const applyReportRange = () => {
      if (periodSelect) state.prefs.reportPeriod = periodSelect.value;
      if (periodSelect && periodSelect.value === 'custom') {
        const s = startInput ? startInput.value : state.prefs.reportStart;
        const e = endInput ? endInput.value : state.prefs.reportEnd;
        if (!validDateString(s) || !validDateString(e)) {
          showToast('Choose both a valid start and end date for the custom report range.', 'error');
          return false;
        }
        if (s > e) {
          showToast('Report range start must be on or before the end date.', 'error');
          return false;
        }
        state.prefs.reportStart = s;
        state.prefs.reportEnd = e;
      }
      state.ui.currentReport = null;
      persist();
      renderPage('reports');
      return true;
    };
    if (periodSelect) {
      periodSelect.addEventListener('change', () => {
        if (!applyReportRange() && periodSelect) {
          periodSelect.value = state.prefs.reportPeriod || 'current';
        }
      });
    }
    [startInput, endInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('change', () => {
        if (!applyReportRange()) {
          if (startInput) startInput.value = state.prefs.reportStart || state.prefs.customStart || '2026-11-01';
          if (endInput) endInput.value = state.prefs.reportEnd || state.prefs.customEnd || '2026-11-30';
        }
      });
    });
  }

  function bindCampaignPage() {
    const searchInput = document.getElementById('campaign-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const value = searchInput.value;
        const pos = searchInput.selectionStart;
        state.prefs.campaignSearch = value;
        persist();
        renderPage('campaigns');
        const next = document.getElementById('campaign-search');
        if (next) {
          next.focus();
          if (typeof pos === 'number') {
            try { next.setSelectionRange(pos, pos); } catch (err) { /* non-text input */ }
          }
        }
      });
    }
    const platformSelect = document.getElementById('campaign-platform');
    if (platformSelect) {
      platformSelect.addEventListener('change', () => {
        state.prefs.campaignPlatform = platformSelect.value;
        persist();
        renderPage('campaigns');
      });
    }
    document.querySelectorAll('[data-compare-campaign]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const name = cb.dataset.compareCampaign;
        let selected = Array.isArray(state.prefs.campaignCompare) ? state.prefs.campaignCompare.slice() : [];
        if (cb.checked) {
          if (!selected.includes(name)) {
            if (selected.length >= 3) {
              cb.checked = false;
              showToast('Compare up to three campaigns at a time.', 'sample');
              return;
            }
            selected.push(name);
          }
        } else {
          selected = selected.filter((n) => n !== name);
        }
        state.prefs.campaignCompare = selected;
        persist();
        renderPage('campaigns');
      });
    });
  }

  /* ---------- Detail and confirmation dialogs ---------- */
  let pendingConfirmAction = null;

  function overlayRoot(id) {
    let root = document.getElementById(id);
    if (!root) {
      root = document.createElement('div');
      root.id = id;
      document.body.appendChild(root);
    }
    return root;
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function closeConfirmDialog() {
    pendingConfirmAction = null;
    const root = document.getElementById('confirm-root');
    if (root) root.innerHTML = '';
  }

  function openConfirmDialog({ title, body, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm }) {
    const root = overlayRoot('confirm-root');
    pendingConfirmAction = typeof onConfirm === 'function' ? onConfirm : null;
    root.innerHTML = `<div class="modal-backdrop" data-action="confirm-cancel"></div>
      <div class="modal-card modal-confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body">
        <div class="modal-head"><h3 id="confirm-title">${esc(title)}</h3></div>
        <div class="modal-body"><p id="confirm-body">${esc(body)}</p></div>
        <div class="modal-foot">
          <button class="btn btn-ghost" type="button" data-action="confirm-cancel">${esc(cancelLabel)}</button>
          <button class="btn btn-primary" type="button" data-action="confirm-accept">${esc(confirmLabel)}</button>
        </div>
      </div>`;
    const accept = root.querySelector('[data-action="confirm-accept"]');
    if (accept) accept.focus();
  }

  function openVideoModal(videoTitle) {
    const m = computeMetrics();
    const row = m.ytRows.find((r) => r.video_title === videoTitle)
      || state.datasets.youtube.rows.find((r) => r.video_title === videoTitle);
    if (!row) {
      showToast('Video details are not available in the active dataset.', 'sample');
      return;
    }
    const thumb = youtubeThumbnailFor(row.video_title);
    const share = m.ytViews ? (row.views / m.ytViews) * 100 : 0;
    const watchPerK = row.views ? (row.watch_hours / row.views) * 1000 : 0;
    const subsPerK = row.views ? (row.subscribers_gained / row.views) * 1000 : 0;
    const detail = (label, value, meta = '') => `<div class="detail-cell"><span>${esc(label)}</span><strong>${value}</strong>${meta ? `<small>${esc(meta)}</small>` : ''}</div>`;
    const root = overlayRoot('modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal-card video-modal-card" role="dialog" aria-modal="true" aria-labelledby="video-modal-title">
        <div class="modal-head">
          <div><p class="eyebrow">Video detail</p><h3 id="video-modal-title">${esc(row.video_title)}</h3></div>
          <button class="btn btn-ghost btn-sm" type="button" data-action="close-modal">${icon('i-close')}Close</button>
        </div>
        <div class="modal-body">
          ${thumb ? `<div class="video-modal-thumb"><img src="${esc(thumb)}" alt="${esc(row.video_title)}"><span class="video-thumb-tag">${esc(formatDuration(row.avg_view_duration_sec))}</span></div>` : ''}
          <div class="modal-tags">
            <span class="source-badge sample">${esc(row.data_label || state.datasets.youtube.label)}</span>
            <span class="source-badge imported">${esc(sourceLabelFor('youtube'))}</span>
            <span class="source-badge">${esc(formatDateLong(row.published_date))}</span>
          </div>
          <div class="detail-grid">
            ${detail('Views', fmtInt(row.views), `${share.toFixed(1)}% of period views`)}
            ${detail('Watch hours', fmt1(row.watch_hours), `${fmt1(watchPerK)} hrs / 1K views`)}
            ${detail('Avg view duration', esc(formatDuration(row.avg_view_duration_sec)), 'Per view average')}
            ${detail('Subscribers gained', `+${fmtInt(row.subscribers_gained)}`, `${fmt1(subsPerK)} / 1K views`)}
          </div>
          <div class="callout">${icon('i-alert')}<span><strong>Sample video metrics.</strong> This video card reflects the active CSV/sample dataset. Likes, comments and live YouTube URLs are not connected yet.</span></div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-primary" type="button" data-action="close-modal">Close</button>
        </div>
      </div>`;
    const closeBtn = root.querySelector('[data-action="close-modal"]');
    if (closeBtn) closeBtn.focus();
  }

  function openCampaignModal(campaignName) {
    const m = computeMetrics();
    const row = m.allCampaigns.find((c) => c.campaign_name === campaignName || cleanCampaignName(c.campaign_name) === campaignName);
    if (!row) {
      showToast('Campaign details are not available in the active dataset.', 'sample');
      return;
    }
    const name = cleanCampaignName(row.campaign_name);
    const matchedEmail = m.emailRows.find((r) => cleanCampaignName(r.campaign_name).toLowerCase() === name.toLowerCase());
    const detail = (label, value, meta = '') => `<div class="detail-cell"><span>${esc(label)}</span><strong>${value}</strong>${meta ? `<small>${esc(meta)}</small>` : ''}</div>`;
    const revenue = row.aggregate_donations_inr !== null && row.aggregate_donations_inr !== undefined
      ? formatInr(row.aggregate_donations_inr)
      : 'Not attributed';
    const percent = (v) => (v !== null && v !== undefined && Number.isFinite(Number(v)) ? `${fmt2(v)}%` : 'Not available');
    const root = overlayRoot('modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="campaign-modal-title">
        <div class="modal-head">
          <div><p class="eyebrow">Campaign detail</p><h3 id="campaign-modal-title">${esc(name)}</h3></div>
          <button class="btn btn-ghost btn-sm" type="button" data-action="close-modal">${icon('i-close')}Close</button>
        </div>
        <div class="modal-body">
          <div class="modal-tags">${campaignStatusPill(row.status)}<span class="source-badge ${row.data_label && /simulat|synthetic/i.test(row.data_label) ? 'sample' : 'imported'}">${esc(row.data_label || state.datasets.campaigns.label)}</span><span class="source-badge imported">${esc(sourceLabelFor('campaigns'))}</span></div>
          <div class="detail-grid">
            ${detail('Platform / channel', esc(row.primary_channel || '—'))}
            ${detail('Campaign window', `${esc(row.start_date || 'Not available')} → ${esc(row.end_date || 'Not available')}`)}
            ${detail('Audience reached', fmtInt(row.audience_reached))}
            ${detail('Engagements', `${fmtInt(row.engagements)} <small>(${row.audience_reached ? fmt1((row.engagements / row.audience_reached) * 100) : '0.0'}% of reach)</small>`)}
            ${detail('Conversions', `${fmtInt(row.conversions)} <small>(${fmt2(row.audience_reached ? (row.conversions / row.audience_reached) * 100 : 0)}% of reach)</small>`)}
            ${detail('Website sessions', row.website_sessions !== null && row.website_sessions !== undefined ? fmtInt(row.website_sessions) : 'Not available')}
            ${detail('Email open rate', percent(row.email_open_rate_pct))}
            ${detail('Video views', row.video_views !== null && row.video_views !== undefined ? fmtInt(row.video_views) : 'Not available')}
            ${detail('Aggregate donations', revenue, row.aggregate_donations_inr !== null && row.aggregate_donations_inr !== undefined ? 'Attributed aggregate in active dataset' : 'No reliable attribution field in this row')}
          </div>
          ${matchedEmail ? `<p class="modal-note">${icon('i-mail')} Related email row: ${esc(cleanCampaignName(matchedEmail.campaign_name))} · ${fmt2(matchedEmail.reported_open_rate_pct)}% reported open rate · ${esc(matchedEmail.send_date || '')}</p>` : ''}
          <div class="callout">${icon('i-alert')}<span><strong>No ROI or cost calculation.</strong> Campaign cost data is not present in the active dataset, so this console does not calculate ROI or claim causal attribution.</span></div>
        </div>
        <div class="modal-foot">
          <button class="btn" type="button" data-action="compare-campaign" data-campaign="${esc(row.campaign_name)}">${icon('i-plus')}Add to compare</button>
          <button class="btn btn-primary" type="button" data-action="close-modal">Close</button>
        </div>
      </div>`;
    const closeBtn = root.querySelector('[data-action="close-modal"]');
    if (closeBtn) closeBtn.focus();
  }

/* ---------- Toast ---------- */
  function showToast(message, kind = '') {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = `toast ${kind === 'error' ? 'error' : kind === 'sample' ? 'sample' : ''}`;
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(5px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3600);
  }

  /* ---------- Popovers, search, sidebar ---------- */
  function closeAllPopovers(except = null) {
    const panels = [
      ['notifications-panel', '[data-action="toggle-notifications"]'],
      ['profile-menu', '[data-action="toggle-profile"]']
    ];
    panels.forEach(([id, triggerSel]) => {
      const panel = document.getElementById(id);
      if (!panel || panel === except) return;
      panel.hidden = true;
      const trigger = document.querySelector(triggerSel);
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
    const results = document.getElementById('search-results');
    if (results && results !== except) {
      results.hidden = true;
      const input = document.getElementById('global-search');
      if (input) input.setAttribute('aria-expanded', 'false');
    }
  }

  function togglePopover(panelId, triggerSel) {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    const willOpen = panel.hidden;
    closeAllPopovers(willOpen ? panel : null);
    panel.hidden = !willOpen;
    const trigger = document.querySelector(triggerSel);
    if (trigger) trigger.setAttribute('aria-expanded', String(willOpen));
  }

  const SEARCH_ITEMS = [
    { page: 'overview', title: 'Overview', meta: 'Workspace home · KPIs and trends', iconName: 'i-grid', keywords: 'home dashboard summary kpi sessions email campaigns' },
    { page: 'website', title: 'Website & Search', meta: 'GA4-style sessions and search queries', iconName: 'i-globe', keywords: 'website sessions search console queries google' },
    { page: 'social', title: 'Social Media', meta: 'Impressions, engagements and followers', iconName: 'i-users', keywords: 'social instagram linkedin engagement followers' },
    { page: 'youtube', title: 'YouTube Analytics', meta: 'Views, watch hours and subscribers', iconName: 'i-video', keywords: 'youtube video views watch hours subscribers' },
    { page: 'email', title: 'Email Analytics', meta: 'Open rate, delivered and unique opens', iconName: 'i-mail', keywords: 'email flodesk open rate delivered newsletter' },
    { page: 'fundraising', title: 'Fundraising Analytics', meta: 'Raised, average gift and channel mix', iconName: 'i-heart', keywords: 'fundraising razorpay donations gifts revenue inr' },
    { page: 'campaigns', title: 'Campaign Performance', meta: 'Reach, conversions and campaign status', iconName: 'i-megaphone', keywords: 'campaign performance reach conversions status' },
    { page: 'reports', title: 'Reports', meta: 'Build, download and print a brief', iconName: 'i-report', keywords: 'report builder export markdown html print pdf brief' },
    { page: 'data', title: 'Data Management', meta: 'Upload CSV samples and manage datasets', iconName: 'i-database', keywords: 'data upload import csv sample validation manage reset' },
    { page: 'data', title: 'Upload website sessions', meta: 'Manual CSV upload · Website sessions', iconName: 'i-upload', keywords: 'upload website sessions csv import', upload: 'website' },
    { page: 'data', title: 'Upload email open rate', meta: 'Manual CSV upload · Email open rate', iconName: 'i-upload', keywords: 'upload email open rate csv flodesk', upload: 'email' },
    { page: 'data', title: 'Upload search visibility', meta: 'Manual CSV upload · Search visibility', iconName: 'i-upload', keywords: 'upload search queries csv', upload: 'search' }
  ];

  let searchResults = [];
  let searchIndex = -1;

  function renderSearchResults(query) {
    const resultsPanel = document.getElementById('search-results');
    const input = document.getElementById('global-search');
    if (!resultsPanel || !input) return;
    const q = String(query || '').trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    searchResults = SEARCH_ITEMS.filter((item) => {
      if (!tokens.length) return ['overview', 'website', 'social', 'youtube', 'email', 'data'].includes(item.page) && !item.upload;
      const haystack = `${item.title} ${item.meta} ${item.keywords}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    }).slice(0, 7);
    searchIndex = -1;
    if (!searchResults.length) {
      resultsPanel.innerHTML = '<div class="search-empty">No matching sections or datasets.</div>';
    } else {
      resultsPanel.innerHTML = searchResults.map((item, i) => `<button type="button" class="search-result" data-search-index="${i}">
        <span class="search-result-icon">${icon(item.iconName)}</span>
        <span><strong>${esc(item.title)}</strong><span>${esc(item.meta)}</span></span>
      </button>`).join('');
    }
    resultsPanel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function highlightSearchResult(delta) {
    const buttons = [...document.querySelectorAll('.search-result')];
    if (!buttons.length) return;
    searchIndex = (searchIndex + delta + buttons.length) % buttons.length;
    buttons.forEach((btn, i) => btn.classList.toggle('is-selected', i === searchIndex));
    buttons[searchIndex].scrollIntoView({ block: 'nearest' });
  }

  function chooseSearchResult(index) {
    const item = searchResults[index];
    if (!item) return;
    closeAllPopovers();
    const input = document.getElementById('global-search');
    if (input) input.value = '';
    if (item.upload) {
      state.ui.uploadKey = item.upload;
      navigate('data');
      showToast(`Upload target set to ${DATASETS[item.upload].name}. Use Choose file to pick a CSV.`, 'sample');
    } else {
      navigate(item.page);
    }
  }

  function closeSidebar() {
    const shell = document.getElementById('app-shell');
    if (shell) shell.classList.remove('sidebar-open');
  }

  function openSidebar() {
    const shell = document.getElementById('app-shell');
    if (shell) shell.classList.add('sidebar-open');
  }

  function openFilePicker() {
    const input = document.getElementById('file-input');
    if (input) input.click();
  }

  /* ---------- Login ---------- */
  function getSavedSession() {
    try {
      const local = JSON.parse(localStorage.getItem(LS_SESSION) || 'null');
      if (local && local.email) return local;
      const session = JSON.parse(sessionStorage.getItem(SS_SESSION) || 'null');
      if (session && session.email) return session;
    } catch (err) {
      return null;
    }
    return null;
  }

  function showApp(email) {
    state.ui.userEmail = email || 'analyst@cws.local';
    const login = document.getElementById('login-view');
    const shell = document.getElementById('app-shell');
    if (login) login.hidden = true;
    if (shell) shell.hidden = false;
    const emailEl = document.getElementById('profile-email');
    if (emailEl) emailEl.textContent = state.ui.userEmail;
    updateSidebarDataMode();
    navigate('overview');
  }

  function showLogin() {
    const login = document.getElementById('login-view');
    const shell = document.getElementById('app-shell');
    if (shell) shell.hidden = true;
    if (login) login.hidden = false;
    closeAllPopovers();
    const err = document.getElementById('login-error');
    if (err) err.hidden = true;
  }

  function signIn(email, remember) {
    const session = { email, signedInAt: new Date().toISOString() };
    try {
      localStorage.removeItem(LS_SESSION);
      sessionStorage.removeItem(SS_SESSION);
      if (remember) localStorage.setItem(LS_SESSION, JSON.stringify(session));
      else sessionStorage.setItem(SS_SESSION, JSON.stringify(session));
    } catch (err) {
      /* Storage can be unavailable in strict browser modes; the session still works in memory. */
    }
    showApp(email);
    showToast(`Signed in to the local workspace as ${email}.`, 'success');
  }

  function signOut() {
    try {
      localStorage.removeItem(LS_SESSION);
      sessionStorage.removeItem(SS_SESSION);
    } catch (err) {
      /* Ignore storage restrictions. */
    }
    state.ui.userEmail = '';
    showLogin();
  }

  function initLogin() {
    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    const remember = document.getElementById('remember-device');
    const errorEl = document.getElementById('login-error');
    const demoBtn = document.getElementById('demo-login');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = String(emailInput?.value || '').trim();
        const password = String(passInput?.value || '');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (errorEl) {
            errorEl.textContent = 'Enter a valid work email address, for example analyst@cws.local.';
            errorEl.hidden = false;
          }
          emailInput?.focus();
          return;
        }
        if (password.length < 6) {
          if (errorEl) {
            errorEl.textContent = 'Enter a password with at least 6 characters.';
            errorEl.hidden = false;
          }
          passInput?.focus();
          return;
        }
        if (errorEl) errorEl.hidden = true;
        signIn(email, Boolean(remember?.checked));
      });
    }
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        if (errorEl) errorEl.hidden = true;
        if (emailInput) emailInput.value = 'analyst@cws.local';
        signIn('analyst@cws.local', Boolean(remember?.checked));
      });
    }
  }

  

  /* ---------- Global events ---------- */
  function handlePrefClick(pref, value) {
    if (pref === 'overviewMode' && ['area', 'bars'].includes(value)) state.prefs.overviewMode = value;
    else if (pref === 'socialMode' && ['grouped', 'stacked'].includes(value)) state.prefs.socialMode = value;
    else if (pref === 'fundraisingMode' && ['stacked', 'grouped'].includes(value)) state.prefs.fundraisingMode = value;
    else if (pref === 'campaignFilter' && ['all', 'Active', 'Completed'].includes(value)) state.prefs.campaignFilter = value;
    else if (pref === 'websiteTrend' && ['daily', 'monthly'].includes(value)) state.prefs.websiteTrend = value;
    else return;
    persist();
    renderPage(state.page);
  }

  function handleGenerateReport() {
    const titleInput = document.getElementById('report-title');
    const title = String(titleInput?.value || state.prefs.reportTitle || '').trim() || 'CWS Communications Performance Brief';
    const sectionIds = [...document.querySelectorAll('[data-report-section]:checked')].map((el) => el.value);
    if (!sectionIds.length) {
      showToast('Select at least one section before generating a report.', 'error');
      return;
    }
    state.prefs.reportTitle = title;
    state.prefs.reportSections = sectionIds;
    const report = buildReport({
      title,
      sectionIds,
      reportType: state.prefs.reportType,
      periodSpec: reportPeriodSpec()
    });
    state.reports.unshift(report);
    if (state.reports.length > 5) state.reports.length = 5;
    state.ui.currentReport = report;
    persist();
    renderPage('reports');
    showToast(`Report generated with ${sectionIds.length} sections and saved in this browser.`, 'success');
  }

  function performResetSamples() {
    state.datasets = defaultDatasets();
    state.uploads = [];
    state.refreshes = [];
    state.meta.sampleLoadedAt = new Date().toISOString();
    state.ui.dismissedUploads = {};
    state.ui.lastUpload = { ok: true, filename: 'sample pack', message: 'All seven datasets restored to the bundled sample files.', dataset: 'website' };
    state.ui.currentReport = null;
    persist();
    updateSidebarDataMode();
    updatePeriodChrome();
    renderPage(state.page);
    showToast('Sample pack restored for all seven datasets.', 'success');
  }

  function requestResetSamples() {
    openConfirmDialog({
      title: 'Reset all datasets to the sample pack?',
      body: 'This restores all seven synthetic sample datasets and clears upload and refresh history. Saved reports stay in this browser. This action cannot be undone.',
      confirmLabel: 'Reset to sample pack',
      onConfirm: performResetSamples
    });
  }

  const PERIOD_PRESETS = ['all', 'last7', 'last30', 'last90', 'this_month', 'previous_month', 'custom'];

  function periodChromeNote(spec) {
    const bits = [spec.label, `${spec.days} ${spec.days === 1 ? 'day' : 'days'}`];
    if (spec.compare) bits.push(spec.previousLabel ? `vs ${spec.previousLabel}` : `vs ${spec.prevLabel}`);
    return bits.join(' · ');
  }

  function updatePeriodChrome() {
    const spec = getPeriodSpec();
    const banner = document.getElementById('transparency-banner');
    if (banner) {
      const label = transparencyLabel();
      banner.textContent = label;
      banner.classList.toggle('is-imported', label === IMPORTED_BANNER);
    }
    const chipLabel = document.getElementById('period-chip-label');
    const chipNote = document.getElementById('period-chip-note');
    if (chipLabel) chipLabel.textContent = spec.label;
    if (chipNote) chipNote.textContent = spec.preset === 'all' ? 'all dates' : (spec.preset === 'custom' ? 'custom' : (state.prefs.period === 'previous_month' || state.prefs.period === 'this_month' ? 'preset' : `${spec.days}d`));
    const presetSelect = document.getElementById('period-preset');
    if (presetSelect) presetSelect.value = spec.preset;
    const startInput = document.getElementById('period-start');
    const endInput = document.getElementById('period-end');
    if (startInput) {
      startInput.value = state.prefs.customStart || spec.start;
      startInput.disabled = spec.preset !== 'custom';
    }
    if (endInput) {
      endInput.value = state.prefs.customEnd || spec.end;
      endInput.disabled = spec.preset !== 'custom';
    }
    const compareBox = document.getElementById('compare-period');
    if (compareBox) compareBox.checked = Boolean(state.prefs.compare);
    const rangeLabel = document.getElementById('period-range-label');
    if (rangeLabel) rangeLabel.textContent = periodChromeNote(spec);
    const sourceNote = document.getElementById('period-source-note');
    if (sourceNote) sourceNote.textContent = anySyntheticActive() ? 'Synthetic sample active' : 'Imported CSV data active';
  }

  function applyPeriodPreset(preset) {
    if (!PERIOD_PRESETS.includes(preset)) preset = 'all';
    state.prefs.period = preset;
    if (preset === 'custom') {
      if (!validDateString(state.prefs.customStart) || !validDateString(state.prefs.customEnd) || state.prefs.customStart > state.prefs.customEnd) {
        const range = allDatedRange();
        state.prefs.customStart = range.start;
        state.prefs.customEnd = range.end;
      }
    }
    state.ui.currentReport = null;
    persist();
    updatePeriodChrome();
    renderPage(state.page);
    if (preset !== 'custom') {
      showToast(`Reporting period set to ${getPeriodSpec().label}.`, 'sample');
    }
  }

  function applyCustomPeriod() {
    const startInput = document.getElementById('period-start');
    const endInput = document.getElementById('period-end');
    const s = startInput ? startInput.value : state.prefs.customStart;
    const e = endInput ? endInput.value : state.prefs.customEnd;
    if (!validDateString(s) || !validDateString(e)) {
      showToast('Choose both a valid start and end date for the custom range.', 'error');
      return;
    }
    if (s > e) {
      showToast('Custom range start must be on or before the end date.', 'error');
      return;
    }
    state.prefs.period = 'custom';
    state.prefs.customStart = s;
    state.prefs.customEnd = e;
    state.ui.currentReport = null;
    persist();
    updatePeriodChrome();
    renderPage(state.page);
    showToast(`Reporting period set to ${getPeriodSpec().label}.`, 'success');
  }

  function handleSortCampaigns(key) {
    if (!key) return;
    if (state.prefs.campaignSortKey === key) {
      state.prefs.campaignSortDir = state.prefs.campaignSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.prefs.campaignSortKey = key;
      state.prefs.campaignSortDir = ['campaign_name', 'primary_channel', 'start_date', 'end_date', 'status'].includes(key) ? 'asc' : 'desc';
    }
    persist();
    renderPage('campaigns');
  }

  function bindPeriodToolbar() {
    const presetSelect = document.getElementById('period-preset');
    if (presetSelect) {
      presetSelect.addEventListener('change', () => {
        const value = presetSelect.value;
        if (value === 'custom') {
          applyPeriodPreset('custom');
          showToast('Custom date range selected. Choose start and end dates, then Apply.', 'sample');
        } else {
          applyPeriodPreset(value);
        }
      });
    }
    const applyBtn = document.getElementById('period-apply');
    if (applyBtn) applyBtn.addEventListener('click', applyCustomPeriod);
    const compareBox = document.getElementById('compare-period');
    if (compareBox) {
      compareBox.addEventListener('change', () => {
        state.prefs.compare = compareBox.checked;
        state.ui.currentReport = null;
        persist();
        updatePeriodChrome();
        renderPage(state.page);
        showToast(compareBox.checked ? 'Previous-period comparison enabled. Previous rows appear only where valid data exists.' : 'Previous-period comparison disabled.', 'sample');
      });
    }
    const startInput = document.getElementById('period-start');
    const endInput = document.getElementById('period-end');
    [startInput, endInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && state.prefs.period === 'custom') {
          e.preventDefault();
          applyCustomPeriod();
        }
      });
    });
  }

  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const prefBtn = target.closest('[data-pref]');
    if (prefBtn) {
      handlePrefClick(prefBtn.dataset.pref, prefBtn.dataset.value);
      return;
    }

    const emailBtn = target.closest('[data-email-index]');
    if (emailBtn) {
      const idx = Number(emailBtn.dataset.emailIndex);
      if (Number.isInteger(idx)) {
        state.prefs.selectedEmail = idx;
        persist();
        renderPage('email');
      }
      return;
    }

    const searchResult = target.closest('[data-search-index]');
    if (searchResult) {
      chooseSearchResult(Number(searchResult.dataset.searchIndex));
      return;
    }

    const pageBtn = target.closest('[data-page]');
    if (pageBtn) {
      navigate(pageBtn.dataset.page);
      return;
    }

    const uploadTrigger = target.closest('[data-upload]');
    if (uploadTrigger) {
      state.ui.uploadKey = uploadTrigger.dataset.upload;
      openFilePicker();
      return;
    }

    const reportItem = target.closest('[data-report-id]');
    if (reportItem) {
      const found = state.reports.find((r) => r.id === reportItem.dataset.reportId);
      if (found) {
        state.ui.currentReport = found;
        renderPage('reports');
        showToast(`Loaded saved report: ${found.title}.`, 'sample');
      }
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === 'open-sidebar') { openSidebar(); return; }
      if (action === 'close-sidebar') { closeSidebar(); return; }
      if (action === 'toggle-notifications') { togglePopover('notifications-panel', '[data-action="toggle-notifications"]'); return; }
      if (action === 'toggle-profile') { togglePopover('profile-menu', '[data-action="toggle-profile"]'); return; }
      if (action === 'sign-out') { closeModal(); closeConfirmDialog(); signOut(); return; }
      if (action === 'quick-upload') {
        state.ui.uploadKey = 'website';
        navigate('data');
        openFilePicker();
        return;
      }
      if (action === 'browse-upload') {
        const select = document.getElementById('upload-dataset');
        if (select) state.ui.uploadKey = select.value;
        openFilePicker();
        return;
      }
      if (action === 'generate-report') { handleGenerateReport(); return; }
      if (action === 'download-md') { downloadReport('md'); return; }
      if (action === 'download-html') { downloadReport('html'); return; }
      if (action === 'download-csv') { downloadReport('csv'); return; }
      if (action === 'print-report' || action === 'download-pdf') { printReport(); return; }
      if (action === 'reset-samples') { requestResetSamples(); return; }
      if (action === 'reset-period') { applyPeriodPreset('all'); state.prefs.compare = false; persist(); updatePeriodChrome(); renderPage(state.page); return; }
      if (action === 'clear-upload-result') { clearUploadResult(actionEl.dataset.dataset || null); return; }
      if (action === 'refresh-source') { recordRefresh(actionEl.dataset.source); return; }
      if (action === 'open-campaign') { openCampaignModal(actionEl.dataset.campaign); return; }
      if (action === 'open-video') { openVideoModal(actionEl.dataset.video); return; }
      if (action === 'close-modal') { closeModal(); return; }
      if (action === 'compare-campaign') {
        const name = actionEl.dataset.campaign;
        let selected = Array.isArray(state.prefs.campaignCompare) ? state.prefs.campaignCompare.slice() : [];
        if (!selected.includes(name)) {
          if (selected.length >= 3) {
            showToast('Compare up to three campaigns at a time.', 'sample');
            return;
          }
          selected.push(name);
          state.prefs.campaignCompare = selected;
          persist();
          closeModal();
          if (state.page === 'campaigns') renderPage('campaigns');
          showToast('Campaign added to comparison.', 'success');
        } else {
          showToast('That campaign is already in the comparison.', 'sample');
        }
        return;
      }
      if (action === 'clear-compare') {
        state.prefs.campaignCompare = [];
        persist();
        renderPage('campaigns');
        return;
      }
      if (action === 'compare-top') {
        const m = computeMetrics();
        const top = m.filteredCampaigns.slice().sort((a, b) => b.audience_reached - a.audience_reached).slice(0, 2);
        if (top.length < 2) {
          showToast('At least two campaigns in the current view are needed to compare.', 'sample');
          return;
        }
        state.prefs.campaignCompare = top.map((c) => c.campaign_name);
        persist();
        renderPage('campaigns');
        showToast('Top two campaigns selected for comparison.', 'success');
        return;
      }
      if (action === 'sort-campaigns') { handleSortCampaigns(actionEl.dataset.campaignSort); return; }
      if (action === 'clear-campaign-filters') {
        state.prefs.campaignSearch = '';
        state.prefs.campaignPlatform = 'all';
        state.prefs.campaignFilter = 'all';
        persist();
        renderPage('campaigns');
        return;
      }
      if (action === 'confirm-cancel') { closeConfirmDialog(); return; }
      if (action === 'confirm-accept') {
        const fn = pendingConfirmAction;
        closeConfirmDialog();
        if (fn) fn();
        return;
      }
    }

    if (!target.closest('.popover-anchor') && !target.closest('.search-wrap')) {
      closeAllPopovers();
    }
  });

  document.addEventListener('change', (e) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.id === 'file-input') {
      const file = target.files?.[0];
      target.value = '';
      if (file) handleFile(file);
    }
  });

  document.addEventListener('input', (e) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.id === 'global-search') {
      renderSearchResults(target.value);
    }
  });

  function initSearch() {
    const input = document.getElementById('global-search');
    if (!input) return;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightSearchResult(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightSearchResult(-1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (searchIndex >= 0) chooseSearchResult(searchIndex);
        else if (searchResults.length) chooseSearchResult(0);
      } else if (e.key === 'Escape') {
        closeAllPopovers();
        input.blur();
      }
    });
    input.addEventListener('focus', () => renderSearchResults(input.value));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement) && !(e.target instanceof HTMLSelectElement)) {
      const input = document.getElementById('global-search');
      if (input && !document.getElementById('app-shell')?.hidden) {
        e.preventDefault();
        input.focus();
      }
    }
    if (e.key === 'Escape') {
      closeModal();
      closeConfirmDialog();
      closeSidebar();
      closeAllPopovers();
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element) {
      const videoCard = e.target.closest('[data-action="open-video"]');
      if (videoCard) {
        e.preventDefault();
        openVideoModal(videoCard.dataset.video);
      }
    }
  });

  function hideTooltip() {
    const tip = document.getElementById('chart-tooltip');
    if (tip) tip.hidden = true;
  }

  /* ---------- Boot ---------- */
  function boot() {
    initLogin();
    initSearch();
    bindPeriodToolbar();
    updateSidebarDataMode();
    updatePeriodChrome();
    const session = getSavedSession();
    if (session) {
      showApp(session.email);
    } else {
      showLogin();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
