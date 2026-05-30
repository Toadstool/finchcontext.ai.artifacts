# Build IRS Form 940 (Employer's Annual FUTA Tax Return)

## Skill: Convert annual wage data into a filed Form 940 with Schedule A

**Region:** United States
**Category:** Payroll
**Does:** Takes a year's total payroll and state-by-state FUTA-taxable wages and maps them onto IRS Form 940 (and Schedule A for credit-reduction states), producing the line-by-line annual Federal Unemployment Tax Act return for paper or 94x MeF e-file.
**Authority:** IRS Form 940 and Instructions for Form 940 (2025 tax year)

> FUTA is an employer-only tax — never withheld from employees. The effective rate is normally 0.6% (6.0% gross minus a 5.4% credit for state unemployment taxes paid), but employers in credit-reduction states pay more and must complete Schedule A. Confirm the current year's credit-reduction states and rates against the IRS before filing.

---

## Input data required

| Input | Form 940 line |
|---|---|
| Total payments to all employees | Line 3 |
| Payments exempt from FUTA (by type) | Line 4 (+ 4a–4e checkboxes) |
| Payments over $7,000 per employee (excess wages) | Line 5 |
| Single-state vs. multi-state filing / credit-reduction flag | Lines 1a/1b, Line 2 |
| FUTA-taxable wages per state (for Schedule A) | Schedule A |
| FUTA tax deposited during the year | Line 13 |
| EIN, business name, trade name, address | Header |

---

## Input → line mapping

| Line | Field | Rule |
|---|---|---|
| 3 | Total payments to all employees | gross, all employees |
| 4 | Exempt payments | fringe, retirement, group-term life, dependent care, other |
| 5 | Payments over $7,000 each | only the **excess** above the **$7,000** FUTA wage base per employee |
| 6 | Subtotal | = Line 4 + Line 5 |
| 7 | Total taxable FUTA wages | = Line 3 − Line 6 |
| 8 | FUTA tax before adjustments | = Line 7 × **0.006** |
| 9 / 10 | Adjustments | if all/some state tax paid late or state is exempt |
| 11 | Credit reduction amount | from **Schedule A** total (credit-reduction states) |
| 12 | Total FUTA tax after adjustments | = Line 8 + Line 9 + Line 10 + Line 11 |
| 13 | FUTA tax deposited | quarterly deposits made via EFTPS |
| 14 / 15 | Balance due / Overpayment | = Line 12 − Line 13 |

---

## Calculation rules

- FUTA wage base is **$7,000 per employee per year**; only the first $7,000 of each employee's wages is taxable.
- Standard net rate is **0.6%** (Line 8 = Line 7 × 0.006) when all state unemployment tax was paid on time in a non-credit-reduction state.
- **Credit-reduction states** (e.g., for 2025 the IRS listed California at 1.2% and U.S. Virgin Islands at 4.5%) require Schedule A: multiply that state's FUTA-taxable wages by the published reduction rate; the total flows to Line 11. Check Line 2 and complete Schedule A whenever any credit-reduction state applies, or whenever wages were paid in more than one state.
- Deposit FUTA quarterly via EFTPS if accumulated liability exceeds **$500**; otherwise it may be paid with the return.

---

## Worked example

A single-state employer in Texas (no credit reduction) for 2025: $400,000 total wages, 10 employees each over $7,000, $20,000 exempt retirement contributions.

```
Line 3  Total payments ................ 400000.00
Line 4  Exempt payments ............... 20000.00   (4c retirement box checked)
Line 5  Payments over $7,000 .......... 310000.00  (excess above 10 x 7000)
Line 6  Subtotal ...................... 330000.00
Line 7  Total taxable FUTA wages ...... 70000.00   (400000 - 330000)
Line 8  FUTA before adjustments ....... 420.00     (70000 x 0.006)
Line 11 Credit reduction (Schedule A) . 0.00
Line 12 Total FUTA tax ................ 420.00
Line 13 FUTA deposited ................ 420.00
Line 14 Balance due ................... 0.00
```

File by January 31 following the tax year (or by February 10 if all FUTA was deposited on time) via 94x MeF e-file or mail.

---

## Validation checklist

- [ ] Line 5 includes only wages **above** $7,000 per employee
- [ ] Line 7 = Line 3 − Line 6; Line 8 = Line 7 × 0.006
- [ ] Line 2 checked and Schedule A completed if any credit-reduction state applies
- [ ] Multi-state employers complete Schedule A even with no credit reduction
- [ ] Line 11 equals the Schedule A total; Line 12 sums all adjustments
- [ ] Quarterly deposits made via EFTPS when liability exceeded $500
- [ ] EIN, name, and address match IRS records
- [ ] Filed by January 31 (or February 10 if fully deposited on time)

---

## Evidence of demand

- Every employer that paid $1,500+ in wages in any calendar quarter, or had an employee for 20+ weeks, must file Form 940 annually, making it a universal annual obligation alongside the quarterly Form 941. (Source: IRS Topic no. 759, https://www.irs.gov/taxtopics/tc759)
- The IRS publishes a new credit-reduction state list each year that changes who owes more than the 0.6% base rate and who must attach Schedule A, requiring fresh computation annually. (Source: IRS FUTA credit reduction, https://www.irs.gov/businesses/small-businesses-self-employed/futa-credit-reduction)
- A hard January 31 deadline with failure-to-file and failure-to-deposit penalties applies, and any credit-reduction liability is treated as a Q4 liability due by that date. (Source: IRS Instructions for Form 940 (2025), https://www.irs.gov/instructions/i940)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
