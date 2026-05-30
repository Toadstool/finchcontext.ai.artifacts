# Build a CIS Monthly Return (CIS300)

## Skill: Build an HMRC Construction Industry Scheme monthly return

**Region:** United Kingdom
**Category:** Tax / Construction Industry Scheme (CIS)
**Does:** Produces the CIS300 monthly return reporting payments to subcontractors and tax deducted under the Construction Industry Scheme to HMRC.
**API/Authority/Standard:** HMRC Construction Industry Scheme — CIS300 monthly return (Government Gateway / Transaction Engine, GovTalk/XML)

> Caveat: CIS deduction rates, verification rules, and reporting requirements change. This skill helps assemble the return; it does not replace a tax adviser or official HMRC guidance. Always confirm against current HMRC guidance before filing.

## Input data required

| Field | Description | Example |
|-------|-------------|---------|
| Contractor PAYE reference | Employer/contractor PAYE reference | 123/AB456 |
| Accounts Office reference | 13-character Accounts Office reference | 123PA00012345 |
| Contractor UTR | Contractor Unique Taxpayer Reference (10 digits) | 1234567890 |
| Tax month | Tax month ending the 5th | 2026-05-05 |
| Subcontractor name | Subcontractor trading/legal name | Build Co Ltd |
| Subcontractor UTR | Subcontractor UTR (10 digits) | 9876543210 |
| Verification number | Verification reference if unmatched | V1234567890 |
| Gross amount paid | Total payment excluding VAT | 5000.00 |
| Cost of materials | Materials element excluding VAT | 1000.00 |
| Amount deducted | CIS tax deducted | 800.00 |

## Field mapping

| CIS data item | CIS300 element | Type | Notes |
|---------------|---------------|------|-------|
| Contractor PAYE reference | Contractor/EmpRefs | string | Identifies the scheme |
| Subcontractor UTR | Subcontractor/UTR | string | 10 digits |
| Verification number | Subcontractor/VerificationNumber | string | Required if 30% rate applied |
| Gross amount paid | Subcontractor/TotalPayments | number | Excludes VAT |
| Cost of materials | Subcontractor/CostOfMaterials | number | Excludes VAT |
| Amount deducted | Subcontractor/TotalDeducted | number | CIS deduction |
| Employment status declaration | Declarations/EmploymentStatus | boolean | Confirms status considered |
| Verification declaration | Declarations/Verification | boolean | Confirms subcontractors verified |
| Nil return indicator | NilReturn | boolean | "yes" when no payments made |

## Calculation rules

- The deductible amount = Gross payment − Cost of materials − VAT.
- Registered (net) subcontractors: deduct 20% of the deductible amount.
- Unverified/unregistered subcontractors: deduct 30% of the deductible amount.
- Gross payment status subcontractors: deduct 0%.
- The return covers a tax month running from the 6th to the 5th of the next month.
- A nil return must be filed (or HMRC notified) if no payments were made.
- All monetary values are in pounds and pence.

## Worked example

```xml
<CISreturn>
  <Contractor>
    <UTR>1234567890</UTR>
    <AOref>123PA00012345</AOref>
    <Period>2026-05-05</Period>
  </Contractor>
  <Subcontractor>
    <Name>Build Co Ltd</Name>
    <UTR>9876543210</UTR>
    <TotalPayments>5000.00</TotalPayments>
    <CostOfMaterials>1000.00</CostOfMaterials>
    <TotalDeducted>800.00</TotalDeducted>
  </Subcontractor>
  <Declarations>
    <EmploymentStatus>yes</EmploymentStatus>
    <Verification>yes</Verification>
    <InformationCorrect>yes</InformationCorrect>
  </Declarations>
</CISreturn>
```

## Validation checklist

- [ ] Contractor PAYE and Accounts Office references are correct.
- [ ] Each subcontractor UTR is 10 digits and verified with HMRC.
- [ ] The deduction rate (0% / 20% / 30%) matches the verification result.
- [ ] Materials are excluded before applying the deduction rate.
- [ ] Employment status and verification declarations are confirmed.
- [ ] A nil return is filed if no subcontractors were paid in the month.
- [ ] The return reaches HMRC by the 19th of the month.

## Evidence of demand

- Contractors must send a monthly CIS return to HMRC by the 19th of every month following the last tax month. (Source: HMRC, https://www.gov.uk/what-you-must-do-as-a-cis-contractor/file-your-monthly-returns)
- Standard CIS deductions are 20% for registered subcontractors and 30% for those not verified. (Source: HMRC, https://www.gov.uk/what-is-the-construction-industry-scheme)
- Late monthly returns attract an initial £100 penalty, rising with further delay. (Source: HMRC, https://www.gov.uk/government/publications/construction-industry-scheme-penalties-for-late-returns)
- Contractors must verify subcontractors with HMRC before payment to determine the deduction rate. (Source: HMRC, https://www.gov.uk/what-you-must-do-as-a-cis-contractor/verify-subcontractors)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
