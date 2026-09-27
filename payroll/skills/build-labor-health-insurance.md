# Build the Labor & Health Insurance Contribution File

## Skill: Convert payroll into the Taiwan labor/health insurance contribution dataset

**Region:** Taiwan
**Category:** Payroll — Labor Insurance, Labor Pension & National Health Insurance (勞保/勞退/健保)
**Does:** Takes a month's payroll and produces the **labor insurance, labor pension and National Health Insurance** contribution dataset — per-employee insured salary (graded), and the employee/employer/government shares — ready to file with the **Bureau of Labor Insurance** and the **NHI Administration**.
**Standard:** Taiwan Labor Insurance, Labor Pension (6%) and NHI graded-salary contribution tables

> The AI computes the contributions from the insured salary grade and the published rates; it does **not** file. Contributions are based on the **insured-salary grade table** (not raw pay) and split between employee, employer and government in statutory proportions. Verify the current grade table and rates (labor-insurance rate, NHI rate, the 6% pension) before relying on the figures.

---

## When this applies

- A Taiwan employer computing monthly labor insurance, labor pension and NHI contributions for insured employees.
- Use it to map each employee's pay to the insured-salary grade and compute the three programs' shares.
- Not for withholding tax (see `payroll/skills/build-withholding-tax-statement.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON payroll register. Identify the month and the employer's insured unit numbers.
2. **Grade the salary.** Map each employee's monthly pay to the **insured-salary grade** (the next grade ≥ actual pay, capped at the ceiling).
3. **Compute labor insurance** — graded salary × LI rate, split employee 20% / employer 70% / government 10% (ordinary-risk proportions).
4. **Compute labor pension** — graded salary × 6%, paid by the employer (plus any voluntary employee 6%).
5. **Compute NHI** — graded salary × NHI rate, split employee 30% / employer 60% / government 10%; the employee share × (1 + the employee's dependants, max 3), the employer and government shares × (1 + the NHIA's published average number of dependants).
6. **Emit** the per-employee dataset and the unit totals.
7. **Validate** with the checklist.

---

## Source → contribution field map

| From the source | → Field |
|---|---|
| Employer insured-unit number | `employer.unitNo` |
| Month | `period` (`YYYY-MM`) |
| Employee ID | `employees[].id` |
| Monthly pay | `employees[].pay` |
| — computed — | `employees[].gradedSalary` |
| — computed — | `laborInsurance`, `laborPension`, `nhi` (each with shares) |

---

## Worked example (end-to-end)

### Input — payroll register (CSV)

```
id,pay,dependants
A123456789,48000,1
B987654321,30000,0
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "unitNo": "L123456789" },
  "period": "2026-03",
  "rates": { "laborInsurance": 0.12, "nhi": 0.0517, "nhiAvgDependants": 0.56, "pension": 0.06 },
  "employees": [
    {
      "id": "A123456789",
      "pay": 48000.00,
      "gradedSalary": 48200.00,
      "laborInsurance": { "total": 5784.00, "employee": 1156.80, "employer": 4048.80, "government": 578.40 },
      "laborPension": { "employer": 2892.00 },
      "nhi": { "total": 4216.36, "employee": 1495.16, "employer": 2332.46, "government": 388.74 }
    }
  ],
  "totals": { "note": "summed across all employees per program" }
}
```

### Output — labor/health insurance dataset

The intermediate is the contribution payload, keyed into (or uploaded to) the Bureau of Labor Insurance and NHI systems. Each employee carries the three programs' shares.

*Normalisation notes:* pay 48,000 maps to graded salary **48,200** (next grade); LI = 48,200 × 12% split 20/70/10; pension = 48,200 × 6% (employer); NHI employee = 48,200 × 5.17% × 30% × (1 + 1 dependant); employer = 48,200 × 5.17% × 60% × (1 + 0.56) and government = 48,200 × 5.17% × 10% × (1 + 0.56), where 0.56 is an illustrative average number of dependants (use the NHIA's current published figure). Confirm exact rates/grades.

---

## Document structure

```
Insurance contribution
├── employer (unitNo)
├── period (YYYY-MM)
├── rates { laborInsurance, nhi, nhiAvgDependants, pension }
├── employees[]
│   ├── id, pay, gradedSalary
│   ├── laborInsurance { total, employee, employer, government }
│   ├── laborPension { employer (+ voluntary employee) }
│   └── nhi { total, employee, employer, government }
└── totals
```

---

## Code tables

### Contribution split (ordinary risk)

| Program | Employee | Employer | Government |
|---|---|---|---|
| Labor insurance | 20% | 70% | 10% |
| NHI | 30% | 60% | 10% |
| Labor pension (6%) | — (voluntary +6%) | 100% | — |

---

## Calculation rules

- **Graded salary** = the insured-salary grade ≥ actual pay (capped at the program ceiling).
- **Labor insurance** = graded salary × LI rate, split 20/70/10.
- **Labor pension** = graded salary × 6% (employer); optional employee voluntary 6%.
- **NHI** = graded salary × NHI rate × share (30/60/10): the employee share × (1 + number of dependants, capped at 3); the employer and government shares × (1 + the NHIA's published average number of dependants), not the employee's actual dependants.
- Recompute every share from the grade table and current rates; never copy a printed contribution.

---

## Validation checklist

- [ ] Month and employer insured-unit numbers present
- [ ] Each employee's pay mapped to the correct insured-salary grade (and ceiling)
- [ ] Labor insurance split 20/70/10 at the current rate
- [ ] Labor pension 6% (employer) computed; voluntary employee 6% where elected
- [ ] NHI split 30/60/10; employee share × (1 + actual dependants, max 3), employer/government shares × (1 + published average dependants)
- [ ] Unit totals reconcile to per-employee figures; filed with BLI and NHIA

*Last updated: 2026-09-27 — verify the insured-salary grade table, labor-insurance and NHI rates and the contribution splits against the Bureau of Labor Insurance and NHI Administration before filing.*
