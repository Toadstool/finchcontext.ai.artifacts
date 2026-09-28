# Build the SAF-T D406 Stocks (D406T) On-Demand XML

## Skill: Convert inventory movement data into the Romanian SAF-T D406 Stocks XML

**Region:** Romania (România)
**Category:** Audit & Assurance — SAF-T D406 Stocks (D406T, on request, ANAF)
**Does:** Takes warehouse/inventory movement data and produces the **OECD SAF-T**–based **D406 Stocks** XML (`AuditFile` with `MasterFiles/Products` + `MasterFiles/Owners` and `SourceDocuments/MovementOfGoods`) — the stocks module ANAF requests separately from the periodic D406, within a stated deadline.
**Schema version:** ANAF SAF-T `Romania_SAFT_Financiar` (OECD SAF-T 2.0 derived) — Stocks subset; validated by ANAF DUKIntegrator.

> This is the **D406T stocks-only** submission, produced on ANAF's request (not part of the periodic D406). The AI produces the XML; the user validates with the ANAF DUKIntegrator and files by ANAF's deadline. Product codes, UoM and movement types must come from the source — the AI asks rather than guessing.

---

## When this applies

- ANAF requests the stocks module (on demand, with a deadline of typically up to 30 days), separate from the periodic D406.
- Output is one `AuditFile` carrying `Header`, the products/owners `MasterFiles` and `MovementOfGoods` for the requested period.
- Excluded: the periodic GL/invoice D406 and the assets module D406A (see their respective skills).

---

## Conversion procedure

1. **Read the source.** Accept inventory movement data (CSV/JSON/WMS export): product code, description, UoM, warehouse, opening/closing quantity and value, and each receipt/issue/transfer movement with quantity, unit price and document reference. Parse company identity and period.
2. **Extract fields.** Identify: company CUI and name; period and fiscal year; each product (`ProductCode`, `Description`, `UOMBase`); each movement (`MovementType`, date, quantity, unit price, value, source document). If a product code or UoM is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. CUI → digits only. Quantities and amounts → dot decimal (quantities to the source's precision; values to 2 decimals).
4. **Compute.** Closing quantity = opening + receipts − issues; closing value consistent with the costing method; movement value = quantity × unit price. Recompute every roll-forward.
5. **Emit the AuditFile.** Build per the *Document structure* section using the worked example as the template.
6. **Validate.** Run the *Validation checklist*; pass the file through ANAF DUKIntegrator.

---

## Source → SAF-T Stocks field map

| From the source | → Target element / field |
|---|---|
| Company CUI / name | `Header/Company/Registration/TaxRegistrationNumber`, `Name` |
| Period / fiscal year | `Header/StartDate`, `EndDate`, `FiscalYear` |
| Product code / description | `MasterFiles/Products/Product/ProductCode`, `Description` |
| Base unit of measure | `Product/UOMBase` |
| Product group/account | `Product/ProductGroup`, `ProductCommodityCode` |
| Warehouse / owner | `MovementOfGoods/.../WarehouseID`, `MasterFiles/Owners/Owner` |
| Movement type | `StockMovement/MovementType` |
| Movement date | `StockMovement/MovementDate` |
| Movement reference doc | `StockMovement/MovementReference`, `DocumentNumber` |
| Quantity / unit price | `StockMovement/MovementLine/Quantity`, `UnitPrice` |
| Movement value | `StockMovement/MovementLine/MovementAmount` |
| Movement control totals | `MovementOfGoods/NumberOfMovementLines`, `TotalQuantityIssued`, `TotalQuantityReceived` |

Repeat `Product` and `StockMovement` as the data requires.

---

## Document structure

```
AuditFile  (xmlns urn:StandardAuditFile-Taxation-Financial:RO)
├── Header  (AuditFileVersion, AuditFileCountry RO, FiscalYear, StartDate/EndDate, CurrencyCode RON, TaxAccountingBasis A, Company)
├── MasterFiles
│   ├── Owners
│   │   └── Owner (OwnerID, Name)
│   └── Products
│       └── Product (ProductCode, Description, ProductGroup, UOMBase, ProductCommodityCode)
└── SourceDocuments
    └── MovementOfGoods
        ├── NumberOfMovementLines / TotalQuantityIssued / TotalQuantityReceived   (control totals)
        └── StockMovement  (1..n)
            ├── MovementType / MovementDate / MovementReference / WarehouseID
            └── MovementLine (LineNumber, ProductCode, Quantity, UnitPrice, MovementAmount)
```

`Header`, `MasterFiles/Products` and `SourceDocuments/MovementOfGoods` are required for D406T.

---

## Code tables

### `MovementType` (selected)

| Code | Meaning |
|---|---|
| `RECEIPT` | Goods received / intrare |
| `ISSUE` | Goods issued / ieșire |
| `TRANSFER` | Internal transfer between warehouses |
| `ADJUST` | Inventory adjustment (count difference) |
| `RETURN` | Return |

### Common UoM (`UOMBase`)

| Code | Meaning |
|---|---|
| `BUC` | Bucată (piece) |
| `KGM` | Kilogram |
| `LTR` | Litre |
| `MTR` | Metre |
| `H87` | Piece (UN/ECE) |

---

## Calculation rules

- **Closing quantity** = opening quantity + Σ `RECEIPT` − Σ `ISSUE` ± transfers/adjustments, per product per warehouse.
- **Movement amount** = `Quantity × UnitPrice`, value to 2 decimals.
- **Control totals**: `NumberOfMovementLines` = count of movement lines; `TotalQuantityReceived` = Σ receipt quantities; `TotalQuantityIssued` = Σ issue quantities.
- Recompute every roll-forward and total; flag any mismatch with the source closing balance.

---

## Worked example (end-to-end)

### Input — warehouse movement extract

```
Companie: Exemplu Distributie SRL, CUI 12345674
Perioada: 2026-05-01 .. 2026-05-31, an fiscal 2026, RON
Produs P-200 "Ambalaj carton", UM BUC, depozit DEP1
  Stoc initial 1.000 buc
  2026-05-04 receptie NIR-512: +500 buc la 2,00 = 1.000,00
  2026-05-18 iesire BC-880: -300 buc la 2,00 = 600,00
  Stoc final 1.200 buc
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplu Distributie SRL", "cui": "12345674" },
  "period": { "fiscalYear": "2026", "start": "2026-05-01", "end": "2026-05-31", "currency": "RON" },
  "product": { "code": "P-200", "desc": "Ambalaj carton", "uom": "BUC", "warehouse": "DEP1",
    "openQty": 1000, "closeQty": 1200 },
  "movements": [
    { "type": "RECEIPT", "date": "2026-05-04", "ref": "NIR-512", "qty": 500, "unitPrice": 2.00, "amount": 1000.00 },
    { "type": "ISSUE",   "date": "2026-05-18", "ref": "BC-880",  "qty": 300, "unitPrice": 2.00, "amount": 600.00 }
  ]
}
```

### Output — SAF-T D406 Stocks AuditFile

```xml
<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:StandardAuditFile-Taxation-Financial:RO">
  <Header>
    <AuditFileVersion>2.0</AuditFileVersion>
    <AuditFileCountry>RO</AuditFileCountry>
    <FiscalYear>2026</FiscalYear>
    <StartDate>2026-05-01</StartDate>
    <EndDate>2026-05-31</EndDate>
    <CurrencyCode>RON</CurrencyCode>
    <DateCreated>2026-06-23</DateCreated>
    <TaxAccountingBasis>A</TaxAccountingBasis>
    <Company>
      <Name>Exemplu Distributie SRL</Name>
      <Registration><TaxRegistrationNumber>12345674</TaxRegistrationNumber></Registration>
      <Address><City>Bucuresti</City><Country>RO</Country></Address>
    </Company>
  </Header>
  <MasterFiles>
    <Products>
      <Product>
        <ProductCode>P-200</ProductCode>
        <Description>Ambalaj carton</Description>
        <ProductGroup>Ambalaje</ProductGroup>
        <UOMBase>BUC</UOMBase>
      </Product>
    </Products>
  </MasterFiles>
  <SourceDocuments>
    <MovementOfGoods>
      <NumberOfMovementLines>2</NumberOfMovementLines>
      <TotalQuantityIssued>300</TotalQuantityIssued>
      <TotalQuantityReceived>500</TotalQuantityReceived>
      <StockMovement>
        <MovementType>RECEIPT</MovementType>
        <MovementDate>2026-05-04</MovementDate>
        <MovementReference>NIR-512</MovementReference>
        <WarehouseID>DEP1</WarehouseID>
        <MovementLine>
          <LineNumber>1</LineNumber>
          <ProductCode>P-200</ProductCode>
          <Quantity>500</Quantity>
          <UnitPrice>2.00</UnitPrice>
          <MovementAmount>1000.00</MovementAmount>
        </MovementLine>
      </StockMovement>
      <StockMovement>
        <MovementType>ISSUE</MovementType>
        <MovementDate>2026-05-18</MovementDate>
        <MovementReference>BC-880</MovementReference>
        <WarehouseID>DEP1</WarehouseID>
        <MovementLine>
          <LineNumber>1</LineNumber>
          <ProductCode>P-200</ProductCode>
          <Quantity>300</Quantity>
          <UnitPrice>2.00</UnitPrice>
          <MovementAmount>600.00</MovementAmount>
        </MovementLine>
      </StockMovement>
    </MovementOfGoods>
  </SourceDocuments>
</AuditFile>
```

Normalisations shown: CUI digits-only; quantities `1.000` → `1000`; values `1.000,00` → `1000.00`; movement amount `500 × 2.00 = 1000.00`; closing quantity `1000 + 500 − 300 = 1200`; control totals `NumberOfMovementLines = 2`, `TotalQuantityReceived = 500`, `TotalQuantityIssued = 300`. Loaded into ANAF DUKIntegrator for the D406T submission.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing (no invented product code or UoM)
- [ ] `Header` complete: version, country `RO`, period, `CurrencyCode` `RON`, company CUI digits-only
- [ ] Each product has code, description and `UOMBase`; movements have type, date, reference, quantity and value
- [ ] Movement amount = quantity × unit price; closing quantity = opening + receipts − issues ± transfers/adjustments
- [ ] Control totals `NumberOfMovementLines`, `TotalQuantityReceived`, `TotalQuantityIssued` recomputed
- [ ] Quantities/values dot-decimal; dates `YYYY-MM-DD`; recomputed values match the source or flagged
- [ ] File passes ANAF DUKIntegrator validation as the D406 Stocks (D406T) subset and meets ANAF's response deadline

---

*Last updated: 2026-09-28 — verify the active ANAF SAF-T schema version, the MovementOfGoods element names/codes and the on-demand response deadline before use.*
