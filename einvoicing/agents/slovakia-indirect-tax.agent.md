# Agent: Slovakia Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Slovakia: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Slovakia  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `4cc2f26b-37b0-5eae-86fb-ab8341817771`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Slovakia Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generovať faktúru EN 16931 UBL vo formáte XML (Peppol / IS EFA); Vytvorenie daňového priznania k DPH vo formáte XML; Vytvorenie hlásenia Intrastat-SK vo formáte XML; Vytvorenie XML kontrolného výkazu DPH (KVDPH); Vytvorenie súhrnného výkazu k DPH (SVDPH XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generovať faktúru EN 16931 UBL vo formáte XML (Peppol / IS EFA)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `1a950c8c-7be3-4419-8187-b7dd49cadf2f`

Preveďte bežné fakturačné údaje na platnú faktúru EN 16931 UBL 2.1 (Peppol BIS Billing 3.0) pre slovenské B2G podanie do IS EFA a B2B výmenu cez Peppol — identifikátory customization/profile, mapovanie strán/riadkov/daní, kódy kategórií DPH, pravidlá výpočtu a vyriešený príklad pripravený na schematronovú validáciu


[View skill details →](/ai-artifacts/einvoicing/skills/generate-en16931-ubl-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvorenie daňového priznania k DPH vo formáte XML

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `b8f0c3a6-5d12-4e9b-8a47-2c6f1e0d9b35`

Preveďte evidenciu DPH na slovenské daňové priznanie k DPH vo formáte XML pre Finančnú správu (eDane) — DPH na výstupe v základnej a zníženej sadzbe, nadobudnutie z EÚ a reverse charge, odpočítanie dane (plné/pomerné/koeficient), výpočet vlastnej daňovej povinnosti alebo nadmerného odpočtu, zosúladenie s kontrolným výkazom (KVDPH) a súhrnným výkazom (SVDPH), s vyriešeným príkladom


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-dphv-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvorenie hlásenia Intrastat-SK vo formáte XML

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `4d015a18-0383-4297-b681-cd06b64bdbdb`

Preveďte pohyby tovaru v rámci EÚ na hlásenie Intrastat-SK vo formáte XML pre Finančnú správu (štatistika pre Štatistický úrad SR) — prijatie a odoslanie, kódy tovaru podľa kombinovanej nomenklatúry (CN8), členský štát a krajina pôvodu, druh obchodu, druh dopravy, čistá hmotnosť a doplnková merná jednotka, fakturovaná a štatistická hodnota, prah oslobodenia, mesačné a negatívne hlásenie a zosúladenie s DPHv/SVDPH, s vyriešeným príkladom


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-intrastat-sk-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvorenie XML kontrolného výkazu DPH (KVDPH)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `6f1d9d37-ff78-4a29-aa41-2ac73a50fc78`

Preveďte podrobné transakcie DPH na kontrolný výkaz DPH (KVDPH) vo formáte XML pre Finančnú správu (eDane) — sekcie A.1/A.2/B.1/B.2/B.3/C/D, základ dane a DPH podľa sadzby, agregované zjednodušené faktúry, opravné a dodatočné výkazy a zosúladenie s daňovým priznaním k DPH, s vyriešeným príkladom (schéma KVDPHv25 platná od 1.1.2025)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-kvdph-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvorenie súhrnného výkazu k DPH (SVDPH XML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `2755d0c5-7c80-46a0-abb2-b1af7306bf23`

Preveďte záznamy o intrakomunitárnych dodaniach na súhrnný výkaz k DPH (SVDPH) vo formáte XML pre Finančnú správu (eDane) — IČ DPH dodávateľa a obdobie (mesiac/štvrťrok), riadky podľa IČ DPH odberateľa a kódu transakcie (0=tovar, 1=trojstranný obchod ako prvý odberateľ, 2=služby), agregácia hodnôt na odberateľa, voľba štvrťročného obdobia pri prahu 50 000 EUR, riadny/opravný/dodatočný výkaz a zosúladenie s DPHv a KVDPH, s vyriešeným príkladom (schéma SVDPHv20)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-svdph-xml.html)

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
