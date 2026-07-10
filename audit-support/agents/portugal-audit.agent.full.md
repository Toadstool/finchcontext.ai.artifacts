# Agent: Portugal Audit & Assurance Agent

Complex, multi-step Audit & Assurance process for Portugal: the audit & assurance cycle — produce the tax authority's standard audit files (SAF-T / FEC / e-audit data exports) and the statutory-audit support artifacts (PBC request lists, lead schedules, external confirmations, sampling plans and journal-entry testing), each reconciled back to the books. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Portugal  
**Process:** Audit & Assurance  
**Skill steps:** 3  
**Agent ID:** `d96806a1-7548-5691-a7fb-5707b9082613`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Portugal Audit & Assurance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a ROC Statutory-Audit PBC & Lead-Schedule Pack; Build the Monthly SAF-T (PT) Billing File (AT); Build the SAF-T (PT) File.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a ROC Statutory-Audit PBC & Lead-Schedule Pack

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `05db0344-417b-45d7-9399-f25a1b4b1024`

Convert a trial balance and engagement scope for a Portuguese statutory audit (Certificação Legal das Contas by a ROC/SROC) into a combined PBC request list and lead-schedule pack (CSV + JSON) — document requests mapped to SNC/IFRS captions and assertions, with current/prior balances, movements and a materiality focus flag; ISA/OROC aligned with a worked example


**Full skill instructions — Build a ROC Statutory-Audit PBC & Lead-Schedule Pack:**

# Build a ROC Statutory-Audit PBC & Lead-Schedule Pack (Portugal)

## Skill: Convert a trial balance and engagement scope into a ROC statutory-audit support pack

**Region:** Portugal
**Category:** Audit & Assurance — ROC statutory audit support (ISA / OROC)
**Does:** Takes the period-end trial balance and engagement scope for a Portuguese statutory audit (Certificação Legal das Contas by a ROC / SROC) and produces a combined **PBC request list + lead-schedule pack** (CSV + JSON) — supporting-document requests mapped to financial-statement captions and assertions, with current/prior balances, year-on-year movements and a materiality focus flag.
**Schema version:** Generic statutory-audit working-paper schema (ISA as adopted in Portugal / OROC; aligns with the Certificação Legal das Contas). Not a regulator-filed format.

> The AI assembles the request list and lead schedules a ROC uses to plan the statutory audit; it does not issue the Certificação Legal das Contas or conclude on any balance. Scope, materiality and the grouping map are confirmed by the ROC. Items are in Portuguese FS-caption terms where useful.

---

## When this applies

- A Portuguese statutory audit (legal certification of accounts) at planning, where the ROC requests support from the entity and groups the TB to the IES/SNC captions.
- Output is one pack: a PBC request list plus lead schedules tying to the financial statements.
- Excluded: the audit opinion / Certificação Legal das Contas, substantive testing, and the SAF-T (PT) tax files (see the SAF-T skills).

---

## Build procedure

1. **Read the source.** Accept the engagement scope (entity NIF, period-end, framework SNC/IFRS, materiality) and the current + prior trial balance (CSV/JSON). Optionally a grouping map. Parse all accounts.
2. **Group & request.** Map each account to an SNC/IFRS FS caption; for each material caption derive the standard PBC items (reconciliations, listings, agreements, confirmations) and standing items (atas/minutes, related parties, going concern, subsequent events). If period-end or framework is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`; NIF → 9 digits; amounts → dot decimal, 2 decimals (debit positive). Stable ids `AREA-NN`.
4. **Compute.** Per caption: current total, prior total, movement, movement %; flag `> performance materiality` or `|movement %| ≥ 25%` as focus.
5. **Reconcile.** Σ caption totals = TB net; surface any out-of-balance. Every material account maps to ≥1 PBC item.
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → pack field map

| From the source | → Target field |
|---|---|
| Entity NIF / name | `meta.nif`, `meta.entity` |
| Period-end / framework | `meta.periodEnd`, `meta.framework` |
| Performance materiality | `meta.performanceMateriality` |
| TB account / description | `schedules[].lines[].account`, `description` |
| Current / prior balance | `schedules[].lines[].current`, `prior` |
| FS caption | `schedules[].caption` |
| Caption subtotal / movement | `schedules[].current`, `prior`, `movement`, `movementPct` |
| Focus flag | `schedules[].flag` |
| PBC request item | `pbc[].request`, `pbc[].fsArea`, `pbc[].assertions` |
| Owner / due date / status | `pbc[].owner`, `dueDate`, `status` |

---

## Document structure

```
ROCAuditPack
├── meta (entity, nif, periodEnd, framework, performanceMateriality, fieldworkStart)
├── schedules[]  (one per FS caption — lead schedule)
│   ├── caption / current / prior / movement / movementPct / flag
│   └── lines[] (account, description, current, prior)
├── pbc[]  (request list)
│   ├── itemId / fsArea / caption / request / assertions[] / format / owner / dueDate / status
└── summary (totalCurrent, totalPrior, inBalance, focusCount, pbcCount)
```

---

## Code tables

### FS caption codes (`fsArea`) — SNC oriented

| Code | Caption |
|---|---|
| `CAIXA` | Caixa e depósitos bancários (cash & bank) |
| `CLI` | Clientes (trade receivables) |
| `INV` | Inventários (inventory) |
| `AFT` | Ativos fixos tangíveis / intangíveis |
| `FORN` | Fornecedores (trade payables) |
| `FIN` | Financiamentos obtidos (borrowings) |
| `CP` | Capital próprio (equity) |
| `REND` | Rendimentos / vendas (revenue) |
| `GASTOS` | Gastos com pessoal (payroll) |
| `IMP` | Impostos (taxes — IRC/IVA) |
| `GERAL` | Entity-level / standing items |

### Assertion codes (`assertions`)

| Code | Assertion |
|---|---|
| `E` | Existência / ocorrência |
| `C` | Plenitude (completeness) |
| `DO` | Direitos e obrigações |
| `VA` | Valorização / exatidão |
| `AD` | Apresentação e divulgação |
| `CT` | Cut-off |

---

## Calculation rules

- **Caption subtotal** = Σ grouped account balances (signed); **movement** = current − prior; **movement %** = movement ÷ |prior|, 1 dp, blank when prior = 0.
- **Focus flag** = `Focus` if |caption current| > performance materiality OR |movement %| ≥ 25%.
- **Coverage:** every account ≥ performance materiality maps to ≥1 PBC item; uncovered accounts listed as a gap.
- **Tie-out:** `totalCurrent` = Σ caption current = TB net; `inBalance` true when the full TB nets to zero. Recompute everything.

---

## Worked example (end-to-end)

### Input — scope + trial balance (extract)

```
Entidade: Exemplo Comercio Lda | NIF 501234567 | Fim de exercício: 2025-12-31
Referencial: SNC | Materialidade de execução: 30.000 | Início trabalho de campo: 2026-03-09
Balancete (extrato):
  21 Clientes ............. 612.300 (PY 470.000)
  31 Inventários .......... 305.000 (PY 298.000)
  71 Vendas ............. 4.180.000 (PY 3.900.000)
Contacto: Diretora Financeira = M. Sousa
```

### After extraction + normalization (intermediate)

```json
{
  "nif": "501234567", "periodEnd": "2025-12-31", "framework": "SNC", "performanceMateriality": 30000,
  "captions": [
    { "fsArea": "CLI", "current": 612300.00, "prior": 470000.00 },
    { "fsArea": "INV", "current": 305000.00, "prior": 298000.00 },
    { "fsArea": "REND", "current": 4180000.00, "prior": 3900000.00 }
  ]
}
```

### Output — ROC audit pack (JSON)

```json
{
  "meta": { "entity": "Exemplo Comercio Lda", "nif": "501234567", "periodEnd": "2025-12-31",
            "framework": "SNC", "performanceMateriality": 30000, "fieldworkStart": "2026-03-09" },
  "schedules": [
    { "caption": "Clientes", "current": 612300.00, "prior": 470000.00,
      "movement": 142300.00, "movementPct": 30.3, "flag": "Focus",
      "lines": [ { "account": "21", "description": "Clientes", "current": 612300.00, "prior": 470000.00 } ] },
    { "caption": "Inventários", "current": 305000.00, "prior": 298000.00,
      "movement": 7000.00, "movementPct": 2.3, "flag": "Focus",
      "lines": [ { "account": "31", "description": "Inventários", "current": 305000.00, "prior": 298000.00 } ] },
    { "caption": "Vendas", "current": 4180000.00, "prior": 3900000.00,
      "movement": 280000.00, "movementPct": 7.2, "flag": "Focus",
      "lines": [ { "account": "71", "description": "Vendas", "current": 4180000.00, "prior": 3900000.00 } ] }
  ],
  "pbc": [
    { "itemId": "CLI-01", "fsArea": "CLI", "caption": "Clientes",
      "request": "Balancete de clientes (antiguidade de saldos) reconciliado ao razão", "assertions": ["E","VA","CT"],
      "format": "Excel", "owner": "M. Sousa", "dueDate": "2026-03-02", "status": "Requested" },
    { "itemId": "CLI-02", "fsArea": "CLI", "caption": "Clientes",
      "request": "Lista de clientes para pedidos de confirmação externa", "assertions": ["E","DO"],
      "format": "Excel", "owner": "M. Sousa", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "INV-01", "fsArea": "INV", "caption": "Inventários",
      "request": "Instruções e folhas de contagem física de inventário", "assertions": ["E","C","VA"],
      "format": "PDF", "owner": "M. Sousa", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "REND-01", "fsArea": "REND", "caption": "Vendas",
      "request": "Vendas por mês com detalhe de corte de operações no fecho", "assertions": ["C","CT","VA"],
      "format": "Excel", "owner": "M. Sousa", "dueDate": "2026-03-02", "status": "Requested" },
    { "itemId": "GERAL-01", "fsArea": "GERAL", "caption": "Governação",
      "request": "Atas da assembleia geral e da gerência do período e até à data", "assertions": ["AD"],
      "format": "PDF", "owner": "M. Sousa", "dueDate": "2026-03-02", "status": "Requested" }
  ],
  "summary": { "totalCurrent": 5097300.00, "totalPrior": 4668000.00, "inBalance": false, "focusCount": 3, "pbcCount": 5 }
}
```

Normalisations shown: NIF 9 digits; amounts `612.300` → `612300.00`; Clientes movement `612300 − 470000 = 142300.00`, movement % `30.3%` → `Focus`; each material caption maps to ≥1 PBC item; confirmation list (`CLI-02`) and inventory count (`INV-01`) given earlier due dates (critical path); governance standing item added under `GERAL`. (`inBalance:false` because only a P&L/asset extract is shown, not the full TB.)

---

## Validation checklist

- [ ] Scope fields extracted (entity, NIF, period-end, framework SNC/IFRS, materiality); AI asked if any missing
- [ ] Every account ≥ performance materiality maps to ≥1 PBC item (gaps flagged, not dropped)
- [ ] Lead-schedule caption subtotals = Σ grouped accounts; movement and movement % recomputed
- [ ] Focus flag set on captions over materiality or with ≥25% movement
- [ ] PBC items have area, assertions, owner and due date; confirmations/inventory count on the critical path
- [ ] Standing items present (atas, related parties, going concern, subsequent events)
- [ ] NIF 9 digits; dates `YYYY-MM-DD`; amounts 2dp; CSV and JSON agree; summary counts recomputed

---

*Last updated: 2026-06-23 — verify the engagement framework (SNC/IFRS), the OROC/ISA requirements and the firm's PBC template; assertion sets and caption mapping are the ROC's to confirm.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Monthly SAF-T (PT) Billing File (AT)

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `352f123d-b80e-4c50-b1a2-4444007eac7c`

Convert a month's issued invoices into the SAF-T (PT) billing AuditFile XML communicated to the Portuguese tax authority (AT) — Header (TaxAccountingBasis F), MasterFiles (customers, products, IVA tax table) and SalesInvoices with ATCUD, document hash, special-regime flags and per-rate totals; schema v1.04_01, with a worked example


**Full skill instructions — Build the Monthly SAF-T (PT) Billing File (AT):**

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
| Document hash | `Invoice/Hash` |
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
            ├── InvoiceNo / ATCUD / Hash / InvoiceType
            ├── SpecialRegimes (SelfBillingIndicator, CashVATSchemeIndicator, ThirdPartiesBillingIndicator)
            ├── InvoiceDate / SystemEntryDate / CustomerID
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
Empresa: Exemplo Comercio Lda, NIF 501234567
Periodo: 2026-05 (2026-05-01 .. 2026-05-31), EUR
Fatura FT SerieA/00045, ATCUD AAJ4F3D9-45, data 2026-05-12
  Cliente: NIF 502987654 "Cliente Beta Lda"
  Linha 1: artigo P001 "Servico", qtd 1, preco 1.000,00, IVA 23% = 230,00
  Hash (software certificado): a1B2c3...==
```

### After extraction + normalization (intermediate)

```json
{
  "company": { "name": "Exemplo Comercio Lda", "nif": "501234567" },
  "period": { "fiscalYear": "2026", "start": "2026-05-01", "end": "2026-05-31", "currency": "EUR" },
  "customer": { "id": "C-502987654", "nif": "502987654", "name": "Cliente Beta Lda" },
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
    <CompanyID>501234567</CompanyID>
    <TaxRegistrationNumber>501234567</TaxRegistrationNumber>
    <TaxAccountingBasis>F</TaxAccountingBasis>
    <CompanyName>Exemplo Comercio Lda</CompanyName>
    <FiscalYear>2026</FiscalYear>
    <StartDate>2026-05-01</StartDate>
    <EndDate>2026-05-31</EndDate>
    <CurrencyCode>EUR</CurrencyCode>
    <DateCreated>2026-06-23</DateCreated>
    <TaxEntity>Global</TaxEntity>
  </Header>
  <MasterFiles>
    <Customer>
      <CustomerID>C-502987654</CustomerID>
      <AccountID>Desconhecido</AccountID>
      <CustomerTaxID>502987654</CustomerTaxID>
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
        <Hash>a1B2c3...==</Hash>
        <InvoiceType>FT</InvoiceType>
        <SpecialRegimes>
          <SelfBillingIndicator>0</SelfBillingIndicator>
          <CashVATSchemeIndicator>0</CashVATSchemeIndicator>
          <ThirdPartiesBillingIndicator>0</ThirdPartiesBillingIndicator>
        </SpecialRegimes>
        <InvoiceDate>2026-05-12</InvoiceDate>
        <SystemEntryDate>2026-05-12T10:14:00</SystemEntryDate>
        <CustomerID>C-502987654</CustomerID>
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

Normalisations shown: NIF kept 9 digits (`501234567`); amounts `1.000,00` → `1000.00`; IVA mapped `23%` → `TaxCode NOR`; line tax `1000.00 × 23% = 230.00`; document `GrossTotal = 1000.00 + 230.00 = 1230.00`; control totals `NumberOfEntries 1`, `TotalCredit 1000.00`; `ATCUD` and `Hash` carried verbatim from the certified software. Validated against AT's XSD and submitted via the AT portal.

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

*Last updated: 2026-06-23 — verify the active SAF-T (PT) schema version (v1.04_01), ATCUD/series rules and the AT communication deadline before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the SAF-T (PT) File

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `bd4effc2-1fe6-4895-918e-8dfed38bf15c`

Convert invoicing and accounting data into the Portuguese SAF-T (PT) XML for the AT — Header, MasterFiles, GeneralLedgerEntries and SourceDocuments, ATCUD series codes, document hash chain, and taxonomy codes


**Full skill instructions — Build the SAF-T (PT) File:**

# Build the SAF-T (PT) File (Standard Audit File for Tax — Portugal)

## Skill: Convert invoicing and accounting data into the SAF-T (PT) XML

**Region:** Portugal
**Category:** SAF-T (PT) — Standard Audit File for Tax, Autoridade Tributária e Aduaneira (AT)
**Does:** Takes a firm's invoicing and/or accounting data and produces the **AuditFile** XML defined by the Portuguese SAF-T (PT) schema — Header, MasterFiles (Customers, Products, TaxTable), GeneralLedgerEntries, and SourceDocuments/SalesInvoices, with each invoice carrying its **ATCUD**, the **4-character document Hash** from the certified signature chain, and the **TaxCountryRegion/TaxCode** breakdown.
**Schema version:** `urn:OECD:StandardAuditFile-Tax:PT_1.04_01` (Portaria n.º 302/2016, current AT XSD `SAFTPT1.04_01.xsd`)

> The SAF-T (PT) is an **AT-prescribed audit/reporting file**, not a real-time message. The monthly **billing SAF-T** (only Header + MasterFiles/Customers/Products/TaxTable + SourceDocuments/SalesInvoices) must be submitted on the *Portal das Finanças* (e-Fatura / "Comunicação de faturas por SAF-T") by the **5th of the month following issue**; the full **accounting SAF-T** (adding GeneralLedgerEntries and MovementOfGoods/WorkingDocuments/Payments) is generated **annually** on request or for an inspection (IES support). The AI assembles the XML from already-certified records — it cannot generate a valid invoice **Hash**, which is produced by the certified billing software's RSA-SHA-1 signature chain. Validate against the current `SAFTPT1.04_01.xsd` before submission.

---

## When this applies

- Any taxpayer using certified invoicing software in Portugal must export issued invoices monthly as a **billing SAF-T (PT)** for the AT (`SAFTmode` = billing). This is the most common case and the focus of the worked example.
- Organised-accounts taxpayers must be able to produce the **full accounting SAF-T (PT)** (`SAFTmode` = accounting) covering `GeneralLedgerEntries`, supporting the annual IES/DA declaration.
- An **integrated** export (`SAFTmode` = integrated) combines both.
- Excluded: simplified-regime taxpayers below the certification threshold (who may report invoices manually on e-Fatura), and non-Portuguese establishments without a Portuguese NIF.

---

## Conversion procedure

1. **Read the source.** Accept the invoicing/accounting export as CSV, JSON, the ERP's own XML, or pasted text. Parse customers, products, tax rates, and each invoice with its lines. For an accounting SAF-T also read the journal/ledger entries.
2. **Extract fields.** For every invoice capture: number (`InvoiceNo` in the form `Type Series/Seq`, e.g. `FT A/123`), `ATCUD`, `InvoiceDate`, `InvoiceType`, customer ID, each line's quantity/unit price/tax, and the document totals. For each customer/product build the MasterFiles entries. If any required field — especially the **ATCUD** or the line **Hash** chain — is missing, stop and ask; never invent them.
3. **Normalize.** Dates → `YYYY-MM-DD`; date-times → `YYYY-MM-DDThh:mm:ss`; the Portuguese NIF is 9 digits, prefixed in `CustomerTaxID`/`SupplierTaxID` only where the schema's country-qualified ID is used; amounts → dot decimal, generally 2 decimals (unit prices may carry up to the schema-allowed precision); `TaxCountryRegion` = `PT` (or `PT-AC` Açores / `PT-MA` Madeira); `TaxPercentage` as a plain number (`23`, `13`, `6`, `0`).
4. **Compute.** Recompute every line `CreditAmount` (net), per-rate tax, `DocumentTotals/TaxPayable`, `NetTotal`, and `GrossTotal`; reconcile against the source and flag mismatches. Do **not** recompute the cryptographic `Hash` — copy the certified value verbatim (4-char `Hash` field is the 1st, 11th, 21st and 31st character of the full Base64 signature).
5. **Emit the output.** Build the `AuditFile` per the structure below. For a billing SAF-T omit `GeneralLedgerEntries`, `MovementOfGoods`, `WorkingDocuments`, and `Payments` unless present; always include `Header`, `MasterFiles`, and `SourceDocuments/SalesInvoices`.
6. **Validate.** Work through the checklist; confirm `TaxRegistrationNumber`, `TaxEntity`, `SAFTmode`, and per-invoice `ATCUD`/`Hash` are present and well-formed.

---

## Source → SAF-T (PT) field map

| From the source | → Target element / field |
|---|---|
| Schema URN (fixed) | `AuditFileVersion` (`1.04_01`) |
| Company NIF | `Header/TaxRegistrationNumber` |
| Tax authority country | `Header/TaxAccountingBasis`, `Header/CompanyID` |
| Reporting accounting basis (F billing / C accounting / I integrated…) | `Header/TaxAccountingBasis` |
| Company name | `Header/CompanyName` |
| Fiscal year + period | `Header/FiscalYear`, `Header/StartDate`, `Header/EndDate` |
| Currency (EUR) | `Header/CurrencyCode` |
| Date file created | `Header/DateCreated` |
| Software certificate no. | `Header/ProductID`, `Header/SoftwareCertificateNumber` |
| Reporting mode | `Header/...` plus `SAFTmode` on `SourceDocuments` context |
| Customer ID / name / NIF | `MasterFiles/Customer/CustomerID`, `CompanyName`, `CustomerTaxID` |
| Product code / description | `MasterFiles/Product/ProductCode`, `ProductDescription` |
| Tax rate row | `MasterFiles/TaxTable/TaxTableEntry` (`TaxType`, `TaxCountryRegion`, `TaxCode`, `TaxPercentage`) |
| Invoice number (`Type Series/Seq`) | `SalesInvoices/Invoice/InvoiceNo` |
| ATCUD (validation code-series + seq) | `SalesInvoices/Invoice/ATCUD` |
| Signature hash (4 chars) | `SalesInvoices/Invoice/Hash` |
| Invoice status + date | `DocumentStatus/InvoiceStatus`, `InvoiceStatusDate` |
| Invoice date | `Invoice/InvoiceDate` |
| Invoice type (FT, FS, FR, ND, NC…) | `Invoice/InvoiceType` |
| Customer on the invoice | `Invoice/CustomerID` |
| Line number / product / qty / net | `Line/LineNumber`, `ProductCode`, `Quantity`, `CreditAmount` |
| Line tax (region/code/%) | `Line/Tax/TaxType`, `TaxCountryRegion`, `TaxCode`, `TaxPercentage` |
| Invoice tax / net / gross totals | `DocumentTotals/TaxPayable`, `NetTotal`, `GrossTotal` |

Every required output element appears above. Repeat `Customer`, `Product`, `TaxTableEntry`, `Invoice`, and `Line` once per occurrence.

---

## Document structure

```
AuditFile (xmlns urn:OECD:StandardAuditFile-Tax:PT_1.04_01)
├── Header                                        (once)
│   ├── AuditFileVersion                          (1.04_01)
│   ├── CompanyID
│   ├── TaxRegistrationNumber                     (9-digit NIF)
│   ├── TaxAccountingBasis                        (F | C | I | S | P | R | E | T)
│   ├── CompanyName
│   ├── BusinessName / CompanyAddress
│   ├── FiscalYear / StartDate / EndDate
│   ├── CurrencyCode                              (EUR)
│   ├── DateCreated
│   ├── TaxEntity                                 (Global / cost-centre id)
│   ├── ProductCompanyTaxID
│   ├── SoftwareCertificateNumber                 (AT certificate number)
│   ├── ProductID                                 (Product/Producer)
│   └── ProductVersion
├── MasterFiles                                   (once)
│   ├── Customer ...                              (one per customer)
│   ├── Product ...                               (one per product/service)
│   └── TaxTable
│       └── TaxTableEntry ...                     (one per TaxCountryRegion + TaxCode + %)
├── GeneralLedgerEntries                          (accounting SAF-T only — omit for billing)
│   └── Journal / Transaction ...
└── SourceDocuments                               (once)
    └── SalesInvoices
        ├── NumberOfEntries
        ├── TotalDebit
        ├── TotalCredit
        └── Invoice ...                           (one per invoice)
            ├── InvoiceNo                          (e.g. "FT A/123")
            ├── ATCUD                              (validation-code-series + "-" + seq)
            ├── DocumentStatus (InvoiceStatus / InvoiceStatusDate / SourceID / SourceBilling)
            ├── Hash                               (4 chars from RSA-SHA-1 signature chain)
            ├── HashControl
            ├── Period                             (month 1–12)
            ├── InvoiceDate
            ├── InvoiceType                         (FT, FS, FR, ND, NC…)
            ├── SpecialRegimes (SelfBillingIndicator / CashVATSchemeIndicator / ThirdPartiesBillingIndicator)
            ├── SourceID / SystemEntryDate
            ├── CustomerID
            ├── Line ...                            (one per line)
            │   ├── LineNumber
            │   ├── ProductCode / ProductDescription / Quantity / UnitOfMeasure / UnitPrice
            │   ├── TaxPointDate
            │   ├── Description
            │   ├── CreditAmount   (or DebitAmount on credit notes)
            │   └── Tax (TaxType / TaxCountryRegion / TaxCode / TaxPercentage)
            └── DocumentTotals (TaxPayable / NetTotal / GrossTotal)
```

Notes: `MasterFiles/TaxTable` is mandatory in every variant. `GeneralLedgerEntries` appears only when `TaxAccountingBasis` indicates accounting/integrated. Exempt lines carry `TaxCode` `ISE` with `TaxPercentage` `0` and a `TaxExemptionReason` + `TaxExemptionCode` (e.g. `M07`) on the line.

---

## Code tables

### `TaxAccountingBasis` (Header — the "SAFTmode")

| Code | Meaning |
|---|---|
| `F` | Faturação (billing-only SAF-T) |
| `C` | Contabilidade (accounting) |
| `I` | Contabilidade integrada com faturação (integrated) |
| `S` | Autofaturação (self-billing) |
| `P` | Faturação parcial |
| `R` | Recibos (receipts) |
| `E` | Contabilidade emitida por terceiros |
| `T` | Documentos de transporte |

### `InvoiceType`

| Code | Meaning |
|---|---|
| `FT` | Fatura (invoice, art. 36.º CIVA) |
| `FS` | Fatura simplificada (art. 40.º CIVA) |
| `FR` | Fatura-recibo |
| `ND` | Nota de débito (debit note) |
| `NC` | Nota de crédito (credit note) |
| `VD` | Venda a dinheiro (legacy cash sale) |

### `TaxType` and `TaxCode`

| `TaxType` | Meaning |
|---|---|
| `IVA` | Imposto sobre o Valor Acrescentado (VAT) |
| `IS` | Imposto do Selo (stamp duty) |
| `NS` | Não sujeito (not subject) |

| `TaxCountryRegion` | Region |
|---|---|
| `PT` | Mainland Portugal |
| `PT-AC` | Açores |
| `PT-MA` | Madeira |

| `TaxCode` | Mainland % | Meaning |
|---|---|---|
| `NOR` | 23 | Taxa normal (standard) |
| `INT` | 13 | Taxa intermédia (intermediate) |
| `RED` | 6 | Taxa reduzida (reduced) |
| `ISE` | 0 | Isento (exempt — needs `TaxExemptionCode`/`Reason`) |

### Selected `TaxExemptionCode` (when `TaxCode` = `ISE`)

| Code | Meaning |
|---|---|
| `M07` | Isento art.º 9.º do CIVA |
| `M16` | Isento art.º 14.º do RITI (intra-EU supply) |
| `M40` | IVA – autoliquidação (reverse charge) |

---

## Calculation rules

- **Line net** (`CreditAmount`) = `Quantity` × `UnitPrice` (less any line discount), rounded to 2 decimals.
- **Line VAT** = line net × `TaxPercentage` ÷ 100, rounded to 2 decimals.
- **DocumentTotals/TaxPayable** = Σ line VAT across all rates, 2 decimals.
- **DocumentTotals/NetTotal** = Σ line net (CreditAmount), 2 decimals.
- **DocumentTotals/GrossTotal** = `NetTotal` + `TaxPayable`, 2 decimals.
- `SalesInvoices/TotalCredit` = Σ all invoices' net credit; `TotalDebit` = Σ debit (credit notes); `NumberOfEntries` = count of `Invoice` elements.
- **Hash (4 chars):** characters at positions 1, 11, 21, 31 of the full Base64 RSA-SHA-1 signature of `InvoiceDate;SystemEntryDate;InvoiceNo;GrossTotal;PreviousHash`. **Never recompute or guess** — copy from the certified software. Flag if absent.
- **ATCUD** = `<validation-code-of-series>-<sequential number within series>` (e.g. `AAJFF7VFKR-123`). The validation code is issued by the AT per series; the sequence equals the numeric part of `InvoiceNo`.
- Amounts in EUR, dot decimal, 2 decimals, no thousands separators.

---

## Worked example (end-to-end billing SAF-T fragment)

**Exemplo Comércio Lda** (NIF `501234567`, AT software certificate `1234`) issues one full invoice **`FT A/123`** on **2026-06-05** to customer **Cliente Final Lda** (NIF `502345678`): 1 unit of product `P001` ("Serviço de consultoria") at net `1000.00`, VAT `NOR 23%` → `TaxPayable 230.00`, `GrossTotal 1230.00`. Series `A` has AT validation code `AAJFF7VFKR`, so `ATCUD` = `AAJFF7VFKR-123`. The certified signature's 4-char `Hash` is `JpRm`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:PT_1.04_01" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="urn:OECD:StandardAuditFile-Tax:PT_1.04_01 SAFTPT1.04_01.xsd">
  <Header>
    <AuditFileVersion>1.04_01</AuditFileVersion>
    <CompanyID>501234567</CompanyID>
    <TaxRegistrationNumber>501234567</TaxRegistrationNumber>
    <TaxAccountingBasis>F</TaxAccountingBasis>
    <CompanyName>Exemplo Comercio Lda</CompanyName>
    <CompanyAddress>
      <AddressDetail>Rua das Flores 10</AddressDetail>
      <City>Lisboa</City>
      <PostalCode>1200-001</PostalCode>
      <Country>PT</Country>
    </CompanyAddress>
    <FiscalYear>2026</FiscalYear>
    <StartDate>2026-06-01</StartDate>
    <EndDate>2026-06-30</EndDate>
    <CurrencyCode>EUR</CurrencyCode>
    <DateCreated>2026-07-02</DateCreated>
    <TaxEntity>Global</TaxEntity>
    <ProductCompanyTaxID>509999999</ProductCompanyTaxID>
    <SoftwareCertificateNumber>1234</SoftwareCertificateNumber>
    <ProductID>FaturaPro/Exemplo Software Lda</ProductID>
    <ProductVersion>3.2</ProductVersion>
  </Header>
  <MasterFiles>
    <Customer>
      <CustomerID>C001</CustomerID>
      <AccountID>Desconhecido</AccountID>
      <CustomerTaxID>502345678</CustomerTaxID>
      <CompanyName>Cliente Final Lda</CompanyName>
      <BillingAddress>
        <AddressDetail>Avenida Central 22</AddressDetail>
        <City>Porto</City>
        <PostalCode>4000-002</PostalCode>
        <Country>PT</Country>
      </BillingAddress>
      <SelfBillingIndicator>0</SelfBillingIndicator>
    </Customer>
    <Product>
      <ProductType>S</ProductType>
      <ProductCode>P001</ProductCode>
      <ProductDescription>Servico de consultoria</ProductDescription>
      <ProductNumberCode>P001</ProductNumberCode>
    </Product>
    <TaxTable>
      <TaxTableEntry>
        <TaxType>IVA</TaxType>
        <TaxCountryRegion>PT</TaxCountryRegion>
        <TaxCode>NOR</TaxCode>
        <Description>Taxa normal IVA 23%</Description>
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
        <InvoiceNo>FT A/123</InvoiceNo>
        <ATCUD>AAJFF7VFKR-123</ATCUD>
        <DocumentStatus>
          <InvoiceStatus>N</InvoiceStatus>
          <InvoiceStatusDate>2026-06-05T10:15:00</InvoiceStatusDate>
          <SourceID>admin</SourceID>
          <SourceBilling>P</SourceBilling>
        </DocumentStatus>
        <Hash>JpRm</Hash>
        <HashControl>1</HashControl>
        <Period>6</Period>
        <InvoiceDate>2026-06-05</InvoiceDate>
        <InvoiceType>FT</InvoiceType>
        <SpecialRegimes>
          <SelfBillingIndicator>0</SelfBillingIndicator>
          <CashVATSchemeIndicator>0</CashVATSchemeIndicator>
          <ThirdPartiesBillingIndicator>0</ThirdPartiesBillingIndicator>
        </SpecialRegimes>
        <SourceID>admin</SourceID>
        <SystemEntryDate>2026-06-05T10:15:00</SystemEntryDate>
        <CustomerID>C001</CustomerID>
        <Line>
          <LineNumber>1</LineNumber>
          <ProductCode>P001</ProductCode>
          <ProductDescription>Servico de consultoria</ProductDescription>
          <Quantity>1.00</Quantity>
          <UnitOfMeasure>UN</UnitOfMeasure>
          <UnitPrice>1000.00</UnitPrice>
          <TaxPointDate>2026-06-05</TaxPointDate>
          <Description>Servico de consultoria - junho 2026</Description>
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

Normalisations shown: `TaxAccountingBasis` `F` (billing-only SAF-T, so `GeneralLedgerEntries` omitted); date `05/06/2026` → `2026-06-05`; status timestamp → `2026-06-05T10:15:00`; rate `23%` → `23.00`; `Line VAT` recomputed `1000.00 × 23% = 230.00`; `NetTotal` `1000.00`; `GrossTotal` `1000.00 + 230.00 = 1230.00`; `ATCUD` formed as `AAJFF7VFKR-123`; the 4-char `Hash` `JpRm` copied verbatim from the certified signature (not recomputed). This file is uploaded on the *Portal das Finanças* via the SAF-T invoice-communication channel by the 5th of the following month.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented NIFs, ATCUDs, dates, or amounts)
- [ ] Root `AuditFile` namespace = `urn:OECD:StandardAuditFile-Tax:PT_1.04_01`; `AuditFileVersion` = `1.04_01`
- [ ] `TaxAccountingBasis` (SAFTmode) correct: `F` for billing-only (no `GeneralLedgerEntries`), `C`/`I` for accounting
- [ ] `Header` carries `TaxRegistrationNumber` (9-digit NIF), `FiscalYear`, `StartDate`/`EndDate`, `SoftwareCertificateNumber`, `ProductID`
- [ ] `MasterFiles/TaxTable` present with a `TaxTableEntry` for every `TaxCountryRegion` + `TaxCode` used
- [ ] Each `Invoice` has `InvoiceNo` (`Type Series/Seq`), a well-formed `ATCUD` (`validation-code-series`-`seq`), and the certified 4-char `Hash`
- [ ] `InvoiceType` and per-line `TaxType`/`TaxCountryRegion`/`TaxCode` are valid codes; exempt lines carry `TaxExemptionCode`/`Reason`
- [ ] Line VAT = net × `TaxPercentage` ÷ 100; `TaxPayable`, `NetTotal`, `GrossTotal` recomputed and reconciled, mismatches flagged
- [ ] `NumberOfEntries` = count of invoices; `TotalCredit`/`TotalDebit` reconcile with the lines
- [ ] Amounts EUR dot-decimal 2dp; dates `YYYY-MM-DD`, timestamps `YYYY-MM-DDThh:mm:ss`
- [ ] File validates against the current `SAFTPT1.04_01.xsd` before upload to the Portal das Finanças

---

*Last updated: 2026-06-13 — verify the active SAF-T (PT) schema version (currently 1.04_01), the AT TaxCode/TaxExemptionCode lists, the ATCUD/series rules, and the monthly billing-SAF-T submission deadline against the current AT specification before use.*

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
