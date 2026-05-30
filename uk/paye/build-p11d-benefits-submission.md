# Build P11D and P11D(b) Benefits-in-Kind Returns for HMRC

## Skill: Convert expenses-and-benefits data into the electronic P11D / P11D(b) submission

**Region:** United Kingdom
**Category:** PAYE — Benefits in kind (tax)
**Does:** Takes each employee's taxable benefits and expenses (company car, fuel, medical insurance, loans, etc.) and produces the per-employee P11D figures plus the employer-level P11D(b) Class 1A NIC declaration, for electronic submission via HMRC's PAYE Online / approved software.
**API/Authority/Standard:** HMRC — P11D and P11D(b) (Expenses and Benefits), mandatory online filing via PAYE Online or recognised software.

> Since April 2023 P11D and P11D(b) **must be filed online** — paper is rejected. The deadline is **6 July** after the tax year. Class 1A NIC must be paid by **22 July** (electronic). This skill builds the benefit figures and the Class 1A computation; it does not handle the Government Gateway login or, separately, payrolled benefits (which are reported through RTI instead).

---

## Input data required

| Input | P11D field / box |
|---|---|
| Employer PAYE reference | scheme identifier |
| Employee name + NINO + works number | header |
| Private medical / dental insurance cost | Section I |
| Company car: list price, CO₂, fuel type, dates available | Section F |
| Car fuel benefit (employer-provided private fuel) | Section F |
| Beneficial (interest-free / low-interest) loans | Section H |
| Living accommodation | Section D |
| Assets transferred / placed at disposal | Sections A / L |
| Vouchers and credit cards | Section C |
| Other items (subscriptions, relocation over limit, etc.) | Section M / N |
| Total benefits across all employees | P11D(b) Class 1A base |

---

## Benefit data → P11D / P11D(b) mapping

| Benefit | P11D section | Calculation rule |
|---|---|---|
| Company car | F | Appropriate-percentage (from CO₂/fuel) × list price, time-apportioned, less capital contributions |
| Car fuel | F | Appropriate-percentage × fixed fuel multiplier for the year |
| Private medical insurance | I | Cost to employer (premium attributable to employee) |
| Beneficial loan | H | Average/precise method using HMRC official rate of interest |
| Living accommodation | D | (Annual value + extra charge on cost over £75,000) less employee contributions |
| Vouchers / credit cards | C | Cost to employer |
| Class 1A NIC (employer) | P11D(b) | **15% × total benefits liable to Class 1A** for 2025–26 |

---

## Calculation / format rules

- Each cash-equivalent value is reported in **whole pounds** per benefit per employee.
- **Class 1A NIC** on the P11D(b) = **15%** (2025–26 rate) of the aggregate of all benefits liable to Class 1A across the workforce.
- Company-car benefit = list price (including accessories, less capital contributions up to £5,000) × the CO₂-based **appropriate percentage**, **time-apportioned** for days available, less any private-use payments by the employee.
- Benefits already **payrolled** (taxed through RTI in real time) are excluded from the P11D but their Class 1A is still declared on the P11D(b).
- The P11D(b) is a single employer declaration; file a "nil" P11D(b) only if HMRC has issued a notice and nothing is due.
- Deadlines: P11D & P11D(b) by **6 July**; Class 1A NIC paid by **22 July** (electronic) / **19 July** (post).

---

## Worked example

One director with a £1,200 private medical policy and a company car (£35,000 list price, 30% appropriate percentage), available all year, no private-use payments:

```text
P11D — Jane Okafor (NINO QQ123456C)
  Section I  Private medical insurance ................. £1,200
  Section F  Car benefit  £35,000 × 30% ............... £10,500
  Total cash equivalents liable to Class 1A ........... £11,700

P11D(b) — Employer declaration (PAYE ref 123/A246)
  Total benefits liable to Class 1A ................... £11,700
  Class 1A NIC due = £11,700 × 15% .................... £1,755.00
```

Electronic submission (one P11D per employee + one P11D(b)) is filed through HMRC PAYE Online or recognised software by 6 July; the £1,755.00 Class 1A is paid by 22 July.

---

## Validation checklist

- [ ] Each P11D filed online (paper is rejected since April 2023)
- [ ] Car benefit uses the correct CO₂-based appropriate percentage and is time-apportioned
- [ ] Capital contributions (max £5,000) and private-use payments deducted from car benefit
- [ ] Payrolled benefits excluded from P11D but their Class 1A still on the P11D(b)
- [ ] Class 1A NIC = 15% × total Class-1A-liable benefits (2025–26 rate)
- [ ] P11D & P11D(b) submitted by 6 July; Class 1A paid by 22 July electronically
- [ ] Employee given a copy of their benefits information

---

## Evidence of demand

- P11D and P11D(b) must be filed by 6 July following the tax year and can no longer be filed on paper — online filing via PAYE Online or payroll software is mandatory. (Source: GOV.UK — Expenses and benefits for employers: submit your end-of-year report, https://www.gov.uk/employer-reporting-expenses-benefits/submit-your-report)
- Class 1A National Insurance on benefits in kind is charged at 15% for 2025–26 and is payable by 22 July, making the P11D(b) computation a yearly statutory obligation for employers providing benefits. (Source: GOV.UK — Rates and thresholds for employers 2025 to 2026, https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026)
- Late P11D(b) filing attracts automatic penalties of £100 per 50 employees for each month (or part month) the return is late. (Source: GOV.UK — Expenses and benefits: penalties, https://www.gov.uk/employer-reporting-expenses-benefits/submit-your-report)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
