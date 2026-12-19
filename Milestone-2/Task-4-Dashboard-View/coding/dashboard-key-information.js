'use strict';

/**
 * Milestone 2, Task 4, Subtask 1 — Choose the dashboard's key information.
 *
 * Single source of truth for the first dashboard's selected measures, intended
 * chart or display for each, intended users and purpose, deferred measures,
 * and data safety rules. Built only from the agreed Task 1 metric definitions
 * and source map, and from the collection routes implemented in Task 2 and
 * Task 3. Nothing in this register claims live CWS platform access.
 */

const TASK_REF = 'TS2556';
const MILESTONE = 'Milestone 2';
const TASK_NAME = 'Task 4: Build the dashboard view';
const SUBTASK_NAME = "Subtask 1: Choose the dashboard's key information";
const RUBRIC = 'Dashboard and data safety (20)';

const REPORTING_MONTH = '2026-11';
const REPORTING_MONTH_LABEL = 'November 2026';
const REPORTING_MONTH_RULE = 'Standard calendar month in IST';
const DAYS_IN_REPORTING_MONTH = 30;

const DASHBOARD_VIEW_ID = 'FIRST_DASHBOARD_VIEW';
const DASHBOARD_VIEW_TITLE = 'First dashboard view — CWS Communications Analytics';

const DATA_LABELS = {
  WEBSITE_SESSIONS: 'SYNTHETIC DATASET.',
  WEBSITE_SESSIONS_DISCLAIMER:
    'SYNTHETIC DATASET. Daily website session values are generated locally by a synthetic GA4-style test source.',
  EMAIL_OPEN_RATE: 'SIMULATED',
  EMAIL_OPEN_RATE_DISCLAIMER:
    'SIMULATED SAMPLE. These campaign-level email metrics are fictional and are not real CWS Flodesk data or live platform data.',
  LIVE_GA4_STATUS: 'PENDING_AUTHORIZATION',
  LIVE_GA4_LABEL: 'LIVE GA4: PENDING AUTHORIZATION',
  LIVE_FLODESK_STATUS: 'NOT_CONNECTED',
  LIVE_FLODESK_LABEL: 'LIVE FLODESK: NOT CONNECTED',
  PREVIEW_BANNER: 'INTENDED DISPLAY PLAN — PLANNING PREVIEW WITH LABELLED SYNTHETIC / SIMULATED DATA',
};

const SELECTION_CRITERIA = [
  {
    id: 'C-01',
    criterion: 'Agreed Version 1 core measure',
    description:
      'The measure must be one of the seven Version 1 core metrics selected in Task 1 Subtask 2 and formally defined in Task 1 Subtask 3, so the first dashboard stays inside the agreed metric set.',
  },
  {
    id: 'C-02',
    criterion: 'Implemented and tested collection route in Milestone 2',
    description:
      'The measure must already have a working, locally tested collection route from Milestone 2 (automatic source in Task 2 or manual CSV import in Task 3) with a validated aggregate record available for the reporting month.',
  },
  {
    id: 'C-03',
    criterion: 'Aggregate-only data that passes the privacy boundary',
    description:
      'Only aggregate counts or percentages may be displayed; no donor or subscriber names, emails, phones, addresses, IDs, or individual records may be requested, stored, or shown.',
  },
  {
    id: 'C-04',
    criterion: 'Can be shown honestly with visible source, refresh, label, and period',
    description:
      'Every display must be able to show its source platform, collection mode, last refresh information, data label, and IST calendar-month reporting period without inventing a live connection.',
  },
  {
    id: 'C-05',
    criterion: 'Clear chart or display exists for the data shape and user question',
    description:
      'The data grain and unit must support a clear, standard chart or display that answers a specific Media and Outreach question without misleading scales or cross-platform blending.',
  },
];

const SELECTED_MEASURES = [
  {
    displayId: 'D1',
    order: 1,
    measureKey: 'website_sessions',
    measureName: 'Website Sessions',
    sourcePlatform: 'Google Analytics 4 (GA4)',
    sourceShort: 'GA4',
    unit: 'sessions',
    priorityInAgreedPlan: 'High — Version 1 core measure',
    definition:
      'Total user visit sessions initiated on the CWS website across all acquisition channels (Task 1 Subtask 3, Section 4.1; official GA4 session_start definition; one person can start several sessions, so sessions are not users).',
    agreedDefinitionRef: 'M2 Task 1 Subtask 3 — Section 4.1 Website Sessions',
    sourceMapRef: 'M2 Task 1 Subtask 4 — Section 4.1 Website Sessions (GA4)',
    reportingPeriod: {
      month: REPORTING_MONTH,
      label: REPORTING_MONTH_LABEL,
      rule: REPORTING_MONTH_RULE,
      completeness: '30 of 30 days reported — complete calendar month',
      timezoneNote: 'GA4 property time zone confirmation pending CWS (Task 1 Subtask 3, Section 6.1)',
    },
    source: {
      platform: 'Google Analytics 4 (GA4)',
      agreedRoute: 'Authorized GA4 Data API v1 (read-only OAuth 2.0) with GA4 standard report CSV fallback — proposed, needs CWS confirmation',
      implementedRoute:
        'M2 Task 2 automatic source refresh workflow: POST /api/refresh/website-sessions (Express + PostgreSQL analytics.website_sessions); synthetic GA4-style test source for local testing',
      collectionMode: 'AUTOMATIC_SOURCE',
      collectionModeLabel: 'AUTOMATIC SOURCE · SYNTHETIC TEST ROUTE',
      refreshMode: 'AUTOMATIC',
      refreshLabel: 'AUTOMATIC SOURCE REFRESH',
      agreedRefreshCadence: 'Proposed weekly retrieval with monthly consolidation — Needs Confirmation with CWS',
      dataLabel: DATA_LABELS.WEBSITE_SESSIONS,
      liveStatus: DATA_LABELS.LIVE_GA4_STATUS,
      liveStatusLabel: DATA_LABELS.LIVE_GA4_LABEL,
      disclaimer: DATA_LABELS.WEBSITE_SESSIONS_DISCLAIMER,
      evidenceFiles: [
        'M2 Task 2 — data/synthetic-ga4-website-sessions.csv (60 fictional daily records)',
        'M2 Task 2 — docs/Hexaverse_Milestone_2_Task_2_Subtask_4.md (8/8 checks, 37/37 tests)',
      ],
    },
    intendedDisplay: {
      displayId: 'D1',
      displayName: 'Website Sessions panel',
      combination: 'Monthly KPI summary card + daily trend line chart + accessible daily data table',
      primaryChartType: 'line',
      primaryChartTypeLabel: 'Single-series daily line chart',
      kpiCard: {
        label: 'WEBSITE SESSIONS — MONTHLY TOTAL',
        metric: 'Website Sessions',
        valueExpression: 'SUM(sessions) across all days of the reporting month',
        unit: 'sessions',
        comparisonRule:
          'Month-over-month comparison is shown only when both calendar months are complete and validated; it is never inferred from a partial month.',
        caption: 'November 2026 · 30 of 30 days reported · SYNTHETIC DATASET.',
      },
      chart: {
        title: 'Website Sessions by day — November 2026',
        chartType: 'line',
        chartTypeLabel: 'Single-series daily line chart',
        dataGrain: 'One point per reporting date (day) in November 2026 — 30 points',
        xAxis: 'Reporting date 2026-11-01 to 2026-11-30 (day of month tick labels at 1, 7, 14, 21, 28, 30)',
        yAxis: 'Website Sessions (count), linear scale starting at 0',
        series: ['Sessions'],
        ordering: 'Chronological by reporting date ascending',
        valueLabels: 'Exact date and session count on hover/focus and in the accessible data table',
        zeroBaseline: true,
        textAlternative: 'Daily data table (reporting date and sessions) shown with the chart',
      },
      whyThisDisplay:
        'Thirty daily observations form a time series, so a single-series line chart makes day-to-day movement, weekend dips and mid-month peaks visible at a glance. The KPI card gives the monthly headline total that the Media and Outreach team reports. One series keeps one platform and one unit on one axis, and a zero-based y-axis prevents exaggerated swings.',
      avoid: [
        'Do not plot a second platform or unit on the same chart and never add GA4 sessions to Google Search Console clicks.',
        'Do not use a pie or donut chart: daily sessions are a time series, not parts of a whole.',
        'Do not truncate the y-axis or use 3D effects; keep the scale linear from zero.',
        'Do not fill missing days with zero; show "No data for this day" and flag the gap.',
        'Do not present synthetic values as real CWS analytics; keep the SYNTHETIC DATASET. label and pending live status visible.',
      ],
    },
    intendedUsers: [
      {
        role: 'CWS Media and Outreach team',
        usage: 'Primary — day-to-day monthly reporting user',
        whatTheyDoWithIt:
          'Reviews the monthly website traffic baseline and checks whether outreach activity or media coverage coincided with traffic changes.',
      },
      {
        role: 'CWS Media Lead',
        usage: 'Reviewer — verifies the monthly figure',
        whatTheyDoWithIt: 'Spot-checks the displayed monthly total against the native GA4 summary once live access and the report are confirmed.',
      },
      {
        role: 'CWS leadership',
        usage: 'Secondary — occasional headline reader',
        whatTheyDoWithIt: 'Reads the monthly traffic total as one separate channel headline; never combined with other platform totals.',
      },
    ],
    whatItHelpsUnderstand: [
      'How many website sessions were initiated on the CWS website during the calendar month — a single baseline for overall website traffic that the Media and Outreach team currently compiles by hand.',
      'Whether visitor activity was steady, rising or falling across the days of the month, including weekend dips and mid-month peaks that may line up with a campaign, newsletter or media mention.',
      'How the latest complete month compares with the previous complete month at headline level once a second validated month exists.',
    ],
    whatItDoesNotTell: [
      'It does not count unique people: one visitor can start several sessions in a month, so sessions are not users or unique visitors.',
      'It does not break down traffic by acquisition channel and is never added to Google Search Console clicks, Instagram reach, YouTube views or any other platform metric.',
      'Synthetic values are for interface and workflow testing only and are not real CWS analytics.',
    ],
    safetyTags: ['DS-01', 'DS-02', 'DS-03', 'DS-04', 'DS-06', 'DS-07', 'DS-08', 'DS-09', 'DS-10', 'DS-11'],
  },
  {
    displayId: 'D2',
    order: 2,
    measureKey: 'email_open_rate',
    measureName: 'Email Open Rate',
    sourcePlatform: 'Flodesk',
    sourceShort: 'Flodesk',
    unit: 'percentage (%)',
    priorityInAgreedPlan: 'Medium — Version 1 core measure',
    definition:
      'Percentage of delivered campaign emails opened by subscribers during the reporting period, based on Flodesk reported campaign statistics (Task 1 Subtask 3, Section 4.5). The official monthly roll-up and unique versus total open basis remain Needs confirmation from CWS.',
    agreedDefinitionRef: 'M2 Task 1 Subtask 3 — Section 4.5 Email Open Rate',
    sourceMapRef: 'M2 Task 1 Subtask 4 — Section 4.5 Email Open Rate (Flodesk)',
    reportingPeriod: {
      month: REPORTING_MONTH,
      label: REPORTING_MONTH_LABEL,
      rule: 'Calendar month in IST covering campaigns sent within the month',
      completeness: '5 campaigns sent between 2026-11-04 and 2026-11-28',
      timezoneNote: 'Flodesk export time zone and late-open cut-off pending CWS (Task 3 Subtask 1, Assumption A-05)',
    },
    source: {
      platform: 'Flodesk',
      agreedRoute: 'Documented Flodesk campaign dashboard review or monthly aggregate CSV export/import (do not assume the Flodesk v1 REST API exposes campaign open statistics) — proposed, needs CWS confirmation',
      implementedRoute:
        'M2 Task 3 manual CSV import route: POST /api/manual-imports/flodesk-email-open-rate → validated 8-column campaign template → in-memory manual import store → GET /api/dashboard/email-open-rate',
      collectionMode: 'MANUAL_CSV_IMPORT',
      collectionModeLabel: 'MANUAL IMPORT · FLODESK CAMPAIGN PERFORMANCE CSV',
      refreshMode: 'MANUAL',
      refreshLabel: 'MANUAL REFRESH',
      agreedRefreshCadence: 'Manual monthly CSV export/import shortly after month-end — Proposed, Needs Confirmation with CWS',
      dataLabel: DATA_LABELS.EMAIL_OPEN_RATE,
      liveStatus: DATA_LABELS.LIVE_FLODESK_STATUS,
      liveStatusLabel: DATA_LABELS.LIVE_FLODESK_LABEL,
      disclaimer: DATA_LABELS.EMAIL_OPEN_RATE_DISCLAIMER,
      privacy:
        'Campaign-level aggregates only through the exact 8-column import contract; any personal-data column or value rejects the whole file; zero subscriber or donor names, emails, phones, or IDs.',
      formulaNote:
        'Monthly headline uses a demonstration weighted aggregation pending CWS confirmation (Task 3 Subtask 1, Assumption A-04); the official monthly aggregation method is not yet approved.',
      evidenceFiles: [
        'M2 Task 3 — coding/samples/flodesk-email-open-rate-2026-11-SIMULATED.csv (5 fictional campaigns)',
        'M2 Task 3 — coding/dashboard-verification-evidence.txt (15/15 checks, 55/55 tests)',
      ],
    },
    intendedDisplay: {
      displayId: 'D2',
      displayName: 'Email Open Rate panel',
      combination:
        'Featured percentage KPI card + campaign comparison horizontal bar chart + accessible campaign table',
      primaryChartType: 'horizontal_bar',
      primaryChartTypeLabel: 'Horizontal bar chart — one bar per campaign, ordered by send date',
      kpiCard: {
        label: 'EMAIL OPEN RATE — MONTHLY HEADLINE (DEMONSTRATION AGGREGATION)',
        metric: 'Email Open Rate',
        valueExpression:
          'Weighted demonstration aggregation: SUM(unique_opens) / SUM(emails_delivered) * 100, rounded to two decimals',
        unit: 'percentage (%)',
        formula: 'SUM(unique_opens) / SUM(emails_delivered) * 100',
        formulaStatus: 'DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION',
        caption:
          'November 2026 · 5 campaigns · 20,450 emails delivered · 8,143 unique opens · SIMULATED',
      },
      chart: {
        title: 'Email Open Rate by campaign — November 2026',
        chartType: 'horizontal_bar',
        chartTypeLabel: 'Horizontal bar chart (one bar per campaign, ordered by send date)',
        dataGrain: 'One bar per campaign sent in November 2026 — 5 campaigns',
        xAxis: 'Open rate percentage, linear scale 0–100% starting at 0',
        yAxis: 'Campaign name, ordered by send date ascending (2026-11-04 to 2026-11-28)',
        series: ['Computed open rate % = unique_opens / emails_delivered * 100'],
        ordering: 'Chronological by send date ascending',
        valueLabels: 'Each bar shows its computed open rate to two decimals (for example 40.00%)',
        tooltip: 'Campaign name, send date, emails delivered, unique opens, reported and computed open rate',
        zeroBaseline: true,
        textAlternative:
          'Campaign table with campaign, send date, emails delivered, unique opens, reported rate, computed rate and match result',
      },
      whyThisDisplay:
        'A percentage headline card answers the first question — how many delivered campaign emails were opened this month — with the pending aggregation note attached. A horizontal bar chart compares a small number of named campaigns whose labels are long, and ordering bars by send date shows whether later campaigns in the month performed differently. A zero-based 0–100% axis avoids exaggerating gaps, and the campaign table supplies the exact counts as a text alternative.',
      avoid: [
        'Do not use a pie chart or stacked share: an open rate is a percentage of delivered emails, not a part of a monthly total.',
        'Do not use a line chart across campaigns: campaigns are discrete, irregularly spaced in time.',
        'Do not show subscriber-level or per-recipient data; only campaign aggregates are permitted.',
        'Do not present the monthly headline as an officially confirmed CWS figure; keep the demonstration aggregation label and Assumption A-04 visible.',
        'Do not invent total-opens or a different formula beyond the validated 8-column contract.',
      ],
    },
    intendedUsers: [
      {
        role: 'CWS Media and Outreach team',
        usage: 'Primary — day-to-day monthly reporting user',
        whatTheyDoWithIt:
          'Reviews newsletter engagement across the month and compares campaigns to adjust subject lines, timing and cadence ahead of fundraising appeals.',
      },
      {
        role: 'CWS Media & Outreach Operator',
        usage: 'Primary operator and maintainer',
        whatTheyDoWithIt:
          'Uploads the monthly Flodesk campaign CSV through the manual upload route and confirms reporting month, source and SIMULATED / approved data label.',
      },
      {
        role: 'CWS Media Lead',
        usage: 'Reviewer — verifies the monthly figure and campaign rows',
        whatTheyDoWithIt:
          'Spot-checks the displayed monthly figure and campaign rates against the Flodesk campaign dashboard or export once real access is approved.',
      },
    ],
    whatItHelpsUnderstand: [
      'The share of delivered campaign emails opened by subscribers during the month, as a single percentage headline (shown with the pending-aggregation limitation).',
      'Which email campaigns in the month earned higher or lower open rates — for example comparing the Giving Tuesday Reminder with the Volunteer Callout — so the team can see what subject lines, send dates or formats landed better.',
      'Whether open-rate engagement is moving up or down across months once multiple validated months are imported.',
    ],
    whatItDoesNotTell: [
      'It is a directional engagement indicator, not proof that a person read the email: mail-client image pre-loading (for example Apple Mail Privacy Protection) can inflate open rates.',
      'It is not subscriber-level behaviour and never includes subscriber names, email addresses, or individual opens.',
      'The monthly headline is a demonstration weighted aggregation pending CWS confirmation (Assumption A-04); the official monthly aggregation method is not yet approved (simple average of campaign rates would be 39.00%).',
      'It is not a fundraising outcome and is never blended with Total Donation Amount or Successful Donation Count.',
    ],
    safetyTags: ['DS-01', 'DS-02', 'DS-03', 'DS-04', 'DS-05', 'DS-06', 'DS-07', 'DS-08', 'DS-09', 'DS-10', 'DS-11'],
  },
];

// Full agreed Version 1 metric set from Task 1 Subtask 2/3/4, used to show the
// selection boundary. Exactly seven items are core metrics; YouTube Watch Time
// is a supporting measure and is not an eighth core metric.
const AGREED_MEASURES = [
  {
    measureKey: 'website_sessions',
    measureName: 'Website Sessions',
    sourcePlatform: 'Google Analytics 4 (GA4)',
    unit: 'sessions',
    isCoreMetric: true,
    priority: 'High',
    agreedRoute: 'Authorized API (with CSV fallback)',
    selectedForFirstDashboard: true,
    displayId: 'D1',
  },
  {
    measureKey: 'organic_search_clicks',
    measureName: 'Organic Search Clicks',
    sourcePlatform: 'Google Search Console (GSC)',
    unit: 'clicks',
    isCoreMetric: true,
    priority: 'High',
    agreedRoute: 'Authorized API (with CSV fallback)',
    selectedForFirstDashboard: false,
    displayId: null,
  },
  {
    measureKey: 'instagram_reach',
    measureName: 'Instagram Reach',
    sourcePlatform: 'Instagram',
    unit: 'accounts (unique)',
    isCoreMetric: true,
    priority: 'High',
    agreedRoute: 'Authorized API if eligible / CSV export',
    selectedForFirstDashboard: false,
    displayId: null,
  },
  {
    measureKey: 'youtube_video_views',
    measureName: 'YouTube Video Views',
    sourcePlatform: 'YouTube',
    unit: 'views',
    isCoreMetric: true,
    priority: 'Medium',
    agreedRoute: 'Authorized API (with CSV fallback)',
    selectedForFirstDashboard: false,
    displayId: null,
  },
  {
    measureKey: 'youtube_watch_time',
    measureName: 'YouTube Watch Time (hours)',
    sourcePlatform: 'YouTube',
    unit: 'hours',
    isCoreMetric: false,
    supportingOnly: true,
    priority: 'Supporting measure (not a core metric)',
    agreedRoute: 'Authorized API (with CSV fallback), subject to reliable field availability',
    selectedForFirstDashboard: false,
    displayId: null,
  },
  {
    measureKey: 'email_open_rate',
    measureName: 'Email Open Rate',
    sourcePlatform: 'Flodesk',
    unit: 'percentage (%)',
    isCoreMetric: true,
    priority: 'Medium',
    agreedRoute: 'Documented manual CSV export/import',
    selectedForFirstDashboard: true,
    displayId: 'D2',
  },
  {
    measureKey: 'total_donation_amount',
    measureName: 'Total Donation Amount (Aggregate)',
    sourcePlatform: 'Razorpay',
    unit: 'INR (₹)',
    isCoreMetric: true,
    priority: 'High',
    agreedRoute: 'Authorized aggregate API / Finance CSV',
    selectedForFirstDashboard: false,
    displayId: null,
  },
  {
    measureKey: 'successful_donation_count',
    measureName: 'Successful Donation Count (Aggregate)',
    sourcePlatform: 'Razorpay',
    unit: 'transaction count',
    isCoreMetric: true,
    priority: 'Medium',
    agreedRoute: 'Authorized aggregate API / Finance CSV',
    selectedForFirstDashboard: false,
    displayId: null,
  },
];

const DEFERRED_MEASURES = [
  {
    measureKey: 'organic_search_clicks',
    measureName: 'Organic Search Clicks',
    sourcePlatform: 'Google Search Console (GSC)',
    unit: 'clicks',
    isCoreMetric: true,
    reasonDeferred:
      'The agreed GSC Search Analytics API / Performance CSV route is proposed only: CWS property access and property type are unconfirmed and no Milestone 2 collection route or validated monthly clicks aggregate exists yet.',
    revisitWhen:
      'CWS confirms property access and a validated monthly clicks aggregate is ingested through an implemented route.',
  },
  {
    measureKey: 'instagram_reach',
    measureName: 'Instagram Reach',
    sourcePlatform: 'Instagram',
    unit: 'accounts (unique)',
    isCoreMetric: true,
    reasonDeferred:
      'Monthly unique reach must be an account-level figure and never a sum of post-level reach; CWS account type (Professional account and Facebook Page link) is unconfirmed and no collection route or validated reach value exists yet.',
    revisitWhen:
      'CWS confirms the account type and an account-level monthly reach figure is collected and validated.',
  },
  {
    measureKey: 'youtube_video_views',
    measureName: 'YouTube Video Views',
    sourcePlatform: 'YouTube',
    unit: 'views',
    isCoreMetric: true,
    reasonDeferred:
      'Channel ownership and OAuth authorization are unconfirmed and no collection route or validated monthly views total exists yet.',
    revisitWhen:
      'CWS confirms channel access and a validated monthly views total is ingested (with Watch Time only if its field is reliable).',
  },
  {
    measureKey: 'youtube_watch_time',
    measureName: 'YouTube Watch Time (hours)',
    sourcePlatform: 'YouTube',
    unit: 'hours',
    isCoreMetric: false,
    supportingOnly: true,
    reasonDeferred:
      'Supporting measure only (not an eighth core metric); it depends on the same unconfirmed YouTube channel access and reliable field availability as YouTube Video Views.',
    revisitWhen:
      'YouTube channel access is confirmed and estimatedMinutesWatched is reliably available and validated.',
  },
  {
    measureKey: 'total_donation_amount',
    measureName: 'Total Donation Amount (Aggregate)',
    sourcePlatform: 'Razorpay',
    unit: 'INR (₹)',
    isCoreMetric: true,
    reasonDeferred:
      'Mandatory CWS Finance/IT read-only approval and the accounting rules (gross vs net of fees, refunds, captured vs settled status) are unconfirmed; no collection route or approved aggregate total exists yet.',
    revisitWhen:
      'CWS Finance/IT approval is recorded and an approved pre-aggregated monthly INR total is validated.',
  },
  {
    measureKey: 'successful_donation_count',
    measureName: 'Successful Donation Count (Aggregate)',
    sourcePlatform: 'Razorpay',
    unit: 'transaction count',
    isCoreMetric: true,
    reasonDeferred:
      'Same Razorpay Finance/IT approval and transaction-status rules as Total Donation Amount are unconfirmed; no collection route or approved aggregate count exists yet, and the count must never be labelled unique donors.',
    revisitWhen:
      'CWS Finance/IT approval is recorded and an approved pre-aggregated monthly transaction count is validated.',
  },
];

const DATA_SAFETY_RULES = [
  {
    id: 'DS-01',
    topic: 'Aggregate-only data and personal-data exclusion',
    rule: 'Every selected display uses aggregate records only: daily session counts for Website Sessions and campaign-level email aggregates for Email Open Rate. No donor or subscriber names, emails, phones, addresses, IDs, or individual recipient or transaction rows may be requested, stored, or displayed.',
    enforcement:
      'Task 2 validates date + sessions only; Task 3 enforces the exact 8-column aggregate contract and rejects any PII column or value for the whole file.',
  },
  {
    id: 'DS-02',
    topic: 'No cross-platform totals or blending',
    rule: 'Each measure is shown in its own panel with its own platform and unit. GA4 Website Sessions (count) and Flodesk Email Open Rate (percentage) are never summed, stacked, averaged together, or combined into a blended headline.',
    enforcement:
      'Display register has one platform per panel (D1 GA4, D2 Flodesk); the preview has no combined metric card and tests assert no cross-platform total.',
  },
  {
    id: 'DS-03',
    topic: 'Source, refresh status and period visible on every display',
    rule: 'Each display shows its source platform, collection mode (automatic source or manual CSV), refresh status and last refresh information, and the IST calendar-month reporting period.',
    enforcement:
      'Register source metadata per display; preview renders a source/refresh fact list on D1 and D2 plus the status strip.',
  },
  {
    id: 'DS-04',
    topic: 'Honest data labels and live status',
    rule: 'Website Sessions carries the SYNTHETIC DATASET. label and live status LIVE GA4: PENDING AUTHORIZATION. Email Open Rate carries the SIMULATED label and live status LIVE FLODESK: NOT CONNECTED. No display claims a live platform connection or CWS approval.',
    enforcement:
      'Labels are part of each data file and register entry; preview header and each panel repeat them.',
  },
  {
    id: 'DS-05',
    topic: 'No invented official formula',
    rule: 'Email Open Rate monthly headline uses the labelled demonstration weighted aggregation SUM(unique_opens) / SUM(emails_delivered) * 100 pending CWS confirmation (Assumption A-04), with the simple-average transparency value (39.00%) disclosed and never hidden.',
    enforcement:
      'Register formulaStatus DEMONSTRATION_ONLY_PENDING_CWS_CONFIRMATION; preview and report show pending note and simple-average comparison.',
  },
  {
    id: 'DS-06',
    topic: 'Consistent IST calendar-month reporting period',
    rule: 'Both panels use the same complete calendar month (November 2026, IST) and show period completeness. Partial months are not presented as complete, and missing days or campaigns are flagged instead of being filled with zero.',
    enforcement:
      'Preview data validation checks 30 of 30 November days and 5 November campaigns; missing-day handling is a display rule.',
  },
  {
    id: 'DS-07',
    topic: 'Chart honesty: correct chart type, zero baseline, clear units',
    rule: 'Use a single-series line chart with a zero-based y-axis for daily sessions and a horizontal bar chart with a zero-based 0–100% x-axis for campaign open rates. No pie/donut misapplication, no 3D, no truncated axes, no dual axes.',
    enforcement:
      'Chart specs in the register state chart type, axes, ordering, zeroBaseline and series; preview SVG uses the same scales.',
  },
  {
    id: 'DS-08',
    topic: 'Accessible text alternative for every chart',
    rule: 'Each chart is paired with an accessible data table containing the exact plotted values, so the information is readable without colour or hover.',
    enforcement:
      'Preview renders a 30-day daily table for D1 and a 5-campaign table for D2 beneath the charts; tests assert both tables exist.',
  },
  {
    id: 'DS-09',
    topic: 'Deferred measures carry no placeholder numbers',
    rule: 'The five other Version 1 core metrics and the supporting YouTube Watch Time measure appear only as a deferred list with reasons and revisit conditions; they are not shown on the first dashboard with fabricated, zero, or sample values.',
    enforcement:
      'DEFERRED_MEASURES entries contain no value fields; tests assert no deferred entry has a numeric value or display ID.',
  },
  {
    id: 'DS-10',
    topic: 'Local prototype and credential safety',
    rule: 'The dashboard prototype remains a local-only prototype with no exposed credentials, no external API call, and no claim of authentication or production readiness. No secret or token is placed in the register, preview, or data files.',
    enforcement:
      'Task 2 keeps GA4 credentials blank; Task 3 uses no Flodesk connection; this subtask adds no network calls and only local files.',
  },
  {
    id: 'DS-11',
    topic: 'Definitions and interpretation notes visible',
    rule: 'Each panel shows its definition in plain language and what it does not tell the reader (sessions are not users; open rate is directional and not proof of reading), plus any Needs confirmation from CWS note.',
    enforcement:
      'Register whatItDoesNotTell and definition per display; preview renders these notes in each panel.',
  },
  {
    id: 'DS-12',
    topic: 'Planning preview is labelled as a plan',
    rule: 'The Task 4 Subtask 1 preview is labelled INTENDED DISPLAY PLAN and is not presented as the finished dashboard. Its numbers come only from the labelled Task 2 synthetic and Task 3 simulated data snapshots.',
    enforcement:
      'Preview banner, hero copy, and footer state the planning status and data labels.',
  },
];

const SAFETY_TOPICS_REQUIRED = [
  'Aggregate-only data and personal-data exclusion',
  'No cross-platform totals or blending',
  'Source, refresh status and period visible on every display',
  'Honest data labels and live status',
  'No invented official formula',
  'Consistent IST calendar-month reporting period',
  'Chart honesty: correct chart type, zero baseline, clear units',
  'Accessible text alternative for every chart',
  'Deferred measures carry no placeholder numbers',
  'Local prototype and credential safety',
  'Definitions and interpretation notes visible',
  'Planning preview is labelled as a plan',
];

function getSelectedMeasure(measureKey) {
  return SELECTED_MEASURES.find((m) => m.measureKey === measureKey) || null;
}

function getCoreAgreedMeasures() {
  return AGREED_MEASURES.filter((m) => m.isCoreMetric);
}

function getSupportingAgreedMeasures() {
  return AGREED_MEASURES.filter((m) => m.supportingOnly === true);
}

function getKeyInformationSummary() {
  return {
    taskRef: TASK_REF,
    milestone: MILESTONE,
    taskName: TASK_NAME,
    subtaskName: SUBTASK_NAME,
    rubric: RUBRIC,
    dashboardViewId: DASHBOARD_VIEW_ID,
    dashboardViewTitle: DASHBOARD_VIEW_TITLE,
    reportingMonth: REPORTING_MONTH,
    reportingMonthLabel: REPORTING_MONTH_LABEL,
    reportingMonthRule: REPORTING_MONTH_RULE,
    agreedCoreMetricCount: getCoreAgreedMeasures().length,
    agreedSupportingMetricCount: getSupportingAgreedMeasures().length,
    selectedMeasureCount: SELECTED_MEASURES.length,
    deferredMeasureCount: DEFERRED_MEASURES.length,
    selectedMeasures: SELECTED_MEASURES.map((m) => ({
      displayId: m.displayId,
      measureName: m.measureName,
      sourcePlatform: m.sourcePlatform,
      unit: m.unit,
      display: m.intendedDisplay.combination,
      primaryChartType: m.intendedDisplay.primaryChartType,
      primaryUser: m.intendedUsers[0].role,
      dataLabel: m.source.dataLabel,
      liveStatus: m.source.liveStatus,
    })),
    deferredMeasures: DEFERRED_MEASURES.map((m) => ({
      measureName: m.measureName,
      sourcePlatform: m.sourcePlatform,
      isCoreMetric: m.isCoreMetric,
      reasonDeferred: m.reasonDeferred,
      revisitWhen: m.revisitWhen,
    })),
    dataSafetyRuleCount: DATA_SAFETY_RULES.length,
  };
}

module.exports = {
  TASK_REF,
  MILESTONE,
  TASK_NAME,
  SUBTASK_NAME,
  RUBRIC,
  REPORTING_MONTH,
  REPORTING_MONTH_LABEL,
  REPORTING_MONTH_RULE,
  DAYS_IN_REPORTING_MONTH,
  DASHBOARD_VIEW_ID,
  DASHBOARD_VIEW_TITLE,
  DATA_LABELS,
  SELECTION_CRITERIA,
  SELECTED_MEASURES,
  AGREED_MEASURES,
  DEFERRED_MEASURES,
  DATA_SAFETY_RULES,
  SAFETY_TOPICS_REQUIRED,
  getSelectedMeasure,
  getCoreAgreedMeasures,
  getSupportingAgreedMeasures,
  getKeyInformationSummary,
};
