# Agent: Universal Audit & Assurance Fieldwork Agent

Complex, multi-step Audit & Assurance Fieldwork process for Universal: the external-audit fieldwork cycle — the PBC request list that opens the engagement, the ISA 320 materiality memo, lead schedules tied to the trial balance, the ISA 530 monetary-unit sampling plan, ISA 505 external confirmations, and the ISA 450 summary of uncorrected misstatements evaluated against the materiality the cycle started with. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Audit & Assurance Fieldwork  
**Skill steps:** 6  
**Agent ID:** `326a94ee-a3a6-5527-9ec1-6ff7f88f6e84`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Audit & Assurance Fieldwork cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an Audit PBC (Prepared-by-Client) Request List; Build an ISA 320 Materiality Calculation Memo; Build Audit Lead Schedules from a Trial Balance; Build an ISA 530 Audit Sampling Plan (MUS); Build an ISA 505 External Confirmation Request & Log; Build an ISA 450 Summary of Uncorrected Misstatements.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an Audit PBC (Prepared-by-Client) Request List

**Type:** Skill  
**Region:** universal  
**Skill ID:** `752c576b-d4b2-4acf-aed2-22191af9b95e`

Convert engagement scope, a trial balance and the prior-year file into a structured PBC request list (CSV + JSON) — one row per requested item mapped to the FS area, assertion and client owner, with priorities, due dates and a status tracker; ISA 230/300 aligned with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-pbc-request-list.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build an ISA 320 Materiality Calculation Memo

**Type:** Skill  
**Region:** universal  
**Skill ID:** `a7e4431c-e6a5-43a6-9958-0aec408db820`

Convert draft financial statements and the team's benchmark choices into an ISA 320 materiality memo — normalised benchmark bridge, overall/performance/clearly-trivial levels recomputed, component and specific materiality, and a revision block, with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-materiality-calculation-memo.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Audit Lead Schedules from a Trial Balance

**Type:** Skill  
**Region:** universal  
**Skill ID:** `e29f1c8a-9234-4eb6-8da3-3df1c111c95d`

Convert current- and prior-year trial balances into audit lead schedules (CSV + JSON) — GL accounts grouped to FS captions with current vs. prior balances, absolute and percentage movements, a materiality focus flag and a tie-out to the TB; ISA 230/320 aligned with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-audit-lead-schedule.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an ISA 530 Audit Sampling Plan (MUS)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c3c66440-5021-45b2-8e51-1cb13e7ff4ef`

Convert a population and risk parameters into a monetary-unit (MUS) audit sampling plan (JSON) — sample size, sampling interval, systematic monetary selections with the item each hits, and top-stratum certainty items, all recomputed with the arithmetic shown; ISA 530 / AU-C 530 aligned with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-audit-sampling-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build an ISA 505 External Confirmation Request & Log

**Type:** Skill  
**Region:** universal  
**Skill ID:** `3bcf89d1-d251-4328-8b77-09052da66284`

Convert a confirmation population (bank, receivables, payables, loans, legal) into positive external-confirmation request letters plus a control log (CSV + JSON) that tracks each request from dispatch to reply and reconciles confirmed vs. recorded balances; ISA 505 / AU-C 505 aligned with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-external-confirmation-request.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build an ISA 450 Summary of Uncorrected Misstatements

**Type:** Skill  
**Region:** universal  
**Skill ID:** `f711d390-e122-446f-97f2-6ac2030bd56c`

Convert accumulated audit misstatements into an ISA 450 SUM — factual/judgemental/projected items, prior-year turnaround under both iron-curtain and rollover methods, aggregation against materiality with breach and proximity flags, with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-uncorrected-misstatements-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Audit & Assurance Fieldwork filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
