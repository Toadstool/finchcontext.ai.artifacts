# Build an EBA COREP / FINREP Return (DPM XBRL)

## Skill: Convert a bank's prudential and financial figures into an EBA COREP/FINREP XBRL instance

**Region:** European Union (EU/EEA-wide)
**Category:** Finance — EBA supervisory reporting (COREP / FINREP)
**Does:** Takes a credit institution's or investment firm's own-funds, capital-ratio and financial-statement figures and produces an **EBA supervisory return** (**COREP** own funds / **FINREP** financial reporting) as a valid **XBRL instance** tagged with the **EBA Data Point Model (DPM) taxonomy**, for submission to the national competent authority under the EBA reporting framework.
**Standard:** CRR (Regulation (EU) 575/2013) · EBA ITS on supervisory reporting (Implementing Regulation (EU) 2021/451) · EBA DPM / XBRL taxonomy (versioned, e.g. 3.x / 4.x)

> EU banks report **COREP** (own funds, capital ratios, large exposures, leverage, liquidity) and **FINREP** (balance sheet, P&L, breakdowns) on the EBA's harmonised templates. Each template cell is one XBRL **fact** addressed by the **Data Point Model**: a metric plus the explicit/typed **dimensions** that locate the cell, reported with **filing indicators** declaring which templates are present. The EBA taxonomy is **versioned and updated** with each reporting framework release — always generate against the framework version your NCA currently accepts, and validate with the EBA validation rules before submission.

---

## When this applies

- Credit institutions and CRR investment firms reporting to their NCA under the EBA ITS.
- COREP at the prescribed remittance frequency (quarterly own funds, plus monthly/quarterly LCR, large exposures, leverage); FINREP for institutions on the applicable accounting basis.
- Solo and consolidated reporting (different scope, same taxonomy).

---

## Input data required

| Group | Fields |
|---|---|
| Institution | LEI, name, NCA, reference date, reporting level (solo/consolidated), accounting framework (IFRS/nGAAP) |
| Own funds (C 01.00) | CET1, AT1, Tier 2 items and deductions; total own funds |
| Ratios (C 03.00) | CET1 ratio, T1 ratio, total capital ratio, total risk exposure amount (TREA) |
| FINREP balance sheet (F 01.01) | assets, liabilities, equity by category |
| FINREP P&L (F 02.00) | interest income/expense, fees, impairment, profit |
| Dimensions | template-specific (counterparty sector, exposure class, currency, maturity…) |
| Filing indicators | which templates are reported (positive/negative) |

If a required cell or its addressing dimension is missing, **ask** — do not default a value or drop a mandatory filing indicator.

---

## Conversion procedure

1. **Read the source** — regulatory own-funds workings, RWA/TREA, and FINREP figures (CSV/JSON/pasted).
2. **Select the entry point** — COREP vs FINREP, solo vs consolidated; this fixes the templates in scope.
3. **Set filing indicators** — declare each in-scope template (`filed="true"`).
4. **Map each value to a DPM data point** — metric concept plus dimensional members.
5. **Build contexts and units** — entity (LEI) + period (instant for stocks, duration for flows); `iso4217` and `pure` units.
6. **Emit the instance** and **validate** — well-formedness, then EBA validation rules (EBA_v*/blocking checks).

---

## Source → return field map (representative)

| From the source | → Cell |
|---|---|
| Common Equity Tier 1 capital | C 01.00, row 0020 |
| Total own funds | C 01.00, row 0010 |
| Total risk exposure amount | C 02.00, row 0010 |
| CET1 capital ratio | C 03.00, row 0010 |
| Total assets | F 01.01, row 0380 |
| Interest income | F 02.00, row 0010 |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → EBA entry point (corep_of.xsd, finrep_ifrs.xsd, …)
├── find:fIndicators     → filing indicators (one filed flag per template)
├── xbrli:context (1..n) → entity (LEI) + period + dimensional scenario
├── xbrli:unit           → iso4217:EUR ; pure (ratios)
└── facts (1..n)         → <eba_met:miNNN contextRef unitRef decimals>value</…>
```

---

## Code tables (illustrative — confirm against the active DPM)

### Reporting entry points

| Entry point | Use |
|---|---|
| `corep_of` | COREP own funds & ratios |
| `corep_lr` | Leverage ratio |
| `finrep_ifrs` | FINREP (IFRS) |
| `large_exposures` | Large exposures (C 26–C 30) |

### Capital tiers (own funds)

| Concept | Meaning |
|---|---|
| CET1 | Common Equity Tier 1 |
| AT1 | Additional Tier 1 |
| T2 | Tier 2 |

---

## Calculation rules

- **Total own funds** = Tier 1 (CET1 + AT1) + Tier 2, after deductions.
- **CET1 ratio** = CET1 capital ÷ TREA; **Total capital ratio** = total own funds ÷ TREA (report components; ratios derived as `pure`).
- **FINREP identity:** total assets = total liabilities + total equity.
- Recompute every total from components; flag any mismatch with the source.

---

## Worked example (C 03.00 capital ratio — end-to-end)

### Input — own-funds working

```
Institution LEI 549300XYZABC12345678, reference date 2025-12-31, consolidated, IFRS
  CET1 capital = 4,200,000,000 ; Total own funds = 5,600,000,000
  Total risk exposure amount (TREA) = 30,000,000,000
  → CET1 ratio = 4,200 / 30,000 = 14.00% ; Total capital ratio = 5,600 / 30,000 = 18.67%
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:find="http://www.eurofiling.info/xbrl/ext/filing-indicators"
            xmlns:eba_met="http://www.eba.europa.eu/xbrl/crr/dict/met">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.eba.europa.eu/eu/fr/xbrl/crr/fws/corep/its-2021-451/2024-03-31/mod/corep_of.xsd"/>
  <find:fIndicators>
    <find:filingIndicator contextRef="c1" filed="true">C_01.00</find:filingIndicator>
    <find:filingIndicator contextRef="c1" filed="true">C_02.00</find:filingIndicator>
    <find:filingIndicator contextRef="c1" filed="true">C_03.00</find:filingIndicator>
  </find:fIndicators>
  <xbrli:context id="c1">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">549300XYZABC12345678</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>
  <xbrli:unit id="pure"><xbrli:measure>xbrli:pure</xbrli:measure></xbrli:unit>
  <eba_met:mi341 contextRef="c1" unitRef="EUR" decimals="-3">4200000000</eba_met:mi341>
  <eba_met:mi342 contextRef="c1" unitRef="EUR" decimals="-3">5600000000</eba_met:mi342>
  <eba_met:mi343 contextRef="c1" unitRef="EUR" decimals="-3">30000000000</eba_met:mi343>
  <eba_met:pi017 contextRef="c1" unitRef="pure" decimals="4">0.1400</eba_met:pi017>
</xbrli:xbrl>
```

Normalisation shown: LEI as the `iso/17442` identifier; monetary facts in whole EUR with `decimals="-3"`; the CET1 ratio carried as a `pure` fact (`0.1400`) and reconciling to CET1 ÷ TREA; one filing indicator per declared template.

---

## Validation checklist

- [ ] Correct **EBA framework / DPM version** and entry point (COREP/FINREP, solo/consolidated)
- [ ] Institution **LEI** used as the entity identifier; reference date correct
- [ ] **Filing indicators** declared for every in-scope template
- [ ] Each cell emitted with correct metric **and** dimensional members; `iso4217` / `pure` units correct
- [ ] Own funds and ratios reconcile (CET1 ÷ TREA); FINREP balance sheet balances
- [ ] Instance well-formed and passes EBA validation rules (no blocking errors)
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the EBA DPM/XBRL taxonomy, template set and validation rules change with each reporting framework release; confirm the current framework version, entry points, template scope and EBA validation rules against the EBA reporting framework and your NCA before use.*
