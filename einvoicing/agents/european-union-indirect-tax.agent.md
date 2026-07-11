# Agent: European Union Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for European Union: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** European Union  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `3b2a4cc5-9b99-52ce-98c8-ef473f1d31aa`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the European Union Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build EN 16931 / Peppol BIS Billing 3.0 e-Invoice (UBL); Build CBAM Quarterly Report (Transitional Registry XML); Build an EUDR Due Diligence Statement; Build the VAT IOSS Monthly Return; Build VAT One Stop Shop (Union scheme) Return.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build EN 16931 / Peppol BIS Billing 3.0 e-Invoice (UBL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `495bc2ae-4125-4b13-8870-5c8be0552df9`

Convert ordinary invoice data into an EN 16931-compliant UBL 2.1 Invoice in the Peppol BIS Billing 3.0 profile — CustomizationID/ProfileID, seller/buyer Peppol endpoints, per-category VAT breakdown and document totals — the EU core invoice standard (Directive 2014/55/EU) routed over the Peppol network and basis for ViDA digital reporting


[View skill details →](/ai-artifacts/einvoicing/skills/build-en16931-peppol-bis-invoice-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build CBAM Quarterly Report (Transitional Registry XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `03d9fe31-7d1c-4a0e-846f-8c35807a9bb4`

Convert data on imports of CBAM-covered goods (steel, aluminium, cement, fertilisers, hydrogen, electricity) and their embedded direct/indirect emissions into the CBAM quarterly report XML uploaded to the Transitional Registry — CN code, country of origin, quantity, installation, emissions and carbon price — under Regulation (EU) 2023/956


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-cbam-quarterly-report-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an EUDR Due Diligence Statement

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `38b49b2d-8e81-402c-bc89-16c63445bd6b`

Convert supply-chain and plot-geolocation data into the EUDR Due Diligence Statement payload for the EU Information System (TRACES) — Annex I HS scoping, GeoJSON points/polygons, and upstream DDS references


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-eudr-dds.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the VAT IOSS Monthly Return

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `2546db39-230f-486b-bb43-2dcd0d9bb767`

Convert marketplace/order exports for imported low-value consignments into the monthly IOSS VAT return — per-Member-State rates, ECB month-end FX, and prior-period correction deltas


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-vat-ioss-return-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build VAT One Stop Shop (Union scheme) Return

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `190421f3-5c26-4fda-8e45-539e144ae2de`

Convert intra-EU B2C distance sales of goods and services into the VAT One Stop Shop (Union scheme) quarterly return — VAT due per Member State of consumption and per rate type in EUR, with prior-period corrections — filed through the Member State of Identification under the EU VAT e-commerce package


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-vat-oss-union-return-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
