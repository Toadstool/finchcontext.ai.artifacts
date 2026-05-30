# Build a PAYE Starter Checklist and Derive the Starter Declaration

## Skill: Convert a new employee's answers into the starter statement (A/B/C) and the correct opening tax code

**Region:** United Kingdom
**Category:** PAYE — New starters (payroll / tax)
**Does:** Takes a new employee's circumstances (and any P45) and produces the HMRC Starter Checklist statement A/B/C plus the starting tax code and basis (cumulative vs week1/month1), ready to seed the first Full Payment Submission (FPS).
**API/Authority/Standard:** HMRC — Starter Checklist (replaces form P46); feeds the `Starter/StartDec` and `TaxCode` items of the RTI FPS.

> Use this when a new employee has **no P45** (or a P45 from a previous tax year). The chosen statement directly sets the opening tax code and tax basis on the first FPS; picking the wrong one over- or under-deducts tax. This skill produces the starter declaration and code; the employee must still confirm their own statement truthfully.

---

## Input data required

| Input | Used for |
|---|---|
| Has a valid P45 from this tax year? | Use P45 code/figures instead of checklist |
| Is this their first job since 6 April? | Statement A test |
| Have they had another job since 6 April (no current P45)? | Statement B test |
| Received taxable JSA / ESA / Incapacity Benefit since 6 April? | Statement B test |
| Currently have another job or a pension? | Statement C test |
| Receiving a State / works / private pension? | Statement C test |
| Student loan / postgraduate loan plan type & status | Loan deduction flags on FPS |
| Full name, DOB, address, NINO, start date | Employee details on FPS |

---

## Answers → starter statement → tax code

| Employee situation | Statement | Opening tax code (2025–26) | Basis |
|---|---|---|---|
| First job since 6 April; no other income/benefits | **A** | `1257L` | Cumulative |
| Only job now, but had another job / taxable benefit since 6 April | **B** | `1257L` | Week 1 / Month 1 (non-cumulative) |
| Has another job or a pension as well | **C** | `BR` | Cumulative (basic rate on all of this income) |
| No checklist and no P45 provided | — | `0T` | Week 1 / Month 1 |

---

## Calculation / format rules

- **Statement A** → standard personal allowance code `1257L` on a **cumulative** basis (employee gets unused allowance from 6 April).
- **Statement B** → `1257L` on a **Week 1 / Month 1** basis (each pay period taxed in isolation; no back-allowance) until HMRC issues a code.
- **Statement C** → `BR` (basic rate, no personal allowance) because the allowance is assumed used against the other job/pension.
- If neither a checklist nor a P45 is provided, operate **`0T` on a Week 1/Month 1 basis** (not emergency `1257L`) — the safest default for the employer.
- A valid **P45 for the current tax year** supersedes the checklist: carry forward its tax code, previous pay and tax to date.
- The student/postgraduate loan answers set the `StudentLoanRecovery` / `PostgradLoanRecovery` flags and plan type on the FPS.
- The statement and code feed directly into the first FPS `Starter` block; the StartDate is the employee's first day.

---

## Worked example

A graduate starting their first job of the tax year on 1 May 2026, no benefits, with a Plan 2 student loan:

```text
Starter Checklist outcome
  Statement selected ......... A  (first job since 6 April, no other income)
  Opening tax code ........... 1257L
  Basis ...................... Cumulative
  Student loan ............... Plan 2  -> StudentLoanRecovery = yes, PlanType = 02
  Start date ................. 2026-05-01

Seeds the first FPS:
  <Starter><StartDate>2026-05-01</StartDate><StartDec>A</StartDec></Starter>
  <Pay><TaxCode>1257L</TaxCode> ... </Pay>
  <StudentLoanRecovery PlanType="02">...</StudentLoanRecovery>
```

---

## Validation checklist

- [ ] If a current-year P45 exists, its code and YTD figures are used instead of the checklist
- [ ] Exactly one of statements A / B / C selected from the employee's truthful answers
- [ ] Statement A → 1257L cumulative; B → 1257L W1/M1; C → BR
- [ ] No checklist and no P45 → 0T W1/M1 default
- [ ] Student / postgraduate loan plan type captured for FPS loan flags
- [ ] Statement, start date, and tax code flow into the first FPS `Starter` block
- [ ] Completed checklist retained by the employer (not sent to HMRC separately)

---

## Evidence of demand

- HMRC requires a Starter Checklist (which replaced form P46) for every new employee who cannot provide a P45, to set the correct tax code on first payment. (Source: GOV.UK — Tell HMRC about a new employee, https://www.gov.uk/new-employee/employee-information)
- The starter declaration the employee gives determines the tax code and basis the employer must operate, directly controlling PAYE deductions on the first payday reported via RTI. (Source: GOV.UK — PAYE Starter Checklist, https://www.gov.uk/government/publications/paye-starter-checklist)
- Every new hire in the UK without a current-year P45 triggers this process, so employers and payroll bureaux run it routinely for each onboarding. (Source: GOV.UK — Tell HMRC about a new employee: late P45 or starter checklist, https://www.gov.uk/new-employee/late-p45-or-starter-checklist)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
