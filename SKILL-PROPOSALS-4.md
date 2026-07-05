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

## 3. Tier 1 — authored (now in `global/`)

> **Placement update:** skills that serve multiple regions live in `global/` — the
> Tier-1 trio was moved from `us/document-intelligence/` to
> `global/document-intelligence/` (same UUIDs, Region metadata updated), and the
> "Document Intelligence & Briefings" agent is now a **global** override agent.

Three skills — the request's three named use cases — live under
`global/document-intelligence/`, registered in `global/skills.json`, and bundled into
the global override agent **“Document Intelligence & Briefings”** (source doc → summary →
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

## 4. Tier 2 — authored

All Tier-2 proposals are authored. Per the placement rule (*multi-region skills go in
`global/`*), the audience-agnostic ones landed in `global/document-intelligence/` and
only the genuinely US-bound ones in `us/`; the regulatory-change brief was generalised
from a US Federal Register skill into one multi-jurisdiction skill (Federal Register /
EUR-Lex / UK SI code tables), which supersedes the per-region family sketched in §5.

| # | Skill | Lives in | Agent |
|---|---|---|---|
| 4 | Summarize a Deposition Transcript (Page:Line-Cited) | `us/legal-disputes/` | US Litigation Support & Case Summaries (new) |
| 5 | Summarize a Court Filing or Opinion (US) | `us/legal-disputes/` | US Litigation Support & Case Summaries (new) |
| 6 | Build an SEC Filing Brief (10-K / 10-Q / 8-K) | `us/sec/` | US Statutory & Securities Reporting (added) |
| 7 | Build a Regulatory-Change Impact Brief (multi-jurisdiction) | `global/document-intelligence/` | Global Document Intelligence & Briefings |
| 8 | Build a Board Briefing Pack Pre-Read | `global/document-intelligence/` | Global Document Intelligence & Briefings |
| 9 | Build a Document Delta Summary (Two Versions) | `global/document-intelligence/` | Global Document Intelligence & Briefings |
| 10 | Build a Plain-Language Rewrite Plan | `global/document-intelligence/` | Global Document Intelligence & Briefings |
| 11 | Build a Decisions & Actions Register from Meeting Minutes | `global/document-intelligence/` | Global Document Intelligence & Briefings |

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

- `global/document-intelligence/` — 8 skills (Tier-1 trio moved from `us/`, same UUIDs,
  plus 5 new), registered in `global/skills.json`.
- `us/legal-disputes/` + `us/sec/` — 3 US-bound skills, registered in `us/skills.json`.
- `build-agents.mjs` — `SLUG_DOMAIN["document-intelligence"] = "legal"`; **global**
  override now also replaces `risk-compliance-legal` and adds the
  `document-intelligence` agent (8 skill steps); **US** override: `document-intelligence`
  agent removed (skills moved), new `litigation-support` agent (deposition + court-filing
  summaries + the chronology they feed), SEC filing brief added to
  `statutory-securities-reporting`.
- Agents regenerated (`node build-agents.mjs` — 93 agents / 40 regions); full structural
  suite green (4,537 tests), no orphans, no unbundled skills.

## 7. Remaining backlog

- §5 Phase B language variants (bilingual summary rules for DE/FR/PL/ES) and Phase C
  per-jurisdiction rule packs for the contextual-review lens — still open. The
  multi-jurisdiction regulatory brief (§4 #7) already covers the EUR-Lex / UK SI cases
  that Phase B listed as separate skills.

*Last updated: 2026-07-05 — delete this file once §7 is authored or explicitly rejected.*
