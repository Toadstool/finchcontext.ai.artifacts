# Build IRS Form 941 (Employer's Quarterly Federal Tax Return)

## Skill: Convert quarterly payroll figures into a filed Form 941

**Region:** United States
**Category:** Payroll
**Does:** Takes a quarter's wage, withholding, and tax-liability data and maps it onto IRS Form 941, the employer's quarterly federal tax return, producing the line-by-line values for a paper file or for transmission through an IRS-authorized e-file provider (MeF 94x).
**Authority:** IRS Form 941 (Rev. March 2026) and Instructions for Form 941 (03/2026)

> Form 941 reconciles the federal income tax, Social Security, and Medicare taxes you withheld and owe for the quarter against the deposits you already made. The numbers must tie to your deposits (EFTPS) and to the year-end W-2/W-3 totals. Schedule B is required for semiweekly depositors and for any quarter with $100,000+ accumulated liability. Confirm rates and the wage base against the current instructions before filing.

---

## Input data required

| Input | Form 941 line |
|---|---|
| Number of employees paid in the quarter (pay period including the 12th of last month) | Line 1 |
| Total wages, tips, and other compensation | Line 2 |
| Federal income tax withheld from wages, tips | Line 3 |
| Taxable Social Security wages | Line 5a (col. 1) |
| Taxable Social Security tips | Line 5b (col. 1) |
| Taxable Medicare wages and tips | Line 5c (col. 1) |
| Wages subject to Additional Medicare Tax withholding | Line 5d (col. 1) |
| Total deposits made for the quarter (from EFTPS) | Line 13 |
| Quarter, EIN, business name, address | Header |
| Deposit schedule (monthly / semiweekly) | Part 2 / Schedule B |

---

## Input → line mapping and rates

| Line | Field | Rule (2026) |
|---|---|---|
| 5a | Social Security wages × 0.124 | column 1 × **0.124** → column 2; wage base **$184,500** |
| 5b | Social Security tips × 0.124 | column 1 × 0.124 → column 2 |
| 5c | Medicare wages × 0.029 | column 1 × **0.029** → column 2 |
| 5d | Additional Medicare wages × 0.009 | column 1 × **0.009** → column 2 (employee-only, over $200,000) |
| 5e | Total Social Security + Medicare taxes | = sum of 5a–5d column 2 |
| 6 | Total taxes before adjustments | = Line 3 + Line 5e + Line 5f |
| 10 | Total taxes after adjustments | = Line 6 ± Lines 7–9 |
| 12 | Total taxes after adjustments and credits | = Line 10 − Line 11 |
| 13 | Total deposits | from EFTPS for the quarter |
| 14 | Balance due | = Line 12 − Line 13 (if positive) |
| 15 | Overpayment | = Line 13 − Line 12 (if positive); 2026 refunds issued by direct deposit only |

---

## Calculation rules

- Social Security tax is **12.4%** combined (6.2% employer + 6.2% employee) on wages up to the **$184,500** wage base; Medicare is **2.9%** combined on all wages.
- Additional Medicare Tax of **0.9%** is withheld from employee wages over $200,000 (no employer match); report only the employee portion on Line 5d.
- Money is dollars and cents (2 decimals).
- Line 12 must equal the sum of your tax liability for the quarter. For semiweekly depositors, Line 12 must equal the total of Schedule B (Form 941); for monthly depositors it must equal Part 2 month-1 + month-2 + month-3.
- A nonzero Line 14 balance due of $1 or more above your deposits should generally be paid with the return only if it is under the deposit threshold; otherwise it must be deposited via EFTPS.

---

## Worked example

A restaurant for Q1 2026: 8 employees, $120,000 wages, $14,400 federal income tax withheld, all wages under the SS wage base, no tips, all deposited on schedule.

```
Line 1  Number of employees ............... 8
Line 2  Wages, tips, other comp ........... 120000.00
Line 3  Federal income tax withheld ....... 14400.00
Line 5a SS wages 120000.00 x 0.124 ........ 14880.00
Line 5c Medicare wages 120000.00 x 0.029 .. 3480.00
Line 5e Total SS + Medicare .............. 18360.00
Line 6  Total before adjustments ......... 32760.00   (14400 + 18360)
Line 10 Total after adjustments .......... 32760.00
Line 12 Total taxes after credits ........ 32760.00
Line 13 Total deposits ................... 32760.00
Line 14 Balance due ...................... 0.00
```

File by the quarter's due date through an IRS-authorized 94x MeF e-file provider, or by mail; pay any balance via EFTPS.

---

## Validation checklist

- [ ] Correct quarter checked and EIN/name/address match IRS records
- [ ] Line 5a/5b wages capped at the $184,500 Social Security wage base
- [ ] Column 2 amounts = column 1 × the correct rate (0.124 / 0.029 / 0.009)
- [ ] Line 6 = Line 3 + Line 5e + Line 5f; Line 12 reflects all adjustments/credits
- [ ] Line 12 reconciles to Part 2 monthly totals or to Schedule B (semiweekly)
- [ ] Line 13 deposits match EFTPS records; balance due paid electronically
- [ ] Schedule B attached for semiweekly depositors or $100,000 next-day-deposit triggers
- [ ] Filed by the deadline (Q1 Apr 30, Q2 Jul 31, Q3 Oct 31, Q4 Feb 2/Jan 31; +10 days if all deposits timely)

---

## Evidence of demand

- Form 941 is the most common employment-tax return: virtually every U.S. employer that pays wages must file it four times a year, and the IRS processes millions of Forms 941 annually. (Source: IRS, About Form 941, https://www.irs.gov/forms-pubs/about-form-941)
- The 2026 form was revised (Rev. March 2026) with a higher $184,500 Social Security wage base and direct-deposit-only refunds, forcing every filer to use current figures. (Source: IRS Instructions for Form 941 (03/2026), https://www.irs.gov/instructions/i941)
- Late filing/late payment and failure-to-deposit penalties accrue per quarter, and Line 12 must reconcile to deposits and to year-end W-2 totals, making accurate quarterly preparation a recurring compliance need. (Source: IRS Topic no. 758, https://www.irs.gov/taxtopics/tc758)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
