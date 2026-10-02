# Build a Portugal Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Portuguese taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Portugal
**Category:** Tax optimization / planning (IRS, regime simplificado, IFICI)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Código do IRS), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *aconselhamento fiscal*. IRS *escalões*, *deduções à coleta* and the special regimes change with each *Orçamento do Estado* — every figure is a template the AI must re-confirm for the current year. The classic NHR is closed to new entrants; the successor **IFICI** has its own scope. Never invent a limit or rate; ask for missing inputs. Stay lawful (GAAR: *cláusula geral antiabuso*, LGT art. 38).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence, *agregado familiar*, dependants | Deductions and *quociente familiar* |
| Income category (A employment, B self-employment, E capital, F rental, G gains) and amount | Drives the bracket and levers |
| For category B: turnover, activity, regime (*simplificado* vs *contabilidade organizada*) | Regime-choice lever |
| PPR (*plano poupança-reforma*) contributions YTD and age | Deduction + reduced exit tax |
| Health / education / housing / general family expenses YTD | *Deduções à coleta* |
| Inbound highly-qualified status | IFICI eligibility |
| Capital income (dividends/interest) | *Englobamento* option vs 28% flat |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the category-B regime, turnover or age.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `ifici` — tax incentive for sci./innovation (NHR successor) | EBF / Lei do OE 2024 art. 58-A | 20% flat on eligible Portuguese-source professional income | Qualifying activity/employer; new residency; NHR-classic closed |
| `regime_simplificado` — simplified category-B | CIRS art. 31 | Taxes only a coefficient of turnover | Turnover under the threshold (~€200k); coefficient by activity |
| `ppr` — retirement savings plan | EBF art. 21; CIRS | 20% deduction (age-tiered cap) + reduced exit rate | Per-age contribution cap; min. holding for the low exit rate |
| `deducoes_coleta` — collection deductions | CIRS art. 78 ff. | % of health, education, housing, general expenses | Per-category caps; e-fatura validation |
| `englobamento` — aggregate capital income | CIRS art. 22, 71 | Beats 28% flat when the marginal rate is lower | Global, irrevocable annual option |
| `mais_valias_habitacao` — main-home gain reinvestment | CIRS art. 10 | Gain exempt if reinvested in own home | Reinvestment window and conditions |
| `quociente_familiar` — family quotient | CIRS art. 69 | Lowers the effective rate | Dependants in the household |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residence, income category & amount, category-B regime, PPR/age, expenses, inbound status, goals.
2. **Establish the regime context** — for category B, compare *simplificado* vs *contabilidade organizada*; this gates other levers. Read or estimate the bracket.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates. Test IFICI early where the profile suggests inbound qualified work.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity. Compare *englobamento* vs flat for capital income.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Income category | `taxpayer.income_category` |
| Top marginal rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Regime choice** (simplificado vs organizada, IFICI): compute the tax under each path; `saving = higher_path − lower_path` on the affected income.
- **Deduction levers** (PPR): `saving = min(contribution, age_cap) × 20%` as a *dedução à coleta* (reduces tax due), plus a lower exit rate later.
- **Dedução à coleta** (health/education/housing): `saving = min(eligible_spend × rate, category_cap)`; requires *e-fatura* validation.
- **Englobamento**: compare aggregate vs 28% flat on capital income; `saving = flat_tax − aggregate_tax` when positive.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Freelance software developer (category B), turnover 60,000 EUR, currently on
contabilidade organizada. Age 40, contributes nothing to a PPR yet. Has 1,200
EUR of validated health expenses on e-fatura. Receives 4,000 EUR of dividends
taxed at the 28% flat rate. Goal: lower the overall IRS bill.
```

### Output — Portugal tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "PT",
  "currency": "EUR",
  "taxpayer": {
    "residence": "PT",
    "income_category": "B_self_employment",
    "marginal_rate_pct": 35,
    "goal": "reduce_overall_irs"
  },
  "recommendations": [
    {
      "lever": "regime_simplificado",
      "title": "Switch category B to the regime simplificado",
      "legal_basis": "CIRS art. 31",
      "estimated_saving_eur": 4500,
      "assumptions": "Only the activity coefficient of 60000 EUR turnover is taxed, vs net profit under organizada",
      "eligibility": "conditional: turnover under the threshold; coefficient depends on activity",
      "action": "Compare both regimes with the contabilista, then elect simplificado if better",
      "deadline": "2026-03-31",
      "confidence": "medium"
    },
    {
      "lever": "ppr",
      "title": "Contribute to a PPR",
      "legal_basis": "EBF art. 21",
      "estimated_saving_eur": 400,
      "assumptions": "20% deducao a coleta on a 2000 EUR contribution within the age-40 cap",
      "eligibility": "eligible: no PPR contribution this year",
      "action": "Subscribe a PPR and pay in before year end; respect the minimum holding for the low exit rate",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "englobamento",
      "title": "Test aggregation of the dividends",
      "legal_basis": "CIRS art. 22",
      "estimated_saving_eur": 0,
      "assumptions": "At a 35% marginal rate the 28% flat is likely better; aggregation only helps at lower rates",
      "eligibility": "conditional: beneficial only if the marginal rate is below the flat rate",
      "action": "Model englobamento vs flat before opting; do not aggregate if it raises the tax",
      "deadline": "2027-06-30",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 4900,
    "ifici_note": "Classic NHR is closed to new entrants; assess IFICI only if the inbound-qualified conditions are met",
    "disclaimer": "Estimates only. Re-confirm all coefficients, caps and rates against the current Orcamento do Estado; this is not aconselhamento fiscal."
  }
}
```

> Normalisation notes: category normalised (`B_self_employment`); a non-beneficial lever is kept with `estimated_saving_eur: 0` and a clear caveat rather than dropped silently; euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, income_category, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, ifici_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Category-B regime compared (simplificado vs organizada) before other levers
- [ ] IFICI assessed only against its real conditions; classic NHR not offered to new entrants
- [ ] *Englobamento* modelled both ways and not opted if it raises the tax
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-19 — verify against the current IRS escalões, deduções à coleta and IFICI scope before use.*
