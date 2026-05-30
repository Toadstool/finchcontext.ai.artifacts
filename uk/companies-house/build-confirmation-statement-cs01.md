# Build a Companies House Confirmation Statement (CS01)

## Skill: Build a Companies House confirmation statement (CS01)

**Region:** United Kingdom
**Category:** Government services / Company filings
**Does:** Produces the CS01 confirmation statement confirming a company's registered information held by Companies House is up to date.
**API/Authority/Standard:** Companies House — Confirmation statement (CS01) (Companies House WebFiling / public API)

> Caveat: Companies House fees, filing rules, and required information change. This skill helps assemble the statement; it does not replace a company secretary or official Companies House guidance. Always confirm against current Companies House guidance before filing.

## Input data required

| Field | Description | Example |
|-------|-------------|---------|
| Company number | Companies House registration number (CRN) | 01234567 |
| Company name | Registered company name | Acme Ltd |
| Confirmation date | Date information is confirmed correct | 2026-05-15 |
| Registered office address | Current registered office | 1 High St, London, EC1A 1AA |
| SIC codes | Standard Industrial Classification code(s) | 62012 |
| Statement of capital | Issued share capital details | 100 ordinary shares of £1 |
| Shareholders | Details of members/shareholders | Jane Doe — 100 shares |
| PSC details | People with significant control | Jane Doe (75%+ shares) |
| Email address | Registered email address | filings@acme.example |

## Field mapping

| CS01 item | Field | Type | Notes |
|-----------|-------|------|-------|
| Company number | companyNumber | string | CRN |
| Confirmation date | confirmationStatementDate | date | The "made up to" date |
| SIC codes | sicCodes | array | Up to 4 codes |
| Registered office | registeredOfficeAddress | object | Confirmed current |
| Statement of capital | statementOfCapital | object | Required if shares changed |
| Shareholders | shareholders | array | Required for non-traded companies |
| PSC | personsOfSignificantControl | array | Confirmed against PSC register |
| Trading status | tradingOnMarket | boolean | Whether shares are traded |
| Email address | registeredEmailAddress | string | Mandatory since March 2024 |

## Calculation rules

- The confirmation statement must be filed at least once every 12 months.
- The review period runs from the date of incorporation or the date of the last statement.
- The statement must be filed within 14 days of the end of the review period.
- The online filing fee is £34 (paper £62); the fee is paid once in each 12-month payment period.
- A statement of capital must be included if share capital changed since the last statement.
- Changes to officers, registered office, SIC codes, and PSCs are usually notified separately but must be up to date at the confirmation date.
- A registered email address must be maintained.

## Worked example

```json
{
  "companyNumber": "01234567",
  "confirmationStatementDate": "2026-05-15",
  "registeredEmailAddress": "filings@acme.example",
  "sicCodes": ["62012"],
  "registeredOfficeAddress": {
    "addressLine1": "1 High St",
    "locality": "London",
    "postalCode": "EC1A 1AA"
  },
  "statementOfCapital": {
    "shareClass": "Ordinary",
    "numberOfShares": 100,
    "nominalValue": 1.00,
    "currency": "GBP"
  },
  "tradingOnMarket": false,
  "confirmationStatementMadeUpToDate": true
}
```

## Validation checklist

- [ ] Company number and name match the Companies House register.
- [ ] The confirmation (made up to) date is within the review period.
- [ ] SIC codes are valid and reflect the company's activities.
- [ ] Statement of capital is included if shares changed.
- [ ] Shareholder and PSC information is confirmed accurate.
- [ ] A registered email address is recorded.
- [ ] The statement is filed within 14 days of the review period end.
- [ ] The correct filing fee (£34 online) is paid for the payment period.

## Evidence of demand

- Every company and LLP must file a confirmation statement at least once a year, even if dormant. (Source: Companies House, https://www.gov.uk/guidance/confirmation-statement-guidance)
- The confirmation statement must be delivered within 14 days of the end of the review period. (Source: Companies House, https://www.gov.uk/file-your-confirmation-statement-with-companies-house)
- The online filing fee for a confirmation statement is £34. (Source: Companies House, https://www.gov.uk/government/publications/companies-house-fees)
- Companies must provide and maintain a registered email address for confirmation statements. (Source: Companies House, https://www.gov.uk/guidance/registered-email-addresses-and-statements-of-lawful-purposes)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
