# Agent: Spain Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Spain: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Spain  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `98833621-fede-5c81-afbe-128ac2b900bf`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Spain Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Modelo 111 Quarterly Withholding Return; Build the Modelo 190 Annual Withholding Summary; Build the Modelo 200 Corporate Tax Return; Build a Spain Personal Tax-Optimization Plan (JSON); Build Cuentas Anuales XBRL (Registro Mercantil).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Modelo 111 Quarterly Withholding Return

**Type:** Skill  
**Region:** spain  
**Skill ID:** `d3ff0f71-7bec-48c0-8a5a-3b37667ed55b`

Convert quarterly payroll and professional-fee withholding into the AEAT Modelo 111 casilla dataset — trabajo and actividades blocks recomputed from the per-person ledger


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-modelo-111.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Modelo 190 Annual Withholding Summary

**Type:** Skill  
**Region:** spain  
**Skill ID:** `764b0d28-e1ab-421c-b6af-606fa7dbd475`

Convert the year's per-perceptor withholding ledger into the AEAT Modelo 190 fixed-width file — clave/subclave records reconciled to the four Modelo 111 quarters


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-modelo-190.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Modelo 200 Corporate Tax Return

**Type:** Skill  
**Region:** spain  
**Skill ID:** `e944e230-5987-44b3-8ded-39a025ec1760`

Convert annual accounts and tax adjustments into the AEAT Modelo 200 (Impuesto sobre Sociedades) return dataset — resultado contable to base imponible bridge, ajustes extracontables, tipo de gravamen, deducciones, retenciones y pagos fraccionados


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-modelo-200.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Spain Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `ef113ca3-ef60-4441-bd86-0ae8ff0bae0b`

Convert a Spanish taxpayer’s income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers (pension plans, Beckham regime, donations, reinvestment) with Ley 35/2006 basis, estimated saving and deadline.


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-spain-tax-optimization-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Cuentas Anuales XBRL (Registro Mercantil)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `21d2ef23-39d1-444e-96bf-2e8539210561`

Convert annual accounts into the Cuentas Anuales XBRL instance (taxonomía PGC) for the depósito digital de cuentas at the Registro Mercantil — schemaRef, period/entity contexts, EUR unit and Balance / Pérdidas y Ganancias facts with the Activo = Patrimonio Neto + Pasivo balance check and prior-year comparatives


[View skill details →](/ai-artifacts/reporting-audit/skills/build-cuentas-anuales-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
