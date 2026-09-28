# Build the Israeli Employer Payroll Report (Form 102)

## Skill: Convert payroll data into the Israeli monthly employer report (Form 102) and withholding

**Region:** Israel (ישראל)
**Category:** Payroll — monthly employer report Form 102 (טופס 102) for income-tax withholding & National Insurance (Bituach Leumi)
**Does:** Takes a monthly payroll register and produces the **Form 102** consolidated employer report — total wages, income tax withheld (*nikui mas hachnasa*), and **National Insurance + Health tax** (Bituach Leumi) employee and employer portions — plus the per-employee figures that feed the annual **Form 126** reconciliation.
**Standard:** Israel Tax Authority + National Insurance Institute monthly employer report (Form 102); income tax withheld per the tax brackets net of credit points; Bituach Leumi/health tax split into the reduced and full bands at the wage thresholds.

> Israeli payroll runs **two parallel deductions**: progressive **income tax** (reduced by the employee's **credit points / nekudot zikui**) and **Bituach Leumi + health tax**, which has a **reduced rate** up to ~60% of the average wage and a **full rate** above it (to a ceiling). **Form 102** is the monthly summary filed with both authorities; the annual **Form 126** reconciles per employee. Filed and paid by the **15th** of the following month. Amounts are in **ILS (₪)**.

---

## When this applies

- An Israeli employer (a *menakeh* — withholder) files **Form 102 monthly** to the Tax Authority and the National Insurance Institute, with payment by the **15th**.
- The annual **Form 126** lists every employee's cumulative wage, tax and contributions for reconciliation.
- Bituach Leumi applies to employees up to the contribution ceiling, split reduced/full at the threshold.
- Excluded: payments to independent contractors (handled under their own withholding); fully exempt allowances.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee teudat zehut, gross salary, credit points, pension/keren hishtalmut, residency). OCR scanned registers first.
2. **Compute income tax** — apply the monthly brackets to taxable salary, then subtract the value of the employee's credit points; account for approved pension/insurance credits.
3. **Compute Bituach Leumi + health tax** — split the wage into the **reduced band** (up to the threshold) and **full band** (above, to the ceiling); apply the employee and employer rates to each band.
4. **Net the pay** = gross − income tax − employee NI/health − pension employee share.
5. **Aggregate Form 102** — total wages, total income tax withheld, total NI (employee + employer).
6. **Record per-employee detail** for the Form 126 reconciliation.
7. **Validate.** Run the checklist; confirm the bands and credit-point values.

---

## Source → Form 102 field map

| From the source | → Field | Meaning |
|---|---|---|
| Employer tax/NI file number | `WithholderId` | תיק ניכויים |
| Number of employees | `EmployeeCount` | מספר עובדים |
| Total wages | `TotalWages` | סך המשכורות |
| Income tax withheld | `IncomeTaxWithheld` | ניכוי מס הכנסה |
| NI + health (employee) | `NIEmployee` | ביטוח לאומי ובריאות (עובד) |
| NI + health (employer) | `NIEmployer` | ביטוח לאומי (מעסיק) |
| Total remittance | `TotalDue` | סך לתשלום |

---

## Code tables

### Bituach Leumi + health bands (verify current rates/thresholds)

| Band | Wage range | Employee | Employer |
|---|---|---|---|
| Reduced | Up to ~60% of average wage | Lower rate | Lower rate |
| Full | Above the threshold to the ceiling | Higher rate | Higher rate |

### Income tax

| Component | Basis |
|---|---|
| Brackets | Progressive on monthly taxable salary |
| Credit points (nekudot zikui) | Reduce tax by the per-point value |
| Pension/insurance credits | s.45A / s.47 relief |

---

## Calculation rules

- **Income tax** = (Σ bracket portions on taxable salary) − (credit points × point value) − pension/insurance credits; not below zero.
- **Bituach Leumi + health** = (reduced-band wage × reduced rate) + (full-band wage × full rate), capped at the contribution ceiling, computed separately for employee and employer.
- **Net pay** = gross − income tax − employee NI/health − employee pension/keren hishtalmut.
- **Form 102 remittance** = total income tax withheld + total NI (employee + employer).
- Per-employee figures must aggregate to Form 102 and tie to the annual Form 126; never copy a printed figure — recompute per employee.

---

## Worked example (end-to-end)

**Osek LADugma Ltd.**, withholding file **931234567**, one employee **teudat zehut 012345674**, monthly gross **ILS 18,000**, 2.25 credit points (illustrative):

| Item | ILS |
|---|---|
| Gross salary | 18,000 |
| Income tax (after credit points) | 2,600 |
| Employee NI + health | 1,300 |
| Net pay | 14,100 |
| Employer NI | 1,000 |

Form 102 remittance = 2,600 + 1,300 + 1,000 = **₪4,900**.

```json
{
  "withholderId": "931234567",
  "period": "2026-03",
  "currency": "ILS",
  "summary": {
    "employeeCount": 1,
    "totalWages": 18000,
    "incomeTaxWithheld": 2600,
    "niEmployee": 1300,
    "niEmployer": 1000,
    "totalDue": 4900
  },
  "employees": [
    { "id": "012345674", "wage": 18000, "incomeTax": 2600, "niEmployee": 1300, "net": 14100 }
  ]
}
```

Normalisations shown: income tax reduced by credit points; NI/health split across the reduced/full bands; net = gross − income tax − employee NI; Form 102 due = tax + employee NI + employer NI. Figures are illustrative — confirm the current brackets, point value and NI bands.

---

## Validation checklist

- [ ] Each employee has a valid teudat zehut; nothing invented
- [ ] Income tax computed on the brackets then reduced by credit points and approved pension/insurance credits (not below zero)
- [ ] Bituach Leumi + health split correctly across the reduced and full bands, capped at the ceiling, for employee and employer
- [ ] Net pay = gross − income tax − employee NI/health − employee pension
- [ ] Form 102 remittance = total income tax + total NI (employee + employer)
- [ ] Per-employee figures aggregate to Form 102 and reconcile to the annual Form 126
- [ ] Filed and paid by the 15th of the following month

---

*Last updated: 2026-09-27 — verify the current Israeli income-tax brackets, credit-point value, Bituach Leumi/health rates, bands and ceiling, and the Form 102/126 requirements against the active Israel Tax Authority / National Insurance Institute specification before use.*
