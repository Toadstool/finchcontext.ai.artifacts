# Build a NAIC Statutory Annual Statement Dataset

## Skill: Convert a US insurer's statutory accounts into the NAIC Annual/Quarterly Statement dataset

**Region:** United States
**Category:** Insurance — NAIC statutory financial reporting
**Does:** Takes a US insurer's statutory-basis (SAP) financial figures and produces the **NAIC Annual Statement** "blank" as a structured dataset — the Assets, Liabilities/Surplus, and Statement of Income pages plus key supporting schedules — ready for conversion to the NAIC electronic-filing format and submission to the domiciliary state and the NAIC.
**Standard:** NAIC *Accounting Practices and Procedures Manual* (SSAPs / Statutory Accounting) · NAIC Annual Statement Instructions & Blanks · state insurance codes

> US insurers file a **statutory** (not GAAP) financial statement — the NAIC **Annual Statement** (and quarterly statements) on the blank for their type: **P&C (Property/Casualty)**, **Life/Fraternal**, **Health**, or **Title**. Filing is electronic to the NAIC and the state of domicile, with column-and-line "blanks" defined by the NAIC. The **blanks and SSAP guidance change annually** — confirm the current year's Annual Statement Instructions and the correct blank type before generating, and reconcile to the audited statutory statements.

---

## When this applies

- Admitted US insurers filing the statutory Annual Statement (due **March 1**) and Quarterly Statements (due **May 15 / Aug 15 / Nov 15**).
- Blank type chosen by line of business: **P&C**, **Life**, **Health**, **Title**, **Fraternal**.
- The dataset feeds the insurer's NAIC electronic filing and supports rating-agency and regulator review (RBC, IRIS ratios).

---

## Input data required

| Group | Fields |
|---|---|
| Company | NAIC company code, FEIN, legal name, state of domicile, statement type/year/quarter |
| Assets (Page 2) | bonds, stocks, cash & short-term, investment income due/accrued, premiums receivable, reinsurance recoverable, total admitted assets |
| Liabilities/Surplus (Page 3) | loss & LAE reserves (P&C) or aggregate reserves (Life), unearned premium, ceded reinsurance payable, capital & surplus |
| Income (Page 4) | premiums earned, losses incurred, LAE, underwriting expenses, net investment income, net income |
| Schedule T | premiums written by state/jurisdiction |
| Reconciliation | prior-year surplus → current-year surplus walk; cash flow |

If a required line (e.g. total admitted assets, surplus as regards policyholders) is missing or does not foot, **ask** or flag — do not silently force a balance.

---

## Conversion procedure

1. **Read the source** — statutory trial balance / SAP financials as CSV, JSON or pasted figures.
2. **Select the blank** — P&C / Life / Health / Title / Fraternal; this fixes the page/line model.
3. **Map figures to NAIC pages and lines** — Assets (Page 2), Liabilities & Surplus (Page 3), Statement of Income (Page 4), plus Schedule T.
4. **Compute the statutory totals** — total admitted assets; total liabilities; surplus as regards policyholders; net income; recompute, never copy.
5. **Emit the dataset** — a structured representation keyed by page/line for transform into the NAIC electronic-filing format.
6. **Validate** — balance-sheet equation, surplus reconciliation, Schedule T premium tie-out.

---

## Source → NAIC blank field map (P&C, representative)

| From the source | → NAIC page / line |
|---|---|
| Bonds (Schedule D) | Assets Page 2, Line 1 |
| Total admitted assets | Assets Page 2, Line 28 |
| Losses (unpaid) | Liabilities Page 3, Line 1 |
| Loss adjustment expenses | Liabilities Page 3, Line 3 |
| Unearned premiums | Liabilities Page 3, Line 9 |
| Surplus as regards policyholders | Liabilities Page 3, Line 37 |
| Premiums earned | Income Page 4, Line 1 |
| Losses incurred | Income Page 4, Line 2 |
| Net income | Income Page 4, Line 20 |
| Direct premiums written by state | Schedule T |

---

## Document structure (dataset)

```
AnnualStatement
├── Company            (NAIC code, FEIN, domicile, type, year/quarter)
├── Assets             (Page 2 lines)
├── LiabilitiesSurplus (Page 3 lines)
├── StatementOfIncome  (Page 4 lines)
├── CapitalSurplusAccount (prior surplus → current surplus walk)
└── ScheduleT          (premiums written by jurisdiction)
```

---

## Code tables

### Statement (blank) types

| Code | Blank |
|---|---|
| `P` | Property/Casualty |
| `L` | Life/Annuity |
| `H` | Health |
| `T` | Title |
| `F` | Fraternal |

### Filing periods

| Code | Period | Due |
|---|---|---|
| `A` | Annual | March 1 |
| `Q1`/`Q2`/`Q3` | Quarterly | May 15 / Aug 15 / Nov 15 |

---

## Calculation rules

- **Total admitted assets** = Σ admitted asset lines (non-admitted assets excluded per SSAP).
- **Balance-sheet identity:** Total admitted assets = Total liabilities + Surplus as regards policyholders.
- **Surplus walk:** prior-year surplus + net income + change in unrealized gains ± changes in non-admitted/provision/reinsurance ± capital changes − dividends = current-year surplus.
- **Schedule T tie:** Σ direct premiums written by state = direct premiums written on the Income/Underwriting & Investment Exhibit.
- Recompute every total; flag any line that does not foot or balance.

---

## Worked example (P&C, end-to-end)

### Input — statutory trial balance (extract)

```
NAIC code 12345, FEIN 81-2345678, Sample Mutual Insurance Co, domicile OH, 2025 Annual, P&C
  Bonds 84,000,000 ; Common stocks 12,000,000 ; Cash & short-term 6,500,000 ;
  Premiums receivable 9,000,000 ; Reinsurance recoverable 3,500,000 → admitted assets 115,000,000
  Loss reserves 48,000,000 ; LAE reserves 7,000,000 ; Unearned premium 22,000,000 ;
  Other liabilities 8,000,000 → liabilities 85,000,000
  Surplus as regards policyholders 30,000,000
  Premiums earned 70,000,000 ; Losses incurred 41,000,000 ; LAE 6,000,000 ;
  Underwriting expenses 18,000,000 ; Net investment income 4,200,000 → Net income 6,200,000... (pre-tax 9,200,000; tax 3,000,000)
```

### Output — dataset

```xml
<?xml version="1.0" encoding="UTF-8"?>
<AnnualStatement>
  <Company naicCode="12345" fein="81-2345678" type="P" year="2025" period="A" domicile="OH">
    <Name>Sample Mutual Insurance Company</Name>
  </Company>
  <Assets>
    <Line number="1" label="Bonds">84000000</Line>
    <Line number="2" label="CommonStocks">12000000</Line>
    <Line number="5" label="CashAndShortTerm">6500000</Line>
    <Line number="15" label="PremiumsReceivable">9000000</Line>
    <Line number="16" label="ReinsuranceRecoverable">3500000</Line>
    <Line number="28" label="TotalAdmittedAssets">115000000</Line>
  </Assets>
  <LiabilitiesSurplus>
    <Line number="1" label="LossesUnpaid">48000000</Line>
    <Line number="3" label="LossAdjustmentExpenses">7000000</Line>
    <Line number="9" label="UnearnedPremiums">22000000</Line>
    <Line number="25" label="OtherLiabilities">8000000</Line>
    <Line number="26" label="TotalLiabilities">85000000</Line>
    <Line number="37" label="SurplusAsRegardsPolicyholders">30000000</Line>
  </LiabilitiesSurplus>
  <StatementOfIncome>
    <Line number="1" label="PremiumsEarned">70000000</Line>
    <Line number="2" label="LossesIncurred">41000000</Line>
    <Line number="3" label="LossAdjustmentExpensesIncurred">6000000</Line>
    <Line number="4" label="OtherUnderwritingExpenses">18000000</Line>
    <Line number="11" label="NetInvestmentIncomeEarned">4200000</Line>
    <Line number="16" label="FederalIncomeTaxIncurred">3000000</Line>
    <Line number="20" label="NetIncome">6200000</Line>
  </StatementOfIncome>
  <ScheduleT>
    <Jurisdiction state="OH"><DirectPremiumsWritten>52000000</DirectPremiumsWritten></Jurisdiction>
    <Jurisdiction state="IN"><DirectPremiumsWritten>18000000</DirectPremiumsWritten></Jurisdiction>
  </ScheduleT>
</AnnualStatement>
```

Checks shown: admitted assets 115,000,000 = liabilities 85,000,000 + surplus 30,000,000; net income = 70,000,000 − 41,000,000 − 6,000,000 − 18,000,000 + 4,200,000 − 3,000,000 = 6,200,000; Schedule T (52,000,000 + 18,000,000) = 70,000,000, matching premiums earned in this simplified example — Schedule T strictly ties to *direct premiums written* on the Underwriting & Investment Exhibit, a figure distinct from premiums earned whenever the unearned premium reserve changes during the period.

---

## Validation checklist

- [ ] Correct **blank type** (P&C/Life/Health/Title/Fraternal) and **current statement year** instructions used
- [ ] NAIC company code, FEIN, domicile, statement period present
- [ ] **Total admitted assets = total liabilities + surplus as regards policyholders**
- [ ] Statement of Income foots to net income; non-admitted assets excluded per SSAP
- [ ] Surplus walk reconciles prior-year to current-year surplus
- [ ] **Schedule T** premiums written tie to the Income/Underwriting exhibit
- [ ] Dataset ready for the NAIC electronic-filing transform; figures reconcile to audited statutory statements

---

*Last updated: 2026-09-27 — NAIC Annual Statement blanks, line numbers and SSAP guidance change every filing year; confirm the current NAIC Annual Statement Instructions, the correct blank type, and your state's filing requirements before use.*
