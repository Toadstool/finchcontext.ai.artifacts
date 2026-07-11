# Build a Belgium Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Belgian taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Belgium
**Category:** Tax optimization / planning (impôt des personnes physiques / personenbelasting)
**Does:** Takes a household's income, family situation and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (CIR 92 / WIB 92), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Belgium's brackets, *réductions d'impôt* and regional (Flanders/Wallonia/Brussels) measures shift frequently — every figure is a template the AI must re-confirm for the current year and region. Never invent a ceiling or rate; ask for missing inputs. Stay lawful (no *abus fiscal*, CIR 92 art. 344 §1).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence **region** (Flanders / Wallonia / Brussels), marital/cohabitation status, dependants | Many levers are regional; sets *quotient conjugal* |
| Professional income type (employee, *indépendant*, *société*) and amount | Drives the bracket and *frais professionnels* choice |
| Whether running a company (SRL/BV) | Enables VVPRbis / *réserve de liquidation* |
| Existing pension-saving / long-term-saving contributions YTD | Avoids exceeding ceilings |
| Dividend income and withholding suffered | Enables the *précompte mobilier* reclaim |
| Service-voucher (*titres-services*) spend, donations YTD | Regional reduction levers |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask — especially the **region**, which changes eligibility.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `epargne_pension` — pension saving | CIR 92 art. 1451, 1458 | 30% reduction (or 25% on the higher tier) | Annual ceiling (two tiers); irrevocable tier choice |
| `epargne_lt` — long-term saving (life insurance) | CIR 92 art. 1451, 1454 | 30% reduction | Income-linked ceiling; interacts with mortgage relief |
| `precompte_reclaim` — dividend withholding reclaim | CIR 92 art. 269; art. 21 | Reclaim *Pr.M.* on a first slice of dividends | Per-person annual exempt amount; claim in the return |
| `vvprbis` — reduced dividend withholding (SME shares) | CIR 92 art. 269 §2 | 15% instead of 30% Pr.M. | New nominal contributions; holding-period schedule |
| `reserve_liquidation` — liquidation reserve (SME) | CIR 92 art. 184quater | Effective low rate on distributed reserves | SME; 10% set-aside; minimum holding period |
| `titres_services` — service vouchers | regional (e.g. CIR + regional decree) | Regional tax reduction per voucher | Regional caps; registered provider |
| `frais_reels` — actual professional expenses | CIR 92 art. 49 | Beats the *forfait* when real costs are higher | Substantiated expenses |
| `dons` — donations | CIR 92 art. 14533 | 45% reduction | Min. €40/yr per body; eligible institutions |
| `garde_enfant` — childcare | CIR 92 art. 14535 | Reduction on capped daily cost | Child under the age limit |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse **region**, status, income type, company status, existing contributions, goals.
2. **Fix the regional context** — confirm the region; mark regional levers accordingly.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then liquidity/lock-up. Flag risk.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Region | `taxpayer.region` |
| Status / dependants | `taxpayer.status`, `taxpayer.dependants` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Reduction levers** (pension saving, long-term saving, donations, vouchers): `saving = min(amount, ceiling) × reduction_rate`. A *réduction d'impôt* lowers tax due, not the base.
- **Pr.M. reclaim**: `saving = min(dividends, exempt_amount) × 30%` (withholding recovered via the return).
- **VVPRbis / liquidation reserve**: `saving = dividend × (standard_rate − reduced_rate)` once the holding schedule is met.
- **Frais réels**: `saving = (real_costs − forfait) × marginal_rate` when positive.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted household profile

```
Resident in Flanders, married, 1 child. One spouse runs an SRL/BV and draws a
salary plus dividends (12,000 EUR gross dividends, 30% Pr.M. withheld). No
pension saving yet. They spent 2,000 EUR on titres-services and gave 300 EUR
to a recognised charity. Goal: reduce personal tax and extract company profit
efficiently.
```

### Output — Belgium tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "BE",
  "currency": "EUR",
  "taxpayer": {
    "residence": "BE",
    "region": "flanders",
    "status": "married",
    "dependants": 1,
    "goal": "reduce_tax_and_extract_profit"
  },
  "recommendations": [
    {
      "lever": "vvprbis",
      "title": "Distribute SME dividends under VVPRbis",
      "legal_basis": "CIR 92 art. 269 par. 2",
      "estimated_saving_eur": 1800,
      "assumptions": "15% instead of 30% withholding on 12000 EUR once the holding schedule is met",
      "eligibility": "conditional: shares from new nominal contributions, minimum holding period",
      "action": "Confirm the VVPRbis schedule with the accountant before declaring the distribution",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "precompte_reclaim",
      "title": "Reclaim withholding on the exempt dividend slice",
      "legal_basis": "CIR 92 art. 21",
      "estimated_saving_eur": 240,
      "assumptions": "30% reclaim on the first exempt amount of dividends per person",
      "eligibility": "eligible: Pr.M. withheld and not yet reclaimed",
      "action": "Enter the withheld Pr.M. in the personal return to recover the exempt slice",
      "deadline": "2026-06-30",
      "confidence": "high"
    },
    {
      "lever": "epargne_pension",
      "title": "Start pension saving",
      "legal_basis": "CIR 92 art. 1458",
      "estimated_saving_eur": 300,
      "assumptions": "30% reduction on a 1000 EUR contribution within the lower tier",
      "eligibility": "eligible: no pension-saving contribution this year",
      "action": "Open a pension-saving fund or insurance and pay in before 31 December",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "titres_services",
      "title": "Claim the service-voucher reduction",
      "legal_basis": "Flemish regional decree",
      "estimated_saving_eur": 400,
      "assumptions": "Regional reduction on 2000 EUR of vouchers, within the annual cap",
      "eligibility": "eligible: registered Flemish provider",
      "action": "Report the vouchers; keep the annual fiscal certificate",
      "deadline": "2026-06-30",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 2740,
    "region_note": "Service-voucher and housing levers are regional; verify the Flanders rules and caps",
    "disclaimer": "Estimates only. Re-confirm all ceilings, rates and regional rules for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: region lower-cased (`flanders`); `§`→`par.` for ASCII-safe JSON; euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, region, status, dependants, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, region_note, disclaimer)
```

Mandatory: `taxpayer` (incl. `region`), at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Region confirmed and applied to regional levers
- [ ] Every recommended lever passed its eligibility test against the actual profile
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Reduction vs withholding-reclaim vs rate-difference handled with the correct formula
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-19 — verify against the current federal brackets and regional (Flanders/Wallonia/Brussels) measures before use.*
