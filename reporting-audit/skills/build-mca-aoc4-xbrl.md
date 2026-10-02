# Build the MCA AOC-4 XBRL Financial Statements

## Skill: Convert annual accounts into the MCA AOC-4 XBRL instance (C&I taxonomy)

**Region:** India
**Category:** Finance — MCA financial-statement filing (AOC-4 XBRL)
**Does:** Takes a company's annual financial statements and produces the **AOC-4 XBRL** instance tagged with the **MCA Commercial & Industrial (C&I) taxonomy**, for filing the financial statements with the Indian **Registrar of Companies (RoC)** under the Companies Act, 2013.
**Standard:** Companies Act, 2013 (s.137) · Companies (Filing of Documents and Forms in XBRL) Rules, 2015 · MCA C&I / Ind-AS taxonomy · MCA21 validation tool

> Certain companies must file their financial statements with the RoC in **XBRL** via form **AOC-4 XBRL** (others file AOC-4 / AOC-4 CFS). XBRL filing applies to listed companies and their subsidiaries, companies with paid-up capital ≥ ₹5 crore or turnover ≥ ₹100 crore, and companies required to prepare statements under the **Ind-AS** rules. Each statement line is tagged to an MCA taxonomy element; the instance must pass the **MCA21 XBRL validation tool** and be pre-scrutinised before upload. Taxonomies (C&I vs Ind-AS) and the validation tool are **versioned** — confirm the applicable taxonomy and tool version before generating.

---

## When this applies

- Companies in the XBRL-filing class (listed + subsidiaries; capital/turnover thresholds; Ind-AS companies), excluding banking, insurance, power and NBFC companies governed by their own rules.
- Annual filing of audited financial statements with the RoC within the statutory period after the AGM.
- Choose the **C&I** taxonomy (AS) or the **Ind-AS** taxonomy per the company's accounting framework.

---

## Input data required

| Group | Fields |
|---|---|
| Company | CIN, name, CIN-based RoC, financial year (from/to), currency, level of rounding |
| Balance Sheet | equity & liabilities, assets (Schedule III, Division I/II) line values |
| Statement of P&L | revenue, expenses, tax, profit for the period |
| Notes | mandatory tagged disclosures (share capital, borrowings, related party, etc.) |
| Audit | auditor details, audit report, board report references |
| Taxonomy mapping | the MCA element for each line; context (entity CIN, period, unit ₹) |

If a mandatory tagged element (e.g. total assets, profit for the year) is missing or unmapped, **ask** — do not omit a required tag or invent a value.

---

## Conversion procedure

1. **Read the source** — audited financials (Schedule III format) as CSV/JSON/pasted figures.
2. **Select the taxonomy** — C&I (AS) or Ind-AS, per the company's framework.
3. **Map each line to an MCA element** — balance sheet, P&L, and mandatory notes.
4. **Build contexts and the unit** — entity = CIN; instant for balance sheet, duration for P&L; unit INR with the rounding level.
5. **Emit the XBRL instance** and run **pre-scrutiny**.
6. **Validate** — well-formedness, then the MCA21 XBRL validation tool (business rules + pre-scrutiny).

---

## Source → AOC-4 element map (representative)

| From the source | → MCA element |
|---|---|
| Total equity and liabilities | `in-capmkt:EquityAndLiabilities` |
| Total assets | `in-capmkt:Assets` |
| Revenue from operations | `in-capmkt:RevenueFromOperations` |
| Profit before tax | `in-capmkt:ProfitBeforeTax` |
| Profit (loss) for the period | `in-capmkt:ProfitLossForPeriod` |
| Paid-up share capital | `in-capmkt:IssuedCapital` |

*(Element names are illustrative; use the active MCA taxonomy's concepts.)*

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → MCA C&I (or Ind-AS) taxonomy entry point
├── xbrli:context        → entity (CIN) + period (instant=BS, duration=P&L)
├── xbrli:unit           → iso4217:INR ; pure (ratios/shares as appropriate)
└── facts (1..n)         → <in-capmkt:Assets contextRef unitRef decimals>value</…>
```

---

## Code tables

### Taxonomy selection

| Taxonomy | Use |
|---|---|
| C&I (Commercial & Industrial) | Companies on Accounting Standards (AS), Schedule III Division I |
| Ind-AS | Companies on Ind-AS, Schedule III Division II |

### Level of rounding

| Value | Meaning |
|---|---|
| `Actual` | Figures in absolute rupees |
| `Thousands` / `Lakhs` / `Millions` / `Crores` | Reported scale |

---

## Calculation rules

- **Balance-sheet identity:** total equity and liabilities = total assets.
- **Profit for the period** = revenue − expenses − tax (continuing + discontinued as applicable).
- Unit/scale consistent across the instance; tagged values reconcile to the audited face statements.
- Recompute totals from components; flag any mismatch with the audited statements.

---

## Worked example (balance sheet + P&L — end-to-end)

### Input — audited financials (₹, in lakhs)

```
CIN L99999MH2000PLC123456, Sample Industries Ltd, FY 2025-04-01 to 2026-03-31, INR, Lakhs, Ind-AS
  Equity 8,500 ; Non-current liabilities 3,200 ; Current liabilities 2,300 → Equity & liabilities 14,000
  Non-current assets 9,000 ; Current assets 5,000 → Assets 14,000
  Revenue from operations 22,000 ; Total expenses 18,500 ; Profit before tax 3,500 ;
  Tax 900 → Profit for the period 2,600
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:in-capmkt="http://www.mca.gov.in/XBRL/2025/IndAS/CnI">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.mca.gov.in/XBRL/2025/IndAS/CnI/IndAS-CnI-entry.xsd"/>
  <xbrli:context id="iBS">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.mca.gov.in/CIN">L99999MH2000PLC123456</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2026-03-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:context id="dPL">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.mca.gov.in/CIN">L99999MH2000PLC123456</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:startDate>2025-04-01</xbrli:startDate><xbrli:endDate>2026-03-31</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="INR"><xbrli:measure>iso4217:INR</xbrli:measure></xbrli:unit>
  <in-capmkt:EquityAndLiabilities contextRef="iBS" unitRef="INR" decimals="-5">1400000000</in-capmkt:EquityAndLiabilities>
  <in-capmkt:Assets contextRef="iBS" unitRef="INR" decimals="-5">1400000000</in-capmkt:Assets>
  <in-capmkt:RevenueFromOperations contextRef="dPL" unitRef="INR" decimals="-5">2200000000</in-capmkt:RevenueFromOperations>
  <in-capmkt:ProfitLossForPeriod contextRef="dPL" unitRef="INR" decimals="-5">260000000</in-capmkt:ProfitLossForPeriod>
</xbrli:xbrl>
```

Checks shown: figures converted from lakhs to absolute rupees (14,000 lakh → 1,400,000,000) and tagged at `decimals="-5"`; balance sheet balances (Equity & Liabilities = Assets); balance-sheet items use an **instant** context, P&L items a **duration** context.

---

## Validation checklist

- [ ] Correct **taxonomy** (C&I vs Ind-AS) and **current MCA taxonomy/tool version**
- [ ] **CIN** used as the entity identifier; financial year and rounding correct
- [ ] All mandatory balance-sheet, P&L and note elements tagged; **total equity & liabilities = total assets**
- [ ] Instant vs duration contexts correct; INR unit and scale consistent
- [ ] Tagged values reconcile to the audited face statements
- [ ] Instance well-formed and passes the **MCA21 XBRL validation tool** + pre-scrutiny
- [ ] Recomputed totals match the audited statements, or discrepancies flagged

---

*Last updated: 2026-06-20 — the MCA XBRL taxonomies (C&I / Ind-AS), the AOC-4 XBRL filing class and the MCA21 validation tool are updated periodically; confirm the applicable taxonomy, filing applicability and tool version against MCA21 guidance before use.*
