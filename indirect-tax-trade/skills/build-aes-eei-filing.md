# Build an AES/EEI Export Filing (ACE AESDirect)

## Skill: Convert a commercial export shipment into an Electronic Export Information dataset

**Region:** United States
**Category:** Customs & Trade — Automated Export System (AES), Electronic Export Information (EEI)
**Does:** Takes commercial documents for an export shipment (invoice, packing list, booking) and produces the **EEI dataset** filed in **ACE AESDirect** — USPPI/consignee parties, Schedule B/HTS commodity lines with quantities and values, export information codes and license determination — ready to key or upload, returning the ITN the carrier needs.
**Standard:** AES (AESTIR) data elements as implemented in ACE AESDirect; FTR 15 CFR Part 30

> The AI builds the dataset; filing requires an ACE exporter account, and the shipment must not move until AES returns an **ITN** (Internal Transaction Number). EEI is generally required when any Schedule B line exceeds **$2,500** to one consignee, or whenever an export **license/license exception** applies (any value). Misdeclared exports carry civil and criminal penalties — the AI must ask rather than guess on ECCN/license questions, and this skill does not make export-control determinations.

---

## When this applies

- Physical exports from the US, Puerto Rico or USVI to a foreign destination above the $2,500-per-Schedule-B threshold, or licensed at any value.
- Not required for most shipments to Canada (unless licensed), or below-threshold shipments (use exemption legend `NOEEI 30.37(a)` instead).
- Not for import entries (see the CBP 7501 skill) or ISF (see the ISF 10+2 skill).

---

## Conversion procedure

1. **Read the source.** Accept a commercial invoice / packing list (extracted PDF text), CSV line data, or a JSON booking. Identify the parties, transport data, and commodity lines.
2. **Determine filing requirement** — per Schedule B number to one consignee, is the value > $2,500, or is a license/exception involved? If neither, report the correct **exemption legend** instead of building an EEI.
3. **Build the parties** — USPPI (name, EIN, address from which goods actually move), ultimate consignee (name, address, country), intermediate consignee/freight forwarder if any, and whether the transaction is **related-party**.
4. **Build the commodity lines** — Schedule B (or HTS) 10-digit number, description, quantity in the Schedule B unit(s), shipping weight (kg), **value = selling price + inland freight to the port** (FTR §30.6), origin (D domestic / F foreign), and the export information code (`OS` general, `LC` licensed…).
5. **Set the transport block** — mode of transport, carrier SCAC/IATA, port of export, departure date, destination country; routed-export indicator if the foreign buyer controls the movement.
6. **License determination** — carry the user's ECCN/license data into license code + license number; `C33 (NLR)` only when the user confirms no license is required.
7. **Emit the EEI dataset**, then the checklist; remind the user to file, obtain the **ITN**, and put it on the bill of lading.

---

## Source → EEI field map

| From the source | → EEI element |
|---|---|
| Exporter name/EIN/address | `usppi.name`, `usppi.id` (EIN), `usppi.address` |
| Foreign buyer | `ultimateConsignee.*` (including `type`) |
| Related-party flag | `relatedParty` |
| Departure date / port / mode / carrier | `transport.*` |
| Product code | `lines[].scheduleB` (10-digit) |
| Quantity / unit | `lines[].quantity1`, `unit1` (per Schedule B) |
| Net weight | `lines[].shippingWeightKg` |
| Invoice value + inland freight | `lines[].value` (recomputed) |
| US-made vs foreign-made | `lines[].originCode` (D/F) |
| License / ECCN / NLR | `lines[].exportInfoCode`, `licenseCode`, `licenseNumber`, `eccn` |
| Routed export | `routedExport` |

---

## Worked example (end-to-end)

### Input — commercial invoice (extracted text)

```
Example Machinery Inc, EIN 12-3456789, 500 Industrial Way, Houston TX 77001
Sold to: Maquinaria del Sur S.A., Av. Reforma 100, Mexico City, MX (unrelated)
2 industrial centrifugal pumps, Schedule B 8413.70.2005, 480 kg net,
unit price $8,400 — total $16,800; inland freight to Port of Houston $400.
Ocean (containerized) via carrier SCAC EXMP, ETD 2026-07-20, no export license required (EAR99).
```

### Output — EEI dataset (AESDirect-ready)

```json
{
  "shipmentRef": "EMI-EXP-2026-0718",
  "usppi": { "name": "Example Machinery Inc", "id": "123456789", "idType": "EIN", "address": "500 Industrial Way, Houston, TX 77001" },
  "ultimateConsignee": { "name": "Maquinaria del Sur S.A.", "address": "Av. Reforma 100, Mexico City", "country": "MX", "type": "direct_consumer" },
  "relatedParty": false,
  "routedExport": false,
  "transport": { "mode": "11", "modeMeaning": "vessel, containerized", "carrierScac": "EXMP", "portOfExport": "5301", "portMeaning": "Houston, TX", "departureDate": "2026-07-20", "destinationCountry": "MX" },
  "lines": [
    {
      "scheduleB": "8413702005",
      "description": "Industrial centrifugal pumps",
      "quantity1": 2,
      "unit1": "NO",
      "shippingWeightKg": 480,
      "value": 17200,
      "originCode": "D",
      "exportInfoCode": "OS",
      "licenseCode": "C33",
      "eccn": "EAR99"
    }
  ],
  "checks": { "filingRequired": true, "threshold": "line value 17200 > 2500", "valueIncludesInlandFreight": true }
}
```

*Normalisation notes:* EIN `12-3456789` → `123456789`; Schedule B dotted `8413.70.2005` → `8413702005`; **value = 16,800 + 400 inland freight = 17,200** (FTR §30.6 — recomputed, not the bare invoice total); mode `11` = vessel, containerized; `C33` = No License Required, carried from the user's EAR99 statement.

---

## Dataset structure

```
EEI filing
├── Shipment (reference, depart date, ports, mode, carrier, destination)
├── Parties
│   ├── USPPI (EIN — the primary benefiting US party)
│   ├── Ultimate consignee (+ type)
│   └── Intermediate consignee / forwarder (optional)
└── Commodity lines[]
    ├── Schedule B, description, quantities per SB units
    ├── Value (price + inland freight), weight, origin D/F
    └── Export info code + license code / number / ECCN
```

---

## Code tables

### Mode of transport (selection)

| Code | Mode |
|---|---|
| `10` | Vessel, non-containerized |
| `11` | Vessel, containerized |
| `40` | Air, non-containerized |
| `41` | Air, containerized |
| `30` | Truck, non-containerized |
| `20` | Rail, non-containerized |

### Export information code (selection)

| Code | Meaning |
|---|---|
| `OS` | All other exports (general) |
| `LC` | Shipment subject to a license |
| `ZD` | Temporary export, to be returned |
| `GP` | US government shipment |

### License code (selection)

| Code | Meaning |
|---|---|
| `C33` | NLR — no license required |
| `C30` | License exception (cite which, e.g. LR, GBS) |
| `S05` | State Department DSP-5 license |

---

## Calculation rules

- **Threshold** is per Schedule B number **per consignee**: sum same-SB lines before testing > $2,500.
- **Value** = selling price (or cost if not sold) **plus inland freight/insurance to the US port**, rounded to whole dollars.
- **Quantities** in the Schedule B unit(s) of measure — convert from invoice units, don't copy.
- Weight in **kilograms**, rounded up.

---

## Validation checklist

- [ ] Filing requirement (or the exact `NOEEI` exemption legend) determined per Schedule B/consignee
- [ ] USPPI EIN, consignee and routed/related flags complete
- [ ] Schedule B numbers 10-digit and current; quantities in SB units; weight in kg
- [ ] Line values recomputed to include inland freight; whole dollars
- [ ] License code/ECCN taken from the user's determination — never inferred by the AI
- [ ] Reminder issued: file in ACE AESDirect, obtain the ITN pre-departure, annotate the transport document

*Last updated: 2026-09-27 — verify the current AESTIR appendices (mode, EIC and license-code lists), Schedule B revision and FTR thresholds at census.gov/trade and cbp.gov before filing.*
