# Build an FFIEC Call Report (XBRL)

## Skill: Convert a US bank's figures into the FFIEC Call Report XBRL instance

**Region:** United States
**Category:** Finance — FFIEC bank regulatory reporting (Call Report)
**Does:** Takes an insured depository institution's balance-sheet and income figures and produces the **FFIEC Call Report** (FFIEC **031 / 041 / 051**, *Consolidated Reports of Condition and Income*) as an **XBRL instance** keyed to **MDRM** data points, for submission through the FFIEC **Central Data Repository (CDR)**.
**Standard:** Federal Financial Institutions Examination Council (FFIEC) · FFIEC 031/041/051 forms & instructions · MDRM (Micro Data Reference Manual) · CDR XBRL taxonomy (quarterly)

> Every US bank files a quarterly **Call Report** with the FFIEC via the **CDR**, on the form for its size and structure: **FFIEC 031** (banks with foreign offices), **FFIEC 041** (domestic-only), or **FFIEC 051** (small domestic banks, streamlined). Each line is an **MDRM** data point (a 4-char prefix + 4-char item code, e.g. `RCFD2170`), submitted as XBRL facts that must pass the CDR **validation and quality edits**. The taxonomy and edits are **updated each quarter** — confirm the current report form, taxonomy and edits before generating.

---

## When this applies

- FDIC-insured commercial banks and savings institutions filing the quarterly Call Report.
- Form selection: **031** (foreign offices), **041** (domestic, larger), **051** (small domestic, eligible).
- Reporting as of the calendar quarter-end; submission window via the CDR after quarter close.

---

## Input data required

| Group | Fields |
|---|---|
| Institution | RSSD ID, FDIC cert, legal name, report form (031/041/051), report date |
| Schedule RC (balance sheet) | cash, securities, loans (net of allowance), premises, total assets; deposits, borrowings, equity |
| Schedule RI (income) | interest income/expense, provision, noninterest income/expense, net income |
| Schedule RC-R | regulatory capital, risk-weighted assets, leverage and risk-based ratios |
| Supporting schedules | RC-C loans, RC-N past due, RC-O assessments (as applicable) |

If a required MDRM line or the report form is unclear, **ask** — do not default a value or guess the form.

---

## Conversion procedure

1. **Read the source** — call-report worksheet / general ledger mapping (CSV/JSON/pasted).
2. **Select the form** — 031 / 041 / 051; this fixes the schedules and MDRM cell set.
3. **Map each figure to its MDRM data point** — prefix (`RCFD`/`RCON`/`RIAD`…) + item code.
4. **Compute totals and ratios** — total assets, total liabilities + equity, leverage and capital ratios; recompute.
5. **Emit the XBRL instance** — context (RSSD entity, period), USD unit, one fact per MDRM cell.
6. **Validate** — well-formedness, then CDR validity and quality edits.

---

## Source → Call Report field map (representative)

| From the source | → MDRM data point |
|---|---|
| Total assets | `RCFD2170` (031) / `RCON2170` (041/051) |
| Total deposits | `RCON2200` |
| Total loans and leases, net | `RCFD2122` |
| Total bank equity capital (RC item 27.a) | `RCFD3210` |
| Net income | `RIAD4340` |
| Common equity tier 1 capital | `RCFAP859` (RC-R) |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → FFIEC CDR taxonomy entry point for the form/quarter
├── xbrli:context        → entity (RSSD scheme) + period (instant=RC, duration=RI)
├── xbrli:unit           → iso4217:USD ; pure (ratios)
└── facts (1..n)         → <cc:RCON2170 contextRef unitRef decimals>value</…>  (MDRM cells)
```

---

## Code tables

### Report forms

| Form | Use |
|---|---|
| FFIEC 031 | Banks with domestic **and** foreign offices |
| FFIEC 041 | Domestic offices only |
| FFIEC 051 | Small domestic banks (eligible; streamlined) |

### MDRM location prefixes

| Prefix | Scope |
|---|---|
| `RCFD` | Consolidated (domestic + foreign) |
| `RCON` | Domestic offices |
| `RIAD` | Income statement (period flow) |

---

## Calculation rules

- **Balance-sheet identity:** total assets (RC line 12) = total liabilities + total equity capital (RC line 28).
- **Net income (RIAD4340)** = net interest income + noninterest income − noninterest expense − provision − taxes ± extraordinary items.
- **Leverage ratio** = tier 1 capital ÷ average total assets; **CET1 / total capital ratios** = capital ÷ risk-weighted assets (RC-R).
- Recompute every total/ratio; flag any schedule that does not foot or cross-foot.

---

## Worked example (Schedule RC/RI — end-to-end)

### Input — call-report worksheet (extract, domestic bank, FFIEC 041)

```
RSSD 1234567, FDIC cert 56789, Sample National Bank, FFIEC 041, report date 2026-03-31
  Cash & balances 60,000,000 ; Securities 240,000,000 ; Loans net 640,000,000 ;
  Premises 20,000,000 ; Other assets 40,000,000  → Total assets 1,000,000,000
  Deposits 860,000,000 ; Borrowings 30,000,000 ; Other liabilities 10,000,000 ;
  Equity 100,000,000  → Total liab + equity 1,000,000,000
  Net interest income 30,000,000 ; Provision 2,000,000 ; Noninterest income 8,000,000 ;
  Noninterest expense 24,000,000 ; Tax 3,000,000  → Net income 9,000,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:cc="http://www.ffiec.gov/xbrl/call/concepts">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.ffiec.gov/xbrl/call/2026-03-31/ffiec-call-041.xsd"/>
  <xbrli:context id="iAt">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.ffiec.gov/cdr/entity">1234567</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2026-03-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:context id="dYtd">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.ffiec.gov/cdr/entity">1234567</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:startDate>2026-01-01</xbrli:startDate><xbrli:endDate>2026-03-31</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="USD"><xbrli:measure>iso4217:USD</xbrli:measure></xbrli:unit>
  <cc:RCON2170 contextRef="iAt" unitRef="USD" decimals="-3">1000000000</cc:RCON2170>
  <cc:RCON2948 contextRef="iAt" unitRef="USD" decimals="-3">900000000</cc:RCON2948>
  <cc:RCON3210 contextRef="iAt" unitRef="USD" decimals="-3">100000000</cc:RCON3210>
  <cc:RIAD4340 contextRef="dYtd" unitRef="USD" decimals="-3">9000000</cc:RIAD4340>
</xbrli:xbrl>
```

Checks shown: total assets `RCON2170` 1,000,000,000 = total liabilities `RCON2948` 900,000,000 + total bank equity capital `RCON3210` 100,000,000 (equal to total equity capital, as the example has no noncontrolling interests); net income `RIAD4340` reported on a year-to-date **duration** context while balance-sheet items use an **instant** context.

---

## Validation checklist

- [ ] Correct **report form** (031/041/051) and **current quarter taxonomy/edits**
- [ ] RSSD ID, FDIC cert and report date present; entity identifier correct
- [ ] Balance sheet **RC line 12 = RC line 29** (total assets = total liabilities and equity capital)
- [ ] RI foots to net income (RIAD4340) on a year-to-date duration context
- [ ] RC-R capital and ratios reconcile (capital ÷ RWA; leverage)
- [ ] Instance well-formed and passes CDR **validity and quality edits**
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-09-27 — FFIEC Call Report forms, the CDR XBRL taxonomy and the validity/quality edits change every quarter; confirm the current report form, MDRM items, taxonomy and edits against FFIEC/CDR instructions before use.*
