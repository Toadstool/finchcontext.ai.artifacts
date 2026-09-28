# Build the Business Tax Return (Form 401)

## Skill: Convert sales and purchases into the Taiwan Form 401 business-tax dataset

**Region:** Taiwan
**Category:** VAT — Business Tax Return Form 401 (營業稅 401 申報書, MOF)
**Does:** Takes a bi-monthly period's sales (output) and purchases (input) with their GUI/e-invoice data and produces the **Form 401** business-tax return dataset — taxable/zero-rated/exempt sales, output tax, deductible input tax, and tax payable or refundable — ready to e-File with the **Ministry of Finance**.
**Standard:** Taiwan MOF Business Tax Return Form 401 (general VAT taxpayers)

> The AI computes the return boxes from your data; it does **not** file. File and pay by the **15th** of the month following each **two-month** period (Jan–Feb, Mar–Apr, …) through the MOF e-Filing system. Output and input figures should reconcile to the uniform invoices (GUI / eGUI) issued and received. Validate before filing.

---

## When this applies

- A Taiwan general business-tax taxpayer filing the bi-monthly Form 401.
- Use it to split sales by tax treatment, compute output tax at 5%, claim deductible input tax, and derive tax payable/credit.
- Not for the eGUI uniform invoice itself (see `einvoicing/skills/build-egui-uniform-invoice.md`).

---

## Conversion procedure

1. **Read the source.** Accept CSV/JSON sales and purchase ledgers (with GUI categories). Identify the two-month period and the business's tax ID (統一編號).
2. **Classify sales** — taxable (with/without GUI), zero-rated (exports), exempt — net amounts.
3. **Compute output tax** = taxable sales × 5%.
4. **Classify input** — deductible (with valid GUI) vs non-deductible; compute deductible input tax.
5. **Compute tax payable** = output tax − deductible input tax (− prior credit); if negative, a refundable credit.
6. **Emit** the box dataset.
7. **Validate** with the checklist.

---

## Source → Form 401 box map

| From the source | → Box |
|---|---|
| Business tax ID (統一編號) | `business.taxId` |
| Period (two months) | `period` |
| Taxable sales (net) | `sales.taxable` |
| Zero-rated sales | `sales.zeroRated` |
| Exempt sales | `sales.exempt` |
| — computed — | `outputTax` |
| Deductible purchases (net) | `purchases.deductible` |
| — computed — | `inputTax`, `taxPayable` / `refundCredit` |

---

## Worked example (end-to-end)

### Input — sales/purchase ledger (CSV)

```
category,net
sales_taxable,2000000
sales_zero,500000
purchases_deductible,1200000
```

### After computation (intermediate)

```json
{
  "business": { "taxId": "12345678" },
  "period": "2026-03_04",
  "sales": { "taxable": 2000000, "zeroRated": 500000, "exempt": 0 },
  "outputTax": 100000,
  "purchases": { "deductible": 1200000 },
  "inputTax": 60000,
  "taxPayable": 40000
}
```

### Output — Form 401 dataset

The intermediate is the return payload, keyed into the MOF e-Filing Form 401 boxes.

*Normalisation notes:* output tax = 2,000,000 × 5% = **100,000**; input tax = 1,200,000 × 5% = **60,000**; tax payable = 100,000 − 60,000 = **40,000**. Zero-rated exports carry 0% output but support input-tax refunds.

---

## Document structure

```
Form 401
├── business (taxId 統一編號)
├── period (two-month)
├── sales { taxable, zeroRated, exempt }
├── outputTax (taxable × 5%)
├── purchases { deductible }
├── inputTax
└── taxPayable / refundCredit
```

---

## Code tables

### Sales classification

| Class | Treatment |
|---|---|
| Taxable | Output tax at 5% |
| Zero-rated | 0% (exports); input tax recoverable |
| Exempt | No output tax; input tax not recoverable |

---

## Calculation rules

- **Output tax** = taxable sales × 5%.
- **Input tax** = deductible purchases × 5% (only with a valid GUI).
- **Tax payable** = output tax − deductible input tax − brought-forward credit; if negative, carry forward / claim refund.
- Recompute every box; reconcile sales/purchases to the GUI records. Never copy a printed total.

---

## Validation checklist

- [ ] Two-month period and business tax ID present
- [ ] Sales split taxable / zero-rated / exempt (net)
- [ ] Output tax recomputed at 5%
- [ ] Input tax claimed only on deductible purchases with valid GUI
- [ ] Tax payable / refundable recomputed, including brought-forward credit
- [ ] Figures reconcile to issued/received uniform invoices; filed by the 15th

*Last updated: 2026-06-26 — verify the Form 401 box layout, the 5% rate and GUI deduction rules against the Taiwan MOF eTax portal before filing.*
