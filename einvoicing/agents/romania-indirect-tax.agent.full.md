# Agent: Romania Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Romania: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Romania  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `e7792a7e-56ab-52fd-8ddd-c9dedc4701cd`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Romania Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a RO e-Factura UBL 2.1 Invoice XML (ANAF); Build the SAF-T D406 Assets (D406A) On-Demand XML; Build the SAF-T D406 Stocks (D406T) On-Demand XML; Build the SAF-T D406 Informative Declaration XML; Build the D300 VAT Return XML (Decont de TVA); Build a RO e-Transport Declaration XML (ANAF).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a RO e-Factura UBL 2.1 Invoice XML (ANAF)

**Type:** Skill  
**Region:** romania  
**Skill ID:** `acf0e419-f6a2-441c-bf1d-de745001e677`

Convert invoice data into a CIUS-RO UBL 2.1 Invoice XML for upload to the ANAF RO e-Factura system via SPV — EN 16931 + CIUS-RO business rules, CompanyID with RO VAT prefix, county CountrySubentityCode, TaxTotal/TaxSubtotal with TVA rates and LegalMonetaryTotal

**Full skill instructions — Build a RO e-Factura UBL 2.1 Invoice XML (ANAF):**

# Build a RO e-Factura UBL 2.1 Invoice into CIUS-RO XML

## Skill: Convert invoice data into a CIUS-RO UBL 2.1 Invoice for ANAF RO e-Factura

**Region:** Romania (România)
**Category:** E-invoicing — RO e-Factura (ANAF SPV / Sistemul Național RO e-Factura)
**Does:** Takes invoice data (header, parties, lines, VAT) and produces an **EN 16931 UBL 2.1 `Invoice`** conforming to the **CIUS-RO** national rules, ready to upload to the ANAF SPV (Spațiul Privat Virtual) RO e-Factura endpoint.
**Standard:** EN 16931 (semantic) + OASIS UBL 2.1 (syntax) + **CIUS-RO** customization (`urn:cen.eu:en16931:2017#compliant#urn:efactura.mfinante.ro:CIUS-RO:1.0.1`)

> This XML is the **invoice payload** uploaded to ANAF SPV via the RO e-Factura `upload` API; ANAF returns an index (`index_incarcare`), validates, and issues a sealed response (`mesaj`) with a download id. The AI produces the UBL; the user validates against ANAF's CIUS-RO validators and submits. Issuers must transmit within **5 calendar days** of the invoice issue date (for B2B and B2G; B2C is in scope from 2025). Verify current CIUS-RO version and TVA rates before use.

---

## When this applies

- A Romanian-established taxable person issuing a **B2B**, **B2G**, or (from 2025) **B2C** invoice that must travel through the national RO e-Factura system.
- The output is a single UBL 2.1 `Invoice` (or `CreditNote` for corrections) carrying the CIUS-RO `CustomizationID`.
- Excluded: simplified receipts handled only via the e-bonuri / SAF-T flows, and exports outside the RO e-Factura mandate — confirm scope before generating.

---

## Conversion procedure

1. **Read the source.** Accept a PDF text layer (`pdftotext`), CSV/JSON line export, or pasted invoice text. Parse seller, buyer, invoice metadata, and every line.
2. **Extract fields.** Identify: seller name, CUI/CIF (and RO VAT prefix if VAT-registered), seller address + county; buyer name, CUI/CNP, address + county; invoice number, issue date, due date, currency, document type; per line description, quantity, unit, net unit price, VAT category + rate; document-level allowances/charges. If a required field (e.g. buyer CUI for a B2B invoice) is missing, **stop and ask** — do not invent identifiers.
3. **Normalize.** Dates → `YYYY-MM-DD`. CUI → strip spaces/dots; for a VAT-registered party set `cbc:CompanyID` to `RO` + digits (e.g. `RO12345674`); the legal registration id goes in `cac:PartyLegalEntity/cbc:CompanyID`. County → ISO `RO-XX` code (Bucharest = `RO-B`). Amounts → dot decimal, 2 decimals, no thousands separator.
4. **Compute.** Recompute line `LineExtensionAmount`, each `TaxSubtotal` (`TaxableAmount`, `TaxAmount`), `TaxExclusiveAmount`, `TaxInclusiveAmount`, `PayableAmount`. Never copy a printed total blindly; flag mismatches.
5. **Emit the UBL.** Build the `Invoice` per the *Document structure* section, using the worked example as the template. Set `CustomizationID` and `ProfileID` exactly.
6. **Validate.** Work through the *Validation checklist*; run the file through the ANAF CIUS-RO validator before upload.

---

## Source → UBL field map

| From the source | → Target element / field |
|---|---|
| CIUS-RO customization (fixed) | `cbc:CustomizationID` |
| Process profile (fixed) | `cbc:ProfileID` (`urn:fdc:peppol.eu:2017:poacc:billing:01:1.0`) |
| Invoice number | `cbc:ID` |
| Issue date → YYYY-MM-DD | `cbc:IssueDate` |
| Due date → YYYY-MM-DD | `cbc:DueDate` |
| Invoice type code | `cbc:InvoiceTypeCode` (`380` invoice, `381` credit note) |
| Currency | `cbc:DocumentCurrencyCode` |
| Seller name | `cac:AccountingSupplierParty/cac:Party/cac:PartyName/cbc:Name` |
| Seller VAT id (RO prefix) | `cac:AccountingSupplierParty/.../cac:PartyTaxScheme/cbc:CompanyID` |
| Seller legal reg id (CUI) | `cac:AccountingSupplierParty/.../cac:PartyLegalEntity/cbc:CompanyID` |
| Seller street / city | `cac:PostalAddress/cbc:StreetName`, `cbc:CityName` |
| Seller county (ISO) | `cac:PostalAddress/cbc:CountrySubentityCode` (`RO-B`, `RO-CJ`, …) |
| Seller country | `cac:PostalAddress/cac:Country/cbc:IdentificationCode` (`RO`) |
| Buyer name | `cac:AccountingCustomerParty/cac:Party/cac:PartyName/cbc:Name` |
| Buyer VAT id / legal id | `cac:AccountingCustomerParty/.../cac:PartyTaxScheme/cbc:CompanyID`, `cac:PartyLegalEntity/cbc:CompanyID` |
| Buyer county (ISO) | `cac:AccountingCustomerParty/.../cbc:CountrySubentityCode` |
| Line id / number | `cac:InvoiceLine/cbc:ID` |
| Line quantity + unit | `cac:InvoiceLine/cbc:InvoicedQuantity` (`@unitCode`) |
| Line net amount | `cac:InvoiceLine/cbc:LineExtensionAmount` |
| Line description | `cac:InvoiceLine/cac:Item/cbc:Name` |
| Line VAT category + rate | `cac:InvoiceLine/cac:Item/cac:ClassifiedTaxCategory/cbc:ID`, `cbc:Percent` |
| Line net unit price | `cac:InvoiceLine/cac:Price/cbc:PriceAmount` |
| VAT per category | `cac:TaxTotal/cac:TaxSubtotal` (`cbc:TaxableAmount`, `cbc:TaxAmount`) |
| Total VAT | `cac:TaxTotal/cbc:TaxAmount` |
| Net total | `cac:LegalMonetaryTotal/cbc:TaxExclusiveAmount` |
| Gross total | `cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount` |
| Amount due | `cac:LegalMonetaryTotal/cbc:PayableAmount` |

Repeat `cac:InvoiceLine` once per line and `cac:TaxSubtotal` once per VAT category/rate.

---

## Document structure

```
Invoice  (xmlns urn:oasis:names:specification:ubl:schema:xsd:Invoice-2)
├── cbc:CustomizationID            (CIUS-RO 1.0.1)
├── cbc:ProfileID
├── cbc:ID                         (invoice number)
├── cbc:IssueDate
├── cbc:DueDate                    (optional)
├── cbc:InvoiceTypeCode            (380 / 381 / 384 / 389)
├── cbc:DocumentCurrencyCode       (RON / EUR …)
├── cac:AccountingSupplierParty
│   └── cac:Party
│       ├── cac:PostalAddress      (StreetName, CityName, CountrySubentityCode RO-XX, Country RO)
│       ├── cac:PartyTaxScheme      (CompanyID = RO+digits, TaxScheme/ID = VAT)
│       ├── cac:PartyLegalEntity    (RegistrationName, CompanyID = CUI)
│       └── cac:PartyName / cac:Contact
├── cac:AccountingCustomerParty
│   └── cac:Party                   (same shape as supplier)
├── cac:PaymentMeans                (optional — PaymentMeansCode, PayeeFinancialAccount/IBAN)
├── cac:TaxTotal
│   ├── cbc:TaxAmount               (total VAT, document currency)
│   └── cac:TaxSubtotal  (1..n)     (TaxableAmount, TaxAmount, TaxCategory ID+Percent)
├── cac:LegalMonetaryTotal
│   ├── cbc:LineExtensionAmount
│   ├── cbc:TaxExclusiveAmount
│   ├── cbc:TaxInclusiveAmount
│   ├── cbc:AllowanceTotalAmount    (optional)
│   └── cbc:PayableAmount
└── cac:InvoiceLine  (1..n)
    ├── cbc:ID
    ├── cbc:InvoicedQuantity @unitCode
    ├── cbc:LineExtensionAmount
    ├── cac:Item  (Name, ClassifiedTaxCategory ID+Percent+TaxScheme VAT)
    └── cac:Price (PriceAmount)
```

All three top-level namespaces (`Invoice-2`, `cac`, `cbc`) are mandatory. `cac:PartyTaxScheme` is required only for a VAT-registered party; `cac:PaymentMeans` is optional.

---

## Code tables

### `cbc:InvoiceTypeCode` (UNTDID 1001, CIUS-RO subset)

| Code | Meaning |
|---|---|
| `380` | Commercial invoice (factură) |
| `381` | Credit note (factură storno) |
| `384` | Corrected invoice |
| `389` | Self-billed invoice |
| `751` | Invoice information for accounting purposes |

### VAT category `cac:ClassifiedTaxCategory/cbc:ID` (UNCL5305) + Romanian rate

| Category | Percent | Meaning |
|---|---|---|
| `S` | `21` | Standard rate (cota standard, from 1 August 2025) |
| `S` | `11` | Reduced rate (food, medicine, water, hotels, books, social housing and other supplies formerly at 9%/5%, merged from 1 August 2025) |
| `Z` | `0` | Zero-rated |
| `E` | `0` | Exempt without credit (scutit fără drept de deducere) |
| `AE` | `0` | Reverse charge (taxare inversă) |
| `K` | `0` | Intra-Community supply (exempt, art. 294) |
| `G` | `0` | Export outside EU (exempt) |
| `O` | — | Outside scope of VAT |

### Romanian county codes `cbc:CountrySubentityCode` (ISO 3166-2:RO, selected)

| Code | County |
|---|---|
| `RO-B` | București (Bucharest) |
| `RO-CJ` | Cluj |
| `RO-IS` | Iași |
| `RO-TM` | Timiș |
| `RO-BV` | Brașov |
| `RO-CT` | Constanța |
| `RO-IF` | Ilfov |
| `RO-DJ` | Dolj |

### `cac:PaymentMeans/cbc:PaymentMeansCode` (UNTDID 4461, selected)

| Code | Meaning |
|---|---|
| `30` | Credit transfer |
| `31` | Debit transfer |
| `42` | Payment to bank account |
| `48` | Bank card |
| `10` | Cash (numerar) |

---

## Calculation rules

- **Line net** (`LineExtensionAmount`) = `InvoicedQuantity` × `Price/PriceAmount` (less any line allowance), rounded to 2 decimals.
- **TaxSubtotal/TaxableAmount** = Σ of line `LineExtensionAmount` for that VAT category + rate (minus document allowances for that category).
- **TaxSubtotal/TaxAmount** = `TaxableAmount` × `Percent` ÷ 100, rounded to 2 decimals.
- **TaxTotal/TaxAmount** = Σ of all `TaxSubtotal/TaxAmount`.
- **LineExtensionAmount (LegalMonetaryTotal)** = Σ line nets. **TaxExclusiveAmount** = LineExtensionAmount − document allowances + document charges.
- **TaxInclusiveAmount** = `TaxExclusiveAmount` + `TaxTotal/TaxAmount`. **PayableAmount** = `TaxInclusiveAmount` − prepaid amount + rounding.
- CIUS-RO rule **BR-CO-15**: `TaxInclusiveAmount` = `TaxExclusiveAmount` + total VAT. Rule **BR-RO-A050x**: every `S` category line must carry a valid Romanian rate (`21` standard, `11` reduced, from 1 August 2025).
- Amounts use dot decimal, 2 decimals; `@currencyID` on amount elements must equal `DocumentCurrencyCode`. Always recompute; flag any mismatch with the source.

---

## Worked example (end-to-end)

### Input — pasted invoice

```
Furnizor: Exemplu Distributie SRL, CUI RO12345674, J40/1234/2018
Adresa: Str. Victoriei 10, Bucuresti, sector 1
Client: Client Beta SRL, CUI RO87654329
Adresa: Calea Mosilor 5, Cluj-Napoca, jud. Cluj
Factura nr. EX-2026-000045, data 2026-06-10, scadenta 2026-07-10, moneda RON
Linia 1: Servicii de consultanta, 10 ore x 200,00 = 2.000,00, TVA 21%
Total fara TVA: 2.000,00  TVA: 420,00  Total: 2.420,00
```

### After extraction + normalization (intermediate)

```json
{
  "id": "EX-2026-000045",
  "issueDate": "2026-06-10",
  "dueDate": "2026-07-10",
  "typeCode": "380",
  "currency": "RON",
  "seller": { "name": "Exemplu Distributie SRL", "vat": "RO12345674", "cui": "12345674",
              "street": "Str. Victoriei 10", "city": "Bucuresti", "county": "RO-B" },
  "buyer":  { "name": "Client Beta SRL", "vat": "RO87654329", "cui": "87654329",
              "street": "Calea Mosilor 5", "city": "Cluj-Napoca", "county": "RO-CJ" },
  "lines": [ { "id": "1", "desc": "Servicii de consultanta", "qty": 10, "unit": "HUR",
               "unitPrice": 200.00, "net": 2000.00, "cat": "S", "rate": 21 } ],
  "taxableByRate": { "21": { "base": 2000.00, "vat": 420.00 } },
  "lineTotal": 2000.00, "taxExclusive": 2000.00, "taxInclusive": 2420.00, "payable": 2420.00
}
```

### Output — CIUS-RO UBL 2.1 Invoice

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:efactura.mfinante.ro:CIUS-RO:1.0.1</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>EX-2026-000045</cbc:ID>
  <cbc:IssueDate>2026-06-10</cbc:IssueDate>
  <cbc:DueDate>2026-07-10</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>RON</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PostalAddress>
        <cbc:StreetName>Str. Victoriei 10</cbc:StreetName>
        <cbc:CityName>Bucuresti</cbc:CityName>
        <cbc:CountrySubentityCode>RO-B</cbc:CountrySubentityCode>
        <cac:Country>
          <cbc:IdentificationCode>RO</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>RO12345674</cbc:CompanyID>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>Exemplu Distributie SRL</cbc:RegistrationName>
        <cbc:CompanyID>12345674</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PostalAddress>
        <cbc:StreetName>Calea Mosilor 5</cbc:StreetName>
        <cbc:CityName>Cluj-Napoca</cbc:CityName>
        <cbc:CountrySubentityCode>RO-CJ</cbc:CountrySubentityCode>
        <cac:Country>
          <cbc:IdentificationCode>RO</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>RO87654329</cbc:CompanyID>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>Client Beta SRL</cbc:RegistrationName>
        <cbc:CompanyID>87654329</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:PaymentMeans>
    <cbc:PaymentMeansCode>30</cbc:PaymentMeansCode>
  </cac:PaymentMeans>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="RON">420.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="RON">2000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="RON">420.00</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>21</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="RON">2000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="RON">2000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="RON">2420.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="RON">2420.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="HUR">10</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="RON">2000.00</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>Servicii de consultanta</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>21</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="RON">200.00</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

Normalisations shown: `RO12345674` kept on `PartyTaxScheme/CompanyID`, bare `12345674` on `PartyLegalEntity/CompanyID`; county `Bucuresti, sector 1` → `RO-B`, `jud. Cluj` → `RO-CJ`; amounts `2.000,00` → `2000.00`; line net recomputed `10 × 200.00 = 2000.00`; VAT recomputed `2000.00 × 21% = 420.00` (standard rate, from 1 August 2025); `TaxInclusiveAmount` = `2000.00 + 420.00 = 2420.00`. This payload is uploaded to ANAF SPV (`/upload` with `standard=UBL`), which returns `index_incarcare` and, after validation, a sealed `mesaj` downloadable by id.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented CUI/CIF, dates, or amounts)
- [ ] `cbc:CustomizationID` = CIUS-RO `1.0.1`; `cbc:ProfileID` set; three UBL namespaces declared
- [ ] `cbc:InvoiceTypeCode` valid (`380`/`381`/`384`/`389`); `DocumentCurrencyCode` set
- [ ] VAT-registered parties: `RO`+digits on `PartyTaxScheme/CompanyID`, CUI on `PartyLegalEntity/CompanyID`
- [ ] `cbc:CountrySubentityCode` is a valid `RO-XX` ISO code (Bucharest = `RO-B`); `Country/IdentificationCode` = `RO`
- [ ] One `cac:InvoiceLine` per line; each `Item/ClassifiedTaxCategory` carries category `ID` + `Percent`
- [ ] One `cac:TaxSubtotal` per VAT category/rate; `TaxAmount` = `TaxableAmount` × `Percent` ÷ 100 (2dp)
- [ ] `TaxInclusiveAmount` = `TaxExclusiveAmount` + total VAT (BR-CO-15); `PayableAmount` correct
- [ ] `@currencyID` on every amount equals `DocumentCurrencyCode`; amounts dot-decimal 2dp
- [ ] Recomputed totals match the source or discrepancy flagged
- [ ] File passes the ANAF CIUS-RO validator and is uploaded within 5 calendar days of issue

---

*Last updated: 2026-09-27 — verify the active CIUS-RO version, Romanian TVA rates, county codes, and ANAF RO e-Factura upload API before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the SAF-T D406 Assets (D406A) On-Demand XML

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
Companie: Exemplu Distributie SRL, CUI 12345674
Perioada: 2026-01-01 .. 2026-12-31, an fiscal 2026, RON
Mijloc fix MF-014: Linie de ambalare, cont 2131
  Data achizitie 2024-07-01, cost 120.000,00
  Metoda liniara, durata 8 ani -> amortizare anuala 15.000,00
  Amortizare cumulata la 01.01.2026 = 22.500,00 (1,5 ani)
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplu Distributie SRL", "cui": "12345674" },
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
      <Registration><TaxRegistrationNumber>12345674</TaxRegistrationNumber></Registration>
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

Normalisations shown: CUI kept digits-only (`12345674`); amounts `120.000,00` → `120000.00`; straight-line period depreciation `120000 ÷ 8 = 15000.00`; accumulated end `22500.00 + 15000.00 = 37500.00`; book value end `120000.00 − 37500.00 = 82500.00` (begin `97500.00`); `NumberOfAssetTransactions = 1`. Loaded into ANAF DUKIntegrator for the D406A submission.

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

*Last updated: 2026-09-27 — verify the active ANAF SAF-T schema version, the Assets element names/codes and DUKIntegrator validator before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the SAF-T D406 Stocks (D406T) On-Demand XML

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

*Last updated: 2026-09-27 — verify the active ANAF SAF-T schema version, the MovementOfGoods element names/codes and the on-demand response deadline before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the SAF-T D406 Informative Declaration XML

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

The percentages above are the rates in force until 31 July 2025, as in the worked example (May 2025). From 1 August 2025 the standard rate is 21% and the 9% and 5% rates are merged into 11%, with limited transitional exceptions. For those periods, take the codes from the ANAF tax-code nomenclature in force.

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
Companie: Exemplu Distributie SRL, CUI 12345674
Perioada: 2025-05-01 .. 2025-05-31, an fiscal 2025, moneda RON
Plan de conturi:
  4111 Clienti, sold initial debitor 0,00
  707  Venituri din vanzarea marfurilor, sold initial 0,00
  4427 TVA colectata, sold initial 0,00
Client: C001 Client Beta SRL, CUI 87654329
Jurnal vanzari, tranzactia T-2025-05-001, data 2025-05-15:
  Factura FE-2025-0007 catre Client Beta SRL
  Linia: marfuri, net 1.000,00, TVA 19% = 190,00, total 1.190,00
  Inregistrare: 4111 D 1.190,00 ; 707 C 1.000,00 ; 4427 C 190,00
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplu Distributie SRL", "cui": "12345674" },
  "period": { "fiscalYear": "2025", "start": "2025-05-01", "end": "2025-05-31", "currency": "RON" },
  "accounts": [
    { "id": "4111", "desc": "Clienti", "class": "4", "opening": 0.00 },
    { "id": "707",  "desc": "Venituri din vanzarea marfurilor", "class": "7", "opening": 0.00 },
    { "id": "4427", "desc": "TVA colectata", "class": "4", "opening": 0.00 }
  ],
  "customers": [ { "id": "C001", "name": "Client Beta SRL", "cui": "87654329" } ],
  "transaction": { "id": "T-2025-05-001", "date": "2025-05-15",
    "lines": [ { "type": "D", "account": "4111", "amount": 1190.00 },
               { "type": "C", "account": "707",  "amount": 1000.00 },
               { "type": "C", "account": "4427", "amount": 190.00 } ] },
  "salesInvoice": { "no": "FE-2025-0007", "date": "2025-05-15", "customer": "C001",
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
    <FiscalYear>2025</FiscalYear>
    <StartDate>2025-05-01</StartDate>
    <EndDate>2025-05-31</EndDate>
    <CurrencyCode>RON</CurrencyCode>
    <DateCreated>2025-06-13</DateCreated>
    <TaxAccountingBasis>A</TaxAccountingBasis>
    <Company>
      <Name>Exemplu Distributie SRL</Name>
      <Registration>
        <TaxRegistrationNumber>12345674</TaxRegistrationNumber>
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
        <CustomerTaxID>87654329</CustomerTaxID>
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
        <TransactionID>T-2025-05-001</TransactionID>
        <Period>5</Period>
        <TransactionDate>2025-05-15</TransactionDate>
        <Description>Factura FE-2025-0007</Description>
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
        <InvoiceNo>FE-2025-0007</InvoiceNo>
        <CustomerInfo>
          <CustomerID>C001</CustomerID>
        </CustomerInfo>
        <InvoiceDate>2025-05-15</InvoiceDate>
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

Normalisations shown: CUI `12345674` kept digits-only (no `RO` prefix) in `TaxRegistrationNumber`; dates kept `YYYY-MM-DD`; amounts `1.000,00` → `1000.00`; tax code mapped `19%` → `TaxCode 1`; closing balances recomputed (`4111` debit `0 + 1190.00 = 1190.00`); transaction balanced (debit `1190.00` = credit `1000.00 + 190.00`); control totals `NumberOfEntries 1`, `TotalDebit = TotalCredit = 1190.00`. This `AuditFile` is loaded into ANAF DUKIntegrator, which wraps it as the D406 PDF for submission.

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

*Last updated: 2026-09-27 — verify the active ANAF SAF-T schema version, nomenclature code lists, taxpayer phase-in dates, and DUKIntegrator validator before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the D300 VAT Return XML (Decont de TVA)

**Type:** Skill  
**Region:** romania  
**Skill ID:** `61a76704-d262-44ef-a1bc-7bd45c5a19a2`

Convert a VAT ledger into the Romanian D300 (Decont de TVA) XML for ANAF — output and input TVA by rate, intra-EU acquisitions and reverse-charge rows, official rand numbering, sold TVA de plata / de recuperat, and consistency with e-Factura and SAF-T

**Full skill instructions — Build the D300 VAT Return XML (Decont de TVA):**

# Build a VAT Ledger into the D300 VAT Return XML

## Skill: Convert a VAT ledger into the Romanian D300 (Decont de TVA) XML for ANAF

**Region:** Romania (România)
**Category:** VAT — D300 Decont de TVA (ANAF, formular 300)
**Does:** Takes a VAT ledger (jurnale de vânzări/cumpărări) and produces the **D300** XML (`declaratie300`) — output and input TVA by rate, intra-EU acquisitions and reverse-charge rows, official `rând` (row) numbering, and the resulting sold TVA — submitted electronically to ANAF.
**Standard:** ANAF formular 300 (Decont de taxă pe valoarea adăugată), XML validated by ANAF DUKIntegrator (PDF inteligent)

> This XML is the periodic **VAT return** (`declaratie300`) filed with ANAF. Filing is **monthly** (or **quarterly** for taxpayers whose prior-year turnover was below €100,000 with no intra-EU acquisitions), due by the **25th** of the month following the period. Figures must reconcile with the RO e-Factura and SAF-T (D406) data for the same period. The AI produces the XML; the user validates with DUKIntegrator and submits. Verify the current TVA rates and row layout before use.

---

## When this applies

- A VAT-registered Romanian taxable person filing the periodic Decont de TVA for a month or quarter.
- The output is one `declaratie300` carrying the company id, period, and the official rows for collected (colectată) and deductible (deductibilă) VAT.
- Excluded: the D301 special VAT return, the D390 recapitulative statement (VIES), and the D394 informative declaration — those are separate forms.

---

## Conversion procedure

1. **Read the source.** Accept the VAT journals as CSV/JSON, an accounting export, or pasted summaries of sales and purchases by rate. Parse company id, period, and amounts per category.
2. **Extract fields.** Identify: CUI, company name, fiscal year, reporting month/quarter; taxable base and VAT for domestic supplies by rate (21/11 from 1 August 2025; 19/9/5 for earlier periods); intra-EU supplies and acquisitions; reverse-charge (taxare inversă) operations; exempt/zero-rated; deductible input VAT by rate; any prior-period carry-forward (sold negativ reportat). If a required base or VAT figure is missing, **stop and ask**.
3. **Normalize.** Round every amount to whole RON (the D300 is filed in lei, no decimals). Dates → period as `luna` + `an`. Map each ledger category to its official `rând`.
4. **Compute.** Recompute VAT = base × rate for each rate; sum collected VAT (TVA colectată), sum deductible VAT (TVA deductibilă); derive the balance: TVA de plată (if collected > deductible) or TVA de recuperat (if deductible > collected), after applying any carried-forward negative.
5. **Emit the return.** Build `declaratie300` with the populated `rand` rows per the *Document structure*, using the worked example as the template.
6. **Validate.** Work through the *Validation checklist*; run through ANAF DUKIntegrator and reconcile against e-Factura/SAF-T.

---

## Source → D300 field map

| From the source | → Target element / field |
|---|---|
| Company CUI | `declaratie300/@cif` |
| Company name | `declaratie300/@d_rec` (declarant) / identification block |
| Reporting month | `declaratie300/@luna` |
| Reporting year | `declaratie300/@an` |
| Domestic supplies 19% base | `rand_1` (`@b` base) |
| Domestic supplies 19% VAT | `rand_1` (`@v` valoare TVA) |
| Domestic supplies 9% base/VAT | `rand_2` (`@b`, `@v`) |
| Domestic supplies 5% base/VAT | `rand_3` (`@b`, `@v`) |
| Intra-EU supplies (exempt) | `rand_14` |
| Intra-EU acquisitions of goods (base/VAT) | `rand_5` |
| Reverse-charge supplies received (taxare inversă) | `rand_12` |
| Total collected VAT | `rand_16` (total TVA colectată) |
| Deductible input VAT 19% | `rand_24` |
| Intra-EU acquisitions deductible VAT | `rand_25` |
| Reverse-charge deductible VAT | `rand_27` |
| Total deductible VAT | `rand_30` (total TVA deductibilă) |
| VAT to pay (sold pozitiv) | `rand_33` / `rand_38` (TVA de plată) |
| VAT to refund (sold negativ) | `rand_35` / `rand_40` (TVA de recuperat) |
| Carried-forward negative balance | `rand_38` (sold negativ reportat) |

The rate-specific rows (`rand_1`–`rand_3`, `rand_24`) follow the 19% / 9% / 5% rates in force until 31 July 2025, as in the worked example (May 2025). For periods from August 2025, when the rates are 21% and 11%, map supplies and purchases to the rows of the D300 model in force for the period.

Row numbers follow the official formular 300 layout; populate only the rows that apply.

---

## Document structure

```
declaratie300  (@cif, @luna, @an, @d_rec, @total_plata_a, @sumaramburs ...)
├── (identification attributes — CIF, period, declarant)
├── rand_1   (livrari 19% : @b base, @v TVA)        ← TVA colectată
├── rand_2   (livrari 9%)
├── rand_3   (livrari 5%)
├── rand_5   (achizitii intracomunitare bunuri)
├── rand_12  (taxare inversa — beneficiar)
├── rand_14  (livrari intracomunitare scutite)
├── rand_16  (TOTAL TVA colectată)
├── rand_24  (achizitii 19% deductibile : @b, @v)   ← TVA deductibilă
├── rand_25  (achizitii intracomunitare — deductibil)
├── rand_27  (taxare inversa — deductibil)
├── rand_30  (TOTAL TVA deductibilă)
├── rand_33  (sold TVA de plata in perioada)
├── rand_35  (sold negativ de TVA in perioada)
├── rand_38  (TVA de plata / sold negativ reportat)
└── rand_40  (TVA de recuperat)
```

The D300 is a flat sequence of numbered `rand` rows (each typically with base `@b` and value `@v` attributes) under a single `declaratie300` root holding the identification attributes. Only the applicable rows are emitted; totals rows (`rand_16`, `rand_30`) and balance rows (`rand_38`/`rand_40`) are always computed.

---

## Code tables

### Romanian TVA rates (cota de TVA)

| Rate | Applies to |
|---|---|
| `21` | Cota standard (standard), from 1 August 2025 |
| `11` | Cota redusă (reduced), from 1 August 2025; replaces the 9% and 5% rates, with limited transitional exceptions |
| `19` | Cota standard (standard), until 31 July 2025 |
| `9` | Alimente, medicamente, apă, cazare hotelieră (reduced), until 31 July 2025 |
| `5` | Cărți, locuințe sociale, anumite livrări (reduced), until 31 July 2025 |
| `0` | Scutit cu drept de deducere / livrări intracomunitare, export |

### Period attributes

| Attribute | Values |
|---|---|
| `@luna` | `1`–`12` for monthly filers; `3`/`6`/`9`/`12` for quarterly (last month of quarter) |
| `@an` | Four-digit fiscal year (e.g. `2026`) |

### Key D300 rows (rânduri, selected official numbering)

| Row | Meaning |
|---|---|
| `rand_1` | Livrări de bunuri/servicii taxabile cu cota 19% |
| `rand_2` | Livrări taxabile cu cota 9% |
| `rand_3` | Livrări taxabile cu cota 5% |
| `rand_5` | Achiziții intracomunitare de bunuri pentru care beneficiarul este obligat la plata TVA |
| `rand_12` | Achiziții de bunuri/servicii — taxare inversă (beneficiar) |
| `rand_14` | Livrări intracomunitare de bunuri scutite |
| `rand_16` | TOTAL TVA colectată |
| `rand_24` | Achiziții taxabile cu cota 19% — TVA deductibilă |
| `rand_25` | Achiziții intracomunitare — TVA deductibilă |
| `rand_27` | Taxare inversă — TVA deductibilă |
| `rand_30` | TOTAL TVA deductibilă |
| `rand_33` | Sumă negativă a TVA în perioada de raportare |
| `rand_38` | TVA de plată |
| `rand_40` | Sumă negativă a TVA de recuperat |

---

## Calculation rules

- **VAT per rate**: `rand_n/@v` = `rand_n/@b` × rate ÷ 100, rounded to the **nearest whole RON** (D300 has no decimals).
- **Reverse charge / intra-EU acquisitions**: VAT is reported in **both** a collected row (`rand_5`, `rand_12`) and a deductible row (`rand_25`, `rand_27`) at the same amount when fully deductible (net effect zero).
- **TVA colectată (`rand_16`)** = Σ of all collected-VAT rows (`rand_1`..`rand_15` value columns).
- **TVA deductibilă (`rand_30`)** = Σ of all deductible-VAT rows (`rand_24`..`rand_29`).
- **Balance**: if `rand_16` > `rand_30` → **TVA de plată** = `rand_16` − `rand_30` (`rand_38`); if `rand_30` > `rand_16` → **sold negativ** (`rand_33`/`rand_40`), carried forward or refunded.
- Apply any **sold negativ reportat** from the prior period before the final de plată / de recuperat.
- All amounts whole RON; recompute every total and the balance — flag any mismatch with the source.

---

## Worked example (end-to-end)

### Input — pasted VAT journals

```
Firma: Exemplu Distributie SRL, CUI 12345674
Perioada: luna 5, an 2025 (lunar)
Jurnal vanzari:
  Livrari interne cota 19%: baza 100.000 lei, TVA 19.000 lei
Jurnal cumparari:
  Achizitii interne cota 19%: baza 40.000 lei, TVA deductibil 7.600 lei
  Achizitie intracomunitara bunuri: baza 10.000 lei (TVA 1.900 lei, integral deductibil)
Fara sold negativ reportat.
```

### After extraction + normalization (intermediate)

```json
{
  "cif": "12345674", "luna": "5", "an": "2025",
  "colectata": {
    "rand_1": { "b": 100000, "v": 19000 },
    "rand_5": { "b": 10000, "v": 1900 }
  },
  "deductibila": {
    "rand_24": { "b": 40000, "v": 7600 },
    "rand_25": { "b": 10000, "v": 1900 }
  },
  "totalColectata": 20900,
  "totalDeductibila": 9500,
  "soldReportat": 0,
  "tvaDePlata": 11400
}
```

### Output — D300 declaration

```xml
<?xml version="1.0" encoding="UTF-8"?>
<declaratie300 xmlns="mfp:anaf:dgti:d300:declaratie:v1" cif="12345674" luna="5" an="2025" d_rec="Exemplu Distributie SRL" total_plata_a="11400" sumaramburs="0">
  <rand_1 b="100000" v="19000"/>
  <rand_5 b="10000" v="1900"/>
  <rand_16 v="20900"/>
  <rand_24 b="40000" v="7600"/>
  <rand_25 b="10000" v="1900"/>
  <rand_30 v="9500"/>
  <rand_38 v="11400"/>
</declaratie300>
```

Normalisations shown: amounts rounded to whole lei (no decimals); domestic 19% supply → `rand_1` (`b=100000`, `v=19000`, recomputed `100000 × 19% = 19000`); intra-EU acquisition reported in both `rand_5` (collected `1900`) and `rand_25` (deductible `1900`), net zero; `rand_16` = `19000 + 1900 = 20900`; `rand_30` = `7600 + 1900 = 9500`; balance `rand_38` = `20900 − 9500 = 11400` (TVA de plată), with no `sold negativ reportat`. This XML is loaded into ANAF DUKIntegrator, which produces the D300 PDF inteligent for submission by the 25th.

---

## Validation checklist

- [ ] All required figures extracted; AI asked about anything missing or ambiguous (no invented bases or VAT amounts)
- [ ] `@cif` set; `@luna` and `@an` match the reporting period and filing frequency (monthly/quarterly)
- [ ] Each supply/acquisition mapped to the correct `rand` with base `@b` and value `@v`
- [ ] VAT per rate recomputed = base × rate ÷ 100, rounded to whole RON
- [ ] Reverse-charge and intra-EU acquisitions reported in both collected and deductible rows where applicable
- [ ] `rand_16` (TVA colectată) = sum of collected-VAT rows; `rand_30` (deductibilă) = sum of deductible rows
- [ ] Balance correct: de plată (`rand_38`) when colectată > deductibilă, else de recuperat (`rand_40`)
- [ ] Any prior-period sold negativ reportat applied before the final balance
- [ ] All amounts whole RON, no decimals; recomputed totals match the source or discrepancy flagged
- [ ] Figures reconcile with RO e-Factura and SAF-T (D406) for the period; file passes ANAF DUKIntegrator

---

*Last updated: 2026-09-27 — verify the active D300 row layout, Romanian TVA rates, filing thresholds/deadlines, and ANAF DUKIntegrator schema before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a RO e-Transport Declaration XML (ANAF)

**Type:** Skill  
**Region:** romania  
**Skill ID:** `60ba2333-7dfa-4598-a655-c78bd213a3e8`

Convert a road shipment of high-fiscal-risk goods into the Romanian RO e-Transport declaration XML sent to ANAF SPV to obtain the UIT code — declaration type, CN/NC goods codes, sender/recipient, transport vehicle and transporter CUI, route, gross weight, value and validity window

**Full skill instructions — Build a RO e-Transport Declaration XML (ANAF):**

# Build a Road Shipment into a RO e-Transport Declaration XML

## Skill: Convert a high-fiscal-risk goods shipment into the RO e-Transport XML

**Region:** Romania (România)
**Category:** Logistics — RO e-Transport (Sistemul RO e-Transport, ANAF SPV)
**Does:** Takes a road shipment of high-fiscal-risk (or international) goods and produces the **RO e-Transport declaration** XML uploaded to ANAF SPV to obtain the **UIT code** (codul UIT) that must accompany the transport.
**Standard:** ANAF RO e-Transport schema `eTransport` (OPANAF 2545/1190 + OUG 41/2022, OUG 115/2023)

> This XML is the **declaration payload** uploaded to ANAF SPV (`/eTransport/upload`); ANAF validates and returns a sealed response containing the **UIT code**, valid for a defined window (5 days domestic, longer for international). The UIT must be presented to authorities (ANAF/Vamă) during transport. The declaration is due **before** the vehicle moves. The AI produces the XML; the user validates and uploads. Verify the current high-fiscal-risk CN/NC code list and weight/value thresholds before use.

---

## When this applies

- A road transport of **high-fiscal-risk goods** (per the ANAF/ANRE list) above the weight/value threshold (gross > 500 kg or value > 10,000 RON per consignment), or any **international** movement (intra-EU acquisition/supply, import, export) of monitored goods.
- The output is one `eTransport` declaration per transport, yielding one UIT code.
- Excluded: purely internal movements below threshold and goods outside the monitored CN list — confirm the goods are in scope before generating.

---

## Conversion procedure

1. **Read the source.** Accept a transport order / CMR text (`pdftotext`), CSV/JSON shipment export, or pasted dispatch data. Parse declaration type, parties, goods lines, vehicle, and route.
2. **Extract fields.** Identify: declaration type and operation code; sender (CUI/name/address), recipient (CUI or foreign id/name/address); each goods line (CN/NC code, description, gross/net weight, quantity, value, tariff); vehicle plate(s); transporter CUI; loading and unloading places + dates; estimated transport date. If a CN code, CUI, or vehicle plate is missing, **stop and ask** — never invent identifiers.
3. **Normalize.** Dates → `YYYY-MM-DD`. CUI → digits (with `RO` only where the schema's `cuiOperator`/VAT field requires it). Plates → uppercase, no spaces. County → SIRUTA/ISO `RO-XX` where required. Amounts → dot decimal, 2 decimals; weights in kg.
4. **Compute.** Sum line gross weights and values to the declaration totals; reconcile against any stated total. Validity window = issue date + statutory days.
5. **Emit the declaration.** Build per the *Document structure* section using the worked example. Set the `codTipOperatiune` and `codScopOperatiune`.
6. **Validate.** Work through the *Validation checklist*; upload to ANAF SPV and capture the returned UIT.

---

## Source → e-Transport field map

| From the source | → Target element / field |
|---|---|
| Declarant CUI | `eTransport/@codDeclarant` |
| Reference / internal no | `eTransport/@refDeclarant` |
| Operation type code | `declaratie/@codTipOperatiune` |
| Operation scope/purpose code | `declaratie/@codScopOperatiune`, `bun/@codScopOperatiune` |
| Sender CUI + name | `partiImplicate/expeditor/@cui`, `@denumire` |
| Sender address (county/locality/street) | `locStart/locatie/...` |
| Recipient CUI/foreign id + name | `partiImplicate/beneficiar/@cui`, `@denumire` |
| Recipient address | `locFinal/locatie/...` |
| Goods line CN/NC code | `bunuriTransportate/bun/@codTarifar` |
| Goods description | `bun/@denumireMarfa` |
| Gross weight (kg) | `bun/@greutateBruta` |
| Net weight (kg) | `bun/@greutateNeta` |
| Quantity + unit | `bun/@cantitate`, `@codUnitateMasura` |
| Goods value (RON) | `bun/@valoareLeiFaraTva` |
| Vehicle plate | `dateTransport/@nrVehicul` |
| Trailer plate | `dateTransport/@nrRemorca1` |
| Transporter CUI | `dateTransport/@codOrgTransport` |
| Transporter name | `dateTransport/@denumireOrgTransport` |
| Transport country code | `dateTransport/@codTaraOrgTransport` |
| Loading place + date | `locStart/...`, `dateTransport/@dataTransport` |
| Unloading place | `locFinal/...` |

Repeat `bun` once per goods line.

---

## Document structure

```
eTransport  (xmlns mfp:anaf:dgti:eTransport:declaratie:v2; @codDeclarant, @refDeclarant)
└── declaratie  (@codTipOperatiune, @codScopOperatiune)
    ├── partiImplicate
    │   ├── expeditor   (@codTara, @cui, @denumire; address attrs)
    │   └── beneficiar  (@codTara, @cui, @denumire; address attrs)
    ├── locStart        (loading: one locatie child — @codJudet, @codLocalitate, @denumireLocalitate, @strada, @numar ...)
    ├── locFinal        (unloading: same shape)
    ├── bunuriTransportate
    │   └── bun  (1..n)  (@codScopOperatiune, @codTarifar, @denumireMarfa,
    │                     @cantitate, @codUnitateMasura, @greutateNeta,
    │                     @greutateBruta, @valoareLeiFaraTva)
    └── dateTransport   (@dataTransport, @nrVehicul, @nrRemorca1,
                         @codTaraOrgTransport, @codOrgTransport, @denumireOrgTransport)
```

`declaratie`, `partiImplicate`, `bunuriTransportate`, and `dateTransport` are mandatory. `locStart`/`locFinal` carry county (`codJudet` SIRUTA) and locality codes. The returned UIT is not part of the upload — it is issued by ANAF in the response.

---

## Code tables

### `codTipOperatiune` (operation type)

| Code | Meaning |
|---|---|
| `10` | Achiziție intracomunitară (intra-EU acquisition) |
| `12` | Operațiuni în sistem lohn — intrare (inward processing in) |
| `14` | Stocuri la dispoziția clientului — intrare (call-off stock in) |
| `20` | Livrare intracomunitară (intra-EU supply) |
| `22` | Operațiuni în sistem lohn — ieșire (processing out) |
| `30` | Transport pe teritoriul național (domestic transport) |
| `40` | Import |
| `50` | Export |
| `60` | Tranzacție intracomunitară — tranzit (intra-EU transit) |
| `70` | Tranzacție în afara UE — tranzit (non-EU transit) |

### `codScopOperatiune` (operation purpose, selected)

| Code | Meaning |
|---|---|
| `101` | Comercializare (sale) |
| `201` | Producție (production) |
| `301` | Gratuități (free of charge) |
| `401` | Aport active (contribution of assets) |
| `501` | Bunuri puse la dispoziția clientului (goods at client's disposal) |
| `601` | Transfer între gestiuni (transfer between warehouses) |
| `703` | Comercializare cu amănuntul (retail) |
| `9999` | Altele (other) |

### `codUnitateMasura` (UN/ECE units, selected)

| Code | Meaning |
|---|---|
| `KGM` | Kilogram |
| `TNE` | Tonne |
| `LTR` | Litre |
| `MTQ` | Cubic metre |
| `NIU` | Piece / unit (bucată) |

### `codJudet` (county, SIRUTA — selected)

| Code | County |
|---|---|
| `40` | București |
| `12` | Cluj |
| `22` | Iași |
| `35` | Timiș |
| `8` | Brașov |
| `13` | Constanța |

---

## Calculation rules

- **Declaration gross weight** = Σ `bun/@greutateBruta` across all goods lines (kg, 2 decimals).
- **Declaration value** = Σ `bun/@valoareLeiFaraTva` (RON, net of VAT, 2 decimals).
- **Threshold test**: declaration is mandatory when total gross weight > 500 kg **or** total value > 10,000 RON per high-fiscal-risk consignment (or any international monitored movement regardless of threshold).
- **Net ≤ gross**: each line `@greutateNeta` ≤ `@greutateBruta`; flag any line violating this.
- **Validity window** = transport date + 5 days (domestic) / per statute for international; the UIT must remain valid for the whole route.
- Weights in kg, values in RON dot-decimal 2dp; recompute totals and flag any mismatch with a stated total.

---

## Worked example (end-to-end)

### Input — pasted transport order

```
Declarant CUI: RO12345674
Nr. comanda: ORD-2026-0015
Tip operatiune: transport national (30), scop: comercializare (101)
Expeditor: Exemplu Distributie SRL, CUI RO12345674, Str. Victoriei 10, Bucuresti
Beneficiar: Client Beta SRL, CUI RO87654329, Calea Mosilor 5, Cluj-Napoca, jud. Cluj
Marfa: zahar, cod tarifar 1701, cantitate 800 kg, greutate bruta 850 kg,
       greutate neta 800 kg, valoare fara TVA 6.400,00 lei
Vehicul: B123ABC, transportator Transport Gama SRL, CUI RO55667789
Data transport: 2026-06-15, incarcare Bucuresti, descarcare Cluj-Napoca
```

### After extraction + normalization (intermediate)

```json
{
  "codDeclarant": "12345674",
  "refDeclarant": "ORD-2026-0015",
  "codTipOperatiune": "30",
  "codScopOperatiune": "101",
  "expeditor": { "cui": "RO12345674", "denumire": "Exemplu Distributie SRL", "judet": "40",
                 "localitate": "Bucuresti", "strada": "Str. Victoriei", "numar": "10" },
  "beneficiar": { "cui": "RO87654329", "denumire": "Client Beta SRL", "judet": "12",
                  "localitate": "Cluj-Napoca", "strada": "Calea Mosilor", "numar": "5" },
  "bunuri": [ { "codTarifar": "1701", "denumire": "Zahar", "cantitate": 800,
                "um": "KGM", "greutateNeta": 800.00, "greutateBruta": 850.00,
                "valoareLeiFaraTva": 6400.00 } ],
  "transport": { "dataTransport": "2026-06-15", "nrVehicul": "B123ABC",
                 "codTaraOrgTransport": "RO", "codOrgTransport": "55667789",
                 "denumireOrgTransport": "Transport Gama SRL" },
  "totals": { "greutateBruta": 850.00, "valoare": 6400.00 }
}
```

### Output — RO e-Transport declaration

```xml
<?xml version="1.0" encoding="UTF-8"?>
<eTransport xmlns="mfp:anaf:dgti:eTransport:declaratie:v2" codDeclarant="12345674" refDeclarant="ORD-2026-0015">
  <declaratie codTipOperatiune="30" codScopOperatiune="101">
    <partiImplicate>
      <expeditor codTara="RO" cui="RO12345674" denumire="Exemplu Distributie SRL"/>
      <beneficiar codTara="RO" cui="RO87654329" denumire="Client Beta SRL"/>
    </partiImplicate>
    <locStart>
      <locatie codJudet="40" denumireLocalitate="Bucuresti" strada="Str. Victoriei" numar="10"/>
    </locStart>
    <locFinal>
      <locatie codJudet="12" denumireLocalitate="Cluj-Napoca" strada="Calea Mosilor" numar="5"/>
    </locFinal>
    <bunuriTransportate>
      <bun codScopOperatiune="101" codTarifar="1701" denumireMarfa="Zahar" cantitate="800" codUnitateMasura="KGM" greutateNeta="800.00" greutateBruta="850.00" valoareLeiFaraTva="6400.00"/>
    </bunuriTransportate>
    <dateTransport dataTransport="2026-06-15" nrVehicul="B123ABC" codTaraOrgTransport="RO" codOrgTransport="55667789" denumireOrgTransport="Transport Gama SRL"/>
  </declaratie>
</eTransport>
```

Normalisations shown: declarant CUI `RO12345674` → `12345674` on `@codDeclarant` (bare digits), `RO`-prefixed on party `@cui`; county `Bucuresti` → `codJudet 40`, `jud. Cluj` → `12`; plate `B123ABC` uppercased no spaces; quantity unit kg → `KGM`; value `6.400,00` → `6400.00`; net `800.00` ≤ gross `850.00` (valid); totals recomputed gross `850.00`, value `6400.00`. Uploaded to ANAF SPV (`/eTransport/upload`), which returns the sealed response with the **UIT code** to carry during transport.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented CUI, CN code, or plate)
- [ ] `@codDeclarant` set; `codTipOperatiune` and `codScopOperatiune` are valid codes for the movement
- [ ] Sender and recipient present with `@cui`/foreign id and `@denumire`; `codTara` set
- [ ] `locStart` and `locFinal` carry valid `codJudet` (SIRUTA) and locality
- [ ] Each `bun` has a valid `@codTarifar` (CN/NC), weights, quantity + unit, and `@valoareLeiFaraTva`
- [ ] Each line `@greutateNeta` ≤ `@greutateBruta`
- [ ] `dateTransport`, `nrVehicul`, and transporter CUI present; plate uppercased
- [ ] Total gross weight and value recomputed; threshold/scope confirms the declaration is required
- [ ] Weights in kg, values RON dot-decimal 2dp; dates `YYYY-MM-DD`
- [ ] Declaration uploaded to ANAF SPV before transport and the returned UIT captured and valid for the route

---

*Last updated: 2026-09-27 — verify the active RO e-Transport schema version, high-fiscal-risk CN/NC list, weight/value thresholds, and UIT validity rules before use.*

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
