# Agent: Slovakia Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Slovakia: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Slovakia  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 5  
**Agent ID:** `f2d102e6-471c-54fe-a377-b6d8de1aa5ae`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Slovakia Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vytvorenie oznámenia zamestnávateľa o poistencoch (XML) pre zdravotnú poisťovňu; Vytvorenie výkazu preddavkov na poistné (dávka 514 XML) pre zdravotnú poisťovňu; Vytvoriť mesačný výkaz poistného (Sociálna poisťovňa MVP XML); Vytvorenie registračného listu fyzickej osoby (RLFO XML) pre Sociálnu poisťovňu; Vytvorenie výkazu poistného a príspevkov (VPP XML) pre Sociálnu poisťovňu.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvorenie oznámenia zamestnávateľa o poistencoch (XML) pre zdravotnú poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `68a96266-a367-4ee6-ab08-fdbda47bf51e`

Preveďte udalosti vzniku, zániku a zmeny zdravotného poistenia zamestnancov na oznámenie zamestnávateľa o poistencoch vo formáte XML pre zdravotné poisťovne VšZP, Dôvera a Union cez ePobočku — identifikácia zamestnávateľa a poistenca (rodné číslo), kód udalosti a dátum udalosti, kategória platiteľa poistného, samostatné oznámenie pre každú poisťovňu, lehota (spravidla 8 dní) a nadväznosť na výkaz preddavkov (dávka 514), s vyriešeným príkladom


[View skill details →](/ai-artifacts/health-insurance/skills/build-zp-oznamenie-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvorenie výkazu preddavkov na poistné (dávka 514 XML) pre zdravotnú poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `ad5db7f2-430d-4d4f-830f-845c0770356d`

Preveďte mesačnú mzdovú agendu na výkaz preddavkov na poistné (dávka 514) vo formáte XML pre zdravotné poisťovne VšZP, Dôvera a Union cez ePobočku — identifikácia zamestnávateľa a poistenca (rodné číslo), vymeriavací základ a sadzba, preddavok zamestnanca a zamestnávateľa, znížená sadzba pre osoby so zdravotným postihnutím, samostatný výkaz pre každú poisťovňu a súčty splatné, s vyriešeným príkladom


[View skill details →](/ai-artifacts/health-insurance/skills/build-zp-vpp-vszp-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoriť mesačný výkaz poistného (Sociálna poisťovňa MVP XML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `de64be03-1c7c-4d90-8cdb-1a12e59f1961`

Preveďte mesačné mzdové údaje na XML mesačný výkaz poistného a príspevkov (MVP) na elektronické podanie do Sociálnej poisťovne cez portál e-Služby — identifikácia zamestnávateľa (IČO, variabilný symbol), riadky zamestnancov s rodným číslom, vymeriavacie základy a sadzby jednotlivých fondov, podiel zamestnanca a zamestnávateľa, kontrola súčtov a vyriešený príklad


[View skill details →](/ai-artifacts/social-security/skills/build-socpoist-mvp-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvorenie registračného listu fyzickej osoby (RLFO XML) pre Sociálnu poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `af90439f-ac28-4008-a2ce-1eb41f41975e`

Preveďte prihlášky, odhlášky a zmeny zamestnancov na registračný list fyzickej osoby (RLFO) vo formáte XML pre e-Služby Sociálnej poisťovne — identifikácia zamestnávateľa (IČO, odvodové číslo), identifikácia zamestnanca (rodné číslo/BIČ), druh poistenia a typ právneho vzťahu (vrátane dohôd DoVP/DoPČ/DoBPŠ), dátum vzniku/zániku poistenia, príznaky poistení (NP/DP/PvN/GP/UP) a vyriešený príklad pripravený na odoslanie (schéma v2026 platná od 1.11.2025)


[View skill details →](/ai-artifacts/social-security/skills/build-socpoist-rlfo-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvorenie výkazu poistného a príspevkov (VPP XML) pre Sociálnu poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `79f1ebd6-5e36-439b-85e5-cdfdbd6a844c`

Preveďte nepravidelné a obdobné príjmy na výkaz poistného a príspevkov (VPP) vo formáte XML pre e-Služby Sociálnej poisťovne — identifikácia zamestnávateľa (IČO, odvodové číslo) a poistenca (rodné číslo/BIČ), priznané obdobie, vymeriavací základ, príspevky podľa jednotlivých fondov (starobné, invalidné, nemocenské, poistenie v nezamestnanosti, garančné, úrazové, rezervný fond) s rozdelením na zamestnanca a zamestnávateľa, maximálny vymeriavací základ a súčty splatné, s vyriešeným príkladom (schéma v2026)


[View skill details →](/ai-artifacts/social-security/skills/build-socpoist-vpp-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
