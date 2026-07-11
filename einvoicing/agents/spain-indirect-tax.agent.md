# Agent: Spain Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Spain: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Spain  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 7  
**Agent ID:** `5d880eaf-56e2-5407-9c43-32c6a124779c`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Spain Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build TicketBAI Invoice XML (País Vasco); Build VERI*FACTU Invoicing Record XML (RD 1007/2023); Generate Facturae 3.2.2 e-Invoice XML (FACe); Build the Modelo 303 VAT Return; Build the Modelo 349 EC Sales List; Build SII Libro Registro de Facturas Emitidas XML; Build SII Libro Registro de Facturas Recibidas XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build TicketBAI Invoice XML (País Vasco)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `ece5ca77-ce27-48cc-aeb7-5f47252d12d9`

Convert an issued invoice into a TicketBAI XML for the Basque Country anti-fraud invoicing obligation (Haciendas Forales de Bizkaia, Gipuzkoa y Araba) — Cabecera/Sujetos, Factura with DesgloseIVA, HuellaTBai encadenamiento and Software block, ready for XAdES signature and the TBAI/QR identifier


[View skill details →](/ai-artifacts/einvoicing/skills/build-ticketbai-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build VERI*FACTU Invoicing Record XML (RD 1007/2023)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `46b46b3e-c66b-4b5f-89e1-e795a6b9770c`

Convert an issued invoice into a VERI*FACTU RegistroAlta XML for the AEAT anti-fraud invoicing system (SIF, RD 1007/2023 / Orden HAC/1177/2024) — IDFactura, Desglose with CalificacionOperacion and CuotaRepercutida, Encadenamiento hash chain, SistemaInformatico, and the SHA-256 Huella


[View skill details →](/ai-artifacts/einvoicing/skills/build-verifactu-registro-alta-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Generate Facturae 3.2.2 e-Invoice XML (FACe)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `7002e985-bc93-40bb-85ea-9670a2778d21`

Convert invoice data into the Spanish Facturae 3.2.2 electronic-invoice XML used for B2G submission through the FACe general entry point (and B2B) — FileHeader/Batch totals, SellerParty/BuyerParty TaxIdentification, DIR3 AdministrativeCentres, TaxesOutputs IVA and InvoiceTotals, ready for XAdES signature


[View skill details →](/ai-artifacts/einvoicing/skills/generate-facturae-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Modelo 303 VAT Return

**Type:** Skill  
**Region:** spain  
**Skill ID:** `2e17e516-0371-43f2-a648-6e5c179a1f68`

Convert a VAT ledger into the AEAT Modelo 303 periodic VAT self-assessment box (casillas) dataset — IVA devengado by rate, intra-EU and reverse-charge boxes, deductible input VAT, resultado a ingresar/compensar/devolver, and SII reconciliation


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-modelo-303.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Modelo 349 EC Sales List

**Type:** Skill  
**Region:** spain  
**Skill ID:** `73e4b727-9055-46da-9919-4ceea0a835bf`

Convert intra-EU transactions into the AEAT Modelo 349 recapitulative statement XML — clave de operación keys (E/A/T/S/I), per-counterparty NIF-IVA rows, periodo and rectificaciones, and Modelo 303 reconciliation


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-modelo-349.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build SII Libro Registro de Facturas Emitidas XML

**Type:** Skill  
**Region:** spain  
**Skill ID:** `75c81341-26ad-4fe3-a082-08ecc1f4b73b`

Convert issued-invoice records into the AEAT SII SuministroLRFacturasEmitidas XML — the near-real-time issued-invoice VAT ledger sent to the Agencia Tributaria within ~4 business days, with Cabecera/Titular, PeriodoLiquidacion, IDFactura, TipoFactura, ClaveRegimenEspecialOTrascendencia and DesgloseIVA CuotaRepercutida


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-sii-facturas-emitidas-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build SII Libro Registro de Facturas Recibidas XML

**Type:** Skill  
**Region:** spain  
**Skill ID:** `9c6b7127-f8aa-4f8a-8c1b-24614756478e`

Convert received-invoice (purchase) records into the AEAT SII SuministroLRFacturasRecibidas XML — the near-real-time purchases VAT ledger due within ~4 business days of the FechaRegContable, with PeriodoLiquidacion, supplier IDFactura, DesgloseIVA CuotaSoportada and the CuotaDeducible (which may differ under prorrata)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-sii-facturas-recibidas-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
