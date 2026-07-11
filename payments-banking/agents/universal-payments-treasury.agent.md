# Agent: Universal Payments & Treasury Agent

Complex, multi-step Payments & Treasury process for Universal: treasury disbursement — building bank-ready payment and collection files in the market's clearing formats. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Payments & Treasury  
**Skill steps:** 7  
**Agent ID:** `8d469ac3-e78f-599f-a2d6-56a93e12a060`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Payments & Treasury cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an ISO 20022 pain.001 Credit Transfer XML; Build a SEPA Direct Debit pain.008 XML; Parse a camt.052 Intraday Account Report; Parse a camt.053 Bank Statement into Reconciliation Data; Parse a camt.054 Debit/Credit Notification; Parse an MT940 Statement into Reconciliation Data; Parse a pain.002 Payment Status Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an ISO 20022 pain.001 Credit Transfer XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `cb932688-2bdc-4407-82b3-ba3eb69b3cd9`

Convert a payment batch into a pain.001.001.09 customer credit transfer initiation XML — group header/payment info/transaction blocks, IBAN/BIC, SEPA vs cross-border usage, charge bearer, control-sum rules, and a worked SEPA example


[View skill details →](/ai-artifacts/payments-banking/skills/build-iso20022-pain001.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a SEPA Direct Debit pain.008 XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c8961fb7-948a-4b0c-8ab1-514ca3b2cdaf`

Convert collection instructions into a pain.008 SEPA direct debit XML — creditor identifier, mandate data, FRST/RCUR/OOFF/FNAL sequence types, pre-notification rules, and a worked example


[View skill details →](/ai-artifacts/payments-banking/skills/build-sepa-direct-debit-pain008.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Parse a camt.052 Intraday Account Report

**Type:** Skill  
**Region:** universal  
**Skill ID:** `758456d8-c507-4377-ab8f-77c073608bed`

Convert an ISO 20022 camt.052 intraday report into a cash-position dataset — sequence handling, OPBD/ITBD balance checks, booked vs pending entries matched to pain.001 payments


[View skill details →](/ai-artifacts/payments-banking/skills/parse-camt052-intraday.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Parse a camt.053 Bank Statement into Reconciliation Data

**Type:** Skill  
**Region:** universal  
**Skill ID:** `564cfd4b-9d74-494f-9d2a-53a8cdff961e`

Parse an ISO 20022 camt.053 end-of-day statement into postable cash-application data — statement/entry/transaction-details hierarchy, bank-transaction-code domain/family/subfamily, references, balance types (OPBD/CLBD), and a worked example


[View skill details →](/ai-artifacts/payments-banking/skills/parse-camt053-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Parse a camt.054 Debit/Credit Notification

**Type:** Skill  
**Region:** universal  
**Skill ID:** `97a2a788-da21-4f00-89dd-ca01943f51de`

Convert an ISO 20022 camt.054 into structured notification data — each debit/credit entry with amounts, dates, references and remittance — to break a batch booking into its transactions


[View skill details →](/ai-artifacts/payments-banking/skills/parse-camt054-notification.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Parse an MT940 Statement into Reconciliation Data

**Type:** Skill  
**Region:** universal  
**Skill ID:** `8f5fd069-d1c3-4df8-8eba-5776deffb1f7`

Parse a SWIFT MT940 customer statement into structured reconciliation data — :20:/:25:/:28C:/:60F:/:61:/:86: tags, transaction-type codes, balance continuity checks, and a worked example


[View skill details →](/ai-artifacts/payments-banking/skills/parse-mt940-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Parse a pain.002 Payment Status Report

**Type:** Skill  
**Region:** universal  
**Skill ID:** `2899c26a-8964-443b-9a71-b525dd399230`

Convert an ISO 20022 pain.002 into structured payment-status data — group/payment/transaction status and ISO reason codes — to match accepted vs rejected items against the original pain.001/pain.008


[View skill details →](/ai-artifacts/payments-banking/skills/parse-pain002-status.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payments & Treasury filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
