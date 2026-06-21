# Agent: Czech Republic Social Security Agent

End-to-end Social Security workflow for Czech Republic. Intakes source data, runs each of the 5 Social Security skills in order, then validates, reconciles and packages the outputs for submission. Wraps: Vytvoření evidenčního listu důchodového pojištění (ELDP XML) pro ČSSZ; Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ; Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného); Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny; Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML).

**Region:** Czech Republic  
**Category:** Social Security  
**Agent ID:** `23060205-32b7-5dee-9e41-3f0163e86800`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data needed for Czech Republic Social Security (PDFs, CSVs, ledger exports, JSON). Confirm the legal entity, identifiers (tax/registration numbers) and the filing period in scope, and confirm which of the following outputs are required this cycle: Vytvoření evidenčního listu důchodového pojištění (ELDP XML) pro ČSSZ; Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ; Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného); Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny; Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvoření evidenčního listu důchodového pojištění (ELDP XML) pro ČSSZ

**Type:** Skill  
**Region:** czech  
**Skill ID:** `905621c3-f4d2-4f59-af88-227358cc957e`

Převeďte roční údaje o důchodovém pojištění zaměstnance na evidenční list důchodového pojištění (ELDP) ve formátu XML pro e-Podání ČSSZ (VREP/APEP) nebo ePortál — identifikace zaměstnavatele (IČO, variabilní symbol) a zaměstnance (rodné číslo), doby pojištění, vyměřovací základ, vyloučené doby, zosúladenie s PVPOJ, s příkladem připraveným k podání do 30. dubna

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ

**Type:** Skill  
**Region:** czech  
**Skill ID:** `ac1db4e4-a1dc-4572-ae85-61f1f2b0c739`

Převeďte nástupy a výstupy zaměstnanců na oznámení ONZ ve formátu XML pro e-Podání ČSSZ — identifikace zaměstnavatele (IČO, variabilní symbol), identifikace zaměstnance (rodné číslo nebo cizinecký identifikátor), druh činnosti, datum nástupu/skončení, účast na nemocenském pojištění, akce přihláška/odhláška/oprava, s příkladem připraveným k odeslání přes VREP/APEP nebo ePortál (lhůta 8 dní)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `da88d605-0124-4505-9362-6ee310fd8125`

Převeďte měsíční mzdová data na souhrn sociálního pojištění PVPOJ ve formátu XML pro e-Podání ČSSZ — identifikace zaměstnavatele (IČO, variabilní symbol), vyměřovací základ, výpočet pojistného (zaměstnavatel i zaměstnanci), maximální vyměřovací základ, opravy a odečty nemocenských dávek, s příkladem připraveným k odeslání přes ePortál ČSSZ (schéma PVPOJ25)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny

**Type:** Skill  
**Region:** czech  
**Skill ID:** `d3961603-4046-479c-b8bc-dd94db9e07c0`

Převeďte nástupy a výstupy zaměstnanců na hromadné oznámení zaměstnavatele (HOZ) ve formátu XML + XSD pro zdravotní pojišťovny (VZP, ČPZP, OZP…) — identifikace zaměstnavatele (IČO, číslo plátce) a zaměstnance (rodné číslo), kódy P/K (přihláška/odhláška) a změny, kategorie/důvody (státní pojištěnec, výjimky z minimálního vyměřovacího základu), jedno oznámení na pojišťovnu, elektronicky od roku 2026, s příkladem (lhůta 8 dní)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `820a83b1-0d36-4983-ae6b-38d0c0af6737`

Převeďte měsíční mzdová data na XML přehled o platbě pojistného zaměstnavatele (PPPZ) podávaný jednotlivým zdravotním pojišťovnám (VZP, ČPZP, OZP a dalším) — identifikace zaměstnavatele (IČO, číslo pojišťovny), počet zaměstnanců, úhrn vyměřovacích základů, sazba 13,5 %, výše pojistného a doplatky či přeplatky, a vyřešený příklad připravený k elektronickému podání

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & reconcile

**Type:** Custom

Run each generated output through its skill's own validation checklist. Reconcile shared figures and identifiers across the outputs (e.g. totals, tax IDs, period) so the Social Security submissions are mutually consistent. Recompute — do not trust printed totals. Flag anything ambiguous to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Package & submit

**Type:** Custom

Assemble the validated Social Security output(s) for Czech Republic. State the submission channel and statutory deadline for each, list any pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
