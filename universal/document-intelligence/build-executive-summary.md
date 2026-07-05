# Build an Executive Summary (BLUF One-Pager)

## Skill: Convert a long document into a one-page, decision-oriented executive summary

**Region:** Global (jurisdiction-neutral; BLUF conventions US-origin, worked example US-flavoured)
**Category:** Document Intelligence (executive communication)
**Does:** Takes a long document (report, study, proposal, assessment) plus the decision context, and produces a **one-page executive summary** in BLUF (bottom line up front) form — the bottom line, the situation in two sentences, 3–5 findings each with a "so what", recommendations with owners, explicit decision asks with deadlines, and the key risks — so an executive can decide without reading the source.
**Standard:** house schema `exec-summary v1` · US BLUF / one-page memo conventions

> An executive summary **decides the order; the source decides the facts**. Every finding, figure and risk must come from the source document (recomputed, never copied blind); the AI adds structure and salience, not new claims. If the source supports no clear bottom line, or the decision being asked for is not stated, the AI must ask — an executive summary without a decision ask is a book report.

---

## When this applies

- Preparing a board, C-suite or steering-committee pre-read from a long report.
- Turning a consultant study, audit report or assessment into the memo that gets a decision made.
- The cover page for anything longer than ~5 pages that ends in "please approve / choose / fund".

---

## Input data required

| Group | Fields |
|---|---|
| Source | the full document text (or its `doc-summary v1` output from the document-summary skill) |
| Decision context | who decides; what decision is being asked for; when it is needed |
| Constraints (optional) | word limit if stricter than one page; house template; figures that must appear |

If the decision being sought is not stated in the source and not supplied by the user, **ask** — do not invent an ask.

---

## Conversion procedure

1. **Read the source** — the full document (PDF text/pasted) or a prior structured summary. Note the anchor scheme (page/section) for the appendix pointers.
2. **Fix the decision frame** — decider, decision, deadline. Confirm with the user if any of the three is missing.
3. **Extract candidate findings** — every conclusion the source draws, with its supporting figure(s) and anchor. Recompute any derived number (totals, percentages, deltas) from the source's own components.
4. **Select and rank** — keep the 3–5 findings that bear on the decision; rank by impact on it. For each, write the finding (fact) and the *so-what* (why the decider cares) as separate sentences.
5. **Draft the page top-down** — BLUF (≤ 35 words: recommendation + headline number + deadline), situation (≤ 2 sentences), findings, recommendations (each with an owner), decision asks (imperative, dated), risks & caveats (top 2–3, including what the source itself flags as uncertain).
6. **Emit the output** — the one-page markdown memo per the structure below, then **validate** length and traceability against the checklist.

---

## Source → executive summary field map

| From the source / context | → Section |
|---|---|
| Decider, decision, deadline (user-supplied) | header `To / Decision / Needed by` |
| Core recommendation + headline figure | `BLUF` |
| Background the decider must have | `Situation` (≤ 2 sentences) |
| Decision-bearing conclusions + figures | `Findings 1–5` (fact + so-what, with source anchor) |
| Proposed actions | `Recommendations` (verb, owner, date) |
| What is being asked of the decider | `Decision asks` (numbered, dated) |
| Stated uncertainties, assumptions, exposure | `Risks & caveats` |
| Everything else | `Appendix pointer` (source section refs only) |

---

## Worked example (end-to-end)

### Input — decision context + excerpts of a 38-page state sales-tax nexus study

```
Decision context: To the CFO, Harbor Peak Outfitters, Inc. Decision: approve
multi-state sales-tax registration plan and budget. Needed by: 2026-07-31.

Source excerpts (Nexus Study, June 2026, 38 pp.):
p.4  FY2025 remote sales: $18.4M across 41 states; company is registered
     and collecting only in WA (home state).
p.9  Economic-nexus thresholds ($100k sales or 200 transactions in most
     states) exceeded in 17 states in FY2025.
p.12 Estimated uncollected tax exposure for the 17 states, FY2024–FY2025:
     $1,410,000 plus interest; penalties typically 25% if discovered on
     audit vs. generally waived under voluntary disclosure (VDA).
p.21 Registration + automation cost estimate: $96,000 one-time,
     $84,000/yr ongoing.
p.30 Recommended sequence: VDAs in the 6 states with >$100k exposure;
     prospective registration in the other 11 by 2026-10-01.
p.33 Caveat: exposure model assumes product taxability mapping is correct
     in 4 apparel states; not yet validated.
```

### After extraction + normalization (intermediate)

```json
{
  "frame": { "to": "CFO, Harbor Peak Outfitters, Inc.",
             "decision": "approve multi-state registration plan and budget",
             "neededBy": "2026-07-31" },
  "findings": [
    { "fact": "Economic-nexus thresholds exceeded in 17 states in FY2025 (remote sales $18.4M / 41 states; registered only in WA).",
      "soWhat": "Company is currently non-compliant in 17 states.", "ref": "pp. 4, 9" },
    { "fact": "Uncollected-tax exposure FY2024–FY2025 estimated at $1,410,000 plus interest.",
      "soWhat": "Audit discovery adds ~25% penalties (~$352,500); VDAs generally waive them.", "ref": "p. 12" },
    { "fact": "Remediation costs $96,000 one-time and $84,000/yr.",
      "soWhat": "≈ 6.8% of the exposure it retires — recomputed 96000 / 1410000 = 0.068.", "ref": "p. 21" }
  ],
  "asks": [
    { "ask": "Approve VDAs in the 6 states with > $100,000 exposure", "by": "2026-07-31", "ref": "p. 30" },
    { "ask": "Approve prospective registration in the remaining 11 states", "by": "2026-10-01", "ref": "p. 30" },
    { "ask": "Approve budget: $96,000 one-time + $84,000/yr", "by": "2026-07-31", "ref": "p. 21" }
  ],
  "risks": [
    { "risk": "Exposure model assumes unvalidated product-taxability mapping in 4 apparel states — figure may move.", "ref": "p. 33" }
  ]
}
```

### Output — one-page executive summary (markdown)

```markdown
# Executive Summary — Multi-State Sales-Tax Nexus Remediation
**To:** CFO, Harbor Peak Outfitters, Inc. · **Decision:** approve registration
plan & budget · **Needed by:** 2026-07-31

**Bottom line:** Register in 17 states now — via VDA in the 6 largest —
to cap a $1.41M uncollected-tax exposure before audit adds ~$350k in
penalties. Cost: $96k one-time + $84k/yr.

**Situation.** FY2025 remote sales were $18.4M across 41 states while the
company collects sales tax only in Washington. A June 2026 nexus study
(38 pp.) quantified where that creates liability.

**Findings**
1. Economic-nexus thresholds were exceeded in 17 states in FY2025 — the
   company is non-compliant there today. *(pp. 4, 9)*
2. Exposure for FY2024–25 is $1.41M plus interest; on audit, penalties of
   ~25% (≈ $352.5k) typically apply, but are generally waived under
   voluntary disclosure. *(p. 12)*
3. Full remediation costs $96k one-time + $84k/yr — about 6.8% of the
   exposure it retires. *(p. 21)*

**Recommendations.** Run VDAs in the 6 states with > $100k exposure
(owner: Tax Director, start on approval); register prospectively in the
other 11 by 2026-10-01 (owner: Controller).

**Decision asks**
1. Approve the 6-state VDA program — by 2026-07-31.
2. Approve prospective registration in 11 states — effective by 2026-10-01.
3. Approve $96k one-time + $84k/yr budget — by 2026-07-31.

**Risks & caveats.** Exposure assumes product-taxability mapping in 4
apparel states that the study has not yet validated *(p. 33)*; the $1.41M
figure may move in either direction.

*Detail: nexus analysis pp. 6–15 · cost model pp. 19–23 · sequencing p. 30.*
```

Normalisations shown: penalty figure **recomputed** (1,410,000 × 0.25 = 352,500 — the source states only "25%"); cost ratio recomputed (96,000 ÷ 1,410,000 = 6.8%); all asks dated; every finding carries its page anchor.

---

## Document structure

```
exec-summary v1 (one page, in order)
├── Header          To / Decision / Needed by                 — mandatory
├── BLUF            ≤ 35 words: recommendation + number + date — mandatory, first
├── Situation       ≤ 2 sentences of context                  — mandatory
├── Findings        3–5, each fact + so-what + anchor         — mandatory
├── Recommendations verb + owner + date each                  — mandatory
├── Decision asks   numbered, imperative, dated               — mandatory
├── Risks & caveats top 2–3, incl. source's own caveats       — mandatory
└── Appendix pointer source-section refs only                 — optional
```

---

## Code tables

### So-what framings (pick the one the finding actually supports)

| Code | The finding matters because it changes… |
|---|---|
| `exposure` | money or legal risk the org already carries |
| `cost` | what the proposed action costs or saves |
| `deadline` | when acting stops being optional |
| `capability` | what the org can or cannot do |
| `compliance` | a duty owed to a regulator or counterparty |

### Length budgets

| Section | Budget |
|---|---|
| whole page | ≤ 400 words |
| BLUF | ≤ 35 words |
| Situation | ≤ 2 sentences |
| each finding | ≤ 45 words |
| each ask | one imperative sentence + date |

---

## Calculation rules

- **Recompute every derived figure** from the source's components (penalties, ratios, deltas, totals); show the arithmetic in a closing note. A printed figure that fails recomputation goes to *Risks & caveats*, not silently into the page.
- **One headline number in the BLUF** — the one the decision turns on; round for readability ($1,410,000 → "$1.41M") but keep the exact figure in the findings.
- Dates `YYYY-MM-DD`; money with explicit unit ($ / $k / $M used consistently).
- Every finding and risk carries a source anchor; asks carry the anchor of the section that proposed them.

---

## Validation checklist

- [ ] Decider, decision and deadline confirmed (asked if missing) and shown in the header
- [ ] BLUF is first, ≤ 35 words, and contains a recommendation, the headline number and a date
- [ ] 3–5 findings, each a source-anchored fact plus an explicit so-what; nothing in the page is absent from the source
- [ ] Every derived figure recomputed and the arithmetic noted; discrepancies surfaced as caveats
- [ ] Every recommendation has an owner and date; every decision ask is imperative and dated
- [ ] Source's own uncertainties appear under risks; total length within one page (≤ 400 words)

*Last updated: 2026-07-05 — verify the house `exec-summary` schema version and any client memo template before use.*
