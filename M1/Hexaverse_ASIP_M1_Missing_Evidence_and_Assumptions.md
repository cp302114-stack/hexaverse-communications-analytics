# ASIP Milestone 1 — Missing Evidence and Assumptions to Confirm

**Team:** Hexaverse, Atria Institute of Technology
**Project:** Communications Analytics Dashboard for the Centre for Wildlife Studies (CWS)
**Deck:** `Hexaverse_ASIP_Milestone1_Evaluation_Deck.pptx` (7 slides, speaker notes included)

This list records what the deck does **not** claim, what is still unverified, and which assumptions must be confirmed with CWS before they can be treated as facts. It accompanies the deck and should be read alongside `180_challeng/Hexaverse_CWS_Gaps_to_Confirm.md`.

---

## 1. Evidence we do not have

### 1.1 Research evidence
| # | Missing item | Effect on the deck |
|---|---|---|
| 1 | No CWS staff interview, observation session, or written feedback. | The deck never quotes or paraphrases CWS staff. Slide 2 states this openly. |
| 2 | Task 2 records a practitioner interview (recording `ASIP1.mov`), but no transcript, consent note, or written summary was supplied separately. | Slide 2 describes the topics discussed only — no quotations, no speaker claims. |
| 3 | The 15-question questionnaire exists in Task 2 but is **not** a transcript and no responses were supplied. | Slide 2 labels it "Questionnaire only — not a transcript of the recorded conversation." |
| 4 | One documented field visit with a photograph; the deck does not identify participants, date, or purpose beyond what Task 2 documents. | Slide 2 says the visit "grounds the project in place" and explicitly says it was **not** a CWS staff interview or beneficiary study. |
| 5 | Discord community engagement is qualitative; the number of communities, members, and conversations is not documented. | Slide 2 says "multiple Discord communities" and "a small number of conversations"; no counts are given. |
| 6 | No measured baseline: hours spent per report, number of report owners, delay between period close and report delivery, error/rework rates. | Slides 1 and 3 deliberately avoid hours and percentages; slide 3 lists these under "Still uncertain — validate with CWS". |

### 1.2 CWS-specific operational evidence
| # | Missing item | Effect on the deck |
|---|---|---|
| 7 | The current monthly spreadsheet template and the report format actually delivered to leadership. | The workflow is described generically (Task 1); no screenshots or field names are shown. |
| 8 | Confirmed source inventory: which of the eight sources (GA4, Search Console, Instagram, LinkedIn, YouTube, Flodesk, Razorpay, campaign records) expose APIs vs. manual export, at what permission level, and who owns each account. | Slide 5 requires "authorized API · CSV · manual import" and says access is conditional; no source is claimed as connected. |
| 9 | Agreed metric definitions and campaign taxonomy (e.g. what counts as engagement, which periods are compared, attribution rules). | Slide 1 names differing definitions as a root cause; slide 5 proposes a metric dictionary as future work, not an existing asset. |
| 10 | CWS privacy and data-handling rules for donor and fundraising data (classification, retention, sharing, consent). | Slide 5 only proposes minimization, aggregate-only views, and access control; no CWS policy has been reviewed. |
| 11 | Official CWS two-year roadmap or annual plan. | Slide 6 presents a two-year roadmap **as planning context only**, with "no fixed dates" and decision gates proposed by the team. |
| 12 | Any documented CWS approval, adoption decision, funding commitment, or agreed pilot. | Nothing in the deck states or implies CWS approval; solution B is marked "Preferred for a bounded pilot" as the team's recommendation. |

### 1.3 Evaluation and commercial evidence
| # | Missing item | Effect on the deck |
|---|---|---|
| 13 | Official Task 3 and Task 4 rubrics (only the overall Milestone 1 headings and weights were provided). | Section content follows the four faculty headings in the brief; no rubric-specific claims are made. |
| 14 | Vendor quotations for hosting, domain, or paid tools. | No cost figures appear in the deck. Slide 4 compares cost qualitatively ("Product fees + recurring staff time", "Build + hosting + maintenance"); slide 5 says open-source components have "no per-user licence" — a licence statement, not a total-cost claim. |
| 15 | Trial or hands-on evaluation of Looker Studio, Power BI, Supermetrics, AgencyAnalytics, Whatagraph, or any other product. | Slide 4 subtitle states "no products were trialled"; the comparison is desk research from public documentation and pricing pages (snapshot 29 Oct 2026). |
| 16 | Verified pricing as of the presentation date. | Pricing may have changed since 29 Oct 2026; it is background only and is not presented as a quotation. |

### 1.4 Solution status
| # | Missing item | Effect on the deck |
|---|---|---|
| 17 | Any built, deployed, or live dashboard. | Slides 5 carries the mandatory box: "PROPOSED DASHBOARD CONCEPT — NOT YET IMPLEMENTED" and "Synthetic data only; not connected to CWS platforms." No screenshots of a working system are shown. |
| 18 | A validated technology choice for CWS. | React + Tailwind, Node.js + Express, PostgreSQL, and Chart.js are labelled "Proposed technical stack". |
| 19 | Evidence that the team has built the described pipeline. | Slide 7 note: member roles are "presentation responsibilities, not completed development contributions." |

---

## 2. Assumptions used in the deck (confirm before reuse)

1. **Organisation description.** "About four decades" of work and the eight-tool list come from Task 1. Confirm current wording and that no tool has been added or retired.
2. **Problem statement.** The quote on slide 1 is taken from the Milestone 1 brief. It is the faculty/brief framing, not a CWS quotation.
3. **Workflow shape.** Multiple platforms → separate data → repetitive monthly reporting → hard to compare is the documented Task 1 workflow; it has not been timed or observed end to end.
4. **Solution shortlist.** A (centralized), B (hybrid), C (hybrid + insights) are the team's synthesis of Task 4. The preference for B is a judgement based on CWS's mixed API/manual access, not a CWS decision.
5. **Comparison method.** Criteria are compared qualitatively with no weights and no numeric scores, because source permissions and operating data are not established.
6. **Roadmap gates.** Baseline → authorized pilot → measured comparison → expand or stop is a proposed decision sequence, not an agreed CWS schedule.
7. **Licence assumption.** "Open-source components — no per-user licence" refers to React, Tailwind, Node.js, Express, PostgreSQL, and Chart.js; hosting and support costs are not quoted.
8. **Field evidence limits.** One recorded practitioner conversation and multiple Discord community conversations provide directional insight only; they are not a representative survey and are not generalised to CWS.
9. **Sample data.** If any synthetic figures appear in discussion or a future mockup, they must keep the "CONCEPTUAL PROTOTYPE — SYNTHETIC DATA — NOT CONNECTED TO CWS PLATFORMS" label.

---

## 3. What we need from CWS to close these gaps

1. Feedback on the problem framing and the proposed concept (slide 7 ask).
2. Priority metrics and the decisions each report must support.
3. Data-access guidance: source owners, account permissions, API vs. export reality for each platform.
4. Data-handling rules for donor and fundraising information.
5. Agreement on a small pilot scope and a baseline measurement (hours, owners, delay) so any later improvement can be compared honestly.
6. The current spreadsheet/report template and, if available, the official roadmap for alignment.

Until these are received, the deck remains a **proposed concept grounded in desk research and limited qualitative fieldwork**, not a validated or approved CWS solution.
