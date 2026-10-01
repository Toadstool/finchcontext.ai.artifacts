# Agent: Italy Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Italy: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Italy  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `14abda8c-0564-5711-a2ad-bd29728d137d`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Italy Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build F24 Delega di Pagamento (Telematico); Build the Italian FTT (Tobin Tax) Declaration; Build an Italy Personal Tax-Optimization Plan (JSON); Build the Modello 770 Withholding Return; Build Bilancio d'Esercizio XBRL (Registro delle Imprese).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build F24 Delega di Pagamento (Telematico)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `a586ece1-c72e-4385-a889-48b463680596`

Convert tax and contribution amounts due into the F24 delega di pagamento (modello F24 telematico) with the correct codici tributo / causali contributo, transmitted via Entratel/Fisconline for unified payment of imposte and contributi and the compensazione of crediti

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-f24-delega-pagamento.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Italian FTT (Tobin Tax) Declaration

**Type:** Skill  
**Region:** italy  
**Skill ID:** `9a11a8ca-daa6-47b1-8255-6637ad3bcbfd`

Convert in-scope transactions into the Italian FTT return (Modello FTT) — share-transfer component (0.1%/0.2%) on net daily balances, derivative fixed tariffs, HFT component, exemptions, and a worked example

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-ftt-tobin-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an Italy Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `d84c2df2-bd2e-4235-9852-696caf53a1b4`

Convert an Italian taxpayer’s income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers (regime forfettario, cedolare secca, previdenza, impatriati) with their statutory basis (TUIR and special laws), estimated saving and deadline.

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-italy-tax-optimization-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Modello 770 Withholding Return

**Type:** Skill  
**Region:** italy  
**Skill ID:** `96c8549f-a9a8-43df-99d2-3a25ca98ff5a`

Convert the year's withholding ledger and F24 payments into the Modello 770 quadri (ST, SV, SX) — every period × codice tributo row balanced and reconciled to the CU certifications

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-modello-770.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Bilancio d'Esercizio XBRL (Registro delle Imprese)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `381ea8a8-53a6-4ee7-a8f9-2a7c0db8de96`

Convert annual financial statements into the Bilancio d'esercizio XBRL instance (tassonomia XBRL Italia, itcc-ci — Stato Patrimoniale, Conto Economico, Nota Integrativa, Rendiconto Finanziario) for deposit at the Registro delle Imprese via InfoCamere (DIRE / Webtelemaco)

[View skill details →](/ai-artifacts/reporting-audit/skills/build-bilancio-xbrl.html)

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
