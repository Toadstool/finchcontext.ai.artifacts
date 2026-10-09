# Build an ISA 450 Summary of Uncorrected Misstatements (SUM)

## Skill: Convert accumulated audit misstatements into an evaluated summary of uncorrected misstatements

**Region:** Global (region-neutral, ISA 450 / AU-C 450 aligned)
**Category:** Audit & Assurance — misstatement evaluation
**Does:** Takes the misstatements accumulated during the audit (factual, judgemental, projected), the corrections management has made, and the engagement's materiality levels, and produces a structured **Summary of Uncorrected Misstatements** (JSON) — per-item effects on profit, assets, liabilities and equity, current-period vs. prior-period turnaround under both the iron-curtain and rollover methods, aggregation against materiality, and the conclusion inputs for the engagement team and those charged with governance.
**Schema version:** Generic SUM/SAD schema (ISA 450 aligned); deterministic given the same inputs.

> The AI aggregates, classifies and computes; it does **not** conclude whether the financial statements are materially misstated — that judgement, and the qualitative evaluation (ISA 450.11(a), A21), belong to the engagement team. Misstatement amounts must come from the audit workpapers; the clearly-trivial threshold and materiality levels come from the ISA 320 memo. If an amount, a classification, or a threshold is missing, ask — never estimate a misstatement.

---

## When this applies

- Audit completion: evaluating the effect of uncorrected misstatements before forming the opinion, and preparing the schedule communicated to management and those charged with governance (ISA 450.12–13, ISA 260).
- After each round of client corrections — corrected items move to the corrected register; the SUM re-aggregates what remains.

---

## Input data required

| Group | Fields |
|---|---|
| Engagement | entity, period end, currency; materiality levels from the ISA 320 memo (overall, performance, clearly trivial) |
| Misstatements | per item: id, description, type (`factual` / `judgemental` / `projected`), source (workpaper ref), amounts by element (profit effect, assets, liabilities, equity), corrected? |
| Prior period | uncorrected misstatements brought forward that reverse (turn around) in the current period, with amounts |
| Classification | per item: affected caption(s), qualitative flags (e.g. covenant-sensitive, changes profit to loss, related-party) |

Items below the clearly-trivial threshold are excluded from accumulation (per ISA 450.5) — but only if the threshold is supplied.

---

## Build procedure

1. **Read the source** — the accumulated-misstatements register (CSV/JSON/pasted schedule), the corrected list, prior-period brought-forward items, and the materiality levels.
2. **Filter** — drop items below the clearly-trivial threshold (recording the count dropped); exclude items management has corrected (list them in the corrected block with their effect).
3. **Classify** — each remaining item as factual / judgemental / projected, with its workpaper source and qualitative flags carried through.
4. **Compute both methods** —
   **rollover** (current-period income-statement effect: current items + turnaround of prior-period items);
   **iron curtain** (balance-sheet-cumulative effect at period end).
   Sum each element (profit, assets, liabilities, equity) under both methods.
5. **Compare to materiality** — each method's aggregate vs. overall and performance materiality; per-caption totals vs. any specific materiality; flag proximity (≥ 80% of a level) as well as breaches.
6. **Emit the SUM** per the worked example, including the corrected-items block and the qualitative-flags list for the team's evaluation.
7. **Validate** against the checklist below.

---

## Source → SUM field map

| From the source | → SUM field |
|---|---|
| Materiality levels | `materiality.overall`, `materiality.performance`, `materiality.clearlyTrivial` |
| Misstatement rows | `items[]` (id, description, type, source, effects, flags) |
| Corrected items | `corrected[]` |
| Prior-period turnaround | `items[].turnaround`, method totals |
| Rollover totals | `evaluation.rollover{}` |
| Iron-curtain totals | `evaluation.ironCurtain{}` |
| Breach / proximity flags | `evaluation.flags[]` |

---

## Code tables

### Misstatement types (ISA 450.A6)

| Code | Meaning |
|---|---|
| `factual` | No doubt — a known, specific misstatement |
| `judgemental` | Difference in estimate or accounting-policy judgement |
| `projected` | Extrapolated from a sample to the population |

### Evaluation methods

| Code | Meaning |
|---|---|
| `rollover` | Current-period income-statement effect, incl. prior-year turnaround |
| `iron-curtain` | Cumulative balance-sheet effect as at period end |

---

## Calculation rules

- **Per item**: profit effect + balance-sheet effects as recorded in the workpapers; sign convention: an overstatement of an element (profit, assets, liabilities, equity) is positive and an understatement negative, so each item satisfies assets = liabilities + equity (an unrecorded liability is a negative liabilities effect).
- **Rollover aggregate (profit)** = Σ current-period profit effects + Σ prior-period turnaround effects.
- **Iron-curtain aggregate (profit)** = Σ cumulative uncorrected effects at period end (turnaround excluded).
- **Both methods are computed and shown** — a misstatement material under either method must be flagged (the "dual method" discipline).
- **Flags**: aggregate ≥ overall materiality ⇒ `breach`; ≥ 80% of overall or performance ⇒ `proximity`; any qualitative flag on an individually small item is carried to `evaluation.flags` regardless of size.
- Recompute every total from the item rows; never accept a summed schedule figure.

---

## Worked example (end-to-end)

### Input — accumulated misstatements at completion

```
Entity "Northgate Manufacturing Ltd", FY 2026-12-31, EUR
  Materiality (from ISA 320 memo): overall 190,000; performance 133,000; clearly trivial 9,000
  M-01 factual (WP F-12): unrecorded supplier invoice — profit +42,000, liabilities -42,000
  M-02 projected (WP D-07): receivables MUS projection — profit +61,000, assets +61,000
  M-03 judgemental (WP G-03): warranty-provision estimate difference — profit +35,000, liabilities -35,000
  M-04 factual (WP F-15): cut-off sale — 7,500 (below clearly trivial)
  PY-01 prior-year uncorrected accrual 28,000 reversed this period — profit turnaround -28,000
  Corrected by management: C-01 inventory NRV write-down 55,000 (booked 2027-01-30)
```

### Output — Summary of Uncorrected Misstatements (JSON)

```json
{
  "meta": { "entity": "Northgate Manufacturing Ltd", "periodEnd": "2026-12-31", "currency": "EUR" },
  "materiality": { "overall": 190000, "performance": 133000, "clearlyTrivial": 9000 },
  "excludedBelowTrivial": { "count": 1, "ids": ["M-04"] },
  "corrected": [
    { "id": "C-01", "description": "Inventory NRV write-down", "profitEffect": -55000, "bookedOn": "2027-01-30" }
  ],
  "items": [
    { "id": "M-01", "type": "factual", "source": "WP F-12",
      "description": "Unrecorded supplier invoice",
      "effects": { "profit": 42000, "assets": 0, "liabilities": -42000, "equity": 42000 }, "flags": [] },
    { "id": "M-02", "type": "projected", "source": "WP D-07",
      "description": "Projected receivables overstatement (MUS)",
      "effects": { "profit": 61000, "assets": 61000, "liabilities": 0, "equity": 61000 }, "flags": [] },
    { "id": "M-03", "type": "judgemental", "source": "WP G-03",
      "description": "Warranty provision estimate difference",
      "effects": { "profit": 35000, "assets": 0, "liabilities": -35000, "equity": 35000 }, "flags": [] },
    { "id": "PY-01", "type": "factual", "source": "PY SUM",
      "description": "Prior-year accrual turnaround",
      "turnaround": true,
      "effects": { "profit": -28000, "assets": 0, "liabilities": 0, "equity": 0 }, "flags": [] }
  ],
  "evaluation": {
    "rollover":    { "profit": 110000, "assets": 61000, "liabilities": -77000, "equity": 138000 },
    "ironCurtain": { "profit": 138000, "assets": 61000, "liabilities": -77000, "equity": 138000 },
    "flags": [
      { "level": "proximity", "method": "iron-curtain", "measure": "profit",
        "detail": "138,000 is 104% of performance materiality (133,000) and 73% of overall (190,000)" },
      { "level": "proximity", "method": "rollover", "measure": "profit",
        "detail": "110,000 is 83% of performance materiality (133,000)" }
    ]
  },
  "conclusionInputs": {
    "note": "Aggregates below overall materiality under both methods; iron-curtain profit effect exceeds performance materiality — engagement team to evaluate per ISA 450.11 and communicate per ISA 450.12–13."
  }
}
```

Checks shown: rollover profit 42,000 + 61,000 + 35,000 − 28,000 = 110,000; iron-curtain profit 42,000 + 61,000 + 35,000 = 138,000 (turnaround excluded); M-04 (7,500) excluded as below the 9,000 clearly-trivial threshold and counted in `excludedBelowTrivial`; corrected C-01 listed but not aggregated; both methods compared to the ISA 320 levels with proximity flags, and the conclusion left to the team.

---

## Validation checklist

- [ ] Every accumulated item present exactly once — corrected items in `corrected`, sub-trivial items counted in `excludedBelowTrivial`, nothing dropped silently
- [ ] Amounts and classifications copied from workpapers — nothing estimated; missing values asked about
- [ ] Materiality levels taken from the ISA 320 memo, not re-derived
- [ ] Rollover and iron-curtain aggregates both computed, per element, from the item rows
- [ ] Prior-period turnaround included in rollover and excluded from iron curtain
- [ ] Breach and proximity flags computed against overall and performance materiality; qualitative flags carried regardless of size
- [ ] Conclusion inputs stated without concluding — the opinion judgement stays with the team
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-09-27 — dual-method (iron-curtain/rollover) practice and the 80% proximity convention are firm-methodology-specific; confirm the engagement methodology, tie the levels to the current ISA 320 memo revision, and align the communication schedule with ISA 260 requirements before issuing.*
