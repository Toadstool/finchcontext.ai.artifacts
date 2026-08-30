# Agent: Universal Payment Run & Disbursement Controls Agent

Complex, multi-step Payment Run & Disbursement Controls process for Universal: the accounts-payable disbursement cycle — the payment proposal built from the AP open items, beneficiary bank details screened for checksum and bank-change fraud before anything is released, the credit-transfer and direct-debit files in the market's clearing formats, the status report that says what the bank accepted, and the exception register that turns the rejects into repairs and master-data changes. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Payment Run & Disbursement Controls  
**Skill steps:** 6  
**Agent ID:** `8d469ac3-e78f-599f-a2d6-56a93e12a060`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Payment Run & Disbursement Controls cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Payment Run Proposal from AP Open Items; Validate Payee Bank Details Before a Payment Run; Build an ISO 20022 pain.001 Credit Transfer XML; Build a SEPA Direct Debit pain.008 XML; Parse a pain.002 Payment Status Report; Build a Payment Exception and Returns Register.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Payment Run Proposal from AP Open Items

**Type:** Skill  
**Region:** universal  
**Skill ID:** `63507f82-eed0-422c-80c6-39357606155b`

Convert an AP open-item ledger into an approved payment proposal — due-date and discount selection with annualised return, duplicate-payment detection, credit netting, method routing and the control totals the payment file must reproduce


[View skill details →](/ai-artifacts/payments-banking/skills/build-payment-run-proposal.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Validate Payee Bank Details Before a Payment Run

**Type:** Skill  
**Region:** universal  
**Skill ID:** `bac95c2a-7b58-4c02-a0b1-07bc5d8c1b3c`

Screen a payee master or payment proposal for IBAN mod-97, BIC, ABA checksum, sort-code, BSB and transit failures plus bank-change fraud controls — emitting a pass/warn/hold/fail register with remediation and the value blocked


[View skill details →](/ai-artifacts/payments-banking/skills/validate-payee-bank-details.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an ISO 20022 pain.001 Credit Transfer XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `cb932688-2bdc-4407-82b3-ba3eb69b3cd9`

Convert a payment batch into a pain.001.001.09 customer credit transfer initiation XML — group header/payment info/transaction blocks, IBAN/BIC, SEPA vs cross-border usage, charge bearer, control-sum rules, and a worked SEPA example


[View skill details →](/ai-artifacts/payments-banking/skills/build-iso20022-pain001.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a SEPA Direct Debit pain.008 XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c8961fb7-948a-4b0c-8ab1-514ca3b2cdaf`

Convert collection instructions into a pain.008 SEPA direct debit XML — creditor identifier, mandate data, FRST/RCUR/OOFF/FNAL sequence types, pre-notification rules, and a worked example


[View skill details →](/ai-artifacts/payments-banking/skills/build-sepa-direct-debit-pain008.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Parse a pain.002 Payment Status Report

**Type:** Skill  
**Region:** universal  
**Skill ID:** `2899c26a-8964-443b-9a71-b525dd399230`

Convert an ISO 20022 pain.002 into structured payment-status data — group/payment/transaction status and ISO reason codes — to match accepted vs rejected items against the original pain.001/pain.008


[View skill details →](/ai-artifacts/payments-banking/skills/parse-pain002-status.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Payment Exception and Returns Register

**Type:** Skill  
**Region:** universal  
**Skill ID:** `ecd4cdec-16a7-4a69-97d2-ffe7e15e1658`

Merge pain.002 rejects, ACH returns and notifications of change, camt.054 reversals and bank reject listings into one exception register — normalized reasons, repair vs re-presentment class, master-data actions, owners and a population reconciliation


[View skill details →](/ai-artifacts/payments-banking/skills/build-payment-exception-register.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payment Run & Disbursement Controls filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
