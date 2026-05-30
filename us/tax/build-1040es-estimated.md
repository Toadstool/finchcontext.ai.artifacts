# Build IRS Form 1040-ES (Estimated Tax for Individuals)

## Skill: Compute quarterly estimated tax and build the 1040-ES vouchers/payments

**Region:** United States
**Category:** Tax
**Does:** Takes a taxpayer's projected income, deductions, and prior-year tax and computes the required annual estimated tax, the safe-harbor amount, and the four quarterly installments, producing the Form 1040-ES voucher values (or the figures for an IRS Direct Pay / EFTPS payment).
**Authority:** IRS 2026 Form 1040-ES, Estimated Tax for Individuals

> Estimated tax covers income not subject to withholding — self-employment, interest, dividends, rents, capital gains. Underpaying triggers a Form 2210 penalty even if you pay the full balance at filing. The goal is to pay the **smaller** of the two safe-harbor amounts in four timely installments. Confirm brackets, the standard deduction, and SE-tax figures against the current 1040-ES.

---

## Input data required

| Input | Used for |
|---|---|
| Expected adjusted gross income (AGI) for 2026 | 1040-ES Worksheet line 1 |
| Expected deductions (standard or itemized) | Worksheet line 2 |
| Expected taxable income and tax (incl. capital-gains rates) | Worksheet lines 3–6 |
| Expected self-employment tax | Worksheet line 9 |
| Expected credits and other taxes | Worksheet lines 7, 10–12 |
| Expected withholding (W-2/1099) | Worksheet line 13 |
| Prior-year (2025) total tax and prior-year AGI | safe-harbor test |

---

## Input → output mapping

| Worksheet item | Output |
|---|---|
| Total 2026 estimated tax | line 13c |
| 90% of current-year tax | safe-harbor option A |
| 100% / 110% of prior-year tax | safe-harbor option B (110% if prior-year AGI > $150,000) |
| Required annual payment | = **smaller** of option A and option B |
| Less expected withholding | reduces required estimated payments |
| Required estimated tax (annual) | ÷ 4 → each quarterly voucher |

---

## Calculation rules

- You must pay estimated tax if you expect to owe **$1,000 or more** after withholding and refundable credits.
- **Safe harbor:** pay the smaller of (a) **90%** of the current year's tax or (b) **100%** of the prior year's tax — **110%** if prior-year AGI exceeded **$150,000** ($75,000 if married filing separately). Meeting either avoids the underpayment penalty.
- Divide the required annual payment by 4 for equal installments; uneven income may instead use the annualized-income installment method (Form 2210 Schedule AI).
- Withholding is treated as paid evenly across the year; increasing withholding can substitute for estimated payments.
- If you file the return and pay in full by January 31 of the following year, the fourth (January 15) installment is not required.

---

## Worked example

A self-employed consultant projecting 2026 tax of $30,000, withholding of $4,000, prior-year (2025) total tax $26,000 with prior-year AGI of $180,000.

```
Expected 2026 tax ........................... 30000
90% safe harbor ............................. 27000   (30000 x 0.90)
Prior-year safe harbor (AGI > 150k -> 110%) . 28600   (26000 x 1.10)
Required annual payment (smaller) ........... 27000
Less expected withholding ................... -4000
Required estimated tax ...................... 23000
Quarterly installment (/ 4) ................. 5750.00

Voucher 1 (due Apr 15, 2026) ... 5750.00
Voucher 2 (due Jun 15, 2026) ... 5750.00
Voucher 3 (due Sep 15, 2026) ... 5750.00
Voucher 4 (due Jan 15, 2027) ... 5750.00
```

Pay each installment via IRS Direct Pay / EFTPS, or mail the Form 1040-ES voucher with a check.

---

## Validation checklist

- [ ] Expected tax includes income tax, self-employment tax, and other taxes (NIIT, Additional Medicare)
- [ ] $1,000 owe-threshold tested after withholding and refundable credits
- [ ] Safe harbor uses the smaller of 90% current-year and 100%/110% prior-year
- [ ] 110% multiplier applied when prior-year AGI > $150,000 ($75,000 MFS)
- [ ] Expected withholding subtracted before dividing into four installments
- [ ] Installments scheduled for Apr 15, Jun 15, Sep 15, and Jan 15 (next year)
- [ ] Annualized method considered if income is seasonal/uneven
- [ ] Payment confirmation (Direct Pay/EFTPS) retained for each quarter

---

## Evidence of demand

- Form 1040-ES is required for anyone with substantial income not subject to withholding — self-employed people, investors, gig workers, retirees, landlords — who expect to owe $1,000 or more. (Source: IRS, About Form 1040-ES, https://www.irs.gov/forms-pubs/about-form-1040-es)
- The underpayment penalty (computed on Form 2210) accrues quarter-by-quarter and applies even when the full balance is paid at filing, creating ongoing demand for correct installment sizing. (Source: IRS Estimated tax FAQ, https://www.irs.gov/faqs/estimated-tax)
- The safe-harbor percentage steps from 100% to 110% once prior-year AGI exceeds $150,000, a common trip-point that must be computed each year against fresh brackets in the 2026 1040-ES. (Source: IRS 2026 Form 1040-ES, https://www.irs.gov/pub/irs-pdf/f1040es.pdf)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
