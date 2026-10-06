# Agent: United States Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for United States: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 4  
**Agent ID:** `705ccaef-f26b-574e-9f7f-dba15ede9ffc`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an AES/EEI Export Filing (ACE AESDirect); Build a CBP Entry Summary Dataset (Form 7501); Build an Importer Security Filing (ISF 10+2); Build a State Sales & Use Tax Return Dataset.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an AES/EEI Export Filing (ACE AESDirect)

**Type:** Skill  
**Region:** us  
**Skill ID:** `0fa11e18-6fa4-4abc-af31-f539100e3cb6`

Convert export shipment documents into the Electronic Export Information dataset for ACE AESDirect — parties, Schedule B lines, recomputed values and license codes — filed pre-departure for the ITN

**Full skill instructions — Build an AES/EEI Export Filing (ACE AESDirect):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a CBP Entry Summary Dataset (Form 7501)

**Type:** Skill  
**Region:** us  
**Skill ID:** `c33bcd43-3dc0-4768-94b6-bd44afd4679e`

Convert import invoice and arrival data into the CBP Form 7501 entry-summary dataset — HTS lines, entered values, and recomputed duty, MPF and HMF — organized by 7501 blocks for ABI filing

**Full skill instructions — Build a CBP Entry Summary Dataset (Form 7501):**

# Build a CBP Entry Summary Dataset (Form 7501)

## Skill: Convert import shipment documents into a CBP entry-summary dataset

**Region:** United States
**Category:** Customs & Trade — CBP Entry Summary (Form 7501 / ACE ABI)
**Does:** Takes the commercial invoice, arrival data and classification for an import and produces the **entry summary (CBP Form 7501) dataset** — entry header, HTS lines with entered values, and the duty/MPF/HMF computation — organized by the 7501 block numbers so a broker can key or ABI-transmit it, with every duty and fee **recomputed**.
**Standard:** CBP Form 7501 / ACE entry summary (CATAIR AE application) data elements

> The AI builds and recomputes the dataset; the legal filing is made by the **importer of record or a licensed customs broker** through ABI, normally within **10 working days of release**, with duties paid via ACH statement. Classification (HTS) and valuation carry penalty risk under 19 U.S.C. §1592 — the AI recomputes and flags, but the HTS number and any FTA claim must come from the user/broker, never be guessed.

---

## When this applies

- Formal consumption entries (entry type 01) and the duty/fee math behind them; informal entries and other types differ in fields, not shape.
- Preparing a complete, reconciled dataset for a broker — or auditing a broker's 7501 against the invoice.
- Not for export EEI (AES skill) or the pre-arrival ISF (ISF skill).

---

## Conversion procedure

1. **Read the source.** Accept the commercial invoice / packing list (extracted text), the arrival notice (importing carrier, vessel, port, dates), and the classification sheet (HTS numbers, rates, any FTA claim). Ask for the importer of record number and bond type if missing.
2. **Build the header (blocks 1–26)** — entry number (3-character filer code + 7-digit entry number + check digit), entry type, port code, dates (entry, import, export), transport (mode, carrier, B/L), country of origin and export, and the parties (IOR, consignee, surety/bond).
3. **Build each HTS line (column 27–34 blocks)** — HTS 10-digit, line description, quantities in the HTS units, **entered value** (transaction value: price paid + assists/packing − allowed deductions like international freight when included), rate, and special-program indicator for any FTA claim.
4. **Recompute duty per line** — ad valorem (value × rate), specific (quantity × rate), or compound.
5. **Recompute fees** — **MPF** 0.3464% of entered value (min/max per current CBP notice) and **HMF** 0.125% for vessel imports; add any ADD/CVD if the user supplies a case number and rate.
6. **Total blocks 35–40** — entered value, duty, other fees, total — and reconcile the entered value to the invoice.
7. **Emit the dataset** grouped by 7501 block numbers and run the checklist.

---

## Source → Form 7501 field map

| From the source | → 7501 block |
|---|---|
| Filer + entry number | 1 (Entry Number) |
| Entry type 01 | 2 |
| Port of entry code | 6 |
| Import/entry dates | 7, 11 |
| Bond / surety | 4, 5 |
| B/L or AWB | 12 |
| Country of origin / export | 10, 14 |
| Importing carrier + mode | 8, 9 |
| Importer of record no. / consignee no. | 23, 22 |
| HTS number + description | 29 (A), 28 |
| Quantity in HTS units | 31 |
| Entered value | 32 (A) |
| Rate / SPI | 33 (A), 27 prefix |
| Duty + fees per line | 34 |
| Totals | 35 (entered value), 37 (duty), 38 (tax), 39 (other: MPF/HMF fees), 40 (total) |

---

## Worked example (end-to-end)

### Input — invoice + arrival data (pasted)

```
Importer: Example Retail Group LLC, IOR 12-3456789-00, continuous bond.
Vessel arrival Los Angeles (port 2704) 2026-07-02, entry filed 2026-07-06,
carrier SCAC EXMP, B/L EXMP12345678. Origin & export country: China (CN).
Invoice: 1,200 ceramic mugs, HTS 6912.00.4400 @ 9.8% ad valorem,
price paid USD 14,400 FOB Shanghai. No FTA claim. Entry no. 316-1234567-8.
```

### Output — entry summary dataset

```json
{
  "header": {
    "entryNumber": "316-1234567-8",
    "entryType": "01",
    "portOfEntry": "2704",
    "entryDate": "2026-07-06",
    "importDate": "2026-07-02",
    "modeOfTransport": "11",
    "importingCarrier": "EXMP",
    "billOfLading": "EXMP12345678",
    "countryOfOrigin": "CN",
    "exportingCountry": "CN",
    "importerOfRecord": "12-3456789-00",
    "bondType": "continuous"
  },
  "lines": [
    {
      "lineNo": 1,
      "hts": "6912004400",
      "description": "Ceramic mugs",
      "quantity": { "value": 100, "unit": "DOZ_PCS_CONVERTED", "note": "confirm HTS unit (doz. pcs.) and convert: 1200 pcs = 100 doz" },
      "enteredValue": 14400,
      "spi": null,
      "rate": { "type": "ad_valorem", "pct": 9.8 },
      "duty": 1411.20,
      "mpf": 49.88,
      "hmf": 18.00
    }
  ],
  "totals": {
    "enteredValue": 14400,
    "duty": 1411.20,
    "mpf": 49.88,
    "hmf": 18.00,
    "totalPayable": 1479.08
  },
  "checks": {
    "dutyRecomputed": "14400 * 0.098 = 1411.20",
    "mpfRecomputed": "14400 * 0.003464 = 49.88 (within min/max)",
    "hmfRecomputed": "14400 * 0.00125 = 18.00 (vessel)",
    "invoiceTiesToEnteredValue": true
  }
}
```

*Normalisation notes:* HTS dotted `6912.00.4400` → `6912004400`; duty, MPF and HMF are **recomputed** (never copied from a broker worksheet): 14,400 × 9.8% = 1,411.20; MPF 14,400 × 0.3464% = 49.88 (between the current min and max); HMF applies because the mode is vessel; total 1,411.20 + 49.88 + 18.00 = **1,479.08**.

---

## Dataset structure

```
Entry summary (7501)
├── Header (blocks 1–26: entry, ports, dates, transport, parties, bond)
├── Lines[] (blocks 27–34: HTS, SPI, quantity, entered value, rate, duty+fees)
└── Totals (blocks 35–40) + declaration (block 41–44)
```

---

## Code tables

### Entry type (block 2, selection)

| Code | Meaning |
|---|---|
| `01` | Consumption — free and dutiable |
| `03` | Consumption — ADD/CVD |
| `06` | Consumption — FTZ |
| `11` | Informal |
| `21` | Warehouse |

### Mode of transport (block 9, selection)

| Code | Mode |
|---|---|
| `11` | Vessel, containerized |
| `10` | Vessel, non-container |
| `40` | Air |
| `30` | Truck |
| `20` | Rail |

### Special program indicator (selection)

| SPI | Program |
|---|---|
| `S` | USMCA |
| `A` | GSP (when in force) |
| `IL` | US–Israel FTA |
| `E` | CBERA |

---

## Calculation rules

- **Ad valorem duty** = entered value × rate; **specific** = HTS quantity × rate; round to cents.
- **MPF** = entered value × 0.3464%, clamped to the current min/max per entry (amounts adjust annually — verify).
- **HMF** = entered value × 0.125%, **vessel imports only**.
- **Entered value** = transaction value (price paid/payable + assists, packing, selling commissions − international freight/insurance if included in the price).
- Line totals must sum to blocks 35–40 exactly; reconcile entered value to the invoice and flag any gap.

---

## Validation checklist

- [ ] Entry number check digit, type, port and date blocks complete
- [ ] HTS numbers 10-digit, from the user/broker's classification — never guessed
- [ ] Quantities converted to the HTS units of measure
- [ ] Entered value built per the valuation rules and tied to the invoice
- [ ] Duty, MPF (min/max) and HMF (vessel only) recomputed; ADD/CVD included when a case applies
- [ ] Totals equal the sum of lines; filing deadline (release + 10 working days) and ACH payment noted
- [ ] Dataset reviewed by the licensed broker / IOR before ABI transmission

*Last updated: 2026-09-27 — verify the current MPF min/max amounts, HTS revision, and 7501 block instructions (CBP Form 7501 Instructions / CATAIR AE chapter) at cbp.gov before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an Importer Security Filing (ISF 10+2)

**Type:** Skill  
**Region:** us  
**Skill ID:** `0b931a58-3f7a-44eb-9da2-769653c14600`

Convert booking and supplier data into the ISF-10 dataset keyed to the lowest bill of lading — all ten elements plus the recomputed 24-hours-before-lading deadline

**Full skill instructions — Build an Importer Security Filing (ISF 10+2):**

# Build an Importer Security Filing (ISF 10+2)

## Skill: Convert booking and supplier data into an ISF-10 dataset

**Region:** United States
**Category:** Customs & Trade — Importer Security Filing ("10+2", ACE)
**Does:** Takes the ocean booking, supplier and routing data for a US-bound container shipment and produces the **ISF-10** dataset — the ten importer data elements keyed to the lowest bill-of-lading — ready for the importer's agent to file in ACE **at least 24 hours before vessel lading**.
**Standard:** CBP Importer Security Filing (19 CFR §149) — ISF-10 (importer) / ISF-5 (carrier files separately)

> The AI builds the dataset; filing is by the ISF importer or its agent through ABI/ACE. The deadline is **24 hours before the cargo is laden aboard the vessel at the foreign port** — late/inaccurate ISFs draw **$5,000 liquidated damages** per violation. Two elements (manufacturer, ship-to) may be updated later, but the filing itself cannot wait. Ocean cargo only — air, truck and rail are out of scope.

---

## When this applies

- Every ocean shipment destined to the US (except FROB and IE/TE moves, which use the shorter ISF-5 — flag those, don't build them here).
- Gathering the 10 elements from the commercial chain: PO, supplier master, forwarder booking, HTS classification.
- Not the entry (7501 skill) and not the export EEI (AES skill).

---

## Conversion procedure

1. **Read the source.** Accept the booking confirmation, commercial invoice/PO and supplier data as text/CSV/JSON. The **lowest (house) bill of lading number** is the join key to the carrier's AMS filing — ask for it if missing; the ISF cannot be matched without it.
2. **Build the eight party/location elements** — seller, buyer, importer of record number, consignee number, manufacturer (or supplier), ship-to party, country of origin, and HTS-6 for each article. Use the **actual manufacturer** where known; a trading company is acceptable only under the flexible-interpretation rule and must be flagged.
3. **Add the two logistics elements** — container stuffing location and consolidator (stuffer) name/address.
4. **Key everything to the bill of lading** — house B/L (and master B/L when known) at the **lowest level** the carrier files in AMS.
5. **Check the clock** — compare the vessel's lading date/time to now and state the filing deadline explicitly.
6. **Emit the dataset**; note which of manufacturer/ship-to are provisional (updatable) vs final.
7. **Validate** with the checklist.

---

## Source → ISF-10 element map

| # | ISF element | From the source |
|---|---|---|
| 1 | Seller | Invoice seller / PO vendor |
| 2 | Buyer | PO buying entity |
| 3 | Importer of record number | IOR EIN/CBP-assigned no. |
| 4 | Consignee number(s) | Consignee EIN |
| 5 | Manufacturer (or supplier) | Supplier master / factory on PO |
| 6 | Ship-to party | Final delivery warehouse |
| 7 | Country of origin | Per article, as on the invoice |
| 8 | HTS-6 | Classification sheet (6-digit minimum) |
| 9 | Container stuffing location | Forwarder booking / origin CFS |
| 10 | Consolidator (stuffer) | Forwarder booking |
| key | Lowest bill of lading | House B/L on the booking |

---

## Worked example (end-to-end)

### Input — booking + PO data (pasted)

```
PO 88421: Example Retail Group LLC (IOR 12-3456789-00, consignee same) buys
1,200 ceramic mugs from Shanghai Housewares Co (seller & manufacturer,
88 Factory Rd, Shanghai CN). Origin CN, HTS 6912.00.
Ship to: ERG Distribution Center, 2200 Logistics Pkwy, Ontario CA.
Stuffed at Shanghai Container Freight Station, 200 Port Ave, Shanghai (consolidator:
Example Freight Ltd, same address). House B/L EXFR55511122 (master EXMP12345678).
Vessel MV EXAMPLE loads Shanghai 2026-07-15 14:00 local.
```

### Output — ISF-10 dataset

```json
{
  "billOfLading": { "house": "EXFR55511122", "master": "EXMP12345678", "level": "house" },
  "deadline": { "ladenAboard": "2026-07-15T14:00+08:00", "fileBy": "2026-07-14T14:00+08:00" },
  "elements": {
    "seller": { "name": "Shanghai Housewares Co", "address": "88 Factory Rd, Shanghai, CN" },
    "buyer": { "name": "Example Retail Group LLC", "address": "2200 Logistics Pkwy, Ontario, CA, US" },
    "importerOfRecordNumber": "12-3456789-00",
    "consigneeNumber": "12-3456789-00",
    "manufacturer": { "name": "Shanghai Housewares Co", "address": "88 Factory Rd, Shanghai, CN", "provisional": false },
    "shipTo": { "name": "ERG Distribution Center", "address": "2200 Logistics Pkwy, Ontario, CA, US", "provisional": false },
    "articles": [
      { "htsSix": "691200", "countryOfOrigin": "CN", "manufacturerRef": "Shanghai Housewares Co" }
    ],
    "containerStuffingLocation": { "name": "Shanghai Container Freight Station", "address": "200 Port Ave, Shanghai, CN" },
    "consolidator": { "name": "Example Freight Ltd", "address": "200 Port Ave, Shanghai, CN" }
  },
  "flags": []
}
```

*Normalisation notes:* HTS `6912.00` → six-digit `691200` (ISF needs only HTS-6; the entry will use 10); the file-by time is **recomputed as lading minus 24 hours** in the port's local time; manufacturer/ship-to are marked final because actual parties were supplied.

---

## Dataset structure

```
ISF-10
├── Bill-of-lading key (house + master, lowest level filed in AMS)
├── Deadline (laden-aboard − 24h)
├── Parties (seller, buyer, IOR no., consignee no., manufacturer, ship-to)
├── Articles[] (HTS-6 + country of origin, linked to manufacturer)
└── Logistics (stuffing location, consolidator)
```

---

## Code tables

### ISF variants

| Filing | When |
|---|---|
| `ISF-10` | Cargo destined to the US (this skill) |
| `ISF-5` | FROB / IE / TE cargo transiting the US — fewer elements, usually the carrier/forwarder files |

### Amendment codes (common)

| Action | Meaning |
|---|---|
| `Replace` | Full replacement of a filed ISF |
| `Update MF/ST` | Manufacturer / ship-to finalized after initial filing |
| `Withdraw` | Booking cancelled |

---

## Calculation rules

- **File-by time** = laden-aboard timestamp − 24 hours, in the load-port's local time; if lading is unknown, use the earliest possible cut-off from the booking and say so.
- One ISF per **lowest B/L**; multiple POs/containers on one house B/L = one filing with repeated article groups.
- HTS at **6 digits minimum** per article; origin per article, not per shipment.

---

## Validation checklist

- [ ] House (lowest) B/L number present — the AMS match key
- [ ] All 10 elements populated; provisional manufacturer/ship-to flagged for timely update
- [ ] HTS-6 and country of origin per article
- [ ] File-by time computed (lading − 24h) and still in the future — escalate immediately if not
- [ ] IOR / consignee numbers formatted as CBP identifiers
- [ ] Filed via ABI/ACE by the ISF importer's agent; acceptance (and later match) confirmed

*Last updated: 2026-07-04 — verify current ISF rules (19 CFR §149), flexible-interpretation status and liquidated-damages guidelines at cbp.gov before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a State Sales & Use Tax Return Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `4c59e703-1220-4d8f-b654-ebb278b78f8e`

Convert sales data into a state sales/use tax return dataset (JSON) — economic-nexus determination, taxability, district/local rate stacking, marketplace-facilitator deductions, multi-jurisdiction tax, and self-assessed use tax

**Full skill instructions — Build a State Sales & Use Tax Return Dataset:**

# Build a State Sales & Use Tax Return Dataset

## Skill: Convert sales data into a multi-jurisdiction state sales/use tax return dataset

**Region:** United States
**Category:** Sales & Use Tax — state/local return
**Does:** Takes a period's sales data and produces a **state sales & use tax return dataset** (JSON) with gross/taxable/exempt sales and tax due broken out by state, county, city, and special district — ready to key into a state DOR portal or a Streamlined (SST) simplified electronic return.
**Standard:** State DOR sales/use tax return (jurisdiction-specific; SUT/STR). Worked example models a home-rule, destination-sourced state.

> Sales-tax rules are **jurisdiction-specific and change frequently** (rates, thresholds, taxability, sourcing). The AI computes from the rates and taxability you supply or that it is instructed to look up; always confirm current rates and nexus rules with the state DOR or your tax engine before filing. Economic-nexus thresholds derive from *South Dakota v. Wayfair*.

---

## When this applies

- A seller files a periodic **state sales/use tax return** and must allocate tax to local jurisdictions (destination sourcing).
- Covers marketplace-facilitator deductions, exempt/resale sales, and **use tax** self-assessed on taxable purchases where sales tax was not charged.
- Not a single national format — each state DOR differs; this produces a normalized dataset that maps onto the state's return lines or an SST simplified return.

---

## Conversion procedure

1. **Read the source.** Accept CSV/JSON of transactions (date, ship-to jurisdiction, amount, tax collected, exemption reason, channel) plus a rate/taxability table. Identify the filing state and period.
2. **Determine nexus.** Confirm the seller has nexus (physical or economic — e.g. >$100k sales or 200 transactions, state-specific). Flag if below threshold.
3. **Classify each sale.** Taxable, exempt (resale/exemption certificate), or marketplace-facilitated (collected by the marketplace → deductible from the seller's taxable base).
4. **Allocate by jurisdiction.** Assign each taxable sale to state + county + city + special district by the ship-to address; stack the local rates.
5. **Compute** gross sales, deductions, taxable sales, and tax per jurisdiction; sum to the return total; apply any timely-filing discount.
6. **Emit the JSON** dataset; **validate** with the checklist.

---

## Source → return field map

| From the source | → Target field |
|---|---|
| Filing state + period | `state`, `period.start/end` |
| All sales (incl. exempt) | `gross_sales` |
| Marketplace-facilitated sales | `deductions.marketplace_facilitator` |
| Exempt/resale sales | `deductions.exempt_resale` |
| Gross − deductions | `taxable_sales` |
| Per ship-to jurisdiction taxable base | `jurisdictions[].taxable` |
| State/county/city/district rate | `jurisdictions[].rate` |
| Tax per jurisdiction | `jurisdictions[].tax` |
| Self-assessed use tax | `use_tax_due` |
| Sum of jurisdiction tax + use tax | `total_tax_due` |
| Vendor discount (if allowed) | `vendor_discount` |
| Net remittance | `net_due` |

---

## Document structure

```
sales_use_tax_return
├── filer            (name, state tax id)
├── state, period
├── gross_sales
├── deductions       (marketplace_facilitator, exempt_resale, other)
├── taxable_sales
├── jurisdictions[]  (code, level, rate, taxable, tax)
├── use_tax_due
├── total_tax_due
├── vendor_discount
└── net_due
```

---

## Code tables

### Jurisdiction level

| Level | Meaning |
|---|---|
| `state` | Statewide rate |
| `county` | County rate |
| `city` | Municipal / home-rule city rate |
| `special` | Special-purpose district (transit, stadium, etc.) |

### Common deduction reasons

| Code | Meaning |
|---|---|
| `resale` | Sale for resale (resale/exemption certificate on file) |
| `exempt_entity` | Sale to exempt entity (government, 501(c)(3)) |
| `marketplace` | Tax collected & remitted by a marketplace facilitator |
| `exempt_product` | Non-taxable product category |

---

## Calculation rules

- **Taxable sales** = `gross_sales − Σ deductions`.
- **Combined rate** per ship-to = `state_rate + county_rate + city_rate + special_rate`.
- **Tax per jurisdiction line** = `taxable_in_jurisdiction × that level's rate`, rounded to the cent.
- **Use tax** = `taxable_purchases_without_tax × applicable_rate` (self-assessed).
- **Total tax due** = Σ jurisdiction tax + use tax.
- **Net due** = `total_tax_due − vendor_discount` (only if the state allows a timely-filing discount).
- Recompute all totals from the per-jurisdiction lines; flag any mismatch with the source.

---

## Worked example (end-to-end)

### Input — monthly sales summary (home-rule state)

```
Filer: Widgets LLC, State acct 12-345678-9, State: CO, Period: May 2026
Gross sales: 120,000
  Marketplace-facilitated (Amazon): 40,000
  Resale (certificate): 10,000
Taxable destination: Denver — state 2.90% + RTD/special 1.10% + Denver city 4.81% = 8.81%
Use tax: office supplies 1,000 untaxed @ 2.90% state
```

### After classification + computation (intermediate)

```
taxable_sales = 120000 - 40000 - 10000 = 70000  (all destined to Denver)
state tax   70000 × 0.0290 = 2030.00
special tax 70000 × 0.0110 = 770.00
city tax    70000 × 0.0481 = 3367.00
use tax     1000 × 0.0290  = 29.00
total = 2030 + 770 + 3367 + 29 = 6196.00
```

### Output — sales & use tax return dataset

```json
{
  "filer": { "name": "Widgets LLC", "state_account": "12-345678-9" },
  "state": "CO",
  "period": { "start": "2026-05-01", "end": "2026-05-31" },
  "gross_sales": 120000.00,
  "deductions": {
    "marketplace_facilitator": 40000.00,
    "exempt_resale": 10000.00,
    "other": 0.00
  },
  "taxable_sales": 70000.00,
  "jurisdictions": [
    { "code": "CO-STATE", "level": "state", "rate": 0.0290, "taxable": 70000.00, "tax": 2030.00 },
    { "code": "CO-RTD",   "level": "special", "rate": 0.0110, "taxable": 70000.00, "tax": 770.00 },
    { "code": "DENVER",   "level": "city", "rate": 0.0481, "taxable": 70000.00, "tax": 3367.00 }
  ],
  "use_tax_due": 29.00,
  "total_tax_due": 6196.00,
  "vendor_discount": 0.00,
  "net_due": 6196.00
}
```

Normalisations shown: deductions subtracted (`120000 − 40000 − 10000 = 70000`); each jurisdiction tax recomputed from its own rate; use tax self-assessed `1000 × 2.90% = 29.00`; total summed across lines `6196.00`.

---

## Validation checklist

- [ ] Nexus confirmed (physical or economic threshold) for the filing state; flagged if below
- [ ] Every sale classified: taxable, exempt/resale, or marketplace-facilitated
- [ ] Deductions documented (certificates / marketplace remittance) and subtracted from gross
- [ ] `taxable_sales = gross_sales − Σ deductions`
- [ ] Each jurisdiction line uses the correct current rate; local rates stacked by ship-to address
- [ ] Use tax self-assessed on untaxed taxable purchases
- [ ] `total_tax_due = Σ jurisdiction tax + use tax`; `net_due` applies discount only if allowed
- [ ] Rates and taxability confirmed against the state DOR / tax engine before filing

---

*Last updated: 2026-06-13 — verify current state/local rates, economic-nexus thresholds, taxability rules, and the specific state return format before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
