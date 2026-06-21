# Agent: United States Healthcare EDI Agent

End-to-end Healthcare EDI workflow for United States. Intakes source data, runs each of the 6 Healthcare EDI skills in order, then validates, reconciles and packages the outputs for submission. Wraps: Build Eligibility Inquiry/Response EDI (X12 270/271); Build Benefit Enrollment EDI (X12 834); Build Health Care Claim EDI (X12 837); Build ACA 1094-C/1095-C E-File (IRS AIR XML); Build E-Prescribing Transaction (NCPDP SCRIPT); Parse Health Care Remittance EDI (X12 835).

**Region:** United States  
**Category:** Healthcare EDI  
**Agent ID:** `bc5d281e-666c-5a17-b6ad-406db99cf990`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data needed for United States Healthcare EDI (PDFs, CSVs, ledger exports, JSON). Confirm the legal entity, identifiers (tax/registration numbers) and the filing period in scope, and confirm which of the following outputs are required this cycle: Build Eligibility Inquiry/Response EDI (X12 270/271); Build Benefit Enrollment EDI (X12 834); Build Health Care Claim EDI (X12 837); Build ACA 1094-C/1095-C E-File (IRS AIR XML); Build E-Prescribing Transaction (NCPDP SCRIPT); Parse Health Care Remittance EDI (X12 835).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Eligibility Inquiry/Response EDI (X12 270/271)

**Type:** Skill  
**Region:** us  
**Skill ID:** `bc65cbdf-c0a7-4ed0-9466-64567e7135d8`

Build an ASC X12N 270 eligibility/benefit inquiry and parse the 271 response (005010X279A1) — source/receiver/subscriber/dependent hierarchy, NPI and member matching via DMG, EQ service-type codes, TRN trace round-trip, EB eligibility/benefit and AAA reject parsing, and a worked 270/271 example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Benefit Enrollment EDI (X12 834)

**Type:** Skill  
**Region:** us  
**Skill ID:** `59df132a-a42b-4729-bb5d-7dd7686d6c58`

Convert member eligibility changes into an ASC X12N 834 Benefit Enrollment and Maintenance transaction (005010X220A1) — sponsor/payer identification, INS maintenance types (add/change/terminate/reinstate) and relationship codes, HD coverage and effective dates, full-file vs change-file handling, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Health Care Claim EDI (X12 837)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3f07631f-a7ba-4a60-9790-df22f863d0a6`

Convert a patient encounter into an ASC X12N 837 health care claim (837P 005010X222A1 / 837I X223A2 / 837D X224A2) — ISA/GS/ST envelope, hierarchical billing/subscriber/claim/service loops, NPI/ICD-10-CM/CPT-HCPCS mapping, diagnosis pointers, charge reconciliation, COB, and a worked 837P example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build ACA 1094-C/1095-C E-File (IRS AIR XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `64d9e6e7-e87d-4b54-8927-14be3db11d45`

Convert an ALE's health-coverage-offer data into the IRS AIR XML pair (Manifest + Form Data) for Forms 1094-C and 1095-C — Authoritative Transmittal, monthly full-time counts, Line 14/15/16 offer/contribution/safe-harbor codes, self-insured Part III, manifest checksum/count matching, deadlines, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build E-Prescribing Transaction (NCPDP SCRIPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `e3fa51f7-1809-4145-b4ec-a8a8f87f8101`

Convert a prescription into an NCPDP SCRIPT XML transaction (NewRx, renewal, change, cancel, RxFill, ePA, EPCS) — patient/prescriber/pharmacy identifiers (NPI/DEA/SPI/NCPDP ID), NDC/RxNorm drug coding, coded quantity units, structured Sig, EPCS two-factor signing for controlled substances, Surescripts routing, and a worked NewRx example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Parse Health Care Remittance EDI (X12 835)

**Type:** Skill  
**Region:** us  
**Skill ID:** `77d14ce2-3c78-40a1-b488-e140a2715a65`

Parse an ASC X12N 835 remittance advice (005010X221A1) into postable A/R data — BPR/TRN payment reassociation, CLP claim and SVC service-line payments, CAS adjustments by group code (CO/PR/OA/PI/CR) and CARC/RARC, PLB provider-level adjustments, reconciliation rules, and a worked posting example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & reconcile

**Type:** Custom

Run each generated output through its skill's own validation checklist. Reconcile shared figures and identifiers across the outputs (e.g. totals, tax IDs, period) so the Healthcare EDI submissions are mutually consistent. Recompute — do not trust printed totals. Flag anything ambiguous to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Package & submit

**Type:** Custom

Assemble the validated Healthcare EDI output(s) for United States. State the submission channel and statutory deadline for each, list any pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
