# Agent: Germany Annual Statutory Close Agent

Complex, multi-step Annual Statutory Close process for Germany: the German Jahresabschluss close — the Lohnsteuer-Anmeldung wage-tax leg, the E-Bilanz tax balance sheet, the Gewerbesteuer trade-tax return computed from it, and the Bundesanzeiger publication of the statutory accounts, all reconciled to one set of figures. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Annual Statutory Close  
**Skill steps:** 4  
**Agent ID:** `d98b9d36-98bb-5bb1-9a9e-c205a37cd4fe`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Annual Statutory Close cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Lohnsteuer-Anmeldung erzeugen (ELSTER XML); E-Bilanz (XBRL) nach § 5b EStG erzeugen; Gewerbesteuererklärung als ELSTER-XML erzeugen; Offenlegung im Bundesanzeiger erzeugen (XBRL).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Lohnsteuer-Anmeldung erzeugen (ELSTER XML)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `059b6b7e-5990-485e-beb3-d17b43684544`

Konvertieren Sie die im Zeitraum einbehaltene Lohnsteuer in die Lohnsteuer-Anmeldung — die Steueranmeldung des Arbeitgebers — als ELSTER-XML, das über ERiC an das Finanzamt übermittelt wird — Steuernummer, Anmeldungszeitraum (Monat/Quartal), Lohnsteuer, Solidaritätszuschlag, Kirchensteuer und pauschale Lohnsteuer, Summenbildung und ein durchgearbeitetes Beispiel

**Full skill instructions — Lohnsteuer-Anmeldung erzeugen (ELSTER XML):**

# Generate German Wage-Tax Declaration (Lohnsteuer-Anmeldung — ELSTER XML)

## Skill: Convert withheld wage tax into a Lohnsteuer-Anmeldung ELSTER XML

**Region:** Germany (Deutschland)
**Category:** Payroll — Lohnsteuer
**Does:** Takes the wage tax withheld from employees in a period and assembles the **Lohnsteuer-Anmeldung** — the employer's payroll-tax declaration — as the **ELSTER** XML transmitted via ERiC to the Finanzamt.
**System:** ELSTER (via ERiC) — Lohnsteuer-Anmeldung

> Employers withhold **Lohnsteuer** (wage tax) plus **Solidaritätszuschlag** and **Kirchensteuer** (church tax) from employees and declare/remit them via the Lohnsteuer-Anmeldung. The filing frequency (**monthly / quarterly / annual**) depends on the prior year's wage-tax amount. Figures are reported against the form's Kennzahlen, which can change yearly — map onto the **current** schema. Transmission is authenticated (ELSTER certificate).

---

## When this applies

- Monthly filers (prior-year Lohnsteuer over the higher threshold) file by the **10th** of the following month; quarterly/annual filers by the 10th after their period. A Dauerfristverlängerung is **not** available for Lohnsteuer.
- The amounts declared must equal the wage tax actually withheld and are remitted to the Finanzamt.

---

## Structure (Lohnsteuer-Anmeldung → XML)

```
Header        Steuernummer / Finanzamt, period (month/quarter/year), filing frequency
Wage-tax block:
   Lohnsteuer withheld
   Solidaritätszuschlag (on the Lohnsteuer)
   Kirchensteuer (per denomination, by Land)
   pauschale Lohnsteuer (flat-rate, e.g. minijobs handled separately/where applicable)
   corrections to prior periods
Total         total payroll tax to remit
```

---

## Data rules

- **Report the actual withheld amounts** per category: Lohnsteuer, **Solidaritätszuschlag**, and **Kirchensteuer** (split by denomination, since church-tax rates differ by Bundesland — 8% or 9%).
- **Filing frequency** is set by the prior year's total Lohnsteuer (thresholds for monthly vs quarterly vs annual) — use the correct period.
- **Pauschalierung:** flat-rate wage tax (e.g. certain benefits) is declared per the form's rules; minijob flat contributions go via the Minijob-Zentrale, not here.
- **Corrections** to a previous period adjust the current declaration or are filed as a corrected Anmeldung.
- Amounts in EUR; ERiC validates against the current schema before transmission.

---

## Worked example (monthly, outline)

```
Header: Steuernummer …, period 2025-05, monthly
   Lohnsteuer                 50,000.00
   Solidaritätszuschlag        1,200.00
   Kirchensteuer (ev. + rk.)   3,800.00
Total to remit               55,000.00
```

Emitted as the Lohnsteuer-Anmeldung ELSTER XML and transmitted via ERiC to the Finanzamt.

---

## Validation checklist

- [ ] Current-year **Lohnsteuer-Anmeldung** schema / Kennzahlen used; Steuernummer/Finanzamt correct
- [ ] **Filing frequency** (monthly/quarterly/annual) matches the prior-year Lohnsteuer threshold; period correct
- [ ] Lohnsteuer, **Solidaritätszuschlag**, and **Kirchensteuer** (per denomination/Land rate) reported as withheld
- [ ] Flat-rate (pauschale) wage tax handled per the form; minijobs routed to the Minijob-Zentrale
- [ ] Corrections to prior periods reflected; total = sum of categories
- [ ] ERiC validation passes; authenticated transmission; deadline (10th) met

---

*Last updated: 2026-05-31 — Lohnsteuer-Anmeldung Kennzahlen, thresholds, and church-tax rates change; confirm the current schema, filing-frequency thresholds, and church-tax rates against current ELSTER / Finanzverwaltung (elster.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: E-Bilanz (XBRL) nach § 5b EStG erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `315eb26e-768f-4eff-8715-1c5c450f2af0`

Wandeln Sie die steuerliche Bilanz und Gewinn- und Verlustrechnung in eine E-Bilanz im XBRL-Format nach der HGB-Kerntaxonomie um, übermittelt per ELSTER/ERiC — GCD-Stammdaten, Bilanz (Aktiva/Passiva), GuV, Überleitungsrechnung (bei Handelsbilanz), Befüllung aller Mussfelder (leere als NIL), geforderte Granularität und Davon-Positionen, Bilanzsumme-Abgleich und ERiC-Validierung, mit Beispiel

**Full skill instructions — E-Bilanz (XBRL) nach § 5b EStG erzeugen:**

# Generate German E-Bilanz (XBRL)

## Skill: Convert the tax balance sheet & P&L into an E-Bilanz XBRL filing

**Region:** Germany (Deutschland)
**Category:** Financial statements — E-Bilanz
**Does:** Takes a company's tax balance sheet and income statement and tags them as **E-Bilanz XBRL** against the German **HGB / E-Bilanz Kerntaxonomie**, transmitted to the tax administration via **ELSTER/ERiC**.
**Spec:** Finanzverwaltung E-Bilanz — XBRL (HGB Kerntaxonomie, annual release) via ERiC

> Under **§ 5b EStG**, businesses must transmit the content of the balance sheet and income statement **electronically as XBRL** (E-Bilanz). The **Kerntaxonomie** is updated annually and includes many **Mussfelder (mandatory fields)** that must be present (even if reported empty/`NIL`) for the filing to be accepted. This is distinct from the **Offenlegung** (Bundesanzeiger disclosure) and from the tax returns. Element names below follow the taxonomy structure.

---

## When this applies

- Companies and other businesses determining profit by **Betriebsvermögensvergleich** transmit the E-Bilanz for each financial year alongside their tax filings.
- The data is the **tax** balance sheet/P&L (Steuerbilanz), or the commercial balance sheet plus an **Überleitungsrechnung** (reconciliation to tax values).

---

## Structure (E-Bilanz → XBRL)

```
GCD module (Global Common Data)   company identification, fiscal year, legal form, balance-sheet type
GAAP module:
   Bilanz                          assets (Aktiva) and equity & liabilities (Passiva)
   Gewinn- und Verlustrechnung     income statement (Gesamtkosten- or Umsatzkostenverfahren)
   Überleitungsrechnung            reconciliation commercial → tax values (if a Handelsbilanz is filed)
   Steuerliche Modifikationen      tax-specific adjustments
   Contexts / units                period + entity; iso4217:EUR
```

---

## Tagging rules

- **Use the current-year Kerntaxonomie**; populate all **Mussfelder (mandatory fields)** — if a mandatory position has no value, transmit it as **`NIL`/empty** with the required technical marker rather than omitting it (omission causes rejection).
- **Davon-Positionen (of-which) and depth:** report at the taxonomy's required granularity; don't collapse mandatory sub-positions.
- **Balance check:** Aktiva total = Passiva total; the P&L result ties into equity; the Überleitungsrechnung reconciles commercial to tax values where a Handelsbilanz is the basis.
- **GCD identification** (tax number/ID, fiscal year, legal form, balance-sheet type) must be correct and consistent with the tax account.
- **Contexts/units:** every fact has a period + entity context; monetary facts use **EUR**.
- **Validate via ERiC** before transmission — ERiC enforces taxonomy conformance and the Mussfeld rules.

---

## Worked example (outline)

```
GCD: company ABC GmbH, fiscal year 2025, legal form GmbH, Steuerbilanz
Bilanz:
   Aktiva: Anlagevermögen 3,000,000 + Umlaufvermögen 2,000,000 = 5,000,000
   Passiva: Eigenkapital 1,800,000 + Rückstellungen 700,000 + Verbindlichkeiten 2,500,000 = 5,000,000  ✓
GuV (Gesamtkostenverfahren): Umsatzerlöse 9,000,000 − Aufwendungen 8,400,000 → Jahresüberschuss 600,000
Mussfelder populated (NIL where no value); contexts FY2025; unit EUR
```

Emitted as the E-Bilanz XBRL and transmitted via ERiC to the Finanzverwaltung.

---

## Validation checklist

- [ ] **Current-year HGB Kerntaxonomie** used; GCD identification (tax number, fiscal year, legal form, balance-sheet type) correct
- [ ] All **Mussfelder (mandatory fields)** present — empty ones sent as **`NIL`**, not omitted
- [ ] Required **granularity / Davon-Positionen** reported; mandatory sub-positions not collapsed
- [ ] **Bilanz balances** (Aktiva = Passiva); P&L result ties to equity
- [ ] **Überleitungsrechnung** included where a Handelsbilanz (not a Steuerbilanz) is the basis
- [ ] Contexts (period + entity) and **EUR** units on all facts
- [ ] **ERiC validation** passes before transmission

---

*Last updated: 2026-05-31 — the E-Bilanz Kerntaxonomie and Mussfeld set update annually; confirm the current taxonomy version, mandatory-field rules, and transmission requirements against current Finanzverwaltung / ELSTER (esteuer.de, elster.de) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Gewerbesteuererklärung als ELSTER-XML erzeugen

**Type:** Skill  
**Region:** germany  
**Skill ID:** `6983e98b-eb43-4b81-a86f-a70d4405dca0`

Convert trade-income data into the German Gewerbesteuererklärung — §8 add-backs, §9 reductions, the 3.5% Messbetrag and trade tax at the municipal Hebesatz — for ELSTER

**Full skill instructions — Gewerbesteuererklärung als ELSTER-XML erzeugen:**

# Gewerbesteuererklärung (Trade Tax Return) als ELSTER-XML erzeugen

## Skill: Convert trade-income data into the German trade-tax return (ELSTER XML)

**Region:** Germany
**Category:** Tax — Gewerbesteuererklärung (Trade Tax, ELSTER / ERiC)
**Does:** Takes a business's taxable income and the trade-tax add-backs/reductions and produces the **Gewerbesteuererklärung** dataset — the trade income (Gewerbeertrag), the base amount (Steuermessbetrag) at 3.5%, and the trade tax at the municipal multiplier (Hebesatz) — ready to transmit to the tax office via **ELSTER**.
**Standard:** Gewerbesteuererklärung (GewSt), filed via ELSTER/ERiC (GewStG)

> The AI computes the figures from the data you provide; it produces the structured dataset, not the signed ERiC transmission (that is done by ELSTER software). The trade-tax return is filed annually with the income/corporate-tax return (generally by **31 July** of the following year, later with an adviser). The municipality assesses the final tax by applying its **Hebesatz** to the Messbetrag. Validate the add-backs and reductions against the GewStG before filing.

---

## When this applies

- A German business (sole trader, partnership, GmbH, etc.) subject to trade tax filing its annual Gewerbesteuererklärung.
- Use it to adjust the income-/corporate-tax profit by the §8 add-backs and §9 reductions, compute the Messbetrag, and apply the Hebesatz.
- Not for the VAT (UStVA) or corporate income tax (KSt/E-Bilanz) returns.

---

## Conversion procedure

1. **Read the source.** Accept the taxable profit (from the income/corporate tax computation) plus the add-back and reduction schedules (CSV/JSON). Identify the trade-tax number and municipality (with its Hebesatz).
2. **Add back §8 items** — e.g. 25% of financing costs above the €200,000 allowance, portions of rents/leases.
3. **Deduct §9 reductions** — e.g. 1.2% of the property's Einheitswert, certain dividends, foreign permanent-establishment income.
4. **Apply the loss carryforward** and, for sole traders/partnerships, the **€24,500** allowance (Freibetrag).
5. **Compute the Messbetrag** = adjusted trade income × **3.5%**, then trade tax = Messbetrag × Hebesatz.
6. **Emit** the structured return dataset.
7. **Validate** with the checklist.

---

## Source → GewSt field map

| From the source | → GewSt field |
|---|---|
| Trade-tax number | `betrieb.steuernummer` |
| Municipality + Hebesatz | `gemeinde`, `hebesatz` |
| Taxable profit (ESt/KSt) | `gewinn` |
| §8 add-backs | `hinzurechnungen[]` |
| §9 reductions | `kuerzungen[]` |
| Loss carryforward | `verlustvortrag` |
| — computed — | `gewerbeertrag`, `messbetrag`, `gewerbesteuer` |

---

## Worked example (end-to-end)

### Input — profit + adjustments

```
Gewinn aus Gewerbebetrieb: 500.000
Hinzurechnung (25% der Finanzierungsentgelte über Freibetrag): 20.000
Kürzung (1,2% Einheitswert Grundbesitz): 6.000
Hebesatz der Gemeinde: 400%
Rechtsform: GmbH (kein Freibetrag)
```

### After computation (intermediate)

```json
{
  "betrieb": { "steuernummer": "9101012345678", "rechtsform": "GmbH" },
  "gemeinde": "Beispielstadt",
  "hebesatz": 4.00,
  "gewinn": 500000.00,
  "hinzurechnungen": [ { "label": "25% Finanzierungsentgelte", "amount": 20000.00 } ],
  "kuerzungen": [ { "label": "1,2% Einheitswert", "amount": 6000.00 } ],
  "verlustvortrag": 0.00,
  "freibetrag": 0.00,
  "gewerbeertrag": 514000.00,
  "messzahl": 0.035,
  "messbetrag": 17990.00,
  "gewerbesteuer": 71960.00
}
```

### Output — Gewerbesteuererklärung dataset

The intermediate is the return payload; ELSTER/ERiC software wraps it into the signed transmission to the Finanzamt.

*Normalisation notes:* Gewerbeertrag = 500,000 + 20,000 − 6,000 = **514,000** (rounded down to the full 100 €); Messbetrag = 514,000 × 3.5% = **17,990**; Gewerbesteuer = 17,990 × 400% = **71,960**. A GmbH gets **no** €24,500 Freibetrag.

---

## Document structure

```
Gewerbesteuererklärung
├── betrieb (Steuernummer, Rechtsform)
├── gemeinde / hebesatz
├── gewinn (aus ESt/KSt)
├── hinzurechnungen[] (§8)
├── kuerzungen[] (§9)
├── verlustvortrag / freibetrag
├── gewerbeertrag
├── messbetrag (× 3,5%)
└── gewerbesteuer (× Hebesatz)
```

---

## Code tables

### Key parameters

| Parameter | Value |
|---|---|
| Steuermesszahl | 3.5% |
| Freibetrag (Einzelunternehmen/Personengesellschaft) | €24,500 |
| Freibetrag (Kapitalgesellschaft) | €0 |
| Finanzierungsentgelte-Freibetrag (§8 Nr. 1) | €200,000 |

---

## Calculation rules

- **Gewerbeertrag** = Gewinn + §8 Hinzurechnungen − §9 Kürzungen − Verlustvortrag; **rounded down to the full €100**.
- For sole traders/partnerships, deduct the **€24,500** Freibetrag before applying the Messzahl.
- **Messbetrag** = Gewerbeertrag × 3.5%.
- **Gewerbesteuer** = Messbetrag × Hebesatz (the municipality's multiplier).
- Recompute every figure; never copy a printed amount.

---

## Validation checklist

- [ ] Trade-tax number, municipality and Hebesatz present
- [ ] §8 add-backs applied (financing-cost allowance respected)
- [ ] §9 reductions applied
- [ ] Loss carryforward and, where applicable, the €24,500 Freibetrag deducted
- [ ] Gewerbeertrag rounded down to €100; Messbetrag at 3.5%
- [ ] Gewerbesteuer = Messbetrag × Hebesatz
- [ ] Dataset validated in ELSTER software before transmission

*Last updated: 2026-06-26 — verify the §8/§9 add-back and reduction rules, the Freibetrag and the municipal Hebesatz against the GewStG and the Gemeinde before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Offenlegung im Bundesanzeiger erzeugen (XBRL)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `53d3cf30-f5ef-4af1-ab88-71bbbaaab224`

Konvertieren Sie den Jahresabschluss eines Unternehmens in die Offenlegung als XBRL/XML nach der Taxonomie des Digitalen Finanzberichts (DiFin) — Bilanz, Gewinn- und Verlustrechnung und Anhang, Stammdaten und Geschäftsjahr, größenabhängige Erleichterungen — eingereicht zur Veröffentlichung über die Unternehmensregister-/Bundesanzeiger-Meldung (company-data filing seit 2022), mit durchgearbeitetem Beispiel

**Full skill instructions — Offenlegung im Bundesanzeiger erzeugen (XBRL):**

# Generate German Disclosure Filing (Bundesanzeiger Offenlegung — XBRL)

## Skill: Convert annual financial statements into a Bundesanzeiger disclosure filing

**Region:** Germany (Deutschland)
**Category:** Financial statements — Offenlegung (disclosure)
**Does:** Takes a company's annual financial statements and assembles the **Offenlegung** (publication) filing as **XBRL/XML** using the **Digitaler Finanzbericht** taxonomy, submitted for publication via the Bundesanzeiger / Unternehmensregister (now routed through the **company-data filing** since 2022).
**Spec:** Bundesanzeiger / Unternehmensregister — Offenlegung, **Digitaler Finanzbericht (DiFin)** XBRL taxonomy (HGB)

> German companies (esp. Kapitalgesellschaften) must **publish** their annual financial statements. Since the 2022 reform, disclosure is filed to the **Unternehmensregister** (no longer directly to the Bundesanzeiger), increasingly via the **Digitaler Finanzbericht** structured (XBRL) route. The scope of what must be published depends on the **size class** (Kleinst/klein/mittelgroß/groß per §§267, 267a HGB). This is **publication** — distinct from the **E-Bilanz** (tax) and the **tax returns**. Element names below follow the DiFin/HGB taxonomy.

---

## When this applies

- A company subject to disclosure publishes its annual statements within the statutory deadline (generally **within 12 months** of the financial-year end; certain entities shorter) via the Unternehmensregister.
- The **size class** determines the extent: small companies may file only an abbreviated balance sheet + notes; larger companies file the full statements (and management report, auditor's report).

---

## Structure (Offenlegung → XBRL)

```
GCD / identification    company, financial year, legal form, size class
Bilanz                  assets / equity & liabilities (extent per size class)
Gewinn- und Verlustrechnung (where required by size class)
Anhang (notes)          structured + textual
(further documents)     Lagebericht, Bestätigungsvermerk where required (larger companies)
```

---

## Data rules

- **Determine the size class** (§§267, 267a HGB: Kleinstkapitalgesellschaft / klein / mittelgroß / groß) — it dictates which statements and how much detail must be disclosed (small companies enjoy reliefs; micro entities can deposit rather than publish).
- **Use the Digitaler Finanzbericht (HGB) taxonomy**; tag the balance sheet (and P&L/notes per size) with valid contexts (period + entity) and **EUR** units; the Bilanz must balance.
- **The published figures are the HGB commercial statements** (not the tax/E-Bilanz figures); ensure consistency with the adopted annual accounts.
- **Larger companies** additionally publish the management report (Lagebericht) and auditor's report (Bestätigungsvermerk).
- Submit via the Unternehmensregister filing route; the data becomes **publicly available**.

---

## Worked example (small company, outline)

```
GCD: ABC GmbH, FY 2025, kleine Kapitalgesellschaft (§267(1) HGB)
Bilanz (verkürzt): Aktiva 4,800,000 = Passiva 4,800,000  ✓
Anhang: structured + textual notes (small-company extent)
(P&L not required for publication at small-company size; reliefs applied)
```

Emitted as a Digitaler Finanzbericht XBRL and filed to the Unternehmensregister for publication.

---

## Validation checklist

- [ ] **Size class** (§§267, 267a HGB) determined; disclosure extent (which statements/detail) set accordingly
- [ ] **Digitaler Finanzbericht (HGB)** taxonomy used; GCD identification correct
- [ ] **Bilanz balances**; contexts (period + entity) and **EUR** units on facts; prior-year comparatives
- [ ] Published figures are the **HGB commercial statements**, consistent with the adopted accounts
- [ ] Lagebericht / Bestätigungsvermerk included for larger companies; micro reliefs applied where eligible
- [ ] Filed via the **Unternehmensregister** route within the deadline (~12 months after year-end)

---

*Last updated: 2026-09-27 — disclosure routing (Unternehmensregister since 2022), the DiFin taxonomy, and size thresholds change; confirm the current filing route, taxonomy version, size-class extent, and deadline against current Bundesanzeiger / Unternehmensregister guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Annual Statutory Close filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
