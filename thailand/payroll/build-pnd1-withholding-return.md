# Build the Thai Payroll Withholding Return (P.N.D.1 / ภ.ง.ด.1)

## Skill: Convert payroll data into the Thai monthly employee withholding return P.N.D.1

**Region:** Thailand (ประเทศไทย)
**Category:** Payroll — Withholding Tax Return for employment income (P.N.D.1 / ภ.ง.ด.1) + Social Security (SSO)
**Does:** Takes a monthly payroll register and produces the **P.N.D.1** withholding return — per-employee gross salary, withheld personal income tax computed on the projected annual basis, and the remittance total — plus the parallel **Social Security (SPS 1-10)** employee/employer contribution figures.
**Standard:** Thai Revenue Department P.N.D.1 monthly return; PIT withheld on the annualised method (Revenue Code s. 50); Social Security Office contributions at 5% each side up to the wage ceiling.

> Thai payroll withholding uses the **projected-annual method**: estimate the employee's full-year tax (after allowances), divide by the number of pay periods, and withhold that each month — not a flat percentage. The **P.N.D.1** is filed **monthly by the 7th** (e-Filing extends ~8 days); the annual reconciliation is **P.N.D.1 Kor**. **Social Security** is a separate 5%/5% contribution capped at the monthly wage ceiling, remitted to the SSO by the 15th. Amounts are in **THB**.

---

## When this applies

- A Thai employer withholds PIT from employees' salaries and files **P.N.D.1 monthly**, plus the annual P.N.D.1 Kor reconciliation.
- P.N.D.1 is due by the **7th** of the following month (paper) or the e-Filing extended date; SSO contributions by the **15th**.
- Social Security covers employees in the system; contributions are 5% employee + 5% employer up to the wage ceiling.
- Excluded: payments to non-employees (those go on P.N.D.3/P.N.D.53); benefits exempt under the Revenue Code.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee Thai ID/tax ID, monthly salary, allowances, provident fund, SSO status). OCR scanned registers first.
2. **Project annual income** = monthly salary × pay periods + known bonuses; deduct the standard employment-expense deduction and personal allowances.
3. **Compute projected annual tax** on the progressive PIT brackets.
4. **Derive the monthly withholding** = projected annual tax ÷ remaining pay periods.
5. **Compute Social Security** = min(monthly wage, ceiling) × 5% for employee and employer.
6. **Net the pay** = salary − PIT withheld − employee SSO − provident fund.
7. **Assemble P.N.D.1** per employee + the remittance total; assemble the SSO contribution list.
8. **Validate.** Run the checklist; confirm projection assumptions and the remittance total.

---

## Source → P.N.D.1 field map

| From the source | → Field | Meaning |
|---|---|---|
| Employee tax ID / Thai ID | `TaxId` | 13-digit identifier |
| Gross monthly salary | `IncomePaid` | เงินได้ |
| PIT withheld | `TaxWithheld` | ภาษีหัก ณ ที่จ่าย |
| Employee SSO contribution | `SSOEmployee` | ประกันสังคม (ลูกจ้าง) |
| Employer SSO contribution | `SSOEmployer` | ประกันสังคม (นายจ้าง) |
| Net pay | `NetPaid` | เงินสุทธิ |
| Period | `Period` | Month / year |

---

## Code tables

### PIT brackets (progressive — verify current)

| Net annual income (THB) | Rate |
|---|---|
| 0 – 150,000 | 0% |
| 150,001 – 300,000 | 5% |
| 300,001 – 500,000 | 10% |
| 500,001 – 750,000 | 15% |
| 750,001 – 1,000,000 | 20% |
| … up to | 35% |

### Social Security

| Component | Rate | Cap |
|---|---|---|
| Employee | 5% | Monthly wage ceiling (verify) |
| Employer | 5% | Same ceiling |

---

## Calculation rules

- **Projected annual tax**: taxable income = annual salary − 50% employment deduction (capped) − personal/spouse/child allowances − provident fund; apply the PIT brackets.
- **Monthly withholding** = projected annual tax ÷ pay periods; adjust in later months as actuals change.
- **Social Security** = min(wage, ceiling) × 5% each side; the employee amount reduces net pay, the employer amount is a cost.
- **Net pay** = salary − PIT withheld − employee SSO − provident-fund contribution.
- Remittance (P.N.D.1) = Σ PIT withheld; never copy a printed figure — recompute the projection per employee.

---

## Worked example (end-to-end)

**Example Co., Ltd.**, employee tax ID **1234567890123**, monthly salary **THB 60,000**, in Social Security, March 2026 (illustrative projection):

| Item | THB |
|---|---|
| Gross monthly salary | 60,000 |
| PIT withheld (projected method) | 3,500 |
| Employee SSO (5%, capped) | 750 |
| Net pay | 55,750 |
| Employer SSO (5%, capped) | 750 |

P.N.D.1 remittance (this employee) = **THB 3,500**; SSO remittance = 750 + 750 = **THB 1,500**.

```json
{
  "employerTaxId": "0105556000000",
  "period": "2026-03",
  "currency": "THB",
  "pnd1": [
    { "taxId": "1234567890123", "incomePaid": 60000, "taxWithheld": 3500, "netPaid": 55750 }
  ],
  "sso": [
    { "taxId": "1234567890123", "employee": 750, "employer": 750 }
  ],
  "pnd1_remittance": 3500
}
```

Normalisations shown: PIT via the projected-annual method (not a flat %); SSO at 5% each side capped at the ceiling; net = salary − PIT − employee SSO. Figures are illustrative — confirm the current brackets, allowances and SSO ceiling.

---

## Validation checklist

- [ ] Each employee has a valid 13-digit tax ID; nothing invented
- [ ] PIT withheld via the projected-annual method (allowances and 50% employment deduction applied), not a flat rate
- [ ] Social Security at 5% employee + 5% employer, capped at the wage ceiling
- [ ] Net pay = salary − PIT − employee SSO − provident fund
- [ ] P.N.D.1 remittance = sum of PIT withheld; SSO remittance separate
- [ ] P.N.D.1 filed by the 7th (or e-Filing extension); SSO by the 15th
- [ ] Annual P.N.D.1 Kor reconciliation flagged

---

*Last updated: 2026-06-24 — verify the current Thai PIT brackets, personal allowances, the employment-expense deduction, the Social Security rate/ceiling and P.N.D.1 filing dates against the active Revenue Department / SSO specification before use.*
