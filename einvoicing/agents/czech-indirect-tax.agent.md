# Agent: Czech Republic Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Czech Republic: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Czech Republic  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 5  
**Agent ID:** `f1f52f36-e69e-5418-8de4-93960ef580e5`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Czech Republic Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vygenerovat fakturu ISDOC ve formátu XML; Vytvoření přiznání k DPH (DPHDP3) ve formátu XML; Vytvoření kontrolního hlášení (DPHKH1) ve formátu XML; Vytvoření výkazu Intrastat (XML); Vytvořit souhrnné hlášení (Souhrnné hlášení XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vygenerovat fakturu ISDOC ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `94874fa6-e7b9-4156-8cce-d61cdc16bc14`

Převeďte běžná fakturační data na platnou českou XML fakturu ISDOC 6.0.1 — jmenný prostor a struktura dokumentu, mapování polí stran/řádků/daní, zpracování IČO a DIČ, pravidla výpočtu částek a vyřešený příklad připravený k validaci proti ISDOC XSD a tuzemské výměně


[View skill details →](/ai-artifacts/einvoicing/skills/generate-isdoc-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření přiznání k DPH (DPHDP3) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `6a2d4e8c-1b39-4f7a-9d05-3e8c7b2a1f64`

Převeďte evidenci DPH na české přiznání k DPH (DPHDP3) ve formátu XML pro EPO / MOJE daně — řádky pro tuzemská plnění v základní a snížené sazbě, pořízení z EU a reverse charge, nárok na odpočet (plný/poměrný/krácený koeficientem), výpočet daňové povinnosti (ř.64) nebo nadměrného odpočtu (ř.65), zosúladenie s kontrolním a souhrnným hlášením, s příkladem (schéma dphdp3_epo2.xsd)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-dphdp3-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření kontrolního hlášení (DPHKH1) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `f62684c6-138f-4f11-90b7-19db07655a60`

Převeďte transakční evidenci DPH na české kontrolní hlášení (DPHKH1) ve formátu XML pro EPO / MOJE daně — oddíly A.1–A.5 a B.1–B.3 podle prahu 10 000 Kč, identifikace odběratele/dodavatele (DIČ), evidenční číslo daňového dokladu, DUZP, základ a daň podle sazby, kontrolní součty oddílu C a zosúladenie s přiznáním DPHDP3, s příkladem (schéma dphkh1_epo2.xsd)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-dphkh1-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření výkazu Intrastat (XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `2587c8a7-6dc1-4e09-8b50-fbc33914da5f`

Převeďte vnitrounijní pohyby zboží na český výkaz pro Intrastat ve formátu XML pro InstatOnline / InstatDesk Celní správy (statistiku zpracovává ČSÚ) — samostatné výkazy pro přijetí a odeslání, kódy KN (CN8), partnerský stát a země původu, kód transakce, čistá hmotnost a doplňková měrná jednotka, fakturovaná a statistická hodnota v Kč, prahy a zjednodušení, s příkladem (lhůta 12. pracovní den)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-intrastat-cz-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvořit souhrnné hlášení (Souhrnné hlášení XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `d92f7241-a898-45e1-aba1-5120639d36bf`

Převeďte záznamy o plněních v rámci EU na XML souhrnného hlášení (EC Sales List) pro elektronické podání přes EPO / MOJE daně Finanční správy — identifikace plátce a DIČ, řádky podle pořizovatele s kódem plnění, DIČ odběratele v jiném členském státě, počet plnění a úhrn hodnot, kontrola na přiznání k DPH, a vyřešený příklad


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-souhrnne-hlaseni-xml.html)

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
