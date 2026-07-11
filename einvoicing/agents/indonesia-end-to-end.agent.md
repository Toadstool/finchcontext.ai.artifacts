# Agent: Indonesia End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Indonesia: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Indonesia  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `dc15228f-0282-5e69-b088-cccb21d99e8c`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Indonesia End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build e-Faktur (Faktur Pajak elektronik) XML; Build e-Bupot Unifikasi (bukti potong) XML; Build SPT Tahunan PPh Badan (Formulir 1771); Build SPT Masa PPN (Formulir 1111); Build BPJS Contribution File (Ketenagakerjaan & Kesehatan).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build e-Faktur (Faktur Pajak elektronik) XML

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `2e80580b-b41c-40cf-944e-5e8c3b0428f3`

Convert a PKP's taxable sale into the Faktur Pajak elektronik (e-Faktur) record uploaded via DJP e-Faktur / Coretax DJP — seller/buyer NPWP and NITKU, kode dan nomor seri faktur pajak, DPP and PPN under the current 12% statutory / 11-12 DPP-base rate mechanism, PPnBM, header reconciliation, and the approval code and QR returned on validation.


[View skill details →](/ai-artifacts/einvoicing/skills/build-e-faktur-pajak-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build e-Bupot Unifikasi (bukti potong) XML

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `51d1406e-c3d4-4b11-80f6-4eefbcf913d9`

Convert withholding-tax data into e-Bupot Unifikasi electronic bukti potong for PPh Pasal 23, 26, 4 ayat (2) and 15 and roll them into the consolidated SPT Masa PPh Unifikasi filed via DJP / Coretax — kode objek pajak, penghasilan bruto, tarif, PPh dipotong, the higher non-NPWP rate, P3B treaty handling, and SKB/DTP facilities.


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-e-bupot-unifikasi-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build SPT Tahunan PPh Badan (Formulir 1771)

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `3e202405-62f0-4c7d-89a5-1d50d3400402`

Convert a company's annual financials and koreksi fiskal into the SPT Tahunan PPh Badan formulir 1771 corporate return filed as e-SPT / e-Form via DJP / Coretax — penghasilan neto fiskal, kompensasi kerugian, penghasilan kena pajak, PPh terutang at the 22% rate or Pasal 31E / 0,5% facility, kredit pajak PPh 22/23/24/25, and the PPh Pasal 29 / 28A settlement.


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-spt-tahunan-badan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build SPT Masa PPN (Formulir 1111)

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `b3689f11-136b-43e5-a841-8b7647436894`

Convert a PKP's monthly output and input VAT into the SPT Masa PPN formulir 1111 return filed via DJP / Coretax — faktur keluaran (PPN keluaran) in A1/A2, creditable and non-creditable faktur masukan (PPN masukan) in B1/B2/B3, the induk 1111 kurang/lebih bayar settlement, and kompensasi or restitusi handling.


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-spt-masa-ppn.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build BPJS Contribution File (Ketenagakerjaan & Kesehatan)

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `06e404ac-7796-4260-94cb-228360983a86`

Convert monthly payroll into the BPJS contribution file for BPJS Ketenagakerjaan (JHT, JP, JKK, JKM) and BPJS Kesehatan submitted via SIPP Online and e-Dabu — reported upah with JP and Kesehatan wage ceilings, JKK risk-class rates, and the iuran split between tenaga kerja and pemberi kerja reconciled to the virtual-account total.


[View skill details →](/ai-artifacts/payroll/skills/build-bpjs-contribution-file.html)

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
