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
