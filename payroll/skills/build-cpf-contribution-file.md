# Build the CPF Contribution Submission File from Payroll Data

## Skill: Convert a month's payroll into a CPF contribution submission dataset

**Region:** Singapore
**Category:** Payroll — CPF (Central Provident Fund, CPF e-Submit / CPF EZPay)
**Does:** Takes a month's employee payroll (CSV/JSON/ledger) and produces the **CPF monthly contribution** dataset — per-employee Ordinary Wages, Additional Wages, employee and employer CPF shares, and the CDAC/MBMF/SINDA/ECF community-fund deductions — ready to submit through **CPF EZPay**.
**Standard:** CPF Act contribution rates (rate tables by age band and citizenship) + CPF EZPay submission

> The AI computes the contributions from the rates you supply or the published rate tables; it does **not** submit. File and pay through **CPF EZPay** by the **14th of the following month** (contributions are due by the last day of the month; the 14th is the late-payment grace cut-off). Always reconcile against the official CPF contribution calculator before paying — rates change with Budget announcements and Platform/age-band reforms.

---

## When this applies

- Every Singapore employer with employees who are Singapore Citizens or Permanent Residents must pay monthly CPF.
- Use it to turn gross pay into the contribution amounts and community-fund deductions for CPF EZPay.
- Not for foreign employees on work passes (no CPF; only the Foreign Worker Levy, out of scope) and not for IR8A year-end income reporting (see `payroll/skills/build-ir8a-ais.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON payroll register or ledger. Identify the contribution month (`YYYY-MM`) and the employer's CPF Submission Number (CSN).
2. **Classify each employee.** Determine citizenship status (SC / PR — and PR year 1, 2, or 3+), age as at the contribution month, and total wages. Flag anyone who is not SC/PR (no CPF).
3. **Split wages.** Separate **Ordinary Wages (OW)** (monthly salary, capped at the OW ceiling) from **Additional Wages (AW)** (bonuses, leave pay). Apply the **OW ceiling** and the **AW ceiling** (annual AW ceiling = $102,000 − total OW subject to CPF).
4. **Compute CPF** per the age band and PR-status rate table: total contribution and the employee share; employer share = total − employee. Round per CPF rules (total rounded to the dollar, cents dropped from the employee share).
5. **Compute community-fund deductions** (CDAC / MBMF / SINDA / ECF) from the employee's race/religion election and wage band.
6. **Emit** the per-employee dataset plus employer totals.
7. **Validate** with the checklist.

---

## Source → CPF field map

| From the source | → CPF field |
|---|---|
| Employer CPF Submission Number | `employer.csn` |
| Contribution month | `contributionMonth` (`YYYY-MM`) |
| Employee NRIC/FIN | `employees[].id` |
| Citizenship / PR status & PR commencement | `employees[].status` (`SC` / `PR1` / `PR2` / `PR3` — PR year derived from the commencement date) |
| Date of birth → age in month | `employees[].ageBand` |
| Monthly salary | `employees[].ordinaryWages` (pre-cap) |
| Bonuses / one-off pay | `employees[].additionalWages` |
| Race/religion election | `employees[].communityFund.scheme` |
| — computed — | `employees[].cpf.total`, `cpf.employee`, `cpf.employer` |
| — computed — | `employees[].ordinaryWagesCapped` (OW after the OW ceiling) |
| — computed — | `employees[].communityFund.amount` |
| — computed — | `totals.cpf`, `totals.communityFund`, `totals.payable` |

---

## Worked example (end-to-end)

### Input — payroll register (CSV)

```
nric,status,dob,salary,bonus,fund
S1234567D,SC,1990-05-02,5000,0,CDAC
S7654321F,PR3,1985-11-20,8000,2000,SINDA
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "csn": "200012345A-PTE-01" },
  "contributionMonth": "2026-05",
  "employees": [
    {
      "id": "S1234567D",
      "status": "SC",
      "ageBand": "55_and_below",
      "ordinaryWages": 5000.00,
      "ordinaryWagesCapped": 5000.00,
      "additionalWages": 0.00,
      "cpf": { "total": 1850.00, "employee": 1000.00, "employer": 850.00 },
      "communityFund": { "scheme": "CDAC", "amount": 1.50 }
    },
    {
      "id": "S7654321F",
      "status": "PR3",
      "ageBand": "55_and_below",
      "ordinaryWages": 8000.00,
      "ordinaryWagesCapped": 8000.00,
      "additionalWages": 2000.00,
      "cpf": { "total": 3700.00, "employee": 2000.00, "employer": 1700.00 },
      "communityFund": { "scheme": "SINDA", "amount": 9.00 }
    }
  ],
  "totals": { "cpf": 5550.00, "communityFund": 10.50, "payable": 5560.50 }
}
```

### Output — CPF EZPay submission dataset

The intermediate above is the submission payload: keyed per employee into CPF EZPay (or uploaded as the EZPay import file). The employer pays `totals.payable` by GIRO/PayNow.

*Normalisation notes:* OW for the PR employee (`8000`) is tested against the **$8,000** Ordinary Wage ceiling before CPF — it is exactly at the ceiling, so nothing is dropped (any higher monthly OW would be capped); CPF totals are rounded to the dollar with cents dropped from the **employee** share; community-fund amounts come from the scheme's wage-band table.

---

## Document structure

```
CPF submission
├── employer (CSN)
├── contributionMonth (YYYY-MM)
├── employees[]
│   ├── id (NRIC/FIN), status, ageBand
│   ├── ordinaryWages / ordinaryWagesCapped / additionalWages
│   ├── cpf { total, employee, employer }
│   └── communityFund { scheme, amount }
└── totals { cpf, communityFund, payable }
```

---

## Code tables

### Contribution status (drives the rate table)

| Code | Meaning |
|---|---|
| `SC` | Singapore Citizen |
| `PR1` | PR, 1st year (graduated rates) |
| `PR2` | PR, 2nd year (graduated rates) |
| `PR3` | PR, 3rd year onward (full rates) |

### Community funds

| Scheme | Applies to |
|---|---|
| `CDAC` | Chinese employees |
| `MBMF` | Muslim employees |
| `SINDA` | Indian employees |
| `ECF` | Eurasian employees |

> Age bands (≤55, >55–60, >60–65, >65–70, >70) each carry their own total/employee split — read the current rate table for the contribution month.

---

## Calculation rules

- **OW subject to CPF** = min(monthly OW, OW ceiling). The OW ceiling is **$8,000/month** from 1 Jan 2026 (the final step of the phased increase; it was $7,400 during 2025).
- **AW ceiling** = $102,000 − total OW subject to CPF for the year; AW above the ceiling attracts no CPF.
- **Total CPF** = (OW capped + AW within ceiling) × total rate for the age band/status; **round to the nearest dollar**.
- **Employee share** = wages × employee rate, **cents dropped** (rounded down to the dollar); **employer share** = total − employee.
- **Community fund** = the band amount for the scheme; deducted from the employee in addition to CPF.
- Recompute every figure from wages and the rate table; never copy a printed contribution.

---

## Validation checklist

- [ ] Contribution month and employer CSN present
- [ ] Each employee classified SC/PR (PR year correct); non-SC/PR excluded from CPF
- [ ] OW capped at the OW ceiling; AW tested against the annual AW ceiling
- [ ] CPF total/employee/employer recomputed from the current rate table and rounded per CPF rules
- [ ] Community-fund scheme and amount set from the employee's election and wage band
- [ ] Employer total and payable reconcile to the sum of per-employee figures
- [ ] Figures cross-checked against the official CPF contribution calculator before EZPay submission

*Last updated: 2026-09-27 — verify CPF rates, the Ordinary Wage ceiling, and community-fund bands for the contribution month against cpf.gov.sg before submitting.*
