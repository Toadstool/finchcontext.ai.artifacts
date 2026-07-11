# Agent: Portugal End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Portugal: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Portugal  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `fb7e5570-98e1-5d6b-bcb0-5f4f91311077`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Portugal End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Monthly SAF-T (PT) Billing File (AT); Build the SAF-T (PT) File; Build a Portugal Personal Tax-Optimization Plan (JSON); Build the DMR Monthly Remuneration Declaration; Build a ROC Statutory-Audit PBC & Lead-Schedule Pack.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Monthly SAF-T (PT) Billing File (AT)

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `352f123d-b80e-4c50-b1a2-4444007eac7c`

Convert a month's issued invoices into the SAF-T (PT) billing AuditFile XML communicated to the Portuguese tax authority (AT) — Header (TaxAccountingBasis F), MasterFiles (customers, products, IVA tax table) and SalesInvoices with ATCUD, document hash, special-regime flags and per-rate totals; schema v1.04_01, with a worked example


[View skill details →](/ai-artifacts/einvoicing/skills/build-saft-pt-billing.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the SAF-T (PT) File

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `bd4effc2-1fe6-4895-918e-8dfed38bf15c`

Convert invoicing and accounting data into the Portuguese SAF-T (PT) XML for the AT — Header, MasterFiles, GeneralLedgerEntries and SourceDocuments, ATCUD series codes, document hash chain, and taxonomy codes


[View skill details →](/ai-artifacts/einvoicing/skills/build-saft-pt.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Portugal Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `ebabbde7-fe74-4ae7-9a76-1445d89b0776`

Convert a Portuguese taxpayer’s income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers (regime simplificado, PPR, IFICI, deduções à coleta) with CIRS basis, estimated saving and deadline.


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-portugal-tax-optimization-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the DMR Monthly Remuneration Declaration

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `8b9c4211-36d4-43ba-b185-5fe13be94231`

Convert monthly payroll into the Declaração Mensal de Remunerações (DMR) XML for the AT — entity NIF, per-employee rendimento codes, IRS withholding and sobretaxa, location codes, and reconciliation


[View skill details →](/ai-artifacts/payroll/skills/build-dmr-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a ROC Statutory-Audit PBC & Lead-Schedule Pack

**Type:** Skill  
**Region:** portugal  
**Skill ID:** `05db0344-417b-45d7-9399-f25a1b4b1024`

Convert a trial balance and engagement scope for a Portuguese statutory audit (Certificação Legal das Contas by a ROC/SROC) into a combined PBC request list and lead-schedule pack (CSV + JSON) — document requests mapped to SNC/IFRS captions and assertions, with current/prior balances, movements and a materiality focus flag; ISA/OROC aligned with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-roc-audit-pbc-pack.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
