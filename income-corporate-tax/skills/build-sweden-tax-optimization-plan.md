# Build a Sweden Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Swedish taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Sweden
**Category:** Tax optimization / planning (inkomstskatt; kapital)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Inkomstskattelagen 1999:1229), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Sweden taxes employment income at **municipal + state** rates (state tax kicks in above the *skiktgräns*) and capital income separately. The ISK *schablonintäkt* rate, the skiktgräns and the *grundavdrag/jobbskatteavdrag* change yearly — every figure is a template the AI must re-confirm. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Municipality of residence | Sets the municipal tax rate |
| Employment income vs the state-tax threshold (skiktgräns) | 20% state tax on the excess |
| Income type (employment, business, capital, rental) & amount | Drives the bracket and levers |
| Capital holdings: ISK vs depå (taxable account) vs kapitalförsäkring | Schablon vs realised-gains taxation |
| Pension: occupational + private; age | Tjänstepension / withdrawal timing |
| Mortgage interest, deficit in capital | 30% capital tax reduction |
| ROT/RUT-eligible home/household services | Tax reduction on labour cost |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the municipality or income level.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `state_tax_management` — stay below the skiktgräns | IL ch. 65 | Avoid the 20% state tax on the margin | Defer bonus / pension salary-exchange below the threshold |
| `pension_salary_exchange` — löneväxling | IL; pension rules | Swap salary for tjänstepension pre-tax | Keep gross above the SGI ceiling; employer scheme |
| `isk_vs_depa` — investment account choice | IL ch. 42; ISK Act | Flat schablonintäkt vs 30% on realised gains | Best when returns exceed the schablon base |
| `rot_rut` — ROT/RUT deduction | IL ch. 67 | Tax reduction on labour cost of home/household work | Annual cap; approved provider |
| `interest_deduction` — capital deficit | IL ch. 42 | 30% reduction on interest paid (21% above SEK 100k) | Documented interest cost |
| `private_pension_business` — egenavgift/pension for self-employed | IL | Deduct private pension (self-employed only) | Up to the deductible limit |
| `income_smoothing_business` — periodiseringsfond | IL ch. 30 | Defer up to 30% (sole trader) of profit | Reverse within 6 years |
| `loss_harvesting` — capital-loss harvesting | IL ch. 44 | Net losses against capital gains | Realise before year end |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse municipality, income type & amount vs skiktgräns, account types, pension, deductions, goals.
2. **Locate against the skiktgräns first** — state tax dominates the marginal rate above it.
3. **Screen each lever** — run its eligibility test; drop non-applicable.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity.
6. **Emit the plan** — JSON per the worked example.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Municipality | `taxpayer.municipality` |
| Residency status | `taxpayer.residency_status` |
| Marginal rate (municipal + state) | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_sek` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **State-tax management**: `saving = amount_deferred_below_threshold × 0.20` (the state-tax rate on the margin).
- **Pension salary-exchange**: `saving = exchanged_amount × marginal_rate` now (taxed later at the pension rate).
- **ISK vs depå**: compare `schablonintäkt × 30%` against `expected_realised_gain × 30%`; the lower is preferred.
- **ROT/RUT**: reduction = labour cost × the scheme percentage, capped per person per year.
- **Interest**: `saving = interest × 0.30` (0.21 on the excess over SEK 100,000 deficit).
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_sek`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Lives in Göteborg, employment income just over the state-tax threshold, expects
a year-end bonus, holds shares in a regular taxable depå account, and paid for
home renovation labour this year. Goal: reduce this year's tax.
```

### Output — Sweden tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "SE",
  "currency": "SEK",
  "taxpayer": {
    "municipality": "Göteborg",
    "residency_status": "resident",
    "marginal_rate_pct": 52,
    "goal": "reduce_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "pension_salary_exchange",
      "title": "Exchange the bonus for occupational pension",
      "legal_basis": "Inkomstskattelagen; pension rules",
      "estimated_saving_sek": 10000,
      "assumptions": "Bonus above the skiktgräns swapped to tjänstepension, removing the 20% state tax plus part of municipal tax now",
      "eligibility": "conditional: employer offers löneväxling and gross stays above the SGI ceiling",
      "action": "Agree a salary-exchange of the bonus with the employer before it is paid",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "rot_rut",
      "title": "Claim the ROT deduction on renovation labour",
      "legal_basis": "Inkomstskattelagen ch. 67",
      "estimated_saving_sek": 18000,
      "assumptions": "30% of the labour cost up to the annual ROT cap",
      "eligibility": "eligible: approved provider, owner of the home",
      "action": "Ensure the invoice splits labour cost and that the provider applies the ROT reduction",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "isk_vs_depa",
      "title": "Move long-term holdings into an ISK",
      "legal_basis": "Inkomstskattelagen ch. 42; ISK Act",
      "estimated_saving_sek": 4000,
      "assumptions": "Flat schablonintäkt is lower than 30% on expected realised gains for a long horizon",
      "eligibility": "conditional: confirm expected return exceeds the schablon base",
      "action": "Open an ISK and migrate suitable holdings",
      "deadline": "2026-12-31",
      "confidence": "low"
    }
  ],
  "summary": {
    "total_estimated_saving_sek": 32000,
    "regime_note": "State tax applies only above the skiktgräns; ISK suits long horizons but is unfavourable in low-return years",
    "disclaimer": "Estimates only. Re-confirm the skiktgräns, ISK schablon rate and ROT/RUT caps for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: municipality normalised; SEK amounts are integers; the state-tax threshold drives the marginal-rate logic.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (municipality, residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_sek,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_sek, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_sek`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Position relative to the skiktgräns established; 20% state tax applied only to the margin
- [ ] ISK vs depå compared with the current schablon rate, not assumed
- [ ] ROT/RUT reduction within the annual per-person cap and approved-provider rule
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_sek` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Inkomstskattelagen, the skiktgräns, the ISK schablonintäkt rate and ROT/RUT caps before use.*
