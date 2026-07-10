# Build IRS Form 990 E-File (Exempt Organization MeF XML)

## Skill: Convert a nonprofit's books into a Form 990 MeF XML return

**Region:** United States
**Category:** Exempt Organizations — Annual Information Return (IRS Form 990, Modernized e-File)
**Does:** Takes an exempt organization's trial balance, revenue/expense detail and governance answers and produces the **Form 990** return as IRS **MeF XML** — Part I summary, Part VIII revenue, Part IX functional expenses, Part X balance sheet and the core schedules — ready for transmission through an approved MeF provider.
**Standard:** IRS MeF TY-current 990 schema set (990 / 990-EZ / 990-PF families)

> The AI builds the return dataset; transmission requires an authorized MeF transmitter. E-filing is **mandatory** for all 990-series returns (Taxpayer First Act). Due the **15th day of the 5th month** after year end (May 15 for calendar-year filers; Form 8868 extends 6 months). Most of the 990 is **publicly disclosed** — flag anything in the source marked confidential, and never place donor names from Schedule B into public parts.

---

## Which form in the family

| Filer | Form |
|---|---|
| Gross receipts ≤ $50,000 | 990-N (e-Postcard — out of scope here) |
| Gross receipts < $200,000 **and** total assets < $500,000 | 990-EZ |
| Everything else | **990** (this skill's primary target) |
| Private foundation (any size) | 990-PF |

The AI must **compute gross receipts and total assets from the source** and confirm the right form before building it.

---

## Conversion procedure

1. **Read the source.** Accept a trial balance (CSV/JSON), a prior-year 990 (extracted PDF text), and governance/program answers as text. Identify EIN, legal name, exemption paragraph (501(c)(3)…), and accounting method.
2. **Classify revenue into Part VIII lines** — contributions (1a–1h split: federated, membership, fundraising events, related orgs, government grants, other), program service revenue by activity (2a–2g with business codes), investment income, and special-events gross/direct-expense netting.
3. **Spread expenses into Part IX columns** — every line allocated across **program services / management & general / fundraising**; the three columns must sum to the total column.
4. **Build Part X balance sheet** — beginning (prior-year ending) and end-of-year; net assets split **without / with donor restrictions**.
5. **Recompute Part I summary** from Parts VIII–X — never copy summary figures from the source.
6. **Attach schedules that trigger** — Schedule A (public-charity status & public-support test, every 501(c)(3)), Schedule B (contributors ≥ $5,000 or 2% of contributions), Schedule O (required narratives), and flag any other schedule the answers trigger (C lobbying, G fundraising events > $15,000, J compensation, L transactions with interested persons).
7. **Emit the MeF XML** — ReturnHeader (EIN, tax period, officer) + IRS990 body + schedule elements.
8. **Validate** with the checklist.

---

## Source → Form 990 field map

| From the source | → 990 element |
|---|---|
| EIN / legal name / address | `ReturnHeader/Filer/EIN`, `BusinessName` |
| Exemption type | `Organization501c3Ind` / `Organization501cInd` |
| Mission statement | `ActivityOrMissionDesc` (Part I line 1) |
| Contributions & grants | `PYContributionsGrantsAmt` / `CYContributionsGrantsAmt` (Part I 8), Part VIII 1a–1h |
| Program service revenue | Part VIII 2a–2g (`ProgramServiceRevenueGrp`) |
| Investment income | Part VIII 3 (`InvestmentIncomeGrp`) |
| Expense lines with allocation | Part IX 1–24 (`...ProgramServicesAmt`, `...ManagementAndGeneralAmt`, `...FundraisingAmt`) |
| Assets / liabilities / net assets | Part X (`TotalAssetsEOYAmt`, `TotalLiabilitiesEOYAmt`, `NoDonorRestrictionNetAssetsGrp`…) |
| Voting board members | Part I 3 (`VotingMembersGoverningBodyCnt`) |
| Public-support figures (5 years) | Schedule A Part II/III |
| Contributors ≥ threshold | Schedule B (`ContributorInformationGrp`) |

---

## Worked example (end-to-end)

### Input — trial balance extract (CSV-like)

```
account,amount
Contributions - individuals,420000
Government grants,180000
Program fees - education workshops,150000
Investment income,12000
Salaries - program,310000
Salaries - admin,80000
Salaries - fundraising,45000
Rent (60/25/15 program/admin/fundraising),60000
Total assets EOY,910000
Total liabilities EOY,140000
Net assets without restriction EOY,620000
Net assets with restriction EOY,150000
```

### After extraction + normalization (intermediate)

```json
{
  "ein": "412345678",
  "name": "Example Community Education Fund",
  "exemption": "501(c)(3)",
  "taxYear": 2025,
  "period": { "begin": "2025-01-01", "end": "2025-12-31" },
  "partVIII": {
    "contributions": { "individuals": 420000, "governmentGrants": 180000, "total": 600000 },
    "programServiceRevenue": [{ "activity": "Education workshops", "businessCode": "611710", "amount": 150000 }],
    "investmentIncome": 12000,
    "totalRevenue": 762000
  },
  "partIX": {
    "lines": [
      { "desc": "Salaries and wages", "total": 435000, "program": 310000, "mgmtGeneral": 80000, "fundraising": 45000 },
      { "desc": "Occupancy", "total": 60000, "program": 36000, "mgmtGeneral": 15000, "fundraising": 9000 }
    ],
    "totalExpenses": 495000,
    "columns": { "program": 346000, "mgmtGeneral": 95000, "fundraising": 54000 }
  },
  "partX": {
    "totalAssetsEOY": 910000,
    "totalLiabilitiesEOY": 140000,
    "netAssetsWithoutRestriction": 620000,
    "netAssetsWithRestriction": 150000
  },
  "checks": {
    "grossReceipts": 762000,
    "formRequired": "990",
    "revenueLessExpenses": 267000,
    "netAssetsEOY": 770000,
    "balanceSheetTies": true
  }
}
```

### Output — Form 990 MeF XML (core excerpt)

```xml
<Return xmlns="http://www.irs.gov/efile" returnVersion="2025v1.0">
  <ReturnHeader>
    <TaxPeriodBeginDt>2025-01-01</TaxPeriodBeginDt>
    <TaxPeriodEndDt>2025-12-31</TaxPeriodEndDt>
    <Filer>
      <EIN>412345678</EIN>
      <BusinessName><BusinessNameLine1Txt>Example Community Education Fund</BusinessNameLine1Txt></BusinessName>
    </Filer>
    <ReturnTypeCd>990</ReturnTypeCd>
  </ReturnHeader>
  <ReturnData>
    <IRS990>
      <Organization501c3Ind>X</Organization501c3Ind>
      <CYContributionsGrantsAmt>600000</CYContributionsGrantsAmt>
      <CYProgramServiceRevenueAmt>150000</CYProgramServiceRevenueAmt>
      <CYInvestmentIncomeAmt>12000</CYInvestmentIncomeAmt>
      <CYTotalRevenueAmt>762000</CYTotalRevenueAmt>
      <CYTotalExpensesAmt>495000</CYTotalExpensesAmt>
      <CYRevenuesLessExpensesAmt>267000</CYRevenuesLessExpensesAmt>
      <TotalAssetsEOYAmt>910000</TotalAssetsEOYAmt>
      <TotalLiabilitiesEOYAmt>140000</TotalLiabilitiesEOYAmt>
      <NetAssetsOrFundBalancesEOYAmt>770000</NetAssetsOrFundBalancesEOYAmt>
    </IRS990>
    <IRS990ScheduleA>
      <PublicOrganization170Ind>X</PublicOrganization170Ind>
    </IRS990ScheduleA>
  </ReturnData>
</Return>
```

*Normalisation notes:* the 60/25/15 rent allocation note becomes explicit Part IX columns (36,000 / 15,000 / 9,000); total revenue (600,000 + 150,000 + 12,000 = 762,000), total expenses (435,000 + 60,000 = 495,000) and net assets (910,000 − 140,000 = 770,000 = 620,000 + 150,000) are all **recomputed and cross-checked**; gross receipts 762,000 ≥ $200,000 → full Form 990 required.

---

## Document structure

```
Return (MeF)
├── ReturnHeader (EIN, tax period, officer signature, ReturnTypeCd 990)
└── ReturnData
    ├── IRS990
    │   ├── Part I   Summary (recomputed from VIII/IX/X)
    │   ├── Part III Program service accomplishments (per program: expenses, grants, revenue)
    │   ├── Part VII Officers/directors/key employees & compensation
    │   ├── Part VIII Statement of revenue
    │   ├── Part IX  Functional expenses (3-column allocation)
    │   ├── Part X   Balance sheet (BOY/EOY)
    │   └── Part XII Financial statements & reporting
    ├── IRS990ScheduleA  (public-charity status — required for every 501(c)(3))
    ├── IRS990ScheduleB  (contributors — NOT publicly disclosed)
    └── IRS990ScheduleO  (required narrative overflow)
```

---

## Calculation rules

- **Gross receipts** = Part VIII total revenue *before* netting special-event direct expenses and cost of goods sold — used for the 990 / 990-EZ / 990-N routing.
- **Part IX rows**: program + management & general + fundraising = total, per line and in the column totals.
- **Part X tie-out**: total assets − total liabilities = net assets; EOY net assets = BOY net assets + revenue less expenses ± other changes; BOY equals the prior-year return's EOY.
- **Schedule A public-support test** (170(b)(1)(A)(vi)): public support ÷ total support over the 5-year window ≥ **33⅓ %** (excess contributions from one donor above 2% of total support are excluded from the numerator).
- Recompute every total from the detail; flag any mismatch with the source books.

---

## Validation checklist

- [ ] Correct form in the family (990 vs 990-EZ vs 990-PF) confirmed from recomputed gross receipts and assets
- [ ] Part I summary recomputed from Parts VIII/IX/X — no copied figures
- [ ] Part IX three-column allocation sums to the total column on every line
- [ ] Part X balances: assets = liabilities + net assets; BOY ties to the prior-year return
- [ ] Schedule A attached for a 501(c)(3) and the public-support percentage recomputed
- [ ] Schedule B donor detail kept out of every publicly disclosed part
- [ ] All triggered schedules identified from the governance answers (C, G, J, L, O…)
- [ ] Deadline computed (15th day of 5th month; Form 8868 extension noted); transmitted via an approved MeF provider

*Last updated: 2026-07-04 — 990 MeF schemas change yearly; verify element names, the schedule trigger list and the public-support test details against the current IRS TY schema set and instructions before transmitting.*
