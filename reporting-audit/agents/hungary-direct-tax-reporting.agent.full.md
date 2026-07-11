# Agent: Hungary Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Hungary: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Hungary  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `622203e2-d955-52b6-b3ad-e16fb7ed1e23`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Hungary Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: KSH OSAP statisztikai kérdőív létrehozása (KSH-ELEKTRA / iFORM); ESEF éves pénzügyi beszámoló (Inline XBRL XHTML) létrehozása; Éves beszámoló benyújtása (OBR e-beszámoló).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: KSH OSAP statisztikai kérdőív létrehozása (KSH-ELEKTRA / iFORM)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `dd7cf973-2791-41a6-9d49-32e64e89baea`

Alakítsa át a vállalkozás adatait (árbevétel, létszám, termelés, árak stb.) kötelező OSAP statisztikai kérdőívvé a KSH-hoz, a KSH-ELEKTRA / iFORM portálon, CSV vagy dataXML formátumban — az adatszolgáltató (statisztikai számjel / adószám), az OSAP-szám és a vonatkozási időszak, a kérdőív mezőkódjaihoz rendelt adatcellák a megadott mértékegységekkel, a beépített összefüggés-ellenőrzések, a nemleges adatszolgáltatás és a helyesbítés kezelésével, kidolgozott példával


**Full skill instructions — KSH OSAP statisztikai kérdőív létrehozása (KSH-ELEKTRA / iFORM):**

# Build Hungarian Statistical Questionnaire (KSH-ELEKTRA OSAP CSV/dataXML)

## Skill: Convert business data into a mandatory OSAP statistical questionnaire

**Region:** Hungary (Magyarország)
**Category:** Government — Statistics
**Does:** Takes a respondent's business data (turnover, headcount, production, prices, etc.) and assembles the **OSAP questionnaire** (Országos Statisztikai Adatfelvételi Program) as CSV or dataXML for electronic filing to the **KSH** (Központi Statisztikai Hivatal) through the **KSH-ELEKTRA / iFORM** portal — declaring the respondent, the reference period, and the questionnaire's data cells per the OSAP collection's specification.

**Spec:** KSH — KSH-ELEKTRA / iFORM questionnaire per OSAP register (collection- and version-specific)

> Mandatory statistical data supply runs through the **OSAP** (the national programme of statistical data collections). Each collection has an **OSAP number**, a reference period (monthly, quarterly, or annual), and its own questionnaire layout published in KSH-ELEKTRA's iFORM tool; software can upload **CSV or dataXML** matching that layout instead of typing into iFORM. Element/column names below follow the specific OSAP questionnaire, not a single verbatim XSD — each OSAP number has its own structure and version, so confirm the current specification for your collection.

---

## When this applies

- A business is selected/obliged to report a specific **OSAP collection** (identified by its OSAP number) to KSH by the published deadline.
- The reference period is monthly, quarterly, or annual depending on the collection; deadlines are set per questionnaire (often around the 10th–15th, or by a stated date).
- You want to upload structured **CSV / dataXML** that matches the iFORM template rather than completing the form by hand, including nil returns and corrections.

---

## Structure (OSAP questionnaire → CSV/dataXML)

```
header        respondent: statisztikai számjel (17-digit stat. id) / adószám, name,
              OSAP number, reference period (YYYY / YYYY-MM / quarter), questionnaire version
identification questionnaire id, respondent contact, nil-return flag where applicable
data cells    per the specific questionnaire: numeric/coded cells keyed by the
              questionnaire's field codes (e.g. turnover, headcount, quantities, prices)
              with measurement units defined by the spec
```

---

## Data rules

- **Respondent identified by the statisztikai számjel** (17-digit statistical identifier) and/or adószám; these must match the KSH respondent register for the collection.
- **Each data cell maps to the questionnaire's field code and unit** (HUF thousands, pieces, kg, etc.) exactly as the OSAP specification defines — do not invent fields; column order/codes are fixed per template.
- **Internal arithmetic checks** built into the questionnaire (subtotals = sum of parts, ratios within range) must hold; KSH-ELEKTRA validates on upload.
- **Nil return** (nemleges adatszolgáltatás) is filed explicitly when there is no activity; **corrections** resubmit the period referencing the same OSAP/period.
- Monetary amounts typically in **HUF thousands** per the form convention; confirm rounding and unit per the specific questionnaire.

---

## Worked example (outline)

```
header:  statisztikai számjel=12345678-6201-113-01, OSAP=<number>, period=2026-Q1, version=<current>
cells:   nettó árbevétel=120,000 (eFt), átlagos létszám=45 (fő), export árbevétel=30,000 (eFt)
check:   export ≤ total árbevétel  ✓
```

Uploaded as CSV/dataXML to KSH-ELEKTRA (iFORM), validated against the questionnaire template, then submitted for the period.

---

## Validation checklist

- [ ] **Correct OSAP number** and **current questionnaire version/template** confirmed in KSH-ELEKTRA
- [ ] Respondent **statisztikai számjel (17)** / adószám match the KSH register
- [ ] Reference period and questionnaire id correct; nil-return flagged where applicable
- [ ] Data cells keyed to the questionnaire's field codes with correct units
- [ ] Built-in arithmetic/consistency checks pass (subtotals, ratios)
- [ ] CSV/dataXML structure matches the iFORM template; corrections reference the same OSAP/period
- [ ] HUF (thousands) amounts per the form; deadline met

---

*Last updated: 2026-06-04 — OSAP questionnaire layouts, field codes, and deadlines are collection- and version-specific; confirm the current schema/version, identifiers, rounding, and deadline against current authority (ksh.gov.hu / elektra.ksh.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: ESEF éves pénzügyi beszámoló (Inline XBRL XHTML) létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `356dc979-cead-4091-816d-4682d94df53f`

Alakítsa át a kibocsátó konszolidált IFRS éves pénzügyi beszámolóját ESEF (European Single Electronic Format) jelentéssé Inline XBRL (iXBRL) formátumban, XHTML-be ágyazva, az MNB-hez (tőkepiaci kibocsátói felügyelet) történő benyújtáshoz és a BÉT csatornákon való közzétételhez — a fő kimutatások részletes (detail) címkézése és a kiegészítő mellékletek blokk-címkézése a 2025-ös IFRS taxonómia szerint, a kiterjesztések (extension) bekötésével (anchoring) és az ESEF beadási szabályok szerinti validálással, LEI-azonosítóval, kidolgozott példával


**Full skill instructions — ESEF éves pénzügyi beszámoló (Inline XBRL XHTML) létrehozása:**

# Build Hungarian ESEF Annual Financial Report (Inline XBRL XHTML)

## Skill: Convert a consolidated IFRS annual report into ESEF iXBRL

**Region:** Hungary (Magyarország)
**Category:** Government — Financial statements
**Does:** Takes an issuer's consolidated IFRS annual financial report and assembles the **ESEF** (European Single Electronic Format) report as **Inline XBRL (iXBRL)** embedded in **XHTML** for electronic filing to the **MNB** as capital-market issuer supervisor (and disclosure via the Budapest Stock Exchange / regulated-market channels) — tagging the primary financial statements and (block-tagging) the notes against the current ESEF / IFRS taxonomy.

**Spec:** ESEF Regulatory Technical Standards — ESEF taxonomy (2025 IFRS taxonomy edition) Inline XBRL / XHTML

> Issuers whose securities are admitted to trading on an EU regulated market (in Hungary, on the **BSE / BÉT**) must publish their **annual financial report in ESEF** — a single XHTML document with the **consolidated IFRS** statements machine-tagged as **Inline XBRL**. The whole report is human-readable XHTML; the primary statements (statement of financial position, P&L/OCI, equity, cash flows) are **detail-tagged** and the notes are **block-tagged** using the ESEF taxonomy (the **2025 IFRS taxonomy** edition), with entity-specific extensions anchored to taxonomy elements. MNB supervises issuer disclosure in Hungary. Concept names below follow the ESEF/IFRS taxonomy presentation, not a verbatim XSD; the taxonomy edition is versioned annually, so confirm the current one.

---

## When this applies

- A regulated-market issuer (admitted to trading on the BSE / an EU regulated market) prepares **consolidated** accounts under **IFRS** and must file its annual financial report in ESEF.
- The annual financial report is published within the statutory window after the financial year-end (per the Transparency framework — typically **4 months**), with the ESEF iXBRL package as the official format.
- Single (non-consolidated) reports and non-IFRS issuers may have lighter or no tagging obligations — confirm scope; this skill targets the consolidated-IFRS ESEF case.

---

## Structure (annual report → iXBRL XHTML)

```
container     XHTML document (the readable annual report) with inline XBRL markup
header/context entity id (LEI), reporting period, currency, IFRS taxonomy edition (2025)
detail tags   primary statements (financial position, profit or loss & OCI, changes in
              equity, cash flows) — each line tagged to an IFRS taxonomy concept
block tags    notes to the financial statements — block-tagged (and, per phase-in,
              with marked-up detail) against the taxonomy
extensions    entity-specific concepts anchored (wider/narrower) to base taxonomy elements
package       reporting package (XHTML + extension taxonomy + filing rules conformance)
```

---

## Data rules

- **Entity identified by its LEI**; the period, presentation currency, and the **IFRS taxonomy edition (2025)** must be set in the iXBRL contexts.
- **Primary statements are detail-tagged** to standard IFRS concepts; **notes are block-tagged** per the ESEF phase-in; signs, scales (decimals/scale), and units must be correct.
- **Extension elements** (where the issuer needs a concept not in the taxonomy) must be **anchored** to the closest wider/narrower base element per the ESEF rules; avoid unnecessary extensions.
- **The visible XHTML and the tagged values must agree** — the inline facts present exactly the figures shown to readers; the package must pass ESEF/Filing-Rules validation.
- **Consolidated IFRS** figures; amounts in the presentation currency (HUF or other) with consistent scaling; the report must tie to the audited financial statements.

---

## Worked example (outline)

```
context: LEI=<20-char LEI>, period=2025-01-01..2025-12-31, currency=HUF, taxonomy=IFRS 2025
detail:  Revenue=120,000 (mFt) → ifrs-full:Revenue ; Profit=9,000 (mFt) → ifrs-full:ProfitLoss
block:   Note "Significant accounting policies" block-tagged
extension: "Adjusted EBITDA" anchored (narrower) to a base IFRS performance concept
package: XHTML + extension taxonomy, passes ESEF filing-rules validation
```

Produced as a single iXBRL XHTML package, validated against ESEF/IFRS-2025 rules, then filed to MNB and disclosed via the BSE channels.

---

## Validation checklist

- [ ] **Current ESEF / IFRS taxonomy edition (2025)** used; consolidated-IFRS scope confirmed
- [ ] Entity **LEI**, reporting period, presentation currency, and units/scale set in iXBRL contexts
- [ ] Primary statements **detail-tagged**; notes **block-tagged** per the phase-in
- [ ] Extension concepts **anchored** (wider/narrower) to base taxonomy elements; no needless extensions
- [ ] Visible XHTML figures equal the tagged inline facts; signs and decimals correct
- [ ] Package passes **ESEF filing-rules / formula** validation
- [ ] Ties to the audited financial statements; filed to MNB & disclosed via BSE within the deadline (~4 months)

---

*Last updated: 2026-06-04 — the ESEF taxonomy edition, tagging scope, and disclosure deadlines change annually; confirm the current schema/version (IFRS taxonomy edition), identifiers (LEI), scaling, and deadline against current authority (mnb.hu / bse.hu / ESMA) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Éves beszámoló benyújtása (OBR e-beszámoló)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `111d684e-82c6-4c21-acc5-85a0106cbd36`

Alakítsa át a társaság éves beszámolóját elektronikus e-beszámoló adattá — mérleg, eredménykimutatás és kiegészítő melléklet —, amelyet az Igazságügyi Minisztérium Online Beszámoló- és Űrlapkitöltő Rendszerén (OBR) keresztül, Cégkapun át nyújtanak be — cégadatok és üzleti év, a mérlegfőösszeg és az eredmény egyezősége, a beszámoló típusa, és egy kidolgozott példa


**Full skill instructions — Éves beszámoló benyújtása (OBR e-beszámoló):**

# File Hungarian Annual Report (OBR e-beszámoló)

## Skill: Convert annual accounts into an e-beszámoló filing

**Region:** Hungary (Magyarország)
**Category:** Financial statements — e-beszámoló (OBR)
**Does:** Takes a company's annual accounts and assembles the electronic **e-beszámoló** (annual report) filing — balance sheet (mérleg), income statement (eredménykimutatás), and notes (kiegészítő melléklet) — submitted via the Ministry of Justice **Online Beszámoló- és Űrlapkitöltő Rendszer (OBR)** through Cégkapu.
**Spec:** Igazságügyi Minisztérium **OBR / e-beszámoló** electronic forms (per accounting-law schema)

> Hungarian companies deposit and publish their annual financial statements electronically via the **OBR** (the e-beszámoló portal), submitted through **Cégkapu** (the company gateway). The forms follow the Accounting Act (Sztv.) templates by report type (full/simplified annual report, micro). Filing the e-beszámoló also satisfies the corporate-tax-linked deposit obligation. Element names below follow the form structure.

---

## When this applies

- A company files its **approved** annual report electronically by the statutory deadline — generally within **5 months** of the balance-sheet date (by 31 May for a calendar year); some entities differ.
- The submission includes the mérleg, eredménykimutatás, kiegészítő melléklet, and (where applicable) the auditor's report and a publication of the adózott eredmény allocation.

---

## Structure (e-beszámoló → OBR form)

```
General data:     cégjegyzékszám (company reg. no.), adószám, name, period, report type
Mérleg:           Eszközök (assets) / Források (equity & liabilities) — "A" or "B" layout
Eredménykimutatás: income statement (összköltség or forgalmi költség eljárás)
Kiegészítő melléklet: notes (structured + textual)
(attachments):    auditor's report; resolution on the result allocation
```

---

## Data rules

- **Use the correct report-type template** (éves beszámoló / egyszerűsített éves beszámoló / mikrogazdálkodói) per the company's size thresholds.
- **Mérleg must balance:** Eszközök = Források; current and **prior-year** columns; opening ties to the prior close.
- **Income-statement result (adózott eredmény)** ties to equity and to the result-allocation resolution.
- **General data** (cégjegyzékszám, adószám) must match the company register; the report type and accounting method (összköltség vs forgalmi költség) are declared.
- Amounts in **HUF** (thousands, per the form convention); filed via **Cégkapu**; the report becomes publicly available.

---

## Worked example (outline)

```
General: cégjegyzékszám 01-09-123456, adószám 12345678-2-42, period 2025, éves beszámoló
Mérleg:  Eszközök 800,000 eFt = Források 800,000 eFt  ✓  (+ prior-year column)
Eredménykimutatás: Értékesítés nettó árbevétele 1,200,000 eFt − ráfordítások → adózott eredmény 90,000 eFt
Kiegészítő melléklet: structured + textual notes; result-allocation resolution attached
```

The e-beszámoló is submitted via the OBR through Cégkapu.

---

## Validation checklist

- [ ] Correct **report-type template** (éves / egyszerűsített / mikro) per size thresholds
- [ ] General data (cégjegyzékszám, adószám, period) match the company register; report type & method declared
- [ ] **Mérleg balances** (Eszközök = Források); prior-year column present; opening ties to last close
- [ ] Income-statement result ties to equity and the result-allocation resolution
- [ ] Auditor's report attached where required
- [ ] HUF (thousands) amounts; submitted via **Cégkapu / OBR** by the deadline (~5 months / 31 May)

---

*Last updated: 2026-05-31 — e-beszámoló templates, size thresholds, and deadlines may change; confirm the current OBR form for your report type, attachment requirements, and the deadline against current Igazságügyi Minisztérium (e-beszamolo.im.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
