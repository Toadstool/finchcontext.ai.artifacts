# Build the Form C-S Corporate Income Tax Return

## Skill: Convert accounts and tax adjustments into the IRAS Form C-S dataset

**Region:** Singapore
**Category:** Corporate Tax — IRAS Form C-S (simplified Corporate Income Tax return)
**Does:** Takes a company's financial statements and tax adjustments and produces the **Form C-S** return dataset — revenue, adjusted profit/loss, the chargeable income computation, exempt amount, and tax payable — ready to e-File on **myTax Portal**.
**Standard:** IRAS Form C-S (companies with annual revenue ≤ S$5 million meeting the qualifying conditions)

> The AI computes the tax figures from the data you provide; it does **not** file. e-File Form C-S on **myTax Portal** by **30 November** of the Year of Assessment. Confirm the company qualifies for Form C-S (revenue ≤ S$5m, only Singapore-dollar income taxed at 17%, no claims for carry-back/group relief/investment allowance/foreign tax credit); otherwise file Form C (Form C-S (Lite) is only the shorter variant of Form C-S for qualifying companies with revenue ≤ S$200,000). Validate the computation against IRAS guidance before filing.

---

## When this applies

- A Singapore-incorporated company (or tax-resident company) filing its annual Corporate Income Tax return and meeting the Form C-S qualifying conditions.
- Use it to produce the chargeable income computation and tax payable for the Year of Assessment (YA), based on the preceding financial year.
- Not for companies that must file the full Form C, and not for the Estimated Chargeable Income (ECI) filing.

---

## Conversion procedure

1. **Read the source.** Accept financial statements (P&L, balance sheet) as CSV/JSON/PDF text, plus a tax-adjustment schedule. Identify the YA and the financial year-end.
2. **Confirm eligibility** for Form C-S (revenue ≤ S$5m and the other qualifying conditions). If not met, stop and tell the user to use Form C.
3. **Start from net profit per accounts**; add back non-deductible expenses; deduct non-taxable income and further deductions; apply capital allowances.
4. **Arrive at adjusted profit / chargeable income before exempt amount.**
5. **Apply the partial tax exemption** (or the start-up exemption if eligible), then the **17%** rate, then any rebate, to get tax payable.
6. **Emit** the structured return dataset.
7. **Validate** with the checklist.

---

## Source → Form C-S field map

| From the source | → Form C-S field |
|---|---|
| Company UEN / tax reference | `company.taxRef` |
| Year of Assessment | `yearOfAssessment` |
| — constant — | `formType` (`"C-S"`) |
| Revenue | `revenue` |
| Net profit/(loss) per accounts | `netProfitPerAccounts` |
| Non-deductible expenses | `addBacks[]` |
| Non-taxable income | `lessIncome[]` |
| Capital allowances | `capitalAllowances` |
| — computed — | `chargeableIncomeBeforeExemption` |
| — computed — | `exemptAmount`, `chargeableIncome`, `taxRate` (0.17), `taxPayable` |

---

## Worked example (end-to-end)

### Input — accounts + adjustments

```
Revenue: 4,200,000
Net profit per accounts: 600,000
Add back: depreciation 80,000; private-car expense 12,000
Less: capital allowances 95,000
Less: Singapore one-tier dividend income (non-taxable) 20,000
```

### After computation (intermediate)

```json
{
  "company": { "taxRef": "200512345C" },
  "yearOfAssessment": 2026,
  "formType": "C-S",
  "revenue": 4200000.00,
  "netProfitPerAccounts": 600000.00,
  "addBacks": [
    { "label": "Depreciation", "amount": 80000.00 },
    { "label": "Private car expense", "amount": 12000.00 }
  ],
  "lessIncome": [
    { "label": "One-tier dividend (exempt)", "amount": 20000.00 }
  ],
  "capitalAllowances": 95000.00,
  "chargeableIncomeBeforeExemption": 577000.00,
  "exemptAmount": 102500.00,
  "chargeableIncome": 474500.00,
  "taxRate": 0.17,
  "taxPayable": 80665.00
}
```

### Output — Form C-S e-File dataset

The intermediate is the return payload, keyed into the Form C-S e-Filing screens on myTax Portal.

*Normalisation notes:* `chargeableIncomeBeforeExemption` = 600,000 + 80,000 + 12,000 − 20,000 − 95,000 = **577,000**; the partial exemption (75% of first $10k + 50% of next $190k = $7,500 + $95,000 = **$102,500**, the maximum, because 577,000 exceeds $200,000) gives `chargeableIncome` = 577,000 − 102,500 = **474,500**; `taxPayable` = 474,500 × 17% = **80,665.00** (before any CIT rebate).

---

## Document structure

```
Form C-S return
├── company (taxRef)
├── yearOfAssessment
├── formType
├── revenue
├── netProfitPerAccounts
├── addBacks[] / lessIncome[]
├── capitalAllowances
├── chargeableIncomeBeforeExemption
├── exemptAmount
├── chargeableIncome
├── taxRate
└── taxPayable
```

---

## Code tables

### Partial tax exemption (companies, normal)

| Band of chargeable income | Exempt portion |
|---|---|
| First S$10,000 | 75% exempt |
| Next S$190,000 | 50% exempt |

### Start-up tax exemption (first 3 YAs, if eligible)

| Band of chargeable income | Exempt portion |
|---|---|
| First S$100,000 | 75% exempt |
| Next S$100,000 | 50% exempt |

---

## Calculation rules

- **Chargeable income before exemption** = net profit per accounts + non-deductible add-backs − non-taxable income − capital allowances − further deductions.
- **Exempt amount** = the partial (or start-up) exemption applied to the lowest bands of chargeable income.
- **Chargeable income** = chargeable income before exemption − exempt amount.
- **Tax payable** = chargeable income × 17%, less any CIT rebate announced for the YA.
- Recompute every line; never copy a printed tax figure. Flag if revenue > S$5m (Form C-S not allowed).

---

## Validation checklist

- [ ] Form C-S eligibility confirmed (revenue ≤ S$5m and qualifying conditions)
- [ ] YA and financial year-end correct
- [ ] Add-backs and deductions itemised; capital allowances applied
- [ ] Chargeable income before exemption recomputed from components
- [ ] Partial/start-up exemption applied to the correct bands
- [ ] Tax payable recomputed at 17% and any CIT rebate applied
- [ ] Computation reconciles to the financial statements and is validated before e-Filing by 30 November

*Last updated: 2026-09-27 — verify the Form C-S qualifying conditions, exemption bands, CIT rebate and 17% rate for the Year of Assessment against iras.gov.sg before filing.*
