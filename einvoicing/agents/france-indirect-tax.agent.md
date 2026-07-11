# Agent: France Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for France: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** France  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `6fc3fd25-ff98-5009-904c-55dc17b357ce`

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


[View skill details →](/ai-artifacts/einvoicing/skills/build-france-einvoice-ubl-for-pdp.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Générer les données d'e-reporting de transaction et de paiement (DGFiP via PDP)

**Type:** Skill  
**Region:** france  
**Skill ID:** `2a56ab1e-f6d5-45ab-912e-c47d588d0bea`

Transformez les transactions hors champ de la facturation électronique obligatoire (ventes B2C, opérations B2B internationales/intracommunautaires et exportations) ainsi que les encaissements en jeu de données d'e-reporting transmis à la DGFiP via une Plateforme de Dématérialisation Partenaire (PDP) certifiée, dans le modèle en Y — identification SIREN/SIRET et TVA intracommunautaire, bases par taux et TVA, données de paiement pour l'exigibilité sur les services, rapprochement et pré-remplissage de la CA3 (réforme 2026–2027)


[View skill details →](/ai-artifacts/einvoicing/skills/build-france-ereporting-transaction-data.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Générer le XML de facture Factur-X (EN 16931)

**Type:** Skill  
**Region:** france  
**Skill ID:** `4eaac6af-d523-4c96-9090-7579a3af758a`

Convertissez des données de facture ordinaires en charge utile XML UN/CEFACT CII intégrée sous le nom factur-x.xml dans un PDF/A-3 Factur-X — identifiants de profil/spécification, correspondance SIREN/SIRET et TVA, codes de catégorie de TVA, règles de calcul des totaux et un exemple complet prêt pour la validation EN 16931 et le routage via une PDP


[View skill details →](/ai-artifacts/einvoicing/skills/generate-facturx-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Générer l'état récapitulatif TVA (ERTVA — DEBWEB2 / EMEBI-XML)

**Type:** Skill  
**Region:** france  
**Skill ID:** `227ec165-6f84-4894-a8e5-99d54d4f4b4d`

Transformez les livraisons intracommunautaires B2B (biens et prestations de services taxables chez le preneur) en état récapitulatif TVA (ERTVA), déposé auprès de la Douane (DGDDI) via le portail DEBWEB2 au format EMEBI-XML — numéro de TVA intracommunautaire du client, code régime (21 biens, 30 services B2B, triangulaire), montant fiscal en euros, dépôt mensuel sans seuil, distinct de l'enquête statistique EMEBI, avec rapprochement aux lignes intracommunautaires exonérées de la CA3


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-ertva-recapitulative.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Générer la déclaration de TVA CA3 (EDI-TVA)

**Type:** Skill  
**Region:** france  
**Skill ID:** `1f6b8d04-3e97-4a2c-8b59-0d7f3e6c1a48`

Transformez les données de TVA en déclaration CA3 (régime réel normal) transmise à la DGFiP via le canal EDI-TVA (EDIFACT) par un partenaire EDI — TVA collectée par taux (20 %, 10 %, 5,5 %, 2,1 %), autoliquidation des acquisitions intracommunautaires, TVA déductible (immobilisations / autres biens et services), coefficient de déduction, résultat (TVA nette due ou crédit de TVA) et un exemple complet


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/generate-ca3-edi-tva.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Générer l'enquête statistique EMEBI (DEBWEB2)

**Type:** Skill  
**Region:** france  
**Skill ID:** `c5dbf7c1-1285-4bc1-a960-e052514be8c6`

Convertissez les mouvements de biens intra-UE en enquête mensuelle statistique sur les échanges de biens (EMEBI, ex-DEB) — l'Intrastat français — pour dépôt auprès de la Douane (DGDDI) via le portail DEBWEB2 — sens (expédition/introduction), nomenclature NC8, valeur, masse nette, régime, pays partenaire et code nature de transaction, et un exemple complet


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/generate-emebi-statistical-survey.html)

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
