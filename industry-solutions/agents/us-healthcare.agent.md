# Agent: United States Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for United States: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 12 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Healthcare Data Exchange  
**Skill steps:** 12  
**Agent ID:** `90290d78-e963-5b79-9d71-058ed3b03e08`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Eligibility Inquiry/Response EDI (X12 270/271); Build Claim Status Inquiry EDI (X12 276/277); Build Prior Authorization EDI (X12 278); Build Premium Payment EDI (X12 820); Build Benefit Enrollment EDI (X12 834); Build Health Care Claim EDI (X12 837); Build ACA 1094-C/1095-C E-File (IRS AIR XML); Build an ACORD P&C Data Message (XML); Build a NAIC Statutory Annual Statement Dataset; Build E-Prescribing Transaction (NCPDP SCRIPT); Parse Health Care Remittance EDI (X12 835); Parse X12 999/277CA Acknowledgments.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Eligibility Inquiry/Response EDI (X12 270/271)

**Type:** Skill  
**Region:** us  
**Skill ID:** `bc65cbdf-c0a7-4ed0-9466-64567e7135d8`

Build an ASC X12N 270 eligibility/benefit inquiry and parse the 271 response (005010X279A1) — source/receiver/subscriber/dependent hierarchy, NPI and member matching via DMG, EQ service-type codes, TRN trace round-trip, EB eligibility/benefit and AAA reject parsing, and a worked 270/271 example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-270-271-eligibility-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Claim Status Inquiry EDI (X12 276/277)

**Type:** Skill  
**Region:** us  
**Skill ID:** `ec02eb0e-9680-4f93-9d7c-375d0980ec84`

Convert a claim follow-up worklist into an X12 276 status request (005010X212) and parse the 277's STC codes into a worked follow-up list — the step between the 837 and the 835


[View skill details →](/ai-artifacts/industry-solutions/skills/build-276-277-claim-status-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Prior Authorization EDI (X12 278)

**Type:** Skill  
**Region:** us  
**Skill ID:** `17076c1a-4728-47ca-a02e-7ede39b53829`

Convert an authorization request into an X12 278 services review (005010X217) and parse the response's HCR action codes and certification number for the 837


[View skill details →](/ai-artifacts/industry-solutions/skills/build-278-prior-authorization-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Premium Payment EDI (X12 820)

**Type:** Skill  
**Region:** us  
**Skill ID:** `1db3ce21-0713-4d72-a992-aeb4ee778ae5`

Convert a group premium remittance into an X12 820 payment order — member RMR lines and signed retro adjustments that sum exactly to the BPR payment, with the reassociation trace


[View skill details →](/ai-artifacts/industry-solutions/skills/build-820-premium-payment-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Benefit Enrollment EDI (X12 834)

**Type:** Skill  
**Region:** us  
**Skill ID:** `59df132a-a42b-4729-bb5d-7dd7686d6c58`

Convert member eligibility changes into an ASC X12N 834 Benefit Enrollment and Maintenance transaction (005010X220A1) — sponsor/payer identification, INS maintenance types (add/change/terminate/reinstate) and relationship codes, HD coverage and effective dates, full-file vs change-file handling, and a worked example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-834-enrollment-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Health Care Claim EDI (X12 837)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3f07631f-a7ba-4a60-9790-df22f863d0a6`

Convert a patient encounter into an ASC X12N 837 health care claim (837P 005010X222A1 / 837I X223A2 / 837D X224A2) — ISA/GS/ST envelope, hierarchical billing/subscriber/claim/service loops, NPI/ICD-10-CM/CPT-HCPCS mapping, diagnosis pointers, charge reconciliation, COB, and a worked 837P example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-837-claim-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build ACA 1094-C/1095-C E-File (IRS AIR XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `64d9e6e7-e87d-4b54-8927-14be3db11d45`

Convert an ALE's health-coverage-offer data into the IRS AIR XML pair (Manifest + Form Data) for Forms 1094-C and 1095-C — Authoritative Transmittal, monthly full-time counts, Line 14/15/16 offer/contribution/safe-harbor codes, self-insured Part III, manifest checksum/count matching, deadlines, and a worked example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-aca-1095c-air-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build an ACORD P&C Data Message (XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fa1f3e69-f420-44af-9247-b769ab46a6e2`

Convert policy or claim (FNOL) data into an ACORD P&C/Surety XML message — SignonRq envelope, ClaimsNotificationAddRq / PolicyAddRq patterns, parties and coverages, ACORD code lists, and a worked example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-acord-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build a NAIC Statutory Annual Statement Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `245d8758-e88b-4d8a-978f-820b5e930946`

Convert a US insurer's statutory-basis financials into the NAIC Annual/Quarterly Statement dataset — Assets/Liabilities-Surplus/Statement of Income pages, Schedule T premium allocation, P&C vs Life vs Health blank, balance-sheet and surplus reconciliation, and a worked example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-naic-annual-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build E-Prescribing Transaction (NCPDP SCRIPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `e3fa51f7-1809-4145-b4ec-a8a8f87f8101`

Convert a prescription into an NCPDP SCRIPT XML transaction (NewRx, renewal, change, cancel, RxFill, ePA, EPCS) — patient/prescriber/pharmacy identifiers (NPI/DEA/SPI/NCPDP ID), NDC/RxNorm drug coding, coded quantity units, structured Sig, EPCS two-factor signing for controlled substances, Surescripts routing, and a worked NewRx example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-script-eprescribe.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Parse Health Care Remittance EDI (X12 835)

**Type:** Skill  
**Region:** us  
**Skill ID:** `77d14ce2-3c78-40a1-b488-e140a2715a65`

Parse an ASC X12N 835 remittance advice (005010X221A1) into postable A/R data — BPR/TRN payment reassociation, CLP claim and SVC service-line payments, CAS adjustments by group code (CO/PR/OA/PI/CR) and CARC/RARC, PLB provider-level adjustments, reconciliation rules, and a worked posting example


[View skill details →](/ai-artifacts/industry-solutions/skills/parse-835-remittance-edi.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Parse X12 999/277CA Acknowledgments

**Type:** Skill  
**Region:** us  
**Skill ID:** `9bda8a41-34de-4bb8-afe5-bcb995720cfb`

Convert 999 and 277CA acknowledgment EDI into a claim triage dataset — batch status, decoded category/status codes per claim and a fix-and-resubmit worklist reconciled to the 837


[View skill details →](/ai-artifacts/industry-solutions/skills/parse-999-277ca-acknowledgment.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Healthcare Data Exchange filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
