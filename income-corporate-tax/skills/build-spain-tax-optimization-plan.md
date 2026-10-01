# Build a Spain Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Spanish taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Spain
**Category:** Tax optimization / planning (IRPF, comunidades autónomas)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Ley 35/2006 del IRPF), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *asesoramiento fiscal*. IRPF is part **state, part autonomous-community** (*tramo autonómico*), and limits change with each *Ley de Presupuestos* — every figure is a template the AI must re-confirm for the current year **and** the taxpayer's *comunidad autónoma*. Never invent a limit or rate; ask for missing inputs. Stay lawful (no *conflicto en la aplicación de la norma*, LGT art. 15).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence **comunidad autónoma**, *unidad familiar*, dependants | Many deductions are autonomic; sets joint vs separate filing |
| Income type (*trabajo*, *autónomo*, *capital*, *actividades económicas*) and amount | Drives the bracket and levers |
| Pension-plan / employment-plan contributions YTD | *Reducción* ceilings (individual vs employment) |
| Habitual-residence and any pre-2013 mortgage | Legacy housing deduction |
| Inbound-worker status | *Régimen de impatriados* (Beckham law) |
| Donations, autonomic-specific spend YTD | State + autonomic deductions |
| Capital gains and reinvestment plans (vivienda, >65) | Exemptions |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask — especially the **comunidad autónoma**.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `plan_pensiones` — individual pension plan | Ley 35/2006 art. 51-52 | Reduces the *base imponible general* | Low individual cap (≈€1,500/yr) |
| `plan_empleo` — employment pension plan | Ley 35/2006 art. 52; DA16 | Larger combined cap via employer plan | Up to ≈€8,500 employer-linked, on top of the individual cap |
| `beckham` — inbound-worker regime | Ley 35/2006 art. 93 | 24% flat to €600k (47% above); foreign income largely excluded | New residency for work; 6-month application window |
| `vivienda_legacy` — habitual-residence deduction | Ley 35/2006 DT18 | 15% on capped base | Mortgage **before 1 Jan 2013** |
| `donativos` — donations | Ley 49/2002 art. 19 | 80% on the first €250, 40% above (higher with recurrence) | Eligible entities; documented |
| `reinversion_vivienda` — main-home reinvestment | Ley 35/2006 art. 38 | Gain exempt if reinvested | Reinvest within 2 years |
| `exencion_65` — over-65 reinvestment into annuity | Ley 35/2006 art. 38.3 | Gain exempt | Age 65+; annuity within 6 months; cap |
| `deduccion_autonomica` — community deductions | autonomic IRPF law | Varies by community (rent, birth, education...) | Community-specific conditions |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse community, family, income type & amount, contributions, housing, inbound status, goals.
2. **Fix the autonomic context** — confirm the *comunidad autónoma*; mark autonomic levers.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates. Test Beckham eligibility early — it reshapes the whole return.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity. Compare *tributación conjunta* vs *individual* when relevant.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Comunidad autónoma | `taxpayer.region_ccaa` |
| Top marginal rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Reducción levers** (pension/employment plans): `saving = min(contribution, cap) × marginal_rate`. Individual and employment caps stack — apply them separately.
- **Deducción levers** (donations, housing legacy, autonomic): `saving = eligible_base × rate`, capped; a *deducción* reduces the *cuota*.
- **Beckham**: compare the flat-regime tax with ordinary IRPF on the same income; `saving = ordinary − flat`.
- **Exemption levers** (reinvestment): `saving = exempt_gain × cg_savings_rate`.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident in Madrid, employee, gross salary 80,000 EUR, married (could file
jointly or separately). Contributes nothing to a pension plan; employer offers
an employment plan. Top marginal rate ~37%. Gave 500 EUR to a registered NGO.
No pre-2013 mortgage. Goal: reduce this year's IRPF.
```

### Output — Spain tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "ES",
  "currency": "EUR",
  "taxpayer": {
    "residence": "ES",
    "region_ccaa": "madrid",
    "income_type": "employment",
    "marginal_rate_pct": 37,
    "goal": "reduce_irpf"
  },
  "recommendations": [
    {
      "lever": "plan_empleo",
      "title": "Contribute through the employer pension plan",
      "legal_basis": "Ley 35/2006 art. 52 / DA16",
      "estimated_saving_eur": 3145,
      "assumptions": "8500 EUR employer-linked contribution reduced at 37%",
      "eligibility": "eligible: employer offers a plan de empleo",
      "action": "Enrol in the plan de empleo to use the higher combined ceiling",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "plan_pensiones",
      "title": "Top up an individual pension plan",
      "legal_basis": "Ley 35/2006 art. 51",
      "estimated_saving_eur": 555,
      "assumptions": "1500 EUR individual contribution reduced at 37%",
      "eligibility": "eligible: individual cap not yet used",
      "action": "Contribute up to the individual ceiling before year end",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "donativos",
      "title": "Claim the donation deduction",
      "legal_basis": "Ley 49/2002 art. 19",
      "estimated_saving_eur": 300,
      "assumptions": "80% on the first 250 EUR + 40% on the remaining 250 EUR of a 500 EUR donation to an eligible entity",
      "eligibility": "eligible: registered NGO, documented",
      "action": "Report the donation; check for an additional Madrid autonomic deduction",
      "deadline": "2027-06-30",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 4000,
    "region_note": "Confirm Madrid autonomic deductions and the autonomic share of the tariff",
    "joint_vs_separate_note": "Run tributacion conjunta vs individual to confirm the better filing",
    "disclaimer": "Estimates only. Re-confirm all limits and rates for the current year and comunidad autonoma; this is not asesoramiento fiscal."
  }
}
```

> Normalisation notes: community lower-cased (`madrid`); income type normalised (`employment`); euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, region_ccaa, income_type, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, region_note,
                         joint_vs_separate_note, disclaimer)
```

Mandatory: `taxpayer` (incl. `region_ccaa`), at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Comunidad autónoma confirmed and applied to autonomic levers and the tariff
- [ ] Beckham eligibility tested early where the profile suggests inbound work
- [ ] Individual and employment pension caps applied separately, not merged
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Joint-vs-separate filing compared where relevant
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Ley de IRPF, the autonomic tariff and community deductions before use.*
