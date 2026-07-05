# Round 4 — Document Intelligence: Library Review & Skill Proposals

> **Scope of this round.** Review the existing library through the lens of everyday
> business **document work** — summarising, briefing, and reviewing documents for a
> specific reader or context — and propose (and partially author) the skills that close
> the gap. US-first, with an explicit rollout plan for other regions.
> Prior rounds: filings coverage (Round 1–2), US high-value filings + agent-coverage
> guards (Round 3). Like earlier rounds, this file is a working document — delete it
> once every proposal is either authored or rejected.

---

## 1. Review — what the library covers today, and the gap

The library (≈ 580 skills, 40 regions, 92 agents) is overwhelmingly a **filing-converter
catalogue**: source data → regulator-ready file (MeF XML, EDI, IRIS CSV, SAF-T, pain.001…).
That is its strength — deterministic conversions with schemas, worked examples and
validation gates.

A second, smaller species already exists and proves the template generalises beyond
filings — **document-shaped skills** with structured-JSON/markdown outputs and citation
discipline:

| Existing skill (US unless noted) | What it shows |
|---|---|
| `legal-corporate/build-contract-abstract.md` | a *summary* skill already works in-house style: extract → cite the clause → `null` over guessing |
| `legal-corporate/build-contract-review-issues-list.md` | a *review* skill: compare against a supplied rule set (playbook), rate risk, never substitute the AI's own preferences |
| `legal-disputes/build-interview-memo.md`, `build-investigation-chronology.md`, `build-early-data-assessment-report.md` | narrative-to-structure conversions with anchors |
| `legal-ops/build-matter-status-report.md` | recurring reporting deliverable |
| `legal-ediscovery/detect-pii-phi-in-document.md` | per-document screening with location refs |

**The gap:** all of these are locked to one practice area (legal/e-discovery) and one
document species (contracts, matters). The highest-frequency document tasks in any
business — *"summarise this"*, *"give me the one-pager for the CFO"*, *"is this draft
right for the person it's going to?"* — have **no skill at all**, in any region. Users
doing the single most common AI-assisted business task get generic-prompt results with
none of the house discipline (citations, ask-don't-guess, recompute-don't-copy,
validation checklist) that makes the filing skills trustworthy.

What keeps such skills "FinchContext" rather than a generic prompt:

1. **A defined output schema** (like a filing format) — layered summary, exec one-pager,
   review report — so output is predictable and testable.
2. **Anchor discipline** — every extracted claim cites page/§/¶; no uncited statements.
3. **Recompute rule** — derived figures recomputed from components, mismatches surfaced.
4. **Ask, don't guess** — missing audience/purpose/rule set stops the run.
5. **Validation checklist** as the final gate.

## 2. New category: `document-intelligence` (domain: `legal`)

A new category slug `document-intelligence`, mapped to the `legal` domain in
`build-agents.mjs` (`SLUG_DOMAIN`) — these deliverables are owned by the same
knowledge-work roles the legal bundle serves, and the US legal library is already
split into fine-grained override agents where a new one slots in cleanly.

## 3. Tier 1 — authored this round (US)

Three skills — the request's three named use cases — live under
`us/document-intelligence/`, registered in `us/skills.json`, and bundled into a new
US override agent **“Document Intelligence & Briefings”** (source doc → summary →
exec one-pager → audience/context review is a real, ordered workflow with a shared
reconciliation surface: the same anchors and figures flow through all three outputs):

| # | Skill | Does |
|---|---|---|
| 1 | **Build a Structured Document Summary (Layered, Cited)** — `build-document-summary.md` | any business document → layered summary: L0 gist (≤25 w), L1 abstract (≤150 w), L2 key points each with a source anchor, a facts register (parties/dates/amounts/obligations/defined terms), open questions. Schema `doc-summary v1`. |
| 2 | **Build an Executive Summary (BLUF One-Pager)** — `build-executive-summary.md` | long doc + decision context (who decides, what, by when) → one-page BLUF memo: bottom line, situation, 3–5 findings with so-whats, recommendations with owners, dated decision asks, risks. Every derived figure recomputed. Schema `exec-summary v1`. |
| 3 | **Build a Contextual Document Review (Audience & Purpose Fit)** — `build-contextual-document-review.md` | draft + review context (intended reader profile, purpose, lens: legal / compliance / financial / plain-language / counterparty, plus the rule set to review against) → criteria table, severity-ranked findings each with a concrete edit, missing-content list, mechanical send/hold verdict. Legal lens reviews only against user-supplied rule text and flags for counsel. Schema `context-review v1`. |

Design notes:

- Skill 1 is deliberately the **source layer**: skills 2 and 3 accept either raw text or
  its `doc-summary v1` output, which is what makes the three-skill agent reconcile
  (same anchors, same register figures) rather than being three unrelated prompts.
- Skill 3 is the round's answer to *"review in a specific context — legal, or the person
  the document is prepared for"*. It deliberately does **not** overlap the playbook
  contract-review skill: that one compares contract clauses to negotiation positions;
  this one reviews *any* document against *any* named reader + purpose + rule set.
- All three are marked *"Region: United States (structure is jurisdiction-neutral)"* —
  the same precedent `build-contract-abstract.md` set — with US-specific worked examples
  (multi-state sales-tax nexus study; Cal. Civ. Code § 1798.82(d) breach-notice review).

## 4. Tier 2 — proposed, not yet authored (US)

Ranked; each is a real recurring deliverable with an owner, a defined output, and a home
in an existing agent bundle. Author top-down.

| # | Proposed skill | Category | Owner / cycle | Output & notes |
|---|---|---|---|---|
| 4 | Summarize a Deposition / Hearing Transcript | `legal-disputes` | litigation team, per deposition | page:line-cited topical summary + admissions/exhibits index — the standard US litigation-support deliverable; joins the investigations agent |
| 5 | Summarize a Court Filing or Opinion | `legal-disputes` | litigation team, per filing | caption, parties, posture, claims/holdings, relief, **deadlines triggered** (answer/appeal windows as user-confirmed rule inputs) |
| 6 | Build an SEC Filing Brief (10-K / 10-Q / 8-K) | `sec` | IR / board secretariat, quarterly | item-by-item brief keyed to the form's Item numbers; MD&A and risk-factor deltas vs. prior period; joins the statutory-securities-reporting agent |
| 7 | Build a Regulatory-Change Impact Brief | `regulatory` | compliance, per Federal Register rule | rule → applicability test, obligations table with effective/compliance dates, affected-policy map — the US instance of a per-region family (see §5) |
| 8 | Build a Board Briefing Pack Pre-Read | `document-intelligence` | corp sec, per meeting | agenda-keyed pre-read built from N source docs, each item: decision vs. information, one-para summary, ask; reuses `exec-summary v1` per item |
| 9 | Build a Document Delta Summary (two versions) | `document-intelligence` | any negotiation/redraft cycle | change log grouped by significance (substantive / clarifying / editorial), each with both texts + anchors — feeds skill 3 for "what changed" reviews |
| 10 | Build a Plain-Language Rewrite Plan | `document-intelligence` | comms/legal-ops, per outbound doc | Plain Writing Act-style findings (jargon register, sentence-length stats, replacement text) — extracted from skill 3's `plain-language` lens when demand shows |
| 11 | Build Meeting Minutes → Decisions & Actions Register | `document-intelligence` | any governance cadence | transcript/notes → decisions, owners, deadlines, dissents register with anchors |

Rejected for now: "policy summary for employees" (covered by 1+3 composed), "RFP
summary" (too format-diverse for one deterministic schema), per-document-type summary
variants (contract summary, lease summary — the register in `doc-summary v1` already
adapts by `doc.type`; add variants only if evals show the generic register underperforms).

## 5. Regional rollout plan

**Principle: structure travels, context doesn't.** The three Tier-1 schemas are
jurisdiction-neutral; what changes by region is the *rule sets, document species and
language*. So: do **not** copy the trio into 40 regions (that would be 120 near-identical
files with no local substance — the anti-pattern Round 3 warned about). Instead:

- **Phase A (done, this round):** US category + agent; skills marked jurisdiction-neutral,
  so any user can run them today regardless of region.
- **Phase B (next, highest-leverage regional variants)** — author only where a *local
  standard or document species* gives the skill real regional substance:
  - **EU** — Regulatory-Change Impact Brief for EUR-Lex acts (CELEX-keyed: applicability
    by member state, transposition vs. direct effect, dates from the OJ text). The EU
    twin of Tier-2 #7.
  - **UK** — the same for SIs / FCA handbook changes; plus court-document summaries keyed
    to CPR conventions.
  - **Germany / France / Poland / Spain** (deepest existing libraries) — **bilingual
    summary rule** variants: summary language follows the audience profile, not the
    source; defined terms kept in source language with a translation gloss. One shared
    “multilingual document summary” skill per language cluster beats per-country copies.
- **Phase C (rule-pack model, longer term):** keep one neutral skill + per-region
  **rule packs** for the contextual-review lens (e.g. breach-notice content requirements:
  CA §1798.82 ↔ GDPR Art. 34 ↔ UK DPA) supplied as user inputs the skill validates. If a
  rule-pack section proves stable, promote it into a regional skill file.
- **Agent unlock:** a region gets its own Document Intelligence agent when it reaches 3
  document skills (the generator's existing threshold does this automatically once the
  category exists there).

## 6. Wiring done this round

- `us/document-intelligence/` — 3 new skills (see §3), registered in `us/skills.json`
  with fresh UUIDs.
- `build-agents.mjs` — `SLUG_DOMAIN["document-intelligence"] = "legal"`; new US override
  agent `document-intelligence` ("Document Intelligence & Briefings", 3 skill steps).
- Agents regenerated (`node build-agents.mjs` — now 92 agents / 40 regions); full
  structural suite green (4,465 tests), no new orphans, no unbundled skills.

*Last updated: 2026-07-05 — delete this file once Tier 2 (§4) and Phase B (§5) are
authored or explicitly rejected.*
