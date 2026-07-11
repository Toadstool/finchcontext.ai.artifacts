# Agent: United Kingdom Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for United Kingdom: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 6  
**Agent ID:** `a8227b3d-d634-562b-a7c3-52b7c48dc908`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a DSAR Response & Disclosure Log; Build Extended Disclosure Order Draft (PD57AD Models A–E); Build LEDES 1998B Billing File — UK Solicitor (Fixed-Layout); Build Electronic Documents Questionnaire (PD31B EDQ); Generate UK Litigation Hold Notice (PD57AD-aligned); Generate FCA RegData / BoE BEEDS Return (XBRL).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a DSAR Response & Disclosure Log

**Type:** Skill  
**Region:** uk  
**Skill ID:** `4b09592d-3983-44a6-990e-bfa031a1f406`

Convert a subject access request into a response workflow and disclosure log — identity verification, search scope, per-document disclose/redact/withhold decisions, exemptions applied and the one-month deadline, and a worked example


[View skill details →](/ai-artifacts/data-protection/skills/build-dsar-response-log.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Extended Disclosure Order Draft (PD57AD Models A–E)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f1301980-2c05-4a90-b3be-0cbe84a34808`

Assemble the agreed Issues for Disclosure and proposed search parameters into a draft Extended Disclosure order under CPR PD57AD — assigning a Disclosure Model (A–E) per issue, recording custodians, sources, date ranges and search terms in the Disclosure Review Document, with proportionality and costs, and a worked example for the CMC.


[View skill details →](/ai-artifacts/legal-ediscovery/skills/build-extended-disclosure-models-draft.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build LEDES 1998B Billing File — UK Solicitor (Fixed-Layout)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `5bc1043d-f6d1-4d1a-88e1-05be9b6e4646`

Assemble a UK law firm's recorded time and disbursement entries into a LEDES 1998B pipe-delimited electronic billing file for a client's e-billing system — UTBMS task/activity/expense codes, F/E line types, GBP 2-decimal amounts and INVOICE_TOTAL reconciliation, with a worked example.


[View skill details →](/ai-artifacts/legal-ediscovery/skills/build-ledes-1998b-uk-invoice.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Electronic Documents Questionnaire (PD31B EDQ)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `b322042d-4c29-4c7d-96ae-d4955283eecb`

Assemble a party's inventory of electronically stored information into a completed Electronic Documents Questionnaire in the form annexed to CPR Practice Direction 31B — data sources, custodians, preservation, proposed search scope and exchange format, with a statement of truth, served ahead of the CMC, with a worked example.


[View skill details →](/ai-artifacts/legal-ediscovery/skills/build-pd31b-edq-form.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Generate UK Litigation Hold Notice (PD57AD-aligned)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `78e5a765-d173-4bc1-b030-3db09893103a`

Assemble the matter facts and custodian list into a structured litigation hold (preservation) notice directing custodians and IT to preserve relevant documents and suspend auto-deletion, aligned with the document-preservation duties under CPR PD57AD (Business & Property Courts) and PD31A, with acknowledgment tracking and a worked example.


[View skill details →](/ai-artifacts/legal-ediscovery/skills/generate-litigation-hold-uk.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Generate FCA RegData / BoE BEEDS Return (XBRL)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `62663b10-256f-4bdd-a2cc-86b0a944a1fd`

Assemble a firm's prudential and financial data into a regulatory return as XBRL for the FCA RegData platform or Bank of England BEEDS portal — COREP/FINREP/PRA templates against the EBA Taxonomy 3.x DPM, LEI context, GBP facts, filing indicators and EBA validation rules, with a worked example.


[View skill details →](/ai-artifacts/regulatory/skills/generate-fca-regdata-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
