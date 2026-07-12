# Build an ISA 320 Materiality Calculation Memo

## Skill: Convert draft financial statements and benchmark choices into a materiality calculation memo

**Region:** Global (region-neutral, ISA 320 / AU-C 320 aligned)
**Category:** Audit & Assurance — planning materiality
**Does:** Takes the draft (or prior-year) financial-statement figures and the engagement team's benchmark and percentage choices and produces a structured **materiality calculation memo** (JSON) — overall materiality, performance materiality, the clearly-trivial threshold, any component or specific materiality levels, with every figure computed, the rationale recorded, and a revision block for updates during the audit.
**Schema version:** Generic materiality memo schema (ISA 320 aligned); deterministic given the same inputs.

> The AI computes and documents; it does **not** choose the benchmark or the percentages — those are the engagement team's professional judgement (ISA 320.4). Benchmark, percentage and haircut choices must be supplied or confirmed by the user; if any is missing, the AI must ask, never default. Every derived amount is recomputed and the arithmetic shown.

---

## When this applies

- Audit planning, once draft or prior-year financial statements are available and the team has chosen a benchmark and percentage ranges.
- Revising materiality mid-audit when the draft figures change materially (ISA 320.12–13) — re-run with the new figures and record the prior values in the revision block.

---

## Input data required

| Group | Fields |
|---|---|
| Engagement | entity name, period end, framework (IFRS / local GAAP), first-year flag |
| Benchmark figures | the candidate benchmarks from the draft FS: profit before tax, revenue, total assets, equity, expenses (whichever apply) |
| Normalisation | any items to normalise out of the benchmark (one-off gains/losses, owner bonuses), with amounts |
| Choices | chosen benchmark + rationale, overall-materiality percentage, performance-materiality percentage (of overall), clearly-trivial percentage (of overall) |
| Optional | component allocations (per component: name, share basis), specific-materiality areas (balance/class, level, reason) |

If the benchmark, a percentage, or a normalisation amount is missing or ambiguous, **ask** — do not assume the "usual" 5% or 75%.

---

## Build procedure

1. **Read the source** — draft FS figures (CSV/JSON/pasted trial-balance extract) and the team's choices.
2. **Normalise the benchmark** — start from the raw benchmark figure and apply each stated normalisation adjustment; show the bridge from raw to normalised.
3. **Compute the levels** —
   overall materiality = normalised benchmark × chosen %;
   performance materiality = overall × chosen %;
   clearly-trivial threshold = overall × chosen %.
   Round each per the stated rounding convention (default: round **down** to the nearest 1,000 of the reporting currency — never round materiality up).
4. **Allocate (optional)** — component materiality per component on the stated basis; each component's level must be below group overall materiality.
5. **Document** — record the rationale for benchmark and each percentage verbatim from the team; note the users of the FS the choice reflects.
6. **Emit the memo** per the document structure and the worked example.
7. **Validate** against the checklist below.

---

## Source → memo field map

| From the source | → Memo field |
|---|---|
| Entity / period / framework | `meta.entity`, `meta.periodEnd`, `meta.framework` |
| Raw benchmark figure | `benchmark.raw` |
| Normalisation items | `benchmark.adjustments[]` → `benchmark.normalised` |
| Chosen benchmark + rationale | `benchmark.name`, `benchmark.rationale` |
| Overall % | `levels.overall.pct` → `levels.overall.amount` |
| Performance % | `levels.performance.pct` → `levels.performance.amount` |
| Clearly-trivial % | `levels.clearlyTrivial.pct` → `levels.clearlyTrivial.amount` |
| Component allocations | `components[]` |
| Specific materiality | `specific[]` |
| Mid-audit revision | `revisions[]` (date, reason, prior levels) |

---

## Code tables

### Common benchmarks (ISA 320.A4 — team's choice, not the AI's)

| Benchmark | Typical when |
|---|---|
| `profit-before-tax` | Profit-oriented entities with stable earnings |
| `revenue` | Volatile or near-break-even earnings; growth entities |
| `total-assets` | Asset-based entities (funds, holdings) |
| `equity` | Capital-focused users; regulated capital |
| `total-expenses` | Not-for-profit / public-sector entities |

### Customary percentage ranges (documentation aid — the chosen value must come from the team)

| Level | Customary range |
|---|---|
| Overall vs. profit before tax | 3% – 10% |
| Overall vs. revenue / assets / expenses | 0.5% – 2% |
| Performance vs. overall | 50% – 75% |
| Clearly trivial vs. overall | up to 5% |

---

## Calculation rules

- **Normalised benchmark** = raw benchmark ± each stated adjustment; show every line of the bridge.
- **Overall materiality** = normalised benchmark × overall %; **performance** = overall × performance %; **clearly trivial** = overall × clearly-trivial %.
- **Rounding**: round each level **down** per the stated convention; state the convention in the memo.
- **Invariants** (recompute, flag violations): clearly trivial < performance < overall; every component level < group overall; a chosen percentage outside the customary range is flagged for explicit justification, not rejected.

---

## Worked example (end-to-end)

### Input — draft figures and team choices

```
Entity "Northgate Manufacturing Ltd", FY end 2026-12-31, IFRS
  Draft profit before tax: 4,650,000 EUR — includes a one-off plant-sale gain of 850,000 EUR
  Team choices: benchmark = normalised PBT ("stable profit-oriented entity; owners and lenders
  focus on earnings"); overall 5%; performance 70% of overall; clearly trivial 5% of overall.
  Rounding: down to nearest 1,000 EUR.
```

### Output — materiality calculation memo (JSON)

```json
{
  "meta": { "entity": "Northgate Manufacturing Ltd", "periodEnd": "2026-12-31", "framework": "IFRS" },
  "benchmark": {
    "name": "profit-before-tax",
    "rationale": "Stable profit-oriented entity; owners and lenders focus on earnings.",
    "raw": 4650000,
    "adjustments": [
      { "item": "One-off gain on plant sale", "amount": -850000 }
    ],
    "normalised": 3800000
  },
  "levels": {
    "overall":        { "pct": 5.0,  "of": "benchmark.normalised", "computed": 190000, "amount": 190000 },
    "performance":    { "pct": 70.0, "of": "levels.overall",       "computed": 133000, "amount": 133000 },
    "clearlyTrivial": { "pct": 5.0,  "of": "levels.overall",       "computed": 9500,   "amount": 9000 }
  },
  "rounding": "down to nearest 1,000 EUR",
  "components": [],
  "specific": [
    { "area": "Directors' remuneration", "level": 10000,
      "reason": "Disclosure sensitive to users irrespective of size" }
  ],
  "revisions": []
}
```

Checks shown: normalised benchmark 4,650,000 − 850,000 = 3,800,000; overall 3,800,000 × 5% = 190,000; performance 190,000 × 70% = 133,000; clearly trivial 190,000 × 5% = 9,500 → rounded down to 9,000; invariant 9,000 < 133,000 < 190,000 holds; all percentages inside the customary ranges.

---

## Validation checklist

- [ ] Benchmark, every percentage, and the rounding convention supplied by the team — nothing defaulted
- [ ] Normalisation bridge shown line by line; normalised benchmark recomputed
- [ ] Overall, performance and clearly-trivial amounts recomputed from the stated percentages
- [ ] Rounding applied downward per the stated convention, never upward
- [ ] Invariant clearly trivial < performance < overall verified; component levels < group overall
- [ ] Percentages outside customary ranges flagged with the team's justification recorded
- [ ] Rationale for the benchmark and the users of the FS documented verbatim
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-07-12 — percentages and rounding conventions are firm-methodology-specific; confirm the engagement team's methodology and any regulator guidance (e.g. for PIEs), and re-run the memo with a revision entry if draft figures change materially during the audit (ISA 320.12–13).*
