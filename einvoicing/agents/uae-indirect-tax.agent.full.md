# Agent: United Arab Emirates Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for United Arab Emirates: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Arab Emirates  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 3  
**Agent ID:** `ff3ca4b3-0ece-5249-907d-d714b1279697`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Arab Emirates Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: توجيه فاتورة PINT AE عبر نموذج الزوايا الخمس (مزوّد خدمة معتمد); إنشاء ملف XML لفاتورة PINT AE (نموذج الزوايا الخمس); تقديم إقرار ضريبة القيمة المضافة (VAT 201) عبر إمارات تاكس.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: توجيه فاتورة PINT AE عبر نموذج الزوايا الخمس (مزوّد خدمة معتمد)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `9cc22413-6775-4cbe-b0f8-5ca039c84efa`

وجّه فاتورة PINT AE عبر مزوّد خدمة معتمد (ASP) ضمن نموذج الزوايا الخمس للرقابة المستمرة على المعاملات (CTC) في الإمارات — تصل الوثيقة إلى مزوّد المشتري وإلى الهيئة الاتحادية للضرائب (FTA) بوصفها الزاوية الخامسة، وفق برنامج الفوترة الإلكترونية والقرارين الوزاريين رقم 243 و244 لسنة 2025 (مرحلة تجريبية في يوليو 2026 ومراحل إلزامية من يناير 2027)، مع معرّفات Peppol والمبالغ بالدرهم والتسوية مع إشعار FTA


**Full skill instructions — توجيه فاتورة PINT AE عبر نموذج الزوايا الخمس (مزوّد خدمة معتمد):**

# Build UAE E-Invoice via Peppol 5-Corner (PINT AE / ASP)

## Skill: Route a PINT AE e-invoice through an accredited ASP under the 5-corner CTC model

**Region:** United Arab Emirates
**Category:** Tax — E-invoicing
**Does:** Takes a PINT AE invoice and assembles/routes the **PINT AE e-invoice** through an **Accredited Service Provider (ASP)** under the **5-corner Peppol Continuous Transaction Control (CTC)** model, so the document reaches both the buyer's ASP and the **FTA** (the 5th corner). Defined by the **UAE eInvoicing Programme** under **Ministerial Decisions No. 243 and No. 244 of 2025**.
**Spec:** FTA / Ministry of Finance (MoF) — UAE **PINT AE** specification on the **Peppol 5-corner (DCTCE)** network (current version)

> This complements the existing PINT AE invoice-build skill: that one produces the UBL/PINT AE XML; **this one** covers the **5-corner ASP routing and CTC reporting** — sender ASP (C2) → receiver ASP (C3) plus a parallel report to the **FTA data platform** (C5). Pilot phase is expected from **July 2026**, with mandatory phases rolling out **from January 2027** by taxpayer segment. Element and participant names follow the PINT AE specification and Peppol/DCTCE conventions, not a verbatim schema.

---

## When this applies

- A VAT-registered UAE business (with a **TRN**) issues a B2B/B2G invoice that, once in scope, must be exchanged and reported via the 5-corner CTC model rather than a plain PDF/email.
- You already have (or are generating) a valid **PINT AE** UBL document and need it transmitted through your **ASP** to the recipient and concurrently reported to the **FTA**.
- B2C and out-of-scope flows follow different timing — confirm phase applicability against your TRN segment and the announced go-live dates.

---

## Structure (5-corner flow → routed document)

```
Corner 1 (C1)  Supplier            issues the PINT AE invoice (TRN, buyer TRN, lines, VAT)
Corner 2 (C2)  Supplier's ASP      validates PINT AE, signs/wraps, transmits over Peppol
Corner 3 (C3)  Buyer's ASP         receives, validates, delivers to buyer
Corner 4 (C4)  Buyer               receives the e-invoice
Corner 5 (C5)  FTA data platform   receives the CTC report (near real-time) from the ASP

Per-document envelope (following the form):
  Peppol participant IDs (sender / receiver)   scheme + identifier (e.g. TRN-based)
  Document type / customization ID             PINT AE profile identifier
  PINT AE payload                              the UBL Invoice/CreditNote
  Transmission metadata                        timestamp, message ID, ASP routing
  FTA reporting acknowledgment                 status returned to C2
```

---

## Data rules

- **The PINT AE payload must itself be valid** (TRN format, VAT category codes, calculation/rounding rules) before routing — the ASP and FTA both validate; a malformed payload is rejected, not just the routing.
- **Participant identifiers** must resolve on the network: sender and receiver are addressed by their registered Peppol participant IDs (UAE uses a TRN-based scheme per the spec) — the receiver must be discoverable, or the document cannot be delivered (C3).
- **Amounts in AED**; foreign-currency invoices carry the AED tax amount per FTA rules. Totals and VAT must reconcile within the payload.
- **CTC to the FTA is near real-time:** the report to C5 is generated by the ASP as part of transmission — reconcile the FTA acknowledgment/reference against your own records; an unacknowledged document is not considered reported.
- **Only accredited ASPs** may operate corners C2/C3 — confirm your provider's UAE accreditation status and the active phase for your TRN segment.

---

## Worked example (outline)

```
C1 supplier TRN 100123456700003 issues PINT AE invoice INV-2027-00045 to buyer TRN 100987654300003
C2 (supplier ASP): validate PINT AE -> sign/wrap -> address to receiver participant id (TRN scheme)
   -> transmit over Peppol     -> generate CTC report to C5 (FTA)
C5 (FTA): returns acknowledgment ref FTA-ACK-... (document reported)
C3 (buyer ASP): receives, validates, delivers to C4 buyer
Invoice total 10,500.00 AED incl. 500.00 AED VAT (5%) — reconciles in payload and report.
```

The supplier's accredited ASP transmits the PINT AE document to the buyer's ASP and concurrently reports it to the FTA, retaining the FTA acknowledgment reference.

---

## Validation checklist

- [ ] PINT AE payload valid (TRN format, VAT category codes, calculation/rounding) before routing
- [ ] Sender and receiver **Peppol participant IDs** resolve on the network (receiver discoverable)
- [ ] Correct **PINT AE customization/profile** identifier and document type
- [ ] Transmission via an **accredited ASP** (C2/C3); phase applicable to your TRN segment confirmed
- [ ] **CTC report to the FTA (C5)** generated and **acknowledgment reference** retained
- [ ] Amounts in **AED**; totals and VAT reconcile in payload and report
- [ ] Go-live timing checked against pilot (Jul 2026) / mandatory phases (from Jan 2027)

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, and deadlines against current authority (tax.gov.ae / mof.gov.ae) guidance, including Ministerial Decisions No. 243 and No. 244 of 2025 and your accredited ASP's requirements, before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: إنشاء ملف XML لفاتورة PINT AE (نموذج الزوايا الخمس)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `25aedaee-2bb4-4cb6-b7b1-a49cb18df0b8`

حوّل بيانات الفاتورة العادية إلى ملف XML لفاتورة PINT AE (Peppol، UBL 2.1) وفق نموذج الزوايا الخمس (DCTCE) في الإمارات — معرّف التخصيص، ومعالجة رقم التسجيل الضريبي (TRN)، ورموز فئات ضريبة القيمة المضافة، وقواعد الحساب، ومثال متكامل جاهز للتحقّق عبر Schematron والتوجيه إلى الهيئة الاتحادية للضرائب (FTA) عبر مزوّد خدمة معتمد


**Full skill instructions — إنشاء ملف XML لفاتورة PINT AE (نموذج الزوايا الخمس):**

# Generate PINT AE Invoice XML (UAE 5-corner)

## Skill: Convert invoice data into a PINT AE (Peppol) invoice XML

**Region:** United Arab Emirates
**Category:** E-Invoicing — DCTCE (5-corner model)
**Does:** Takes ordinary invoice data and produces a PINT AE UBL `Invoice` — the UAE Peppol specification exchanged through Accredited Service Providers under the 5-corner (DCTCE) model, with data reported to the Federal Tax Authority.
**Standard:** PINT AE (Peppol International model, UBL 2.1)

> Invoices are exchanged via Accredited Service Providers (corners 2–4) and reported to the FTA (corner 5). The seller's **TRN** (Tax Registration Number, 15 digits) is required. Validate against the current PINT AE schematron before sending.

---

## Input data required

| Input | Used for |
|---|---|
| Invoice number, issue date, type code | header |
| Seller TRN (15 digits), name, address, emirate | `AccountingSupplierParty` |
| Buyer TRN (if registered), name, address | `AccountingCustomerParty` |
| Currency (`AED`) | `DocumentCurrencyCode` |
| Line items: name, quantity, net price, VAT category & rate | `InvoiceLine` |
| VAT breakdown per category (5% standard, 0%, exempt) | `TaxTotal` |

---

## Namespaces

| Prefix | URI |
|---|---|
| default | `urn:oasis:names:specification:ubl:schema:xsd:Invoice-2` |
| `cac` | `urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2` |
| `cbc` | `urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2` |

Identification:
- `cbc:CustomizationID` = `urn:peppol:pint:billing-1@ae-1` (PINT AE billing)
- `cbc:ProfileID` = `urn:peppol:bis:billing`

---

## Document structure to emit

```
Invoice
├── cbc:CustomizationID / cbc:ProfileID
├── cbc:ID / cbc:IssueDate / cbc:InvoiceTypeCode (380) / cbc:DocumentCurrencyCode (AED)
├── cac:AccountingSupplierParty  (name, address+emirate, TRN)
├── cac:AccountingCustomerParty  (TRN if registered)
├── cac:TaxTotal                 (TaxAmount + TaxSubtotal per category)
├── cac:LegalMonetaryTotal
└── cac:InvoiceLine ...
```

### TRN placement

```xml
<cac:PartyTaxScheme>
  <cbc:CompanyID>100123456700003</cbc:CompanyID>
  <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
</cac:PartyTaxScheme>
```

### VAT category codes

| Code | Meaning | Rate |
|---|---|---|
| `S` | Standard rate | 5% |
| `Z` | Zero-rated (e.g. exports, certain supplies) | 0% |
| `E` | Exempt | — |
| `O` | Out of scope | — |

---

## Calculation rules

- AED uses **2 decimal places** (fils).
- Line net = quantity × net unit price (2 decimals).
- Group lines by VAT category + rate → `TaxSubtotal`: `TaxableAmount` = Σ nets; `TaxAmount` = taxable × rate.
- `cac:TaxTotal/cbc:TaxAmount` = Σ subtotal VAT.
- `TaxInclusiveAmount` = exclusive + VAT; `PayableAmount` = inclusive − prepaid.

---

## Worked example (single 5% line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:peppol:pint:billing-1@ae-1</cbc:CustomizationID>
  <cbc:ProfileID>urn:peppol:bis:billing</cbc:ProfileID>
  <cbc:ID>2024-001</cbc:ID>
  <cbc:IssueDate>2024-01-15</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>AED</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty><cac:Party>
    <cac:PartyName><cbc:Name>Acme LLC</cbc:Name></cac:PartyName>
    <cac:PostalAddress><cbc:StreetName>Sheikh Zayed Rd</cbc:StreetName><cbc:CityName>Dubai</cbc:CityName><cbc:CountrySubentity>Dubai</cbc:CountrySubentity><cac:Country><cbc:IdentificationCode>AE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cbc:CompanyID>100123456700003</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    <cac:PartyName><cbc:Name>Client FZE</cbc:Name></cac:PartyName>
    <cac:PostalAddress><cbc:CityName>Abu Dhabi</cbc:CityName><cbc:CountrySubentity>Abu Dhabi</cbc:CountrySubentity><cac:Country><cbc:IdentificationCode>AE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cbc:CompanyID>100987654300003</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
  </cac:Party></cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="AED">500.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="AED">10000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="AED">500.00</cbc:TaxAmount>
      <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>5</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="AED">10000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="AED">10000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="AED">10500.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="AED">10500.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">1</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="AED">10000.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Consulting services</cbc:Name>
      <cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>5</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="AED">10000.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

---

## Validation checklist

- [ ] `cbc:CustomizationID` set to the current PINT AE billing identifier
- [ ] Seller TRN (15 digits) present; buyer TRN included where registered
- [ ] Currency `AED`; amounts to 2 decimals
- [ ] Each line: quantity (`unitCode`), net price, line extension, VAT category + rate
- [ ] `TaxSubtotal` per category reconciles with line nets; `TaxTotal/TaxAmount` = Σ subtotals
- [ ] `TaxInclusiveAmount` = exclusive + VAT; `PayableAmount` correct
- [ ] Passes the PINT AE schematron, then routed via an Accredited Service Provider (reported to the FTA)

---

*Last updated: 2026-05-26 — the UAE programme and PINT AE specification are evolving; confirm the customization identifier, mandatory fields, rollout phase, and ASP/FTA reporting flow against the current Ministry of Finance / FTA publication before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: تقديم إقرار ضريبة القيمة المضافة (VAT 201) عبر إمارات تاكس

**Type:** Skill  
**Region:** uae  
**Skill ID:** `2b5e8c17-9a40-4d3f-86b2-1c7e0f4a9d68`

حوّل بيانات ضريبة القيمة المضافة على المبيعات والمشتريات إلى إقرار VAT 201 عبر بوابة الهيئة الاتحادية للضرائب (إمارات تاكس) — التوريدات الخاضعة للنسبة الأساسية 5% موزّعة حسب الإمارة، والتوريدات صفرية النسبة والمعفاة، والاحتساب العكسي والواردات (المعبّأة تلقائياً من الجمارك)، وضريبة المدخلات القابلة للاسترداد مع التوزيع النسبي، وصافي الضريبة المستحقة أو القابلة للاسترداد، مع مثال


**Full skill instructions — تقديم إقرار ضريبة القيمة المضافة (VAT 201) عبر إمارات تاكس:**

# File UAE VAT Return (VAT 201 — EmaraTax)

## Skill: Convert sales/purchase VAT data into a UAE VAT 201 return

**Region:** United Arab Emirates (الإمارات العربية المتحدة)
**Category:** Tax — VAT (VAT 201)
**Does:** Takes a period's sales and purchase VAT data and maps it onto the UAE **VAT 201** return for submission through the Federal Tax Authority **EmaraTax** portal/API.
**System:** FTA EmaraTax — VAT 201 return

> UAE VAT is **5%**. The VAT 201 reports standard-rated supplies **broken down by Emirate**, zero-rated and exempt supplies, reverse-charge (imports), and recoverable input VAT, netting to VAT payable or refundable. Returns are filed via **EmaraTax** for the tax period (monthly or quarterly per the FTA) by the **28th** of the month following the period. Box references below follow the VAT 201 structure.

---

## When this applies

- A VAT-registered person files the VAT 201 each tax period (the FTA assigns monthly or quarterly periods) by the **28th**-after-period deadline; payment is due the same date.
- The **Emirate-level breakdown** of standard-rated supplies is a distinctive UAE requirement tied to where the supply is made.

---

## Structure (VAT 201 → EmaraTax)

```
Taxpayer & period      TRN, tax period, return basis
Box 1a–1g  Standard-rated supplies BY EMIRATE (Abu Dhabi, Dubai, Sharjah, Ajman,
           Umm Al Quwain, Ras Al Khaimah, Fujairah): amount + output VAT (5%) + adjustments
Box 2      Tax refunds to tourists (if applicable)
Box 3      Supplies subject to reverse charge (recipient self-accounts)
Box 4      Zero-rated supplies
Box 5      Exempt supplies
Box 6      Goods imported into the UAE (auto-populated from customs)
Box 7      Adjustments to imports
Box 8      Totals (output side)
Box 9–10   Recoverable input VAT (standard expenses + reverse-charge/imports)
Box 11     Total recoverable input tax
Box 12–14  Net VAT due / payable or refundable
```

---

## Calculation rules

- **Output VAT** = standard-rated supplies × **5%**, reported **per Emirate** (Box 1a–1g) according to where the supply is made (for fixed establishments, the relevant Emirate); zero-rated (Box 4) and exempt (Box 5) carry no output VAT.
- **Reverse charge / imports:** the recipient self-accounts output VAT on Box 3 / Box 6 (imports often **auto-populated** from customs against the TRN) and may recover it as input VAT if eligible.
- **Recoverable input VAT** (Box 9–10) excludes blocked items (e.g. certain entertainment, non-business motor vehicles) and is subject to **apportionment** where used for exempt supplies.
- **Net VAT = total output VAT (Box 8) − total recoverable input VAT (Box 11)** → payable or refundable (Box 12–14); refunds may be requested or carried forward.
- Amounts in **AED**; reconcile import boxes with the customs-linked figures.

---

## Worked example (outline)

```
TRN=100123456700003, period Q2-2025
Box 1 (standard-rated): Dubai 1,000,000 → VAT 50,000 ; Abu Dhabi 400,000 → VAT 20,000
Box 4 (zero-rated): 200,000
Box 6 (imports): 300,000 → reverse-charge VAT 15,000 (auto-populated)
Output VAT total (Box 8): 50,000 + 20,000 + 15,000 = 85,000
Box 9–11 recoverable input VAT: 60,000
Net VAT payable (Box 12–14): 85,000 − 60,000 = 25,000 AED
```

Submitted via EmaraTax with payment by the 28th-after-period deadline.

---

## Validation checklist

- [ ] TRN and **tax period** correct; monthly vs quarterly per the FTA assignment
- [ ] Standard-rated supplies reported **per Emirate** (Box 1a–1g) at 5%; zero-rated/exempt separated
- [ ] Reverse-charge (Box 3) and **imports (Box 6)** self-accounted; import figures reconcile with customs auto-population
- [ ] Recoverable input VAT excludes **blocked items**; apportionment applied where exempt supplies exist
- [ ] Net VAT = Box 8 − Box 11 → payable/refundable (Box 12–14)
- [ ] AED amounts; filed and **paid via EmaraTax** by the 28th-after-period deadline

---

*Last updated: 2026-05-31 — confirm the current VAT 201 layout, Emirate-reporting rules, blocked-input and apportionment rules, and the filing/payment deadline against current FTA EmaraTax (tax.gov.ae) guidance before use.*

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
