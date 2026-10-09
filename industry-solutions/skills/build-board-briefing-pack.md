# Build a Board Briefing Pack Pre-Read

## Skill: Convert an agenda and its source documents into an agenda-keyed board pre-read

**Region:** Global (jurisdiction-neutral)
**Category:** Document Intelligence (governance briefing)
**Does:** Takes a meeting agenda plus the source document(s) behind each item and produces a **board pre-read pack** — a cover sheet listing every decision being asked for, then one brief per agenda item marked *decision / information / noting*, each with a BLUF summary, the exact ask with its deadline, and anchors back into the source documents — so directors arrive ready to decide.
**Standard:** house schema `board-pack v1` (markdown pack; per-item briefs reuse `exec-summary v1` discipline)

> The pack **routes and compresses; the sources decide the facts**. Every figure is recomputed from its source document, every claim carries a source anchor (`doc-id p./§`), and every decision item states its ask verbatim-equivalent to what management proposes — the AI never invents an ask, softens one, or adds items not on the agenda. Missing source documents stop the run for that item.

---

## When this applies

- Assembling the pre-read for a board, committee or steering-group meeting from a pile of management papers.
- The corporate-secretary cycle: same structure every meeting, new sources each time.
- Re-briefing after papers change late: rerun the affected item's brief only.

---

## Input data required

| Group | Fields |
|---|---|
| Meeting | body name, date, meeting type (regular/special); chair if shown |
| Agenda | ordered items; per item: title, sponsor, intended type (decision/information/noting) if stated |
| Sources | per item: the underlying document(s), each given a short `doc-id` (e.g. `FIN-1`) |
| Conventions (optional) | house per-item length limit, required sections, resolution wording style |

If an agenda item has **no source document**, list it in the pack as `no paper received` — do not draft a brief from nothing. If an item's type is not stated, infer it from the source's ask and confirm.

---

## Conversion procedure

1. **Read the sources** — agenda plus each item's documents (PDF text/pasted). Assign `doc-id`s and note each document's own anchor scheme.
2. **Classify each item** — `decision`, `information`, or `noting` (see code table). The classification drives the brief's shape: decision items must end in an ask; information items must not smuggle one in.
3. **Brief each item** — BLUF (≤ 35 words), context (≤ 2 sentences), 2–4 key points with anchors, and for decision items the **ask block**: the proposed resolution, what approving commits the organisation to (money, dates, obligations — recomputed), and the sponsor.
4. **Build the cover sheet** — meeting header, then the **decision register**: every ask in agenda order with its headline number and sponsor, so the full meeting's commitments are visible on one page.
5. **Cross-check the pack** — every agenda item appears exactly once; every ask on the cover sheet matches its item's ask block word-for-word; figures repeated across items (e.g. the same budget number) agree.
6. **Emit the output** — cover sheet + per-item briefs + appendix map (which source pages back which brief), then **validate** against the checklist.

---

## Source → pack field map

| From the inputs | → Pack element |
|---|---|
| Body, date, type, chair | cover header |
| Each decision item's ask + headline figure + sponsor | cover `Decision register` row |
| Agenda item title, sponsor, type | item brief header |
| Source conclusions bearing on the item | item `Key points` (with `doc-id` anchors) |
| Proposed resolution + commitments | item `Ask` block (decision items only) |
| Source uncertainties / conditions | item `Watch` line |
| Item → source pages used | `Appendix map` |

---

## Worked example (end-to-end)

### Input — agenda + two source papers (excerpts)

```
Agenda — Kestrel Foods Ltd Board, 2026-09-24 (regular). Chair: A. Whitfield.
  1. FY27 capital budget — approval (Sponsor: CFO). Paper FIN-1.
  2. Cybersecurity posture — update (Sponsor: CISO). Paper SEC-1.

FIN-1 (12 pp.): p.2 FY27 capex request $8.20M: plant automation $5.6M,
  cold-chain fleet $1.9M, IT $0.7M. p.7 Payback: automation 3.1 yrs.
  p.11 Resolution sought: approve FY27 capital budget of $8.2M; delegate
  individual approvals up to $500k to the CEO.
SEC-1 (6 pp.): p.1 Phishing-resistant MFA now covers 94% of staff (was 61%
  in March). p.4 Two medium-severity incidents in H1, both contained,
  no data loss. p.6 No decision sought; ransomware tabletop planned Q4.
```

### After extraction + normalization (intermediate)

```json
{
  "meeting": { "body": "Kestrel Foods Ltd Board", "date": "2026-09-24", "type": "regular", "chair": "A. Whitfield" },
  "items": [
    { "n": 1, "title": "FY27 capital budget", "sponsor": "CFO", "type": "decision", "docs": ["FIN-1"],
      "ask": { "resolution": "Approve the FY27 capital budget of $8.2M and delegate individual approvals up to $500k to the CEO",
               "commits": 8200000, "currency": "USD", "ref": "FIN-1 p.11" },
      "checks": [ "components 5.6 + 1.9 + 0.7 = 8.2 ✓ (recomputed, FIN-1 p.2)" ] },
    { "n": 2, "title": "Cybersecurity posture", "sponsor": "CISO", "type": "information", "docs": ["SEC-1"], "ask": null }
  ]
}
```

### Output — board pre-read pack (markdown)

```markdown
# Board Pre-Read — Kestrel Foods Ltd · 2026-09-24 (regular) · Chair: A. Whitfield

## Decision register (what this meeting is asked to approve)
| # | Item | Ask | Sponsor |
|---|------|-----|---------|
| 1 | FY27 capital budget | Approve the FY27 capital budget of $8.2M and delegate individual approvals up to $500k to the CEO | CFO |

---

## Item 1 — FY27 capital budget · DECISION · Sponsor: CFO · Paper FIN-1
**BLUF:** Approve an $8.2M FY27 capital budget — 68% plant automation with a
3.1-year payback — and a $500k CEO delegation for individual approvals.

**Context.** Annual capex approval; FY27 requests were consolidated in FIN-1.

**Key points**
1. Request totals $8.2M: automation $5.6M, cold-chain fleet $1.9M, IT $0.7M —
   components recompute to the total. *(FIN-1 p.2)*
2. Automation payback 3.1 years. *(FIN-1 p.7)*

**Ask.** Approve the FY27 capital budget of $8.2M and delegate individual
approvals up to $500k to the CEO. *(FIN-1 p.11)*

## Item 2 — Cybersecurity posture · INFORMATION · Sponsor: CISO · Paper SEC-1
**BLUF:** MFA coverage rose 61% → 94% since March; two medium incidents in H1,
both contained with no data loss. No decision sought.

**Context.** CISO's update on cybersecurity posture, measured against March.

**Key points**
1. Phishing-resistant MFA covers 94% of staff (March: 61%). *(SEC-1 p.1)*
2. Two medium-severity H1 incidents, contained, no data loss. *(SEC-1 p.4)*

**Watch.** Ransomware tabletop planned Q4. *(SEC-1 p.6)*

---
*Appendix map: Item 1 ← FIN-1 pp. 2, 7, 11 · Item 2 ← SEC-1 pp. 1, 4, 6.*
```

Normalisations shown: `$8.20M` → `8200000` + `"USD"` internally, re-rendered as `$8.2M`; component sum **recomputed** (5.6 + 1.9 + 0.7 = 8.2); the information item carries no ask.

---

## Document structure

```
board-pack v1
├── Cover
│   ├── meeting header (body, date, type, chair)      — mandatory
│   └── Decision register (one row per ask)           — mandatory (may be empty)
├── Item brief × N (agenda order)
│   ├── header: n, title, type, sponsor, doc-ids      — mandatory
│   ├── BLUF ≤ 35 words                               — mandatory
│   ├── Context ≤ 2 sentences                         — mandatory
│   ├── Key points 2–4, each with doc-id anchor       — mandatory
│   ├── Ask block                                     — decision items only
│   └── Watch line (uncertainties, next steps)        — optional
└── Appendix map (item → source pages used)           — mandatory
```

---

## Code tables

### Item type

| Code | Meaning | Brief must |
|---|---|---|
| `decision` | board is asked to resolve | end in an Ask block with the resolution and its commitments |
| `information` | update, no resolution | carry **no** ask; a `Watch` line for what comes next |
| `noting` | formal receipt (minutes, reports) | one-line BLUF only |

### Anchors

| Form | Meaning |
|---|---|
| `FIN-1 p.7` | page 7 of the document assigned id FIN-1 |
| `SEC-1 §3` | numbered section |
| `no paper received` | agenda item with no source — brief not drafted |

---

## Calculation rules

- **Recompute every figure that has components** in its source (budget lines → total, before/after percentages) and note the arithmetic; a mismatch is flagged in the item brief, never silently passed to the board.
- **One headline number per BLUF**; exact figures stay in the key points.
- The **same figure appearing in two items must agree**; if sources disagree, flag it on the cover sheet — that is the pack's cross-document reconciliation duty.
- Dates `YYYY-MM-DD`; money with explicit unit, consistent across the pack.

---

## Validation checklist

- [ ] Every agenda item appears exactly once, in agenda order; items without papers marked `no paper received`, not drafted
- [ ] Item types confirmed; every decision item has an Ask block and appears in the cover Decision register with identical wording; no ask hidden in an information item
- [ ] Every key point, ask and watch line carries a doc-id anchor; appendix map lists every source page used
- [ ] All component totals and deltas recomputed; cross-item figure conflicts surfaced on the cover
- [ ] BLUF/context/key-point budgets respected; nothing in any brief goes beyond its sources

*Last updated: 2026-07-05 — align the Ask wording style with the organisation's resolution conventions before circulating.*
