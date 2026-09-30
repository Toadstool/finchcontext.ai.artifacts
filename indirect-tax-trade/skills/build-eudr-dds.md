# Build an EUDR Due Diligence Statement (DDS)

## Skill: Convert supply-chain and geolocation data into an EUDR Due Diligence Statement for the EU Information System

**Region:** European Union
**Category:** Customs & Trade — EUDR (Regulation (EU) 2023/1115 on deforestation-free products), EU Information System (TRACES)
**Does:** Takes consignment data (commodity, HS codes, quantities, countries of production, plot geolocation) plus operator details and produces the **Due Diligence Statement** submission payload for the EUDR Information System, ready for upload/API submission so the operator receives a **DDS reference number** to quote on the customs declaration.
**Schema version:** EUDR IS submission API (TRACES-NT) — DDS payload per the current EU CIRCABC/TRACES technical specification

> The DDS is a **legal declaration of no/negligible deforestation risk** — this skill builds the structured statement from data the user supplies; it does not perform the underlying due diligence (risk assessment and mitigation remain the operator's obligation under Articles 8–13). The **reference number and verification number are assigned by the system on submission** — never invent them. Geolocation is mandatory for every plot of land where the relevant commodities were produced (point for plots ≤ 4 ha; polygon required for larger plots; cattle require establishment geolocation). Confirm the current application dates for the operator's size category and the current IS schema before filing.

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
4. **Extract geolocation:** for each plot, latitude/longitude in **WGS 84 decimal degrees (≥ 6 dp)**. Plots > 4 ha need a **polygon** (ordered vertex list, first = last); smaller plots may be a single point. Cattle: geolocation of each establishment. If any plot or its production date range is missing, **stop and ask** — a DDS without complete geolocation is invalid.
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

Normalisations shown: `HS 0901.11` → `090111`; `19,200 kg` → `19200.0`; DMS-free decimal coordinates kept at full precision with **longitude first** inside GeoJSON; the 10.2 ha plot (> 4 ha) is a closed **polygon** (first vertex repeated last); the 3.1 ha plot is a point. The DDS **reference number** and **verification number** are returned by the IS on submission — they are absent from the payload by design.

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
- **Plot rule**: area > 4 ha → polygon mandatory; ≤ 4 ha → point allowed; cattle → establishment coordinates.
- Every producer country must equal the plot's actual country of production — flag mismatches with the commercial documents.

---

## Validation checklist

- [ ] Every commodity line carries an in-scope Annex I HS code and net mass in kg
- [ ] Every plot has WGS 84 geolocation; polygons closed and used wherever area > 4 ha; wood lines carry the scientific species name
- [ ] Operator EORI present for import/export; activity type and country of activity set
- [ ] Upstream DDS references (if any) carry both reference **and** verification numbers
- [ ] No reference/verification number invented for this DDS — they come back from the IS
- [ ] Dates ISO; countries ISO alpha-2; coordinates `[lon, lat]` at ≥ 6 dp
- [ ] Declaration text, signatory, and date present
- [ ] Payload validated against the current EUDR IS API schema before submission; returned reference + verification numbers recorded for customs and downstream

---

*Last updated: 2026-09-27 — verify the current EUDR IS/TRACES API schema, Annex I code list, and the application dates for the operator's size category (large operators from 30 December 2025; micro/small from 30 June 2026) against the current Commission publication.*
