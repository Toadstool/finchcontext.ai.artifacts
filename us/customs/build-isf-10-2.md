# Build an Importer Security Filing (ISF 10+2)

## Skill: Convert booking and supplier data into an ISF-10 dataset

**Region:** United States
**Category:** Customs & Trade — Importer Security Filing ("10+2", ACE)
**Does:** Takes the ocean booking, supplier and routing data for a US-bound container shipment and produces the **ISF-10** dataset — the ten importer data elements keyed to the lowest bill-of-lading — ready for the importer's agent to file in ACE **at least 24 hours before vessel lading**.
**Standard:** CBP Importer Security Filing (19 CFR §149) — ISF-10 (importer) / ISF-5 (carrier files separately)

> The AI builds the dataset; filing is by the ISF importer or its agent through ABI/ACE. The deadline is **24 hours before the cargo is laden aboard the vessel at the foreign port** — late/inaccurate ISFs draw **$5,000 liquidated damages** per violation. Two elements (manufacturer, ship-to) may be updated later, but the filing itself cannot wait. Ocean cargo only — air, truck and rail are out of scope.

---

## When this applies

- Every ocean shipment destined to the US (including FROB and IE/TE moves, which use the shorter ISF-5 — flag those, don't build them here).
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
