# Agent: Germany Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Germany: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 4  
**Agent ID:** `900a1ea4-1958-5ffb-9c80-0e2814425a95`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Beitragsnachweis-Datensatz (DSBD) an die Einzugsstelle erstellen; DEÜV-SV-Meldung (Datensatz DSME/DBME) erstellen; ELStAM An-/Abmeldung als ELSTER-XML erstellen; Lohnsteuer-Anmeldung erzeugen (ELSTER XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Beitragsnachweis-Datensatz (DSBD) an die Einzugsstelle erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `7604320d-9eae-4b5d-9cdf-08c595c7d621`

Wandeln Sie die monatlichen Entgeltsummen in einen Beitragsnachweis (Datensatz DSBD) für die Krankenkasse als Einzugsstelle um — Beitragsgruppenschlüssel (KV/RV/AV/PV), Beiträge je Beitragsgruppe bis zur Beitragsbemessungsgrenze, PV-Zuschlag für Kinderlose, Umlagen U1/U2 und Insolvenzgeldumlage, Fälligkeit am drittletzten Bankarbeitstag sowie Ist-/Schätzbeitrag — mit Abgleich zu den DEÜV-Meldungen (Satzversion BW02 v13 ab 1.1.2026)

**Full skill instructions — Beitragsnachweis-Datensatz (DSBD) an die Einzugsstelle erstellen:**

# Build Social-Contribution Statement (Beitragsnachweis-Datensatz, DSBD)

## Skill: Convert monthly payroll into a Beitragsnachweis dataset to the health fund

**Region:** Germany (Deutschland)
**Category:** Social security / payroll — GKV
**Does:** Takes a month's payroll totals and maps them onto the **Beitragsnachweis (Datensatz DSBD)** — the social-contribution statement transmitted to each **Krankenkasse (Einzugsstelle)** that collects total social-insurance contributions.
**Spec:** GKV **DSBD** dataset (record layout **BW02 → version 13 from 1 January 2026**), transmitted via an approved payroll-system / SV-Meldeportal channel

> The Beitragsnachweis declares *amounts due per contribution group*; it pairs with the **DEÜV SV-Meldungen** (see `build-deuev-sv-meldung-datensatz`), which report person/wage data. Contributions are due on the **third-last banking day (drittletzter Bankarbeitstag)** of the month, with the Beitragsnachweis submitted by then.

---

## When this applies

- Each month, per **Einzugsstelle** (the employee's health fund collects KV + RV + AV + PV together), the employer states the contributions due.
- An **estimated (geschätzt)** statement may be used where actual figures are not yet final, corrected later by the actual statement.

---

## Structure (DSBD → record)

```
Vorlaufsatz / Header   Betriebsnummer (employer) + Betriebsnummer Einzugsstelle, month/year
Beitragsnachweis-Datensatz (DSBD), per Beitragsgruppe:
   Beitragsgruppenschlüssel (KV / RV / AV / PV — 4-digit group key)
   Beitragsart (general/reduced KV, full/half RV, PV with/without surcharge)
   Betrag (contribution amount in cents)
   Fälligkeit (due date — drittletzter Bankarbeitstag)
   Umlage U1 / U2 (continued-pay & maternity apportionment) and Insolvenzgeldumlage (U3)
   Kennzeichen: Ist-/Schätzbeitrag (actual vs estimated)
```

---

## Mapping & rules

- **Per contribution group (Beitragsgruppenschlüssel)** sum the contributions: **KV** (general/ermäßigt + Zusatzbeitrag), **RV**, **AV**, **PV** (incl. **PV surcharge for the childless** and 2025/2026 child-count adjustments).
- Apply each contribution **rate to the contribution-relevant pay up to the ceiling (Beitragsbemessungsgrenze)**; respect separate ceilings for KV/PV vs RV/AV and current East/West harmonisation.
- Include the **U1/U2 apportionments** (Aufwendungsausgleich) and the **Insolvenzgeldumlage (U3)** at current rates.
- **Fälligkeit** = drittletzter Bankarbeitstag of the month; an estimated statement must be reconciled to actual in the following month.
- **Betriebsnummern** (employer and Einzugsstelle) and the month identify the statement; totals must agree with the wage data behind the DEÜV notifications.

---

## Worked example (outline)

```
Einzugsstelle = AOK (Betriebsnummer …), month 2026-01
Beitragspflichtiges Entgelt (one employee, below all ceilings) = 4,000.00 €
  KV (Beitragsgruppenschlüssel 1111, allgemein incl. Zusatzbeitrag) … €
  RV (Beitragsgruppenschlüssel 1111, voll) … €
  AV (Beitragsgruppenschlüssel 1111) … €
  PV (Beitragsgruppenschlüssel 1111, with surcharge if childless) … €
  + U1/U2 + U3 apportionments
→ Beträge per group, Fälligkeit = drittletzter Bankarbeitstag of January 2026
```

Transmitted as a DSBD dataset to the Einzugsstelle.

---

## Validation checklist

- [ ] Current **DSBD record version (BW02 v13 from 1.1.2026)** used
- [ ] One amount **per Beitragsgruppenschlüssel** (KV/RV/AV/PV) with correct Beitragsart
- [ ] Rates applied to pay **up to the correct Beitragsbemessungsgrenze** per branch
- [ ] **PV childless surcharge / child-count** handling correct for the period
- [ ] **U1/U2 and Insolvenzgeldumlage (U3)** included at current rates
- [ ] **Fälligkeit = drittletzter Bankarbeitstag**; estimated statements reconciled to actual
- [ ] Employer & Einzugsstelle **Betriebsnummern** correct; totals tie to DEÜV wage data

---

*Last updated: 2026-09-27 — the DSBD layout moves to version 13 from 1.1.2026 and contribution rates/ceilings/PV surcharge change yearly; confirm the current record version, rates, Beitragsbemessungsgrenzen, and apportionment rates against current GKV-Spitzenverband / SV-Meldeportal guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: DEÜV-SV-Meldung (Datensatz DSME/DBME) erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `d0706826-d491-4343-b9d5-57659c1fa67c`

Erstellen Sie aus Stamm- und Entgeltdaten die DEÜV-Sozialversicherungsmeldung (SV-Meldung) als Datensatz DSME/DBME für die GKV-Datenstelle (SV-Meldeportal) — Meldegrund (An-/Abmeldung, Jahresmeldung), Beitragsgruppen-, Personengruppen- und Tätigkeitsschlüssel, beitragspflichtiges Entgelt bis zur Beitragsbemessungsgrenze, Wegfall des KENNZRK ab 1.1.2025, verschlüsselte Übermittlung und ein Beispiel

**Full skill instructions — DEÜV-SV-Meldung (Datensatz DSME/DBME) erstellen:**

# Build German Social-Security Notification (DEÜV SV-Meldung)

## Skill: Convert employee master/wage data into DEÜV social-security notifications

**Region:** Germany (Deutschland)
**Category:** Social security — Sozialversicherung (DEÜV)
**Does:** Takes employee master and wage data and assembles the **DEÜV** social-security notification dataset (**SV-Meldung**) — registrations, deregistrations, annual and interruption notifications — that employers transmit (via the SV-Meldeportal or an sv.net/payroll system) to the collection agencies (Krankenkassen / GKV-Datenstelle).
**Spec:** DEÜV (Datenerfassungs- und -übermittlungsverordnung) — datasets **DSME** (Datensatz Meldung) + **DBME** (Datenbaustein Meldung); GKV-monitored record layout

> SV-Meldungen are **structured fixed datasets**, transmitted **encrypted** to the collection point — not free-form. Key fields are driven by coded catalogs: **Meldegrund** (reason), **Beitragsgruppenschlüssel** (contribution-group key), **Personengruppenschlüssel**, and **Tätigkeitsschlüssel**. Note: the **Kennzeichen Rechtskreis (KENNZRK)** was **removed from 1.1.2025**. Validate against the current GKV common-principles (Gemeinsame Grundsätze) datasets.

---

## When this applies

- Employers send SV-Meldungen on defined events: **Anmeldung** (start of employment), **Abmeldung** (end), **Jahresmeldung** (annual, by the statutory date), **Unterbrechungsmeldung** (interruption), changes of contribution group, and others.
- Each notification carries the employee's identity, the employer's company number (**Betriebsnummer**), the period, the contribution-relevant wage (beitragspflichtiges Entgelt), and the coded keys.

---

## Dataset structure (DEÜV)

```
VOSZ / DSKO     transmission header + sender data record (envelope)
DSME            Datensatz Meldung — the notification core:
                  Versicherungsnummer (VSNR) or identity for assignment
                  Betriebsnummer of the employer + of the responsible Krankenkasse
                  Meldegrund (reason code), Abgabegrund
                  Zeitraum (employment period covered)
  DBME          Datenbaustein Meldung — wage & classification detail:
                  beitragspflichtiges Bruttoarbeitsentgelt (contribution-relevant pay)
                  Beitragsgruppenschlüssel (KV/RV/AV/PV)
                  Personengruppenschlüssel, Tätigkeitsschlüssel
  DBNA/DBAN     name / address data blocks (situational, e.g. for immediate registration)
NCSZ            transmission trailer
```

---

## Key coded keys

| Key | Carries |
|---|---|
| **Meldegrund** | e.g. `10` Anmeldung (start), `30` Abmeldung (end), `50` Jahresmeldung |
| **Beitragsgruppenschlüssel** | 4-digit key for KV / RV / AV / PV contribution status per branch |
| **Personengruppenschlüssel** | employee category (e.g. `101` regular employees, marginal employment codes) |
| **Tätigkeitsschlüssel** | 9-digit occupation/qualification/contract key |
| **Betriebsnummer** | 8-digit employer establishment number (and the Krankenkasse's BBNR) |
| **Versicherungsnummer** | the employee's social-insurance number (or identity for assignment if unknown) |

---

## Data rules

- **The Meldegrund determines required fields** — an Anmeldung needs the start date, Personengruppe, Tätigkeitsschlüssel, and Beitragsgruppen; an Abmeldung needs the end date and the period's contribution-relevant pay; the Jahresmeldung reports the full prior-year contribution wage.
- **Contribution-relevant pay** is capped at the relevant **Beitragsbemessungsgrenze** (annual ceiling, branch-specific KV/PV vs RV/AV); report the wage subject to contributions.
- **KENNZRK removed (1.1.2025):** do not emit the Rechtskreis indicator in current datasets.
- **Versicherungsnummer (VSNR):** use the employee's social-insurance number; if not yet known, trigger the assignment process with identity/name/address blocks.
- Datasets are fixed-field per the GKV layout, transmitted **encrypted** (the SV-Meldeportal / system handles signing/encryption) — the data center returns a processing protocol.

---

## Worked example (Anmeldung, outline)

```
DSME: Meldegrund=10 (Anmeldung), Betriebsnummer=12345678, Krankenkasse BBNR=...,
      VSNR=65 010185 D 123, Zeitraum-Beginn=2025-05-01
  DBME: Personengruppe=101, Tätigkeitsschlüssel=123456789,
        Beitragsgruppen=1111 (KV/RV/AV/PV all general),
        beitragspflichtiges Entgelt (for the period) per ceiling rules
```

Wrapped in the transmission envelope (DSKO/VOSZ … NCSZ), encrypted, and sent to the GKV collection point.

---

## Validation checklist

- [ ] Correct **Meldegrund** and the fields it requires populated (start/end dates, annual wage as applicable)
- [ ] Employer **Betriebsnummer** and the Krankenkasse BBNR valid; employee **VSNR** present or assignment triggered
- [ ] **Beitragsgruppenschlüssel / Personengruppenschlüssel / Tätigkeitsschlüssel** valid per current catalogs
- [ ] Contribution-relevant pay capped at the correct **Beitragsbemessungsgrenze** (branch-specific)
- [ ] **KENNZRK not emitted** (removed 1.1.2025); current GKV dataset version used
- [ ] Datasets fixed-field-conformant; transmitted **encrypted** via SV-Meldeportal / approved system
- [ ] Statutory deadline for the event met (e.g. Anmeldung with first payroll; Jahresmeldung by the annual date)
- [ ] Processing protocol from the data center checked for errors

---

*Last updated: 2026-05-31 — DEÜV datasets, coded catalogs, and contribution ceilings change yearly (e.g. KENNZRK removed 1.1.2025); confirm the current GKV Gemeinsame Grundsätze dataset layout, key catalogs, and ceilings against current GKV-Spitzenverband / DSRV guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: ELStAM An-/Abmeldung als ELSTER-XML erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `d149ccd2-eeef-422e-aa57-e81710af819b`

Erstellen Sie aus Arbeitnehmer-Identifikationsmerkmalen die ELStAM An-/Abmeldung (elektronische Lohnsteuerabzugsmerkmale) als ELSTER-XML über ERiC für die ELStAM-Datenbank der Finanzverwaltung — Steuer-Identifikationsnummer und Geburtsdatum, Haupt-/Nebenarbeitgeber, Referenzdatum, Anmeldung bei Eintritt und Abmeldung bei Austritt, Abruf der monatlichen Änderungslisten, mit Beispiel

**Full skill instructions — ELStAM An-/Abmeldung als ELSTER-XML erstellen:**

# Build German ELStAM Employer Registration (An-/Abmeldung — ELSTER XML)

## Skill: Convert employee identifiers into an ELStAM employer registration

**Region:** Germany (Deutschland)
**Category:** Social security / Payroll
**Does:** Takes employee identifiers and assembles the **ELStAM An-/Abmeldung** (registration/deregistration for electronic wage-tax deduction features) as the **ELSTER** XML transmitted via ERiC to the Finanzverwaltung's ELStAM database, so the employer can retrieve each employee's electronic Lohnsteuerabzugsmerkmale.
**Spec:** Finanzamt / ELSTER — ELStAM-Verfahren (ELSTER/ERiC, current version)

> ELStAM is the procedure by which an employer registers a new employee (Anmeldung) or deregisters a leaver (Abmeldung) to obtain or stop the electronic wage-tax deduction features (tax class / Steuerklasse, child allowances / Kinderfreibeträge, church-tax attribute, factor). It is filed **per employment event** (start/end/change of main–secondary employer), and the database returns monthly change lists (Änderungslisten). Element names below follow the form and not a verbatim XSD.

---

## When this applies

- An employer (or its payroll service) registers an employee at the **start of employment** to pull the correct Steuerklasse and allowances for Lohnsteuer calculation.
- Deregistration is sent when employment ends or when switching the **main/secondary** employer flag (Hauptarbeitsverhältnis / Nebenarbeitsverhältnis).
- Re-registration or correction is sent on relevant master-data changes (e.g. a changed reference date or duplicate-registration resolution).

---

## Structure (FORM → XML)

```
header        employer Steuernummer, transmission/Datenübermittler data, processing month
per employee:
   IdNr (steuerliche Identifikationsnummer, 11 digits) + date of birth
   employment start date (Beschäftigungsbeginn)
   main vs. secondary employer flag (Haupt-/Nebenarbeitgeber)
   action: Anmeldung / Abmeldung / re-registration
   reference date (Referenzdatum Arbeitgeber)
returned by ELStAM database (separate response/Änderungsliste):
   Steuerklasse, Faktor, Kinderfreibeträge, Kirchensteuermerkmal, Gültigkeit
```

---

## Data rules

- Each employee is keyed by **steuerliche Identifikationsnummer (IdNr, 11 digits)** plus date of birth; the IdNr must validate (check-digit) and match the person, or the registration is rejected.
- The employer is identified by its **Steuernummer**; transmissions go through ELSTER/ERiC with the registered Datenübermittler.
- Set the **Haupt-/Nebenarbeitsverhältnis** flag correctly: a wrong main/secondary flag pulls the wrong Steuerklasse (Steuerklasse VI applies to a secondary employment without ELStAM).
- The **Referenzdatum** controls from which date features are valid; an Anmeldung returns the current features and enrolls the employer for monthly change lists until an Abmeldung is sent.
- Until valid ELStAM are retrieved, apply the **fallback rules** (e.g. Steuerklasse VI) per the Lohnsteuer guidance; this feeds the Lohnsteuer-Anmeldung skill.

---

## Worked example (outline)

```
Employer Steuernummer 27/123/45678, processing month 2026-01
Anmeldung:
   IdNr 12345678911, DOB 1990-04-12, start 2026-01-01, Hauptarbeitgeber
Abmeldung:
   IdNr 98765432180, end 2025-12-31, Hauptarbeitgeber
ELStAM response → IdNr 12345678911: Steuerklasse III, 0,5 Kinderfreibetrag, no church tax
```

Transmitted as the ELStAM An-/Abmeldung via ELSTER/ERiC; retrieved features feed the monthly Lohnsteuer calculation.

---

## Validation checklist

- [ ] Employer **Steuernummer** and Datenübermittler correct; processing month set
- [ ] Each employee **IdNr (11 digits)** and date of birth valid and matching
- [ ] Correct action (**Anmeldung / Abmeldung / re-registration**) per employment event
- [ ] **Haupt-/Nebenarbeitgeber** flag correct; Referenzdatum set
- [ ] Fallback (Steuerklasse VI) applied until valid ELStAM retrieved
- [ ] Retrieved features (Steuerklasse, Freibeträge, Kirchensteuer) feed the Lohnsteuer-Anmeldung
- [ ] Transmitted via ELSTER/ERiC to the ELStAM database

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (elster.de / bmf.bund.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Lohnsteuer-Anmeldung erzeugen (ELSTER XML)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `059b6b7e-5990-485e-beb3-d17b43684544`

Konvertieren Sie die im Zeitraum einbehaltene Lohnsteuer in die Lohnsteuer-Anmeldung — die Steueranmeldung des Arbeitgebers — als ELSTER-XML, das über ERiC an das Finanzamt übermittelt wird — Steuernummer, Anmeldungszeitraum (Monat/Quartal), Lohnsteuer, Solidaritätszuschlag, Kirchensteuer und pauschale Lohnsteuer, Summenbildung und ein durchgearbeitetes Beispiel

**Full skill instructions — Lohnsteuer-Anmeldung erzeugen (ELSTER XML):**

# Generate German Wage-Tax Declaration (Lohnsteuer-Anmeldung — ELSTER XML)

## Skill: Convert withheld wage tax into a Lohnsteuer-Anmeldung ELSTER XML

**Region:** Germany (Deutschland)
**Category:** Payroll — Lohnsteuer
**Does:** Takes the wage tax withheld from employees in a period and assembles the **Lohnsteuer-Anmeldung** — the employer's payroll-tax declaration — as the **ELSTER** XML transmitted via ERiC to the Finanzamt.
**System:** ELSTER (via ERiC) — Lohnsteuer-Anmeldung

> Employers withhold **Lohnsteuer** (wage tax) plus **Solidaritätszuschlag** and **Kirchensteuer** (church tax) from employees and declare/remit them via the Lohnsteuer-Anmeldung. The filing frequency (**monthly / quarterly / annual**) depends on the prior year's wage-tax amount. Figures are reported against the form's Kennzahlen, which can change yearly — map onto the **current** schema. Transmission is authenticated (ELSTER certificate).

---

## When this applies

- Monthly filers (prior-year Lohnsteuer over the higher threshold) file by the **10th** of the following month; quarterly/annual filers by the 10th after their period. A Dauerfristverlängerung is **not** available for Lohnsteuer.
- The amounts declared must equal the wage tax actually withheld and are remitted to the Finanzamt.

---

## Structure (Lohnsteuer-Anmeldung → XML)

```
Header        Steuernummer / Finanzamt, period (month/quarter/year), filing frequency
Wage-tax block:
   Lohnsteuer withheld
   Solidaritätszuschlag (on the Lohnsteuer)
   Kirchensteuer (per denomination, by Land)
   pauschale Lohnsteuer (flat-rate, e.g. minijobs handled separately/where applicable)
   corrections to prior periods
Total         total payroll tax to remit
```

---

## Data rules

- **Report the actual withheld amounts** per category: Lohnsteuer, **Solidaritätszuschlag**, and **Kirchensteuer** (split by denomination, since church-tax rates differ by Bundesland — 8% or 9%).
- **Filing frequency** is set by the prior year's total Lohnsteuer (thresholds for monthly vs quarterly vs annual) — use the correct period.
- **Pauschalierung:** flat-rate wage tax (e.g. certain benefits) is declared per the form's rules; minijob flat contributions go via the Minijob-Zentrale, not here.
- **Corrections** to a previous period adjust the current declaration or are filed as a corrected Anmeldung.
- Amounts in EUR; ERiC validates against the current schema before transmission.

---

## Worked example (monthly, outline)

```
Header: Steuernummer …, period 2025-05, monthly
   Lohnsteuer                 50,000.00
   Solidaritätszuschlag        1,200.00
   Kirchensteuer (ev. + rk.)   3,800.00
Total to remit               55,000.00
```

Emitted as the Lohnsteuer-Anmeldung ELSTER XML and transmitted via ERiC to the Finanzamt.

---

## Validation checklist

- [ ] Current-year **Lohnsteuer-Anmeldung** schema / Kennzahlen used; Steuernummer/Finanzamt correct
- [ ] **Filing frequency** (monthly/quarterly/annual) matches the prior-year Lohnsteuer threshold; period correct
- [ ] Lohnsteuer, **Solidaritätszuschlag**, and **Kirchensteuer** (per denomination/Land rate) reported as withheld
- [ ] Flat-rate (pauschale) wage tax handled per the form; minijobs routed to the Minijob-Zentrale
- [ ] Corrections to prior periods reflected; total = sum of categories
- [ ] ERiC validation passes; authenticated transmission; deadline (10th) met

---

*Last updated: 2026-05-31 — Lohnsteuer-Anmeldung Kennzahlen, thresholds, and church-tax rates change; confirm the current schema, filing-frequency thresholds, and church-tax rates against current ELSTER / Finanzverwaltung (elster.de) guidance before use.*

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
