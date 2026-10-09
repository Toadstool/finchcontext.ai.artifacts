# Build a Legal Spend Analytics Summary

## Skill: Convert e-billing data into a legal spend analytics summary

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (spend analytics)
**Does:** Takes a legal department's e-billing data and produces a structured **spend analytics summary** — spend by matter, firm, practice area and timekeeper level, blended rates, alternative-fee vs hourly mix, and budget variance — to surface trends, savings opportunities, and outside-counsel performance.
**Standard:** Legal Data Intelligence model (Business of Law — analytics / pricing) · LEDES / UTBMS · legal-operations reporting practice

> Legal-operations value comes from turning e-billing data into **actionable analytics**. The AI aggregates and computes the metrics from the supplied invoice data; it does **not** fabricate spend the data does not contain. Period, scope and any rate benchmarks are supplied by the user.

---

## When this applies

- Periodic legal-spend reporting for a legal department or law-firm client.
- Identifying rate trends, firm concentration, AFA adoption, and budget variance.

---

## Input data required

| Group | Fields |
|---|---|
| Period | reporting period; currency |
| Invoices | per invoice/line: matter, firm, practice area, timekeeper level, fees, hours, fee type (hourly/AFA) |
| Budgets | matter budgets (optional, for variance) |
| Dimensions | the breakdowns required (firm, practice, level) |

If the period or scope is unclear, **ask** — totals must tie to a defined period and population.

---

## Conversion procedure

1. **Read the source** — e-billing data (CSV/JSON/pasted).
2. **Aggregate** — total spend; by matter, firm, practice, timekeeper level.
3. **Compute rates** — blended rate = hourly fees ÷ hours per dimension (AFA fees are excluded from the rate base).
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

- **Blended rate** = hourly fees ÷ hours (per dimension); AFA fees are excluded from the rate base — state this methodology.
- Each breakdown's amounts **sum to the total spend** (within rounding).
- **AFA share** = AFA fees ÷ total fees; **budget variance** = actual − budget.
- Recompute every figure; flag any breakdown that does not reconcile.

---

## Worked example (end-to-end)

### Input — e-billing data

```
Period 2026-Q1, USD.
 Firm A: matter M-44 (litigation) hourly fees $260,000 / 560h ; matter M-50 (litigation, AFA) $90,000
 Firm B: matter M-61 (corporate) hourly fees $150,000 / 300h
 Budgets: litigation $300,000 ; corporate $140,000
```

### Output — spend analytics summary (JSON)

```json
{
  "period": "2026-Q1",
  "currency": "USD",
  "totalSpend": 500000,
  "byFirm": [
    { "firm": "Firm A", "spend": 350000, "hours": 560, "blendedRate": 464.29 },
    { "firm": "Firm B", "spend": 150000, "hours": 300, "blendedRate": 500.00 }
  ],
  "byPractice": [
    { "practice": "litigation", "spend": 350000 },
    { "practice": "corporate", "spend": 150000 }
  ],
  "feeTypeMix": { "hourly": 410000, "afa": 90000, "afaSharePct": 18.0 },
  "budgetVariance": [
    { "practice": "litigation", "budget": 300000, "actual": 350000, "variance": 50000 },
    { "practice": "corporate", "budget": 140000, "actual": 150000, "variance": 10000 }
  ]
}
```

Checks shown: total spend $500,000 = byFirm (350k + 150k) = byPractice (350k + 150k); Firm A blended rate excludes the AFA matter from the hourly-rate base (260,000 ÷ 560 = $464.29 hourly; firm spend includes the $90k AFA) — note blended rate here uses the firm's hourly fees over hours; AFA share = 90,000 ÷ 500,000 = 18.0%; litigation variance = 350,000 − 300,000 = +$50,000.

---

## Validation checklist

- [ ] Totals tie to a **defined period and population**; nothing fabricated
- [ ] Each breakdown (firm, practice, level) **sums to total spend** within rounding
- [ ] Blended rates = hourly fees ÷ hours; AFA share computed
- [ ] Budget variance = actual − budget where budgets supplied
- [ ] Output is valid JSON; methodology (e.g. AFA exclusion from rate base) stated
- [ ] Discrepancies flagged rather than smoothed

---

*Last updated: 2026-09-27 — spend metrics depend on the completeness of the e-billing data and the chosen methodology (rate base, AFA treatment); confirm the period, scope and definitions with legal operations before relying on the analytics.*
