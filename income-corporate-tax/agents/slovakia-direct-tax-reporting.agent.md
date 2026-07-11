# Agent: Slovakia Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Slovakia: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Slovakia  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 4  
**Agent ID:** `767e84dc-5e7e-545f-bef8-766f4748bfe2`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Slovakia Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vytvorenie daňového priznania k dani z príjmov právnickej osoby (DPPO XML); Vytvorenie výročnej finančnej správy v ESEF (Inline XBRL / XHTML); Vyplnenie štatistického výkazu ŠÚ SR (elektronický zber); Podať účtovnú závierku (Register účtovných závierok).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvorenie daňového priznania k dani z príjmov právnickej osoby (DPPO XML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `36d98405-8562-459d-9d42-1682071e0d37`

Preveďte ročnú daňovú kalkuláciu spoločnosti na daňové priznanie k dani z príjmov právnickej osoby (DPPO) vo formáte XML pre Finančnú správu (eDane) — DIČ, IČO, zdaňovacie obdobie a SK NACE, výsledok hospodárenia, pripočítateľné a odpočítateľné položky, odpočet daňovej straty, základ dane a daň podľa platnej sadzby za rok 2025, úľavy a zápočet dane, preddavky a vysporiadanie na úhradu/preplatok a zosúladenie s účtovnou závierkou v RÚZ, s vyriešeným príkladom


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-dppo-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvorenie výročnej finančnej správy v ESEF (Inline XBRL / XHTML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `24bd230d-0e21-422d-ac68-2d7d4a8674d0`

Preveďte konsolidovanú výročnú finančnú správu emitenta podľa IFRS na jednotný európsky elektronický formát ESEF — Inline XBRL v dokumente XHTML s taxonómiou ESEF/IFRS 2025 — pre zverejnenie a podanie Národnej banke Slovenska (dohľad nad emitentmi / OAM); identifikátor LEI, obdobie a kontexty, detailné označkovanie hlavných konsolidovaných výkazov a blokové označkovanie poznámok, ukotvenie rozšírení taxonómie, jednotky EUR a validácia, s vyriešeným príkladom (lehota podľa smernice o transparentnosti)


[View skill details →](/ai-artifacts/reporting-audit/skills/build-nbs-esef-xhtml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vyplnenie štatistického výkazu ŠÚ SR (elektronický zber)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `da0531d3-d904-4a3b-b82b-59d70e2a68ef`

Preveďte podnikové údaje na predpísaný štatistický výkaz (spravodajskou jednotkou vyplňovaný elektronický dotazník) pre Štatistický úrad SR cez portál zber.statistics.sk — identifikácia spravodajskej jednotky (IČO, kód výkazu, sledované obdobie, periodicita), oddiely a ukazovatele v predpísaných jednotkách, klasifikácie SK NACE a územie, kontrolné súčty a krížové kontroly a povinné podanie podľa Programu štátnych štatistických zisťovaní, s vyriešeným príkladom


[View skill details →](/ai-artifacts/reporting-audit/skills/build-susr-statistical-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Podať účtovnú závierku (Register účtovných závierok)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `1872de6d-1cf7-4c05-886a-43d0771c7221`

Preveďte ročnú účtovnú závierku spoločnosti na štruktúrované elektronické podanie do Registra účtovných závierok (RÚZ) — centrálneho registra, kam všetky účtovné jednotky ukladajú svoje závierky — súvaha, výkaz ziskov a strát a poznámky, identifikácia jednotky (IČO, DIČ) a účtovné obdobie, typ závierky, kontrola súčtov a vyriešený príklad


[View skill details →](/ai-artifacts/reporting-audit/skills/file-ruz-financial-statements.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
