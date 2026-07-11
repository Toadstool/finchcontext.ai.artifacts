# Agent: Germany Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Germany: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 4  
**Agent ID:** `900a1ea4-1958-5ffb-9c80-0e2814425a95`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: ELStAM An-/Abmeldung als ELSTER-XML erstellen; Lohnsteuer-Anmeldung erzeugen (ELSTER XML); Beitragsnachweis-Datensatz (DSBD) an die Einzugsstelle erstellen; DEÜV-SV-Meldung (Datensatz DSME/DBME) erstellen.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: ELStAM An-/Abmeldung als ELSTER-XML erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `d149ccd2-eeef-422e-aa57-e81710af819b`

Erstellen Sie aus Arbeitnehmer-Identifikationsmerkmalen die ELStAM An-/Abmeldung (elektronische Lohnsteuerabzugsmerkmale) als ELSTER-XML über ERiC für die ELStAM-Datenbank der Finanzverwaltung — Steuer-Identifikationsnummer und Geburtsdatum, Haupt-/Nebenarbeitgeber, Referenzdatum, Anmeldung bei Eintritt und Abmeldung bei Austritt, Abruf der monatlichen Änderungslisten, mit Beispiel


[View skill details →](/ai-artifacts/payroll/skills/build-elstam-anmeldung-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Lohnsteuer-Anmeldung erzeugen (ELSTER XML)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `059b6b7e-5990-485e-beb3-d17b43684544`

Konvertieren Sie die im Zeitraum einbehaltene Lohnsteuer in die Lohnsteuer-Anmeldung — die Steueranmeldung des Arbeitgebers — als ELSTER-XML, das über ERiC an das Finanzamt übermittelt wird — Steuernummer, Anmeldungszeitraum (Monat/Quartal), Lohnsteuer, Solidaritätszuschlag, Kirchensteuer und pauschale Lohnsteuer, Summenbildung und ein durchgearbeitetes Beispiel


[View skill details →](/ai-artifacts/payroll/skills/generate-lohnsteuer-anmeldung-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Beitragsnachweis-Datensatz (DSBD) an die Einzugsstelle erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `7604320d-9eae-4b5d-9cdf-08c595c7d621`

Wandeln Sie die monatlichen Entgeltsummen in einen Beitragsnachweis (Datensatz DSBD) für die Krankenkasse als Einzugsstelle um — Beitragsgruppenschlüssel (KV/RV/AV/PV), Beiträge je Beitragsgruppe bis zur Beitragsbemessungsgrenze, PV-Zuschlag für Kinderlose, Umlagen U1/U2 und Insolvenzgeldumlage, Fälligkeit am drittletzten Bankarbeitstag sowie Ist-/Schätzbeitrag — mit Abgleich zu den DEÜV-Meldungen (Satzversion BW02 v13 ab 1.1.2026)


[View skill details →](/ai-artifacts/social-security/skills/build-beitragsnachweis-datensatz.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: DEÜV-SV-Meldung (Datensatz DSME/DBME) erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `d0706826-d491-4343-b9d5-57659c1fa67c`

Erstellen Sie aus Stamm- und Entgeltdaten die DEÜV-Sozialversicherungsmeldung (SV-Meldung) als Datensatz DSME/DBME für die GKV-Datenstelle (SV-Meldeportal) — Meldegrund (An-/Abmeldung, Jahresmeldung), Beitragsgruppen-, Personengruppen- und Tätigkeitsschlüssel, beitragspflichtiges Entgelt bis zur Beitragsbemessungsgrenze, Wegfall des KENNZRK ab 1.1.2025, verschlüsselte Übermittlung und ein Beispiel


[View skill details →](/ai-artifacts/social-security/skills/build-deuev-sv-meldung-datensatz.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
