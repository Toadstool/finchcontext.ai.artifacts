# Agent: Romania Audit & Assurance Agent

Complex, multi-step Audit & Assurance process for Romania: the audit & assurance cycle — produce the tax authority's standard audit files (SAF-T / FEC / e-audit data exports) and the statutory-audit support artifacts (PBC request lists, lead schedules, external confirmations, sampling plans and journal-entry testing), each reconciled back to the books. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Romania  
**Process:** Audit & Assurance  
**Skill steps:** 3  
**Agent ID:** `cbe6d89f-943d-5c51-8333-4615b9bb1434`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Romania Audit & Assurance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the SAF-T D406 Assets (D406A) On-Demand XML; Build the SAF-T D406 Stocks (D406T) On-Demand XML; Build the SAF-T D406 Informative Declaration XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the SAF-T D406 Assets (D406A) On-Demand XML

**Type:** Skill  
**Region:** romania  
**Skill ID:** `46998d49-0a34-4a55-8c09-4885f9155c6d`

Convert a fixed-asset register and depreciation data into the Romanian SAF-T D406 Assets (D406A) AuditFile XML for ANAF — Assets MasterFiles and AssetTransactions with acquisition cost roll-forward, depreciation method/life, accumulated depreciation and net book value; the on-request assets module validated by DUKIntegrator, with a worked example


**Full skill instructions — Build the SAF-T D406 Assets (D406A) On-Demand XML:**

# Build the SAF-T D406 Assets (D406A) On-Demand XML

## Skill: Convert a fixed-asset register into the Romanian SAF-T D406 Assets XML

**Region:** Romania (România)
**Category:** Audit & Assurance — SAF-T D406 Assets (D406A, on request, ANAF)
**Does:** Takes the fixed-asset register and depreciation data and produces the **OECD SAF-T**–based **D406 Assets** XML (`AuditFile` with `MasterFiles/Owners` + `MasterFiles/Assets` and `SourceDocuments/AssetTransactions`) — the assets module ANAF requests separately from the periodic D406, at year-end or on demand.
**Schema version:** ANAF SAF-T `Romania_SAFT_Financiar` (OECD SAF-T 2.0 derived) — Assets subset; validated by ANAF DUKIntegrator.

> This is the **D406A assets-only** submission, requested by ANAF (not part of the monthly/quarterly D406). The AI produces the XML; the user validates with the ANAF DUKIntegrator and files on request. Asset accounting codes and depreciation methods must come from the source — the AI asks rather than guessing.

---

## When this applies

- ANAF requests the assets module (year-end or during an inspection), separate from the periodic D406 declaration.
- Output is one `AuditFile` carrying `Header`, the assets `MasterFiles` and `AssetTransactions` for the requested period.
- Excluded: the periodic GL/invoice D406 (see *Build the SAF-T D406 Informative Declaration XML*) and the stocks module D406T (see the stocks skill).

---

## Conversion procedure

1. **Read the source.** Accept the fixed-asset register (CSV/JSON/export): asset id, description, asset class/account, acquisition date and cost, depreciation method, useful life, period depreciation, accumulated depreciation, disposals. Parse company identity and period.
2. **Extract fields.** Identify: company CUI and name; period and fiscal year; each asset's `AssetID`, account mapping, supplier/owner, acquisition cost (`AcquisitionAndProductionCostBegin/End`), depreciation for the period and life-to-date, and any transfer/disposal transactions. If an asset class or depreciation method is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. CUI → digits only in `TaxRegistrationNumber`. Amounts → dot decimal, 2 decimals. Map asset accounts to the Romanian chart-of-accounts class (`2x`).
4. **Compute.** Closing cost = opening cost + additions − disposals; accumulated depreciation end = beginning + period depreciation − depreciation on disposals; net book value = cost − accumulated depreciation. Recompute every roll-forward.
5. **Emit the AuditFile.** Build per the *Document structure* section using the worked example as the template; set `Header/TaxAccountingBasis` = `A`.
6. **Validate.** Run the *Validation checklist*; pass the file through ANAF DUKIntegrator.

---

## Source → SAF-T Assets field map

| From the source | → Target element / field |
|---|---|
| Company CUI / name | `Header/Company/Registration/TaxRegistrationNumber`, `Name` |
| Period / fiscal year | `Header/StartDate`, `EndDate`, `FiscalYear` |
| Asset id | `MasterFiles/Assets/Asset/AssetID` |
| Asset description | `Asset/Description` |
| Asset GL account | `Asset/AssetAccountID` |
| Supplier / owner | `Asset/SupplierID`, `MasterFiles/Owners/Owner` |
| Acquisition date | `Asset/Valuations/Valuation/AcquisitionDate` |
| Acquisition cost begin/end | `Valuation/AcquisitionAndProductionCostBegin` / `...End` |
| Depreciation method / life | `Valuation/DepreciationMethod`, `LifeNumberOfYears` |
| Period depreciation | `Valuation/DepreciationForPeriod` |
| Accumulated depreciation | `Valuation/AccumulatedDepreciation` |
| Net book value | `Valuation/BookValueEnd` |
| Acquisition / disposal txn | `SourceDocuments/AssetTransactions/AssetTransaction/...` |

Repeat `Asset`, `Valuation` and `AssetTransaction` as the register requires.

---

## Document structure

```
AuditFile  (xmlns urn:StandardAuditFile-Taxation-Financial:RO)
├── Header  (AuditFileVersion, AuditFileCountry RO, FiscalYear, StartDate/EndDate, CurrencyCode RON, TaxAccountingBasis A, Company)
├── MasterFiles
│   ├── Owners
│   │   └── Owner (OwnerID, Name)
│   └── Assets
│       └── Asset (AssetID, Description, AssetAccountID, SupplierID, DateOfAcquisition
│           └── Valuations
│               └── Valuation (AcquisitionAndProductionCostBegin/End, DepreciationMethod,
│                              LifeNumberOfYears, DepreciationForPeriod, AccumulatedDepreciation,
│                              BookValueBegin, BookValueEnd))
└── SourceDocuments
    └── AssetTransactions  (NumberOfAssetTransactions, AssetTransaction 1..n:
                            AssetTransactionID, AssetID, AssetTransactionType,
                            TransactionDate, AssetTransactionValuations)
```

`Header`, `MasterFiles/Assets` and `SourceDocuments/AssetTransactions` are required for D406A.

---

## Code tables

### `AssetTransactionType` (selected)

| Code | Meaning |
|---|---|
| `ACQ` | Acquisition / capitalization (intrare) |
| `DEP` | Depreciation charge |
| `TRA` | Transfer / reclassification |
| `DIS` | Disposal / scrapping (ieșire) |
| `REV` | Revaluation |

### `DepreciationMethod` (selected)

| Code | Meaning |
|---|---|
| `1` | Liniară (straight-line) |
| `2` | Degresivă (declining balance) |
| `3` | Accelerată (accelerated) |

### Asset accounts — Romanian chart-of-accounts class

| Class | Meaning |
|---|---|
| `21` | Imobilizări corporale (tangible fixed assets) |
| `20` | Imobilizări necorporale (intangible assets) |
| `28` | Amortizări privind imobilizările (accumulated depreciation) |

---

## Calculation rules

- **Closing cost** = `AcquisitionAndProductionCostBegin` + acquisitions − disposals = `...End`.
- **Accumulated depreciation end** = beginning accumulated + `DepreciationForPeriod` − depreciation reversed on disposals.
- **Net book value** = `AcquisitionAndProductionCostEnd` − `AccumulatedDepreciation` = `BookValueEnd`.
- **Straight-line period depreciation** = acquisition cost ÷ `LifeNumberOfYears` (pro-rated for partial periods).
- `NumberOfAssetTransactions` = count of `AssetTransaction`. Recompute every roll-forward — flag any mismatch with the source.

---

## Worked example (end-to-end)

### Input — fixed-asset register extract

```
Companie: Exemplu Distributie SRL, CUI 12345678
Perioada: 2026-01-01 .. 2026-12-31, an fiscal 2026, RON
Mijloc fix MF-014: Linie de ambalare, cont 2131
  Data achizitie 2024-07-01, cost 120.000,00
  Metoda liniara, durata 8 ani -> amortizare anuala 15.000,00
  Amortizare cumulata la 01.01.2026 = 22.500,00 (1,5 ani)
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplu Distributie SRL", "cui": "12345678" },
  "period": { "fiscalYear": "2026", "start": "2026-01-01", "end": "2026-12-31", "currency": "RON" },
  "asset": { "id": "MF-014", "desc": "Linie de ambalare", "account": "2131",
    "acqDate": "2024-07-01", "cost": 120000.00, "method": "1", "life": 8,
    "depPeriod": 15000.00, "accumBegin": 22500.00, "accumEnd": 37500.00, "nbvEnd": 82500.00 }
}
```

### Output — SAF-T D406 Assets AuditFile

```xml
<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:StandardAuditFile-Taxation-Financial:RO">
  <Header>
    <AuditFileVersion>2.0</AuditFileVersion>
    <AuditFileCountry>RO</AuditFileCountry>
    <FiscalYear>2026</FiscalYear>
    <StartDate>2026-01-01</StartDate>
    <EndDate>2026-12-31</EndDate>
    <CurrencyCode>RON</CurrencyCode>
    <DateCreated>2026-06-23</DateCreated>
    <TaxAccountingBasis>A</TaxAccountingBasis>
    <Company>
      <Name>Exemplu Distributie SRL</Name>
      <Registration><TaxRegistrationNumber>12345678</TaxRegistrationNumber></Registration>
      <Address><City>Bucuresti</City><Country>RO</Country></Address>
    </Company>
  </Header>
  <MasterFiles>
    <Assets>
      <Asset>
        <AssetID>MF-014</AssetID>
        <Description>Linie de ambalare</Description>
        <AssetAccountID>2131</AssetAccountID>
        <DateOfAcquisition>2024-07-01</DateOfAcquisition>
        <Valuations>
          <Valuation>
            <AcquisitionAndProductionCostBegin>120000.00</AcquisitionAndProductionCostBegin>
            <AcquisitionAndProductionCostEnd>120000.00</AcquisitionAndProductionCostEnd>
            <DepreciationMethod>1</DepreciationMethod>
            <LifeNumberOfYears>8</LifeNumberOfYears>
            <DepreciationForPeriod>15000.00</DepreciationForPeriod>
            <AccumulatedDepreciation>37500.00</AccumulatedDepreciation>
            <BookValueBegin>97500.00</BookValueBegin>
            <BookValueEnd>82500.00</BookValueEnd>
          </Valuation>
        </Valuations>
      </Asset>
    </Assets>
  </MasterFiles>
  <SourceDocuments>
    <AssetTransactions>
      <NumberOfAssetTransactions>1</NumberOfAssetTransactions>
      <AssetTransaction>
        <AssetTransactionID>DEP-2026-MF014</AssetTransactionID>
        <AssetID>MF-014</AssetID>
        <AssetTransactionType>DEP</AssetTransactionType>
        <TransactionDate>2026-12-31</TransactionDate>
        <AssetTransactionValuations>
          <AssetTransactionValuation>
            <AcquisitionAndProductionCost>0.00</AcquisitionAndProductionCost>
            <DepreciationForPeriod>15000.00</DepreciationForPeriod>
          </AssetTransactionValuation>
        </AssetTransactionValuations>
      </AssetTransaction>
    </AssetTransactions>
  </SourceDocuments>
</AuditFile>
```

Normalisations shown: CUI kept digits-only (`12345678`); amounts `120.000,00` → `120000.00`; straight-line period depreciation `120000 ÷ 8 = 15000.00`; accumulated end `22500.00 + 15000.00 = 37500.00`; book value end `120000.00 − 37500.00 = 82500.00` (begin `97500.00`); `NumberOfAssetTransactions = 1`. Loaded into ANAF DUKIntegrator for the D406A submission.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing (no invented asset class or depreciation method)
- [ ] `Header` complete: version, country `RO`, period, `CurrencyCode` `RON`, `TaxAccountingBasis` `A`, company CUI digits-only
- [ ] Each asset has account, acquisition date/cost, method, life, period and accumulated depreciation
- [ ] Closing cost, accumulated depreciation and `BookValueEnd` recomputed (cost − accumulated)
- [ ] `AssetTransactions` present with `NumberOfAssetTransactions` = count; transaction types valid
- [ ] Amounts dot-decimal 2dp; dates `YYYY-MM-DD`; recomputed values match the source or flagged
- [ ] File passes ANAF DUKIntegrator validation as the D406 Assets (D406A) subset

---

*Last updated: 2026-06-23 — verify the active ANAF SAF-T schema version, the Assets element names/codes and DUKIntegrator validator before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the SAF-T D406 Stocks (D406T) On-Demand XML

**Type:** Skill  
**Region:** romania  
**Skill ID:** `eaec00aa-cc2f-4bab-be8a-ffea4c5f9df6`

Convert warehouse/inventory movement data into the Romanian SAF-T D406 Stocks (D406T) AuditFile XML for ANAF — Products MasterFiles and MovementOfGoods with receipts/issues/transfers, quantities, unit prices and control totals; the on-request stocks module validated by DUKIntegrator, with a worked example


**Full skill instructions — Build the SAF-T D406 Stocks (D406T) On-Demand XML:**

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
Companie: Exemplu Distributie SRL, CUI 12345678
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
  "company": { "name": "Exemplu Distributie SRL", "cui": "12345678" },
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
      <Registration><TaxRegistrationNumber>12345678</TaxRegistrationNumber></Registration>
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

*Last updated: 2026-06-23 — verify the active ANAF SAF-T schema version, the MovementOfGoods element names/codes and the on-demand response deadline before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the SAF-T D406 Informative Declaration XML

**Type:** Skill  
**Region:** romania  
**Skill ID:** `7f089117-50c7-4709-a79a-36d1e73b1b5b`

Convert accounting, ledger and invoice data into the Romanian SAF-T (D406) informative declaration XML for ANAF — OECD-based Header, MasterFiles (accounts, customers, suppliers, TaxTable, products), GeneralLedgerEntries and SourceDocuments, with monthly/quarterly cadence and nomenclature codes


**Full skill instructions — Build the SAF-T D406 Informative Declaration XML:**

# Build Accounting Data into the SAF-T D406 Declaration XML

## Skill: Convert ledger and invoice data into the Romanian SAF-T D406 XML

**Region:** Romania (România)
**Category:** Tax reporting — SAF-T D406 (Declarația informativă D406, ANAF)
**Does:** Takes accounting/ledger/master and invoice data and produces the **OECD SAF-T**–based **D406** XML (`AuditFile`) — Header, MasterFiles, GeneralLedgerEntries, and SourceDocuments — submitted electronically to ANAF.
**Schema version:** ANAF SAF-T `Romania_SAFT_Financiar` (OECD SAF-T 2.0 derived) — D406 PDF wrapper validated by ANAF DUKIntegrator

> This XML is the **D406 informative declaration** that taxpayers submit to ANAF; large taxpayers file monthly (or quarterly if on quarterly VAT), medium taxpayers from Jan 2023, small taxpayers from Jan 2025. The full `AuditFile` (D406) is filed monthly/quarterly; `D406T` (stocks) and `D406A` (assets) are on request/year-end. Validate with the ANAF DUKIntegrator (J/A soft) before submission. The AI produces the XML; the user validates and files.

---

## When this applies

- A Romanian taxpayer (large / medium / small per ANAF phase-in) reporting general-ledger movements and source documents for a period.
- The output is one `AuditFile` covering Header + MasterFiles + GeneralLedgerEntries + SourceDocuments for the period.
- Excluded here: the stocks-only (`D406T`) and assets-only (`D406A`) on-demand variants — those reuse the same MasterFiles but a different SourceDocuments subset.

---

## Conversion procedure

1. **Read the source.** Accept trial balance + journal CSV/JSON, an accounting-system SAF-T export, or pasted ledger and invoice data. Parse company identity, chart of accounts, customers, suppliers, tax codes, journal lines, and sales/purchase invoices.
2. **Extract fields.** Identify: company CUI (`TaxRegistrationNumber`), name, address; period (start/end, fiscal year); GL accounts (number, description, opening/closing); customers and suppliers (id, CUI, balances); tax table (rates, codes); products; every GL journal transaction and line; sales and purchase invoices with line-level VAT. If a mandatory nomenclature code or CUI is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. CUI → digits only (no `RO` prefix in `TaxRegistrationNumber`; `RO` allowed in VAT fields). Amounts → dot decimal, 2 decimals. Map account types and tax codes to ANAF nomenclatures.
4. **Compute.** Recompute per-account debit/credit totals, `NumberOfEntries`, `TotalDebit`/`TotalCredit` control totals in GeneralLedgerEntries, and invoice VAT per line and document. Closing balance = opening + debits − credits.
5. **Emit the AuditFile.** Build per the *Document structure* section using the worked example as the template; set `Header/AuditFileVersion` and `TaxAccountingBasis`.
6. **Validate.** Run the *Validation checklist*; pass the file through the ANAF DUKIntegrator validator.

---

## Source → SAF-T field map

| From the source | → Target element / field |
|---|---|
| File version (fixed) | `Header/AuditFileVersion` |
| Country | `Header/AuditFileCountry` (`RO`) |
| Fiscal year | `Header/FiscalYear` |
| Period start / end | `Header/StartDate`, `Header/EndDate` |
| Currency | `Header/CurrencyCode` (`RON`) |
| Accounting basis | `Header/TaxAccountingBasis` (`A`/`P`/`BANK`…) |
| Company name | `Header/Company/Name` |
| Company CUI | `Header/Company/Registration/TaxRegistrationNumber` |
| Company address | `Header/Company/Address/...` |
| GL account number | `MasterFiles/GeneralLedgerAccounts/Account/AccountID` |
| GL account description | `Account/AccountDescription` |
| Account opening/closing | `Account/OpeningDebitBalance` / `ClosingDebitBalance` … |
| Customer id + name | `MasterFiles/Customers/Customer/CustomerID`, `CompanyName` |
| Customer CUI | `Customer/CustomerTaxID` |
| Supplier id + name | `MasterFiles/Suppliers/Supplier/SupplierID`, `CompanyName` |
| Tax rate + code | `MasterFiles/TaxTable/TaxTableEntry/TaxCodeDetails/TaxCode`, `TaxPercentage` |
| Product code + description | `MasterFiles/Products/Product/ProductCode`, `Description` |
| Journal id / batch | `GeneralLedgerEntries/Journal/JournalID` |
| Transaction id + date | `Journal/Transaction/TransactionID`, `TransactionDate` |
| GL posting line | `Transaction/Lines/DebitLine` / `CreditLine` (`AccountID`, `Amount`) |
| Control totals | `GeneralLedgerEntries/NumberOfEntries`, `TotalDebit`, `TotalCredit` |
| Sales invoice no + date | `SourceDocuments/SalesInvoices/Invoice/InvoiceNo`, `InvoiceDate` |
| Sales invoice customer | `Invoice/CustomerInfo/CustomerID` |
| Sales line + VAT | `Invoice/Line/...`, `Line/Tax/TaxPercentage`, `TaxAmount` |
| Purchase invoice | `SourceDocuments/PurchaseInvoices/Invoice/...` |
| Payments | `SourceDocuments/Payments/Payment/...` |

Repeat `Account`, `Customer`, `Supplier`, `Transaction`, and `Invoice` as many times as the data requires.

---

## Document structure

```
AuditFile  (xmlns urn:StandardAuditFile-Taxation-Financial:RO)
├── Header
│   ├── AuditFileVersion / AuditFileCountry (RO)
│   ├── FiscalYear / StartDate / EndDate
│   ├── CurrencyCode (RON) / DateCreated
│   ├── TaxAccountingBasis (A / P / BANK / INSURANCE …)
│   └── Company  (Name, Registration/TaxRegistrationNumber, Address, Contact)
├── MasterFiles
│   ├── GeneralLedgerAccounts
│   │   └── Account (AccountID, AccountDescription, GrouppingCategory, Opening/Closing balances)
│   ├── Customers
│   │   └── Customer (CustomerID, CompanyName, CustomerTaxID, Address, balances)
│   ├── Suppliers
│   │   └── Supplier (SupplierID, CompanyName, SupplierTaxID, …)
│   ├── TaxTable
│   │   └── TaxTableEntry (TaxType, Description, TaxCodeDetails: TaxCode, TaxPercentage, Country)
│   ├── UOMTable / AnalysisTypeTable / MovementTypeTable / Products / Owners   (as applicable)
├── GeneralLedgerEntries
│   ├── NumberOfEntries / TotalDebit / TotalCredit          (control totals)
│   └── Journal  (1..n)
│       └── Transaction (TransactionID, Period, TransactionDate, ...)
│           └── Lines
│               ├── DebitLine  (RecordID, AccountID, DebitAmount/Amount)
│               └── CreditLine (RecordID, AccountID, CreditAmount/Amount)
└── SourceDocuments
    ├── SalesInvoices   (NumberOfEntries, TotalDebit/Credit, Invoice 1..n)
    ├── PurchaseInvoices
    ├── Payments
    ├── MovementOfGoods        (D406T / on request)
    └── AssetTransactions      (D406A / on request)
```

`Header` and `MasterFiles` are mandatory. For the monthly/quarterly D406, `GeneralLedgerEntries`, `SalesInvoices`, `PurchaseInvoices`, and `Payments` are required; `MovementOfGoods` and `AssetTransactions` appear only in the stocks/assets variants.

---

## Code tables

### `Header/TaxAccountingBasis`

| Code | Meaning |
|---|---|
| `A` | Accounting (contabilitate financiară — standard) |
| `P` | Invoicing |
| `BANK` | Banking institution |
| `INSURANCE` | Insurance undertaking |

### `Account/GrouppingCategory` (Romanian chart of accounts class, by leading digit)

| Class | Romanian account class |
|---|---|
| `1` | Conturi de capitaluri (equity) |
| `2` | Conturi de imobilizări (fixed assets) |
| `3` | Conturi de stocuri (inventory) |
| `4` | Conturi de terți (third parties — receivables/payables) |
| `5` | Conturi de trezorerie (treasury/cash) |
| `6` | Conturi de cheltuieli (expenses) |
| `7` | Conturi de venituri (income) |

### TVA tax codes `TaxTable/.../TaxCode` (ANAF nomenclature, selected)

| TaxCode | TaxPercentage | Meaning |
|---|---|---|
| `1` | `19` | Cota standard (standard 19%) |
| `2` | `9` | Cota redusă 9% (food, medicine) |
| `3` | `5` | Cota redusă 5% (books, housing) |
| `4` | `0` | Scutit cu drept de deducere (zero-rated/exempt with credit) |
| `5` | `0` | Scutit fără drept de deducere (exempt without credit) |
| `6` | `0` | Taxare inversă (reverse charge) |
| `7` | `0` | Neimpozabil / în afara sferei TVA |

### `MovementType` (MovementOfGoods, D406T — selected)

| Code | Meaning |
|---|---|
| `RECEIPT` | Goods received (intrare) |
| `ISSUE` | Goods issued (ieșire) |
| `TRANSFER` | Internal transfer |

---

## Calculation rules

- **Account closing debit balance** = `OpeningDebitBalance` + Σ debits − Σ credits (use `ClosingCreditBalance` when the net is a credit).
- **Transaction balance**: Σ `DebitLine/DebitAmount` = Σ `CreditLine/CreditAmount` for each `Transaction` (double-entry).
- **GeneralLedgerEntries control totals**: `NumberOfEntries` = count of `Transaction`; `TotalDebit` = Σ all debit lines; `TotalCredit` = Σ all credit lines; `TotalDebit` must equal `TotalCredit`.
- **Invoice line VAT**: `Line/Tax/TaxAmount` = line net × `TaxPercentage` ÷ 100, rounded to 2 decimals.
- **Invoice DocumentTotals**: `NetTotal` = Σ line nets; `TaxPayable` = Σ line VAT; `GrossTotal` = `NetTotal` + `TaxPayable`.
- **SalesInvoices/PurchaseInvoices control totals**: `NumberOfEntries`, `TotalDebit`/`TotalCredit` reconcile to the contained invoices.
- Amounts dot decimal, 2 decimals; recompute every balance and total — flag any mismatch.

---

## Worked example (end-to-end)

### Input — pasted month-end data

```
Companie: Exemplu Distributie SRL, CUI 12345678
Perioada: 2026-05-01 .. 2026-05-31, an fiscal 2026, moneda RON
Plan de conturi:
  4111 Clienti, sold initial debitor 0,00
  707  Venituri din vanzarea marfurilor, sold initial 0,00
  4427 TVA colectata, sold initial 0,00
Client: C001 Client Beta SRL, CUI 87654321
Jurnal vanzari, tranzactia T-2026-05-001, data 2026-05-15:
  Factura FE-2026-0007 catre Client Beta SRL
  Linia: marfuri, net 1.000,00, TVA 19% = 190,00, total 1.190,00
  Inregistrare: 4111 D 1.190,00 ; 707 C 1.000,00 ; 4427 C 190,00
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplu Distributie SRL", "cui": "12345678" },
  "period": { "fiscalYear": "2026", "start": "2026-05-01", "end": "2026-05-31", "currency": "RON" },
  "accounts": [
    { "id": "4111", "desc": "Clienti", "class": "4", "opening": 0.00 },
    { "id": "707",  "desc": "Venituri din vanzarea marfurilor", "class": "7", "opening": 0.00 },
    { "id": "4427", "desc": "TVA colectata", "class": "4", "opening": 0.00 }
  ],
  "customers": [ { "id": "C001", "name": "Client Beta SRL", "cui": "87654321" } ],
  "transaction": { "id": "T-2026-05-001", "date": "2026-05-15",
    "lines": [ { "type": "D", "account": "4111", "amount": 1190.00 },
               { "type": "C", "account": "707",  "amount": 1000.00 },
               { "type": "C", "account": "4427", "amount": 190.00 } ] },
  "salesInvoice": { "no": "FE-2026-0007", "date": "2026-05-15", "customer": "C001",
    "net": 1000.00, "taxCode": "1", "taxPct": 19, "vat": 190.00, "gross": 1190.00 },
  "control": { "entries": 1, "totalDebit": 1190.00, "totalCredit": 1190.00 }
}
```

### Output — SAF-T D406 AuditFile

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
    <DateCreated>2026-06-13</DateCreated>
    <TaxAccountingBasis>A</TaxAccountingBasis>
    <Company>
      <Name>Exemplu Distributie SRL</Name>
      <Registration>
        <TaxRegistrationNumber>12345678</TaxRegistrationNumber>
      </Registration>
      <Address>
        <City>Bucuresti</City>
        <Region>RO-B</Region>
        <Country>RO</Country>
      </Address>
    </Company>
  </Header>
  <MasterFiles>
    <GeneralLedgerAccounts>
      <Account>
        <AccountID>4111</AccountID>
        <AccountDescription>Clienti</AccountDescription>
        <GrouppingCategory>4</GrouppingCategory>
        <OpeningDebitBalance>0.00</OpeningDebitBalance>
        <ClosingDebitBalance>1190.00</ClosingDebitBalance>
      </Account>
      <Account>
        <AccountID>707</AccountID>
        <AccountDescription>Venituri din vanzarea marfurilor</AccountDescription>
        <GrouppingCategory>7</GrouppingCategory>
        <OpeningCreditBalance>0.00</OpeningCreditBalance>
        <ClosingCreditBalance>1000.00</ClosingCreditBalance>
      </Account>
      <Account>
        <AccountID>4427</AccountID>
        <AccountDescription>TVA colectata</AccountDescription>
        <GrouppingCategory>4</GrouppingCategory>
        <OpeningCreditBalance>0.00</OpeningCreditBalance>
        <ClosingCreditBalance>190.00</ClosingCreditBalance>
      </Account>
    </GeneralLedgerAccounts>
    <Customers>
      <Customer>
        <CustomerID>C001</CustomerID>
        <CompanyName>Client Beta SRL</CompanyName>
        <CustomerTaxID>87654321</CustomerTaxID>
      </Customer>
    </Customers>
    <TaxTable>
      <TaxTableEntry>
        <TaxType>TVA</TaxType>
        <Description>Taxa pe valoarea adaugata</Description>
        <TaxCodeDetails>
          <TaxCode>1</TaxCode>
          <Description>Cota standard</Description>
          <TaxPercentage>19.00</TaxPercentage>
          <Country>RO</Country>
        </TaxCodeDetails>
      </TaxTableEntry>
    </TaxTable>
  </MasterFiles>
  <GeneralLedgerEntries>
    <NumberOfEntries>1</NumberOfEntries>
    <TotalDebit>1190.00</TotalDebit>
    <TotalCredit>1190.00</TotalCredit>
    <Journal>
      <JournalID>VANZARI</JournalID>
      <Description>Jurnal vanzari</Description>
      <Type>SA</Type>
      <Transaction>
        <TransactionID>T-2026-05-001</TransactionID>
        <Period>5</Period>
        <TransactionDate>2026-05-15</TransactionDate>
        <Description>Factura FE-2026-0007</Description>
        <Lines>
          <DebitLine>
            <RecordID>1</RecordID>
            <AccountID>4111</AccountID>
            <DebitAmount>1190.00</DebitAmount>
          </DebitLine>
          <CreditLine>
            <RecordID>2</RecordID>
            <AccountID>707</AccountID>
            <CreditAmount>1000.00</CreditAmount>
          </CreditLine>
          <CreditLine>
            <RecordID>3</RecordID>
            <AccountID>4427</AccountID>
            <CreditAmount>190.00</CreditAmount>
          </CreditLine>
        </Lines>
      </Transaction>
    </Journal>
  </GeneralLedgerEntries>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>1</NumberOfEntries>
      <TotalDebit>0.00</TotalDebit>
      <TotalCredit>1190.00</TotalCredit>
      <Invoice>
        <InvoiceNo>FE-2026-0007</InvoiceNo>
        <CustomerInfo>
          <CustomerID>C001</CustomerID>
        </CustomerInfo>
        <InvoiceDate>2026-05-15</InvoiceDate>
        <InvoiceType>FT</InvoiceType>
        <Line>
          <LineNumber>1</LineNumber>
          <Description>Marfuri</Description>
          <Quantity>1</Quantity>
          <CreditAmount>1000.00</CreditAmount>
          <Tax>
            <TaxType>TVA</TaxType>
            <TaxCode>1</TaxCode>
            <TaxPercentage>19.00</TaxPercentage>
            <TaxAmount>190.00</TaxAmount>
          </Tax>
        </Line>
        <DocumentTotals>
          <TaxPayable>190.00</TaxPayable>
          <NetTotal>1000.00</NetTotal>
          <GrossTotal>1190.00</GrossTotal>
        </DocumentTotals>
      </Invoice>
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>
```

Normalisations shown: CUI `RO12345678` → `12345678` in `TaxRegistrationNumber`; dates kept `YYYY-MM-DD`; amounts `1.000,00` → `1000.00`; tax code mapped `19%` → `TaxCode 1`; closing balances recomputed (`4111` debit `0 + 1190.00 = 1190.00`); transaction balanced (debit `1190.00` = credit `1000.00 + 190.00`); control totals `NumberOfEntries 1`, `TotalDebit = TotalCredit = 1190.00`. This `AuditFile` is loaded into ANAF DUKIntegrator, which wraps it as the D406 PDF for submission.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented CUI or nomenclature codes)
- [ ] `Header` complete: version, `AuditFileCountry` = `RO`, period dates, `CurrencyCode` = `RON`, `TaxAccountingBasis`
- [ ] Company `TaxRegistrationNumber` is digits only (no `RO` prefix)
- [ ] MasterFiles present: GeneralLedgerAccounts, Customers/Suppliers, TaxTable (with valid TaxCode + TaxPercentage)
- [ ] Each `Transaction` balances (Σ debit = Σ credit); account closing balances recomputed
- [ ] GeneralLedgerEntries control totals: `NumberOfEntries`, `TotalDebit` = `TotalCredit`
- [ ] Sales/Purchase invoice line VAT = net × percentage ÷ 100; `GrossTotal` = `NetTotal` + `TaxPayable`
- [ ] SourceDocuments control totals reconcile to contained invoices
- [ ] Amounts dot-decimal 2dp; dates `YYYY-MM-DD`; recomputed values match the source or flagged
- [ ] File passes ANAF DUKIntegrator validation and matches the filing cadence (monthly/quarterly) for the taxpayer category

---

*Last updated: 2026-06-13 — verify the active ANAF SAF-T schema version, nomenclature code lists, taxpayer phase-in dates, and DUKIntegrator validator before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Audit & Assurance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
