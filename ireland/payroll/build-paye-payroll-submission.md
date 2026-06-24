# Build the Irish PAYE Payroll Submission (PSR)

## Skill: Convert payroll data into an Irish Payroll Submission Request (PSR) for ROS PAYE Modernisation

**Region:** Ireland (Éire)
**Category:** Payroll — PAYE Real-Time Reporting (Payroll Submission Request) via Revenue Online Service (ROS)
**Does:** Takes a payroll run and produces the **Payroll Submission Request (PSR)** — per-employee line items with PPSN, gross pay, and the PAYE, **USC**, **PRSI** and LPT deductions calculated against each employee's **Revenue Payroll Notification (RPN)** — ready to transmit to Revenue on or before each pay date.
**Standard:** Revenue PAYE Modernisation real-time reporting; PSR submitted via ROS; deductions per the employee's RPN (tax credits, standard-rate cut-off, USC rates).

> Under **PAYE Modernisation**, payroll is reported in **real time** — a PSR is sent **on or before** every pay date, not monthly. Each employee's PAYE/USC is computed against their **RPN** (which carries tax credits and the standard-rate cut-off); PRSI is by **class** (mostly A1) and contribution week. Revenue returns a response per submission and produces a **monthly statement** that becomes the return unless corrected. Amounts are in **EUR** to the cent.

---

## When this applies

- An Irish employer runs payroll and must file a **PSR on or before** each payment to employees (weekly, fortnightly or monthly).
- The monthly statement (P30-equivalent) is due for payment by the **14th** (ROS extended to the 23rd) of the following month.
- Each employee's deductions follow their **RPN**; new employees without an RPN are taxed on the emergency basis.
- Excluded: genuinely self-employed contractors (no PAYE); benefits with separate reporting rules (enhanced reporting requirements) are handled alongside but distinctly.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee PPSN, employment ID, gross pay, pay date, RPN values, PRSI class). OCR scanned registers first.
2. **Retrieve/parse the RPN** per employee — tax credits, yearly/period standard-rate cut-off, USC rates and any USC exemption.
3. **Compute PAYE** — apply 20% up to the cut-off and 40% above, then subtract tax credits (cumulative basis unless week-1/emergency).
4. **Compute USC** — apply the USC bands to USC-able pay (exempt if below the annual threshold).
5. **Compute PRSI** — employee and employer PRSI by class (e.g. A1) on reckonable pay for the insurable week(s).
6. **Apply LPT** deduction at source if instructed on the RPN.
7. **Assemble the PSR** — one line per employee per payment with all the above; total the liability.
8. **Validate.** Run the checklist; confirm the totals feed the monthly statement.

---

## Source → PSR line map

| From the source | → PSR field | Meaning |
|---|---|---|
| Employee PPSN | `employeePPSN` | Personal Public Service Number |
| Employment ID | `employmentID` | Distinguishes concurrent employments |
| Pay date | `payDate` | On/before reporting date |
| Gross pay | `grossPay` | Pay for the period |
| PAYE deducted | `incomeTaxPaid` | Computed against the RPN |
| USC deducted | `uscPaid` | Universal Social Charge |
| Employee PRSI | `employeePRSI` | By class |
| Employer PRSI | `employerPRSI` | By class |
| LPT deducted | `lptDeducted` | Local Property Tax at source |
| PRSI class & weeks | `prsiClass`, `insurableWeeks` | Contribution detail |

---

## Code tables

### PAYE / USC (verify current bands)

| Component | Basis |
|---|---|
| PAYE 20% | Pay up to the standard-rate cut-off (from RPN) |
| PAYE 40% | Pay above the cut-off |
| Tax credits | Subtracted from gross tax (RPN) |
| USC | Banded rates on USC-able pay; exempt below the annual threshold |

### Common PRSI classes

| Class | Who |
|---|---|
| A1 | Most private-sector employees |
| J | Low earners / certain over-66 |
| S | Self-employed / proprietary directors |

---

## Calculation rules

- **PAYE** = (pay up to cut-off × 20%) + (pay above cut-off × 40%) − tax credits, on a cumulative basis unless the RPN says week-1/month-1 or emergency.
- **USC** = Σ (band amount × band rate) on USC-able pay; full exemption if annual pay is below the USC threshold.
- **PRSI** = reckonable pay × the class rate (employee and employer), with the relevant weekly allowance/credit where applicable.
- **Net pay** = gross − PAYE − USC − employee PRSI − LPT.
- Submit **on or before** the pay date; the monthly statement = Σ PAYE + USC + PRSI (employee + employer) + LPT; never copy a printed figure — recompute per employee.

---

## Worked example (end-to-end)

**Sample Trading Ltd**, employee **PPSN 1234567T**, monthly gross **€5,000**, class A1, cumulative basis (illustrative RPN):

| Item | EUR |
|---|---|
| Gross pay | 5,000.00 |
| PAYE (after credits) | 900.00 |
| USC | 180.00 |
| Employee PRSI (A1) | 200.00 |
| Net pay | 3,720.00 |
| Employer PRSI (A1) | 565.00 |

Monthly statement liability ≈ 900 + 180 + 200 + 565 = **€1,845**.

```json
{
  "employerRegNumber": "1234567T",
  "payDate": "2026-03-25",
  "currency": "EUR",
  "lines": [
    {
      "employeePPSN": "1234567T",
      "employmentID": "1",
      "grossPay": 5000.00,
      "incomeTaxPaid": 900.00,
      "uscPaid": 180.00,
      "employeePRSI": 200.00,
      "employerPRSI": 565.00,
      "prsiClass": "A1",
      "netPay": 3720.00
    }
  ],
  "statementLiability": 1845.00
}
```

Normalisations shown: PAYE computed against the RPN (20/40 split less credits); USC banded; PRSI by class A1; net = gross − PAYE − USC − employee PRSI. Figures are illustrative — confirm the current bands and the employee's RPN.

---

## Validation checklist

- [ ] A PSR line exists per employee per payment with a valid PPSN and employment ID; nothing invented
- [ ] PAYE computed against the employee's RPN (cut-off + credits; week-1/emergency where flagged)
- [ ] USC banded correctly; exemption applied below the annual threshold
- [ ] PRSI charged by the correct class (employee and employer) for the insurable week(s)
- [ ] LPT deducted at source where the RPN instructs
- [ ] Net = gross − PAYE − USC − employee PRSI − LPT; amounts in EUR to the cent
- [ ] PSR submitted on or before the pay date; totals reconcile to the monthly statement (paid by the 23rd via ROS)

---

*Last updated: 2026-06-24 — verify the current Revenue PAYE Modernisation PSR schema, PAYE/USC bands, PRSI classes and rates, and RPN handling against the active Revenue (ROS) specification before use.*
