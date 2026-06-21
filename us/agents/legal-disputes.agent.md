# Agent: United States Legal Disputes Agent

End-to-end Legal Disputes workflow for United States. Intakes source data, runs each of the 7 Legal Disputes skills in order, then validates, reconciles and packages the outputs for submission. Wraps: Build an Early Data Assessment (EDA) Report; Build a Witness Interview Memo (Upjohn); Build an Investigation Chronology / Timeline; Build an Internal Investigation Plan & Scoping Memo; Build a Regulatory RFI / Request Response Tracker; Build an HSR Second Request Compliance Tracker; Build a Subpoena / Third-Party Request Response Index.

**Region:** United States  
**Category:** Legal Disputes  
**Agent ID:** `1ca76076-d80c-549f-81ae-ce1e47e4bbdf`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data needed for United States Legal Disputes (PDFs, CSVs, ledger exports, JSON). Confirm the legal entity, identifiers (tax/registration numbers) and the filing period in scope, and confirm which of the following outputs are required this cycle: Build an Early Data Assessment (EDA) Report; Build a Witness Interview Memo (Upjohn); Build an Investigation Chronology / Timeline; Build an Internal Investigation Plan & Scoping Memo; Build a Regulatory RFI / Request Response Tracker; Build an HSR Second Request Compliance Tracker; Build a Subpoena / Third-Party Request Response Index.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an Early Data Assessment (EDA) Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `6ede66de-0135-4669-bb4b-b787eba948f7`

Convert collection statistics into an Early Data Assessment report — volume by custodian/source/date-range/file-type, de-dup/NIST/keyword cull funnel, projected review population and cost model, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Witness Interview Memo (Upjohn)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e1274b7-9977-4d8a-ac47-6c12246425ab`

Convert interview notes into a privileged witness interview memo — Upjohn warning record, topics, factual summary, credibility notes, follow-ups and privilege designation, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an Investigation Chronology / Timeline

**Type:** Skill  
**Region:** us  
**Skill ID:** `1a0c3753-1c99-4cd3-93cc-27a90835ca82`

Convert reviewed facts and documents into a sourced investigation chronology — date, event, actors, Bates/source citation, issue tag, hot-doc and conflict flags, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an Internal Investigation Plan & Scoping Memo

**Type:** Skill  
**Region:** us  
**Skill ID:** `84a4b189-82bc-47b2-be15-cb346b793476`

Convert allegation facts into a privileged internal investigation plan and scoping memo — issues, scope, custodians/data sources, interview list, Upjohn/privilege protocol, workstreams and timeline, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Regulatory RFI / Request Response Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `edd9687f-e8b3-4aea-ab20-77ecebb04dd6`

Convert a regulator's information requests into a response tracker — request item, owner, due date, status, responsive documents, objections and production reference, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build an HSR Second Request Compliance Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `e4511fc7-d2a4-4304-8e3f-200cc2f2feee`

Convert an HSR Second Request into a compliance plan/tracker — specifications mapped to custodians/data sources/search terms, privilege workflow, rolling productions, substantial-compliance certification checklist, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Subpoena / Third-Party Request Response Index

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b3edcb7-1e24-4a8a-9de3-086c1f1ec1df`

Convert a subpoena's document categories into a response index — category, scope/objection, search performed, responsive set, privilege withholds and production reference, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & reconcile

**Type:** Custom

Run each generated output through its skill's own validation checklist. Reconcile shared figures and identifiers across the outputs (e.g. totals, tax IDs, period) so the Legal Disputes submissions are mutually consistent. Recompute — do not trust printed totals. Flag anything ambiguous to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Package & submit

**Type:** Custom

Assemble the validated Legal Disputes output(s) for United States. State the submission channel and statutory deadline for each, list any pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
