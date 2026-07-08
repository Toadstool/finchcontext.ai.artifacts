# Agent: United Arab Emirates Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for United Arab Emirates: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Arab Emirates  
**Process:** Healthcare Data Exchange  
**Skill steps:** 3  
**Agent ID:** `7984ae6b-bd90-5434-9c80-61d535a34efe`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Arab Emirates Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: إنشاء مطالبة صحية لدبي (eClaimLink) بصيغة XML; إنشاء مطالبة صحية لأبوظبي (شفافية / دائرة الصحة) بصيغة XML; إنشاء الوصفة الطبية الإلكترونية لدبي (eClaimLink) بصيغة XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: إنشاء مطالبة صحية لدبي (eClaimLink) بصيغة XML

**Type:** Skill  
**Region:** uae  
**Skill ID:** `0ea72abf-c8b0-4561-909d-ce2c9041881a`

حوّل زيارة سريرية وبيانات الفوترة إلى ملف مطالبة DHA eClaim بصيغة XML — المطالبة الصحية الإلكترونية التي يقدّمها مزوّدو دبي عبر منصة eClaimLink التابعة لهيئة الصحة بدبي (DHA) — معرّفات المرسِل والمستلِم، وبيانات المنتفع والهوية الإماراتية، وتشخيصات ICD-10-CM، وأنشطة بأكواد CPT/HCPCS والأدوية، والموافقة المسبقة، ومطابقتها مع إشعار الدفع، مع مثال


**Full skill instructions — إنشاء مطالبة صحية لدبي (eClaimLink) بصيغة XML:**

# Build Dubai Health Claim (DHA eClaimLink XML)

## Skill: Convert a clinical encounter into a DHA eClaim XML

**Region:** United Arab Emirates (الإمارات العربية المتحدة)
**Category:** Health care — DHA eClaimLink
**Does:** Takes a patient encounter and billing data and assembles the **DHA eClaim XML** — the electronic health-insurance claim that Dubai providers submit through the Dubai Health Authority **eClaimLink** platform (with remittance returned electronically).
**Spec:** Dubai Health Authority **eClaimLink** XML schema (Dubai Drug Code, CPT/CCHI coding)

> **eClaimLink** is the DHA's mandated channel for health-insurance e-claims in Dubai; Abu Dhabi uses **Shafafiya** (DoH). Claims use standard clinical/financial coding — **CPT/HCPCS** for procedures, **ICD-10** for diagnoses, and the **Dubai Drug Code (DDC)** for medications — and are exchanged as XML (claim submission + remittance advice). The schema is set by the DHA eClaimLink data dictionary. Element names below follow the eClaim structure.

---

## When this applies

- A licensed provider (clinic/hospital/pharmacy) submits an eClaim for an insured encounter to the payer via eClaimLink, then reconciles the electronic **remittance advice**.
- Pre-authorisation and eligibility may be required for certain services before the claim.

---

## Structure (eClaim → XML)

```
Claim.Submission
  Header            SenderID, ReceiverID (payer), TransactionDate, RecordCount, DispositionFlag
  Claim (repeating):
     ID, MemberID, PayerID, ProviderID, EmiratesID
     Encounter        FacilityID, type, PatientID, start/end, discharge
     Diagnosis        ICD-10 codes (Principal / Secondary)
     Activity (repeating):  code type (CPT/HCPCS/DDC), code, quantity, net amount,
                            clinician, prior-authorization ID
     Resubmission / Contract / Observation as applicable
```

---

## Data rules

- **Coding:** diagnoses are **ICD-10**; activities (procedures/services) use **CPT/HCPCS** (or the CCHI standard); **drugs use the Dubai Drug Code (DDC)**; each activity carries a **net amount** and the performing **clinician** licence.
- **Member & provider identity:** the insured **MemberID**, **PayerID**, **ProviderID/FacilityID**, **Emirates ID**, and **clinician licence** must be valid in the DHA/payer directories.
- **Claim total = Σ activity net amounts**; quantities and amounts in **AED**.
- **Prior authorisation:** services requiring pre-approval carry the **authorization ID**; eligibility should be verified before submission.
- **Resubmission** carries the resubmission type and the original claim reference for corrections/appeals.
- The file must conform to the eClaimLink **schema and validation rules** (mandatory fields, code validity) before upload; the **remittance advice** XML is parsed to post payments/denials.

---

## Worked example (outline)

```
Claim.Submission Header: SenderID=PROVIDER, ReceiverID=PAYER, TransactionDate=2025-05-31
Claim: ID=CLM001, MemberID=..., PayerID=..., ProviderID=..., EmiratesID=784-...
  Encounter: FacilityID=..., type=outpatient, start/end 2025-05-31
  Diagnosis: ICD-10 J02.9 (Principal)
  Activity 1: type=CPT 99213 (office visit), qty 1, net 150.00 AED, clinician=DHA-licence
  Activity 2: type=DDC <drug code> (amoxicillin), qty 1, net 25.00 AED
  Claim total = 175.00 AED
```

Emitted as the eClaim XML and submitted via eClaimLink; the remittance advice is reconciled on return.

---

## Validation checklist

- [ ] Current **eClaimLink schema** / data dictionary used; Sender/Receiver/Provider/Payer IDs valid
- [ ] Member **Emirates ID**, MemberID, and **clinician licence** valid in the directories
- [ ] Diagnoses **ICD-10**; activities **CPT/HCPCS/CCHI**; drugs **Dubai Drug Code (DDC)**
- [ ] **Claim total = Σ activity net amounts**; quantities and **AED** amounts correct
- [ ] **Prior-authorization IDs** present for services that require it; eligibility verified
- [ ] Resubmissions carry the type and original claim reference
- [ ] Passes eClaimLink validation before upload; **remittance advice** parsed for posting (Abu Dhabi uses Shafafiya)

---

*Last updated: 2026-05-31 — confirm the current eClaimLink schema, code sets (ICD-10/CPT/CCHI/Dubai Drug Code), and submission/remittance rules against current Dubai Health Authority (eclaimlink.ae / dha.gov.ae) guidance before use; Abu Dhabi providers use DoH Shafafiya.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: إنشاء مطالبة صحية لأبوظبي (شفافية / دائرة الصحة) بصيغة XML

**Type:** Skill  
**Region:** uae  
**Skill ID:** `8768ca6b-b72c-428f-bcf1-02322a1ffac9`

حوّل زيارة سريرية إلى ملف Claim.Submission بصيغة XML وفق قاموس بيانات شفافية التابع لدائرة الصحة بأبوظبي للإرسال عبر منصة شفافية/رعاية — معرّفات المرسِل والمستلِم (ترخيص المزوّد، الدافع)، بيانات المطالبة (المنتفع، رقم الهوية الإماراتية، الإجمالي/حصة المريض/الصافي)، تشخيصات ICD-10-CM، أنشطة بأكواد CPT/HCPCS وأكواد الأدوية والخدمات، الموافقة المسبقة، مع مثال جاهز ومطابقته مع إشعار الدفع (Remittance.Advice)


**Full skill instructions — إنشاء مطالبة صحية لأبوظبي (شفافية / دائرة الصحة) بصيغة XML:**

# Build Abu Dhabi Health Claim (DoH Shafafiya XML)

## Skill: Convert a clinical encounter into a Shafafiya e-claim XML

**Region:** United Arab Emirates — Abu Dhabi (أبوظبي)
**Category:** Health care — Department of Health Abu Dhabi (DoH)
**Does:** Takes a clinical encounter and maps it onto the **Shafafiya Claim.Submission** XML for electronic submission to payers through the DoH Abu Dhabi **Shafafiya / Riayati** data-exchange platform.
**Spec:** DoH Abu Dhabi **Shafafiya** data dictionary — Claim.Submission XML (ICD-10-CM diagnoses, CPT/HCPCS and Abu Dhabi drug/service codes)

> Shafafiya is the Abu Dhabi counterpart to Dubai's **eClaimLink** (see `build-dha-eclaim-xml`): same data-in → e-claim-out shape, different emirate authority, code sets, and platform. Eligibility (Prior Request) and remittance (Remittance.Advice) follow the same schema family.

---

## When this applies

- A licensed Abu Dhabi provider bills a payer (insurer/TPA) for an encounter under the DoH regulatory framework, after prior authorisation where required.
- The same envelope structure carries resubmissions (with a resubmission type and comment) and reconciles against the **Remittance.Advice** returned by the payer.

---

## Structure (Claim.Submission → XML)

```
Header   SenderID (provider/clearinghouse license), ReceiverID (payer), TransactionDate,
         RecordCount, DispositionFlag
Claim (per claim):
   ID, IDPayer, MemberID, PayerID, ProviderID, EmiratesIDNumber
   Gross, PatientShare, Net
   Encounter:  FacilityID, Type, PatientID, Start/End, StartType/EndType
   Diagnosis (1..n):  Type (Principal/Secondary), Code (ICD-10-CM)
   Activity (1..n):   ID, Start, Type (CPT/HCPCS/Drug/Service), Code,
                      Quantity, Net, Clinician, PriorAuthorizationID
                      (Observation child rows where required)
   Contract / PlanID
```

---

## Mapping & rules

- **Identity** — `MemberID`, `PayerID`, `EmiratesIDNumber` and `ProviderID` must match the member's policy and the DoH provider licence; ID/IDPayer uniquely key the claim.
- **Coding** — diagnoses in **ICD-10-CM** (one Principal + secondaries); activities in the correct **Type** with **CPT/HCPCS** or Abu Dhabi drug/service codes; quantities and units per the data dictionary.
- **Amounts** — `Gross = Σ activity gross`, `PatientShare` per the benefit (deductible/co-pay/co-insurance), `Net = Gross − PatientShare`; activity `Net` values must foot to the claim.
- **Prior authorisation** — carry `PriorAuthorizationID` on activities that required approval; encounter Type/StartType/EndType must be valid for the service.
- **Envelope** — `RecordCount` equals the number of claims; SenderID/ReceiverID route the file through Shafafiya/Riayati.

---

## Worked example (outline)

```
Header SenderID=MF1234 (provider), ReceiverID=INS021 (payer), RecordCount=1
Claim ID=CLM-2026-0001, MemberID=…, EmiratesIDNumber=784-XXXX-XXXXXXX-X
  Encounter FacilityID=MF1234, Type=1 (outpatient), Start=2026-01-15
  Diagnosis Principal=J06.9 (ICD-10-CM)
  Activity Type=3 (CPT) Code=99213 Qty=1 Net=… Clinician=DOH-…
  Gross=…, PatientShare=… (20% co-insurance), Net=Gross−PatientShare
```

Emitted as a Shafafiya Claim.Submission XML and posted via the DoH platform.

---

## Validation checklist

- [ ] Current **Shafafiya data dictionary** version; valid Claim.Submission structure
- [ ] Member/payer/provider IDs and **Emirates ID** match the policy and DoH licence
- [ ] Diagnoses in **ICD-10-CM** (one Principal); activities typed with **CPT/HCPCS/Drug** codes
- [ ] `Gross / PatientShare / Net` consistent; activity Nets foot to the claim
- [ ] **PriorAuthorizationID** present where required; encounter Type/StartType valid
- [ ] `RecordCount` matches claim count; SenderID/ReceiverID correct for routing
- [ ] Submitted via DoH **Shafafiya / Riayati**; reconciled against Remittance.Advice

---

*Last updated: 2026-06-02 — the Shafafiya data dictionary, code sets, and Abu Dhabi drug/service lists change; confirm the current schema version, code sets, and submission rules against current DoH Abu Dhabi (doh.gov.ae / Shafafiya) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: إنشاء الوصفة الطبية الإلكترونية لدبي (eClaimLink) بصيغة XML

**Type:** Skill  
**Region:** uae  
**Skill ID:** `20cf4095-e60f-4774-aea1-36fb62bc86de`

حوّل وصفة طبية سريرية إلى ملف الوصفة الطبية الإلكترونية بصيغة XML ضمن منظومة eClaimLink التابعة لهيئة الصحة بدبي (DHA) — رأس الوصفة وتوجيهها، وبيانات المنتفع والدافع والهوية الإماراتية، والطبيب الواصف برقم ترخيص DHA، والتشخيصات بترميز ICD-10-CM، وأسطر الأدوية بكود دواء دبي (DDC) مع الجرعة والتكرار والمدة والكمية، وعدد السجلات، مع مثال يُربط لاحقاً بمطالبة الصيدلية


**Full skill instructions — إنشاء الوصفة الطبية الإلكترونية لدبي (eClaimLink) بصيغة XML:**

# Build Dubai ePrescription (eClaimLink / Dubai Drug Code)

## Skill: Convert a prescription into a DHA ePrescription XML

**Region:** United Arab Emirates
**Category:** Health care
**Does:** Takes a clinical prescription and assembles the **ePrescription XML** for **Dubai's eClaimLink** ecosystem — the structured electronic prescription a licensed prescriber issues so a pharmacy can dispense and claim against it, coded with the **Dubai Drug Code (DDC)** and regulated by the **Dubai Health Authority (DHA)**.
**Spec:** DHA / eClaimLink — **ePrescription** XML using the **Dubai Drug Code (DDC)** (current version)

> Dubai's eClaimLink platform (DHA) governs e-claims, e-authorization and **ePrescription**. A prescription is created electronically by the prescriber, linked to the member's insurance, and consumed by the dispensing pharmacy's eClaim. Drugs are identified by the **Dubai Drug Code (DDC)**; diagnoses by **ICD-10-CM**. Element names below follow the eClaimLink ePrescription form, not a verbatim schema.

---

## When this applies

- A DHA-licensed prescriber at a Dubai facility issues a prescription that must be transmitted electronically (rather than paper) for a pharmacy to dispense and claim.
- The prescription links a **member/payer** (insurance) to **prescribed drugs** with dosage/quantity and supporting **diagnoses**.
- Abu Dhabi (DoH/Shafafiya) and northern-emirate flows use their own systems — this skill is the **Dubai eClaimLink** ePrescription.

---

## Structure (ePrescription → XML)

```
ePrescription header (following the form):
  SenderID / ReceiverID                facility + eClaimLink routing
  PrescriptionID                        unique prescription reference
  DispositionFlag / TransactionDate
Patient / Member:
  MemberID, PayerID, EmiratesID         insured + payer + Emirates ID
  Gender, DateOfBirth
Encounter:
  FacilityID, EncounterType, dates
Prescriber:
  Clinician (DHA licence number), specialty
Diagnosis (repeating):
  ICD-10-CM code, type (principal / secondary)
Prescribed drug / activity (repeating):
  Dubai Drug Code (DDC), drug name
  Dosage, Frequency, Duration, Quantity
  Instructions / route
Count:
  RecordCount                           number of prescription lines
```

---

## Data rules

- **Every drug line carries a valid Dubai Drug Code (DDC):** the DDC identifies the dispensable product; the pharmacy's eClaim dispenses against these codes, so an invalid/expired DDC blocks dispensing.
- **Diagnoses use ICD-10-CM** and must justify the prescribed drugs (the prescription must be clinically coherent with the encounter diagnoses).
- **Identify the member fully:** MemberID, PayerID, and **Emirates ID**; the prescriber is identified by **DHA clinician licence number**.
- **Dosage/frequency/duration/quantity** must be present and consistent (quantity should reconcile with frequency × duration); controlled/narcotic items follow additional DHA controls.
- **RecordCount** equals the number of prescription lines.
- **Amounts (where priced) in AED**; the financial side is settled in the pharmacy eClaim, which references this PrescriptionID.

---

## Worked example (outline)

```
ePrescription PRX-2026-00781, FacilityID DHA-F-xxxx, TransactionDate 2026-06-02
Member MemberID M-552, PayerID INS-09, EmiratesID 784-xxxx-xxxxxxx-x
Prescriber: clinician DHA-licence GP-12345
Diagnosis: ICD-10-CM J02.9 (acute pharyngitis), principal
Drug line 1: DDC 1234-5678, "Amoxicillin 500 mg cap", 1 cap, TID, 7 days, qty 21
RecordCount = 1
```

The ePrescription is submitted to eClaimLink and later referenced by the dispensing pharmacy's eClaim.

---

## Validation checklist

- [ ] Each drug line has a valid **Dubai Drug Code (DDC)**
- [ ] Diagnoses in **ICD-10-CM** and clinically consistent with the prescribed drugs
- [ ] Member identified (MemberID, PayerID, **Emirates ID**); prescriber by **DHA clinician licence**
- [ ] **Dosage / frequency / duration / quantity** present and consistent (qty ≈ frequency × duration)
- [ ] Controlled/narcotic items follow additional DHA controls
- [ ] **RecordCount** = number of prescription lines; SenderID/ReceiverID routing correct
- [ ] Any priced amounts in **AED**; PrescriptionID resolvable by the dispensing eClaim
- [ ] Schema-validated and submitted via **eClaimLink**

---

*Last updated: 2026-06-04 — confirm the current schema/version, the Dubai Drug Code list, identifiers, and submission rules against current authority (dha.gov.ae / eClaimLink) guidance before use.*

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
