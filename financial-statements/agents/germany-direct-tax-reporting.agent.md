# Agent: Germany Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Germany: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `1c91eb62-dfef-5b24-8f1d-4f3f11d7c42a`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Offenlegung im Bundesanzeiger erzeugen (XBRL); E-Bilanz (XBRL) nach § 5b EStG erzeugen; Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML); Steueroptimierungsplan erstellen (JSON); Gewerbesteuererklärung als ELSTER-XML erzeugen.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Offenlegung im Bundesanzeiger erzeugen (XBRL)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `53d3cf30-f5ef-4af1-ab88-71bbbaaab224`

Konvertieren Sie den Jahresabschluss eines Unternehmens in die Offenlegung als XBRL/XML nach der Taxonomie des Digitalen Finanzberichts (DiFin) — Bilanz, Gewinn- und Verlustrechnung und Anhang, Stammdaten und Geschäftsjahr, größenabhängige Erleichterungen — eingereicht zur Veröffentlichung über die Unternehmensregister-/Bundesanzeiger-Meldung (company-data filing seit 2022), mit durchgearbeitetem Beispiel


[View skill details →](/ai-artifacts/financial-statements/skills/generate-bundesanzeiger-offenlegung-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: E-Bilanz (XBRL) nach § 5b EStG erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `315eb26e-768f-4eff-8715-1c5c450f2af0`

Wandeln Sie die steuerliche Bilanz und Gewinn- und Verlustrechnung in eine E-Bilanz im XBRL-Format nach der HGB-Kerntaxonomie um, übermittelt per ELSTER/ERiC — GCD-Stammdaten, Bilanz (Aktiva/Passiva), GuV, Überleitungsrechnung (bei Handelsbilanz), Befüllung aller Mussfelder (leere als NIL), geforderte Granularität und Davon-Positionen, Bilanzsumme-Abgleich und ERiC-Validierung, mit Beispiel


[View skill details →](/ai-artifacts/financial-statements/skills/generate-e-bilanz-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `1f05c761-42d4-4747-8e5f-da89d606ba2e`

Convert insurer premium data into the German Versicherungsteuer-Anmeldung as ELSTER XML (via ERiC to the BZSt) — 19% standard and reduced rates, exempt premiums, Feuerschutzsteuer interaction, self-assessed tax, and a worked example


[View skill details →](/ai-artifacts/insurance/skills/build-versicherungsteuer-anmeldung.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Steueroptimierungsplan erstellen (JSON)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `5f5bc7be-af63-4e63-a506-9d9157638be3`

Wandelt das Einkommens- und Vermögensprofil eines Steuerpflichtigen in einen priorisierten Steueroptimierungsplan (JSON) um — legale Hebel (Rürup, bAV, Spekulationsfrist, §35a) mit EStG-Fundstelle, geschätzter Ersparnis und Frist.


[View skill details →](/ai-artifacts/tax-optimization/skills/build-germany-tax-optimization-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Gewerbesteuererklärung als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `6983e98b-eb43-4b81-a86f-a70d4405dca0`

Convert trade-income data into the German Gewerbesteuererklärung — §8 add-backs, §9 reductions, the 3.5% Messbetrag and trade tax at the municipal Hebesatz — for ELSTER


[View skill details →](/ai-artifacts/tax/skills/build-gewerbesteuer-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
