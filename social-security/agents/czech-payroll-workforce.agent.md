# Agent: Czech Republic Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Czech Republic: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Czech Republic  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 5  
**Agent ID:** `292ba647-45ea-53f0-8558-d42e3bc7fb58`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Czech Republic Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vytvoření evidenčního listu důchodového pojištění (ELDP XML) pro ČSSZ; Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ; Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného); Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny; Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvoření evidenčního listu důchodového pojištění (ELDP XML) pro ČSSZ

**Type:** Skill  
**Region:** czech  
**Skill ID:** `905621c3-f4d2-4f59-af88-227358cc957e`

Převeďte roční údaje o důchodovém pojištění zaměstnance na evidenční list důchodového pojištění (ELDP) ve formátu XML pro e-Podání ČSSZ (VREP/APEP) nebo ePortál — identifikace zaměstnavatele (IČO, variabilní symbol) a zaměstnance (rodné číslo), doby pojištění, vyměřovací základ, vyloučené doby, zosúladenie s PVPOJ, s příkladem připraveným k podání do 30. dubna


[View skill details →](/ai-artifacts/social-security/skills/build-cssz-eldp-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ

**Type:** Skill  
**Region:** czech  
**Skill ID:** `ac1db4e4-a1dc-4572-ae85-61f1f2b0c739`

Převeďte nástupy a výstupy zaměstnanců na oznámení ONZ ve formátu XML pro e-Podání ČSSZ — identifikace zaměstnavatele (IČO, variabilní symbol), identifikace zaměstnance (rodné číslo nebo cizinecký identifikátor), druh činnosti, datum nástupu/skončení, účast na nemocenském pojištění, akce přihláška/odhláška/oprava, s příkladem připraveným k odeslání přes VREP/APEP nebo ePortál (lhůta 8 dní)


[View skill details →](/ai-artifacts/social-security/skills/build-cssz-onz-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `da88d605-0124-4505-9362-6ee310fd8125`

Převeďte měsíční mzdová data na souhrn sociálního pojištění PVPOJ ve formátu XML pro e-Podání ČSSZ — identifikace zaměstnavatele (IČO, variabilní symbol), vyměřovací základ, výpočet pojistného (zaměstnavatel i zaměstnanci), maximální vyměřovací základ, opravy a odečty nemocenských dávek, s příkladem připraveným k odeslání přes ePortál ČSSZ (schéma PVPOJ25)


[View skill details →](/ai-artifacts/social-security/skills/build-cssz-pvpoj-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny

**Type:** Skill  
**Region:** czech  
**Skill ID:** `d3961603-4046-479c-b8bc-dd94db9e07c0`

Převeďte nástupy a výstupy zaměstnanců na hromadné oznámení zaměstnavatele (HOZ) ve formátu XML + XSD pro zdravotní pojišťovny (VZP, ČPZP, OZP…) — identifikace zaměstnavatele (IČO, číslo plátce) a zaměstnance (rodné číslo), kódy P/K (přihláška/odhláška) a změny, kategorie/důvody (státní pojištěnec, výjimky z minimálního vyměřovacího základu), jedno oznámení na pojišťovnu, elektronicky od roku 2026, s příkladem (lhůta 8 dní)


[View skill details →](/ai-artifacts/social-security/skills/build-zp-hoz-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `820a83b1-0d36-4983-ae6b-38d0c0af6737`

Převeďte měsíční mzdová data na XML přehled o platbě pojistného zaměstnavatele (PPPZ) podávaný jednotlivým zdravotním pojišťovnám (VZP, ČPZP, OZP a dalším) — identifikace zaměstnavatele (IČO, číslo pojišťovny), počet zaměstnanců, úhrn vyměřovacích základů, sazba 13,5 %, výše pojistného a doplatky či přeplatky, a vyřešený příklad připravený k elektronickému podání


[View skill details →](/ai-artifacts/social-security/skills/build-zp-pppz-xml.html)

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
