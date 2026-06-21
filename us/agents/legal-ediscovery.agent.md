# Agent: United States Legal e-Discovery Agent

End-to-end Legal e-Discovery workflow for United States. Intakes source data, runs each of the 17 Legal e-Discovery skills in order, then validates, reconciles and packages the outputs for submission. Wraps: Build Concordance/Relativity Load File (DAT + OPT); Build Custodian ESI Source Map; Build EDRM XML Load File (Interchange Package); Build FRCP 26(f) ESI Protocol; Build Legal Hold Compliance Report; Build Legal E-Billing File (LEDES 1998B); Build Legal Hold Notice Schema; Build Cross-Border Privacy Review Log; Build Privilege Log; Build Production QC Report; Build Production Transmittal Letter; Build Redaction Instruction Set; Build TAR Validation Report; Detect PII / PHI in a Document Corpus; Generate Bates Number Plan; Generate Litigation Hold Notice; Generate Document Review Coding Protocol.

**Region:** United States  
**Category:** Legal e-Discovery  
**Agent ID:** `7fc9d45f-c7e7-5523-928b-4fd1f8486389`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data needed for United States Legal e-Discovery (PDFs, CSVs, ledger exports, JSON). Confirm the legal entity, identifiers (tax/registration numbers) and the filing period in scope, and confirm which of the following outputs are required this cycle: Build Concordance/Relativity Load File (DAT + OPT); Build Custodian ESI Source Map; Build EDRM XML Load File (Interchange Package); Build FRCP 26(f) ESI Protocol; Build Legal Hold Compliance Report; Build Legal E-Billing File (LEDES 1998B); Build Legal Hold Notice Schema; Build Cross-Border Privacy Review Log; Build Privilege Log; Build Production QC Report; Build Production Transmittal Letter; Build Redaction Instruction Set; Build TAR Validation Report; Detect PII / PHI in a Document Corpus; Generate Bates Number Plan; Generate Litigation Hold Notice; Generate Document Review Coding Protocol.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Concordance/Relativity Load File (DAT + OPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `97de9710-7f45-4641-8ce6-59ebc29ab7ec`

Convert a processed document set into Concordance DAT (delimited metadata) + Opticon OPT (image cross-reference) load files — default delimiters (¶/þ/®), Bates and family fields, DocBreak page boundaries, native/text paths, date-format rules, and a worked example for review-platform import

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Custodian ESI Source Map

**Type:** Skill  
**Region:** us  
**Skill ID:** `5a5aeb28-4fa7-4fa6-9946-ae60ce65c2d8`

Convert custodian-interview responses into a structured ESI source inventory (custodian × data-source × data-type × volume × retention × accessibility × priority) for the FRCP 26(f) meet-and-confer, collection scoping, and preservation certification — including not-reasonably-accessible flags and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build EDRM XML Load File (Interchange Package)

**Type:** Skill  
**Region:** us  
**Skill ID:** `eff1a3ed-5c6d-417d-90bc-4a9fef620411`

Convert a processed ESI document set into an EDRM XML v1.2 interchange package — Document/Tag/File/Relationship structure, native/text/image references with hashes, family and duplicate relationships, DocID join-key integrity, and a worked example for ingestion into Relativity/Nuix/Everlaw/Reveal

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build FRCP 26(f) ESI Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `f15b1d78-dbd6-440a-b64b-7cf61b394565`

Convert a case data-source inventory and agreed parameters into an FRCP Rule 26(f) ESI protocol — scope, preservation, sources/custodians (incl. not-reasonably-accessible), search methodology and validation (terms/TAR), de-duplication, form of production with metadata field list, FRE 502(d) clawback and privilege-log format, phasing, cost, and dispute resolution, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Legal Hold Compliance Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `362d21f3-199e-44d7-99ca-33b4f0c150ed`

Convert legal-hold system data into a custodian compliance and escalation report — acknowledgment aging, overdue and escalation queues, system-hold-vs-acknowledgment tracking, departed-employee at-risk flags, and a timestamped audit trail supporting an FRCP 37(e) reasonable-steps showing, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Legal E-Billing File (LEDES 1998B)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b02b9765-54af-40f9-b087-9e3778f0751d`

Convert law-firm time & expense records into a LEDES 1998B pipe-delimited e-billing file — the 24-field layout, UTBMS task/activity/expense codes, fee vs expense vs adjustment lines, line-total and invoice-total reconciliation, and a worked example for corporate e-billing intake (TyMetrix/Legal Tracker)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build Legal Hold Notice Schema

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e52d1d1-639f-4af7-8515-4083020d4203`

Convert a custodian list and matter data into a structured litigation-hold record (Microsoft Purview eDiscovery hold JSON or EDRM custodian XML) with delivery-confirmation and acknowledgment audit trail for ingestion by hold-management platforms; the platform-interchange variant of the court-defensible prose notice (see generate-legal-hold-notice). Medium confidence.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build Cross-Border Privacy Review Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `7cc6a956-f986-4b7c-b992-ed659f102168`

Convert document-review results and production specs into a cross-border privacy review log (CSV/JSON) recording per-document personal-data categories, data-subject jurisdiction, legal basis, minimization applied, and transfer mechanism, flagging documents needing minimization or transfer-mechanism justification before production to a foreign party under GDPR Art. 5(1)(c), CCPA, and HIPAA minimum-necessary. Medium confidence.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build Privilege Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `1f6b2a90-3c29-4f78-8f7e-a2c5c0002a53`

Convert withheld/redacted document metadata into an FRCP 26(b)(5)-compliant privilege log — document-by-document vs metadata vs categorical formats, AC/WP/CI/JDA basis coding, fact vs opinion work product, attorney identification, redacted vs withheld handling, and FRE 502 waiver safeguards, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build Production QC Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `00ac59d5-c8bb-461c-88d8-10949447e831`

Convert a production volume + load files into a pre-delivery QC report — Bates continuity, three-way count reconciliation, load-file field/OPT-DAT validation, redaction completeness (image + scrubbed text), native-file hash integrity, privilege-log cross-reference, and confidentiality-designation completeness, with blocking pass/fail rules and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Build Production Transmittal Letter

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b36a60d-9ef2-443e-ab66-c5b55941558c`

Convert production-volume metadata into an FRCP 34(b)(2)(E)-compliant production transmittal letter + optional inventory — Bates range tied to responsive RFPs, form of production, custodians/date range, confidentiality designations, redaction/privilege exceptions, FRE 502(d) clawback reservation, delivery terms, and count reconciliation, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Build Redaction Instruction Set

**Type:** Skill  
**Region:** us  
**Skill ID:** `c7f27868-34ea-40ce-b73c-d27a7e5eb9e1`

Convert PII/PHI detection results plus court redaction rules into a per-document redaction instruction set — text-pattern or coordinate targeting, FRCP 5.2 partial forms (last-4/year/initials), burn-in and text/metadata scrubbing, family/near-dup propagation, and a worked example importable into Relativity Redact/Nuix/Everlaw/DISCO

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Build TAR Validation Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `803d28ee-a903-48c7-8d6e-436e7ba3e2af`

Convert Technology-Assisted Review (predictive-coding) metrics into a defensibility validation report — methodology narrative, prevalence/richness, training and cutoff, recall with confidence interval, precision, elusion testing on the null set, and a defensibility statement scoped to the ESI protocol, per Da Silva Moore / Rio Tinto and Sedona guidance, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Detect PII / PHI in a Document Corpus

**Type:** Skill  
**Region:** us  
**Skill ID:** `72145b80-19ec-453b-ae24-b5e1c581e7cc`

Convert document text into a structured PII/PHI entity-detection report — SSNs, financial accounts, DOB, medical-record numbers, biometrics, and contact data per HIPAA Safe Harbor (18 identifiers), NIST SP 800-122, CCPA, and FRCP 5.2 — with hashed values, offsets, jurisdiction flags, and redaction priority for downstream redaction

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 16: Generate Bates Number Plan

**Type:** Skill  
**Region:** us  
**Skill ID:** `bcd80beb-b0a7-463e-b438-bb3f6e804e24`

Convert a document set, prefix requirements, and confidentiality designations into a Bates numbering plan and per-document assignment manifest — fixed-width padding, sequential no-gap/no-reuse numbering, family contiguity, confidentiality endorsement, native slip-sheets, and load-file reconciliation, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 17: Generate Litigation Hold Notice

**Type:** Skill  
**Region:** us  
**Skill ID:** `69bfbbe5-7b30-4849-bd3d-1f21401a89a8`

Convert matter trigger facts and a custodian roster into a court-defensible litigation hold notice — scope (data types, date range, topics), affirmative preservation duties, modern/BYOD sources, central IT/system holds, acknowledgment tracking and reminders, meeting the FRCP 37(e) spoliation-avoidance standard

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 18: Generate Document Review Coding Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `75afe2fb-c8e9-438a-aaf5-3bcd66c5deea`

Convert case facts and requests for production into a structured review coding protocol — responsiveness decision tree, issue-code taxonomy, hot-document criteria, privilege-escalation rules, confidentiality/PII tags, and QC sampling methodology — importable into Relativity/Everlaw/Nuix, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 19: Validate & reconcile

**Type:** Custom

Run each generated output through its skill's own validation checklist. Reconcile shared figures and identifiers across the outputs (e.g. totals, tax IDs, period) so the Legal e-Discovery submissions are mutually consistent. Recompute — do not trust printed totals. Flag anything ambiguous to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 20: Package & submit

**Type:** Custom

Assemble the validated Legal e-Discovery output(s) for United States. State the submission channel and statutory deadline for each, list any pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
