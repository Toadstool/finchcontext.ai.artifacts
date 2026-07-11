# Agent: United Kingdom Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for United Kingdom: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 7  
**Agent ID:** `96521409-7e18-57bb-a15d-dad803eea378`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build CIS300 Monthly Return (Construction Industry Scheme) XML; File Companies House Confirmation Statement (CS01); File Companies House Accounts (iXBRL); Build Company Tax Return (CT600 + iXBRL Accounts); Build the Insurance Premium Tax Return (IPT100); Build a Solvency UK Return (PRA XBRL Instance); Register Trust on the Trust Registration Service (TRS).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build CIS300 Monthly Return (Construction Industry Scheme) XML

**Type:** Skill  
**Region:** uk  
**Skill ID:** `a251d823-b869-4fa2-ad71-aacffe4bab51`

Convert subcontractor payment and deduction records into the HMRC Construction Industry Scheme CIS300 monthly return GovTalk XML — IRmark/EmpRefs envelope, per-subcontractor gross payment, materials and deduction at 20%/30%/0% (verified/unverified/gross), verification numbers, monthly declarations, mandatory nil returns from 6 April 2026, and a worked example due by the 19th


[View skill details →](/ai-artifacts/cis/skills/build-cis300-return-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: File Companies House Confirmation Statement (CS01)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `88b1171f-263d-4a5a-9983-9bc99b478d83`

Convert a company's registered details into the confirmation statement (CS01) — the annual check that the Companies House record is up to date (registered office, officers, shareholders, SIC codes, statement of capital, and People with Significant Control) — for online/structured submission, with a worked example


[View skill details →](/ai-artifacts/companies-house/skills/file-companies-house-confirmation-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: File Companies House Accounts (iXBRL)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `eddb9483-f0ba-414c-b79b-fb29e1552efb`

Assemble a company's statutory accounts into iXBRL for online filing to Companies House — tagged against the FRC taxonomy (FRS 105/102/full), CRN entity context, GBP facts, full vs filleted small/micro accounts, comparatives, reconciliation to signed accounts (and the CT600 package), filed by the deadline, with a worked example.


[View skill details →](/ai-artifacts/companies-house/skills/file-companies-house-ixbrl-accounts.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Company Tax Return (CT600 + iXBRL Accounts)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `7e2c5a90-4b16-4f8d-93a7-6c0e1d8b5f23`

Convert statutory accounts and tax computations into the HMRC Company Tax Return package — the CT600 form plus iXBRL accounts (FRC taxonomy) and iXBRL computations (CT computational taxonomy) — covering PCTCT from accounting profit, capital allowances and losses, the main/small-profits rate and marginal relief across financial-year boundaries, R&D and supplementary pages, CT600↔computations↔accounts reconciliation, and a worked example


[View skill details →](/ai-artifacts/corporation-tax/skills/generate-ct600-and-ixbrl-accounts.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Insurance Premium Tax Return (IPT100)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f733bdd5-4f26-41ad-8b83-7c9133962206`

Convert premium ledgers into the HMRC Insurance Premium Tax return (IPT100) — standard (12%) and higher (20%) rate splits, exempt premiums, cash vs special accounting scheme, adjustments, net IPT payable, and a worked example


[View skill details →](/ai-artifacts/insurance/skills/build-ipt-return.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Solvency UK Return (PRA XBRL Instance)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `0a1b8368-306d-47e0-aa1f-5925039fa09f`

Convert a UK insurer's balance sheet, own funds and capital figures into a Solvency UK / National Specific Template XBRL return (Bank of England taxonomy) for BEEDS/RegData — retained QRTs plus NS.xx templates, SCR/MCR reconciliation, and a worked example


[View skill details →](/ai-artifacts/insurance/skills/build-solvency-uk-qrt-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Register Trust on the Trust Registration Service (TRS)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `ecd9b5a4-6ac7-43d5-b417-ef457d84e5ff`

Assemble a trust's particulars — trustees, settlor, beneficiaries and assets — into a Trust Registration Service (TRS) registration / update submission for HMRC's online service under the 5MLD beneficial-ownership rules — lead trustee declaration, NINO/UTR/CRN identifiers, taxable/non-taxable deadlines (5 Oct / 31 Jan or 90 days), with a worked example.


[View skill details →](/ai-artifacts/trusts/skills/register-trust-trs.html)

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
