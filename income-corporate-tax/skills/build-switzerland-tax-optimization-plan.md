# Build a Switzerland Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Swiss taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Switzerland
**Category:** Tax optimization / planning (Bundes-, Kantons- und Gemeindesteuern; Vorsorge)
**Does:** Takes a taxpayer's income, household, canton and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (DBG/StHG and cantonal law), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Switzerland taxes at **federal, cantonal and communal** levels, so the marginal rate and every cap depend on the **canton and commune of residence** — confirm them before quoting figures. Pillar 3a limits and rates change yearly; never invent a threshold. Stay lawful (no abusive *Steuerumgehung*).

---

## Input data required

| Input | Why it matters |
|---|---|
| Canton & commune of residence | Sets the cantonal/communal multiplier and the marginal rate |
| Marital status, dependants | Splitting/joint assessment and family reliefs |
| Income type (employment, self-employment, pension, capital, rental) & amount | Drives the bracket and levers |
| Pillar 3a contributions YTD; employee vs self-employed | The 3a deduction cap differs |
| Pillar 2 (BVG) buy-in capacity (*Einkauf*) | Large deductible buy-ins |
| Property ownership / *Eigenmietwert*, mortgage | Maintenance vs interest deductions |
| Foreign nationals without C permit | Quellensteuer / Nachträgliche ordentliche Veranlagung |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the canton — it changes the answer materially.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `pillar_3a` — tied private pension | DBG art. 33; BVG | Deduct contribution at marginal rate | Annual cap (employee vs self-employed without Pillar 2) |
| `pillar_2_buyin` — pension fund buy-in | BVG art. 79b; DBG art. 33 | Deduct the buy-in; tax-free growth | Up to the fund's *Einkaufspotenzial*; 3-yr lock before lump-sum |
| `property_maintenance` — property upkeep | DBG art. 32 | Deduct actual or flat-rate maintenance | Owner-occupier with Eigenmietwert |
| `mortgage_interest` — debt interest | DBG art. 33 | Deduct interest on private debt | Capped at investment income + CHF 50,000 |
| `staggered_3a_withdrawal` — phased payout | cantonal law | Lower the lump-sum tax on 3a/2 | Spread withdrawals across tax years |
| `donations` — charitable gifts | DBG art. 33a | Deduct gifts to recognised charities | % of net income cap |
| `childcare` — childcare costs | DBG art. 33 | Deduct documented external childcare | Federal and cantonal caps |
| `quellensteuer_correction` — NOV filing | StHG | Reclaim over-withheld Quellensteuer | Non-C-permit holders within the deadline |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse canton/commune, marital status, income type & amount, 3a/2 contributions, property, goals.
2. **Fix the location first** — the canton/commune multiplier sets the marginal rate that drives every saving.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — `saving = deductible_amount × marginal_rate`, capped.
5. **Rank** — by estimated saving × fit, then complexity.
6. **Emit the plan** — JSON per the worked example.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Canton | `taxpayer.canton` |
| Residency status | `taxpayer.residency_status` |
| Combined marginal rate (federal + cantonal + communal) | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_chf` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Deduction levers** (3a, buy-in, maintenance, donations, childcare): `saving = deductible × combined_marginal_rate` (federal + cantonal + communal), capped at the statutory limit.
- **Pillar 2 buy-in**: deductible in the year paid; spreading buy-ins across years multiplies the benefit and respects the 3-year lump-sum lock.
- **Staggered 3a/2 withdrawal**: lump-sum tax is progressive and levied separately; splitting across calendar years lowers the rate.
- Recompute from the taxpayer's figures and the canton's rates; sum into `summary.total_estimated_saving_chf`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Employed engineer in canton Zürich, married, one child, CHF 140,000 salary, has
a Pillar 2 pension fund and has not yet paid into Pillar 3a this year. Owns the
flat she lives in with a mortgage. Goal: cut this year's tax bill.
```

### Output — Switzerland tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "CH",
  "currency": "CHF",
  "taxpayer": {
    "canton": "ZH",
    "residency_status": "resident",
    "marginal_rate_pct": 30,
    "goal": "reduce_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "pillar_3a",
      "title": "Make the maximum Pillar 3a contribution",
      "legal_basis": "DBG art. 33; BVG",
      "estimated_saving_chf": 2150,
      "assumptions": "Full employee 3a cap deducted at a ~30% combined marginal rate",
      "eligibility": "eligible: employed with a Pillar 2 fund; no 3a paid yet this year",
      "action": "Pay into a Pillar 3a account before 31 December",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "pillar_2_buyin",
      "title": "Buy into the Pillar 2 pension fund",
      "legal_basis": "BVG art. 79b; DBG art. 33",
      "estimated_saving_chf": 3000,
      "assumptions": "Voluntary buy-in deducted at the marginal rate; respect the 3-year lock before any lump-sum",
      "eligibility": "conditional: confirm the fund's Einkaufspotenzial on the pension certificate",
      "action": "Request the buy-in capacity from the fund and pay before year end",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "property_maintenance",
      "title": "Claim property maintenance deductions",
      "legal_basis": "DBG art. 32",
      "estimated_saving_chf": 600,
      "assumptions": "Actual or flat-rate maintenance on the owner-occupied flat against the Eigenmietwert",
      "eligibility": "eligible: owner-occupier with imputed rental value",
      "action": "Collect invoices and elect actual vs flat-rate maintenance in the return",
      "deadline": "2027-03-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_chf": 5750,
    "regime_note": "Savings depend on the Zürich cantonal and communal multipliers; confirm the current 3a cap and the fund's buy-in capacity",
    "disclaimer": "Estimates only. Re-confirm all caps, rates and cantonal multipliers for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: canton normalised (`ZH`); CHF amounts are integers; the combined federal/cantonal/communal marginal rate drives each saving.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (canton, residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_chf,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_chf, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_chf`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Canton & commune fixed first; combined marginal rate used for every saving
- [ ] Pillar 3a cap matches the taxpayer's status (employee vs self-employed without Pillar 2)
- [ ] Pillar 2 buy-in checked against the fund's stated capacity; 3-year lump-sum lock noted
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_chf` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current DBG/StHG and cantonal rules, Pillar 3a/2 caps and the resident canton's multipliers before use.*
