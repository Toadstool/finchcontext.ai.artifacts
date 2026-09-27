# Build China Corporate Income Tax Annual Reconciliation (企业所得税年度纳税申报)

## Skill: Convert accounts and tax adjustments into the China CIT annual return (Form A)

**Region:** China
**Category:** Tax — Corporate Income Tax annual reconciliation (企业所得税年度纳税申报表 A类)
**Does:** Takes a resident enterprise's accounting profit and tax adjustments and produces the **annual CIT reconciliation** dataset — accounting profit, tax adjustment items (增加/减少), taxable income, the 25% (or preferential) rate, and tax payable net of prepayments — ready to file the **企业所得税年度纳税申报表（A类）** with the tax authority via the electronic tax bureau.
**Standard:** State Taxation Administration CIT annual return, Class A (居民企业)

> The AI computes the figures from the data you provide; it does **not** file. The annual reconciliation (汇算清缴) is due within **5 months** after the year-end (by **31 May**). It reconciles the quarterly prepayments to the final liability — additional tax is paid, or an overpayment refunded. Verify the tax-adjustment items and any preferential rate (e.g. 小型微利企业, High-Tech 15%) against the current rules before filing.

---

## When this applies

- A Chinese resident enterprise completing its annual CIT reconciliation (汇算清缴).
- Use it to adjust accounting profit by the statutory increase/decrease items, apply losses and the rate, and net off quarterly prepayments.
- Not for the IIT withholding declaration (see `income-corporate-tax/skills/build-iit-withholding-filing.md`) or VAT (see `indirect-tax-trade/skills/build-vat-filing-data.md`).

---

## Conversion procedure

1. **Read the source.** Accept the annual financial statements and a tax-adjustment schedule (CSV/JSON/PDF text). Identify the taxpayer ID (统一社会信用代码) and the tax year.
2. **Start from accounting profit (利润总额).**
3. **Apply tax-increase items (纳税调整增加)** — non-deductible expenses, over-limit entertainment/advertising, excess wages, etc.
4. **Apply tax-decrease items (纳税调整减少)** — tax-exempt income, additional R&D super-deduction, etc.
5. **Deduct prior-year losses (弥补以前年度亏损)** within the carryforward period.
6. **Apply the rate** (25% standard, or a preferential rate) and net off the year's prepayments to get tax payable/refundable.
7. **Emit** the structured return dataset; **validate** with the checklist.

---

## Source → CIT field map

| From the source | → CIT field |
|---|---|
| Taxpayer ID (统一社会信用代码) | `taxpayer.id` |
| Tax year | `year` |
| Accounting profit (利润总额) | `accountingProfit` |
| Tax-increase adjustments | `adjustmentsIncrease[]` |
| Tax-decrease adjustments | `adjustmentsDecrease[]` |
| Prior-year losses used | `lossOffset` |
| Applicable rate | `taxRate` |
| Prepayments (季度预缴) | `prepayments` |
| — computed — | `taxableIncome`, `taxPayable`, `balanceDue` |

---

## Worked example (end-to-end)

### Input — accounts + adjustments

```
利润总额 (accounting profit): 8,000,000
纳税调整增加: business-entertainment over limit 200,000; non-deductible fines 50,000
纳税调整减少: R&D additional deduction 600,000
弥补以前年度亏损: 300,000
季度预缴 (prepayments): 1,500,000
税率: 25%
```

### After computation (intermediate)

```json
{
  "taxpayer": { "id": "91110000123456789X" },
  "year": 2025,
  "accountingProfit": 8000000.00,
  "adjustmentsIncrease": [
    { "label": "Entertainment over limit", "amount": 200000.00 },
    { "label": "Non-deductible fines", "amount": 50000.00 }
  ],
  "adjustmentsDecrease": [
    { "label": "R&D additional deduction", "amount": 600000.00 }
  ],
  "lossOffset": 300000.00,
  "taxableIncome": 7350000.00,
  "taxRate": 0.25,
  "taxPayable": 1837500.00,
  "prepayments": 1500000.00,
  "balanceDue": 337500.00
}
```

### Output — CIT annual return dataset

The intermediate is the return payload, keyed into the 企业所得税年度纳税申报表（A类）main form and its schedules on the electronic tax bureau.

*Normalisation notes:* taxable income = 8,000,000 + 250,000 − 600,000 − 300,000 = **7,350,000**; tax = 7,350,000 × 25% = **1,837,500**; balance due = 1,837,500 − 1,500,000 prepaid = **337,500**.

---

## Document structure

```
CIT annual return (A类)
├── taxpayer (统一社会信用代码)
├── year
├── accountingProfit (利润总额)
├── adjustmentsIncrease[] (纳税调整增加)
├── adjustmentsDecrease[] (纳税调整减少)
├── lossOffset (弥补以前年度亏损)
├── taxableIncome (应纳税所得额)
├── taxPayable (应纳所得税额)
├── prepayments (已预缴)
└── balanceDue (补/退税)
```

---

## Code tables

### Applicable rates

| Rate | Use |
|---|---|
| 25% | Standard CIT rate |
| 15% | High and New Technology Enterprises (qualifying) |
| 20% (effective lower) | Small low-profit enterprises (小型微利企业, with reduced taxable base) |

---

## Calculation rules

- **Taxable income** = accounting profit + Σ increase adjustments − Σ decrease adjustments − prior-year loss offset.
- **Tax payable** = taxable income × applicable rate (apply preferential treatment only if qualified).
- **Balance due** = tax payable − quarterly prepayments (negative = refund).
- Recompute every line; never copy a printed total. Losses are limited to the carryforward window.

---

## Validation checklist

- [ ] Taxpayer ID and tax year present
- [ ] Increase and decrease adjustments itemised and supported
- [ ] Prior-year loss offset within the carryforward period
- [ ] Taxable income recomputed from accounting profit and adjustments
- [ ] Correct rate applied (standard or qualified preferential)
- [ ] Prepayments netted; balance due/refund recomputed
- [ ] Filed within 5 months of year-end (by 31 May) via the electronic tax bureau

*Last updated: 2026-06-26 — verify the CIT annual-return form/schedules, tax-adjustment items and preferential-rate eligibility against the State Taxation Administration rules before filing.*
