# Agent: Germany Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for Germany: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 4  
**Agent ID:** `84b9f49a-105e-5f95-9c7b-fb46423fca68`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: DSGVO-eDiscovery-Rechtmäßigkeitsbewertung erstellen; GoBD-Z3-Datenexport (index.xml) erstellen; DAC7-Plattformmeldung (PStTG) als DIP-XML erzeugen; Verdachtsmeldung (STR) als goAML-XML einreichen.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: DSGVO-eDiscovery-Rechtmäßigkeitsbewertung erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `5c248d8e-b4ff-423f-8fec-b1b0337f02a8`

Wandeln Sie ein US-/UK-Discovery-Ersuchen samt deutschem Datenbestand in eine strukturierte DSGVO-Rechtmäßigkeitsbewertung (JSON/PDF) um — Rechtsgrundlage nach Art. 6 mit Abwägung, Übermittlungsmechanismus nach Kapitel V einschließlich der Ausnahmen nach Art. 49 (insb. 49(1)(e) Rechtsansprüche), Datenminimierung, Custodian-Umfang, Betroffenenrechte und Löschkonzept (BDSG 2018). Mittlere Zuverlässigkeit; ersetzt keine Rechtsberatung


[View skill details →](/ai-artifacts/legal/skills/build-dsgvo-ediscovery-impact-assessment.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: GoBD-Z3-Datenexport (index.xml) erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `32206a1c-4831-47bf-a7ed-06bf425657c4`

Erstellen Sie aus Buchhaltungsdaten ein GoBD-Exportpaket (index.xml plus Originaldateien als ZIP) im IDEA-kompatiblen Beschreibungsstandard für den Z3-Datenzugriff (Datenträgerüberlassung) im Rahmen einer Betriebsprüfung und für die Litigation-Hold-Bereitschaft — exakte Tabellen-/Spaltenbeschreibung, Datentypen, Dezimalzeichen und Datumsformat, unveränderte Beträge in Euro, Abstimmbarkeit mit Bilanz/GuV und Umsatzsteuer, mit Beispiel (BMF-Schreiben 28.11.2019)


[View skill details →](/ai-artifacts/legal/skills/build-gobd-index-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: DAC7-Plattformmeldung (PStTG) als DIP-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `0135c4d4-40cc-4a09-8f33-a855e8051275`

Wandeln Sie Verkäufer- und Transaktionsdaten einer digitalen Plattform in die DAC7-Plattformbetreibermeldung (Plattformen-Steuertransparenzgesetz, PStTG) als DIP-XML für das Bundeszentralamt für Steuern (BZSt) um — Plattformbetreiber und meldepflichtige Verkäufer mit TIN/USt-IdNr. und IBAN, relevante Tätigkeiten (Waren, Dienstleistungen, Vermietung, Verkehrsmittel), quartalsweise Vergütung, DocTypeIndic/DocRefId, Due Diligence, Frist 31. Januar, mit Beispiel (Signatur-Update ab 1.1.2026)


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-dac7-dip-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Verdachtsmeldung (STR) als goAML-XML einreichen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `c80bbe16-e075-4291-a089-bc2cadb28ecb`

Wandeln Sie einen Verdachtsfall in eine Verdachtsmeldung (Suspicious Transaction Report, STR) als goAML-XML für die deutsche FIU (Zentralstelle für Finanztransaktionsuntersuchungen) über das goAML-Portal um — meldende Stelle (rentity_id) und Geldwäschebeauftragter, Transaktionen mit Beträgen in Euro, beteiligte Personen (Geburtsdatum, Staatsangehörigkeit, Ausweis), Konten (IBAN/BIC), Verdachtsindikatoren und Sachverhalt, Ausführungsverbot und unverzügliche Meldung nach § 43 GwG, mit Beispiel


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/file-goaml-verdachtsmeldung-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
