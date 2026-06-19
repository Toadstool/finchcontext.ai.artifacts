# Build a Japan Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Japanese taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Japan
**Category:** Tax optimization / planning (所得税・住民税, NISA, iDeCo)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Income Tax Act / 租税特別措置法), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice (税理士法 reserves formal advice to a 税理士). NISA limits, the iDeCo caps and the deduction amounts change with each 税制改正 — every figure is a template the AI must re-confirm for the current year. Remember 住民税 (~10%) sits on top of 所得税. Never invent a limit or rate; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence status, dependants (扶養), spouse income | Dependant/spouse deductions |
| Employment type (給与所得者 vs 自営業/個人事業主) and income | Drives the bracket and which levers apply |
| Marginal national rate if known, else taxable income | Values each deduction (add ~10% 住民税) |
| Existing NISA usage and iDeCo contributions YTD | Avoids exceeding annual/lifetime caps |
| Pension category (会社員/公務員/自営業) | Sets the iDeCo monthly ceiling |
| Mortgage (year, balance) | 住宅ローン控除 |
| Insurance premiums, medical spend, hometown-donation budget | Deduction levers |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the pension category, NISA usage or income.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `nisa` — New NISA tax-free investment | 租税特別措置法 art. 37-14 | Investment gains & dividends tax-free (vs ~20.315%) | Annual cap (≈¥3.6M) and lifetime cap (≈¥18M) |
| `ideco` — defined-contribution pension | 確定拠出年金法; 所得税法 art. 75 | Full deduction of contributions from income | Monthly ceiling by pension category; locked to age 60 |
| `furusato_nozei` — hometown tax donation | 地方税法 art. 37-2; 所得税法 art. 78 | Net ¥2,000 cost; refunds 所得税+住民税; gifts | Limit scales with income/household; one-stop or filing |
| `jutaku_loan` — mortgage-loan credit | 租税特別措置法 art. 41 | Credit ~ a % of the year-end loan balance | Move-in year, residence and balance conditions |
| `seimei_hoken` — insurance-premium deduction | 所得税法 art. 76 | Deduction across life/medical/pension categories | Per-category caps |
| `iryohi` — medical-expense deduction | 所得税法 art. 73 | Deducts spend over the threshold (≈¥100k) | Or the セルフメディケーション alternative |
| `shokibo_kyosai` — small-enterprise mutual aid | 所得税法 art. 75; 中小企業基盤整備機構 | Full deduction of contributions | Self-employed / small-company owners |
| `haigusha_fuyo` — spouse/dependant deductions | 所得税法 art. 79-85 | Reduces taxable income | Spouse/dependant income thresholds |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residence/dependants, employment type, income, pension category, NISA/iDeCo usage, mortgage, premiums, goals.
2. **Set the rate context** — read or estimate the national marginal rate and add ~10% 住民税 when valuing deductions. Identify the pension category (it sets the iDeCo cap).
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then liquidity/lock-up (iDeCo locks to 60). Flag risk and lock-up.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_jpy`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Pension category | `taxpayer.pension_category` |
| National marginal rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_jpy` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Deduction levers** (iDeCo, insurance, small-enterprise aid, dependants): `saving = min(amount, cap) × (national_rate + ~10% resident_tax)`.
- **Furusato nozei**: within the income-based limit, the donation (minus ¥2,000) is recovered through 所得税 refund + 住民税 reduction; `saving ≈ donation − 2000` plus the gift value.
- **NISA**: `saving = expected_gain × 20.315%` avoided, within the annual/lifetime caps.
- **Mortgage credit**: `saving = year_end_balance × credit_rate`, capped; it is a direct tax credit.
- Use the **¥ integer** for amounts; recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_jpy`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Company employee (会社員), annual salary 8,000,000 JPY, national marginal rate
20% (+10% resident tax). Pension category: corporate employee without a
corporate DC plan. Not using NISA or iDeCo yet. Has a spouse with low income and
one child. Wants to invest and cut tax. Comfortable locking some funds for
retirement.
```

### Output — Japan tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "JP",
  "currency": "JPY",
  "taxpayer": {
    "residence": "JP",
    "pension_category": "employee_no_corporate_dc",
    "marginal_rate_pct": 20,
    "resident_tax_pct": 10,
    "goal": "invest_and_reduce_tax"
  },
  "recommendations": [
    {
      "lever": "ideco",
      "title": "Start iDeCo at the employee ceiling",
      "legal_basis": "Defined Contribution Pension Act; Income Tax Act art. 75",
      "estimated_saving_jpy": 82800,
      "assumptions": "276000 JPY annual contribution at the employee-without-DC ceiling, deducted at 30% combined",
      "eligibility": "eligible: employee with no corporate DC plan",
      "action": "Open an iDeCo account and set monthly contributions; note funds lock until age 60",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "nisa",
      "title": "Use the New NISA tax-free allowance",
      "legal_basis": "Act on Special Measures Concerning Taxation art. 37-14",
      "estimated_saving_jpy": 40630,
      "assumptions": "Avoids ~20.315% on an expected 200000 JPY gain held inside NISA",
      "eligibility": "eligible: NISA allowance unused this year",
      "action": "Open a NISA account and invest within the annual cap; prioritise growth assets for the tax-free shelter",
      "deadline": "2025-12-31",
      "confidence": "medium"
    },
    {
      "lever": "furusato_nozei",
      "title": "Use furusato nozei up to the limit",
      "legal_basis": "Local Tax Act art. 37-2; Income Tax Act art. 78",
      "estimated_saving_jpy": 28000,
      "assumptions": "Donations within the income-based limit recovered minus the 2000 JPY floor, plus local gifts",
      "eligibility": "eligible: limit scales with this income and household",
      "action": "Donate within the calculated limit; use one-stop or declare on the return",
      "deadline": "2025-12-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_jpy": 151430,
    "resident_tax_note": "Deduction values include the ~10% resident tax on top of national income tax",
    "disclaimer": "Estimates only. Re-confirm all caps and rates against the current tax reform (zeisei kaisei); this is not tax advice."
  }
}
```

> Normalisation notes: amounts are ¥ integers; pension category normalised (`employee_no_corporate_dc`); resident tax surfaced as its own field so deduction values are transparent.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, pension_category, marginal_rate_pct,
│                        resident_tax_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_jpy,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_jpy, resident_tax_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_jpy`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Pension category identified, since it sets the iDeCo ceiling
- [ ] Deduction values include the ~10% resident tax, not just national tax
- [ ] NISA and iDeCo caps (annual/lifetime/monthly) respected; iDeCo lock-up to 60 disclosed
- [ ] Furusato nozei kept within the income-based limit
- [ ] `summary.total_estimated_saving_jpy` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-19 — verify against the current Japanese tax reform (NISA, iDeCo, deduction amounts) before use.*
