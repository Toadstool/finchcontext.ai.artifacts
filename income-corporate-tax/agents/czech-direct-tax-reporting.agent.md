# Agent: Czech Republic Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Czech Republic: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Czech Republic  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `110907ab-8fb8-5bdb-9d16-605a623faf21`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Czech Republic Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vytvoření přiznání k dani z příjmů právnických osob (DPPDP) ve formátu XML; Vytvoření vyúčtování daně (VYUCTSD) ve formátu XML; Vytvoření výroční zprávy v ESEF (inline XBRL); Vytvoření statistického výkazu pro ČSÚ (DANTE WEB); Založení účetní závěrky do sbírky listin.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvoření přiznání k dani z příjmů právnických osob (DPPDP) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `b15ca843-d4a8-4989-9d1d-ea7491912a92`

Převeďte daňový výpočet na české přiznání k dani z příjmů právnických osob (DPPDP) ve formátu XML pro EPO / MOJE daně a DIS+ — sestavení základu daně z výsledku hospodaření přes položky zvyšující a snižující, daňové odpisy, odpočet daňové ztráty, slevy na dani, daň aktuální sazbou (21 %), zápočet záloh, zaokrouhlení a vyřešený příklad pro elektronické podání datovou schránkou (schéma dppdp_epo2.xsd)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-dppdp-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření vyúčtování daně (VYUCTSD) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `4dc89f4a-6026-4463-a035-3d2750b3f9cc`

Převeďte roční data o sražené a zálohové dani na vyúčtování daně z příjmů ze závislé činnosti / vybírané srážkou (VYUCTSD) ve formátu XML pro EPO / MOJE daně — měsíční přehled sražené a odvedené daně, daňový bonus, roční doplatek/přeplatek, přílohy s rozpisem na poplatníky a sazby u nerezidentů, s příkladem připraveným k podání datovou schránkou (schéma vyuctsd_epo2.xsd)

[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-vyuctsd-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření výroční zprávy v ESEF (inline XBRL)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `789096f3-390b-47f1-81c3-799649442072`

Převeďte konsolidovanou výroční zprávu podle IFRS na ESEF inline XBRL (XHTML + vložený XBRL) — jednotný evropský formát pro emitenty na regulovaném trhu: značkování primárních výkazů po jednotlivých položkách a blokové značkování příloh, kontexty (období + LEI), měnové jednotky, ukotvení rozšiřujících prvků na taxonomii IFRS/ESEF, kontrola součtů ve výpočtové linkbase a validace, s příkladem pro zveřejnění (dohled ČNB)

[View skill details →](/ai-artifacts/reporting-audit/skills/build-cnb-esef-xhtml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření statistického výkazu pro ČSÚ (DANTE WEB)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `3f4fa843-300d-458d-9c5a-bdd7d96cf7bf`

Převeďte podniková data na povinný statistický výkaz pro Český statistický úřad přes DANTE WEB / Portál respondenta (změna portálu v roce 2026) — identifikace zpravodajské jednotky (IČO) a čísla výkazu, vyplnění proměnných podle definic a jednotek průzkumu (tržby, zaměstnanost, mzdy, fyzické objemy), klasifikace CZ-NACE/CZ-CPA, kontroly konzistence a sladění s účetnictvím, s příkladem a lhůtami

[View skill details →](/ai-artifacts/reporting-audit/skills/build-csu-danteweb-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Založení účetní závěrky do sbírky listin

**Type:** Skill  
**Region:** czech  
**Skill ID:** `c63e8bf6-bb75-4474-aa63-a16e52e6070f`

Sestavte elektronické podání schválené účetní závěrky do sbírky listin veřejného rejstříku (rejstříkové soudy, Ministerstvo spravedlnosti) přes datovou schránku nebo ePodatelnu — rozsah dokumentů podle velikostní kategorie a auditu (rozvaha, výkaz zisku a ztráty, příloha, výroční zpráva, zpráva auditora, rozhodnutí o rozdělení zisku), volba kanálu včetně podání jednou cestou přes správce daně, s příkladem a lhůtami (do 12 měsíců od rozvahového dne)

[View skill details →](/ai-artifacts/reporting-audit/skills/file-sbirka-listin-statements.html)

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
