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
