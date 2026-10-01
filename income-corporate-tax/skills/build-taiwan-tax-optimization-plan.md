# Build a Taiwan Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Taiwan taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Taiwan
**Category:** Tax optimization / planning (綜合所得稅 individual income tax)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Income Tax Act 所得稅法), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Taiwan brackets, the standard/itemised deductions and the exemption amounts are set yearly by the MOF — every figure is a template the AI must re-confirm. Residency (≥183 days) decides whether the progressive resident rates or the flat non-resident withholding applies. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Days of physical presence in Taiwan | Resident (≥183) progressive vs non-resident flat withholding |
| Marital status, dependants, ages | Exemptions and dependant deductions |
| Income type (salary, professional, rental, dividends, overseas) & amount | Drives the bracket and levers |
| Standard vs itemised deduction candidates (mortgage interest, insurance, donations, medical, tuition) | Picks the larger deduction |
| Labor/National pension & voluntary pension contributions | Special deductions |
| Overseas income (≥ NTD 1m) | Basic Income (AMT) exposure |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency days or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `itemised_vs_standard` — pick the larger deduction | Income Tax Act art. 17 | Higher deduction lowers taxable income | Itemise only if total > standard deduction |
| `mortgage_interest` — self-use house loan interest | art. 17 | Deduct interest (less savings-interest special deduction) | One self-use residence; annual cap |
| `insurance_premiums` — life/health insurance | art. 17 | Deduct premiums per insured person | Per-person cap; NHI premiums separate |
| `voluntary_pension` — voluntary labor pension | Labor Pension Act | Exclude up to 6% of wages from taxable income | Employee voluntary contribution |
| `donations` — charitable donations | art. 17 | Deduct gifts to approved bodies | % of gross income cap; unlimited for some public donations |
| `dependant_exemptions` — relatives | art. 17 | Exemption per qualifying dependant | Support test; extra for ≥70 |
| `tuition_preschool_longterm` — special deductions | art. 17 | College tuition, preschool, long-term care special deductions | Per-child/per-person caps; phase-outs |
| `amt_review` — Basic Income management | Income Basic Tax Act | Manage overseas income/insurance to limit AMT | Overseas income ≥ NTD 1m threshold |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency days, household, income type & amount, deduction candidates, overseas income, goals.
2. **Fix residency first** — non-residents face flat withholding and most levers do not apply.
3. **Choose standard vs itemised** — compute both; keep the larger.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — `saving = deductible × marginal_rate`, capped.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Residency (days present → resident / non-resident) | `taxpayer.residency_status` |
| Marginal rate | `taxpayer.marginal_rate_pct` |
| Goal | `taxpayer.goal` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_twd` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Deduction levers**: `saving = deductible_amount × marginal_rate`, capped at the statutory limit; itemised total must beat the standard deduction to be worthwhile.
- **Voluntary pension**: contributions up to 6% of monthly wage are excluded from taxable income — `saving = excluded × marginal_rate`.
- **AMT**: compare regular tax with Basic Income tax (overseas income + certain insurance + items above the exemption); manage timing to stay under.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_twd`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident in Taiwan all year, married, two children in college, salary NTD
2,000,000, pays a self-use home mortgage and life-insurance premiums, donates
NTD 50,000 to an approved charity. Goal: lower this year's income tax.
```

### Output — Taiwan tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "TW",
  "currency": "TWD",
  "taxpayer": {
    "residency_status": "resident",
    "marginal_rate_pct": 20,
    "goal": "reduce_income_tax"
  },
  "recommendations": [
    {
      "lever": "itemised_vs_standard",
      "title": "Itemise deductions instead of the standard deduction",
      "legal_basis": "Income Tax Act art. 17",
      "estimated_saving_twd": 24000,
      "assumptions": "Mortgage interest + insurance + donations exceed the standard deduction; difference taxed at ~20%",
      "eligibility": "conditional: confirm itemised total beats the current standard deduction",
      "action": "Compile receipts and elect itemised deductions in the May return",
      "deadline": "2027-05-31",
      "confidence": "medium"
    },
    {
      "lever": "tuition_preschool_longterm",
      "title": "Claim the college tuition special deduction",
      "legal_basis": "Income Tax Act art. 17",
      "estimated_saving_twd": 10000,
      "assumptions": "Two dependants in college, each within the per-child tuition cap, at ~20%",
      "eligibility": "eligible: two qualifying college dependants",
      "action": "Attach tuition receipts for each child to the return",
      "deadline": "2027-05-31",
      "confidence": "high"
    },
    {
      "lever": "voluntary_pension",
      "title": "Make voluntary labor-pension contributions",
      "legal_basis": "Labor Pension Act",
      "estimated_saving_twd": 24000,
      "assumptions": "Up to 6% of wages excluded from taxable income at ~20%",
      "eligibility": "eligible: employee able to elect voluntary contributions",
      "action": "Elect a voluntary contribution rate with the employer",
      "deadline": "2026-12-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_twd": 58000,
    "regime_note": "Standard vs itemised is mutually exclusive — claim whichever is larger; special deductions stack on top",
    "disclaimer": "Estimates only. Re-confirm all brackets, deduction caps and exemption amounts for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`resident`); TWD amounts are integers; standard vs itemised surfaced as mutually exclusive.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_twd,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_twd, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_twd`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residency (≥183 days) fixed first; non-resident flat withholding handled separately
- [ ] Standard vs itemised computed both ways; the larger kept and treated as mutually exclusive
- [ ] Special deductions (tuition, preschool, long-term care) checked against per-person caps and phase-outs
- [ ] AMT/Basic Income exposure reviewed where overseas income is material
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_twd` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Taiwan Income Tax Act brackets, deduction caps and exemption amounts before use.*
