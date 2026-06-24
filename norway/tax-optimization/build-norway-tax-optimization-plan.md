# Build a Norway Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Norwegian taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Norway
**Category:** Tax optimization / planning (inntektsskatt, formuesskatt)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Skatteloven), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Norway taxes ordinary income at a flat rate plus a progressive *trinnskatt* bracket surcharge, taxes share income with an *oppjusteringsfaktor*, and levies a **wealth tax (formuesskatt)**. The bracket thresholds, the share-saving-account (ASK) rules and the wealth-tax valuation discounts change yearly — every figure is a template the AI must re-confirm. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Municipality of residence | Municipal wealth-tax component |
| Income type (employment, business, share income, rental) & amount | Ordinary income + trinnskatt brackets |
| Net wealth (property, shares, deposits, debt) | Wealth-tax exposure and valuation discounts |
| Share holdings inside vs outside an ASK (aksjesparekonto) | Deferral of share gains |
| Pension: occupational + IPS (individual pension savings) | IPS deduction |
| BSU (housing savings for under-34s) | Tax deduction for the young |
| Mortgage / debt interest | Deduction against ordinary income |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the municipality or wealth position.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `ask` — aksjesparekonto | Skatteloven | Defer tax on share gains until withdrawal | Listed shares / equity funds; gains stay inside |
| `ips` — individual pension savings | Skatteloven | Deduct contribution against ordinary income | Annual cap; locked to retirement |
| `bsu` — housing savings (under 34) | Skatteloven | Tax deduction on yearly saving | Age < 34; annual and lifetime caps |
| `interest_deduction` — debt interest | Skatteloven | Deduct interest against ordinary income | Documented interest |
| `wealth_tax_valuation` — asset mix | Skatteloven | Use valuation discounts (primary home, working capital) | Discount % differs by asset class |
| `share_income_timing` — dividend/realisation timing | Skatteloven | Manage the year share income is realised | Oppjusteringsfaktor applies |
| `pension_business` — pension for self-employed | Skatteloven | Deduct pension scheme contributions | % of business income cap |
| `commuter_deductions` — travel/commuter | Skatteloven | Deduct qualifying commuting/board | Distance and threshold rules |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse municipality, income type & amount, net wealth, account types, pension, goals.
2. **Split ordinary income from share income** — different rates and the oppjusteringsfaktor apply.
3. **Assess wealth-tax exposure** — net wealth above the threshold and the asset-class valuation discounts.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — `saving = deductible × marginal_rate` for income levers; for wealth use `saving = reduced_basis × wealth_tax_rate`.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Calculation rules

- **Income deduction levers** (IPS, BSU, interest, pension): `saving = deductible × ordinary_income_rate` (BSU is a direct credit up to its cap).
- **ASK**: defers tax on share gains — model the time-value benefit, not a permanent saving, unless reinvested gains compound tax-free until withdrawal.
- **Wealth tax**: `saving = (basis − valuation_discount) × wealth_tax_rate`; shifting into discounted asset classes lowers the basis.
- **Share-income timing**: dividends/gains are grossed up by the oppjusteringsfaktor — realise in a lower-income year where possible.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_nok`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Lives in Bergen, salaried with some listed-share holdings in an ordinary
brokerage account, age 30, saving toward a first home, has a mortgage. Net
wealth modest. Goal: reduce tax this year and build toward a home.
```

### Output — Norway tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "NO",
  "currency": "NOK",
  "taxpayer": {
    "municipality": "Bergen",
    "residency_status": "resident",
    "marginal_rate_pct": 34,
    "goal": "reduce_tax_and_save_for_home"
  },
  "recommendations": [
    {
      "lever": "bsu",
      "title": "Maximise BSU housing savings",
      "legal_basis": "Skatteloven (BSU)",
      "estimated_saving_nok": 5000,
      "assumptions": "Direct tax deduction on the yearly BSU saving, under the annual and lifetime caps; age under 34",
      "eligibility": "eligible: under 34 and saving toward a first home",
      "action": "Open/contribute to a BSU account up to the annual cap before year end",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "ask",
      "title": "Move listed shares into an aksjesparekonto (ASK)",
      "legal_basis": "Skatteloven (ASK)",
      "estimated_saving_nok": 4000,
      "assumptions": "Defers tax on share gains while reinvested; benefit is the deferred, compounding tax",
      "eligibility": "eligible: holdings are listed shares / equity funds",
      "action": "Open an ASK and transfer qualifying holdings",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "ips",
      "title": "Contribute to individual pension savings (IPS)",
      "legal_basis": "Skatteloven (IPS)",
      "estimated_saving_nok": 5440,
      "assumptions": "Contribution to the annual IPS cap deducted at the ~34% ordinary-income rate; locked to retirement",
      "eligibility": "eligible: within the annual IPS limit",
      "action": "Set up an IPS and contribute up to the cap",
      "deadline": "2026-12-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_nok": 14440,
    "regime_note": "ASK defers rather than eliminates tax; BSU and IPS are capped; wealth tax was not material here",
    "disclaimer": "Estimates only. Re-confirm the trinnskatt brackets, BSU/IPS caps and wealth-tax rules for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: municipality normalised; NOK amounts are integers; ASK flagged as a deferral, not a permanent saving.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (municipality, residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_nok,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_nok, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_nok`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Ordinary income vs share income separated; oppjusteringsfaktor noted for share income
- [ ] Wealth-tax exposure assessed with the correct valuation discounts by asset class
- [ ] ASK described as a deferral; BSU/IPS kept within their caps
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_nok` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-24 — verify against the current Skatteloven, the trinnskatt brackets, BSU/IPS caps and wealth-tax valuation rules before use.*
