# Agent: United States Legal Document Review & Privilege Agent

Complex, multi-step Legal Document Review & Privilege process for United States: the review phase — the search-term hit report that defines the review population, coding protocol, PII/PHI and cross-border privacy screening, redaction instructions and the privilege log. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal Document Review & Privilege  
**Skill steps:** 6  
**Agent ID:** `ca665604-2ba2-5c7a-98ee-2027f8219307`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal Document Review & Privilege cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Search Term Hit Report (STR); Generate Document Review Coding Protocol; Detect PII / PHI in a Document Corpus; Build Cross-Border Privacy Review Log; Build Redaction Instruction Set; Build Privilege Log.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Search Term Hit Report (STR)

**Type:** Skill  
**Region:** us  
**Skill ID:** `1f278961-48bc-4737-b9e8-f25bfa52e1b7`

Convert a review platform's per-term search results into a negotiation-ready Search Term Hit Report — hits, unique hits, family-inclusive counts, over-broad flags with factual narrowing notes, consistency invariants and the resulting review population, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-search-term-hit-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Generate Document Review Coding Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `75afe2fb-c8e9-438a-aaf5-3bcd66c5deea`

Convert case facts and requests for production into a structured review coding protocol — responsiveness decision tree, issue-code taxonomy, hot-document criteria, privilege-escalation rules, confidentiality/PII tags, and QC sampling methodology — importable into Relativity/Everlaw/Nuix, with a worked example


[View skill details →](/ai-artifacts/legal/skills/generate-review-coding-protocol.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Detect PII / PHI in a Document Corpus

**Type:** Skill  
**Region:** us  
**Skill ID:** `72145b80-19ec-453b-ae24-b5e1c581e7cc`

Convert document text into a structured PII/PHI entity-detection report — SSNs, financial accounts, DOB, medical-record numbers, biometrics, and contact data per HIPAA Safe Harbor (18 identifiers), NIST SP 800-122, CCPA, and FRCP 5.2 — with hashed values, offsets, jurisdiction flags, and redaction priority for downstream redaction


[View skill details →](/ai-artifacts/legal/skills/detect-pii-phi-in-document.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Cross-Border Privacy Review Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `7cc6a956-f986-4b7c-b992-ed659f102168`

Convert document-review results and production specs into a cross-border privacy review log (CSV/JSON) recording per-document personal-data categories, data-subject jurisdiction, legal basis, minimization applied, and transfer mechanism, flagging documents needing minimization or transfer-mechanism justification before production to a foreign party under GDPR Art. 5(1)(c), CCPA, and HIPAA minimum-necessary. Medium confidence.


[View skill details →](/ai-artifacts/legal/skills/build-privacy-review-log.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Redaction Instruction Set

**Type:** Skill  
**Region:** us  
**Skill ID:** `c7f27868-34ea-40ce-b73c-d27a7e5eb9e1`

Convert PII/PHI detection results plus court redaction rules into a per-document redaction instruction set — text-pattern or coordinate targeting, FRCP 5.2 partial forms (last-4/year/initials), burn-in and text/metadata scrubbing, family/near-dup propagation, and a worked example importable into Relativity Redact/Nuix/Everlaw/DISCO


[View skill details →](/ai-artifacts/legal/skills/build-redaction-instruction-set.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Privilege Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `1f6b2a90-3c29-4f78-8f7e-a2c5c0002a53`

Convert withheld/redacted document metadata into an FRCP 26(b)(5)-compliant privilege log — document-by-document vs metadata vs categorical formats, AC/WP/CI/JDA basis coding, fact vs opinion work product, attorney identification, redacted vs withheld handling, and FRE 502 waiver safeguards, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-privilege-log.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal Document Review & Privilege filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
