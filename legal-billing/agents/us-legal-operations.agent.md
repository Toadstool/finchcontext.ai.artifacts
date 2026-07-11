# Agent: United States Legal Operations, Billing & Spend Agent

Complex, multi-step Legal Operations, Billing & Spend process for United States: the legal-ops workflow — matter intake and conflicts triage, status reporting, LEDES e-billing, OCG exception review, UTBMS budgeting and spend analytics. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal Operations, Billing & Spend  
**Skill steps:** 6  
**Agent ID:** `dc2e788f-bb83-5e7e-9cd0-393269db0d1c`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal Operations, Billing & Spend cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Matter Intake & Conflicts-Triage Record; Build a Matter Status / Reporting Dataset; Build Legal E-Billing File (LEDES 1998B); Build an Outside-Counsel-Guidelines Billing Exception Report; Build a Phased Matter Budget (UTBMS); Build a Legal Spend Analytics Summary.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Matter Intake & Conflicts-Triage Record

**Type:** Skill  
**Region:** us  
**Skill ID:** `c2f24e68-193b-4f8f-b6e9-99ad6b843a49`

Convert an intake request into a structured matter record — matter metadata, requested scope, risk/value flags, conflicts-check party list and routing/approval, and a worked example


[View skill details →](/ai-artifacts/legal-ops/skills/build-matter-intake-record.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Matter Status / Reporting Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `daf1b959-c319-4107-bd07-efcd1845c3c5`

Convert matter records into a status reporting dataset — status, phase, budget vs actual, next key dates and risk per matter, feeding a legal-ops dashboard, and a worked example


[View skill details →](/ai-artifacts/legal-ops/skills/build-matter-status-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Legal E-Billing File (LEDES 1998B)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b02b9765-54af-40f9-b087-9e3778f0751d`

Convert law-firm time & expense records into a LEDES 1998B pipe-delimited e-billing file — the 24-field layout, UTBMS task/activity/expense codes, fee vs expense vs adjustment lines, line-total and invoice-total reconciliation, and a worked example for corporate e-billing intake (TyMetrix/Legal Tracker)


[View skill details →](/ai-artifacts/legal-ediscovery/skills/build-ledes-1998b-invoice.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an Outside-Counsel-Guidelines Billing Exception Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `658ed181-dad7-4eaf-b3a7-d51f21e8447f`

Convert a LEDES invoice and OCG ruleset into a billing exception report — block-billing, rate-cap and timekeeper violations, no-charge tasks and UTBMS misuse, with a proposed adjustment per line, and a worked example


[View skill details →](/ai-artifacts/legal-billing/skills/build-ocg-billing-exception-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Phased Matter Budget (UTBMS)

**Type:** Skill  
**Region:** us  
**Skill ID:** `95efe3e4-b708-4287-845c-5d1b275df06a`

Convert a matter plan into a phased budget on the ABA/UTBMS code set — budgeted fees/hours by phase, actuals-to-date, estimate-at-completion and variance flags, and a worked example


[View skill details →](/ai-artifacts/legal-billing/skills/build-matter-budget.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Legal Spend Analytics Summary

**Type:** Skill  
**Region:** us  
**Skill ID:** `c8419860-65cc-49ae-8f1e-9662bfbebd3b`

Convert e-billing data into a legal spend analytics summary — spend by matter/firm/practice/timekeeper, blended rates, AFA-vs-hourly mix and budget variance, and a worked example


[View skill details →](/ai-artifacts/legal-billing/skills/build-legal-spend-analytics.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal Operations, Billing & Spend filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
