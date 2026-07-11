# Agent: South Africa End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for South Africa: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** South Africa  
**Process:** End-to-End Compliance  
**Skill steps:** 6  
**Agent ID:** `98fdcc9c-caa7-5632-84b3-e9102597c6e1`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the South Africa End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an ITR14 Company Income Tax Return (SARS eFiling); Build a SARS Customs Declaration (SAD500 / CCD); Build the VAT201 Return (SARS eFiling); Build the Monthly EMP201 Declaration (PAYE / UIF / SDL); Build the EMP501 Reconciliation with IRP5 / IT3(a) Certificates; Build a FIC Suspicious Transaction Report (goAML XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an ITR14 Company Income Tax Return (SARS eFiling)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `94abdcdd-4815-463e-8b47-be6539b7caca`

Convert company financial statements into the ITR14 corporate income tax return on SARS eFiling — company particulars, the tax computation reconciling accounting profit to taxable income (capital allowances, the 80% assessed-loss limitation) and normal tax


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-itr14-corporate.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a SARS Customs Declaration (SAD500 / CCD)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `e2182dde-469f-4440-8235-763bb2f6407b`

Convert import/export shipment data into the SARS Customs Clearance Declaration (SAD500 and continuation sheets) submitted via SARS EDI — Customs Procedure Code, tariff (HS) classification, customs value, duties and import VAT (15% on the ATV)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-sars-customs-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the VAT201 Return (SARS eFiling)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `64d097f9-c53d-465f-9551-63b6df941c07`

Convert sales and purchase data into the VAT201 return submitted via SARS eFiling — output tax, input tax, the standard/zero-rated/exempt fields at VAT 15% and the diesel refund where applicable


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-vat201-efiling.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Monthly EMP201 Declaration (PAYE / UIF / SDL)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `d263a9f0-d640-4ad7-9d34-0e94ee311278`

Convert payroll into the monthly EMP201 declaration via SARS eFiling — PAYE, UIF (1%+1%) and SDL (1%) with the payment reference number (PRN)


[View skill details →](/ai-artifacts/payroll/skills/build-emp201-paye.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the EMP501 Reconciliation with IRP5 / IT3(a) Certificates

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `215743ca-c298-4e6b-b9b4-7ab79e5f155e`

Convert annual/interim payroll into the EMP501 reconciliation with IRP5 / IT3(a) tax certificates generated or imported via e@syFile Employer — the structured import plus certificate source codes (e.g. 3601, 4102)


[View skill details →](/ai-artifacts/payroll/skills/build-emp501-irp5-it3a.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a FIC Suspicious Transaction Report (goAML XML)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `d26af674-587f-4589-bf91-e763c86d5dab`

Convert a suspicious-activity case into a South African FIC goAML STR/SAR XML — reporting entity (rentity_id), reporting person, transactions with t_from/t_to parties and accounts, ZAR amounts, indicators, narrative, and a worked example


[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-fic-goaml-str.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
