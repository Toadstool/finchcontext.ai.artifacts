# Tag an IFRS 17 Insurance Disclosure (ESEF Inline XBRL)

## Skill: Convert an insurer's IFRS 17 financial statements into ESEF Inline-XBRL tagging

**Region:** European Union (EU/EEA-wide)
**Category:** Insurance — IFRS 17 disclosure in ESEF (Inline XBRL)
**Does:** Takes a listed insurer's **IFRS 17** consolidated financial statements and produces the **ESEF** Annual Financial Report as **XHTML** with the insurance figures **tagged in Inline XBRL** using the **IFRS Accounting Taxonomy** (IFRS 17 elements) within the ESEF framework, for filing with the national Officially Appointed Mechanism (OAM).
**Standard:** IFRS 17 *Insurance Contracts* · IFRS Accounting Taxonomy (IFRS 17 elements) · Commission Delegated Regulation (EU) 2019/815 (ESEF) · ESMA reporting manual

> Listed insurers preparing IFRS consolidated statements report under **IFRS 17**, and as issuers on EU-regulated markets they must file in **ESEF**: an **XHTML** report whose primary statements are **iXBRL-tagged** using the IFRS taxonomy, with **block tagging** of notes phased in. IFRS 17 introduces concepts the tagging must reflect — **insurance contract liabilities**, the **Contractual Service Margin (CSM)**, the **risk adjustment for non-financial risk**, and the liability roll-forward. The IFRS taxonomy and ESEF scope are **versioned and updated annually** — confirm the applicable taxonomy version and ESMA manual before generating.

---

## When this applies

- Insurers with securities admitted to trading on an EU-regulated market, preparing **IFRS 17** consolidated statements.
- Annual financial report filed with the home Member State's OAM within the Transparency-Directive deadline.
- Mandatory iXBRL tagging of primary statements; **block tagging** of notes (including key IFRS 17 disclosures) per the in-scope period.

---

## Input data required

| Group | Fields |
|---|---|
| Issuer | LEI, name, reporting period, presentation currency, IFRS basis |
| Statement of financial position | insurance contract assets/liabilities, reinsurance contract held assets/liabilities, investments |
| Statement of financial performance | insurance revenue, insurance service expenses, insurance service result, insurance finance income/expense |
| IFRS 17 movement analyses | CSM roll-forward, risk-adjustment movement, LRC/LIC reconciliations |
| Taxonomy mapping | the IFRS element for each line; **extension** concepts **anchored** to the nearest standard element |
| Context | entity (LEI scheme), period (instant/duration), unit (currency, decimals/scale) |

If a mandatory IFRS 17 line (insurance contract liability, CSM) is missing or unmapped, **ask** — do not omit a required disclosure or invent a value.

---

## Conversion procedure

1. **Read the source** — the IFRS 17 statements and disclosure notes (XHTML draft + figures).
2. **Map IFRS 17 lines to taxonomy elements** — `ifrs-full:InsuranceContractLiabilities`, revenue/service expense/finance result elements, and CSM/risk-adjustment movement concepts.
3. **Create extensions only when needed** and **anchor** each to the closest standard IFRS element.
4. **Build contexts and units** — instant for position, duration for performance; LEI entity identifier; presentation currency unit.
5. **Tag** each face line as `ix:nonFraction` (numeric) / `ix:nonNumeric` (text), with correct sign, decimals and scale; **block-tag** the IFRS 17 notes in scope.
6. **Validate** — XHTML validity, then ESEF/ESMA conformance with the IFRS 17 taxonomy.

---

## Source → ESEF/IFRS 17 element map (representative)

| From the source | → IFRS element |
|---|---|
| Insurance contract liabilities | `ifrs-full:InsuranceContractLiabilities` |
| Reinsurance contract held assets | `ifrs-full:ReinsuranceAssets` (or IFRS 17 held element) |
| Insurance revenue | `ifrs-full:InsuranceRevenue` |
| Insurance service expenses | `ifrs-full:InsuranceServiceExpensesFromInsuranceContractsIssued` |
| Insurance service result | `ifrs-full:InsuranceServiceResult` |
| Insurance finance income/expenses | `ifrs-full:InsuranceFinanceIncomeExpenses` |
| Contractual Service Margin movement | CSM roll-forward elements / issuer extension (anchored) |

---

## Structure (Inline XBRL in XHTML)

```
report.xhtml
├── <html xmlns:ix=... xmlns:ifrs-full=... xmlns:xbrli=...>
├── ix:header
│   ├── ix:references   (schemaRef → issuer extension .xsd → IFRS/ESEF entry point)
│   └── ix:resources    (xbrli:context [LEI + period], xbrli:unit [iso4217:EUR])
└── <body> human-readable report with inline facts:
    └── <ix:nonFraction name="ifrs-full:InsuranceContractLiabilities" .../>
```

Extension concepts (e.g. a bespoke CSM-movement line) live in the issuer taxonomy and **must be anchored** to the nearest wider/narrower standard element.

---

## Tagging rules

- **Primary statements:** tag every IFRS 17 line as an individual fact with the correct **sign** (liabilities/expenses per the element's balance).
- **CSM and risk adjustment:** tag the roll-forward/movement lines; where no standard element fits, create an **anchored** extension.
- **Notes:** apply **block tagging** to the mandatory IFRS 17 disclosure notes for the period.
- **Contexts/units:** instant for position, duration for performance; consistent `scale`/`decimals`; displayed and tagged values reconcile.

---

## Worked example (one tagged IFRS 17 line)

```html
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
      xmlns:ifrs-full="https://xbrl.ifrs.org/taxonomy/2025-03-27/ifrs-full"
      xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
      xmlns:xbrli="http://www.xbrl.org/2003/instance"
      xmlns:link="http://www.xbrl.org/2003/linkbase"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xmlns:iso4217="http://www.xbrl.org/2003/iso4217">
  <head><ix:header>
    <ix:references><link:schemaRef xlink:type="simple" xlink:href="insurer-2025.xsd"/></ix:references>
    <ix:resources>
      <xbrli:context id="AsAt2025">
        <xbrli:entity><xbrli:identifier scheme="http://standards.iso.org/iso/17442">529900T8BM49AURSDO55</xbrli:identifier></xbrli:entity>
        <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
      </xbrli:context>
      <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>
    </ix:resources>
  </ix:header></head>
  <body>
    <p>Insurance contract liabilities:
      <ix:nonFraction name="ifrs-full:InsuranceContractLiabilities" contextRef="AsAt2025"
                      unitRef="EUR" decimals="-6" scale="6"
                      format="ixt:num-dot-decimal">2,480</ix:nonFraction> million
    </p>
  </body>
</html>
```

Normalisation shown: LEI used as the `iso/17442` entity identifier; the figure displayed as `2,480` million is tagged with `scale="6"` and `decimals="-6"` so the reported value is EUR 2,480,000,000; an instant context is used because the line is a balance-sheet item.

---

## Validation checklist

- [ ] Report is valid **XHTML**; issuer **LEI** used as the entity identifier scheme
- [ ] All IFRS 17 primary-statement lines tagged with correct IFRS elements, signs, units, decimals/scale
- [ ] CSM and risk-adjustment movements tagged; extensions created only when needed and **anchored**
- [ ] Mandatory IFRS 17 **note block tagging** applied for the period
- [ ] Contexts (instant/duration) and units consistent; tagged values reconcile to the face statements
- [ ] Passes ESEF/ESMA conformance (Arelle or OAM validator) against the correct **IFRS taxonomy version**

---

*Last updated: 2026-09-27 — the IFRS Accounting Taxonomy (IFRS 17 elements), ESEF block-tagging scope and the ESMA reporting manual are updated annually; confirm the applicable taxonomy version, anchoring/block-tagging scope and your national OAM filing rules before use.*
