# Agent: India Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for India: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** India  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 6  
**Agent ID:** `e5969ddc-535e-5cd3-b416-bd817eba0d87`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the India Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate GST E-Invoice IRN JSON (NIC INV-01); Build E-Way Bill (EWB) JSON; Build GSTR-1 JSON (Outward Supplies Return); Build GSTR-3B JSON (Summary Return); Build the GSTR-9 Annual Return JSON; Reconcile GSTR-2B Against the Purchase Register.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate GST E-Invoice IRN JSON (NIC INV-01)

**Type:** Skill  
**Region:** india  
**Skill ID:** `c3cda8a3-75ee-46c5-9ba2-685307257ce6`

Convert ordinary B2B/SEZ/export invoice data into the NIC e-invoice JSON (GST INV-01 schema) submitted to the Invoice Registration Portal (IRP) to obtain a 64-character IRN and signed QR code — GSTIN and state codes, document details, item list with HSN/SAC and UQC, CGST/SGST vs IGST by supply type, value details, intra/inter-state tax rules, and a worked request/response example with the returned IRN and signed QR


[View skill details →](/ai-artifacts/einvoicing/skills/generate-gst-einvoice-irn-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build E-Way Bill (EWB) JSON

**Type:** Skill  
**Region:** india  
**Skill ID:** `9dfa03bc-0fa1-444f-8fbe-6980917ee27f`

Convert consignment and transport data into the NIC E-Way Bill JSON for the e-Way Bill portal (ewaybillgst.gov.in) — Part A supplier/recipient, document, HSN, taxable value and IGST vs CGST+SGST, Part B transporter ID, transport mode, distance and vehicle, the consignment-value > ₹50,000 threshold, validity at roughly one day per 200 km, and a worked request/response example returning the EWB number and validity


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-eway-bill-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build GSTR-1 JSON (Outward Supplies Return)

**Type:** Skill  
**Region:** india  
**Skill ID:** `a8cabff5-fa9c-42a1-86f1-7a16edaa1a80`

Convert a period's sales data into the GSTR-1 offline-utility JSON for the GST portal (gst.gov.in) — sectioned into b2b, b2cl, b2cs, cdnr, exp, hsn, nil and doc_issue, with gstin and fp (MMYYYY), recipient-wise invoices, inter/intra-state tax split (iamt vs camt+samt), B2CL vs B2CS classification, HSN-wise summary, e-invoice auto-population reconciliation, and a worked example filed monthly or quarterly under QRMP


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-gstr1-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build GSTR-3B JSON (Summary Return)

**Type:** Skill  
**Region:** india  
**Skill ID:** `0e9bba77-e57f-41de-b7a5-ae9191f698e3`

Convert summary GST figures into the GSTR-3B offline-utility JSON for the GST portal — Table 3.1 outward and inward reverse-charge supplies, Table 3.2 inter-state to unregistered/composition/UIN, Table 4 eligible ITC reconciled to GSTR-2B, Table 5 exempt/non-GST inward, and Table 6.1 tax payment with IGST-first set-off, net cash per head, interest and late fee, and a worked example filed monthly or quarterly under QRMP


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-gstr3b-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the GSTR-9 Annual Return JSON

**Type:** Skill  
**Region:** india  
**Skill ID:** `dd234855-057c-4794-882f-0f58b7d3f800`

Convert the year's GST data into the GSTR-9 offline-utility JSON — table-wise mapping from GSTR-1/3B, ITC tables 6-8, prior-year amendments tables 10-13, late-fee, and the gstin/fp/gt fields


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-gstr9-json.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Reconcile GSTR-2B Against the Purchase Register

**Type:** Skill  
**Region:** india  
**Skill ID:** `d51a23bf-5183-449e-8169-8749cf2a2af6`

Convert a GSTR-2B JSON and purchase register into an ITC reconciliation report (JSON) — invoice-level matching, mismatch categories, ineligible ITC under section 17(5), vendor follow-up list, and GSTR-3B Table 4 figures


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/reconcile-gstr2b-itc.html)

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
