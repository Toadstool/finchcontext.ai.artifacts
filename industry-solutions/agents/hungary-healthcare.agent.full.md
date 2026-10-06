# Agent: Hungary Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for Hungary: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Hungary  
**Process:** Healthcare Data Exchange  
**Skill steps:** 3  
**Agent ID:** `4f410dfa-8940-5d42-ae8f-c312fea2c975`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Hungary Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: EESZT eRecept (eVény) felírási esemény létrehozása; EESZT egészségügyi esemény (EHR) rekord létrehozása; NEAK támogatási / finanszírozási elszámolás létrehozása.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: EESZT eRecept (eVény) felírási esemény létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `077744f3-f180-43c0-a38b-18105eff8989`

Alakítsa át az orvosi gyógyszerrendelést EESZT (Elektronikus Egészségügyi Szolgáltatási Tér) eRecept / eVény felírási eseménnyé — a felíró orvos (pecsétszám) és intézmény, a beteg TAJ szerinti azonosítása, a rendelt készítmény (pl. TTT-kód), adagolás és támogatási jogcím, valamint a kiváltáskor használt EESZT eseményazonosító, a módosítás/visszavonás kezelésével és az érzékeny egészségügyi adatok védelmi szabályaival, kidolgozott példával

**Full skill instructions — EESZT eRecept (eVény) felírási esemény létrehozása:**

# Build Hungarian e-Prescription Event (EESZT eRecept record)

## Skill: Convert a prescription into an eRecept event recorded in EESZT

**Region:** Hungary (Magyarország)
**Category:** Health care
**Does:** Takes a prescriber's medication order and assembles the **eRecept / eVény** prescription-event record for electronic submission to the **EESZT** (Elektronikus Egészségügyi Szolgáltatási Tér) — declaring the prescriber, the patient, the prescribed product (with subsidy basis), dosage, and the resulting prescription identifier used at dispensing.
**Spec:** EESZT — eRecept / eVény event interface (current EESZT version)

> EESZT is Hungary's central e-health space; prescriptions are written as **electronic prescription events (eRecept / eVény)** recorded centrally rather than only on paper. The pharmacy later retrieves and dispenses against the EESZT record, and a dispensing event (kiadás) is recorded back. Records are created per prescription at the point of care. Element names below follow the eRecept event structure, not a verbatim XSD; the EESZT interface is versioned, so confirm the current release.

---
## When this applies
- A licensed prescriber (orvos) issues a medication or medical-aid prescription that is registered as an EESZT event.
- The patient is identified for the central record; dispensing at the pharmacy reads the EESZT prescription and writes back a dispensing event.
- Covers reimbursed (támogatott) and full-price prescriptions, including renewals and cancellations of an existing prescription event.

---
## Structure (eRecept event → record)
```
header        event type (felírás / módosítás / visszavonás), EESZT identifiers,
              software / institution identification, interface version
prescriber    physician seal/identifier (pecsétszám), institution, service point
patient       TAJ (9-digit) or other identification, name, birth data
product       medicinal product code (e.g. TTT / brand), quantity/package,
              dosage instructions, subsidy/reimbursement basis (jogcím)
result        EESZT prescription identifier (event id) for later dispensing
```

---
## Data rules
- **Patient identified by TAJ** (or substitute id where TAJ absent); prescriber identified by physician seal number (pecsétszám) and institution.
- **Product coded** to the central catalogue (e.g. TTT code) with the **subsidy basis (jogcím)** where reimbursed; this links to the NEAK reimbursement record at dispensing.
- **Event type** (felírás / módosítás / visszavonás) governs the lifecycle; a cancellation references the original event id.
- The created **EESZT event identifier** is what the pharmacy uses to dispense; no monetary settlement is computed here (that follows at dispensing/NEAK).
- This is a clinical/event record — contains sensitive health data; handle per EESZT access-control and data-protection rules.

---
## Worked example (outline)
```
header:    type=felírás, version=<current>
prescriber: pecsétszám=12345, institution=<ID>
patient:   TAJ=123456788, Kiss Anna
product:   TTT=<kód>, 1 package, dosage 1×1 daily, jogcím=<támogatási kód>
result:    EESZT event id=<assigned>
```
The event is recorded in EESZT; the pharmacy retrieves it by the event id, dispenses, and writes back a dispensing (kiadás) event.

---
## Validation checklist
- [ ] **Current EESZT eRecept interface version** used; event type correct
- [ ] Prescriber identified by **pecsétszám** + institution/service point
- [ ] Patient identified by **TAJ** (or valid substitute); birth data consistent
- [ ] Product coded to central catalogue (TTT/brand) with quantity and dosage
- [ ] Subsidy basis (jogcím) set where reimbursed; links to NEAK at dispensing
- [ ] Cancellations/modifications reference the original EESZT event id
- [ ] Sensitive-data handling per EESZT access-control rules

---
*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (eeszt / e-egeszsegugy.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: EESZT egészségügyi esemény (EHR) rekord létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `b070506e-9435-4d8e-8acd-26efd5b4888a`

Alakítsa át a klinikai ellátási eseményt (vizsgálat, ellátás, felvétel, elbocsátás, dokumentum) EESZT-be jelentendő egészségügyi eseménnyé — a szolgáltató és szolgáltatási pont, a beteg TAJ szerinti azonosítása, az esemény típusa és időpontja, a BNO diagnózis- és beavatkozáskódok, a kezelőorvos (pecsétszám) és a csatolt egészségügyi dokumentumok (pl. zárójelentés), az önrendelkezési / hozzáférési és adatvédelmi szabályok betartásával, kidolgozott példával

**Full skill instructions — EESZT egészségügyi esemény (EHR) rekord létrehozása:**

# Build Hungarian Medical-Event Record (EESZT egészségügyi esemény)

## Skill: Convert a clinical encounter into an EESZT reportable medical event

**Region:** Hungary (Magyarország)
**Category:** Health care
**Does:** Takes a clinical encounter (examination, treatment, discharge, document) and assembles the **medical-event / EHR record** (egészségügyi esemény) for electronic submission to the **EESZT** (Elektronikus Egészségügyi Szolgáltatási Tér) — declaring the service provider, the patient, the event type and time, the relevant diagnosis (BNO) and procedure codes, and any attached health document.
**Spec:** EESZT — medical-event / EHR submission interface (current EESZT version)

> Healthcare providers must report **medical events (egészségügyi esemény)** to EESZT — encounters, examinations, treatments, hospital admissions/discharges, and the associated documents (e.g. discharge summary, lab result) — to build the patient's central health record (EHR). Events are reported per encounter, generally at or shortly after the point of care. Element names below follow the medical-event structure, not a verbatim XSD; the EESZT interface is versioned, so confirm the current release.

---
## When this applies
- A provider records an outpatient/inpatient encounter, diagnostic result, or treatment that is reportable to EESZT.
- The event is reported at or near the time of care; documents (zárójelentés, lelet) are uploaded and linked to the event.
- Covers creation, correction, and revocation of an event, and document upload/replacement.

---
## Structure (medical event → record)
```
header        event type (vizsgálat / ellátás / felvétel / elbocsátás / dokumentum),
              event timestamp, institution/service-point id, software & interface version
patient       TAJ (9-digit) or substitute id, name, birth data
clinical      diagnosis code(s) (BNO / ICD), procedure/intervention codes,
              department, attending physician (pecsétszám)
document      attached health document(s) (type, identifier, content reference)
result        EESZT event identifier
```

---
## Data rules
- **Patient identified by TAJ** (or substitute); provider/department and attending physician (pecsétszám) identified per the institution register.
- **Diagnosis coded with BNO** (the Hungarian ICD coding) and procedures with the relevant intervention codes; the timestamp records when care occurred.
- **Event type** governs the record; corrections/revocations reference the original EESZT event identifier.
- **Documents** (e.g. discharge summary) are linked to the event; consent and access-control (önrendelkezés) rules apply to who may read the record.
- This is a clinical record with sensitive health data — handle strictly per EESZT data-protection and access rules; no monetary settlement is computed here.

---
## Worked example (outline)
```
header:   type=ambuláns ellátás, time=2026-06-04T10:30, institution=<ID>, version=<current>
patient:  TAJ=123456788, Kiss Anna
clinical: BNO=<kód>, procedure=<kód>, attending pecsétszám=12345
document: zárójelentés/ambuláns lap linked
result:   EESZT event id=<assigned>
```
The event and its document are recorded in EESZT and become part of the patient's central EHR, readable subject to consent rules.

---
## Validation checklist
- [ ] **Current EESZT medical-event interface version** used; event type and timestamp correct
- [ ] Patient identified by **TAJ** (or valid substitute); birth data consistent
- [ ] Institution/service-point and attending physician (pecsétszám) identified
- [ ] Diagnosis coded with **BNO**; procedure/intervention codes present
- [ ] Documents linked to the event with correct type/identifier
- [ ] Corrections/revocations reference the original EESZT event id
- [ ] Consent / access-control (önrendelkezés) and sensitive-data handling respected

---
*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (eeszt / e-egeszsegugy.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: NEAK támogatási / finanszírozási elszámolás létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `4fa27fb5-75fc-46f5-9d13-ac59ded60662`

Alakítsa át a gyógyszerkiadási vagy ellátási adatokat NEAK (Nemzeti Egészségbiztosítási Alapkezelő) támogatási / finanszírozási elszámolássá — a patika/szolgáltató NEAK-kódja és finanszírozási szerződése, tételenként a termék-/szolgáltatáskód (TTT / OENO), az EESZT kiadási hivatkozás, a támogatási jogcím, a térítési díj és az igényelt TB-támogatás (bruttó − térítési díj), időszaki összesítéssel és helyesbítéssel; a riportformátum portál- és verziófüggő (használat előtt egyeztetendő), kidolgozott példával

**Full skill instructions — NEAK támogatási / finanszírozási elszámolás létrehozása:**

# Build Hungarian Reimbursement Claim (NEAK financing record)

## Skill: Convert dispensing/treatment data into a NEAK subsidy/reimbursement claim

**Region:** Hungary (Magyarország)
**Category:** Health care
**Does:** Takes a pharmacy's dispensing or a provider's treatment/financing data and assembles the **reimbursement / financing record** (támogatási / finanszírozási elszámolás) for electronic submission to **NEAK** (Nemzeti Egészségbiztosítási Alapkezelő) — declaring the dispensed/treated items, the social-security subsidy basis, the patient co-payment, and the amount claimed from public health insurance.
**Spec:** NEAK — reimbursement/financing reporting (portal- and version-specific — confirm the current schema)

> NEAK administers the Health Insurance Fund and reimburses pharmacies and healthcare providers for the **publicly subsidised** portion of dispensed medicines, medical aids, and financed treatments. Pharmacies/providers submit a periodic financing/reimbursement record claiming the social-security subsidy (TB-támogatás); the patient pays the co-payment (térítési díj). Reporting **format and content are portal- and contract-specific and versioned** — this skill frames a generic structure; confirm the exact NEAK schema/portal requirement before use. Element names below follow the record structure, not a verbatim XSD.

---
## When this applies
- A pharmacy claims reimbursement for the subsidised portion of dispensed medicines / medical aids, or a provider settles financed treatments with NEAK.
- The claim is periodic (e.g. per settlement period) and ties to the EESZT eRecept dispensing events and the contract with NEAK.
- Covers original claims and corrections/credits for previously reported items.

---
## Structure (reimbursement record → submission)
```
header        provider/pharmacy id (NEAK code), contract/financing code,
              settlement period, record type (eredeti / helyesbítő), schema/portal version
per item      product/service code (TTT / OENO etc.), quantity,
              EESZT prescription/dispensing reference, subsidy basis (jogcím),
              gross price, patient co-payment (térítési díj), claimed subsidy (TB-támogatás)
summary       Σ gross, Σ co-payment, Σ claimed subsidy for the period
```

---
## Data rules
- **Provider/pharmacy identified by its NEAK code** and financing contract; claims tie to dispensing events recorded in EESZT (eRecept reference).
- **Claimed subsidy = gross price − patient co-payment** for each item, computed per the product's subsidy category (jogcím) and the official subsidy rate/fixed amount.
- **Period totals must reconcile**: Σ item subsidy = period claim; corrections (helyesbítő) reference the original items/period.
- Amounts in **HUF**, whole forint; subsidy amounts follow the official drug-subsidy register (PUPHA / támogatási törzs) — do not recompute rates ad hoc.
- Sensitive patient/health data — handle per data-protection rules; the **schema/portal version is contract-specific**, so validate against the current NEAK requirement.

---
## Worked example (outline)
```
header:  NEAK pharmacy code=<ID>, period=2026-05, type=eredeti, version=<current>
item:    TTT=<kód>, qty 1, eRecept ref=<EESZT id>, jogcím=<kód>
         gross 3,000 HUF − co-payment 900 HUF = claimed subsidy 2,100 HUF
summary: Σ gross = 3,000 HUF, Σ co-payment = 900 HUF, Σ claimed subsidy = 2,100 HUF (period total)
```
Submitted to NEAK for the settlement period; reconciled against EESZT dispensing events and the subsidy register before payment.

---
## Validation checklist
- [ ] **Current NEAK schema/portal version** confirmed (portal- and contract-specific)
- [ ] Provider/pharmacy **NEAK code** and financing contract correct
- [ ] Items reference EESZT eRecept/dispensing events; subsidy basis (jogcím) set
- [ ] Claimed subsidy = gross − co-payment per the official subsidy register (PUPHA)
- [ ] Period totals reconcile; corrections (helyesbítő) reference originals
- [ ] HUF whole-forint amounts; settlement deadline met
- [ ] Sensitive-data handling per data-protection rules

---
*Last updated: 2026-06-04 — the NEAK reporting format is portal- and version-specific; confirm the current schema/version, identifiers, rounding, and deadline against current authority (neak.gov.hu) guidance before use.*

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
