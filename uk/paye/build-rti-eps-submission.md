# Build an RTI Employer Payment Summary (EPS) for HMRC

## Skill: Convert monthly statutory recovery / levy / allowance figures into the EPS GovTalk XML

**Region:** United Kingdom
**Category:** PAYE — Real Time Information (payroll / social security)
**Does:** Builds the `IRenvelope` GovTalk XML for an Employer Payment Summary (EPS) — used to reclaim statutory payments, declare the Apprenticeship Levy, claim Employment Allowance, report CIS deductions suffered, or send a "no payment due" / period-of-inactivity notice — submitted to HMRC by the 19th of the following tax month.
**API/Authority/Standard:** HMRC RTI — `EmployerPaymentSummary` GovTalk message (PAYE RTI Data Items Guide 2025–26), HMRC Transaction Engine.

> The EPS reports employer-level adjustments that the FPS cannot. Recovery values are **cumulative year-to-date**. To reduce what you owe in a tax month, the EPS must reach HMRC by the **19th of the following tax month**. This skill builds the EPS body only — not GovTalk auth, IRmark, or endpoint routing.

---

## Input data required

| Input | XML element |
|---|---|
| Employer PAYE reference + Accounts Office reference | `EmpRefs/OfficeNo`, `PayeRef`, `AORef` |
| Tax month / related period | `RelatedTaxYear`, `EmployerSummary` period |
| Recovered SMP / SPP / SAP / ShPP / SPBP / SNCP YTD | `RecoverableAmountsYTD/*` |
| NIC compensation on statutory payments YTD | `NICsCompensationOn...YTD` |
| CIS deductions suffered YTD (companies only) | `CISDeductionsSuffered` |
| Apprenticeship Levy due YTD + annual allowance | `ApprenticeshipLevy/LevyDueYTD`, `AnnualAmount` |
| Employment Allowance claim indicator | `EmploymentAllowanceInd` |
| No-payment-due period (from/to) | `NoPaymentForPeriod` |
| Period of inactivity (from/to) | `PeriodOfInactivity` |
| Final submission for year indicator | `FinalSubmission` |

---

## Figures → EPS field mapping

| Concept | EPS element | Type / rule |
|---|---|---|
| SMP recovered YTD | `RecoverableAmountsYTD/SMPRecovered` | 2 dp, cumulative |
| SPP / SAP / ShPP / SPBP recovered YTD | `SPPRecovered`, `SAPRecovered`, `ShPPRecovered`, `SPBPRecovered` | 2 dp, cumulative |
| NIC compensation on those payments YTD | `NICCompensationOnSMP` etc. | 2 dp; 103% recovery → compensation = 3%; large employers 92%, no compensation |
| CIS deductions suffered YTD | `CISDeductionsSuffered` | 2 dp; limited companies only |
| Apprenticeship Levy due YTD | `ApprenticeshipLevy/TaxMonth` + `LevyDueYTD` | 2 dp; only if pay bill > £3m |
| Apprenticeship Levy annual allowance | `ApprenticeshipLevy/AnnualAmount` | £15,000 default |
| Employment Allowance claim | `EmploymentAllowanceInd` | boolean `yes`; up to £10,500 for 2025–26 |
| No payment due in period | `NoPaymentForPeriod` with `From`/`To` | dates `YYYY-MM-DD` |
| Period of inactivity (no future payments) | `PeriodOfInactivity` with `From`/`To` | up to 12 months ahead |

---

## Calculation / format rules

- Recovery and levy figures are **cumulative YTD** for the tax year (6 April → 5 April).
- Statutory payment recovery: **small employers** (Class 1 NIC liability ≤ £45,000 in the prior tax year) recover **103%** (100% + 3% NIC compensation); larger employers recover **92%** with no compensation.
- **Employment Allowance** for 2025–26 is up to **£10,500**; claim it once via the `EmploymentAllowanceInd` flag (it carries forward but should be re-confirmed each year).
- **Apprenticeship Levy** applies only if the annual pay bill exceeds **£3m**; the £15,000 annual allowance offsets it.
- A single EPS per PAYE scheme per tax month is normal; send `NoPaymentForPeriod` when no FPS was sent (no employees paid that month).
- Set `FinalSubmission` on the final EPS of the year if no further FPS will follow.

---

## Worked example

A small employer reclaiming £1,200 SMP plus 3% compensation, and claiming Employment Allowance, for tax month 2 (period to 5 June 2026):

```xml
<IRenvelope xmlns="http://www.govtalk.gov.uk/taxation/PAYE/RTI/EmployerPaymentSummary/24-25/1">
  <IRheader>
    <Keys><Key Type="TaxOfficeNumber">123</Key><Key Type="TaxOfficeReference">A246</Key></Keys>
    <PeriodEnd>2027-04-05</PeriodEnd>
    <Sender>Employer</Sender>
  </IRheader>
  <EmployerPaymentSummary>
    <EmpRefs><OfficeNo>123</OfficeNo><PayeRef>A246</PayeRef><AORef>123PA00045678</AORef></EmpRefs>
    <RelatedTaxYear>26-27</RelatedTaxYear>
    <EmploymentAllowanceInd>yes</EmploymentAllowanceInd>
    <RecoverableAmountsYTD>
      <TaxMonth>2</TaxMonth>
      <SMPRecovered>1200.00</SMPRecovered>
      <NICCompensationOnSMP>36.00</NICCompensationOnSMP>
    </RecoverableAmountsYTD>
  </EmployerPaymentSummary>
</IRenvelope>
```

---

## Validation checklist

- [ ] Recovery / levy values are cumulative YTD, not per-month
- [ ] Small-employer test applied correctly (103% vs 92%; compensation only for small employers)
- [ ] Employment Allowance claimed only if eligible; 2025–26 max £10,500
- [ ] Apprenticeship Levy reported only if pay bill > £3m; allowance £15,000 applied
- [ ] `NoPaymentForPeriod` sent for any tax month with no FPS
- [ ] EPS reaches HMRC by the 19th of the following tax month to reduce that month's liability
- [ ] `FinalSubmission` set only on the year's final EPS; IRmark applied at transport

---

## Evidence of demand

- Employers must send an EPS to claim statutory-payment recovery, Employment Allowance, or to tell HMRC no payment is due, by the 19th of the next tax month for the reduction to apply. (Source: GOV.UK — Running payroll: Reporting to HMRC, https://www.gov.uk/running-payroll/reporting-to-hmrc)
- The Employment Allowance for 2025–26 is up to £10,500 per year, reducing employer NICs — claimed and re-confirmed via the EPS, making it a routine annual need for eligible employers. (Source: GOV.UK — Employment Allowance, https://www.gov.uk/claim-employment-allowance)
- The Apprenticeship Levy (0.5% of pay bill, with a £15,000 allowance) applies to employers with annual pay bills over £3m and is reported each month on the EPS. (Source: GOV.UK — Pay Apprenticeship Levy, https://www.gov.uk/guidance/pay-apprenticeship-levy)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
