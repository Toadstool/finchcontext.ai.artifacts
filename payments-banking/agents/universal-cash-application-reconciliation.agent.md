# Agent: Universal Cash Application & Bank Reconciliation Agent

Complex, multi-step Cash Application & Bank Reconciliation process for Universal: the receipts half of the cash cycle — end-of-day statements and debit/credit notifications parsed into postable entries, the customer's remittance advice normalised into invoice allocations, receipts matched to open AR through a deterministic rule ladder, the book-to-bank reconciliation that must agree without a plug line, and the bank fee analysis that checks what the bank charged for all of it. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Cash Application & Bank Reconciliation  
**Skill steps:** 7  
**Agent ID:** `d45bd7ab-190a-51f6-a149-5abd8c106a2b`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Cash Application & Bank Reconciliation cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Parse a camt.053 Bank Statement into Reconciliation Data; Parse an MT940 Statement into Reconciliation Data; Parse a camt.054 Debit/Credit Notification; Parse a Remittance Advice into Invoice Allocations; Build a Cash Application File from Bank Entries; Build a Book-to-Bank Reconciliation Statement; Build a Bank Fee Analysis from a Billing Statement.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Parse a camt.053 Bank Statement into Reconciliation Data

**Type:** Skill  
**Region:** universal  
**Skill ID:** `564cfd4b-9d74-494f-9d2a-53a8cdff961e`

Parse an ISO 20022 camt.053 end-of-day statement into postable cash-application data — statement/entry/transaction-details hierarchy, bank-transaction-code domain/family/subfamily, references, balance types (OPBD/CLBD), and a worked example


[View skill details →](/ai-artifacts/payments-banking/skills/parse-camt053-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Parse an MT940 Statement into Reconciliation Data

**Type:** Skill  
**Region:** universal  
**Skill ID:** `8f5fd069-d1c3-4df8-8eba-5776deffb1f7`

Parse a SWIFT MT940 customer statement into structured reconciliation data — :20:/:25:/:28C:/:60F:/:61:/:86: tags, transaction-type codes, balance continuity checks, and a worked example


[View skill details →](/ai-artifacts/payments-banking/skills/parse-mt940-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Parse a camt.054 Debit/Credit Notification

**Type:** Skill  
**Region:** universal  
**Skill ID:** `97a2a788-da21-4f00-89dd-ca01943f51de`

Convert an ISO 20022 camt.054 into structured notification data — each debit/credit entry with amounts, dates, references and remittance — to break a batch booking into its transactions


[View skill details →](/ai-artifacts/payments-banking/skills/parse-camt054-notification.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Parse a Remittance Advice into Invoice Allocations

**Type:** Skill  
**Region:** universal  
**Skill ID:** `aaa5dc11-ae88-4c0f-a29b-312c6e43ad06`

Convert a remittance advice in any shape — X12 820, EDIFACT REMADV, ISO 20022 RmtInf, PDF, spreadsheet or email prose — into normalized invoice-level allocations with coded deductions and an exact sum check against the payment


[View skill details →](/ai-artifacts/payments-banking/skills/parse-remittance-advice.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Cash Application File from Bank Entries

**Type:** Skill  
**Region:** universal  
**Skill ID:** `f96e0386-0ca1-4d89-a92a-cd24cd117e63`

Match bank statement receipts to open AR invoices through a deterministic rule ladder — remittance-driven, subset and tolerance matching, coded residuals, on-account overpayments — and emit postable clearing lines plus an unapplied register


[View skill details →](/ai-artifacts/payments-banking/skills/build-cash-application-matching.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Book-to-Bank Reconciliation Statement

**Type:** Skill  
**Region:** universal  
**Skill ID:** `31780ade-f996-4941-87eb-e2b0970f353e`

Reconcile the GL cash ledger to the bank statement — matched items, outstanding payments, deposits in transit, unrecorded bank items with proposed journals, aged reconciling items — and prove the two adjusted balances agree, with no plug line


[View skill details →](/ai-artifacts/payments-banking/skills/build-bank-reconciliation-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Bank Fee Analysis from a Billing Statement

**Type:** Skill  
**Region:** universal  
**Skill ID:** `d02861a0-f816-4bc7-807e-4dfb982a898b`

Convert a camt.086 or account-analysis billing statement plus the contracted rate card into a per-service fee dataset — recomputed charges, price, duplicate and waiver variances, earnings-credit shortfall and a claim schedule with evidence


[View skill details →](/ai-artifacts/payments-banking/skills/build-bank-fee-analysis.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Cash Application & Bank Reconciliation filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
