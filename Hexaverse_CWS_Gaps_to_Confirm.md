# HEXAVERSE — CWS Bridge Round Pitch
## Gaps That Still Need Confirmation (Revised)

This is a working checklist, not part of the presentation. Some of these were flagged as "Needs Work" or "team input required" in our documents; others are items the deck consciously leaves open rather than assuming.

> **Note on "Needs Work":** Our available documents do not include explicit evaluator feedback explaining why any task was marked "Needs Work." Where a task is incomplete, the reasons below are the ones the *team's own reports* identify (missing files, unmeasured quantities). We are not guessing the evaluator's reason.

---

## A. Items our documents flag as missing or unconfirmed

| # | Item | Why it matters | Source |
|---|------|----------------|--------|
| 1 | **Official two-year roadmap** | T4 §14 states the standalone roadmap "was not present among the files located." The deck deliberately omits a roadmap rather than invent one. | T4 §14 [TEAM INPUT REQUIRED] |
| 2 | **Official Task 4 rubric** | T4 references a Task 4 rubric that was not in the folder. | T4 source notes |
| 3 | **Task 2 interview record** | T4 notes the Task 2 interview record was not provided separately. The deck uses the reported findings. | T4 source notes |
| 4 | **Standalone CWS source inventory** | T3 §15 notes the CWS data-source/evidence PDF was not available separately. | T3 §15 |
| 5 | **Current spreadsheet / report template** | T3 §15 — not present in workspace. Would help a baseline. | T3 §15 |
| 6 | **Measured reporting baseline** | Hours, owners, frequency, error rates per source are described in the brief but NOT measured. Deck states this honestly. | M1; T3 §2; T4 evidence status |

## B. Items we need from CWS (also reflected in the Slide 6 ask)

| # | Item | Why it matters |
|---|------|----------------|
| 1 | Walk through one real monthly reporting cycle | Establishes the actual workflow, owners and baseline before any savings claim |
| 2 | Confirm priority metrics and reporting needs | Defines the metric dictionary — the heart of the design |
| 3 | Which data sources and access permissions are available | Determines what can be API-automated vs. CSV-imported |
| 4 | Confirm source owners and account contacts | Needed to authorize integrations and hand over ownership |
| 5 | CWS privacy policy and data-handling rules | Confirms how aggregate fundraising data may be stored and reported |
| 6 | Agreement on a small, bounded pilot scope | The responsible first step per T4 §9 |

## C. Items our team still needs to decide/verify

| # | Item | Why it matters |
|---|------|----------------|
| 1 | Confirm the dashboard frontend (Looker Studio vs. Power BI vs. custom React) | T3 §13 says compare after pilot; deck proposes React but flags it as a proposal |
| 2 | Verify each source's actual API/access feasibility | Only real account-level testing proves fit — T3 §5 |
| 3 | Confirm hosting cost with a live provider quote | Deck uses indicative figures, not quotes |
| 4 | Choose the final database/backend | T4 §10 is deliberately technology-neutral; deck recommends, CWS confirms |
| 5 | Confirm the metric dictionary and standard definitions | Required for comparable cross-platform reporting |

---

## What the deck does NOT claim (integrity guardrails)
- The dashboard is **not implemented** and not connected to CWS systems.
- All dashboard numbers are **synthetic**.
- No **measured time saving** or cost reduction is claimed.
- No **two-year roadmap** with dates is presented.
- No **exact quotations** for hosting, domain or software are given.
- No platform integration is presented as **approved or operational**.
- CWS has **not agreed** to provide access, funding or resources.

---

## Corrections applied in this revision (per feedback)

| Slide | Issue | Correction |
|-------|-------|------------|
| 1 | Oversized green circle, "DESIGN DOSSIER", "8+ platforms" | Removed circle & "DESIGN DOSSIER"; changed to "8 DATA SOURCES"; "supported data sources" |
| 2 | Vague "Hours" and "6+ ways to collect" | Replaced with qualified "Manual monthly report" and genuine "Partial tool coverage" finding |
| 3 | Dashboard/dataflow overlap, dataflow readability, synthetic label | Rebuilt left column with 2×2 compact dataflow grid; added "SYNTHETIC DEMONSTRATION DATA" label below mockup |
| 4 | Analytics/Reporting layer overlap; "Node.js / FastAPI" | Compressed layers; selected Node.js only; moved Design Principles down |
| 5 | Spacing and text density | Shortened bottom-bar text; tightened layout |
| 6 | Cost table readability, classification, total, overlap | Redesigned table with Yearly/Monthly columns; Domain ₹699/yr + Maintenance ₹200/yr = ₹899/yr; Monthly ₹948 = ₹12,275/yr; all labelled preliminary |
| Notes | ~800 words, too long | Reduced to ~360 words (6 speakers × ~60 words), fits 2–3 min |
| Animations | Verify genuine editable animations | Re-injected timing + fade transitions on all 6 slides; validated XML |