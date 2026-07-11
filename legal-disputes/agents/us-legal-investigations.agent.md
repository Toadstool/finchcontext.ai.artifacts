# Agent: United States Internal Investigations & Regulatory Response Agent

Complex, multi-step Internal Investigations & Regulatory Response process for United States: the investigation workflow — scoping memo, chronology, Upjohn interview memos, and second-request / subpoena response tracking. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Internal Investigations & Regulatory Response  
**Skill steps:** 5  
**Agent ID:** `70302475-7b2a-54a4-b786-11b3e73741f4`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Internal Investigations & Regulatory Response cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an Internal Investigation Plan & Scoping Memo; Build an Investigation Chronology / Timeline; Build a Witness Interview Memo (Upjohn); Build an HSR Second Request Compliance Tracker; Build a Subpoena / Third-Party Request Response Index.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an Internal Investigation Plan & Scoping Memo

**Type:** Skill  
**Region:** us  
**Skill ID:** `84a4b189-82bc-47b2-be15-cb346b793476`

Convert allegation facts into a privileged internal investigation plan and scoping memo — issues, scope, custodians/data sources, interview list, Upjohn/privilege protocol, workstreams and timeline, and a worked example


[View skill details →](/ai-artifacts/legal-disputes/skills/build-investigation-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build an Investigation Chronology / Timeline

**Type:** Skill  
**Region:** us  
**Skill ID:** `1a0c3753-1c99-4cd3-93cc-27a90835ca82`

Convert reviewed facts and documents into a sourced investigation chronology — date, event, actors, Bates/source citation, issue tag, hot-doc and conflict flags, and a worked example


[View skill details →](/ai-artifacts/legal-disputes/skills/build-investigation-chronology.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Witness Interview Memo (Upjohn)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e1274b7-9977-4d8a-ac47-6c12246425ab`

Convert interview notes into a privileged witness interview memo — Upjohn warning record, topics, factual summary, credibility notes, follow-ups and privilege designation, and a worked example


[View skill details →](/ai-artifacts/legal-disputes/skills/build-interview-memo.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an HSR Second Request Compliance Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `e4511fc7-d2a4-4304-8e3f-200cc2f2feee`

Convert an HSR Second Request into a compliance plan/tracker — specifications mapped to custodians/data sources/search terms, privilege workflow, rolling productions, substantial-compliance certification checklist, and a worked example


[View skill details →](/ai-artifacts/legal-disputes/skills/build-second-request-compliance-tracker.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Subpoena / Third-Party Request Response Index

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b3edcb7-1e24-4a8a-9de3-086c1f1ec1df`

Convert a subpoena's document categories into a response index — category, scope/objection, search performed, responsive set, privilege withholds and production reference, and a worked example


[View skill details →](/ai-artifacts/legal-disputes/skills/build-subpoena-response-index.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Internal Investigations & Regulatory Response filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
