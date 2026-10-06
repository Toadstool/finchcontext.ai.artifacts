# Agent: United Kingdom Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for United Kingdom: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `b76cf9e2-f9d0-5f4e-998b-3e75d0d390e7`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a UK CDS Customs Declaration; Build EC Sales List VAT101 — Northern Ireland (XML/Online); Build Intrastat Declaration — Northern Ireland (INSTAT CSV/Online); Build MTD ITSA Final Declaration (JSON); Build MTD for Income Tax Quarterly Update (JSON); Build MTD VAT Return JSON (HMRC API).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a UK CDS Customs Declaration

**Type:** Skill  
**Region:** uk  
**Skill ID:** `142ddcad-3b2d-4d0c-8eea-c2bab01a88f2`

Convert commercial shipment documents into a CDS declaration data-element set (groups 1–8) — EORIs, procedure and commodity codes, valuation, and recomputed duty and import VAT

**Full skill instructions — Build a UK CDS Customs Declaration:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build EC Sales List VAT101 — Northern Ireland (XML/Online)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f1a47382-2e5a-47d2-9de0-d91957f56df4`

Assemble a business's B2B supplies of goods moved from Northern Ireland to VAT-registered EU customers into the EC Sales List (form VAT101) for HMRC's online / CSV/XML submission — customer country code, XI/EU VAT number and value, NI-only scope under the Windsor Framework, with a worked example.

**Full skill instructions — Build EC Sales List VAT101 — Northern Ireland (XML/Online):**

# Build EC Sales List VAT101 — Northern Ireland (XML/Online)

## Skill: Assemble NI→EU B2B goods sales into the VAT101 EC Sales List

**Region:** United Kingdom
**Category:** Tax — VAT
**Does:** Takes a business's B2B supplies of **goods** moved from **Northern Ireland to VAT-registered customers in the EU** and assembles the **EC Sales List (form VAT101)** for HMRC's online / structured submission, listing each customer's country code, VAT number and value.
**Spec:** HMRC **EC Sales List (VAT101)** — online form / CSV/XML upload (Windsor Framework, NI goods only)

> Reports the value of intra-EU goods supplies under the **Northern Ireland Protocol / Windsor Framework**. Since Brexit, ESL applies in the UK **only** to NI goods movements (XI VAT numbers); services and GB-origin goods are out of scope. Element names follow the VAT101 form, not a verbatim schema.

---
## When this applies
- A business with an **XI VAT registration** makes **zero-rated B2B supplies of goods** from NI to VAT-registered customers in EU member states.
- Includes **triangulation** (indicator 2) and **call-off / consignment** arrangements where reportable.
- Excludes **services** (no longer reportable post-Brexit) and **GB-to-EU** goods (now exports).

---
## Structure (sales → VAT101 lines)
```
Header: XI VAT registration number, period (calendar month/quarter), submission date
Per customer line:
  - Country Code (2-letter EU member state, e.g. IE, DE, FR)
  - Customer VAT Number (without country prefix)
  - Total Value of Supplies (£, whole pounds)
  - Indicator: 0 = B2B goods, 2 = triangulation (intermediary)
Total value of all lines
```

---
## Data rules
- **XI prefix** — only **NI (XI)** registrations file ESL; the customer VAT number is validated against **VIES** format for its member state.
- **Goods only** — supply of services is excluded; indicator **3** (services) is no longer used for UK ESL.
- **GBP rounding** — values reported in **whole pounds** (no pence), summed per customer per period.
- **Reconciliation** — total ESL goods value should reconcile to **VAT return box 8** (and Intrastat dispatches where applicable).
- **Frequency** — monthly or quarterly per HMRC's threshold rules; due by the **21st** (online) after the period end.

---
## Worked example (outline)
```
XI VAT 123 4567 89, period 06/2026
  IE  1234567T   12,500   indicator 0
  DE  811569869  8,000    indicator 0
  FR  40123456824 3,200   indicator 2 (triangulation)
  Total: 23,700
```
Submitted via the HMRC EC Sales List online service / CSV upload by the **21st** after period end.

---
## Validation checklist
- [ ] Filing entity holds an **XI (NI) VAT registration**
- [ ] Only **B2B goods** supplies included; services excluded
- [ ] Each line has valid **country code + customer VAT number** (VIES format)
- [ ] Correct **indicator** (0 goods / 2 triangulation)
- [ ] Values in **whole pounds**; line and total sums correct
- [ ] Reconciles to **VAT return box 8**
- [ ] Submitted by the **21st** after the period (online)

---
*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (gov.uk/hmrc) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Intrastat Declaration — Northern Ireland (INSTAT CSV/Online)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `77f6114a-7d3e-45be-bfd5-5731765a678a`

Assemble a business's movements of goods between Northern Ireland and the EU into the Intrastat supplementary declaration for HMRC's uktradeinfo service / CSV upload — 8-digit CN commodity codes, partner Member State, net mass and GBP values, NI-only scope and 2025 thresholds (Arrivals £500k / Dispatches £250k), due by the 21st of the following month, with a worked example.

**Full skill instructions — Build Intrastat Declaration — Northern Ireland (INSTAT CSV/Online):**

# Build Intrastat Declaration — Northern Ireland (INSTAT CSV/Online)

## Skill: Assemble NI↔EU goods movements into an Intrastat declaration

**Region:** United Kingdom
**Category:** Government — Statistics
**Does:** Takes a business's movements of **goods between Northern Ireland and the EU** and assembles the **Intrastat (Supplementary Declaration)** for HMRC's **uktradeinfo** online service / CSV upload, listing commodity codes, values, quantities and partner Member States.
**Spec:** HMRC **Intrastat** (Notice 60) — INSTAT-style supplementary declaration, CSV/online upload (Windsor Framework, NI goods only)

> Reports the statistical value of intra-EU goods trade. Since Brexit, Intrastat survives in the UK **only** for NI–EU movements; GB imports/exports are out of scope. Field names below follow the Intrastat declaration layout, not a verbatim schema.

---
## When this applies
- A business moves goods **between NI and the EU (Dispatches/Arrivals)** above the annual thresholds.
- **2025 thresholds:** Arrivals £500,000; Dispatches £250,000 — declarations required once exceeded, continuing for the rest of the year.
- Monthly: due by the **21st of the month** following the reference period.
- Out of scope: GB↔EU trade, services, and below-threshold traders.

---
## Structure (movements → declaration)
```
Header: PSI VAT number (XI prefix), reference period (YYYY-MM),
        flow (Arrival / Dispatch)
Per line item:
  - Commodity Code (8-digit CN code)
  - Partner Member State (ISO 2-char country code)
  - Country of Origin (Arrivals)
  - Nature of Transaction (NoTC)
  - Net Mass (kg) and Supplementary Units (if required by CN code)
  - Invoice Value (GBP, whole pounds)
  - Delivery Terms (Incoterms) — if above the delivery-terms threshold
```

---
## Data rules
- **Identifiers** — trader **VAT number with XI prefix**; branch ID where used.
- **Commodity codes** — 8-digit CN codes from the current Intrastat Classification Nomenclature; supplementary units mandatory where the code requires them.
- **GBP rounding** — invoice value to the nearest **whole pound**; net mass to whole kilograms (≥1kg, else 1).
- **Reconciliation** — totals should reconcile to VAT-return EC figures / ESL where applicable.
- **Nil/Arrival vs Dispatch** — separate declarations per flow; a nil declaration is required if registered but no movements occurred.

---
## Worked example (outline)
```
PSI XI123456789, period 2026-05, flow = Dispatch
  Line 1: CN 84713000, partner IE, NoTC 11, net mass 120 kg, value £8,450
  Line 2: CN 39269097, partner DE, NoTC 11, net mass 60 kg, value £1,200
  Total invoice value £9,650
```
Submitted via the uktradeinfo online service / CSV upload by the **21st**.

---
## Validation checklist
- [ ] Movements are **NI↔EU goods** only (XI VAT number)
- [ ] Thresholds checked (Arrivals £500k / Dispatches £250k, 2025)
- [ ] Valid 8-digit **CN commodity codes** with supplementary units where required
- [ ] **Partner Member State** and Nature of Transaction codes valid
- [ ] Values to **whole pounds**; net mass in kg
- [ ] Separate **Arrival / Dispatch** declarations; nil return if none
- [ ] Submitted by the **21st** following the reference month

---
*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, thresholds and deadline against current authority (gov.uk/hmrc, uktradeinfo, Notice 60) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build MTD ITSA Final Declaration (JSON)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `ca93f216-40d5-4e93-ac04-b286eaf1ca8a`

Assemble a taxpayer's finalised year-end figures, adjustments and other income into the End of Period Statement / Final Declaration crystallisation submission for HMRC's Making Tax Digital for Income Tax REST API — annual adjustments, finalDeclaration-intent calculation and calculationId, GBP rounding, NINO/UTR identifiers, due by 31 January, with a worked example.

**Full skill instructions — Build MTD ITSA Final Declaration (JSON):**

# Build MTD ITSA Final Declaration (JSON)

## Skill: Assemble year-end figures into the End of Period Statement and Final Declaration

**Region:** United Kingdom
**Category:** Tax — Income/MTD
**Does:** Takes a taxpayer's finalised year-end business figures, adjustments and other income, and assembles the **End of Period Statement (EOPS) crystallisation / Final Declaration** submission for HMRC's **MTD for Income Tax** REST API, confirming the tax year is complete and correct.
**Spec:** HMRC **MTD for Income Tax** REST API — Self Assessment / crystallisation (JSON over OAuth 2.0 with fraud-prevention headers)

> Confirms a tax year for a sole trader or landlord after the four cumulative quarterly updates. The Final Declaration replaces the old SA100 self-assessment return; element names below follow the form/API, not a verbatim schema.

---
## When this applies
- After the **fourth quarterly update** for each business source and any accounting adjustments (capital allowances, disallowable expenses, private-use adjustments, basis-period transition).
- Once **all income sources** for the tax year are known (employment, savings, dividends, gains, reliefs).
- Due by the **Self Assessment deadline of 31 January** following the tax year (e.g. 2026/27 due 31 Jan 2028).

---
## Structure (year-end → Final Declaration)
```
1. Per business source: finalise via EOPS-style annual submission
   - adjustments { ... }, allowances { capitalAllowanceMainPool, ... },
     nonFinancials { class4NicsExemptionReason, ... }
2. Retrieve calculation: trigger /calculation (intent = "finalDeclaration")
   -> returns calculationId + tax liability
3. Crystallise: POST .../income-tax/calculations/{taxYear}/{calculationId}/final-declaration
   (empty body; declares figures true and complete)
```

---
## Data rules
- **Sequence** — all quarterly updates and annual adjustments must be submitted before triggering the final calculation; crystallisation fails if the period data is incomplete.
- **calculationId** — the Final Declaration references the latest `finalDeclaration`-intent calculation for that `taxYear`; a stale id is rejected.
- **GBP rounding** — income rounded down to whole pounds, tax/allowances per HMRC convention; reliefs and allowances at 2 dp where the API requires.
- **Reconciliation** — the declared liability must match the HMRC calculation; recompute after any late adjustment.
- **Identifiers** — taxpayer **NINO** and **UTR**, `taxYear` in `YYYY-YY` form, plus OAuth user session and fraud-prevention headers.

---
## Worked example (outline)
```
Sole trader 2026-27, NINO QQ123456C, UTR 2234567890
  Quarterly updates Q1-Q4 submitted (cumulative)
  Annual adjustments: capital allowances main pool £3,200; disallowable £450
  Trigger calculation (finalDeclaration) -> calculationId c0ffee...; liability £4,812.40
  POST final-declaration {calculationId} -> 204 No Content
```
Submitted to the MTD ITSA crystallisation endpoint for the tax year, due **31 January** after year end.

---
## Validation checklist
- [ ] All four **quarterly updates** and **annual adjustments** submitted first
- [ ] Calculation triggered with **finalDeclaration** intent; current `calculationId` used
- [ ] All **other income** (employment, savings, dividends, gains) included
- [ ] **NINO + UTR** and `taxYear` (YYYY-YY) correct
- [ ] Declared liability **reconciles** to the HMRC calculation
- [ ] OAuth session + **fraud-prevention headers** present
- [ ] Submitted by **31 January** following the tax year

---
*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (gov.uk/hmrc) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build MTD for Income Tax Quarterly Update (JSON)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f39dd8d9-ef58-4d3c-a796-7d7d428201de`

Convert a business's cumulative income and expenses into the JSON body for HMRC's Making Tax Digital for Income Tax (MTD ITSA) quarterly update API — per business source (self-employment / UK & foreign property), standard or calendar quarter periods, category breakdown or consolidated expenses, GBP 2-decimal rules, cumulative year-to-date basis, fraud-prevention headers, mandatory from 6 April 2026 for qualifying income over £50,000, with a worked example

**Full skill instructions — Build MTD for Income Tax Quarterly Update (JSON):**

# Build MTD ITSA Quarterly Update (JSON)

## Skill: Convert business income & expenses into a quarterly MTD Income Tax update

**Region:** United Kingdom
**Category:** Tax — Making Tax Digital for Income Tax (MTD ITSA)
**Does:** Takes a business's income and expense totals for a period and maps them onto the JSON body for HMRC's **MTD for Income Tax** quarterly update API, per business source (self-employment / UK & foreign property).
**Spec:** HMRC **MTD for Income Tax** REST API — cumulative quarterly update (JSON over OAuth 2.0, fraud-prevention headers)

> Mandatory from **6 April 2026** for sole traders & landlords with qualifying income **over £50,000** (over £30,000 from April 2027). Quarterly updates are **cumulative** from the start of the tax year; the year is finalised separately by the **Final Declaration** (see `build-mtd-itsa-final-declaration-json`).

---

## When this applies

- Each **quarterly period** per business source, submit a cumulative income/expense summary by the deadline (**standard** periods 6 Apr–5 Jul, 6 Jul–5 Oct, 6 Oct–5 Jan, 6 Jan–5 Apr, due the **7th** after period end; or **calendar-quarter** election to 30 Jun/30 Sep/31 Dec/31 Mar).
- One submission **per business** (each self-employment and each property business is reported separately).

---

## Structure (cumulative update → JSON)

```jsonc
{
  "periodDates": { "periodStartDate": "2026-04-06", "periodEndDate": "2026-07-05" },
  "periodIncome":   { "turnover": 0.00, "other": 0.00 },
  "periodExpenses": {            // category breakdown (or "consolidatedExpenses")
    "costOfGoods": 0.00, "paymentsToSubcontractors": 0.00, "wagesAndStaffCosts": 0.00,
    "premisesRunningCosts": 0.00, "adminCosts": 0.00, "advertisingCosts": 0.00,
    "interestOnBankOtherLoans": 0.00, "financeCharges": 0.00,
    "professionalFees": 0.00, "depreciation": 0.00, "other": 0.00
  }
}
```

---

## Mapping & rules

- **Cumulative basis** — figures are **year-to-date** from 6 April to the period end (not just the quarter); each update supersedes the prior one for the same tax year.
- **Per business source** — submit against the correct `businessId`; self-employment uses the SE schema, property uses the UK/foreign property schema (with `consolidatedExpenses` permitted under the turnover threshold).
- **Decimals** — all monetary fields are GBP to **2 decimal places**; expenses are categorised, or a single `consolidatedExpenses` figure is used where eligible.
- **Quarterly period set** — use the **standard** or **calendar** quarter dates consistently for the tax year per the business's election.
- **API** — call within the OAuth-authorised user session with the required **fraud-prevention (Gov-Client/Gov-Vendor) headers**; updates are *estimates*, with accounting adjustments made at Final Declaration.

---

## Worked example (Q1, self-employment)

```json
{
  "periodDates": { "periodStartDate": "2026-04-06", "periodEndDate": "2026-07-05" },
  "periodIncome": { "turnover": 18000.00, "other": 0.00 },
  "periodExpenses": { "costOfGoods": 4000.00, "premisesRunningCosts": 1200.00,
                      "adminCosts": 800.00, "other": 0.00 }
}
```

Submitted to the MTD ITSA quarterly-update endpoint for the business's `businessId`, due **7 Aug 2026**.

---

## Validation checklist

- [ ] Correct **business source / businessId** and SE vs property schema
- [ ] Figures are **cumulative year-to-date**, not single-quarter
- [ ] **Standard or calendar** quarter dates used consistently for the year
- [ ] Income/expense **categories** valid (or eligible `consolidatedExpenses`); GBP 2 dp
- [ ] Submitted by the **7th** after the period end (standard) under the £50k mandation (Apr 2026)
- [ ] OAuth session + **fraud-prevention headers** present; this is an estimate, not the final figure
- [ ] Year to be finalised by the separate **Final Declaration**

---

*Last updated: 2026-06-02 — MTD ITSA mandation thresholds, quarterly-period rules, and the API schema are phasing in from April 2026; confirm the current API version, period rules, and mandation thresholds against current HMRC MTD ITSA developer documentation before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build MTD VAT Return JSON (HMRC API)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `0af5ece9-8e36-4b2c-bfae-cc105debcbbe`

Convert the nine VAT-return box figures into the JSON body for HMRC's Making Tax Digital VAT API (POST /organisations/vat/{vrn}/returns) — field mapping, computed boxes (totalVatDue, netVatDue), decimal/whole-pound rules, periodKey and finalised handling, and a worked example

**Full skill instructions — Build MTD VAT Return JSON (HMRC API):**

# Build MTD VAT Return JSON (HMRC API)

## Skill: Convert VAT figures into the JSON payload for HMRC's MTD VAT API

**Region:** United Kingdom
**Category:** MTD — Making Tax Digital for VAT
**Does:** Takes the nine VAT-return box figures and produces the JSON body to submit a VAT return via HMRC's MTD VAT API (`POST /organisations/vat/{vrn}/returns`).
**API:** HMRC Making Tax Digital for VAT (v1.0)

> Submission requires an OAuth 2.0 bearer token (user-restricted scope `write:vat`), HMRC fraud-prevention headers (`Gov-Client-*`, `Gov-Vendor-*`), and a valid `periodKey` obtained from the *retrieve obligations* endpoint. This skill builds the return body; it does not replace the auth/headers handshake. Submitting with `finalised: true` is the legal declaration — never send it speculatively.

---

## Input data required

| Input | JSON field |
|---|---|
| VAT registration number | path param `{vrn}` |
| Obligation period key (from obligations endpoint) | `periodKey` |
| Box 1 — VAT due on sales | `vatDueSales` |
| Box 2 — VAT due on EC/NI acquisitions | `vatDueAcquisitions` |
| Box 4 — VAT reclaimed on purchases | `vatReclaimedCurrPeriod` |
| Box 6 — total value of sales ex-VAT | `totalValueSalesExVAT` |
| Box 7 — total value of purchases ex-VAT | `totalValuePurchasesExVAT` |
| Box 8 — total value of goods supplied ex-VAT | `totalValueGoodsSuppliedExVAT` |
| Box 9 — total acquisitions ex-VAT | `totalAcquisitionsExVAT` |
| Declaration confirmed by the user | `finalised` |

---

## The nine VAT boxes → JSON fields

| Box | JSON field | Type / rule |
|---|---|---|
| 1 | `vatDueSales` | decimal, 2 dp, −9999999999999.99 … 9999999999999.99 |
| 2 | `vatDueAcquisitions` | decimal, 2 dp |
| 3 | `totalVatDue` | **= Box 1 + Box 2** (computed), 2 dp |
| 4 | `vatReclaimedCurrPeriod` | decimal, 2 dp |
| 5 | `netVatDue` | **= \|Box 3 − Box 4\|** (computed), 2 dp, non-negative |
| 6 | `totalValueSalesExVAT` | whole pounds (0 dp) |
| 7 | `totalValuePurchasesExVAT` | whole pounds (0 dp) |
| 8 | `totalValueGoodsSuppliedExVAT` | whole pounds (0 dp) |
| 9 | `totalAcquisitionsExVAT` | whole pounds (0 dp) |
| — | `periodKey` | 4-character string from the obligations endpoint |
| — | `finalised` | boolean — must be `true` to submit |

---

## Calculation rules

- `totalVatDue` (Box 3) = `vatDueSales` + `vatDueAcquisitions`.
- `netVatDue` (Box 5) = absolute difference of Box 3 and Box 4: `abs(totalVatDue − vatReclaimedCurrPeriod)`. It is always **non-negative**.
- Boxes 1–5 are monetary, exactly **2 decimal places**.
- Boxes 6–9 are values in **whole pounds**, **0 decimal places** (no pence).
- `periodKey` must exactly match an open obligation; it is case-sensitive (e.g. `18A1`, `#001`).
- `finalised` must be `true`; it represents the user's legal declaration that the return is correct.

---

## Worked example

A quarter with £20,000 of standard-rated sales (£4,000 output VAT) and £5,000 of purchases (£1,000 input VAT), no EC acquisitions:

```json
{
  "periodKey": "18A1",
  "vatDueSales": 4000.00,
  "vatDueAcquisitions": 0.00,
  "totalVatDue": 4000.00,
  "vatReclaimedCurrPeriod": 1000.00,
  "netVatDue": 3000.00,
  "totalValueSalesExVAT": 20000,
  "totalValuePurchasesExVAT": 5000,
  "totalValueGoodsSuppliedExVAT": 0,
  "totalAcquisitionsExVAT": 0,
  "finalised": true
}
```

Submit with:

```
POST /organisations/vat/{vrn}/returns
Authorization: Bearer {access_token}
Accept: application/vnd.hmrc.1.0+json
Content-Type: application/json
Gov-Client-Connection-Method: ...   (plus the other required fraud-prevention headers)
```

A successful response returns a `formBundleNumber`, `paymentIndicator`, and `processingDate` — store the `formBundleNumber` as the receipt.

---

## Validation checklist

- [ ] `periodKey` matches an open obligation from `GET /organisations/vat/{vrn}/obligations`
- [ ] Boxes 1–5 have exactly 2 decimal places; boxes 6–9 are whole numbers
- [ ] `totalVatDue` = Box 1 + Box 2
- [ ] `netVatDue` = abs(Box 3 − Box 4) and is non-negative
- [ ] `finalised` is `true` only after the user confirms the declaration
- [ ] OAuth bearer token has `write:vat` scope; fraud-prevention headers populated
- [ ] `formBundleNumber` from the response stored as proof of submission

---

*Last updated: 2026-05-26 — confirm field names, value ranges, the MTD VAT API version, and the current fraud-prevention header requirements against HMRC's MTD VAT API documentation before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
