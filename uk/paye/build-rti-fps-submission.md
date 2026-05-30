# Build an RTI Full Payment Submission (FPS) for HMRC

## Skill: Convert a payroll run into the GovTalk XML for a PAYE Real Time Information FPS

**Region:** United Kingdom
**Category:** PAYE — Real Time Information (payroll / social security)
**Does:** Takes one pay period's payroll figures (per employee) and produces the `IRenvelope` GovTalk XML for a Full Payment Submission (FPS), submitted to HMRC on or before each payday via the Transaction Engine / Government Gateway.
**API/Authority/Standard:** HMRC RTI — `FullPaymentSubmission` GovTalk message (PAYE RTI Data Items Guide 2025–26), submitted to the HMRC Transaction Engine.

> An FPS must reach HMRC **on or before** the day employees are paid. Late FPS triggers automatic per-scheme late-filing penalties. This skill builds the FPS body; it does not handle the GovTalk authentication header, IRmark generation, or the live/test endpoint selection. Year-to-date (YTD) values are cumulative for the tax year, not per-period — getting this wrong corrupts the employee's tax record.

---

## Input data required

| Input | XML element |
|---|---|
| Employer PAYE reference (district/reference) | `EmpRefs/OfficeNo` + `PayeRef` |
| Accounts Office reference | `EmpRefs/AORef` |
| HMRC sender / agent ID | GovTalk `SenderId` (header, not built here) |
| Employee name (forename/surname) | `Employee/EmployeeDetails/Name` |
| National Insurance number | `Employee/EmployeeDetails/NINO` |
| Date of birth, address, gender | `EmployeeDetails/BirthDate`, `Address`, `Gender` |
| Payroll ID | `Employment/PayId` |
| Starter declaration A/B/C + start date | `Employment/Starter/StartDate`, `StartDec` |
| Tax code (and week1/month1 flag) | `Employment/Pay/TaxCode`, `@W1M1` |
| Pay frequency, payment date, tax week/month | `PayFreq`, `PmtDate`, `WeekNo`/`MonthNo` |
| Taxable pay this period + YTD | `Pay/TaxablePay`, `TaxablePayYTD` |
| PAYE tax this period + YTD | `Pay/TaxDeductedOrRefunded`, `TaxDeductedOrRefundedYTD` |
| NIC letter, earnings bands, employee/employer NIC | `NIlettersAndValues/*` |
| Student/postgraduate loan deductions | `StudentLoanRecovery`, `PostgradLoanRecovery` |

---

## Payroll figures → FPS field mapping

| Payroll concept | FPS element | Type / rule |
|---|---|---|
| Gross taxable pay in period | `TaxablePay` | 2 dp, money |
| Cumulative taxable pay to date | `TaxablePayYTD` | 2 dp, YTD cumulative |
| PAYE deducted in period | `TaxDeductedOrRefunded` | 2 dp; negative = refund |
| PAYE deducted to date | `TaxDeductedOrRefundedYTD` | 2 dp, YTD cumulative |
| NI category letter | `NIletter` | single char (A, M, H, etc.) |
| Gross earnings for NICs YTD | `GrossEarningsForNICsYTD` | 2 dp |
| Earnings at/above LEL up to PT YTD | `AtLELYTD`, `LELtoPTYTD` | 2 dp |
| Employee NIC in period / YTD | `EmployeeContribs`, `EmployeeContribsYTD` | 2 dp |
| Employer NIC YTD | `EmployerContribsYTD` | 2 dp |
| Tax code | `TaxCode` | e.g. `1257L`; add `@W1M1="W1"` or `"M1"` for non-cumulative |
| Starter statement | `StartDec` | `A`, `B`, or `C` |
| Payment date | `PmtDate` | `YYYY-MM-DD`, must be on/before payday |
| Leaving date | `Employment/Leaver` + `Pay/LeavingDate` | only when leaving |

---

## Calculation / format rules

- All monetary values are decimals to **2 dp**; no currency symbol.
- **YTD fields are cumulative for the whole tax year** (6 April → 5 April), summed across all FPS for that employment; period fields are this run only.
- `TaxablePay` and tax are reported **per payment**, so multiple payments on the same day = multiple `Payment` blocks or aggregated per HMRC rules.
- `TaxCode` carries the week1/month1 indicator as an attribute, not in the code string.
- `NIletter` plus the LEL/PT/UEL earnings bands must reconcile to the NIC computed for that category.
- A new starter requires `StartDate` and a `StartDec` (A/B/C) derived from the Starter Checklist; an `Irregular` flag is set for irregular-payment employees.
- Set `FinalSubmission` only on the last FPS of the tax year.
- The whole `IRenvelope` is sealed with an **IRmark** (SHA-1 digest) — generated at transport time, not in this body.

---

## Worked example

One monthly-paid employee, tax month 1 (paid 30 April 2026), tax code 1257L cumulative, NI category A:

```xml
<IRenvelope xmlns="http://www.govtalk.gov.uk/taxation/PAYE/RTI/FullPaymentSubmission/24-25/1">
  <IRheader>
    <Keys><Key Type="TaxOfficeNumber">123</Key><Key Type="TaxOfficeReference">A246</Key></Keys>
    <PeriodEnd>2027-04-05</PeriodEnd>
    <Sender>Employer</Sender>
  </IRheader>
  <FullPaymentSubmission>
    <EmpRefs><OfficeNo>123</OfficeNo><PayeRef>A246</PayeRef><AORef>123PA00045678</AORef></EmpRefs>
    <Employee>
      <EmployeeDetails>
        <Name><Fore>Jane</Fore><Sur>Okafor</Sur></Name>
        <NINO>QQ123456C</NINO>
        <BirthDate>1990-02-14</BirthDate>
      </EmployeeDetails>
      <Employment>
        <PayId>EMP0042</PayId>
        <Pay>
          <PayFreq>M1</PayFreq>
          <PmtDate>2026-04-30</PmtDate>
          <TaxablePay>2500.00</TaxablePay>
          <TaxablePayYTD>2500.00</TaxablePayYTD>
          <TaxDeductedOrRefunded>241.40</TaxDeductedOrRefunded>
          <TaxDeductedOrRefundedYTD>241.40</TaxDeductedOrRefundedYTD>
          <TaxCode>1257L</TaxCode>
        </Pay>
        <NIlettersAndValues>
          <NIletter>A</NIletter>
          <GrossEarningsForNICsYTD>2500.00</GrossEarningsForNICsYTD>
          <EmployeeContribs>92.40</EmployeeContribs>
          <EmployeeContribsYTD>92.40</EmployeeContribsYTD>
        </NIlettersAndValues>
      </Employment>
    </Employee>
  </FullPaymentSubmission>
</IRenvelope>
```

---

## Validation checklist

- [ ] `PmtDate` is on or before the actual payday (late FPS = penalty)
- [ ] YTD fields are cumulative for the tax year, not per-period
- [ ] `TaxCode` week1/month1 carried as attribute, not appended to the code
- [ ] `NIletter` and earnings bands reconcile to computed employee/employer NIC
- [ ] New starters carry `StartDate` + `StartDec` (A/B/C) from the Starter Checklist
- [ ] `AORef` and `OfficeNo`/`PayeRef` match the employer's PAYE scheme
- [ ] `FinalSubmission` set only on the year's last FPS; IRmark applied at transport

---

## Evidence of demand

- RTI is a legal requirement: employers must send an FPS to HMRC every time they pay an employee, "on or before" payday, under the PAYE regulations. (Source: GOV.UK — Running payroll: Reporting to HMRC, https://www.gov.uk/running-payroll/reporting-to-hmrc)
- HMRC publishes and annually revises the binding "Guidance on RTI Data Items" used by all payroll software developers; the 2025–26 guide adds new fields (e.g. Statutory Neonatal Care Pay YTD), so submissions must track current specs. (Source: HMRC RTI Data Item Guide 2025–2026, https://assets.publishing.service.gov.uk/media/67810d5f363ac763c8ede475/RTI-Data-Item-Guide-2025-2026-v1-1a.odt)
- Late or non-filing of FPS triggers automatic monthly late-filing penalties scaled by scheme size, making timely, valid FPS a hard compliance need for every UK employer. (Source: GOV.UK — What happens if you do not report payroll information on time, https://www.gov.uk/running-payroll/reporting-to-hmrc)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
