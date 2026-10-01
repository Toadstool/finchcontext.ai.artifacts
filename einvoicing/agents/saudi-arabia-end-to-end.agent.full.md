# Agent: Saudi Arabia End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Saudi Arabia: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Saudi Arabia  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `aa1bb15b-79a1-51e9-941a-deb19c952a95`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Saudi Arabia End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build ZATCA FATOORAH (فاتورة) Phase 2 e-invoice XML; Build the withholding tax (WHT) return — ZATCA; Build the ZATCA Zakat declaration; Build the ZATCA VAT return; Build the GOSI contribution & WPS wage file (Mudad).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build ZATCA FATOORAH (فاتورة) Phase 2 e-invoice XML

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `abea1197-c3bb-432f-848c-6e09a8581827`

Convert ordinary invoice data into a ZATCA FATOORAH Phase 2 (Integration) e-invoice — a UBL 2.1 / EN 16931-based XML (Standard or Simplified Tax Invoice) carrying the document UUID, ICV, previous-invoice hash (PIH), the cryptographic stamp and the TLV base64 QR code, with the 15-digit seller VAT number and 15% VAT, then cleared (B2B/B2G) or reported within 24 hours (B2C) through the ZATCA platform, with a worked example

**Full skill instructions — Build ZATCA FATOORAH (فاتورة) Phase 2 e-invoice XML:**

# Build ZATCA FATOORAH (فاتورة) Phase 2 E-Invoice XML

## Skill: Convert invoice data into a ZATCA FATOORAH Phase 2 UBL 2.1 e-invoice with QR

**Region:** Saudi Arabia (المملكة العربية السعودية)
**Category:** E-Invoicing — FATOORAH (فاتورة), Phase 2 (Integration)
**Does:** Takes ordinary invoice data and produces the **FATOORAH Phase 2** e-invoice — a **UBL 2.1 / EN 16931-based XML** (Standard Tax Invoice or Simplified Tax Invoice) carrying the UUID, the previous-invoice hash (PIH), the cryptographic stamp, and the TLV base64 **QR code**, then cleared or reported through the ZATCA platform.
**Standard:** ZATCA E-Invoicing (UBL 2.1, EN 16931 aligned)

> Phase 2 is rolled out in waves: **Standard Tax Invoices (B2B/B2G) are cleared** (real-time clearance with ZATCA before issuance) while **Simplified Tax Invoices (B2C) are reported** within 24 hours. The seller's **VAT registration number (15 digits)** is required and VAT is **15%**. The XML must carry the UUID, PIH (hash of the previous invoice, base64), the cryptographic stamp from the onboarded CSID, and a TLV-encoded QR. Validate against the current ZATCA XML Implementation Standard before submission.

---

## When this applies

- You are a VAT-registered business in a Phase 2 (Integration) wave issuing **Standard** (B2B/B2G) or **Simplified** (B2C) tax invoices, plus credit notes (`381`) and debit notes (`383`).
- **Standard invoices** are submitted to the ZATCA **Clearance** API and must be cleared (returned stamped) before being handed to the buyer.
- **Simplified invoices** are stamped locally and submitted to the **Reporting** API within 24 hours; the QR must be present on the printed/PDF copy.
- Each invoice chains to the prior one via the **PIH**, forming a tamper-evident sequence per device/solution unit.

---

## Input data required

| Input | Used for |
|---|---|
| Invoice number, issue date/time, invoice type code (`388`) + subtype | header, `cbc:InvoiceTypeCode` + `name` |
| Invoice counter value (ICV) and document UUID | `cbc:UUID`, KSA-16 ICV |
| Previous invoice hash (PIH, base64 SHA-256) | KSA-13 PIH |
| Seller VAT number (15 digits), name, address, CRN | `AccountingSupplierParty` |
| Buyer name, address, VAT/ID (Standard only) | `AccountingCustomerParty` |
| Currency (`SAR`) | `DocumentCurrencyCode` |
| Line items: name, quantity, net price, VAT category & rate | `InvoiceLine` |
| VAT breakdown per category (15% standard, 0%, exempt) | `TaxTotal` |
| Cryptographic stamp + QR | `cac:Signature`, `AdditionalDocumentReference` QR |

---

## Namespaces and identifiers

| Prefix | URI |
|---|---|
| default | `urn:oasis:names:specification:ubl:schema:xsd:Invoice-2` |
| `cac` | `urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2` |
| `cbc` | `urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2` |
| `ext` | `urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2` |

- `cbc:ProfileID` = `reporting:1.0`
- `cbc:InvoiceTypeCode` = `388` with `name` set to the 7-digit subtype (e.g. `0100000` Standard, `0200000` Simplified — first positions flag B2B/B2C, third-party, nominal, exports, summary, self-billed).

---

## Document structure to emit

```
Invoice
├── ext:UBLExtensions          (UBL digital signature / cryptographic stamp)
├── cbc:ProfileID (reporting:1.0)
├── cbc:ID  (invoice number)
├── cbc:UUID  (document UUID)
├── cbc:IssueDate / cbc:IssueTime
├── cbc:InvoiceTypeCode name="0100000" (388)
├── cbc:DocumentCurrencyCode (SAR) / cbc:TaxCurrencyCode (SAR)
├── cac:AdditionalDocumentReference  ICV (KSA-16), PIH (KSA-13), QR (base64 TLV)
├── cac:AccountingSupplierParty  (VAT no., CRN, address)
├── cac:AccountingCustomerParty  (Standard only)
├── cac:Signature  (cryptographic stamp reference)
├── cac:TaxTotal   (TaxAmount + TaxSubtotal per category)
├── cac:LegalMonetaryTotal
└── cac:InvoiceLine ...
```

### QR (TLV) tags

The QR is a **base64-encoded TLV** string; for cleared Standard invoices the cryptographic stamp/public-key tags are added by/after clearance:

| Tag | Value |
|---|---|
| 1 | Seller name |
| 2 | Seller VAT registration number |
| 3 | Invoice timestamp (ISO 8601) |
| 4 | Invoice total (with VAT) |
| 5 | VAT total |
| 6 | Hash of XML invoice |
| 7 | ECDSA signature |
| 8 | Public key |
| 9 | ZATCA stamp signature (cleared invoices) |

### VAT category codes

| Code | Meaning | Rate |
|---|---|---|
| `S` | Standard rate | 15% |
| `Z` | Zero-rated (e.g. exports, qualifying supplies) | 0% |
| `E` | Exempt | — |
| `O` | Out of scope | — |

---

## Calculation rules

- SAR uses **2 decimal places** (halalas).
- Line net = quantity × net unit price (`cbc:LineExtensionAmount`).
- Group lines by VAT category + rate → `TaxSubtotal`: `TaxableAmount` = Σ nets; `TaxAmount` = taxable × rate (15% standard).
- `cac:TaxTotal/cbc:TaxAmount` = Σ subtotal VAT; a second `TaxTotal` (no subtotals) carries the rounded total in `TaxCurrencyCode`.
- `TaxInclusiveAmount` = `TaxExclusiveAmount` + VAT; `PayableAmount` = inclusive − prepaid.
- **PIH:** for the first invoice of a chain use the base64 of `0` (`NWZlY2ViNjZmZmM4NmYzOGQ5NTI3ODZjNmQ2OTZjNzljMmRiYzIzOWRkNGU5MWI0NjcyOWQ3M2EyN2ZiNTdlOQ==` is the SHA-256 of "0"); thereafter the base64 SHA-256 of the previous signed XML.
- **ICV** increments by 1 per invoice per solution unit.

---

## Worked example (Simplified, single 15% line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
         xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2">
  <cbc:ProfileID>reporting:1.0</cbc:ProfileID>
  <cbc:ID>INV-2026-000123</cbc:ID>
  <cbc:UUID>3cf5ee18-ee25-44ea-a444-2c37ba7f28be</cbc:UUID>
  <cbc:IssueDate>2026-06-04</cbc:IssueDate>
  <cbc:IssueTime>10:15:00</cbc:IssueTime>
  <cbc:InvoiceTypeCode name="0200000">388</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>SAR</cbc:DocumentCurrencyCode>
  <cbc:TaxCurrencyCode>SAR</cbc:TaxCurrencyCode>
  <cac:AdditionalDocumentReference>
    <cbc:ID>ICV</cbc:ID><cbc:UUID>123</cbc:UUID>
  </cac:AdditionalDocumentReference>
  <cac:AdditionalDocumentReference>
    <cbc:ID>PIH</cbc:ID>
    <cac:Attachment><cbc:EmbeddedDocumentBinaryObject mimeCode="text/plain">NWZlY2ViNjZmZmM4NmYzOGQ5NTI3ODZjNmQ2OTZjNzljMmRiYzIzOWRkNGU5MWI0NjcyOWQ3M2EyN2ZiNTdlOQ==</cbc:EmbeddedDocumentBinaryObject></cac:Attachment>
  </cac:AdditionalDocumentReference>
  <cac:AdditionalDocumentReference>
    <cbc:ID>QR</cbc:ID>
    <cac:Attachment><cbc:EmbeddedDocumentBinaryObject mimeCode="text/plain">ARFTYWxsYSBUcmFkaW5nIENvLgIPMzAxMTIyMzM0NDAwMDAzAxQyMDI2LTA2LTA0VDEwOjE1OjAwWgQIMTE1MDAuMDAFBzE1MDAuMDA=</cbc:EmbeddedDocumentBinaryObject></cac:Attachment>
  </cac:AdditionalDocumentReference>
  <cac:AccountingSupplierParty><cac:Party>
    <cac:PartyIdentification><cbc:ID schemeID="CRN">1010101010</cbc:ID></cac:PartyIdentification>
    <cac:PostalAddress><cbc:StreetName>King Fahd Rd</cbc:StreetName><cbc:CityName>Riyadh</cbc:CityName><cbc:PostalZone>12211</cbc:PostalZone><cac:Country><cbc:IdentificationCode>SA</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cbc:CompanyID>301122334400003</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
    <cac:PartyLegalEntity><cbc:RegistrationName>Salla Trading Co.</cbc:RegistrationName></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    <cac:PartyLegalEntity><cbc:RegistrationName>Walk-in customer</cbc:RegistrationName></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="SAR">1500.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="SAR">10000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="SAR">1500.00</cbc:TaxAmount>
      <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>15</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:TaxTotal><cbc:TaxAmount currencyID="SAR">1500.00</cbc:TaxAmount></cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="SAR">10000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="SAR">10000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="SAR">11500.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="SAR">11500.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="PCE">10</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="SAR">10000.00</cbc:LineExtensionAmount>
    <cac:TaxTotal><cbc:TaxAmount currencyID="SAR">1500.00</cbc:TaxAmount><cbc:RoundingAmount currencyID="SAR">11500.00</cbc:RoundingAmount></cac:TaxTotal>
    <cac:Item><cbc:Name>Office chair</cbc:Name>
      <cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>15</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="SAR">1000.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

---

## Validation checklist

- [ ] `cbc:ProfileID` = `reporting:1.0`; `InvoiceTypeCode` `388` with correct 7-digit subtype `name`
- [ ] `cbc:UUID` present and unique; **ICV** increments per solution unit
- [ ] **PIH** carries the base64 hash of the previous invoice (base64 of "0"-hash for the first)
- [ ] Seller VAT number (15 digits) and CRN present; buyer details for **Standard** invoices
- [ ] Currency `SAR`, amounts to 2 decimals; VAT category + rate per line (15% standard)
- [ ] `TaxSubtotal` per category reconciles with line nets; `TaxInclusiveAmount` = exclusive + VAT
- [ ] Cryptographic stamp embedded (`UBLExtensions`/`cac:Signature`); QR is base64 TLV with all required tags
- [ ] **Standard** invoices cleared via the ZATCA Clearance API before issuance; **Simplified** reported within 24h
- [ ] Passes the ZATCA validation rules (EN 16931 / KSA business rules) before submission

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ZATCA requirements against the current Zakat, Tax and Customs Authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the withholding tax (WHT) return — ZATCA

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `4d2fdc2e-527b-40ad-8567-7791fada9763`

Convert payments made by a Saudi-resident payer to non-resident beneficiaries into the withholding tax (WHT) return filed with ZATCA — classifying each payment by type and applying the statutory rate (royalties and related-party payments 15%, services/rent/dividends/loan charges 5%, management fees 20%), computing WHT on the gross amount with any double-tax-treaty reduction, and totalling the monthly tax to remit, with a worked example

**Full skill instructions — Build the withholding tax (WHT) return — ZATCA:**

# Build the Withholding Tax (WHT) Return — ZATCA (Saudi Arabia)

## Skill: Convert payments to non-residents into a ZATCA withholding tax return

**Region:** Saudi Arabia (المملكة العربية السعودية)
**Category:** Tax — Withholding Tax (ضريبة الاستقطاع)
**Does:** Takes payments made by a Saudi-resident payer to **non-resident** beneficiaries and maps them onto the **withholding tax (WHT) return** filed with ZATCA — classifying each payment by type, applying the statutory rate, and computing the tax to remit.
**System:** ZATCA portal (withholding tax return)

> WHT applies to amounts paid to **non-residents** for income sourced in Saudi Arabia. Rates depend on the **payment type** — e.g. royalties and payments to head office/related parties are at the higher rates, management fees at the top rate, services/rent/dividends/loan charges at the lower rates. The **monthly** return and payment are due within the **first 10 days** of the month following payment, plus an **annual** WHT return. A reduced rate or exemption may apply under a **double-tax treaty** (subject to ZATCA's conditions and documentation). Rates and categories change — confirm the current schedule.

---

## When this applies

- You are a resident payer (or a PE) making a payment to a non-resident party for SA-sourced income.
- The payment falls into a withholdable category (royalties, management fees, technical/consulting services, rent, dividends, loan charges/interest, payments to related non-residents, etc.).
- A treaty between KSA and the beneficiary's country may reduce or remove the WHT — apply only with the required documentation and ZATCA process.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | payer VAT/TIN registration number, period (month + year) |
| Beneficiary | non-resident name, country of residence, treaty claim (yes/no) |
| Payment | payment type/category, gross amount paid (SAR), payment date |
| Rate | statutory WHT rate for the type (or reduced treaty rate) |
| Output | WHT withheld per line; total WHT payable |

---

## WHT rates by payment type (representative)

| Payment type | Rate |
|---|---|
| Management fees | 20% |
| Royalties; payments to a related party / head office | 15% |
| Rent; technical & consulting services; dividends; loan charges (interest); insurance/reinsurance premiums; international telecom; air tickets/freight; and other specified payments | 5% |
| Any other payment per the regulations | 15% |

Treaty relief may reduce these to a lower rate or nil where conditions are met.

---

## Calculation rules

- Amounts in **SAR**.
- **WHT per line = gross amount paid × applicable rate** (statutory, or reduced treaty rate where validly claimed).
- WHT is generally on the **gross** amount remitted to the non-resident (no deduction of costs).
- File and pay the **monthly** return within the **first 10 days** of the following month; submit the **annual** WHT return after year-end.
- Keep the treaty/residence documentation; ZATCA may otherwise require the full statutory rate.

---

## Worked example (monthly, outline)

```
WHT return — payer TIN 300011223400003 — period 2026-05
  Line 1  Royalties — software licensor (Ireland)
            gross 400,000.00 × 15% = 60,000.00
  Line 2  Technical services — consultant (UAE)
            gross 200,000.00 ×  5% = 10,000.00
  Line 3  Management fees — head office (USA)
            gross 100,000.00 × 20% = 20,000.00
  -------------------------------------------------
  Total WHT payable = 60,000.00 + 10,000.00 + 20,000.00 = 90,000.00
```

Filed and paid on the ZATCA portal within the first 10 days of June 2026.

---

## Validation checklist

- [ ] **Current** ZATCA WHT categories and rate schedule used
- [ ] Payer TIN and period correct; each beneficiary identified as **non-resident** with country of residence
- [ ] Each payment classified to the right type and rate (royalties 15%, services/rent/dividends 5%, management fees 20%, etc.)
- [ ] WHT computed on the **gross** amount paid per line; totals sum correctly
- [ ] Any **treaty** reduction/exemption supported by valid documentation and ZATCA process
- [ ] Monthly return filed/paid within the first **10 days** of the following month; **annual** return submitted
- [ ] Reconciles to the ledger of cross-border payments for the period

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and ZATCA requirements against the current Zakat, Tax and Customs Authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the ZATCA Zakat declaration

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `5d360d76-254b-456f-a901-3104e8e60bc6`

Convert audited financial-statement figures into the annual Zakat declaration filed with ZATCA for Saudi/GCC-owned entities — the net-worth (sources-of-funds) Zakat-base computation adding capital, reserves, retained earnings, long-term liabilities and adjusted profit, deducting qualifying fixed/long-term assets and investments, floored at adjusted net profit, charged at 2.5% (with the Gregorian-year uplift) and the foreign share split to 20% corporate income tax, with a worked example

**Full skill instructions — Build the ZATCA Zakat declaration:**

# Build the Zakat Declaration (Saudi Arabia)

## Skill: Convert financial-statement figures into a ZATCA Zakat declaration

**Region:** Saudi Arabia (المملكة العربية السعودية)
**Category:** Tax — Zakat (الزكاة)
**Does:** Takes audited financial-statement figures and computes the **Zakat base** and Zakat due for the annual **Zakat declaration** filed with ZATCA, for Saudi/GCC-owned entities (and the Saudi/GCC-owned share of mixed-ownership companies).
**System:** ZATCA portal (annual Zakat declaration)

> Zakat is levied at **2.5%** of the Zakat base for Saudi/GCC-owned entities; non-Saudi (foreign) ownership shares are subject to **corporate income tax (20%)** instead, and mixed companies split the base by ownership. The Zakat base is computed by the **net-worth (sources-of-funds) method**: add equity and long-term liabilities, deduct fixed/long-term assets and the prior-year-loss/adjustment items, with the floor of adjusted profit. The declaration is filed within **120 days** of the financial year-end. Rules, deductible items and the exact form differ year to year.

---

## When this applies

- You are a Saudi/GCC-owned entity (or the Saudi/GCC share of a mixed company) filing the annual Zakat declaration with ZATCA.
- Wholly non-Saudi/non-GCC owners file the income-tax declaration instead; mixed companies apportion the Zakat base and the tax base by ownership percentage.
- The declaration is built from the **closing trial balance / audited financial statements** for the Hijri or Gregorian financial year actually adopted.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | Zakat/TIN registration number, financial year (start/end), ownership split (Saudi-GCC % / foreign %) |
| Sources of funds (additions) | paid-up capital, retained earnings, statutory & other reserves, provisions added back, long-term loans/liabilities, opening adjustments |
| Deductions | net book value of fixed assets, deferred & long-term assets, investments (per rules), accumulated losses carried, prior-year adjustments |
| Profit | adjusted net profit for the year (Zakat-base floor) |
| Income-tax side (mixed) | foreign-share taxable profit for the 20% corporate tax |

---

## Zakat base computation (net-worth method)

```
Zakat base = (additions) − (deductions)
  Additions:
    + capital, reserves, retained earnings, opening provisions
    + long-term liabilities (loans funding deductible assets)
    + adjusted net profit for the year
  Deductions:
    − net book value of fixed assets
    − long-term/deferred assets and qualifying investments
    − accumulated losses brought forward
Zakat base is then floored at the adjusted annual profit:
  Zakat base = max(net-worth base, adjusted profit)
Zakat due = Zakat base × 2.5%   (≈ 2.5777% if a Hijri-to-Gregorian day adjustment applies)
```

---

## Calculation rules

- Amounts in **SAR**.
- **Rate:** 2.5% of the Zakat base for a 354-day Hijri year; a small uplift (2.5% × 365/354 ≈ 2.5777%) applies where a 365-day Gregorian year is used.
- The Zakat base **cannot fall below the adjusted net profit** for the year — if the net-worth result is lower, use adjusted profit.
- **Deduction of an asset** generally requires that it was financed from the deductible sources; non-qualifying or non-business assets are not deductible.
- **Mixed ownership:** Zakat on the Saudi/GCC base share; corporate income tax (20%) on the foreign profit share — file both bases consistently.
- File and pay within **120 days** of year-end; ZATCA issues the assessment/restriction (Zakat certificate) used for government dealings.

---

## Worked example (wholly Saudi-owned, outline)

```
Zakat declaration — TIN 300011223400003 — FY 2025 (12 months, Gregorian: 365 days)
  Sources of funds (additions):
    Paid-up capital                 10,000,000.00
    Retained earnings                3,500,000.00
    Reserves & added-back provisions 1,200,000.00
    Long-term loans                  4,000,000.00
    Adjusted net profit              2,800,000.00
    Subtotal additions              21,500,000.00
  Deductions:
    Net book value of fixed assets  -9,000,000.00
    Long-term investments           -2,500,000.00
    Subtotal deductions            -11,500,000.00
  -----------------------------------------------
  Net-worth base                   10,000,000.00
  Adjusted profit floor             2,800,000.00
  Zakat base = max(...)            10,000,000.00
  Zakat due  = 10,000,000.00 × 2.5% × 365/354 = 257,768.36
```

For a 354-day Hijri financial year the same base would give 10,000,000.00 × 2.5% = 250,000.00. Filed on the ZATCA portal within 120 days of the financial year-end.

---

## Validation checklist

- [ ] **Current** ZATCA Zakat rules and form used; rate **2.5%** (or the Gregorian-year uplift) applied
- [ ] Zakat/TIN number and financial year (Hijri/Gregorian) correct; ownership split recorded
- [ ] Additions tie to capital, reserves, retained earnings, long-term liabilities and adjusted profit per the financial statements
- [ ] Deductions limited to qualifying fixed/long-term assets and investments financed from deductible sources
- [ ] Zakat base **floored at adjusted net profit** (use the higher of net-worth base and adjusted profit)
- [ ] Mixed companies: Zakat on the Saudi/GCC share, **corporate income tax 20%** on the foreign share, both filed consistently
- [ ] Figures reconcile to the audited financial statements; filed and paid within **120 days** of year-end

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ZATCA requirements against the current Zakat, Tax and Customs Authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the ZATCA VAT return

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `355c6499-8879-4578-b24a-4b5ed909d654`

Convert a period's sales and purchase VAT figures into the ZATCA VAT return filed on the ZATCA portal (formerly GAZT) — standard-rated (15%), zero-rated domestic, exports, exempt and total boxes, imports and reverse charge on imported services, deductible input VAT with apportionment, adjustments and bad-debt relief, and the net VAT payable or refundable reconciled against pre-populated FATOORAH e-invoice and customs data, with a worked example

**Full skill instructions — Build the ZATCA VAT return:**

# Build the ZATCA VAT Return (Saudi Arabia)

## Skill: Convert sales/purchase data into a ZATCA VAT return for the ZATCA portal

**Region:** Saudi Arabia (المملكة العربية السعودية)
**Category:** Tax — Value Added Tax (ضريبة القيمة المضافة)
**Does:** Takes a period's sales and purchase VAT figures and maps them onto the **VAT return** filed through the **ZATCA portal** (the authority formerly known as GAZT) — standard-rated, zero-rated and exempt boxes, output VAT vs deductible input VAT, and the net VAT due or reclaimable.
**System:** ZATCA portal (electronic VAT return)

> VAT in Saudi Arabia is **15%**. Returns are filed **monthly** (annual taxable supplies above SAR 40 million) or **quarterly** (at or below SAR 40 million), due by the **end of the month following** the tax period. Adjustments to prior periods, bad-debt relief and the reverse charge on imported services are reported in the dedicated boxes. The return is largely **pre-populated from cleared/reported FATOORAH e-invoices and customs import data** — reconcile before submitting.

---

## When this applies

- You are a VAT-registered person filing the periodic return on the ZATCA portal.
- Standard-rated domestic sales are taxed at 15%; exports and qualifying supplies are zero-rated; financial services, residential leases and bare land are exempt.
- Imports are subject to VAT at customs (or via the reverse charge for services); input VAT is deductible to the extent it relates to taxable supplies.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | VAT registration number (15 digits), tax period (month/quarter + year) |
| Output — sales | standard-rated sales (net + VAT); zero-rated domestic; exports; exempt |
| Imports / reverse charge | imports subject to VAT paid at customs; reverse charge on imported services |
| Adjustments | corrections to prior-period sales/purchases; bad-debt relief |
| Input — purchases | standard-rated purchases (net + deductible VAT); imports; corrections |
| Settlement | net VAT due to ZATCA or refundable |

---

## Return boxes (representative)

| Box | Reports |
|---|---|
| **1** | Standard-rated **sales** (net amount + 15% output VAT) |
| **2** | Sales to registered customers in other GCC states (where applicable) |
| **3** | **Zero-rated** domestic sales |
| **4** | **Exports** (zero-rated) |
| **5** | **Exempt** sales |
| **6** | Total sales |
| **7** | Standard-rated **purchases / imports** (net + deductible input VAT) |
| **8** | Imports subject to the **reverse charge** mechanism |
| **9** | Zero-rated purchases |
| **10** | Exempt purchases |
| **11** | Total purchases |
| **Adjustments** | Corrections to previous returns; bad-debt relief |
| **Net VAT** | total output VAT − total input VAT = **payable or refundable** |

---

## Calculation rules

- Amounts in **SAR**, 2 decimals.
- **Output VAT** = standard-rated sales net × **15%**; zero-rated and exempt carry net with **0** VAT.
- **Reverse charge on imported services:** account for output VAT on the import and, where deductible, claim the same as input VAT in the same period (net nil if fully deductible).
- **Input VAT** is deductible to the extent attributable to taxable supplies; apply proportional deduction (apportionment) where there are exempt supplies; block non-deductible items (e.g. certain entertainment/private use).
- **Net VAT = total output VAT − total deductible input VAT** (± adjustments); positive is payable, negative is a refund/credit carried forward.

---

## Worked example (quarterly, outline)

```
VAT return — VRN 301122334400003 — period 2026-Q1 (Jan–Mar)
  Box 1  standard-rated sales   net 2,000,000.00  output VAT 300,000.00
  Box 4  exports (zero-rated)    net   400,000.00  output VAT       0.00
  Box 5  exempt sales            net    50,000.00  output VAT       0.00
  Box 7  standard-rated purchases net 800,000.00  input VAT  120,000.00
  Box 8  reverse charge (imported services) net 100,000.00  VAT 15,000.00 (out) / 15,000.00 (in)
  ----------------------------------------------------------------------
  Total output VAT = 300,000.00 + 15,000.00 = 315,000.00
  Total input VAT  = 120,000.00 + 15,000.00 = 135,000.00
  Net VAT due      = 315,000.00 − 135,000.00 = 180,000.00 payable
```

Filed on the ZATCA portal by the end of the month following the period.

---

## Validation checklist

- [ ] **Current** ZATCA return form/boxes and the **15%** standard rate used
- [ ] VAT registration number (15 digits) and tax period (month/quarter) correct; right filing frequency for turnover
- [ ] Sales split correctly: standard-rated, zero-rated domestic, exports, exempt
- [ ] **Reverse charge** on imported services reported on **both** output and input sides
- [ ] Input VAT deductible and supported by valid e-invoices; apportionment applied where exempt supplies exist
- [ ] Adjustments / bad-debt relief entered in the dedicated boxes
- [ ] Pre-populated figures **reconciled** with FATOORAH e-invoice and customs data
- [ ] **Net VAT** = output − input; filed and paid by the end of the following month

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and ZATCA requirements against the current Zakat, Tax and Customs Authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the GOSI contribution & WPS wage file (Mudad)

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `fe86606f-2aa7-4030-b122-0ca312fa06ac`

Convert monthly payroll into the GOSI contribution figures (employee and employer rates on the contributory wage of basic plus housing within the floor/cap, including SANED unemployment insurance for Saudis and occupational hazards for non-Saudis) and the WPS wage file uploaded via Mudad with per-employee IBAN/bank records and a control total equal to the sum of the employee records, with the registered wage matching GOSI, and a worked example

**Full skill instructions — Build the GOSI contribution & WPS wage file (Mudad):**

# Build the GOSI Contribution & WPS Wage File (Mudad) — Saudi Arabia

## Skill: Convert payroll into the GOSI contribution data and the WPS wage file via Mudad

**Region:** Saudi Arabia (المملكة العربية السعودية)
**Category:** Payroll — Social insurance (GOSI) & Wage Protection (WPS / Mudad)
**Does:** Takes monthly payroll and produces two outputs: the **GOSI contribution** figures (employee + employer rates, including SANED unemployment insurance) reported to the General Organization for Social Insurance, and the **WPS wage file** uploaded via **Mudad** so the Ministry of Human Resources and Social Development (HRSD) can verify salaries against GOSI-registered wages.
**System:** GOSI portal + Mudad (Wage Protection System)

> GOSI contributions are based on the registered **contributory wage** (basic salary + housing allowance), generally between a **floor and a cap** (commonly SAR 1,500 minimum and SAR 45,000 maximum). Rates differ by nationality: **Saudi** employees attract Annuities (pensions), occupational hazards, and **SANED** unemployment insurance; **non-Saudi** employees attract occupational hazards only. WPS via Mudad must match the GOSI-registered wage and be paid through licensed channels. The phased GOSI reform changes rates for newer entrants — confirm the current rate table and wage definition before use.

---

## When this applies

- You run monthly payroll for an establishment registered with GOSI and subject to WPS through Mudad.
- You must (a) report/settle the monthly GOSI contributions and (b) submit the WPS wage file so HRSD/Mudad can confirm salaries are paid on time and consistent with GOSI records.
- Both Saudi and non-Saudi employees are covered, at different contribution rates.

---

## Input data required

| Group | Fields |
|---|---|
| Establishment | GOSI/establishment registration number, unified number (700), Mudad/bank account (IBAN), period (month + year) |
| Employee | name, ID (Iqama for non-Saudi / National ID for Saudi), nationality (Saudi / non-Saudi), GOSI subscriber number |
| Wage | basic salary, housing allowance → **contributory wage** (floor/cap applied); other allowances (for WPS net pay) |
| Bank | employee IBAN, bank code (for the WPS wage record) |
| Output | GOSI employee/employer contributions per branch; total WPS net salaries to disburse |

---

## Contribution rates (representative)

| Branch | Saudi employee | Saudi employer | Non-Saudi |
|---|---|---|---|
| Annuities (pensions) | 9% | 9% | — |
| Occupational hazards | — | 2% | 2% (employer) |
| SANED (unemployment) | 0.75% | 0.75% | — |
| **Total** | **~9.75%** (employee) | **~11.75%** (employer) | **2%** (employer) |

Newer-entrant cohorts under the reform have a phased, higher Annuities rate — apply the cohort/date-based table in force.

---

## Calculation rules

- Amounts in **SAR**, 2 decimals.
- **Contributory wage** = basic + housing allowance, then clamp to **[floor, cap]** (e.g. 1,500–45,000).
- **GOSI per employee:** employee share = contributory wage × employee % (Saudi only); employer share = contributory wage × employer % (Saudi or non-Saudi rate). SANED applies to Saudis only.
- **WPS file:** one record per employee with IBAN, bank code, basic, housing, other allowances, deductions and **net paid**; a control/header record carries the establishment ID, period, employee count and total amount. The total must equal the sum of the detail records, and the registered wage must match GOSI.
- Submit the WPS file via **Mudad** and settle GOSI by the monthly deadline; underpayment or mismatch with GOSI triggers WPS non-compliance flags.

---

## Worked example (monthly, outline)

```
Period 2026-05 — establishment 200000000 (GOSI) — Mudad upload
  Employee A (Saudi, GOSI 4000001):
    basic 12,000 + housing 3,000 = contributory wage 15,000.00
    Employee GOSI = 15,000 × 9.75% = 1,462.50
    Employer GOSI = 15,000 × 11.75% = 1,762.50
    WPS net paid (after employee GOSI + other deductions) → IBAN SA....
  Employee B (non-Saudi, GOSI 4000002):
    basic 8,000 + housing 2,000 = contributory wage 10,000.00
    Employee GOSI = 0.00
    Employer GOSI = 10,000 × 2% = 200.00 (occupational hazards)
    WPS net paid → IBAN SA....
  -------------------------------------------------------------
  GOSI employer total = 1,762.50 + 200.00 = 1,962.50
  GOSI employee total = 1,462.50
  WPS control record = Σ net salaries of all employee records
```

GOSI contributions settled on the GOSI portal; the WPS wage file uploaded via Mudad for the period.

---

## Validation checklist

- [ ] **Current** GOSI rate table and contributory-wage definition (basic + housing) used; floor/cap applied
- [ ] Establishment number, period and Mudad/bank account (IBAN) correct
- [ ] Nationality set per employee: Saudi (Annuities + SANED + hazards) vs non-Saudi (hazards only)
- [ ] Employee and employer GOSI shares computed on the clamped contributory wage
- [ ] WPS detail record per employee (IBAN, bank code, basic, housing, allowances, deductions, net)
- [ ] WPS **control/header total** = Σ detail records; registered wage **matches GOSI** records
- [ ] GOSI settled and WPS file uploaded via **Mudad** by the monthly deadline (no late/short payment flags)

---

*Last updated: 2026-09-27 — confirm the current GOSI rate table and contributory-wage definition, the Mudad/WPS file specification, and the monthly deadlines against current GOSI and HRSD/Mudad guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
