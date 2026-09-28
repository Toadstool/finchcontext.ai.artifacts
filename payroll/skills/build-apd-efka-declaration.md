# Build the APD Social Security Declaration (ΑΠΔ, e-EFKA)

## Skill: Convert monthly payroll into the e-EFKA Analytical Periodic Declaration (ΑΠΔ) file

**Region:** Greece (Ελλάδα)
**Category:** Payroll — ΑΠΔ (Αναλυτική Περιοδική Δήλωση), e-EFKA employer portal
**Does:** Takes the month's payroll register and produces the **APD** submission — one record per employee/employment with AMKA, insurance days, gross earnings, coverage-package code (ΚΠΚ) and the computed employee/employer contributions — as the upload file/dataset for the e-EFKA employer portal.
**Schema version:** ΑΠΔ record layout per the current e-EFKA/ΟΣΥΚ technical specification (κωδικοί πακέτων κάλυψης republished periodically)

> The APD is the Greek employer's **monthly social-insurance return**: every insured person, every pay element, priced through a **coverage package (ΚΠΚ)** whose rates e-EFKA publishes. Rates and packages change (contribution reductions, ceilings) — always price against the current ΚΠΚ table, and cap monthly insurable earnings at the current ceiling. Deadline: submission by the **last working day of the following month**, payment by the same window (confirm the current calendar). The APD's gross-earnings totals must reconcile to the payroll and to the wage data behind the year's income-tax withholdings.

---

## When this applies

- Every Greek employer, monthly, for all salaried staff (common enterprises ΑΠΔ; construction projects use the separate οικοδομοτεχνικά flow).
- Corrections go through amending/supplementary APDs (types differ — normal `01`, supplementary `04` …) keyed to the original period.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register export (CSV/JSON): employee, AMKA, IKA/EFKA registry number (AM), specialty code, days worked, gross pay by pay element (regular, overtime, bonus), and the employment's coverage package.
2. **Extract employer data:** ΑΜΕ (employer registry number), ΑΦΜ (tax number), name, branch code, period (month/year), declaration type.
3. **Extract per employee/employment row:** AMKA (11 digits), surname/name, AM, specialty (κωδικός ειδικότητας), **ΚΠΚ**, insurance days (max 25 for full months under the standard scheme), pay-element type code (τύπος αποδοχών: `01` regular, `02`? per current table — verify), gross earnings.
4. **Normalize:** amounts 2-decimal euro; AMKA/ΑΜΕ/ΑΦΜ digit patterns validated; days integer 0–31 per the scheme's counting rules.
5. **Compute contributions per row:** insurable earnings = min(gross, monthly ceiling); employee share = earnings × employee rate(ΚΠΚ); employer share = earnings × employer rate(ΚΠΚ); total = sum. Take the rates from the current ΚΠΚ table — do not hard-code.
6. **Total the declaration:** Σ gross, Σ employee, Σ employer, Σ total contributions; reconcile Σ gross to the payroll register's gross for insured elements.
7. **Emit the file/dataset** per *Document structure* and upload at the e-EFKA portal; pay the total by the deadline.

---

## Source → APD field map

| From the payroll register | → APD field |
|---|---|
| Employer registry number | `ΑΜΕ` (header) |
| Employer tax number | `ΑΦΜ` (header) |
| Period | `Μήνας/Έτος` + declaration type |
| Employee AMKA | per-row `ΑΜΚΑ` |
| Employee EFKA number | `ΑΜ ασφαλισμένου` |
| Surname / name / father's name | name fields |
| Specialty code | `Κωδ. ειδικότητας` |
| Coverage package | `ΚΠΚ` |
| Pay-element type | `Τύπος αποδοχών` |
| Days insured | `Ημέρες ασφάλισης` |
| Gross earnings (element) | `Αποδοχές` |
| (computed) employee / employer / total contributions | `Εισφορές ασφαλισμένου / εργοδότη / συνολικές` |

---

## Worked example (end-to-end)

### Input — payroll register (CSV; May 2026)

```csv
amka,surname,name,am,specialty,kpk,days,pay_type,gross
01018012345,PAPADOPOULOU,ELENI,1234567,411000,101,25,regular,1850.00
02037598765,GEORGIOU,NIKOS,7654321,411000,101,25,regular,2400.00
02037598765,GEORGIOU,NIKOS,7654321,411000,101,0,overtime,180.00
```

Illustrative ΚΠΚ 101 rates: employee 13.87%, employer 22.29% (use the current published rates).

### After extraction + normalization (intermediate)

```json
{
  "employer": {"ame": "1234567890", "afm": "099887768", "name": "DEIGMA EPE",
               "period": {"month": 5, "year": 2026}, "type": "01"},
  "rows": [
    {"amka": "01018012345", "surname": "PAPADOPOULOU", "name": "ELENI",
     "am": "1234567", "specialty": "411000", "kpk": "101", "days": 25,
     "payType": "regular", "gross": 1850.00,
     "employee": 256.60, "employer": 412.37, "total": 668.97},
    {"amka": "02037598765", "surname": "GEORGIOU", "name": "NIKOS",
     "am": "7654321", "specialty": "411000", "kpk": "101", "days": 25,
     "payType": "regular", "gross": 2400.00,
     "employee": 332.88, "employer": 534.96, "total": 867.84},
    {"amka": "02037598765", "surname": "GEORGIOU", "name": "NIKOS",
     "am": "7654321", "specialty": "411000", "kpk": "101", "days": 0,
     "payType": "overtime", "gross": 180.00,
     "employee": 24.97, "employer": 40.12, "total": 65.09}
  ],
  "totals": {"gross": 4430.00, "employee": 614.45, "employer": 987.45, "total": 1601.90}
}
```

### Output — APD upload (schematic of the record layout)

```
HEADER : ΑΠΔ τύπος 01 | ΑΜΕ 1234567890 | ΑΦΜ 099887768 | περίοδος 05/2026
ROW 1  : 01018012345 PAPADOPOULOU ELENI | ΑΜ 1234567 | ειδ. 411000 | ΚΠΚ 101
         τύπος αποδοχών 01 | ημέρες 25 | αποδοχές 1850,00
         εισφ. ασφ. 256,60 | εισφ. εργοδ. 412,37 | σύνολο 668,97
ROW 2  : 02037598765 GEORGIOU NIKOS | ΑΜ 7654321 | ειδ. 411000 | ΚΠΚ 101
         τύπος αποδοχών 01 | ημέρες 25 | αποδοχές 2400,00
         εισφ. ασφ. 332,88 | εισφ. εργοδ. 534,96 | σύνολο 867,84
ROW 3  : 02037598765 GEORGIOU NIKOS | ΑΜ 7654321 | ειδ. 411000 | ΚΠΚ 101
         τύπος αποδοχών (υπερωρίες) | ημέρες 0 | αποδοχές 180,00
         εισφ. ασφ. 24,97 | εισφ. εργοδ. 40,12 | σύνολο 65,09
TOTALS : αποδοχές 4.430,00 | ασφαλισμένου 614,45 | εργοδότη 987,45 | σύνολο 1.601,90
```

Note the shape: overtime is a **separate row** for the same person with its own pay-type code and zero additional days; contributions were recomputed per row (e.g. 1.850,00 × 13,87% = 256,60) and the totals from the rows — the portal recomputes and rejects mismatches. Field order/widths follow the current ΟΣΥΚ spec.

---

## Document structure

```
APD submission
├── Header    (ΑΜΕ, ΑΦΜ, employer name/branch, period, declaration type)
├── Rows      (one per employee × pay-element type)
│   ├── AMKA, ΑΜ, name fields, specialty
│   ├── ΚΠΚ + pay-type code + insurance days
│   └── gross earnings + employee/employer/total contributions
└── Totals    (gross + contributions — recomputed)
```

---

## Code tables

### Declaration types: `01` normal · `04` supplementary (συμπληρωματική) · amending types per the current list
### Pay-element types (τύπος αποδοχών, headline): regular pay · overtime · bonus/gifts (Δώρα) · vacation allowance — codes per the current table
### ΚΠΚ (coverage packages): `101` standard full coverage for salaried employees; special packages for minors, students, EKAS categories — rates per the published table
### Key caps: monthly insurable-earnings ceiling and the 25-day standard month — take current values from e-EFKA

---

## Calculation rules

- **Insurable earnings** = min(gross for the element, remaining monthly ceiling across elements).
- **Contributions** = insurable earnings × package rate (employee and employer separately), rounded to 2 decimals per row; totals = Σ rows.
- **Days**: full month = 25 under the standard scheme; hires/terminations pro-rated by actual employment days; extra pay elements add earnings, not days.
- Reconcile Σ gross to payroll and, annually, to the wage base behind income-tax withholding; December's APD plus Δώρα rows must complete the year.

---

## Validation checklist

- [ ] AMKA (11-digit), ΑΜΕ, ΑΦΜ patterns valid; every employee matched to an active employment
- [ ] ΚΠΚ and specialty codes from the current tables; rates fetched, not assumed
- [ ] Days per row follow the scheme's counting rules; ceiling applied across a person's rows
- [ ] Contributions recomputed per row; declaration totals equal Σ rows
- [ ] Gross total reconciles to the payroll register; differences explained
- [ ] Declaration type correct (normal vs supplementary/amending)
- [ ] Uploaded and paid by the last working day of the following month

---

*Last updated: 2026-09-27 — verify ΚΠΚ rates, the earnings ceiling, pay-type codes, and the submission calendar against the current e-EFKA publications.*
