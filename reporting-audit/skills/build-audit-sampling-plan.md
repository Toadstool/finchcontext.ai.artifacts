# Build an ISA 530 Audit Sampling Plan (Monetary-Unit Sampling)

## Skill: Convert a population and risk parameters into a monetary-unit sampling plan with selections

**Region:** Global (region-neutral, ISA 530 / AU-C 530 aligned)
**Category:** Audit & Assurance — audit sampling
**Does:** Takes a population (a transaction or balance listing with amounts) and the sampling parameters (tolerable misstatement, expected misstatement, confidence) and produces a **monetary-unit (MUS) sampling plan** (JSON) — sample size, sampling interval, the systematic monetary selections with the item each hits, and the top-stratum (≥ interval) items selected with certainty.
**Schema version:** Generic MUS plan schema (ISA 530 aligned); deterministic given a fixed random start.

> The AI computes the plan and the selections; it does **not** evaluate results or project misstatement (that is a separate step once the sample is tested). Parameters must be set by the engagement team. The AI recomputes every figure and shows the arithmetic.

---

## When this applies

- Substantive tests of details where MUS (probability-proportional-to-size) is the chosen method — typically tests for overstatement of a balance (receivables, additions, payments).
- Output is one sampling plan: parameters, sample size, interval, and the list of selected items with the monetary hit point.
- Excluded: classical variables and attribute sampling, and the evaluation/projection step after testing.

---

## Build procedure

1. **Read the source.** Accept the population as CSV/JSON (item id, description, book amount) plus parameters: tolerable misstatement (TM), expected misstatement (EM), and confidence level (or risk of incorrect acceptance). Parse all rows in a stable order.
2. **Extract & validate parameters.** Confirm TM, EM and confidence are present and `EM < TM`. If a parameter is missing, **stop and ask** — never assume a confidence factor.
3. **Compute the plan.** Population value = Σ book amounts. Reliability (confidence) factor R from the standard Poisson table (see code tables). Sample size n = `R × Population ÷ (TM − EM × expansion)` (basic MUS form below). Sampling interval SI = `Population ÷ n`.
4. **Select.** Separate top-stratum items (book amount ≥ SI) — selected with certainty. For the remaining population, apply systematic monetary selection from a random start `0 ≤ start < SI`, stepping by SI through the cumulative book amount; record which item each monetary hit lands in.
5. **Emit the plan.** Produce JSON per *Document structure*, listing parameters, computed plan and every selection.
6. **Validate.** Run the *Validation checklist*; confirm interval × sample size ≈ population and no high-value item escapes selection.

---

## Source → sampling plan field map

| From the source | → Target field |
|---|---|
| Engagement / population name | `meta.entity`, `meta.population` |
| Tolerable misstatement | `params.tolerableMisstatement` |
| Expected misstatement | `params.expectedMisstatement` |
| Confidence / RIA | `params.confidence`, `params.reliabilityFactor` |
| Σ book amounts | `plan.populationValue` |
| Computed sample size | `plan.sampleSize` |
| Sampling interval | `plan.samplingInterval` |
| Random start | `plan.randomStart` |
| High-value items | `selections[].certainty = true` |
| Each selected item | `selections[]` (itemId, amount, hitAmount) |

---

## Document structure

```
SamplingPlan
├── meta (entity, population, periodEnd, method: "MUS")
├── params (tolerableMisstatement, expectedMisstatement, confidence, reliabilityFactor)
├── plan
│   ├── populationValue / populationCount
│   ├── sampleSize
│   ├── samplingInterval
│   └── randomStart
└── selections[]  (1..n)
    ├── itemId / description / amount
    ├── hitAmount       (cumulative monetary point selected; "" for certainty items)
    └── certainty       (true if amount >= samplingInterval)
```

---

## Code tables

### Reliability (confidence) factors — zero expected errors, Poisson

| Confidence | Risk of incorrect acceptance | Reliability factor R |
|---|---|---|
| `99%` | 1% | `4.61` |
| `95%` | 5% | `3.00` |
| `90%` | 10% | `2.31` |
| `85%` | 15% | `1.90` |
| `80%` | 20% | `1.61` |

(Use the firm's table; factors increase when expected misstatement > 0.)

---

## Calculation rules

- **Population value** = Σ book amounts (overstatement testing assumes positive amounts; segregate credits/zeros and ask if material).
- **Sample size** n = `ceil( R × PopulationValue ÷ (TM − (EM × 1.6)) )` — the EM expansion factor `1.6` is the common default; confirm the firm's factor.
- **Sampling interval** SI = `PopulationValue ÷ n`, 2 decimals.
- **Top stratum:** any item with `amount ≥ SI` is selected with certainty and removed before systematic selection.
- **Systematic selection:** monetary hits at `start, start+SI, start+2·SI, …`; the item is the one whose cumulative book amount first reaches the hit. `0 ≤ start < SI`.
- Recompute every value; an item can be hit once (certainty) — do not double-count.

---

## Worked example (end-to-end)

### Input — population + parameters

```
Population: Trade receivables ledger, 6 customers, as at 2025-12-31
Parameters: Tolerable misstatement = 50,000 ; Expected misstatement = 5,000 ; Confidence = 95%
Item, Customer,        Amount
R-01, Acme Wholesale,  142500.00
R-02, Borealis Foods,   31000.00
R-03, Crest Retail,     18750.00
R-04, Delta Supplies,    9600.00
R-05, Echo Pharma,       7200.00
R-06, Forge Tools,       3950.00
```

### After extraction + normalization (intermediate)

```json
{
  "params": { "tolerableMisstatement": 50000, "expectedMisstatement": 5000, "confidence": "95%", "reliabilityFactor": 3.00 },
  "population": { "value": 213000.00, "count": 6 }
}
```

### Output — sampling plan (JSON)

```json
{
  "meta": { "entity": "Northwind Trading Ltd", "population": "Trade receivables ledger",
            "periodEnd": "2025-12-31", "method": "MUS" },
  "params": { "tolerableMisstatement": 50000.00, "expectedMisstatement": 5000.00,
              "confidence": "95%", "reliabilityFactor": 3.00, "expansionFactor": 1.6 },
  "plan": { "populationValue": 213000.00, "populationCount": 6,
            "sampleSize": 16, "samplingInterval": 13312.50, "randomStart": 4200.00 },
  "selections": [
    { "itemId": "R-01", "description": "Acme Wholesale", "amount": 142500.00, "hitAmount": "", "certainty": true },
    { "itemId": "R-02", "description": "Borealis Foods", "amount": 31000.00, "hitAmount": "", "certainty": true },
    { "itemId": "R-03", "description": "Crest Retail", "amount": 18750.00, "hitAmount": "", "certainty": true },
    { "itemId": "R-04", "description": "Delta Supplies", "amount": 9600.00, "hitAmount": 4200.00, "certainty": false },
    { "itemId": "R-06", "description": "Forge Tools", "amount": 3950.00, "hitAmount": 17512.50, "certainty": false }
  ]
}
```

Normalisations shown: population value `Σ = 213,000.00`; sample size `n = ceil(3.00 × 213000 ÷ (50000 − 5000×1.6)) = ceil(639000 ÷ 42000) = ceil(15.21) = 16`; interval `SI = 213000 ÷ 16 = 13312.50`; items ≥ `13,312.50` (R-01, R-02, R-03) selected with certainty and removed; systematic monetary selection from random start `4,200.00` steps by `13,312.50` through the cumulative amounts of the remaining items (R-04 `0–9,600`, R-05 `9,600–16,800`, R-06 `16,800–20,750`): hit `4,200.00` → R-04; hit `4,200.00 + 13,312.50 = 17,512.50` → R-06; the next hit `30,825.00` exceeds the remaining `20,750.00`, so R-05 is not selected. Every amount recomputed from the listing.

---

## Validation checklist

- [ ] Population read in a stable order; amounts 2dp; credits/zeros segregated and queried if material
- [ ] TM, EM and confidence all supplied; `EM < TM`; reliability factor taken from the firm's table (not invented)
- [ ] Sample size = `ceil(R × Pop ÷ (TM − EM × expansion))`; arithmetic shown
- [ ] Sampling interval = Pop ÷ n; random start within `[0, SI)`
- [ ] Every item ≥ interval selected with certainty and excluded from systematic selection
- [ ] Systematic hits stepped by interval; each mapped to the correct item via cumulative amount
- [ ] No double-counting; plan reconciles (interval × n ≈ population)

---

*Last updated: 2026-09-27 — verify the firm's reliability and expansion factors and confirm MUS is appropriate (overstatement testing of positive balances) before use.*
