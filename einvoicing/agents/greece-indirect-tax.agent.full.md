# Agent: Greece Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Greece: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Greece  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 3  
**Agent ID:** `2401f967-9861-5a2a-b8f3-17205c9b6d44`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Greece Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a myDATA Expenses Classification; Build a myDATA Invoice Document; Build the Greek Periodic VAT Return (F2).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a myDATA Expenses Classification

**Type:** Skill  
**Region:** greece  
**Skill ID:** `b96e85cb-c2a3-4609-a46e-d7b423b70321`

Convert received purchase invoices into the AADE ExpensesClassificationsDoc XML — E3 and VAT-deduction codes per line, keyed by MARK, reconciled to the F2 input-VAT boxes

**Full skill instructions — Build a myDATA Expenses Classification:**

# Build a myDATA Expenses Classification (AADE)

## Skill: Convert received purchase invoices into an AADE myDATA ExpensesClassificationsDoc XML

**Region:** Greece (Ελλάδα)
**Category:** E-invoicing / VAT — myDATA (AADE), expenses classification of received documents
**Does:** Takes the documents a business **received** (purchase invoices already transmitted to myDATA by the issuers, identified by their **MARK**) and produces the **ExpensesClassificationsDoc** XML that classifies each line for E3 (expense category) and VAT deduction, ready for the `SendExpensesClassification` REST call.
**Schema version:** AADE myDATA REST API — `ExpensesClassificationsDoc` (expenses-classification value lists per the current AADE publication)

> Income classification travels **on** the issuer's invoice (see `build-mydata-invoice.md`); expenses classification is the **counterparty's job, after the fact**: the buyer fetches what suppliers reported against its VAT number (`RequestDocs`), then answers with per-line E3/VAT characterisations keyed by the invoice's **MARK**. The classification decides both the E3 form box and the **VAT deductibility** — misclassification propagates into the VAT return (`indirect-tax-trade/skills/build-vat-return-f2.md`), which AADE reconciles against the myDATA ledger. Value lists (`E3_…` codes, VAT categories) are versioned — validate against the current XSD/lists.

---

## When this applies

- Greek businesses classifying their **received** documents each period: supplier invoices (types `1.1`, `2.1`, retail `11.x`), credit notes, and self-issued documents where the buyer must classify.
- Also used to **reject** a wrongly attributed document (deviation/rejection flow) instead of classifying it.

---

## Conversion procedure

1. **Read the source.** Accept: the `RequestDocs` export of received invoices (XML/JSON with MARKs), the purchase ledger (CSV), or pasted supplier-invoice summaries. Join ledger rows to MARKs — the MARK is the key; if a document lacks one, it isn't in myDATA yet: **ask** before inventing anything.
2. **Extract per document:** MARK, issuer VAT, invoice type, and per line the net value, VAT amount, and VAT category.
3. **Decide each line's classification:**
   - **E3 type** (`classificationType`, e.g. `E3_102_001` merchandise purchases, `E3_585_xxx` services/fees) from the expense's nature;
   - **VAT classification** (`VAT_361` deductible input VAT on domestic purchases … `VAT_366` non-deductible) from deductibility.
   If the nature of an expense is unclear (mixed use, entertainment, vehicles), **ask** — deductibility rules are substantive, not clerical.
4. **Normalize:** amounts 2-decimal; the classification `amount` per line must equal the line's net value; VAT rows carry the VAT amount under the VAT classification category.
5. **Assemble one `expensesClassification` element per document** (invoiceMark + per-line `expensesClassificationDetailData`).
6. **Reconcile:** Σ classified net per document = document net total; Σ deductible VAT across the period feeds the F2 input-VAT boxes — carry the total forward.
7. **Emit the XML** per *Document structure*; submit via `SendExpensesClassification`; store the returned `classificationMark`.

---

## Source → ExpensesClassificationsDoc field map

| From the source | → Element |
|---|---|
| Invoice MARK (from RequestDocs) | `invoiceMark` |
| (returned) classification MARK | `classificationMark` — assigned by AADE, never generated |
| Line number | `lineNumber` |
| E3 expense category | `expensesClassificationDetailData/classificationType` (`E3_…`) |
| Classification category | `classificationCategory` (`category2_x`) |
| Line net value | `amount` |
| VAT deduction row | `classificationType` (`VAT_36x`) + `vatAmount` |
| Rejection (wrong recipient) | rejection/deviation elements per the current schema |

---

## Worked example (end-to-end)

### Input — purchase ledger row + RequestDocs match

```
Supplier: PROMITHEFTIS AE, VAT EL998877666, invoice TDA-551, 2026-05-06
MARK: 400001234567890
Line 1: office supplies, net 250.00, VAT 24% = 60.00  (fully deductible)
Line 2: client dinner, net 100.00, VAT 24% = 24.00    (non-deductible VAT)
```

### After extraction + normalization (intermediate)

```json
{
  "documents": [{
    "mark": 400001234567890,
    "issuerVat": "998877666",
    "lines": [
      {"lineNumber": 1, "net": 250.00, "vat": 60.00,
       "e3": "E3_102_001", "category": "category2_1", "vatClass": "VAT_361"},
      {"lineNumber": 2, "net": 100.00, "vat": 24.00,
       "e3": "E3_585_016", "category": "category2_5", "vatClass": "VAT_366"}
    ],
    "checks": {"classifiedNet": 350.00, "documentNet": 350.00,
               "deductibleVat": 60.00, "nonDeductibleVat": 24.00}
  }]
}
```

### Output — ExpensesClassificationsDoc XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ExpensesClassificationsDoc xmlns="https://www.aade.gr/myDATA/expensesClassificaton/v1.0">
  <expensesInvoiceClassification>
    <invoiceMark>400001234567890</invoiceMark>
    <invoicesExpensesClassificationDetails>
      <lineNumber>1</lineNumber>
      <expensesClassificationDetailData>
        <classificationType>E3_102_001</classificationType>
        <classificationCategory>category2_1</classificationCategory>
        <amount>250.00</amount>
      </expensesClassificationDetailData>
      <expensesClassificationDetailData>
        <classificationType>VAT_361</classificationType>
        <amount>60.00</amount>
      </expensesClassificationDetailData>
    </invoicesExpensesClassificationDetails>
    <invoicesExpensesClassificationDetails>
      <lineNumber>2</lineNumber>
      <expensesClassificationDetailData>
        <classificationType>E3_585_016</classificationType>
        <classificationCategory>category2_5</classificationCategory>
        <amount>100.00</amount>
      </expensesClassificationDetailData>
      <expensesClassificationDetailData>
        <classificationType>VAT_366</classificationType>
        <amount>24.00</amount>
      </expensesClassificationDetailData>
    </invoicesExpensesClassificationDetails>
  </expensesInvoiceClassification>
</ExpensesClassificationsDoc>
```

Reconciliation shown: classified net (250.00 + 100.00) equals the document net; line 2's VAT is classified **non-deductible** (`VAT_366`), so only 60.00 flows to the F2 input-VAT box. The namespace/element casing follows the current AADE XSD — validate before sending; the `classificationMark` comes back from AADE.

---

## Document structure

```
ExpensesClassificationsDoc
└── expensesInvoiceClassification ...   (one per received document)
    ├── invoiceMark                     (the received invoice's MARK)
    └── invoicesExpensesClassificationDetails ...  (one per invoice line)
        ├── lineNumber
        └── expensesClassificationDetailData ...
            ├── classificationType     (E3_… or VAT_36x)
            ├── classificationCategory (category2_x — with E3 types)
            └── amount / vatAmount
```

---

## Code tables

### E3 expense classification types (headline)

| Code | Meaning |
|---|---|
| `E3_102_001` | Purchases of merchandise |
| `E3_202_001` | Purchases of raw materials |
| `E3_585_001` | Third-party fees & services |
| `E3_585_016` | Other operating expenses (incl. hospitality) |
| `E3_581_001` | Employee benefits (where classified via documents) |
| `E3_882_001` | Fixed-asset purchases |

### Classification categories: `category2_1` purchases of goods · `category2_3` services received · `category2_5` general expenses · `category2_7` fixed assets (per the current list)

### VAT classification (deduction) types

| Code | Meaning |
|---|---|
| `VAT_361` | Input VAT — domestic purchases & services, deductible |
| `VAT_362` | Input VAT — imports of goods |
| `VAT_363` | Input VAT — intra-EU acquisitions |
| `VAT_366` | Input VAT — non-deductible |

---

## Calculation rules

- Per line: E3 `amount` = line net; VAT row `amount`/`vatAmount` = line VAT under the matching `VAT_36x`.
- Per document: Σ E3 amounts = document net total; Σ VAT rows = document VAT total — both recomputed, mismatches flagged against the RequestDocs data.
- Per period: Σ `VAT_361/362/363` = deductible input VAT carried to the F2 return; `VAT_366` never does.
- Never classify a document without its MARK; never emit `classificationMark` on submission.

---

## Validation checklist

- [ ] Every classified document matched to a MARK from RequestDocs; unmatched ledger rows queried
- [ ] E3 types/categories and VAT classes taken from the current AADE value lists
- [ ] Deductibility decisions (vehicles, entertainment, mixed use) confirmed with the user, not assumed
- [ ] Per-document and per-line sums reconcile with the issuer-reported values; deviations flagged (or the rejection flow used)
- [ ] Period totals of deductible VAT recorded for the F2 reconciliation
- [ ] XML validates against the current ExpensesClassificationsDoc XSD; classificationMarks stored from the response

---

*Last updated: 2026-09-27 — verify the expenses-classification XSD version, E3/VAT value lists, and transmission deadlines against the current AADE myDATA documentation.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a myDATA Invoice Document

**Type:** Skill  
**Region:** greece  
**Skill ID:** `c09c9867-34d9-4c91-9602-8d7957951fe6`

Convert invoice data into an AADE myDATA InvoicesDoc XML — invoice type codes, issuer/counterpart VAT (afm), invoice lines with vatCategory, income classification (E3) categories, summary totals, and MARK/UID handling

**Full skill instructions — Build a myDATA Invoice Document:**

# Build a myDATA Invoice Document (AADE)

## Skill: Convert invoice data into an AADE myDATA InvoicesDoc XML

**Region:** Greece (Ελλάδα)
**Category:** E-invoicing / VAT — myDATA (my Digital Accounting and Tax Application), AADE (Independent Authority for Public Revenue)
**Does:** Takes invoice data and produces the **InvoicesDoc** XML for the AADE myDATA platform — one `invoice` element with `issuer`/`counterpart` VAT numbers, `invoiceHeader` (type code, series, AA, date), `invoiceDetails` lines (net value, VAT category, VAT amount, income classification), and `invoiceSummary` totals, ready for transmission to receive a **MARK** (Μοναδικός Αριθμός Καταχώρησης) and authentication code.
**Schema version:** AADE myDATA REST API — `InvoicesDoc` (myDATA XSD v1.0.x; income-classification value lists v1.0.x)

> The `InvoicesDoc` XML is submitted to the AADE myDATA `SendInvoices` REST endpoint with the entity's `aade-user-id` / subscription key; AADE returns the **MARK**, a **UID**, and an **authenticationCode**. The `mark`, `uid`, and `authenticationCode` elements are **assigned by AADE on transmission** — you generate them only when echoing a received response, never when first issuing. Transmission deadlines tighten under the **2026 mandatory B2B e-invoicing phase-in**. The AI builds the XML; validate against the current AADE myDATA XSD and value lists before sending.

---

## When this applies

- Greek businesses keeping accounting records must transmit their issued sales/expense documents to **myDATA**, either in real time (via certified e-invoicing provider / ERP) or via the AADE portal.
- This skill builds the **invoice transmission** XML (`InvoicesDoc`) for an issued document: B2B/B2G sales of goods (`1.1`), services (`2.1`), retail receipts (`11.x`), credit notes, and self-billing types.
- Under the **2026 phase-in**, B2B e-invoicing through certified providers becomes mandatory for an expanding set of taxpayers, shortening real-time transmission windows; classification of income (E3) and VAT remains required on every line.
- Excluded: payroll, the separate **expenses classification** (`ExpensesClassificationsDoc`) submissions for the counterpart, and pure payment-method (`PaymentsMethods`) documents.

---

## Conversion procedure

1. **Read the source.** Accept an invoice as CSV/JSON line listing, an ERP export, a PDF text layer, or pasted text. Capture issuer VAT, counterpart VAT + country, document type, series/number, date, each line's net value and VAT, and the income classification.
2. **Extract the header.** `issuer` (VAT `vatNumber`, `country` `GR`, `branch`), `counterpart` (VAT, country, branch — omit for retail to a private consumer), and `invoiceHeader` (`series`, `aa`, `issueDate`, `invoiceType`, `currency`).
3. **Validate identifiers.** The Greek AFM (`vatNumber`) is 9 digits; an EU counterpart carries its country code and VAT. If the issuer/counterpart VAT, the `invoiceType`, a `vatCategory`, or a `classificationCategory` is missing or ambiguous, **stop and ask** — do not invent a VAT number or guess a classification.
4. **Normalise.** `issueDate` to `YYYY-MM-DD`; amounts to dot-decimal 2 dp; `country` to ISO `GR`/EU codes; `vatCategory` to the AADE numeric code (`1`=24%, `2`=13%, `3`=6%, …); classification codes to the AADE value lists (`classificationType` `E3_561_001`, `classificationCategory` `category1_1`, …).
5. **Build invoiceDetails lines.** One `invoiceDetails` per line with `lineNumber`, `netValue`, `vatCategory`, `vatAmount`, and an `incomeClassification` (`classificationType`, `classificationCategory`, `amount`).
6. **Build the invoiceSummary.** Sum `totalNetValue`, `totalVatAmount`, `totalGrossValue`, and the rolled-up `incomeClassification` totals across all lines.
7. **Validate and reconcile.** Recompute each line's VAT and the summary totals; flag mismatches. Leave `mark`/`uid`/`authenticationCode` for AADE.
8. **Validate.** Work through the checklist; validate against the AADE myDATA XSD.

---

## Source → myDATA field map

| From the source | → Target element / field |
|---|---|
| Issuer VAT (AFM) | `invoice/issuer/vatNumber` |
| Issuer country | `issuer/country` (`GR`) |
| Issuer branch | `issuer/branch` (`0` = head office) |
| Counterpart VAT | `invoice/counterpart/vatNumber` |
| Counterpart country | `counterpart/country` |
| Counterpart branch | `counterpart/branch` |
| Invoice series | `invoiceHeader/series` |
| Invoice number (AA) | `invoiceHeader/aa` |
| Issue date | `invoiceHeader/issueDate` |
| Invoice type code | `invoiceHeader/invoiceType` (`1.1`, `2.1`, `11.1`, …) |
| Currency | `invoiceHeader/currency` (`EUR`) |
| VAT payment suspension flag | `invoiceHeader/vatPaymentSuspension` |
| Line number | `invoiceDetails/lineNumber` |
| Line net value | `invoiceDetails/netValue` |
| Line VAT category code | `invoiceDetails/vatCategory` |
| Line VAT amount | `invoiceDetails/vatAmount` |
| Income classification type | `invoiceDetails/incomeClassification/classificationType` (`E3_561_001`, …) |
| Income classification category | `incomeClassification/classificationCategory` (`category1_1`, …) |
| Classified amount | `incomeClassification/amount` |
| Total net value | `invoiceSummary/totalNetValue` |
| Total VAT amount | `invoiceSummary/totalVatAmount` |
| Total gross value | `invoiceSummary/totalGrossValue` |
| Summary income classification | `invoiceSummary/incomeClassification` |
| MARK (assigned by AADE) | `invoice/mark` |
| UID (assigned by AADE) | `invoice/uid` |
| Authentication code (AADE) | `invoice/authenticationCode` |

Repeat `invoiceDetails` once per line, and `incomeClassification` once per (type, category) within a line and within the summary.

---

## Document structure

```
InvoicesDoc  (xmlns http://www.aade.gr/myDATA/invoice/v1.0)
└── invoice *                                  (one per document)
    ├── uid                                    (assigned by AADE on transmission)
    ├── mark                                   (assigned by AADE — Μοναδικός Αριθμός Καταχώρησης)
    ├── authenticationCode                     (assigned by AADE)
    ├── issuer
    │   ├── vatNumber                          (9-digit AFM)
    │   ├── country                            (GR)
    │   └── branch                             (0 = head office)
    ├── counterpart                            (omit for retail to private consumer)
    │   ├── vatNumber
    │   ├── country
    │   └── branch
    ├── invoiceHeader
    │   ├── series
    │   ├── aa                                 (sequential number)
    │   ├── issueDate
    │   ├── invoiceType                        (1.1, 2.1, 11.1, 5.1 …)
    │   ├── currency                           (EUR)
    │   └── vatPaymentSuspension               (true/false)
    ├── invoiceDetails *                       (one per line)
    │   ├── lineNumber
    │   ├── netValue
    │   ├── vatCategory                        (1–8)
    │   ├── vatAmount
    │   └── incomeClassification
    │       ├── classificationType            (E3_xxx_xxx)
    │       ├── classificationCategory        (category1_1 …)
    │       └── amount
    └── invoiceSummary
        ├── totalNetValue
        ├── totalVatAmount
        ├── totalWithheldAmount
        ├── totalFeesAmount
        ├── totalStampDutyAmount
        ├── totalOtherTaxesAmount
        ├── totalDeductionsAmount
        ├── totalGrossValue
        └── incomeClassification *            (rolled-up per type+category)
```

Notes: `uid`/`mark`/`authenticationCode` are populated by AADE — leave them out (or empty) on first issue. `counterpart` is omitted for retail (`11.x`) sales to a private consumer. Credit notes (`5.1`/`5.2`) reference the original via `correlatedInvoices`.

---

## Code tables

### `invoiceType` (selected)

| Code | Meaning |
|---|---|
| `1.1` | Τιμολόγιο Πώλησης — sales invoice (goods) |
| `1.2` | Τιμολόγιο Πώλησης — intra-community supply |
| `1.3` | Τιμολόγιο Πώλησης — third-country (export) |
| `2.1` | Τιμολόγιο Παροχής Υπηρεσιών — services invoice |
| `2.2` | Τιμολόγιο Παροχής — intra-community services |
| `5.1` | Πιστωτικό Τιμολόγιο / Συσχετιζόμενο — credit note (correlated) |
| `5.2` | Πιστωτικό Τιμολόγιο — non-correlated credit note |
| `11.1` | ΑΛΠ — retail receipt (goods) |
| `11.2` | ΑΠΥ — retail service receipt |
| `11.3` | Simplified invoice |
| `11.4` | Retail credit note |

### `vatCategory`

| Code | VAT rate |
|---|---|
| `1` | 24% (standard) |
| `2` | 13% (reduced) |
| `3` | 6% (super-reduced) |
| `4` | 17% (island reduced standard) |
| `5` | 9% (island reduced) |
| `6` | 4% (island super-reduced) |
| `7` | 0% (without VAT) |
| `8` | Records without VAT (e.g. exempt) |

### `incomeClassification` — `classificationCategory` (selected)

| Code | Meaning |
|---|---|
| `category1_1` | Έσοδα από πώληση εμπορευμάτων (revenue from sale of goods) |
| `category1_2` | Έσοδα από πώληση προϊόντων (sale of products) |
| `category1_3` | Έσοδα από παροχή υπηρεσιών (provision of services) |
| `category1_5` | Λοιπά έσοδα / κέρδη (other income / gains) |
| `category1_7` | Έσοδα ενδοκοινοτικών παραδόσεων (intra-community supplies) |

### `incomeClassification` — `classificationType` (selected E3 codes)

| Code | E3 mapping |
|---|---|
| `E3_561_001` | Πωλήσεις αγαθών/υπηρεσιών χονδρικές (wholesale sales) |
| `E3_561_002` | Πωλήσεις λιανικές (retail sales) |
| `E3_561_003` | Πωλήσεις αγαθών — λοιπές |
| `E3_561_007` | Ενδοκοινοτικές παραδόσεις (intra-community supplies) |

---

## Calculation rules

- **Line VAT** (`vatAmount`) = `netValue` × VAT rate of the `vatCategory`, rounded to 2 dp (e.g. category `1` → 24%).
- **incomeClassification/amount** on a line equals that line's `netValue` (or the part classified under that category); the sum of a line's classification amounts equals its `netValue`.
- **totalNetValue** = Σ line `netValue`, 2 dp.
- **totalVatAmount** = Σ line `vatAmount`, 2 dp.
- **totalGrossValue** = `totalNetValue` + `totalVatAmount` + taxes/fees − `totalDeductionsAmount` − `totalWithheldAmount`, 2 dp.
- **invoiceSummary/incomeClassification** rolls up the line classifications: one entry per distinct (`classificationType`, `classificationCategory`) with the summed `amount`.
- Amounts in EUR, dot decimal, 2 dp, no thousands separators. Recompute every total from the lines; flag any mismatch with the source.

---

## Worked example (end-to-end)

Issuer **AFM `090000045`** (head office, branch `0`, `GR`) issues a services invoice **series `A`, AA `123`** on **2026-06-10** to counterpart **AFM `099999999`** (`GR`, branch `0`). One line: services `netValue` `1000.00`, VAT category `1` (24%) → `vatAmount` `240.00`, classified as services `E3_561_001` / `category1_3`. Summary: net `1000.00`, VAT `240.00`, gross `1240.00`. `mark`/`uid`/`authenticationCode` left for AADE.

### Input — invoice export (pasted)

```
Issuer AFM 090000045 (GR, branch 0) -> Counterpart AFM 099999999 (GR, branch 0)
Doc: type 2.1 services | series A | AA 123 | date 10/06/2026 | EUR
Line 1: Consulting services | net 1.000,00 | VAT 24% = 240,00 | classify services
Totals: net 1.000,00 | VAT 240,00 | gross 1.240,00
```

### After extraction + normalisation (intermediate)

```
issuer.vatNumber 090000045 ; country GR ; branch 0
counterpart.vatNumber 099999999 ; country GR ; branch 0
invoiceHeader: series A ; aa 123 ; issueDate 2026-06-10 ; invoiceType 2.1 ; currency EUR
Line 1: lineNumber 1 ; netValue 1000.00 ; vatCategory 1 ; vatAmount 240.00 ;
        incomeClassification E3_561_001 / category1_3 / 1000.00
summary: totalNetValue 1000.00 ; totalVatAmount 240.00 ; totalGrossValue 1240.00
```

### Output — myDATA InvoicesDoc XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<InvoicesDoc xmlns="http://www.aade.gr/myDATA/invoice/v1.0"
             xmlns:icls="https://www.aade.gr/myDATA/incomeClassificaton/v1.0"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <invoice>
    <issuer>
      <vatNumber>090000045</vatNumber>
      <country>GR</country>
      <branch>0</branch>
    </issuer>
    <counterpart>
      <vatNumber>099999999</vatNumber>
      <country>GR</country>
      <branch>0</branch>
    </counterpart>
    <invoiceHeader>
      <series>A</series>
      <aa>123</aa>
      <issueDate>2026-06-10</issueDate>
      <invoiceType>2.1</invoiceType>
      <currency>EUR</currency>
      <vatPaymentSuspension>false</vatPaymentSuspension>
    </invoiceHeader>
    <invoiceDetails>
      <lineNumber>1</lineNumber>
      <netValue>1000.00</netValue>
      <vatCategory>1</vatCategory>
      <vatAmount>240.00</vatAmount>
      <incomeClassification>
        <icls:classificationType>E3_561_001</icls:classificationType>
        <icls:classificationCategory>category1_3</icls:classificationCategory>
        <icls:amount>1000.00</icls:amount>
      </incomeClassification>
    </invoiceDetails>
    <invoiceSummary>
      <totalNetValue>1000.00</totalNetValue>
      <totalVatAmount>240.00</totalVatAmount>
      <totalWithheldAmount>0.00</totalWithheldAmount>
      <totalFeesAmount>0.00</totalFeesAmount>
      <totalStampDutyAmount>0.00</totalStampDutyAmount>
      <totalOtherTaxesAmount>0.00</totalOtherTaxesAmount>
      <totalDeductionsAmount>0.00</totalDeductionsAmount>
      <totalGrossValue>1240.00</totalGrossValue>
      <incomeClassification>
        <icls:classificationType>E3_561_001</icls:classificationType>
        <icls:classificationCategory>category1_3</icls:classificationCategory>
        <icls:amount>1000.00</icls:amount>
      </incomeClassification>
    </invoiceSummary>
  </invoice>
</InvoicesDoc>
```

Normalisations shown: date `10/06/2026` → `2026-06-10`; invoiceType "services" → `2.1`; VAT `24%` → `vatCategory 1`; amounts `1.000,00` → `1000.00` (dot decimal, 2 dp); line VAT recomputed `1000.00 × 24% = 240.00`; `totalGrossValue` recomputed `1000.00 + 240.00 = 1240.00`; the line `incomeClassification` rolled up into the summary (`E3_561_001` / `category1_3` / `1000.00`); `mark`, `uid`, and `authenticationCode` omitted because AADE assigns them on transmission.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented AFM, type code, or classification)
- [ ] Root `xmlns` = `http://www.aade.gr/myDATA/invoice/v1.0`; income-classification elements in the `icls` namespace
- [ ] `issuer/vatNumber` (and `counterpart/vatNumber` where present) are valid 9-digit Greek AFM or EU VAT with the right `country`
- [ ] `invoiceHeader` has `series`, `aa`, `issueDate` (`YYYY-MM-DD`), a valid `invoiceType` (`1.1`, `2.1`, `11.1`, …), and `currency`
- [ ] `counterpart` present for B2B/B2G; omitted for retail (`11.x`) to a private consumer
- [ ] Each `invoiceDetails` line has `netValue`, a valid `vatCategory` (1–8), `vatAmount`, and an `incomeClassification` (type + category + amount)
- [ ] Line VAT = `netValue` × rate of `vatCategory`; line classification amount = line `netValue`
- [ ] `invoiceSummary` totals (`totalNetValue`, `totalVatAmount`, `totalGrossValue`) reconcile with the lines; mismatches flagged
- [ ] `mark`, `uid`, `authenticationCode` left for AADE (not invented) on first issue
- [ ] Amounts EUR, dot decimal, 2 dp; file validated against the current AADE myDATA XSD and value lists before transmission within the applicable (2026 phase-in) deadline

---

*Last updated: 2026-06-13 — verify the active AADE myDATA InvoicesDoc schema version, the invoiceType/vatCategory/income-classification value lists, and the 2026 e-invoicing phase-in transmission deadlines against the current AADE specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Greek Periodic VAT Return (F2)

**Type:** Skill  
**Region:** greece  
**Skill ID:** `13cd9fcc-45c7-4744-b61d-8f4c1c5eafd6`

Convert sales/purchase ledgers into the AADE F2 periodic VAT return — per-rate outputs, deductible input VAT, intra-EU boxes, and the settlement, reconciled to the myDATA ledger

**Full skill instructions — Build the Greek Periodic VAT Return (F2):**

# Build the Greek Periodic VAT Return (F2)

## Skill: Convert sales/purchase ledgers into the AADE periodic VAT return (Φ2) dataset

**Region:** Greece (Ελλάδα)
**Category:** VAT — Δήλωση ΦΠΑ (form Φ2 / F2), myAADE portal
**Does:** Takes the period's sales and purchase data — ideally the myDATA-classified ledger — and produces the **F2 periodic VAT return** box dataset: outputs by rate, output VAT, inputs, deductible input VAT, and the settlement (credit carried / amount payable), ready to key into or upload at myAADE.
**Schema version:** F2 (Φ2) periodic VAT declaration (box codes per the current AADE form)

> Greece reconciles the F2 **against the myDATA ledger**: outputs must tie to the period's transmitted income documents and deductible input VAT to the expenses classifications (see `einvoicing/skills/build-mydata-invoice.md` and `einvoicing/skills/build-mydata-expenses-classification.md`). Filing cadence follows the books: **monthly** for double-entry, **quarterly** for simplified books; due the last working day of the month after the period. Box codes are stable in shape but renumber occasionally — verify against the current form before keying.

---

## When this applies

- Every Greek VAT-registered business, per period, including nil returns.
- Rates: standard **24%**, reduced **13%** and **6%**, and the reduced island rates (17%/9%/4%) where applicable; plus intra-EU acquisitions/supplies and reverse-charge entries.

---

## Conversion procedure

1. **Read the source.** Accept: myDATA period summaries (income + expenses classifications), ledger CSVs (net + VAT by rate and direction), or pasted totals with per-rate detail.
2. **Extract outputs:** per rate the period's taxable outputs (net) — domestic sales by rate, plus zero-rated/exempt outputs, intra-EU supplies, and exports as separate boxes.
3. **Extract inputs:** deductible purchases (net) and their VAT by class — domestic, imports, intra-EU acquisitions; exclude VAT classified non-deductible (`VAT_366` in myDATA terms).
4. **Reverse charge / intra-EU acquisitions:** add the acquisition VAT to **both** output and input sides where fully deductible.
5. **Normalize:** amounts 2-decimal euro; period as month (`MM/YYYY`) or quarter; pro-rata (deduction percentage) applied when the business makes exempt supplies — **ask** for the pro-rata rate rather than assuming 100%.
6. **Compute the settlement:** output VAT total − deductible input VAT total ± prior-period credit = payable (χρεωστικό) or credit carried (πιστωτικό). Recompute every figure from the per-rate detail.
7. **Reconcile to myDATA:** outputs vs transmitted income per rate; input VAT vs classified deductible VAT — differences must be explained (timing, unclassified documents) before filing.
8. **Emit the box dataset** per *Document structure*; the user files at myAADE and pays by the deadline (installments where offered).

---

## Source → F2 box map (shape; pin numbers to the current form)

| From the source | → F2 area |
|---|---|
| Outputs 24% / 13% / 6% (net) | Outputs boxes `301`/`302`/`303` |
| Outputs island rates 17%/9%/4% | `304`–`306` |
| Output VAT per rate | `331`–`336` (computed) |
| Intra-EU supplies / exports / exempt | dedicated output boxes (no VAT) |
| Intra-EU acquisitions + their VAT | acquisition boxes (both sides) |
| Inputs (net, deductible) | Inputs boxes `361`+ |
| Deductible input VAT | `371`+ |
| Prior-period credit | settlement box (e.g. `401`) |
| Payable / credit result | settlement boxes (e.g. `480` credit / `511` payable) |

---

## Worked example (end-to-end)

### Input — myDATA period summary (pasted; May 2026, double-entry books)

```
Income transmitted (MARKed): 24%: net 41.000,00 / VAT 9.840,00
                             13%: net 6.000,00 / VAT 780,00
Intra-EU supply (B2B, DE):   net 8.000,00 (0%)
Expenses classified:  deductible net 22.500,00 / VAT_361 5.400,00
                      non-deductible VAT_366: 240,00
Intra-EU acquisition: net 3.000,00 → VAT 24% 720,00 (fully deductible)
Prior-period credit: 350,00
```

### After extraction + normalization (intermediate)

```json
{
  "period": {"month": 5, "year": 2026, "books": "double-entry"},
  "outputs": [
    {"rate": 24.0, "net": 41000.00, "vat": 9840.00},
    {"rate": 13.0, "net": 6000.00, "vat": 780.00},
    {"type": "intra-eu-supply", "net": 8000.00, "vat": 0.00}
  ],
  "acquisitionsIntraEU": {"net": 3000.00, "vat": 720.00, "deductible": true},
  "inputs": {"net": 22500.00, "deductibleVat": 5400.00, "nonDeductibleVat": 240.00},
  "settlement": {
    "outputVat": 11340.00,
    "inputVat": 6120.00,
    "priorCredit": 350.00,
    "payable": 4870.00
  },
  "myDataReconciliation": {"outputsTie": true, "inputVatTie": true}
}
```

### Output — F2 return dataset

```
Φ2 — Περίοδος 05/2026 (μηνιαία, διπλογραφικά)

Εκροές (outputs)
  [301] 24%: 41.000,00      [331] ΦΠΑ: 9.840,00
  [302] 13%:  6.000,00      [332] ΦΠΑ:   780,00
  Ενδοκοινοτικές παραδόσεις: 8.000,00 (0%)
  Ενδοκοινοτικές αποκτήσεις: 3.000,00 → ΦΠΑ εκροών 720,00

Εισροές (inputs)
  Φορολογητέες εισροές: 22.500,00 + 3.000,00 (ΕΑ)
  Εκπιπτόμενος ΦΠΑ: 5.400,00 + 720,00 = 6.120,00
  (μη εκπιπτόμενος 240,00 — εκτός δήλωσης)

Εκκαθάριση (settlement)
  ΦΠΑ εκροών: 9.840,00 + 780,00 + 720,00 = 11.340,00
  ΦΠΑ εισροών: 6.120,00
  Πιστωτικό προηγ. περιόδου: 350,00
  Χρεωστικό υπόλοιπο (πληρωμή): 11.340,00 − 6.120,00 − 350,00 = 4.870,00
```

The intra-EU acquisition appears on **both sides** (720,00 as output VAT and as deductible input VAT) — net zero for a fully-deductible business but both boxes must be filled; the non-deductible 240,00 (client entertainment) stays out of the input VAT entirely, exactly as the expenses classification said.

---

## Document structure

```
F2 return
├── Header        (VAT number, period, books type, amending flag)
├── Outputs       (net per rate incl. island rates; zero-rated/exempt/intra-EU/export boxes)
├── Output VAT    (per rate + acquisition/reverse-charge VAT)
├── Inputs        (net; domestic / imports / intra-EU acquisitions)
├── Input VAT     (deductible only; pro-rata applied)
└── Settlement    (prior credit, payable or credit carried)
```

---

## Code tables

### VAT rates

| Rate | Scope |
|---|---|
| `24%` | Standard |
| `13%` | Reduced (food, water, etc.) |
| `6%` | Super-reduced (medicines, books, etc.) |
| `17%/9%/4%` | Reduced island rates (where still applicable) |

### Filing cadence: double-entry books → monthly; simplified → quarterly; due the last working day of the following month.

---

## Calculation rules

- **Output VAT per rate** = net × rate, recomputed; must match the myDATA income summary within rounding.
- **Deductible input VAT** = classified deductible VAT × pro-rata % (ask for the pro-rata when exempt supplies exist).
- **Intra-EU acquisitions / reverse charge:** VAT added to outputs and (to the deductible extent) to inputs.
- **Result** = output VAT − input VAT − prior credit; negative → credit carried (or refund claim under conditions).
- Nil activity still files a nil return.

---

## Validation checklist

- [ ] Period/cadence correct for the books type; amending flag asked about
- [ ] Per-rate outputs and VAT recomputed and tied to the myDATA income ledger
- [ ] Input VAT = deductible classifications only; pro-rata applied where exempt supplies exist
- [ ] Intra-EU acquisitions on both sides; intra-EU supplies at 0% and consistent with the recap statement
- [ ] Settlement recomputed with the prior-period credit; payable matches what will be paid
- [ ] myDATA deviations explained before filing
- [ ] Box numbers checked against the current Φ2 form at myAADE

---

*Last updated: 2026-07-04 — verify box codes, island-rate applicability, and deadlines against the current AADE Φ2 form and instructions.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
