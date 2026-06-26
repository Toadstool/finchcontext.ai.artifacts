# Agent: United States Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for United States: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 7  
**Agent ID:** `0135fb4b-6d41-5485-b385-04913962109a`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Form 5500 / 5500-SF E-File (EFAST2 XML); Build IRS Form 940 E-File (94x MeF XML); Build IRS Form 941 E-File (94x MeF XML); Build IRS Form 943/944/945 E-File (94x MeF XML); Build State SUI/SUTA Wage File (ICESA Fixed-Width); Build SSA W-2 EFW2 File (Publication 42-007); File New-Hire Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Form 5500 / 5500-SF E-File (EFAST2 XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b034364d-1480-4ff1-8a5a-deaf87046256`

Convert employee-benefit-plan data into a Form 5500 / 5500-SF EFAST2 filing — plan and sponsor identity, participant counts and the financial schedules — for EFAST2 submission

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build IRS Form 940 E-File (94x MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f2e058b9-ba2a-41a0-8d4c-5530a048cc12`

Convert annual FUTA wage data into a Form 940 (Employer's Annual Federal Unemployment Tax Return) 94x MeF XML — $7,000 wage base, 6.0% rate with 5.4% credit (net 0.6%), Schedule A multi-state and credit-reduction states, deposit threshold, deadlines, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Form 941 E-File (94x MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `092cd98d-20fe-49ff-9385-6962990075d6`

Convert a quarter's payroll figures into a Form 941 (Employer's Quarterly Federal Tax Return) 94x MeF XML — line mapping, Social Security 12.4% / Medicare 2.9% / Additional Medicare 0.9%, deposit reconciliation, Schedule B vs Line 16, signature options, deadlines, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS Form 943/944/945 E-File (94x MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `5c2168d5-478c-469d-8a0d-bf3467dbc644`

Convert annual payroll or nonpayroll-withholding figures into a Form 943 (agricultural), 944 (small-employer annual), or 945 (nonpayroll/backup withholding) 94x MeF XML — form selection, SS/Medicare for 943/944, income-tax + backup withholding for 945, deposit reconciliation, 943-A/945-A liability schedules, deadlines, and a worked 945 example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build State SUI/SUTA Wage File (ICESA Fixed-Width)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b17ad3c3-a571-4148-ae54-632e342629c7`

Convert quarterly per-employee payroll into a state unemployment-insurance wage-detail file in the ICESA fixed-width layout — A/B/E/S/T/F record sequence, state account number, taxable-wage-base capping and excess wages, cents formatting, reconciliation, and a worked example (state-specific — confirm the target state's spec)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build SSA W-2 EFW2 File (Publication 42-007)

**Type:** Skill  
**Region:** us  
**Skill ID:** `a3e9b7c1-2d4f-4e6a-8b1c-9f0d3a5e7c28`

Convert annual payroll data into the EFW2 512-byte fixed-width file for SSA Business Services Online — record sequence (RA/RE/RW/RO/RS/RT/RU/RF), key W-2 box mapping, cents-formatting and reconciliation rules, deadlines, and a worked example

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: File New-Hire Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `7acf13f5-a6a9-4683-9078-00096a722197`

Convert a newly hired or rehired employee's W-4 dataset into a state new-hire report (CSV or fixed-width) submitted to the state workforce/new-hire reporting agency and forwarded to the National Directory of New Hires, satisfying the federal mandate to report within ~20 days of hire, with a worked example.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
