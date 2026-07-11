# Agent: European Union Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for European Union: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 8 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** European Union  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 8  
**Agent ID:** `1d9dbdad-c462-5cfa-80ad-ec835605e31d`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the European Union Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an EBA COREP / FINREP Return (DPM XBRL); Build a Personal Data Inventory / Data Map; Build the DORA Register of Information; Build a Data Protection Impact Assessment (DPIA); Build an EMIR REFIT Derivative Report (ISO 20022); Build a GDPR Personal Data Breach Notification; Build a MiFIR Transaction Report (ESMA ISO 20022); Build a Records of Processing Activities (ROPA) Register.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an EBA COREP / FINREP Return (DPM XBRL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `f5280915-9105-4a7b-9839-0b767b81eddf`

Convert a bank's own-funds, capital-ratio and financial-statement figures into an EBA COREP/FINREP XBRL instance (DPM taxonomy) — C 01.00/C 03.00 own funds & ratios, FINREP F 01.01/F 02.00, filing indicators, dimensional contexts, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-corep-finrep-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Personal Data Inventory / Data Map

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `57e021bb-74e0-4075-8144-c56c43d1fd36`

Convert system and process inputs into a personal data inventory — per system: data categories, lawful basis, flows (sources and recipients), third-country transfers and retention, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-data-map-inventory.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the DORA Register of Information

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `048e4a7a-8f48-49c4-8ba2-b449fc21602f`

Convert ICT third-party contract data into the DORA Register of Information xBRL-CSV package (templates B_01–B_99) — providers, arrangements, functions, criticality and subcontracting chains with resolving keys


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-dora-register-of-information.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Data Protection Impact Assessment (DPIA)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `40f493e1-310e-4b5d-b3fa-8b098f8a91b6`

Convert a processing description into a GDPR DPIA — necessity and proportionality, risks to data subjects (likelihood x severity), mitigations, residual risk and the Article 36 prior-consultation trigger, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-dpia.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build an EMIR REFIT Derivative Report (ISO 20022)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `ed267d94-44a5-43fa-a32f-03c5570a55e3`

Convert derivative-contract data into an EMIR REFIT ISO 20022 report (auth.030 XML) for a trade repository — UTI/UPI, counterparty tables, action/event types, notional and valuation, margins, T+1, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-emir-refit-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a GDPR Personal Data Breach Notification

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `941cb8d9-70fc-4356-92dc-d19ed3380d24`

Convert breach facts into the GDPR Article 33 supervisory-authority notification and Article 34 data-subject notice — nature, categories and approximate numbers, consequences, measures, DPO contact and the 72-hour clock, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-gdpr-breach-notification.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a MiFIR Transaction Report (ESMA ISO 20022)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `9394e650-2b3e-4df8-b5f6-a1d8ad14508a`

Convert executed-trade data into an ESMA MiFIR transaction report (auth.016 ISO 20022 XML) — executing/buyer/seller identification (LEI or national ID/CONCAT), instrument, price, venue MIC, short-sale and waiver flags, T+1, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-mifir-transaction-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build a Records of Processing Activities (ROPA) Register

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `b71ef75f-2f39-4a3f-9365-53eb455a0e6a`

Convert processing data into a GDPR Article 30 ROPA register — controller/processor role, purposes, lawful basis, data-subject and data categories, recipients, third-country transfers and safeguards, retention and TOMs, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-ropa-register.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
