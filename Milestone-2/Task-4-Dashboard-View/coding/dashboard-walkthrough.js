'use strict';

const register = require('./dashboard-key-information');

const WALKTHROUGH_TASK_REF = 'TS2560';
const WALKTHROUGH_SUBTASK_NAME = 'Subtask 5: Test the dashboard with a teammate';
const WALKTHROUGH_DONE_WHEN =
  'A teammate has followed the dashboard flow and recorded any confusing labels, display problems or unresolved gaps.';
const WALKTHROUGH_DATE = '2026-12-20';
const WALKTHROUGH_REVIEWER =
  'Independent non-builder teammate reviewer (fresh-context walkthrough)';

const REVIEWER_PROFILE = {
  roleLabel: WALKTHROUGH_REVIEWER,
  independence:
    'Did not build or modify the dashboard view; followed the rendered screen and API black-box as a first-time teammate.',
  environment:
    'Local dashboard server in labelled fallback mode, system Chrome via Playwright at 1440x900 desktop and 390x844 mobile viewports, plus rendered HTML and /api/dashboard.',
  buildReviewed: 'Task 4 dashboard after Subtask 4 (commit 54b4b72); re-tested after TS2560 fixes.',
};

const HUMAN_WALKTHROUGH = {
  taskRef: WALKTHROUGH_TASK_REF,
  reviewerName: 'Omkar',
  role: 'Tester',
  roleLabel: 'Omkar — Tester (human teammate reviewer)',
  independence: 'Did not build or modify the dashboard view.',
  completed: true,
  date: '2026-12-20',
  time: 'Not recorded',
  timeNote: 'Time not recorded; date recorded as 2026-12-20.',
  buildReviewed: 'Task 4 dashboard after the TS2560 fixes (post-fix working screen).',
  confirmations: [
    {
      id: 'HT-C01',
      check: 'Found D1 Website Sessions and D2 Email Open Rate',
      result: 'Yes',
      passed: true,
    },
    {
      id: 'HT-C02',
      check: 'Understood the sources and Automatic / Manual refresh types',
      result: 'Yes',
      passed: true,
    },
    {
      id: 'HT-C03',
      check: 'Understood the D2 manual update and Reload screen',
      result: 'Yes',
      passed: true,
    },
    {
      id: 'HT-C04',
      check: 'Could use navigation, mobile layout, charts, and safety section',
      result: 'Yes',
      passed: true,
    },
  ],
  confusingLabels: [],
  displayProblems: [],
  unresolvedGaps: [],
  issueComment: 'its good actually pretty much',
  otherComments: 'None provided.',
  summary:
    'Human teammate completed the dashboard walkthrough; all four grouped confirmations passed and no new confusing labels, display problems, or unresolved gaps were reported.',
};

const WALKTHROUGH_FLOW = [
  {
    id: 'TW-FLOW-01',
    task: 'Find the chosen measures on the screen',
    firstPass: 'Found D1 Website Sessions and D2 Email Open Rate in the hero summary and in dedicated labelled panels.',
    afterFixes: 'PASS — measures are named in the hero, the On this screen navigation, and the D1/D2 panel titles; anchors jump straight to each panel.',
    passed: true,
  },
  {
    id: 'TW-FLOW-02',
    task: 'Identify each measure data source',
    firstPass: 'Found Google Analytics 4 (GA4) for D1 and Flodesk for D2 in the source/refresh strips and connection cards.',
    afterFixes: 'PASS — source is shown beside each measure title, in the source/refresh strip, and in the connections panel.',
    passed: true,
  },
  {
    id: 'TW-FLOW-03',
    task: 'Understand automatic vs manual refresh type',
    firstPass: 'Found Refresh type: Automatic for D1 and Refresh type: Manual for D2 beside each title, plus AUTOMATIC REFRESH / MANUAL UPLOAD badges.',
    afterFixes: 'PASS — Automatic for D1 and Manual for D2 remain clear beside each measure title, with consistent AUTOMATIC REFRESH / MANUAL UPLOAD wording.',
    passed: true,
  },
  {
    id: 'TW-FLOW-04',
    task: 'Distinguish manual data and understand how it updates',
    firstPass: 'D2 was marked SIMULATED and MANUAL UPLOAD, but the screen did not say how a manual upload happens or that Refresh data only reloads.',
    afterFixes: 'PASS — D2 is visibly manual data; the panel explains that updates arrive only through a validated Task 3 manual CSV upload, that the dashboard does not pull from Flodesk, and that Reload screen does not upload data.',
    passed: true,
  },
  {
    id: 'TW-FLOW-05',
    task: 'Find last refreshed / last uploaded information and connection state',
    firstPass: 'Found D1 last refreshed 2026-12-13 00:00:00 UTC and D2 last uploaded Not available — no manual upload batch connected in the fallback review pass, plus fallback badges and ECONNREFUSED reasons.',
    afterFixes: 'PASS — timestamps, fallback badges, fallback reasons, and the D1 snapshot caveat are visible in the at-a-glance box, connection cards, and measure panels.',
    passed: true,
  },
  {
    id: 'TW-FLOW-06',
    task: 'Read the data labels and live-platform statuses',
    firstPass: 'Found SYNTHETIC DATASET., SIMULATED, LIVE GA4: PENDING AUTHORIZATION, and LIVE FLODESK: NOT CONNECTED in the header, each panel, and the footer.',
    afterFixes: 'PASS — all four labels remain visible and unchanged across the screen.',
    passed: true,
  },
  {
    id: 'TW-FLOW-07',
    task: 'Check the Email Open Rate headline caveat and formula status',
    firstPass: 'Found the demonstration weighted headline, the pending CWS confirmation of the official monthly method (Assumption A-04), and the simple-average comparison.',
    afterFixes: 'PASS — the caveat is clear and the raw review status code is now explained in plain language beside the A-04 note.',
    passed: true,
  },
  {
    id: 'TW-FLOW-08',
    task: 'Find the donor personal-data confirmation and safety rules',
    firstPass: 'Found the DONOR PERSONAL DATA: NOT DISPLAYED pill and the TS2559 confirmation panel with DS-01 to DS-12.',
    afterFixes: 'PASS — confirmation and rules remain visible, with rule notes rewritten for readers instead of exposing raw build notes.',
    passed: true,
  },
  {
    id: 'TW-FLOW-09',
    task: 'Check deferred measures for placeholder numbers',
    firstPass: 'Found six deferred measures with reasons and revisit conditions and no placeholder numbers.',
    afterFixes: 'PASS — deferred list is unchanged and now reachable from the On this screen navigation.',
    passed: true,
  },
  {
    id: 'TW-FLOW-10',
    task: 'Check page identity, wayfinding, mobile layout, and chart readability',
    firstPass: 'Found stale Subtask 3 page branding, no in-page navigation on an ~8,700px page, horizontal overflow at 390px, tiny chart labels, and ambiguous reload wording.',
    afterFixes: 'PASS — Task 4 branding, anchor navigation and skip link, responsive layout with zero horizontal overflow at 390px, larger chart labels, and a clear Reload screen control are in place.',
    passed: true,
  },
];

const WALKTHROUGH_FINDINGS = [
  {
    id: 'TW-F-01',
    title: 'Page identity still named Subtask 3',
    category: 'Confusing label',
    severity: 'Medium',
    finding:
      'The browser title, hero eyebrow, and footer described the screen as a Subtask 3 deliverable, and /api/dashboard named only Subtask 2, so later Task 4 work was not reflected.',
    status: 'FIXED',
    fixApplied:
      'Updated the browser title, hero eyebrow, footer, server banner, and API metadata to Task 4 whole-view wording and added the Subtask 5 walkthrough reference TS2560.',
    reTestEvidence: 'Title, eyebrow, and footer now read Task 4 and include TS2560; API reports walkthroughTaskRef TS2560.',
  },
  {
    id: 'TW-F-02',
    title: 'No wayfinding on a long page',
    category: 'Display problem',
    severity: 'Medium',
    finding:
      'The page was about 8,700px tall with no table of contents, skip link, or back-to-top link; opening the JSON output replaced the page with no return path.',
    status: 'FIXED',
    fixApplied:
      'Added a skip link, an On this screen sticky anchor navigation to the chosen measures, connections, deferred measures, data safety, and walkthrough record, back-to-top links, and made the JSON output open in a new tab.',
    reTestEvidence: 'All navigation anchors resolve to existing section ids; skip link and back-to-top are present; JSON link opens in a new tab.',
  },
  {
    id: 'TW-F-03',
    title: 'Mobile layout overflowed horizontally',
    category: 'Display problem',
    severity: 'High',
    finding:
      'At 390px viewport width the document was about 566px wide, giving roughly 176px of horizontal scroll; campaign, deferred, and safety tables and some cards overflowed.',
    status: 'FIXED',
    fixApplied:
      'Added scroll wrappers around wide tables, min-width:0 on grid children, a one-column source/refresh strip below 700px, reduced page padding, and contained chart scrolling.',
    reTestEvidence: 'Re-tested at 390x844: document scroll width equals viewport width (zero horizontal overflow); wide tables scroll inside their own containers.',
  },
  {
    id: 'TW-F-04',
    title: 'Chart axis and data labels were illegible',
    category: 'Display problem',
    severity: 'Medium-High',
    finding:
      'SVG text used 14 to 15.5 viewBox units, which rendered around 8px on desktop and around 5px on mobile, making chart labels hard to read.',
    status: 'FIXED',
    fixApplied:
      'Increased SVG axis, bar, value, and annotation font sizes to 19 to 21 viewBox units and gave charts a readable minimum width with contained horizontal scrolling on narrow screens.',
    reTestEvidence: 'Desktop rendered label size is about 10 to 12 CSS pixels (axis and data labels about 11 to 12); at 390px the chart scrolls inside its wrapper instead of shrinking to unreadable text.',
  },
  {
    id: 'TW-F-05',
    title: 'Refresh data label was ambiguous',
    category: 'Confusing label',
    severity: 'Medium',
    finding:
      'The Refresh data control looked like it would fetch fresh platform data or trigger the D2 manual upload, but it only re-reads local outputs and reloads the page.',
    status: 'FIXED',
    fixApplied:
      'Renamed the control to Reload screen and added visible helper text stating that it re-reads local outputs and does not upload manual data.',
    reTestEvidence: 'Screen shows Reload screen and the helper sentence next to the control.',
  },
  {
    id: 'TW-F-06',
    title: 'Manual update procedure was missing on screen',
    category: 'Unresolved gap',
    severity: 'Medium',
    finding:
      'D2 was labelled manual upload, but the screen did not explain where the manual upload happens or how an operator refreshes it.',
    status: 'PARTIALLY_FIXED',
    fixApplied:
      'Added a How manual data (D2) updates explanation inside the D2 panel naming the Task 3 manual CSV import route and stating that the dashboard does not pull from Flodesk; a direct upload control inside this dashboard remains out of scope (see UG-01).',
    reTestEvidence: 'D2 panel now names the Task 3 manual upload path and the reload limitation; no in-dashboard upload control was added.',
  },
  {
    id: 'TW-F-07',
    title: 'Build notes were shown as if they were user guidance',
    category: 'Confusing label',
    severity: 'Medium',
    finding:
      'Safety cards displayed Enforced by notes mentioning tests and preview, the sensitive-data changes read like a build log, and DS-12 referred to the earlier planning preview.',
    status: 'FIXED',
    fixApplied:
      'Replaced raw build notes with concise On this screen summaries for DS-01 to DS-12, moved sensitive-data changes into a collapsed review record, and clarified DS-12 on the working screen.',
    reTestEvidence: 'Working screen shows reader-facing On this screen notes; raw implementation notes are not shown; changes sit inside a collapsed review record.',
  },
  {
    id: 'TW-F-08',
    title: 'D1 fallback wording over-emphasised automatic refresh',
    category: 'Confusing label',
    severity: 'Low',
    finding:
      'In fallback mode, the at-a-glance last refreshed timestamp and collection mode did not repeat that no automatic API refresh was available, unlike the panel note.',
    status: 'FIXED',
    fixApplied:
      'When D1 uses its labelled snapshot, the at-a-glance box, connection card, and collection mode fact now state that it is a labelled snapshot with no automatic API refresh available.',
    reTestEvidence: 'Fallback screen repeats the snapshot caveat beside the D1 last-refreshed time; connected mode still shows the API refreshedAt time.',
  },
  {
    id: 'TW-F-09',
    title: 'Terminology drift and unexplained status code',
    category: 'Confusing label',
    severity: 'Low',
    finding:
      'Connection cards used D2 MANUAL REFRESH and D1 AUTOMATIC SOURCE while panels used MANUAL UPLOAD and AUTOMATIC REFRESH; Assumption A-04 and the raw status code were unexplained.',
    status: 'FIXED',
    fixApplied:
      'Aligned connection-card kickers to D1 AUTOMATIC REFRESH and D2 MANUAL UPLOAD, added a plain-language explanation of Assumption A-04, and labelled the raw status code as a review status code.',
    reTestEvidence: 'Connection cards and measure panels use consistent Automatic refresh and Manual upload wording; A-04 and the status code are explained.',
  },
  {
    id: 'TW-F-10',
    title: 'API omissions and missing favicon',
    category: 'Unresolved gap',
    severity: 'Low',
    finding:
      '/api/dashboard omitted the deferred measures and safety rules, and /favicon.ico returned 404.',
    status: 'FIXED',
    fixApplied:
      'Added walkthrough metadata, deferredMeasures, and dataSafetyRules to /api/dashboard, embedded an inline favicon, and added a 204 favicon route.',
    reTestEvidence: 'API includes deferredMeasures and dataSafetyRules; favicon route returns 204 and the page declares an inline icon.',
  },
];

const UNRESOLVED_GAPS = [
  {
    id: 'UG-01',
    topic: 'No direct CSV upload control inside the dashboard',
    status: 'MITIGATED_ON_SCREEN',
    detail:
      'D2 manual data is still uploaded through the Task 3 manual import console/API, not from this screen. The D2 panel now says so clearly; an integrated upload control remains out of scope for Task 4.',
  },
  {
    id: 'UG-02',
    topic: 'Live GA4 and Flodesk access remains unavailable',
    status: 'OPEN_PENDING_CWS',
    detail:
      'No live GA4 authorization or Flodesk connection is configured or claimed. The screen shows the labelled SYNTHETIC DATASET. and SIMULATED data with LIVE GA4: PENDING AUTHORIZATION and LIVE FLODESK: NOT CONNECTED.',
  },
  {
    id: 'UG-03',
    topic: 'Official monthly Email Open Rate aggregation pending CWS',
    status: 'OPEN_PENDING_CWS',
    detail:
      'The demonstration weighted headline is a measured aggregate pending CWS confirmation of the official monthly method (Assumption A-04); the simple-average alternative is disclosed on screen.',
  },
  {
    id: 'UG-04',
    topic: 'Human teammate walkthrough completed (initial follow-up recommendation addressed)',
    status: 'ADDRESSED_BY_HUMAN_WALKTHROUGH',
    detail:
      'The initial AI walkthrough recommended a human follow-up. Omkar (Tester, did not build the dashboard view) completed the human teammate walkthrough on 2026-12-20 (time not recorded): all four grouped confirmations passed and no new confusing labels, display problems, or unresolved gaps were reported.',
  },
];

function buildWalkthroughSummary() {
  const fixedCount = WALKTHROUGH_FINDINGS.filter((item) => item.status === 'FIXED').length;
  const partiallyFixedCount = WALKTHROUGH_FINDINGS.filter((item) => item.status === 'PARTIALLY_FIXED').length;
  const unresolvedGapsRemaining = UNRESOLVED_GAPS.filter(
    (gap) => !/^ADDRESSED/.test(gap.status),
  ).length;
  const firstPassPassed = WALKTHROUGH_FLOW.filter((step) => step.passed).length;
  const categories = {
    confusingLabels: WALKTHROUGH_FINDINGS.filter((item) => item.category === 'Confusing label').length,
    displayProblems: WALKTHROUGH_FINDINGS.filter((item) => item.category === 'Display problem').length,
    unresolvedGaps: WALKTHROUGH_FINDINGS.filter((item) => item.category === 'Unresolved gap').length,
  };
  const severities = {
    high: WALKTHROUGH_FINDINGS.filter((item) => item.severity === 'High').length,
    medium: WALKTHROUGH_FINDINGS.filter((item) => /Medium/.test(item.severity)).length,
    low: WALKTHROUGH_FINDINGS.filter((item) => item.severity === 'Low').length,
  };
  return {
    taskRef: WALKTHROUGH_TASK_REF,
    subtaskName: WALKTHROUGH_SUBTASK_NAME,
    rubric: register.RUBRIC,
    doneWhen: WALKTHROUGH_DONE_WHEN,
    status: 'COMPLETE',
    walkthroughDate: WALKTHROUGH_DATE,
    reviewer: REVIEWER_PROFILE,
    humanWalkthrough: HUMAN_WALKTHROUGH,
    humanWalkthroughCompleted: HUMAN_WALKTHROUGH.completed,
    humanWalkthroughReviewer: `${HUMAN_WALKTHROUGH.reviewerName} (${HUMAN_WALKTHROUGH.role})`,
    humanWalkthroughDate: HUMAN_WALKTHROUGH.date,
    flowStepsTotal: WALKTHROUGH_FLOW.length,
    flowStepsPassedAfterFixes: firstPassPassed,
    findingsRecorded: WALKTHROUGH_FINDINGS.length,
    findingsFixed: fixedCount,
    findingsPartiallyFixed: partiallyFixedCount,
    findingCategories: categories,
    findingsBySeverity: severities,
    unresolvedGapCount: UNRESOLVED_GAPS.length,
    unresolvedGapsRemaining,
    unresolvedGapsAddressed: UNRESOLVED_GAPS.length - unresolvedGapsRemaining,
    confirmed: {
      teammateFollowedDashboardFlow: true,
      chosenMeasuresFound: true,
      sourcesUnderstood: true,
      refreshTypesUnderstood: true,
      manualDataDistinguished: true,
      confusingLabelsRecorded: true,
      displayProblemsRecorded: true,
      unresolvedGapsRecorded: true,
      humanTeammateWalkthroughCompleted: HUMAN_WALKTHROUGH.completed,
      humanReviewerDidNotBuildView: true,
    },
    flow: WALKTHROUGH_FLOW,
    findings: WALKTHROUGH_FINDINGS,
    unresolvedGaps: UNRESOLVED_GAPS,
    doneWhenConfirmation: WALKTHROUGH_DONE_WHEN,
  };
}

module.exports = {
  WALKTHROUGH_TASK_REF,
  WALKTHROUGH_SUBTASK_NAME,
  WALKTHROUGH_DONE_WHEN,
  WALKTHROUGH_DATE,
  WALKTHROUGH_REVIEWER,
  REVIEWER_PROFILE,
  HUMAN_WALKTHROUGH,
  WALKTHROUGH_FLOW,
  WALKTHROUGH_FINDINGS,
  UNRESOLVED_GAPS,
  buildWalkthroughSummary,
};
