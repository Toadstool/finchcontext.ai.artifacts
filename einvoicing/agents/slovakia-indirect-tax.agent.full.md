# Agent: Slovakia Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Slovakia: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Slovakia  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `4cc2f26b-37b0-5eae-86fb-ab8341817771`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Slovakia Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generovať faktúru EN 16931 UBL vo formáte XML (Peppol / IS EFA); Vytvorenie daňového priznania k DPH vo formáte XML; Vytvorenie hlásenia Intrastat-SK vo formáte XML; Vytvorenie XML kontrolného výkazu DPH (KVDPH); Vytvorenie súhrnného výkazu k DPH (SVDPH XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generovať faktúru EN 16931 UBL vo formáte XML (Peppol / IS EFA)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `1a950c8c-7be3-4419-8187-b7dd49cadf2f`

Preveďte bežné fakturačné údaje na platnú faktúru EN 16931 UBL 2.1 (Peppol BIS Billing 3.0) pre slovenské B2G podanie do IS EFA a B2B výmenu cez Peppol — identifikátory customization/profile, mapovanie strán/riadkov/daní, kódy kategórií DPH, pravidlá výpočtu a vyriešený príklad pripravený na schematronovú validáciu

**Full skill instructions — Generovať faktúru EN 16931 UBL vo formáte XML (Peppol / IS EFA):**

# Generate EN 16931 UBL Invoice XML (Slovakia / Peppol)

## Skill: Convert invoice data into a valid EN 16931 UBL 2.1 invoice

**Region:** Slovakia (Slovensko)
**Category:** E-Invoicing — IS EFA / Peppol
**Does:** Takes ordinary invoice data and produces an EN 16931-compliant UBL 2.1 `Invoice` document — the structured format for Slovak B2G submission to IS EFA and B2B exchange over the Peppol network (Peppol BIS Billing 3.0).
**Standard:** EN 16931, UBL 2.1, Peppol BIS Billing 3.0

> Slovakia accepts UBL 2.1 or CII D16B at EN 16931. This skill emits UBL 2.1. The B2B mandate routes invoices over Peppol with data reported to the government platform via an accredited provider. Validate against the Peppol BIS / EN 16931 schematron before sending.

---

## Input data required

| Input | EN 16931 term | UBL element |
|---|---|---|
| Invoice number, issue date, due date, type code | BT-1, BT-2, BT-9, BT-3 | `cbc:ID`, `cbc:IssueDate`, `cbc:DueDate`, `cbc:InvoiceTypeCode` |
| Currency | BT-5 | `cbc:DocumentCurrencyCode` |
| Seller name, address, IČ DPH (VAT), IČO | BT-27.., BT-31, BT-30 | `cac:AccountingSupplierParty` |
| Buyer name, address, VAT, IČO | BT-44.., BT-48 | `cac:AccountingCustomerParty` |
| Payment means, IBAN, due date | BG-16 | `cac:PaymentMeans` |
| Line items: name, quantity, net price, VAT category & rate | BG-25 | `cac:InvoiceLine` |

---

## Namespaces

| Prefix | URI |
|---|---|
| default | `urn:oasis:names:specification:ubl:schema:xsd:Invoice-2` |
| `cac` | `urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2` |
| `cbc` | `urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2` |

Identification:
- `cbc:CustomizationID` = `urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0`
- `cbc:ProfileID` = `urn:fdc:peppol.eu:2017:poacc:billing:01:1.0`

---

## Document structure to emit

```
Invoice
├── cbc:CustomizationID / cbc:ProfileID
├── cbc:ID / cbc:IssueDate / cbc:DueDate / cbc:InvoiceTypeCode (380) / cbc:DocumentCurrencyCode
├── cac:AccountingSupplierParty  (PartyName, PostalAddress, PartyTaxScheme, PartyLegalEntity)
├── cac:AccountingCustomerParty
├── cac:PaymentMeans             (PaymentMeansCode, PayeeFinancialAccount/IBAN)
├── cac:TaxTotal                 (TaxAmount + TaxSubtotal per category)
├── cac:LegalMonetaryTotal       (LineExtensionAmount, TaxExclusiveAmount, TaxInclusiveAmount, PayableAmount)
└── cac:InvoiceLine ...          (one per item)
```

### Party (seller / buyer)

| Element | Notes |
|---|---|
| `cac:PartyName/cbc:Name` | trading name |
| `cac:PostalAddress` | `cbc:StreetName`, `cbc:CityName`, `cbc:PostalZone`, `cac:Country/cbc:IdentificationCode` (`SK`) |
| `cac:PartyTaxScheme/cbc:CompanyID` | IČ DPH / VAT number (e.g. `SK2020123457`), with `cac:TaxScheme/cbc:ID` = `VAT` |
| `cac:PartyLegalEntity/cbc:CompanyID` | IČO (legal registration number) |

### InvoiceLine

| Element | Meaning |
|---|---|
| `cbc:ID` | line number |
| `cbc:InvoicedQuantity` | quantity (with `unitCode`, e.g. `HUR`) |
| `cbc:LineExtensionAmount` | line net (with `currencyID`) |
| `cac:Item/cbc:Name` | item name |
| `cac:Item/cac:ClassifiedTaxCategory/cbc:ID` | VAT category (`S`, `Z`, `E`, `AE`, `K`, `G`, `O`) |
| `cac:Item/cac:ClassifiedTaxCategory/cbc:Percent` | rate |
| `cac:Price/cbc:PriceAmount` | net unit price |

### TaxTotal / TaxSubtotal

| Element | Meaning |
|---|---|
| `cac:TaxTotal/cbc:TaxAmount` | total VAT |
| `cac:TaxSubtotal/cbc:TaxableAmount` | net per category+rate |
| `cac:TaxSubtotal/cbc:TaxAmount` | VAT per category+rate |
| `cac:TaxSubtotal/cac:TaxCategory/cbc:ID` + `cbc:Percent` | category + rate |

### LegalMonetaryTotal

`cbc:LineExtensionAmount` (Σ line nets), `cbc:TaxExclusiveAmount`, `cbc:TaxInclusiveAmount`, `cbc:PayableAmount` — all with `currencyID`.

---

## Calculation rules

- Line net = quantity × net unit price (2 decimals).
- Group lines by VAT category + rate → `TaxSubtotal`: `TaxableAmount` = Σ nets; `TaxAmount` = taxable × rate.
- `LineExtensionAmount` (header) = `TaxExclusiveAmount` = Σ line nets.
- `cac:TaxTotal/cbc:TaxAmount` = Σ subtotal VAT.
- `TaxInclusiveAmount` = exclusive + VAT; `PayableAmount` = inclusive − prepaid.
- Slovak standard VAT rate is 23% (as of 2025); reduced rates 19% and 5%. Confirm the current rates.

---

## Worked example (single standard-rate line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>2024-001</cbc:ID>
  <cbc:IssueDate>2024-01-15</cbc:IssueDate>
  <cbc:DueDate>2024-01-29</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty><cac:Party>
    <cac:PartyName><cbc:Name>Acme s.r.o.</cbc:Name></cac:PartyName>
    <cac:PostalAddress><cbc:StreetName>Programátorská 42</cbc:StreetName><cbc:CityName>Bratislava</cbc:CityName><cbc:PostalZone>81101</cbc:PostalZone><cac:Country><cbc:IdentificationCode>SK</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cbc:CompanyID>SK2020123457</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
    <cac:PartyLegalEntity><cbc:RegistrationName>Acme s.r.o.</cbc:RegistrationName><cbc:CompanyID>12345679</cbc:CompanyID></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    <cac:PartyName><cbc:Name>Klient a.s.</cbc:Name></cac:PartyName>
    <cac:PostalAddress><cbc:StreetName>Obchodná 7</cbc:StreetName><cbc:CityName>Košice</cbc:CityName><cbc:PostalZone>04001</cbc:PostalZone><cac:Country><cbc:IdentificationCode>SK</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cbc:CompanyID>SK2020654328</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
    <cac:PartyLegalEntity><cbc:RegistrationName>Klient a.s.</cbc:RegistrationName><cbc:CompanyID>87654326</cbc:CompanyID></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingCustomerParty>
  <cac:PaymentMeans><cbc:PaymentMeansCode>30</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>SK3112000000198742637541</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">2300.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">10000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">2300.00</cbc:TaxAmount>
      <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>23</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">10000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">10000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">12300.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">12300.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="HUR">40</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">10000.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Programátorské služby</cbc:Name>
      <cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>23</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">250.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

---

## Validation checklist

- [ ] `cbc:CustomizationID` / `cbc:ProfileID` set to the Peppol BIS Billing 3.0 values
- [ ] Seller and buyer have VAT (`PartyTaxScheme`) and legal IČO (`PartyLegalEntity`)
- [ ] Each `InvoiceLine` has quantity (`unitCode`), net price, line extension amount, VAT category + rate
- [ ] Every monetary amount carries the matching `currencyID`
- [ ] `TaxSubtotal` per category reconciles with line nets; `TaxTotal/TaxAmount` = Σ subtotals
- [ ] `TaxInclusiveAmount` = exclusive + VAT; `PayableAmount` correct
- [ ] Passes EN 16931 + Peppol BIS schematron before routing over Peppol / to IS EFA

---

*Last updated: 2026-09-27 — confirm the Slovak mandate's go-live date, accepted formats, VAT rates, and the accredited-provider reporting flow against the current Finančná správa / IS EFA specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvorenie daňového priznania k DPH vo formáte XML

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `b8f0c3a6-5d12-4e9b-8a47-2c6f1e0d9b35`

Preveďte evidenciu DPH na slovenské daňové priznanie k DPH vo formáte XML pre Finančnú správu (eDane) — DPH na výstupe v základnej a zníženej sadzbe, nadobudnutie z EÚ a reverse charge, odpočítanie dane (plné/pomerné/koeficient), výpočet vlastnej daňovej povinnosti alebo nadmerného odpočtu, zosúladenie s kontrolným výkazom (KVDPH) a súhrnným výkazom (SVDPH), s vyriešeným príkladom

**Full skill instructions — Vytvorenie daňového priznania k DPH vo formáte XML:**

# Build Slovak VAT Return (DPHv XML)

## Skill: Convert a VAT ledger into a Slovak VAT return

**Region:** Slovakia (Slovensko)
**Category:** Tax — DPH (VAT)
**Does:** Takes a period's VAT ledger and maps it onto the Slovak VAT return (daňové priznanie k DPH) XML for electronic submission through the Finančná správa **eDane** / portal.
**Spec:** Finančná správa VAT return XML schema (current `DPHv` version)

> The VAT return is filed **electronically** for the tax period (monthly or quarterly) and is accompanied by the **VAT control statement (KVDPH)** and, for intra-EU supplies, the **recapitulative statement (SVDPH)**. The three must reconcile. Line (riadok) references below follow the SK VAT return form, not a verbatim XSD.

---

## When this applies

- Registered VAT payers file the return by the **25th day** after the tax period, together with the KVDPH control statement.
- New/voluntarily-registered payers and special schemes have specific obligations — confirm the payer's status and period.

---

## Structure (VAT return → XML)

```
Header        tax period (month/quarter + year), return type (riadne/opravné/dodatočné), IČ DPH
Payer         taxpayer identification
Output VAT    supplies of goods/services at standard / reduced rate (base + VAT)
              intra-EU acquisitions, reverse-charge received (self-assessed)
              intra-EU supplies, exports, exempt supplies
Input VAT     deductible input VAT (full / proportional / coefficient)
Settlement    own tax liability (vlastná daňová povinnosť)  OR  excess deduction (nadmerný odpočet)
```

---

## Calculation rules

- **Output VAT = Σ (base × rate)** per applicable rate (standard / reduced — verify the **current SK rates**, which changed for 2025); intra-EU acquisitions and reverse-charge are self-assessed and usually deductible.
- **Input VAT deduction** is full, **proportional**, or **coefficient-reduced** where the payer makes both taxed and exempt supplies; apply the annual settlement coefficient where required.
- **Result = total output VAT − total deductible input VAT**: positive → own tax liability; negative → excess deduction (refund/carry per rules and the payer's reliability status).
- **Reconcile with KVDPH and SVDPH:** the return totals must tie to the control-statement sections and the recapitulative statement for the period.
- Amounts in **EUR** to cent precision.

---

## Worked example (monthly, outline)

```
Header: IČ DPH=SK2020123457, period 2025-05, type=riadne
Output:  base 100,000.00 → VAT 23,000.00 (standard 23%)
Input:   deductible input VAT 12,000.00
Settle:  23,000.00 − 12,000.00 = 11,000.00 EUR own tax liability
```

Emitted as the VAT-return XML and submitted via eDane, with the matching KVDPH (and SVDPH if intra-EU supplies occurred).

---

## Validation checklist

- [ ] Current VAT-return schema (`DPHv`) used; return type (riadne/opravné/dodatočné) correct
- [ ] IČ DPH and tax period correct; monthly vs quarterly consistent with payer status
- [ ] Output VAT per **current SK rates**; intra-EU/reverse-charge self-assessed on both sides where deductible
- [ ] Input VAT deduction full/proportional/coefficient applied correctly
- [ ] Result = output − input → own tax liability or excess deduction
- [ ] **Reconciles with KVDPH** (control statement) and **SVDPH** (recapitulative) for the period
- [ ] EUR amounts; filed electronically by the 25th-after-period deadline

---

*Last updated: 2026-09-27 — Slovak VAT rates and the return schema change; confirm the current schema version, the period's VAT rates, deduction rules, and the deadline against current Finančná správa (financnasprava.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvorenie hlásenia Intrastat-SK vo formáte XML

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `4d015a18-0383-4297-b681-cd06b64bdbdb`

Preveďte pohyby tovaru v rámci EÚ na hlásenie Intrastat-SK vo formáte XML pre Finančnú správu (štatistika pre Štatistický úrad SR) — prijatie a odoslanie, kódy tovaru podľa kombinovanej nomenklatúry (CN8), členský štát a krajina pôvodu, druh obchodu, druh dopravy, čistá hmotnosť a doplnková merná jednotka, fakturovaná a štatistická hodnota, prah oslobodenia, mesačné a negatívne hlásenie a zosúladenie s DPHv/SVDPH, s vyriešeným príkladom

**Full skill instructions — Vytvorenie hlásenia Intrastat-SK vo formáte XML:**

# Build Slovak Intrastat Declaration (Intrastat-SK XML)

## Skill: Convert intra-EU goods movements into a Slovak Intrastat-SK declaration

**Region:** Slovakia (Slovensko)
**Category:** Government — Statistics
**Does:** Takes a reference period's intra-EU goods movements and assembles the **Intrastat-SK** XML declaration (arrivals / prijatie and dispatches / odoslanie) for electronic filing to the **Finančná správa** (statistics collected for the **Štatistický úrad SR**) via the Intrastat-SK electronic application / eDane.
**Spec:** Finančná správa / ŠÚ SR — Intrastat-SK XML format (current version), based on the EU Intrastat / EMOS framework and the Combined Nomenclature (CN8).

> Intrastat-SK reports the physical movement of goods between Slovakia and other EU Member States once a reporting unit crosses the annual assimilation threshold. It is filed **monthly** per flow (separate arrivals and dispatches declarations) and is purely statistical — it is not a tax return, though it must be consistent with the VAT return (DPHv) and recapitulative statement (SVDPH). Element names below follow the Intrastat-SK form, not a verbatim XSD.

---

## When this applies
- A VAT payer (reporting unit) must report once its intra-EU **arrivals** or **dispatches** exceed the annual **threshold (prah oslobodenia)** set separately for each flow — confirm the current threshold values, which are revised yearly.
- The declaration is filed **monthly** by the statutory deadline (around the **15th working day** of the month after the reference period — confirm).
- Separate declarations are filed for each flow; a **nil (negatívne hlásenie)** declaration is filed if the obligation exists but there were no movements; a **replacement/correction (oprava)** declaration fixes a submitted period.

---

## Structure (FORM → XML)
```
Hlavička / header   reporting unit IČ DPH/IČO, reference period (mesiac + rok),
                    flow direction (prijatie / odoslanie), declaration type (riadne/opravné/negatívne)
Položky / items — repeating, one per commodity + partner combination:
   kód tovaru        CN8 commodity code (Combined Nomenclature, 8 digits)
   členský štát      partner Member State (dispatch country for arrivals / destination for dispatches)
   krajina pôvodu    country of origin (arrivals; ISO code)
   druh obchodu      nature of transaction code
   dodacie podmienky delivery terms / Incoterms (where required)
   druh dopravy      mode of transport
   čistá hmotnosť    net mass (kg)
   doplnková MJ      supplementary unit quantity (where the CN code requires one)
   fakturovaná hodnota invoiced value (EUR)
   štatistická hodnota statistical value (EUR; where required)
Súčet / totals      Σ invoiced/statistical value across items
```

---

## Data rules
- **CN8 commodity codes** must be valid for the reference year's Combined Nomenclature; net mass and the **supplementary unit** are mandatory where the CN code prescribes a supplementary unit.
- **Nature-of-transaction** and **mode-of-transport** codes follow the current Intrastat-SK code lists.
- Values in **EUR**, rounded to whole euro per the form convention (no cents) — confirm against the current format.
- **Reconcile:** intra-EU goods values should be broadly consistent with the EU acquisitions / supplies on the **DPHv** and the **SVDPH** for the period, allowing for valuation and coverage differences.
- Threshold is assessed **per flow and per year**; crossing it mid-year triggers the obligation from that month onward.

---

## Worked example (outline)
```
Hlavička: IČ DPH=SK2020123457, period 2025-05, flow=prijatie (arrivals), type=riadne
Item 1: CN8=84713000, partner=DE, origin=CN, transaction=11, mass=120 kg, value 8,000
Item 2: CN8=85285900, partner=CZ, origin=CZ, transaction=11, mass=40 kg, value 2,000
Totals: 10,000
```
Emitted as the Intrastat-SK XML and submitted via the Finančná správa portal; values are broadly consistent with EU acquisitions on the DPHv for the period.

---

## Validation checklist
- [ ] Current Intrastat-SK format/version used; flow and declaration type correct
- [ ] Reporting unit IČ DPH/IČO and reference period correct; threshold crossed for that flow
- [ ] CN8 codes valid for the year; net mass and supplementary units present where required
- [ ] Nature-of-transaction, mode-of-transport, partner Member State and origin codes valid
- [ ] Values in EUR per form rounding; totals computed
- [ ] Broadly **reconciles with DPHv / SVDPH** intra-EU movements
- [ ] Filed monthly by the deadline; nil declaration filed where no movements

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, CN8 / code lists, thresholds, and deadline against current authority (financnasprava.sk / statistics.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvorenie XML kontrolného výkazu DPH (KVDPH)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `6f1d9d37-ff78-4a29-aa41-2ac73a50fc78`

Preveďte podrobné transakcie DPH na kontrolný výkaz DPH (KVDPH) vo formáte XML pre Finančnú správu (eDane) — sekcie A.1/A.2/B.1/B.2/B.3/C/D, základ dane a DPH podľa sadzby, agregované zjednodušené faktúry, opravné a dodatočné výkazy a zosúladenie s daňovým priznaním k DPH, s vyriešeným príkladom (schéma KVDPHv25 platná od 1.1.2025)

**Full skill instructions — Vytvorenie XML kontrolného výkazu DPH (KVDPH):**

# Build Slovak VAT Control Statement (KVDPH XML)

## Skill: Convert detailed VAT transactions into a Slovak VAT control statement

**Region:** Slovakia (Slovensko)
**Category:** Tax — DPH (VAT)
**Does:** Takes a period's detailed VAT transaction data and assembles the **Kontrolný výkaz DPH (KVDPH)** XML — the transaction-level VAT control statement Slovak VAT payers file alongside the VAT return — for submission through the Finančná správa eDane / portal.
**Spec:** Finančná správa **KVDPHv25** XML schema (control statement valid from 1.1.2025)

> The control statement reports VAT transactions **section by section** (issued invoices, received invoices, credit/debit notes, simplified invoices, and totals). It is filed for the **same period as the VAT return** (monthly or quarterly). The schema is versioned (**KVDPHv25**) — validate against the current Finančná správa XSD. Submission is electronic for VAT payers (eDane / authorised access).

---

## When this applies

- Every registered VAT payer that has transactions to report files a KVDPH for each tax period, by the VAT-return deadline (generally the **25th day** after the period end).
- It complements (does not replace) the VAT return (`DPHv`) and the recapitulative statement (`SVDPH`) for intra-EU supplies.

---

## Section structure (KVDPH)

| Section | Reports |
|---|---|
| **A.1** | Issued invoices with Slovak VAT (output tax), per invoice |
| **A.2** | Issued invoices under domestic reverse-charge (selected commodities) |
| **B.1** | Received invoices where the customer is liable (reverse charge) |
| **B.2** | Received invoices with input-VAT deduction, per invoice |
| **B.3** | Received simplified invoices (e.g. cash-register receipts) — aggregated |
| **C.1 / C.2** | Credit/debit notes to issued (C.1) and received (C.2) invoices |
| **D.1 / D.2** | Supplies via electronic cash register (D.1) and other supplies without invoice obligation (D.2) |

---

## Input data required (per line)

| Group | Fields |
|---|---|
| Header | VAT payer IČ DPH, name, tax period (month/quarter + year), statement type (riadny/opravný/dodatočný) |
| Counterparty | counterparty IČ DPH (for A.1/B.2 etc.) |
| Invoice | invoice number, date of supply / tax point |
| Amounts | tax base and VAT amount per applicable rate (standard 23% from 1 January 2025, plus the reduced rates in force); for some sections, the deductible portion |
| Codes | commodity code for reverse-charge sections; correction references for C.1/C.2 |

---

## Data rules

- **Each section has its own record layout** — map transactions to the correct section (A.1 output, B.2 input, B.3 simplified aggregated, C/D as applicable). Misclassification is the most common rejection.
- **Tax base and VAT** are reported per rate; the **standard rate and reduced rate(s)** must match the current Slovak rates for the period (verify — rates have changed for 2025).
- **B.3** (simplified/cash-register receipts) is reported as **aggregated totals**, not per receipt; A.1/B.2 are **per invoice**.
- **Credit/debit notes (C.1/C.2)** reference the original document and carry signed adjustment amounts.
- **The KVDPH should reconcile with the VAT return** figures for the period; statement type (ordinary/corrective/supplementary) must be set correctly when amending.
- Amounts in EUR to cent precision.

---

## Worked example (A.1 + B.2 outline)

```
Header: IČ DPH=SK2020123457, period=2025-05, type=riadny
A.1 (issued, output): inv 2025/118, counterparty SK2020999882, date 2025-05-10,
     base 10000.00, VAT 2300.00 (23%)
B.2 (received, input): inv FV-552, supplier SK2020777660, date 2025-05-12,
     base 4000.00, VAT 920.00 (23%), deductible 920.00
B.3 (simplified, aggregated): total base 1500.00, total VAT 345.00
```

Emitted as a KVDPHv25 XML and submitted via eDane; figures reconcile to the period's VAT return.

---

## Validation checklist

- [ ] Current **KVDPHv25** schema used and validated; statement type (riadny/opravný/dodatočný) correct
- [ ] VAT payer **IČ DPH** and tax period correct; counterparty IČ DPH present where required
- [ ] Transactions mapped to the **correct sections** (A.1/A.2/B.1/B.2/B.3/C/D)
- [ ] Tax base + VAT per **current-year rate** (standard / reduced); deductible portions correct in B.2
- [ ] B.3 reported as **aggregated** totals; A.1/B.2 per invoice
- [ ] C.1/C.2 reference original documents; signed adjustment amounts correct
- [ ] KVDPH **reconciles with the VAT return** for the period
- [ ] Deadline (generally 25th after period end) met; submitted electronically

---

*Last updated: 2026-09-27 — Slovak VAT rates and the KVDPH schema change; confirm the current KVDPHv25 schema, the period's VAT rates, section rules, and the deadline against current Finančná správa (financnasprava.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvorenie súhrnného výkazu k DPH (SVDPH XML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `2755d0c5-7c80-46a0-abb2-b1af7306bf23`

Preveďte záznamy o intrakomunitárnych dodaniach na súhrnný výkaz k DPH (SVDPH) vo formáte XML pre Finančnú správu (eDane) — IČ DPH dodávateľa a obdobie (mesiac/štvrťrok), riadky podľa IČ DPH odberateľa a kódu transakcie (0=tovar, 1=trojstranný obchod ako prvý odberateľ, 2=služby), agregácia hodnôt na odberateľa, voľba štvrťročného obdobia pri prahu 50 000 EUR, riadny/opravný/dodatočný výkaz a zosúladenie s DPHv a KVDPH, s vyriešeným príkladom (schéma SVDPHv20)

**Full skill instructions — Vytvorenie súhrnného výkazu k DPH (SVDPH XML):**

# Build Slovak EC Sales / Recapitulative Statement (SVDPH XML)

## Skill: Convert intra-EU supply records into a Slovak recapitulative statement

**Region:** Slovakia (Slovensko)
**Category:** Tax — VAT
**Does:** Takes a period's intra-EU supply records and assembles the **SVDPH (súhrnný výkaz / recapitulative statement)** XML for electronic filing to the **Finančná správa** via the **eDane** application / portal.
**Spec:** Finančná správa — recapitulative statement XML schema (current `SVDPHv20` version)

> The recapitulative statement reports intra-Community supplies of goods, triangulation as the middle party, and intra-EU supplies of services taxed in the customer's state under the general place-of-supply rule. It is filed per **calendar month**, with a **quarterly** option only where intra-EU goods supplies stay under the threshold. It must reconcile with the VAT return (DPHv) and the control statement (KVDPH). Element names below follow the SVDPH form, not a verbatim XSD.

---

## When this applies
- VAT payers making intra-Community supplies of goods/services, or acting as the middle party in triangular trade, file the SVDPH **electronically by the 25th day** after the period.
- Period is **monthly** by default; a **quarterly** period is allowed only if intra-EU goods supplies do not exceed **EUR 50,000** in the current or any of the four preceding quarters.
- A **corrective (opravný)** statement replaces a not-yet-due statement; an **amending (dodatočný)** statement fixes an already-submitted period.

---

## Structure (FORM → XML)
```
Hlavička / header   IČ DPH (SKxxxxxxxxxx), period (mesiac/štvrťrok + rok),
                    statement type (riadny / opravný / dodatočný)
Identifikácia       payer name and address
Riadky / lines — repeating, one per customer VAT ID + transaction code:
   IČ DPH odberateľa  customer's EU VAT identification number (country prefix + number)
   kód               transaction code: 0=goods, 1=triangulation (middle party), 2=services
   hodnota           total value of supplies to that customer for the period (EUR)
Súčet / totals      Σ values across all lines
```

---

## Data rules
- One line **aggregates all supplies of the same code to the same customer VAT ID** for the period; do not split per invoice.
- Each customer **IČ DPH must be a valid, VIES-confirmed EU VAT number** (correct country prefix; not a Slovak number).
- **Code 1 (triangulation)** is used only by the middle party in a three-party chain; code 2 services are only those taxed in the customer's state under the general B2B rule.
- Values are reported in **EUR**, rounded to whole euro per the form's convention (no cents on SVDPH lines) — confirm against current schema.
- **Reconcile:** Σ goods lines must tie to the intra-EU supplies line of the **DPHv** return; the same transactions appear in **KVDPH** where applicable.

---

## Worked example (outline)
```
Hlavička: IČ DPH=SK2020123457, period 2025-05, type=riadny
Line 1: odberateľ DE811234565, kód 0 (goods),    hodnota 40,000
Line 2: odberateľ CZ12345679,  kód 2 (services), hodnota 10,000
Totals: 50,000
```
Emitted as the SVDPH XML and submitted via eDane; goods total ties to the DPHv intra-EU supplies line for the period.

---

## Validation checklist
- [ ] Current `SVDPHv20` schema used; statement type (riadny/opravný/dodatočný) correct
- [ ] IČ DPH and period correct; monthly vs quarterly consistent with the EUR 50,000 goods threshold
- [ ] Each customer VAT ID valid and VIES-confirmed (non-SK prefix)
- [ ] Transaction codes 0/1/2 applied correctly; one aggregated line per customer+code
- [ ] Values in EUR per form rounding; totals computed
- [ ] **Reconciles with DPHv** intra-EU supplies and **KVDPH** for the period
- [ ] Filed electronically by the 25th-after-period deadline

---

*Last updated: 2026-09-28 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (financnasprava.sk) guidance before use.*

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
