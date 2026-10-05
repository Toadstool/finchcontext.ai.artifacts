# Agent: Czech Republic Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Czech Republic: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Czech Republic  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `110907ab-8fb8-5bdb-9d16-605a623faf21`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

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

**Full skill instructions — Vytvoření přiznání k dani z příjmů právnických osob (DPPDP) ve formátu XML:**

# Build Czech Corporate Income Tax Return (DPPDP XML)

## Skill: Convert a CIT computation into the Czech corporate income tax return

**Region:** Czech Republic (Česká republika)
**Category:** Tax — Corporate (daň z příjmů právnických osob)
**Does:** Takes a company's corporate-tax computation and assembles the **DPPDP (přiznání k dani z příjmů právnických osob)** XML for electronic filing through the Finanční správa **EPO / MOJE daně** (Daňový portál), submitted via data box / DIS+.
**Spec:** Finanční správa **DPPDP** XML schema (`dppdp_epo2.xsd`, current version)

> The corporate income tax return (přiznání k DPP) reconciles **accounting profit/loss** to the **tax base** through additions (položky zvyšující) and deductions (položky snižující), applies loss relief and tax reliefs, and computes the tax at the **current CIT rate (21% from 2024)**. Line (řádek) numbers below follow the DPPDP form, not a verbatim XSD.

---

## When this applies

- Legal persons file annually. Deadline is generally **3 months** after the tax period end; **4 months** if filed electronically (and a data box is mandatory for many entities) and **6 months** with a tax advisor / statutory audit.
- The return must accompany the financial statements; advances (zálohy) paid during the period are offset against the final liability.

---

## Structure (DPPDP → XML)

```
Header (VetaD)   tax period (zdaňovací období) from–to, return type (řádné/opravné/dodatečné), DIČ
Payer (VetaP)    entity identification (IČO, name, address), main activity (CZ-NACE)
Tax base build:
   ř.10          accounting profit/loss (výsledek hospodaření před zdaněním)
   ř.20–62       additions: non-deductible expenses, tax vs accounting depreciation diff, provisions
   ř.100–162     deductions: exempt income, dividends, prior-period adjustments
   ř.200         tax base before relief (základ daně)
   ř.230         deduct tax losses carried (odpočet daňové ztráty)
   ř.240–243     deduct R&D / training / donations
   ř.250         adjusted tax base
   ř.280         tax at current rate (daň)
   ř.300–360     tax credits (slevy na dani — e.g. disabled employees, investment incentives)
   ř.340         tax after relief
Settlement:      advances paid (zálohy) → balance to pay or refund
```

---

## Data rules

- Start from **accounting profit/loss (ř.10)**; apply **additions** (e.g. non-tax expenses, accounting-vs-tax depreciation difference, unpaid liabilities) and **deductions** (exempt income, participation-exemption dividends).
- **Tax depreciation (daňové odpisy)** follows the Income Tax Act categories, separate from accounting depreciation — report the difference.
- **Tax-loss relief** may be carried **forward 5 years** (and back 2 years up to a cap); apply before computing tax.
- Tax = adjusted base × **current CIT rate (21%)**; then apply **slevy na dani** (credits) and offset **advances**.
- Round the **tax base down to whole CZK thousands** and the **tax to whole CZK** per the form's rounding rules.

---

## Worked example (outline)

```
Header: DIČ=CZ12345679, period 2025-01-01..2025-12-31, type=řádné
ř.10 accounting profit 5,000,000
ř.40 + non-deductible expenses 300,000 ; ř.50 + depreciation diff 200,000
ř.110 − exempt dividends 500,000
ř.200 base 5,000,000 ; ř.230 − loss carried 1,000,000
ř.250 base 4,000,000 (rounded down to thousands)
ř.280 tax = 4,000,000 × 21% = 840,000 ; ř.340 after credits 800,000
less advances 600,000 → balance to pay 200,000 CZK
```

Emitted as a DPPDP XML and submitted via EPO / DIS+ (data box for mandatory filers).

---

## Validation checklist

- [ ] Current **DPPDP schema** (`dppdp_epo2.xsd`) used; type (řádné/opravné/dodatečné) correct
- [ ] DIČ, IČO, tax period and CZ-NACE activity correct
- [ ] Additions/deductions complete; tax-vs-accounting depreciation difference reported
- [ ] Tax-loss relief within the 5-year carry-forward limit
- [ ] Tax = base × **current CIT rate (21%)**; slevy na dani applied
- [ ] Base rounded down to CZK thousands; tax rounded to whole CZK
- [ ] Advances (zálohy) offset; filed electronically (data box) by the 3/4/6-month deadline

---

*Last updated: 2026-09-27 — confirm the current CIT rate, DPPDP schema version, depreciation and loss-relief rules, rounding, and the filing deadline against current Finanční správa (financnisprava.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Vytvoření vyúčtování daně (VYUCTSD) ve formátu XML

**Type:** Skill  
**Region:** czech  
**Skill ID:** `4dc89f4a-6026-4463-a035-3d2750b3f9cc`

Převeďte roční data o sražené a zálohové dani na vyúčtování daně z příjmů ze závislé činnosti / vybírané srážkou (VYUCTSD) ve formátu XML pro EPO / MOJE daně — měsíční přehled sražené a odvedené daně, daňový bonus, roční doplatek/přeplatek, přílohy s rozpisem na poplatníky a sazby u nerezidentů, s příkladem připraveným k podání datovou schránkou (schéma vyuctsd_epo2.xsd)

**Full skill instructions — Vytvoření vyúčtování daně (VYUCTSD) ve formátu XML:**

# Build Czech Withholding-Tax Statement (VYUCTSD XML)

## Skill: Convert withholding/advance payment data into the annual tax statement

**Region:** Czech Republic (Česká republika)
**Category:** Tax — Withholding (vyúčtování daně)
**Does:** Takes a year's withheld/advance income-tax data and assembles the **VYUCTSD (vyúčtování daně z příjmů ze závislé činnosti / vybírané srážkou)** XML for electronic filing through the Finanční správa **EPO / MOJE daně** (Daňový portál).
**Spec:** Finanční správa **VYUCTSD** XML schema (`vyuctsd_epo2.xsd`, current version)

> A payer of tax (plátce daně) files an annual **vyúčtování** reconciling the income tax it deducted from individuals — either as **advances on employment income (zálohová daň)** or as **final withholding tax (srážková daň, daň vybíraná srážkou)** — against amounts remitted to the tax office. The dataset includes per-month totals and per-employee/recipient detail in attachments (přílohy). Element names below follow the VYUCTSD form, not a verbatim XSD.

---

## When this applies

- Employers / payers file the vyúčtování **annually** after the calendar year. Typical deadlines: **employment advance tax (zálohová daň)** by **1 March** (electronic by **20 March**); **withholding tax (srážková daň)** by **1 April**.
- A **dodatečné/opravné** vyúčtování corrects a previously filed statement; many filers must submit electronically (data box mandatory).

---

## Structure (VYUCTSD → XML)

```
Header (VetaD)   year, statement type (řádné/opravné/dodatečné), kind (zálohová vs srážková), DIČ
Payer (VetaP)    payer identification (IČO/DIČ, name, address)
Monthly grid:
   per month     tax withheld / advances, tax remitted, bonus payouts (daňový bonus)
   annual totals tax due, tax paid, difference (doplatek/přeplatek)
Attachments (přílohy):
   per-recipient / per-employee breakdown of income, tax base, tax withheld
   non-resident recipients and treaty rates where applicable
Declaration      submitter, date
```

---

## Data rules

- Separate vyúčtování for **zálohová daň** (employment advances, net of granted **daňový bonus**) and **srážková daň** (final withholding, e.g. agreements ≤ limit, certain non-resident income).
- **Withholding rates** follow the Income Tax Act (commonly 15%, with the special non-resident/treaty rates) — apply the rate in force for the relevant payments.
- Monthly **withheld vs remitted** amounts must reconcile to the payments made to the tax office; the annual difference is a **doplatek (underpayment)** or **přeplatek (overpayment)**.
- Per-recipient attachments must agree with the issued **potvrzení o zdanitelných příjmech** (income certificates).
- Amounts in **CZK** per the schema's precision.

---

## Worked example (zálohová daň, outline)

```
Header: DIČ=CZ12345679, year 2025, kind=zálohová, type=řádné
Monthly: Jan advances withheld 120,000 / remitted 120,000 ... Dec ...
Annual: tax withheld 1,440,000 ; daňový bonus paid 60,000 ; remitted 1,380,000
Difference: 0 (reconciled)
Příloha: 8 employees, per-employee tax base + advance withheld
```

Emitted as a VYUCTSD XML and submitted via EPO/MOJE daně (data box for mandatory filers).

---

## Validation checklist

- [ ] Current **VYUCTSD schema** (`vyuctsd_epo2.xsd`) used; correct kind (zálohová/srážková) and type
- [ ] DIČ/IČO and year correct
- [ ] Monthly withheld vs remitted reconciles to tax-office payments
- [ ] Daňový bonus netted in the zálohová statement; current withholding rates applied
- [ ] Per-recipient přílohy agree with issued income certificates; non-resident/treaty rates correct
- [ ] Annual difference (doplatek/přeplatek) computed; CZK amounts
- [ ] Filed electronically by the relevant deadline (zálohová ~20 March electronic, srážková ~1 April)

---

*Last updated: 2026-09-27 — confirm the current VYUCTSD schema version, withholding rates, attachment requirements, rounding, and deadlines against current Finanční správa (financnisprava.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Vytvoření výroční zprávy v ESEF (inline XBRL)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `789096f3-390b-47f1-81c3-799649442072`

Převeďte konsolidovanou výroční zprávu podle IFRS na ESEF inline XBRL (XHTML + vložený XBRL) — jednotný evropský formát pro emitenty na regulovaném trhu: značkování primárních výkazů po jednotlivých položkách a blokové značkování příloh, kontexty (období + LEI), měnové jednotky, ukotvení rozšiřujících prvků na taxonomii IFRS/ESEF, kontrola součtů ve výpočtové linkbase a validace, s příkladem pro zveřejnění (dohled ČNB)

**Full skill instructions — Vytvoření výroční zprávy v ESEF (inline XBRL):**

# Build ESEF iXBRL Annual Report (Czech issuers)

## Skill: Convert a consolidated IFRS annual report into ESEF Inline XBRL

**Region:** Czech Republic (Česká republika)
**Category:** Financial statements — ESEF disclosure
**Does:** Takes a listed issuer's consolidated IFRS annual report and tags it as **ESEF Inline XBRL (XHTML + embedded XBRL)** — the EU Single Electronic Format — for disclosure (filed with the issuer's home regulator / ČNB supervision and the regulated-market storage mechanism).
**Spec:** ESEF Regulatory Technical Standards (Commission Delegated Regulation (EU) 2019/815) — Inline XBRL + the **ESEF taxonomy** (IFRS-based, annual release)

> ESEF is mandatory across the EU for **issuers on regulated markets** preparing **consolidated IFRS** statements: the annual financial report is an **XHTML** document with the primary financial statements tagged in **Inline XBRL** and (progressively) the notes **block-tagged**. The ESEF taxonomy extends the **IFRS Taxonomy** and is updated annually. This is an EU-wide pattern — the same skill applies to other regulated markets (NBS/SK, MNB/HU) with the issuer's home-state filing channel.

---

## When this applies

- An issuer whose securities trade on an EU **regulated market** and that prepares **consolidated** accounts under IFRS files its **Annual Financial Report** in ESEF.
- Single (non-consolidated) statements may be in XHTML without full tagging; **consolidated IFRS** statements require iXBRL tagging.

---

## Tagging requirements

```
XHTML document          the full annual financial report, human-readable
Inline XBRL facts:
   Primary statements   statement of financial position, P&L / OCI, cash flows, changes in equity
                        → each line item tagged to an IFRS/ESEF element
   Notes (block tagging) defined sections of the notes tagged as text blocks
   Entity & period      contexts (period instant/duration + entity LEI)
   Units                iso4217 currency; shares; per-share
   Extensions           issuer-specific elements anchored to the ESEF/IFRS core
```

---

## Tagging rules

- **Use the IFRS/ESEF taxonomy element** for each primary-statement line; where no core element fits, create an **extension element** and **anchor** it to the closest wider/narrower core concept (anchoring is mandatory under ESEF).
- **Mark up the primary statements** at line-item granularity; **block-tag** the notes for the periods where note tagging applies.
- **Every fact needs a context** (period + **entity LEI**), and numeric facts need a **unit** and **decimals/scale**; displayed values reconcile to tagged values.
- **Sign/format conventions:** use the correct sign and the calculation linkbase so subtotals/totals foot.
- **Validate** with an ESEF/Arelle validator (and the issuer's filing-platform rules) — common errors are missing anchoring, wrong taxonomy year, and context/unit mistakes.

---

## Worked example (one fact, inline)

```html
<!-- Total assets of CZK 5,250 thousand at 31 Dec 2025 (consolidated); contextRef = instant context carrying the entity LEI -->
<ix:nonFraction
   name="ifrs-full:Assets"
   contextRef="c-2025-12-31"
   unitRef="czk"
   decimals="-3"
   scale="3"
   format="ixt:num-dot-decimal">5,250</ix:nonFraction>
<!-- tagged value = 5,250 × 10^3 = CZK 5,250,000 -->
```

With the entity LEI + period contexts and CZK unit declared in the iXBRL header; the XHTML renders the full report.

---

## Validation checklist

- [ ] Issuer in scope (EU regulated market, **consolidated IFRS**); **current-year ESEF/IFRS taxonomy** used
- [ ] Primary statements tagged at line-item level; notes **block-tagged** where required
- [ ] **Extension elements anchored** to core IFRS/ESEF concepts (mandatory)
- [ ] Every fact has a context (period + **entity LEI**); numeric facts have unit + decimals/scale; values reconcile
- [ ] Calculation linkbase **foots** (components → subtotals/totals); signs correct
- [ ] XHTML is a faithful rendering of the annual report
- [ ] Passes ESEF/Arelle validation and the home-regulator filing-platform checks before submission

---

*Last updated: 2026-09-27 — the ESEF/IFRS taxonomy and note-tagging scope update annually; confirm the current taxonomy year, anchoring and block-tagging requirements, and the home-state (ČNB) filing channel against current ESMA ESEF and ČNB guidance before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Vytvoření statistického výkazu pro ČSÚ (DANTE WEB)

**Type:** Skill  
**Region:** czech  
**Skill ID:** `3f4fa843-300d-458d-9c5a-bdd7d96cf7bf`

Převeďte podniková data na povinný statistický výkaz pro Český statistický úřad přes DANTE WEB / Portál respondenta (změna portálu v roce 2026) — identifikace zpravodajské jednotky (IČO) a čísla výkazu, vyplnění proměnných podle definic a jednotek průzkumu (tržby, zaměstnanost, mzdy, fyzické objemy), klasifikace CZ-NACE/CZ-CPA, kontroly konzistence a sladění s účetnictvím, s příkladem a lhůtami

**Full skill instructions — Vytvoření statistického výkazu pro ČSÚ (DANTE WEB):**

# Build Czech Statistical Report for ČSÚ (DANTE WEB)

## Skill: Convert business data into a mandatory ČSÚ statistical report

**Region:** Czech Republic (Česká republika)
**Category:** Government — Statistics (ČSÚ)
**Does:** Takes a respondent's business data and assembles a structured **statistical report (výkaz)** for submission to the Czech Statistical Office (ČSÚ) through **DANTE WEB / the Respondent Portal**, completing the form for the relevant survey (e.g. P, Prům, Stav, Zahr, ICT outputs).
**Spec:** ČSÚ — DANTE WEB electronic report (per-survey výkaz definition; **2026 portal change**)

> Selected reporting units (zpravodajské jednotky) are **legally obliged** to complete periodic statistical surveys under the státní statistická služba. Forms are filed electronically through **DANTE WEB**; ČSÚ is migrating respondents to a new **Respondent Portal in 2026**, so the access route and authentication may change. Each survey has its own form code, reference period and variable set. This skill describes preparing and submitting the structured výkaz; field names follow the specific survey form, not a verbatim schema.

---

## When this applies

- A unit is in scope when ČSÚ **selects it into the sample** (or it is a census unit) for a given survey; the obligation and the form code are notified to the respondent.
- Frequency varies by survey — **monthly, quarterly, or annual** — each with its own deadline; nil/"no activity" returns are still required when requested.

---

## Structure (survey form → submission)

```
Identification    reporting unit IČO, survey code (číslo výkazu),
                  reference period (month/quarter/year)
Variable blocks   survey-specific indicators, e.g.:
   revenue / tržby, output, orders (industry/trade surveys)
   employment headcount and wages (mzdy)
   physical quantities / production volumes
   investment, energy, ICT usage (per survey)
Methodological codes  CZ-NACE activity, CZ-CPA product codes where required
Submission        upload / online form completion via DANTE WEB / Respondent Portal
```

---

## Data rules

- Report against the **exact variable definitions and units** of the survey (some in CZK thousands, some in physical units, some headcount) — units differ per cell, so follow each form's instructions.
- Classify activity with **CZ-NACE** and, where the form requires, products with **CZ-CPA**; codes must be current.
- Apply **edit/consistency checks** built into DANTE WEB (totals vs components, period-over-period plausibility) before submitting; resolve flagged values.
- Figures should reconcile to the respondent's accounting/payroll source data and, where overlapping, to other ČSÚ returns and Intrastat.
- Confirm the **2026 portal/authentication change** (DANTE WEB → Respondent Portal) before filing, as login and submission steps may differ.

---

## Worked example (quarterly P-survey, outline)

```
Identification: IČO=12345679, survey=P 5-01, period 2026-Q1
Variables: revenue from own products/services 12,500 (CZK thousand)
           average registered headcount 48 ; wage costs 9,800 (CZK thousand)
           CZ-NACE main activity 25.62
```

Completed in DANTE WEB / the Respondent Portal; the portal's edit checks must pass before the výkaz is accepted.

---

## Validation checklist

- [ ] Unit confirmed in scope; correct **survey code (číslo výkazu)** and reference period
- [ ] Variables match the form's definitions and **units** (CZK thousands / physical / headcount)
- [ ] **CZ-NACE** (and CZ-CPA where required) codes current and correct
- [ ] DANTE WEB **edit/consistency checks** pass (totals foot; plausibility vs prior period)
- [ ] Figures reconcile to accounting/payroll source data; overlap with other returns consistent
- [ ] 2026 **Respondent Portal** access/authentication confirmed; filed by the survey deadline (nil return if required)

---

*Last updated: 2026-09-27 — confirm the current survey form definitions, classification (CZ-NACE/CZ-CPA) versions, the 2026 DANTE WEB / Respondent Portal change, and deadlines against current ČSÚ (csu.gov.cz, dante.gov.cz) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Založení účetní závěrky do sbírky listin

**Type:** Skill  
**Region:** czech  
**Skill ID:** `c63e8bf6-bb75-4474-aa63-a16e52e6070f`

Sestavte elektronické podání schválené účetní závěrky do sbírky listin veřejného rejstříku (rejstříkové soudy, Ministerstvo spravedlnosti) přes datovou schránku nebo ePodatelnu — rozsah dokumentů podle velikostní kategorie a auditu (rozvaha, výkaz zisku a ztráty, příloha, výroční zpráva, zpráva auditora, rozhodnutí o rozdělení zisku), volba kanálu včetně podání jednou cestou přes správce daně, s příkladem a lhůtami (do 12 měsíců od rozvahového dne)

**Full skill instructions — Založení účetní závěrky do sbírky listin:**

# File Financial Statements to the Collection of Deeds (Sbírka listin)

## Skill: Submit approved financial statements to the Czech Collection of Deeds

**Region:** Czech Republic (Česká republika)
**Category:** Government — Financial statements (Sbírka listin)
**Does:** Takes a company's **approved financial statements** and assembles the electronic submission to the **Sbírka listin** (Collection of Deeds) of the public register kept by the registry courts (Ministerstvo spravedlnosti), filed via **data box (datová schránka)** or the court's **ePodatelna**.
**Spec:** Ministerstvo spravedlnosti — Sbírka listin electronic-submission rules (PDF documents + structured form; current version)

> Czech entities recorded in the public register (obchodní rejstřík) must **publish** their financial statements by lodging them in the **Sbírka listin**. Documents are submitted as **PDF** with an accompanying electronic submission form to the competent **registry court (rejstříkový soud)**, typically through the company's **data box** or the **veřejný rejstřík** online filing. There is also a route to file accounts **once** via the tax administration for onward transmission to the register. This skill describes the document set and submission, not an XML schema.

---

## When this applies

- Entities in the public register (s.r.o., a.s., družstvo, branches, certain others) lodge their **annual financial statements** after approval by the competent body (valná hromada / general meeting).
- Timing: file **without undue delay** after approval and at the latest **within 12 months** of the balance-sheet date even if not yet approved; the document set depends on the entity's **size category** and audit status.

---

## Structure (submission package)

```
Submission form     filer identity, IČO, registry court, list of documents lodged
Documents (PDF):
   účetní závěrka    financial statements — rozvaha (balance sheet),
                     výkaz zisku a ztráty (P&L), příloha (notes);
                     cash-flow + statement of changes in equity where required
   výroční zpráva    annual report (where the entity must prepare one)
   zpráva auditora   auditor's report (for audited entities)
   návrh / rozhodnutí o rozdělení zisku (profit-distribution decision)
   zpráva o vztazích related-party report where applicable
Signature / channel data box message OR qualified e-signature via ePodatelna
```

---

## Data rules

- Documents are lodged as **PDF** (text-readable); identify the entity by **IČO** and direct the filing to the **competent registry court** for the entity's seat.
- The **required document set scales with size category** (micro / small / medium / large) — micro and small unaudited entities may omit the P&L from publication and need not file an annual report; audited entities must include the **auditor's report** and annual report.
- File **after approval**; if not approved within the deadline, lodge the unapproved statements and supplement the approval decision later.
- Amounts in the statements are in **CZK** (thousands as presented); ensure the published figures match those approved and any tax-return attachments.
- The **single-filing route via the tax administration** (submit accounts once with the CIT return for onward transfer to the register) is an alternative — pick one channel to avoid duplicate lodging.

---

## Worked example (small s.r.o., outline)

```
Filer: IČO=12345679, registry court = Městský soud v Praze
Documents:
   Rozvaha 2025 (PDF), Příloha 2025 (PDF)   [small unaudited: P&L may be omitted]
   Rozhodnutí valné hromady o schválení a rozdělení zisku (PDF)
Channel: company data box → rejstříkový soud
```

Submitted as a data-box message (or via the veřejný rejstřík ePodatelna); the court publishes the documents in the Sbírka listin.

---

## Validation checklist

- [ ] Document set matches the entity's **size category** and audit status
- [ ] Statements **approved** (or unapproved version lodged within the deadline, approval supplemented later)
- [ ] Correct **registry court** for the seat; IČO and entity name correct
- [ ] PDFs are text-readable; figures match the approved statements (and CIT-return attachment)
- [ ] Single channel chosen (data box / ePodatelna **or** the tax-administration onward route) — no duplicate filing
- [ ] Lodged without undue delay after approval and within 12 months of the balance-sheet date

---

*Last updated: 2026-09-27 — confirm the current size-category document requirements, accepted formats, the tax-administration onward-filing option, and deadlines against current Ministerstvo spravedlnosti / veřejný rejstřík (justice.cz, or.justice.cz) guidance before use.*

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
