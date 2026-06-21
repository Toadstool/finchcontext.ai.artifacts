# Agent: United States Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for United States: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 41 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 41  
**Agent ID:** `fa1a16fd-95ea-5c9b-9c7a-c6e32c53a5ea`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a US State-Privacy Consumer-Rights Request Log; Build the FATCA Form 8966 XML; File Beneficial Ownership Information Report (BOIR); Build FBAR Batch E-File (FinCEN 114 XML); FOIA Request Guide; Build a Legal Spend Analytics Summary; Build a Phased Matter Budget (UTBMS); Build an Outside-Counsel-Guidelines Billing Exception Report; Build a Contract Abstract (Metadata Summary); Build a Playbook-Based Contract Review Issues List; Build M&A Disclosure Schedules; Build an M&A Due Diligence Index & Red-Flag List; Build a Contract Obligation & Milestone Register; Build an Early Data Assessment (EDA) Report; Build a Witness Interview Memo (Upjohn); Build an Investigation Chronology / Timeline; Build an Internal Investigation Plan & Scoping Memo; Build a Regulatory RFI / Request Response Tracker; Build an HSR Second Request Compliance Tracker; Build a Subpoena / Third-Party Request Response Index; Build Concordance/Relativity Load File (DAT + OPT); Build Custodian ESI Source Map; Build EDRM XML Load File (Interchange Package); Build FRCP 26(f) ESI Protocol; Build Legal Hold Compliance Report; Build Legal E-Billing File (LEDES 1998B); Build Legal Hold Notice Schema; Build Cross-Border Privacy Review Log; Build Privilege Log; Build Production QC Report; Build Production Transmittal Letter; Build Redaction Instruction Set; Build TAR Validation Report; Detect PII / PHI in a Document Corpus; Generate Bates Number Plan; Generate Litigation Hold Notice; Generate Document Review Coding Protocol; Build a Matter Intake & Conflicts-Triage Record; Build a Matter Status / Reporting Dataset; Build an FFIEC Call Report (XBRL); Screen Against OFAC SDN / Consolidated Sanctions List.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a US State-Privacy Consumer-Rights Request Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `8ca37221-1b40-43cb-8c4a-89db82ff606c`

Convert consumer privacy requests into a multi-state rights-request log — request type (access/delete/correct/opt-out/appeal), governing statute and deadline, verification, exemptions and response, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the FATCA Form 8966 XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `16b6872f-90df-4e7a-a711-52d9cb90fa67`

Convert account-holder data into the FATCA Report (Form 8966) XML for IDES — MessageSpec, ReportingFI GIIN, AccountReport with US TIN and balance, pooled and nil reports, and DocSpec DocRefId/CorrDocRefId corrections

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: File Beneficial Ownership Information Report (BOIR)

**Type:** Skill  
**Region:** us  
**Skill ID:** `81402784-e1a8-409b-a897-edefa5aa00b9`

Convert beneficial-ownership data into a FinCEN Beneficial Ownership Information Report filed through the BOI E-Filing System. LOW confidence: the March 2025 interim final rule exempts US-formed entities, leaving only foreign reporting companies obligated, and the rule remains subject to litigation — verify current status before any filing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build FBAR Batch E-File (FinCEN 114 XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `c9d2c460-1ed1-4a79-961b-439bc4a8bc92`

Convert foreign financial account data into a FinCEN Report 114 (FBAR) batch XML for the BSA E-Filing System — the $10,000 aggregate threshold, filer identity, financial-interest vs signature-authority accounts, max-value USD conversion, amended/late handling, deadlines (Apr 15 / auto Oct 15), and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: FOIA Request Guide

**Type:** Skill  
**Region:** us  
**Skill ID:** `de157ca7-1e77-42c1-a887-fa68d4b60b4d`

Filing and managing federal FOIA requests — agency identification, request drafting, fee waivers, exemptions, appeals, and litigation under 5 U.S.C. § 552

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Legal Spend Analytics Summary

**Type:** Skill  
**Region:** us  
**Skill ID:** `c8419860-65cc-49ae-8f1e-9662bfbebd3b`

Convert e-billing data into a legal spend analytics summary — spend by matter/firm/practice/timekeeper, blended rates, AFA-vs-hourly mix and budget variance, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Phased Matter Budget (UTBMS)

**Type:** Skill  
**Region:** us  
**Skill ID:** `95efe3e4-b708-4287-845c-5d1b275df06a`

Convert a matter plan into a phased budget on the ABA/UTBMS code set — budgeted fees/hours by phase, actuals-to-date, estimate-at-completion and variance flags, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build an Outside-Counsel-Guidelines Billing Exception Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `658ed181-dad7-4eaf-b3a7-d51f21e8447f`

Convert a LEDES invoice and OCG ruleset into a billing exception report — block-billing, rate-cap and timekeeper violations, no-charge tasks and UTBMS misuse, with a proposed adjustment per line, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build a Contract Abstract (Metadata Summary)

**Type:** Skill  
**Region:** us  
**Skill ID:** `0009b44d-131a-492d-b67b-f1a1151536b3`

Convert a contract into a structured metadata abstract — parties, term/renewal/notice, value, and key clauses (assignment, change of control, indemnity, limitation of liability, IP, governing law) with clause references, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build a Playbook-Based Contract Review Issues List

**Type:** Skill  
**Region:** us  
**Skill ID:** `7cf1c389-598e-4ab1-8360-7dea7ea286be`

Convert a contract and a review playbook into a clause-by-clause issues list — deviation from standard, risk rating, preferred/fallback position and a redline-ready note per issue, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Build M&A Disclosure Schedules

**Type:** Skill  
**Region:** us  
**Skill ID:** `8d1ac891-462e-48c7-ada0-da7aa5ad9afc`

Convert diligence findings into disclosure schedules keyed to the reps & warranties — schedule per rep, exceptions with supporting-document references, explicit None entries and cross-references, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Build an M&A Due Diligence Index & Red-Flag List

**Type:** Skill  
**Region:** us  
**Skill ID:** `73bcb149-6882-4c4a-9cc1-bb56b5f48e56`

Convert a data room into a due-diligence index and red-flag issues list — documents by workstream (corporate, commercial, IP, employment, data/privacy, litigation), severity, impact and follow-ups, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Build a Contract Obligation & Milestone Register

**Type:** Skill  
**Region:** us  
**Skill ID:** `5629158c-8910-443b-abb6-61e2f73db046`

Convert executed contracts into an obligations register — obligation, obligated party, clause reference, trigger/due date, deliverable, penalty/SLA and status, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Build an Early Data Assessment (EDA) Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `6ede66de-0135-4669-bb4b-b787eba948f7`

Convert collection statistics into an Early Data Assessment report — volume by custodian/source/date-range/file-type, de-dup/NIST/keyword cull funnel, projected review population and cost model, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 16: Build a Witness Interview Memo (Upjohn)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e1274b7-9977-4d8a-ac47-6c12246425ab`

Convert interview notes into a privileged witness interview memo — Upjohn warning record, topics, factual summary, credibility notes, follow-ups and privilege designation, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 17: Build an Investigation Chronology / Timeline

**Type:** Skill  
**Region:** us  
**Skill ID:** `1a0c3753-1c99-4cd3-93cc-27a90835ca82`

Convert reviewed facts and documents into a sourced investigation chronology — date, event, actors, Bates/source citation, issue tag, hot-doc and conflict flags, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 18: Build an Internal Investigation Plan & Scoping Memo

**Type:** Skill  
**Region:** us  
**Skill ID:** `84a4b189-82bc-47b2-be15-cb346b793476`

Convert allegation facts into a privileged internal investigation plan and scoping memo — issues, scope, custodians/data sources, interview list, Upjohn/privilege protocol, workstreams and timeline, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 19: Build a Regulatory RFI / Request Response Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `edd9687f-e8b3-4aea-ab20-77ecebb04dd6`

Convert a regulator's information requests into a response tracker — request item, owner, due date, status, responsive documents, objections and production reference, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 20: Build an HSR Second Request Compliance Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `e4511fc7-d2a4-4304-8e3f-200cc2f2feee`

Convert an HSR Second Request into a compliance plan/tracker — specifications mapped to custodians/data sources/search terms, privilege workflow, rolling productions, substantial-compliance certification checklist, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 21: Build a Subpoena / Third-Party Request Response Index

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b3edcb7-1e24-4a8a-9de3-086c1f1ec1df`

Convert a subpoena's document categories into a response index — category, scope/objection, search performed, responsive set, privilege withholds and production reference, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 22: Build Concordance/Relativity Load File (DAT + OPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `97de9710-7f45-4641-8ce6-59ebc29ab7ec`

Convert a processed document set into Concordance DAT (delimited metadata) + Opticon OPT (image cross-reference) load files — default delimiters (¶/þ/®), Bates and family fields, DocBreak page boundaries, native/text paths, date-format rules, and a worked example for review-platform import

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 23: Build Custodian ESI Source Map

**Type:** Skill  
**Region:** us  
**Skill ID:** `5a5aeb28-4fa7-4fa6-9946-ae60ce65c2d8`

Convert custodian-interview responses into a structured ESI source inventory (custodian × data-source × data-type × volume × retention × accessibility × priority) for the FRCP 26(f) meet-and-confer, collection scoping, and preservation certification — including not-reasonably-accessible flags and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 24: Build EDRM XML Load File (Interchange Package)

**Type:** Skill  
**Region:** us  
**Skill ID:** `eff1a3ed-5c6d-417d-90bc-4a9fef620411`

Convert a processed ESI document set into an EDRM XML v1.2 interchange package — Document/Tag/File/Relationship structure, native/text/image references with hashes, family and duplicate relationships, DocID join-key integrity, and a worked example for ingestion into Relativity/Nuix/Everlaw/Reveal

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 25: Build FRCP 26(f) ESI Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `f15b1d78-dbd6-440a-b64b-7cf61b394565`

Convert a case data-source inventory and agreed parameters into an FRCP Rule 26(f) ESI protocol — scope, preservation, sources/custodians (incl. not-reasonably-accessible), search methodology and validation (terms/TAR), de-duplication, form of production with metadata field list, FRE 502(d) clawback and privilege-log format, phasing, cost, and dispute resolution, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 26: Build Legal Hold Compliance Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `362d21f3-199e-44d7-99ca-33b4f0c150ed`

Convert legal-hold system data into a custodian compliance and escalation report — acknowledgment aging, overdue and escalation queues, system-hold-vs-acknowledgment tracking, departed-employee at-risk flags, and a timestamped audit trail supporting an FRCP 37(e) reasonable-steps showing, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 27: Build Legal E-Billing File (LEDES 1998B)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b02b9765-54af-40f9-b087-9e3778f0751d`

Convert law-firm time & expense records into a LEDES 1998B pipe-delimited e-billing file — the 24-field layout, UTBMS task/activity/expense codes, fee vs expense vs adjustment lines, line-total and invoice-total reconciliation, and a worked example for corporate e-billing intake (TyMetrix/Legal Tracker)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 28: Build Legal Hold Notice Schema

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e52d1d1-639f-4af7-8515-4083020d4203`

Convert a custodian list and matter data into a structured litigation-hold record (Microsoft Purview eDiscovery hold JSON or EDRM custodian XML) with delivery-confirmation and acknowledgment audit trail for ingestion by hold-management platforms; the platform-interchange variant of the court-defensible prose notice (see generate-legal-hold-notice). Medium confidence.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 29: Build Cross-Border Privacy Review Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `7cc6a956-f986-4b7c-b992-ed659f102168`

Convert document-review results and production specs into a cross-border privacy review log (CSV/JSON) recording per-document personal-data categories, data-subject jurisdiction, legal basis, minimization applied, and transfer mechanism, flagging documents needing minimization or transfer-mechanism justification before production to a foreign party under GDPR Art. 5(1)(c), CCPA, and HIPAA minimum-necessary. Medium confidence.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 30: Build Privilege Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `1f6b2a90-3c29-4f78-8f7e-a2c5c0002a53`

Convert withheld/redacted document metadata into an FRCP 26(b)(5)-compliant privilege log — document-by-document vs metadata vs categorical formats, AC/WP/CI/JDA basis coding, fact vs opinion work product, attorney identification, redacted vs withheld handling, and FRE 502 waiver safeguards, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 31: Build Production QC Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `00ac59d5-c8bb-461c-88d8-10949447e831`

Convert a production volume + load files into a pre-delivery QC report — Bates continuity, three-way count reconciliation, load-file field/OPT-DAT validation, redaction completeness (image + scrubbed text), native-file hash integrity, privilege-log cross-reference, and confidentiality-designation completeness, with blocking pass/fail rules and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 32: Build Production Transmittal Letter

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b36a60d-9ef2-443e-ab66-c5b55941558c`

Convert production-volume metadata into an FRCP 34(b)(2)(E)-compliant production transmittal letter + optional inventory — Bates range tied to responsive RFPs, form of production, custodians/date range, confidentiality designations, redaction/privilege exceptions, FRE 502(d) clawback reservation, delivery terms, and count reconciliation, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 33: Build Redaction Instruction Set

**Type:** Skill  
**Region:** us  
**Skill ID:** `c7f27868-34ea-40ce-b73c-d27a7e5eb9e1`

Convert PII/PHI detection results plus court redaction rules into a per-document redaction instruction set — text-pattern or coordinate targeting, FRCP 5.2 partial forms (last-4/year/initials), burn-in and text/metadata scrubbing, family/near-dup propagation, and a worked example importable into Relativity Redact/Nuix/Everlaw/DISCO

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 34: Build TAR Validation Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `803d28ee-a903-48c7-8d6e-436e7ba3e2af`

Convert Technology-Assisted Review (predictive-coding) metrics into a defensibility validation report — methodology narrative, prevalence/richness, training and cutoff, recall with confidence interval, precision, elusion testing on the null set, and a defensibility statement scoped to the ESI protocol, per Da Silva Moore / Rio Tinto and Sedona guidance, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 35: Detect PII / PHI in a Document Corpus

**Type:** Skill  
**Region:** us  
**Skill ID:** `72145b80-19ec-453b-ae24-b5e1c581e7cc`

Convert document text into a structured PII/PHI entity-detection report — SSNs, financial accounts, DOB, medical-record numbers, biometrics, and contact data per HIPAA Safe Harbor (18 identifiers), NIST SP 800-122, CCPA, and FRCP 5.2 — with hashed values, offsets, jurisdiction flags, and redaction priority for downstream redaction

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 36: Generate Bates Number Plan

**Type:** Skill  
**Region:** us  
**Skill ID:** `bcd80beb-b0a7-463e-b438-bb3f6e804e24`

Convert a document set, prefix requirements, and confidentiality designations into a Bates numbering plan and per-document assignment manifest — fixed-width padding, sequential no-gap/no-reuse numbering, family contiguity, confidentiality endorsement, native slip-sheets, and load-file reconciliation, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 37: Generate Litigation Hold Notice

**Type:** Skill  
**Region:** us  
**Skill ID:** `69bfbbe5-7b30-4849-bd3d-1f21401a89a8`

Convert matter trigger facts and a custodian roster into a court-defensible litigation hold notice — scope (data types, date range, topics), affirmative preservation duties, modern/BYOD sources, central IT/system holds, acknowledgment tracking and reminders, meeting the FRCP 37(e) spoliation-avoidance standard

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 38: Generate Document Review Coding Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `75afe2fb-c8e9-438a-aaf5-3bcd66c5deea`

Convert case facts and requests for production into a structured review coding protocol — responsiveness decision tree, issue-code taxonomy, hot-document criteria, privilege-escalation rules, confidentiality/PII tags, and QC sampling methodology — importable into Relativity/Everlaw/Nuix, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 39: Build a Matter Intake & Conflicts-Triage Record

**Type:** Skill  
**Region:** us  
**Skill ID:** `c2f24e68-193b-4f8f-b6e9-99ad6b843a49`

Convert an intake request into a structured matter record — matter metadata, requested scope, risk/value flags, conflicts-check party list and routing/approval, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 40: Build a Matter Status / Reporting Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `daf1b959-c319-4107-bd07-efcd1845c3c5`

Convert matter records into a status reporting dataset — status, phase, budget vs actual, next key dates and risk per matter, feeding a legal-ops dashboard, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 41: Build an FFIEC Call Report (XBRL)

**Type:** Skill  
**Region:** us  
**Skill ID:** `65faa982-c3c2-4734-9783-e3bfa3bf6c62`

Convert a US bank's balance-sheet and income figures into the FFIEC 031/041/051 Call Report XBRL for the CDR — MDRM data points (RCFD/RCON/RIAD), Schedules RC/RI/RC-R, balance-sheet and ratio reconciliation, edits, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 42: Screen Against OFAC SDN / Consolidated Sanctions List

**Type:** Skill  
**Region:** us  
**Skill ID:** `4196b400-66bc-4509-b110-d7c78c554255`

Screen a party list against the OFAC SDN and Consolidated Sanctions lists — ingest the official OFAC XML/CSV/SDN-Advanced files, normalize and fuzzy-match names against primary names and aliases (AKA/FKA), disambiguate with DOB/nationality/ID/vessel-IMO, apply the 50% Rule, and emit scored potential matches with block/reject/clear decisions and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 43: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 44: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
