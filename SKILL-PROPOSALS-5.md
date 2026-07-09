# Round 5 — Document Drafting: Category, Flagship Agent & Phased Rollout

> **Scope of this round.** The library's document work was, until now, entirely
> *analysis* — the `document-intelligence` category takes a document **in** and
> produces structured analysis **out** (summaries, reviews, briefs, deltas). This
> round adds the inverse — *drafting*: a new `document-drafting` category whose
> skills take deal facts **in** and produce a **professional draft document out**.
> Phase 1 (the flagship commercial-deal bundle) is **authored and shipped** in this
> round; Phases 2–3 are specified here for follow-up. Working document — delete once
> §4 is authored or explicitly rejected.

---

## 1. Review — the gap this round closes

`document-intelligence` (8 skills, universal, domain `legal`) proved the house
template generalises past filings to knowledge work. But every one of those skills
*reads* a document. The single most common **authoring** task a business repeats —
*"draft me the NDA / the SOW / the board resolution for this deal"* — had **no skill
anywhere**, so users got generic-prompt output with none of the house discipline
(defined output structure, ask-don't-guess on deal terms, recompute-every-total,
validation gate).

What keeps a drafting skill "FinchContext" rather than a generic prompt:

1. **A defined document schema** — a fixed clause/section outline per document type,
   so output is predictable and testable (the drafting analogue of a filing format).
2. **A shared Deal Facts register (`deal-doc v1`)** — parties, effective date,
   governing law, notices and consideration normalised once and reused *unchanged*
   across every document in a set. This is the reconciliation surface.
3. **Recompute rule** — every fee/consideration total recomputed from components;
   quoted totals reconciled, mismatches flagged, never silently adopted.
4. **Ask, don't guess** — a missing party name, price, governing law or risk term
   (liability cap, indemnity, IP ownership) stops the run. The AI never invents a
   legal name, a dollar figure or a governing law.
5. **Draft, not advice** — every output is explicitly labelled a *draft for review by
   counsel*, not legal advice. This is the honest framing for generated legal text and
   is stated in the metadata blockquote and the validation checklist of every skill.

## 2. New category: `document-drafting` (domain: `legal`)

Slug `document-drafting`, mapped to the `legal` domain in `build-agents.mjs`
(`SLUG_DOMAIN`) — same owners (legal ops / GC / corporate secretary) the legal and
`document-intelligence` bundles already serve, and the universal override already
replaces `risk-compliance-legal`, so a new legal-domain agent slots in cleanly.

## 3. Phase 1 — authored & shipped this round (flagship)

Five skills under `universal/document-drafting/`, registered in `universal/skills.json`,
bundled into the new universal override agent **“Contract & Deal Documentation”**
(`document-drafting`, 5 skill steps). The set maps one-to-one onto a real, recurring
cycle — a legal-ops owner papering a single commercial deal in one sitting — and its
reason to be an agent is that the **Deal Facts register ties out across all five**:

| # | Skill | Does | Adds to the register |
|---|---|---|---|
| 1 | **Draft a Mutual NDA** — `draft-nda.md` | deal facts → mutual NDA (recitals, CI definition, carve-outs, term/survival, boilerplate) | parties, effective date, governing law, notices (**seeds** the register) |
| 2 | **Draft a Term Sheet / LOI** — `draft-term-sheet.md` | agreed terms → non-binding term sheet with explicit binding/non-binding split | consideration build-up (total recomputed) |
| 3 | **Draft a Master Services Agreement** — `draft-services-agreement.md` | services terms → MSA framework (SOW mechanics, fees, IP, liability cap + carve-outs, indemnities, term) | fee basis, risk allocation |
| 4 | **Draft a Statement of Work** — `draft-statement-of-work.md` | scope brief → SOW under the MSA (deliverables, milestones, fee schedule, acceptance) | milestone fee schedule (total recomputed) |
| 5 | **Draft a Board Resolution / Written Consent** — `draft-board-resolution.md` | authorization request → resolution/consent approving the deal & authorizing officers | (consumes the register verbatim — figures & document titles must match) |

Design notes:

- Skill 1 is deliberately the **register source**: it emits the shared `deal-doc v1`
  block that skills 2–5 reuse unchanged, which is what makes the agent *reconcile*
  (identical party names, dates, governing law across the packet) rather than being
  five unrelated prompts. Skill 5 is the **register sink**: it must approve exactly the
  figures and document titles the earlier documents state.
- All five are marked *"Region: Global (jurisdiction-neutral structure)"* — the same
  precedent the `document-intelligence` trio set — with a US-flavoured worked example
  (a Delaware asset acquisition threaded through all five documents).
- Wiring: `SLUG_DOMAIN["document-drafting"] = "legal"`; new agent added to the
  `universal` override's `agents` list; `node build-agents.mjs` → **94 agents / 40
  regions**; full structural suite green (**4,584 tests**), no orphans, no unbundled
  skills.

## 4. Phases 2–3 — specified, not yet authored

Both are new **universal override agents** in the same `document-drafting` category,
each reusing skills 1–5 where they overlap (agents reference skills by file, so reuse
is free) plus new skills listed below. Each clears the ≥3-skill bar on its own.

### Phase 2 — “Corporate Governance & Secretarial” agent

Owner: the corporate secretary. Cycle: convene → resolve → record → certify. Reuses
skill 5 (board resolution). New skills to author:

| # | Skill (proposed) | Does | Reconciliation surface |
|---|---|---|---|
| 6 | Draft a Notice of Meeting & Agenda | meeting facts → notice + agenda satisfying charter/bylaw notice rules | meeting date, body, quorum basis |
| 7 | Draft Meeting Minutes from Notes | agenda + notes/transcript → formal minutes (attendance, quorum, resolutions as adopted, actions) | resolutions **must match** the board-resolution wording; attendance ↔ quorum |
| 8 | Draft an Officer's / Secretary's Certificate | register + resolutions → certificate attesting incumbency, adopted resolutions, charter in effect | certifies figures/resolutions verbatim from the register |

Note §7 abuts the existing `document-intelligence/build-minutes-decisions-actions-register.md`
(that one *extracts a register* from minutes; §7 *drafts the minutes document* itself) —
keep both; they are inverse operations, and §7 must cite the register skill in its
"When this applies" to steer users to the right one.

### Phase 3 — “Professional Services Engagement” agent

Owner: a consulting/advisory/agency firm. Cycle: propose → engage → scope → change.
Reuses skill 4 (SOW). New skills to author:

| # | Skill (proposed) | Does | Reconciliation surface |
|---|---|---|---|
| 9 | Draft an Engagement Letter | client + service + fee basis → engagement letter (scope, fees, independence/conflict, termination) | client identity, fee basis (→ SOW) |
| 10 | Draft a Fee Schedule / Rate Card | roles + rates + volumes → fee schedule with recomputed blended rate and estimate | rates **must feed** the SOW's fee schedule; blended rate recomputed |
| 11 | Draft a Change Order | baseline SOW + delta → change order repricing scope/schedule | new total = baseline ± delta, recomputed against the SOW |

## 5. Regional rollout (same principle as Round 4: structure travels, context doesn't)

The `deal-doc v1` schemas are jurisdiction-neutral; what changes by region is the
*governing-law boilerplate, entity vocabulary and mandatory clauses*. So do **not** copy
the bundle into 40 regions. Instead:

- **Phase A (this round):** universal category + flagship agent; skills marked
  jurisdiction-neutral so any user runs them today.
- **Phase B (highest-leverage regional variants):** author only where a local standard
  gives real substance — e.g. a **UK** share-capital board resolution keyed to the
  Companies Act 2006 / model articles; **Germany** GmbH `Gesellschafterbeschluss`
  (shareholder resolution) with notarisation flags. One variant per genuine legal
  difference, not per country.
- **Rule-pack model (longer term):** keep one neutral skill + per-region **clause packs**
  (e.g. governing-law + mandatory-consumer-terms packs) supplied as user inputs the
  skill validates against.
- **Agent unlock:** a region gets its own drafting agent once it reaches 3 drafting
  skills — the generator's existing threshold does this automatically.

## 6. Remaining backlog

- §4 Phase 2 (governance, skills 6–8) and Phase 3 (engagement, skills 9–11), each
  authored + added as a universal override agent, then `node build-agents.mjs`.
- §5 Phase B regional resolution variants (UK Companies Act / German GmbH).

*Last updated: 2026-07-09 — delete this file once §6 is authored or explicitly rejected.*
