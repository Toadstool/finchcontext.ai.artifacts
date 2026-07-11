# Agent: Czech Republic Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Czech Republic: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Czech Republic  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 5  
**Agent ID:** `292ba647-45ea-53f0-8558-d42e3bc7fb58`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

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


**Full skill instructions — Vytvoření evidenčního listu důchodového pojištění (ELDP XML) pro ČSSZ:**

# Build Czech Pension Record Sheet (ELDP XML) for ČSSZ

## Skill: Convert annual per-employee pension data into an ELDP record

**Region:** Czech Republic (Česká republika)
**Category:** Social security — Důchodové pojištění (ELDP)
**Does:** Takes a year's per-employee pension-insurance data and assembles the **ELDP (evidenční list důchodového pojištění / pension record sheet)** XML for electronic filing through the **ČSSZ e-Podání** (VREP/APEP) or **ePortál ČSSZ**.
**Spec:** ČSSZ **ELDP** XML schema (e-Podání ELDP, current version)

> The ELDP records, **per employee per year**, the periods of pension insurance, the **assessment base (vyměřovací základ)** and **excluded periods (vyloučené doby)** that the pension authority uses to calculate future pension entitlement. One ELDP is produced for each insured employee; it is filed electronically to ČSSZ. Element names below follow the ELDP form, not a verbatim XSD.

---

## When this applies

- Employers file an ELDP for each pension-insured employee, generally by **30 April** of the following year, or **within 1 month** of ending the insured activity / employment.
- A **corrective (opravný)** ELDP supersedes a previously submitted record for the same employee and period.

---

## Structure (ELDP → XML)

```
Header        employer ID (IČO + variabilní symbol), record type (řádný/opravný), year
Employee       rodné číslo (or foreign identifier), name, date of birth, place of birth
Insurance line(s):
   od–do        period of pension insurance within the year (from–to)
   kód          activity/relationship code (druh činnosti)
   VZ           assessment base (vyměřovací základ) for the period
   dny          days of insurance / excluded days (vyloučené doby)
   doby         additional periods (sickness, parental, etc.) as coded
Address + declaration   submitter, date; copy provided to employee
```

---

## Data rules

- Report the **assessment base (vyměřovací základ)** matching the social-security premium base used in the PVPOJ summaries for the year.
- **Vyloučené doby (excluded periods)** — e.g. sickness, nursing, unpaid leave — reduce the days counted and must be coded per ČSSZ rules so they do not depress the future pension calculation.
- Use the correct **rodné číslo** (birth number) or the foreign-person identifier; an incorrect identifier causes rejection.
- One ELDP per employee per calendar year (split into lines if codes/periods change mid-year); the employee receives a copy.
- Reconcile annual assessment bases across ELDP and the year's PVPOJ filings. Amounts in **CZK**.

---

## Worked example (outline)

```
Header: IČO=12345678, VS=..., year 2025, type=řádný
Employee: RČ=8001011234, Jan Novák, DOB 1980-01-01
Line: od 2025-01-01 do 2025-12-31, kód=1 (zaměstnání)
   VZ 600,000 CZK ; days 365 ; vyloučené doby 14 (sickness)
```

Emitted as an ELDP XML and submitted via VREP/APEP or ePortál ČSSZ; a copy is handed to the employee.

---

## Validation checklist

- [ ] Current **ELDP e-Podání schema** used; type (řádný/opravný) correct
- [ ] Employer IČO + variabilní symbol correct; record per employee per year
- [ ] Rodné číslo / foreign identifier valid
- [ ] Assessment base reconciles with the year's PVPOJ summaries
- [ ] Vyloučené doby coded correctly; days of insurance consistent with periods
- [ ] CZK amounts; filed by 30 April (or within 1 month of ending activity); employee copy provided

---

*Last updated: 2026-06-04 — confirm the current ELDP e-Podání schema version, coding of excluded periods, identifiers, and deadlines against current ČSSZ (cssz.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ

**Type:** Skill  
**Region:** czech  
**Skill ID:** `ac1db4e4-a1dc-4572-ae85-61f1f2b0c739`

Převeďte nástupy a výstupy zaměstnanců na oznámení ONZ ve formátu XML pro e-Podání ČSSZ — identifikace zaměstnavatele (IČO, variabilní symbol), identifikace zaměstnance (rodné číslo nebo cizinecký identifikátor), druh činnosti, datum nástupu/skončení, účast na nemocenském pojištění, akce přihláška/odhláška/oprava, s příkladem připraveným k odeslání přes VREP/APEP nebo ePortál (lhůta 8 dní)


**Full skill instructions — Vytvoření oznámení o nástupu/skončení zaměstnání (ONZ XML) pro ČSSZ:**

# Build ČSSZ Employee Registration (ONZ XML)

## Skill: Convert hire/leave events into a ČSSZ ONZ registration

**Region:** Czech Republic (Česká republika)
**Category:** Social security / payroll — ČSSZ
**Does:** Takes employee start and end events and maps them onto the **ONZ — Oznámení o nástupu do zaměstnání (skončení zaměstnání)** XML for electronic submission through the ČSSZ **e-Podání (VREP/APEP) / ePortál**.
**Spec:** ČSSZ **ONZ** XML message (current e-Podání version)

> ONZ keeps the sickness-insurance register correct; it is the registration counterpart to the monthly **PVPOJ** premium summary (see `build-cssz-pvpoj-xml`). Each employee's start (přihláška), end (odhláška), or correction (oprava) is reported as an action within ONZ.

---

## When this applies

- Report an employee's **entry into employment (nástup)** within **8 days** of the start of participation in sickness insurance.
- Report **end of employment (skončení)** within **8 days** of termination.
- Use a **correction (oprava)** action to fix a previously submitted registration.

---

## Structure (ONZ → XML)

```
Header   employer IČO + variabilní symbol (VS), contact, submission date
Per employee (akce: P přihláška / O odhláška / K oprava):
   identity     jméno, příjmení, rodné číslo (or EÚ/foreign identifier + DOB)
   citizenship & permanent/contact address
   druh činnosti (activity-type code — employment / agreement DPP/DPČ / …)
   datum nástupu (start) and/or datum skončení (end)
   nemocenské pojištění participation flag and dates
   place of work / variabilní symbol of the workplace
```

---

## Mapping & rules

- **Identity** — Czech employees by **rodné číslo**; foreign nationals by evidenční/foreign identifier plus date of birth and citizenship.
- **Activity-type code (druh činnosti)** must match the legal relationship (regular employment vs **DPP/DPČ** agreements), because participation thresholds and reporting differ by type.
- **Sickness-insurance participation** governs whether and from when registration is due; small-scale employment and agreements participate only above the statutory income thresholds — confirm the current thresholds for the period.
- **Action type** — `P` (přihláška) for a start, `O` (odhláška) for an end, `K` (oprava) to correct; an end action must reference an existing registration consistently (same rodné číslo + activity).
- **Employer identification (IČO + VS)** must match the data box / e-Podání certificate used to submit, and be consistent with the PVPOJ for the period.

---

## Worked example (outline)

```
Employer IČO=27082440, VS=1234567890
New hire 2025-06-01 (regular employment):
  akce=P, rodné číslo=9001011234, druh činnosti=1 (zaměstnanec),
  datum nástupu=2025-06-01, nemocenské pojištění=ano
Termination 2025-09-30:
  akce=O, rodné číslo=9001011234, datum skončení=2025-09-30
```

Emitted as an ONZ XML and submitted via ČSSZ e-Podání (VREP/APEP) / ePortál.

---

## Validation checklist

- [ ] Current **ONZ** message version used; action codes (P/O/K) correct per event
- [ ] **Rodné číslo** (or foreign identifier + DOB + citizenship) valid and consistent
- [ ] **Druh činnosti** matches the legal relationship (employment vs DPP/DPČ)
- [ ] Sickness-insurance participation/thresholds applied for the period
- [ ] Start reported within **8 days**; end within **8 days**; corrections reference the original
- [ ] Employer **IČO + variabilní symbol** consistent with the PVPOJ and the submission certificate
- [ ] Submitted via ČSSZ e-Podání (VREP/APEP) / ePortál

---

*Last updated: 2026-06-02 — ČSSZ ONZ schema, activity-type codes, and sickness-insurance participation thresholds change; confirm the current e-Podání ONZ version, code tables, thresholds, and deadlines against current ČSSZ (cssz.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `da88d605-0124-4505-9362-6ee310fd8125`

Převeďte měsíční mzdová data na souhrn sociálního pojištění PVPOJ ve formátu XML pro e-Podání ČSSZ — identifikace zaměstnavatele (IČO, variabilní symbol), vyměřovací základ, výpočet pojistného (zaměstnavatel i zaměstnanci), maximální vyměřovací základ, opravy a odečty nemocenských dávek, s příkladem připraveným k odeslání přes ePortál ČSSZ (schéma PVPOJ25)


**Full skill instructions — Vytvoření XML PVPOJ pro ČSSZ (přehled o platbě pojistného):**

# Build ČSSZ Social-Insurance Summary (PVPOJ XML)

## Skill: Convert monthly payroll into a ČSSZ PVPOJ social-insurance e-submission

**Region:** Czech Republic (Česká republika)
**Category:** Social security — Sociální pojištění (ČSSZ)
**Does:** Takes a month's payroll data and assembles the **PVPOJ** (Přehled o výši pojistného) XML — the employer's monthly summary of social-security insurance premiums — for electronic submission (e-Podání) to the Czech Social Security Administration (ČSSZ) via its ePortál / VREP channel.
**Spec:** ČSSZ e-Podání **PVPOJ** XML schema (PVPOJ25 effective Jan 2025)

> PVPOJ is the recurring **monthly** social-insurance summary; it pairs with employee registration events (**ONZ**, hire/leave) and the annual pension record sheet (**ELDP**). The PVPOJ schema is **versioned** (e.g. PVPOJ25) — validate against the current ČSSZ XSD. Submission requires a recognised channel (data box / qualified certificate via VREP/APEP).

---

## When this applies

- Every employer remitting social-security insurance files a PVPOJ for each calendar month; the premium is due and the form submitted by the statutory monthly deadline (commonly by the **20th** of the following month — confirm current rule).
- Covers pension insurance, sickness insurance, and the state employment-policy contribution (the social-security pillar; **health insurance** is reported separately to the health insurers — see the ZP forms).

---

## Input data required

| Group | Fields |
|---|---|
| Employer | IČO, variable symbol (variabilní symbol), name, address; ČSSZ enterprise/branch ID; period (month/year) |
| Headcount & bases | number of employees, total **assessment base** (vyměřovací základ) for the month |
| Premium | total social-security premium = base × rate; employer and (withheld) employee portions |
| Adjustments | sickness-benefit offsets/refunds where applicable; corrections to prior periods |
| Contact | submitter identification |

---

## Structure (PVPOJ → XML)

```
Podání (e-Podání envelope)
  PVPOJ
    Employer block        IČO, variabilní symbol, name, ČSSZ ID, period
    Assessment block      number of employees, total assessment base (Kč)
    Premium block         premium due = base × rate; sub-totals
    Adjustment block      sickness offsets / prior-period corrections (situational)
    Declaration           submitter, date
```

---

## Calculation rules

- **Premium = total assessment base × the social-security rate.** Indicative current split (verify the year): **employer ~24.8%** and **employee ~7.1%** (6.5% pension + 0.6% sickness) of the assessment base; the employer withholds the employee share and remits the combined amount.
- The **assessment base** is broadly gross earnings subject to social-security; per-employee bases sum to the monthly total reported.
- **Maximum annual assessment base** (per employee) caps pension-insurance premium once exceeded — track cumulatively across the year.
- Corrections to a prior month and statutory sickness-benefit offsets adjust the amount payable; reflect them in the adjustment block.
- Amounts in CZK (Kč) per the schema's precision.

---

## Worked example (outline)

Employer with total monthly assessment base 500,000 Kč:

```
PVPOJ period 2025-05, IČO=12345678, var. symbol=1234567890
  Employees: 10
  Total assessment base: 500000 Kč
  Premium (employer ~24.8%):      124000 Kč
  Premium (employees ~7.1%):       35500 Kč
  Total premium remitted:         159500 Kč
```

Emitted as a PVPOJ XML inside the e-Podání envelope and submitted to ČSSZ via the ePortál/VREP channel.

---

## Validation checklist

- [ ] Current **PVPOJ XSD** version (e.g. PVPOJ25) used and schema-validated
- [ ] Employer IČO, **variable symbol**, ČSSZ ID, and period correct
- [ ] Total **assessment base** reconciles to the sum of per-employee bases
- [ ] Premium = base × current-year rate; employer vs employee split correct
- [ ] **Maximum annual assessment base** per employee respected (cumulative)
- [ ] Sickness-benefit offsets / prior-period corrections reflected in the adjustment block
- [ ] Social-security only (health insurance reported separately to the health insurers)
- [ ] Submitted via an accepted channel (data box / qualified certificate); monthly deadline met

---

*Last updated: 2026-05-31 — ČSSZ rates, the maximum assessment base, and the PVPOJ schema change; confirm the current PVPOJ schema version, the year's rates and base cap, and the deadline against current ČSSZ (cssz.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny

**Type:** Skill  
**Region:** czech  
**Skill ID:** `d3961603-4046-479c-b8bc-dd94db9e07c0`

Převeďte nástupy a výstupy zaměstnanců na hromadné oznámení zaměstnavatele (HOZ) ve formátu XML + XSD pro zdravotní pojišťovny (VZP, ČPZP, OZP…) — identifikace zaměstnavatele (IČO, číslo plátce) a zaměstnance (rodné číslo), kódy P/K (přihláška/odhláška) a změny, kategorie/důvody (státní pojištěnec, výjimky z minimálního vyměřovacího základu), jedno oznámení na pojišťovnu, elektronicky od roku 2026, s příkladem (lhůta 8 dní)


**Full skill instructions — Vytvoření hromadného oznámení zaměstnavatele (HOZ XML) pro zdravotní pojišťovny:**

# Build Czech Health-Insurance Bulk Notification (HOZ XML)

## Skill: Convert employee enrol/de-enrol events into a bulk employer notification

**Region:** Czech Republic (Česká republika)
**Category:** Health insurance — Zdravotní pojištění (HOZ)
**Does:** Takes a batch of employee health-insurance events and assembles the **HOZ (Hromadné oznámení zaměstnavatele)** XML — the employer's notification of enrolments, de-enrolments and changes — submitted to each relevant health-insurance company (zdravotní pojišťovna: VZP, ČPZP, OZP, …).
**Spec:** Health-insurer **HOZ** XML + XSD (electronic-only from 2026)

> Czech public **health insurance** requires the employer to notify each insurer of every **start of employment, end of employment**, and certain status changes for its employees, using coded events on the **Hromadné oznámení zaměstnavatele (HOZ)**. The HOZ is the companion to the monthly **PPPZ** premium summary and shares the insurers' common XSD. From **2026 these notifications are electronic-only**. Element names below follow the HOZ form, not a verbatim XSD.

---

## When this applies

- An employer files a HOZ to **each health insurer** as soon as a reportable event occurs — typically within **8 days** of the employee's start, end, or change (confirm the current deadline).
- Notifications are grouped by insurer; each insured employee's events are reported to the insurer they have chosen.

---

## Structure (HOZ → XML)

```
Header        health insurer code, employer ID (IČO) + insurer-assigned payer number, date
Notification line(s) — one per event:
   kód         event code: "P" nástup (enrol), "K" ukončení (de-enrol),
               plus change codes (foreign worker, no-min-base reason, etc.)
   rodné číslo employee birth number (or foreign identifier)
   jméno       name, date of birth
   datum       date the event takes effect
   kategorie   category / reason code where required (e.g. state-insured, exemption)
Declaration   submitter, date
```

---

## Data rules

- Each line carries an **event code (P/K/…)**, the **rodné číslo** (or foreign identifier), and the **effective date**; an invalid identifier causes rejection.
- **One HOZ per health insurer** — employees are grouped by their chosen insurer; report only that insurer's insured.
- Enrol ("P") and de-enrol ("K") events must be consistent with the employment periods reported on the PVPOJ/PPPZ and ELDP for the same people.
- Where an employee is **state-insured** or a **minimum-assessment-base exemption** applies, use the appropriate category/reason code so the insurer applies the correct base.
- No amounts are reported on the HOZ (it is event-based, not financial); submitted electronically (from 2026) per the insurer's XSD.

---

## Worked example (one insurer, outline)

```
Header: insurer=VZP (111), IČO=12345678, payer no.=..., date 2026-01-08
Line 1: kód=P, RČ=8001011234, Jan Novák, datum 2026-01-01 (nástup)
Line 2: kód=K, RČ=7505052345, Eva Dvořáková, datum 2025-12-31 (ukončení)
```

Emitted as a HOZ XML to VZP; separate HOZ files go to any other insurers covering employees.

---

## Validation checklist

- [ ] **One HOZ per health insurer**; correct insurer code and insurer-assigned payer number
- [ ] Employer IČO correct; current HOZ XSD used (electronic-only from 2026)
- [ ] Each line has event code (P/K/…), valid rodné číslo / foreign identifier, effective date
- [ ] State-insured / exemption category codes set where applicable
- [ ] Events reconcile with the employment periods on PVPOJ/PPPZ and ELDP
- [ ] Filed electronically within the notification deadline (~8 days of the event)

---

*Last updated: 2026-06-04 — confirm the current HOZ XSD, event/category codes, notification deadline, and the electronic-only requirement against the relevant zdravotní pojišťovna and VZP guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `820a83b1-0d36-4983-ae6b-38d0c0af6737`

Převeďte měsíční mzdová data na XML přehled o platbě pojistného zaměstnavatele (PPPZ) podávaný jednotlivým zdravotním pojišťovnám (VZP, ČPZP, OZP a dalším) — identifikace zaměstnavatele (IČO, číslo pojišťovny), počet zaměstnanců, úhrn vyměřovacích základů, sazba 13,5 %, výše pojistného a doplatky či přeplatky, a vyřešený příklad připravený k elektronickému podání


**Full skill instructions — Vytvořit přehled o platbě pojistného zaměstnavatele (PPPZ XML):**

# Build Czech Health-Insurance Premium Summary (PPPZ XML)

## Skill: Convert payroll into a monthly employer health-insurance premium summary

**Region:** Czech Republic (Česká republika)
**Category:** Health insurance — Zdravotní pojištění (PPPZ)
**Does:** Takes a month's payroll and assembles the **PPPZ (Přehled o platbě pojistného zaměstnavatele)** XML — the employer's monthly summary of public-health-insurance premiums — submitted to each relevant health-insurance company (zdravotní pojišťovna: VZP, ČPZP, OZP, …).
**Spec:** Health-insurer **PPPZ** XML + XSD (electronic-only from 2026)

> Czech public **health insurance** is settled **separately** from social security (which uses the ČSSZ PVPOJ). Employers file a **PPPZ per health insurer** they have insured employees with, each month. From **2026 these submissions are electronic-only**. The data structure (PPPZ) and the related enrol/de-enrol notification (HOZ) are defined by the insurers' common XSD. Element names below follow the PPPZ form.

---

## When this applies

- An employer files a PPPZ to **each health-insurance company** covering at least one of its employees, monthly, by the statutory deadline (premiums due by the **20th** of the following month — confirm).
- The premium is **13.5%** of the assessment base, split employer (two-thirds) / employee (one-third); a **minimum assessment base** (linked to the minimum wage) applies.

---

## Structure (PPPZ → XML)

```
Header        health insurer code, employer ID (IČO) + insurer-assigned payer number, period
Summary block:
   number of employees
   total assessment base (vyměřovací základ) for the insurer's insured employees
   total premium = base × 13.5%
   premium already paid / adjustments / penalties (penále)
Declaration   submitter, date
```

---

## Data rules

- **Premium = total assessment base × 13.5%**; the employer withholds the employee third and remits the whole. A **minimum assessment base** applies per employee (so low/partial earnings are topped up to the minimum unless an exemption applies).
- **One PPPZ per health insurer** — employees are grouped by their chosen insurer; the assessment base on each PPPZ covers only that insurer's insured.
- **Assessment base** broadly mirrors the social-security base; report the total for the insurer's insured employees for the month.
- **Adjustments/penále** (corrections, late-payment penalties) are reflected where applicable.
- Amounts in CZK; submitted electronically (from 2026) per the insurer's XSD; reconcile to the actual premium payment.

---

## Worked example (one insurer, outline)

```
Header: insurer=VZP (111), IČO=12345678, payer no.=..., period 2025-05
Summary:
   employees insured with VZP: 6
   total assessment base: 300,000 CZK
   premium = 300,000 × 13.5% = 40,500 CZK
   (employer 27,000 / employees 13,500)
```

Emitted as a PPPZ XML to VZP; separate PPPZ files go to any other insurers covering employees.

---

## Validation checklist

- [ ] **One PPPZ per health insurer**; correct insurer code and insurer-assigned payer number
- [ ] Employer IČO and period correct; current PPPZ XSD used (electronic-only from 2026)
- [ ] Assessment base covers only that insurer's insured employees; **minimum assessment base** applied per employee
- [ ] Premium = base × **13.5%**; employer/employee split correct
- [ ] Adjustments / penále reflected; reconciles to the premium payment
- [ ] CZK amounts; submitted electronically by the deadline (~20th of the following month)

---

*Last updated: 2026-05-31 — the health-insurance rate, minimum assessment base, and PPPZ XSD may change (electronic-only from 2026); confirm the current rate, base rules, schema, and deadline against the relevant zdravotní pojišťovna and VZP guidance before use.*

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
