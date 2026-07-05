# Build the NR4 Non-Resident Withholding Return XML

## Skill: Convert non-resident payment records into a CRA NR4 internet-file XML

**Region:** Canada
**Category:** Tax — NR4 Return of Amounts Paid or Credited to Non-Residents (CRA Internet file transfer)
**Does:** Takes a payer's record of amounts paid to non-residents (interest, dividends, royalties, rents, pensions…) and produces the **NR4 return XML** — T619 transmittal, NR4 slips with income/currency/exemption codes and Part XIII withholding, and the summary with **recomputed totals** — ready for CRA Internet file transfer.
**Standard:** CRA NR4 slip/summary XML (T619 transmittal envelope), current tax-year schema

> The AI builds the return; filing uses CRA's Internet file transfer with a Web Access Code / transmitter number, and e-filing is mandatory above the slip-count threshold. NR4 is due by **March 31** after the calendar year (estates/trusts: 90 days after year end). Part XIII tax is generally **25%**, reduced by treaty — the withholding actually remitted during the year (NR76 statements) must reconcile to the slips, and gross income is reported **even when exempt** (with the exemption code).

---

## When this applies

- Any Canadian payer (corporation, trust, financial institution, property manager) paying Part XIII amounts to non-residents.
- Year-end slip production plus the summary; correcting runs use the amended/cancelled report-type codes.
- Pairs with the T4/T4A and T5 XML skills — same T619 envelope mechanics, different slip family.

---

## Conversion procedure

1. **Read the source.** Accept a payments extract (CSV/JSON): recipient name/address/country, recipient type, income type, gross amount, currency, tax withheld, and any treaty/exemption basis. Ask for the payer's **non-resident account number (NRxxxxxxx)** and transmitter details if missing.
2. **Assign codes per slip** — income code (interest `61`, dividends `09`, royalties, rents `13`, pensions…), country code (ISO 3166), recipient-type code (1 individual, 3 corporation…), and the **exemption code** when treaty/domestic law reduces or removes withholding.
3. **Currency handling** — report in CAD, or use the currency code for the reporting currency consistently across gross income and tax.
4. **Recompute withholding** — gross × applicable rate (25% or treaty); compare with the amounts actually withheld/remitted and flag differences.
5. **Build the slips** — two income boxes per slip line (16/26 gross, 17/27 tax) with codes (14/24 income code, 15/25 currency, 18/28 exemption).
6. **Build the summary** — totals of gross income and tax withheld across all slips, remittances per the NR account, and the balance (nil when fully remitted).
7. **Wrap in T619** and emit; run the checklist.

---

## Source → NR4 field map

| From the source | → NR4 element |
|---|---|
| Transmitter identity | `T619` (transmitter number, contact) |
| Payer NR account | `NR4Summary/AccountNumber` (NRxxxxxxx) |
| Recipient name/address/country | `NR4Slip/RecipientName`, `Address`, `CountryCode` |
| Recipient type | `RecipientTypeCode` |
| Income type | `IncomeCode` (box 14/24) |
| Currency | `CurrencyCode` (box 15/25) |
| Gross amount | `GrossIncome` (box 16/26) |
| Tax withheld | `NonResidentTax` (box 17/27) |
| Treaty/exempt basis | `ExemptionCode` (box 18/28) |
| Totals + remittances | `NR4Summary` (recomputed) |

---

## Worked example (end-to-end)

### Input — payments extract (CSV)

```csv
recipient,country,type,income,currency,gross,treaty_rate,withheld
Beispiel Holding GmbH,DE,corporation,dividends,CAD,100000.00,5,5000.00
J Smith,US,individual,interest (arm's length),CAD,8000.00,exempt,0.00
```

### After extraction + normalization (intermediate)

```json
{
  "payer": { "name": "Exemple Investissements Ltée", "nrAccount": "NR1234567", "taxYear": 2025 },
  "slips": [
    {
      "recipient": "Beispiel Holding GmbH",
      "countryCode": "DEU",
      "recipientTypeCode": "3",
      "incomeCode": "09",
      "currencyCode": "CAD",
      "grossIncome": 100000.00,
      "rateApplied": 0.05,
      "nonResidentTax": 5000.00,
      "exemptionCode": null,
      "basis": "Canada-Germany treaty dividend rate 5% (>=10% corporate holder)"
    },
    {
      "recipient": "J Smith",
      "countryCode": "USA",
      "recipientTypeCode": "1",
      "incomeCode": "61",
      "currencyCode": "CAD",
      "grossIncome": 8000.00,
      "nonResidentTax": 0.00,
      "exemptionCode": "S",
      "basis": "fully exempt arm's-length interest — gross still reported"
    }
  ],
  "summary": { "totalGross": 108000.00, "totalTax": 5000.00, "remitted": 5000.00, "balance": 0.00 }
}
```

### Output — NR4 XML (slips + summary, T619-wrapped)

```xml
<Submission>
  <T619>
    <TransmitterNumber>MM123456</TransmitterNumber>
    <SummaryCount>1</SummaryCount>
    <ContactName>Pat Tremblay</ContactName>
  </T619>
  <Return>
    <NR4>
      <NR4Slip>
        <RecipientName>Beispiel Holding GmbH</RecipientName>
        <CountryCode>DEU</CountryCode>
        <RecipientTypeCode>3</RecipientTypeCode>
        <IncomeCode>09</IncomeCode>
        <CurrencyCode>CAD</CurrencyCode>
        <GrossIncome>100000.00</GrossIncome>
        <NonResidentTax>5000.00</NonResidentTax>
      </NR4Slip>
      <NR4Slip>
        <RecipientName>J Smith</RecipientName>
        <CountryCode>USA</CountryCode>
        <RecipientTypeCode>1</RecipientTypeCode>
        <IncomeCode>61</IncomeCode>
        <CurrencyCode>CAD</CurrencyCode>
        <GrossIncome>8000.00</GrossIncome>
        <NonResidentTax>0.00</NonResidentTax>
        <ExemptionCode>S</ExemptionCode>
      </NR4Slip>
      <NR4Summary>
        <AccountNumber>NR1234567</AccountNumber>
        <TaxYear>2025</TaxYear>
        <SlipCount>2</SlipCount>
        <TotalGrossIncome>108000.00</TotalGrossIncome>
        <TotalNonResidentTax>5000.00</TotalNonResidentTax>
        <TotalRemitted>5000.00</TotalRemitted>
        <BalanceDue>0.00</BalanceDue>
      </NR4Summary>
    </NR4>
  </Return>
</Submission>
```

*Normalisation notes:* withholding **recomputed**: 100,000 × 5% treaty rate = 5,000 ✓; the exempt interest still reports **gross 8,000** with exemption code `S` and zero tax; summary totals recomputed from the slips (100,000 + 8,000 = 108,000; 5,000 + 0 = 5,000) and the balance nets to zero against remittances. *(Element names simplified — map to the current CRA schema tag set at generation time.)*

---

## Document structure

```
Submission
├── T619 transmittal (transmitter number, counts, contact)
└── Return / NR4
    ├── NR4Slip[] (recipient, country, type, income/currency codes,
    │              gross, tax, exemption code)
    └── NR4Summary (NR account, slip count, totals, remitted, balance)
```

---

## Code tables

### Income codes (selection)

| Code | Income |
|---|---|
| `09` | Dividends |
| `13` | Rental income (real property) |
| `61` | Arm's-length interest |
| `39` | Pension benefits |
| `43` | RRSP payments |
| `12` | Royalties |

### Recipient type

| Code | Type |
|---|---|
| `1` | Individual |
| `3` | Corporation |
| `4` | Other (trust, partnership…) |
| `5` | Government / international org |

### Exemption codes (selection)

| Code | Basis |
|---|---|
| `S` | Exempt under domestic law (e.g. fully exempt arm's-length interest) |
| `T` | Treaty exemption |
| `U` | Exempt — RRSP/RRIF transfers |

---

## Calculation rules

- **Withholding** = gross × 25%, or the treaty rate for the recipient's residence country and income type; recompute per slip and flag deviations from amounts actually withheld.
- **Report gross even when exempt** — a zero-tax slip still carries the full gross with its exemption code.
- **Summary totals** = Σ slips; balance = total tax − total remitted (should be nil at year end; a shortfall means arrears interest).
- Reporting threshold: file when gross ≥ CAD 50 or any tax was withheld (verify current de minimis).

---

## Validation checklist

- [ ] Payer NR account (NRxxxxxxx) and transmitter identity present
- [ ] Income, currency, country, recipient-type and exemption codes assigned per slip — none guessed
- [ ] Withholding recomputed at 25%/treaty and reconciled to actual remittances
- [ ] Exempt amounts reported gross with the right exemption code
- [ ] Summary totals recomputed from slips; balance vs remittances explained
- [ ] March 31 deadline (or 90 days for estates/trusts) stated; XML validated against the current CRA schema and filed via Internet file transfer

*Last updated: 2026-07-04 — verify the current NR4 XML schema, income/exemption code lists and treaty rates (CRA NR4 guide T4061) before filing.*
