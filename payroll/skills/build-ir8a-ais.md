# Build IR8A / Auto-Inclusion Scheme (AIS) Employment Income

## Skill: Convert annual payroll into the IRAS AIS employment-income dataset

**Region:** Singapore
**Category:** Payroll — IRAS Auto-Inclusion Scheme (Form IR8A and Appendices 8A/8B, IR8S)
**Does:** Takes a year's payroll and benefits data and produces the **IR8A / AIS** per-employee employment-income records — gross salary, bonus, director's fees, benefits-in-kind, and CPF/approved-fund contributions — as a structured dataset ready for submission to IRAS through the **Auto-Inclusion Scheme**.
**Standard:** IRAS AIS (Form IR8A, Appendix 8A, Appendix 8B, Form IR8S)

> The AI assembles the records from your payroll data; it does **not** transmit. Submit through the AIS (payroll software, API, or the IRAS Online Application) by **1 March** for the preceding calendar year. AIS is mandatory for employers with 5 or more employees. Reconcile totals against your payroll and CPF records before submitting.

---

## When this applies

- A Singapore employer reporting employees' employment income for the year of assessment.
- Use it to build the IR8A record (and Appendix 8A for benefits-in-kind, Appendix 8B for share gains, IR8S for excess CPF) for each employee.
- Not for the monthly CPF contribution file (see `payroll/skills/build-cpf-contribution-file.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON annual payroll summary plus a benefits schedule. Identify the **year** (income is for the calendar year; the Year of Assessment is year+1) and the employer's tax reference.
2. **Aggregate income per employee.** Sum gross salary, bonus (declared vs paid date), director's fees, commissions, allowances, and gratuities.
3. **Classify benefits-in-kind** into Appendix 8A categories (housing, car, etc.) and compute their taxable values.
4. **Capture deductions** — employee CPF contributions to approved funds, donations, and MBMF/community contributions.
5. **Flag IR8S** where employer/employee CPF exceeds the statutory limit (excess CPF refund).
6. **Emit** the per-employee records with employer header and totals.
7. **Validate** with the checklist.

---

## Source → IR8A field map

| From the source | → IR8A / AIS field |
|---|---|
| Employer tax reference (UEN/Tax Ref) | `employer.taxRef` |
| Income year | `year` |
| Employee NRIC/FIN | `employees[].id` |
| Gross salary | `employees[].grossSalary` (IR8A item d.1) |
| Bonus | `employees[].bonus` (item d.2) |
| Director's fees | `employees[].directorsFees` (item d.3) |
| Allowances / gratuities | `employees[].otherIncome` |
| Benefits-in-kind | `employees[].appendix8A[]` |
| Employee CPF (to approved funds) | `employees[].cpfEmployee` |
| Donations | `employees[].donations` |

---

## Worked example (end-to-end)

### Input — annual payroll summary (CSV)

```
nric,salary,bonus,director_fees,cpf_employee,housing_bik
S1234567D,72000,12000,0,16320,0
S7654321F,0,0,40000,0,0
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "taxRef": "200012345A" },
  "year": 2025,
  "employees": [
    {
      "id": "S1234567D",
      "grossSalary": 72000.00,
      "bonus": 12000.00,
      "directorsFees": 0.00,
      "otherIncome": 0.00,
      "appendix8A": [],
      "cpfEmployee": 16320.00,
      "donations": 0.00,
      "totalIncome": 84000.00
    },
    {
      "id": "S7654321F",
      "grossSalary": 0.00,
      "bonus": 0.00,
      "directorsFees": 40000.00,
      "otherIncome": 0.00,
      "appendix8A": [],
      "cpfEmployee": 0.00,
      "donations": 0.00,
      "totalIncome": 40000.00
    }
  ],
  "totals": { "employees": 2, "totalIncome": 124000.00 }
}
```

### Output — AIS submission dataset

The intermediate is the AIS payload: each `employees[]` record maps to an IR8A submission line (with Appendix 8A/8B and IR8S where applicable), transmitted via AIS.

*Normalisation notes:* `totalIncome` is recomputed per employee from its components; director's fees are reported separately from salary; benefits-in-kind would populate `appendix8A` with category and taxable value.

---

## Document structure

```
AIS submission
├── employer (taxRef)
├── year (calendar year of income)
├── employees[]
│   ├── id (NRIC/FIN)
│   ├── grossSalary / bonus / directorsFees / otherIncome
│   ├── appendix8A[] (benefits-in-kind: category, value)
│   ├── cpfEmployee / donations
│   └── totalIncome
└── totals { employees, totalIncome }
```

---

## Code tables

### IR8A income items

| Item | Meaning |
|---|---|
| `d.1` | Gross salary, fees, leave pay, wages and overtime |
| `d.2` | Bonus (and the date it was declared/paid) |
| `d.3` | Director's fees (date approved) |
| `d.4` | Others — allowances, gratuities, ex-gratia |

### Appendix 8A benefit categories (selected)

| Category | Meaning |
|---|---|
| `HOUSING` | Place of residence / hotel accommodation |
| `CAR` | Car / car-related benefit |
| `OTHER` | Other benefits-in-kind |

---

## Calculation rules

- **Total income** = gross salary + bonus + director's fees + other income + taxable benefits-in-kind.
- **Bonus** is reported by the date it became payable (contractual vs non-contractual affects the year of assessment).
- **Benefits-in-kind** are valued per the Appendix 8A rules and added to total income.
- **IR8S** is required only where total CPF exceeds the ordinary/additional wage ceilings — compute the excess.
- Recompute every per-employee total from components; never copy a printed annual figure.

---

## Validation checklist

- [ ] Income year and employer tax reference present
- [ ] Each employee's income items aggregated and the total recomputed
- [ ] Benefits-in-kind classified into Appendix 8A categories with taxable values
- [ ] IR8S flagged where CPF exceeds the statutory ceiling
- [ ] Donations and employee CPF captured for the employee's tax computation
- [ ] Employer totals reconcile to payroll and CPF records
- [ ] Records validated through AIS (offline/online) before the 1 March deadline

*Last updated: 2026-09-27 — verify the IR8A/Appendix 8A field set and AIS submission specification for the year of assessment against iras.gov.sg before submitting.*
