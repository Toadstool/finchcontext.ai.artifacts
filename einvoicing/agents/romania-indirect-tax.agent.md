# Agent: Romania Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Romania: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Romania  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `e7792a7e-56ab-52fd-8ddd-c9dedc4701cd`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Romania Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a RO e-Factura UBL 2.1 Invoice XML (ANAF); Build the SAF-T D406 Assets (D406A) On-Demand XML; Build the SAF-T D406 Stocks (D406T) On-Demand XML; Build the SAF-T D406 Informative Declaration XML; Build the D300 VAT Return XML (Decont de TVA); Build a RO e-Transport Declaration XML (ANAF).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a RO e-Factura UBL 2.1 Invoice XML (ANAF)

**Type:** Skill  
**Region:** romania  
**Skill ID:** `acf0e419-f6a2-441c-bf1d-de745001e677`

Convert invoice data into a CIUS-RO UBL 2.1 Invoice XML for upload to the ANAF RO e-Factura system via SPV — EN 16931 + CIUS-RO business rules, CompanyID with RO VAT prefix, county CountrySubentityCode, TaxTotal/TaxSubtotal with TVA rates and LegalMonetaryTotal


[View skill details →](/ai-artifacts/einvoicing/skills/build-ro-efactura-ubl-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the SAF-T D406 Assets (D406A) On-Demand XML

**Type:** Skill  
**Region:** romania  
**Skill ID:** `46998d49-0a34-4a55-8c09-4885f9155c6d`

Convert a fixed-asset register and depreciation data into the Romanian SAF-T D406 Assets (D406A) AuditFile XML for ANAF — Assets MasterFiles and AssetTransactions with acquisition cost roll-forward, depreciation method/life, accumulated depreciation and net book value; the on-request assets module validated by DUKIntegrator, with a worked example


[View skill details →](/ai-artifacts/einvoicing/skills/build-saft-d406-assets.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the SAF-T D406 Stocks (D406T) On-Demand XML

**Type:** Skill  
**Region:** romania  
**Skill ID:** `eaec00aa-cc2f-4bab-be8a-ffea4c5f9df6`

Convert warehouse/inventory movement data into the Romanian SAF-T D406 Stocks (D406T) AuditFile XML for ANAF — Products MasterFiles and MovementOfGoods with receipts/issues/transfers, quantities, unit prices and control totals; the on-request stocks module validated by DUKIntegrator, with a worked example


[View skill details →](/ai-artifacts/einvoicing/skills/build-saft-d406-stocks.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the SAF-T D406 Informative Declaration XML

**Type:** Skill  
**Region:** romania  
**Skill ID:** `7f089117-50c7-4709-a79a-36d1e73b1b5b`

Convert accounting, ledger and invoice data into the Romanian SAF-T (D406) informative declaration XML for ANAF — OECD-based Header, MasterFiles (accounts, customers, suppliers, TaxTable, products), GeneralLedgerEntries and SourceDocuments, with monthly/quarterly cadence and nomenclature codes


[View skill details →](/ai-artifacts/einvoicing/skills/build-saft-d406.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the D300 VAT Return XML (Decont de TVA)

**Type:** Skill  
**Region:** romania  
**Skill ID:** `61a76704-d262-44ef-a1bc-7bd45c5a19a2`

Convert a VAT ledger into the Romanian D300 (Decont de TVA) XML for ANAF — output and input TVA by rate, intra-EU acquisitions and reverse-charge rows, official rand numbering, sold TVA de plata / de recuperat, and consistency with e-Factura and SAF-T


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-d300-vat-return.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a RO e-Transport Declaration XML (ANAF)

**Type:** Skill  
**Region:** romania  
**Skill ID:** `60ba2333-7dfa-4598-a655-c78bd213a3e8`

Convert a road shipment of high-fiscal-risk goods into the Romanian RO e-Transport declaration XML sent to ANAF SPV to obtain the UIT code — declaration type, CN/NC goods codes, sender/recipient, transport vehicle and transporter CUI, route, gross weight, value and validity window


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-ro-etransport.html)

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
