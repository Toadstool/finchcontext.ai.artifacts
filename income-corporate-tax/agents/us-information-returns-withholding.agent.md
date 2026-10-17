# Agent: United States Information Returns & Withholding Agent

Complex, multi-step Information Returns & Withholding process for United States: the January information-return run — W-9/W-8 payee validation up front, then 1099 and 1042-S e-files, state CF/SF, corrections, bulk TIN matching and IRIS TCC onboarding, all reconciled to the ledger's vendor and payment totals. Orchestrates 9 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Information Returns & Withholding  
**Skill steps:** 9  
**Agent ID:** `cfd3246d-6243-542f-af0c-496a1cdf7174`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Information Returns & Withholding cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Validate W-9/W-8 Forms & Determine Withholding; Build IRIS Transmitter Control Code (TCC) Application Worksheet; Build IRS Bulk TIN Matching Request File; Build IRS 1099 E-File (IRIS CSV / A2A XML); Build Combined Federal/State Filing (CF/SF) 1099 CSV; Build IRS 1099 Correction (IRIS CSV); Migrate Publication 1220 (FIRE) File to IRIS CSV; Build IRS Form 1042-S E-File (IRIS); Build Form 1042-S E-File XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Validate W-9/W-8 Forms & Determine Withholding

**Type:** Skill  
**Region:** us  
**Skill ID:** `140377ef-3d0b-49cd-9c45-c48edbb3de3c`

Convert a payee W-9/W-8 form into a validated withholding determination — completeness checks, treaty-claim evaluation, the applied rate and the 1099-vs-1042-S routing with expiry date

[View skill details →](/ai-artifacts/income-corporate-tax/skills/validate-w8-w9-withholding.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build IRIS Transmitter Control Code (TCC) Application Worksheet

**Type:** Skill  
**Region:** us  
**Skill ID:** `6b0feb17-6385-444a-961f-259068df2d8a`

Convert a firm's organizational, official, and filing details into a complete IRIS IR-Application-for-TCC worksheet — firm block, roles, transmission method, Responsible Officials and Contacts with their minimums, forms, and the ID.me/e-signature out-of-band steps (a new IRIS TCC is required and a FIRE TCC does not carry over)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-iris-tcc-application-worksheet.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Bulk TIN Matching Request File

**Type:** Skill  
**Region:** us  
**Skill ID:** `07c1ee29-fa1c-4628-8c69-97ad08322b9d`

Convert a payee list into an IRS e-Services Bulk TIN Matching request — semicolon-delimited TIN Type/TIN/Name/Account lines (≤100,000 records), TIN normalization, name-to-TIN-kind rules, and interpretation of the response match-indicator codes to catch mismatches before filing 1099s and avoid CP2100/B-notices

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-bulk-tin-matching-request.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS 1099 E-File (IRIS CSV / A2A XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f1c0a2d4-5b6e-4a3c-9d8f-2e7b1c0a4d59`

Convert payee payment data into an IRIS-ready information-return file for the 1099 series — the IRIS Taxpayer Portal CSV (≤250/file) or A2A XML, the 10-return e-file threshold, issuer/recipient/amount/state field mapping, deadlines, and the $2,000 1099-NEC/MISC threshold for payments made in 2026, and a worked 1099-NEC example with payee screening (FIRE retired at the end of 2026, so tax year 2026 files through IRIS)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-1099-iris-csv.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Combined Federal/State Filing (CF/SF) 1099 CSV

**Type:** Skill  
**Region:** us  
**Skill ID:** `5c1ac2c4-415f-4a19-9566-6880e70beda0`

Map 1099 state income and withholding onto the IRIS CSV state block for the Combined Federal/State Filing program — state code, payer state ID, state income and tax withheld, multi-state splits, and flagging non-participating or direct-filing states so the IRS forwards data to participating states

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-cfsf-state-1099-csv.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build IRS 1099 Correction (IRIS CSV)

**Type:** Skill  
**Region:** us  
**Skill ID:** `87114723-e5bf-49d0-b11f-8d03488496d5`

Convert a previously filed 1099 and its error into an IRIS corrected-return CSV — classify one-step (Type 1, wrong amount/code) vs two-step (Type 2, wrong TIN/name/payer) corrections, set the corrected indicator, carry forward unchanged identifiers, and emit the void-then-replace pair where the recipient could not be matched (corrections route through IRIS, not FIRE)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/correct-1099-iris-csv.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Migrate Publication 1220 (FIRE) File to IRIS CSV

**Type:** Skill  
**Region:** us  
**Skill ID:** `b83de7ff-f060-4c8f-bdfb-64f0a1b83e60`

Convert an existing IRS Publication 1220 fixed-width FIRE file into IRIS Taxpayer Portal CSV files — un-imputing implied-decimal money fields, splitting by A-record Type of Return into one CSV per form, mapping amount codes to numbered boxes, and dropping the T/C/K/F records IRIS no longer uses (FIRE retires after TY2026)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/migrate-publication-1220-to-iris-csv.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build IRS Form 1042-S E-File (IRIS)

**Type:** Skill  
**Region:** us  
**Skill ID:** `549875c5-2c1d-4093-a61d-9bae0feb63a3`

Convert US-source payments to foreign persons into a Form 1042-S IRIS CSV — income code, chapter 3 vs chapter 4 indicators, exemption/status codes, treaty and withholding rates, gross-income and withholding amounts, and Form 1042 reconciliation (1042-S e-filing moves to IRIS as FIRE retires after TY2026)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-1042-s-iris.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build Form 1042-S E-File XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `12157d32-a518-4f8f-89aa-3899eeeeaa98`

Convert US-source FDAP payments to foreign persons into the IRS Form 1042-S electronic file XML — income and exemption codes, chapter 3 vs chapter 4 withholding, treaty rates, recipient TIN rules, and 1042 reconciliation

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-1042-s-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Information Returns & Withholding filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
