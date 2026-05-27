# Build India GST E-Invoice JSON (IRP / IRN)

## Skill: Convert invoice data into an IRP-ready GST e-invoice JSON

**Region:** India
**Category:** GST E-Invoice
**Does:** Takes a source sales invoice (PDF/CSV/JSON) and maps it onto the **NIC e-invoice schema (INV-01, schema version 1.1)** — the JSON payload submitted to an Invoice Registration Portal (IRP) to obtain an **IRN** (Invoice Reference Number), a digitally **signed invoice**, and a **signed QR code**.
**System:** GST e-invoicing — Invoice Registration Portal (e.g. NIC IRP `einvoice1.gst.gov.in`)

> The IRP does **not** create the invoice; it *registers* one you have already raised. You generate the JSON, the IRP validates it, deduplicates it (per `Gstin + Typ + No + FY`), hashes it into a 64-character IRN, signs it, and returns the IRN + signed QR. You then print the IRN/QR on the invoice copy. The e-invoice JSON also auto-populates GSTR-1 and can auto-generate the e-way bill (Part-A) when transport details are supplied.

---

## When e-invoicing is required

- Mandatory for registered persons whose **Aggregate Annual Turnover (AATO) exceeds ₹5 crore** in any financial year from 2017-18 onward (threshold lowered in stages: ₹500cr → ₹100cr → ₹50cr → ₹20cr → ₹10cr → **₹5cr from 1 Aug 2023**).
- Applies to **B2B** supplies, supplies to SEZ, exports, and deemed exports — plus credit/debit notes against them.
- **Excluded:** B2C invoices, and notified entities (banks/NBFC/insurers, GTA, passenger transport, cinema admission, SEZ *units*). B2C QR-code rules are separate and out of scope here.
- A registered person crossing the threshold must generate the IRN **before** issuing the invoice to the buyer; an invoice without a valid IRN is **not a valid tax document** and blocks the buyer's ITC.

---

## Input data required

| Group | Fields |
|---|---|
| Transaction | tax scheme (always `GST`), supply type (B2B/SEZWP/SEZWOP/EXPWP/EXPWOP/DEXP), reverse-charge flag, e-commerce GSTIN (if applicable) |
| Document | type (INV/CRN/DBN), document number, document date |
| Seller | GSTIN, legal name, trade name, address, location, PIN, state code |
| Buyer | GSTIN, legal name, **Place of Supply (POS)** state code, address, location, PIN, state code |
| Dispatch / Ship-to | optional, when goods are dispatched-from / shipped-to a different address |
| Items | description, goods/service flag, HSN/SAC, qty, unit, unit price, gross amount, discount, taxable value, GST rate, tax amounts, cess |
| Value totals | total assessable value, CGST/SGST/IGST/cess totals, other charges, round-off, total invoice value |
| Optional | payment details, reference/preceding-doc details, export details, e-way bill (transporter/vehicle) details |

---

## Mandatory JSON sections

```
Version      "1.1"
TranDtls     { TaxSch, SupTyp, RegRev, EcmGstin, IgstOnIntra }
DocDtls      { Typ, No, Dt }
SellerDtls   { Gstin, LglNm, TrdNm, Addr1, Addr2, Loc, Pin, Stcd, Ph, Em }
BuyerDtls    { Gstin, LglNm, TrdNm, Pos, Addr1, Addr2, Loc, Pin, Stcd, Ph, Em }
DispDtls     (optional)  { Nm, Addr1, Addr2, Loc, Pin, Stcd }
ShipDtls     (optional)  { Gstin, LglNm, TrdNm, Addr1, Addr2, Loc, Pin, Stcd }
ItemList[]   { SlNo, PrdDesc, IsServc, HsnCd, Qty, Unit, UnitPrice, TotAmt,
               Discount, AssAmt, GstRt, IgstAmt, CgstAmt, SgstAmt,
               CesRt, CesAmt, StateCesRt, StateCesAmt, OthChrg, TotItemVal }
ValDtls      { AssVal, CgstVal, SgstVal, IgstVal, CesVal, StCesVal,
               Discount, OthChrg, RndOffAmt, TotInvVal }
PayDtls      (optional)
RefDtls      (optional)
ExpDtls      (optional)
EwbDtls      (optional)
```

---

## Field rules and code tables

### Transaction (`TranDtls`)
- `TaxSch` — always `"GST"`.
- `SupTyp` — `B2B` (regular), `SEZWP` (SEZ with payment), `SEZWOP` (SEZ without payment), `EXPWP` (export with IGST), `EXPWOP` (export under LUT/bond), `DEXP` (deemed export).
- `RegRev` — `Y` if tax is payable under reverse charge, else `N`.
- `IgstOnIntra` — `Y` only for the rare case where IGST is charged on an intra-state supply, else `N`.

### Document (`DocDtls`)
- `Typ` — `INV` (tax invoice), `CRN` (credit note), `DBN` (debit note).
- `No` — max **16 chars**, alphanumeric with only `/` and `-` allowed; **must not start with `0`, `/`, or `-`**.
- `Dt` — **`DD/MM/YYYY`**. Cannot be a future date; back-dating is limited by the reporting time-limit (see below).

### GSTIN / state
- `Gstin` — 15-char GSTIN. First two digits are the **state code** and must equal `Stcd`.
- `Pos` (Place of Supply) — 2-digit state code; for exports use **`96`** (other territory/outside India).
- Use the standard GST state codes (e.g. `27` Maharashtra, `29` Karnataka, `07` Delhi, `24` Gujarat, `33` Tamil Nadu).

### Intra-state vs inter-state (which tax applies)
- **Intra-state** (Seller `Stcd` == `Pos`): charge **CGST + SGST**, each at half the GST rate. `IgstAmt` = 0.
- **Inter-state** (Seller `Stcd` != `Pos`): charge **IGST** at the full GST rate. `CgstAmt` = `SgstAmt` = 0.
- Exports / SEZ are treated as inter-state → **IGST** (zero IGST when `SupTyp` is `EXPWOP`/`SEZWOP` under LUT).

### Item calculations (per line)
```
AssAmt      = round(Qty × UnitPrice − Discount, 2)        # taxable value
IgstAmt     = round(AssAmt × GstRt/100, 2)                # inter-state only
CgstAmt     = round(AssAmt × GstRt/200, 2)                # intra-state (half)
SgstAmt     = round(AssAmt × GstRt/200, 2)                # intra-state (half)
CesAmt      = round(AssAmt × CesRt/100, 2)                # GST compensation cess, if any
TotItemVal  = AssAmt + IgstAmt + CgstAmt + SgstAmt + CesAmt + StateCesAmt + OthChrg
```
- `IsServc` — `Y` for services, `N` for goods.
- `HsnCd` — HSN (goods) or SAC (services); **min 6 digits** if AATO > ₹5cr, else 4. Use the actual notified code.
- `Unit` — UQC code (e.g. `NOS`, `KGS`, `PCS`, `BOX`, `MTR`). For services, `OTH` is common.

### Value totals (`ValDtls`)
```
AssVal    = Σ item AssAmt
CgstVal   = Σ item CgstAmt
SgstVal   = Σ item SgstAmt
IgstVal   = Σ item IgstAmt
CesVal    = Σ item CesAmt
TotInvVal = AssVal + CgstVal + SgstVal + IgstVal + CesVal + StCesVal + OthChrg − Discount + RndOffAmt
```
- The IRP **validates totals with a tolerance of ±1** on each computed value vs. the sum of line items (`TotInvVal` tolerance is wider, ±1 per the cumulative rounding). Keep per-line rounding to 2 decimals and let `RndOffAmt` absorb the final paise.
- All amounts are numeric (no currency symbol, no thousands separators); 2 decimals.

---

## Reporting time-limit
- Taxpayers with **AATO ≥ ₹10 crore** must report invoices to the IRP **within 30 days** of the document date. The IRP rejects older documents from those taxpayers. Generate the IRN promptly — ideally the same day.

---

## Worked example — intra-state B2B tax invoice (Maharashtra → Maharashtra, 18% GST)

**Source invoice**
- Seller GSTIN `27AAAAA0000A1Z5` (Maharashtra, state `27`); Buyer GSTIN `27BBBBB1111B1Z6`, POS `27`.
- One line: "Steel Brackets", HSN `73269099`, 100 NOS @ ₹50.00, no discount.
- GST rate 18% → intra-state ⇒ CGST 9% + SGST 9%.

**Calculation**
```
AssAmt   = 100 × 50.00            = 5000.00
CgstAmt  = 5000.00 × 9/100        =  450.00
SgstAmt  = 5000.00 × 9/100        =  450.00
TotItem  = 5000 + 450 + 450       = 5900.00
TotInvVal                          = 5900.00
```

**Output JSON**
```json
{
  "Version": "1.1",
  "TranDtls": { "TaxSch": "GST", "SupTyp": "B2B", "RegRev": "N", "IgstOnIntra": "N" },
  "DocDtls": { "Typ": "INV", "No": "INV-2026-0042", "Dt": "27/05/2026" },
  "SellerDtls": {
    "Gstin": "27AAAAA0000A1Z5",
    "LglNm": "Acme Steel Works Pvt Ltd",
    "TrdNm": "Acme Steel",
    "Addr1": "Plot 12, MIDC Industrial Area",
    "Loc": "Pune",
    "Pin": 411019,
    "Stcd": "27"
  },
  "BuyerDtls": {
    "Gstin": "27BBBBB1111B1Z6",
    "LglNm": "Bharat Fabricators Pvt Ltd",
    "Pos": "27",
    "Addr1": "45 Industrial Estate",
    "Loc": "Mumbai",
    "Pin": 400063,
    "Stcd": "27"
  },
  "ItemList": [
    {
      "SlNo": "1",
      "PrdDesc": "Steel Brackets",
      "IsServc": "N",
      "HsnCd": "73269099",
      "Qty": 100,
      "Unit": "NOS",
      "UnitPrice": 50.00,
      "TotAmt": 5000.00,
      "Discount": 0,
      "AssAmt": 5000.00,
      "GstRt": 18,
      "IgstAmt": 0,
      "CgstAmt": 450.00,
      "SgstAmt": 450.00,
      "CesRt": 0,
      "CesAmt": 0,
      "TotItemVal": 5900.00
    }
  ],
  "ValDtls": {
    "AssVal": 5000.00,
    "CgstVal": 450.00,
    "SgstVal": 450.00,
    "IgstVal": 0,
    "CesVal": 0,
    "Discount": 0,
    "OthChrg": 0,
    "RndOffAmt": 0,
    "TotInvVal": 5900.00
  }
}
```

For an **inter-state** sale (e.g. POS `29` Karnataka), set `IgstAmt = AssAmt × 18% = 900.00`, `CgstAmt = SgstAmt = 0`, `IgstVal = 900.00`, `TotInvVal = 5900.00`.

---

## What the IRP returns
On success the IRP responds with:
- `Irn` — 64-character SHA-256 hash (unique invoice reference).
- `AckNo`, `AckDt` — acknowledgement number and timestamp.
- `SignedInvoice` — JWT containing the signed invoice payload.
- `SignedQRCode` — JWT to render as the QR printed on the invoice.
- `Status` — `ACT` (active).

Print the **IRN and the signed QR code** on the physical/PDF invoice. To **cancel**, send the IRN to the cancel API **within 24 hours** of generation (full cancellation only; partial edits are not allowed — issue a credit/debit note instead).

---

## Validation checklist

- [ ] `Version` is `"1.1"` and `TranDtls.TaxSch` is `"GST"`.
- [ ] `DocDtls.No` ≤ 16 chars, no leading `0`/`/`/`-`, only `/` and `-` as specials.
- [ ] `DocDtls.Dt` in `DD/MM/YYYY`, not in the future; within 30 days if AATO ≥ ₹10cr.
- [ ] Seller `Stcd` equals the first two digits of Seller `Gstin`; same for buyer.
- [ ] Tax type matches geography: intra-state ⇒ CGST+SGST (IGST=0); inter-state/export ⇒ IGST (CGST=SGST=0).
- [ ] `Pos` set (use `96` for exports); `SupTyp` matches the transaction.
- [ ] Each line: `AssAmt = Qty×UnitPrice − Discount`; tax amounts match `GstRt`; `TotItemVal` sums correctly.
- [ ] `ValDtls` section totals equal the sum of line items within ±1; `TotInvVal` reconciles with `RndOffAmt`.
- [ ] HSN/SAC has the required digit length for the seller's AATO; `Unit` is a valid UQC.
- [ ] B2C invoices and notified-exempt entities are **not** sent to the IRP.
