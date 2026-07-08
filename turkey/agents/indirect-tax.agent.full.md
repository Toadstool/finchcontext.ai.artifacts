# Agent: Türkiye Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Türkiye: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Türkiye  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 3  
**Agent ID:** `b1192de8-012b-517a-b801-fcb798cafd80`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Türkiye Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: e-Arşiv Fatura (UBL-TR) faturası XML oluştur; e-Fatura (UBL-TR 1.2) faturası XML oluştur; KDV beyannamesi (KDV1) hazırla ve e-Beyanname ile gönder.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: e-Arşiv Fatura (UBL-TR) faturası XML oluştur

**Type:** Skill  
**Region:** turkey  
**Skill ID:** `8333a564-8ccd-4cc8-8dd3-577a84ee348a`

Convert a B2C or non-registered-recipient invoice into the Turkish e-Arşiv Fatura XML on the UBL-TR 1.2 EARSIVFATURA profile — ETTN UUID, buyer TCKN/VKN (including the GİB unidentified-consumer convention), delivery channel (ELEKTRONIK/KAGIT), internet-sale fields, per-rate KDV subtotals, and the obligation to include the document in the daily e-Arşiv report sent to GİB rather than route it to the buyer.


**Full skill instructions — e-Arşiv Fatura (UBL-TR) faturası XML oluştur:**

# Build e-Arşiv Fatura (UBL-TR) Invoice XML

## Skill: Convert a B2C / unregistered-recipient invoice into the e-Arşiv Fatura XML reported to GİB

**Region:** Türkiye (Turkey)
**Category:** E-Invoicing — e-Arşiv Fatura
**Does:** Takes invoice data for a recipient who is **not** a registered e-Fatura user (B2C consumers, or businesses outside the e-Fatura system) and produces the **e-Arşiv Fatura** XML, built on the **UBL-TR 1.2** customization with the `EARSIVFATURA` profile, delivered to the buyer (paper or electronic) and **reported to GİB** in the daily e-Arşiv report.
**Standard:** UBL-TR 1.2 (e-Arşiv profile of OASIS UBL 2.1)

> e-Arşiv Fatura is the format for invoices to recipients **outside** the e-Fatura registry. Unlike e-Fatura, the document is **not** routed through GİB to the buyer; instead the issuer sends it directly (electronic or printed) and **reports** all e-Arşiv invoices to GİB — registered e-Arşiv users / özel entegratör report **daily** (by the end of the next day). The document is signed with Mali Mühür / e-imza. Sales to consumers above the published threshold and all internet sales must be issued as e-Arşiv. Validate against the current UBL-TR schema before issuing.

---

## When this applies

- The recipient is a **B2C consumer** or a business **not** registered in the GİB e-Fatura system.
- The issuer is a registered **e-Arşiv** user (taxpayers within the e-Fatura system must issue e-Arşiv for non-e-Fatura recipients; internet sales and B2C above the annual threshold are mandatory).
- For recipients who **are** registered e-Fatura users, use the **e-Fatura** skill instead.

---

## Input data required

| Input | UBL-TR / UBL element |
|---|---|
| ETTN (invoice UUID) | `cbc:UUID` |
| Invoice number (16 chars: prefix + year + sequence) | `cbc:ID` |
| Issue date / time | `cbc:IssueDate`, `cbc:IssueTime` |
| Invoice type (SATIS, IADE) | `cbc:InvoiceTypeCode` |
| Profile | `cbc:ProfileID` = `EARSIVFATURA` |
| Delivery channel (ELEKTRONIK / KAGIT) | report metadata |
| Internet sales flag + extra fields (web address, payment, dispatch) | `cac:AdditionalDocumentReference` / report |
| Seller name, address, **VKN**, vergi dairesi | `cac:AccountingSupplierParty` |
| Buyer name/address, **TCKN** (or VKN), or NONE for unidentified consumer | `cac:AccountingCustomerParty` |
| Line items, KDV rate | `cac:InvoiceLine` |

For an unidentified consumer the buyer **TCKN** may be recorded as `11111111111` per GİB convention; named consumers carry their real **TCKN** (11 digits).

---

## Document structure (UBL-TR 1.2, e-Arşiv profile)

```
Invoice
├── cbc:CustomizationID         (TR1.2)
├── cbc:ProfileID               (EARSIVFATURA)
├── cbc:ID                      (16-char invoice number)
├── cbc:UUID                    (ETTN)
├── cbc:IssueDate / cbc:IssueTime
├── cbc:InvoiceTypeCode         (SATIS | IADE)
├── cbc:DocumentCurrencyCode    (TRY)
├── cac:AccountingSupplierParty (satıcı — VKN, vergi dairesi)
├── cac:AccountingCustomerParty (alıcı — TCKN/VKN; consumer)
├── cac:TaxTotal                (KDV per rate, TaxTypeCode 0015)
├── cac:LegalMonetaryTotal
└── cac:InvoiceLine ...
```

The same UBL-TR `Invoice` schema as e-Fatura is used; the differentiators are `ProfileID = EARSIVFATURA`, the delivery channel (ELEKTRONIK / KAGIT), internet-sale fields when applicable, and the obligation to include the document in the **daily GİB report** rather than route it through GİB to the buyer.

---

## Calculation rules

- Line amount = quantity × unit price − line discounts (2 decimals).
- Group by KDV rate → per-rate `cac:TaxSubtotal` (`TaxableAmount`, `TaxAmount = base × rate`).
- `TaxInclusiveAmount` = tax-exclusive total + total KDV; `PayableAmount` = tax-inclusive − allowances + charges.
- KDV: standard **20%**, reduced **10%** and **1%**.
- For internet sales, record carrier/dispatch and payment details; these flow into the e-Arşiv report.

---

## Worked example (EARSIVFATURA, B2C consumer, one line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>
  <cbc:ProfileID>EARSIVFATURA</cbc:ProfileID>
  <cbc:ID>EAR2026000000045</cbc:ID>
  <cbc:UUID>3f2504e0-4f89-41d3-9a0c-0305e82c3301</cbc:UUID>
  <cbc:IssueDate>2026-06-04</cbc:IssueDate>
  <cbc:IssueTime>14:32:00</cbc:IssueTime>
  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID schemeID="VKN">1234567890</cbc:ID></cac:PartyIdentification>
      <cac:PartyName><cbc:Name>Örnek Mağazacılık A.Ş.</cbc:Name></cac:PartyName>
      <cac:PostalAddress><cbc:CitySubdivisionName>Konak</cbc:CitySubdivisionName><cbc:CityName>İzmir</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>
      <cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>Alsancak</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID schemeID="TCKN">12345678901</cbc:ID></cac:PartyIdentification>
      <cac:PartyName><cbc:Name>Ayşe Yılmaz</cbc:Name></cac:PartyName>
      <cac:PostalAddress><cbc:CitySubdivisionName>Bornova</cbc:CitySubdivisionName><cbc:CityName>İzmir</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="TRY">120.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="TRY">1200.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="TRY">120.00</cbc:TaxAmount>
      <cbc:Percent>10</cbc:Percent>
      <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="TRY">1200.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="TRY">1200.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="TRY">1320.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="TRY">1320.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">2</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="TRY">1200.00</cbc:LineExtensionAmount>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="TRY">120.00</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="TRY">1200.00</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="TRY">120.00</cbc:TaxAmount>
        <cbc:Percent>10</cbc:Percent>
        <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item><cbc:Name>Tekstil ürünü</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="TRY">600.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

Sign with Mali Mühür / e-imza, deliver to the buyer (ELEKTRONIK or KAGIT), and include the invoice in the **daily e-Arşiv report** sent to GİB.

---

## Validation checklist

- [ ] Recipient is **not** a registered e-Fatura user (otherwise issue e-Fatura)
- [ ] `CustomizationID` = `TR1.2`; `ProfileID` = `EARSIVFATURA`
- [ ] `cbc:UUID` is a valid ETTN; `cbc:ID` is the 16-char number
- [ ] Buyer TCKN/VKN with correct `schemeID` (or the GİB unidentified-consumer convention)
- [ ] Delivery channel recorded (ELEKTRONIK / KAGIT); internet-sale fields present for online sales
- [ ] Per-rate KDV subtotals reconcile (20% / 10% / 1%); `TaxTypeCode` 0015
- [ ] `TaxInclusiveAmount` = tax-exclusive + KDV; `PayableAmount` correct
- [ ] Document signed (Mali Mühür / e-imza) and **included in the daily GİB e-Arşiv report**

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and GİB requirements against the current Gelir İdaresi Başkanlığı (Revenue Administration) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: e-Fatura (UBL-TR 1.2) faturası XML oluştur

**Type:** Skill  
**Region:** turkey  
**Skill ID:** `c409e4c1-8aaf-45e0-ad2a-dd52a2c1cb4e`

Convert ordinary B2B invoice data into the Turkish e-Fatura XML in the UBL-TR 1.2 customization of OASIS UBL 2.1 — ETTN UUID, sender/receiver VKN/TCKN with schemeID, TEMELFATURA/TICARIFATURA profiles, KDV per-rate subtotals (20%/10%/1%, TaxTypeCode 0015), tevkifat/istisna handling, monetary totals, and a worked example signed with Mali Mühür and routed through GİB merkez or özel entegratör.


**Full skill instructions — e-Fatura (UBL-TR 1.2) faturası XML oluştur:**

# Build e-Fatura (UBL-TR 1.2) Invoice XML

## Skill: Convert a B2B invoice into the e-Fatura UBL-TR XML routed through GİB

**Region:** Türkiye (Turkey)
**Category:** E-Invoicing — e-Fatura
**Does:** Takes ordinary B2B invoice data and produces the **e-Fatura** XML in the Turkish **UBL-TR 1.2** customization of OASIS UBL 2.1 (`Invoice`), carrying the **ETTN** (Evrensel Tekil Tanımlama Numarası) UUID, sender/receiver **VKN/TCKN**, and **KDV** lines, routed through the **GİB** (Gelir İdaresi Başkanlığı) either via the central portal (merkez) or a private integrator (özel entegratör).
**Standard:** UBL-TR 1.2 (Turkish customization of OASIS UBL 2.1)

> e-Fatura is mandatory for transactions **between registered e-Fatura users** (both sender and receiver are in the GİB user registry). If the receiver is **not** a registered e-Fatura user, the document must instead be an **e-Arşiv Fatura**. The XML is digitally signed (Mali Mühür / e-imza) and delivered through GİB merkez, özel entegratör, or an entegrasyon connection. Validate against the current UBL-TR schema and GİB schematron before sending.

---

## When this applies

- Both parties are registered **e-Fatura** users in the GİB registry (registration is required above the Maliye-set turnover threshold and for certain sectors).
- The scenario is one of the UBL-TR profiles: **TEMELFATURA** (basic, no formal rejection) or **TICARIFATURA** (commercial, allows acceptance/rejection within the response window).
- For B2C or unregistered receivers, use the **e-Arşiv Fatura** skill instead.

---

## Input data required

| Input | UBL-TR / UBL element |
|---|---|
| ETTN (invoice UUID) | `cbc:UUID` |
| Invoice number (16 chars: 3-letter prefix + year + 9 digits) | `cbc:ID` |
| Issue date / time | `cbc:IssueDate`, `cbc:IssueTime` |
| Invoice type (SATIS, IADE, TEVKIFAT, ISTISNA, OZELMATRAH…) | `cbc:InvoiceTypeCode` |
| Profile (TEMELFATURA / TICARIFATURA) | `cbc:ProfileID` |
| Currency | `cbc:DocumentCurrencyCode` |
| Seller name, address, **VKN**, tax office (vergi dairesi) | `cac:AccountingSupplierParty` |
| Buyer name, address, **VKN/TCKN** | `cac:AccountingCustomerParty` |
| Line items: name, quantity, unit price, KDV rate | `cac:InvoiceLine` |
| KDV totals per rate | `cac:TaxTotal` / `cac:TaxSubtotal` |

The **VKN** (Vergi Kimlik Numarası, 10 digits) identifies legal entities; the **TCKN** (T.C. Kimlik Numarası, 11 digits) identifies individuals. Party identification uses `cac:PartyIdentification/cbc:ID` with `schemeID="VKN"` or `schemeID="TCKN"`.

---

## Document structure (UBL-TR 1.2)

```
Invoice
├── cbc:UBLVersionID            (2.1)
├── cbc:CustomizationID         (TR1.2)
├── cbc:ProfileID               (TEMELFATURA | TICARIFATURA)
├── cbc:ID                      (16-char invoice number)
├── cbc:UUID                    (ETTN)
├── cbc:IssueDate / cbc:IssueTime
├── cbc:InvoiceTypeCode         (SATIS, IADE, TEVKIFAT, ISTISNA, OZELMATRAH)
├── cbc:DocumentCurrencyCode    (TRY)
├── cac:AccountingSupplierParty (satıcı — VKN, vergi dairesi, adres)
├── cac:AccountingCustomerParty (alıcı — VKN/TCKN, adres)
├── cac:TaxTotal                (per-rate cac:TaxSubtotal, KDV)
├── cac:LegalMonetaryTotal      (LineExtension, TaxExclusive, TaxInclusive, Payable)
└── cac:InvoiceLine ...         (Quantity, Price, LineExtensionAmount, TaxTotal)
```

KDV is identified by **`TaxTypeCode` 0015** (Katma Değer Vergisi). Standard KDV rate is **20%**; reduced rates **10%** and **1%**. Tevkifat (KDV withholding) uses `cac:WithholdingTaxTotal` with the relevant tevkifat code.

---

## Calculation rules

- Line amount (`LineExtensionAmount`) = quantity × unit price − line discounts (2 decimals).
- Group lines by KDV rate → per-rate `cac:TaxSubtotal` with `TaxableAmount` and `TaxAmount = TaxableAmount × rate`.
- `LegalMonetaryTotal/TaxExclusiveAmount` = sum of line amounts; `TaxInclusiveAmount` = tax-exclusive + total KDV.
- `PayableAmount` = `TaxInclusiveAmount` − allowances + charges − any tevkifat withheld.
- KDV rates: standard **20%**, reduced **10%** and **1%**; some deliveries are **istisna** (exempt, code with `cbc:TaxExemptionReasonCode`).

---

## Worked example (TEMELFATURA, header + one line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>
  <cbc:ProfileID>TEMELFATURA</cbc:ProfileID>
  <cbc:ID>ABC2026000000123</cbc:ID>
  <cbc:UUID>f47ac10b-58cc-4372-a567-0e02b2c3d479</cbc:UUID>
  <cbc:IssueDate>2026-06-04</cbc:IssueDate>
  <cbc:IssueTime>10:15:00</cbc:IssueTime>
  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>1</cbc:LineCountNumeric>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID schemeID="VKN">1234567890</cbc:ID></cac:PartyIdentification>
      <cac:PartyName><cbc:Name>Örnek Teknoloji A.Ş.</cbc:Name></cac:PartyName>
      <cac:PostalAddress><cbc:CitySubdivisionName>Şişli</cbc:CitySubdivisionName><cbc:CityName>İstanbul</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>
      <cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>Mecidiyeköy</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID schemeID="VKN">9876543210</cbc:ID></cac:PartyIdentification>
      <cac:PartyName><cbc:Name>Alıcı Sanayi Ltd. Şti.</cbc:Name></cac:PartyName>
      <cac:PostalAddress><cbc:CitySubdivisionName>Çankaya</cbc:CitySubdivisionName><cbc:CityName>Ankara</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="TRY">2000.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="TRY">10000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="TRY">2000.00</cbc:TaxAmount>
      <cbc:Percent>20</cbc:Percent>
      <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="TRY">10000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="TRY">10000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="TRY">12000.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="TRY">12000.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">40</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="TRY">10000.00</cbc:LineExtensionAmount>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="TRY">2000.00</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="TRY">10000.00</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="TRY">2000.00</cbc:TaxAmount>
        <cbc:Percent>20</cbc:Percent>
        <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item><cbc:Name>Danışmanlık hizmeti</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="TRY">250.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

Sign the document with the **Mali Mühür** (corporate seal) or **e-imza**, then deliver via GİB merkez, an özel entegratör, or a direct entegrasyon connection.

---

## Validation checklist

- [ ] `CustomizationID` = `TR1.2`; `ProfileID` is `TEMELFATURA` or `TICARIFATURA`
- [ ] `cbc:UUID` is a valid ETTN; `cbc:ID` is the 16-char invoice number (prefix + year + sequence)
- [ ] Receiver is a **registered e-Fatura user** (otherwise use e-Arşiv Fatura)
- [ ] Seller VKN + vergi dairesi present; buyer VKN/TCKN with correct `schemeID`
- [ ] Each line: quantity (`unitCode`), price, KDV rate, line/tax amounts; KDV `TaxTypeCode` 0015
- [ ] Per-rate KDV subtotals reconcile with line totals (20% / 10% / 1%); tevkifat/istisna handled if applicable
- [ ] `TaxInclusiveAmount` = tax-exclusive + KDV; `PayableAmount` correct after allowances/withholding
- [ ] Document signed (Mali Mühür / e-imza) and passes UBL-TR schema + GİB validation before routing

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and GİB requirements against the current Gelir İdaresi Başkanlığı (Revenue Administration) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: KDV beyannamesi (KDV1) hazırla ve e-Beyanname ile gönder

**Type:** Skill  
**Region:** turkey  
**Skill ID:** `05cc5e06-149b-4b7d-be68-6b63a4f85b4e`

Convert a period's sales and purchase data into the Turkish KDV1 VAT return prepared in the Beyanname Düzenleme Programı (BDP) and filed via e-Beyanname — matrah per rate (20%/10%/1%) with hesaplanan KDV, indirilecek KDV plus önceki dönemden devreden KDV, istisna/ihracat/tevkifat sections, and the ödenecek KDV versus sonraki döneme devreden KDV settlement with a worked example.


**Full skill instructions — KDV beyannamesi (KDV1) hazırla ve e-Beyanname ile gönder:**

# Build KDV Beyannamesi (VAT Return — KDV1) for e-Beyanname

## Skill: Convert sales/purchase data into the KDV1 beyannamesi prepared in BDP and filed via e-Beyanname

**Region:** Türkiye (Turkey)
**Category:** Tax — Katma Değer Vergisi (KDV / VAT)
**Does:** Takes a period's sales and purchase figures and maps them onto the **KDV beyannamesi (KDV1)** — the standard monthly VAT return — prepared in the **Beyanname Düzenleme Programı (BDP)** and submitted electronically through the **e-Beyanname** system to the Gelir İdaresi Başkanlığı (**GİB**).
**System:** BDP → e-Beyanname (KDV1 beyannamesi)

> The **KDV1** return covers a taxpayer's own taxable transactions (it is distinct from **KDV2**, the reverse-charge / sorumlu sıfatıyla return). It is filed **monthly**, generally by the **28th** of the following month, with payment by the same date. Figures are entered into the BDP, which produces the official package and the **tahakkuk** (assessment) is returned after e-Beyanname submission. Field labels and matrah/oran codes change periodically — always use the **current** BDP version and KDV1 form. Confirm the current rates, deadlines, and form layout against GİB guidance before use.

---

## When this applies

- VAT-registered taxpayers reporting their **own** output and input VAT for the period (KDV1).
- Filed **monthly** (some special regimes differ); deadline generally the **28th** of the month following the period.
- Reverse-charge VAT the taxpayer owes as **sorumlu** (e.g. on services from abroad) goes on **KDV2**, not here; KDV1 may then claim it back as indirme.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | VKN/TCKN, vergi dairesi, dönem (month + year) |
| Output (hesaplanan) | net sales **matrah** per rate (20% / 10% / 1%) and computed KDV |
| Exempt / special | istisna deliveries (tam/kısmi), tevkifatlı satışlar, ihracat |
| Input (indirilecek) | deductible KDV from purchase invoices, imports, KDV2 paid |
| Carryforward | previous period **devreden KDV** (carried-over credit) |
| Settlement | **ödenecek KDV** (payable) or **sonraki döneme devreden KDV** (carryforward) |

Matrah (taxable base) is entered per rate; the BDP computes hesaplanan KDV from base × oran.

---

## Key form sections / lines (representative)

| Section | Reports |
|---|---|
| **Matrah** | taxable base by KDV rate (20% / 10% / 1%); hesaplanan KDV derived |
| **İlave edilecek KDV** | VAT to be added (e.g. previously deducted, now corrected) |
| **İstisnalar / İadeler** | exempt deliveries and refund-eligible transactions |
| **İndirimler** | bu döneme ait indirilecek KDV + **önceki dönemden devreden KDV** |
| **Tevkifat** | KDV withheld by buyers on tevkifatlı satışlar |
| **Sonuç hesapları** | **Ödenecek KDV** or **Sonraki Döneme Devreden KDV** |

---

## Calculation rules

- **Hesaplanan KDV** = sum over rates of (matrah × oran) — e.g. base@20% × 0.20, base@10% × 0.10, base@1% × 0.01.
- **Toplam indirilecek KDV** = bu döneme ait indirilecek KDV + önceki dönemden **devreden KDV**.
- If hesaplanan + ilave KDV **>** indirilecek KDV → **Ödenecek KDV** = difference (payable).
- If indirilecek KDV **>** hesaplanan + ilave → the excess becomes **Sonraki Döneme Devreden KDV** (carried forward; not refunded unless a specific iade ground applies).
- Tevkifat withheld by the buyer reduces the amount the seller collects; report it in the tevkifat section.
- Amounts in TRY (kuruş); the BDP enforces the form's rounding conventions.

---

## Worked example (monthly KDV1, outline)

```
Dönem 2026-05, VKN 1234567890, Vergi Dairesi: Mecidiyeköy
  Matrah @20% = 100000.00  → Hesaplanan KDV  20000.00
  Matrah @10% =  20000.00  → Hesaplanan KDV   2000.00
  Toplam Hesaplanan KDV ........................ 22000.00

  Bu döneme ait indirilecek KDV ................ 15000.00
  Önceki dönemden devreden KDV .................  3000.00
  Toplam indirilecek KDV ....................... 18000.00

  Ödenecek KDV = 22000.00 − 18000.00 ........... 4000.00  (ödenecek)
```

Entered in the **BDP**, transmitted via **e-Beyanname**; GİB returns the **tahakkuk fişi** with the payable amount and due date.

---

## Validation checklist

- [ ] **Current** BDP version and KDV1 form layout used
- [ ] VKN/TCKN, vergi dairesi, and dönem (month/year) correct
- [ ] Matrah entered per rate (20% / 10% / 1%); hesaplanan KDV reconciles with base × oran
- [ ] İstisna / ihracat / tevkifatlı satışlar reported in the right sections
- [ ] İndirilecek KDV supported by invoices; **önceki dönemden devreden KDV** carried in correctly
- [ ] Reverse-charge owed as sorumlu reported on **KDV2**, not KDV1
- [ ] **Ödenecek KDV** vs **Sonraki Döneme Devreden KDV** computed correctly
- [ ] Filed via e-Beyanname by the deadline (generally 28th); tahakkuk retained, payment made on time

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and GİB requirements against the current Gelir İdaresi Başkanlığı (Revenue Administration) specifications before use.*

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
