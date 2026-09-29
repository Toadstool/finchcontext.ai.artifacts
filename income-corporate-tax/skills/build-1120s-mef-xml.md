# Build IRS Form 1120-S E-File (Business MeF XML)

## Skill: Convert an S-corporation's books into Form 1120-S MeF XML

**Region:** United States
**Category:** Business Tax — IRS Form 1120-S (S-Corporation, MeF / Modernized e-File)
**Does:** Takes an S-corporation's income statement, balance sheet and shareholder data and produces the **Form 1120-S** MeF XML — ordinary business income, separately stated items, the Schedule K totals, and per-shareholder Schedule K-1 allocations — ready for transmission through an IRS-authorized e-file provider.
**Standard:** IRS MeF Form 1120-S (with Schedules K and K-1), current tax-year schema

> The AI builds the return XML from your data; it does **not** transmit (MeF requires an authorized e-file provider / EFIN). Form 1120-S is due by the **15th day of the 3rd month** after year-end (March 15 for a calendar year), with a 6-month extension via Form 7004. The income/deduction lines flow to Schedule K, which must allocate exactly across the K-1s. Validate against the year's MeF schema before transmission.

---

## When this applies

- An S-corporation filing its annual federal income tax return and issuing K-1s to shareholders.
- Use it to compute ordinary business income, separately stated items, and per-shareholder allocations by ownership percentage.
- Not for a C-corporation (Form 1120, see `income-corporate-tax/skills/build-1120-mef-xml.md`) or a partnership (Form 1065, see `income-corporate-tax/skills/build-1065-mef-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept the income statement, balance sheet, and shareholder register (CSV/JSON/PDF text). Identify the EIN, tax year, and S-election details.
2. **Compute ordinary business income** (page 1) — gross receipts − COGS − deductions (excluding separately stated items).
3. **Separate the separately stated items** — those that flow directly to shareholders (e.g. rental income, interest, dividends, §179, charitable contributions).
4. **Build Schedule K** — total each ordinary and separately stated item.
5. **Allocate to Schedule K-1** per each shareholder's ownership percentage (pro-rata by shares × days).
6. **Emit** the MeF XML with the return, Schedule K, and one K-1 per shareholder.
7. **Validate** with the checklist — K-1 allocations sum to Schedule K.

---

## Source → 1120-S field map

| From the source | → 1120-S element |
|---|---|
| EIN | `ReturnHeader/Filer/EIN` |
| Tax year | `ReturnHeader/TaxPeriodBeginDt`/`EndDt` |
| Gross receipts | `IRS1120S/GrossReceipts` |
| Cost of goods sold | `IRS1120S/CostOfGoodsSold` |
| Ordinary business income | `IRS1120S/OrdinaryBusinessIncomeLossAmt` |
| Separately stated items | `IRS1120SScheduleK/*` |
| Shareholder + ownership % | `IRS1120SScheduleK1/*` |

---

## Worked example (end-to-end)

### Input — books + shareholders

```
EIN: 12-3456789, tax year 2025
Gross receipts: 2,000,000; COGS: 1,100,000; salaries/wages: 400,000; other deductions: 200,000
Separately stated: interest income 5,000
Shareholders: Alice 60%, Bob 40%
```

### After computation (intermediate)

```json
{
  "filer": { "ein": "123456789", "taxYear": 2025 },
  "ordinaryBusinessIncome": 300000.00,
  "scheduleK": { "ordinaryBusinessIncome": 300000.00, "interestIncome": 5000.00 },
  "k1": [
    { "shareholder": "Alice", "pct": 0.60, "ordinaryBusinessIncome": 180000.00, "interestIncome": 3000.00 },
    { "shareholder": "Bob", "pct": 0.40, "ordinaryBusinessIncome": 120000.00, "interestIncome": 2000.00 }
  ]
}
```

### Output — Form 1120-S MeF XML

```xml
<Return xmlns="http://www.irs.gov/efile" returnVersion="2025v1.0">
  <ReturnHeader>
    <TaxPeriodBeginDt>2025-01-01</TaxPeriodBeginDt>
    <TaxPeriodEndDt>2025-12-31</TaxPeriodEndDt>
    <Filer><EIN>123456789</EIN></Filer>
    <ReturnTypeCd>1120S</ReturnTypeCd>
  </ReturnHeader>
  <ReturnData>
    <IRS1120S>
      <GrossReceiptsOrSalesAmt>2000000</GrossReceiptsOrSalesAmt>
      <CostOfGoodsSoldAmt>1100000</CostOfGoodsSoldAmt>
      <OrdinaryBusinessIncomeLossAmt>300000</OrdinaryBusinessIncomeLossAmt>
    </IRS1120S>
    <IRS1120SScheduleK>
      <OrdinaryBusinessIncomeLossAmt>300000</OrdinaryBusinessIncomeLossAmt>
      <InterestIncomeAmt>5000</InterestIncomeAmt>
    </IRS1120SScheduleK>
    <IRS1120SScheduleK1>
      <ShareholderName>Alice</ShareholderName>
      <OrdinaryBusinessIncomeLossAmt>180000</OrdinaryBusinessIncomeLossAmt>
      <InterestIncomeAmt>3000</InterestIncomeAmt>
    </IRS1120SScheduleK1>
    <IRS1120SScheduleK1>
      <ShareholderName>Bob</ShareholderName>
      <OrdinaryBusinessIncomeLossAmt>120000</OrdinaryBusinessIncomeLossAmt>
      <InterestIncomeAmt>2000</InterestIncomeAmt>
    </IRS1120SScheduleK1>
  </ReturnData>
</Return>
```

*Normalisation notes:* EIN is 9 digits without the hyphen; ordinary business income = 2,000,000 − 1,100,000 − 400,000 − 200,000 = **300,000**; K-1 allocations are pro-rata (60/40) and sum back to Schedule K (180,000 + 120,000 = 300,000; 3,000 + 2,000 = 5,000).

---

## Document structure

```
Return
├── ReturnHeader (TaxPeriod, Filer/EIN, ReturnTypeCd=1120S)
└── ReturnData
    ├── IRS1120S (page 1 income/deductions, ordinary business income)
    ├── IRS1120SScheduleK (totals: ordinary + separately stated)
    └── IRS1120SScheduleK1 [one per shareholder] (pro-rata allocations)
```

---

## Code tables

### Selected Schedule K / K-1 items

| Item | Meaning |
|---|---|
| Ordinary business income | Line 1 — flows from page 1 |
| Interest income | Separately stated |
| Dividend income | Separately stated |
| Section 179 deduction | Separately stated |
| Charitable contributions | Separately stated |

---

## Calculation rules

- **Ordinary business income** = gross receipts − COGS − ordinary deductions (excluding separately stated items).
- **Schedule K** totals each ordinary and separately stated item.
- **K-1 allocation** = Schedule K item × shareholder pro-rata share (shares × days held / total share-days).
- **Invariant:** the sum of each item across all K-1s must equal the Schedule K total. Recompute every figure; never copy a printed total.

---

## Validation checklist

- [ ] EIN (9 digits) and tax period present; S-election valid
- [ ] Ordinary business income recomputed from page-1 components
- [ ] Separately stated items excluded from ordinary income and shown on Schedule K
- [ ] Each shareholder's K-1 allocated pro-rata
- [ ] Every item's K-1 allocations sum exactly to the Schedule K total
- [ ] XML well-formed and validated against the tax-year MeF 1120-S schema before transmission via an authorized e-file provider

*Last updated: 2026-06-26 — verify the Form 1120-S MeF schema version, element names and Schedule K/K-1 line items for the tax year against irs.gov before transmitting.*
