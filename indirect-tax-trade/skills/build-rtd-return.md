# Build the VAT Return of Trading Details (RTD)

## Skill: Convert a year's sales and purchases into the Irish RTD dataset

**Region:** Ireland
**Category:** VAT — Return of Trading Details (RTD, Revenue ROS)
**Does:** Takes a year's sales and purchases analysed by VAT rate and produces the **Return of Trading Details (RTD)** dataset — supplies and acquisitions/purchases broken down by VAT rate, and deductible inputs — ready to file on **Revenue Online Service (ROS)**.
**Standard:** Revenue Return of Trading Details (RTD), filed via ROS

> The AI builds the RTD breakdown from your data; it does **not** file. The RTD is an **annual** statistical return due after the end of the accounting period (by the **23rd** of the month following the period-end on ROS). The RTD's net figures must reconcile to the sum of the periodic VAT3 returns for the year; a mismatch can hold up tax clearance.

---

## When this applies

- An Irish VAT-registered trader completing the annual RTD that analyses the year's trade by VAT rate.
- Use it to allocate sales, EU/non-EU acquisitions and purchases-for-resale and other deductible purchases into the RTD's rate columns.
- Not for the periodic VAT3 return (see `indirect-tax-trade/skills/build-vat3-return.md`) — the RTD reconciles to it.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON trial balance or VAT analysis for the accounting year. Identify the period start/end and the trader's VAT number.
2. **Bucket sales** by VAT rate (standard, reduced, second reduced, zero, exempt) — net amounts only (the RTD records net values, not VAT).
3. **Bucket acquisitions/purchases** for resale and "other deductible" by rate, including intra-EU acquisitions and imports.
4. **Allocate** postponed-accounting imports and reverse-charge items to the correct cells.
5. **Emit** the rate-by-cell dataset with totals.
6. **Validate** with the checklist — reconciling to the year's VAT3 returns.

---

## Source → RTD field map

| From the source | → RTD field |
|---|---|
| VAT number | `trader.vatNumber` |
| Accounting period | `period` |
| Net sales by rate | `supplies[rate]` |
| Net intra-EU/imports acquisitions by rate | `acquisitions[rate]` |
| Purchases for resale by rate | `purchasesResale[rate]` |
| Other deductible purchases by rate | `purchasesOther[rate]` |

---

## Worked example (end-to-end)

### Input — annual VAT analysis (CSV)

```
category,rate,net
sales,23,800000
sales,13.5,50000
sales,0,120000
purchases_resale,23,300000
purchases_other,23,90000
eu_acquisitions,23,40000
```

### After extraction + normalization (intermediate)

```json
{
  "trader": { "vatNumber": "IE1234567T" },
  "period": { "start": "2025-01-01", "end": "2025-12-31" },
  "supplies": { "23": 800000.00, "13.5": 50000.00, "0": 120000.00 },
  "acquisitions": { "23": 40000.00 },
  "purchasesResale": { "23": 300000.00 },
  "purchasesOther": { "23": 90000.00 },
  "reconciliation": { "vat3_net_payable_year": 101050.00 }
}
```

### Output — RTD dataset

The intermediate is the RTD payload, keyed into the RTD grid on ROS (each rate populates the supplies / acquisitions / purchases-for-resale / other-deductible columns).

*Normalisation notes:* the RTD records **net** values only; VAT is not entered. The implied output/input VAT across all rates must reconcile to the total of the year's VAT3 returns (output VAT ≈ 800,000×23% + 50,000×13.5% = 190,750, plus self-assessed VAT on the EU acquisitions 40,000×23% = 9,200, so T1 ≈ 199,950; input VAT ≈ (300,000+90,000+40,000)×23% = 98,900 = T2; net payable ≈ 101,050).

---

## Document structure

```
RTD
├── trader (vatNumber)
├── period (start, end)
├── supplies { rate: net }              # sales by rate
├── acquisitions { rate: net }          # intra-EU / imports
├── purchasesResale { rate: net }       # stock for resale
└── purchasesOther { rate: net }        # other deductible
```

---

## Code tables

### VAT rates (cells)

| Rate | Use |
|---|---|
| `23` | Standard rate |
| `13.5` | Reduced rate |
| `9` | Second reduced rate (where applicable) |
| `0` | Zero-rated |
| `exempt` | Exempt / non-deductible |

---

## Calculation rules

- **Cell value** = sum of net amounts for that category and rate over the year.
- The RTD is a **net-values** return — never enter VAT amounts.
- **Reconciliation:** the VAT implied by the RTD supplies/purchases at each rate must reconcile to the aggregate of the year's VAT3 returns.
- Recompute every cell from the underlying ledger; never copy a printed annual total.

---

## Validation checklist

- [ ] VAT number and accounting period present
- [ ] Sales bucketed into the correct rate cells (net only)
- [ ] Acquisitions and purchases (resale vs other deductible) bucketed by rate
- [ ] Postponed-accounting imports and reverse-charge items allocated correctly
- [ ] Implied VAT reconciles to the year's VAT3 returns
- [ ] Filed on ROS by the deadline after the accounting period-end

*Last updated: 2026-09-27 — verify the RTD cell layout, current VAT rates and the VAT3 reconciliation against revenue.ie before filing.*
