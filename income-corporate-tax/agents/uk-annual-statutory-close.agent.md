# Agent: United Kingdom Annual Statutory Close Agent

Complex, multi-step Annual Statutory Close process for United Kingdom: the UK year-end close — PAYE year-end (final FPS, EPS) and P11D benefits, the iXBRL statutory accounts, the CT600 corporation-tax return built from those accounts, and the Companies House accounts and confirmation statement, all reconciled to one set of figures. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Annual Statutory Close  
**Skill steps:** 6  
**Agent ID:** `8fbadd14-bbc6-52b4-8b04-25a34d68ed30`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Annual Statutory Close cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build PAYE RTI Full Payment Submission (FPS) XML; Build PAYE RTI Employer Payment Summary (EPS XML); Build P11D and P11D(b) Benefits Returns; File Companies House Accounts (iXBRL); Build Company Tax Return (CT600 + iXBRL Accounts); File Companies House Confirmation Statement (CS01).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build PAYE RTI Full Payment Submission (FPS) XML

**Type:** Skill  
**Region:** uk  
**Skill ID:** `ee08e425-6514-432b-95b3-4a33b80a8f62`

Convert a payroll run into the HMRC PAYE Real Time Information Full Payment Submission (FPS) GovTalk XML (HMRC-PAYE-RTI-FPS) — envelope with IRmark and EmpRefs, per-employee pay/tax/NIC reported this period and year-to-date, NI category and LEL/PT/UEL bands, tax code basis, student-loan and statutory payments, starter/leaver handling, and a worked example sent on or before payday


[View skill details →](/ai-artifacts/payroll/skills/build-rti-fps-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build PAYE RTI Employer Payment Summary (EPS XML)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `238497ee-740e-4535-b36f-6be14193f0ba`

Convert an employer's period-level adjustments into the Employer Payment Summary (EPS) — the GovTalk XML that reports amounts reducing the PAYE liability (statutory-pay recovery, CIS deductions suffered, apprenticeship levy) and signals nil payments — sent to HMRC alongside the per-payday FPS, with a worked example


[View skill details →](/ai-artifacts/payroll/skills/build-rti-eps-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build P11D and P11D(b) Benefits Returns

**Type:** Skill  
**Region:** uk  
**Skill ID:** `e8d64bdd-0891-4b7a-b501-001f630f352b`

Convert employee benefits data into HMRC P11D and P11D(b) submission XML — benefit cash equivalents (cars, fuel, loans, medical), Class 1A NIC, payrolling interaction, and the 6 July deadline


[View skill details →](/ai-artifacts/payroll/skills/build-p11d-expenses-benefits.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: File Companies House Accounts (iXBRL)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `eddb9483-f0ba-414c-b79b-fb29e1552efb`

Assemble a company's statutory accounts into iXBRL for online filing to Companies House — tagged against the FRC taxonomy (FRS 105/102/full), CRN entity context, GBP facts, full vs filleted small/micro accounts, comparatives, reconciliation to signed accounts (and the CT600 package), filed by the deadline, with a worked example.


[View skill details →](/ai-artifacts/reporting-audit/skills/file-companies-house-ixbrl-accounts.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Company Tax Return (CT600 + iXBRL Accounts)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `7e2c5a90-4b16-4f8d-93a7-6c0e1d8b5f23`

Convert statutory accounts and tax computations into the HMRC Company Tax Return package — the CT600 form plus iXBRL accounts (FRC taxonomy) and iXBRL computations (CT computational taxonomy) — covering PCTCT from accounting profit, capital allowances and losses, the main/small-profits rate and marginal relief across financial-year boundaries, R&D and supplementary pages, CT600↔computations↔accounts reconciliation, and a worked example


[View skill details →](/ai-artifacts/income-corporate-tax/skills/generate-ct600-and-ixbrl-accounts.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: File Companies House Confirmation Statement (CS01)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `88b1171f-263d-4a5a-9983-9bc99b478d83`

Convert a company's registered details into the confirmation statement (CS01) — the annual check that the Companies House record is up to date (registered office, officers, shareholders, SIC codes, statement of capital, and People with Significant Control) — for online/structured submission, with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/file-companies-house-confirmation-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Annual Statutory Close filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
