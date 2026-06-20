# Build ACRA Simplified XBRL Financial Statements

## Skill: Convert financial statements into the ACRA Simplified/Full XBRL format

**Region:** Singapore
**Category:** Finance — ACRA financial-statement filing (XBRL)
**Does:** Takes a Singapore company's financial statements and produces the **ACRA XBRL** instance (**Simplified XBRL** or **Full XBRL**) using the **ACRA Taxonomy**, for filing with the **Accounting and Corporate Regulatory Authority (ACRA)** via **BizFinx / the Seamless Filing tools** alongside the annual return.
**Standard:** Companies Act 1967 · ACRA Filing Requirements & Data Elements · ACRA Taxonomy (versioned) · BizFinx preparation tool / Seamless Filing (SFCP)

> Singapore-incorporated companies (unless exempt, e.g. certain solvent EPCs or those filing under specific frameworks) must file financial statements with ACRA in **XBRL**. Most non-publicly-accountable smaller companies file **Simplified XBRL** (a reduced data set plus the full statements as PDF); larger/publicly-accountable companies file **Full XBRL**. Statements are prepared under **SFRS / SFRS for SE / IFRS**, tagged to the ACRA taxonomy, and validated in **BizFinx** before submission. The taxonomy and tool are **versioned** — confirm the current ACRA taxonomy and filing scope before generating.

---

## When this applies

- Singapore-incorporated companies required to file FS in XBRL with ACRA (with the annual return).
- **Simplified XBRL** — companies that are *not* publicly accountable and are smaller (meeting ACRA's "smaller company" test); **Full XBRL** — others.
- Solvent EPCs and certain companies may be exempt or file FS as PDF — confirm scope first.

---

## Input data required

| Group | Fields |
|---|---|
| Company | UEN, name, period (from/to), presentation currency, accounting standard (SFRS/SFRS for SE/IFRS) |
| Statement of financial position | current/non-current assets and liabilities, equity |
| Income statement | revenue, profit before tax, income tax, profit/loss |
| Disclosures | the ACRA-required data elements for the chosen template (Simplified vs Full) |
| Filing meta | whether consolidated, audited/unaudited, scope of XBRL |

If a mandatory ACRA data element is missing, **ask** — do not omit a required element or guess the filing scope.

---

## Conversion procedure

1. **Read the source** — the financial statements (CSV/JSON/pasted).
2. **Determine scope** — Simplified vs Full XBRL per the company's profile.
3. **Map each value to an ACRA element** — the minimum required elements (Simplified) or the full set.
4. **Build context and unit** — entity = UEN; instant for position, duration for income; presentation currency unit.
5. **Emit the XBRL instance** and prepare in BizFinx.
6. **Validate** — well-formedness, then ACRA/BizFinx validation rules; attach the PDF statements where required.

---

## Source → ACRA element map (representative)

| From the source | → ACRA element |
|---|---|
| Revenue | `Revenue` |
| Profit before tax | `ProfitLossBeforeTaxation` |
| Income tax expense | `TaxExpenseBenefit` |
| Profit/loss for the period | `ProfitLoss` |
| Total assets | `Assets` |
| Total equity | `Equity` |

*(Element names are illustrative; use the active ACRA taxonomy concepts.)*

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → ACRA taxonomy entry point (Simplified or Full)
├── xbrli:context        → entity (UEN) + period (instant=SFP, duration=income)
├── xbrli:unit           → iso4217:SGD (or presentation currency)
└── facts (1..n)         → <acra:Revenue contextRef unitRef decimals>value</…>
```

---

## Code tables

### Filing scope

| Scope | Use |
|---|---|
| Simplified XBRL | Smaller, non-publicly-accountable companies (reduced element set + PDF FS) |
| Full XBRL | Larger / publicly-accountable companies (full element set) |

### Accounting standard

| Value | Meaning |
|---|---|
| `SFRS` | Singapore Financial Reporting Standards |
| `SFRS for SE` | SFRS for Small Entities |
| `IFRS` | IFRS as issued by the IASB |

---

## Calculation rules

- **SFP identity:** total assets = total liabilities + total equity.
- **Profit/loss** = revenue − expenses − tax (continuing + discontinued as applicable).
- Currency and scale consistent; tagged values reconcile to the signed financial statements.
- Recompute totals from components; flag any mismatch.

---

## Worked example (Simplified XBRL — end-to-end)

### Input — financial statements (SGD)

```
UEN 201912345A, Sample Pte Ltd, FY 2025-01-01 to 2025-12-31, SGD, SFRS for SE, unaudited
  Revenue 4,800,000 ; Profit before tax 620,000 ; Income tax 105,400 ; Profit 514,600
  Total assets 3,200,000 ; Total liabilities 1,500,000 ; Total equity 1,700,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:acra="http://www.acra.gov.sg/taxonomy/2025/sg-fr">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.acra.gov.sg/taxonomy/2025/sg-fr/simplified-entry.xsd"/>
  <xbrli:context id="iSFP">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.acra.gov.sg/UEN">201912345A</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:context id="dInc">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.acra.gov.sg/UEN">201912345A</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:startDate>2025-01-01</xbrli:startDate><xbrli:endDate>2025-12-31</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="SGD"><xbrli:measure>iso4217:SGD</xbrli:measure></xbrli:unit>
  <acra:Revenue contextRef="dInc" unitRef="SGD" decimals="0">4800000</acra:Revenue>
  <acra:ProfitLoss contextRef="dInc" unitRef="SGD" decimals="0">514600</acra:ProfitLoss>
  <acra:Assets contextRef="iSFP" unitRef="SGD" decimals="0">3200000</acra:Assets>
  <acra:Equity contextRef="iSFP" unitRef="SGD" decimals="0">1700000</acra:Equity>
</xbrli:xbrl>
```

Checks shown: UEN as the entity identifier; total assets 3,200,000 = liabilities 1,500,000 + equity 1,700,000; income items on a **duration** context, SFP items on an **instant** context; amounts in absolute SGD (`decimals="0"`).

---

## Validation checklist

- [ ] Correct **filing scope** (Simplified vs Full XBRL) and **current ACRA taxonomy version**
- [ ] **UEN** used as the entity identifier; period and currency correct
- [ ] All required ACRA data elements tagged; **total assets = total liabilities + total equity**
- [ ] Instant vs duration contexts correct; currency/scale consistent
- [ ] Tagged values reconcile to the signed financial statements; PDF FS attached where required
- [ ] Instance well-formed and passes **BizFinx / ACRA validation** before submission
- [ ] Recomputed totals match the statements, or discrepancies flagged

---

*Last updated: 2026-06-20 — the ACRA Taxonomy, the Simplified/Full XBRL filing scope and the BizFinx/Seamless Filing tools are updated periodically; confirm the current taxonomy version, filing applicability and data elements against ACRA guidance before use.*
