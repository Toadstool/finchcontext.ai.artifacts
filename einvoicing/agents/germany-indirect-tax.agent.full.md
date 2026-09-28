# Agent: Germany Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Germany: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `b6e71f22-91e0-5d48-aa78-3a164c279337`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: XRechnung-Rechnungs-XML (EN 16931) erzeugen; Intrastat-Meldung (Intrahandelsstatistik) über IDEV erstellen; Umsatzsteuer-Jahreserklärung als ELSTER-XML erzeugen; Umsatzsteuer-Voranmeldung (UStVA) als ELSTER-XML erzeugen; Zusammenfassende Meldung (ZM) als ELSTER-XML erzeugen.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: XRechnung-Rechnungs-XML (EN 16931) erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `e2589a4f-ce85-4714-9943-ad419c48b52e`

Konvertieren Sie gewöhnliche Rechnungsdaten in eine EN-16931-konforme XRechnung im UN/CEFACT-CII-Format (CrossIndustryInvoice) — Namensräume, BT-zugeordnete Feldpfade, Umsatzsteuer-Kategoriecodes, Regeln zur Summenberechnung und ein durchgearbeitetes Beispiel, bereit für die KoSIT-Validierung und die B2G-/B2B-Übermittlung

**Full skill instructions — XRechnung-Rechnungs-XML (EN 16931) erzeugen:**

# Generate XRechnung (EN 16931) Invoice XML

## Skill: Convert invoice data into a valid XRechnung CII XML

**Region:** Germany (Deutschland)
**Category:** E-Invoicing — E-Rechnung
**Does:** Takes ordinary invoice data and produces an EN 16931-compliant XRechnung in UN/CEFACT CII (`CrossIndustryInvoice`) form, suitable for B2G submission and domestic B2B.
**Standard:** EN 16931 + XRechnung CIUS (current version, e.g. 3.x)

> XRechnung can be expressed as UN/CEFACT CII or UBL. This skill emits CII. Validate the result against the XRechnung schematron (KoSIT validator) before sending — business rules (BR-DE-*) are stricter than the base XSD.

---

## Input data required

| Input | EN 16931 term | Used for |
|---|---|---|
| Invoice number, issue date, type code | BT-1, BT-2, BT-3 | `ExchangedDocument` |
| Buyer reference (Leitweg-ID for B2G) | BT-10 | `BuyerReference` |
| Currency | BT-5 | `InvoiceCurrencyCode` |
| Seller name, address, VAT ID | BT-27, BT-35.., BT-31 | `SellerTradeParty` |
| Buyer name, address, VAT ID | BT-44, BT-50.., BT-48 | `BuyerTradeParty` |
| Payment means, IBAN, due date | BG-16, BT-9 | `SpecifiedTradeSettlementPaymentMeans` |
| Line items: name, quantity, net price, VAT category & rate | BG-25 | `IncludedSupplyChainTradeLineItem` |

A mandatory **BT-10 Buyer reference** (Leitweg-ID) is required for German B2G invoices.

---

## Namespaces (CII)

| Prefix | URI |
|---|---|
| `rsm` | `urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100` |
| `ram` | `urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100` |
| `udt` | `urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100` |

The specification identifier (BT-24) is set in `GuidelineSpecifiedDocumentContextParameter`:
`urn:cen.eu:en16931:2017#compliant#urn:xoev-de:kosit:standard:xrechnung_3.0`

---

## Document structure to emit

```
rsm:CrossIndustryInvoice
├── rsm:ExchangedDocumentContext        (BT-24 spec identifier)
├── rsm:ExchangedDocument               (BT-1 number, BT-3 type, BT-2 date)
└── rsm:SupplyChainTradeTransaction
    ├── ram:IncludedSupplyChainTradeLineItem ...  (one per line)
    ├── ram:ApplicableHeaderTradeAgreement   (seller, buyer, BT-10)
    ├── ram:ApplicableHeaderTradeDelivery    (delivery)
    └── ram:ApplicableHeaderTradeSettlement  (currency, VAT breakdown, totals, payment)
```

### Key header fields

| Field | EN 16931 | Element path |
|---|---|---|
| Invoice number | BT-1 | `ExchangedDocument/ram:ID` |
| Type code | BT-3 | `ExchangedDocument/ram:TypeCode` (`380` invoice, `381` credit note) |
| Issue date | BT-2 | `ExchangedDocument/ram:IssueDateTime/udt:DateTimeString` format `102` = `YYYYMMDD` |
| Currency | BT-5 | `...HeaderTradeSettlement/ram:InvoiceCurrencyCode` |
| Buyer reference | BT-10 | `...HeaderTradeAgreement/ram:BuyerReference` |

### Totals (`ram:SpecifiedTradeSettlementHeaderMonetarySummation`)

| Field | EN 16931 | Element |
|---|---|---|
| Sum of line net amounts | BT-106 | `ram:LineTotalAmount` |
| Total without VAT | BT-109 | `ram:TaxBasisTotalAmount` |
| Total VAT | BT-110 | `ram:TaxTotalAmount` (with `currencyID`) |
| Grand total (incl. VAT) | BT-112 | `ram:GrandTotalAmount` |
| Amount due for payment | BT-115 | `ram:DuePayableAmount` |

---

## VAT category codes (BT-151 / BT-118)

| Code | Meaning |
|---|---|
| `S` | Standard rate (19% / 7% in Germany) |
| `Z` | Zero-rated |
| `E` | Exempt |
| `AE` | Reverse charge |
| `K` | Intra-community supply |
| `G` | Export outside EU |
| `O` | Outside scope of VAT |

Each VAT breakdown group (`ram:ApplicableTradeTax` under settlement) needs `CategoryCode`, `RateApplicablePercent`, `BasisAmount`, `CalculatedAmount`, and a `TypeCode` of `VAT`. For categories other than `S`/`Z`, supply an exemption reason.

---

## Calculation rules

- Line net amount = quantity × net unit price, rounded to 2 decimals (BT-131).
- Group line nets by VAT category + rate → each group's `BasisAmount` (BT-116); `CalculatedAmount` (BT-117) = basis × rate.
- `TaxBasisTotalAmount` (BT-109) = Σ group basis; `TaxTotalAmount` (BT-110) = Σ group VAT.
- `GrandTotalAmount` (BT-112) = BT-109 + BT-110; `DuePayableAmount` (BT-115) = BT-112 − prepaid.
- Monetary values: 2 decimals; the document-level `TaxTotalAmount` carries a `currencyID` attribute.

---

## Worked example (single standard-rate line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice
  xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"
  xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"
  xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:xoev-de:kosit:standard:xrechnung_3.0</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>RE-2024-001</ram:ID>
    <ram:TypeCode>380</ram:TypeCode>
    <ram:IssueDateTime><udt:DateTimeString format="102">20240115</udt:DateTimeString></ram:IssueDateTime>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:AssociatedDocumentLineDocument><ram:LineID>1</ram:LineID></ram:AssociatedDocumentLineDocument>
      <ram:SpecifiedTradeProduct><ram:Name>Beratungsleistung</ram:Name></ram:SpecifiedTradeProduct>
      <ram:SpecifiedLineTradeAgreement>
        <ram:NetPriceProductTradePrice><ram:ChargeAmount>250.00</ram:ChargeAmount></ram:NetPriceProductTradePrice>
      </ram:SpecifiedLineTradeAgreement>
      <ram:SpecifiedLineTradeDelivery><ram:BilledQuantity unitCode="HUR">40</ram:BilledQuantity></ram:SpecifiedLineTradeDelivery>
      <ram:SpecifiedLineTradeSettlement>
        <ram:ApplicableTradeTax><ram:TypeCode>VAT</ram:TypeCode><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>19</ram:RateApplicablePercent></ram:ApplicableTradeTax>
        <ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>10000.00</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation>
      </ram:SpecifiedLineTradeSettlement>
    </ram:IncludedSupplyChainTradeLineItem>
    <ram:ApplicableHeaderTradeAgreement>
      <ram:BuyerReference>04011000-12345-03</ram:BuyerReference>
      <ram:SellerTradeParty>
        <ram:Name>Acme GmbH</ram:Name>
        <ram:PostalTradeAddress><ram:PostcodeCode>10115</ram:PostcodeCode><ram:LineOne>Beispielstr. 1</ram:LineOne><ram:CityName>Berlin</ram:CityName><ram:CountryID>DE</ram:CountryID></ram:PostalTradeAddress>
        <ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">DE123456789</ram:ID></ram:SpecifiedTaxRegistration>
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        <ram:Name>Kunde AG</ram:Name>
        <ram:PostalTradeAddress><ram:PostcodeCode>80331</ram:PostcodeCode><ram:LineOne>Kundenweg 7</ram:LineOne><ram:CityName>München</ram:CityName><ram:CountryID>DE</ram:CountryID></ram:PostalTradeAddress>
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery/>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>
      <ram:ApplicableTradeTax>
        <ram:CalculatedAmount>1900.00</ram:CalculatedAmount><ram:TypeCode>VAT</ram:TypeCode>
        <ram:BasisAmount>10000.00</ram:BasisAmount><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>19</ram:RateApplicablePercent>
      </ram:ApplicableTradeTax>
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>10000.00</ram:LineTotalAmount>
        <ram:TaxBasisTotalAmount>10000.00</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="EUR">1900.00</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>11900.00</ram:GrandTotalAmount>
        <ram:DuePayableAmount>11900.00</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>
```

---

## Validation checklist

- [ ] BT-24 specification identifier matches the target XRechnung version
- [ ] BT-10 Buyer reference (Leitweg-ID) present for B2G
- [ ] Seller VAT ID present with `schemeID="VA"`
- [ ] Each line has quantity (with `unitCode`), net price, VAT category + rate, line total
- [ ] Per-category VAT breakdown reconciles with the sum of lines
- [ ] BT-112 = BT-109 + BT-110; BT-115 = BT-112 − prepaid
- [ ] `TaxTotalAmount` carries `currencyID`
- [ ] Passes the KoSIT XRechnung validator (XSD + schematron) before sending

---

*Last updated: 2026-09-27 — confirm the current XRechnung CIUS version, the BT-24 specification identifier, and BR-DE business rules against the KoSIT publication before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Intrastat-Meldung (Intrahandelsstatistik) über IDEV erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `a5c5df46-33ef-452f-a8b1-14dc6cf9c8f7`

Wandeln Sie innergemeinschaftliche Warenbewegungen in die Intrastat-Meldung (Intrahandelsstatistik) im INSTAT-Format über IDEV für das Statistische Bundesamt (Destatis) um — getrennt nach Eingängen und Versendungen, 8-stellige Warennummer (CN8/KN), Partnermitgliedstaat und USt-IdNr. (Versendung), Art des Geschäfts, Verkehrszweig, Bundesland, Eigenmasse und Rechnungs-/statistischer Wert in Euro, Anmeldeschwelle und Leermeldung, mit Beispiel

**Full skill instructions — Intrastat-Meldung (Intrahandelsstatistik) über IDEV erstellen:**

# Build German Intrastat Declaration (Intrahandelsstatistik — IDEV/INSTAT)

## Skill: Convert intra-EU goods movements into an Intrastat declaration

**Region:** Germany (Deutschland)
**Category:** Government — Statistics
**Does:** Takes a period's intra-EU goods movements and assembles the **Intrastat (Intrahandelsstatistik) declaration** as an INSTAT-style structured submission for electronic filing to the Statistisches Bundesamt (Destatis) via **IDEV** (online) or .eStatistik.core, split into arrivals (Eingänge) and dispatches (Versendungen).
**Spec:** Statistisches Bundesamt (Destatis) — Intrahandelsstatistik / IDEV (INSTAT structure, current version)

> Intrastat collects the statistical value and detail of goods physically moving between Germany and other EU member states, separately for arrivals and dispatches. It is filed **monthly** by businesses whose intra-EU trade exceeds the reporting threshold (Anmeldeschwelle). It is a statistical, not a tax, return but is cross-checked against VAT/ZM data. Element names below follow the form, not a verbatim INSTAT schema.

---

## When this applies

- A business whose intra-EU arrivals or dispatches exceeded the annual **Anmeldeschwelle** (separate thresholds for Eingänge and Versendungen — confirm current values) must file monthly.
- Each flow direction is a separate declaration; nil reports (Leermeldung) are required for a month with no movements once the obligation exists.
- Not required for goods covered by exemptions or for movements below the simplified-value rules; samples, returns, and triangular flows follow specific coding.

---

## Document structure (FORM → XML)

```
header        reporting period (month/year), Versandweg, party + Meldenummer
              flow direction: arrivals (Eingang) / dispatches (Versendung)
line items (per commodity line):
   Warennummer (CN8 / KN-Warennummer, 8-digit)
   Bestimmungs-/Ursprungsland (partner member state code)
   Ursprungsland (country of origin, dispatches)
   Bundesland (region of origin/destination)
   Art des Geschäfts (nature of transaction code)
   Verkehrszweig (mode of transport)
   Eigenmasse (net mass kg) / besondere Maßeinheit (supplementary unit)
   Rechnungsbetrag (invoice value EUR) / statistischer Wert (statistical value EUR)
   USt-IdNr. of partner (dispatches, since 2022)
```

---

## Data rules

- Commodity is coded with the current **8-digit Warennummer (CN8/Kombinierte Nomenklatur)**; the nomenclature changes yearly — use the version valid for the reference period.
- **Values in whole EUR**; report the invoice value and, where required, the statistical value (Rechnungswert / statistischer Wert); net mass in whole kg, plus the supplementary unit where the CN8 line requires one.
- For **dispatches**, report the partner's **USt-IdNr.** and the country of origin; for arrivals, report the country of consignment.
- The reporting party is identified by a Destatis **Meldenummer** (and USt-IdNr.); use the correct Bundesland and nature-of-transaction / transport codes.
- Reconcile totals broadly with the **VAT return / Zusammenfassende Meldung**, but note Intrastat measures physical movement, so figures legitimately differ from the ZM.

---

## Worked example (outline)

```
Period 05/2026, dispatches (Versendung), Meldenummer 1234567
Line 1: Warennummer 84713000, partner FR, USt-IdNr. FR15345678901
        nature of transaction 11, transport mode 3 (road)
        Eigenmasse 250 kg, Rechnungsbetrag 18,500 EUR, statistischer Wert 18,700 EUR
Line 2: Warennummer 39269097, partner NL, net mass 80 kg, value 2,400 EUR
```

Submitted via IDEV to Destatis as the monthly Versendungen declaration; totals broadly reconcile with the period's intra-Community supplies in the ZM/UStVA.

---

## Validation checklist

- [ ] Correct **reference month/year** and flow direction (Eingang vs. Versendung)
- [ ] Valid **8-digit Warennummer (CN8)** for the period's nomenclature version
- [ ] Partner member-state code; for dispatches, partner **USt-IdNr.** and origin country
- [ ] Nature-of-transaction, transport mode, and Bundesland codes set
- [ ] **Net mass (kg)** and supplementary unit where required; values in whole EUR
- [ ] Meldenummer / USt-IdNr. of the reporting party correct; nil report filed if obligated
- [ ] Reasonable reconciliation with ZM/UStVA; submitted via IDEV to Destatis by the deadline

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (destatis.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Umsatzsteuer-Jahreserklärung als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `f5504cf6-5707-4543-a95b-49634ee22f49`

Wandeln Sie die Jahressummen der Umsatzsteuer in die Umsatzsteuer-Jahreserklärung (USt 2 A) als ELSTER-XML (über ERiC) für das Finanzamt um — Zuordnung zu den Kennzahlen (Kz 81 zu 19%, Kz 86 zu 7%, Vorsteuer Kz 66, §13b, innergemeinschaftliche Erwerbe, §15a-Berichtigung), Beträge in Euro, Abgleich mit den unterjährigen UStVA und Ermittlung der Abschlusszahlung/Erstattung, mit Beispiel

**Full skill instructions — Umsatzsteuer-Jahreserklärung als ELSTER-XML erzeugen:**

# Generate German Annual VAT Return (Umsatzsteuer-Jahreserklärung — ELSTER XML)

## Skill: Convert annual VAT figures into an Umsatzsteuer-Jahreserklärung

**Region:** Germany (Deutschland)
**Category:** Tax — VAT
**Does:** Takes the year's aggregated VAT figures and assembles the **Umsatzsteuer-Jahreserklärung (USt 2 A)** as the **ELSTER** XML (transmitted via ERiC) for electronic filing to the Finanzamt, reconciled with the periodic Umsatzsteuer-Voranmeldungen (UStVA) already filed during the year.
**Spec:** Finanzamt / ELSTER — Umsatzsteuer-Jahreserklärung (ERiC, current annual form version)

> The annual VAT return consolidates a full calendar year of taxable supplies, input VAT, reverse-charge and intra-Community transactions into the definitive yearly assessment. It is filed **once a year** and the difference between the year's declared liability and the sum of the monthly/quarterly UStVA payments becomes the final balancing payment or refund. Element names below follow the form (Kennzahlen) and not a verbatim ELSTER XSD.

---

## When this applies

- A taxable person registered for VAT in Germany must file the annual return after year-end; for tax-advised filers the deadline is extended (e.g. the 2024 return generally by **30 April 2026** with adviser; otherwise the **31 July** following the year — confirm current deadlines).
- It is required even where periodic UStVA were filed, and even for years in which the Kleinunternehmer or zero-activity situations apply (check current filing obligations after the 2024 Kleinunternehmer reform).
- Use it to declare year-end corrections (Vorsteuerberichtigung § 15a, private-use, input-VAT apportionment) not captured in the periodic returns.

---

## Document structure (FORM → XML)

```
header        tax year, Steuernummer, Finanzamt, filer/Berater data, correction flag
taxable turnover:
   Kz 81   supplies at 19%        / Kz 86   supplies at 7%
   Kz 35/36 supplies at other/old rates
   Kz 77   tax-free intra-Community supplies (§ 4 Nr. 1b)
   Kz 41   tax-free supplies with input-VAT deduction (exports etc.)
reverse charge (§ 13b) and intra-Community acquisitions (innergem. Erwerbe)
input VAT:
   Kz 66   Vorsteuer from invoices / Kz 61 intra-Community / Kz 62 Einfuhrumsatzsteuer
adjustments:  § 15a Vorsteuerberichtigung, private use
result:       annual tax, less UStVA prepayments → Abschlusszahlung/Erstattung
```

---

## Data rules

- **Use the same Kennzahlen logic as the UStVA** (Kz 81 at 19%, Kz 86 at 7%, Vorsteuer Kz 66, intra-Community acquisitions, § 13b reverse charge); the annual figures are the year's totals, not a 13th period.
- **Amounts: net bases in whole EUR, tax amounts in EUR with cents** per the form rounding; do not round individual transactions inconsistently.
- The declared annual liability **must reconcile with the sum of the UStVA payments**; the system computes the balancing amount (verbleibende Umsatzsteuer / Abschlusszahlung) versus prepayments already made.
- Apply **year-end-only items**: § 15a input-VAT adjustment, private-use of goods/services, mixed-use apportionment, and any corrections of earlier periodic errors.
- The filer is identified by **Steuernummer** (and USt-IdNr. where intra-Community transactions are reported); set the correction flag (berichtigte Erklärung) when amending.

---

## Worked example (outline)

```
Year 2025, Steuernummer 27/123/45678, Finanzamt München
Kz 81  domestic supplies 19%      net 500,000   → output VAT 95,000.00
Kz 86  domestic supplies  7%      net  40,000   → output VAT  2,800.00
Kz 66  input VAT (Vorsteuer)                       62,300.00
Annual VAT due                                      35,500.00
Sum of UStVA prepayments made during 2025           33,000.00
Abschlusszahlung (balancing payment)                 2,500.00
```

Emitted as the Umsatzsteuer-Jahreserklärung ELSTER XML, transmitted via ERiC to the Finanzamt; the balancing amount reconciles with the UStVA prepayments.

---

## Validation checklist

- [ ] Correct **tax year**, Steuernummer, Finanzamt; correction flag set if amending
- [ ] Turnover mapped to the right rate Kennzahlen (19% Kz 81 / 7% Kz 86), tax-free and intra-Community lines complete
- [ ] **Reverse charge (§ 13b)** and intra-Community acquisitions declared
- [ ] **Vorsteuer (Kz 66)** and Einfuhrumsatzsteuer captured; § 15a adjustments and private use included
- [ ] Net bases in whole EUR, tax amounts with cents; rounding per the form
- [ ] Annual liability **reconciles with the sum of UStVA prepayments**; balancing amount correct
- [ ] Transmitted via ELSTER/ERiC to the Finanzamt by the applicable deadline

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (elster.de / bmf.bund.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Umsatzsteuer-Voranmeldung (UStVA) als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `9b97349e-db70-4d6a-bc94-9297686b4438`

Wandeln Sie periodische Umsatzsteuerzahlen in die Umsatzsteuer-Voranmeldung (UStVA) als ELSTER-XML (über ERiC) um — Zuordnung zu den Kennzahlen (Kz 81 zu 19%, Kz 86 zu 7%, Vorsteuer Kz 66, Zahllast Kz 83), Reverse-Charge nach §13b, innergemeinschaftliche Erwerbe, Einfuhrumsatzsteuer, Dauerfristverlängerung/Sondervorauszahlung und ein durchgerechnetes Beispiel

**Full skill instructions — Umsatzsteuer-Voranmeldung (UStVA) als ELSTER-XML erzeugen:**

# Generate German Advance VAT Return (UStVA — ELSTER XML)

## Skill: Convert periodic VAT figures into an Umsatzsteuer-Voranmeldung ELSTER XML

**Region:** Germany (Deutschland)
**Category:** Tax — Umsatzsteuer (VAT)
**Does:** Takes a period's VAT figures and maps them onto the **Umsatzsteuer-Voranmeldung (UStVA)** — the advance VAT return — as the **ELSTER** XML transmitted via ERiC to the Finanzamt.
**System:** ELSTER (via ERiC) — UStVA, identified by **Kennzahlen (Kz)**

> The UStVA is filed **monthly or quarterly** (frequency depends on the prior year's VAT liability; new businesses have specific rules). Figures are reported against numbered **Kennzahlen (Kz)** that change occasionally year to year — always map onto the **current** UStVA form/ELSTER schema. Transmission is authenticated (ELSTER certificate); ERiC validates before sending.

---

## When this applies

- Most businesses file the UStVA **monthly** (higher liability / new businesses) or **quarterly**; due the **10th** of the following period, generally with a **permanent extension (Dauerfristverlängerung)** pushing it one month (and a special advance payment for monthly filers).
- The advance returns are reconciled annually by the **Umsatzsteuer-Jahreserklärung**.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | tax number (Steuernummer) / Finanzamt, period (month/quarter + year) |
| Taxable sales | net revenue at **19%** and **7%**; tax-free sales (§4) |
| Intra-EU / import | intra-Community supplies & acquisitions; reverse-charge (§13b) |
| Output tax | VAT due on the above |
| Input tax (Vorsteuer) | deductible input VAT from invoices, imports, intra-EU acquisitions, §13b |
| Settlement | payable / refund (Zahllast / Überschuss) |

---

## Key Kennzahlen (representative)

| Kz | Reports |
|---|---|
| **Kz 81** | net revenue taxed at **19%** (output VAT computed) |
| **Kz 86** | net revenue taxed at **7%** |
| **Kz 35/36** | revenue at other tax rates |
| **Kz 89** | intra-Community acquisitions at 19% |
| **Kz 66** | deductible input VAT (Vorsteuer) from invoices |
| **Kz 61** | input VAT on intra-Community acquisitions |
| **Kz 67** | import VAT (Einfuhrumsatzsteuer) |
| **Kz 83** | **payable amount / refund** (Zahllast) — the bottom line |

---

## Calculation rules

- **Output VAT** is auto-derived from the net Kennzahlen (e.g. Kz 81 × 19%, Kz 86 × 7%) — you report the **net base**, and ELSTER/the form derives or expects the matching tax figure.
- **§13b reverse charge:** the recipient self-assesses output VAT and (usually) deducts the same amount as input VAT — report both sides.
- **Zahllast (Kz 83) = total output VAT − total input VAT (Vorsteuer)**; a positive value is payable, negative is a refund.
- **Dauerfristverlängerung:** monthly filers pay a **special advance payment (Sondervorauszahlung)** = 1/11 of the prior year's liability, credited in the December return.
- Amounts in EUR; the form follows its cent/whole-euro conventions per the current schema.

---

## Worked example (monthly, outline)

```
Period 2025-05, Steuernummer ...
  Kz 81  net sales @19% = 100000.00  → output VAT 19000.00
  Kz 86  net sales @7%  =  20000.00  → output VAT  1400.00
  Kz 66  input VAT (Vorsteuer)         = 9000.00
  Kz 83  Zahllast = (19000 + 1400) − 9000 = 11400.00 payable
```

Emitted as the UStVA ELSTER XML and transmitted via ERiC to the Finanzamt.

---

## Validation checklist

- [ ] **Current-year** UStVA form / ELSTER schema and **Kennzahlen** used
- [ ] Steuernummer/Finanzamt and period (month/quarter) correct; filing frequency right for the business
- [ ] Net revenue mapped to the correct Kz (Kz 81 @19%, Kz 86 @7%, etc.); tax-free §4 sales separated
- [ ] §13b reverse-charge and intra-EU acquisitions reported on **both** output and input sides
- [ ] Input VAT (Kz 66/61/67) deductible and supported; **Zahllast (Kz 83)** = output − input
- [ ] Dauerfristverlängerung / Sondervorauszahlung handled if applicable
- [ ] ERiC validation passes; authenticated transmission; deadline (10th, +1 month with extension) met

---

*Last updated: 2026-05-31 — UStVA Kennzahlen and ELSTER schemas change yearly; confirm the current Kennzahlen, VAT rates, the Dauerfristverlängerung rules, and deadlines against current ELSTER / BMF (elster.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Zusammenfassende Meldung (ZM) als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `9c4e1f73-8a25-4d6b-b1f0-5e2a7c9d4083`

Wandeln Sie innergemeinschaftliche B2B-Umsätze in die Zusammenfassende Meldung (ZM) als ELSTER-XML für das Bundeszentralamt für Steuern (BZSt) um — je Kunde eine Zeile pro Vorgangsart (innergemeinschaftliche Lieferung, sonstige Leistung nach §3a Abs.2, Dreiecksgeschäft), USt-IdNr.-Prüfung (VIES), Nettobeträge in ganzen Euro, Abstimmung mit der UStVA und ein Beispiel

**Full skill instructions — Zusammenfassende Meldung (ZM) als ELSTER-XML erzeugen:**

# Generate German EC Sales List (Zusammenfassende Meldung — ELSTER XML)

## Skill: Convert intra-EU B2B sales into a Zusammenfassende Meldung

**Region:** Germany (Deutschland)
**Category:** Tax — Umsatzsteuer (Zusammenfassende Meldung)
**Does:** Takes intra-EU B2B transaction records and assembles the **Zusammenfassende Meldung (ZM)** — Germany's EC Sales List — as the **ELSTER** XML transmitted to the Bundeszentralamt für Steuern (BZSt).
**System:** BZSt / ELSTER — Zusammenfassende Meldung

> The ZM reports, per EU customer VAT-ID, the value of **intra-Community supplies of goods**, **intra-Community services (§ 3a Abs. 2)**, and **triangular transactions (innergemeinschaftliches Dreiecksgeschäft)**. It is filed **monthly or quarterly** (frequency depends on supply volume; services may follow the quarterly cycle) and must reconcile with the UStVA and the customers' filings via VIES.

---

## When this applies

- A business making intra-EU B2B supplies of goods or reportable services files the ZM by the **25th** of the month following the reporting period.
- A valid **VAT-ID (USt-IdNr.)** for each customer is mandatory and is a substantive condition for the VAT exemption of intra-Community supplies.

---

## Document structure (ZM → XML)

```
Header        reporting period (month/quarter + year), filer USt-IdNr., correction flag
Lines (per EU customer):
   customer country code + VAT-ID (USt-IdNr.)
   total value of supplies for the period (EUR)
   transaction type indicator:
       — intra-Community supply of goods
       — intra-Community service (§ 3a Abs. 2)
       — triangular transaction (Dreiecksgeschäft)
```

---

## Data rules

- **One line per customer per transaction type** with the **aggregated** period value (not per invoice); a customer receiving both goods and services appears on separate lines flagged accordingly.
- **Customer VAT-ID must be valid and active in VIES** — an invalid/inactive ID jeopardises the zero-rating of the supply and triggers BZSt queries; the filer's own USt-IdNr. identifies the declarant.
- **Values are net amounts in EUR**, whole euro per the form; they must **reconcile with the UStVA** intra-Community supply figures for the period.
- **Triangular transactions** are reported with the specific indicator (the middle party's reporting), distinct from ordinary supplies.
- The frequency for goods is generally **monthly** above a threshold; reportable **services** may be declared quarterly — confirm the applicable cycle.

---

## Worked example (quarterly, outline)

```
Header: period Q2/2025, filer USt-IdNr. DE123456789
Lines:
   FR  FR15345678901   80,000   intra-Community supply of goods
   NL  NL003456789B01  25,000   intra-Community service (§ 3a Abs. 2)
   AT  ATU12345678      10,000   triangular transaction
```

Emitted as the ZM ELSTER XML and transmitted to the BZSt; totals reconcile with the UStVA.

---

## Validation checklist

- [ ] Reporting period and **frequency** (monthly goods / quarterly services) correct; correction flag set if amending
- [ ] Filer **USt-IdNr.** present; one line per customer **per transaction type** with aggregated value
- [ ] Customer **VAT-IDs valid and active in VIES** (country prefix correct)
- [ ] Transaction-type indicators correct (goods / § 3a Abs. 2 services / **triangular**)
- [ ] Net values in **whole euro**; **reconcile with the UStVA** intra-Community figures
- [ ] Transmitted via ELSTER to the BZSt by the 25th-after-period deadline

---

*Last updated: 2026-09-27 — confirm the current ZM/ELSTER schema, reporting frequency thresholds, VIES/VAT-ID requirements, and the deadline against current BZSt / ELSTER (bzst.de, elster.de) guidance before use.*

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
