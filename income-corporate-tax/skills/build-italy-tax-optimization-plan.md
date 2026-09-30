# Build an Italy Personal Tax-Optimization Plan (JSON)

## Skill: Convert an Italian taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Italy
**Category:** Tax optimization / planning (IRPEF, cedolare secca, regime forfettario)
**Does:** Takes a taxpayer's income, family situation and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (TUIR / Legge di Bilancio), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *consulenza fiscale*. IRPEF *scaglioni*, the *forfettario* ceiling and *detrazioni* change with each *Legge di Bilancio* — every figure is a template the AI must re-confirm for the current year. Never invent a ceiling or rate; ask for missing inputs. Stay lawful (no *abuso del diritto*, L. 212/2000 art. 10-bis).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence, family (*coniuge/figli a carico*) | Detrazioni for dependants |
| Income type (*lavoro dipendente*, *autonomo/partita IVA*, *redditi fondiari*, capital) and amount | Drives the bracket and regime choice |
| For self-employed: turnover, ATECO sector, years active, prior-regime history | Tests *regime forfettario* eligibility |
| Residential property let out (rent, contract type) | Enables *cedolare secca* |
| Pension-fund (*previdenza complementare*) contributions YTD | Deduction ceiling |
| Medical / mortgage-interest / education spend, *bonus edilizi* works YTD | 19% detrazioni / building bonuses |
| Inbound-worker status (*impatriati*) | Major exemption lever |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume turnover, sector coefficient or bracket.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `forfettario` — flat-tax regime | L. 190/2014 art. 1 c. 54-89 | 15% substitute tax (5% first 5 yrs) | Revenue ceiling (~€85k); exclusion rules |
| `cedolare_secca` — flat tax on residential rent | D.Lgs. 23/2011 art. 3 | 21% (10% *canone concordato*) vs IRPEF | Residential lease; landlord is an individual |
| `previdenza_complementare` — pension fund | D.Lgs. 252/2005 art. 8 | Deduction from income | Up to €5,164.57/yr |
| `detrazioni_19` — 19% itemised reliefs | TUIR art. 15 | 19% of medical, mortgage interest, education, etc. | Per-item caps; traceable payment |
| `impatriati` — inbound-worker regime | D.Lgs. 209/2023 (new) | 50% of employment/self-employment income exempt | Residency/qualification conditions; income cap |
| `bonus_edilizi` — building renovation bonuses | TUIR art. 16-bis; special laws | Detrazione spread over years | Per-work caps; documentation/bonifico parlante |
| `neo_residenti` — flat tax for new residents | TUIR art. 24-bis | Flat substitute tax on foreign income | New residency; annual flat fee |
| `familiari_a_carico` — dependants detrazioni | TUIR art. 12 | Reduces tax due | Income thresholds for dependants |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residence, income type & amount, self-employment details, property, contributions, goals.
2. **Establish the regime context** — for self-employed, test *forfettario* eligibility first (it changes which other levers apply). Read or estimate the IRPEF bracket.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity. Flag mutually-exclusive choices (e.g. *forfettario* vs ordinary detrazioni).
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Income type | `taxpayer.income_type` |
| Bracket / top income | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Regime substitution** (forfettario, cedolare, neo-residenti): `saving = ordinary_tax − substitute_tax` on the affected income; compute both sides.
- **Deduction levers** (previdenza): `saving = min(amount, ceiling) × marginal_rate`.
- **Detrazione levers** (19% items, bonus edilizi, dependants): `saving = eligible_base × rate`, capped; a detrazione reduces tax due.
- **Impatriati**: `saving = exempt_share × marginal_rate` on qualifying income.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`. Note any mutually-exclusive levers.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Freelance consultant (partita IVA), ATECO professional services, in year 3 of
activity, turnover 70,000 EUR, currently on the ordinary regime. Also lets a
flat for 9,000 EUR/yr under an ordinary lease. Pays 3,000 EUR/yr to a pension
fund and 1,500 EUR of medical expenses. Goal: lower the overall tax burden.
```

### Output — Italy tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "IT",
  "currency": "EUR",
  "taxpayer": {
    "residence": "IT",
    "income_type": "self_employed",
    "marginal_rate_pct": 35,
    "goal": "reduce_overall_tax"
  },
  "recommendations": [
    {
      "lever": "forfettario",
      "title": "Switch to the regime forfettario",
      "legal_basis": "L. 190/2014 art. 1 c. 54-89",
      "estimated_saving_eur": 7000,
      "assumptions": "15% substitute tax on the coefficiented base vs ordinary IRPEF on 70000 EUR turnover; under the ~85k ceiling",
      "eligibility": "conditional: revenue under ceiling, no disqualifying participations or prior-employer rule",
      "action": "Verify exclusion rules with the commercialista, then elect the regime; note it disables ordinary detrazioni",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "cedolare_secca",
      "title": "Apply cedolare secca to the rental",
      "legal_basis": "D.Lgs. 23/2011 art. 3",
      "estimated_saving_eur": 1200,
      "assumptions": "21% flat on 9000 EUR rent vs IRPEF + addizionali + imposta di registro",
      "eligibility": "eligible: residential lease, individual landlord",
      "action": "Opt for cedolare secca at registration or renewal (model RLI)",
      "deadline": "2026-06-30",
      "confidence": "high"
    },
    {
      "lever": "previdenza_complementare",
      "title": "Maximise the pension-fund deduction",
      "legal_basis": "D.Lgs. 252/2005 art. 8",
      "estimated_saving_eur": 1050,
      "assumptions": "3000 EUR deducted at 35% (only if staying on the ordinary regime)",
      "eligibility": "conditional: deduction is lost under the forfettario regime",
      "action": "If remaining ordinary, top up toward the 5164.57 EUR ceiling before year end",
      "deadline": "2026-12-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 9250,
    "exclusivity_note": "forfettario and the ordinary-regime detrazioni/previdenza deduction are mutually exclusive; compare the two scenarios before choosing",
    "disclaimer": "Estimates only. Re-confirm all ceilings and rates against the current Legge di Bilancio; this is not consulenza fiscale."
  }
}
```

> Normalisation notes: income type normalised to `self_employed`; euro amounts are integers; the exclusivity between *forfettario* and ordinary reliefs is surfaced, not silently summed.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, income_type, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, exclusivity_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] *Forfettario* eligibility tested first for self-employed, since it gates other levers
- [ ] Mutually-exclusive levers flagged, not double-counted
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Regime-substitution levers computed as (ordinary − substitute) on the affected income
- [ ] `summary.total_estimated_saving_eur` consistent with the chosen scenario
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current IRPEF scaglioni and Legge di Bilancio before use.*
