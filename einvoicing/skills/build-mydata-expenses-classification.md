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
