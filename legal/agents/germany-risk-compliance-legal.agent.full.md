# Agent: Germany Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for Germany: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 4  
**Agent ID:** `84b9f49a-105e-5f95-9c7b-fb46423fca68`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: DAC7-Plattformmeldung (PStTG) als DIP-XML erzeugen; Verdachtsmeldung (STR) als goAML-XML einreichen; DSGVO-eDiscovery-Rechtmäßigkeitsbewertung erstellen; GoBD-Z3-Datenexport (index.xml) erstellen.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: DAC7-Plattformmeldung (PStTG) als DIP-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `0135c4d4-40cc-4a09-8f33-a855e8051275`

Wandeln Sie Verkäufer- und Transaktionsdaten einer digitalen Plattform in die DAC7-Plattformbetreibermeldung (Plattformen-Steuertransparenzgesetz, PStTG) als DIP-XML für das Bundeszentralamt für Steuern (BZSt) um — Plattformbetreiber und meldepflichtige Verkäufer mit TIN/USt-IdNr. und IBAN, relevante Tätigkeiten (Waren, Dienstleistungen, Vermietung, Verkehrsmittel), quartalsweise Vergütung, DocTypeIndic/DocRefId, Due Diligence, Frist 31. Januar, mit Beispiel (Signatur-Update ab 1.1.2026)

**Full skill instructions — DAC7-Plattformmeldung (PStTG) als DIP-XML erzeugen:**

# Build German DAC7 Platform-Operator Report (PStTG — DIP-XML)

## Skill: Convert digital-platform seller data into a DAC7 report

**Region:** Germany (Deutschland)
**Category:** Tax — Information reporting
**Does:** Takes a digital platform's seller and transaction data and assembles the **DAC7 platform-operator report (Plattformen-Steuertransparenzgesetz, PStTG)** as the **DIP-XML** for electronic filing to the Bundeszentralamt für Steuern (BZSt) via the BZStOnline-Portal / DIP interface.
**Spec:** BZSt — DPI/DAC7 DIP-XML (OECD DPI XML schema; signature/transmission update from 1.1.2026)

> DAC7 (in German law the PStTG) requires digital platform operators to report identifying and income data of "reportable sellers" for the sale of goods, personal services, rental of immovable property, and vehicle rental. It is filed **annually** (by 31 January following the reporting year) to the BZSt, which exchanges it with other member states. Element names below follow the OECD DPI / DIP form, not a verbatim XSD.

---

## When this applies

- A reporting platform operator (Plattformbetreiber) under the PStTG must report reportable sellers for the calendar year; the 2025 report is due by **31 January 2026**.
- Covers the four relevant activities: sale of goods, personal services, immovable-property rental, transport-means rental; excluded/governmental sellers and sub-threshold goods sellers (under 30 sales / EUR 2,000) are out of scope.
- Nil reports and corrected/void reports use the same DIP message with the appropriate message-type and DocType codes.

---

## Structure (FORM → XML)

```
MessageSpec        SendingEntityIN, message type (DPI), reporting period, timestamp
PlatformOperator   name, address, TIN (Steuernummer/USt-IdNr.), platform name(s)
ReportableSeller (per seller)
   Identity         name, address, TIN + issuing country, VAT-ID, DOB (individuals)
   FinancialIdentifier  IBAN / account identifier
   DocSpec          DocTypeIndic (new / corrected / void), DocRefId
   RelevantActivities (per quarter)
      activity type (goods / services / property / transport)
      Consideration (amount + currency)  per quarter
      NumberOfActivities, Fees/Taxes/Commissions withheld
   PropertyListing   address, land-registration, days rented (immovable property)
```

---

## Data rules

- Each seller carries a **TIN with issuing country**; for German sellers use the **Steuernummer/Steuer-ID** and the **USt-IdNr.** where held; report the **financial account identifier (IBAN)**.
- **Consideration is reported per quarter** in the currency paid, with number of activities and any fees/commissions/taxes withheld; **amounts to two decimals** in the stated currency (do not silently convert).
- Set **DocTypeIndic / DocRefId** correctly to distinguish new, corrected, and void records; corrections reference the original DocRefId.
- The operator must have completed **due-diligence/seller verification** (TIN, residence, VAT-ID validation) before reporting; reconcile reported totals with the platform's payout ledger.
- Note the **1.1.2026 update** to signing/transmission requirements for the DIP interface; confirm the current DIP-XML version and authentication before filing.

---

## Worked example (outline)

```
MessageSpec: DPI, period 2025, SendingEntityIN DE-platform
PlatformOperator: Beispiel Platform GmbH, USt-IdNr. DE123456788
ReportableSeller (individual):
   TIN DE 12345678911 (Steuer-ID), IBAN DE89 3704 0044 0532 0130 00
   Activity: services
   Q1 consideration 4,200.00 EUR, 35 activities, fees 420.00 EUR
   Q2 consideration 3,800.00 EUR, 31 activities, fees 380.00 EUR
   DocTypeIndic: new (OECD1), DocRefId DE2025-000123
```

Emitted as DIP-XML and transmitted to the BZSt by 31 January 2026; seller totals reconcile with the platform's payout ledger.

---

## Validation checklist

- [ ] Correct **reporting period** and message type (DPI); SendingEntityIN set
- [ ] Platform operator identified by **TIN/USt-IdNr.**; platform name(s) listed
- [ ] Each seller has **TIN + issuing country**, address, IBAN; DOB for individuals
- [ ] Activities and **per-quarter consideration** (amount/currency), counts, and fees reported
- [ ] **DocTypeIndic/DocRefId** correct for new/corrected/void; corrections reference originals
- [ ] Due-diligence completed; amounts to two decimals; totals reconcile to payout ledger
- [ ] Current **DIP-XML version / 1.1.2026 signing** requirements met; filed by 31 January

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (bzst.de / bmf.bund.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Verdachtsmeldung (STR) als goAML-XML einreichen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `c80bbe16-e075-4291-a089-bc2cadb28ecb`

Wandeln Sie einen Verdachtsfall in eine Verdachtsmeldung (Suspicious Transaction Report, STR) als goAML-XML für die deutsche FIU (Zentralstelle für Finanztransaktionsuntersuchungen) über das goAML-Portal um — meldende Stelle (rentity_id) und Geldwäschebeauftragter, Transaktionen mit Beträgen in Euro, beteiligte Personen (Geburtsdatum, Staatsangehörigkeit, Ausweis), Konten (IBAN/BIC), Verdachtsindikatoren und Sachverhalt, Ausführungsverbot und unverzügliche Meldung nach § 43 GwG, mit Beispiel

**Full skill instructions — Verdachtsmeldung (STR) als goAML-XML einreichen:**

# File German Suspicious Activity Report (Verdachtsmeldung — goAML XML)

## Skill: Convert a suspicious-activity case into a goAML STR XML

**Region:** Germany (Deutschland)
**Category:** AML
**Does:** Takes a suspicious-activity case and assembles the **Verdachtsmeldung (Suspicious Transaction Report, STR)** as the **goAML XML** report for electronic filing to the German FIU (Zentralstelle für Finanztransaktionsuntersuchungen) via the goAML web portal / Web-Service.
**Spec:** FIU Germany / goAML (UNODC) — STR XML schema (current goAML schema version)

> Under the Geldwäschegesetz (GwG), obliged entities (Verpflichtete: banks, insurers, real-estate agents, etc.) must report facts indicating money laundering or terrorist financing without delay. Germany uses the UNODC **goAML** system; reports are filed as goAML XML (STR / Verdachtsmeldung). Filed **per case** on suspicion. Element names below follow the goAML form, not a verbatim XSD.

---

## When this applies

- An obliged entity under § 2 GwG identifies facts indicating money laundering, terrorist financing, or that assets stem from a predicate offence, and must file a Verdachtsmeldung (§ 43 GwG) to the FIU without delay.
- Covers transaction-based reports (with transactions) and activity reports (without a completed transaction); a transaction subject to the report generally **must not be executed before the FIU/prosecutor releases it** within the statutory waiting period.
- Use also for additional-information (Zusatzmeldung) and corrected reports, using the appropriate goAML report type.

---

## Structure (FORM → XML)

```
report                rentity_id (reporting entity), report code (STR),
                      submission_date, reporting person, reason for suspicion
transaction (per transaction)
   transactionnumber, date, amount_local (EUR), transmode
   t_from / t_to       account or person/entity, funds type, country
involved parties
   account             institution, IBAN/account no., signatory
   person              name, DOB, nationality, ID document, address
   entity              legal name, registration no., address
goods_services        where relevant (e.g. real estate)
report_indicators     suspicion indicators / typologies
reason                free-text narrative of the suspicion and grounds
attachments           supporting documents
```

---

## Data rules

- Identify the **reporting entity by its goAML rentity_id** and the responsible reporting person; choose the correct **report type** (STR vs. activity/additional-information).
- Parties must be fully identified: persons by name, **date of birth, nationality, and ID document**; entities by legal name and **registration number (Handelsregister)**; accounts by **IBAN/BIC**.
- **Amounts in EUR** (amount_local) to two decimals; for foreign currency record original amount and the EUR equivalent; dates in the schema format.
- Provide a clear **reason/narrative** linking facts to the suspicion plus relevant **indicators/typologies**; attach supporting evidence.
- Respect the **execution-stop rule**: where a transaction is reported, do not execute it before release/expiry of the statutory period; file **without delay** (unverzüglich).

---

## Worked example (outline)

```
report: rentity_id 100245, code STR, submission 2026-06-04
reporting person: Geldwäschebeauftragter, Beispiel Bank AG
transaction: number TX-778812, date 2026-06-02, amount_local 48,500.00 EUR
   t_from: account IBAN DE89370400440532013000 (customer Mustermann)
   t_to:   account abroad, country CY, funds wire transfer
person: Max Mustermann, DOB 1984-03-11, nationality DE, ID Personalausweis L01X...
indicators: structuring / unusual cross-border flow inconsistent with profile
reason: rapid pass-through of unexplained funds; narrative attached
```

Emitted as goAML STR XML and submitted via the goAML portal to the FIU; the reported transaction is held pending release within the statutory period.

---

## Validation checklist

- [ ] Reporting entity **rentity_id** and responsible person set; correct report type (STR)
- [ ] Persons identified (name, **DOB, nationality, ID**); entities by **registration no.**; accounts by **IBAN/BIC**
- [ ] Transactions with date, **amount_local in EUR**, funds type, from/to, countries
- [ ] **Suspicion indicators/typologies** and a clear narrative reason provided
- [ ] Supporting documents attached; schema-valid goAML XML
- [ ] **Execution-stop** observed for reported transactions; filed **without delay**
- [ ] Submitted via the goAML portal/Web-Service to the German FIU

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (fiu.bund.de / goAML, relevant authority) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: DSGVO-eDiscovery-Rechtmäßigkeitsbewertung erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `5c248d8e-b4ff-423f-8fec-b1b0337f02a8`

Wandeln Sie ein US-/UK-Discovery-Ersuchen samt deutschem Datenbestand in eine strukturierte DSGVO-Rechtmäßigkeitsbewertung (JSON/PDF) um — Rechtsgrundlage nach Art. 6 mit Abwägung, Übermittlungsmechanismus nach Kapitel V einschließlich der Ausnahmen nach Art. 49 (insb. 49(1)(e) Rechtsansprüche), Datenminimierung, Custodian-Umfang, Betroffenenrechte und Löschkonzept (BDSG 2018). Mittlere Zuverlässigkeit; ersetzt keine Rechtsberatung

**Full skill instructions — DSGVO-eDiscovery-Rechtmäßigkeitsbewertung erstellen:**

# Build DSGVO eDiscovery Lawfulness Assessment (Art. 6 / Art. 49 — Structured)

## Skill: Convert a foreign discovery request into a DSGVO lawfulness assessment

**Region:** Germany (Deutschland)
**Category:** Legal / eDiscovery
**Does:** Takes a US/UK discovery (or regulatory production) request plus a German data inventory and assembles a **structured DSGVO lawfulness assessment (JSON/PDF)** that documents the Art. 6 legal basis, Art. 49 transfer derogations, data-minimisation scope and custodian list — supporting defensible cross-border production. **Medium confidence**: this is a structuring aid, not legal advice.
**Spec:** DSGVO (GDPR) Art. 6, Art. 44–49 · BDSG 2018 (current consolidated version)

> When a German entity must produce personal data for foreign litigation/discovery, the DSGVO requires a lawful processing basis (Art. 6) and a lawful international-transfer mechanism (Chapter V, including the Art. 49 derogations). This skill captures that analysis in a structured record — purpose, basis, transfer route, minimisation, retention, and custodian/data-subject scope. Produced **per request/matter**. Field names follow the assessment template, not a statutory schema.

---

## When this applies

- A US/UK court order, FRCP Rule 34 request, or regulator demands production of documents that contain personal data held in Germany/EU.
- You must reconcile the discovery obligation with the DSGVO before exporting data, and document the balancing/derogation rationale (a blocking-statute and proportionality analysis).
- Use to scope custodians and data categories, apply minimisation/redaction, and record the chosen transfer mechanism; escalate genuinely contested questions to counsel.

---

## Structure (FORM → JSON/PDF)

```
matter            case ref, requesting forum, jurisdiction, scope of request
controller        German entity, role (controller/processor), DPO contact
legalBasis (Art. 6)
   basis          e.g. 6(1)(f) legitimate interests / 6(1)(c) legal obligation
   balancingTest  interests vs. data-subject rights, necessity
transferMechanism (Chapter V)
   route          adequacy / SCC (Art. 46) / Art. 49 derogation
   art49Basis     49(1)(e) legal claims, 49(1)(c) contract, explicit consent, etc.
dataScope         categories, special categories (Art. 9), custodians, date range
minimisation      redaction, pseudonymisation, filtering, volume reduction
dataSubjects      notice/rights handling, retention & deletion plan
risks             blocking statutes, conflicting obligations, residual risk
```

---

## Data rules

- State a **specific Art. 6 basis** (not just "legitimate interests" by default) and record the **balancing test**; for special-category data (Art. 9) identify an additional Art. 9 condition.
- For the transfer, prefer an **adequacy/SCC** route; rely on **Art. 49 derogations** (esp. 49(1)(e) establishment/exercise/defence of legal claims) only where appropriate and document why they apply and that they are not the routine channel.
- Apply **data minimisation**: scope custodians and date ranges tightly, redact/pseudonymise irrelevant personal data before production, and record volumes.
- Document **data-subject information/rights** handling and a **retention/deletion** plan once the matter ends; note any German Sperrwirkung / blocking-statute or professional-secrecy constraints.
- Mark confidence: this is **medium confidence** structuring; final sign-off is a legal decision — flag unresolved conflicts to counsel/DPO.

---

## Worked example (outline)

```
Matter: SDNY 25-cv-1234, FRCP 34 production from "Beispiel GmbH" (controller)
Art. 6 basis: 6(1)(f) legitimate interest in defending litigation; balancing documented
Special category: none in scope (Art. 9 N/A after filtering)
Transfer: Art. 49(1)(e) derogation — necessary for establishment/defence of legal claims
Scope: 4 custodians, 2023-01..2024-12, email + contracts; minimised, third parties redacted
Data subjects: notice deferred per court order; deletion at matter close
Risk: potential conflict with EU blocking concerns — escalated to external counsel
```

The assessment is exported as JSON (case file) and a PDF memo; production proceeds only after counsel/DPO sign-off.

---

## Validation checklist

- [ ] Matter, forum, controller role, and DPO contact recorded
- [ ] Specific **Art. 6 basis** with documented **balancing test**; Art. 9 condition if special-category data
- [ ] Transfer mechanism chosen (adequacy/SCC vs. **Art. 49** derogation) with justification
- [ ] **Minimisation** applied: custodian/date scoping, redaction/pseudonymisation, volumes recorded
- [ ] Data-subject notice/rights and **retention/deletion** plan documented
- [ ] Blocking-statute / secrecy conflicts identified; medium-confidence caveat noted
- [ ] Counsel/DPO sign-off before any cross-border production

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (DSGVO/BDSG, relevant authority and counsel) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: GoBD-Z3-Datenexport (index.xml) erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `32206a1c-4831-47bf-a7ed-06bf425657c4`

Erstellen Sie aus Buchhaltungsdaten ein GoBD-Exportpaket (index.xml plus Originaldateien als ZIP) im IDEA-kompatiblen Beschreibungsstandard für den Z3-Datenzugriff (Datenträgerüberlassung) im Rahmen einer Betriebsprüfung und für die Litigation-Hold-Bereitschaft — exakte Tabellen-/Spaltenbeschreibung, Datentypen, Dezimalzeichen und Datumsformat, unveränderte Beträge in Euro, Abstimmbarkeit mit Bilanz/GuV und Umsatzsteuer, mit Beispiel (BMF-Schreiben 28.11.2019)

**Full skill instructions — GoBD-Z3-Datenexport (index.xml) erstellen:**

# Build German GoBD Data-Access Export (GoBD Z3 — index.xml)

## Skill: Convert accounting records into a GoBD Z3 export package

**Region:** Germany (Deutschland)
**Category:** Legal / eDiscovery — Audit readiness
**Does:** Takes structured accounting/booking records and assembles a **GoBD export package (index.xml + the original data files in a ZIP)** in the IDEA-compatible "Beschreibungsstandard" format for **Z3 Datenträgerüberlassung** to a Betriebsprüfer (tax auditor) and for litigation-hold readiness.
**Spec:** BMF — GoBD (BMF-Schreiben 28.11.2019) / GDPdU Beschreibungsstandard for index.xml (current version)

> Under § 147 AO and the GoBD, taxable persons must keep books in machine-readable form and grant the tax authority data access. The **Z3** access lets the auditor receive a data carrier; the standard package is an **index.xml** that describes each table's structure plus the raw data files (usually fixed-length or delimited), readable by IDEA/audit tooling. Produced **on demand** for an audit or hold. Element names follow the Beschreibungsstandard, not a verbatim DTD.

---

## When this applies

- A Betriebsprüfung (tax audit) requests Z3 access (Datenträgerüberlassung) to the bookkeeping, or counsel imposes a litigation hold requiring an immutable, described extract of accounting data.
- Covers GDPdU/GoBD-relevant tables: journal/Buchungssätze, master data (accounts, customers, vendors), cash-register/POS data, invoices, and other tax-relevant records.
- Use for the structured-data deliverable; unstructured documents (e.g. scanned invoices) are referenced or supplied alongside.

---

## Structure (FORM → XML)

```
index.xml (DataSet)
   Media / DataSupplier        company name, location, comment
   Table (per exported table)
      URL                      data file name in the ZIP (e.g. buchungen.csv)
      Name / Description       human label of the table
      Validity / Range         date range covered
      DecimalSymbol / DigitGroupingSymbol   "," and "."
      VariableLength / FixedLength          record format
      VariablePrimaryKey       key column(s)
      VariableColumn / FixedColumn (per field)
         Name, Description, DataType (Numeric/AlphaNumeric/Date)
         Accuracy (decimals), Format (date mask), MaxLength
ZIP package: index.xml + gdpdu-01-09-2004.dtd + the data files
```

---

## Data rules

- The **index.xml must exactly describe every data file**: column order, data types, decimal symbol/accuracy, and date format must match the bytes in the file, or the import fails.
- Use the **GDPdU/GoBD Beschreibungsstandard** (include the referenced DTD); typical encoding and separators must be declared (e.g. delimiter, text qualifier) consistently across tables.
- Amounts are exported as stored (EUR with the declared decimal accuracy); **do not re-round** — the export must reproduce the original booked values for reconciliation.
- Records must be **complete, unalterable, and reconcilable** to the financial statements / VAT returns for the period; preserve the audit trail (Verfahrensdokumentation referenced separately).
- Provide the correct **period coverage** and a stable primary key per table so the auditor can join master and transaction data.

---

## Worked example (outline)

```
index.xml DataSet, supplier "Muster GmbH, München", period 2025-01-01..2025-12-31
Table "Buchungen" -> buchungen.csv (variable length, ; delimiter, decimal ",")
   Column BelegNr   AlphaNumeric  MaxLength 20  (primary key)
   Column Datum     Date          Format DD.MM.YYYY
   Column Konto     AlphaNumeric  MaxLength 8
   Column Betrag    Numeric       Accuracy 2
Table "Konten" -> konten.csv (variable length, ; delimiter)
   Column Konto     AlphaNumeric  MaxLength 8   (primary key)
   Column Bezeichnung AlphaNumeric MaxLength 60
ZIP: index.xml + gdpdu-01-09-2004.dtd + buchungen.csv + konten.csv
```

The package is handed to the Betriebsprüfer for IDEA import; table totals reconcile to the GuV/Bilanz and the VAT returns for 2025.

---

## Validation checklist

- [ ] **index.xml** present with the referenced DTD; one Table per data file
- [ ] Column definitions (type, accuracy, date format, max length) **match the data files exactly**
- [ ] Decimal symbol, delimiter, encoding, and primary keys declared consistently
- [ ] Correct **period coverage**; amounts exported unrounded as booked
- [ ] Records complete and **reconcilable** to financial statements / VAT returns
- [ ] Data immutable (litigation-hold integrity); Verfahrensdokumentation available on request
- [ ] Package imports cleanly into IDEA/audit tooling for Z3 access

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (bmf.bund.de / GoBD) guidance before use.*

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
