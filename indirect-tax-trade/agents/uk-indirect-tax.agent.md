# Agent: United Kingdom Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for United Kingdom: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `b76cf9e2-f9d0-5f4e-998b-3e75d0d390e7`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a UK CDS Customs Declaration; Build EC Sales List VAT101 — Northern Ireland (XML/Online); Build Intrastat Declaration — Northern Ireland (INSTAT CSV/Online); Build MTD ITSA Final Declaration (JSON); Build MTD for Income Tax Quarterly Update (JSON); Build MTD VAT Return JSON (HMRC API).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a UK CDS Customs Declaration

**Type:** Skill  
**Region:** uk  
**Skill ID:** `142ddcad-3b2d-4d0c-8eea-c2bab01a88f2`

Convert commercial shipment documents into a CDS declaration data-element set (groups 1–8) — EORIs, procedure and commodity codes, valuation, and recomputed duty and import VAT

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-cds-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build EC Sales List VAT101 — Northern Ireland (XML/Online)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f1a47382-2e5a-47d2-9de0-d91957f56df4`

Assemble a business's B2B supplies of goods moved from Northern Ireland to VAT-registered EU customers into the EC Sales List (form VAT101) for HMRC's online / CSV/XML submission — customer country code, XI/EU VAT number and value, NI-only scope under the Windsor Framework, with a worked example.

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-ec-sales-list-vat101-ni.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Intrastat Declaration — Northern Ireland (INSTAT CSV/Online)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `77f6114a-7d3e-45be-bfd5-5731765a678a`

Assemble a business's movements of goods between Northern Ireland and the EU into the Intrastat supplementary declaration for HMRC's uktradeinfo service / CSV upload — 8-digit CN commodity codes, partner Member State, net mass and GBP values, NI-only scope and 2025 thresholds (Arrivals £500k / Dispatches £250k), due by the 21st of the following month, with a worked example.

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-intrastat-ni-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build MTD ITSA Final Declaration (JSON)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `ca93f216-40d5-4e93-ac04-b286eaf1ca8a`

Assemble a taxpayer's finalised year-end figures, adjustments and other income into the End of Period Statement / Final Declaration crystallisation submission for HMRC's Making Tax Digital for Income Tax REST API — annual adjustments, finalDeclaration-intent calculation and calculationId, GBP rounding, NINO/UTR identifiers, due by 31 January, with a worked example.

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-mtd-itsa-final-declaration-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build MTD for Income Tax Quarterly Update (JSON)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f39dd8d9-ef58-4d3c-a796-7d7d428201de`

Convert a business's cumulative income and expenses into the JSON body for HMRC's Making Tax Digital for Income Tax (MTD ITSA) quarterly update API — per business source (self-employment / UK & foreign property), standard or calendar quarter periods, category breakdown or consolidated expenses, GBP 2-decimal rules, cumulative year-to-date basis, fraud-prevention headers, mandatory from 6 April 2026 for qualifying income over £50,000, with a worked example

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-mtd-itsa-quarterly-update-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build MTD VAT Return JSON (HMRC API)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `0af5ece9-8e36-4b2c-bfae-cc105debcbbe`

Convert the nine VAT-return box figures into the JSON body for HMRC's Making Tax Digital VAT API (POST /organisations/vat/{vrn}/returns) — field mapping, computed boxes (totalVatDue, netVatDue), decimal/whole-pound rules, periodKey and finalised handling, and a worked example

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-mtd-vat-return-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
