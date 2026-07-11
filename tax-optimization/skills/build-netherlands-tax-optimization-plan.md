# Build a Netherlands Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Dutch taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Netherlands
**Category:** Tax optimization / planning (inkomstenbelasting, box 1/2/3)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Wet IB 2001), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *belastingadvies*. Box 1/2/3 rates, the *heffingsvrij vermogen*, the *jaarruimte* and the 30%/27% ruling all change — every figure is a template the AI must re-confirm for the current year. Never invent a threshold or rate; ask for missing inputs. Stay lawful (*fraus legis* doctrine applies).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence, *fiscaal partner*, children | Partner allocation of box 3 and deductions |
| Box 1 income (employment / self-employment) and amount | Drives the top rate and *jaarruimte* |
| Box 2 holdings (≥5% *aanmerkelijk belang* in a BV) | Salary/dividend timing levers |
| Box 3 assets (savings vs investments) and debts | *Heffingsvrij vermogen* and allocation |
| Owner-occupied home + mortgage interest | *Hypotheekrenteaftrek* / *eigenwoningforfait* |
| Pension gap (*pensioentekort*) / annuity room | *Lijfrente* deduction |
| Inbound-employee status | 30%/27% ruling |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume box-3 composition, partner status or annuity room.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `expat_ruling` — 30%/27% ruling | Wet LB 1964 art. 31a; uitv. besluit | Untaxed allowance on salary | Incoming-employee conditions; capped salary; tapering to 27% |
| `lijfrente` — annuity deduction | Wet IB 2001 art. 3.124 ff. | Box-1 deduction at the top rate | Demonstrable *jaarruimte*/*reserveringsruimte* |
| `box3_allocation` — partner & asset allocation | Wet IB 2001 art. 5.2-5.3 | Uses two *heffingsvrij vermogen* + optimal split | Fiscal partners; allocate to lower-taxed partner |
| `box3_timing` — shift savings vs debt at year-end | Wet IB 2001 ch. 5 | Lowers the 1 January *peildatum* base | Genuine pay-downs, not circular *boxhoppen* (anti-abuse) |
| `hra` — mortgage-interest deduction | Wet IB 2001 art. 3.120 | Deduction limited to the basic rate | Owner-occupied; *eigenwoningforfait* offsets |
| `box2_timing` — DGA salary vs dividend | Wet IB 2001 art. 4.12; gebruikelijk loon | Optimise between box-1 wage and box-2 dividend | *Gebruikelijkloonregeling*; two-tier box-2 rate |
| `giften` — charitable gifts | Wet IB 2001 art. 6.32 ff. | Deduction (periodic gifts uncapped) | ANBI body; 5-year notarial/periodic commitment |
| `ondernemersaftrek` — entrepreneur reliefs | Wet IB 2001 art. 3.74 ff. | *Zelfstandigenaftrek* / MKB-winstvrijstelling | Hours criterion; IB-entrepreneur status |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse partner status, box-1/2/3 figures, home/mortgage, annuity room, goals.
2. **Place income in the right box** — identify which boxes are in play (1 employment, 2 substantial interest, 3 wealth); this gates the levers.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap/rate (note HRA and some deductions are limited to the basic rate).
5. **Rank** — by estimated saving × fit, then complexity; flag anti-abuse boundaries (box-3 *peildatum* arbitrage).
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Fiscal partner | `taxpayer.fiscal_partner` |
| Top box-1 rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Box-1 deductions** (lijfrente, ondernemersaftrek): `saving = min(amount, room) × applicable_rate`. HRA and several deductions are capped at the **basic rate**, not the top rate — apply the limited rate.
- **Expat ruling**: `saving = untaxed_allowance × marginal_rate` on the capped salary base.
- **Box-3**: `saving = reduced_base × box3_effective_rate`, using the extra *heffingsvrij vermogen* from partner allocation and any genuine year-end pay-down.
- **Box-2 timing**: compare wage vs dividend total burden; `saving = higher_path − lower_path`.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Incoming employee who started in NL this year, salary 90,000 EUR, no ruling yet.
Has a fiscal partner. Joint box-3 assets 200,000 EUR (mostly savings) held only
by one partner. Identified pension gap with annuity room of 6,000 EUR. Top
box-1 rate ~49.5%. Goal: minimise this year's tax.
```

### Output — Netherlands tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "NL",
  "currency": "EUR",
  "taxpayer": {
    "residence": "NL",
    "fiscal_partner": true,
    "marginal_rate_pct": 49.5,
    "goal": "minimise_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "expat_ruling",
      "title": "Apply for the 30%/27% ruling",
      "legal_basis": "Wet LB 1964 art. 31a",
      "estimated_saving_eur": 13000,
      "assumptions": "Untaxed allowance on the capped salary at the top rate; tapering rate per current rules",
      "eligibility": "conditional: incoming-employee distance and expertise conditions met",
      "action": "File the joint employer-employee application within the deadline after starting work",
      "deadline": "2026-04-30",
      "confidence": "medium"
    },
    {
      "lever": "lijfrente",
      "title": "Use the annuity (lijfrente) deduction",
      "legal_basis": "Wet IB 2001 art. 3.124",
      "estimated_saving_eur": 2970,
      "assumptions": "6000 EUR deducted at 49.5% within the demonstrated jaarruimte",
      "eligibility": "eligible: documented pension gap / annuity room",
      "action": "Pay the annuity premium before 31 December and keep the jaarruimte calculation",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "box3_allocation",
      "title": "Split box-3 assets across both partners",
      "legal_basis": "Wet IB 2001 art. 5.2",
      "estimated_saving_eur": 700,
      "assumptions": "Two heffingsvrij vermogen instead of one on 200000 EUR of assets",
      "eligibility": "eligible: fiscal partners with assets held by one partner",
      "action": "Allocate box-3 capital across both partners in the joint return",
      "deadline": "2027-05-01",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 16670,
    "rate_note": "Mortgage interest and some deductions are limited to the basic rate, not the top rate",
    "disclaimer": "Estimates only. Re-confirm all thresholds and rates for the current year; this is not belastingadvies."
  }
}
```

> Normalisation notes: `49.5%` → `marginal_rate_pct: 49.5`; booleans for partner status; euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, fiscal_partner, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, rate_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Income placed in the correct box(es) before levers were screened
- [ ] Basic-rate-limited deductions (HRA, some box-1 items) valued at the limited rate, not the top rate
- [ ] Box-3 levers respect the *peildatum* and anti-*boxhoppen* boundary
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-19 — verify against the current Wet IB 2001 rates, box-3 regime and 30%/27% ruling before use.*
