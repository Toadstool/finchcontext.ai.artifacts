# Agent: Czech Republic Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Czech Republic: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Czech Republic  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `f1f52f36-e69e-5418-8de4-93960ef580e5`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Czech Republic Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vygenerovat fakturu ISDOC ve formátu XML; Vytvoření výkazu Intrastat (XML); Vytvoření přiznání k DPH (DPHDP3) ve formátu XML; Vytvoření kontrolního hlášení (DPHKH1) ve formátu XML; Vytvořit souhrnné hlášení (Souhrnné hlášení XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vygenerovat fakturu ISDOC ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `94874fa6-e7b9-4156-8cce-d61cdc16bc14`

Převeďte běžná fakturační data na platnou českou XML fakturu ISDOC 6.0.1 — jmenný prostor a struktura dokumentu, mapování polí stran/řádků/daní, zpracování IČO a DIČ, pravidla výpočtu částek a vyřešený příklad připravený k validaci proti ISDOC XSD a tuzemské výměně


**Full skill instructions — Vygenerovat fakturu ISDOC ve formátu XML:**

# Generate ISDOC Invoice XML

## Skill: Convert invoice data into a valid Czech ISDOC XML

**Region:** Czech Republic (Česká republika)
**Category:** E-Invoicing
**Does:** Takes ordinary invoice data and produces an ISDOC (`Invoice`) XML document — the Czech national e-invoice format used for domestic B2B/B2G exchange.
**Schema version:** ISDOC 6.0.1

> ISDOC is the established Czech format; EN 16931 (PEPPOL/UBL, see the Slovakia skill for the UBL model) is the path for EU ViDA alignment. Validate the output against the official ISDOC 6.0.1 XSD before sending.

---

## Input data required

| Input | Used for |
|---|---|
| Invoice number, UUID, issue date, tax point date | header |
| Seller DIČ (VAT no.), IČO (company no.), name, address | `AccountingSupplierParty` |
| Buyer DIČ, IČO, name, address | `AccountingCustomerParty` |
| Currency | `LocalCurrencyCode` / `ForeignCurrencyCode` |
| Line items: description, quantity, unit, unit price, VAT rate | `InvoiceLines` |
| Bank account / IBAN, due date, variable symbol | `PaymentMeans` |

---

## Namespace

| Prefix | URI |
|---|---|
| default | `http://isdoc.cz/namespace/2013` |

Root element: `<Invoice version="6.0.1" xmlns="http://isdoc.cz/namespace/2013">`.

---

## Document structure to emit

```
Invoice (version="6.0.1")
├── DocumentType            (1 = invoice / tax document)
├── ID                      (invoice number)
├── UUID
├── IssueDate
├── TaxPointDate
├── VATApplicable           (true/false)
├── LocalCurrencyCode       (e.g. CZK)
├── AccountingSupplierParty (seller: Party > PartyIdentification, PartyName, PostalAddress, PartyTaxScheme)
├── AccountingCustomerParty (buyer)
├── InvoiceLines            (one InvoiceLine per item)
├── TaxTotal                (TaxSubTotal per rate + TaxAmount)
├── LegalMonetaryTotal      (totals)
└── PaymentMeans            (bank account, due date, VariableSymbol)
```

### Party (seller / buyer)

| Element | Notes |
|---|---|
| `Party > PartyIdentification > ID` | IČO (company registration number) |
| `Party > PartyName > Name` | legal name |
| `Party > PostalAddress` | `StreetName`, `BuildingNumber`, `CityName`, `PostalZone`, `Country > IdentificationCode` (`CZ`) |
| `Party > PartyTaxScheme > CompanyID` | DIČ (VAT number, e.g. `CZ12345678`) |

### InvoiceLine

| Element | Meaning |
|---|---|
| `ID` | line number |
| `InvoicedQuantity` | quantity (with `unitCode` attribute) |
| `LineExtensionAmount` | line net = quantity × unit price |
| `UnitPrice` | net unit price |
| `ClassifiedTaxCategory > Percent` | VAT rate (`21`, `12`, `0`) |
| `ClassifiedTaxCategory > VATCalculationMethod` | `0` (from below) typical |
| `Item > Description` | item description |

### TaxTotal / TaxSubTotal

| Element | Meaning |
|---|---|
| `TaxSubTotal > TaxableAmount` | net per rate |
| `TaxSubTotal > TaxAmount` | VAT per rate |
| `TaxSubTotal > TaxInclusiveAmount` | gross per rate |
| `TaxSubTotal > Percent` | the rate |
| `TaxTotal > TaxAmount` | total VAT |

### LegalMonetaryTotal

| Element | Meaning |
|---|---|
| `TaxExclusiveAmount` | net total |
| `TaxInclusiveAmount` | gross total |
| `AlreadyClaimedTaxInclusiveAmount` | prepaid (if any) |
| `PayableAmount` | amount due |

---

## Calculation rules

- Line net (`LineExtensionAmount`) = quantity × net unit price, 2 decimals.
- Group lines by VAT rate → `TaxSubTotal`: `TaxableAmount` = Σ nets; `TaxAmount` = taxable × rate; `TaxInclusiveAmount` = taxable + VAT.
- `TaxExclusiveAmount` = Σ taxable; `TaxTotal/TaxAmount` = Σ VAT; `TaxInclusiveAmount` = exclusive + VAT total.
- `PayableAmount` = `TaxInclusiveAmount` − already-paid.
- Czech standard VAT rate is 21%; reduced rate 12%.

---

## Worked example (single 21% line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="http://isdoc.cz/namespace/2013" version="6.0.1">
  <DocumentType>1</DocumentType>
  <ID>2024-001</ID>
  <UUID>3aa4d4f0-0b6a-4f1f-9b2d-2f1a9c0e1234</UUID>
  <IssueDate>2024-01-15</IssueDate>
  <TaxPointDate>2024-01-15</TaxPointDate>
  <VATApplicable>true</VATApplicable>
  <LocalCurrencyCode>CZK</LocalCurrencyCode>
  <AccountingSupplierParty>
    <Party>
      <PartyIdentification><ID>12345678</ID></PartyIdentification>
      <PartyName><Name>Acme s.r.o.</Name></PartyName>
      <PostalAddress>
        <StreetName>Programátorská</StreetName><BuildingNumber>42</BuildingNumber>
        <CityName>Praha</CityName><PostalZone>11000</PostalZone>
        <Country><IdentificationCode>CZ</IdentificationCode></Country>
      </PostalAddress>
      <PartyTaxScheme><CompanyID>CZ12345678</CompanyID></PartyTaxScheme>
    </Party>
  </AccountingSupplierParty>
  <AccountingCustomerParty>
    <Party>
      <PartyIdentification><ID>87654321</ID></PartyIdentification>
      <PartyName><Name>Klient a.s.</Name></PartyName>
      <PostalAddress>
        <StreetName>Obchodní</StreetName><BuildingNumber>7</BuildingNumber>
        <CityName>Brno</CityName><PostalZone>60200</PostalZone>
        <Country><IdentificationCode>CZ</IdentificationCode></Country>
      </PostalAddress>
      <PartyTaxScheme><CompanyID>CZ87654321</CompanyID></PartyTaxScheme>
    </Party>
  </AccountingCustomerParty>
  <InvoiceLines>
    <InvoiceLine>
      <ID>1</ID>
      <InvoicedQuantity unitCode="HUR">40</InvoicedQuantity>
      <LineExtensionAmount>10000.00</LineExtensionAmount>
      <UnitPrice>250.00</UnitPrice>
      <ClassifiedTaxCategory><Percent>21</Percent><VATCalculationMethod>0</VATCalculationMethod></ClassifiedTaxCategory>
      <Item><Description>Programátorské služby</Description></Item>
    </InvoiceLine>
  </InvoiceLines>
  <TaxTotal>
    <TaxSubTotal>
      <TaxableAmount>10000.00</TaxableAmount>
      <TaxAmount>2100.00</TaxAmount>
      <TaxInclusiveAmount>12100.00</TaxInclusiveAmount>
      <Percent>21</Percent>
    </TaxSubTotal>
    <TaxAmount>2100.00</TaxAmount>
  </TaxTotal>
  <LegalMonetaryTotal>
    <TaxExclusiveAmount>10000.00</TaxExclusiveAmount>
    <TaxInclusiveAmount>12100.00</TaxInclusiveAmount>
    <AlreadyClaimedTaxInclusiveAmount>0</AlreadyClaimedTaxInclusiveAmount>
    <PayableAmount>12100.00</PayableAmount>
  </LegalMonetaryTotal>
  <PaymentMeans>
    <Payment>
      <PaidAmount>12100.00</PaidAmount>
      <PaymentMeansCode>42</PaymentMeansCode>
      <Details><PaymentDueDate>2024-01-29</PaymentDueDate><ID>123456789/0100</ID><VariableSymbol>2024001</VariableSymbol></Details>
    </Payment>
  </PaymentMeans>
</Invoice>
```

---

## Validation checklist

- [ ] Root `version="6.0.1"` and ISDOC namespace set
- [ ] `UUID` is a valid unique identifier; `ID` (invoice number) unique
- [ ] Both parties have IČO, name, address, and DIČ where VAT-registered
- [ ] Each `InvoiceLine` has quantity (`unitCode`), unit price, computed `LineExtensionAmount`, and VAT `Percent`
- [ ] `TaxSubTotal` per rate reconciles with line nets; `TaxTotal/TaxAmount` = Σ subtotals
- [ ] `LegalMonetaryTotal` exclusive + VAT = inclusive; `PayableAmount` correct
- [ ] `PaymentMeans` includes bank account, due date, variable symbol
- [ ] Validated against the official ISDOC 6.0.1 XSD before sending

---

*Last updated: 2026-05-26 — verify element names, the ISDOC version, and tax-category codes against the official ISDOC 6.0.1 schema and documentation before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření výkazu Intrastat (XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `2587c8a7-6dc1-4e09-8b50-fbc33914da5f`

Převeďte vnitrounijní pohyby zboží na český výkaz pro Intrastat ve formátu XML pro InstatOnline / InstatDesk Celní správy (statistiku zpracovává ČSÚ) — samostatné výkazy pro přijetí a odeslání, kódy KN (CN8), partnerský stát a země původu, kód transakce, čistá hmotnost a doplňková měrná jednotka, fakturovaná a statistická hodnota v Kč, prahy a zjednodušení, s příkladem (lhůta 12. pracovní den)


**Full skill instructions — Vytvoření výkazu Intrastat (XML):**

# Build Czech Intrastat Declaration (XML)

## Skill: Convert intra-EU goods movements into a Czech Intrastat declaration

**Region:** Czech Republic (Česká republika)
**Category:** Government — Statistics (Intrastat)
**Does:** Takes a month's intra-EU movements of goods and assembles the **Intrastat (výkaz pro Intrastat)** XML — arrivals (přijetí) and dispatches (odeslání) — for electronic filing via **InstatOnline / InstatDesk** to Celní správa (the statistics are compiled by ČSÚ).
**Spec:** Celní správa / ČSÚ **Intrastat** XML format (current version)

> Intrastat collects statistics on the **physical movement of goods between EU member states** that are not captured by customs declarations. A reporting unit (zpravodajská jednotka) that exceeds the **assimilation threshold (práh)** for arrivals and/or dispatches files a monthly declaration with commodity-level detail. Czech declarations are submitted electronically through **InstatOnline** (web) or **InstatDesk** to the customs administration. Element names below follow the Intrastat form, not a verbatim XSD.

---

## When this applies

- A VAT-registered entity files Intrastat once its annual intra-EU **arrivals** and/or **dispatches** exceed the assimilation threshold (confirm the current CZK threshold per flow).
- The declaration is monthly, due by the **12th working day** of the following month; separate declarations for **arrivals (přijetí)** and **dispatches (odeslání)**. **Negative (zero)** and **nil** declarations are filed where required.

---

## Structure (Intrastat → XML)

```
Header        reporting unit (IČO/DIČ), reference period (month/year),
              flow direction (přijetí / odeslání), declarant / representative
Commodity line(s) — one per CN8 + nature combination:
   KN (CN8)    8-digit Combined Nomenclature commodity code
   stát        partner member state (country of consignment / destination)
   původ       country of origin (for arrivals)
   transakce   nature of transaction code (kód transakce)
   dodací      delivery terms / mode of transport where required
   hmotnost    net mass (kg)
   MJ množství supplementary unit quantity (where the CN code requires it)
   fakturovaná hodnota   invoiced value (CZK)
   statistická hodnota   statistical value (CZK, where required)
```

---

## Data rules

- Each line is keyed by **CN8 commodity code (kód KN)** plus partner state, nature of transaction, and (for arrivals) country of origin; values are in **CZK**.
- Report **net mass in kg** and, where the CN code prescribes one, the **supplementary unit (doplňková měrná jednotka)** quantity.
- Use the correct **nature-of-transaction code** (e.g. sale, return, processing); simplified single-line reporting may apply below a low-value threshold (confirm).
- Small movements below the **simplification limit** may be reported with a special single CN code; verify the current limit and code.
- Reconcile reported dispatches/arrivals with the **VAT recapitulative statement (souhrnné hlášení)** and the VAT return at a high level, noting that Intrastat scope (physical goods) differs from VAT scope.

---

## Worked example (dispatches, outline)

```
Header: IČO=12345678, period 2026-04, flow=odeslání
Line: KN=84713000, partner state=DE, transakce=11 (sale),
      net mass 120 kg, invoiced value 250,000 CZK
```

Emitted as an Intrastat XML and uploaded via InstatOnline (a separate file is filed for arrivals).

---

## Validation checklist

- [ ] Reporting obligation confirmed (annual flow above the assimilation threshold)
- [ ] Correct flow (přijetí / odeslání) and reference month; separate declarations per flow
- [ ] Valid **CN8** code per line; partner state and (arrivals) country of origin set
- [ ] Nature-of-transaction code, net mass (kg), and supplementary unit where required
- [ ] Invoiced and statistical values in **CZK**; simplification limit applied correctly
- [ ] Nil / negative declaration filed where applicable; high-level reconcile with souhrnné hlášení
- [ ] Filed via InstatOnline/InstatDesk by the 12th working day

---

*Last updated: 2026-06-04 — confirm the current Intrastat thresholds, CN nomenclature year, transaction/simplification codes, value rules, and the deadline against current Celní správa / ČSÚ (celnisprava.cz, csu.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření přiznání k DPH (DPHDP3) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `6a2d4e8c-1b39-4f7a-9d05-3e8c7b2a1f64`

Převeďte evidenci DPH na české přiznání k DPH (DPHDP3) ve formátu XML pro EPO / MOJE daně — řádky pro tuzemská plnění v základní a snížené sazbě, pořízení z EU a reverse charge, nárok na odpočet (plný/poměrný/krácený koeficientem), výpočet daňové povinnosti (ř.64) nebo nadměrného odpočtu (ř.65), zosúladenie s kontrolním a souhrnným hlášením, s příkladem (schéma dphdp3_epo2.xsd)


**Full skill instructions — Vytvoření přiznání k DPH (DPHDP3) ve formátu XML:**

# Build Czech VAT Return (DPHDP3 XML)

## Skill: Convert a VAT ledger into a Czech VAT return

**Region:** Czech Republic (Česká republika)
**Category:** Tax — DPH (VAT)
**Does:** Takes a period's VAT ledger and maps it onto the Czech VAT return **DPHDP3** XML for electronic submission through the Finanční správa **EPO / MOJE daně** (Daňový portál).
**Spec:** Finanční správa **DPHDP3** XML schema (`dphdp3_epo2.xsd`, current version)

> The VAT return (přiznání k DPH) is filed **electronically** (data box / portal) for the tax period (monthly or quarterly). It must reconcile with the **VAT control statement (DPHKH1 / kontrolní hlášení)** and the **recapitulative statement (souhrnné hlášení)** for the same period. Line (řádek) numbers below follow the DPHDP3 form, not a verbatim XSD.

---

## When this applies

- Registered VAT payers file the return for each tax period by the **25th day** after the period end (the control statement is filed with it).
- The DPHDP3 carries output VAT, input-VAT deduction, special regimes, and the resulting tax liability or excess deduction.

---

## Structure (DPHDP3 → XML)

```
Header (VetaD)   tax period (month/quarter + year), return type (řádné/opravné/dodatečné), DIČ
Payer (VetaP)    taxpayer identification, contact
Taxable supplies (output):
   ř.1 / ř.2     domestic supplies at standard / reduced rate (base + VAT)
   ř.3 / ř.4     intra-EU acquisitions (base + self-assessed VAT)
   ř.5 / ř.6     imports, services received from abroad (reverse charge)
   ř.20–26       intra-EU supplies, exports, exempt supplies
Input VAT (deduction):
   ř.40 / ř.41   deduction at standard / reduced rate (full/partial)
   ř.43 / ř.44   deduction on assets, adjustments, coefficient (krácení)
Settlement:
   ř.62 output tax total ; ř.63 deduction total
   ř.64 tax liability (daňová povinnost)  OR  ř.65 excess deduction (nadměrný odpočet)
```

---

## Calculation rules

- **Output VAT = Σ (base × rate)** per applicable rate (standard / reduced — verify the current Czech rates for the period); intra-EU acquisitions and reverse-charge create self-assessed output VAT that is usually also deductible.
- **Deduction** may be **full, partial (poměr)**, or **coefficient-reduced (krácený nárok)** where the payer makes both taxed and exempt supplies — apply the settlement coefficient (vypořádací koeficient) at year-end.
- **Result = ř.62 − ř.63**: a positive value is a **tax liability (ř.64)**; a negative value is an **excess deduction (ř.65)** refundable/carried per the rules.
- **Reconcile with DPHKH1**: the transactions behind ř.1/ř.2/ř.40/ř.41 must match the control statement; with souhrnné hlášení for intra-EU supplies.
- Amounts in **CZK** per the schema's precision.

---

## Worked example (monthly, outline)

```
Header: DIČ=CZ12345678, period 2025-05, type=řádné
Output:  ř.1 base 1,000,000 → VAT 210,000 (standard)
Input:   ř.40 deduction 150,000 (standard)
Settle:  ř.62 = 210,000 ; ř.63 = 150,000 → ř.64 tax liability = 60,000 CZK
```

Emitted as a DPHDP3 XML and submitted via EPO/MOJE daně, with the matching DPHKH1.

---

## Validation checklist

- [ ] Current **DPHDP3 schema** (`dphdp3_epo2.xsd`) used; return type (řádné/opravné/dodatečné) correct
- [ ] DIČ and tax period correct; monthly vs quarterly consistent with the payer's status
- [ ] Output VAT per **current rates**; intra-EU/reverse-charge self-assessed on both sides where deductible
- [ ] Deduction full/partial/coefficient applied correctly (krácení where mixed supplies)
- [ ] Result = ř.62 − ř.63 → liability (ř.64) or excess deduction (ř.65)
- [ ] **Reconciles with DPHKH1** (control statement) and souhrnné hlášení for the period
- [ ] CZK amounts; filed electronically by the 25th-after-period deadline

---

*Last updated: 2026-05-31 — Czech VAT rates and the DPHDP3 schema change; confirm the current schema version, the period's VAT rates, deduction-coefficient rules, and the deadline against current Finanční správa (financnisprava.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření kontrolního hlášení (DPHKH1) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `f62684c6-138f-4f11-90b7-19db07655a60`

Převeďte transakční evidenci DPH na české kontrolní hlášení (DPHKH1) ve formátu XML pro EPO / MOJE daně — oddíly A.1–A.5 a B.1–B.3 podle prahu 10 000 Kč, identifikace odběratele/dodavatele (DIČ), evidenční číslo daňového dokladu, DUZP, základ a daň podle sazby, kontrolní součty oddílu C a zosúladenie s přiznáním DPHDP3, s příkladem (schéma dphkh1_epo2.xsd)


**Full skill instructions — Vytvoření kontrolního hlášení (DPHKH1) ve formátu XML:**

# Build Czech VAT Control Statement (DPHKH1 XML)

## Skill: Convert transactional VAT data into the Czech VAT control statement

**Region:** Czech Republic (Česká republika)
**Category:** Tax — DPH (VAT)
**Does:** Takes a period's invoice-level VAT transactions and assembles the **DPHKH1 (kontrolní hlášení / VAT control statement)** XML for electronic filing through the Finanční správa **EPO / MOJE daně** (Daňový portál), reconciling with the **DPHDP3** VAT return.
**Spec:** Finanční správa **DPHKH1** XML schema (`dphkh1_epo2.xsd`, current version)

> The VAT control statement (kontrolní hlášení) is a **transactional** report listing individual taxable supplies and acquisitions, used by the tax administration to cross-match counterparties. It is filed **electronically only**, alongside the DPHDP3 VAT return for the same tax period. Section (oddíl) names below follow the DPHKH1 form, not a verbatim XSD.

---

## When this applies

- VAT payers file the control statement for each tax period: **legal persons monthly**; natural persons follow their VAT-return period (monthly/quarterly).
- Deadline is the **25th day** after the period end (same as the DPHDP3). A **follow-up statement (následné kontrolní hlášení)** must be filed within **5 working days** of discovering an error or of a tax-office query (výzva).

---

## Structure (DPHKH1 → form sections → XML)

```
Header (VetaD)   period, statement type (řádné / opravné / následné), DIČ
Payer (VetaP)    taxpayer identification, contact
A.1   reverse-charge supplies made (domestic, §92a) — line per document
A.2   intra-EU acquisitions / received reverse-charge subject to self-assessment
A.3   special regime for investment gold
A.4   taxable supplies > 10,000 CZK incl. VAT — DIČ of customer, doc no., base + VAT per rate
A.5   taxable supplies ≤ 10,000 CZK — aggregated totals
B.1   received reverse-charge supplies (counterpart to A.1)
B.2   received supplies > 10,000 CZK with deduction — DIČ of supplier, doc no., base + VAT
B.3   received supplies ≤ 10,000 CZK — aggregated totals
C     control totals reconciling to DPHDP3 lines
```

---

## Data rules

- The **10,000 CZK (incl. VAT) threshold** decides itemised (A.4/B.2) vs aggregated (A.5/B.3) reporting.
- Each itemised line carries the **counterparty DIČ**, evidenční číslo daňového dokladu (document number), date of taxable supply (DUZP), and base + VAT split by **rate**.
- **Section C control totals** must tie to the corresponding DPHDP3 lines (A.4+A.5 base ↔ ř.1/ř.2; B.2+B.3 deduction ↔ ř.40/ř.41).
- Amounts in **CZK** per the schema's precision; document numbers must match those reported by the counterparty for cross-matching.
- A **follow-up (následné)** statement restates the full correct dataset, not just the delta.

---

## Worked example (monthly, outline)

```
Header: DIČ=CZ12345678, period 2025-05, type=řádné
A.4: doc INV-1001, customer DIČ=CZ87654321, base 1,000,000 + VAT 210,000 (standard)
B.2: doc SUP-220, supplier DIČ=CZ11223344, base 500,000 + VAT 105,000 (standard)
C:   Σ A.4 base 1,000,000 ↔ DPHDP3 ř.1 ; Σ B.2 VAT 105,000 ↔ ř.40
```

Emitted as a DPHKH1 XML and submitted via EPO/MOJE daně together with the period's DPHDP3.

---

## Validation checklist

- [ ] Current **DPHKH1 schema** (`dphkh1_epo2.xsd`) used; type (řádné/opravné/následné) correct
- [ ] DIČ and period correct; period matches the DPHDP3 (legal persons monthly)
- [ ] 10,000 CZK threshold applied — itemised A.4/B.2 vs aggregated A.5/B.3
- [ ] Counterparty DIČ, document number, DUZP and per-rate base+VAT on each itemised line
- [ ] Section C control totals **reconcile with DPHDP3** (ř.1/ř.2/ř.40/ř.41)
- [ ] Reverse-charge supplies in A.1/B.1; CZK amounts; filed electronically by the 25th
- [ ] Následné hlášení (if any) filed within 5 working days as the full corrected dataset

---

*Last updated: 2026-06-04 — confirm the current DPHKH1 schema version, the reporting threshold, VAT rates, and deadlines against current Finanční správa (financnisprava.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvořit souhrnné hlášení (Souhrnné hlášení XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `d92f7241-a898-45e1-aba1-5120639d36bf`

Převeďte záznamy o plněních v rámci EU na XML souhrnného hlášení (EC Sales List) pro elektronické podání přes EPO / MOJE daně Finanční správy — identifikace plátce a DIČ, řádky podle pořizovatele s kódem plnění, DIČ odběratele v jiném členském státě, počet plnění a úhrn hodnot, kontrola na přiznání k DPH, a vyřešený příklad


**Full skill instructions — Vytvořit souhrnné hlášení (Souhrnné hlášení XML):**

# Build Czech Recapitulative Statement (Souhrnné hlášení XML)

## Skill: Convert intra-EU supplies into a Czech recapitulative statement

**Region:** Czech Republic (Česká republika)
**Category:** Tax — DPH (souhrnné hlášení)
**Does:** Takes intra-Community supply records and assembles the **Souhrnné hlášení** (recapitulative statement / EC Sales List) XML for electronic submission through the Finanční správa **EPO / MOJE daně**.
**Spec:** Finanční správa **SHV** (Souhrnné hlášení) XML schema (current version)

> The souhrnné hlášení reports, per EU customer VAT ID, intra-Community **supplies of goods**, **triangular transactions**, and **services** with place of supply in another member state. It is filed **monthly** (electronically only) and must reconcile with the VAT return (DPHDP3) and the VAT control statement. Element names below follow the form structure.

---

## When this applies

- A VAT payer making intra-EU supplies files the souhrnné hlášení for each calendar month by the **25th** of the following month; for **services only**, it may follow the payer's tax period.
- A valid, VIES-active customer VAT ID is a substantive condition for the VAT exemption of the supply.

---

## Structure (SHV → XML)

```
Header (VetaD)    period (month/quarter + year), statement type (řádné/opravné/následné), DIČ
Payer (VetaP)     supplier identification
Lines (VetaR) — one per customer per transaction code:
   customer member state code + VAT ID (DIČ)
   transaction code:  0 = supply of goods
                      1 = triangular transaction (prostřední osoba)
                      3 = supply of services (§9(1) place of supply abroad)
   number of transactions / total value (CZK)
```

---

## Data rules

- **One line per customer per transaction code** with the **aggregated** value for the period (not per invoice); a customer receiving both goods and services appears on separate lines.
- **Transaction code** distinguishes goods (0), triangular (1), and services (3) — critical for correct EU cross-matching.
- **Customer VAT ID must be valid and active in VIES** (country prefix + number); the supplier's own DIČ identifies the payer.
- **Values in CZK**, whole crowns; the totals must **reconcile with the DPHDP3** intra-EU supply lines for the period.
- **Corrections** use the opravné/následné statement type referencing the original period.

---

## Worked example (outline)

```
Header: DIČ=CZ12345678, period 2025-05, type=řádné
Lines:
   SK  SK2020999888  code 0 (goods)     1,200,000 CZK
   DE  DE811234567   code 3 (services)    250,000 CZK
   AT  ATU12345678   code 1 (triangular)  300,000 CZK
```

Emitted as the SHV XML and submitted via EPO/MOJE daně; totals reconcile with the period's DPHDP3.

---

## Validation checklist

- [ ] Current **SHV schema** used; statement type (řádné/opravné/následné) correct
- [ ] DIČ and period correct; one line per customer **per transaction code** (aggregated)
- [ ] **Transaction code** correct (0 goods / 1 triangular / 3 services)
- [ ] Customer VAT IDs **valid & active in VIES** (country prefix correct)
- [ ] CZK whole-crown values; **reconcile with DPHDP3** intra-EU lines
- [ ] Filed electronically by the 25th-after-period deadline (services may follow the tax period)

---

*Last updated: 2026-05-31 — confirm the current SHV schema, transaction codes, VIES requirements, and the deadline against current Finanční správa (financnisprava.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
