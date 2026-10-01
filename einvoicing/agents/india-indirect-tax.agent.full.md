# Agent: India Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for India: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** India  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `e5969ddc-535e-5cd3-b416-bd817eba0d87`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the India Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate GST E-Invoice IRN JSON (NIC INV-01); Build E-Way Bill (EWB) JSON; Build GSTR-1 JSON (Outward Supplies Return); Build GSTR-3B JSON (Summary Return); Build the GSTR-9 Annual Return JSON; Reconcile GSTR-2B Against the Purchase Register.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate GST E-Invoice IRN JSON (NIC INV-01)

**Type:** Skill  
**Region:** india  
**Skill ID:** `c3cda8a3-75ee-46c5-9ba2-685307257ce6`

Convert ordinary B2B/SEZ/export invoice data into the NIC e-invoice JSON (GST INV-01 schema) submitted to the Invoice Registration Portal (IRP) to obtain a 64-character IRN and signed QR code — GSTIN and state codes, document details, item list with HSN/SAC and UQC, CGST/SGST vs IGST by supply type, value details, intra/inter-state tax rules, and a worked request/response example with the returned IRN and signed QR

**Full skill instructions — Generate GST E-Invoice IRN JSON (NIC INV-01):**

# Generate GST E-Invoice IRN JSON (NIC INV-01 Schema)

## Skill: Convert invoice data into the IRP e-invoice JSON to obtain an IRN + signed QR

**Region:** India
**Category:** E-Invoicing — GST e-invoicing
**Does:** Takes ordinary B2B/export/SEZ invoice data and produces the **NIC e-invoice JSON** (the GST **INV-01** schema) submitted to the **Invoice Registration Portal (IRP)**, which returns a 64-character **IRN (Invoice Reference Number)**, a digitally **signed QR code**, and an Ack No/Ack Date.
**Standard:** GST e-invoice schema (Notification 60/2020-CT, GSTN/NIC INV-01)

> E-invoicing is mandatory for registered taxpayers whose aggregate turnover crosses the notified threshold (currently **₹5 crore** in any prior financial year) for B2B, exports, SEZ, and credit/debit notes — not for B2C. The IRP only **registers** the invoice and signs it; you still file GSTR-1 (e-invoices auto-populate it). Schema versions and master code lists change — always validate against the current GSTN/NIC INV-01 schema and the e-invoice sandbox before going live.

---

## When this applies

- Supplier turnover over the notified threshold issuing **B2B**, **SEZ**, **export**, or **deemed export** invoices, plus **credit notes (CRN)** and **debit notes (DBN)**.
- The IRN must be generated **before** the invoice is issued to the buyer; reporting must happen within **30 days** of the invoice date for large taxpayers (AATO ≥ ₹10 crore).
- B2C invoices are **out of scope** (no IRN), though large taxpayers may need a self-generated dynamic QR.

---

## Input data required

| Group | Fields |
|---|---|
| Transaction (`TranDtls`) | tax scheme (`GST`), supply type code (`B2B`, `SEZWP`, `SEZWOP`, `EXPWP`, `EXPWOP`, `DEXP`), reverse charge flag |
| Document (`DocDtls`) | type (`INV`/`CRN`/`DBN`), document number, document date (`dd/mm/yyyy`) |
| Seller (`SellerDtls`) | GSTIN, legal name, address, location, PIN, state code |
| Buyer (`BuyerDtls`) | GSTIN (`URP` for unregistered exports), legal name, place of supply (POS), address, PIN, state code |
| Item list (`ItemList`) | per line: description, **HSN/SAC code**, quantity, unit (UQC), unit price, taxable value, **GST rate**, CGST/SGST/IGST/Cess amounts, total item value |
| Value details (`ValDtls`) | assessable value, CGST/SGST/IGST/Cess totals, round-off, total invoice value |

---

## Document structure (INV-01 JSON)

```
{
  "Version": "1.1",
  "TranDtls":  { SupTyp, RegRev, IgstOnIntra },
  "DocDtls":   { Typ, No, Dt },
  "SellerDtls":{ Gstin, LglNm, Addr1, Loc, Pin, Stcd },
  "BuyerDtls": { Gstin, LglNm, Pos, Addr1, Loc, Pin, Stcd },
  "ItemList":  [ { SlNo, PrdDesc, IsServc, HsnCd, Qty, Unit, UnitPrice,
                   TotAmt, AssAmt, GstRt, IgstAmt, CgstAmt, SgstAmt, CesRt, CesAmt, TotItemVal } ],
  "ValDtls":   { AssVal, CgstVal, SgstVal, IgstVal, CesVal, RndOffAmt, TotInvVal }
}
```

Key rules: `IsServc` is `Y` for SAC (services) / `N` for HSN (goods). State code `Stcd` is the 2-digit GST state code (the same first two digits of the GSTIN). For **intra-state** supply, charge `CgstAmt` + `SgstAmt`; for **inter-state** supply (seller state ≠ POS), charge `IgstAmt`. Money fields are decimals; the IRP recomputes and rejects mismatches beyond the tolerance (±₹1 on item totals).

---

## Calculation rules

- `AssAmt` (taxable value per line) = `UnitPrice × Qty − discount`.
- **Intra-state:** `CgstAmt = SgstAmt = AssAmt × GstRt / 2`. **Inter-state:** `IgstAmt = AssAmt × GstRt`.
- `TotItemVal` = `AssAmt + CgstAmt + SgstAmt + IgstAmt + CesAmt`.
- `ValDtls` totals = sum of the corresponding item fields; `TotInvVal = AssVal + CgstVal + SgstVal + IgstVal + CesVal + RndOffAmt`.
- The supply type (`SupTyp`) determines CGST/SGST vs IGST and whether export/SEZ "with payment" (WP) or "without payment" (WOP) of IGST applies.

---

## Worked example (B2B intra-state, single line — request payload)

```json
{
  "Version": "1.1",
  "TranDtls": { "TaxSch": "GST", "SupTyp": "B2B", "RegRev": "N", "IgstOnIntra": "N" },
  "DocDtls": { "Typ": "INV", "No": "INV-2025-0042", "Dt": "04/06/2025" },
  "SellerDtls": {
    "Gstin": "29AABCU9603R1ZJ", "LglNm": "Acme Components Pvt Ltd",
    "Addr1": "12 Industrial Layout", "Loc": "Bengaluru", "Pin": 560058, "Stcd": "29"
  },
  "BuyerDtls": {
    "Gstin": "29AAACN5055K1Z7", "LglNm": "Nilgiri Traders",
    "Pos": "29", "Addr1": "5 MG Road", "Loc": "Bengaluru", "Pin": 560001, "Stcd": "29"
  },
  "ItemList": [
    {
      "SlNo": "1", "PrdDesc": "Steel bracket", "IsServc": "N", "HsnCd": "73269099",
      "Qty": 100, "Unit": "NOS", "UnitPrice": 150.00,
      "TotAmt": 15000.00, "AssAmt": 15000.00,
      "GstRt": 18.0, "IgstAmt": 0.00, "CgstAmt": 1350.00, "SgstAmt": 1350.00,
      "CesRt": 0, "CesAmt": 0.00, "TotItemVal": 17700.00
    }
  ],
  "ValDtls": {
    "AssVal": 15000.00, "CgstVal": 1350.00, "SgstVal": 1350.00,
    "IgstVal": 0.00, "CesVal": 0.00, "RndOffAmt": 0.00, "TotInvVal": 17700.00
  }
}
```

The IRP responds with the registration result — the IRN, signed invoice (JWT), and signed QR:

```json
{
  "AckNo": 112010033456789,
  "AckDt": "2025-06-04 11:32:00",
  "Irn": "a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff00",
  "SignedInvoice": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "SignedQRCode": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "Status": "ACT"
}
```

Print the **IRN** and embed the **SignedQRCode** on the physical/PDF invoice.

---

## Validation checklist

- [ ] Current GSTN/NIC **INV-01** schema version (`Version`) and master code lists used
- [ ] `SupTyp` matches the transaction (B2B / SEZWP / SEZWOP / EXPWP / EXPWOP / DEXP)
- [ ] Valid 15-char GSTINs; `Stcd` = first two digits of the GSTIN; POS set for the buyer
- [ ] Each line has **HSN/SAC**, `IsServc` flag, UQC unit, `GstRt`, and tax amounts
- [ ] Intra-state → CGST+SGST; inter-state (seller state ≠ POS) → IGST only
- [ ] `TotItemVal` and `ValDtls` totals reconcile; `TotInvVal` = assessable + taxes + round-off
- [ ] Reported within the **30-day** window (AATO ≥ ₹10 cr); IRN generated **before** issuing the invoice
- [ ] IRN + signed QR placed on the issued invoice; e-invoices reconciled into GSTR-1

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and portal/API requirements against the current GSTN / NIC (einvoice1.gst.gov.in) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build E-Way Bill (EWB) JSON

**Type:** Skill  
**Region:** india  
**Skill ID:** `9dfa03bc-0fa1-444f-8fbe-6980917ee27f`

Convert consignment and transport data into the NIC E-Way Bill JSON for the e-Way Bill portal (ewaybillgst.gov.in) — Part A supplier/recipient, document, HSN, taxable value and IGST vs CGST+SGST, Part B transporter ID, transport mode, distance and vehicle, the consignment-value > ₹50,000 threshold, validity at roughly one day per 200 km, and a worked request/response example returning the EWB number and validity

**Full skill instructions — Build E-Way Bill (EWB) JSON:**

# Build E-Way Bill (EWB) JSON

## Skill: Convert consignment data into the E-Way Bill JSON

**Region:** India
**Category:** Logistics — GST e-Way Bill
**Does:** Takes consignment/transport data for a movement of goods and produces the **E-Way Bill (EWB) JSON** submitted to the **e-Way Bill portal** (NIC), which returns an **EWB number** and validity. Covers **Part A** (supplier, recipient, document, value, HSN) and **Part B** (vehicle/transport), transporter ID, approximate distance, and the ₹50,000 value threshold.
**System:** e-Way Bill portal (ewaybillgst.gov.in) — NIC EWB API/JSON

> An e-Way Bill is required for the movement of goods where the **consignment value exceeds ₹50,000** (some states set lower intra-state thresholds; certain goods are exempt). **Part A** carries the invoice/value detail; **Part B** carries the vehicle/transport detail and starts the **validity clock** (broadly 1 day per 200 km for regular cargo). The EWB and the GST e-invoice can be generated together from the IRP. Schema versions, distance/validity rules, and exemptions change — generate against the **current** NIC EWB schema and validate on the sandbox before going live.

---

## When this applies

- Movement of goods of value **> ₹50,000** for supply, for reasons other than supply (e.g. branch transfer, job work), or inward supply from an unregistered person.
- Generated by the **supplier, recipient, or transporter** before movement begins; Part B must be updated with the conveyance before transit.
- Not required for exempt goods, non-motorised conveyance, or within notified short distances/areas.

---

## Input data required

| Group | Fields |
|---|---|
| Document | `supplyType` (`O` outward / `I` inward), `subSupplyType` (1 supply, 2 import, 3 export, 4 job work, …), `docType` (`INV`/`BIL`/`BOE`/`CHL`), `docNo`, `docDate` (`dd/mm/yyyy`) |
| Supplier (Part A) | `fromGstin` (`URP` if unregistered), `fromTrdName`, `fromAddr1`, `fromPlace`, `fromPincode`, `fromStateCode`, `actFromStateCode` (dispatch) |
| Recipient (Part A) | `toGstin`, `toTrdName`, `toAddr1`, `toPlace`, `toPincode`, `toStateCode`, `actToStateCode` (ship-to) |
| Item list | per line: `productName`, `hsnCode`, `quantity`, `qtyUnit`, `taxableAmount`, `cgstRate`/`sgstRate`/`igstRate`/`cessRate` |
| Values | `totalValue`, `cgstValue`, `sgstValue`, `igstValue`, `cessValue`, `totInvValue` |
| Transport (Part B) | `transporterId` (GSTIN/TRANSIN), `transMode` (1 road, 2 rail, 3 air, 4 ship), `transDistance` (km), `vehicleNo`, `vehicleType` (`R`/`O`), `transDocNo`, `transDocDate` |

---

## Document structure (NIC EWB JSON)

```
{
  "supplyType": "O",
  "subSupplyType": "1",
  "docType": "INV",
  "docNo": "INV-2025-0042",
  "docDate": "04/06/2025",
  "fromGstin": "29AABCU9603R1ZJ",
  "fromTrdName": "Acme Components Pvt Ltd",
  "fromAddr1": "12 Industrial Layout", "fromPlace": "Bengaluru",
  "fromPincode": 560058, "fromStateCode": "29", "actFromStateCode": "29",
  "toGstin": "27AAACS5055K1Z6",
  "toTrdName": "Sahyadri Traders",
  "toAddr1": "44 MIDC", "toPlace": "Pune",
  "toPincode": 411019, "toStateCode": "27", "actToStateCode": "27",
  "transactionType": 1,
  "totalValue": 200000.00, "cgstValue": 0.00, "sgstValue": 0.00,
  "igstValue": 36000.00, "cessValue": 0.00, "totInvValue": 236000.00,
  "transporterId": "29AABCT1234R1ZX",
  "transMode": "1", "transDistance": "840",
  "vehicleNo": "KA01AB1234", "vehicleType": "R",
  "itemList": [ { "productName","hsnCode","quantity","qtyUnit","taxableAmount",
                  "cgstRate","sgstRate","igstRate","cessRate" } ]
}
```

Key rules: state codes are the 2-digit GST state codes. **Inter-state** (supplier state ≠ recipient state) uses IGST; **intra-state** uses CGST+SGST. `transDistance` drives validity; `vehicleType` is `R` (regular) or `O` (over-dimensional cargo).

---

## Calculation rules

- **Consignment value** = taxable value of goods + tax (excluding value of exempt goods on the same invoice); the **₹50,000** test is on this value.
- Per line tax = `taxableAmount × rate`; **inter-state** → IGST; **intra-state** → CGST + SGST.
- `totInvValue` = `totalValue` + cgst + sgst + igst + cess.
- **Validity:** ~**1 day per 200 km** for regular cargo (different slab for over-dimensional cargo); counted from Part B entry; extendable within the allowed window.

---

## Worked example (inter-state, road — request payload)

```json
{
  "supplyType": "O",
  "subSupplyType": "1",
  "docType": "INV",
  "docNo": "INV-2025-0042",
  "docDate": "04/06/2025",
  "fromGstin": "29AABCU9603R1ZJ",
  "fromTrdName": "Acme Components Pvt Ltd",
  "fromAddr1": "12 Industrial Layout", "fromPlace": "Bengaluru",
  "fromPincode": 560058, "fromStateCode": "29", "actFromStateCode": "29",
  "toGstin": "27AAACS5055K1Z6",
  "toTrdName": "Sahyadri Traders",
  "toAddr1": "44 MIDC", "toPlace": "Pune",
  "toPincode": 411019, "toStateCode": "27", "actToStateCode": "27",
  "transactionType": 1,
  "totalValue": 200000.00,
  "cgstValue": 0.00, "sgstValue": 0.00, "igstValue": 36000.00, "cessValue": 0.00,
  "totInvValue": 236000.00,
  "transporterId": "29AABCT1234R1ZX",
  "transMode": "1",
  "transDistance": "840",
  "vehicleNo": "KA01AB1234",
  "vehicleType": "R",
  "itemList": [
    {
      "productName": "Steel bracket", "hsnCode": "73269099",
      "quantity": 1000, "qtyUnit": "NOS", "taxableAmount": 200000.00,
      "cgstRate": 0, "sgstRate": 0, "igstRate": 18, "cessRate": 0
    }
  ]
}
```

The portal responds with the EWB number and validity:

```json
{
  "ewayBillNo": 391000123456,
  "ewayBillDate": "04/06/2025 11:40:00 AM",
  "validUpto": "09/06/2025 11:59:00 PM"
}
```

Carry the EWB number with the consignment; update Part B on any vehicle change.

---

## Validation checklist

- [ ] Current NIC **EWB schema** version and code lists used
- [ ] Consignment value **> ₹50,000** (or lower applicable intra-state threshold); exempt goods excluded
- [ ] Valid GSTINs (or `URP`); from/to state codes and **actual** dispatch/ship-to states set
- [ ] `subSupplyType` and `docType` match the movement; HSN on each line
- [ ] Inter-state → IGST; intra-state → CGST+SGST; values reconcile to `totInvValue`
- [ ] Part B vehicle/transport detail and `transDistance` present before movement
- [ ] Validity (~1 day / 200 km) tracked; extended within the window if needed
- [ ] Linked to the e-invoice/IRN where applicable; not duplicated against the same document

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, distance/validity rules, and portal/API requirements against the current NIC (ewaybillgst.gov.in) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build GSTR-1 JSON (Outward Supplies Return)

**Type:** Skill  
**Region:** india  
**Skill ID:** `a8cabff5-fa9c-42a1-86f1-7a16edaa1a80`

Convert a period's sales data into the GSTR-1 offline-utility JSON for the GST portal (gst.gov.in) — sectioned into b2b, b2cl, b2cs, cdnr, exp, hsn, nil and doc_issue, with gstin and fp (MMYYYY), recipient-wise invoices, inter/intra-state tax split (iamt vs camt+samt), B2CL vs B2CS classification, HSN-wise summary, e-invoice auto-population reconciliation, and a worked example filed monthly or quarterly under QRMP

**Full skill instructions — Build GSTR-1 JSON (Outward Supplies Return):**

# Build GSTR-1 JSON (Outward Supplies Return)

## Skill: Convert sales data into the GSTR-1 offline-utility JSON

**Region:** India
**Category:** Tax — GST returns
**Does:** Takes a period's outward-supply (sales) data and maps it onto the **GSTR-1 JSON** in the GST **offline-utility** format — sectioned into `b2b`, `b2cl`, `b2cs`, `cdnr`, `exp`, `hsn`, `nil` and `doc_issue` — for upload to the GST portal (or filing via GSP/API).
**System:** GST portal (gst.gov.in) — Returns, GSTR-1 / IFF

> GSTR-1 reports outward supplies for a tax period; it is filed **monthly** (turnover > ₹5 crore or opted-in) or **quarterly** under **QRMP** (with the **IFF** for the first two months of a quarter). The JSON top level carries `gstin`, `fp` (filing period `MMYYYY`) and `version`/`hash`. Section structure and code lists change between releases — always generate against the **current** GSTR-1 offline-tool schema and validate on the portal before filing.

---

## When this applies

- A registered taxpayer reporting outward supplies for the period (monthly, or quarterly under QRMP with the optional IFF for invoice upload in months 1–2).
- E-invoiced B2B documents **auto-populate** the `b2b` section from the IRP — reconcile rather than re-key.
- Due **11th** of the following month (monthly) / **13th** after quarter-end (quarterly).

---

## Input data required

| Section | Reports |
|---|---|
| `b2b` | supplies to **registered** persons (by recipient GSTIN), invoice-wise with item rate detail |
| `b2cl` | inter-state B2C invoices to unregistered persons **above ₹1,00,000** (invoice-wise, by POS) |
| `b2cs` | all other B2C (intra-state + small inter-state) — **rate-wise summary** by POS |
| `cdnr` / `cdnur` | credit/debit notes to registered / unregistered persons |
| `exp` | exports (with payment `WPAY` / without payment `WOPAY`), shipping bill detail |
| `hsn` | **HSN/SAC-wise summary** of all outward supplies |
| `nil` | nil-rated, exempt and non-GST supplies |
| `doc_issue` | document series issued (invoices, credit/debit notes) with from/to and cancelled counts |

---

## Document structure (offline-utility JSON)

```
{
  "gstin": "29AABCU9603R1ZJ",
  "fp": "052025",
  "version": "GST3.2.1",
  "hash": "hash",
  "b2b":  [ { "ctin": <recipient GSTIN>,
              "inv": [ { "inum", "idt", "val", "pos", "rchrg", "inv_typ",
                         "itms": [ { "num", "itm_det": { "txval","rt","camt","samt","iamt","csamt" } } ] } ] } ],
  "b2cs": [ { "sply_ty":"INTRA","pos","typ":"OE","txval","rt","camt","samt","csamt" } ],
  "hsn":  { "data": [ { "num","hsn_sc","desc","uqc","qty","txval","rt","iamt","camt","samt","csamt" } ] },
  "doc_issue": { "doc_det": [ { "doc_num":1, "docs":[ { "num":1,"from","to","totnum","cancel","net_issue" } ] } ] }
}
```

Key rules: `rt` is the combined GST rate (e.g. `18` even though split into CGST 9 + SGST 9). `pos` is the 2-digit place-of-supply state code. Intra-state lines carry `camt`+`samt`; inter-state carry `iamt`. `inv_typ` is `R` (regular), `SEWP`/`SEWOP` (SEZ), `DE` (deemed export).

---

## Calculation rules

- Per item: `camt = samt = txval × rt / 2` (intra-state); `iamt = txval × rt` (inter-state, POS ≠ supplier state).
- Invoice `val` = total invoice value including taxes; sum of `itms` taxable + tax must reconcile to it.
- `b2cs` is **aggregated** by POS + rate + supply type (no invoice numbers).
- `hsn` summary must cover **all** outward supplies and reconcile to the section totals; HSN digit requirement depends on turnover (4/6 digits) and is mandatory rate-wise.

---

## Worked example (one B2B invoice + HSN summary, outline)

```json
{
  "gstin": "29AABCU9603R1ZJ",
  "fp": "052025",
  "version": "GST3.2.1",
  "hash": "hash",
  "b2b": [
    {
      "ctin": "29AAACN5055K1Z7",
      "inv": [
        {
          "inum": "INV-2025-0042",
          "idt": "04-05-2025",
          "val": 17700.00,
          "pos": "29",
          "rchrg": "N",
          "inv_typ": "R",
          "itms": [
            { "num": 1, "itm_det": { "txval": 15000.00, "rt": 18.0,
              "camt": 1350.00, "samt": 1350.00, "iamt": 0.00, "csamt": 0.00 } }
          ]
        }
      ]
    }
  ],
  "hsn": {
    "data": [
      { "num": 1, "hsn_sc": "73269099", "desc": "Steel bracket", "uqc": "NOS",
        "qty": 100, "txval": 15000.00, "rt": 18.0,
        "iamt": 0.00, "camt": 1350.00, "samt": 1350.00, "csamt": 0.00 }
    ]
  },
  "doc_issue": {
    "doc_det": [
      { "doc_num": 1, "docs": [ { "num": 1, "from": "INV-2025-0001", "to": "INV-2025-0042",
        "totnum": 42, "cancel": 0, "net_issue": 42 } ] }
    ]
  }
}
```

Upload via the offline tool or GSP/API; the portal validates and returns a summary for filing.

---

## Validation checklist

- [ ] Current GSTR-1 offline-tool **version** / schema used; `gstin` and `fp` (`MMYYYY`) correct
- [ ] B2B keyed by valid recipient `ctin`; `pos`, `inv_typ`, `rchrg` set per invoice
- [ ] Inter-state vs intra-state tax split correct (`iamt` vs `camt`+`samt`) against POS
- [ ] B2CL (inter-state > ₹1,00,000) vs B2CS (rate-wise summary) classified correctly
- [ ] `exp` shipping-bill detail and WPAY/WOPAY flag present for exports
- [ ] `hsn` summary covers all supplies and reconciles to section totals (correct HSN digits)
- [ ] `doc_issue` series complete; e-invoice auto-populated B2B reconciled, not duplicated
- [ ] Filed by the due date (11th monthly / 13th quarterly under QRMP)

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and portal/API requirements against the current GSTN (gst.gov.in) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build GSTR-3B JSON (Summary Return)

**Type:** Skill  
**Region:** india  
**Skill ID:** `0e9bba77-e57f-41de-b7a5-ae9191f698e3`

Convert summary GST figures into the GSTR-3B offline-utility JSON for the GST portal — Table 3.1 outward and inward reverse-charge supplies, Table 3.2 inter-state to unregistered/composition/UIN, Table 4 eligible ITC reconciled to GSTR-2B, Table 5 exempt/non-GST inward, and Table 6.1 tax payment with IGST-first set-off, net cash per head, interest and late fee, and a worked example filed monthly or quarterly under QRMP

**Full skill instructions — Build GSTR-3B JSON (Summary Return):**

# Build GSTR-3B JSON (Summary Return)

## Skill: Convert summary GST figures into the GSTR-3B JSON

**Region:** India
**Category:** Tax — GST returns
**Does:** Takes a period's summary GST figures and maps them onto the **GSTR-3B JSON** in the GST **offline-utility** format — Table **3.1** (outward + inward reverse-charge supplies), Table **3.2** (inter-state to unregistered/composition/UIN), Table **4** (eligible ITC), Table **5** (exempt/nil/non-GST inward), and Table **6.1** (tax payment) — for upload to the GST portal (or filing via GSP/API).
**System:** GST portal (gst.gov.in) — Returns, GSTR-3B

> GSTR-3B is the **self-assessed summary** return reconciling output tax and input tax credit (ITC) and discharging the net liability. It is filed **monthly** (turnover > ₹5 crore or opted-in) or **quarterly under QRMP**. From recent changes the **liability** (Table 3) is auto-drafted from GSTR-1/IFF and the **ITC** (Table 4) from the auto-generated **GSTR-2B** — reconcile rather than re-key. The JSON top level carries `gstin`, `ret_period` (`MMYYYY`). Table structure and code lists change between releases — generate against the **current** GSTR-3B offline-tool schema and validate on the portal before filing.

---

## When this applies

- A registered regular taxpayer discharging GST liability for the period (monthly, or quarterly under QRMP).
- Due **20th** of the following month (monthly); **22nd/24th** after quarter-end (QRMP, staggered by state).
- Tax is paid by debiting the electronic **cash** and **credit** ledgers; the return cannot be filed until the liability in Table 6.1 is fully discharged.

---

## Input data required

| Table | Reports |
|---|---|
| `sup_details` (3.1) | (a) outward taxable (other than zero/nil/exempt), (b) zero-rated, (c) nil/exempt, (d) **inward reverse charge**, (e) non-GST outward — taxable value + IGST/CGST/SGST/Cess |
| `inter_sup` (3.2) | of 3.1, inter-state supplies to **unregistered**, **composition**, and **UIN** holders, by POS |
| `itc_elg` (4) | ITC available (import, reverse charge, ISD, all-other), ITC reversed, net ITC, ineligible |
| `inward_sup` (5) | composition/exempt/nil-rated and non-GST inward supplies (inter/intra split) |
| `tx_pmt` (6.1) | tax payable per head, paid through ITC vs cash, interest and late fee |

---

## Document structure (offline-utility JSON)

```
{
  "gstin": "29AABCU9603R1ZJ",
  "ret_period": "052025",
  "sup_details": {
    "osup_det":    { "txval","iamt","camt","samt","csamt" },   // 3.1(a) outward taxable
    "osup_zero":   { "txval","iamt","csamt" },                 // 3.1(b) zero-rated
    "osup_nil_exmp":{ "txval" },                               // 3.1(c) nil/exempt
    "isup_rev":    { "txval","iamt","camt","samt","csamt" },   // 3.1(d) inward reverse charge
    "osup_nongst": { "txval" }                                 // 3.1(e) non-GST
  },
  "inter_sup": { "unreg_details":[ {"pos","txval","iamt"} ], "comp_details":[...], "uin_details":[...] },
  "itc_elg": {
    "itc_avl":[ {"ty":"IMPG"|"IMPS"|"ISRC"|"ISD"|"OTH","iamt","camt","samt","csamt"} ],
    "itc_rev":[ {"ty":"RUL"|"OTH","iamt","camt","samt","csamt"} ],
    "itc_net":{ "iamt","camt","samt","csamt" },
    "itc_inelg":[ {"ty":"RUL"|"OTH","iamt","camt","samt","csamt"} ]
  },
  "inward_sup": { "isup_details":[ {"ty":"GST"|"NONGST","inter","intra"} ] },
  "tx_pmt": { "txpd":[ {"sgst":{...},"cgst":{...},"igst":{...},"cess":{...}} ] }
}
```

Key rules: `iamt`=IGST, `camt`=CGST, `samt`=SGST, `csamt`=Cess. Inter-state outward carries IGST; intra-state carries CGST+SGST. ITC type `IMPG`=import of goods, `IMPS`=import of services, `ISRC`=inward reverse charge, `ISD`=Input Service Distributor, `OTH`=all other ITC.

---

## Calculation rules

- **Output tax** (Table 3.1) is the sum of period output IGST/CGST/SGST/Cess.
- **Net ITC** = ITC available (4A) − ITC reversed (4B); cross-utilisation order is IGST credit first against IGST, then CGST/SGST, per the set-off rules.
- **Net cash payable** per head = output liability − ITC set off for that head; the shortfall is paid from the cash ledger.
- **Interest** at the notified rate applies to delayed/short payment; **late fee** applies for late filing.
- Table 3.2 figures are a **subset** of Table 3.1 (inter-state to unregistered/composition/UIN) and must not exceed them.

---

## Worked example (monthly, outline)

```json
{
  "gstin": "29AABCU9603R1ZJ",
  "ret_period": "052025",
  "sup_details": {
    "osup_det":  { "txval": 1500000.00, "iamt": 90000.00, "camt": 90000.00, "samt": 90000.00, "csamt": 0.00 },
    "osup_zero": { "txval": 0.00, "iamt": 0.00, "csamt": 0.00 },
    "osup_nil_exmp": { "txval": 0.00 },
    "isup_rev":  { "txval": 50000.00, "iamt": 9000.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 },
    "osup_nongst": { "txval": 0.00 }
  },
  "inter_sup": {
    "unreg_details": [ { "pos": "27", "txval": 200000.00, "iamt": 36000.00 } ]
  },
  "itc_elg": {
    "itc_avl": [
      { "ty": "ISRC", "iamt": 9000.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 },
      { "ty": "OTH",  "iamt": 30000.00, "camt": 60000.00, "samt": 60000.00, "csamt": 0.00 }
    ],
    "itc_rev": [ { "ty": "OTH", "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 } ],
    "itc_net": { "iamt": 39000.00, "camt": 60000.00, "samt": 60000.00, "csamt": 0.00 },
    "itc_inelg": [ { "ty": "OTH", "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 } ]
  },
  "tx_pmt": {
    "txpd": [ {
      "igst": { "tx": 99000.00, "citc": 39000.00, "cgst_itc": 0.00, "sgst_itc": 0.00, "csamt_itc": 0.00, "csh": 60000.00, "intr": 0.00, "fee": 0.00 },
      "cgst": { "tx": 90000.00, "citc": 60000.00, "csh": 30000.00, "intr": 0.00, "fee": 0.00 },
      "sgst": { "tx": 90000.00, "citc": 60000.00, "csh": 30000.00, "intr": 0.00, "fee": 0.00 },
      "cess": { "tx": 0.00, "citc": 0.00, "csh": 0.00, "intr": 0.00, "fee": 0.00 }
    } ]
  }
}
```

Upload via the offline tool or GSP/API; the portal validates, offsets the liability against the ledgers, and enables filing once paid.

---

## Validation checklist

- [ ] Current GSTR-3B offline-tool **version** / schema used; `gstin` and `ret_period` (`MMYYYY`) correct
- [ ] Table 3.1 outward heads complete; inter-state vs intra-state tax split correct (IGST vs CGST+SGST)
- [ ] Inward **reverse charge** 3.1(d) reported (and the matching ITC claimed under `ISRC`)
- [ ] Table 3.2 inter-state to unregistered/composition/UIN is a subset of 3.1 and does not exceed it
- [ ] Table 4 ITC reconciled to **GSTR-2B**; reversals (Rule 42/43, etc.) in 4B; ineligible separated
- [ ] Set-off order correct (IGST credit first); net cash per head computed in Table 6.1
- [ ] Liability fully discharged (cash + credit) before filing; interest/late fee added if late
- [ ] Filed by the due date (20th monthly / 22nd–24th QRMP); reconciles with GSTR-1

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and portal/API requirements against the current GSTN (gst.gov.in) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the GSTR-9 Annual Return JSON

**Type:** Skill  
**Region:** india  
**Skill ID:** `dd234855-057c-4794-882f-0f58b7d3f800`

Convert the year's GST data into the GSTR-9 offline-utility JSON — table-wise mapping from GSTR-1/3B, ITC tables 6-8, prior-year amendments tables 10-13, late-fee, and the gstin/fp/gt fields

**Full skill instructions — Build the GSTR-9 Annual Return JSON:**

# Build the GSTR-9 Annual Return JSON

## Skill: Convert a financial year's GST data into the GSTR-9 offline-utility JSON

**Region:** India
**Category:** Tax — GST annual return
**Does:** Takes a financial year's outward supplies, ITC, tax paid and prior-year amendment figures and maps them onto the **GSTR-9 JSON** in the GST **offline-utility** format — Part II tables 4–5, Part III tables 6–8, Part IV table 9, and Part V tables 10–13 — for upload to the GST portal.
**System:** GST portal (gst.gov.in) — Returns, Annual Return GSTR-9 (offline tool)

> GSTR-9 is the **annual return** consolidating the twelve monthly/quarterly GSTR-1 and GSTR-3B filings for a financial year (1 April–31 March). It is **due by 31 December** following the FY (e.g. FY 2024-25 due **31 December 2025**); filing is **optional** for taxpayers with aggregate turnover up to ₹2 crore. Much of the form is **auto-populated** from filed GSTR-1/3B and GSTR-2A/2B and is partly editable. The JSON top level carries `gstin`, `fp` (`MMYYYY`, always the period **032025** for FY 2024-25) and `gt`/`gross_turnover`. Table numbers and offline-tool schema change between releases — always generate against the **current** GSTR-9 offline tool and validate on the portal before filing.

---

## When this applies

- A **regular** registered taxpayer (not composition — they file the annual GSTR-4; e-commerce TCS operators file GSTR-9B) who was registered for any part of the FY.
- Filing is **optional** where aggregate turnover ≤ ₹2 crore; **mandatory** above. The reconciliation statement **GSTR-9C** is additionally required where turnover exceeds ₹5 crore.
- Once filed, GSTR-9 **cannot be revised** — reconcile every table before upload.
- Late fee applies per day of delay (see calculation rules), capped by turnover slab.

---

## Conversion procedure

1. **Read the source** — accept the FY summary as CSV, JSON, pasted trial-balance/GST workings, or the downloaded GSTR-9 **System Computed** values plus the taxpayer's books. Identify the GSTIN and the FY.
2. **Extract fields** — gather, table by table: table 4 taxable outward supplies (B2B, B2C, exports, SEZ, RCM, advances, credit/debit notes, amendments); table 5 nil-rated/exempt/non-GST and outward RCM; table 6 ITC availed (inputs/capital goods/services, import, RCM, ISD, TRAN credit); table 7 ITC reversed (Rule 37/39/42/43, section 17(5)); table 8 ITC reconciliation with GSTR-2A/2B; table 9 tax paid; tables 10–13 prior-year amendments declared in Apr–Nov of the next FY. If a figure is missing or ambiguous, **ask — do not guess**.
3. **Normalize** — amounts in rupees with 2 decimals, dot separator, no thousands separator; rates as plain numbers; `fp` = `032025` for FY 2024-25; `gstin` 15 chars.
4. **Compute** — recompute every total from the books and cross-check against the system-computed values; compute net ITC (table 6 − table 7), table 8 differences (8D = 8A − 8B − 8C), and any late fee. Flag every mismatch.
5. **Emit the output** — assemble the GSTR-9 JSON following the document structure and the worked example as the template.
6. **Validate** — run the validation checklist before upload.

---

## Source → GSTR-9 field map

| From the source | → Target table / field |
|---|---|
| GSTIN | `gstin` |
| Filing period (`032025` for FY 24-25) | `fp` |
| Aggregate turnover | `gt` (Pt I) |
| B2C outward taxable | table 4 → `t4` row `A` (`txval`, `iamt`, `camt`, `samt`, `csamt`) |
| B2B outward taxable | `t4` row `B` |
| Exports on payment of tax | `t4` row `C` |
| SEZ supplies on payment | `t4` row `D` |
| Deemed exports | `t4` row `E` |
| Advances received (tax paid, no invoice) | `t4` row `F` |
| Inward RCM supplies (tax payable) | `t4` row `G` |
| Credit notes issued (−) | `t4` row `I` |
| Debit notes issued (+) | `t4` row `J` |
| Amendments to 4 (+/−) | `t4` rows `K`/`L` |
| Exports without payment (zero-rated) | table 5 → `t5` row `A` |
| SEZ without payment | `t5` row `B` |
| Outward RCM (recipient pays) | `t5` row `C` |
| Exempted supplies | `t5` row `E` |
| Nil-rated supplies | `t5` row `F` |
| Non-GST supplies | `t5` row `G` |
| ITC availed per GSTR-3B (auto) | table 6 → `t6` row `A` |
| Inward inputs ITC | `t6` row `B` (`iamt`,`camt`,`samt`,`csamt`) |
| Inward capital-goods ITC | `t6` row `C`/`D` |
| Import of goods/services ITC | `t6` rows `E`/`F` |
| Inward RCM ITC | `t6` row `D` |
| ISD credit | `t6` row `G` |
| ITC reversed (Rule 37/39/42/43, 17(5)) | table 7 → `t7` rows `A`–`H` |
| ITC as per GSTR-2A/2B | table 8 → `t8` row `A` |
| ITC availed (from 6B+6H) | `t8` row `B` |
| ITC on inward RCM/import | `t8` row `C` |
| Tax payable / paid through cash & ITC | table 9 → `t9` (`tx_pay`, `paid_cash`, `paid_itc`) |
| Prior-year supplies declared Apr–Nov | tables 10/11 → `t10`, `t11` |
| Prior-year ITC availed/reversed | tables 12/13 → `t12`, `t13` |
| Late fee payable / paid | table 9 `lf` heads |

Every required table appears above. Many rows are split by tax head (`iamt`/`camt`/`samt`/`csamt`) and taxable value (`txval`).

---

## Document structure (offline-utility JSON)

```
{
  "gstin": "29AABCU9603R1ZJ",
  "fp": "032025",                         // FY 2024-25 → 032025
  "gt": 52000000.00,                       // aggregate turnover (Pt I)
  "sgt": 50000000.00,                      // sum of turnover declared in returns

  // Part II — Outward supplies
  "t4": { "a": {..b2c..}, "b": {..b2b..}, "c": {..exports..}, ... ,
          "n": { "txval", "iamt", "camt", "samt", "csamt" } },   // 4N = total
  "t5": { "a": {..exp wopay..}, "e": {..exempt..}, "f": {..nil..}, "g": {..non-gst..},
          "n": { "txval" } },                                    // 5N = total

  // Part III — ITC
  "t6": { "a": {..3B ITC..}, "b": {..inputs..}, "c": {..capital goods..},
          "d": {..RCM..}, "e": {..import..}, "o": { "iamt","camt","samt","csamt" } },
  "t7": { "a": {..rule37..}, "c": {..rule42..}, "h": {..others..},
          "j": { "iamt","camt","samt","csamt" } },                // 7J = total reversed
  "t8": { "a": {..as per 2A/2B..}, "b": {..6B+6H..}, "c": {..RCM/import..},
          "d": {..difference A-(B+C)..}, "e","f","g","h","i","j","k" },

  // Part IV — Tax paid
  "t9": [ { "ty": "IGST", "tx_pay": 7200000.00, "paid_cash": 1200000.00, "paid_itc": 6000000.00 },
          { "ty": "CGST", ... }, { "ty": "SGST", ... }, { "ty": "CESS", ... },
          { "ty": "I_LF", "tx_pay": 0, "paid_cash": 0 },          // interest / late fee heads
          { "ty": "LF",   "tx_pay": 0, "paid_cash": 0 } ],

  // Part V — Prior-year transactions declared Apr–Nov of next FY
  "t10": { "txval","iamt","camt","samt","csamt" },                // additions (+)
  "t11": { ... },                                                 // reductions (−)
  "t12": { ... },                                                 // ITC reversed for prior FY
  "t13": { ... }                                                  // ITC availed for prior FY
}
```

Part II/III rows are auto-populated from GSTR-1/3B and are partly editable. Part V (tables 10–13) captures prior-FY transactions **declared between April and November** of the following FY (amendments and ITC availed/reversed in the subsequent year's returns).

---

## Code tables

### Tax heads (`ty` in table 9 / row keys)

| Key | Meaning |
|---|---|
| `iamt` / `IGST` | Integrated GST |
| `camt` / `CGST` | Central GST |
| `samt` / `SGST` | State / UT GST |
| `csamt` / `CESS` | GST Compensation Cess |
| `I_LF` | Interest |
| `LF` | Late fee |

### Table 7 — ITC reversal reasons

| Row | Reason |
|---|---|
| `a` | As per Rule 37 (non-payment to supplier within 180 days) |
| `b` | As per Rule 39 (ISD credit note) |
| `c` | As per Rule 42 (input/input services — exempt/non-business) |
| `d` | As per Rule 43 (capital goods — exempt/non-business) |
| `e` | As per **Section 17(5)** (blocked credits) |
| `f` | Reversal of TRAN-I credit |
| `g` | Reversal of TRAN-II credit |
| `h` | Other reversals |
| `j` | **Total ITC reversed** (= a+…+h) |

### Table 8 — ITC reconciliation rows

| Row | Meaning |
|---|---|
| `a` | ITC as per GSTR-2A / 2B (auto) |
| `b` | ITC as per sum of 6(B) and 6(H) |
| `c` | ITC on inward RCM / import not in 8A |
| `d` | **Difference [8A − (8B + 8C)]** |
| `e` | ITC available but not availed |
| `f` | ITC available but ineligible |
| `k` | Total ITC to be lapsed (8E + 8F) |

---

## Calculation rules

- **Table 4N (total outward taxable)** = Σ(rows 4A…4G) + 4J (debit notes) − 4I (credit notes) ± amendments 4K/4L, per tax head.
- **Table 5N** = Σ(rows 5A…5G) taxable values (zero-rated, exempt, nil, non-GST).
- **Table 6O (total ITC availed)** = Σ(rows 6B…6H), per tax head; **6A** is auto from GSTR-3B and should reconcile.
- **Table 7J (total reversed)** = Σ(rows 7A…7H).
- **Net ITC available** = 6O − 7J; must reconcile to the net ITC claimed across the year's GSTR-3B.
- **Table 8D** = 8A − (8B + 8C); **8K (lapsed)** = 8E + 8F.
- **Table 9 tax paid**: for each head, `paid_cash + paid_itc = tx_pay`; reconcile to the cash + credit ledgers.
- **Late fee** (if filed late): ₹200/day (₹100 CGST + ₹100 SGST), **capped** — 0.04% of turnover (0.02% CGST + 0.02% SGST) for turnover up to ₹5 crore, 0.08% (0.04% + 0.04%) above ₹5 crore up to ₹20 crore, and the standard 0.50% cap above (verify current notification slabs).
- All amounts rounded to 2 decimals; recompute every total from the books — never blindly copy the system-computed figure; flag any mismatch.

---

## Worked example (end-to-end)

**Lakshmi Traders** (GSTIN `29AABCU9603R1ZJ`, Karnataka) for **FY 2024-25** (`fp` = `032025`): aggregate turnover **₹5.20 crore**. B2B outward taxable base ₹4,00,00,000 (IGST ₹40,00,000; CGST ₹16,00,000; SGST ₹16,00,000 — 18% blended); B2C ₹50,00,000 (CGST ₹4,50,000 + SGST ₹4,50,000). Exempt supplies ₹70,00,000. ITC availed per GSTR-3B: IGST ₹30,00,000, CGST ₹12,00,000, SGST ₹12,00,000; section 17(5) reversal CGST ₹50,000 + SGST ₹50,000. Tax paid as below. No prior-year amendments; filed on time (no late fee).

```json
{
  "gstin": "29AABCU9603R1ZJ",
  "fp": "032025",
  "gt": 52000000.00,
  "sgt": 52000000.00,
  "t4": {
    "a": { "txval": 5000000.00, "iamt": 0.00, "camt": 450000.00, "samt": 450000.00, "csamt": 0.00 },
    "b": { "txval": 40000000.00, "iamt": 4000000.00, "camt": 1600000.00, "samt": 1600000.00, "csamt": 0.00 },
    "n": { "txval": 45000000.00, "iamt": 4000000.00, "camt": 2050000.00, "samt": 2050000.00, "csamt": 0.00 }
  },
  "t5": {
    "e": { "txval": 7000000.00 },
    "n": { "txval": 7000000.00 }
  },
  "t6": {
    "a": { "iamt": 3000000.00, "camt": 1200000.00, "samt": 1200000.00, "csamt": 0.00 },
    "b": { "iamt": 3000000.00, "camt": 1200000.00, "samt": 1200000.00, "csamt": 0.00 },
    "o": { "iamt": 3000000.00, "camt": 1200000.00, "samt": 1200000.00, "csamt": 0.00 }
  },
  "t7": {
    "e": { "iamt": 0.00, "camt": 50000.00, "samt": 50000.00, "csamt": 0.00 },
    "j": { "iamt": 0.00, "camt": 50000.00, "samt": 50000.00, "csamt": 0.00 }
  },
  "t8": {
    "a": { "iamt": 3050000.00, "camt": 1210000.00, "samt": 1210000.00, "csamt": 0.00 },
    "b": { "iamt": 3000000.00, "camt": 1200000.00, "samt": 1200000.00, "csamt": 0.00 },
    "c": { "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 },
    "d": { "iamt": 50000.00, "camt": 10000.00, "samt": 10000.00, "csamt": 0.00 }
  },
  "t9": [
    { "ty": "IGST", "tx_pay": 4000000.00, "paid_cash": 1000000.00, "paid_itc_igst": 3000000.00 },
    { "ty": "CGST", "tx_pay": 2050000.00, "paid_cash": 900000.00, "paid_itc_cgst": 1150000.00 },
    { "ty": "SGST", "tx_pay": 2050000.00, "paid_cash": 900000.00, "paid_itc_sgst": 1150000.00 },
    { "ty": "CESS", "tx_pay": 0.00, "paid_cash": 0.00 },
    { "ty": "I_LF", "tx_pay": 0.00, "paid_cash": 0.00 },
    { "ty": "LF", "tx_pay": 0.00, "paid_cash": 0.00 }
  ],
  "t10": { "txval": 0.00, "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 },
  "t11": { "txval": 0.00, "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 },
  "t12": { "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 },
  "t13": { "iamt": 0.00, "camt": 0.00, "samt": 0.00, "csamt": 0.00 }
}
```

Normalisations and checks shown: FY 2024-25 → `fp` `032025`; turnover `₹5.20 cr` → `52000000.00`; 4N = 4A + 4B per head (`450000 + 1600000 = 2050000` CGST); 7J = 7E (only 17(5) reversal); net ITC = 6O − 7J = CGST `1200000 − 50000 = 1150000`; 8D = 8A − (8B + 8C) = `3050000 − 3000000 = 50000` IGST; table 9 `paid_cash + paid_itc = tx_pay` per head. Upload via the GSTR-9 offline tool; the portal recomputes and presents the summary for filing with DSC/EVC.

---

## Validation checklist

- [ ] All required figures extracted; AI asked about anything missing or ambiguous (no invented turnover, ITC, or tax amounts)
- [ ] Current GSTR-9 offline-tool **version**/schema used; `gstin` correct and `fp` = `032025` (FY 2024-25)
- [ ] Part II: 4N = Σ(4A…4G) + 4J − 4I ± amendments per head; 5N totals exempt/nil/non-GST
- [ ] Part III: 6O = Σ(6B…6H) and reconciles to 6A (GSTR-3B); 7J = Σ(7A…7H); section 17(5) shown in 7E
- [ ] Table 8: 8D = 8A − (8B + 8C); 8K = 8E + 8F; ITC reconciled to GSTR-2A/2B
- [ ] Table 9: per head `paid_cash + paid_itc = tx_pay`; reconciles to cash & credit ledgers and to GSTR-3B
- [ ] Part V tables 10–13 carry only prior-FY transactions declared Apr–Nov of the next FY
- [ ] Late fee (if applicable) computed at ₹200/day within the turnover-slab cap
- [ ] Recomputed totals match the system-computed values or discrepancy flagged; filed by **31 December** with DSC/EVC

---

*Last updated: 2026-09-27 — confirm the active GSTR-9 offline-tool schema/version, table structure, late-fee slabs, and turnover thresholds against the current GSTN (gst.gov.in) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Reconcile GSTR-2B Against the Purchase Register

**Type:** Skill  
**Region:** india  
**Skill ID:** `d51a23bf-5183-449e-8169-8749cf2a2af6`

Convert a GSTR-2B JSON and purchase register into an ITC reconciliation report (JSON) — invoice-level matching, mismatch categories, ineligible ITC under section 17(5), vendor follow-up list, and GSTR-3B Table 4 figures

**Full skill instructions — Reconcile GSTR-2B Against the Purchase Register:**

# Reconcile GSTR-2B against the Purchase Register into an ITC Report

## Skill: Convert a GSTR-2B JSON and purchase register into an ITC reconciliation report

**Region:** India
**Category:** GST — Input Tax Credit reconciliation (GSTR-2B vs books)
**Does:** Takes the downloaded **GSTR-2B JSON** and the buyer's **purchase register** and produces an invoice-level **ITC reconciliation report** (JSON) — match status, mismatches, ineligible ITC under section 17(5), a vendor follow-up list, and the eligible ITC figures for GSTR-3B table 4.
**Standard:** GSTN GSTR-2B (auto-drafted ITC statement) reconciled to books; output feeds GSTR-3B Table 4.

> GSTR-2B is a **static** monthly statement (generated on the 14th). ITC is generally available only for invoices appearing in GSTR-2B (Rule 36(4) / section 16(2)(aa)). The AI matches and classifies; the taxpayer confirms eligibility and follows up with vendors before claiming. Verify cut-off dates and the current section 16(4) time limit.

---

## When this applies

- A registered buyer reconciles purchases booked in its accounts against the ITC reflected in GSTR-2B for a tax period, before filing GSTR-3B.
- Identifies invoices in books-not-in-2B (defer the claim), in-2B-not-in-books (book or query), and value/tax mismatches.
- Not for generating GSTR-1 (supplier outward) or the GSTR-9 annual return (see `indirect-tax-trade/skills/build-gstr9-json.md`).

---

## Reconciliation procedure

1. **Read both sources.** Parse the GSTR-2B JSON (sections `b2b`, `cdnr`, etc.) and the purchase register (CSV/JSON: supplier GSTIN, invoice no, date, taxable value, IGST/CGST/SGST/cess, eligibility).
2. **Build match keys.** Key = supplier GSTIN + invoice number (normalized) + invoice date. Tolerate minor invoice-number formatting differences but flag them.
3. **Classify each record.** `matched`, `mismatch_value`, `in_2b_not_in_books`, `in_books_not_in_2b`. For matched, compare taxable value and each tax head within a tolerance (e.g. ₹1).
4. **Apply eligibility.** Flag **ineligible ITC under section 17(5)** (blocked credits) and any other non-creditable items; split eligible vs ineligible.
5. **Aggregate** to GSTR-3B Table 4 figures (4A(5) all other ITC, 4B reversals, 4D ineligible).
6. **Emit the JSON** report and a vendor follow-up list; **validate** with the checklist.

---

## Source → reconciliation field map

| From the source | → Report field |
|---|---|
| Supplier GSTIN | `lines[].gstin` |
| Invoice number | `lines[].invoice_no` |
| Invoice date | `lines[].invoice_date` |
| Taxable value (2B vs books) | `lines[].taxable_2b`, `lines[].taxable_books` |
| IGST/CGST/SGST/cess (2B vs books) | `lines[].tax_2b`, `lines[].tax_books` |
| Match outcome | `lines[].status` |
| 17(5) / non-creditable flag | `lines[].eligibility` |
| Eligible ITC total | `summary.itc_eligible` |
| Ineligible ITC total | `summary.itc_ineligible` |
| GSTR-3B Table 4 figures | `gstr3b_table4` |
| Vendors with missing/mismatched invoices | `vendor_followup[]` |

---

## Document structure

```
itc_reconciliation
├── gstin, period
├── lines[]              (per-invoice: keys, 2B vs books amounts, status, eligibility)
├── summary
│   ├── matched_count / mismatch_count / only_2b / only_books
│   ├── itc_eligible (igst/cgst/sgst/cess)
│   └── itc_ineligible
├── gstr3b_table4        (4A5, 4B2, 4D1, 4D2)
└── vendor_followup[]    (gstin, issue, invoices)
```

---

## Code tables

### Match status

| Status | Meaning |
|---|---|
| `matched` | Same key, amounts within tolerance |
| `mismatch_value` | Same key, taxable/tax differs |
| `in_2b_not_in_books` | In GSTR-2B, not booked (book it or query) |
| `in_books_not_in_2b` | Booked, not in 2B (defer ITC until it appears) |

### Eligibility

| Flag | Meaning |
|---|---|
| `eligible` | Creditable ITC |
| `blocked_17_5` | Blocked credit under section 17(5) (e.g. motor vehicles, food & beverage, personal use) |
| `ineligible_other` | Non-creditable (exempt supplies, personal, etc.) |

### GSTR-3B Table 4 targets

| Field | Meaning |
|---|---|
| `4A5` | All other ITC (eligible, from 2B) |
| `4B1` | ITC reversed — Rule 38/42/43, 17(5) |
| `4B2` | ITC reversed — others |
| `4D1` | Ineligible ITC — section 17(5) |
| `4D2` | Ineligible ITC — others |

---

## Calculation rules

- **Tolerance**: |taxable_2b − taxable_books| ≤ ₹1 and each tax head ≤ ₹1 ⇒ `matched`; otherwise `mismatch_value`.
- **Eligible ITC** = Σ tax heads of `matched`/`mismatch_value` lines that are `eligible` **and** present in 2B.
- **Ineligible ITC (17(5))** = Σ tax heads flagged `blocked_17_5` (report in 4D1; if availed then reversed, also reflect in 4B).
- **GSTR-3B 4A5** = eligible IGST/CGST/SGST/cess available from 2B for the period.
- Recompute every total from the line set; flag mismatches with the books.

---

## Worked example (end-to-end)

### Input — GSTR-2B (excerpt) + purchase register

```
GSTR-2B b2b:
  27ABCDE1234F1Z0 | INV-101 | 2026-05-10 | taxable 100000 | IGST 18000
  27MNOPQ4321K1Z9 | INV-55  | 2026-05-08 | taxable 20000  | CGST 1800 SGST 1800
Purchase register:
  27ABCDE1234F1Z0 | INV-101 | 2026-05-10 | taxable 100000 | IGST 18000 | eligible
  27ZZZZZ9999Z1Z8 | INV-77  | 2026-05-12 | taxable 50000  | IGST 9000  | eligible   (not in 2B)
  27MNOPQ4321K1Z9 | INV-55  | 2026-05-08 | taxable 20000  | CGST 1800 SGST 1800 | blocked_17_5 (staff catering)
```

### After matching + classification (intermediate)

```
INV-101 → matched, eligible (IGST 18000 available)
INV-77  → in_books_not_in_2b (defer 9000) → vendor follow-up
INV-55  → matched, blocked_17_5 (CGST 1800 + SGST 1800 ineligible)
eligible ITC: IGST 18000 ; ineligible 17(5): 3600
```

### Output — ITC reconciliation report

```json
{
  "gstin": "27AAAAA0000A1Z2",
  "period": "052026",
  "lines": [
    { "gstin": "27ABCDE1234F1Z0", "invoice_no": "INV-101", "invoice_date": "2026-05-10",
      "taxable_2b": 100000, "taxable_books": 100000,
      "tax_2b": { "igst": 18000, "cgst": 0, "sgst": 0, "cess": 0 },
      "tax_books": { "igst": 18000, "cgst": 0, "sgst": 0, "cess": 0 },
      "status": "matched", "eligibility": "eligible" },
    { "gstin": "27ZZZZZ9999Z1Z8", "invoice_no": "INV-77", "invoice_date": "2026-05-12",
      "taxable_2b": 0, "taxable_books": 50000,
      "tax_2b": { "igst": 0, "cgst": 0, "sgst": 0, "cess": 0 },
      "tax_books": { "igst": 9000, "cgst": 0, "sgst": 0, "cess": 0 },
      "status": "in_books_not_in_2b", "eligibility": "eligible" },
    { "gstin": "27MNOPQ4321K1Z9", "invoice_no": "INV-55", "invoice_date": "2026-05-08",
      "taxable_2b": 20000, "taxable_books": 20000,
      "tax_2b": { "igst": 0, "cgst": 1800, "sgst": 1800, "cess": 0 },
      "tax_books": { "igst": 0, "cgst": 1800, "sgst": 1800, "cess": 0 },
      "status": "matched", "eligibility": "blocked_17_5" }
  ],
  "summary": {
    "matched_count": 2, "mismatch_count": 0, "only_2b": 0, "only_books": 1,
    "itc_eligible": { "igst": 18000, "cgst": 0, "sgst": 0, "cess": 0 },
    "itc_ineligible": { "igst": 0, "cgst": 1800, "sgst": 1800, "cess": 0 }
  },
  "gstr3b_table4": {
    "4A5": { "igst": 18000, "cgst": 0, "sgst": 0, "cess": 0 },
    "4D1": { "igst": 0, "cgst": 1800, "sgst": 1800, "cess": 0 }
  },
  "vendor_followup": [
    { "gstin": "27ZZZZZ9999Z1Z8", "issue": "in_books_not_in_2b", "invoices": ["INV-77"] }
  ]
}
```

Normalisations shown: keys built as GSTIN+invoice+date; INV-77 deferred (not in 2B) and pushed to vendor follow-up; INV-55 catering flagged `blocked_17_5` → 4D1; eligible 4A5 IGST recomputed as 18000.

---

## Validation checklist

- [ ] Both sources parsed; match key = GSTIN + invoice no + date (formatting differences flagged)
- [ ] Every record classified (matched / mismatch_value / in_2b_not_in_books / in_books_not_in_2b)
- [ ] Section 17(5) blocked credits flagged and excluded from eligible ITC
- [ ] Eligible ITC counts only invoices present in GSTR-2B (Rule 36(4) / 16(2)(aa))
- [ ] GSTR-3B Table 4 figures (4A5, 4B, 4D1) reconcile to the summary
- [ ] Vendor follow-up list covers all in-books-not-in-2B and mismatches
- [ ] Totals recomputed from lines; ITC time-limit (section 16(4)) considered before claiming

---

*Last updated: 2026-09-27 — verify current ITC eligibility rules (36(4), 16(2)(aa), 16(4)), section 17(5) list, and GSTR-3B Table 4 structure before use.*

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
