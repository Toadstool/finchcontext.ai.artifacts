# Agent: Slovakia Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Slovakia: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Slovakia  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 4  
**Agent ID:** `767e84dc-5e7e-545f-bef8-766f4748bfe2`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Slovakia Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Vytvorenie daňového priznania k dani z príjmov právnickej osoby (DPPO XML); Vytvorenie výročnej finančnej správy v ESEF (Inline XBRL / XHTML); Podať účtovnú závierku (Register účtovných závierok); Vyplnenie štatistického výkazu ŠÚ SR (elektronický zber).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Vytvorenie daňového priznania k dani z príjmov právnickej osoby (DPPO XML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `36d98405-8562-459d-9d42-1682071e0d37`

Preveďte ročnú daňovú kalkuláciu spoločnosti na daňové priznanie k dani z príjmov právnickej osoby (DPPO) vo formáte XML pre Finančnú správu (eDane) — DIČ, IČO, zdaňovacie obdobie a SK NACE, výsledok hospodárenia, pripočítateľné a odpočítateľné položky, odpočet daňovej straty, základ dane a daň podľa platnej sadzby za rok 2025, úľavy a zápočet dane, preddavky a vysporiadanie na úhradu/preplatok a zosúladenie s účtovnou závierkou v RÚZ, s vyriešeným príkladom


**Full skill instructions — Vytvorenie daňového priznania k dani z príjmov právnickej osoby (DPPO XML):**

# Build Slovak Corporate Income Tax Return (DPPO XML)

## Skill: Convert a CIT computation into a Slovak corporate income tax return

**Region:** Slovakia (Slovensko)
**Category:** Tax — Corporate
**Does:** Takes a company's annual tax computation and assembles the **DPPO (daňové priznanie k dani z príjmov právnickej osoby)** XML for electronic filing to the **Finančná správa** via the **eDane** application / portal.
**Spec:** Finančná správa — corporate income tax return XML schema (current `DPPO` version, tax period 2025)

> The DPPO is the **annual** corporate income tax return: it starts from the accounting result, applies tax adjustments (pripočítateľné / odpočítateľné položky), deducts loss carry-forwards, computes tax at the applicable rate, and settles against advances paid. Filing is electronic for accounting-act entities. It reconciles with the statutory financial statements filed to RÚZ. Element names below follow the DPPO form, not a verbatim XSD.

---

## When this applies
- A legal person files the DPPO **within 3 months** after the end of the tax period (typically by **31 March** for a calendar-year taxpayer), with up to **+3 (or +6 for foreign-income) months** by notified extension.
- A **corrective (opravný)** return supersedes one filed before the deadline; an **amending (dodatočné)** return corrects an already-filed period.
- The tax and any balance are due by the filing deadline; advances depend on the prior-year tax liability.

---

## Structure (FORM → XML)
```
Hlavička / header   DIČ, tax period (rok / od-do), return type (riadne/opravné/dodatočné)
Identifikácia       company name, sídlo, IČO, SK NACE
Výsledok hospodárenia   accounting profit/loss before tax
Úpravy základu dane     additions (pripočítateľné): non-deductible expenses, excess provisions...
                        deductions (odpočítateľné): exempt income, prior-taxed items...
Odpočet straty          loss carry-forward set-off (subject to current cap)
Základ dane             taxable base after adjustments and loss relief
Daň                     base × applicable CIT rate
Úľavy / zápočet         reliefs, foreign-tax credit, R&D super-deduction
Preddavky               advances paid during the period
Vysporiadanie           tax to pay / overpayment after advances
Prílohy                 attachments / supplementary schedules
```

---

## Data rules
- Apply the **CIT rate band for the 2025 period** by taxable income — confirm current thresholds and rates (a reduced rate applies to small taxpayers under a revenue threshold; a higher rate applies above a large-income threshold).
- **Loss carry-forward** is deductible subject to the statutory annual cap and time limit — verify the current limit.
- **Tax base = accounting result + additions − deductions − loss relief**; result must be internally consistent across schedules.
- **Reconcile with the RÚZ financial statements**: accounting result and revenue must tie to the filed statements.
- Amounts in **EUR** to cent precision; advances netted to a single balance payable or refundable.

---

## Worked example (outline)
```
Hlavička: DIČ=2020123456, period 2025, type=riadne
Accounting profit:        120,000.00
+ non-deductible:          10,000.00
− exempt income:            5,000.00
− loss carry-forward:      25,000.00
Tax base:                 100,000.00
Tax (apply 2025 rate):     ... 
− advances paid:           18,000.00
Balance to pay/refund:     ...
```
Emitted as the DPPO XML and submitted via eDane; accounting result ties to the RÚZ financial statements.

---

## Validation checklist
- [ ] Current `DPPO` schema for the **2025 tax period**; return type correct
- [ ] DIČ, IČO, period and SK NACE correct
- [ ] Additions/deductions consistent; loss relief within current cap
- [ ] **Correct 2025 CIT rate** applied per income band; reliefs/credits valid
- [ ] Advances netted; balance to pay/refund computed
- [ ] **Reconciles with RÚZ financial statements** (result, revenue)
- [ ] EUR amounts; filed electronically within 3 months (or extended deadline)

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (financnasprava.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvorenie výročnej finančnej správy v ESEF (Inline XBRL / XHTML)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `24bd230d-0e21-422d-ac68-2d7d4a8674d0`

Preveďte konsolidovanú výročnú finančnú správu emitenta podľa IFRS na jednotný európsky elektronický formát ESEF — Inline XBRL v dokumente XHTML s taxonómiou ESEF/IFRS 2025 — pre zverejnenie a podanie Národnej banke Slovenska (dohľad nad emitentmi / OAM); identifikátor LEI, obdobie a kontexty, detailné označkovanie hlavných konsolidovaných výkazov a blokové označkovanie poznámok, ukotvenie rozšírení taxonómie, jednotky EUR a validácia, s vyriešeným príkladom (lehota podľa smernice o transparentnosti)


**Full skill instructions — Vytvorenie výročnej finančnej správy v ESEF (Inline XBRL / XHTML):**

# Build Slovak ESEF Annual Financial Report (Inline XBRL / XHTML)

## Skill: Convert a consolidated IFRS annual report into an ESEF iXBRL (XHTML) report

**Region:** Slovakia (Slovensko)
**Category:** Government — Financial statements
**Does:** Takes a listed issuer's consolidated IFRS annual financial report and assembles it as a single **ESEF (European Single Electronic Format) Inline XBRL document — an XHTML file with embedded XBRL tags** — for publication and electronic filing under the Transparency Directive regime supervised by **Národná banka Slovenska (NBS)** as the Slovak issuer-supervision / OAM authority.
**Spec:** ESEF Regulatory Technical Standard (Commission Delegated Regulation 2019/815) — Inline XBRL in XHTML using the **ESEF / IFRS taxonomy (2025 edition)**, supervised in Slovakia by NBS.

> Issuers with securities admitted to trading on an EU-regulated market must prepare their **annual financial report (AFR)** in ESEF. The primary consolidated IFRS statements (statement of financial position, profit or loss and OCI, changes in equity, cash flows) are **block- and detail-tagged** with the IFRS taxonomy; the remaining report (notes) is tagged at the prescribed level. The result is a human-readable XHTML carrying machine-readable XBRL. In Slovakia the report is filed to NBS (as the officially appointed mechanism / supervisor) and also deposited with the financial statements. Tags below follow the report and the ESEF taxonomy, not a verbatim schema.

---
## When this applies
- An issuer whose transferable securities are admitted to trading on an EU-regulated market and that prepares **consolidated IFRS** accounts must publish its AFR in ESEF.
- The AFR is published / made public within the Transparency Directive deadline (generally **within 4 months** of the financial year-end — confirm) and filed to NBS / the OAM.
- A corrected report is published as a re-issued ESEF document where required.
- Issuers reporting only individual (non-consolidated) accounts prepare the XHTML; detailed XBRL tagging obligations focus on consolidated IFRS statements.

---
## Structure (REPORT → iXBRL/XHTML)
```
XHTML document (single report file, human-readable)
  Inline XBRL header (ix:header):
     entity identifier (LEI), reporting period, taxonomy entry point (ESEF/IFRS 2025), units (EUR), context dates
  Primary consolidated statements — detail-tagged with IFRS taxonomy concepts:
     výkaz o finančnej situácii      statement of financial position
     výkaz ziskov a strát a OCI       statement of profit or loss and other comprehensive income
     výkaz zmien vo vlastnom imaní    statement of changes in equity
     výkaz o peňažných tokoch         statement of cash flows
  Notes (poznámky) — block tagging at the prescribed mark-up level
  Extension taxonomy + linkbases:   issuer extension concepts anchored to ESEF base concepts
```

---
## Structure / data rules
- Use the **ESEF / IFRS taxonomy edition for the reporting year (2025)** and the correct entry point; tag the primary consolidated statements at the required detail level and block-tag notes per the RTS.
- **Extension elements** created by the issuer must be **anchored** to the closest wider/narrower standard IFRS concept; do not create extensions where a suitable base concept exists.
- Each tagged fact carries the correct **context** (entity LEI, period/instant), **unit** (EUR or shares), **decimals/scale** and **sign**; numeric facts must be internally consistent (subtotals foot, statements cross-tie).
- The **LEI** identifies the issuer; tagged figures must equal the figures in the human-readable report (the XHTML is the official report, not a separate dataset).
- The document must be a valid single XHTML iXBRL file passing ESEF/Arelle-type validation (taxonomy, anchoring, calculation and formula checks).

---
## Worked example (outline)
```
ix:header: LEI=097900XXXX0000000000, period 2025-01-01..2025-12-31, taxonomy=ESEF/IFRS 2025, unit=EUR
Statement of financial position: Assets total = Equity + Liabilities (each line detail-tagged)
Statement of profit or loss: Revenue, Profit for the year (detail-tagged); OCI section tagged
Notes: block-tagged sections; issuer extension "XYZ revenue" anchored to ifrs-full:Revenue
```
Rendered as a single XHTML report carrying inline XBRL, validated, then published and filed to NBS / the OAM within the Transparency-Directive deadline.

---
## Validation checklist
- [ ] **ESEF / IFRS 2025 taxonomy** and correct entry point used; valid single XHTML iXBRL document
- [ ] Issuer **LEI**, reporting period, units (EUR) and contexts correct on every fact
- [ ] Primary consolidated statements **detail-tagged**; notes block-tagged at the required level
- [ ] Extension concepts **anchored** to base IFRS concepts; no needless extensions
- [ ] Decimals/scale/sign correct; subtotals foot and statements cross-tie; tagged figures = visible figures
- [ ] Passes ESEF validation (taxonomy, anchoring, calculation/formula checks)
- [ ] Published and filed to **NBS / OAM** within the Transparency-Directive deadline (~4 months)

---
*Last updated: 2026-06-04 — confirm the current ESEF RTS / IFRS taxonomy edition, tagging scope and mark-up depth, LEI/identifier rules, validation rules, and publication/filing deadline against current ESMA and Národná banka Slovenska (nbs.sk) issuer-supervision guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Podať účtovnú závierku (Register účtovných závierok)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `1872de6d-1cf7-4c05-886a-43d0771c7221`

Preveďte ročnú účtovnú závierku spoločnosti na štruktúrované elektronické podanie do Registra účtovných závierok (RÚZ) — centrálneho registra, kam všetky účtovné jednotky ukladajú svoje závierky — súvaha, výkaz ziskov a strát a poznámky, identifikácia jednotky (IČO, DIČ) a účtovné obdobie, typ závierky, kontrola súčtov a vyriešený príklad


**Full skill instructions — Podať účtovnú závierku (Register účtovných závierok):**

# File Slovak Financial Statements (Register účtovných závierok)

## Skill: Convert annual accounts into a Register of Financial Statements filing

**Region:** Slovakia (Slovensko)
**Category:** Financial statements — Register účtovných závierok (RÚZ)
**Does:** Takes a company's annual accounts and assembles the structured electronic financial-statement filing for the **Register účtovných závierok (RÚZ)** — Slovakia's central register where all accounting entities deposit their financial statements.
**Spec:** Register účtovných závierok (RÚZ) — structured electronic forms (účtovná závierka) per entity type

> The RÚZ is the **single public register** of Slovak financial statements (administered under the MF SR / DataCentrum). Entities file the prescribed **structured forms** — balance sheet (Súvaha), income statement (Výkaz ziskov a strát), and notes (Poznámky) — in the template for their entity type (podnikatelia v PÚ, mikro, malá, veľká, neziskové…). Filing is electronic (via the Finančná správa portal / data box). Element names below follow the form structure.

---

## When this applies

- Every accounting entity deposits its **approved** (or, by the deadline, at least prepared) financial statements in the RÚZ — typically within **6 months** of the balance-sheet date (confirm per entity).
- The filing comprises the structured statements plus, where required, the auditor's report and annual report (deposited as documents).

---

## Structure (RÚZ filing)

```
General data (Všeobecné náležitosti):  IČO, name, legal form, balance-sheet date, period,
                                        statement type (riadna/mimoriadna), template type
Súvaha (balance sheet):                 Aktíva (assets) / Pasíva (equity & liabilities)
Výkaz ziskov a strát (income statement)
Poznámky (notes):                        structured + textual disclosures
(attachments):                           auditor's report, annual report where required
```

---

## Data rules

- **Use the correct entity-type template** (mikro / malá / veľká účtovná jednotka / neziskové), which determines the form layout and required detail.
- **Súvaha must balance:** total Aktíva = total Pasíva; current-period and **prior-period** columns are reported; opening ties to the prior close.
- **Income-statement result** ties into equity in the Súvaha and is disclosed in the Poznámky.
- **General data** (IČO, period, statement type) must match the business register (ORSR); the statement type marks ordinary vs extraordinary.
- Amounts in **EUR**; the filing is electronic and, once accepted, the financial statements become **publicly available** in the register.

---

## Worked example (outline)

```
General: IČO=12345678, ALFA s.r.o., malá účtovná jednotka, balance-sheet date 2025-12-31, riadna
Súvaha:  Aktíva spolu 4,000,000 = Pasíva spolu 4,000,000  ✓  (+ prior-period column)
VZaS:    Výnosy 9,000,000 − Náklady 8,500,000 → výsledok hospodárenia 500,000
Poznámky: structured + textual disclosures; auditor's report attached if required
```

The structured statements are filed electronically to the RÚZ.

---

## Validation checklist

- [ ] Correct **entity-type template** (mikro/malá/veľká/neziskové); statement type (riadna/mimoriadna) right
- [ ] General data (IČO, period, balance-sheet date) match ORSR
- [ ] **Súvaha balances** (Aktíva = Pasíva); prior-period column present; opening ties to last close
- [ ] Income-statement result ties to equity and is disclosed in Poznámky
- [ ] Auditor's report / annual report attached where required
- [ ] EUR amounts; filed electronically within the deadline (~6 months after period end)

---

*Last updated: 2026-05-31 — RÚZ templates, entity-size thresholds, and deadlines may change; confirm the current form template for your entity type, attachment requirements, and the deadline against current Register účtovných závierok / Finančná správa (registeruz.sk, financnasprava.sk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vyplnenie štatistického výkazu ŠÚ SR (elektronický zber)

**Type:** Skill  
**Region:** slovakia  
**Skill ID:** `da0531d3-d904-4a3b-b82b-59d70e2a68ef`

Preveďte podnikové údaje na predpísaný štatistický výkaz (spravodajskou jednotkou vyplňovaný elektronický dotazník) pre Štatistický úrad SR cez portál zber.statistics.sk — identifikácia spravodajskej jednotky (IČO, kód výkazu, sledované obdobie, periodicita), oddiely a ukazovatele v predpísaných jednotkách, klasifikácie SK NACE a územie, kontrolné súčty a krížové kontroly a povinné podanie podľa Programu štátnych štatistických zisťovaní, s vyriešeným príkladom


**Full skill instructions — Vyplnenie štatistického výkazu ŠÚ SR (elektronický zber):**

# Build Slovak Statistical Survey Report (ŠÚ SR štatistický výkaz)

## Skill: Convert business data into a mandatory ŠÚ SR statistical survey

**Region:** Slovakia (Slovensko)
**Category:** Government — Statistics
**Does:** Takes a reporting unit's business data and assembles the prescribed electronic **štatistický výkaz (statistical survey/questionnaire)** as a structured electronic submission to the **Štatistický úrad Slovenskej republiky (ŠÚ SR)** via its electronic collection portal (**zber.statistics.sk** / Elektronický zber údajov).
**Spec:** ŠÚ SR — structured electronic questionnaire per survey form (the survey's current methodology and electronic form definition).

> ŠÚ SR runs the **Program štátnych štatistických zisťovaní** — a programme of mandatory statistical surveys (e.g. monthly/quarterly/annual production, trade, services, labour and investment forms) that selected reporting units must complete. Each survey has its own form code, periodicity and methodology; reporting is compulsory under the State Statistics Act and is for statistical purposes only. The submission follows the **survey's electronic form**, not a single fixed XSD — field names below follow the questionnaire.

---

## When this applies
- A reporting unit (spravodajská jednotka) that ŠÚ SR has **selected and notified** for a given survey must submit by the survey's deadline (varies by form — monthly forms are typically due within a couple of weeks after the period; annual forms have later deadlines — confirm per form).
- Periodicity is **per survey** (mesačné / štvrťročné / ročné); a unit may be in several surveys at once.
- A correction is filed by resubmitting the corrected questionnaire for the period before/after the deadline as the portal allows.

---

## Structure (FORM → submission)
```
Identifikácia spravodajskej jednotky   IČO, name, survey form code (e.g. Prod, Šport, Roč...),
                                       reference period, periodicity
Moduly / oddiely (sections)            the survey's prescribed sections/tables:
   numeric indicators (ukazovatele)    e.g. revenues, output, headcount, hours, investment
   classifications                     SK NACE activity, region (kraj/okres) where required
   textual / qualitative fields        as the form requires
Kontrolné súčty / totals               built-in totals and cross-checks per the form
```

---

## Data rules
- **Use the exact form selected for the unit**: form code, period and section structure are fixed by the survey methodology; do not import another form's layout.
- Indicators are reported in the **prescribed units** (often thousands of EUR or natural units per the form) — follow the questionnaire's unit and rounding instructions.
- Classifications (**SK NACE**, region) must use the current code lists.
- The portal enforces **built-in validations and control sums**; section totals and cross-period checks must pass before submission.
- Data is collected for statistical purposes only and is confidential; it is not a tax filing.

---

## Worked example (outline)
```
Identifikácia: IČO=12345678, form=quarterly production survey, period 2025-Q1
Section 1: revenues (in prescribed units), output, headcount
Section 2: SK NACE activity, region
Control sums: section totals reconcile; period-over-period checks pass
```
Submitted electronically via zber.statistics.sk; portal validations and control sums pass before acceptance.

---

## Validation checklist
- [ ] Correct **survey form code** and reference period for the notified unit
- [ ] IČO, name, SK NACE and region match the register and current code lists
- [ ] Indicators in the **prescribed units / rounding**; required sections complete
- [ ] **Control sums and cross-checks pass** in the portal
- [ ] Periodicity correct (monthly/quarterly/annual); submitted by the survey deadline
- [ ] Submitted via zber.statistics.sk (Elektronický zber údajov)

---

*Last updated: 2026-06-04 — confirm the current survey form, its sections, units/rounding, code lists, and deadline against current Štatistický úrad SR (statistics.sk / zber.statistics.sk) guidance before use.*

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
