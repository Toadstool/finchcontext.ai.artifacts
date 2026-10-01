# Build the Thai VAT Return (P.P.30 / ภ.พ.30)

## Skill: Convert a VAT ledger into the Thai P.P.30 dataset for Revenue Department e-Filing

**Region:** Thailand (ประเทศไทย)
**Category:** VAT — P.P.30 (ภ.พ.30) monthly VAT return via the Revenue Department
**Does:** Takes a monthly VAT ledger (output and input tax from the sales/purchase tax reports) and produces the **P.P.30** figure set — sales base, output tax, purchase base, input tax and the net VAT payable or carried forward — ready to enter in the Revenue Department **e-Filing** portal.
**Standard:** Thai Revenue Department P.P.30 monthly return; VAT rate **7%** (statutory 10%, reduced to 7% by royal decree — confirm the current rate).

> Thai VAT is filed **monthly**, due by the **15th of the following month** (e-Filing extends ~8 days). The return is built from the **sales tax report (รายงานภาษีขาย)** and **purchase tax report (รายงานภาษีซื้อ)**, which must be maintained per the Revenue Code. Excess input tax can be **refunded or carried forward**. Services from abroad are **self-assessed** via P.P.36 (VAT on imported goods is paid to Customs at import) and the input claimed on P.P.30. Amounts are in **THB**.

---

## When this applies

- A VAT-registered operator (turnover over THB 1.8m, or voluntarily registered) files **P.P.30** every month, even for nil periods.
- Due by the **15th** of the next month (paper) or the e-Filing extended deadline.
- Services received from abroad require a **P.P.36** self-assessment; that VAT is then claimable as input tax on P.P.30.
- Excluded: businesses under the VAT threshold that have not registered; specific-business-tax activities (banking, real estate) which file P.T.40 instead.

---

## Conversion procedure

1. **Read the source.** Accept the monthly sales and purchase tax reports as CSV/JSON (date, tax invoice no., counterparty TIN, base, VAT) or a ledger extract. OCR scanned reports first.
2. **Aggregate the sales side.** Total the VAT-able sales base and the **output tax** (ภาษีขาย); separate zero-rated (exports) and exempt sales.
3. **Aggregate the purchase side.** Total the purchase base and the **input tax** (ภาษีซื้อ) from valid tax invoices; add P.P.36 self-assessed input where claimable.
4. **Compute the net.** Output tax − input tax = VAT payable; if input exceeds output, a **credit** to refund or carry forward.
5. **Apply any carry-forward** from the prior month's excess credit.
6. **Emit the P.P.30 figures.** Sales base, output tax, purchase base, input tax, net payable/credit.
7. **Validate.** Run the checklist; confirm the tax reports reconcile to the figures.

---

## Source → P.P.30 line map

| From the source | → P.P.30 line | Meaning |
|---|---|---|
| Total sales (all) | Total sales | ยอดขายรวม |
| Exempt sales | Exempt sales | ยอดขายที่ได้รับยกเว้น |
| Zero-rated (exports) | Zero-rated sales | ยอดขายอัตราศูนย์ |
| VAT-able sales base | Sales base | ฐานภาษีขาย |
| Output tax (base × 7%) | Output tax | ภาษีขาย |
| VAT-able purchase base | Purchase base | ฐานภาษีซื้อ |
| Input tax from tax invoices | Input tax | ภาษีซื้อ |
| Output − input (if > 0) | VAT payable | ภาษีที่ต้องชำระ |
| Input − output (if > 0) | Excess credit | ภาษีที่ชำระเกิน (refund / carry-forward) |
| Prior-month carry-forward | Credit b/f | ยอดยกมา |

---

## Code tables

### Rates

| Rate | % | Applies to |
|---|---|---|
| Standard | 7 | Most goods and services (10% statutory, reduced by royal decree) |
| Zero | 0 | Exports, international transport, certain services rendered abroad |
| Exempt | — | Unprocessed agricultural goods, education, healthcare, domestic transport |

### Filing

| Item | Value |
|---|---|
| Period | Monthly |
| Due (paper) | 15th of the following month |
| Due (e-Filing) | extended ~8 days |
| Reverse charge (foreign services) | P.P.36, then input on P.P.30 |

---

## Calculation rules

- **Output tax** = VAT-able sales base × 7%, in THB (round per Revenue rules). 7% × 1,000,000 = 70,000.
- **Input tax** = sum of VAT on valid tax invoices, excluding non-claimable items (entertainment, certain vehicles) per the Revenue Code; add P.P.36 self-assessed VAT where claimable.
- **Net VAT** = output tax − input tax − credit carried forward. Positive = payable; negative = excess credit (refund or carry forward to the next month).
- **Zero-rated vs exempt**: zero-rated keeps input-tax recovery; exempt does not — classify carefully.
- Never copy a printed total — recompute output and input tax from the tax reports and flag discrepancies.

---

## Worked example (end-to-end)

**Example Co., Ltd.**, TIN **0105556000009**, period March 2026:

| Item | Base THB | VAT THB |
|---|---|---|
| Domestic VAT-able sales 7% | 1,000,000 | 70,000 |
| Exports (zero-rated) | 300,000 | 0 |
| Purchases with input tax | 600,000 | 42,000 |

Net VAT = 70,000 − 42,000 = **THB 28,000 payable**.

```json
{
  "tin": "0105556000009",
  "period": { "year": 2026, "month": 3 },
  "currency": "THB",
  "lines": {
    "total_sales": 1300000,
    "zero_rated_sales": 300000,
    "sales_base": 1000000,
    "output_tax": 70000,
    "purchase_base": 600000,
    "input_tax": 42000,
    "credit_brought_forward": 0,
    "vat_payable": 28000
  }
}
```

Normalisations shown: output tax recomputed (7% × 1,000,000 = 70,000); zero-rated exports excluded from the base but keep input recovery; net = output − input = 28,000.

---

## Validation checklist

- [ ] Sales and purchase tax reports reconcile to the P.P.30 figures; nothing invented (no guessed TIN or amounts)
- [ ] Output tax recomputed at 7% on the VAT-able base; the current rate confirmed (7% vs statutory 10%)
- [ ] Zero-rated vs exempt classified correctly; exempt sales excluded from input recovery
- [ ] Input tax excludes non-claimable items; P.P.36 self-assessed VAT added where claimable
- [ ] Net VAT = output − input − credit b/f; sign correct (payable vs excess credit)
- [ ] Excess credit decision recorded (refund vs carry-forward)
- [ ] Filed monthly by the 15th (or the e-Filing extended deadline); figures validated before submission

---

*Last updated: 2026-09-27 — verify the current Thai VAT rate, P.P.30 lines, non-claimable input rules and e-Filing deadlines against the active Revenue Department specification before use.*
