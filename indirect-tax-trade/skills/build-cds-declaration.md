# Build a UK CDS Customs Declaration

## Skill: Convert commercial shipment documents into a CDS import/export declaration data set

**Region:** United Kingdom
**Category:** Customs — CDS (Customs Declaration Service), HMRC; UCC-aligned data element groups 1–8
**Does:** Takes the commercial invoice, packing list and transport data for a shipment and produces the **CDS declaration** as a complete data-element set — party EORIs, procedure codes, commodity codes, valuation and tax lines — ready to key into (or submit via) CDS-connected software, with duty and import VAT recomputed for cross-check.
**Schema version:** CDS (UK Trade Tariff, volume 3 — CDS declaration completion rules; data element groups 1–8)

> A CDS declaration is a **data-element grid, not a form**: every value lives in a numbered DE (e.g. importer EORI in DE 3/16, commodity code in DE 6/14–6/17, procedure in DE 1/10). Codes come from the **UK Trade Tariff (CDS volume 3)** and its appendices — procedure codes, document codes, and measure rates change; look each one up at declaration time. The declarant is legally liable for the content: recompute the customs value and tax lines from the invoice, never copy an agent's estimate, and ask when a required element (origin, Incoterm, freight cost) is missing.

---

## When this applies

- **Imports** into Great Britain (and NI movements under the Windsor Framework rules where CDS applies) and **exports** from the UK — standard (`A`) or simplified/supplementary declaration flows.
- Inputs: commercial invoice, packing list, transport document, licences/certificates, origin proofs (for preference), and the importer/exporter EORI numbers.

---

## Conversion procedure

1. **Read the source.** Accept invoice/packing-list PDFs (text layer), CSV line exports, or pasted shipment summaries.
2. **Extract parties (group 3):** importer EORI (DE 3/16), declarant EORI (DE 3/18) and representation status (DE 3/21 — direct/indirect), exporter (DE 3/1), any authorisation holders (DE 3/39).
3. **Extract the movement (groups 1, 5, 7):** declaration type (DE 1/1 `IM`/`EX`/`CO`), additional type (DE 1/2), **procedure code** (DE 1/10, e.g. `4000` home use) + additional procedure codes (DE 1/11), dispatch/destination countries (DE 5/14, 5/8), goods location (DE 5/23), transport mode at border (DE 7/4), container IDs (DE 7/10).
4. **Extract each goods item (group 6):** description (DE 6/8), **commodity code** — 8-digit CN (DE 6/14) + TARIC/national additional codes (DE 6/15–6/17), packages type/count/marks (DE 6/9–6/11), net/gross mass (DE 6/1, 6/5), supplementary units (DE 6/2) where the tariff requires them.
5. **Extract valuation (group 4):** Incoterm (DE 4/1), invoice currency + total (DE 4/10–4/11), item price (DE 4/14), valuation method (DE 4/16, method 1 transaction value default), additions/deductions (freight, insurance per DE 4/9), preference claim (DE 4/17) with the origin proof in DE 2/3.
6. **Documents (group 2):** previous documents (DE 2/1), AI statements (DE 2/2), and document/certificate codes (DE 2/3 — invoice `N935`, licences, origin proofs); LRN (DE 2/5).
7. **Compute** the customs value and tax lines (see *Calculation rules*) per item: duty at the tariff rate for the commodity/origin, then import VAT — flag differences from any pre-computed figure.
8. **Emit the declaration set** per *Document structure*; the user submits via their CDS software/API and checks the acceptance (MRN) and the tax calculation CDS returns against ours.

---

## Source → CDS data element map

| From the source | → Data element |
|---|---|
| Declaration/goods direction | `1/1` (`IM`, `EX`, `CO`) + `1/2` |
| Customs procedure | `1/10` + `1/11` |
| Previous documents (e.g. transport doc) | `2/1` |
| Additional information statements | `2/2` |
| Invoice, licences, origin proofs | `2/3` (code + reference) |
| Trader reference (LRN) | `2/5` |
| Exporter / importer / declarant | `3/1` / `3/16` / `3/18` (+ `3/21`) |
| Incoterm + place | `4/1` |
| Invoice currency / total | `4/10` / `4/11` |
| Item price | `4/14` |
| Valuation method / additions | `4/16` / `4/9` |
| Preference | `4/17` |
| Dispatch / destination country | `5/14` / `5/8` |
| Goods location | `5/23` |
| Net mass / supplementary units / gross mass | `6/1` / `6/2` / `6/5` |
| Description / packages | `6/8` / `6/9`–`6/11` |
| Commodity code (CN + TARIC + national) | `6/14`–`6/17` |
| Transport mode / container | `7/4` / `7/10` |

---

## Worked example (end-to-end)

### Input — commercial invoice (extracted text)

```
Seller: Shenzhen Bright Electronics Co., Shenzhen CN
Buyer:  Thames Retail Ltd, London — EORI GB123456789000
Invoice INV-8891, 2026-06-18, CIF London, USD 24,000.00
1,200 units LED desk lamps, HS 9405.21, net 960 kg, gross 1,080 kg,
40 cartons. Sea freight, container TCLU1234567.
(No preference claim — CN origin, UKGT rate applies.)
```

### After extraction + normalization (intermediate)

```json
{
  "declaration": {"de_1_1": "IM", "de_1_2": "A", "de_1_10": "4000", "de_1_11": ["000"]},
  "parties": {"importerEori_3_16": "GB123456789000",
              "declarantEori_3_18": "GB123456789000", "representation_3_21": "1",
              "exporter_3_1": "Shenzhen Bright Electronics Co."},
  "movement": {"dispatch_5_14": "CN", "destination_5_8": "GB",
               "location_5_23": "GBAUFXTFXTFXT", "mode_7_4": "1",
               "container_7_10": "TCLU1234567"},
  "valuation": {"incoterm_4_1": "CIF London", "currency_4_10": "USD",
                "invoiceTotal_4_11": 24000.00, "method_4_16": "1",
                "fxRate": 0.7850, "customsValueGBP": 18840.00},
  "items": [{
    "description_6_8": "LED desk lamps",
    "commodity_6_14": "94052100", "taric_6_15": "00",
    "packages_6_9": "CT", "packageCount_6_10": 40,
    "netKg_6_1": 960.0, "grossKg_6_5": 1080.0,
    "price_4_14": 24000.00,
    "dutyRatePct": 4.7, "duty": 885.48,
    "vatBase": 19725.48, "vatRatePct": 20.0, "importVat": 3945.10
  }],
  "documents_2_3": [{"code": "N935", "reference": "INV-8891"}],
  "lrn_2_5": "TRL-2026-0618-01"
}
```

### Output — CDS declaration set (keyed by data element)

```
DE 1/1  IM        DE 1/2  A         DE 1/10 4000      DE 1/11 000
DE 2/1  (transport doc)             DE 2/3  N935 INV-8891
DE 2/5  TRL-2026-0618-01
DE 3/1  Shenzhen Bright Electronics Co.
DE 3/16 GB123456789000              DE 3/18 GB123456789000   DE 3/21 1
DE 4/1  CIF London                  DE 4/10 USD   DE 4/11 24000.00
DE 4/14 24000.00                    DE 4/16 1     DE 4/17 100 (no preference)
DE 5/8  GB    DE 5/14 CN            DE 5/23 GBAUFXTFXTFXT
DE 6/1  960 kg   DE 6/5 1080 kg     DE 6/8  LED desk lamps
DE 6/9  CT       DE 6/10 40         DE 6/14 94052100   DE 6/15 00
DE 7/4  1 (sea)  DE 7/10 TCLU1234567

Tax lines (recomputed):
  Customs value: USD 24,000.00 × 0.7850 = £18,840.00 (CIF — freight/insurance included)
  Duty (A00):    £18,840.00 × 4.7%  = £885.48
  Import VAT (B00): (£18,840.00 + £885.48) × 20% = £3,945.10
```

Cross-checks shown: the CIF Incoterm means no separate freight addition (method 1 value = invoice total converted at the customs exchange rate); the duty rate is looked up on the UK Trade Tariff for `9405 21 00` / CN origin — CDS recalculates these on acceptance, and our figures are the reasonableness check against its response.

---

## Document structure

```
CDS declaration
├── Group 1  message/procedure (1/1, 1/2, 1/10, 1/11)
├── Group 2  references & documents (2/1–2/7)
├── Group 3  parties (3/1–3/40 — EORIs, representation)
├── Group 4  valuation & taxes (4/1–4/17)
├── Group 5  countries/locations (5/8–5/27)
├── Group 6  goods identification (6/1–6/18)
├── Group 7  transport (7/2–7/19)
└── Group 8  other (quota 8/1, guarantee 8/2–8/3)
```

---

## Code tables

### DE 1/10 procedure codes (headline): `4000` home use · `4071` from customs warehouse · `5100` inward processing · `1000` permanent export · `3151` re-export after IP
### DE 4/17 preference: `100` no preference · `300` tariff-preference claim (origin proof in 2/3)
### DE 7/4 mode: `1` sea · `3` road · `4` air · `2` rail
### Tax types on the calculation: `A00` customs duty · `B00` import VAT · excise codes per tariff
### Document codes (DE 2/3, headline): `N935` invoice · `N954`/`U110` origin proofs · licence codes per commodity

---

## Calculation rules

- **Customs value (method 1)** = price paid/payable + additions per the Incoterm (freight/insurance to the UK border if not already included — CIF includes them; EXW/FOB require adding actuals) − allowable deductions; convert at the **HMRC customs exchange rate** for the month.
- **Duty** = customs value × tariff rate for (commodity code, origin, preference); quota/anti-dumping measures per TARIC-style measure lookups.
- **Import VAT** = (customs value + duty + other charges to destination) × VAT rate (20% standard); postponed VAT accounting moves payment to the VAT return but not the calculation.
- Mass and supplementary units must reconcile to the packing list; item prices must sum to DE 4/11.

---

## Validation checklist

- [ ] EORIs valid (GB… format) and representation status correct
- [ ] Procedure code + additional codes valid for the movement per CDS volume 3, appendix lookups current
- [ ] Commodity codes checked on the UK Trade Tariff (rate, unit, licence and document requirements for that code)
- [ ] Valuation method, Incoterm handling, and exchange rate applied; customs value recomputed
- [ ] Duty and import VAT recomputed and reconciled against the CDS-returned calculation after submission
- [ ] All required documents coded in DE 2/3 (invoice, licences, origin proof for any preference)
- [ ] Item prices sum to the invoice total; masses reconcile to the packing list
- [ ] Declaration accepted (MRN received) and the acceptance's tax lines match — discrepancies investigated, not ignored

---

*Last updated: 2026-09-27 — verify procedure/document/AI code appendices, tariff rates, and the customs exchange rate against the current UK Trade Tariff (CDS volume 3) before submission.*
