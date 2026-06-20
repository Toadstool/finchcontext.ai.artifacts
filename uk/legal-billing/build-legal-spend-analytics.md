# Build a Legal Spend Analytics Summary

## Skill: Convert e-billing data into a legal spend analytics summary

**Region:** United Kingdom (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (spend analytics)
**Does:** Takes a legal department's e-billing data and produces a structured **spend analytics summary** — spend by matter, firm, practice area and fee-earner grade, blended rates, alternative-fee vs hourly mix, and budget variance — to surface trends, savings opportunities, and panel-firm performance.
**Standard:** Legal Data Intelligence model (Business of Law — analytics / pricing) · LEDES / UTBMS · legal-operations reporting practice

> Legal-operations value comes from turning e-billing data into **actionable analytics**. The AI aggregates and computes the metrics from the supplied invoice data; it does **not** fabricate spend the data does not contain. Period, scope and any rate benchmarks are supplied by the user.

---

## When this applies

- Periodic legal-spend reporting for a legal department or panel review.
- Identifying rate trends, firm concentration, AFA adoption, and budget variance.

---

## Input data required

| Group | Fields |
|---|---|
| Period | reporting period; currency |
| Invoices | per invoice/line: matter, firm, practice area, fee-earner grade, fees, hours, fee type (hourly/AFA) |
| Budgets | matter budgets (optional, for variance) |
| Dimensions | the breakdowns required (firm, practice, grade) |

If the period or scope is unclear, **ask** — totals must tie to a defined period and population.

---

## Conversion procedure

1. **Read the source** — e-billing data (CSV/JSON/pasted).
2. **Aggregate** — total spend; by matter, firm, practice, fee-earner grade.
3. **Compute rates** — blended rate = fees ÷ hours per dimension.
4. **Mix** — hourly vs AFA share.
5. **Variance** — actual vs budget where budgets supplied.
6. **Emit the summary** and **validate** that breakdowns reconcile to the total.

---

## Source → summary field map

| From the source | → Field |
|---|---|
| Total fees | `totalSpend` |
| By firm | `byFirm[]` |
| By practice | `byPractice[]` |
| Blended rate | `*.blendedRate` |
| AFA vs hourly | `feeTypeMix{}` |
| Budget variance | `budgetVariance{}` |

---

## Calculation rules

- **Blended rate** = fees ÷ hours (per dimension).
- Each breakdown's amounts **sum to the total spend** (within rounding).
- **AFA share** = AFA fees ÷ total fees; **budget variance** = actual − budget.
- Recompute every figure; flag any breakdown that does not reconcile.

---

## Worked example (end-to-end)

### Input — e-billing data

```
Period 2026-Q1, GBP.
 Firm A: matter M-44 (litigation) hourly fees £224,000 / 560h ; matter M-50 (litigation, AFA) £80,000
 Firm B: matter M-61 (corporate) hourly fees £120,000 / 300h
 Budgets: litigation £260,000 ; corporate £110,000
```

### Output — spend analytics summary (JSON)

```json
{
  "period": "2026-Q1",
  "currency": "GBP",
  "totalSpend": 424000,
  "byFirm": [
    { "firm": "Firm A", "spend": 304000, "hours": 560, "blendedRate": 400.00 },
    { "firm": "Firm B", "spend": 120000, "hours": 300, "blendedRate": 400.00 }
  ],
  "byPractice": [
    { "practice": "litigation", "spend": 304000 },
    { "practice": "corporate", "spend": 120000 }
  ],
  "feeTypeMix": { "hourly": 344000, "afa": 80000, "afaSharePct": 18.9 },
  "budgetVariance": [
    { "practice": "litigation", "budget": 260000, "actual": 304000, "variance": 44000 },
    { "practice": "corporate", "budget": 110000, "actual": 120000, "variance": 10000 }
  ]
}
```

Checks shown: total spend £424,000 = byFirm (304k + 120k) = byPractice (304k + 120k); Firm A blended hourly rate = £224,000 ÷ 560 = £400.00 (the £80k AFA matter is in firm spend but excluded from the hourly-rate base); AFA share = 80,000 ÷ 424,000 = 18.9%; litigation variance = 304,000 − 260,000 = +£44,000.

---

## Validation checklist

- [ ] Totals tie to a **defined period and population**; nothing fabricated
- [ ] Each breakdown (firm, practice, grade) **sums to total spend** within rounding
- [ ] Blended rates = fees ÷ hours; AFA share computed
- [ ] Budget variance = actual − budget where budgets supplied
- [ ] Output is valid JSON; methodology (e.g. AFA exclusion from rate base) stated
- [ ] Discrepancies flagged rather than smoothed

---

*Last updated: 2026-06-20 — spend metrics depend on the completeness of the e-billing data and the chosen methodology (rate base, AFA treatment); confirm the period, scope and definitions with legal operations before relying on the analytics.*
