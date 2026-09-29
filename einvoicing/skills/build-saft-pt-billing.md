# Build the Monthly SAF-T (PT) Billing File for AT Communication

## Skill: Convert a month's sales invoices into the SAF-T (PT) billing XML communicated to AT

**Region:** Portugal
**Category:** Audit & Assurance — SAF-T (PT) billing communication (Portaria 302/2016, AT)
**Does:** Takes a month's issued invoices and produces the **SAF-T (PT) billing** XML (`AuditFile` with `Header`, `MasterFiles` (customers, products, tax table) and `SourceDocuments/SalesInvoices`) used for the monthly communication of billing documents to the Portuguese tax authority (AT) — the `SelfBillingIndicator`, ATCUD, document hash and per-rate tax totals included.
**Schema version:** SAF-T (PT) billing subset, schema v1.04_01 (Portaria 302/2016, as amended); validated against AT's XSD.

> This is the **monthly billing SAF-T (PT)** communication (invoices only), distinct from the annual accounting SAF-T (PT). The AI builds the XML; the user validates against AT's XSD and submits via the AT portal/webservice by the statutory deadline (by the 5th of the following month). Document hashes and ATCUD come from the certified billing software — the AI carries them, it does not generate the digital signature.

---

## When this applies

- A Portuguese taxpayer communicating the month's issued invoices/billing documents to AT in SAF-T (PT) billing format.
- Output is one `AuditFile` with `TaxAccountingBasis` = `F` (faturação/billing), covering `SalesInvoices` for the period.
- Excluded: the annual accounting SAF-T (PT) (`TaxAccountingBasis` `C`) — see *Build the SAF-T (PT) File* — and the SES/webservice real-time series communication.

---

## Conversion procedure

1. **Read the source.** Accept the month's invoice export (CSV/JSON/billing-system SAF-T): invoice number/type, ATCUD, date, customer, lines (description, quantity, unit price, tax), document totals, hash. Parse company identity and period.
2. **Extract fields.** Identify: company NIF and name; period (year, month); each invoice's `InvoiceNo`, `InvoiceType`, `ATCUD`, `Hash`, `InvoiceDate`, `SystemEntryDate`, customer NIF, lines with `TaxPointDate`, `ProductCode`, quantity, `UnitPrice`, tax, and `DocumentTotals`. If `InvoiceType`, ATCUD or the hash is missing, **stop and ask** (these come from certified software).
3. **Normalize.** Dates → `YYYY-MM-DD`. NIF → 9 digits (no country prefix in `CustomerTaxID`; `PT` only in country fields). Amounts → dot decimal, 2 decimals. Map Portuguese VAT (IVA) rates to `TaxCode`/`TaxCountryRegion`.
4. **Compute.** Per line: tax = net × rate. Per invoice `DocumentTotals`: `NetTotal` = Σ line nets, `TaxPayable` = Σ line tax, `GrossTotal` = net + tax. Header control totals: `NumberOfEntries`, `TotalDebit`/`TotalCredit`.
5. **Emit the AuditFile.** Build per the *Document structure* section using the worked example as the template; set `Header/TaxAccountingBasis` = `F`.
6. **Validate.** Run the *Validation checklist*; validate against AT's SAF-T (PT) XSD.

---

## Source → SAF-T (PT) field map

| From the source | → Target element / field |
|---|---|
| Company NIF / name | `Header/TaxRegistrationNumber`, `CompanyName` |
| Fiscal year / period (month) | `Header/FiscalYear`, `StartDate`, `EndDate` |
| Accounting basis (billing) | `Header/TaxAccountingBasis` (`F`) |
| Customer NIF / name | `MasterFiles/Customer/CustomerTaxID`, `CompanyName` |
| Product code / description | `MasterFiles/Product/ProductCode`, `ProductDescription` |
| IVA rate / code | `MasterFiles/TaxTable/TaxTableEntry/TaxCode`, `TaxPercentage` |
| Invoice number | `SalesInvoices/Invoice/InvoiceNo` |
| Invoice type | `Invoice/InvoiceType` |
| ATCUD | `Invoice/ATCUD` |
| Invoice status + date (fixed `N` for a normal, unaltered invoice) | `Invoice/DocumentStatus/InvoiceStatus`, `InvoiceStatusDate` |
| Document hash | `Invoice/Hash` |
| Signature-key version (from the certified software; `1` here) | `Invoice/HashControl` |
| (computed) invoice period (month of `InvoiceDate`) | `Invoice/Period` |
| Invoice / system date | `Invoice/InvoiceDate`, `SystemEntryDate` |
| Customer ref | `Invoice/CustomerID` |
| Self-billing flag | `Invoice/SpecialRegimes/SelfBillingIndicator` |
| Line net / tax | `Invoice/Line/CreditAmount`, `Line/Tax/...` |
| Document totals | `Invoice/DocumentTotals/NetTotal`, `TaxPayable`, `GrossTotal` |
| Period control totals | `SalesInvoices/NumberOfEntries`, `TotalDebit`, `TotalCredit` |

Repeat `Customer`, `Product`, `TaxTableEntry`, `Invoice` and `Line` as the data requires.

---

## Document structure

```
AuditFile  (xmlns urn:OECD:StandardAuditFile-Tax:PT_1.04_01)
├── Header  (AuditFileVersion 1.04_01, CompanyID, TaxRegistrationNumber, TaxAccountingBasis F,
│            CompanyName, FiscalYear, StartDate/EndDate, CurrencyCode EUR, DateCreated)
├── MasterFiles
│   ├── Customer (CustomerID, CustomerTaxID, CompanyName, BillingAddress)
│   ├── Product  (ProductType, ProductCode, ProductDescription)
│   └── TaxTable (TaxTableEntry: TaxType IVA, TaxCountryRegion PT, TaxCode, Description, TaxPercentage)
└── SourceDocuments
    └── SalesInvoices
        ├── NumberOfEntries / TotalDebit / TotalCredit   (control totals)
        └── Invoice  (1..n)
            ├── InvoiceNo / ATCUD
            ├── DocumentStatus (InvoiceStatus, InvoiceStatusDate, SourceID, SourceBilling)
            ├── Hash / HashControl / Period
            ├── InvoiceDate / InvoiceType
            ├── SpecialRegimes (SelfBillingIndicator, CashVATSchemeIndicator, ThirdPartiesBillingIndicator)
            ├── SourceID / SystemEntryDate / CustomerID
            ├── Line (LineNumber, ProductCode, Quantity, UnitPrice, CreditAmount, Tax(TaxType, TaxCode, TaxPercentage))
            └── DocumentTotals (TaxPayable, NetTotal, GrossTotal)
```

`Header`, `MasterFiles` (customers, products, tax table) and `SalesInvoices` are required for the billing communication.

---

## Code tables

### `InvoiceType` (selected)

| Code | Meaning |
|---|---|
| `FT` | Fatura (invoice) |
| `FS` | Fatura simplificada (simplified invoice) |
| `FR` | Fatura-recibo (invoice-receipt) |
| `ND` | Nota de débito (debit note) |
| `NC` | Nota de crédito (credit note) |

### `TaxAccountingBasis` (relevant)

| Code | Meaning |
|---|---|
| `F` | Faturação (billing) — this skill |
| `C` | Contabilidade (accounting) — annual SAF-T |
| `I` | Faturação + contabilidade integradas (integrated) |

### IVA `TaxCode` / `TaxPercentage` (mainland Portugal)

| TaxCode | TaxPercentage | Meaning |
|---|---|---|
| `NOR` | `23` | Taxa normal (standard 23%) |
| `INT` | `13` | Taxa intermédia (intermediate 13%) |
| `RED` | `6` | Taxa reduzida (reduced 6%) |
| `ISE` | `0` | Isento (exempt — requires `TaxExemptionReason`) |

---

## Calculation rules

- **Line tax** = `CreditAmount` (net) × `TaxPercentage` ÷ 100, 2 decimals.
- **DocumentTotals**: `NetTotal` = Σ line `CreditAmount`; `TaxPayable` = Σ line tax; `GrossTotal` = `NetTotal` + `TaxPayable`.
- **SalesInvoices control totals**: `NumberOfEntries` = count of `Invoice`; `TotalCredit` = Σ `NetTotal` of normal invoices; credit notes reduce the totals per AT rules.
- Exempt lines (`ISE`) carry a `TaxExemptionReason`/`TaxExemptionCode`; never leave a 0% line without a reason.
- Recompute every total; the document `Hash` and `ATCUD` are carried verbatim from certified software — never recomputed by the AI.

---

## Worked example (end-to-end)

### Input — month billing extract

```
Empresa: Exemplo Comercio Lda, NIF 501234560
Periodo: 2026-05 (2026-05-01 .. 2026-05-31), EUR
Fatura FT SerieA/00045, ATCUD AAJ4F3D9-45, data 2026-05-12
  Cliente: NIF 502987650 "Cliente Beta Lda"
  Linha 1: artigo P001 "Servico", qtd 1, preco 1.000,00, IVA 23% = 230,00
  Hash (software certificado): a1B2c3...==
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplo Comercio Lda", "nif": "501234560" },
  "period": { "fiscalYear": "2026", "start": "2026-05-01", "end": "2026-05-31", "currency": "EUR" },
  "customer": { "id": "C-502987650", "nif": "502987650", "name": "Cliente Beta Lda" },
  "invoice": { "no": "FT SerieA/00045", "type": "FT", "atcud": "AAJ4F3D9-45", "date": "2026-05-12",
    "hash": "a1B2c3...==",
    "lines": [ { "n": 1, "product": "P001", "qty": 1, "unitPrice": 1000.00, "net": 1000.00, "taxCode": "NOR", "taxPct": 23, "tax": 230.00 } ],
    "totals": { "net": 1000.00, "tax": 230.00, "gross": 1230.00 } }
}
```

### Output — SAF-T (PT) billing AuditFile

```xml
<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:PT_1.04_01">
  <Header>
    <AuditFileVersion>1.04_01</AuditFileVersion>
    <CompanyID>501234560</CompanyID>
    <TaxRegistrationNumber>501234560</TaxRegistrationNumber>
    <TaxAccountingBasis>F</TaxAccountingBasis>
    <CompanyName>Exemplo Comercio Lda</CompanyName>
    <FiscalYear>2026</FiscalYear>
    <StartDate>2026-05-01</StartDate>
    <EndDate>2026-05-31</EndDate>
    <CurrencyCode>EUR</CurrencyCode>
    <DateCreated>2026-06-02</DateCreated>
    <TaxEntity>Global</TaxEntity>
  </Header>
  <MasterFiles>
    <Customer>
      <CustomerID>C-502987650</CustomerID>
      <AccountID>Desconhecido</AccountID>
      <CustomerTaxID>502987650</CustomerTaxID>
      <CompanyName>Cliente Beta Lda</CompanyName>
      <BillingAddress><Country>PT</Country></BillingAddress>
      <SelfBillingIndicator>0</SelfBillingIndicator>
    </Customer>
    <Product>
      <ProductType>S</ProductType>
      <ProductCode>P001</ProductCode>
      <ProductDescription>Servico</ProductDescription>
    </Product>
    <TaxTable>
      <TaxTableEntry>
        <TaxType>IVA</TaxType>
        <TaxCountryRegion>PT</TaxCountryRegion>
        <TaxCode>NOR</TaxCode>
        <Description>Taxa normal</Description>
        <TaxPercentage>23.00</TaxPercentage>
      </TaxTableEntry>
    </TaxTable>
  </MasterFiles>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>1</NumberOfEntries>
      <TotalDebit>0.00</TotalDebit>
      <TotalCredit>1000.00</TotalCredit>
      <Invoice>
        <InvoiceNo>FT SerieA/00045</InvoiceNo>
        <ATCUD>AAJ4F3D9-45</ATCUD>
        <DocumentStatus>
          <InvoiceStatus>N</InvoiceStatus>
          <InvoiceStatusDate>2026-05-12T10:14:00</InvoiceStatusDate>
          <SourceID>admin</SourceID>
          <SourceBilling>P</SourceBilling>
        </DocumentStatus>
        <Hash>a1B2c3...==</Hash>
        <HashControl>1</HashControl>
        <Period>5</Period>
        <InvoiceDate>2026-05-12</InvoiceDate>
        <InvoiceType>FT</InvoiceType>
        <SpecialRegimes>
          <SelfBillingIndicator>0</SelfBillingIndicator>
          <CashVATSchemeIndicator>0</CashVATSchemeIndicator>
          <ThirdPartiesBillingIndicator>0</ThirdPartiesBillingIndicator>
        </SpecialRegimes>
        <SourceID>admin</SourceID>
        <SystemEntryDate>2026-05-12T10:14:00</SystemEntryDate>
        <CustomerID>C-502987650</CustomerID>
        <Line>
          <LineNumber>1</LineNumber>
          <ProductCode>P001</ProductCode>
          <ProductDescription>Servico</ProductDescription>
          <Quantity>1</Quantity>
          <UnitOfMeasure>UN</UnitOfMeasure>
          <UnitPrice>1000.00</UnitPrice>
          <CreditAmount>1000.00</CreditAmount>
          <Tax>
            <TaxType>IVA</TaxType>
            <TaxCountryRegion>PT</TaxCountryRegion>
            <TaxCode>NOR</TaxCode>
            <TaxPercentage>23.00</TaxPercentage>
          </Tax>
        </Line>
        <DocumentTotals>
          <TaxPayable>230.00</TaxPayable>
          <NetTotal>1000.00</NetTotal>
          <GrossTotal>1230.00</GrossTotal>
        </DocumentTotals>
      </Invoice>
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>
```

Normalisations shown: NIF kept 9 digits (`501234560`); amounts `1.000,00` → `1000.00`; IVA mapped `23%` → `TaxCode NOR`; line tax `1000.00 × 23% = 230.00`; document `GrossTotal = 1000.00 + 230.00 = 1230.00`; control totals `NumberOfEntries 1`, `TotalCredit 1000.00`; `ATCUD` and `Hash` carried verbatim from the certified software. Validated against AT's XSD and submitted via the AT portal.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing (InvoiceType, ATCUD, Hash never invented)
- [ ] `Header` complete: version `1.04_01`, `TaxAccountingBasis` `F`, NIF, period dates, `CurrencyCode` `EUR`
- [ ] `CustomerTaxID` is 9 digits (no `PT` prefix); tax table entries have valid `TaxCode` + `TaxPercentage`
- [ ] Line tax = net × percentage ÷ 100; `GrossTotal` = `NetTotal` + `TaxPayable`
- [ ] Exempt (`ISE`/0%) lines carry a `TaxExemptionReason`/`TaxExemptionCode`
- [ ] `SalesInvoices` control totals recomputed; credit notes treated per AT rules
- [ ] `Hash` and `ATCUD` carried verbatim from certified software (not recomputed)
- [ ] File validates against AT's SAF-T (PT) XSD and is submitted by the 5th of the following month

---

*Last updated: 2026-09-27 — verify the active SAF-T (PT) schema version (v1.04_01), ATCUD/series rules and the AT communication deadline before use.*
