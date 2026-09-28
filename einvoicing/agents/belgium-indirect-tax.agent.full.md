# Agent: Belgium Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Belgium: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Belgium  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 3  
**Agent ID:** `519f8298-a428-5e2f-afec-9e65798f8414`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Belgium Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Belgian Peppol BIS B2B E-Invoice; Build the Annual Client Listing XML; File the Periodic VAT Return via Intervat.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Belgian Peppol BIS B2B E-Invoice

**Type:** Skill  
**Region:** belgium  
**Skill ID:** `d493d2b4-4c5e-46a2-8c11-a645631309f3`

Convert invoice data into a Peppol BIS Billing 3.0 (EN 16931) UBL Invoice for Belgium's mandatory 2026 B2B regime — CBE/KBO 0208 endpoint, BE VAT category codes, +++/+++ structured communication, Hermes fallback

**Full skill instructions — Build a Belgian Peppol BIS B2B E-Invoice:**

# Build invoice data into a Belgian Peppol BIS B2B E-Invoice (UBL)

## Skill: Convert invoice data into a Peppol BIS Billing 3.0 UBL Invoice for Belgium's mandatory B2B regime

**Region:** Belgium (België / Belgique)
**Category:** E-Invoicing — Peppol BIS Billing 3.0 (EN 16931) / Belgian B2B mandate
**Does:** Takes invoice data (seller, buyer, lines, VAT, payment terms) and produces a **UBL 2.1 `Invoice`** that conforms to the EN 16931 semantic model and the Peppol BIS Billing 3.0 customisation, carrying the Belgian CBE/KBO enterprise number as the Peppol endpoint, Belgian VAT category codes, and the structured `+++/+++` payment reference — the document a Belgian supplier sends over the Peppol network to a B2B customer.
**Standard:** OpenPeppol BIS Billing 3.0 — `CustomizationID` `urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0`, `ProfileID` `urn:fdc:peppol.eu:2017:poacc:billing:01:1.0`, UBL 2.1 `Invoice` (OASIS UBL-Invoice-2.1.xsd)

> From **1 January 2026** structured electronic invoicing is mandatory for most domestic B2B transactions between Belgian VAT-registered taxpayers, and the Peppol network is the default channel. This skill builds the **invoice document only** — the AI does not transmit it. You must send it through a certified Peppol Access Point and validate it against the official EN 16931 + Peppol BIS schematron rules before sending. Codes, mandate scope, and exemptions can change — verify against the current Peppol BIS Billing 3.0 release and the FOD Financiën / SPF Finances guidance.

---

## When this applies

- A **Belgian VAT-registered** supplier issues an invoice to another Belgian VAT-registered business (domestic B2B). From 1 Jan 2026 these must be structured Peppol-BIS-compliant e-invoices, not PDF or paper.
- Out of scope: B2C invoices, transactions with non-established parties (handled via other rules), and entities benefiting from a specific exemption (e.g. bankruptcy, certain flat-rate or exempt-only taxpayers) — confirm the recipient is in scope before sending.
- If the recipient is **not reachable on Peppol** (no registered participant), Belgium provides the **Hermes** fallback: the invoice is sent to Hermes (a government-run Peppol participant), which delivers it by email as a PDF. Build the same UBL; addressing/fallback is handled by the Access Point.

---

## Conversion procedure

1. **Read the source.** Accept the invoice as PDF text, CSV/JSON line data, or pasted key-value fields. Identify the seller, buyer, invoice number, issue date, due date, currency, each line (description, quantity, unit, net unit price, VAT category + rate), and payment details (IBAN, structured communication).
2. **Extract identifiers.** Pull both parties' **CBE/KBO enterprise numbers** (10 digits, formatted `0XXX.XXX.XXX`) and Belgian **VAT numbers** (`BE` + 10 digits, where the 10 digits equal the enterprise number). If a required identifier is missing or ambiguous, **stop and ask** — never invent a VAT or enterprise number.
3. **Normalize.**
   - Enterprise number → digits only for the Peppol endpoint (scheme `0208`); VAT number → `BE0XXXXXXXXX` (no dots) for `cac:PartyTaxScheme/cbc:CompanyID`.
   - Dates → `YYYY-MM-DD`.
   - Currency → ISO 4217 `EUR`; amounts to 2 decimals with a dot separator, no thousands separator.
   - VAT rate → numeric percentage (`21`, not `21%`); map to a UNCL5305 VAT category code (see code tables).
   - Structured communication → the 12-digit OGM/VCS reference wrapped as `+++XXX/XXXX/XXXXX+++`.
4. **Compute** line, tax-subtotal, and document totals per the calculation rules; recompute every total — never copy a printed figure blindly.
5. **Emit the UBL `Invoice`** following the document structure and the worked example as the template. Set `CustomizationID` and `ProfileID` exactly. Include one `cac:TaxSubtotal` per VAT category/rate and one `cac:InvoiceLine` per line.
6. **Validate** against the checklist and the EN 16931 + Peppol BIS schematron before handing the file to the Access Point.

---

## Source → UBL field map

| From the source | → Target element / field |
|---|---|
| (fixed) Peppol customisation | `cbc:CustomizationID` |
| (fixed) Peppol profile | `cbc:ProfileID` |
| Invoice number | `cbc:ID` |
| Issue date → YYYY-MM-DD | `cbc:IssueDate` |
| Payment due date | `cbc:DueDate` |
| Invoice type (commercial = 380) | `cbc:InvoiceTypeCode` |
| Currency (EUR) | `cbc:DocumentCurrencyCode` |
| Buyer's order / PO reference | `cac:OrderReference/cbc:ID` |
| Seller endpoint = CBE number, scheme 0208 | `cac:AccountingSupplierParty/cac:Party/cbc:EndpointID@schemeID="0208"` |
| Seller name | `…/cac:Party/cac:PartyName/cbc:Name` |
| Seller address (street, city, post code, BE) | `…/cac:Party/cac:PostalAddress/*`, `cac:Country/cbc:IdentificationCode` |
| Seller VAT number (BE…) | `…/cac:Party/cac:PartyTaxScheme/cbc:CompanyID` + `cac:TaxScheme/cbc:ID=VAT` |
| Seller legal name + enterprise no. | `…/cac:Party/cac:PartyLegalEntity/cbc:RegistrationName`, `cbc:CompanyID@schemeID="0208"` |
| Buyer endpoint = CBE number, scheme 0208 | `cac:AccountingCustomerParty/cac:Party/cbc:EndpointID@schemeID="0208"` |
| Buyer name / address / VAT / legal entity | `cac:AccountingCustomerParty/cac:Party/*` (mirror seller) |
| IBAN | `cac:PaymentMeans/cac:PayeeFinancialAccount/cbc:ID` |
| Payment means (credit transfer = 30) | `cac:PaymentMeans/cbc:PaymentMeansCode` |
| Structured communication `+++/+++` | `cac:PaymentMeans/cbc:PaymentID` |
| VAT category total | `cac:TaxTotal/cac:TaxSubtotal/*` |
| Total VAT amount | `cac:TaxTotal/cbc:TaxAmount` |
| Sum of line nets | `cac:LegalMonetaryTotal/cbc:LineExtensionAmount` |
| Total excl. VAT | `cac:LegalMonetaryTotal/cbc:TaxExclusiveAmount` |
| Total incl. VAT | `cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount` |
| Amount due | `cac:LegalMonetaryTotal/cbc:PayableAmount` |
| Line description / qty / unit price / VAT | `cac:InvoiceLine/*` |

Every required output field appears above. Repeat `cac:TaxSubtotal` once per VAT category/rate and `cac:InvoiceLine` once per line.

---

## Document structure

```
Invoice                                        (UBL 2.1, root)
├── cbc:CustomizationID                        urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0
├── cbc:ProfileID                              urn:fdc:peppol.eu:2017:poacc:billing:01:1.0
├── cbc:ID                                     (invoice number — BT-1)
├── cbc:IssueDate                              (BT-2, YYYY-MM-DD)
├── cbc:DueDate                                (BT-9, optional)
├── cbc:InvoiceTypeCode                        (BT-3, 380 commercial)
├── cbc:DocumentCurrencyCode                   (BT-5, EUR)
├── cac:OrderReference                         (optional, buyer PO)
├── cac:AccountingSupplierParty                (seller)
│   └── cac:Party
│       ├── cbc:EndpointID schemeID="0208"     (CBE/KBO number — Peppol address)
│       ├── cac:PostalAddress (+ cac:Country IdentificationCode=BE)
│       ├── cac:PartyTaxScheme (CompanyID=BE…, TaxScheme ID=VAT)
│       └── cac:PartyLegalEntity (RegistrationName + CompanyID schemeID="0208")
├── cac:AccountingCustomerParty                (buyer — mirrors seller)
├── cac:PaymentMeans                           (optional but typical)
│   ├── cbc:PaymentMeansCode                   (30 credit transfer)
│   ├── cbc:PaymentID                          (+++/+++ structured communication)
│   └── cac:PayeeFinancialAccount/cbc:ID       (IBAN)
├── cac:PaymentTerms                           (optional, free text)
├── cac:TaxTotal                               (once; one TaxSubtotal per rate)
│   ├── cbc:TaxAmount                          (BT-110, total VAT)
│   └── cac:TaxSubtotal (repeatable)
│       ├── cbc:TaxableAmount
│       ├── cbc:TaxAmount
│       └── cac:TaxCategory (ID + Percent + TaxScheme ID=VAT)
├── cac:LegalMonetaryTotal                     (document totals)
│   ├── cbc:LineExtensionAmount
│   ├── cbc:TaxExclusiveAmount
│   ├── cbc:TaxInclusiveAmount
│   └── cbc:PayableAmount
└── cac:InvoiceLine (repeatable)
    ├── cbc:ID / cbc:InvoicedQuantity unitCode / cbc:LineExtensionAmount
    ├── cac:Item (Name + cac:ClassifiedTaxCategory ID+Percent)
    └── cac:Price/cbc:PriceAmount
```

Mandatory: `CustomizationID`, `ProfileID`, `ID`, `IssueDate`, `InvoiceTypeCode`, `DocumentCurrencyCode`, both parties with VAT identifiers, `TaxTotal`, `LegalMonetaryTotal`, and at least one `InvoiceLine`. `PaymentMeans` is optional in EN 16931 but expected for Belgian B2B with structured communication.

---

## Code tables

### `cbc:InvoiceTypeCode` (UNCL1001, common values)

| Code | Meaning |
|---|---|
| `380` | Commercial invoice (standard) |
| `381` | Credit note (use a `CreditNote` document, not `Invoice`) |
| `384` | Corrected invoice |
| `389` | Self-billed invoice |

### Peppol/EAS electronic-address scheme IDs (`schemeID` on `EndpointID` / legal `CompanyID`)

| Scheme | Meaning |
|---|---|
| `0208` | Belgian enterprise number (CBE / KBO — *Banque-Carrefour des Entreprises* / *Kruispuntbank van Ondernemingen*) — the standard Belgian Peppol address |
| `9925` | Belgian VAT number (`BE…`) — legacy/alternate scheme; `0208` is preferred for Belgium |
| `0192` | (Norway) — example of a non-BE scheme, do not use for Belgium |

### VAT category codes (UNCL5305) — Belgian usage

| Code | Meaning | Typical Belgian rate(s) |
|---|---|---|
| `S` | Standard rate | 21% (also 12%, 6% reduced rates use `S` with their `Percent`) |
| `Z` | Zero-rated goods/services | 0% |
| `E` | Exempt from VAT | — (give an exemption reason, BT-120) |
| `AE` | VAT reverse charge | — (BTW verlegd / autoliquidation; buyer accounts for VAT) |
| `K` | Intra-Community supply (goods/services) | 0% |
| `G` | Export outside the EU | 0% |
| `O` | Outside scope of VAT | — |

### `cbc:PaymentMeansCode` (UNCL4461, common)

| Code | Meaning |
|---|---|
| `30` | Credit transfer |
| `58` | SEPA credit transfer |
| `48` | Bank card |
| `49` | Direct debit |

### Belgian structured communication (OGM / VCS)

A 12-digit reference rendered as `+++DDD/DDDD/DDDDD+++`: the first 10 digits are free, the last 2 are a check = the 10-digit number **mod 97** (if the remainder is `0`, use `97`). Placed in `cbc:PaymentID`.

---

## Calculation rules

- **Line net** (`LineExtensionAmount`) = invoiced quantity × net unit price, rounded to 2 decimals.
- **Taxable amount per category** (`TaxSubtotal/TaxableAmount`) = Σ line nets sharing that VAT category + rate, 2 decimals.
- **VAT per category** (`TaxSubtotal/TaxAmount`) = taxable amount × (Percent ÷ 100), rounded to 2 decimals. For `AE`/`K`/`G`/`Z` the amount is `0.00`.
- **Total VAT** (`TaxTotal/TaxAmount`) = Σ of every `TaxSubtotal/TaxAmount`.
- **LineExtensionAmount (document)** = Σ line nets.
- **TaxExclusiveAmount** = Σ line nets − allowances + charges (here = Σ line nets).
- **TaxInclusiveAmount** = TaxExclusiveAmount + Total VAT.
- **PayableAmount** = TaxInclusiveAmount − any prepaid amount (here = TaxInclusiveAmount).
- **Structured communication check digits** = first-10-digits mod 97 (0 → 97), zero-padded to 2.
- Recompute every total from the lines; flag any mismatch with a printed source total rather than silently accepting it.

---

## Worked example (end-to-end)

### Input — pasted invoice

```
Seller: Voorbeeld Diensten BV — Kerkstraat 12, 9000 Gent, Belgium
        Enterprise no. 0888.222.367, VAT BE 0888.222.367, IBAN BE68 5390 0754 7034
Buyer:  Klant Industrie NV — Industrieweg 5, 2000 Antwerpen, Belgium
        Enterprise no. 0455.111.231, VAT BE 0455.111.231
Invoice F2026-0042, issued 12 March 2026, due 11 April 2026, PO 4500098765
Line 1: Consultancy services, 10 hours @ 90.00 EUR — VAT 21%
Line 2: Printed manuals, 50 units @ 8.00 EUR — VAT 6%
Structured communication: +++090/9337/55493+++
```

### After extraction + normalization (intermediate)

```json
{
  "invoiceNumber": "F2026-0042",
  "issueDate": "2026-03-12",
  "dueDate": "2026-04-11",
  "currency": "EUR",
  "orderRef": "4500098765",
  "seller": { "endpoint0208": "0888222367", "vat": "BE0888222367", "name": "Voorbeeld Diensten BV",
              "street": "Kerkstraat 12", "city": "Gent", "post": "9000", "country": "BE", "iban": "BE68539007547034" },
  "buyer":  { "endpoint0208": "0455111231", "vat": "BE0455111231", "name": "Klant Industrie NV",
              "street": "Industrieweg 5", "city": "Antwerpen", "post": "2000", "country": "BE" },
  "paymentId": "+++090/9337/55493+++",
  "lines": [
    { "id": "1", "desc": "Consultancy services", "qty": 10, "unit": "HUR", "price": 90.00, "net": 900.00, "vatCat": "S", "vatPct": 21 },
    { "id": "2", "desc": "Printed manuals",      "qty": 50, "unit": "C62", "price": 8.00,  "net": 400.00, "vatCat": "S", "vatPct": 6 }
  ],
  "taxSubtotals": [
    { "cat": "S", "pct": 21, "base": 900.00, "vat": 189.00 },
    { "cat": "S", "pct": 6,  "base": 400.00, "vat": 24.00 }
  ],
  "totals": { "lineExt": 1300.00, "taxExcl": 1300.00, "taxAmt": 213.00, "taxIncl": 1513.00, "payable": 1513.00 }
}
```

### Output — Peppol BIS Billing 3.0 UBL Invoice

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>F2026-0042</cbc:ID>
  <cbc:IssueDate>2026-03-12</cbc:IssueDate>
  <cbc:DueDate>2026-04-11</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:OrderReference>
    <cbc:ID>4500098765</cbc:ID>
  </cac:OrderReference>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cbc:EndpointID schemeID="0208">0888222367</cbc:EndpointID>
      <cac:PartyName>
        <cbc:Name>Voorbeeld Diensten BV</cbc:Name>
      </cac:PartyName>
      <cac:PostalAddress>
        <cbc:StreetName>Kerkstraat 12</cbc:StreetName>
        <cbc:CityName>Gent</cbc:CityName>
        <cbc:PostalZone>9000</cbc:PostalZone>
        <cac:Country>
          <cbc:IdentificationCode>BE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>BE0888222367</cbc:CompanyID>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>Voorbeeld Diensten BV</cbc:RegistrationName>
        <cbc:CompanyID schemeID="0208">0888222367</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cbc:EndpointID schemeID="0208">0455111231</cbc:EndpointID>
      <cac:PartyName>
        <cbc:Name>Klant Industrie NV</cbc:Name>
      </cac:PartyName>
      <cac:PostalAddress>
        <cbc:StreetName>Industrieweg 5</cbc:StreetName>
        <cbc:CityName>Antwerpen</cbc:CityName>
        <cbc:PostalZone>2000</cbc:PostalZone>
        <cac:Country>
          <cbc:IdentificationCode>BE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>BE0455111231</cbc:CompanyID>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>Klant Industrie NV</cbc:RegistrationName>
        <cbc:CompanyID schemeID="0208">0455111231</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:PaymentMeans>
    <cbc:PaymentMeansCode>30</cbc:PaymentMeansCode>
    <cbc:PaymentID>+++090/9337/55493+++</cbc:PaymentID>
    <cac:PayeeFinancialAccount>
      <cbc:ID>BE68539007547034</cbc:ID>
    </cac:PayeeFinancialAccount>
  </cac:PaymentMeans>
  <cac:PaymentTerms>
    <cbc:Note>Payment within 30 days, structured communication +++090/9337/55493+++</cbc:Note>
  </cac:PaymentTerms>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">213.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">900.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">189.00</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>21</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">400.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">24.00</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>6</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">1300.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">1300.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">1513.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">1513.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="HUR">10</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">900.00</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>Consultancy services</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>21</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="EUR">90.00</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
  <cac:InvoiceLine>
    <cbc:ID>2</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">50</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">400.00</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>Printed manuals</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>6</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="EUR">8.00</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

Normalisations shown: VAT `BE 0888.222.367` → `BE0888222367` (dots stripped); enterprise no. → `0888222367` on `EndpointID schemeID="0208"`; dates `12 March 2026` → `2026-03-12`; rate `21%` → `21`; line 1 net recomputed `10 × 90.00 = 900.00`; line 2 net `50 × 8.00 = 400.00`; VAT recomputed `900.00 × 21% = 189.00` and `400.00 × 6% = 24.00`; total VAT `189.00 + 24.00 = 213.00`; `TaxInclusiveAmount` `1300.00 + 213.00 = 1513.00`. The structured communication `090/9337/55493` checks out: `0909337554 mod 97 = 93`. The Access Point routes by the buyer `EndpointID` (`0208:0455111231`); if that participant is not registered, the same UBL is delivered through **Hermes** to the buyer by email.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented VAT or enterprise numbers, dates, or amounts)
- [ ] `CustomizationID` = `urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0` and `ProfileID` = `urn:fdc:peppol.eu:2017:poacc:billing:01:1.0`, exactly
- [ ] Both parties carry `EndpointID schemeID="0208"` (CBE/KBO number) and a `PartyTaxScheme/CompanyID` = `BE` + 10 digits
- [ ] `InvoiceTypeCode` = `380` for a commercial invoice (credit notes use a `CreditNote` document)
- [ ] Dates in `YYYY-MM-DD`; `DocumentCurrencyCode` = `EUR`; amounts 2dp dot-decimal with `currencyID="EUR"`
- [ ] Each VAT category uses a valid UNCL5305 code (`S`/`Z`/`E`/`AE`/`K`/`G`/`O`) with the correct `Percent`
- [ ] One `cac:TaxSubtotal` per VAT category+rate; `TaxAmount` = `TaxableAmount × Percent/100` (2dp)
- [ ] `TaxTotal/TaxAmount` = Σ subtotals; `LineExtensionAmount` = Σ line nets; `TaxInclusiveAmount` = `TaxExclusiveAmount + TaxAmount`; `PayableAmount` correct
- [ ] Structured communication formatted `+++XXX/XXXX/XXXXX+++` with valid mod-97 check digits, placed in `cbc:PaymentID`
- [ ] At least one `cac:InvoiceLine`; line `LineExtensionAmount` = quantity × `PriceAmount`
- [ ] Document validated against the OASIS UBL 2.1 `Invoice` XSD and the EN 16931 + Peppol BIS Billing 3.0 schematron before sending via a certified Access Point (or Hermes fallback)

---

*Last updated: 2026-09-27 — verify the active Peppol BIS Billing 3.0 CustomizationID/ProfileID, the EAS/scheme code (0208), the Belgian B2B mandate scope and exemptions, and the Hermes fallback rules against the current OpenPeppol release and FOD Financiën / SPF Finances guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Annual Client Listing XML

**Type:** Skill  
**Region:** belgium  
**Skill ID:** `2283b2c8-f10e-4a1d-97b7-50edd87a7e79`

Convert customer revenue data into the Belgian annual VAT client-listing XML for Intervat (ClientListingConsignment) — declarant header, one Client per VAT-registered customer over EUR 250 turnover with turnover and VAT, plus nil and replacement listings, due 31 March

**Full skill instructions — Build the Annual Client Listing XML:**

# Build customer revenue data into the Annual Client Listing XML (Intervat)

## Skill: Convert customer revenue data into the Intervat annual VAT client-listing XML

**Region:** Belgium (België / Belgique)
**Category:** VAT — Annual Client Listing (*listing annuel des clients / jaarlijkse klantenlisting*), filed via Intervat
**Does:** Takes a year's customer-revenue data and produces the **Intervat `ClientListingConsignment` / `ClientListing`** XML — the annual listing of Belgian VAT-registered customers to whom the declarant supplied more than €250 (excl. VAT) during the calendar year, with one `Client` record per customer (VAT number, turnover, VAT charged) plus declarant header and grand totals.
**Standard:** FPS Finances Intervat — `ClientListingConsignment` (namespace `http://www.minfin.fgov.be/ClientListingConsignment` + `…/InputCommon`), schema version aligned with the current Intervat release

> This XML is the file you upload to the **Intervat** portal and sign there; the AI does not file it. The annual client listing is due by **31 March** of the year following the reporting year. List only **Belgian VAT-registered** customers whose annual turnover (excl. VAT) exceeds **€250**; exclude private individuals and exempt-only counterparts. A **nil** listing (no qualifying clients) is filed with the *nil* flag; a **replacement** listing is filed for the same year via the amend flow. Thresholds, schema, and the deadline can change — verify against the current Intervat XSD and FOD Financiën / SPF Finances instructions before filing.

---

## When this applies

- A Belgian VAT taxpayer must, once a year, list every **Belgian VAT-registered client** to whom total supplies (excl. VAT) over the calendar year exceeded **€250**. The listing is uploaded as Intervat XML.
- Out of scope: customers without a Belgian VAT number (foreign clients, private consumers), clients at or below the €250 threshold, and intra-Community sales (those go on the **EC sales listing**, a separate return). The small-business *franchise* taxpayer still files the client listing.
- If there are **no qualifying clients**, file a **nil** listing (`Nihil` / `ClientListingNihil`). A correction replaces the prior listing for the same year.

---

## Build procedure

1. **Read the source.** Accept customer-revenue data as CSV/JSON (one row per customer or per invoice), spreadsheet export, or pasted figures. Identify the declarant VAT number, the reporting year, and per customer: VAT number, annual turnover excl. VAT, and total VAT charged.
2. **Filter and aggregate.** Keep only customers with a **Belgian VAT number** and annual turnover **> €250** (excl. VAT). If the source is per-invoice, sum turnover and VAT per customer first. If a customer's VAT number is missing or its country is unclear, **stop and ask** — do not guess or drop a record silently.
3. **Normalize.**
   - VAT numbers (declarant and clients) → bare 10 digits where the schema's `VATNumber` field requires it (the `BE` prefix is implied for the country field).
   - Amounts → EUR, 2 decimals, dot separator, non-negative, no thousands separator.
   - Year → 4 digits.
4. **Compute** the grand totals (sum of turnovers, sum of VAT, count of clients) per the calculation rules; recompute — never copy a printed grand total.
5. **Emit the `ClientListingConsignment`** with one `ClientListing` per declarant, a `Declarant` header, one `Client` block per qualifying customer, and the `ClientListing`-level turnover/VAT/count totals. Follow the document structure and worked example.
6. **Validate** against the checklist and the Intervat XSD before uploading.

---

## Source → ClientListing field map

| From the source | → Target element / field |
|---|---|
| Reporting year | `ns2:ClientListing/@SequenceNumber` context + `ns2:Period/ns2:Year` |
| Declarant VAT number | `ns2:Declarant/VATNumber` |
| Declarant name | `ns2:Declarant/Name` |
| Declarant address (street, post, city, BE) | `ns2:Declarant/Street`, `PostCode`, `City`, `CountryCode` |
| Reporting year | `ns2:ClientListing/ns2:Period/ns2:Year` |
| Number of clients listed | `ns2:ClientListing/@ClientsNbr` |
| Sum of all turnovers | `ns2:ClientListing/ns2:TurnOverSum` |
| Sum of all VAT amounts | `ns2:ClientListing/ns2:VATAmountSum` |
| (per client) VAT number | `ns2:Client/ns2:CompanyVATNumber/VATNumber` |
| (per client) annual turnover excl. VAT | `ns2:Client/ns2:TurnOver` |
| (per client) total VAT charged | `ns2:Client/ns2:VATAmount` |
| Nil listing flag | `ns2:ClientListing/ns2:Nihil` (or omit clients) |
| Replacement of a prior listing | `ns2:ReplacedClientListing/ns2:Year` |

Every required output field appears above. Repeat `ns2:Client` once per qualifying customer.

---

## Document structure

```
ClientListingConsignment                          (root; one upload, ≥1 listing)
├── @ClientListingsNbr                             (count of listings in the file)
└── ns2:ClientListing                              (one per declarant per year)
    ├── @SequenceNumber                            (1, 2, … within the file)
    ├── @ClientsNbr                                (number of Client blocks)
    ├── @TurnOverSum                               (grand total turnover, may also be element)
    ├── @VATAmountSum                              (grand total VAT)
    ├── ns2:ReplacedClientListing                  (optional — Year of the listing being replaced)
    ├── ns2:Declarant
    │   ├── VATNumber                              (BE 10 digits)
    │   ├── Name
    │   ├── Street / PostCode / City
    │   └── CountryCode                            (BE)
    ├── ns2:Period
    │   └── ns2:Year                               (yyyy — the reporting year)
    ├── ns2:Client (repeatable — omit when Nihil)
    │   ├── @SequenceNumber                        (1, 2, … within the listing)
    │   ├── ns2:CompanyVATNumber/VATNumber         (client BE VAT, 10 digits)
    │   ├── ns2:TurnOver                           (annual turnover excl. VAT, > 250.00)
    │   └── ns2:VATAmount                          (total VAT charged to the client)
    ├── ns2:Nihil                                  (optional — true for a nil listing)
    └── ns2:Comment                                (optional free text)
```

Mandatory: `Declarant/VATNumber`, `Period/Year`, and either ≥1 `Client` or the `Nihil` flag. The grand totals (`TurnOverSum`, `VATAmountSum`, `ClientsNbr`) must reconcile with the listed `Client` blocks.

---

## Code tables

### Listing type

| Value | Meaning |
|---|---|
| (clients present) | Normal listing — one `Client` per qualifying customer |
| `Nihil` = `true` | Nil listing — no qualifying clients this year, no `Client` blocks |
| `ReplacedClientListing/Year` present | Replacement — supersedes the previously filed listing for that year |

### Inclusion threshold

| Rule | Value |
|---|---|
| Minimum annual turnover (excl. VAT) to list a client | **> €250.00** |
| Client identifier required | Belgian **VAT number** (10 digits) — non-Belgian / non-registered clients excluded |

### `CountryCode`

| Code | Meaning |
|---|---|
| `BE` | Belgium — declarant and all listed clients are Belgian VAT-registered |

### Period

| Element | Values |
|---|---|
| `ns2:Period/ns2:Year` | 4-digit reporting calendar year (e.g. `2025`) |

---

## Calculation rules

- **Per-client turnover** = Σ of that customer's net (excl. VAT) sales for the year, rounded to 2 decimals. Include a client only if this exceeds **250.00**.
- **Per-client VAT** = Σ of VAT charged to that customer for the year, 2 decimals.
- **TurnOverSum** = Σ of every `Client/TurnOver`, 2 decimals.
- **VATAmountSum** = Σ of every `Client/VATAmount`, 2 decimals.
- **ClientsNbr** = count of `Client` blocks (0 for a nil listing).
- Amounts are non-negative EUR, 2 decimals, dot separator, no thousands separator.
- Recompute `TurnOverSum`, `VATAmountSum`, and `ClientsNbr` from the `Client` blocks; never copy a printed grand total — flag any mismatch with the source.

---

## Worked example (end-to-end)

### Input — customer revenue export (year 2025)

```
Declarant: Voorbeeld Diensten BV, VAT BE 0888.222.367, Kerkstraat 12, 9000 Gent, BE
Reporting year: 2025
Customer A — Klant Industrie NV, VAT BE 0455.111.231 — turnover 50000.00, VAT 10500.00
Customer B — Bouwbedrijf Janssens, VAT BE 0623.444.536 — turnover 1200.00, VAT 252.00
Customer C — Kleine Klant (private individual, no VAT number) — turnover 800.00
Customer D — Mini Order BV, VAT BE 0701.888.931 — turnover 180.00, VAT 37.80
```

Filtering: Customer C has no VAT number → excluded. Customer D turnover 180.00 ≤ 250.00 → excluded. Customers A and B qualify.

### After extraction + normalization (intermediate)

```json
{
  "declarant": { "vat": "0888222367", "name": "Voorbeeld Diensten BV",
                 "street": "Kerkstraat 12", "post": "9000", "city": "Gent", "country": "BE" },
  "year": "2025",
  "clients": [
    { "seq": 1, "vat": "0455111231", "turnover": 50000.00, "vatAmount": 10500.00 },
    { "seq": 2, "vat": "0623444536", "turnover": 1200.00,  "vatAmount": 252.00 }
  ],
  "totals": { "clientsNbr": 2, "turnOverSum": 51200.00, "vatAmountSum": 10752.00 }
}
```

### Output — Intervat ClientListingConsignment XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ns2:ClientListingConsignment xmlns="http://www.minfin.fgov.be/InputCommon"
                              xmlns:ns2="http://www.minfin.fgov.be/ClientListingConsignment"
                              ClientListingsNbr="1">
  <ns2:ClientListing SequenceNumber="1" ClientsNbr="2"
                     TurnOverSum="51200.00" VATAmountSum="10752.00">
    <ns2:Declarant>
      <VATNumber>0888222367</VATNumber>
      <Name>Voorbeeld Diensten BV</Name>
      <Street>Kerkstraat 12</Street>
      <PostCode>9000</PostCode>
      <City>Gent</City>
      <CountryCode>BE</CountryCode>
    </ns2:Declarant>
    <ns2:Period>
      <ns2:Year>2025</ns2:Year>
    </ns2:Period>
    <ns2:Client SequenceNumber="1">
      <ns2:CompanyVATNumber>
        <VATNumber>0455111231</VATNumber>
      </ns2:CompanyVATNumber>
      <ns2:TurnOver>50000.00</ns2:TurnOver>
      <ns2:VATAmount>10500.00</ns2:VATAmount>
    </ns2:Client>
    <ns2:Client SequenceNumber="2">
      <ns2:CompanyVATNumber>
        <VATNumber>0623444536</VATNumber>
      </ns2:CompanyVATNumber>
      <ns2:TurnOver>1200.00</ns2:TurnOver>
      <ns2:VATAmount>252.00</ns2:VATAmount>
    </ns2:Client>
  </ns2:ClientListing>
</ns2:ClientListingConsignment>
```

Normalisations shown: VAT numbers `BE 0888.222.367` / `BE 0455.111.231` / `BE 0623.444.536` → bare `0888222367` / `0455111231` / `0623444536`; Customer C dropped (no VAT number); Customer D dropped (180.00 ≤ 250.00 threshold); amounts to 2dp dot-decimal; `ClientsNbr` recomputed = 2; `TurnOverSum` = 50000.00 + 1200.00 = 51200.00; `VATAmountSum` = 10500.00 + 252.00 = 10752.00. Upload to Intervat and sign there by 31 March 2026 for reporting year 2025.

---

## Validation checklist

- [ ] Only Belgian VAT-registered clients with annual turnover **> €250.00** (excl. VAT) are listed; AI asked about any record with a missing/ambiguous VAT number rather than guessing or silently dropping it
- [ ] Private individuals and clients ≤ €250.00 excluded; intra-Community sales kept off this listing
- [ ] `Declarant/VATNumber` and every `Client` `VATNumber` are bare 10 digits; `CountryCode` = `BE`
- [ ] `Period/Year` is the 4-digit reporting calendar year
- [ ] One `ns2:Client` per qualifying customer with `TurnOver` and `VATAmount`; per-client turnover summed across the year
- [ ] `ClientsNbr` = number of `Client` blocks; `TurnOverSum` = Σ turnovers; `VATAmountSum` = Σ VAT — all recomputed and reconciled
- [ ] Amounts non-negative, 2dp, dot separator, no thousands separator
- [ ] Nil listing filed with the `Nihil` flag and no `Client` blocks when there are no qualifying clients; corrections filed as a replacement (`ReplacedClientListing/Year`) for the same year
- [ ] File validated against the current Intervat ClientListing XSD, then uploaded and signed by the 31 March deadline

---

*Last updated: 2026-09-27 — verify the current €250 turnover threshold, the ClientListingConsignment schema namespace/version, and the 31 March filing deadline against the current FOD Financiën / SPF Finances Intervat documentation before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: File the Periodic VAT Return via Intervat

**Type:** Skill  
**Region:** belgium  
**Skill ID:** `02fa7c68-1526-4ebf-b94f-cdf75745da55`

Convert a VAT ledger into the Belgian periodic VAT-return XML for Intervat (FOD Financien / SPF Finances) — declarant, monthly/quarterly period, and each total mapped to its official grid (00-03, 44-49, 54-59, 81-91) with the payable grid 71 / refundable grid 72 balance

**Full skill instructions — File the Periodic VAT Return via Intervat:**

# File a VAT ledger into the Belgian Periodic VAT Return XML (Intervat)

## Skill: Convert a VAT ledger into the Intervat periodic VAT-return XML

**Region:** Belgium (België / Belgique)
**Category:** VAT — Intervat periodic return (FPS Finances / FOD Financiën — *aangifte / déclaration TVA*)
**Does:** Takes a period's VAT ledger (sales, purchases, intra-Community and import operations) and produces the **Intervat `VATConsignment` / `VATDeclaration`** XML — the periodic VAT return uploaded to the Intervat portal, with each ledger total mapped to its official grid (`<Data Sequence="…">`) and the payable-or-refundable balance computed in grids 71/72.
**Standard:** FPS Finances Intervat — `VATConsignment` (namespace `http://www.minfin.fgov.be/InputCommon` + `…/VATConsignment`), schema version aligned with the current Intervat release (NewAsk / NewTVA grid model)

> This XML is the file you upload to the **Intervat** portal (or send via its web service) and sign there; the AI does not file it. Periodic returns are due by the **20th of the month** following the reporting period (monthly or quarterly filers). This skill builds the standard return — it does not cover the special VAT account, the annual client listing (a separate skill), or intra-Community sales listings. Grid definitions and the schema change; validate against the current Intervat XSD and grid instructions from FOD Financiën / SPF Finances before filing.

---

## When this applies

- A Belgian VAT-registered taxpayer who files **monthly or quarterly** periodic returns must report output and input VAT to FOD Financiën. The figures are summed by grid and uploaded as Intervat XML.
- Out of scope: taxpayers under the small-business exemption (*franchise* régime, no periodic return), the annual client listing (grids/format differ — separate skill), the EC sales (intra-Community) listing, and the special MOSS/OSS returns.
- A **nil** return is still filed (all grids 0 except structural ones). A **correction** is filed as a new declaration for the same period via the portal's amend flow.

---

## Filing procedure

1. **Read the source.** Accept the VAT ledger as CSV/JSON (per-grid totals or per-invoice rows), spreadsheet export, or pasted figures. Identify the declarant's VAT number, the period (month or quarter + year), and the amount per operation type.
2. **Aggregate to grids.** Map every ledger amount to its grid number (see code tables). Sum per-invoice rows into grid totals if the source is line-level. If an amount cannot be confidently assigned to a grid, **stop and ask** — do not guess a grid.
3. **Normalize.**
   - VAT number → `BE` + 10 digits, no dots/spaces (`cbc`-style attribute uses the bare 10 digits where the schema requires `VATNumber`).
   - Amounts → EUR, 2 decimals, dot separator, **non-negative** (the grid model carries the sign by grid, not by minus sign).
   - Period → month `01`–`12` or quarter `1`–`4` with the 4-digit year.
4. **Compute the output VAT, deductible VAT, and balance** per the calculation rules. Grid 71 (to pay) or 72 (refundable) is derived, never copied.
5. **Emit the `VATConsignment`** with one `VATDeclaration` per declarant, listing each non-empty grid as a `<Data Sequence="NN">value</Data>`. Follow the document structure and worked example.
6. **Validate** against the checklist and the Intervat XSD/grid coherence rules before uploading.

---

## Source → grid field map

| From the source | → Grid (`Data Sequence`) |
|---|---|
| Sales under a special regime / taxed at 0% (base) | `00` |
| Sales taxed at 6% (base) | `01` |
| Sales taxed at 12% (base) | `02` |
| Sales taxed at 21% (base) | `03` |
| Intra-Community supplies of goods (base) | `46` |
| Other exempt sales / services abroad (base) | `47` |
| Credit notes issued on outgoing operations (base) | `48` |
| Other corrections / non-listed outgoing | `49` |
| Output VAT on sales (6/12/21%) | `54` |
| VAT due on intra-Community acquisitions and intra-Community services received (reverse charge) | `55` |
| VAT due under other reverse-charge (cocontractant) | `56` |
| VAT due on imports with deferral (ET 14000) | `57` |
| Corrections to output VAT (credit notes received side) | `61`/`63` |
| Total output VAT due (54+55+56+57+61+63) | `XX`→ feeds grid `71` |
| Purchases of goods/services (base) | `81` |
| Purchases of fixed assets (capital goods, base) | `83` |
| Other purchases / general expenses base | `82` |
| Credit notes received (base) | `84`/`85` |
| Intra-Community acquisitions of goods (base) | `86` |
| Other incoming reverse-charge purchases, incl. imports with VAT deferral (base) | `87` |
| Intra-Community services received (reverse charge, base) | `88` |
| Deductible input VAT | `59` |
| Corrections to deductible VAT | `62`/`64` |
| VAT to pay to the State | `71` |
| VAT refundable by the State | `72` |
| Request for refund (checkbox) | `Ask/Restitution` |
| Request for payment forms | `Ask/Payment` |

The non-empty grids appear above. Emit only grids with a non-zero value plus the structural balance grids your figures imply.

---

## Document structure

```
VATConsignment                                   (root; one upload, ≥1 declaration)
├── @VATDeclarationsNbr                           (count of declarations)
└── VATDeclaration                                (one per declarant per period)
    ├── @SequenceNumber                           (1, 2, … within the file)
    ├── ns2:ReplacedVATDeclaration                (optional — period of the return being replaced)
    ├── ns2:Declarant                             (filing taxpayer)
    │   ├── ns2:VATNumber                         (BE 10 digits)
    │   ├── ns2:Name
    │   ├── ns2:Street / ns2:PostCode / ns2:City
    │   └── ns2:CountryCode                       (BE)
    ├── ns2:Period                                (reporting period)
    │   ├── ns2:Month   (01–12)   — monthly filer
    │   │   or ns2:Quarter (1–4)  — quarterly filer
    │   └── ns2:Year                              (yyyy)
    ├── ns2:Data Sequence="NN"                    (one per non-empty grid; repeatable)
    ├── ns2:ClientListingNihil                    (optional flag)
    ├── ns2:Ask                                   (optional refund / payment-form requests)
    │   ├── ns2:Restitution                       (refund request, true/false)
    │   └── ns2:Payment                           (request payment forms)
    └── ns2:Comment                               (optional free text)
```

Mandatory: `Declarant/VATNumber`, `Period`, and the `Data` grids; either `Month` or `Quarter` (not both). `Ask/Restitution` only when grid `72` shows a refund and the taxpayer requests it.

---

## Code tables

### Outgoing-operation grids (bases — sales)

| Grid | Meaning |
|---|---|
| `00` | Sales subject to 0% (and other special-rate/exempt-with-credit bases) |
| `01` | Base of sales at the 6% rate |
| `02` | Base of sales at the 12% rate |
| `03` | Base of sales at the 21% rate |
| `44` | Services to EU taxable persons (B2B services, reverse-charge in customer's state) |
| `45` | Supplies where Belgian VAT is due by the co-contractor (domestic reverse charge — supplier side) |
| `46` | Intra-Community supplies of goods (and certain triangular) — base |
| `47` | Other exempt operations / supplies outside Belgium — base |
| `48` | Credit notes issued relating to grid 46 operations — base |
| `49` | Credit notes issued / other corrections on outgoing operations — base |

### Output-VAT grids

| Grid | Meaning |
|---|---|
| `54` | VAT due on grids 01/02/03 (domestic taxed sales) |
| `55` | VAT due on intra-Community acquisitions and services (grids 86 and 88) — reverse charge |
| `56` | VAT due under domestic reverse charge / other (cocontractant, grid 87), except imports with deferral |
| `57` | VAT due on imports with deferred accounting (ET 14000; base in grid 87) |
| `61` | Various adjustments increasing VAT due |
| `63` | VAT on credit notes received (to be repaid) |

### Incoming-operation grids (bases — purchases)

| Grid | Meaning |
|---|---|
| `81` | Purchases of goods, raw materials, merchandise — base |
| `82` | Purchases of services and miscellaneous goods — base |
| `83` | Purchases of capital goods / fixed assets — base |
| `84` | Credit notes received relating to grids 86 and 88 — base |
| `85` | Credit notes received / other corrections (incoming) — base |
| `86` | Intra-Community acquisitions of goods — base |
| `87` | Other incoming operations with VAT due by declarant (reverse charge, incl. imports with VAT deferral) — base |
| `88` | Intra-Community services received with reverse charge — base |

### Deductible-VAT and balance grids

| Grid | Meaning |
|---|---|
| `59` | Deductible input VAT |
| `62` | Various adjustments increasing deductible VAT |
| `64` | VAT on credit notes issued (recoverable) |
| `71` | **VAT to pay to the State** (when output VAT > deductions) |
| `72` | **VAT refundable by the State** (when deductions > output VAT) |

### Period type

| Element | Values |
|---|---|
| `ns2:Month` | `01`–`12` (monthly filers) |
| `ns2:Quarter` | `1`–`4` (quarterly filers) — mutually exclusive with `Month` |

---

## Calculation rules

- **Output VAT per rate**: grid `54` = `(grid01 × 6%) + (grid02 × 12%) + (grid03 × 21%)`, 2 decimals. Verify against ledger VAT and flag mismatches.
- **Reverse-charge VAT due**: grid `55` = (grid `86` + grid `88`) bases × applicable rate; grid `56` = grid `87` base (excluding imports with deferral) × rate; grid `57` = imports-with-deferral base (reported in grid `87`) × rate.
- **Total VAT due** = `54 + 55 + 56 + 57 + 61 + 63`.
- **Total deductible** = `59 + 62 + 64`.
- **Balance**: if Total VAT due − Total deductible > 0 → grid **`71`** = that difference; if < 0 → grid **`72`** = its absolute value. Exactly one of `71`/`72` is present (or both absent if zero).
- All grid amounts are **non-negative** with 2 decimals, dot separator, no thousands separator; the sign is implicit in which grid carries the figure.
- Recompute grids 54/55/56/57, 71, and 72 from the bases; never copy a printed balance — flag discrepancies with the source.

---

## Worked example (end-to-end)

### Input — quarterly VAT ledger (Q1 2026)

```
Declarant: Voorbeeld Diensten BV, VAT BE 0888.222.367
Address: Kerkstraat 12, 9000 Gent, BE
Period: Quarter 1, 2026
Domestic sales at 21%: base 50000.00, output VAT 10500.00
Domestic sales at 6%:  base 10000.00, output VAT 600.00
Intra-Community acquisitions of goods: base 8000.00 (VAT due at 21% = 1680.00, fully deductible)
Purchases of goods/services (domestic): base 20000.00, input VAT 4200.00
Purchases of capital goods: base 5000.00, input VAT 1050.00
```

### After extraction + normalization (intermediate)

```json
{
  "declarant": { "vat": "BE0888222367", "name": "Voorbeeld Diensten BV",
                 "street": "Kerkstraat 12", "post": "9000", "city": "Gent", "country": "BE" },
  "period": { "quarter": "1", "year": "2026" },
  "grids": {
    "01": 10000.00, "03": 50000.00,
    "54": 11100.00, "55": 1680.00,
    "81": 20000.00, "83": 5000.00, "86": 8000.00,
    "59": 6930.00,
    "71": 5850.00
  }
}
```

Derivation: grid 54 = 50000×21% + 10000×6% = 10500.00 + 600.00 = 11100.00. Grid 55 = 8000×21% = 1680.00. Grid 59 = 4200.00 (purchases) + 1050.00 (capital) + 1680.00 (deductible IC-acquisition VAT) = 6930.00. Total due = 11100.00 + 1680.00 = 12780.00; total deductible = 6930.00; balance = 12780.00 − 6930.00 = **5850.00 → grid 71**.

### Output — Intervat VATConsignment XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ns2:VATConsignment xmlns="http://www.minfin.fgov.be/InputCommon"
                    xmlns:ns2="http://www.minfin.fgov.be/VATConsignment"
                    VATDeclarationsNbr="1">
  <ns2:VATDeclaration SequenceNumber="1">
    <ns2:Declarant>
      <VATNumber>0888222367</VATNumber>
      <Name>Voorbeeld Diensten BV</Name>
      <Street>Kerkstraat 12</Street>
      <PostCode>9000</PostCode>
      <City>Gent</City>
      <CountryCode>BE</CountryCode>
    </ns2:Declarant>
    <ns2:Period>
      <ns2:Quarter>1</ns2:Quarter>
      <ns2:Year>2026</ns2:Year>
    </ns2:Period>
    <ns2:Data Sequence="01">10000.00</ns2:Data>
    <ns2:Data Sequence="03">50000.00</ns2:Data>
    <ns2:Data Sequence="54">11100.00</ns2:Data>
    <ns2:Data Sequence="55">1680.00</ns2:Data>
    <ns2:Data Sequence="59">6930.00</ns2:Data>
    <ns2:Data Sequence="81">20000.00</ns2:Data>
    <ns2:Data Sequence="83">5000.00</ns2:Data>
    <ns2:Data Sequence="86">8000.00</ns2:Data>
    <ns2:Data Sequence="71">5850.00</ns2:Data>
    <ns2:Ask>
      <ns2:Restitution>false</ns2:Restitution>
      <ns2:Payment>false</ns2:Payment>
    </ns2:Ask>
  </ns2:VATDeclaration>
</ns2:VATConsignment>
```

Normalisations shown: VAT `BE 0888.222.367` → bare `0888222367` in `VATNumber`; quarterly period → `Quarter` `1` + `Year` `2026` (no `Month`); amounts to 2dp dot-decimal, non-negative; grid 54 recomputed `50000×21% + 10000×6% = 11100.00`; grid 55 reverse-charge `8000×21% = 1680.00`; grid 59 deductible `4200 + 1050 + 1680 = 6930.00`; balance to pay grid 71 `12780.00 − 6930.00 = 5850.00`. Because the result is payable, grid `72` is absent and `Restitution` is `false`. Upload to Intervat and sign there by the 20th of the month following Q1 (20 April 2026).

---

## Validation checklist

- [ ] All ledger amounts mapped to a recognised grid; AI asked about anything that could not be assigned (no invented grids or figures)
- [ ] `Declarant/VATNumber` is `BE` + 10 digits (bare 10 digits in the schema field); `CountryCode` = `BE`
- [ ] Exactly one period type: `ns2:Month` (01–12) **or** `ns2:Quarter` (1–4), plus 4-digit `Year`
- [ ] Grid `54` = `01×6% + 02×12% + 03×21%`; grid `55` reconciles with bases `86` + `88`, grids `56` + `57` with base `87`
- [ ] Grid `59` includes deductible reverse-charge VAT where applicable
- [ ] Exactly one of grid `71` (to pay) / grid `72` (refundable) present, equal to Total due − Total deductible; both absent only if zero
- [ ] All amounts non-negative, 2dp, dot separator, no thousands separator
- [ ] `Ask/Restitution` set only when grid `72` is present and a refund is requested
- [ ] Nil return filed as all-zero grids with structural elements present; corrections filed as a replacement declaration for the same period
- [ ] File validated against the current Intervat XSD and grid coherence rules, then uploaded and signed by the 20th-of-following-month deadline

---

*Last updated: 2026-09-27 — verify the active Intervat schema (VATConsignment) namespace/version, the official grid numbers and coherence rules, and the filing deadline against the current FOD Financiën / SPF Finances Intervat documentation before use.*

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
