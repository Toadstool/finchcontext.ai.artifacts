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
