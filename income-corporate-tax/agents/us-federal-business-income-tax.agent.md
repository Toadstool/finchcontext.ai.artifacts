# Agent: United States Federal Business Income Tax Agent

Complex, multi-step Federal Business Income Tax process for United States: the annual entity-return cycle — partnership, corporate and exempt-organization e-files (1065, 1120, 1120-S, 990) built from the books, K-1 data extraction on the investor side, and the Delaware franchise report that closes the entity's annual state duty. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Federal Business Income Tax  
**Skill steps:** 6  
**Agent ID:** `d86a6c6d-ba81-507d-a720-753340effe35`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Federal Business Income Tax cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build IRS Form 1065 E-File (Partnership MeF XML); Parse a Schedule K-1 into a Structured Dataset; Build IRS Form 1120 E-File (Business MeF XML); Build IRS Form 1120-S E-File (Business MeF XML); Build IRS Form 990 E-File (Exempt Org MeF XML); Build the Delaware Annual Franchise Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build IRS Form 1065 E-File (Partnership MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f0268e47-bed8-4df9-99fc-ba558378c76e`

Convert partnership books and per-partner allocations into a Form 1065 (U.S. Return of Partnership Income) Partnership MeF XML with Schedule K and per-partner Schedule K-1 — distributive-share allocation (ΣK-1 = K), separately-stated items, tax-basis capital accounts, M-1/M-3, BBA representative, deadlines, and a worked example


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-1065-mef-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Parse a Schedule K-1 into a Structured Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `d8e00448-aac8-4d64-93e9-130bd360744c`

Convert a Schedule K-1 (1065/1120-S) into structured JSON — every box and code pair, resolved STMT statements including 199A, and a recomputed capital-account roll-forward


[View skill details →](/ai-artifacts/income-corporate-tax/skills/parse-schedule-k1.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Form 1120 E-File (Business MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fb5b742f-d38b-42fd-80d5-5d8a7f3c4476`

Convert C-corporation financials into a Form 1120 (U.S. Corporation Income Tax Return) Business MeF XML — income/deduction lines, Schedules C/J/K/L/M-1 or M-3, 21% tax computation, balance-sheet and book-to-tax reconciliation, e-file mandate thresholds, deadlines, and a worked example


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-1120-mef-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS Form 1120-S E-File (Business MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `887cf023-d337-45aa-968a-33118ef97437`

Convert an S-corporation's books into Form 1120-S MeF XML — ordinary business income, Schedule K totals and per-shareholder K-1 allocations — for an authorized e-file provider


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-1120s-mef-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build IRS Form 990 E-File (Exempt Org MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `46d30570-91b2-42d6-b696-2abafc50da94`

Convert a nonprofit's books into the Form 990 MeF XML — revenue, three-column functional expenses, balance sheet and Schedule A public-support test, all recomputed


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-990-mef-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build the Delaware Annual Franchise Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `038ee6a0-a178-45db-8ef8-8fe737781aa4`

Convert cap-table and balance-sheet data into the Delaware annual report dataset — franchise tax computed under both methods with the lower selected — due March 1


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-delaware-franchise-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Federal Business Income Tax filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
