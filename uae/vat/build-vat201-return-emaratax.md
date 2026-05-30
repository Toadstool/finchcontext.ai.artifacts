# Build the FTA VAT201 Return (EmaraTax)

## Skill: Map VAT figures into the FTA VAT201 return on EmaraTax

**Region:** United Arab Emirates (الإمارات)
**Category:** Tax — Value Added Tax (ضريبة القيمة المضافة)
**Does:** Takes period sales/purchase figures and produces the box-by-box VAT201 return values (standard-rated supplies split by emirate, zero-rated, exempt, reverse-charge, recoverable input tax, net VAT due) ready to enter or import into the FTA EmaraTax portal.
**API/Authority/Standard:** Federal Tax Authority (FTA) — VAT201, filed on EmaraTax; Federal Decree-Law No. 8 of 2017 on VAT.

> VAT201 is filed and paid on EmaraTax by the **28th day** of the month following the end of the tax period (monthly or quarterly). Standard-rated supplies (box 1) must be reported **by the emirate** in which the supply was made. The final submission is a legal declaration — confirm figures before submitting. This skill builds the box values only; it does not replace EmaraTax authentication.

---

## Input data required

| Input | Used for |
|---|---|
| TRN (15 digits), tax period reference | header (auto-populated in EmaraTax) |
| Standard-rated sales per emirate (Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah) | boxes 1a–1g |
| Tax refunds to tourists (scheme adjustment) | box 2 |
| Supplies subject to reverse charge (acquirer side) | box 3 |
| Zero-rated supplies | box 4 |
| Exempt supplies | box 5 |
| Goods imported into the UAE (Customs, FTA pre-populated) | box 6 |
| Adjustments to goods imported | box 7 |
| Standard-rated expenses on which input tax is recoverable | box 9 |
| Supplies subject to reverse charge (recoverable input) | box 10 |

---

## VAT201 box → field mapping

| Box | Label | Amount (AED) | VAT (AED) |
|---|---|---|---|
| 1a–1g | Standard-rated supplies per emirate | net sales per emirate | output VAT at 5% per emirate |
| 2 | Tax refunds to tourists (Tax Refunds for Tourists Scheme) | — | negative adjustment |
| 3 | Supplies subject to reverse charge provisions | net value | self-assessed output VAT |
| 4 | Zero-rated supplies | net value | 0 |
| 5 | Exempt supplies | net value | — |
| 6 | Goods imported into the UAE | from Customs (auto) | auto |
| 7 | Adjustments to goods imported | adjustment | adjustment |
| 8 | **Totals (sales)** | Σ boxes 1–7 | Σ output VAT |
| 9 | Standard-rated expenses | recoverable net | recoverable input VAT |
| 10 | Supplies subject to reverse charge (recoverable) | net value | recoverable input VAT |
| 11 | **Totals (expenses)** | Σ boxes 9–10 | Σ input VAT |
| 12 | Total value of due tax | — | box 8 VAT |
| 13 | Total value of recoverable tax | — | box 11 VAT |
| 14 | **Payable / refundable tax** | — | box 12 − box 13 |

---

## Calculation rules

- All amounts in **AED**, **2 decimal places** (fils).
- Output VAT on standard-rated supplies = net × 5%, computed and reported per emirate.
- Box 8 VAT (Total Output Tax) = Σ output VAT of boxes 1–7 (box 3 reverse-charge output included).
- Box 11 VAT (Total Recoverable Tax) = Σ input VAT of boxes 9–10.
- Box 14 = Box 12 (due) − Box 13 (recoverable). Positive ⇒ **net VAT payable**; negative ⇒ **refundable / carried-forward credit**.
- Box 6 import figures are pre-populated by the FTA from Customs declarations linked to the TRN — reconcile, do not overwrite blindly.

---

## Worked example

A quarterly filer: AED 800,000 standard-rated sales in Dubai, AED 200,000 in Abu Dhabi; AED 150,000 zero-rated exports; AED 300,000 standard-rated recoverable expenses; no imports.

```
Box 1b Dubai            Amount 800000.00   VAT 40000.00
Box 1a Abu Dhabi        Amount 200000.00   VAT 10000.00
Box 4  Zero-rated       Amount 150000.00   VAT 0.00
Box 8  Total (sales)    Amount 1150000.00  VAT 50000.00
Box 9  Std-rated exp.   Amount 300000.00   VAT 15000.00
Box 11 Total (expenses) Amount 300000.00   VAT 15000.00
Box 12 Total due tax                       VAT 50000.00
Box 13 Total recoverable tax               VAT 15000.00
Box 14 Net VAT payable                     VAT 35000.00
```

Net VAT payable = AED 35,000.00, payable on EmaraTax by the 28th of the month following period end.

---

## Validation checklist

- [ ] TRN (15 digits) and tax period reference correct
- [ ] Standard-rated supplies allocated to the correct emirate (boxes 1a–1g)
- [ ] All amounts AED, 2 decimal places
- [ ] Output VAT per line = net × 5% (standard) or 0 (zero-rated)
- [ ] Box 8 VAT = Σ output VAT (boxes 1–7); Box 11 VAT = Σ input VAT (boxes 9–10)
- [ ] Box 14 = Box 12 − Box 13 (payable if positive, refundable if negative)
- [ ] Box 6 imports reconciled against the FTA Customs pre-population
- [ ] Submitted and paid on EmaraTax by the 28th day after period end; payment reference retained

---

## Evidence of demand

- VAT registration is mandatory for businesses with taxable supplies and imports exceeding AED 375,000 per year (voluntary from AED 187,500); VAT201 is the single periodic return all registrants must file. (Source: UAE Government Portal — File VAT returns, https://u.ae/en/information-and-services/finance-and-investment/taxation/vat/filing-a-tax-return-for-vat)
- VAT201 must be filed and paid via EmaraTax by the 28th day of the month following the tax period; standard-rated supplies are reported by emirate in boxes 1a–1g. (Source: ClearTax UAE — UAE VAT Return on EmaraTax, https://www.cleartax.com/ae/vat-return-uae)
- Late filing of a VAT return triggers an administrative penalty and late-payment penalties accrue on unpaid tax, making timely, correct VAT201 preparation a recurring compliance need. (Source: Daftime — VAT filing deadlines and penalties UAE, https://daftime.ae/new-article/vat-filing-deadlines-penalties-uae)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
