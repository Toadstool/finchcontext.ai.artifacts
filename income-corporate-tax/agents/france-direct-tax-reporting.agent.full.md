# Agent: France Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for France: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** France  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 4  
**Agent ID:** `a5ea6c92-8603-5906-bdaf-21eda491188e`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the France Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Générer la déclaration DAS2 (honoraires); Élaborer un plan d’optimisation fiscale (JSON); Générer la liasse fiscale (EDI-TDFC); Build the French Financial Transaction Tax (TTF) Declaration.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Générer la déclaration DAS2 (honoraires)

**Type:** Skill  
**Region:** france  
**Skill ID:** `bb1904f8-7d1a-4d1f-9d55-f22520a4d953`

Convert fees and commissions paid to third parties into the French DAS2 declaration — per-beneficiary identity and amounts by nature — filed through the DSN / TD bilateral channel to the DGFiP

**Full skill instructions — Générer la déclaration DAS2 (honoraires):**

# Générer la déclaration DAS2 (honoraires et commissions)

## Skill: Convert fees/commissions paid into the French DAS2 declaration dataset

**Region:** France
**Category:** Tax — Déclaration des honoraires (DAS2), DGFiP (intégrée à la DSN ou TD/bilatéral)
**Does:** Takes a year's fees, commissions, brokerage, rebates and benefits-in-kind paid to third parties and produces the **DAS2** declaration dataset — per-beneficiary identity (SIRET/identity), amounts by nature, and the totals — ready to file with the **DGFiP**.
**Standard:** DGFiP DAS2 — déclaration des honoraires, vacations, commissions, courtages, ristournes

> The AI builds the declaration from your payment records; it does **not** file. The DAS2 reports amounts paid in the prior year above the per-beneficiary threshold; for most employers it is now filed **through the DSN** (or the TD bilateral channel) by the statutory deadline (around the time of the income-tax campaign). Amounts are reported by nature (honoraires, commissions, etc.). Validate against the DGFiP rules before filing.

---

## When this applies

- A French business that paid fees, commissions, brokerage, rebates or benefits-in-kind to third parties (non-employees) during the year.
- Use it to list each beneficiary and the amounts by nature, applying the reporting threshold.
- Not for payroll (DSN salaries) or PASRAU withholding (see `payroll/skills/build-pasrau-declaration.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON ledger of payments to third parties with beneficiary, nature and amount. Identify the declaring business (SIREN/SIRET) and the year.
2. **Classify by nature** — honoraires, commissions, courtages, ristournes, jetons de présence, avantages en nature, droits d'auteur.
3. **Apply the threshold** — include each beneficiary whose total for the year exceeds the per-beneficiary reporting threshold.
4. **Aggregate per beneficiary** by nature, plus identity (SIRET for companies, name/address for individuals).
5. **Emit** the declaration dataset with totals.
6. **Validate** with the checklist.

---

## Source → DAS2 field map

| From the source | → DAS2 field |
|---|---|
| Declarant SIREN/SIRET | `declarant.siret` |
| Year | `year` |
| Beneficiary identity (SIRET / name) | `beneficiaries[].id` |
| Honoraires / vacations | `beneficiaries[].honoraires` |
| Commissions / courtages | `beneficiaries[].commissions` |
| Ristournes | `beneficiaries[].ristournes` |
| Avantages en nature | `beneficiaries[].avantagesNature` |
| — computed — | per-beneficiary and grand totals |

---

## Worked example (end-to-end)

### Input — payments to third parties (CSV)

```
beneficiary_siret,nature,amount
30326504500011,honoraires,12000
80012345700015,commissions,8000
```

### After extraction + normalization (intermediate)

```json
{
  "declarant": { "siret": "55203453000014" },
  "year": 2025,
  "threshold": 1200.00,
  "beneficiaries": [
    { "id": "30326504500011", "honoraires": 12000.00, "commissions": 0.00, "ristournes": 0.00, "avantagesNature": 0.00, "total": 12000.00 },
    { "id": "80012345700015", "honoraires": 0.00, "commissions": 8000.00, "ristournes": 0.00, "avantagesNature": 0.00, "total": 8000.00 }
  ],
  "totals": { "honoraires": 12000.00, "commissions": 8000.00, "grandTotal": 20000.00 }
}
```

### Output — DAS2 declaration dataset

The intermediate is the DAS2 payload, transmitted through the DSN (or the TD bilateral file) to the DGFiP. Each beneficiary is one record with amounts by nature.

*Normalisation notes:* both beneficiaries exceed the reporting threshold; SIRET is 14 digits; totals are recomputed by summing each nature across beneficiaries.

---

## Document structure

```
DAS2 declaration
├── declarant (SIRET)
├── year
├── beneficiaries[]
│   ├── id (SIRET / name+address)
│   ├── honoraires / commissions / courtages
│   ├── ristournes / jetons / avantagesNature / droitsAuteur
│   └── total
└── totals (by nature, grand total)
```

---

## Code tables

### Nature of payment

| Nature | Meaning |
|---|---|
| `honoraires` | Fees / vacations |
| `commissions` | Commissions |
| `courtages` | Brokerage |
| `ristournes` | Rebates |
| `jetons` | Directors' attendance fees |
| `avantagesNature` | Benefits in kind |
| `droitsAuteur` | Author's royalties |

---

## Calculation rules

- **Per-beneficiary total** = sum of all natures for that beneficiary.
- **Threshold:** include a beneficiary only if its annual total exceeds the reporting threshold.
- **Grand totals** = sums by nature across all beneficiaries.
- Recompute every total; never copy a printed amount. SIRET must be 14 digits and valid.

---

## Validation checklist

- [ ] Declarant SIRET and year present
- [ ] Payments classified by nature
- [ ] Reporting threshold applied per beneficiary
- [ ] Each beneficiary identified (SIRET for companies; name/address for individuals)
- [ ] Per-beneficiary and grand totals recomputed
- [ ] Filed through the DSN (or TD bilateral) by the deadline

*Last updated: 2026-09-27 — verify the DAS2 reporting threshold, natures and the DSN/TD filing channel against impots.gouv.fr before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Élaborer un plan d’optimisation fiscale (JSON)

**Type:** Skill  
**Region:** france  
**Skill ID:** `04c483de-be6c-4bc5-b235-2ddc45eafde3`

Convertit le profil de revenus et de patrimoine d’un contribuable français en un plan d’optimisation fiscale priorisé (JSON) — leviers légaux (PER, assurance-vie, déficit foncier, crédits d’impôt) avec base CGI, économie estimée et échéance.

**Full skill instructions — Élaborer un plan d’optimisation fiscale (JSON):**

# Build a France Personal Tax-Optimization Plan (JSON)

## Skill: Convert a French taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** France
**Category:** Tax optimization / planning (impôt sur le revenu, prélèvements sociaux)
**Does:** Takes a household's income, family situation and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Code général des impôts), an estimated saving, an eligibility test, the action required and the deadline.
**Schema version:** plan/1.0

> This skill is decision-support, not tax or legal advice. France's *barème*, the PASS, plafonds and *taux* change every Loi de finances — treat every figure in the lever table as a template the AI must re-confirm against the current year before relying on it. The AI must never invent a ceiling, rate or eligibility rule: if a required input is missing it must ask. Optimisation must stay strictly within the law (*optimisation*, never *fraude* or abusive *abus de droit*, LPF art. L. 64).

---

## Input data required

| Input | Why it matters |
|---|---|
| Tax residence, *foyer fiscal* composition, number of *parts* (marital status, children, dependants) | Sets the *quotient familial* and which levers apply |
| Gross taxable income by category (*traitements et salaires*, *BIC/BNC*, *revenus fonciers*, capital income) | Drives the marginal *tranche* and category-specific levers |
| Marginal rate (*TMI*) if known, else top taxable income | Estimates the value of each deduction |
| Existing *PER* / *assurance-vie* / *PEA* holdings and contributions YTD | Avoids exceeding *plafonds* |
| Rental property: regime (*micro-foncier* vs *réel*), loan interest, works | Enables *déficit foncier* / LMNP levers |
| Charitable giving, home-employment spend, childcare costs YTD | Reduction/credit levers |
| Goal & horizon (retirement, liquidity, estate) | Ranks levers by fit |

**Missing required fields:** stop and ask. Do not assume a *TMI*, a number of *parts*, or a contribution ceiling.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `per` — Plan d'Épargne Retraite contribution | CGI art. 163 quatervicies | Deduction at *TMI* (e.g. 30–45%) | ~10% of professional income, PASS-based ceiling; unused 3-yr carry-forward |
| `assurance_vie` — life-insurance envelope | CGI art. 125-0 A | Tax-deferred growth; after 8 yrs abatement €4,600 (single) / €9,200 (couple) | Holding period; 7.5% + PS after abatement up to €150k premiums |
| `pea` — Plan d'Épargne en Actions | CGI art. 157 | Gains exempt of IR after 5 yrs (PS still due) | €150k cap; EU equities only |
| `deficit_foncier` — rental deficit offset | CGI art. 156, I-3° | Offsets up to €10,700/yr against global income | *Régime réel*; works/interest split rules |
| `lmnp_reel` — furnished-rental amortisation | CGI art. 39 C | Depreciation shelters rental profit | *Loueur meublé non professionnel*, *réel* regime |
| `dons` — charitable donations | CGI art. 200 | 66% reduction (75% for aid bodies up to a ceiling) | Eligible *organismes*; capped at 20% of income |
| `emploi_domicile` — home-employment credit | CGI art. 199 sexdecies | 50% *crédit d'impôt* | Annual spend ceiling (e.g. €12,000 base, +increments) |
| `garde_enfant` — childcare credit | CGI art. 200 quater B | 50% *crédit d'impôt* | Child < 6; per-child ceiling |
| `ir_pme` / `fcpi_fip` — SME / innovation funds | CGI art. 199 terdecies-0 A | 18–25% reduction | Holding period; investment ceiling; risk |
| `bareme_vs_pfu` — option to tax investment income at the *barème* | CGI art. 200 A | Beats the 30% PFU when *TMI* ≤ 11% (+ CSG deductibility) | Global, irrevocable annual option |
| `quotient_familial` — *parts* optimisation | CGI art. 193–199 | Lowers effective rate | Capped advantage per half-*part* |

---

## Conversion procedure

1. **Read the source** — accept a JSON/CSV profile, a filled questionnaire, or pasted free text. Parse household composition, income by category, current envelopes and goals.
2. **Determine the marginal context** — compute or read the *TMI* and number of *parts*. If income is given without *TMI*, estimate the *tranche* from the current *barème* (and state the assumption).
3. **Screen each lever** — for every row in the lever table, run its eligibility test against the profile. Drop levers that don't apply; keep the rest as candidates.
4. **Estimate the saving** — apply the lever's formula (see Calculation rules) using the taxpayer's own figures, never a generic number. Where a cap binds, use the capped amount.
5. **Rank** — sort candidates by estimated saving × fit-to-goal, then by ease/liquidity. Flag any lever that locks up capital or carries investment risk.
6. **Emit the plan** — produce the JSON in the structure shown in the worked example. Every recommendation carries its `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline` and `confidence`.
7. **Validate** — run the checklist. Flag missing inputs and any figure that needs current-year confirmation.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Marginal rate / top income | `taxpayer.marginal_rate_pct` |
| Number of *parts* | `taxpayer.parts` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility verdict + reason | `recommendations[].eligibility` |
| What to do, by when | `recommendations[].action`, `recommendations[].deadline` |
| Author confidence | `recommendations[].confidence` |

---

## Calculation rules

- **Deduction levers** (PER): `saving = min(contribution, ceiling) × marginal_rate`. The deduction reduces taxable income, so value scales with the *TMI*.
- **Reduction levers** (*réduction d'impôt*: dons, IR-PME): `saving = eligible_base × reduction_rate`, capped, and limited by the *plafonnement global des niches fiscales* (€10,000/yr for most, separate caps for overseas/SOFICA).
- **Credit levers** (*crédit d'impôt*: emploi à domicile, garde): `saving = eligible_spend × 50%`, capped; a credit is refundable even with no tax due.
- **Déficit foncier**: offset against global income is capped at €10,700/yr; the excess and loan-interest portion carry forward against future *revenus fonciers*.
- Always recompute totals from the taxpayer's own figures; never copy an illustrative number. Sum the plan's `estimated_saving_eur` into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted household profile

```
Couple, married, 2 children → 3 parts. Combined taxable salary €120,000.
TMI 30%. They rent out an apartment under régime réel: €9,000 rent, €14,000
deductible interest + works this year. No PER yet. They pay €8,000/yr for a
nanny (child aged 4) and donate €1,000 to a recognised charity. Goal:
cut this year's income tax and build retirement savings.
```

### Output — France tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "FR",
  "currency": "EUR",
  "taxpayer": {
    "residence": "FR",
    "parts": 3,
    "marginal_rate_pct": 30,
    "goal": "reduce_income_tax_and_retirement"
  },
  "recommendations": [
    {
      "lever": "per",
      "title": "Open and fund a Plan d'Épargne Retraite",
      "legal_basis": "CGI art. 163 quatervicies",
      "estimated_saving_eur": 3000,
      "assumptions": "Contribution of 10000 EUR within the PASS-based ceiling, deducted at the 30% marginal rate",
      "eligibility": "eligible: professional income, no PER funded this year",
      "action": "Subscribe a PER and contribute before 31 December; verify the personal deduction ceiling on the last avis d'imposition",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "deficit_foncier",
      "title": "Use the rental deficit against global income",
      "legal_basis": "CGI art. 156, I-3deg",
      "estimated_saving_eur": 1500,
      "assumptions": "5000 EUR deficit offset at 30% (interest fraction carries forward to future rental income)",
      "eligibility": "eligible: regime reel, deductible works and interest exceed rent",
      "action": "Declare the deficit on form 2044; cap the global offset at 10700 EUR and carry the remainder forward",
      "deadline": "2026-05-31",
      "confidence": "medium"
    },
    {
      "lever": "emploi_domicile",
      "title": "Claim the in-home childcare tax credit",
      "legal_basis": "CGI art. 199 sexdecies",
      "estimated_saving_eur": 4000,
      "assumptions": "50% credit on 8000 EUR of nanny costs, within the annual ceiling",
      "eligibility": "eligible: declared home employee, child under 6",
      "action": "Report the CESU spend; the credit is refundable even beyond tax due",
      "deadline": "2026-05-31",
      "confidence": "high"
    },
    {
      "lever": "dons",
      "title": "Charitable-donation reduction",
      "legal_basis": "CGI art. 200",
      "estimated_saving_eur": 660,
      "assumptions": "66% reduction on a 1000 EUR donation, within the 20%-of-income limit",
      "eligibility": "eligible: gift to a recognised organisme",
      "action": "Keep the recu fiscal and report the donation",
      "deadline": "2026-05-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 9160,
    "niches_plafond_note": "Credit/reduction levers count toward the 10000 EUR plafonnement global; the PER deduction and foncier deficit do not",
    "disclaimer": "Estimates only. Re-confirm all ceilings and rates against the current Loi de finances; this is not tax advice."
  }
}
```

> Normalisation notes: `30%` *TMI* → `marginal_rate_pct: 30`; `3 parts` → `parts: 3`; euro amounts are integers (no thousands separators); statute symbols are spelled out (`§`→`deg`) to keep the JSON ASCII-safe.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, parts, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, niches_plafond_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]` entry, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Household *parts* and *TMI* read from the source (or estimated with the assumption stated), not invented
- [ ] Every recommended lever passed its eligibility test against the actual profile
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Deduction vs reduction vs credit treated with the correct formula
- [ ] *Plafonnement global des niches fiscales* noted where reduction/credit levers stack
- [ ] `summary.total_estimated_saving_eur` equals the sum of `recommendations[].estimated_saving_eur`
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Loi de finances (barème, PASS, plafonds, taux) before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Générer la liasse fiscale (EDI-TDFC)

**Type:** Skill  
**Region:** france  
**Skill ID:** `fff5297b-cfca-4dd4-ad23-def72c2eec7b`

Convertissez les comptes annuels et les retraitements fiscaux d'une société en liasse fiscale — la déclaration annuelle de résultats (formulaires fiscaux et tableaux comptables) — transmise à la DGFiP via le canal EDI-TDFC (EDIFACT) par un partenaire EDI — régime réel (BIC/IS), tableaux 2050 et suivants, identifiants SIREN/SIRET, millésime, et un exemple de structure à compléter avant télédéclaration

**Full skill instructions — Générer la liasse fiscale (EDI-TDFC):**

# Build French Tax Package (Liasse fiscale — EDI-TDFC)

## Skill: Convert statutory accounts into a liasse fiscale via EDI-TDFC

**Region:** France
**Category:** Tax — corporate tax (liasse fiscale)
**Does:** Takes a company's statutory accounts and tax adjustments and assembles the **liasse fiscale** — the annual corporate-tax package (tax return forms + financial tables) — transmitted to the DGFiP through the **EDI-TDFC** channel (EDIFACT) via a partenaire EDI.
**System:** DGFiP / EDI-TDFC (Transfert des Données Fiscales et Comptables) — EDIFACT

> The **liasse fiscale** bundles the corporate income-tax return (e.g. **2065** for IS) with the standardised financial tables (**tableaux 2050–2059** for the régime réel normal; the 2033 series for the simplified régime). It is transmitted as structured **EDI-TDFC** (EDIFACT) data via an approved partenaire EDI. The exact forms depend on the tax regime (IS vs IR, normal vs simplifié). Table references below follow the liasse structure.

---

## When this applies

- Companies subject to **impôt sur les sociétés (IS)** (or BIC/IR under the réel) file the liasse fiscale annually — generally within **3 months** of the financial-year close, or by the **2nd working day after 1 May** for calendar-year ends.
- The same data underpins the CVAE/other declarations that draw on it.

---

## Structure (liasse fiscale → EDI-TDFC)

```
Identification     SIREN, period, tax regime (IS/IR, réel normal/simplifié)
Form 2065 (IS)     corporate income-tax return: result, tax computation, IS due
Tableaux (réel normal): 2050/2051 bilan ; 2052/2053 compte de résultat ;
                        2054–2059 immobilisations, amortissements, provisions,
                        plus-values, déficits, etc.
Réintégrations/déductions: extra-comptable adjustments (book → tax result)
Annexes            participations, etc.
```

---

## Calculation rules

- **Tax result = accounting result ± réintégrations/déductions** (extra-comptable adjustments: non-deductible charges added back, exempt income deducted) — the standardised **2058** tables reconcile book to tax result.
- **IS** is computed on the tax result at the applicable rate(s) (the reduced **15%** band for eligible SMEs up to the threshold, then the standard rate — verify the current rates); credits and prior deficits (déficits reportables) are applied.
- **The bilan (2050/2051) must balance** and tie to the accounts; the compte de résultat (2052/2053) ties to the result; immobilisations/amortissements tables reconcile.
- **Regime selection** drives the table set: réel normal (2050–2059) vs réel simplifié (2033-A…G).
- Amounts in **EUR**; the EDI-TDFC EDIFACT structure must pass the partenaire-EDI controls.

---

## Worked example (IS, réel normal — outline)

```
Identification: SIREN=123456789, period 2025, IS, réel normal
2052/2053: résultat comptable 600,000
2058-A: + réintégrations 50,000 − déductions 20,000 → résultat fiscal 630,000
2065: IS = 630,000 × standard rate (− 15% band on the first €42,500 if eligible) − crédits − déficits
2050/2051: bilan balances (actif = passif)
```

Transmitted as the EDI-TDFC liasse via the partenaire EDI to the DGFiP.

---

## Validation checklist

- [ ] **Tax regime** (IS/IR, réel normal/simplifié) correct; matching table set (2050–2059 vs 2033 series)
- [ ] SIREN and period correct; current-year forms/rates used
- [ ] **Tax result** = accounting result ± réintégrations/déductions (2058 reconciliation ties out)
- [ ] **IS computed** at the applicable rate(s) (15% SME band where eligible); credits and déficits reportables applied
- [ ] **Bilan balances** (actif = passif) and ties to the accounts; immobilisations/amortissements reconcile
- [ ] EUR amounts; EDI-TDFC EDIFACT structure valid; partenaire-EDI controls pass
- [ ] Filed by the deadline (~3 months after close / 2nd working day after 1 May)

---

*Last updated: 2026-05-31 — liasse forms, IS rates/bands, and the EDI-TDFC spec change yearly; confirm the current forms, rates, table structure, and the deadline against current DGFiP (impots.gouv.fr) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the French Financial Transaction Tax (TTF) Declaration

**Type:** Skill  
**Region:** france  
**Skill ID:** `32a01981-ba03-4f0f-8746-9e084be884b6`

Convert securities-transaction data into the French TTF return — in-scope French equities (>€1bn cap), 0.3% base after intraday netting, exemptions (market-making, primary market, intragroup, SFT), and a worked example

**Full skill instructions — Build the French Financial Transaction Tax (TTF) Declaration:**

# Build the French Financial Transaction Tax (TTF) Declaration

## Skill: Convert securities-transaction data into the French TTF return

**Region:** France
**Category:** Tax — Taxe sur les transactions financières (TTF)
**Does:** Takes a period's in-scope securities-transaction data and produces the **French Financial Transaction Tax** (*Taxe sur les transactions financières*, TTF) declaration dataset — taxable acquisitions of in-scope French equities, the **0.3%** tax base after intraday netting, exemptions, and the tax due — for filing/payment (via the accountable party, typically Euroclear France, or directly to the DGFiP).
**Standard:** Code général des impôts art. 235 ter ZD · DGFiP TTF guidance (BOFiP) · TTF reporting format

> The French **TTF** applies (at **0.3%**) to **acquisitions for consideration of equity securities** of French-headquartered companies whose **market capitalisation exceeds €1 billion**, where the security is admitted to trading. Tax is computed on the **net** end-of-day position per security per account (intraday purchases and sales net off), with statutory **exemptions** (e.g. primary-market issuance, market-making, intragroup, securities financing). The in-scope company list and rate are **set annually/by statute** — confirm the **current rate, the official list of in-scope companies, and the exemption rules** before generating.

---

## When this applies

- Acquisitions of in-scope French equities (and equivalent instruments such as depositary receipts) admitted to trading.
- The accountable party (account keeper / Euroclear France member, or the investment firm) reporting per the TTF cycle.
- Computation on the **net buyer position** per security per account at end of day.

---

## Input data required

| Group | Fields |
|---|---|
| Declarant | accountable party id, period (month), DGFiP reference |
| Per security/account | ISIN, issuer, in-scope flag, gross purchases, gross sales, net taxable quantity, price/value |
| Exemptions | exempt amounts by reason (primary market, market-making, intragroup, SFT) |
| Computation | taxable base (net acquisition value), rate, tax due |

If the in-scope status of a security or an exemption claim is unclear, **ask** — do not assume a security is in scope or that an exemption applies.

---

## Conversion procedure

1. **Read the source** — trade blotter / position data (CSV/JSON/pasted).
2. **Filter to in-scope securities** — match ISINs against the official in-scope list.
3. **Net per security per account** — net taxable acquisition = max(0, purchases − sales) for the day, valued at the acquisition price.
4. **Apply exemptions** — remove exempt amounts by reason.
5. **Compute tax** — taxable base × 0.3%.
6. **Emit the declaration dataset** and **validate** the arithmetic and reconciliation.

---

## Source → TTF field map

| From the source | → TTF field |
|---|---|
| ISIN / issuer | security identification |
| Gross purchases / sales | per-security daily flows |
| Net taxable acquisition value | taxable base component |
| Exempt amount + reason | exemption lines |
| Rate (0.3%) | tax rate |
| Tax due | computed tax |

---

## Document structure (declaration dataset)

```
TTFDeclaration
├── declarant   (accountable party, period)
├── lines[]     (per ISIN: net taxable value, exemptions, taxable base, tax)
└── totals      (taxable base, exemptions, tax due)
```

---

## Code tables (illustrative — confirm BOFiP)

### Exemption reasons

| Code | Meaning |
|---|---|
| `PRIMARY` | Primary-market issuance |
| `MARKETMAKING` | Market-making activity |
| `INTRAGROUP` | Intragroup transaction |
| `SFT` | Securities financing (repo / lending) |

---

## Calculation rules

- **Net taxable acquisition (per security/account/day)** = max(0, purchases − sales), valued at the acquisition price.
- **Taxable base** = net taxable acquisition value − exempt amounts.
- **Tax due** = taxable base × **0.3%**.
- Only **in-scope** securities (French HQ, > €1bn cap, admitted to trading) are taxed; recompute every figure and flag mismatches.

---

## Worked example (one security — end-to-end)

### Input — daily activity

```
Declarant FR-ACCT-0099, period 2026-02. ISIN FR0000120271 (in-scope, > €1bn).
  2026-02-10: bought 10,000 @ €60.00 ; sold 4,000 @ €60.50  → net buy 6,000
  Net acquisition value = 6,000 × €60.00 = €360,000.00
  Exempt (market-making) portion: €60,000.00
```

### Output — declaration dataset

```json
{
  "declarant": { "accountablePartyId": "FR-ACCT-0099", "period": "2026-02" },
  "lines": [
    {
      "isin": "FR0000120271",
      "inScope": true,
      "grossPurchasesQty": 10000,
      "grossSalesQty": 4000,
      "netTaxableQty": 6000,
      "netAcquisitionValue": 360000.00,
      "exemptAmount": 60000.00,
      "exemptReason": "MARKETMAKING",
      "taxableBase": 300000.00,
      "rate": 0.003,
      "taxDue": 900.00
    }
  ],
  "totals": { "taxableBase": 300000.00, "exemptAmount": 60000.00, "taxDue": 900.00 }
}
```

Checks shown: net buy 6,000 = 10,000 − 4,000; net acquisition value 6,000 × €60.00 = €360,000; taxable base = 360,000 − 60,000 exempt = €300,000; tax = 300,000 × 0.3% = €900.00.

---

## Validation checklist

- [ ] **Current rate (0.3%)** and the **official in-scope company list** confirmed; only in-scope ISINs taxed
- [ ] Positions **netted** per security/account/day (max(0, purchases − sales))
- [ ] Exemptions applied with a valid reason; taxable base = net acquisition value − exemptions
- [ ] Tax due = taxable base × 0.3%; totals reconcile to the line items
- [ ] Period and accountable-party reference correct
- [ ] Figures recomputed and match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the TTF rate, the official list of in-scope companies (> €1bn French issuers) and the exemption rules are set by statute/DGFiP and updated; confirm the current rate, in-scope list and BOFiP exemption rules before filing.*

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
