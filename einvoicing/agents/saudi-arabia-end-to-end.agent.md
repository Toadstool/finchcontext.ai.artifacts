# Agent: Saudi Arabia End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Saudi Arabia: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Saudi Arabia  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `aa1bb15b-79a1-51e9-941a-deb19c952a95`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Saudi Arabia End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build ZATCA FATOORAH (فاتورة) Phase 2 e-invoice XML; Build the withholding tax (WHT) return — ZATCA; Build the ZATCA Zakat declaration; Build the ZATCA VAT return; Build the GOSI contribution & WPS wage file (Mudad).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build ZATCA FATOORAH (فاتورة) Phase 2 e-invoice XML

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `abea1197-c3bb-432f-848c-6e09a8581827`

Convert ordinary invoice data into a ZATCA FATOORAH Phase 2 (Integration) e-invoice — a UBL 2.1 / EN 16931-based XML (Standard or Simplified Tax Invoice) carrying the document UUID, ICV, previous-invoice hash (PIH), the cryptographic stamp and the TLV base64 QR code, with the 15-digit seller VAT number and 15% VAT, then cleared (B2B/B2G) or reported within 24 hours (B2C) through the ZATCA platform, with a worked example

[View skill details →](/ai-artifacts/einvoicing/skills/build-zatca-fatoorah-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the withholding tax (WHT) return — ZATCA

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `4d2fdc2e-527b-40ad-8567-7791fada9763`

Convert payments made by a Saudi-resident payer to non-resident beneficiaries into the withholding tax (WHT) return filed with ZATCA — classifying each payment by type and applying the statutory rate (royalties and related-party payments 15%, services/rent/dividends/loan charges 5%, management fees 20%), computing WHT on the gross amount with any double-tax-treaty reduction, and totalling the monthly tax to remit, with a worked example

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-withholding-tax-return-zatca.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the ZATCA Zakat declaration

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `5d360d76-254b-456f-a901-3104e8e60bc6`

Convert audited financial-statement figures into the annual Zakat declaration filed with ZATCA for Saudi/GCC-owned entities — the net-worth (sources-of-funds) Zakat-base computation adding capital, reserves, retained earnings, long-term liabilities and adjusted profit, deducting qualifying fixed/long-term assets and investments, floored at adjusted net profit, charged at 2.5% (with the Gregorian-year uplift) and the foreign share split to 20% corporate income tax, with a worked example

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-zakat-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the ZATCA VAT return

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `355c6499-8879-4578-b24a-4b5ed909d654`

Convert a period's sales and purchase VAT figures into the ZATCA VAT return filed on the ZATCA portal (formerly GAZT) — standard-rated (15%), zero-rated domestic, exports, exempt and total boxes, imports and reverse charge on imported services, deductible input VAT with apportionment, adjustments and bad-debt relief, and the net VAT payable or refundable reconciled against pre-populated FATOORAH e-invoice and customs data, with a worked example

[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-zatca-vat-return.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the GOSI contribution & WPS wage file (Mudad)

**Type:** Skill  
**Region:** saudi-arabia  
**Skill ID:** `fe86606f-2aa7-4030-b122-0ca312fa06ac`

Convert monthly payroll into the GOSI contribution figures (employee and employer rates on the contributory wage of basic plus housing within the floor/cap, including SANED unemployment insurance for Saudis and occupational hazards for non-Saudis) and the WPS wage file uploaded via Mudad with per-employee IBAN/bank records and a control total equal to the sum of the employee records, with the registered wage matching GOSI, and a worked example

[View skill details →](/ai-artifacts/payroll/skills/build-gosi-wps-mudad-file.html)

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
