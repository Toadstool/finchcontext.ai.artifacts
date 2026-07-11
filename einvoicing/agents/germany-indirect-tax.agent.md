# Agent: Germany Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Germany: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `b6e71f22-91e0-5d48-aa78-3a164c279337`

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


[View skill details →](/ai-artifacts/einvoicing/skills/generate-xrechnung-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Intrastat-Meldung (Intrahandelsstatistik) über IDEV erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `a5c5df46-33ef-452f-a8b1-14dc6cf9c8f7`

Wandeln Sie innergemeinschaftliche Warenbewegungen in die Intrastat-Meldung (Intrahandelsstatistik) im INSTAT-Format über IDEV für das Statistische Bundesamt (Destatis) um — getrennt nach Eingängen und Versendungen, 8-stellige Warennummer (CN8/KN), Partnermitgliedstaat und USt-IdNr. (Versendung), Art des Geschäfts, Verkehrszweig, Bundesland, Eigenmasse und Rechnungs-/statistischer Wert in Euro, Anmeldeschwelle und Leermeldung, mit Beispiel


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-intrastat-idev-meldung.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Umsatzsteuer-Jahreserklärung als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `f5504cf6-5707-4543-a95b-49634ee22f49`

Wandeln Sie die Jahressummen der Umsatzsteuer in die Umsatzsteuer-Jahreserklärung (USt 2 A) als ELSTER-XML (über ERiC) für das Finanzamt um — Zuordnung zu den Kennzahlen (Kz 81 zu 19%, Kz 86 zu 7%, Vorsteuer Kz 66, §13b, innergemeinschaftliche Erwerbe, §15a-Berichtigung), Beträge in Euro, Abgleich mit den unterjährigen UStVA und Ermittlung der Abschlusszahlung/Erstattung, mit Beispiel


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/generate-umsatzsteuer-jahreserklaerung-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Umsatzsteuer-Voranmeldung (UStVA) als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `9b97349e-db70-4d6a-bc94-9297686b4438`

Wandeln Sie periodische Umsatzsteuerzahlen in die Umsatzsteuer-Voranmeldung (UStVA) als ELSTER-XML (über ERiC) um — Zuordnung zu den Kennzahlen (Kz 81 zu 19%, Kz 86 zu 7%, Vorsteuer Kz 66, Zahllast Kz 83), Reverse-Charge nach §13b, innergemeinschaftliche Erwerbe, Einfuhrumsatzsteuer, Dauerfristverlängerung/Sondervorauszahlung und ein durchgerechnetes Beispiel


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/generate-umsatzsteuervoranmeldung-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Zusammenfassende Meldung (ZM) als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `9c4e1f73-8a25-4d6b-b1f0-5e2a7c9d4083`

Wandeln Sie innergemeinschaftliche B2B-Umsätze in die Zusammenfassende Meldung (ZM) als ELSTER-XML für das Bundeszentralamt für Steuern (BZSt) um — je Kunde eine Zeile pro Vorgangsart (innergemeinschaftliche Lieferung, sonstige Leistung nach §3a Abs.2, Dreiecksgeschäft), USt-IdNr.-Prüfung (VIES), Nettobeträge in ganzen Euro, Abstimmung mit der UStVA und ein Beispiel


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/generate-zusammenfassende-meldung-xml.html)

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
