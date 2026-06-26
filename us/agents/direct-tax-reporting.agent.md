# Agent: United States Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for United States: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 14 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 14  
**Agent ID:** `c40ae0f4-f027-5e97-85e7-243b64619a69`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build IRS Form 1065 E-File (Partnership MeF XML); Build IRS Form 1120 E-File (Business MeF XML); Build IRS Form 1120-S E-File (Business MeF XML); Build IRS Form 1042-S E-File (IRIS); Build Form 1042-S E-File XML; Build IRS 1099 E-File (IRIS CSV / A2A XML); Build IRS Bulk TIN Matching Request File; Build Combined Federal/State Filing (CF/SF) 1099 CSV; Build IRIS Transmitter Control Code (TCC) Application Worksheet; Build IRS 1099 Correction (IRIS CSV); Migrate Publication 1220 (FIRE) File to IRIS CSV; Build an ACORD P&C Data Message (XML); Build a NAIC Statutory Annual Statement Dataset; Build SEC EDGAR Inline XBRL (iXBRL).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build IRS Form 1065 E-File (Partnership MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f0268e47-bed8-4df9-99fc-ba558378c76e`

Convert partnership books and per-partner allocations into a Form 1065 (U.S. Return of Partnership Income) Partnership MeF XML with Schedule K and per-partner Schedule K-1 — distributive-share allocation (ΣK-1 = K), separately-stated items, tax-basis capital accounts, M-1/M-3, BBA representative, deadlines, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build IRS Form 1120 E-File (Business MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fb5b742f-d38b-42fd-80d5-5d8a7f3c4476`

Convert C-corporation financials into a Form 1120 (U.S. Corporation Income Tax Return) Business MeF XML — income/deduction lines, Schedules C/J/K/L/M-1 or M-3, 21% tax computation, balance-sheet and book-to-tax reconciliation, e-file mandate thresholds, deadlines, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Form 1120-S E-File (Business MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `887cf023-d337-45aa-968a-33118ef97437`

Convert an S-corporation's books into Form 1120-S MeF XML — ordinary business income, Schedule K totals and per-shareholder K-1 allocations — for an authorized e-file provider

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS Form 1042-S E-File (IRIS)

**Type:** Skill  
**Region:** us  
**Skill ID:** `549875c5-2c1d-4093-a61d-9bae0feb63a3`

Convert US-source payments to foreign persons into a Form 1042-S IRIS CSV — income code, chapter 3 vs chapter 4 indicators, exemption/status codes, treaty and withholding rates, gross-income and withholding amounts, and Form 1042 reconciliation (1042-S e-filing moves to IRIS as FIRE retires after TY2026)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Form 1042-S E-File XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `12157d32-a518-4f8f-89aa-3899eeeeaa98`

Convert US-source FDAP payments to foreign persons into the IRS Form 1042-S electronic file XML — income and exemption codes, chapter 3 vs chapter 4 withholding, treaty rates, recipient TIN rules, and 1042 reconciliation

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build IRS 1099 E-File (IRIS CSV / A2A XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f1c0a2d4-5b6e-4a3c-9d8f-2e7b1c0a4d59`

Convert payee payment data into an IRIS-ready information-return file for the 1099 series — the IRIS Taxpayer Portal CSV (≤250/file) or A2A XML, the 10-return e-file threshold, issuer/recipient/amount/state field mapping, deadlines, and a worked 1099-NEC example (FIRE/Publication 1220 retires after TY2026)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build IRS Bulk TIN Matching Request File

**Type:** Skill  
**Region:** us  
**Skill ID:** `07c1ee29-fa1c-4628-8c69-97ad08322b9d`

Convert a payee list into an IRS e-Services Bulk TIN Matching request — semicolon-delimited TIN Type/TIN/Name/Account lines (≤100,000 records), TIN normalization, name-to-TIN-kind rules, and interpretation of the response match-indicator codes to catch mismatches before filing 1099s and avoid CP2100/B-notices

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build Combined Federal/State Filing (CF/SF) 1099 CSV

**Type:** Skill  
**Region:** us  
**Skill ID:** `5c1ac2c4-415f-4a19-9566-6880e70beda0`

Map 1099 state income and withholding onto the IRIS CSV state block for the Combined Federal/State Filing program — state code, payer state ID, state income and tax withheld, multi-state splits, and flagging non-participating or direct-filing states so the IRS forwards data to participating states

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build IRIS Transmitter Control Code (TCC) Application Worksheet

**Type:** Skill  
**Region:** us  
**Skill ID:** `6b0feb17-6385-444a-961f-259068df2d8a`

Convert a firm's organizational, official, and filing details into a complete IRIS IR-Application-for-TCC worksheet — firm block, roles, transmission method, Responsible Officials and Contacts with their minimums, forms, and the ID.me/e-signature out-of-band steps (a new IRIS TCC is required and a FIRE TCC does not carry over)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build IRS 1099 Correction (IRIS CSV)

**Type:** Skill  
**Region:** us  
**Skill ID:** `87114723-e5bf-49d0-b11f-8d03488496d5`

Convert a previously filed 1099 and its error into an IRIS corrected-return CSV — classify one-step (Type 1, wrong amount/code) vs two-step (Type 2, wrong TIN/name/payer) corrections, set the corrected indicator, carry forward unchanged identifiers, and emit the void-then-replace pair where the recipient could not be matched (corrections route through IRIS, not FIRE)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Migrate Publication 1220 (FIRE) File to IRIS CSV

**Type:** Skill  
**Region:** us  
**Skill ID:** `b83de7ff-f060-4c8f-bdfb-64f0a1b83e60`

Convert an existing IRS Publication 1220 fixed-width FIRE file into IRIS Taxpayer Portal CSV files — un-imputing implied-decimal money fields, splitting by A-record Type of Return into one CSV per form, mapping amount codes to numbered boxes, and dropping the T/C/K/F records IRIS no longer uses (FIRE retires after TY2026)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Build an ACORD P&C Data Message (XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fa1f3e69-f420-44af-9247-b769ab46a6e2`

Convert policy or claim (FNOL) data into an ACORD P&C/Surety XML message — SignonRq envelope, ClaimsNotificationAddRq / PolicyAddRq patterns, parties and coverages, ACORD code lists, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Build a NAIC Statutory Annual Statement Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `245d8758-e88b-4d8a-978f-820b5e930946`

Convert a US insurer's statutory-basis financials into the NAIC Annual/Quarterly Statement dataset — Assets/Liabilities-Surplus/Statement of Income pages, Schedule T premium allocation, P&C vs Life vs Health blank, balance-sheet and surplus reconciliation, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Build SEC EDGAR Inline XBRL (iXBRL)

**Type:** Skill  
**Region:** us  
**Skill ID:** `80c967e7-b1d5-4ab4-9991-dc2fae17708e`

Convert financial statements into SEC EDGAR Inline XBRL — facts (nonFraction/nonNumeric), contexts (period + entity CIK), units, dimensions (axis/member), scale/sign/decimals, custom-extension anchoring, calculation footing, and DEI cover data per the EDGAR Filer Manual and the current US-GAAP taxonomy, with a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 16: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 17: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
