# Build the Social Security Fund (SSO) Contribution File

## Skill: Convert payroll into the Thai SSO monthly contribution dataset

**Region:** Thailand
**Category:** Payroll — Social Security Fund (SSO, form ส.ป.ส.1-10 / สปส.1-10)
**Does:** Takes a month's payroll and produces the **SSO contribution** dataset — per-employee wages (capped), the 5% employee and 5% employer contributions, and the fund totals — ready to file the **ส.ป.ส.1-10** with the Social Security Office (e-Service).
**Standard:** Social Security Office contribution return ส.ป.ส.1-10 (Thailand)

> The AI computes the contributions from the wages you provide; it does **not** file. File the ส.ป.ส.1-10 and remit by the **15th** of the following month via the SSO e-Service (or bank). Contributions are 5% employee + 5% employer on monthly wages, with the wage base **capped** (1,650–15,000 THB), so the maximum contribution is **750 THB** each. Verify the current rate (temporary reductions are announced periodically).

---

## When this applies

- A Thai employer with one or more insured employees, filing the monthly social-security contribution return.
- Use it to compute capped wages and the employee/employer contributions per employee and in total.
- Not for withholding tax (see `income-corporate-tax/skills/build-pnd3-pnd53.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON payroll register. Identify the month and the employer's SSO account number.
2. **Cap wages** per employee to the 1,650–15,000 THB base.
3. **Compute contributions** — employee = capped wage × 5%; employer = capped wage × 5% (subject to the current rate and the 750 THB cap).
4. **Total** the employee and employer contributions and the grand remittance.
5. **Emit** the per-employee dataset with totals.
6. **Validate** with the checklist.

---

## Source → SSO field map

| From the source | → SSO field |
|---|---|
| Employer SSO account number | `employer.ssoNumber` |
| Month | `period` (`YYYY-MM`) |
| Employee SSO/ID number | `employees[].id` |
| Monthly wage | `employees[].wage` |
| — computed — | `employees[].wageCapped`, `employee`, `employer` |
| — computed — | fund totals, remittance |

---

## Worked example (end-to-end)

### Input — payroll register (CSV)

```
id,wage
1234567890121,30000
9876543210989,12000
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "ssoNumber": "1100123456" },
  "period": "2026-03",
  "rate": 0.05,
  "employees": [
    { "id": "1234567890121", "wage": 30000.00, "wageCapped": 15000.00, "employee": 750.00, "employer": 750.00 },
    { "id": "9876543210989", "wage": 12000.00, "wageCapped": 12000.00, "employee": 600.00, "employer": 600.00 }
  ],
  "totals": { "employee": 1350.00, "employer": 1350.00, "remittance": 2700.00 }
}
```

### Output — ส.ป.ส.1-10 dataset

The intermediate is the contribution payload, keyed into (or uploaded to) the SSO e-Service. The remittance is the employee + employer total.

*Normalisation notes:* the 30,000 wage is capped at **15,000** → 750 each; the 12,000 wage is under the cap → 600 each; the remittance is the sum of both shares (2,700).

---

## Document structure

```
SSO contribution
├── employer (ssoNumber)
├── period (YYYY-MM)
├── rate
├── employees[]
│   ├── id
│   ├── wage / wageCapped
│   └── employee / employer
└── totals { employee, employer, remittance }
```

---

## Code tables

### Contribution parameters

| Parameter | Value |
|---|---|
| Wage base floor | 1,650 THB |
| Wage base ceiling | 15,000 THB |
| Standard rate (each side) | 5% |
| Maximum contribution (each side) | 750 THB |

---

## Calculation rules

- **Capped wage** = min(max(wage, 1,650), 15,000).
- **Employee contribution** = capped wage × rate; **employer contribution** = capped wage × rate.
- **Remittance** = total employee + total employer contributions.
- Apply the current statutory rate (temporary reductions override 5%); recompute every figure.

---

## Validation checklist

- [ ] Month and employer SSO account present
- [ ] Each employee's wage capped to the 1,650–15,000 base
- [ ] Employee and employer contributions recomputed at the current rate (≤ 750 each)
- [ ] Fund totals and remittance reconcile to the per-employee figures
- [ ] Filed and remitted by the 15th via the SSO e-Service

*Last updated: 2026-09-27 — verify the current SSO contribution rate, wage base and the ส.ป.ส.1-10 layout against sso.go.th before filing.*
