# Build a Document Delta Summary (Two Versions)

## Skill: Convert two versions of a document into a significance-ranked change log

**Region:** Global (jurisdiction-neutral)
**Category:** Document Intelligence (version comparison)
**Does:** Takes two versions of the same document (prior and current) and produces a **delta summary** — every change located and classified by kind (added / deleted / modified / moved) and significance (substantive / clarifying / editorial), with both texts quoted, the anchor in each version, and a one-line note on what the change does — so a reviewer reads the 5 changes that matter instead of re-reading 40 pages.
**Standard:** house schema `delta-summary v1` (JSON + markdown rendering)

> The delta **reports differences; it does not judge them**. Every change quotes both versions verbatim and cites both anchors; classification follows the code tables, not intuition. Whether a substantive change is *acceptable* is the contextual-review skill's job (feed it this output). If the two texts are not versions of the same document, or a section is unreadable, stop and say so.

---

## When this applies

- Negotiation rounds: what did the counterparty actually change in this turn of the draft.
- Policy/procedure updates: what changed between v3 and v4 before re-approval.
- Regulatory or template updates: what moved between last year's form and this year's.
- Verifying a redline: does the marked-up draft change anything the redline doesn't show.

---

## Input data required

| Group | Fields |
|---|---|
| Version A | the prior text, with its label (e.g. `v3, 2026-05-02`) |
| Version B | the current text, with its label |
| Anchor scheme | pages, §/clause numbers, or fall back to `¶n` per version |
| Context (optional) | who produced B; which party each side is (enables `favours` notes); sections to ignore (headers/footers) |

If clause numbering differs between versions, anchor each quote **in its own version** (`A §7.2 / B §8.1`) — never renumber silently.

---

## Conversion procedure

1. **Read both versions** — confirm they are the same document (same title/parties/subject); note each version's anchor scheme.
2. **Align units** — pair sections/clauses by heading and content, not by number; detect renumbering and pure moves before diffing content.
3. **Diff each aligned pair** — record changes as `added` / `deleted` / `modified` / `moved`; ignore listed boilerplate and pure whitespace.
4. **Classify significance** — `substantive` (rights, obligations, amounts, dates, scope, parties change), `clarifying` (same meaning, tighter words), `editorial` (typos, formatting, renumbering). When in doubt between substantive and clarifying, classify **substantive**.
5. **Describe neutrally** — one line per change on what it does ("cap drops from 2× fees to 1× fees"); add `favours` only when the effect is objectively directional and the parties' sides were supplied.
6. **Emit the output** — totals line, substantive changes first, then clarifying, then an editorial count (individually listed only on request); **validate** against the checklist.

---

## Source → delta field map

| From the versions | → Field |
|---|---|
| Version labels & dates | `meta.a`, `meta.b` |
| Each detected change | `changes[]` → `{ id, kind, significance, refA, refB, before, after, note, favours? }` |
| Renumbering / moves | `changes[].kind = "moved"` with both refs, `before`/`after` empty if text identical |
| Ignored regions | `meta.ignored[]` |
| Counts by class | `totals{ substantive, clarifying, editorial }` |

---

## Worked example (end-to-end)

### Input — two versions of an NDA (excerpts)

```
A (v2, 2026-06-10):
  §5 Term. This Agreement terminates three (3) years from the Effective Date.
  §7 Liability. Neither party's aggregate liability shall exceed two times
     (2x) the fees paid hereunder.
  §9 Governing Law. This Agreement is governed by the laws of the State of
     New York.

B (v3, 2026-06-19, returned by counterparty Novex):
  §5 Term. This Agreement terminates five (5) years from the Effective Date.
  §7 Liability. Neither party's aggregate liability shall exceed the fees
     paid hereunder. The foregoing cap does not apply to breaches of §3
     (Confidentiality).
  §9 Governing Law. This Agreement is governed by the laws of the State of
     New York.
  §10 Publicity. Neither party may use the other's name in marketing
     materials without prior written consent.
```

### After extraction + normalization (intermediate)

```json
{
  "meta": { "a": "v2 (2026-06-10)", "b": "v3 (2026-06-19, counterparty Novex)",
            "sameDocument": true, "sides": { "us": "Discloser", "them": "Novex" } },
  "changes": [
    { "id": "D1", "kind": "modified", "significance": "substantive", "refA": "A §5", "refB": "B §5",
      "before": "terminates three (3) years from the Effective Date",
      "after": "terminates five (5) years from the Effective Date",
      "note": "Term extended 3 → 5 years.", "favours": "Novex (longer confidentiality duty on both, longer tail risk)" },
    { "id": "D2", "kind": "modified", "significance": "substantive", "refA": "A §7", "refB": "B §7",
      "before": "shall not exceed two times (2x) the fees paid",
      "after": "shall not exceed the fees paid … cap does not apply to breaches of §3 (Confidentiality)",
      "note": "Cap halves 2x → 1x fees AND confidentiality breaches now uncapped.", "favours": "Novex" },
    { "id": "D3", "kind": "added", "significance": "substantive", "refA": null, "refB": "B §10",
      "before": null,
      "after": "Neither party may use the other's name in marketing materials without prior written consent.",
      "note": "New mutual publicity restriction.", "favours": null }
  ],
  "totals": { "substantive": 3, "clarifying": 0, "editorial": 0 }
}
```

### Output — delta summary (markdown rendering)

```markdown
# Delta — NDA v2 (2026-06-10) → v3 (2026-06-19, from Novex)
**Totals: 3 substantive · 0 clarifying · 0 editorial**

## Substantive
| # | Where (A→B) | Change |
|---|---|---|
| D1 | §5 → §5 | Term extended **3 → 5 years**. Before: "three (3) years…" · After: "five (5) years…" · Favours: Novex. |
| D2 | §7 → §7 | Liability cap **halved (2x → 1x fees)** and **confidentiality breaches carved out of the cap entirely**. Favours: Novex. |
| D3 | — → §10 | **New clause**: mutual publicity restriction (no use of names without written consent). Mutual. |

Unchanged where it matters: §9 governing law (New York) identical in both versions.
```

Normalisations shown: number words normalised for comparison (`three (3)` ↔ `5 (five)`); the two distinct effects inside one clause edit (cap level + carve-out) reported as one `modified` change with both effects in the note; `favours` stated only where the direction is objective.

---

## Document structure

```
delta-summary v1
├── meta        { a, b, sameDocument, sides?, ignored[] }   — mandatory
├── changes[]   { id, kind, significance, refA, refB,
│                 before, after, note, favours? }           — mandatory (may be empty)
└── totals      { substantive, clarifying, editorial }      — mandatory, must recompute
```

---

## Code tables

### Change kind (`changes[].kind`)

| Code | Meaning |
|---|---|
| `added` | text in B with no counterpart in A (`refA: null`) |
| `deleted` | text in A with no counterpart in B (`refB: null`) |
| `modified` | aligned unit whose content changed |
| `moved` | same text, new location/number — refs differ, texts identical |

### Significance (`changes[].significance`)

| Code | Meaning |
|---|---|
| `substantive` | changes a right, obligation, amount, date, scope, party or remedy |
| `clarifying` | same legal/business meaning, clearer or tighter wording |
| `editorial` | typo, formatting, cross-reference or numbering only |

---

## Comparison rules

- **Align by content, not number** — a renumbered clause is `moved`, not deleted-and-added; diff the content of aligned pairs only.
- **Quote verbatim** — `before`/`after` are exact source text (ellipses allowed for length); the `note` is the only place for paraphrase.
- **Doubt escalates** — uncertain between clarifying and substantive ⇒ substantive; uncertain whether meaning changed ⇒ report the change.
- **`favours` is optional and evidence-based** — only when parties' sides were supplied and the direction is objective; otherwise omit, never guess.
- **Recompute `totals`** from the changes array; the totals line and the array must agree.

---

## Validation checklist

- [ ] Both versions confirmed as the same document; version labels recorded
- [ ] Renumbering and moves separated from content changes; no silent renumbering
- [ ] Every change has kind, significance, both anchors (null only for added/deleted), verbatim before/after, and a neutral one-line note
- [ ] Substantive-vs-clarifying doubt resolved upward; editorial changes counted (listed only on request)
- [ ] `favours` present only where sides were supplied and the effect is objectively directional
- [ ] Totals recomputed and matching the change list; unchanged critical terms called out where the user asked

*Last updated: 2026-07-05 — for acceptability judgements on substantive changes, chain this output into the contextual-document-review skill.*
