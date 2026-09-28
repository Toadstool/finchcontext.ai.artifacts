# Agent: France Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for France: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** France  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `6fc3fd25-ff98-5009-904c-55dc17b357ce`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the France Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Générer une facture électronique pour routage via PDP (UBL 2.1 / CII — EN 16931); Générer les données d'e-reporting de transaction et de paiement (DGFiP via PDP); Générer le XML de facture Factur-X (EN 16931); Générer l'état récapitulatif TVA (ERTVA — DEBWEB2 / EMEBI-XML); Générer la déclaration de TVA CA3 (EDI-TVA); Générer l'enquête statistique EMEBI (DEBWEB2).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Générer une facture électronique pour routage via PDP (UBL 2.1 / CII — EN 16931)

**Type:** Skill  
**Region:** france  
**Skill ID:** `2dfdb870-5e46-41a7-bcce-d98045571be1`

Transformez des données de facture en facture électronique structurée dans un des formats socle (UBL 2.1, UN/CEFACT CII ou Factur-X hybride) conforme à la norme EN 16931 et aux extensions françaises (données CTC), pour routage via une Plateforme de Dématérialisation Partenaire (PDP) certifiée dans le modèle en Y de la réforme de la facturation électronique — identification SIREN/SIRET et routage par l'annuaire, taux et codes catégorie de TVA, totaux HT/TVA/TTC selon les règles EN 16931, statuts de cycle de vie ; complément du module Factur-X

**Full skill instructions — Générer une facture électronique pour routage via PDP (UBL 2.1 / CII — EN 16931):**

# Build French Electronic Invoice for PDP Routing (UBL 2.1 / CII — EN 16931)

## Skill: Assemble an invoice into an e-invoice routed through a certified PDP in the Y-model

**Region:** France
**Category:** Tax — E-invoicing
**Does:** Takes ordinary invoice data and assembles a structured **electronic invoice** in one of the reform's accepted formats — **UBL 2.1**, **UN/CEFACT CII**, or hybrid **Factur-X** — conforming to **EN 16931** (the European semantic standard) plus French extensions (CTC data), for routing through a certified **Plateforme de Dématérialisation Partenaire (PDP)** in the Y-model of the French facturation électronique reform.
**Spec:** DGFiP — réforme de la facturation électronique; EN 16931 + UBL 2.1 / CII syntaxes; French CTC extension (current external specifications)

> From the 2026–2027 deployment, all domestic **B2B** invoices between French taxable persons must be issued, transmitted and received as **structured e-invoices** via certified **PDPs**. Accepted core formats are **UBL 2.1**, **CII** and **Factur-X** (the three socle formats), all aligned to **EN 16931**, enriched with reform-specific fields (lifecycle/statut, données de TVA, mentions). This skill builds the structured invoice; it complements the Factur-X skill, which embeds CII inside a PDF/A-3. Element names below follow EN 16931 / UBL-CII and the reform specifications, not a verbatim XSD.

---
## When this applies
- A French taxable person issues a **domestic B2B invoice** to another French taxable person (within the e-invoicing mandate).
- The invoice must be a structured format (UBL 2.1, CII, or Factur-X) compliant with **EN 16931** and the DGFiP external specifications, carrying the **CTC** data the DGFiP extracts.
- Issuance, transmission and lifecycle statuses (statuts de cycle de vie) flow through a **certified PDP**; the PPF acts as annuaire (directory) and data concentrator, not as a routing platform.
---
## Structure (invoice → UBL 2.1 / CII)
```
Invoice (UBL 2.1) / CrossIndustryInvoice (CII)
   CustomizationID / spec identifier  EN 16931 + French CTC extension
   ID, IssueDate, InvoiceTypeCode, DocumentCurrencyCode = EUR
   AccountingSupplierParty   vendeur: SIREN/SIRET, numéro de TVA intracommunautaire, adresse
   AccountingCustomerParty   acheteur: SIREN/SIRET (routage via annuaire), TVA
   PaymentMeans / PaymentTerms
   InvoiceLine*              désignation, quantité, prix HT, TVA par ligne
   TaxTotal / TaxSubtotal    base HT par taux, montant TVA, code catégorie TVA
   LegalMonetaryTotal        total HT, total TVA, total TTC, net à payer (EUR)
```
---
## Data rules
- Both parties identified by **SIREN/SIRET**; the buyer's SIRET drives **routage via l'annuaire** to the correct receiving PDP. **Numéro de TVA intracommunautaire** carried where required.
- VAT category codes and rates (20 %, 10 %, 5,5 %, 2,1 %) per line; **TaxSubtotal** per rate; mandatory mentions (e.g. autoliquidation, option pour le paiement de la TVA d'après les débits) included.
- Monetary totals in **EUR**: sum of line nets = total HT; line/TVA totals must satisfy EN 16931 calculation rules (BR-CO checks) within rounding tolerance.
- The invoice must pass the **EN 16931 schematron** plus the French CTC business rules; the PDP performs format/conformity controls before transmission.
- **Lifecycle statuses** (déposée, reçue, approuvée/refusée, encaissée) are exchanged via the PDP and reported to the DGFiP; required statuses must be supported.
---
## Worked example (outline)
```
Invoice (UBL 2.1) CustomizationID = EN16931 + extension FR
ID FAC-2026-0042, IssueDate 2026-10-03, currency EUR
Supplier SIRET 12345678900012, TVA FR32123456789
Customer SIRET 98765432100021 (routage annuaire), TVA FR05987654321
Line 1: prestation, qté 1, prix HT 1,000.00, TVA 20%
TaxSubtotal 20%: base 1,000.00, TVA 200.00
LegalMonetaryTotal: HT 1,000.00, TVA 200.00, TTC 1,200.00
```
Validated against EN 16931 + French CTC rules and transmitted to the buyer through the certified PDP; lifecycle statuses and VAT data are reported to the DGFiP.
---
## Validation checklist
- [ ] Format is a socle format (UBL 2.1 / CII / Factur-X) aligned to EN 16931
- [ ] Supplier and customer **SIRET** present; buyer SIRET resolvable in the annuaire
- [ ] VAT rates, category codes and mandatory mentions correct per line
- [ ] Totals in EUR satisfy EN 16931 calculation rules (HT/TVA/TTC tie out)
- [ ] Passes EN 16931 schematron + French CTC business rules
- [ ] Required lifecycle statuses supported and reported via the PDP
- [ ] Routed through a certified PDP per the reform calendar (2026–2027)
---
*Last updated: 2026-09-27 — confirm the current socle formats, EN 16931 + French CTC external specifications, annuaire/routage rules, lifecycle statuses, and the reform deployment calendar against current DGFiP (impots.gouv.fr) and PDP guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Générer les données d'e-reporting de transaction et de paiement (DGFiP via PDP)

**Type:** Skill  
**Region:** france  
**Skill ID:** `2a56ab1e-f6d5-45ab-912e-c47d588d0bea`

Transformez les transactions hors champ de la facturation électronique obligatoire (ventes B2C, opérations B2B internationales/intracommunautaires et exportations) ainsi que les encaissements en jeu de données d'e-reporting transmis à la DGFiP via une Plateforme de Dématérialisation Partenaire (PDP) certifiée, dans le modèle en Y — identification SIREN/SIRET et TVA intracommunautaire, bases par taux et TVA, données de paiement pour l'exigibilité sur les services, rapprochement et pré-remplissage de la CA3 (réforme 2026–2027)

**Full skill instructions — Générer les données d'e-reporting de transaction et de paiement (DGFiP via PDP):**

# Build French E-Reporting Transaction Data (DGFiP via PDP)

## Skill: Assemble transaction and payment data into e-reporting transmitted to the DGFiP through a certified PDP

**Region:** France
**Category:** Tax — E-reporting
**Does:** Takes a period's out-of-scope-of-mandatory-e-invoicing transactions (**B2C** sales, **B2B international**/intra-EU and exports, and **encaissements** — cash collected) and assembles the structured **e-reporting (e-déclaration de données de transaction et de paiement)** data set for transmission to the **DGFiP** through a certified **Plateforme de Dématérialisation Partenaire (PDP)** under the Y-model continuous transaction controls (CTC) framework.
**Spec:** DGFiP — e-reporting data specifications (réforme de la facturation électronique, current external specifications)

> The French reform (déployment 2026–2027) mandates **e-invoicing** for domestic B2B and, alongside it, **e-reporting** of transactions that fall outside that mandate: sales to consumers (B2C) and operations with foreign or non-taxable parties, plus **payment data** for services (statut d'encaissement). E-reporting is transmitted to the DGFiP via a PDP. Element names below follow the e-reporting data set and reform external specifications, not a verbatim XSD.

---
## When this applies
- A French taxable person makes **B2C sales**, **B2B international / intra-EU** supplies, exports, or other operations outside the domestic B2B e-invoicing mandate, and must transmit transaction data.
- For services (and other operations taxable on collection), **payment data** (données d'encaissement) must also be reported so the DGFiP can determine VAT chargeability (exigibilité).
- All flows go through a **certified PDP** (the Portail Public de Facturation / PPF no longer routes invoices but acts as the annuaire/concentrateur of data).
---
## Structure (e-reporting → structured data set)
```
En-tête (header)
   émetteur SIREN/SIRET, numéro de TVA intracommunautaire, période, type de flux (e-reporting)
   cadre de transmission: transactions B2C agrégées | B2B international détaillé | encaissements
Données de transaction (par période / par taux)
   nature de l'opération (B2C, export, intra-UE, assujetti étranger)
   base hors taxe par taux de TVA, montant de TVA, montant TTC (EUR)
   nombre de transactions (agrégat journalier/périodique pour le B2C)
Données de paiement (encaissements)
   référence opération, date d'encaissement, montant encaissé, taux/exigibilité
Récapitulatif: totaux par taux, par type de flux
```
---
## Data rules
- The émetteur is identified by **SIREN/SIRET** and **numéro de TVA intracommunautaire**; B2C data is generally **aggregated** per period and per VAT rate, while international B2B can be more detailed.
- Apply correct **VAT rates** (20 %, 10 %, 5,5 %, 2,1 %) and category; exports/intra-EU supplies are exonérés with the appropriate motif.
- Monetary amounts in **EUR**, rounded per the specification; per-rate bases and VAT must sum to the declared totals.
- **Payment data (encaissements)** must be reported within the reform's deadlines so the DGFiP can fix VAT exigibilité on services.
- E-reporting totals should **reconcile** with the periodic **CA3** VAT return; e-reporting feeds the pré-remplissage of the déclaration de TVA.
- Transmission frequency depends on the VAT regime (réel normal mensuel vs simplifié); each flow carries its period and is sent via the PDP.
---
## Worked example (outline)
```
En-tête: SIREN 123456789, TVA FR32123456789, période 2026-09, flux e-reporting
B2C agrégé: base 20% = 50,000 ; TVA = 10,000 ; nb transactions = 1,240
Intra-UE B2B (exporté/exonéré): base = 30,000 ; motif exonération intra-UE
Encaissements (services): opération SVC-77, encaissé 2026-09-15, 1,200 TTC, exigibilité TVA
Récap: total base 20% 50,000 ; total exonéré 30,000
```
Transmitted to the DGFiP through the certified PDP; totals reconcile with the CA3 for the period and pre-fill the VAT return.
---
## Validation checklist
- [ ] Émetteur SIREN/SIRET and numéro de TVA intracommunautaire present
- [ ] Correct flux type (B2C agrégé / B2B international / encaissements) and period
- [ ] VAT rates and exoneration motifs correct; bases per rate sum to totals
- [ ] Payment/encaissement data reported for services within deadlines
- [ ] Amounts in EUR, rounded per specification
- [ ] E-reporting reconciles with the CA3 / VAT pre-fill
- [ ] Transmitted via a certified PDP per the reform schedule (2026–2027)
---
*Last updated: 2026-09-27 — confirm the current e-reporting data specifications, flux types, payment-data rules, rounding, and the reform deployment calendar against current DGFiP (impots.gouv.fr) and PDP guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Générer le XML de facture Factur-X (EN 16931)

**Type:** Skill  
**Region:** france  
**Skill ID:** `4eaac6af-d523-4c96-9090-7579a3af758a`

Convertissez des données de facture ordinaires en charge utile XML UN/CEFACT CII intégrée sous le nom factur-x.xml dans un PDF/A-3 Factur-X — identifiants de profil/spécification, correspondance SIREN/SIRET et TVA, codes de catégorie de TVA, règles de calcul des totaux et un exemple complet prêt pour la validation EN 16931 et le routage via une PDP

**Full skill instructions — Générer le XML de facture Factur-X (EN 16931):**

# Generate Factur-X (EN 16931) Invoice XML

## Skill: Convert invoice data into the Factur-X CII XML payload

**Region:** France
**Category:** E-Invoicing — facturation électronique
**Does:** Takes ordinary invoice data and produces the UN/CEFACT CII (`CrossIndustryInvoice`) XML that is embedded as `factur-x.xml` inside a Factur-X PDF/A-3, and routed through a Plateforme de Dématérialisation Partenaire (PDP).
**Standard:** EN 16931 + Factur-X 1.0 profiles

> Factur-X is a hybrid PDF/A-3 carrying this XML. This skill produces the structured XML half. The same CII model is used by ZUGFeRD — only the BT-24 specification identifier differs. Validate against the EN 16931 schematron before sending.

---

## Profiles and the BT-24 specification identifier

| Profile | Specification identifier (`GuidelineSpecifiedDocumentContextParameter/ram:ID`) |
|---|---|
| MINIMUM | `urn:factur-x.eu:1p0:minimum` |
| BASIC WL | `urn:factur-x.eu:1p0:basicwl` |
| BASIC | `urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic` |
| EN 16931 (COMFORT) | `urn:cen.eu:en16931:2017` |
| EXTENDED | `urn:cen.eu:en16931:2017#conformant#urn:factur-x.eu:1p0:extended` |

Use the **EN 16931** profile for full B2B reform compliance. MINIMUM/BASIC WL carry header data only (no lines) and are not sufficient as a complete e-invoice on their own.

---

## Input data required

| Input | EN 16931 term |
|---|---|
| Invoice number, issue date, type code | BT-1, BT-2, BT-3 |
| Currency | BT-5 |
| Seller name, address, SIREN/SIRET, VAT ID | BT-27, BT-30, BT-31 |
| Buyer name, address, SIREN/SIRET, VAT ID | BT-44, BT-47, BT-48 |
| Line items: name, quantity, net price, VAT category & rate | BG-25 |
| Payment means, IBAN, due date | BG-16, BT-9 |

French specifics: the seller and buyer **SIREN/SIRET** (legal registration id, BT-30/BT-47, `schemeID="0002"`) are expected, and certain transactions also drive **e-reporting** of transaction and payment data to the tax authority.

---

## Document structure (CII)

Identical aggregate structure to XRechnung CII:

```
rsm:CrossIndustryInvoice
├── rsm:ExchangedDocumentContext     (BT-24 profile identifier above)
├── rsm:ExchangedDocument            (BT-1 number, BT-3 type 380/381, BT-2 date)
└── rsm:SupplyChainTradeTransaction
    ├── ram:IncludedSupplyChainTradeLineItem ...
    ├── ram:ApplicableHeaderTradeAgreement   (seller, buyer, SIREN/SIRET, VAT IDs)
    ├── ram:ApplicableHeaderTradeDelivery
    └── ram:ApplicableHeaderTradeSettlement  (currency, ApplicableTradeTax, monetary summation, payment)
```

Namespaces: `rsm`, `ram`, `udt` as for CII (see the XRechnung skill). Dates use `udt:DateTimeString format="102"` = `YYYYMMDD`. VAT category codes (`S`, `Z`, `E`, `AE`, `K`, `G`, `O`) and the totals fields (`LineTotalAmount` BT-106, `TaxBasisTotalAmount` BT-109, `TaxTotalAmount` BT-110, `GrandTotalAmount` BT-112, `DuePayableAmount` BT-115) follow EN 16931 exactly as in the German CII profile.

---

## Calculation rules

- Line net = quantity × net unit price (2 decimals).
- Group lines by VAT category + rate → `BasisAmount` and `CalculatedAmount = basis × rate` per group.
- `GrandTotalAmount` = `TaxBasisTotalAmount` + `TaxTotalAmount`; `DuePayableAmount` = grand total − prepaid.
- Standard French VAT rate is 20%; reduced rates 10%, 5.5%, 2.1%.

---

## Worked example (EN 16931 profile, header + one line)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice
  xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"
  xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"
  xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>FA-2024-001</ram:ID>
    <ram:TypeCode>380</ram:TypeCode>
    <ram:IssueDateTime><udt:DateTimeString format="102">20240115</udt:DateTimeString></ram:IssueDateTime>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:AssociatedDocumentLineDocument><ram:LineID>1</ram:LineID></ram:AssociatedDocumentLineDocument>
      <ram:SpecifiedTradeProduct><ram:Name>Prestation de conseil</ram:Name></ram:SpecifiedTradeProduct>
      <ram:SpecifiedLineTradeAgreement>
        <ram:NetPriceProductTradePrice><ram:ChargeAmount>250.00</ram:ChargeAmount></ram:NetPriceProductTradePrice>
      </ram:SpecifiedLineTradeAgreement>
      <ram:SpecifiedLineTradeDelivery><ram:BilledQuantity unitCode="HUR">40</ram:BilledQuantity></ram:SpecifiedLineTradeDelivery>
      <ram:SpecifiedLineTradeSettlement>
        <ram:ApplicableTradeTax><ram:TypeCode>VAT</ram:TypeCode><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>20</ram:RateApplicablePercent></ram:ApplicableTradeTax>
        <ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>10000.00</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation>
      </ram:SpecifiedLineTradeSettlement>
    </ram:IncludedSupplyChainTradeLineItem>
    <ram:ApplicableHeaderTradeAgreement>
      <ram:SellerTradeParty>
        <ram:Name>Acme SARL</ram:Name>
        <ram:SpecifiedLegalOrganization><ram:ID schemeID="0002">552081317</ram:ID></ram:SpecifiedLegalOrganization>
        <ram:PostalTradeAddress><ram:PostcodeCode>75001</ram:PostcodeCode><ram:LineOne>1 rue de Rivoli</ram:LineOne><ram:CityName>Paris</ram:CityName><ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress>
        <ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">FR03552081317</ram:ID></ram:SpecifiedTaxRegistration>
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        <ram:Name>Client SA</ram:Name>
        <ram:SpecifiedLegalOrganization><ram:ID schemeID="0002">404833048</ram:ID></ram:SpecifiedLegalOrganization>
        <ram:PostalTradeAddress><ram:PostcodeCode>69002</ram:PostcodeCode><ram:LineOne>7 rue de la Bourse</ram:LineOne><ram:CityName>Lyon</ram:CityName><ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress>
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery/>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>
      <ram:ApplicableTradeTax>
        <ram:CalculatedAmount>2000.00</ram:CalculatedAmount><ram:TypeCode>VAT</ram:TypeCode>
        <ram:BasisAmount>10000.00</ram:BasisAmount><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>20</ram:RateApplicablePercent>
      </ram:ApplicableTradeTax>
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>10000.00</ram:LineTotalAmount>
        <ram:TaxBasisTotalAmount>10000.00</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="EUR">2000.00</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>12000.00</ram:GrandTotalAmount>
        <ram:DuePayableAmount>12000.00</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>
```

When building the full Factur-X file, embed this XML as `factur-x.xml` in a PDF/A-3 and reference it in the XMP metadata with the matching profile (`ConformanceLevel`).

---

## Validation checklist

- [ ] BT-24 profile identifier matches the chosen profile (EN 16931 for full B2B compliance)
- [ ] Seller and buyer SIREN/SIRET present (`schemeID="0002"`); VAT IDs with `schemeID="VA"`
- [ ] Each line: quantity (`unitCode`), net price, VAT category + rate, line total
- [ ] Per-category VAT breakdown reconciles with line totals
- [ ] `GrandTotalAmount` = basis + VAT; `DuePayableAmount` = grand total − prepaid
- [ ] XML embedded as `factur-x.xml` in a valid PDF/A-3 with matching XMP profile
- [ ] Passes EN 16931 schematron validation before routing via the PDP

---

*Last updated: 2026-09-27 — confirm the active Factur-X version, profile identifiers, and the PDP routing/e-reporting requirements against the current DGFiP / FNFE-MPE specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Générer l'état récapitulatif TVA (ERTVA — DEBWEB2 / EMEBI-XML)

**Type:** Skill  
**Region:** france  
**Skill ID:** `227ec165-6f84-4894-a8e5-99d54d4f4b4d`

Transformez les livraisons intracommunautaires B2B (biens et prestations de services taxables chez le preneur) en état récapitulatif TVA (ERTVA), déposé auprès de la Douane (DGDDI) via le portail DEBWEB2 au format EMEBI-XML — numéro de TVA intracommunautaire du client, code régime (21 biens, 30 services B2B, triangulaire), montant fiscal en euros, dépôt mensuel sans seuil, distinct de l'enquête statistique EMEBI, avec rapprochement aux lignes intracommunautaires exonérées de la CA3

**Full skill instructions — Générer l'état récapitulatif TVA (ERTVA — DEBWEB2 / EMEBI-XML):**

# Build French VAT Recapitulative Statement (ERTVA — DEBWEB2/EMEBI-XML)

## Skill: Assemble intra-EU B2B supplies into an état récapitulatif TVA (ERTVA)

**Region:** France
**Category:** Tax — VAT
**Does:** Takes a period's intra-EU B2B supplies of goods (and qualifying services) and assembles the **état récapitulatif TVA (ERTVA)** — the French EC Sales List — for electronic filing to the customs authority (**DGDDI**) through the **DEBWEB2** portal, in structured DEBWEB2 / EMEBI-XML form.
**Spec:** DGDDI (Douane) — DEBWEB2 / EMEBI-XML format (current version)

> Since 2022 the former DEB was split into the **EMEBI** statistical survey and the fiscal **état récapitulatif TVA (ERTVA)**. The ERTVA lists, per EU customer VAT number, the value of intra-EU supplies of goods and certain services, filed **monthly** via DEBWEB2. Element names below follow the ERTVA form and DEBWEB2 layout, not a verbatim XSD.

---
## When this applies
- A French business makes **intra-EU supplies of goods** to VAT-registered customers in other Member States, or provides **B2B services** taxable in the customer's country (autoliquidation by the customer).
- The ERTVA must be filed for every month in which such operations occur, regardless of amount (no threshold, unlike the EMEBI survey).
- Filing is via the **DEBWEB2** online service on douane.gouv.fr (form entry or EMEBI-XML upload) by certified declarants.
---
## Document structure (ERTVA → DEBWEB2/EMEBI-XML)
```
En-tête (header)
   declarant SIREN, période (mois/année), flux = expédition, type = fiscal (ERTVA)
Ligne (one per customer VAT number / régime)
   numéro de TVA intracommunautaire du client (acquéreur)
   code régime (21 = livraison intra-UE de biens; 30 = prestation de services B2B; 25/31 triangulaire/refacturation)
   montant de l'opération (valeur fiscale, EUR)
Récapitulatif
   total par régime, nombre de lignes
```
---
## Data rules
- The customer's **numéro de TVA intracommunautaire** must be valid (VIES-checkable: country prefix + national number); an invalid number invalidates the exemption.
- **Régime codes** distinguish goods supplies (21), triangular operations (31/25) and B2B services (30); pick the code that matches the operation.
- Amounts are the **fiscal value** in **whole euros (EUR)**, rounded to the nearest euro; one aggregated line per customer VAT number and régime per period.
- ERTVA totals should **reconcile** with the exempt intra-EU supplies declared on the **CA3** (ligne 04/06) for the same period.
- The fiscal ERTVA is distinct from the statistical **EMEBI** survey; do not conflate the two even though both go through DEBWEB2.
---
## Worked example (outline)
```
En-tête: declarant SIREN=123456782, période 2026-05, expédition, ERTVA
Ligne 1: TVA client DE811234567, régime 21 (biens), montant 80,000
Ligne 2: TVA client BE0987654394, régime 30 (services B2B), montant 12,000
Récap: total régime 21 = 80,000 ; total régime 30 = 12,000 ; 2 lignes
```
Uploaded as EMEBI-XML (or keyed) into DEBWEB2 and transmitted to the DGDDI; totals tie to CA3 exempt intra-EU lines.
---
## Validation checklist
- [ ] Declarant SIREN, period (month/year), flux = expédition, type = ERTVA correct
- [ ] Each customer **numéro de TVA intracommunautaire** valid in VIES
- [ ] Correct **régime code** (21 goods / 30 services / triangular)
- [ ] Amounts in whole-euro EUR; one line per customer VAT number + régime
- [ ] ERTVA totals reconcile with CA3 exempt intra-EU supplies
- [ ] EMEBI statistical survey handled separately where thresholds met
- [ ] Filed monthly via DEBWEB2 by the customs deadline
---
*Last updated: 2026-09-27 — confirm the current ERTVA/EMEBI split, DEBWEB2/EMEBI-XML format, régime codes, rounding, and the filing deadline against current DGDDI (douane.gouv.fr) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Générer la déclaration de TVA CA3 (EDI-TVA)

**Type:** Skill  
**Region:** france  
**Skill ID:** `1f6b8d04-3e97-4a2c-8b59-0d7f3e6c1a48`

Transformez les données de TVA en déclaration CA3 (régime réel normal) transmise à la DGFiP via le canal EDI-TVA (EDIFACT) par un partenaire EDI — TVA collectée par taux (20 %, 10 %, 5,5 %, 2,1 %), autoliquidation des acquisitions intracommunautaires, TVA déductible (immobilisations / autres biens et services), coefficient de déduction, résultat (TVA nette due ou crédit de TVA) et un exemple complet

**Full skill instructions — Générer la déclaration de TVA CA3 (EDI-TVA):**

# Generate French VAT Return (CA3 — EDI-TVA)

## Skill: Convert VAT figures into a CA3 VAT return via EDI-TVA

**Region:** France
**Category:** Tax — TVA (déclaration CA3)
**Does:** Takes a period's VAT figures and maps them onto the **CA3** VAT return (régime réel normal) transmitted to the DGFiP through the **EDI-TVA** channel (EDIFACT) via a certified partenaire EDI.
**System:** DGFiP / Télé-TVA — **EDI-TVA** (EDIFACT) CA3 message

> The CA3 is the standard-regime VAT return, filed **monthly** (or quarterly for smaller payers). It can be filed through the impots.gouv.fr EFI mode or, for volume/integration, the **EDI-TVA** machine channel via a partenaire EDI. Line (ligne) references below follow the CA3 form, not a verbatim EDIFACT segment map.

---

## When this applies

- Businesses under the **régime réel normal** file the CA3 each month by the deadline set in their tax calendar (around the 15th–24th, depending on legal form / location).
- The same return both declares the VAT and triggers the payment (télérèglement).

---

## Document structure (CA3 → EDI-TVA)

```
Identification   SIREN/SIRET, period, régime, return type
A — Montant des opérations réalisées (turnover):
   ligne 01  ventes/prestations taxable base
   ligne 02  other taxable operations; ligne 03 intra-EU acquisitions
   ligne 04/05 exports / intra-EU supplies (exonérées)
B — Décompte de la TVA à payer (output VAT):
   ligne 08  base × 20% (taux normal)
   ligne 09  base × 5,5% ; ligne 9B base × 10% ; ligne 9bis × 2,1%
   ligne 17  intra-EU acquisitions VAT (autoliquidation)
   ligne 16  TVA brute due (total)
C — TVA déductible:
   ligne 19  sur immobilisations ; ligne 20 sur autres biens et services
   ligne 23  report de crédit
   ligne 22  TVA déductible totale
D — Résultat:
   ligne 28  TVA nette due  OR  ligne 25 crédit de TVA
```

---

## Calculation rules

- **Output VAT (TVA brute)** = Σ (base × rate) across the French rates (**20%** normal, **10%**, **5,5%**, **2,1%**); intra-EU acquisitions and reverse-charge are **autoliquidées** (self-assessed) and usually deductible.
- **Deductible VAT** is split between **immobilisations** (capital) and **autres biens et services**; apply the **coefficient de déduction** where activities are partly exempt.
- **Net result = ligne 16 − ligne 22** (after carried-forward credit ligne 23): positive → **TVA nette due (ligne 28)**; negative → **crédit de TVA (ligne 25)** to refund or carry forward (subject to refund thresholds).
- Amounts in **EUR**; the CA3 uses whole-euro reporting.
- The EDI-TVA file must conform to the DGFiP EDIFACT message structure and pass partenaire-EDI controls before transmission.

---

## Worked example (monthly, outline)

```
Identification: SIRET=12345678900015, period 2025-05, régime réel normal
A: ligne 01 base 200,000
B: ligne 08 200,000 × 20% = 40,000 ; ligne 16 TVA brute = 40,000
C: ligne 20 déductible (biens & services) 15,000 ; ligne 19 immobilisations 3,000 ; ligne 22 = 18,000
D: ligne 28 TVA nette due = 40,000 − 18,000 = 22,000 EUR
```

Emitted as the EDI-TVA CA3 message and transmitted via the partenaire EDI to the DGFiP, with télérèglement.

---

## Validation checklist

- [ ] SIREN/SIRET, period, régime (réel normal), and return type correct
- [ ] Output VAT per **current French rates** (20% / 10% / 5,5% / 2,1%); autoliquidation on intra-EU/reverse-charge
- [ ] Deductible VAT split immobilisations vs autres biens et services; **coefficient de déduction** applied if mixed
- [ ] Net result = ligne 16 − ligne 22 (± report ligne 23) → TVA due (28) or crédit (25)
- [ ] Refund thresholds considered before requesting remboursement
- [ ] Whole-euro amounts; EDIFACT structure valid; partenaire-EDI controls pass
- [ ] Filed by the entity's CA3 deadline with télérèglement

---

*Last updated: 2026-09-27 — confirm the current CA3 line structure, French VAT rates, EDI-TVA EDIFACT specification, refund rules, and the filing deadline against current DGFiP (impots.gouv.fr) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Générer l'enquête statistique EMEBI (DEBWEB2)

**Type:** Skill  
**Region:** france  
**Skill ID:** `c5dbf7c1-1285-4bc1-a960-e052514be8c6`

Convertissez les mouvements de biens intra-UE en enquête mensuelle statistique sur les échanges de biens (EMEBI, ex-DEB) — l'Intrastat français — pour dépôt auprès de la Douane (DGDDI) via le portail DEBWEB2 — sens (expédition/introduction), nomenclature NC8, valeur, masse nette, régime, pays partenaire et code nature de transaction, et un exemple complet

**Full skill instructions — Générer l'enquête statistique EMEBI (DEBWEB2):**

# Generate French EMEBI Survey (DEBWEB2)

## Skill: Convert intra-EU goods flows into an EMEBI statistical survey

**Region:** France
**Category:** Government / statistics — EMEBI (ex-DEB)
**Does:** Takes intra-EU goods movement records and assembles the **EMEBI** (Enquête mensuelle statistique sur les échanges de biens intra-UE) monthly statistical survey — France's Intrastat — for upload to the Douane (DGDDI) through the **DEBWEB2** portal.
**Spec:** Douane (DGDDI) / DEBWEB2 — EMEBI structured upload (DEBWEB-XML / CSV)

> Since 2022 the old **DEB** was split into the **EMEBI** (statistical survey, by sampling/threshold) and the **état récapitulatif TVA (ERTVA)** (fiscal VAT recap). The EMEBI is the **statistical** part: only businesses **surveyed by the Douane** must file it, monthly, via DEBWEB2. Field structure follows the DEBWEB2/EMEBI specification. (The VAT recap of intra-EU supplies is the separate ERTVA.)

---

## When this applies

- A business **designated by the Douane** to respond to the EMEBI files monthly (introductions and/or expéditions of goods), by the working-day deadline set by Customs (around the **10th** working day).
- Unlike the old DEB, the EMEBI is **survey-based** — only sampled/over-threshold operators are obligated; the fiscal obligation (ERTVA) is separate.

---

## Document structure (EMEBI → DEBWEB2)

```
Header        period (month/year), flow (introduction / expédition), respondent (SIREN), survey reference
Line items (one per commodity/partner):
   NC8 commodity code (Nomenclature combinée, 8 digits)
   partner member state
   country of origin (introductions; and expéditions per current rules)
   nature of transaction code
   net mass (kg) and/or supplementary units
   fiscal/invoice value (EUR)
   statistical value (EUR) — where required
   delivery terms (Incoterms), mode of transport, département
```

---

## Data rules

- **NC8 commodity code** mandatory; net mass in **kilograms** plus supplementary units where the nomenclature requires.
- **Nature-of-transaction code** per the EU list; **partner member state** = consignment (introductions) / destination (expéditions); **country of origin** per current rules.
- **Value in EUR**; the **statistical value** (border-adjusted per Incoterms) is required where the survey calls for it.
- **Only the surveyed flows** are reported — a respondent may be surveyed for introductions, expéditions, or both.
- Uploaded as **DEBWEB-XML or CSV** to DEBWEB2; corrections reference the original period; a nil response is filed when surveyed with no movements.

---

## Worked example (expédition, one line — outline)

```
Header: period 2025-05, flow=expédition, SIREN=123456782
Line:
   NC8 = 22042176  (wine)
   partner MS = BE (destination)
   country of origin = FR
   nature of transaction = 11 (vente ferme)
   net mass = 1,200 kg
   value = 95,000 EUR ; statistical value = 95,800 EUR
   Incoterms = EXW ; mode of transport = 3 (route) ; département = 33
```

Emitted as DEBWEB-XML/CSV and uploaded via DEBWEB2; the fiscal intra-EU supply recap goes separately on the ERTVA.

---

## Validation checklist

- [ ] Respondent **surveyed by the Douane** for the relevant flow(s); EMEBI vs fiscal ERTVA kept distinct
- [ ] Period and flow (introduction/expédition) correct; SIREN present
- [ ] Each line: valid **NC8**, partner member state, nature-of-transaction code, net mass (kg)/supplementary units
- [ ] Value (EUR) and **statistical value** where required; Incoterms/transport/département included
- [ ] Country of origin per current rules; corrections reference the original; nil response if surveyed with no movements
- [ ] DEBWEB-XML/CSV conforms; uploaded via **DEBWEB2** by the deadline (~10th working day)

---

*Last updated: 2026-09-27 — the EMEBI sampling, NC nomenclature, and DEBWEB2 spec change; confirm whether you are surveyed, the current NC8 codes, required fields, file format, and deadline against current Douane (douane.gouv.fr) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
