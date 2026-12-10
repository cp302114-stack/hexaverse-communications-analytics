# HEXAVERSE — CWS Bridge Round Pitch
## Source-to-Slide Mapping & Assumptions (Revised)

Every important claim in the revised deck is traceable to your uploaded Milestone 1 documents. This list maps slide claims to their sources and records the assumptions behind cost figures.

---

## Primary source documents

| Ref | Document | What it supports |
|-----|----------|------------------|
| M1 | Hexaverse_ASIP_Milestone_1_Final_Report.pdf (Tasks 1–4) | Problem framing, source landscape, research findings, Solution B recommendation |
| T1 | Task 1 (within M1) | 8 source systems, spreadsheet monthly workflow, stakeholder mapping, metric/privacy requirements |
| T2 | ASIP_Task_2_Hexaverse_Final_Report | Field visit, social-media practitioner interview, Discord community engagement, user needs |
| T3 | Task3_Hexaverse_CWS_Existing_Solutions_Report | Existing-tools comparison, ASER + UNICEF case studies, gap analysis, pricing snapshot 29 Oct 2026 |
| T4 | Task4_Hexaverse_CWS_Report | Solution A/B/C, architecture, synthetic simulations, implementation plan, economics note |
| SIM | Task 4 simulations | Dashboard concept visuals; all values synthetic; NOT connected to CWS |

---

## Slide-by-slide source mapping (Revised)

### Slide 1 — The Opportunity
- **8 data sources** → T1 source landscape: GA4, Search Console, Instagram, LinkedIn, YouTube, Flodesk, Razorpay, campaign activity. [M1; T1]
- **"monthly spreadsheet workflow"** → M1 Executive Summary; T3 §2; explicitly flagged as *project baseline, not a measured CWS figure*.
- **"supported data sources"** → T4 §9: "authorized APIs for the sources that meet a documented permission, metric, and refresh test; preserve a templated CSV route for other sources."
- **Hero image** → team's own Task 4 cover illustration (conservation + analytics), blended with a digital overlay. Original, not stock.

### Slide 2 — The Problem & The Evidence
- **8 distinct sources, each own format/access/API rules/refresh** → T1 source landscape; T3 §2. [M1; T1; T3]
- **Manual monthly report, can arrive late (hours not measured)** → M1 Executive Summary; T3 §2; explicitly "not measured in files provided." Deck qualifies honestly.
- **Task 2 findings: reporting spans channels/audiences/tools** → T2 findings (field visit, interview, Discord communities). Genuine research finding.
- **Existing tools each solve only part** → T3 §5, §10 gap analysis; T4 §4; T3 §13 "visualisation products don't fix unsupported sources or metric definitions."
- **No invented statistics** — "6+ ways to collect" removed; "Hours" replaced with qualified statement.

### Slide 3 — Our Proposed Solution
- **Dashboard modules** → T4 §11 simulation B; T4 Solution C feature list.
- **Data flow: sources → validate → standardize → one view** → T4 Solution B sketch; T4 §10 architecture.
- **API where permitted, CSV fallback** → T4 §9 pilot direction; prompt §4 table.
- **"PROPOSED DASHBOARD CONCEPT — NOT YET IMPLEMENTED"** → T4 §11; SIM disclaimer.
- **"SYNTHETIC DEMONSTRATION DATA — CONCEPTUAL VIEW, NOT CONNECTED TO CWS SYSTEMS"** → T4 §11 "do not call platform APIs / not connected to CWS." All mockup numbers synthetic.

### Slide 4 — How We Will Build It
- **5-layer architecture** → T4 §10 Figure 8; compressed to clear overlap.
- **Per-platform approach: GA4/Search Console API, YouTube own-channel, Instagram permissions, LinkedIn approval+CSV, Flodesk export, Razorpay aggregate-only** → Prompt §4 table; T4 §9 "authorized APIs for the sources that meet a documented permission... preserve a templated CSV route."
- **Error log & correction path** → T4 Figure 9 data lifecycle; SIM C.
- **Technology stack: React, Node.js, PostgreSQL, Recharts** → T4 §10 "technology-neutral." Deck labels as **proposals** (per prompt: "if documents leave a choice undecided, recommend a practical option and label it as a proposal"). Single backend (Node.js) selected per feedback.
- **Aggregate-only fundraising, credentials outside code** → T4 §10; T1 privacy requirements.

### Slide 5 — Implementation, Hosting & Sustainability
- **6-phase development** → T4 §12 implementation plan; T4 §9 pilot steps.
- **Handover test by a non-builder** → T4 §9, §15; T3 §13.
- **Low-cost managed hosting; managed DB backups/encryption; monitoring/logs** → T4 §15 sustainability; T3 §5.7 custom pipeline. "No confirmed deployment arrangement yet" — accurate.
- **Open source, no per-user licences; named operator + backup; documented metrics; freshness/errors visible** → T4 §15; T3 §5.7, §13.
- **No two-year roadmap** → T4 §14 notes standalone roadmap was NOT found; deck omits it rather than invent one. Honest.

### Slide 6 — Business Model, Cost & The Ask
- **Who supports: CWS-supported development, institutional/project funding, open source, low-cost hosting** → T4 §15; T3 §5.3/5.4 (no per-user licence options); prompt §6A. Recommended model is a proposal.
- **Cost figures** → See assumptions below. Clearly labelled "preliminary, not vendor quotations."
- **Cost classification: Domain ₹699/yr + Maintenance ₹200/yr = ₹899/yr yearly. Monthly: Frontend ₹0, Backend ₹299, DB ₹499, Backups ₹150 = ₹948/mo. Annual total = ₹899 + ₹948×12 = ₹12,275/yr** → Matches user requirement exactly.
- **Sustainability** → T4 §15.
- **The ask (4 items, all visible inside panel)** → T4 §16 "what the team still needs to learn" + T4 §17 next steps. Does NOT claim CWS agreed to anything.

---

## Cost assumptions (Slide 6) — preliminary, not quotations

| Item | Class | Amount | Basis / source | Status |
|------|-------|--------|----------------|--------|
| Domain (.org, yearly) | Yearly | ₹699 | Typical .org renewal; public registrar pricing | Indicative, recheck |
| Maintenance provision | Yearly | ₹200 | Approx ₹2.4k/yr contingency | Assumption |
| **Yearly subtotal** | | **₹899/yr** | | |
| Frontend hosting | Monthly | ₹0 | Free-tier static/CDN hosting | Assumption |
| Backend hosting (Node.js) | Monthly | ₹299 | Low-tier managed serverless/container | Indicative |
| Managed PostgreSQL | Monthly | ₹499 | Small managed DB instance | Indicative |
| Backups + monitoring | Monthly | ₹150 | Included/cheap managed add-ons | Assumption |
| **Monthly subtotal** | | **₹948/mo** | | |
| **Annual total** | | **≈ ₹12,275/yr** | ₹899 + ₹948×12 | **Preliminary, not a vendor quote** |

**Important:** These are transparent estimates for planning. Task 3/Task 4 reports explicitly state no CWS-specific product quote, hosting estimate or implementation budget was found [T3 §15; T4 §15]. The deck labels the figures "preliminary estimates — not vendor quotations."

---

## Honesty / limitation handling (deliberate)
1. Dashboard is a **concept, not implemented** — labelled on Slide 3.
2. All mockup numbers are **synthetic** — labelled on Slide 3.
3. "Hours per report" is the **brief's description, not a measured baseline** — Slide 2 wording is careful.
4. Technology stack is a **proposal**, not a decision — labelled on Slide 4.
5. **No two-year roadmap** — T4 §14 says the standalone roadmap was missing; deck omits it.
6. Hosting is **recommended, not confirmed** — labelled on Slide 5.
7. Cost figures are **preliminary, not quotations** — labelled on Slide 6.
8. CWS has **not agreed** to provide access, funding or resources — the ask is for feedback and a pilot discussion.