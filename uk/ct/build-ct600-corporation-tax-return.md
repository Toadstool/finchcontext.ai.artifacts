# Build a Corporation Tax Return (CT600 with iXBRL)

## Skill: Build an HMRC CT600 Company Tax Return submission

**Region:** United Kingdom
**Category:** Tax / Corporation Tax
**Does:** Produces the CT600 Company Tax Return with accompanying iXBRL accounts and tax computations for online submission to HMRC.
**API/Authority/Standard:** HMRC Corporation Tax Online — CT600 + iXBRL (FRC taxonomies, GovTalk/XML)

> Caveat: Corporation Tax rates, marginal relief bands, and taxonomy versions change each year. This skill helps assemble the return; it does not replace an accountant or official HMRC guidance. Always confirm against current HMRC and FRC guidance before filing.

## Input data required

| Field | Description | Example |
|-------|-------------|---------|
| Company name | Registered company name | Acme Ltd |
| Company UTR | Corporation Tax Unique Taxpayer Reference (10 digits) | 1234567890 |
| Company registration number | Companies House number (CRN) | 01234567 |
| Accounting period start | Start of the period covered | 2025-04-01 |
| Accounting period end | End of the period covered | 2026-03-31 |
| Turnover | Total turnover for the period | 480000.00 |
| Trading profit | Adjusted trading profit | 120000.00 |
| Profits chargeable | Profits chargeable to Corporation Tax | 120000.00 |
| Corporation Tax rate | Applicable rate(s) | 25% |
| Marginal relief | Marginal relief if between bands | 0.00 |
| Tax payable | Net Corporation Tax payable | 30000.00 |

## Field mapping

| CT600 box | Field | Type | Notes |
|-----------|-------|------|-------|
| Box 1 | Company name | string | Must match HMRC records |
| Box 3 | Company registration number | string | CRN |
| Box 4 | Company UTR | string | 10 digits |
| Box 30 / Box 35 | Accounting period start / end | date | YYYY-MM-DD |
| Box 145 | Turnover | number | Total turnover |
| Box 155 | Trading profits | number | Adjusted profit |
| Box 235 | Profits chargeable to Corporation Tax | number | After reliefs |
| Box 430 | Corporation Tax | number | Before marginal relief |
| Box 435 | Marginal relief | number | If applicable |
| Box 525 | Tax payable | number | Net amount due |
| Attachment | iXBRL accounts | file | FRC taxonomy tagged |
| Attachment | iXBRL computations | file | Detailed CT computation |

## Calculation rules

- Main rate is 25% for profits over £250,000; small profits rate is 19% for profits up to £50,000.
- Marginal relief applies to profits between £50,000 and £250,000 (limits divided by number of associated companies and pro-rated for short periods).
- Statutory accounts and tax computations must be filed in iXBRL using the current FRC taxonomy.
- The accounting period for CT cannot exceed 12 months; a longer period is split into two returns.
- Corporation Tax is payable 9 months and 1 day after the period end; the return is due 12 months after the period end.
- All monetary values are in pounds and pence.

## Worked example

```xml
<CompanyTaxReturn>
  <CompanyInformation>
    <CompanyName>Acme Ltd</CompanyName>
    <RegistrationNumber>01234567</RegistrationNumber>
    <Reference>1234567890</Reference>
    <PeriodCovered>
      <From>2025-04-01</From>
      <To>2026-03-31</To>
    </PeriodCovered>
  </CompanyInformation>
  <ReturnInfoSummary>
    <Turnover><Total>480000.00</Total></Turnover>
  </ReturnInfoSummary>
  <CompanyTaxCalculation>
    <ProfitsChargeableToCT>120000.00</ProfitsChargeableToCT>
    <CorporationTaxChargeable>
      <Rate>25.00</Rate>
      <Amount>30000.00</Amount>
    </CorporationTaxChargeable>
    <NetCorporationTaxChargeable>30000.00</NetCorporationTaxChargeable>
  </CompanyTaxCalculation>
  <AttachedFiles>
    <XBRLsubmission>
      <Accounts/>
      <Computation/>
    </XBRLsubmission>
  </AttachedFiles>
</CompanyTaxReturn>
```

## Validation checklist

- [ ] Company UTR and CRN match HMRC and Companies House records.
- [ ] The accounting period does not exceed 12 months.
- [ ] The correct rate (19% / marginal relief / 25%) is applied.
- [ ] Marginal relief reflects associated companies and any short period.
- [ ] iXBRL accounts and computations use the current FRC taxonomy.
- [ ] Profits chargeable reconcile to the iXBRL computation.
- [ ] The return is filed within 12 months of the period end.

## Evidence of demand

- A Company Tax Return (CT600) is due 12 months after the end of the accounting period it covers. (Source: HMRC, https://www.gov.uk/company-tax-returns/deadlines)
- Company accounts and tax computations must be filed online in iXBRL format. (Source: HMRC, https://www.gov.uk/company-tax-returns/the-return)
- The main Corporation Tax rate is 25% with a 19% small profits rate and marginal relief between £50,000 and £250,000. (Source: HMRC, https://www.gov.uk/corporation-tax-rates)
- Late filing of a Company Tax Return triggers a £100 penalty, rising with further delay. (Source: HMRC, https://www.gov.uk/company-tax-returns/penalties-for-late-filing)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
