# Agent: South Korea End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for South Korea: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** South Korea  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `d4c8db2f-9805-5be0-a2ce-457179b5c5f2`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the South Korea End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Korean Electronic Tax Invoice (전자세금계산서) XML; Build Korean Withholding Tax Return (원천징수이행상황신고서); Build Korean Year-End Tax Settlement (연말정산) Dataset; Build Korean VAT Return (부가가치세 신고서) for HomeTax; Build Korean Four Major Social Insurances (4대 사회보험) Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Korean Electronic Tax Invoice (전자세금계산서) XML

**Type:** Skill  
**Region:** korea  
**Skill ID:** `428e9113-cc3b-40bf-9908-8b90ef27dbac`

Convert ordinary sale data into the mandatory NTS electronic tax invoice (전자세금계산서) XML issued through e-세로 / HomeTax (홈택스) — supplier and buyer business registration numbers (사업자등록번호), line items, supply value (공급가액), 10% VAT (부가가치세), the NTS-assigned approval number (승인번호), and a worked example.


[View skill details →](/ai-artifacts/einvoicing/skills/build-etax-invoice-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Korean Withholding Tax Return (원천징수이행상황신고서)

**Type:** Skill  
**Region:** korea  
**Skill ID:** `e81b49b8-fbc7-4a17-a129-35f7da24fa96`

Convert payroll and payment data into the withholding tax return (원천징수이행상황신고서) filed via HomeTax (홈택스) — withheld income tax on wage/salary income (근로소득), business/freelance income (사업소득) and other income, NTS income codes, the accompanying local income tax (지방소득세), and a worked example.


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-withholding-tax-filing.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Korean Year-End Tax Settlement (연말정산) Dataset

**Type:** Skill  
**Region:** korea  
**Skill ID:** `0528ba09-09dd-46d9-810c-50012e35ef10`

Convert annual wage/salary income (근로소득) and deduction data into the year-end tax settlement (연말정산) dataset filed via HomeTax (홈택스) — reconciling withheld income tax against the final liability using income deductions (소득공제) and tax credits (세액공제) seeded from the simplified data service (간소화자료), with a worked example.


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-yearend-tax-settlement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Korean VAT Return (부가가치세 신고서) for HomeTax

**Type:** Skill  
**Region:** korea  
**Skill ID:** `cd3805a4-dc02-4fa6-a10b-03aa5786d804`

Convert a period's sales and purchase data into the VAT return (부가가치세 신고서) dataset filed via HomeTax (홈택스) — output tax (매출세액) and input tax (매입세액), taxable vs zero-rated split, the sales and purchase tax-invoice schedules (세금계산서합계표) by counterparty, payable/refund, and a worked example.


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-hometax-vat-return.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Korean Four Major Social Insurances (4대 사회보험) Report

**Type:** Skill  
**Region:** korea  
**Skill ID:** `cb9e4198-5e11-4bc1-ae40-33b37410e11c`

Convert payroll and personnel data into the four major social insurances (4대 사회보험) report filed via the 4insure center — national pension (국민연금), health insurance (건강보험), employment insurance (고용보험) and industrial accident insurance (산재보험), covering acquisition (자격취득), loss (자격상실) and monthly remuneration/contributions, with a worked example.


[View skill details →](/ai-artifacts/payroll/skills/build-four-major-insurances-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
