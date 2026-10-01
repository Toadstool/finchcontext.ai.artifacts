# Agent: Slovakia Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Slovakia: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Slovakia  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 5  
**Agent ID:** `f2d102e6-471c-54fe-a377-b6d8de1aa5ae`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Slovakia Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vytvoriť mesačný výkaz poistného (Sociálna poisťovňa MVP XML); Vytvorenie registračného listu fyzickej osoby (RLFO XML) pre Sociálnu poisťovňu; Vytvorenie výkazu poistného a príspevkov (VPP XML) pre Sociálnu poisťovňu; Vytvorenie oznámenia zamestnávateľa o poistencoch (XML) pre zdravotnú poisťovňu; Vytvorenie výkazu preddavkov na poistné (dávka 514 XML) pre zdravotnú poisťovňu.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvoriť mesačný výkaz poistného (Sociálna poisťovňa MVP XML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `de64be03-1c7c-4d90-8cdb-1a12e59f1961`

Preveďte mesačné mzdové údaje na XML mesačný výkaz poistného a príspevkov (MVP) na elektronické podanie do Sociálnej poisťovne cez portál e-Služby — identifikácia zamestnávateľa (IČO, variabilný symbol), riadky zamestnancov s rodným číslom, vymeriavacie základy a sadzby jednotlivých fondov, podiel zamestnanca a zamestnávateľa, kontrola súčtov a vyriešený príklad

**Full skill instructions — Vytvoriť mesačný výkaz poistného (Sociálna poisťovňa MVP XML):**

# Build Slovak Social-Insurance Monthly Statement (MVP XML)

## Skill: Convert payroll into a Sociálna poisťovňa monthly contributions statement

**Region:** Slovakia (Slovensko)
**Category:** Social security — Sociálne poistenie (MVP)
**Does:** Takes a month's payroll and assembles the **MVP (Mesačný výkaz poistného a príspevkov)** XML — the monthly statement of social-insurance contributions — for electronic submission to the **Sociálna poisťovňa** via its e-Služby (Elektronické služby) portal.
**Spec:** Sociálna poisťovňa **MVP** XML + XSD (v2026 schema from ≥ 01/2026)

> The MVP is the recurring **monthly** social-insurance statement covering pension, sickness, disability, unemployment, guarantee, accident, and reserve-fund contributions per insured employee and in total. It pairs with the **registration form RLFO** (employee enrol/dereg) and the **VPP** (statement for irregular incomes). The schema is versioned (**v2026**) — validate against the current XSD. Element names below follow the MVP structure.

---

## When this applies

- An employer files the MVP for each calendar month by the statutory deadline (generally the **employer's payday-linked due date**, with the statement and payment due shortly after the period — confirm).
- Each insured employee's assessment base and per-fund contributions are reported, then totalled for the employer's payment.

---

## Structure (MVP → XML)

```
Header        employer ID (IČO) + Sociálna poisťovňa employer number (variabilný symbol), period
Per insured (poistenec) — repeating:
   identification (rodné číslo / identifier), name
   assessment base (vymeriavací základ)
   per-fund contributions:
      pension (starobné), disability (invalidné), sickness (nemocenské),
      unemployment (poistenie v nezamestnanosti), guarantee (garančné),
      accident (úrazové), reserve fund (rezervný fond solidarity)
   employee vs employer split
Totals        Σ per fund and grand total → amount payable
```

---

## Calculation rules

- **Contribution = assessment base × the fund rate**; rates differ by fund and by employee vs employer side (verify the current rates). The **assessment base** is capped at the **maximum monthly assessment base** (multiple of the average wage) for most funds — accident insurance is uncapped.
- **Per-insured detail must sum to the employer totals** per fund; the grand total is the amount payable to the Sociálna poisťovňa.
- **RLFO first:** an employee must be **registered (RLFO)** before appearing on the MVP; enrol/dereg events are filed separately.
- **VPP** is used for irregular/period incomes outside the regular monthly MVP.
- Amounts in **EUR** to cent precision.

---

## Worked example (one employee, outline)

```
Header: IČO=12345679, employer no.=1234567890, period 2025-05 (v2026 schema once effective)
Insured: rodné číslo …, base 1,000.00 EUR
   pension, disability, sickness, unemployment, guarantee, accident, reserve fund
   employee side + employer side per fund
Totals: Σ per fund → amount payable
```

Emitted as the MVP XML and submitted via Sociálna poisťovňa e-Služby.

---

## Validation checklist

- [ ] Current **MVP XSD (v2026)** used; employer IČO + employer number and period correct
- [ ] Each insured **registered via RLFO** before inclusion; identification valid
- [ ] Per-fund **base × rate** correct; employee vs employer split right; **maximum assessment base** applied (accident uncapped)
- [ ] Per-insured detail **sums to employer totals** per fund; grand total = amount payable
- [ ] Irregular incomes routed to **VPP**, not the regular MVP
- [ ] EUR amounts; submitted via e-Služby by the deadline

---

*Last updated: 2026-09-27 — Sociálna poisťovňa rates, the maximum assessment base, and the MVP schema change (v2026 from 01/2026); confirm the current rates, base cap, schema version, and deadline against current Sociálna poisťovňa (socpoist.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvorenie registračného listu fyzickej osoby (RLFO XML) pre Sociálnu poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `af90439f-ac28-4008-a2ce-1eb41f41975e`

Preveďte prihlášky, odhlášky a zmeny zamestnancov na registračný list fyzickej osoby (RLFO) vo formáte XML pre e-Služby Sociálnej poisťovne — identifikácia zamestnávateľa (IČO, odvodové číslo), identifikácia zamestnanca (rodné číslo/BIČ), druh poistenia a typ právneho vzťahu (vrátane dohôd DoVP/DoPČ/DoBPŠ), dátum vzniku/zániku poistenia, príznaky poistení (NP/DP/PvN/GP/UP) a vyriešený príklad pripravený na odoslanie (schéma v2026 platná od 1.11.2025)

**Full skill instructions — Vytvorenie registračného listu fyzickej osoby (RLFO XML) pre Sociálnu poisťovňu:**

# Build Sociálna poisťovňa Employee Registration (RLFO XML)

## Skill: Convert hire/leave/change events into an RLFO registration

**Region:** Slovakia (Slovensko)
**Category:** Social security / payroll — Sociálna poisťovňa
**Does:** Takes employee start, end, and change events and maps them onto the **RLFO — Registračný list fyzickej osoby** XML for electronic submission through the Sociálna poisťovňa **e-Služby (SES)**.
**Spec:** Sociálna poisťovňa **RLFO** XML (v2026 schema; structure revised from **1 November 2025**)

> RLFO is the registration counterpart to the monthly **MVP** contribution report (see `build-socpoist-mvp-xml`): it opens, closes, and amends an employee's social-insurance relationship, while MVP settles the contributions.

---

## When this applies

- **Prihláška (registration)** — register an employee **before** the start of work / employment (at the latest before commencing the activity).
- **Odhláška (deregistration)** — deregister by the day after the employment relationship ends.
- **Zmena (change)** — report changes to previously notified data within the statutory period.

---

## Structure (RLFO → XML)

```
Header   zamestnávateľ IČO + odvodové (registračné) číslo, contact, dátum vyhotovenia
Per employee (typ: prihláška / odhláška / zmena):
   identity      rodné číslo (or BIČ for foreign), meno, priezvisko, DOB, citizenship
   address
   druh poistenia / typ právneho vzťahu (insurance type + legal-relationship type)
     – e.g. pravidelný/nepravidelný príjem, dohoda (DoVP/DoPČ/DoBPŠ), konateľ
   dátum vzniku poistenia (start) and/or dátum zániku (end)
   insurances flagged: nemocenské, dôchodkové, poistenie v nezamestnanosti, garančné, úrazové
```

---

## Mapping & rules

- **Identity** — Slovak employees by **rodné číslo**; foreign nationals by an assigned BIČ (or rodné číslo) with date of birth and citizenship, consistent across all RLFOs for the person.
- **Legal-relationship / insurance type** must match the contract (regular vs irregular income, the agreement types **DoVP/DoPČ/DoBPŠ**, executive director) — it determines which insurances apply and how MVP settles them.
- **Insurance flags** — set the correct combination of nemocenské, dôchodkové, poistenie v nezamestnanosti, garančné and **úrazové** (employer-only) for the relationship type.
- **Timing** — prihláška **before** work starts; odhláška by the day after the relationship ends; changes within the statutory deadline.
- **Employer identification** (IČO + odvodové číslo) must match the e-Služby (SES) account used to submit, and reconcile with the MVP for the period.

---

## Worked example (outline)

```
Employer IČO=31333532, odvodové číslo=1234567890
New hire 2025-11-03, regular-income employment:
  typ=prihláška, rodné číslo=900101/1239, druh=zamestnanec s pravidelným príjmom,
  insurances: NP, DP, PvN, GP, UP, dátum vzniku=2025-11-03
Termination 2026-02-28:
  typ=odhláška, rodné číslo=900101/1239, dátum zániku=2026-02-28
```

Emitted as an RLFO XML and submitted via Sociálna poisťovňa e-Služby (SES).

---

## Validation checklist

- [ ] Current **RLFO v2026** schema used (structure revised from 1.11.2025)
- [ ] **Rodné číslo / BIČ** + identity consistent across all RLFOs for the person
- [ ] **Insurance type / legal-relationship type** matches the contract (incl. DoVP/DoPČ/DoBPŠ)
- [ ] Correct **insurance flags** (NP/DP/PvN/GP/UP) for the relationship type
- [ ] Prihláška **before** work start; odhláška by the day after end; changes within deadline
- [ ] Employer **IČO + odvodové číslo** consistent with MVP and the SES account
- [ ] Submitted via Sociálna poisťovňa e-Služby (SES)

---

*Last updated: 2026-09-27 — the RLFO structure changed from 1.11.2025 and v2026 schemas apply; confirm the current RLFO schema version, insurance/legal-relationship type codes, and deadlines against current Sociálna poisťovňa (socpoist.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvorenie výkazu poistného a príspevkov (VPP XML) pre Sociálnu poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `79f1ebd6-5e36-439b-85e5-cdfdbd6a844c`

Preveďte nepravidelné a obdobné príjmy na výkaz poistného a príspevkov (VPP) vo formáte XML pre e-Služby Sociálnej poisťovne — identifikácia zamestnávateľa (IČO, odvodové číslo) a poistenca (rodné číslo/BIČ), priznané obdobie, vymeriavací základ, príspevky podľa jednotlivých fondov (starobné, invalidné, nemocenské, poistenie v nezamestnanosti, garančné, úrazové, rezervný fond) s rozdelením na zamestnanca a zamestnávateľa, maximálny vymeriavací základ a súčty splatné, s vyriešeným príkladom (schéma v2026)

**Full skill instructions — Vytvorenie výkazu poistného a príspevkov (VPP XML) pre Sociálnu poisťovňu:**

# Build Slovak Social-Insurance Statement of Irregular Contributions (VPP XML)

## Skill: Convert irregular / period incomes into a Sociálna poisťovňa VPP statement

**Region:** Slovakia (Slovensko)
**Category:** Social security
**Does:** Takes irregular or period (non-monthly) incomes and assembles the **VPP (Výkaz poistného a príspevkov)** XML — the statement of insurance premiums and contributions for irregular incomes — for electronic submission to the **Sociálna poisťovňa** via its e-Služby (Elektronické služby) portal.
**Spec:** Sociálna poisťovňa **VPP** XML + XSD (current `v2026` schema)

> The VPP reports contributions on **irregular incomes** and incomes paid for **multiple/closed periods** — typically incomes paid to persons whose insurance has already ended, retroactive payments, and certain agreement (dohoda) incomes — that fall outside the regular **MVP (Mesačný výkaz)**. It pairs with the registration form **RLFO** (enrol/dereg) and the monthly **MVP**. The schema is versioned (**v2026**) — validate against the current XSD. Element names below follow the VPP form, not a verbatim XSD.

---

## When this applies
- An employer files the VPP when it pays **irregular income** or income attributable to **periods other than the current month** (e.g. after the insurance relationship ended, retroactive or one-off payments), for which the regular MVP is not used.
- It is filed by the statutory deadline tied to the payout (generally with the employer's contribution due date for the relevant month — confirm).
- A correction is filed by submitting an adjusted VPP for the affected person/period.

---

## Structure (FORM → XML)
```
Hlavička / header   employer IČO + Sociálna poisťovňa employer number (variabilný symbol), period
Per insured (poistenec) — repeating:
   identification (rodné číslo / BIČ), name
   priznané obdobie   period(s) the income relates to
   assessment base (vymeriavací základ)
   per-fund contributions:
      pension (starobné), disability (invalidné), sickness (nemocenské),
      unemployment (poistenie v nezamestnanosti), guarantee (garančné),
      accident (úrazové), reserve fund (rezervný fond solidarity)
   employee vs employer split
Súčet / totals      Σ per fund and grand total → amount payable
```

---

## Data rules
- **Contribution = assessment base × the fund rate**; rates differ by fund and by employee vs employer side — verify the current rates. The **maximum monthly assessment base** cap applies per fund (accident insurance is uncapped) and is assessed against the period the income relates to.
- **Identify the correct period(s)**: irregular income is generally apportioned to the period it was earned, which drives the applicable base cap and rates.
- **RLFO first:** the person's insurance relationship must have been registered (RLFO); the VPP can cover a relationship that has already ended.
- **Per-insured detail must sum to the employer totals** per fund; grand total = amount payable.
- Amounts in **EUR** to cent precision.

---

## Worked example (outline)
```
Hlavička: IČO=12345679, employer no.=1234567890, period 2025-05 (v2026 schema)
Insured: rodné číslo …, income for period 2025-02, base 800.00 EUR
   pension, disability, sickness, unemployment, guarantee, accident, reserve fund
   employee side + employer side per fund
Totals: Σ per fund → amount payable
```
Emitted as the VPP XML and submitted via Sociálna poisťovňa e-Služby, alongside the regular MVP and any RLFO events.

---

## Validation checklist
- [ ] Current **VPP XSD (v2026)** used; employer IČO + employer number and period correct
- [ ] Income correctly routed to **VPP** (irregular / closed-period) rather than the regular MVP
- [ ] Each insured **registered via RLFO**; identification valid; relevant period(s) stated
- [ ] Per-fund **base × rate** correct; employee vs employer split right; base cap applied (accident uncapped)
- [ ] Per-insured detail **sums to employer totals**; grand total = amount payable
- [ ] EUR amounts; submitted via e-Služby by the deadline

---

*Last updated: 2026-09-27 — confirm the current schema/version, rates, maximum assessment base, identifiers, rounding, and deadline against current Sociálna poisťovňa (socpoist.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvorenie oznámenia zamestnávateľa o poistencoch (XML) pre zdravotnú poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `68a96266-a367-4ee6-ab08-fdbda47bf51e`

Preveďte udalosti vzniku, zániku a zmeny zdravotného poistenia zamestnancov na oznámenie zamestnávateľa o poistencoch vo formáte XML pre zdravotné poisťovne VšZP, Dôvera a Union cez ePobočku — identifikácia zamestnávateľa a poistenca (rodné číslo), kód udalosti a dátum udalosti, kategória platiteľa poistného, samostatné oznámenie pre každú poisťovňu, lehota (spravidla 8 dní) a nadväznosť na výkaz preddavkov (dávka 514), s vyriešeným príkladom

**Full skill instructions — Vytvorenie oznámenia zamestnávateľa o poistencoch (XML) pre zdravotnú poisťovňu:**

# Build Slovak Health-Insurance Employer Notification (Oznámenie zamestnávateľa, XML)

## Skill: Convert insurance start/end/change events into a health-insurer notification

**Region:** Slovakia (Slovensko)
**Category:** Health insurance — Zdravotné poistenie (Oznámenie zamestnávateľa)
**Does:** Takes employee health-insurance start, end and change events and assembles the **Oznámenie zamestnávateľa o poistencoch (employer notification of insured persons)** XML for electronic submission to each relevant health insurer (**VšZP / Dôvera / Union**) via its electronic branch (ePobočka / elektronická pobočka).
**Spec:** Health insurers (VšZP, Dôvera, Union) — Oznámenie zamestnávateľa XML + XSD (current version), event-code based.

> The Oznámenie is the **event-driven** registration form by which an employer notifies a health insurer that an employee's public-health-insurance relationship begins, ends, or changes (e.g. start/end of employment, start/end of an exempting state such as parental leave). It is the health-insurance counterpart of the Sociálna poisťovňa RLFO and must precede the monthly premium statement (Form 514). Element names below follow the Oznámenie form, not a verbatim XSD.

---

## When this applies
- An employer notifies the insurer of each relevant event generally **within the statutory deadline (typically 8 days)** of the event (start of employment, end of employment, or a change such as the start/end of a period when the state pays the premium) — confirm the current deadline.
- The notification is filed **per insurer**: each employee's events go to the insurer they are registered with.
- A correction is filed by submitting an adjusted notification (cancel / re-report) for the affected person and event.

---

## Structure (FORM → XML)
```
Hlavička / header   employer IČO, employer's insurer-assigned number, insurer
Per poistenec — repeating, one per event:
   identification (rodné číslo), name
   kód udalosti       event code (e.g. start of insurance / end of insurance / category change)
   dátum udalosti     effective date of the event
   kategória platiteľa payer category where relevant (employer vs state-paid period)
   doplnkové údaje    supplementary data for the event type
```

---

## Data rules
- **Event codes** follow the insurer's current code list (begin / end / change of the basis for premium payment); each row carries one event with its **effective date**.
- One notification stream **per insurer**; an employee's events go only to the insurer they are insured with.
- **Sequencing:** a start event must precede inclusion on the **Výkaz preddavkov (Form 514)**; an end event removes the person from future statements.
- Identification (**rodné číslo**) must match the insurer's records; new employees must be insured at a Slovak public insurer.
- No monetary amounts on the notification itself; premiums are reported separately on Form 514.

---

## Worked example (outline)
```
Hlavička: IČO=12345679, insurer=VšZP, employer no.=…
Event 1: rodné číslo …, kód=start of insurance, dátum 2025-05-01
Event 2: rodné číslo …, kód=end of insurance,   dátum 2025-05-31
(separate notification produced for Dôvera / Union employees)
```
Emitted as the Oznámenie XML and submitted via the insurer's ePobočka before the relevant Form 514 statement.

---

## Validation checklist
- [ ] Current Oznámenie XSD used; correct insurer and employer IČO + insurer-assigned number
- [ ] One stream **per insurer**; each employee's events to the right insurer
- [ ] Valid **event codes** and **effective dates**; payer category set where relevant
- [ ] Identification (rodné číslo) matches insurer records
- [ ] Start events precede Form 514 inclusion; end events stop future statements
- [ ] Submitted via ePobočka within the statutory deadline (typically 8 days)

---

*Last updated: 2026-09-27 — confirm the current schema/version, event code lists, identifiers, and notification deadline against current health-insurer (vszp.sk / dovera.sk / union.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Vytvorenie výkazu preddavkov na poistné (dávka 514 XML) pre zdravotnú poisťovňu

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `ad5db7f2-430d-4d4f-830f-845c0770356d`

Preveďte mesačnú mzdovú agendu na výkaz preddavkov na poistné (dávka 514) vo formáte XML pre zdravotné poisťovne VšZP, Dôvera a Union cez ePobočku — identifikácia zamestnávateľa a poistenca (rodné číslo), vymeriavací základ a sadzba, preddavok zamestnanca a zamestnávateľa, znížená sadzba pre osoby so zdravotným postihnutím, samostatný výkaz pre každú poisťovňu a súčty splatné, s vyriešeným príkladom

**Full skill instructions — Vytvorenie výkazu preddavkov na poistné (dávka 514 XML) pre zdravotnú poisťovňu:**

# Build Slovak Health-Insurance Premium Advance Statement (Výkaz preddavkov, Form 514, XML)

## Skill: Convert monthly payroll into a health-insurer premium advance statement

**Region:** Slovakia (Slovensko)
**Category:** Health insurance — Zdravotné poistenie (dávka 514)
**Does:** Takes a month's payroll and assembles the **Výkaz preddavkov na poistné (statement of premium advances, dávka 514)** XML — the monthly employer health-insurance premium statement — for electronic submission to each relevant health insurer (**VšZP / Dôvera / Union**) via its electronic branch (ePobočka / elektronická pobočka).
**Spec:** Health insurers (VšZP, Dôvera, Union) — Výkaz preddavkov **Form 514** XML + XSD (current version)

> The Výkaz preddavkov is the recurring **monthly** statement of public health-insurance premium advances paid by an employer for its employees, reported **separately to each health insurer** at which the employees are insured. A separate statement (dávka 514) is generated per insurer; the totals must reconcile with payroll and with the social-insurance (MVP) base where applicable. Element names below follow the Form 514 structure, not a verbatim XSD.

---

## When this applies
- An employer files a Výkaz preddavkov **monthly per health insurer** by the statutory deadline (the premium and statement are due on the **employer's payday-linked due date**, generally with payment by the regular monthly due date — confirm).
- Each employee insured at that insurer is reported with their assessment base and the employee/employer premium split.
- An additional/correction statement (e.g. dávka 514 with the corresponding type) is filed to fix a submitted period.

---

## Structure (FORM → XML)
```
Hlavička / header   employer IČO, employer's insurer-assigned number, period (mesiac + rok),
                    statement type (riadny / opravný)
Per insured (poistenec) — repeating:
   identification (rodné číslo), name
   vymeriavací základ   assessment base for the month
   sadzba               premium rate
   preddavok zamestnanec employee premium advance
   preddavok zamestnávateľ employer premium advance
   počet dní            insured days / coverage flag where relevant
Súčet / totals      Σ employee + employer advances → amount payable to that insurer
```

---

## Data rules
- **Premium advance = assessment base × the health-insurance rate**; the standard rate splits into an **employee share** and a larger **employer share** (a reduced rate applies for persons with a disability) — verify the current rates and any minimum/maximum assessment base.
- One statement **per insurer**: an employee appears only on the statement of the insurer they are registered with for the period.
- **Per-insured detail must sum to the statement total**, which equals the amount payable to that insurer.
- Employees must already be **notified to the insurer** (Oznámenie zamestnávateľa) before appearing on the statement.
- Amounts in **EUR** to cent precision.

---

## Worked example (outline)
```
Hlavička: IČO=12345679, insurer=VšZP, employer no.=…, period 2025-05, type=riadny
Insured: rodné číslo …, base 1,000.00 EUR
   employee advance (employee rate × base)
   employer advance (employer rate × base)
Totals: Σ employee + employer → amount payable to VšZP
(separate dávka 514 produced for Dôvera / Union employees)
```
Emitted as the Form 514 XML and submitted via the insurer's ePobočka; totals reconcile with payroll.

---

## Validation checklist
- [ ] Current **Form 514 (dávka 514)** XSD used; statement type (riadny/opravný) correct
- [ ] Employer IČO + insurer-assigned number and period correct; **one statement per insurer**
- [ ] Each insured **notified to the insurer** beforehand; identification valid
- [ ] **Base × rate** correct; employee vs employer split right; reduced rate / base limits applied where relevant
- [ ] Per-insured detail **sums to the statement total** = amount payable to that insurer
- [ ] EUR amounts; submitted via ePobočka by the monthly deadline

---

*Last updated: 2026-09-27 — confirm the current Form 514 schema/version, premium rates, assessment-base limits, identifiers, rounding, and deadline against current health-insurer (vszp.sk / dovera.sk / union.sk) guidance before use.*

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
