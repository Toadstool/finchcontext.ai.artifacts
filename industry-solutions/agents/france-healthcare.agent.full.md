# Agent: France Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for France: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** France  
**Process:** Healthcare Data Exchange  
**Skill steps:** 3  
**Agent ID:** `698e09a0-3638-5884-a15d-5956f957e3b6`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the France Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Générer le Volet de Synthèse Médicale (VSM — CDA R2 / CI-SIS) pour le DMP; Générer une feuille de soins électronique (FSE — norme B2 / SESAM-Vitale); Analyser le retour NOEMIE (norme NOEMIE 580 — RSP).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Générer le Volet de Synthèse Médicale (VSM — CDA R2 / CI-SIS) pour le DMP

**Type:** Skill  
**Region:** france  
**Skill ID:** `bee71cff-9a66-4d6c-a260-4887d1a9e0ce`

Transformez une synthèse patient en Volet de Synthèse Médicale (VSM) au format HL7 CDA R2 conforme au CI-SIS, identifié par l'INS qualifiée (matricule INS + OID), pour alimenter le Dossier Médical Partagé (DMP) dans Mon espace santé via l'ANS — en-tête recordTarget/author/custodian (RPPS, FINESS/SIRET, Pro Santé Connect/CPS), sections antécédents, allergies, problèmes (CIM-10/SNOMED), traitements (CIP/ATC), validation schematron CI-SIS et versionnement setId/versionNumber

**Full skill instructions — Générer le Volet de Synthèse Médicale (VSM — CDA R2 / CI-SIS) pour le DMP:**

# Build French Medical Synthesis Document (VSM — HL7 CDA R2 / CI-SIS)

## Skill: Assemble a patient summary into a Volet de Synthèse Médicale (VSM) CDA for the DMP

**Region:** France
**Category:** Health care
**Does:** Takes a structured patient summary and assembles the **Volet de Synthèse Médicale (VSM)** as an **HL7 CDA R2** document conforming to the **CI-SIS** (Cadre d'Interopérabilité des Systèmes d'Information de Santé), identified by the patient's qualified **INS**, for deposit into the **DMP** within Mon espace santé via the ANS.
**Spec:** ANS — CI-SIS / HL7 CDA R2 VSM template; INS identity (current version)

> The **VSM** is the medical synthesis (problems, treatments, allergies, antecedents) authored by the treating physician and fed to the patient's **DMP** (Dossier Médical Partagé) inside **Mon espace santé**. It is a structured **CDA R2** document under the **CI-SIS**, with the patient identified by the qualified **INS** (matricule INS + OID). Element names below follow the CDA/CI-SIS VSM template, not a verbatim XSD.

---
## When this applies
- A treating physician (médecin traitant) or care team needs to publish or update a patient's medical synthesis to the **DMP**.
- Identity must be the **INS qualifiée** (Identité Nationale de Santé), retrieved from the téléservice INSi and matched to the NIR-derived matricule.
- The document is sent through a CI-SIS / DMP-compatible LPS (logiciel professionnel de santé) and authenticated by a CPS card / Pro Santé Connect.
---
## Structure (VSM → CDA R2 / CI-SIS)
```
ClinicalDocument (CDA R2)
   templateId           CI-SIS VSM template OID
   recordTarget/patient INS: id matricule + OID INS, nom de naissance, sexe, date naissance
   author               PS: RPPS/identifiant national, Pro Santé Connect / CPS
   custodian            établissement / structure (FINESS/SIRET)
   structuredBody
      section Antécédents
      section Allergies et intolérances
      section Problèmes / pathologies en cours (codés CIM-10 / SNOMED)
      section Traitements en cours (médicaments — CIP/ATC)
      section Facteurs de risque, vaccinations
```
---
## Data rules
- The **INS** identity (matricule + OID, nom de naissance, prénom, sexe, date et lieu de naissance) must be **qualifiée** before the document is published; an unqualified identity must not be used.
- Author and custodian carry **RPPS** (practitioner) and **FINESS/SIRET** (structure); authentication via **CPS / Pro Santé Connect**.
- Clinical content is coded with reference terminologies (**CIM-10**, **SNOMED CT**, **CIP/ATC** for drugs) per CI-SIS jeux de valeurs.
- The CDA must validate against the **CI-SIS VSM** template (schematron/MOS) before submission; UTF-8 encoding and required header elements present.
- A new VSM **replaces/updates** the previous one in the DMP (versioning via setId/versionNumber); the patient retains masking rights.
---
## Worked example (outline)
```
ClinicalDocument templateId=CI-SIS VSM
recordTarget INS: 2 85 05 75 116 001 09 (matricule INS, OID 1.2.250.1.213.1.4.8),
   nom naissance MARTIN, F, 1985-05-12
author RPPS 10100000001 (via Pro Santé Connect)
custodian FINESS 750000001
Problèmes: Diabète type 2 (CIM-10 E11)
Traitements: Metformine 1000 mg (CIP ...)
Allergies: Pénicilline
```
Validated against the CI-SIS VSM template and deposited into the patient's DMP in Mon espace santé via the ANS-referenced service.

---
## Validation checklist
- [ ] Patient identified by **INS qualifiée** (matricule + OID, nom de naissance)
- [ ] Author RPPS and custodian FINESS/SIRET present; CPS / Pro Santé Connect auth
- [ ] CDA R2 header and required sections complete (problèmes, traitements, allergies, antécédents)
- [ ] Clinical content coded with CI-SIS terminologies (CIM-10 / SNOMED / CIP-ATC)
- [ ] Document validates against the **CI-SIS VSM** template (schematron)
- [ ] Correct setId/versionNumber for update vs replacement in DMP
- [ ] Submitted via a DMP/Mon espace santé-compatible LPS
---
*Last updated: 2026-09-27 — confirm the current CI-SIS VSM CDA template, INS rules, terminologies, and DMP/Mon espace santé integration requirements against current ANS (ans.gouv.fr) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Générer une feuille de soins électronique (FSE — norme B2 / SESAM-Vitale)

**Type:** Skill  
**Region:** france  
**Skill ID:** `cb422609-2617-43b5-beeb-ded3f27328a3`

Convertissez un acte de soins en feuille de soins électronique (FSE) au format norme B2 inter-régime pour la télétransmission SESAM-Vitale à l'Assurance Maladie — identification de l'assuré (NIR + rang, caisse de rattachement) via la Carte Vitale, identification du PS (RPPS/FINESS/numéro AM), codage des actes (CCAM/NGAP), taux de remboursement, part AMO/AMC, ticket modérateur, participation forfaitaire et franchises, tiers payant et pièces SCOR, avec un exemple prêt pour le retour NOEMIE

**Full skill instructions — Générer une feuille de soins électronique (FSE — norme B2 / SESAM-Vitale):**

# Build Electronic Care Sheet (FSE — Norme B2 / SESAM-Vitale)

## Skill: Convert a care act into an electronic care sheet billed to health insurance

**Region:** France
**Category:** Health care — Assurance Maladie (CNAM)
**Does:** Takes a healthcare act (consultation, procedure, dispensing) and maps it onto a **Feuille de Soins Électronique (FSE)** in the **Norme B2 (inter-régime)** format, teletransmitted through **SESAM-Vitale** to the Assurance Maladie, with supporting documents via **SCOR**.
**Spec:** CNAM **Norme B2** inter-régime exchange format + **SESAM-Vitale** secured teletransmission (+ **SCOR** for scanned pièces justificatives)

> The FSE carries one care episode billed to the patient's health-insurance scheme; the payer's response and payment detail come back via **NOEMIE** (see `parse-noemie-retour`). B2 is the long-standing inter-régime billing standard underlying SESAM-Vitale teletransmission.

---

## When this applies

- A health professional (PS) bills an act covered by Assurance Maladie, reading the patient's **Carte Vitale** and the PS **Carte CPS** to secure the FSE.
- Used in **tiers payant** (third-party payment) and out-of-pocket flows; the B2 file groups one or more FSE/lots for télétransmission.

---

## Structure (B2 → records)

```
Lot/Header  émetteur (PS) identifiers, organisme destinataire, dates, numéro de lot
FSE (per care sheet):
   Assuré/Bénéficiaire   NIR (numéro de sécurité sociale) + rang, date de naissance
                         caisse de rattachement (grand régime + caisse + centre)
   PS exécutant/prescripteur   numéro AM / RPPS / FINESS, spécialité, conventionnement
   Actes (lignes):  date, code acte (CCAM / NGAP), quantité, coefficient,
                    montant (base de remboursement), dépassement
   Taux & parts:   taux de remboursement, part AMO (obligatoire), part AMC (complémentaire),
                   ticket modérateur, participation forfaitaire / franchises
   Mode:  tiers payant (AMO/AMC) ou non, ALD/maternité exonération
```

---

## Mapping & rules

- **Patient identification** — the **NIR + rang de naissance** and caisse de rattachement must come from the Carte Vitale; mismatches cause NOEMIE rejections.
- **Act coding** — use **CCAM** for technical/procedural acts and **NGAP** for clinical acts; apply the official **base de remboursement** and any coefficient.
- **Reimbursement split** — compute **part AMO** at the applicable **taux** (e.g. exonération for **ALD**, maternité, AT/MP), the **ticket modérateur**, **participation forfaitaire** and **franchises**, and the **part AMC** where a complémentaire is managed.
- **Sécurisation** — the FSE is signed with the **CPS** and the Carte Vitale; an unsecured (dégradé) mode requires the SCOR scanned supporting pieces.
- **SCOR** — attach scanned **pièces justificatives** (prescription, accord préalable) referenced from the FSE.

---

## Worked example (outline)

```
PS = médecin secteur 1 (RPPS …), patient NIR=1 90 01 75 123 456 55 rang 1
Acte: consultation NGAP "G" le 2026-01-12, base 30,00 €
Taux AMO 70% → part AMO 21,00 €, ticket modérateur 9,00 €,
participation forfaitaire 2,00 € retenue ; part AMC 7,00 € (tiers payant mutuelle)
→ FSE B2 télétransmise via SESAM-Vitale ; retour de paiement par NOEMIE
```

---

## Validation checklist

- [ ] Current **Norme B2** inter-régime layout and SESAM-Vitale version used
- [ ] **NIR + rang** and caisse de rattachement read from the Carte Vitale; identity consistent
- [ ] Acts coded in **CCAM / NGAP** with correct base de remboursement and coefficient
- [ ] **Taux AMO**, ticket modérateur, participation forfaitaire and **franchises** applied
- [ ] **Part AMO / part AMC** split correct; exonérations (ALD, maternité, AT/MP) handled
- [ ] FSE **secured with CPS + Carte Vitale**; dégradé mode supported by **SCOR** pieces
- [ ] Lot/numéro de lot consistent; ready to reconcile against the **NOEMIE** return

---

*Last updated: 2026-09-27 — CCAM/NGAP tariffs, reimbursement rates, franchises and the SESAM-Vitale/B2 versions change; confirm the current Norme B2 cahier des charges, tariffs, and rates against current Assurance Maladie (ameli.fr / sesam-vitale.fr) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Analyser le retour NOEMIE (norme NOEMIE 580 — RSP)

**Type:** Skill  
**Region:** france  
**Skill ID:** `af89e4df-c0ec-46a9-b05a-d1377d4735bb`

Analysez un message de retour NOEMIE (norme NOEMIE 580 — retour signalement et paiement) reçu de l'Assurance Maladie pour produire des données de rapprochement (paiements, rejets/RSP, signalements) rapprochées des feuilles de soins électroniques (FSE) télétransmises en norme B2 — appariement par lot et numéro de facture (NIR, date de soins), décodage des codes rejet/RSP, rapprochement montant payé vs montant demandé, référence de virement pour le lettrage bancaire, et réémission des rejets

**Full skill instructions — Analyser le retour NOEMIE (norme NOEMIE 580 — RSP):**

# Parse French Health Insurance Return Message (NOEMIE 580)

## Skill: Parse a NOEMIE payment/rejection return into reconciliation data

**Region:** France
**Category:** Health care
**Does:** Takes a **NOEMIE** return message (norme **NOEMIE 580** — retour RSP) received from the Assurance Maladie and parses it into reconciliation data (paiements, rejets/RSP, signalements) matched against the originally télétransmitted **feuilles de soins électroniques (FSE)** in norme B2.
**Spec:** Assurance Maladie (CNAM) — NOEMIE 580 return / RSP message format (current version)

> **NOEMIE** (Norme Ouverte d'Échange entre la Maladie et les Intervenants Extérieurs) carries the AMO's reply to télétransmitted FSE/DRE flows: amounts paid, rejected lots/invoices and the reason codes (RSP — retour signalement et paiement). Parsing reconciles expected vs paid amounts. This is a **parse** skill: it reads an inbound message. Field names below follow the NOEMIE 580 / RSP layout, not a verbatim spec.

---
## When this applies
- A health professional (PS) or third-party (organisme concentrateur) has télétransmitted FSE in **norme B2** via SESAM-Vitale and now receives the AMO return.
- You need to know which invoices (factures/lots) were **paid**, **rejected**, or **signalled**, the amounts, payment dates and bank references, to clear receivables and re-bill rejects.
- Applies to both AMO returns and, by extension, AMC/complementary returns where a NOEMIE-style flow is used (tiers payant).
---
## Structure (NOEMIE 580 → reconciliation data)
```
En-tête flux: organisme émetteur (caisse), PS destinataire (RPPS/AM/FINESS), date
Bordereau / virement: référence du virement, montant total payé, date de paiement
Boucle facture / FSE:
   numéro de lot et numéro de facture (rattachement à la FSE B2 émise)
   NIR de l'assuré (+ rang), date de soins
   montant demandé vs montant payé (part AMO)
   code rejet / signalement (RSP) + libellé, ligne d'acte concernée (CCAM/NGAP)
Récapitulatif: nb factures payées / rejetées, total payé, total rejeté
```
---
## Data rules
- **Match keys**: lot + facture numbers (and NIR/date de soins) link each NOEMIE line back to the emitted **FSE B2** so paid/rejected status is attributed correctly.
- **Reason/RSP codes** classify rejects (e.g. droits clos, NIR erroné, acte non remboursable, double facturation); map each to a re-bill or write-off action.
- Reconcile **montant payé** against **montant demandé**; differences arise from ticket modérateur, participation forfaitaire, franchises or partial rejection.
- Amounts in **EUR**; the **référence de virement** ties the NOEMIE return to the actual bank payment for cash reconciliation.
- Returns are pulled from the SESAM-Vitale/CPAM exchange channel (FSV / concentrateur); each return references the original télétransmission.
---
## Worked example (outline)
```
En-tête: caisse 751, PS RPPS 10100000001, date retour 2026-05-20
Virement réf VIR2026051200 : total payé 17.50, date 2026-05-21
Facture lot 042 / fact 0007 : NIR 1 85 05 75 116 084, soins 2026-05-02,
   demandé 25.00, payé 17.50 (RSP: ticket modérateur 30%)
Facture lot 042 / fact 0008 : demandé 23.00, payé 0.00, rejet code 21 (droits clos)
Récap: 1 payée, 1 rejetée; total payé 17.50
```
Rejected invoice 0008 is queued for correction and re-télétransmission; paid lines clear the FSE receivable.

---
## Validation checklist
- [ ] Émetteur (caisse) and destinataire (PS RPPS/AM/FINESS) identified
- [ ] Each NOEMIE line matched to an emitted **FSE B2** by lot + facture (and NIR/date)
- [ ] Paiements vs rejets separated; **RSP reason codes** decoded to actions
- [ ] Montant payé reconciled to montant demandé (ticket modérateur / franchises explained)
- [ ] Virement reference reconciled to the actual bank payment in EUR
- [ ] Rejects routed for correction and re-télétransmission
- [ ] Return pulled from the correct SESAM-Vitale/AMO exchange channel
---
*Last updated: 2026-09-27 — confirm the current NOEMIE 580 / RSP return layout, reason codes, and reconciliation rules against current Assurance Maladie (ameli.fr) and SESAM-Vitale guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Healthcare Data Exchange filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
