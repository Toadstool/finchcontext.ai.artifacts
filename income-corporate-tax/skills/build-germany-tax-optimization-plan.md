# Build a Germany Personal Tax-Optimization Plan (JSON)

## Skill: Convert a German taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Germany
**Category:** Tax optimization / planning (Einkommensteuer, Abgeltungsteuer, Sozialabgaben)
**Does:** Takes a household's income, family situation and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (EStG), an estimated saving, an eligibility test, the action required and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *Steuerberatung*. German *Grenzsteuersatz*, *Pauschbeträge* and *Höchstbeträge* change with each *Jahressteuergesetz* — every figure in the lever table is a template the AI must re-confirm for the current year. Never invent a ceiling, rate or rule; ask when an input is missing. Stay within the law (*Steuergestaltung*, not *Steuerhinterziehung*; respect AO §42 *Gestaltungsmissbrauch*).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence, *Veranlagung* (single vs *Zusammenveranlagung*), children (*Kinderfreibetrag*/*Kindergeld*) | Sets tariff and splitting |
| Income by type (*nichtselbständig*, *selbständig/Gewerbe*, *Kapitalvermögen*, *Vermietung*) | Drives the *Grenzsteuersatz* and levers |
| Marginal rate if known, else taxable income (*zvE*) | Values each deduction |
| Existing pension cover (Riester, Rürup, bAV) and contributions YTD | Avoids exceeding *Höchstbeträge* |
| Capital assets, holding periods (crypto, real estate, securities) | Enables *Spekulationsfrist* / *Sparer-Pauschbetrag* |
| Household-service & tradesperson spend, donations YTD | Credit/deduction levers |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume a *Grenzsteuersatz*, *zvE* or contribution ceiling.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `ruerup` — Basis-/Rürup-Rente | EStG §10 Abs. 1 Nr. 2 | Deduction at marginal rate | *Altersvorsorge* ceiling (linked to *Knappschaft* contribution max) |
| `riester` — Riester-Rente | EStG §§10a, 79 ff. | *Zulagen* + possible *Sonderausgabenabzug* | Up to €2,100/yr incl. allowances; eligibility classes |
| `bav` — betriebliche Altersvorsorge (*Entgeltumwandlung*) | BetrAVG §1a; EStG §3 Nr. 63 | Tax- & (partly) social-charge-free contributions | Up to 8% of *BBG* (4% social-charge-free) |
| `spekulationsfrist` — private holding periods | EStG §23 | Gains tax-free after the period | 1 yr movable (e.g. crypto); 10 yr real estate (non-own-use) |
| `sparer_pauschbetrag` — saver's allowance | EStG §20 Abs. 9 | First €1,000 (single) / €2,000 of capital income tax-free | File a *Freistellungsauftrag* with the bank |
| `guenstigerpruefung` — *barème* vs 25% *Abgeltungsteuer* | EStG §32d Abs. 6 | Refund when personal rate < 25% | Elected in the return |
| `handwerker` — tradesperson services | EStG §35a Abs. 3 | 20% credit, up to €1,200/yr | Labour cost only; cashless payment |
| `haushaltsnah` — household services | EStG §35a Abs. 2 | 20% credit, up to €4,000/yr | Invoiced + cashless |
| `homeoffice` — home-office flat rate | EStG §4 Abs. 5 Nr. 6c | Per-day flat deduction (annual cap) | Days worked from home |
| `spenden` — donations | EStG §10b | Deduction up to 20% of income | Eligible bodies; *Zuwendungsbestätigung* |
| `vermoegenswirksame` — VL + Arbeitnehmer-Sparzulage | 5. VermBG | State bonus on capital-forming payments | Income limits |

---

## Conversion procedure

1. **Read the source** — accept a JSON/CSV profile, questionnaire or pasted text. Parse *Veranlagung*, income by type, existing cover and goals.
2. **Determine the marginal context** — compute or read the *Grenzsteuersatz* and *zvE*; if only income is given, estimate the rate from the current tariff and state the assumption.
3. **Screen each lever** — run each lever's eligibility test; drop the non-applicable, keep candidates.
4. **Estimate the saving** — apply the lever's formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit-to-goal, then liquidity/lock-up. Flag risk and capital lock-up.
6. **Emit the plan** — JSON per the worked example, each item carrying `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Marginal rate / *zvE* | `taxpayer.marginal_rate_pct` |
| *Veranlagung* | `taxpayer.assessment` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility verdict + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Sonderausgaben / Werbungskosten** (Rürup, donations, home office): `saving = min(amount, ceiling) × marginal_rate`.
- **Steuerermäßigung credits** (§35a handwerker/haushaltsnah): `saving = labour_cost × 20%`, capped (€1,200 / €4,000); a direct reduction of tax due.
- **Spekulationsfrist**: if the holding period is met, `saving = unrealised_gain × marginal_rate` avoided (§23 gains are taxed at the personal income-tax rate, not the 25% Abgeltungsteuer).
- **Sparer-Pauschbetrag**: `saving = min(capital_income, allowance) × 26.375%` (incl. *Soli*).
- Recompute every total from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted household profile

```
Married couple, Zusammenveranlagung, 1 child. Combined zvE 110,000 EUR,
marginal rate 42%. One spouse is employed; no Rürup or bAV yet. They hold
crypto bought 14 months ago with a 6,000 EUR unrealised gain. They paid a
tradesperson 3,000 EUR (1,800 EUR labour) and gave 800 EUR to charity.
Goal: cut this year's tax and start retirement saving.
```

### Output — Germany tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "DE",
  "currency": "EUR",
  "taxpayer": {
    "residence": "DE",
    "assessment": "zusammenveranlagung",
    "marginal_rate_pct": 42,
    "goal": "reduce_income_tax_and_retirement"
  },
  "recommendations": [
    {
      "lever": "ruerup",
      "title": "Fund a Ruerup (Basis-Rente)",
      "legal_basis": "EStG 10(1) Nr. 2",
      "estimated_saving_eur": 4200,
      "assumptions": "10000 EUR contribution within the Altersvorsorge ceiling, deducted at 42%",
      "eligibility": "eligible: no basic pension product funded this year",
      "action": "Subscribe a certified Basis-Rente and pay in before 31 December; check the year's deductible share",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "spekulationsfrist",
      "title": "Hold crypto past the one-year period",
      "legal_basis": "EStG 23",
      "estimated_saving_eur": 2520,
      "assumptions": "6000 EUR gain that becomes tax-free after 12 months, vs the 42% marginal rate otherwise",
      "eligibility": "eligible: private sale, held over one year at disposal",
      "action": "Defer the sale until the one-year holding period is documented",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "handwerker",
      "title": "Claim the tradesperson labour credit",
      "legal_basis": "EStG 35a(3)",
      "estimated_saving_eur": 360,
      "assumptions": "20% of 1800 EUR labour, within the 1200 EUR annual cap",
      "eligibility": "eligible: invoiced labour, paid by bank transfer",
      "action": "Enter the labour portion in Anlage Haushaltsnahe; keep the invoice",
      "deadline": "2026-07-31",
      "confidence": "high"
    },
    {
      "lever": "spenden",
      "title": "Deduct the charitable donation",
      "legal_basis": "EStG 10b",
      "estimated_saving_eur": 336,
      "assumptions": "800 EUR donation deducted at 42%, within 20% of income",
      "eligibility": "eligible: recognised body, Zuwendungsbestaetigung on file",
      "action": "Report the donation in the Steuererklaerung",
      "deadline": "2026-07-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 7416,
    "disclaimer": "Estimates only. Re-confirm all ceilings and rates against the current Jahressteuergesetz; this is not Steuerberatung."
  }
}
```

> Normalisation notes: `42%` → `marginal_rate_pct: 42`; section symbols spelled (`§`→omitted/spaces) for ASCII-safe JSON; euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, assessment, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] *Veranlagung* and *Grenzsteuersatz* read from the source (or estimated with the assumption stated)
- [ ] Every recommended lever passed its eligibility test against the actual profile
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Deduction vs credit vs avoided-Abgeltungsteuer handled with the correct formula
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Einkommensteuertarif and Jahressteuergesetz before use.*
