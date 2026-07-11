# Agent: United States Legal E-Discovery — Preservation & Collection Agent

Complex, multi-step Legal E-Discovery — Preservation & Collection process for United States: the duty-to-preserve phase — issue and track the litigation hold, map custodian ESI sources, set the FRCP 26(f) protocol, run early data assessment and close collection with a hash-verified chain-of-custody manifest. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal E-Discovery — Preservation & Collection  
**Skill steps:** 7  
**Agent ID:** `9b31badf-4354-5195-9e6f-8d9649c1e3b1`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal E-Discovery — Preservation & Collection cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate Litigation Hold Notice; Build Legal Hold Notice Schema; Build Legal Hold Compliance Report; Build Custodian ESI Source Map; Build FRCP 26(f) ESI Protocol; Build an Early Data Assessment (EDA) Report; Build ESI Collection Manifest & Chain-of-Custody Log.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate Litigation Hold Notice

**Type:** Skill  
**Region:** us  
**Skill ID:** `69bfbbe5-7b30-4849-bd3d-1f21401a89a8`

Convert matter trigger facts and a custodian roster into a court-defensible litigation hold notice — scope (data types, date range, topics), affirmative preservation duties, modern/BYOD sources, central IT/system holds, acknowledgment tracking and reminders, meeting the FRCP 37(e) spoliation-avoidance standard


[View skill details →](/ai-artifacts/legal/skills/generate-legal-hold-notice.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Legal Hold Notice Schema

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e52d1d1-639f-4af7-8515-4083020d4203`

Convert a custodian list and matter data into a structured litigation-hold record (Microsoft Purview eDiscovery hold JSON or EDRM custodian XML) with delivery-confirmation and acknowledgment audit trail for ingestion by hold-management platforms; the platform-interchange variant of the court-defensible prose notice (see generate-legal-hold-notice). Medium confidence.


[View skill details →](/ai-artifacts/legal/skills/build-legal-hold-notice-schema.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Legal Hold Compliance Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `362d21f3-199e-44d7-99ca-33b4f0c150ed`

Convert legal-hold system data into a custodian compliance and escalation report — acknowledgment aging, overdue and escalation queues, system-hold-vs-acknowledgment tracking, departed-employee at-risk flags, and a timestamped audit trail supporting an FRCP 37(e) reasonable-steps showing, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-hold-compliance-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Custodian ESI Source Map

**Type:** Skill  
**Region:** us  
**Skill ID:** `5a5aeb28-4fa7-4fa6-9946-ae60ce65c2d8`

Convert custodian-interview responses into a structured ESI source inventory (custodian × data-source × data-type × volume × retention × accessibility × priority) for the FRCP 26(f) meet-and-confer, collection scoping, and preservation certification — including not-reasonably-accessible flags and a worked example


[View skill details →](/ai-artifacts/legal/skills/build-custodian-esi-source-map.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build FRCP 26(f) ESI Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `f15b1d78-dbd6-440a-b64b-7cf61b394565`

Convert a case data-source inventory and agreed parameters into an FRCP Rule 26(f) ESI protocol — scope, preservation, sources/custodians (incl. not-reasonably-accessible), search methodology and validation (terms/TAR), de-duplication, form of production with metadata field list, FRE 502(d) clawback and privilege-log format, phasing, cost, and dispute resolution, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-frcp-26f-esi-protocol.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build an Early Data Assessment (EDA) Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `6ede66de-0135-4669-bb4b-b787eba948f7`

Convert collection statistics into an Early Data Assessment report — volume by custodian/source/date-range/file-type, de-dup/NIST/keyword cull funnel, projected review population and cost model, and a worked example


[View skill details →](/ai-artifacts/legal/skills/build-early-data-assessment-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build ESI Collection Manifest & Chain-of-Custody Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `37820f28-96eb-45b1-a659-3bbef2317b4e`

Convert collection-tool exports and transfer logs into a hash-verified ESI collection manifest and chain-of-custody log — per-custodian source acquisitions, SHA-256 verification, transfer events, exceptions with dispositions, and recomputed totals, with a worked example


[View skill details →](/ai-artifacts/legal/skills/build-collection-chain-of-custody-log.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal E-Discovery — Preservation & Collection filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
