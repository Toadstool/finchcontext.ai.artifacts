# Build a Taiwan Withholding Tax Statement (各類所得扣繳憑單)

## Skill: Convert payroll/payment data into a Taiwan withholding tax statement and remittance dataset

**Region:** Taiwan (臺灣)
**Category:** Payroll / withholding — Withholding & Non-Withholding Tax Statement (各類所得扣繳暨免扣繳憑單) for the Ministry of Finance
**Does:** Takes a period's payroll or payment register and produces the **withholding tax statement** dataset — payer/recipient ID, income category code, gross amount, tax withheld and the net — together with the monthly remittance and the annual consolidated filing for the **National Taxation Bureau**.
**Standard:** MOF withholding system (扣繳); income classified by category code (50 salary, 9B professional, 5A rental, etc.); withholding rates by category and residency.

> Taiwan withholding is **category-driven**: salary (code 50) uses the withholding tables or a flat rate; professional fees (9A/9B), rental (5A), interest (5) and dividends (54) each have their own rate, and **non-resident** recipients face higher flat rates (commonly 18%/20%/21%). Tax withheld is **remitted by the 10th** of the following month; statements are filed by **end of January**. Amounts are integer **TWD**. Validate the recipient's ID/uniform number.

---

## When this applies

- A Taiwan withholder (employer or payer) withholds tax on salaries and other income and issues the **withholding statement** to recipients and the tax bureau.
- Monthly remittance is due by the **10th**; the annual statement filing (申報) is due by **31 January** (extended for online filing).
- Non-resident payments are withheld at point of payment and remitted within **10 days**.
- Excluded: payments below the withholding threshold (still reported as non-withholding 免扣繳 where required); labor/health insurance premiums are separate from tax withholding.

---

## Conversion procedure

1. **Read the source.** Accept a payroll/payment register as CSV/JSON (recipient ID/BAN, income category, gross, residency, withholding). OCR scanned registers first.
2. **Classify each payment** to an income category code (50, 9A/9B, 5A, 5, 54, …).
3. **Determine residency** — resident vs non-resident sets the rate basis (tables/flat vs non-resident flat rate).
4. **Compute the withholding** per category and residency; salary may use the withholding tables or the 5% flat election.
5. **Net the payment** = gross − tax withheld (− supplementary NHI premium where applicable).
6. **Build the statement records** — one per recipient per category — plus the remittance total.
7. **Validate.** Run the checklist; confirm recipient IDs and category rates.

---

## Source → statement field map

| From the source | → Field | Meaning |
|---|---|---|
| Withholder BAN | `WithholderId` | 8-digit 統一編號 |
| Recipient ID / BAN | `RecipientId` | National ID or uniform number |
| Income category | `IncomeCategory` | 50 / 9B / 5A / 5 / 54 … |
| Gross amount | `GrossAmount` | 給付總額 |
| Tax withheld | `TaxWithheld` | 扣繳稅額 |
| Supplementary NHI (if any) | `NHISupplement` | 二代健保補充保費 |
| Net paid | `NetAmount` | 實付金額 |
| Period | `Period` | Payment month / tax year |

---

## Code tables

### Income category codes (examples)

| Code | Income type | Typical resident basis |
|---|---|---|
| 50 | Salary (薪資) | Withholding tables or 5% flat election |
| 9A | Professional practice income | Per schedule |
| 9B | Professional fees / commissions | ~10% |
| 5A | Rental (租賃) | ~10% |
| 5 | Interest (利息) | ~10% |
| 54 | Dividends (股利) | Per rules |

### Residency

| Status | Basis |
|---|---|
| Resident (≥183 days) | Tables / category resident rate |
| Non-resident | Higher flat rate (e.g. 18% salary, 20% most income) — verify current |

---

## Calculation rules

- **Salary (code 50)**: withhold per the MOF withholding tables for the marital/dependant bracket, **or** the 5% flat rate where elected; non-residents at the non-resident flat rate.
- **Other categories**: `tax = gross × category_rate` (resident or non-resident).
- **Supplementary NHI**: the second-generation NHI premium applies to certain income above the threshold — separate from income-tax withholding.
- **Net** = gross − tax withheld − NHI supplement.
- All amounts integer TWD; remit the withheld total by the 10th of the next month; never copy a printed figure — recompute per recipient.

---

## Worked example (end-to-end)

**範例公司** (BAN 12345675) pays a resident employee salary and a resident contractor a professional fee, March 2026:

| Recipient | Category | Gross TWD | Rate | Tax TWD | Net TWD |
|---|---|---|---|---|---|
| Employee (code 50, 5% election) | 50 | 80,000 | 5% | 4,000 | 76,000 |
| Contractor (code 9B) | 9B | 50,000 | 10% | 5,000 | 45,000 |

Remittance for the month = 4,000 + 5,000 = **TWD 9,000**.

```json
{
  "withholderId": "12345675",
  "period": "2026-03",
  "currency": "TWD",
  "statements": [
    { "recipientId": "A123456789", "category": "50", "gross": 80000, "rate": 0.05, "tax": 4000, "net": 76000 },
    { "recipientId": "B223456788", "category": "9B", "gross": 50000, "rate": 0.10, "tax": 5000, "net": 45000 }
  ],
  "remittanceTotal": 9000
}
```

Normalisations shown: salary withheld at the 5% flat election; professional fee at the category rate; net = gross − tax; remittance = sum of withheld tax. Rates are illustrative — confirm the current category/residency rates.

---

## Validation checklist

- [ ] Each payment classified to a valid income category code; nothing invented (no guessed BAN/ID)
- [ ] Residency determined; resident vs non-resident rate basis applied
- [ ] Salary withheld via the tables or the elected 5% flat; other categories at the category rate
- [ ] Supplementary NHI premium handled where the threshold is met (separate from income tax)
- [ ] Net = gross − tax withheld − NHI supplement; amounts integer TWD
- [ ] Monthly remittance total = sum of tax withheld; due by the 10th
- [ ] Annual statements filed by 31 January; recipient IDs validated

---

*Last updated: 2026-06-24 — verify the current MOF withholding categories, resident/non-resident rates, the salary withholding tables and second-generation NHI thresholds against the active National Taxation Bureau specification before use.*
