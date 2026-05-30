# Build ACA Form 1095-C E-File (IRS AIR)

## Skill: Convert employee health-coverage data into a 1095-C and AIR transmission

**Region:** United States
**Category:** Health Insurance
**Does:** Takes an Applicable Large Employer's monthly offer-of-coverage data and maps it onto Form 1095-C (with the 1094-C transmittal), producing the Part II Line 14/15/16 code values and the records for an electronic filing through the IRS Affordable Care Act Information Returns (AIR) system.
**Authority:** IRS Forms 1094-C / 1095-C and AIR (Affordable Care Act Information Returns) system

> Form 1095-C documents whether an ALE met the employer shared-responsibility (mandate) requirements under IRC §§ 6055/6056. The Line 14 (offer), Line 15 (employee cost), and Line 16 (safe harbor) codes drive any §4980H penalty assessment. AIR transmission is XML built to the IRS schema and requires a TCC and ATS testing. Confirm code series and the affordability percentage against the current-year instructions.

---

## Who must file

- An employer is an **Applicable Large Employer (ALE)** for a year if it averaged **50 or more** full-time + full-time-equivalent employees in the prior year. An ALE must furnish a 1095-C to every employee who was full-time in any month.
- A filer with **10 or more** total information returns (aggregated) must e-file via AIR; this captures essentially all ALEs.

---

## Input data required (per employee, per month)

| Input | 1095-C field |
|---|---|
| Employee name, SSN, address | Part I |
| Employer (ALE member) name, EIN, address | Part I |
| Offer-of-coverage code (each month / all 12) | Line 14 (Code Series 1) |
| Employee required contribution for lowest-cost self-only MEC | Line 15 |
| Safe harbor / relief code (each month / all 12) | Line 16 (Code Series 2) |
| ZIP code used for affordability (1L–1U codes) | Line 17 |
| Covered individuals (if self-insured) | Part III |

---

## Code mapping

| Line | Purpose | Common values |
|---|---|---|
| 14 | Type of coverage offered | 1A (qualifying offer), 1E (MEC to employee+spouse+dependents, MV), 1H (no offer), 1L–1U (individual-coverage HRA offers) |
| 15 | Employee share of lowest-cost self-only premium | dollars-and-cents; required only when Line 14 is 1B–1E, 1J–1U |
| 16 | Section 4980H safe harbor / relief | 2A (not employed), 2C (enrolled), 2F (W-2 affordability), 2G (FPL safe harbor), 2H (rate-of-pay safe harbor) |
| 17 | Applicable ZIP code | required for individual-coverage HRA codes (1L–1U) |

Use the **"All 12 Months"** column when the same code applies every month; otherwise complete each monthly box.

---

## Rules

- Line 15 is the **employee's monthly cost for the lowest-cost self-only minimum-value plan offered** — not what the employee actually elected; enter `0.00` if the plan is free to the employee.
- Affordability is tested against the annually indexed percentage of household income; choose the safe harbor (W-2 / rate-of-pay / FPL) that supports a 2-series code on Line 16.
- The 1094-C transmittal reports ALE-member totals, full-time counts, and whether minimum essential coverage was offered for the year (Part III).
- AIR records are XML to the IRS schema; each submission carries a Unique Transmission Identifier (UTID) and returns an acknowledgment (Accepted / Accepted with Errors / Rejected).

---

## Worked example — Part II for a full-year full-time employee enrolled in an affordable MV plan

```
Form 1095-C, Part II
  Line 14 (All 12 Months): 1E      (MEC providing MV to employee, spouse, dependents)
  Line 15 (All 12 Months): 135.00  (lowest-cost self-only monthly cost)
  Line 16 (All 12 Months): 2C      (employee enrolled in coverage offered)
  Line 17 (All 12 Months): (blank — not an ICHRA code)
```

Bundle all 1095-C records under one 1094-C and transmit the XML through AIR with a valid TCC.

---

## Validation checklist

- [ ] ALE status confirmed (50+ FT/FTE prior year); 1095-C furnished to each full-time employee
- [ ] Line 14 has a valid Code Series 1 value for each month or "All 12 Months"
- [ ] Line 15 populated only when Line 14 requires it; entered as the lowest-cost self-only amount
- [ ] Line 16 carries a defensible 2-series safe harbor where applicable
- [ ] Line 17 ZIP present for ICHRA codes 1L–1U
- [ ] Part III completed only for self-insured plans
- [ ] One 1094-C transmittal with accurate FT counts and aggregated-group flags
- [ ] AIR TCC obtained, schema-valid XML, ATS testing passed; acknowledgment retained
- [ ] Furnished to employees by the furnishing deadline (early March) and e-filed by March 31

---

## Evidence of demand

- Any ALE (50+ full-time-equivalent employees) must furnish and file Forms 1095-C every year, and the alternative-furnishing relief still requires the IRS filing, keeping this an annual mandate for large employers. (Source: IRS / ACA reporting guidance summarized at ACAwise, https://www.acawise.com/aca-form-1095-c-and-b-reporting-deadline/)
- Employers with 10+ information returns must e-file through AIR; paper filing is not available at scale, so XML preparation is effectively required. (Source: BoomTax ACA e-file guidance, https://boomtax.com/aca-forms/file-1095-c-online)
- The 2025 tax-year furnishing deadline is early March 2026 and the electronic-filing deadline is March 31, 2026, with §4980H penalties tied to the Line 14/16 codes for non-compliant offers. (Source: Venable LLP, Fast-Approaching Deadlines for ACA Reporting, https://www.venable.com/insights/publications/2026/01/fast-approaching-deadlines-for-aca-reporting)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
