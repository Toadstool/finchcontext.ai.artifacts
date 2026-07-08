# Agent: European Union Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for European Union: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** European Union  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 7  
**Agent ID:** `8885943a-7b54-596d-9311-0f107060fc0f`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the European Union Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build ESEF Annual Financial Report (Inline XBRL); Tag an IFRS 17 Insurance Disclosure (ESEF Inline XBRL); Build a Solvency II QRT (EIOPA XBRL Instance); Build CSRD / ESRS Sustainability Statement (Digital XBRL Tagging); Build Country-by-Country Report (CbCR / DAC4, XML); Build DAC6 / MDR Cross-Border Arrangement Disclosure (XML); Build DAC7 / DPI Digital Platform Operator Report (XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build ESEF Annual Financial Report (Inline XBRL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `2316ab57-e6ff-42e3-9249-1bcd821b4514`

Convert IFRS consolidated financial statements into the ESEF Annual Financial Report — a single XHTML document with primary statements (and notes via block tagging) marked up in Inline XBRL using the ESEF taxonomy plus an anchored issuer extension — filed with the national OAM under Delegated Regulation (EU) 2019/815


[View skill details →](/skills/european-union/financial-reporting/build-esef-annual-report-ixbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Tag an IFRS 17 Insurance Disclosure (ESEF Inline XBRL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `6824b206-7d1d-46bc-a569-dfb567ae354f`

Convert a listed insurer's IFRS 17 financial statements into ESEF Inline-XBRL tagging — insurance contract liabilities, CSM and risk-adjustment movements, IFRS taxonomy elements, anchored extensions, note block tagging, and a worked example


[View skill details →](/skills/european-union/insurance/build-ifrs17-esef-tagging.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Solvency II QRT (EIOPA XBRL Instance)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `cd103116-8bb1-4272-ba66-40c8941ffe4e`

Convert an insurer's balance sheet, own funds and capital figures into a Solvency II Quantitative Reporting Template XBRL instance (EIOPA taxonomy/DPM) — S.02.01 balance sheet, S.23.01 own funds by tier, S.25/S.28 SCR/MCR, dimensional contexts, and a worked example


[View skill details →](/skills/european-union/insurance/build-solvency-ii-qrt-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build CSRD / ESRS Sustainability Statement (Digital XBRL Tagging)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `2740dfe9-6ab3-4767-817a-02f4cf0c369c`

Convert double-materiality sustainability data (ESRS E1 climate/GHG Scope 1-2-3, social, governance, EU Taxonomy KPIs) into the CSRD sustainability statement digitally tagged in Inline XBRL with the ESRS taxonomy and embedded in the ESEF management report, under Directive (EU) 2022/2464 and the ESRS


[View skill details →](/skills/european-union/sustainability/build-csrd-esrs-digital-tagging-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Country-by-Country Report (CbCR / DAC4, XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `bda2016c-a04a-40d3-b107-4a17006959b5`

Convert an MNE group's per-jurisdiction financials into the Country-by-Country Report as OECD CbC XML v2.0 — Table 1 revenues/profit/tax/employees per jurisdiction, Table 2 constituent entities and activities, Table 3 notes — filed by the ultimate parent under Council Directive (EU) 2016/881 for groups over €750m


[View skill details →](/skills/european-union/tax/build-cbcr-dac4-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build DAC6 / MDR Cross-Border Arrangement Disclosure (XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `6b55522f-187d-4b60-929e-acd7b5dacbf6`

Convert the facts of a reportable cross-border tax arrangement into the DAC6 disclosure as MDR XML — disclosing party capacity, relevant taxpayers, the triggering hallmarks (A–E) and main-benefit test, concerned Member States and value — filed within 30 days under Council Directive (EU) 2018/822


[View skill details →](/skills/european-union/tax/build-dac6-mdr-cross-border-arrangement-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build DAC7 / DPI Digital Platform Operator Report (XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `02f6c791-a70e-4016-ab03-1e816c34891f`

Convert a digital platform's reportable seller and consideration data into the DAC7 report as OECD DPI XML — platform operator and seller identity (TIN, VAT, financial identifier), and consideration/fees/taxes per quarter and Relevant Activity — filed with a Member State under Council Directive (EU) 2021/514


[View skill details →](/skills/european-union/tax/build-dac7-dpi-platform-operator-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
