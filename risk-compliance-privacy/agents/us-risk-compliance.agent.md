# Agent: United States Risk & Compliance Agent

Complex, multi-step Risk & Compliance process for United States: the financial-crime & regulatory watch — sanctions screening, the full BSA filing set (SAR, CTR, 8300, FBAR, beneficial ownership), FATCA information reporting, prudential call reports and the annual unclaimed-property (escheat) cycle from due diligence to the NAUPA II report. Orchestrates 10 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Risk & Compliance  
**Skill steps:** 10  
**Agent ID:** `d1c8d90f-c5d9-5cfe-9c82-83f2f5f63c01`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Risk & Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Screen Against OFAC SDN / Consolidated Sanctions List; Build a FinCEN SAR Batch XML (Form 111); Build a FinCEN CTR Batch XML (Form 112); Build FinCEN Form 8300 E-File (Cash Payments over $10,000); Build FBAR Batch E-File (FinCEN 114 XML); File Beneficial Ownership Information Report (BOIR); Build the FATCA Form 8966 XML; Build an FFIEC Call Report (XBRL); Build Escheat Due-Diligence Letters & Dormancy Aging; Build a NAUPA II Unclaimed Property Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Screen Against OFAC SDN / Consolidated Sanctions List

**Type:** Skill  
**Region:** us  
**Skill ID:** `4196b400-66bc-4509-b110-d7c78c554255`

Screen a party list against the OFAC SDN and Consolidated Sanctions lists — ingest the official OFAC XML/CSV/SDN-Advanced files, normalize and fuzzy-match names against primary names and aliases (AKA/FKA), disambiguate with DOB/nationality/ID/vessel-IMO, apply the 50% Rule, and emit scored potential matches with block/reject/clear decisions and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/screen-ofac-sdn.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a FinCEN SAR Batch XML (Form 111)

**Type:** Skill  
**Region:** us  
**Skill ID:** `d510c634-7807-43d2-8a04-ffcbd22e29b2`

Convert a suspicious-activity case file into a FinCEN SAR (Form 111) batch XML — subjects, activity classification codes, recomputed cumulative amounts and the Part V narrative — for BSA E-Filing


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-sar-bsa-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a FinCEN CTR Batch XML (Form 112)

**Type:** Skill  
**Region:** us  
**Skill ID:** `089e1843-7c05-4894-ab76-95b7ce279eef`

Convert cash-transaction data into a FinCEN Currency Transaction Report (Form 112) batch XML — filing institution, persons and aggregated cash-in/out over $10,000 — for BSA E-Filing


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-ctr-bsa-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build FinCEN Form 8300 E-File (Cash Payments over $10,000)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f01c65d1-0bb0-4c49-a820-d4b1433055b3`

Convert a large cash-receipt record into the Form 8300 BSA e-file — payer identity, treated-as-cash aggregation and payment breakdown — due 15 days after receipt


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-8300-bsa-efile.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build FBAR Batch E-File (FinCEN 114 XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `c9d2c460-1ed1-4a79-961b-439bc4a8bc92`

Convert foreign financial account data into a FinCEN Report 114 (FBAR) batch XML for the BSA E-Filing System — the $10,000 aggregate threshold, filer identity, financial-interest vs signature-authority accounts, max-value USD conversion, amended/late handling, deadlines (Apr 15 / auto Oct 15), and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-fbar-114-batch-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: File Beneficial Ownership Information Report (BOIR)

**Type:** Skill  
**Region:** us  
**Skill ID:** `81402784-e1a8-409b-a897-edefa5aa00b9`

Convert beneficial-ownership data into a FinCEN Beneficial Ownership Information Report filed through the BOI E-Filing System. LOW confidence: the March 2025 interim final rule exempts US-formed entities, leaving only foreign reporting companies obligated, and the rule remains subject to litigation — verify current status before any filing.


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-boi-foreign-fincen.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build the FATCA Form 8966 XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `16b6872f-90df-4e7a-a711-52d9cb90fa67`

Convert account-holder data into the FATCA Report (Form 8966) XML for IDES — MessageSpec, ReportingFI GIIN, AccountReport with US TIN and balance, pooled and nil reports, and DocSpec DocRefId/CorrDocRefId corrections


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-fatca-8966-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build an FFIEC Call Report (XBRL)

**Type:** Skill  
**Region:** us  
**Skill ID:** `65faa982-c3c2-4734-9783-e3bfa3bf6c62`

Convert a US bank's balance-sheet and income figures into the FFIEC 031/041/051 Call Report XBRL for the CDR — MDRM data points (RCFD/RCON/RIAD), Schedules RC/RI/RC-R, balance-sheet and ratio reconciliation, edits, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-ffiec-call-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build Escheat Due-Diligence Letters & Dormancy Aging

**Type:** Skill  
**Region:** us  
**Skill ID:** `16e8b919-c1c6-494f-9dcd-63174f0b3d27`

Convert dormant-property records into the pre-report escheat artifacts — dormancy aging schedule, due-diligence letter batch and a reconciliation that ties to the NAUPA II report totals


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-escheat-due-diligence-batch.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build a NAUPA II Unclaimed Property Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `78ef0e17-b291-43dc-8739-21b8afbc3152`

Convert dormant-account and outstanding-check data into NAUPA II state escheat files — dormancy and priority-rule routing, due-diligence drops, and SUMINFO totals equal to the remittance


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-naupa2-unclaimed-property.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk & Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
