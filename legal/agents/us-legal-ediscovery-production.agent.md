# Agent: United States Legal E-Discovery — Production & Delivery Agent

Complex, multi-step Legal E-Discovery — Production & Delivery process for United States: the production phase — Bates numbering, TAR validation, production QC, the transmittal letter, the EDRM / Concordance-Relativity load files and the FRCP 34 request-by-request production log. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal E-Discovery — Production & Delivery  
**Skill steps:** 7  
**Agent ID:** `b7dfdad3-2d49-559b-8823-1107693a00ac`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal E-Discovery — Production & Delivery cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate Bates Number Plan; Build TAR Validation Report; Build Production QC Report; Build Production Transmittal Letter; Build EDRM XML Load File (Interchange Package); Build Concordance/Relativity Load File (DAT + OPT); Build an RFP Response & Production Log (FRCP 34).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate Bates Number Plan

**Type:** Skill  
**Region:** us  
**Skill ID:** `bcd80beb-b0a7-463e-b438-bb3f6e804e24`

Convert a document set, prefix requirements, and confidentiality designations into a Bates numbering plan and per-document assignment manifest — fixed-width padding, sequential no-gap/no-reuse numbering, family contiguity, confidentiality endorsement, native slip-sheets, and load-file reconciliation, with a worked example


[View skill details →](/ai-artifacts/legal/skills/generate-bates-number-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build TAR Validation Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `803d28ee-a903-48c7-8d6e-436e7ba3e2af`

Convert Technology-Assisted Review (predictive-coding) metrics into a defensibility validation report — methodology narrative, prevalence/richness, training and cutoff, recall with confidence interval, precision, elusion testing on the null set, and a defensibility statement scoped to the ESI protocol, per Da Silva Moore / Rio Tinto and Sedona guidance, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-tar-validation-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Production QC Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `00ac59d5-c8bb-461c-88d8-10949447e831`

Convert a production volume + load files into a pre-delivery QC report — Bates continuity, three-way count reconciliation, load-file field/OPT-DAT validation, redaction completeness (image + scrubbed text), native-file hash integrity, privilege-log cross-reference, and confidentiality-designation completeness, with blocking pass/fail rules and a worked example


[View skill details →](/ai-artifacts/legal/skills/build-production-qc-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Production Transmittal Letter

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b36a60d-9ef2-443e-ab66-c5b55941558c`

Convert production-volume metadata into an FRCP 34(b)(2)(E)-compliant production transmittal letter + optional inventory — Bates range tied to responsive RFPs, form of production, custodians/date range, confidentiality designations, redaction/privilege exceptions, FRE 502(d) clawback reservation, delivery terms, and count reconciliation, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-production-transmittal-letter.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build EDRM XML Load File (Interchange Package)

**Type:** Skill  
**Region:** us  
**Skill ID:** `eff1a3ed-5c6d-417d-90bc-4a9fef620411`

Convert a processed ESI document set into an EDRM XML v1.2 interchange package — Document/Tag/File/Relationship structure, native/text/image references with hashes, family and duplicate relationships, DocID join-key integrity, and a worked example for ingestion into Relativity/Nuix/Everlaw/Reveal


[View skill details →](/ai-artifacts/legal/skills/build-edrm-xml-package.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Concordance/Relativity Load File (DAT + OPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `97de9710-7f45-4641-8ce6-59ebc29ab7ec`

Convert a processed document set into Concordance DAT (delimited metadata) + Opticon OPT (image cross-reference) load files — default delimiters (¶/þ/®), Bates and family fields, DocBreak page boundaries, native/text paths, date-format rules, and a worked example for review-platform import


[View skill details →](/ai-artifacts/legal/skills/build-concordance-dat-load-file.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build an RFP Response & Production Log (FRCP 34)

**Type:** Skill  
**Region:** us  
**Skill ID:** `96c84c5e-e44a-430a-86f4-30c0ffb75f8a`

Convert served document requests, responses/objections and production volumes into a request-by-request FRCP 34 response and production log — positions, objections, produced Bates ranges with recomputed counts, coverage flags and completion status, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-rfp-response-production-log.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal E-Discovery — Production & Delivery filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
