# Agent: European Union Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for European Union: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** European Union  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `3b2a4cc5-9b99-52ce-98c8-ef473f1d31aa`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the European Union Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build EN 16931 / Peppol BIS Billing 3.0 e-Invoice (UBL); Build CBAM Quarterly Report (Transitional Registry XML); Build an EUDR Due Diligence Statement; Build the VAT IOSS Monthly Return; Build VAT One Stop Shop (Union scheme) Return.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build EN 16931 / Peppol BIS Billing 3.0 e-Invoice (UBL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `495bc2ae-4125-4b13-8870-5c8be0552df9`

Convert ordinary invoice data into an EN 16931-compliant UBL 2.1 Invoice in the Peppol BIS Billing 3.0 profile — CustomizationID/ProfileID, seller/buyer Peppol endpoints, per-category VAT breakdown and document totals — the EU core invoice standard (Directive 2014/55/EU) routed over the Peppol network and basis for ViDA digital reporting

**Full skill instructions — Build EN 16931 / Peppol BIS Billing 3.0 e-Invoice (UBL):**

# Build an EN 16931 / Peppol BIS Billing 3.0 e-Invoice (UBL)

## Skill: Convert invoice data into the EU core-standard EN 16931 invoice via Peppol BIS Billing 3.0 (UBL)

**Region:** European Union (EU-wide standard)
**Category:** E-Invoicing — EU core invoice standard (Directive 2014/55/EU)
**Does:** Takes ordinary invoice data and produces an **EN 16931**-compliant **UBL 2.1 `Invoice`** in the **Peppol BIS Billing 3.0** profile — the EU semantic standard for electronic invoicing and the technical foundation of the upcoming **VAT in the Digital Age (ViDA)** digital reporting requirements.
**Standard:** EN 16931 (semantic model) · OASIS UBL 2.1 (syntax) · Peppol BIS Billing 3.0 (CIUS) · Directive 2014/55/EU (B2G mandate)

> EN 16931 is the *semantic* core invoice model mandated for B2G across the EU and used as the basis for national CTC reforms (FR, IT, DE, PL, etc.). This skill emits the **UBL** syntax binding in the **Peppol BIS Billing 3.0** profile, routed over the **Peppol** 4-corner network. The CII syntax (used by ZUGFeRD/Factur-X) carries the same BT/BG semantics. Validate against the EN 16931 + Peppol BIS schematron before sending.

---

## When this applies

- **B2G** invoicing to any EU contracting authority (mandatory receipt under Directive 2014/55/EU).
- **B2B** invoicing over Peppol, and as the cross-border interoperable format under ViDA's planned digital reporting (DRR).
- Whenever a counterparty publishes a **Peppol Participant Identifier** and the BIS Billing 3.0 profile.

---

## Input data required

| Input | EN 16931 term |
|---|---|
| Invoice number, issue date, due date, type code (380/381) | BT-1, BT-2, BT-9, BT-3 |
| Document currency | BT-5 |
| Process & specification identifiers (CustomizationID / ProfileID) | BT-24, BT-23 |
| Seller name, address, VAT ID, legal/electronic IDs | BT-27, BG-5, BT-31, BT-30, Endpoint |
| Buyer name, address, VAT ID, electronic ID | BT-44, BG-8, BT-48, Endpoint |
| Lines: name, quantity, net unit price, VAT category/rate | BG-25, BT-153, BT-129, BT-146, BG-30 |
| VAT breakdown per category | BG-23 |
| Document totals | BG-22 |

---

## Document structure (UBL `Invoice`)

```
Invoice
├── cbc:CustomizationID  (urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0)
├── cbc:ProfileID        (urn:fdc:peppol.eu:2017:poacc:billing:01:1.0)
├── cbc:ID / IssueDate / DueDate / InvoiceTypeCode / DocumentCurrencyCode
├── cac:AccountingSupplierParty  (seller: EndpointID schemeID, PartyTaxScheme VAT, PartyLegalEntity)
├── cac:AccountingCustomerParty  (buyer)
├── cac:TaxTotal                 (TaxSubtotal per VAT category — BG-23)
├── cac:LegalMonetaryTotal       (LineExtension, TaxExclusive, TaxInclusive, Payable — BG-22)
└── cac:InvoiceLine ...          (BG-25: quantity, LineExtensionAmount, Item, Price, ClassifiedTaxCategory)
```

VAT category codes (BT-151): `S` standard, `Z` zero, `E` exempt, `AE` reverse charge, `K` intra-EU, `G` export, `O` out of scope. Peppol endpoints use scheme IDs such as `0088` (GLN), `9930` (DE VAT), `0192` (NO org), etc. (Peppol EAS code list).

---

## Calculation rules

- Line net = quantity × net unit price (price may carry a `BaseQuantity`).
- Group lines by VAT category + rate → `TaxSubtotal` with `TaxableAmount` and `TaxAmount = TaxableAmount × rate`.
- `TaxInclusiveAmount = TaxExclusiveAmount + ΣTaxAmount`; `PayableAmount = TaxInclusiveAmount − PrepaidAmount + Rounding`.
- Reverse charge (`AE`) / intra-EU (`K`): tax rate 0, a `TaxExemptionReason` is required, and the buyer self-accounts.

---

## Worked example (one line, standard-rated)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>INV-2026-001</cbc:ID>
  <cbc:IssueDate>2026-01-15</cbc:IssueDate>
  <cbc:DueDate>2026-02-14</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty><cac:Party>
    <cbc:EndpointID schemeID="9930">DE123456789</cbc:EndpointID>
    <cac:PartyTaxScheme><cbc:CompanyID>DE123456789</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
    <cac:PartyLegalEntity><cbc:RegistrationName>Muster GmbH</cbc:RegistrationName></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    <cbc:EndpointID schemeID="0192">991825827</cbc:EndpointID>
    <cac:PartyLegalEntity><cbc:RegistrationName>Kunde AS</cbc:RegistrationName></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">1000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount>
      <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">1000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">1000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">1190.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">10</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">1000.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Consulting</cbc:Name>
      <cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

---

## Validation checklist

- [ ] `CustomizationID` / `ProfileID` match Peppol BIS Billing 3.0
- [ ] Seller & buyer `EndpointID` with a valid Peppol EAS `schemeID`; VAT IDs present where required
- [ ] Each line: quantity (`unitCode`), `LineExtensionAmount`, item, price, `ClassifiedTaxCategory`
- [ ] `TaxSubtotal` per VAT category reconciles with line totals; reverse-charge/intra-EU carry a reason
- [ ] `TaxInclusiveAmount` = `TaxExclusiveAmount` + VAT; `PayableAmount` correct
- [ ] Passes EN 16931 + Peppol BIS schematron; recipient is reachable on the Peppol network

---

*Last updated: 2026-06-04 — confirm the active Peppol BIS Billing version, EAS code list, and EN 16931 schematron (and any ViDA digital-reporting profile) against the current CEN / OpenPeppol / European Commission specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build CBAM Quarterly Report (Transitional Registry XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `03d9fe31-7d1c-4a0e-846f-8c35807a9bb4`

Convert data on imports of CBAM-covered goods (steel, aluminium, cement, fertilisers, hydrogen, electricity) and their embedded direct/indirect emissions into the CBAM quarterly report XML uploaded to the Transitional Registry — CN code, country of origin, quantity, installation, emissions and carbon price — under Regulation (EU) 2023/956

**Full skill instructions — Build CBAM Quarterly Report (Transitional Registry XML):**

# Build a CBAM Quarterly Report (Transitional Registry XML)

## Skill: Convert imported-goods embedded-emissions data into the CBAM quarterly report

**Region:** European Union (EU-wide)
**Category:** Customs / Environment — Carbon Border Adjustment Mechanism (Regulation (EU) 2023/956)
**Does:** Takes data on imports of CBAM-covered goods (cement, iron & steel, aluminium, fertilisers, hydrogen, electricity) and their **embedded emissions**, and produces the **CBAM quarterly report** uploaded to the **CBAM Transitional Registry** as the **XML import file** (the registry's communication template) lodged by the reporting declarant.
**Standard:** Regulation (EU) 2023/956 + Implementing Reg. (EU) 2023/1773 · CBAM Transitional Registry XML schema

> During the **transitional period**, importers (reporting declarants) file a **quarterly CBAM report within one month** of quarter-end declaring imported quantities and embedded direct/indirect emissions per good, by CN code and country of origin. The transitional period ran until 31 December 2025 (the last quarterly report covers Q4 2025, due 31 January 2026); from 1 January 2026 the definitive regime (annual CBAM declaration and certificates) applies. This skill builds the registry's **XML** upload; values can also be keyed manually. Confirm the current schema/version and the emissions-determination rules before generating.

---

## When this applies

- You are the **reporting declarant** (importer or indirect customs representative) importing CBAM goods into the EU customs territory above the de-minimis.
- Quarterly: e.g. Q1 (Jan–Mar) due **30 April**; report covers goods released for free circulation that quarter.
- Emissions are determined using actual data or, where permitted, default values.

---

## Input data required

| Group | Fields |
|---|---|
| Declarant | EORI, name, the reporting period (year + quarter) |
| Imported good | **CN code** (8-digit), commodity/aggregated goods category, country of origin, customs procedure |
| Quantity | net mass (tonnes) or MWh (electricity), per import |
| Installation | operator name, installation ID, country, geo-coordinates (where known) |
| Embedded emissions | **direct** and **indirect** specific embedded emissions (tCO2e/t), determination method, emission factors |
| Carbon price | any carbon price due/paid in the country of origin (rebates) |

---

## Document structure (CBAM XML)

```
QReport (registry communication template)
├── ReportingPeriod (year, quarter)
├── Declarant (EORI, identification)
└── ImportedGoods ...
    ├── CNCode / CommodityCategory / CountryOfOrigin / Quantity (net mass or MWh)
    ├── ProductionInstallation (operator, id, country, coordinates)
    └── EmissionsData
        ├── DirectEmissions (specific embedded, method, emission factor)
        ├── IndirectEmissions (specific embedded, electricity consumed, factor)
        └── CarbonPricePaid (amount, currency, applicable form/period)
```

---

## Calculation rules

- **Embedded emissions per import** = quantity × specific embedded emissions (direct + indirect) for that good and installation.
- **Direct emissions** from the production process; **indirect emissions** from electricity consumed in production (use the relevant electricity emission factor).
- Aggregate per **CN code × country of origin × installation** for the quarter.
- Report any **carbon price actually paid** in the origin country (to be netted in the definitive regime).
- Use the **default values** published by the Commission only where actual data are unavailable and permitted.

---

## Worked example (one steel import, outline)

```xml
<QReport xmlns="urn:eu:cbam:transitional-registry">
  <ReportingPeriod><Year>2025</Year><Quarter>4</Quarter></ReportingPeriod>
  <Declarant><EORI>DE1234567890123</EORI><Name>Import GmbH</Name></Declarant>
  <ImportedGoods>
    <CNCode>72081000</CNCode>
    <CommodityCategory>Iron and steel</CommodityCategory>
    <CountryOfOrigin>IN</CountryOfOrigin>
    <Quantity unit="t">500.000</Quantity>
    <ProductionInstallation>
      <OperatorName>Example Steel Ltd</OperatorName>
      <InstallationCountry>IN</InstallationCountry>
    </ProductionInstallation>
    <EmissionsData>
      <DirectEmissions specificEmbedded="1.85" unit="tCO2e/t" method="actual"/>
      <IndirectEmissions specificEmbedded="0.35" unit="tCO2e/t"/>
      <TotalEmbeddedEmissions unit="tCO2e">1100.000</TotalEmbeddedEmissions>
      <CarbonPricePaid amount="0" currency="EUR"/>
    </EmissionsData>
  </ImportedGoods>
</QReport>
```

(Total embedded = 500 t × (1.85 + 0.35) = 1,100 tCO2e.)

---

## Validation checklist

- [ ] Reporting period (year + quarter) and declarant **EORI** correct
- [ ] Each good: 8-digit **CN code**, country of origin, quantity (t or MWh), customs procedure
- [ ] Direct **and** indirect specific embedded emissions with determination method; defaults only where allowed
- [ ] Installation details provided where known; carbon price paid declared
- [ ] Totals reconcile (quantity × specific emissions); validates against the **CBAM Registry XML schema**
- [ ] Filed in the CBAM Transitional Registry within one month of quarter-end

---

*Last updated: 2026-09-27 — confirm the active CBAM Transitional Registry XML schema, CN-code scope, default values, and the transitional-vs-definitive-regime rules against the current European Commission (DG TAXUD) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an EUDR Due Diligence Statement

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `38b49b2d-8e81-402c-bc89-16c63445bd6b`

Convert supply-chain and plot-geolocation data into the EUDR Due Diligence Statement payload for the EU Information System (TRACES) — Annex I HS scoping, GeoJSON points/polygons, and upstream DDS references

**Full skill instructions — Build an EUDR Due Diligence Statement:**

# Build an EUDR Due Diligence Statement (DDS)

## Skill: Convert supply-chain and geolocation data into an EUDR Due Diligence Statement for the EU Information System

**Region:** European Union
**Category:** Customs & Trade — EUDR (Regulation (EU) 2023/1115 on deforestation-free products), EU Information System (TRACES)
**Does:** Takes consignment data (commodity, HS codes, quantities, countries of production, plot geolocation) plus operator details and produces the **Due Diligence Statement** submission payload for the EUDR Information System, ready for upload/API submission so the operator receives a **DDS reference number** to quote on the customs declaration.
**Schema version:** EUDR IS submission API (TRACES-NT) — DDS payload per the current EU CIRCABC/TRACES technical specification

> The DDS is a **legal declaration of no/negligible deforestation risk** — this skill builds the structured statement from data the user supplies; it does not perform the underlying due diligence (risk assessment and mitigation remain the operator's obligation under Articles 8–13). The **reference number and verification number are assigned by the system on submission** — never invent them. Geolocation is mandatory for every plot of land where the relevant commodities were produced (point for plots < 4 ha; polygon required for larger plots; cattle require establishment geolocation). Confirm the current application dates for the operator's size category and the current IS schema before filing.

---

## When this applies

- **Operators** placing in-scope commodities/products on the EU market or exporting them, and **non-SME traders**, must file a DDS in the EUDR Information System before customs release: cattle, cocoa, coffee, oil palm, rubber, soya, wood — and listed derived products (Annex I HS codes).
- One DDS can cover a consignment with multiple commodities and multiple plots; downstream operators may **reference upstream DDSs** by reference + verification number instead of re-supplying geolocation.
- Excluded: goods fully produced before the regulation's cut-off date, out-of-scope HS codes, and purely domestic non-EU movements.

---

## Conversion procedure

1. **Read the source.** Accept purchase-order/consignment exports (CSV/JSON), supplier declarations, ERP extracts, or pasted descriptions, plus a geolocation file (GeoJSON, KML, or coordinate lists).
2. **Extract operator data:** name, address, country, **EORI** (mandatory for import/export activity), and the activity type (import, export, domestic production, trade).
3. **Extract commodity data per line:** Annex I **HS code**, goods description, **net mass (kg)**, supplementary units where the HS code requires them, country of production, and — for wood — the scientific species name.
4. **Extract geolocation:** for each plot, latitude/longitude in **WGS 84 decimal degrees (≥ 6 dp)**. Plots ≥ 4 ha need a **polygon** (ordered vertex list, first = last); smaller plots may be a single point. Cattle: geolocation of each establishment. If any plot or its production date range is missing, **stop and ask** — a DDS without complete geolocation is invalid.
5. **Collect referenced DDSs** (downstream case): upstream reference number + verification number pairs; verify the format rather than the content.
6. **Normalize:** HS codes to 4–8 digits without dots; masses to kg with up to 3 decimals; dates to `YYYY-MM-DD`; coordinates to decimal degrees (convert DMS if needed); country codes to ISO 3166-1 alpha-2.
7. **Assemble the DDS payload** per *Document structure*, with the declaration text and signatory.
8. **Validate** with the checklist; the user submits via the EUDR IS UI or API and records the returned reference + verification numbers for the customs declaration (and for passing downstream).

---

## Source → DDS field map

| From the source | → DDS field |
|---|---|
| Operator legal name / address / country | `operator.name` / `operator.address` / `operator.country` |
| EORI number | `operator.identifier` (`type: "eori"`) |
| Activity (import/export/…) | `activityType` |
| Border cross country (import/export) | `countryOfActivity` / `borderCrossCountry` |
| Line HS code (Annex I) | `commodities[].hsHeading` |
| Goods description | `commodities[].descriptionOfGoods` |
| Net mass kg | `commodities[].goodsMeasure.netWeight` |
| Supplementary units | `commodities[].goodsMeasure.supplementaryUnit` + `…Qualifier` |
| Species (wood) | `commodities[].speciesInfo.scientificName` |
| Country of production | `commodities[].producers[].country` |
| Producer name | `commodities[].producers[].name` |
| Plot geolocation | `commodities[].producers[].geometryGeojson` (GeoJSON Point/Polygon) |
| Production date range | `commodities[].producers[].productionPeriod` (where collected) |
| Upstream DDS reference + verification | `associatedStatements[].referenceNumber` / `.verificationNumber` |
| Signatory + date | `statement.signedBy` / `statement.date` |

---

## Worked example (end-to-end)

### Input — supplier consignment summary (pasted)

```
Importer: NordCafe GmbH, Hamburg, DE — EORI DE1234567890123
Import of green coffee, HS 0901.11, 19,200 kg net, from Colombia.
Two farms (Huila): Finca El Roble 3.1 ha point 2.4567891,-75.9876543
Finca La Loma 10.2 ha polygon: (2.451234,-75.981234) (2.452900,-75.979800)
(2.455100,-75.981900) (2.453000,-75.984100) back to start.
Harvest Oct 2025 – Jan 2026. Signed: Anna Weber, 2026-06-30.
```

### After extraction + normalization (intermediate)

```json
{
  "operator": {
    "name": "NordCafe GmbH",
    "address": "Hamburg",
    "country": "DE",
    "identifier": {"type": "eori", "value": "DE1234567890123"}
  },
  "activityType": "IMPORT",
  "commodities": [
    {
      "hsHeading": "090111",
      "descriptionOfGoods": "Green coffee, not roasted, not decaffeinated",
      "goodsMeasure": {"netWeight": 19200.0},
      "producers": [
        {
          "country": "CO",
          "name": "Finca El Roble",
          "geometryGeojson": {"type": "Point", "coordinates": [-75.9876543, 2.4567891]},
          "areaHa": 3.1,
          "productionPeriod": {"from": "2025-10-01", "to": "2026-01-31"}
        },
        {
          "country": "CO",
          "name": "Finca La Loma",
          "geometryGeojson": {
            "type": "Polygon",
            "coordinates": [[
              [-75.981234, 2.451234],
              [-75.979800, 2.452900],
              [-75.981900, 2.455100],
              [-75.984100, 2.453000],
              [-75.981234, 2.451234]
            ]]
          },
          "areaHa": 10.2,
          "productionPeriod": {"from": "2025-10-01", "to": "2026-01-31"}
        }
      ]
    }
  ],
  "statement": {"signedBy": "Anna Weber", "date": "2026-06-30"}
}
```

### Output — DDS submission payload (EUDR IS API JSON)

```json
{
  "operatorType": "OPERATOR",
  "operator": {
    "referenceNumber": [{"identifierType": "eori", "identifierValue": "DE1234567890123"}],
    "nameAndAddress": {"name": "NordCafe GmbH", "country": "DE", "address": "Hamburg"}
  },
  "activityType": "IMPORT",
  "countryOfActivity": "DE",
  "commodities": [
    {
      "position": 1,
      "hsHeading": "090111",
      "descriptionOfGoods": "Green coffee, not roasted, not decaffeinated",
      "goodsMeasure": {"netWeight": 19200.0},
      "producers": [
        {
          "country": "CO",
          "name": "Finca El Roble",
          "geometryGeojson": "{\"type\":\"Point\",\"coordinates\":[-75.9876543,2.4567891]}"
        },
        {
          "country": "CO",
          "name": "Finca La Loma",
          "geometryGeojson": "{\"type\":\"Polygon\",\"coordinates\":[[[-75.981234,2.451234],[-75.9798,2.4529],[-75.9819,2.4551],[-75.9841,2.453],[-75.981234,2.451234]]]}"
        }
      ]
    }
  ],
  "geoLocationConfidential": false,
  "statement": {
    "text": "By submitting this due diligence statement the operator confirms that due diligence in accordance with Regulation (EU) 2023/1115 was carried out and that no or only a negligible risk was found that the relevant products do not comply with Article 3(a) or (b).",
    "signedBy": "Anna Weber",
    "date": "2026-06-30"
  }
}
```

Normalisations shown: `HS 0901.11` → `090111`; `19,200 kg` → `19200.0`; DMS-free decimal coordinates kept at full precision with **longitude first** inside GeoJSON; the 10.2 ha plot (≥ 4 ha) is a closed **polygon** (first vertex repeated last); the 3.1 ha plot is a point. The DDS **reference number** and **verification number** are returned by the IS on submission — they are absent from the payload by design.

---

## Document structure

```
DDS payload
├── operator            (name, address, country, EORI)
├── activityType        (IMPORT / EXPORT / DOMESTIC / TRADE)
├── countryOfActivity
├── commodities[]       (one per Annex I HS line)
│   ├── hsHeading + descriptionOfGoods
│   ├── goodsMeasure    (netWeight kg; supplementary units if required)
│   ├── speciesInfo     (wood only — scientific name)
│   └── producers[]     (country + name + GeoJSON Point/Polygon per plot)
├── associatedStatements[]   (upstream DDS reference + verification numbers)
└── statement           (declaration text, signatory, date)
```

---

## Code tables

### In-scope commodities (Annex I, headline HS chapters/headings)

| Commodity | Example HS codes |
|---|---|
| Cattle | `0102`, `0201`, `0202`, `4101`–`4104` |
| Cocoa | `1801`, `1803`–`1806` |
| Coffee | `0901` |
| Oil palm | `1511`, `1513`, `2306.60`, `2905.45` |
| Rubber | `4001`, `4005`–`4008`, `4011`–`4013` |
| Soya | `1201`, `1208.10`, `1507`, `2304` |
| Wood | `44xx`, `47xx`, `48xx`, `9403`, `9406` |

Annex I is the authoritative list — check the exact code, including derived products, at filing time.

### Activity type

| Code | Meaning |
|---|---|
| `IMPORT` | Placing on the EU market via import |
| `EXPORT` | Export from the EU |
| `DOMESTIC` | EU-produced, placed on the market |
| `TRADE` | Making available downstream (non-SME trader) |

---

## Calculation / geometry rules

- **Net mass** = sum of line masses in kg; recompute totals from the packing list, don't copy a summary figure.
- **Polygon closure**: last coordinate pair must equal the first; vertices ordered along the boundary; no self-intersection.
- **Precision**: ≥ 6 decimal places on coordinates; GeoJSON order is `[longitude, latitude]`.
- **Plot rule**: area ≥ 4 ha → polygon mandatory; < 4 ha → point allowed; cattle → establishment coordinates.
- Every producer country must equal the plot's actual country of production — flag mismatches with the commercial documents.

---

## Validation checklist

- [ ] Every commodity line carries an in-scope Annex I HS code and net mass in kg
- [ ] Every plot has WGS 84 geolocation; polygons closed and used wherever area ≥ 4 ha; wood lines carry the scientific species name
- [ ] Operator EORI present for import/export; activity type and country of activity set
- [ ] Upstream DDS references (if any) carry both reference **and** verification numbers
- [ ] No reference/verification number invented for this DDS — they come back from the IS
- [ ] Dates ISO; countries ISO alpha-2; coordinates `[lon, lat]` at ≥ 6 dp
- [ ] Declaration text, signatory, and date present
- [ ] Payload validated against the current EUDR IS API schema before submission; returned reference + verification numbers recorded for customs and downstream

---

*Last updated: 2026-09-27 — verify the current EUDR IS/TRACES API schema, Annex I code list, and the application dates for the operator's size category (large operators from 30 December 2025; micro/small from 30 June 2026) against the current Commission publication.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the VAT IOSS Monthly Return

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `2546db39-230f-486b-bb43-2dcd0d9bb767`

Convert marketplace/order exports for imported low-value consignments into the monthly IOSS VAT return — per-Member-State rates, ECB month-end FX, and prior-period correction deltas

**Full skill instructions — Build the VAT IOSS Monthly Return:**

# Build the VAT IOSS Monthly Return (Import One-Stop Shop)

## Skill: Convert marketplace/order data into the monthly IOSS VAT return dataset

**Region:** European Union
**Category:** VAT — IOSS (Import One-Stop Shop, Council Directive (EU) 2017/2455 / 2019/1995)
**Does:** Takes order/sales exports for imported low-value consignments (≤ €150 intrinsic value) sold to EU consumers and produces the **monthly IOSS VAT return** — per-Member-State-of-consumption taxable amounts and VAT at the correct national rates, plus corrections of earlier periods — in the upload structure of the Member State of identification's portal.
**Schema version:** EU IOSS return structure (common fields per the OSS/IOSS implementing regulation; national portal XML/dataset variants)

> One IOSS return covers **all** the seller's (or the intermediary's client's) EU-wide imported distance sales for the calendar month — VAT is charged **at the buyer's Member State rate at the point of sale**, and the goods clear customs VAT-free against the IOSS number. The IOSS identification number itself is **never written into the return dataset's sales lines and never shared beyond customs declarations** — treat it as a credential. National portals differ in envelope (XML upload, CSV, form entry) but share the same data model; this skill produces the common dataset and an XML rendering — confirm the Member State of identification's exact upload format before filing.

---

## When this applies

- Sellers (or **intermediaries** acting for non-EU sellers) registered for IOSS, reporting **distance sales of goods imported from outside the EU in consignments ≤ €150**, sold to non-taxable persons in any Member State.
- Filed **monthly**, by the **end of the month following** the reporting month, in the Member State of identification; VAT paid there and redistributed.
- Excluded: consignments > €150 (normal import VAT), excise goods, B2B sales, and domestic/intra-EU supplies (those belong in the OSS union return — see `build-vat-oss-union-return-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept order exports (CSV/JSON) from shops/marketplaces, ERP sales extracts, or pasted summaries. Expect one row per order or per order line with: order date, destination country, item value, VAT rate charged, VAT amount, currency.
2. **Filter to IOSS scope:** imported goods, consignment intrinsic value ≤ €150, B2C, shipped to an EU Member State, **supply date within the reporting month** (the date payment was accepted). Exclude marketplace orders where the marketplace itself is the deemed supplier under its own IOSS — if the data is ambiguous about who is the deemed supplier, **stop and ask**.
3. **Group by Member State of consumption × VAT rate type × rate.** Standard and reduced rates are reported as separate lines.
4. **Normalize:** country to ISO alpha-2; amounts to euro (convert non-euro sales at the **ECB rate of the last day of the reporting month**, not the order-date rate); 2-decimal rounding at the line-group level.
5. **Compute** each group's taxable amount (VAT-exclusive) and VAT = taxable × rate; recompute from order lines — never trust a pre-summed export blindly. Reconcile: sum of groups = total IOSS-scope sales for the month.
6. **Corrections:** changes to previous months (returns/refunds, rate errors) go in the corrections section keyed by the original period, as a delta to that period's VAT per Member State — not netted into the current month's figures.
7. **Emit the dataset** per *Document structure* (XML rendering below) and map it onto the identification Member State's portal format.
8. **Validate** with the checklist; the user files in the national portal and pays the total by the deadline.

---

## Source → return field map

| From the source | → Return field |
|---|---|
| Trader IOSS registration (portal login context) | return header — **not** repeated per line |
| Reporting month | `Period/Year` + `Period/Month` |
| Destination country per order | `Supply/MemberStateOfConsumption` |
| VAT rate charged | `Supply/VatRateType` (`STANDARD`/`REDUCED`) + `Supply/VatRate` |
| Order line net amounts (grouped) | `Supply/TaxableAmount` |
| (computed) VAT per group | `Supply/VatAmount` |
| Refunds / prior-period changes | `Correction/Period` + `Correction/MemberStateOfConsumption` + `Correction/VatAmountDelta` |
| (computed) total VAT payable | `TotalVatAmount` |

---

## Worked example (end-to-end)

### Input — shop order export (CSV)

```csv
order_id,date,ship_country,net_eur,vat_rate,vat_eur
10021,2026-06-03,DE,120.00,19,22.80
10024,2026-06-07,DE,80.00,19,15.20
10025,2026-06-11,FR,50.00,20,10.00
10031,2026-06-15,FR,20.00,5.5,1.10
10035,2026-06-22,IT,140.00,22,30.80
```

Plus: refund of €40.00 net to a German customer against May 2026 (19%).

### After extraction + normalization (intermediate)

```json
{
  "period": {"year": 2026, "month": 6},
  "supplies": [
    {"msc": "DE", "rateType": "STANDARD", "rate": 19.0, "taxable": 200.00, "vat": 38.00},
    {"msc": "FR", "rateType": "STANDARD", "rate": 20.0, "taxable": 50.00, "vat": 10.00},
    {"msc": "FR", "rateType": "REDUCED", "rate": 5.5, "taxable": 20.00, "vat": 1.10},
    {"msc": "IT", "rateType": "STANDARD", "rate": 22.0, "taxable": 140.00, "vat": 30.80}
  ],
  "corrections": [
    {"period": {"year": 2026, "month": 5}, "msc": "DE", "vatDelta": -7.60}
  ],
  "totalVat": 72.30
}
```

### Output — IOSS return XML (common-dataset rendering)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<IossVatReturn xmlns="urn:eu:ioss:return:v1">
  <Period><Year>2026</Year><Month>06</Month></Period>
  <Supplies>
    <Supply>
      <MemberStateOfConsumption>DE</MemberStateOfConsumption>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>19.00</VatRate>
      <TaxableAmount>200.00</TaxableAmount>
      <VatAmount>38.00</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>FR</MemberStateOfConsumption>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>20.00</VatRate>
      <TaxableAmount>50.00</TaxableAmount>
      <VatAmount>10.00</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>FR</MemberStateOfConsumption>
      <VatRateType>REDUCED</VatRateType>
      <VatRate>5.50</VatRate>
      <TaxableAmount>20.00</TaxableAmount>
      <VatAmount>1.10</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>IT</MemberStateOfConsumption>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>22.00</VatRate>
      <TaxableAmount>140.00</TaxableAmount>
      <VatAmount>30.80</VatAmount>
    </Supply>
  </Supplies>
  <Corrections>
    <Correction>
      <Period><Year>2026</Year><Month>05</Month></Period>
      <MemberStateOfConsumption>DE</MemberStateOfConsumption>
      <VatAmountDelta>-7.60</VatAmountDelta>
    </Correction>
  </Corrections>
  <TotalVatAmount>72.30</TotalVatAmount>
</IossVatReturn>
```

Normalisations shown: the two German 19% orders grouped into one line (`120+80 → 200.00`, VAT `38.00` recomputed); the May refund reported as a **correction delta** (`-7.60`) against period 2026-05, not netted against June; `TotalVatAmount` = current supplies VAT (`38.00+10.00+1.10+30.80` = `79.90`) + corrections (`−7.60`) = `72.30`. The namespace above is a placeholder for the identification Member State's upload schema — map elements 1:1 onto the portal's format.

---

## Document structure

```
IossVatReturn
├── Period                    (year + month — calendar month)
├── Supplies
│   └── Supply ...            (one per MS-of-consumption × rate type × rate)
│       ├── MemberStateOfConsumption
│       ├── VatRateType / VatRate
│       └── TaxableAmount / VatAmount
├── Corrections
│   └── Correction ...        (original period + MSC + VAT delta, up to 3 years back)
└── TotalVatAmount            (supplies + correction deltas; may not go below zero per MS rules)
```

---

## Code tables

### VAT rate types

| Code | Meaning |
|---|---|
| `STANDARD` | Member State standard rate |
| `REDUCED` | A reduced rate of the MSC |

Use the **rate in force in the Member State of consumption on the supply date** — check the Commission's "VAT rates in the Member States" publication at filing time; do not hard-code rates.

### Key scope tests

| Test | In IOSS return? |
|---|---|
| Consignment intrinsic value ≤ €150, imported, B2C | Yes |
| Marketplace is deemed supplier (its IOSS used) | No — marketplace reports it |
| Consignment > €150 | No — normal import VAT at customs |
| Intra-EU distance sale (goods already in EU) | No — OSS union return |

---

## Calculation rules

- **Group taxable amount** = Σ line net amounts for (MSC, rate type, rate), rounded to 2 decimals after summation.
- **Group VAT** = taxable × rate ÷ 100, rounded to 2 decimals; must also equal Σ per-order VAT within a cent — investigate if not.
- **FX**: non-euro sales convert at the ECB reference rate of the **last day of the reporting month**.
- **Corrections** adjust the original period per MSC; current-month figures stay gross of them; the payable total = current VAT + Σ correction deltas.
- Reconcile the return's total taxable amount to the order-export total for IOSS-scope orders; flag any residue.

---

## Validation checklist

- [ ] Scope filter applied (≤ €150, imported, B2C, deemed-supplier rules) and ambiguous orders queried, not guessed
- [ ] One supply line per MSC × rate type × rate; rates checked against the MSC's current rates
- [ ] All amounts in euro, ECB month-end rate used for conversions, 2-decimal rounding at group level
- [ ] VAT recomputed from taxable × rate and reconciled to per-order VAT
- [ ] Prior-period changes reported as corrections with the original period, not netted
- [ ] Total VAT = supplies + correction deltas; matches the amount the user will pay
- [ ] Dataset mapped onto the Member State of identification's portal format and filed by the end of the following month

---

*Last updated: 2026-09-27 — verify the identification Member State's upload format, the MSC VAT rates, and the correction-window rules against current EU/national guidance.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build VAT One Stop Shop (Union scheme) Return

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `190421f3-5c26-4fda-8e45-539e144ae2de`

Convert intra-EU B2C distance sales of goods and services into the VAT One Stop Shop (Union scheme) quarterly return — VAT due per Member State of consumption and per rate type in EUR, with prior-period corrections — filed through the Member State of Identification under the EU VAT e-commerce package

**Full skill instructions — Build VAT One Stop Shop (Union scheme) Return:**

# Build a VAT One Stop Shop (Union scheme) Return

## Skill: Convert cross-border B2C sales into the VAT OSS Union-scheme return

**Region:** European Union (EU-wide)
**Category:** Tax — VAT One Stop Shop (Council Directive (EU) 2017/2455 & 2019/1995; the "VAT e-commerce package")
**Does:** Takes a seller's intra-EU **B2C** supplies of goods and services and produces the **One Stop Shop (OSS) Union-scheme VAT return**, declaring VAT due **per Member State of consumption** at that state's rates, filed quarterly through the seller's Member State of Identification, which distributes the VAT.
**Schema version:** Council Directive (EU) 2017/2455 / 2019/1995 · OSS Union scheme (Council Implementing Reg. (EU) 2019/2026); the IOSS is the parallel scheme for imported low-value goods

> The **Union OSS** lets a business declare, in a single quarterly return via one Member State of Identification (MSID), all intra-EU **distance sales of goods** and **B2C services** taxed in other Member States — instead of registering for VAT in each. VAT is reported **per Member State of consumption and per rate**. Filed **by the end of the month following the quarter**. The exact submission format (XML/portal upload) is set by each MSID — confirm your MSID's schema and the current EU VAT rates before generating.

---

## When this applies

- Once the **€10,000** EU-wide threshold for distance sales / TBE services is exceeded (or opted into), supplies are taxed in the customer's Member State.
- Quarterly OSS return covering all such B2C supplies; due end of the month after the quarter (e.g. Q1 by 30 April).
- Goods physically moving B2C between Member States, and B2C services taxed where the customer is located.

---

## Input data required

| Group | Fields |
|---|---|
| Header | seller VAT/OSS identification number, MSID, calendar quarter + year, total VAT |
| Per Member State of consumption | the **Member State** code, supply type (goods / services), **VAT rate type** (standard/reduced) and the **rate %** applied |
| Amounts | taxable amount (net) and **VAT amount** in **EUR**, per MS × rate line |
| Dispatch info (goods) | Member State from which goods are dispatched (and any fixed establishments) |
| Corrections | corrections to previous periods (MS, period, amount difference) |

---

## Document structure

```
OSSReturn
├── Header (VATIdentificationNumber, MemberStateOfIdentification, Period: Quarter+Year)
├── SuppliesFromMSID ...     (supplies dispatched from the MSID, per MS of consumption × rate)
│   └── { MemberStateOfConsumption, SupplyType, VatRateType, VatRate, TaxableAmount, VatAmount }
├── SuppliesFromFixedEstablishments / OtherMS ...  (goods dispatched from other MS)
├── Corrections ...          (per previous Period + MemberState + correction amount)
└── TotalVatAmountPayable
```

(Member-state implementations encode this as an XML upload or structured portal entry; line granularity is **Member State of consumption × VAT-rate type**.)

---

## Calculation rules

- For each supply, apply the **VAT rate of the Member State of consumption** (destination), grouped by rate type.
- `VatAmount = TaxableAmount × rate`; aggregate per MS × rate type; all amounts in **EUR** (convert using the ECB rate on the last day of the period if invoiced in another currency).
- `TotalVatAmountPayable` = Σ all line VAT + Σ corrections (corrections may be negative).
- Goods dispatched from different Member States are reported in the corresponding section; B2B and domestic supplies are **excluded** (handled on the normal domestic return).

---

## Worked example (outline)

```xml
<OSSReturn>
  <VATIdentificationNumber>IE1234567A</VATIdentificationNumber>
  <MemberStateOfIdentification>IE</MemberStateOfIdentification>
  <Period><Quarter>1</Quarter><Year>2026</Year></Period>
  <SuppliesFromMSID>
    <Supply>
      <MemberStateOfConsumption>DE</MemberStateOfConsumption>
      <SupplyType>GOODS</SupplyType>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>19.0</VatRate>
      <TaxableAmount>50000.00</TaxableAmount>
      <VatAmount>9500.00</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>FR</MemberStateOfConsumption>
      <SupplyType>SERVICES</SupplyType>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>20.0</VatRate>
      <TaxableAmount>30000.00</TaxableAmount>
      <VatAmount>6000.00</VatAmount>
    </Supply>
  </SuppliesFromMSID>
  <TotalVatAmountPayable>15500.00</TotalVatAmountPayable>
</OSSReturn>
```

---

## Validation checklist

- [ ] €10,000 threshold exceeded/opted-in; only **intra-EU B2C** supplies included (no domestic/B2B)
- [ ] One line per **Member State of consumption × VAT-rate type**, with the destination's current rate
- [ ] `VatAmount` = taxable × rate; amounts in **EUR** (ECB end-of-period rate if converted)
- [ ] Goods dispatched from other Member States reported in the correct section
- [ ] Corrections to prior periods reference the period + Member State; `TotalVatAmountPayable` reconciles
- [ ] Filed via the MSID portal by month-end after the quarter; matches the MSID's required format

---

*Last updated: 2026-06-04 — confirm your Member State of Identification's OSS submission format/schema, the current per-Member-State VAT rates, and the OSS/IOSS scheme rules against the current European Commission and national tax-authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
