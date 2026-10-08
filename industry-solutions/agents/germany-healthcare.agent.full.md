# Agent: Germany Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for Germany: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Healthcare Data Exchange  
**Skill steps:** 3  
**Agent ID:** `65b3d792-2546-556f-a763-c7767cc07617`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: eAU-Arbeitgeberabruf erstellen; eRezept-FHIR-Bundle (gematik-Profile) erzeugen; Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: eAU-Arbeitgeberabruf erstellen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `81011797-16fd-4475-8381-6d2119639299`

Erstellen Sie aus einem Fehlzeit-Ereignis den eAU-Arbeitgeberabruf — eine strukturierte Abrufanfrage, die der Arbeitgeber über das Entgeltabrechnungs-/DEÜV-Verfahren an die Krankenkasse sendet, um den Datensatz der elektronischen Arbeitsunfähigkeitsbescheinigung (eAU) abzurufen — Versicherungsnummer (SV-Nummer), Betriebsnummer, Beginn/Ende der Arbeitsunfähigkeit, Erstbescheinigung/Folgebescheinigung, Abruf pro Fehlzeit, mit Beispiel

**Full skill instructions — eAU-Arbeitgeberabruf erstellen:**

# Build German Electronic Sick-Note Retrieval Request (eAU Arbeitgeberabruf)

## Skill: Convert an absence event into an eAU employer retrieval request

**Region:** Germany (Deutschland)
**Category:** Health care
**Does:** Takes an employee absence event and assembles the **eAU Arbeitgeberabruf** — a structured retrieval request that the employer (via its payroll/DEÜV system) sends to the employee's statutory health insurer (Krankenkasse) to pull the elektronische Arbeitsunfähigkeitsbescheinigung (eAU) dataset.
**Spec:** GKV / gkv-datenaustausch.de — eAU Arbeitgeberverfahren (current Datensatz/version)

> Since the abolition of the paper "yellow note", the doctor transmits the AU to the Krankenkasse (over KIM / the Telematikinfrastruktur) and the **employer pulls** the certificate data (start/end of incapacity, follow-up flag, accident indicator) electronically rather than the employee handing it in. The request is sent **per absence event** once the employer is aware of the incapacity. Element names below follow the eAU dataset and not a verbatim XSD.

---

## When this applies

- A member employee reports sick; the employer issues an eAU retrieval **after the obligation to present arises** (generally from the day the medical AU is expected), keyed to that employee and insurer.
- Used for follow-up certificates (Folgebescheinigung) and to confirm the end date for continued-pay (Entgeltfortzahlung) calculation.
- Applies to employees in statutory health insurance (GKV); privately insured employees remain outside the eAU procedure.

---

## Structure (FORM → request)

```
header        employer Betriebsnummer, Krankenkasse IK, request type (initial/repeat)
employee:     versicherungsnummer (SV-Nummer) or name + DOB, membership data
request key:  date from which the AU is queried (Abrufdatum / event date)
response (eAU dataset returned by the Krankenkasse):
   AU start date (Beginn der Arbeitsunfähigkeit)
   AU end date (Ende / voraussichtlich)
   follow-up indicator (Erst-/Folgebescheinigung)
   accident / third-party cause indicator
   feature: AU vorhanden / nicht vorhanden / liegt noch nicht vor
```

---

## Data rules

- The employer is keyed by **Betriebsnummer (BBNR)**; the insurer by its **Institutionskennzeichen (IK)**; the employee by **Versicherungsnummer (SV-Nummer)** where available.
- A retrieval may only be sent where an **employment relationship and a known incapacity** exist; mass/speculative pulls are not permitted.
- The Krankenkasse responds asynchronously: the answer may be "**eAU vorhanden**" with dates, "**liegt noch nicht vor**" (retry later), or "**keine AU**"; build retry/handling logic accordingly.
- Returned **dates drive Entgeltfortzahlung** (up to 6 weeks) and must reconcile with payroll absence records; the follow-up indicator chains successive certificates.
- The employer's request goes over the secure GKV data-exchange channel of its payroll/DEÜV system (certified payroll software or sv.net), not over KIM / TI (which carry only the doctor's transmission to the Krankenkasse); do not send by ordinary email.

---

## Worked example (outline)

```
Employer BBNR 12345678, Krankenkasse IK 109500969
Employee SV-Nr. 65170839J005, request date 2026-03-10 (initial)
Response from Krankenkasse:
   eAU vorhanden
   AU Beginn 2026-03-09, voraussichtliches Ende 2026-03-15
   Erstbescheinigung, no accident indicator
```

Sent as the eAU Arbeitgeberabruf from the payroll/DEÜV system to the Krankenkasse; returned dates feed Entgeltfortzahlung and payroll absence tracking.

---

## Validation checklist

- [ ] Employer **Betriebsnummer** and insurer **IK** correct; request type set
- [ ] Employee identified by **SV-Nummer** (or name+DOB) and GKV membership confirmed
- [ ] Request only where employment + known incapacity exist; correct **Abruf/event date**
- [ ] Response handling for **vorhanden / liegt noch nicht vor / keine AU** with retry
- [ ] Returned AU start/end and **follow-up indicator** reconciled with payroll absence
- [ ] Dates feed **Entgeltfortzahlung** (6-week) calculation
- [ ] Transmitted over the secure payroll/DEÜV data-exchange channel (certified payroll software or sv.net) per GKV rules, not ordinary email and not KIM / TI

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (gkv-datenaustausch.de / gematik.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: eRezept-FHIR-Bundle (gematik-Profile) erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `aa01ac82-4b03-4ed6-a0bc-6e59117aad0d`

Wandeln Sie eine Verordnung in ein HL7-FHIR-Bundle nach den gematik/KBV-eRezept-Profilen um, das über die Telematikinfrastruktur (TI) an den E-Rezept-Fachdienst übermittelt wird — Composition, MedicationRequest, Medication (PZN), Patient (KVNR), Practitioner (LANR), Organization (BSNR) und Coverage (IK), Aut-idem-Kennzeichen, qualifizierte elektronische Signatur (QES), Workflow 160 (GKV), mit Beispiel

**Full skill instructions — eRezept-FHIR-Bundle (gematik-Profile) erzeugen:**

# Build German E-Prescription FHIR Bundle (eRezept — gematik Profiles)

## Skill: Convert a prescription into a gematik eRezept FHIR Bundle

**Region:** Germany (Deutschland)
**Category:** Health care
**Does:** Takes a medical prescription and assembles a **HL7 FHIR Bundle** conforming to the **gematik eRezept** profiles (KBV/gematik), signed and transmitted over the Telematikinfrastruktur (TI) to the E-Rezept-Fachdienst, from which the patient or pharmacy redeems it.
**Spec:** gematik / KBV — eRezept FHIR profiles (Prescription/Workflow, current version)

> The eRezept replaces the paper "Muster 16" for prescription-only drugs in statutory care. The prescriber's system builds a FHIR Bundle (Composition, MedicationRequest, Medication, Patient, Practitioner, Organization, Coverage), the doctor signs it with a **qualified electronic signature (QES)**, and it is stored on the E-Rezept-Fachdienst; the patient redeems via the eRezept app, eGK, or token. Issued **per prescription**. Element names below follow the gematik profiles, not a verbatim StructureDefinition.

---

## When this applies

- A prescriber issues a prescription-only medication for a statutorily insured patient (the eRezept is the mandatory route for GKV apothekenpflichtige Arzneimittel).
- Used for the standard Workflow 160 (GKV) prescription; private (PKV) and special prescription types follow distinct workflows/profiles.
- The pharmacy retrieves and dispenses against the Bundle and posts the dispensation (MedicationDispense) back to the Fachdienst.

---

## Structure (FHIR Bundle)

```
Bundle (type = document)
   Composition           eRezept "Verordnung" — links the resources
   MedicationRequest      dosage, quantity, substitution flag (aut idem), validity
   Medication             PZN, Darreichungsform, Wirkstoff/Handelsname, Normgröße
   Patient                KVNR (Versichertennummer 10-stellig), name, DOB
   Practitioner           LANR / prescriber, qualification
   Organization           BSNR (Betriebsstättennummer), institution
   Coverage               Kostenträger (Krankenkasse IK), insurance status
signature                 doctor's qualified electronic signature (QES) over the Bundle
```

---

## Data rules

- Resources must use the **gematik/KBV profile identifiers** (meta.profile) and the prescribed value sets; the **Composition.type** marks it as an eRezept prescription document.
- Patient is keyed by **KVNR (10-character Versichertennummer: one letter + 9 digits)**; prescriber by **LANR**; practice by **BSNR**; payer by the Krankenkasse **IK** in Coverage.
- The medication is identified by **PZN (Pharmazentralnummer)** with form/strength; set the **aut-idem / substitution** flag correctly (it controls pharmacist substitution).
- The Bundle must carry a valid **qualified electronic signature (QES)** by the prescriber before it is accepted by the Fachdienst; an unsigned Bundle is invalid.
- Transmission and redemption occur over the **TI** to the E-Rezept-Fachdienst; the pharmacy returns a **MedicationDispense**; do not store/send outside TI.

---

## Worked example (outline)

```
Bundle (document)
   Composition: Workflow 160 (GKV)
   Patient KVNR X110411319
   Practitioner LANR 123456789, Organization BSNR 987654300
   Coverage Krankenkasse IK 109500969
   MedicationRequest: 1 package, dosage 1-0-1, aut idem allowed
   Medication PZN 12345678, Ibuprofen 600 mg, Filmtabletten, N2
   Signature: QES by prescriber
```

Signed FHIR Bundle posted to the E-Rezept-Fachdienst over TI; the pharmacy redeems and returns a MedicationDispense.

---

## Validation checklist

- [ ] Bundle is a **document** with Composition linking all required resources, correct gematik/KBV **meta.profile**
- [ ] Patient **KVNR (10 characters: letter + 9 digits)**, prescriber **LANR**, practice **BSNR**, payer **IK** present
- [ ] Medication **PZN** with form/strength; **aut-idem/substitution** flag correct
- [ ] Dosage, quantity, and validity set on MedicationRequest
- [ ] **Qualified electronic signature (QES)** applied by the prescriber
- [ ] Workflow type correct (e.g. 160 for GKV)
- [ ] Transmitted over **TI** to the E-Rezept-Fachdienst; dispensation handled via MedicationDispense

---

*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (gematik.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `1f05c761-42d4-4747-8e5f-da89d606ba2e`

Convert insurer premium data into the German Versicherungsteuer-Anmeldung as ELSTER XML (via ERiC to the BZSt) — 19% standard and reduced rates, exempt premiums, Feuerschutzsteuer interaction, self-assessed tax, and a worked example

**Full skill instructions — Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML):**

# Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML)

## Skill: Convert premium data into the Versicherungsteuer-Anmeldung as ELSTER XML

**Region:** Germany (Deutschland)
**Category:** Insurance — Versicherungsteuer (insurance tax)
**Does:** Takes an insurer's (or tax representative's) taxable premium figures for a period and produces the **Versicherungsteuer-Anmeldung** — the German insurance-tax return — as the **ELSTER** XML transmitted via ERiC to the Bundeszentralamt für Steuern (BZSt).
**Standard:** Versicherungsteuergesetz (VersStG) · Versicherungsteuer-Durchführungsverordnung · ELSTER/ERiC (Anmeldungssteuern)

> **Versicherungsteuer** is a tax on insurance premiums (the standard rate is **19%**, with reduced rates for specific classes, e.g. certain accident and marine/aviation/transport insurance). It is **distinct from VAT** and is administered centrally by the **BZSt**. Insurers/representatives file the **Versicherungsteuer-Anmeldung** (often together with the **Feuerschutzsteuer-Anmeldung**, the fire-protection tax) for the period and pay the self-assessed amount. The return is transmitted as authenticated **ELSTER XML** via ERiC. Rates, classes and the ELSTER schema **change over time** — confirm the current VersStG rates and the current ELSTER schema before generating.

---

## When this applies

- Insurers, or a tax representative/policyholder liable under the VersStG, with taxable German insurance premiums.
- Periodic filing (monthly/quarterly/annual per the liability size) by the statutory deadline (generally the **15th** of the following month for monthly filers).
- Often filed alongside **Feuerschutzsteuer** for premiums of fire-bearing classes.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | Steuernummer / BZSt registration, insurer name, period (month/quarter/year) |
| Standard-rate base | premiums taxable at **19%** |
| Reduced-rate bases | premiums at reduced rates (e.g. accident insurance at the reduced rate; sea/air/transport classes) |
| Exempt premiums | premiums exempt under the VersStG (for reconciliation) |
| Feuerschutzsteuer | fire-protection tax base/share where applicable |
| Adjustments | corrections/refunds for prior periods |

If the rate class for a premium block is unclear, **ask** — do not assume the 19% standard rate for premiums that may be reduced-rate or exempt.

---

## Conversion procedure

1. **Read the source** — premium ledger as CSV, JSON or pasted figures.
2. **Classify premiums** — standard rate (19%), reduced rates, exempt; split out fire-bearing classes for Feuerschutzsteuer.
3. **Compute tax** — apply each rate to its base; sum; apply prior-period corrections.
4. **Map to the ELSTER Anmeldungssteuern data fields** — the VersSt return's Kennzahlen/elements for each base and tax amount.
5. **Emit the ELSTER XML** — `Elster` envelope (TransferHeader, DatenTeil → Nutzdatenblock → Nutzdaten → Anmeldungssteuern).
6. **Validate** — arithmetic and ERiC schema validation before authenticated transmission.

---

## Source → Versicherungsteuer field map (representative)

| From the source | → VersSt return element |
|---|---|
| Premiums taxed at 19% | standard-rate base (Bemessungsgrundlage 19%) |
| Standard-rate base × 19% | standard-rate tax |
| Reduced-rate premiums | reduced-rate base(s) |
| Reduced-rate base × reduced rate | reduced-rate tax |
| Fire-class premium share | Feuerschutzsteuer base |
| Prior-period correction | Berichtigung |
| (computed) | self-assessed tax payable |

---

## Structure (ELSTER XML)

```
Elster
├── TransferHeader        (Verfahren=ElsterAnmeldung, Datenart, transfer metadata)
└── DatenTeil
    └── Nutzdatenblock
        ├── NutzdatenHeader   (NutzdatenTicket, Empfänger=BZSt)
        └── Nutzdaten
            └── Anmeldungssteuern art="VerSt"
                ├── Steuerfall/Steuernummer + Zeitraum
                └── bases & tax amounts (standard 19%, reduced, Feuerschutzsteuer)
```

---

## Code tables (illustrative — confirm against the current VersStG / ELSTER schema)

### Rates

| Rate | Applies to |
|---|---|
| **19%** | Standard insurance-tax rate (most classes) |
| Reduced | Specific classes (e.g. certain accident insurance; sea/air/transport at statutory reduced rates) |
| Exempt | Classes exempt under the VersStG (e.g. certain life/health/social) |

---

## Calculation rules

- **Standard-rate tax** = base(19%) × 19%.
- **Reduced-rate tax** = each reduced base × its statutory rate.
- **Total Versicherungsteuer** = Σ rate-wise tax ± prior-period corrections.
- **Feuerschutzsteuer** computed separately on the fire-bearing share where applicable.
- Exempt premiums are not taxed; carry for reconciliation only. Recompute every figure; flag mismatches with the source.

---

## Worked example (monthly, end-to-end)

### Input — premium summary

```
Steuernummer 9198011310010, Beispiel Versicherung AG, Zeitraum 2026-05
  Sachversicherung (19%)              = 5,000,000.00
  Seeschiffs-/Transportversicherung   =   400,000.00  (reduced rate 3%)
  Lebensversicherung (steuerfrei)     = 1,200,000.00  (exempt — not taxed)
```

### Output — Versicherungsteuer-Anmeldung (ELSTER XML)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Elster xmlns="http://www.elster.de/elsterxml/schema/v11">
  <TransferHeader version="11">
    <Verfahren>ElsterAnmeldung</Verfahren>
    <DatenArt>VerSt</DatenArt>
    <Vorgang>send-Auth</Vorgang>
    <Testmerker>700000004</Testmerker>
    <HerstellerID>74931</HerstellerID>
    <DatenLieferant>Beispiel Versicherung AG</DatenLieferant>
    <VersionClient>1.0</VersionClient>
  </TransferHeader>
  <DatenTeil>
    <Nutzdatenblock>
      <NutzdatenHeader version="11">
        <NutzdatenTicket>1</NutzdatenTicket>
        <Empfaenger id="F">9198</Empfaenger>
      </NutzdatenHeader>
      <Nutzdaten>
        <Anmeldungssteuern art="VerSt" version="202601">
          <DatenLieferant>
            <Name>Beispiel Versicherung AG</Name>
          </DatenLieferant>
          <Erstellungsdatum>20260610</Erstellungsdatum>
          <Steuerfall>
            <Versicherungsteuer>
              <Steuernummer>9198011310010</Steuernummer>
              <Anmeldungszeitraum>202605</Anmeldungszeitraum>
              <Position rate="19">
                <Bemessungsgrundlage>5000000.00</Bemessungsgrundlage>
                <Steuer>950000.00</Steuer>
              </Position>
              <Position rate="3">
                <Bemessungsgrundlage>400000.00</Bemessungsgrundlage>
                <Steuer>12000.00</Steuer>
              </Position>
              <SteuerfreieEntgelte>1200000.00</SteuerfreieEntgelte>
              <Gesamtsteuer>962000.00</Gesamtsteuer>
            </Versicherungsteuer>
          </Steuerfall>
        </Anmeldungssteuern>
      </Nutzdaten>
    </Nutzdatenblock>
  </DatenTeil>
</Elster>
```

Normalisation shown: period as `202605` (YYYYMM); standard-rate tax 5,000,000 × 19% = 950,000; reduced-rate tax 400,000 × 3% = 12,000; total 962,000; the 1,200,000 exempt life premiums recorded as `SteuerfreieEntgelte` and not taxed.

---

## Validation checklist

- [ ] **Current VersStG rates** and class scope confirmed (19% standard; reduced rates; exemptions)
- [ ] Steuernummer/BZSt registration and **Anmeldungszeitraum** (YYYYMM) correct
- [ ] Premiums classified to the right rate; exempt premiums excluded from tax
- [ ] Tax per position = base × rate; **Gesamtsteuer** = Σ positions ± corrections
- [ ] **Feuerschutzsteuer** handled separately where fire-bearing classes are present
- [ ] `Elster` envelope complete (TransferHeader + Nutzdaten); **ERiC validation passes**; authenticated transmission to the BZSt; deadline met

---

*Last updated: 2026-06-20 — Versicherungsteuer rates/classes and the ELSTER Anmeldungssteuern schema (element names, version strings) change over time; confirm the current VersStG rates, the Feuerschutzsteuer interaction, and the current ELSTER/ERiC schema against BZSt (bzst.de) / elster.de guidance before use.*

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
