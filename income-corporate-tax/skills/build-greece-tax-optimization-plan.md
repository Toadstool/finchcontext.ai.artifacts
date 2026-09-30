# Build a Greece Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Greek taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Greece
**Category:** Tax optimization / planning (φόρος εισοδήματος, special regimes)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Law 4172/2013, Income Tax Code), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Greek brackets, the e-payment rule and the special non-dom regimes change with each tax law — every figure is a template the AI must re-confirm for the current year. Never invent a threshold or rate; ask for missing inputs. Stay lawful (general anti-avoidance rule, L. 4174/2013 art. 38).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence / intended residence, household, dependants | Sets the regime and family reliefs |
| Income type (employment, business, pension, capital, rental) and amount | Drives the bracket and levers |
| For inbound moves: prior non-residence years, role (employee, investor, pensioner, HNWI) | Special-regime eligibility (5A/5B/5C) |
| Electronic-payment spend vs income | The e-payment coverage rule |
| Private pension/insurance contributions YTD | Deduction levers |
| Donations, medical spend YTD | Reliefs |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency history or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `nondom_5a` — HNWI alternative taxation | L. 4172/2013 art. 5A | Flat tax (~€100k/yr) on foreign income | Significant investment in Greece; new tax residency |
| `pensioner_5b` — foreign-pensioner regime | L. 4172/2013 art. 5B | 7% flat on all foreign income | Foreign pension; new residency; treaty country |
| `inbound_5c` — relocation of employees/self-employed | L. 4172/2013 art. 5C | 50% exemption of Greek employment/business income for 7 yrs | New residency; prior non-residence; job/activity in Greece |
| `epayments` — electronic-payment coverage | L. 4172/2013 art. 15-16 | Avoids the penalty surcharge on the shortfall | Cover the required % of income via e-payments |
| `private_pension` — insurance/pension contributions | L. 4172/2013 (relevant articles) | Tax credit/relief on premiums | Per current rules and caps |
| `donations` — donations | L. 4172/2013 art. 19 | Tax credit on eligible donations | Threshold and % cap |
| `medical_relief` — medical expenses | L. 4172/2013 art. 18-19 | Relief where it exceeds the threshold | Documented; threshold of income |
| `dependants_relief` — family reliefs | L. 4172/2013 art. 16 | Increases the tax-free amount per child | Number of children |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency history, income type & amount, inbound role, e-payment spend, contributions, goals.
2. **Test the special regimes first** — 5A/5B/5C dominate the outcome for inbound taxpayers; check eligibility before ordinary levers.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Residency status | `taxpayer.residency_status` |
| Top marginal rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Special regimes** (5A/5B/5C): compute tax under the regime vs ordinary taxation; `saving = ordinary − regime` on the affected income. For 5C the regime taxes only the non-exempt share, so `saving = tax(income) − tax(income × (1 − exempt_share))`; `income × exempt_share × marginal_rate` holds only when the whole exempt slice sits in the top bracket.
- **E-payment rule**: `saving = shortfall × penalty_rate` avoided by covering the required e-payment percentage.
- **Credit/relief levers** (donations, private pension, medical): `saving = eligible_base × rate`, capped.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Software engineer relocating to Greece this year after 6 years abroad, hired by
a Greek company on a 70,000 EUR salary. Was non-resident for the prior years.
Currently spends well below the required share of income via electronic
payments. Donates 600 EUR to a registered charity. Goal: minimise Greek tax on
arrival.
```

### Output — Greece tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "GR",
  "currency": "EUR",
  "taxpayer": {
    "residency_status": "inbound_new_resident",
    "marginal_rate_pct": 44,
    "goal": "minimise_tax_on_arrival"
  },
  "recommendations": [
    {
      "lever": "inbound_5c",
      "title": "Apply for the Article 5C relocation regime",
      "legal_basis": "L. 4172/2013 art. 5C",
      "estimated_saving_eur": 15000,
      "assumptions": "50% of 70000 EUR Greek employment income exempt for up to 7 years at a ~44% top rate",
      "eligibility": "conditional: prior non-residence and a new Greek role both appear satisfied",
      "action": "File the Article 5C application with AADE within the statutory window for the year of relocation",
      "deadline": "2026-07-31",
      "confidence": "medium"
    },
    {
      "lever": "epayments",
      "title": "Cover the required electronic-payment share",
      "legal_basis": "L. 4172/2013 art. 15-16",
      "estimated_saving_eur": 1500,
      "assumptions": "Avoids the surcharge on the e-payment shortfall by routing enough spend through cards/transfers",
      "eligibility": "eligible: current e-payment spend is below the required percentage",
      "action": "Shift routine spending to electronic means to meet the required coverage by year end",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "donations",
      "title": "Claim the donation credit",
      "legal_basis": "L. 4172/2013 art. 19",
      "estimated_saving_eur": 120,
      "assumptions": "Tax credit on a 600 EUR donation above the eligibility threshold",
      "eligibility": "eligible: registered recipient, documented",
      "action": "Report the donation in the annual return",
      "deadline": "2026-06-30",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 16620,
    "regime_note": "Articles 5A/5B/5C are mutually exclusive; 5C fits an inbound employee, while 5A/5B target HNWIs and foreign pensioners",
    "disclaimer": "Estimates only. Re-confirm all thresholds, rates and regime conditions for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`inbound_new_resident`); euro amounts are integers; mutually-exclusive special regimes are surfaced in the summary.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Special regimes (5A/5B/5C) tested first for inbound taxpayers and treated as mutually exclusive
- [ ] E-payment coverage checked against the required income percentage
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Greek Income Tax Code brackets and special-regime conditions before use.*
