# Agent: Germany Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Germany: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Germany  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 4  
**Agent ID:** `1c91eb62-dfef-5b24-8f1d-4f3f11d7c42a`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Germany Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Steueroptimierungsplan erstellen (JSON); Gewerbesteuererklärung als ELSTER-XML erzeugen; Offenlegung im Bundesanzeiger erzeugen (XBRL); E-Bilanz (XBRL) nach § 5b EStG erzeugen.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Steueroptimierungsplan erstellen (JSON)

**Type:** Skill  
**Region:** germany  
**Skill ID:** `5f5bc7be-af63-4e63-a506-9d9157638be3`

Wandelt das Einkommens- und Vermögensprofil eines Steuerpflichtigen in einen priorisierten Steueroptimierungsplan (JSON) um — legale Hebel (Rürup, bAV, Spekulationsfrist, §35a) mit EStG-Fundstelle, geschätzter Ersparnis und Frist.

**Full skill instructions — Steueroptimierungsplan erstellen (JSON):**

# Build a Germany Personal Tax-Optimization Plan (JSON)

## Skill: Convert a German taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Germany
**Category:** Tax optimization / planning (Einkommensteuer, Abgeltungsteuer, Sozialabgaben)
**Does:** Takes a household's income, family situation and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (EStG), an estimated saving, an eligibility test, the action required and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *Steuerberatung*. German *Grenzsteuersatz*, *Pauschbeträge* and *Höchstbeträge* change with each *Jahressteuergesetz* — every figure in the lever table is a template the AI must re-confirm for the current year. Never invent a ceiling, rate or rule; ask when an input is missing. Stay within the law (*Steuergestaltung*, not *Steuerhinterziehung*; respect AO §42 *Gestaltungsmissbrauch*).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence, *Veranlagung* (single vs *Zusammenveranlagung*), children (*Kinderfreibetrag*/*Kindergeld*) | Sets tariff and splitting |
| Income by type (*nichtselbständig*, *selbständig/Gewerbe*, *Kapitalvermögen*, *Vermietung*) | Drives the *Grenzsteuersatz* and levers |
| Marginal rate if known, else taxable income (*zvE*) | Values each deduction |
| Existing pension cover (Riester, Rürup, bAV) and contributions YTD | Avoids exceeding *Höchstbeträge* |
| Capital assets, holding periods (crypto, real estate, securities) | Enables *Spekulationsfrist* / *Sparer-Pauschbetrag* |
| Household-service & tradesperson spend, donations YTD | Credit/deduction levers |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume a *Grenzsteuersatz*, *zvE* or contribution ceiling.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `ruerup` — Basis-/Rürup-Rente | EStG §10 Abs. 1 Nr. 2 | Deduction at marginal rate | *Altersvorsorge* ceiling (linked to *Knappschaft* contribution max) |
| `riester` — Riester-Rente | EStG §§10a, 79 ff. | *Zulagen* + possible *Sonderausgabenabzug* | Up to €2,100/yr incl. allowances; eligibility classes |
| `bav` — betriebliche Altersvorsorge (*Entgeltumwandlung*) | BetrAVG §1a; EStG §3 Nr. 63 | Tax- & (partly) social-charge-free contributions | Up to 8% of *BBG* (4% social-charge-free) |
| `spekulationsfrist` — private holding periods | EStG §23 | Gains tax-free after the period | 1 yr movable (e.g. crypto); 10 yr real estate (non-own-use) |
| `sparer_pauschbetrag` — saver's allowance | EStG §20 Abs. 9 | First €1,000 (single) / €2,000 of capital income tax-free | File a *Freistellungsauftrag* with the bank |
| `guenstigerpruefung` — *barème* vs 25% *Abgeltungsteuer* | EStG §32d Abs. 6 | Refund when personal rate < 25% | Elected in the return |
| `handwerker` — tradesperson services | EStG §35a Abs. 3 | 20% credit, up to €1,200/yr | Labour cost only; cashless payment |
| `haushaltsnah` — household services | EStG §35a Abs. 2 | 20% credit, up to €4,000/yr | Invoiced + cashless |
| `homeoffice` — home-office flat rate | EStG §4 Abs. 5 Nr. 6c | Per-day flat deduction (annual cap) | Days worked from home |
| `spenden` — donations | EStG §10b | Deduction up to 20% of income | Eligible bodies; *Zuwendungsbestätigung* |
| `vermoegenswirksame` — VL + Arbeitnehmer-Sparzulage | 5. VermBG | State bonus on capital-forming payments | Income limits |

---

## Conversion procedure

1. **Read the source** — accept a JSON/CSV profile, questionnaire or pasted text. Parse *Veranlagung*, income by type, existing cover and goals.
2. **Determine the marginal context** — compute or read the *Grenzsteuersatz* and *zvE*; if only income is given, estimate the rate from the current tariff and state the assumption.
3. **Screen each lever** — run each lever's eligibility test; drop the non-applicable, keep candidates.
4. **Estimate the saving** — apply the lever's formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit-to-goal, then liquidity/lock-up. Flag risk and capital lock-up.
6. **Emit the plan** — JSON per the worked example, each item carrying `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Marginal rate / *zvE* | `taxpayer.marginal_rate_pct` |
| *Veranlagung* | `taxpayer.assessment` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility verdict + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Sonderausgaben / Werbungskosten** (Rürup, donations, home office): `saving = min(amount, ceiling) × marginal_rate`.
- **Steuerermäßigung credits** (§35a handwerker/haushaltsnah): `saving = labour_cost × 20%`, capped (€1,200 / €4,000); a direct reduction of tax due.
- **Spekulationsfrist**: if the holding period is met, `saving = unrealised_gain × marginal_rate` avoided (§23 gains are taxed at the personal income-tax rate, not the 25% Abgeltungsteuer).
- **Sparer-Pauschbetrag**: `saving = min(capital_income, allowance) × 26.375%` (incl. *Soli*).
- Recompute every total from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted household profile

```
Married couple, Zusammenveranlagung, 1 child. Combined zvE 110,000 EUR,
marginal rate 42%. One spouse is employed; no Rürup or bAV yet. They hold
crypto bought 14 months ago with a 6,000 EUR unrealised gain. They paid a
tradesperson 3,000 EUR (1,800 EUR labour) and gave 800 EUR to charity.
Goal: cut this year's tax and start retirement saving.
```

### Output — Germany tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "DE",
  "currency": "EUR",
  "taxpayer": {
    "residence": "DE",
    "assessment": "zusammenveranlagung",
    "marginal_rate_pct": 42,
    "goal": "reduce_income_tax_and_retirement"
  },
  "recommendations": [
    {
      "lever": "ruerup",
      "title": "Fund a Ruerup (Basis-Rente)",
      "legal_basis": "EStG 10(1) Nr. 2",
      "estimated_saving_eur": 4200,
      "assumptions": "10000 EUR contribution within the Altersvorsorge ceiling, deducted at 42%",
      "eligibility": "eligible: no basic pension product funded this year",
      "action": "Subscribe a certified Basis-Rente and pay in before 31 December; check the year's deductible share",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "spekulationsfrist",
      "title": "Hold crypto past the one-year period",
      "legal_basis": "EStG 23",
      "estimated_saving_eur": 2520,
      "assumptions": "6000 EUR gain that becomes tax-free after 12 months, vs the 42% marginal rate otherwise",
      "eligibility": "eligible: private sale, held over one year at disposal",
      "action": "Defer the sale until the one-year holding period is documented",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "handwerker",
      "title": "Claim the tradesperson labour credit",
      "legal_basis": "EStG 35a(3)",
      "estimated_saving_eur": 360,
      "assumptions": "20% of 1800 EUR labour, within the 1200 EUR annual cap",
      "eligibility": "eligible: invoiced labour, paid by bank transfer",
      "action": "Enter the labour portion in Anlage Haushaltsnahe; keep the invoice",
      "deadline": "2026-07-31",
      "confidence": "high"
    },
    {
      "lever": "spenden",
      "title": "Deduct the charitable donation",
      "legal_basis": "EStG 10b",
      "estimated_saving_eur": 336,
      "assumptions": "800 EUR donation deducted at 42%, within 20% of income",
      "eligibility": "eligible: recognised body, Zuwendungsbestaetigung on file",
      "action": "Report the donation in the Steuererklaerung",
      "deadline": "2026-07-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 7416,
    "disclaimer": "Estimates only. Re-confirm all ceilings and rates against the current Jahressteuergesetz; this is not Steuerberatung."
  }
}
```

> Normalisation notes: `42%` → `marginal_rate_pct: 42`; section symbols spelled (`§`→omitted/spaces) for ASCII-safe JSON; euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, assessment, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] *Veranlagung* and *Grenzsteuersatz* read from the source (or estimated with the assumption stated)
- [ ] Every recommended lever passed its eligibility test against the actual profile
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Deduction vs credit vs avoided-Abgeltungsteuer handled with the correct formula
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Einkommensteuertarif and Jahressteuergesetz before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Gewerbesteuererklärung als ELSTER-XML erzeugen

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

### Step 4: Offenlegung im Bundesanzeiger erzeugen (XBRL)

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

### Step 5: E-Bilanz (XBRL) nach § 5b EStG erzeugen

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
