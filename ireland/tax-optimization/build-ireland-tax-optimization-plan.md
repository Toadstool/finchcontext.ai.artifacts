# Build an Ireland Personal Tax-Optimization Plan (JSON)

## Skill: Convert an Irish taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Ireland
**Category:** Tax optimization / planning (income tax, USC, PRSI)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Taxes Consolidation Act 1997), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Irish income tax has two rates (20% / 40%) plus **USC** and **PRSI**; the standard-rate band, credits and the age-related pension relief limits change with each Finance Act — every figure is a template the AI must re-confirm. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence & domicile | Worldwide vs remittance basis (non-domiciled) |
| Marital status, joint vs single assessment, dependants | Band and credits |
| Income type (PAYE, self-employed, rental, dividends, foreign) & amount | Drives the rate and levers |
| Age | Age-related pension relief percentage limit |
| Pension contributions YTD (occupational/PRSA/RAC) | The main relief lever |
| Medical expenses, tuition fees, rent paid | Credits/reliefs |
| Capital gains / disposals planned | CGT annual exemption and timing |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume domicile or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `pension_relief` — pension contributions | TCA 1997 ss. 774–787 | Relief at the marginal rate (up to 40%) | Age-related % of net relevant earnings, capped at €115,000 earnings |
| `remittance_basis` — non-dom remittance | TCA 1997 | Foreign income/gains taxed only if remitted | Resident but non-Irish-domiciled |
| `medical_expenses` — health expense relief | TCA 1997 s. 469 | 20% credit on qualifying expenses | Non-routine; some at marginal rate (nursing home) |
| `rent_tax_credit` — rent paid | TCA 1997 | Credit on private rent | Annual cap; principal/qualifying tenancy |
| `tuition_fees` — third-level fees | TCA 1997 s. 473A | 20% relief above the disregard | Approved course; per-claim disregard |
| `cgt_timing` — annual CGT exemption | CGTA / TCA | First €1,270 of gains exempt each year | Per person, not transferable |
| `eii_relief` — Employment Investment Incentive | TCA 1997 Part 16 | Relief on qualifying equity investment | Risk capital; holding period |
| `small_benefit` — small benefit exemption | TCA 1997 s. 112B | Tax-free vouchers from employer | Annual cap; number of benefits |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residence/domicile, assessment basis, income type & amount, age, pension, reliefs, goals.
2. **Fix residence & domicile first** — the remittance basis can dominate for non-doms.
3. **Screen each lever** — run its eligibility test; drop non-applicable.
4. **Estimate the saving** — `saving = relievable_amount × applicable_rate`, capped (pension uses the age-related % of capped earnings).
5. **Rank** — by estimated saving × fit, then complexity.
6. **Emit the plan** — JSON per the worked example.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Calculation rules

- **Pension relief**: deductible = min(contribution, age-related % × min(net relevant earnings, €115,000)); `saving = deductible × 40%` for a higher-rate taxpayer.
- **Credit levers** (medical, rent, tuition): `saving = qualifying_base × credit_rate` (often 20%), after any disregard.
- **CGT timing**: `saving = min(gain, €1,270) × 33%` by using the annual exemption; split disposals across tax years.
- **Remittance basis**: `saving = unremitted_foreign_income × marginal_rate` deferred while not remitted.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Higher-rate PAYE employee in Dublin, age 41, single assessment, salary
€90,000, currently contributing little to a pension, paid €1,200 of non-routine
medical expenses and rents an apartment. Goal: cut this year's tax.
```

### Output — Ireland tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "IE",
  "currency": "EUR",
  "taxpayer": {
    "residency_status": "resident_domiciled",
    "marginal_rate_pct": 40,
    "goal": "reduce_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "pension_relief",
      "title": "Increase pension contributions to the age-related limit",
      "legal_basis": "TCA 1997 ss. 774–787",
      "estimated_saving_eur": 8000,
      "assumptions": "Age 41 allows 25% of earnings; topping up €20,000 relieved at 40%",
      "eligibility": "eligible: within the 25% age band and the €115,000 earnings cap",
      "action": "Make an AVC/PRSA contribution and claim relief for the year",
      "deadline": "2027-10-31",
      "confidence": "high"
    },
    {
      "lever": "rent_tax_credit",
      "title": "Claim the rent tax credit",
      "legal_basis": "TCA 1997 (rent tax credit)",
      "estimated_saving_eur": 1000,
      "assumptions": "Credit on private rent up to the annual cap",
      "eligibility": "eligible: qualifying tenancy and registered landlord",
      "action": "Claim via the Revenue myAccount return",
      "deadline": "2027-12-31",
      "confidence": "high"
    },
    {
      "lever": "medical_expenses",
      "title": "Claim health expense relief",
      "legal_basis": "TCA 1997 s. 469",
      "estimated_saving_eur": 240,
      "assumptions": "20% relief on €1,200 of qualifying non-routine expenses",
      "eligibility": "eligible: documented qualifying expenses",
      "action": "Upload receipts and claim on the annual return",
      "deadline": "2027-12-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 9240,
    "regime_note": "Pension relief is capped by the age-related percentage and €115,000 earnings ceiling; credits are mostly at 20%",
    "disclaimer": "Estimates only. Re-confirm the rate band, pension age limits and credit caps for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residence/domicile normalised; euro amounts are integers; pension relief capped by the age-related band.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residence & domicile fixed first; remittance basis considered for non-doms
- [ ] Pension relief capped by the age-related percentage and the €115,000 earnings ceiling
- [ ] Credit levers applied at the correct rate (mostly 20%) after any disregard
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-24 — verify against the current Taxes Consolidation Act 1997, the standard-rate band, pension age limits and credit caps before use.*
