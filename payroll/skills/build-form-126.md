# Build the Form 126 Annual Payroll Withholding Reconciliation

## Skill: Convert a year's payroll into the Israeli Form 126 dataset

**Region:** Israel
**Category:** Payroll — Form 126 (טופס 126, annual employer withholding reconciliation)
**Does:** Takes a year's payroll and produces the **Form 126** dataset — per-employee gross pay, taxable income, income-tax withheld, National Insurance (Bituach Leumi) and health-tax deductions — reconciling the year's withholding to the monthly **Form 102** filings, ready to submit to the Israel Tax Authority.
**Standard:** Israel Tax Authority Form 126 (annual report of employee wages and withholding)

> The AI assembles the reconciliation from your payroll data; it does **not** file. Form 126 is filed **annually** (and at half-year) through the ITA's electronic upload in the prescribed structured-text layout. The sum of withholding across employees must equal the year's monthly Form 102 payments; a mismatch must be explained before filing.

---

## When this applies

- An Israeli employer reconciling the year's payroll withholding for all employees.
- Use it to build the per-employee annual lines and reconcile them to the Form 102 monthly remittances.
- Not for the monthly Form 102 (see `payroll/skills/build-form-102-employer-report.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON annual payroll register. Identify the tax year and the employer's withholding file number (תיק ניכויים).
2. **Aggregate per employee** — gross pay, taxable income, income tax withheld, National Insurance employee/employer, and health tax.
3. **Aggregate employer totals** by month for the Form 102 reconciliation.
4. **Reconcile** the annual withholding total to the sum of the 12 monthly Form 102 filings.
5. **Emit** the per-employee records and the reconciliation.
6. **Validate** with the checklist.

---

## Source → Form 126 field map

| From the source | → Form 126 field |
|---|---|
| Withholding file number | `employer.fileNumber` |
| Tax year | `year` |
| Employee ID (Teudat Zehut) | `employees[].id` |
| Gross pay | `employees[].gross` |
| Taxable income | `employees[].taxable` |
| Income tax withheld | `employees[].incomeTax` |
| National Insurance (employee) | `employees[].niEmployee` |
| Health tax | `employees[].healthTax` |
| — computed — | annual totals, Form 102 reconciliation |

---

## Worked example (end-to-end)

### Input — annual payroll register (CSV)

```
id,gross,taxable,income_tax,ni_employee,health_tax
012345678,240000,228000,42000,9600,7200
087654321,180000,171000,21000,7200,5400
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "fileNumber": "934567890" },
  "year": 2025,
  "employees": [
    { "id": "012345678", "gross": 240000.00, "taxable": 228000.00, "incomeTax": 42000.00, "niEmployee": 9600.00, "healthTax": 7200.00 },
    { "id": "087654321", "gross": 180000.00, "taxable": 171000.00, "incomeTax": 21000.00, "niEmployee": 7200.00, "healthTax": 5400.00 }
  ],
  "totals": { "gross": 420000.00, "incomeTax": 63000.00, "niEmployee": 16800.00, "healthTax": 12600.00 },
  "reconciliation": { "form102_income_tax_year": 63000.00, "matches": true }
}
```

### Output — Form 126 dataset

The intermediate is the Form 126 payload, exported in the ITA's structured-text layout and uploaded through the ITA system. Each employee is one record; the totals must tie to the year's Form 102 remittances.

*Normalisation notes:* totals are recomputed by summing employee lines; the annual income-tax total (63,000) must equal the sum of the monthly Form 102 income-tax remittances; identifiers are 9-digit Teudat Zehut.

---

## Document structure

```
Form 126
├── employer (fileNumber)
├── year
├── employees[]
│   ├── id (Teudat Zehut)
│   ├── gross / taxable
│   └── incomeTax / niEmployee / healthTax
├── totals
└── reconciliation (to Form 102)
```

---

## Code tables

### Withholding components

| Component | Meaning |
|---|---|
| `incomeTax` | Income tax withheld (מס הכנסה) |
| `niEmployee` | National Insurance — employee share (ביטוח לאומי) |
| `healthTax` | Health tax (מס בריאות) |

---

## Calculation rules

- **Employer totals** = sum of the per-employee components.
- **Reconciliation:** annual income-tax withheld must equal the sum of the 12 monthly Form 102 income-tax remittances; National Insurance and health tax reconcile likewise.
- Recompute every total from employee lines; flag and explain any variance to Form 102.

---

## Validation checklist

- [ ] Withholding file number and tax year present
- [ ] Each employee aggregated (gross, taxable, income tax, NI, health tax)
- [ ] Employer totals recomputed from employee lines
- [ ] Annual withholding reconciles to the year's Form 102 filings (variance explained)
- [ ] Employee IDs are valid 9-digit Teudat Zehut
- [ ] File built in the prescribed layout and validated before ITA upload

*Last updated: 2026-06-26 — verify the Form 126 record layout, components and the Form 102 reconciliation against the Israel Tax Authority specification before filing.*
