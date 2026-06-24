# Build a Thailand Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Thai taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Thailand
**Category:** Tax optimization / planning (Personal Income Tax, Revenue Code)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Revenue Code), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Thai PIT is progressive (0–35%); the allowances and the investment-fund deduction caps (RMF/SSF/TESG, life/health insurance) are set yearly and several share a combined ceiling — every figure is a template the AI must re-confirm. Residency (≥180 days) and the **remittance** of foreign income matter. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Days of presence in Thailand | Resident (≥180) and the foreign-income remittance rule |
| Marital status, children, parents supported | Allowances |
| Income type (employment, freelance/professional, business, rental, capital) & amount | Drives the bracket and levers |
| Provident fund / RMF / SSF / TESG contributions YTD | Retirement/investment deductions (combined cap) |
| Life & health insurance premiums (self and parents) | Insurance deductions |
| Home-loan interest, donations | Further deductions |
| Foreign income and whether remitted to Thailand | Remittance timing |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency days or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `rmf` — Retirement Mutual Fund | Revenue Code; ministerial reg. | Deduct contributions at the marginal rate | % of income; combined retirement cap |
| `ssf` — Super Savings Fund | Revenue Code; ministerial reg. | Deduct contributions | % of income; combined retirement cap; holding period |
| `tesg` — Thai ESG Fund | Revenue Code | Deduct contributions | Separate cap; holding period |
| `pvd_gpf` — provident/pension fund | Revenue Code | Deduct contributions to PVD/GPF | Within the combined retirement ceiling |
| `life_health_insurance` — premiums | Revenue Code | Deduct life and health premiums | Separate caps; parents' health premiums extra |
| `home_loan_interest` — mortgage interest | Revenue Code | Deduct qualifying home-loan interest | Annual cap; one residence |
| `donations` — charitable / education / hospital | Revenue Code | Deduct (some at 2×) up to the income cap | % of net income after other deductions |
| `foreign_income_timing` — remittance management | Revenue Code | Manage when foreign income is brought in | Resident; remittance rules |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency days, household, income type & amount, fund/insurance contributions, foreign income, goals.
2. **Fix residency first** — it drives the remittance lever and overall liability.
3. **Group the capped levers** — RMF/SSF/PVD/GPF share a combined retirement ceiling; don't double-count.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — `saving = deductible × marginal_rate`, respecting each cap and the shared ceiling.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Calculation rules

- **Deduction levers**: `saving = deductible_amount × marginal_rate`, capped at the statutory limit; RMF + SSF + PVD/GPF must not exceed the **combined retirement ceiling**.
- **Donations**: some categories (education, certain hospitals) deduct at **2×** the amount, subject to the overall income cap.
- **Foreign-income timing**: resident foreign income is taxed when remitted — manage the year of remittance to land in a lower-rate year.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_thb`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident in Thailand all year, salary THB 1,800,000, contributes to the company
provident fund but holds no RMF/SSF, pays a life-insurance premium, and supports
two parents. Goal: reduce this year's personal income tax.
```

### Output — Thailand tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "TH",
  "currency": "THB",
  "taxpayer": {
    "residency_status": "resident",
    "marginal_rate_pct": 25,
    "goal": "reduce_income_tax"
  },
  "recommendations": [
    {
      "lever": "ssf",
      "title": "Invest in a Super Savings Fund (SSF)",
      "legal_basis": "Revenue Code; ministerial regulation",
      "estimated_saving_thb": 50000,
      "assumptions": "Contribution within the % of income and combined retirement ceiling, deducted at ~25%; 10-year holding",
      "eligibility": "conditional: room remains under the combined retirement cap after the provident fund",
      "action": "Subscribe to an SSF before 31 December and keep the units for the required period",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "tesg",
      "title": "Invest in a Thai ESG fund (TESG)",
      "legal_basis": "Revenue Code",
      "estimated_saving_thb": 25000,
      "assumptions": "Separate cap from the retirement group, deducted at ~25%",
      "eligibility": "eligible: TESG has its own deduction limit",
      "action": "Subscribe to a TESG fund and hold for the required period",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "life_health_insurance",
      "title": "Top up deductible life/health insurance",
      "legal_basis": "Revenue Code",
      "estimated_saving_thb": 12500,
      "assumptions": "Premiums within the life and health caps, plus parents' health premiums, deducted at ~25%",
      "eligibility": "eligible: qualifying policies, premiums documented",
      "action": "Pay qualifying premiums before year end and keep certificates",
      "deadline": "2026-12-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_thb": 87500,
    "regime_note": "RMF/SSF/provident fund share a combined retirement ceiling; TESG and insurance have separate caps",
    "disclaimer": "Estimates only. Re-confirm all allowance and fund caps for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`resident`); THB amounts are integers; the shared retirement ceiling is surfaced in the summary.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_thb,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_thb, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_thb`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residency (≥180 days) fixed first; foreign-income remittance considered
- [ ] RMF/SSF/PVD/GPF kept within the combined retirement ceiling (no double-counting)
- [ ] Insurance and TESG treated under their separate caps; donations' 2× categories handled
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_thb` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-24 — verify against the current Thai Revenue Code allowances, the combined retirement-fund ceiling and insurance caps before use.*
