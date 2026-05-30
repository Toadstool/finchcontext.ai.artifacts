# Build a Self Assessment Tax Return (SA100)

## Skill: Build an HMRC Self Assessment SA100 online submission

**Region:** United Kingdom
**Category:** Tax / Self Assessment (Income Tax)
**Does:** Produces the SA100 Self Assessment tax return payload reporting an individual's income, gains, reliefs, and tax due for online submission to HMRC.
**API/Authority/Standard:** HMRC Self Assessment Online — SA100 (Government Gateway / Transaction Engine, GovTalk/XML)

> Caveat: Income Tax rates, allowances, and supplementary page requirements change each tax year. This skill helps assemble the return; it does not replace a tax adviser or official HMRC guidance. Always confirm against the current tax year's guidance before filing.

## Input data required

| Field | Description | Example |
|-------|-------------|---------|
| UTR | Unique Taxpayer Reference (10 digits) | 1234567890 |
| NINO | National Insurance number | QQ123456C |
| Tax year | Tax year covered (6 April – 5 April) | 2025-26 |
| Employment income | Pay from employment (P60/P45) | 35000.00 |
| Tax deducted | PAYE tax already deducted | 4500.00 |
| Self-employment profit | Net profit from self-employment | 12000.00 |
| Property income | UK property rental profit | 6000.00 |
| Dividends | Dividend income | 2000.00 |
| Interest | Untaxed savings interest | 500.00 |
| Pension contributions | Relief-at-source contributions | 3000.00 |
| Gift Aid | Gift Aid donations | 250.00 |

## Field mapping

| SA100 item | Field | Type | Notes |
|------------|-------|------|-------|
| UTR | UTR | string | 10 digits |
| NINO | NINO | string | National Insurance number |
| Employment income | EmploymentPay | number | From SA102 supplementary page |
| Tax deducted | TaxTakenOffPay | number | PAYE already paid |
| Self-employment profit | SelfEmploymentProfit | number | From SA103 |
| Property income | UKPropertyProfit | number | From SA105 |
| Dividends | DividendsUK | number | Gross dividends |
| Interest | InterestUK | number | Untaxed interest |
| Pension contributions | PensionContributions | number | Relief at source |
| Gift Aid | GiftAidPayments | number | Donations |

## Calculation rules

- Total income is aggregated across all sources; the Personal Allowance is deducted to give taxable income.
- Income Tax is charged at basic, higher, and additional rates with separate dividend and savings rate bands.
- The Personal Allowance is tapered for income above £100,000.
- Class 2 and Class 4 National Insurance apply to self-employment profits above the relevant thresholds.
- Supplementary pages (SA102 employment, SA103 self-employment, SA105 property, SA108 capital gains) are attached as needed.
- Tax already deducted (PAYE) is offset against the calculated liability.
- All monetary values are in pounds and pence.

## Worked example

```xml
<IRenvelope>
  <MTR>
    <SA100>
      <YourPersonalDetails>
        <UTR>1234567890</UTR>
        <NINO>QQ123456C</NINO>
        <TaxYear>2025-26</TaxYear>
      </YourPersonalDetails>
      <Income>
        <UKInterest>500.00</UKInterest>
        <UKDividends>2000.00</UKDividends>
      </Income>
      <Reliefs>
        <PensionContributions>3000.00</PensionContributions>
        <GiftAidPayments>250.00</GiftAidPayments>
      </Reliefs>
    </SA100>
    <SA102>
      <EmploymentPay>35000.00</EmploymentPay>
      <TaxTakenOffPay>4500.00</TaxTakenOffPay>
    </SA102>
  </MTR>
</IRenvelope>
```

## Validation checklist

- [ ] UTR is 10 digits and matches the authenticated taxpayer.
- [ ] NINO format is valid.
- [ ] All income sources have the correct supplementary page attached.
- [ ] PAYE tax deducted matches P60/P45 figures.
- [ ] Personal Allowance tapering is applied if income exceeds £100,000.
- [ ] Class 2/Class 4 NIC is included for self-employment.
- [ ] The online return is filed by 31 January following the tax year.

## Evidence of demand

- Online Self Assessment tax returns must be filed by midnight on 31 January following the end of the tax year. (Source: HMRC, https://www.gov.uk/self-assessment-tax-returns/deadlines)
- A £100 fixed penalty applies if a return is up to 3 months late, even if no tax is due. (Source: HMRC, https://www.gov.uk/self-assessment-tax-returns/penalties)
- Individuals must send a return if self-employed earning over £1,000, a partner, or with other untaxed income. (Source: HMRC, https://www.gov.uk/self-assessment-tax-returns/who-must-send-a-tax-return)
- Tax owed and the second payment on account are due by 31 January and 31 July respectively. (Source: HMRC, https://www.gov.uk/understand-self-assessment-bill/payments-on-account)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
