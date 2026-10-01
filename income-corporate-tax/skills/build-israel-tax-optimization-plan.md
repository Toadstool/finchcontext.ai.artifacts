# Build an Israel Personal Tax-Optimization Plan (JSON)

## Skill: Convert an Israeli taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Israel
**Category:** Tax optimization / planning (income tax — מס הכנסה)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Income Tax Ordinance — פקודת מס הכנסה), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Israel taxes income progressively (plus a surtax — *mas yesef* — on very high income), gives **credit points (nekudot zikui)**, and incentivises pension/training-fund saving. The bracket thresholds, credit-point value, pension/keren-hishtalmut caps and the *oleh chadash* (new-immigrant) exemption window change — every figure is a template the AI must re-confirm. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Residency & new-immigrant/returning-resident status | The 10-year oleh chadash foreign-income exemption |
| Marital status, children, special circumstances | Credit points (nekudot zikui) |
| Income type (employment, self-employed, capital, rental, foreign) & amount | Brackets, surtax, levers |
| Pension & provident contributions (employee/self-employed) | Pension credits/deductions |
| Keren hishtalmut (training fund) contributions | Tax-advantaged medium-term saving |
| Severance / capital gains / withdrawals planned | Spreading (pris) and exemptions |
| Donations to recognised charities (s. 46) | Tax credit |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `pension_credit` — pension contributions | Ordinance ss. 45A, 47 | Credit (35%) and deduction on contributions | Recognised salary caps; employee vs self-employed |
| `keren_hishtalmut` — training fund | Ordinance | Tax-advantaged saving; exempt growth | Deposit caps; self-employed deductible portion |
| `credit_points` — nekudot zikui | Ordinance ss. 34–40 | Direct credit per point (residents, children, etc.) | Family/working-parent points; do not double-claim |
| `oleh_exemption` — new immigrant / returning resident | Ordinance s. 14 | 10-year exemption on most foreign income | Within the exemption window; status proven |
| `donations_46` — charitable donations | Ordinance s. 46 | 35% credit above the floor, up to a ceiling | Recognised (s.46) institution; min/max thresholds |
| `severance_spreading` — pris/peturin | Ordinance s. 8 | Spread severance/lump sums over years | Tax Authority approval |
| `capital_gains_planning` — disposal timing | Ordinance Part E | Manage the year of realisation / exemptions | Real vs inflationary gain; inflation linkage |
| `study_disabled_credits` — special credits | Ordinance | Academic degree / disability credits | Documented eligibility window |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency/oleh status, household, income type & amount, pension/training-fund contributions, donations, goals.
2. **Fix residency & oleh status first** — the s.14 exemption can dominate for recent immigrants.
3. **Count credit points** — residents get base points; working parents and others add more; never double-claim.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — deductions at the marginal rate; credits at the fixed credit rate or per-point value.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Calculation rules

- **Deduction levers** (self-employed pension, training-fund deductible portion): `saving = deductible × marginal_rate`, capped at the recognised-income ceiling.
- **Credit levers** (pension s.45A, donations s.46): `saving = eligible_base × 35%`, within floor/ceiling.
- **Credit points**: `saving = points × annual_point_value` (a direct reduction of tax).
- **Oleh exemption**: `saving = exempt_foreign_income × marginal_rate` for the years within the window.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_ils`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident employee in Tel Aviv, married with two young children, salary ILS
400,000, contributes the employee minimum to pension but nothing to a training
fund, donates ILS 5,000 to a recognised charity. Goal: lower this year's tax.
```

### Output — Israel tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "IL",
  "currency": "ILS",
  "taxpayer": {
    "residency_status": "resident",
    "marginal_rate_pct": 35,
    "goal": "reduce_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "keren_hishtalmut",
      "title": "Open and fund a keren hishtalmut (training fund)",
      "legal_basis": "Income Tax Ordinance",
      "estimated_saving_ils": 6000,
      "assumptions": "Deposits within the cap give tax-advantaged, exempt growth; employer matching where available",
      "eligibility": "conditional: employer scheme or self-funded within the deposit cap",
      "action": "Arrange a training-fund deposit with the employer or provider",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "credit_points",
      "title": "Claim all family credit points",
      "legal_basis": "Income Tax Ordinance ss. 34–40",
      "estimated_saving_ils": 5000,
      "assumptions": "Working-parent points for two young children at the annual point value",
      "eligibility": "eligible: resident parent of young children; ensure not double-claimed with spouse",
      "action": "Update the Form 101 with the employer to apply the points",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "donations_46",
      "title": "Claim the section 46 donation credit",
      "legal_basis": "Income Tax Ordinance s. 46",
      "estimated_saving_ils": 1750,
      "assumptions": "35% credit on ILS 5,000 above the floor, to a recognised institution",
      "eligibility": "eligible: recognised s.46 charity, receipts kept",
      "action": "Submit receipts with the annual filing / through the employer",
      "deadline": "2027-04-30",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_ils": 12750,
    "regime_note": "Credit points and section 46 are credits at fixed rates; the training fund gives exempt growth as well as a deposit benefit",
    "disclaimer": "Estimates only. Re-confirm brackets, the credit-point value and pension/training-fund caps for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`resident`); ILS amounts are integers; credit points and s.46 treated as fixed-rate credits, not marginal-rate deductions.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_ils,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_ils, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_ils`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residency & oleh/returning-resident status fixed first; s.14 exemption considered within its window
- [ ] Credit points counted correctly and not double-claimed across spouses
- [ ] Pension (s.45A) and donations (s.46) treated as fixed-rate credits; deductions at the marginal rate
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_ils` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Income Tax Ordinance brackets, credit-point value and pension/training-fund caps before use.*
