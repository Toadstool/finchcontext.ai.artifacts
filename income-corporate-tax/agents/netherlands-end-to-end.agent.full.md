# Agent: Netherlands End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Netherlands: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Netherlands  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `a2bbf662-564b-5d26-b9ba-042ad8ca39c3`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Netherlands End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Netherlands Personal Tax-Optimization Plan (JSON); Build the VPB Corporate Income Tax Return; Build the Dutch VAT Return (BTW-aangifte); Build the ICP Declaration (EC Sales List); Build the Loonaangifte Payroll Declaration.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Netherlands Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** netherlands  
**Skill ID:** `1949a90c-7087-4e7e-99ed-b3221685b081`

Convert a Dutch taxpayer’s income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers (30%/27% ruling, lijfrente, box-3 allocation, mortgage interest) with Wet IB 2001 basis, estimated saving and deadline.

**Full skill instructions — Build a Netherlands Personal Tax-Optimization Plan (JSON):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the VPB Corporate Income Tax Return

**Type:** Skill  
**Region:** netherlands  
**Skill ID:** `ca952220-0fba-4dab-a91e-aa9a259fd871`

Convert accounts and tax adjustments into the Dutch VPB (vennootschapsbelasting) return — taxable profit, participation exemption, loss relief and the two-bracket tax — for SBR filing

**Full skill instructions — Build the VPB Corporate Income Tax Return:**

# Build the VPB Corporate Income Tax Return (Aangifte Vennootschapsbelasting)

## Skill: Convert accounts and tax adjustments into the Dutch VPB return dataset

**Region:** Netherlands
**Category:** Corporate Tax — Aangifte vennootschapsbelasting (VPB / Vpb)
**Does:** Takes a company's commercial accounts and tax adjustments and produces the **VPB return** dataset — taxable profit (belastbare winst), loss set-off, taxable amount, and corporate income tax due at the two-bracket rate — ready to file with the **Belastingdienst** via **SBR** (Standard Business Reporting).
**Standard:** Aangifte vennootschapsbelasting (Vpb), filed in SBR/XBRL via Digipoort

> The AI computes the tax figures from the data you provide; it produces the structured figures, not the signed SBR/XBRL instance (that is generated by certified software). File the VPB within **5 months** after the financial year-end (default 1 June for a calendar year), unless an extension applies. Validate against the Belastingdienst rules before filing.

---

## When this applies

- A Dutch resident company (BV/NV) or a foreign company with Dutch taxable presence filing its annual corporate income tax return.
- Use it to derive taxable profit from the commercial result, apply the participation exemption and loss relief, and compute the tax at the two brackets.
- Not for the financial statements deposited at the KvK and not for the VAT return.

---

## Conversion procedure

1. **Read the source.** Accept the commercial P&L/balance sheet (CSV/JSON/PDF text) plus a tax-adjustment schedule and prior-year loss carryforward. Identify the financial year.
2. **Start from the commercial result**; apply tax adjustments — non-deductible costs (e.g. mixed costs limitation), the **participation exemption** (deelnemingsvrijstelling) for qualifying subsidiary income, depreciation limits, and the earnings-stripping interest limitation.
3. **Arrive at taxable profit (belastbare winst).**
4. **Apply loss set-off** (carryforward), respecting the loss-relief limitation, to get the **taxable amount**.
5. **Apply the two-bracket rate** to compute tax due; deduct any prior provisional assessments.
6. **Emit** the structured return dataset.
7. **Validate** with the checklist.

---

## Source → VPB field map

| From the source | → VPB field |
|---|---|
| RSIN / fiscal number | `company.rsin` |
| Financial year | `financialYear` |
| Commercial result before tax | `commercialResult` |
| Non-deductible / adjusted costs | `adjustments[]` |
| Participation-exemption income | `participationExemption` |
| — computed — | `taxableProfit` |
| Loss carryforward used | `lossSetOff` |
| — computed — | `taxableAmount`, `taxDue` |

---

## Worked example (end-to-end)

### Input — accounts + adjustments

```
Commercial result before tax: 500,000
Add back: non-deductible mixed costs 10,000
Less: participation exemption (dividend from subsidiary) 60,000
Loss carryforward available: 40,000
```

### After computation (intermediate)

```json
{
  "company": { "rsin": "812345678" },
  "financialYear": 2025,
  "commercialResult": 500000.00,
  "adjustments": [
    { "label": "Non-deductible mixed costs", "amount": 10000.00 }
  ],
  "participationExemption": 60000.00,
  "taxableProfit": 450000.00,
  "lossSetOff": 40000.00,
  "taxableAmount": 410000.00,
  "brackets": [
    { "upTo": 200000.00, "rate": 0.19, "tax": 38000.00 },
    { "above": 200000.00, "rate": 0.258, "tax": 54180.00 }
  ],
  "taxDue": 92180.00
}
```

### Output — VPB return dataset

The intermediate is the return payload; certified SBR software wraps it into the signed XBRL instance transmitted to the Belastingdienst via Digipoort.

*Normalisation notes:* taxable profit = 500,000 + 10,000 − 60,000 = **450,000**; taxable amount = 450,000 − 40,000 loss = **410,000**; tax = 200,000 × 19% + 210,000 × 25.8% = 38,000 + 54,180 = **92,180**.

---

## Document structure

```
VPB return
├── company (rsin)
├── financialYear
├── commercialResult
├── adjustments[]
├── participationExemption
├── taxableProfit
├── lossSetOff
├── taxableAmount
└── taxDue (two-bracket)
```

---

## Code tables

### Corporate income tax brackets (illustrative — confirm for the year)

| Bracket | Rate |
|---|---|
| Taxable amount up to €200,000 | 19% |
| Taxable amount above €200,000 | 25.8% |

---

## Calculation rules

- **Taxable profit** = commercial result + non-deductible adjustments − participation-exemption income − other tax reliefs.
- **Taxable amount** = taxable profit − loss set-off (subject to the loss-relief limitation: losses above the threshold offset only a capped percentage of profit).
- **Tax due** = low-bracket amount × low rate + remainder × high rate, less provisional assessments already paid.
- Recompute every figure; never copy a printed result. Apply the participation exemption only to qualifying holdings (≥5%).

---

## Validation checklist

- [ ] Financial year and RSIN present
- [ ] Adjustments itemised; participation exemption applied only to qualifying income
- [ ] Taxable profit recomputed from the commercial result and adjustments
- [ ] Loss set-off applied within the loss-relief limitation
- [ ] Tax due recomputed across the two brackets and net of provisional assessments
- [ ] Figures reconcile to the commercial accounts; validated in certified SBR software before filing within 5 months of year-end

*Last updated: 2026-06-26 — verify the Vpb bracket thresholds/rates, participation-exemption and loss-relief rules for the financial year against belastingdienst.nl before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Dutch VAT Return (BTW-aangifte)

**Type:** Skill  
**Region:** netherlands  
**Skill ID:** `09c29ec5-99b2-4d37-9936-0f17e39ed1b2`

Convert a VAT ledger into the Dutch BTW-aangifte SBR/XBRL dataset for Digipoort — rubriek 1a-5g mapping, reverse-charge and intra-EU rubrieken, KOR small-business scheme, and ICP consistency

**Full skill instructions — Build the Dutch VAT Return (BTW-aangifte):**

# Build the Dutch VAT Return (BTW-aangifte)

## Skill: Convert a VAT ledger into the Dutch BTW-aangifte (SBR/XBRL) dataset

**Region:** Netherlands (Nederland)
**Category:** VAT — BTW-aangifte (Omzetbelasting) via Digipoort / SBR
**Does:** Takes a period VAT ledger (sales and purchases by rate and scheme) and produces the **BTW-aangifte** rubriek dataset as an SBR XBRL instance (`xbrli:xbrl`) — mapping turnover and tax to rubrieken 1a–5g of the Belastingdienst *Aangifte omzetbelasting*, ready for transmission to Digipoort.
**Standard:** SBR Nederlandse Taxonomie (NT) — `bd-rpt-ob-aangifte` entrypoint; submitted to the Belastingdienst via Digipoort (Logius) as a Digikoppeling/SBR message.

> The actual filing is an **XBRL instance** wrapped in an SBR aanleverbericht and sent over Digipoort with PKIoverheid authentication — not a free-standing file you upload in a portal. The Belastingdienst recomputes rubriek 5c/5g from the sub-rubrieken, so every amount must reconcile exactly. The **Nederlandse Taxonomie version changes yearly** (NT19 for tax year 2026); validate the instance against the active NT entrypoint and the Belastingdienst rubriek validations before sending. Amounts are whole euros (no cents).

---

## When this applies

- A Dutch VAT entrepreneur (*ondernemer voor de btw*) files the periodic **aangifte omzetbelasting** — monthly, quarterly, or yearly per the Belastingdienst-assigned tijdvak.
- The return is **due and paid by the last day of the month following the tijdvak** (e.g. Q1 2026 → 30 April 2026). Late filing/payment triggers a *verzuimboete*.
- If the entrepreneur reports intra-EU supplies, the BTW-aangifte rubriek 3b must reconcile with the separate **ICP-opgaaf** (Opgaaf intracommunautaire prestaties).
- Excluded: entrepreneurs fully under the **KOR** (kleineondernemersregeling) who are deregistered from VAT do not file periodic returns; a one-off *suppletie* corrects a previously filed period.

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (columns: date, counterparty, country, net amount, VAT rate, VAT amount, scheme tag) or a trial-balance extract. Parse rows directly; OCR/`pdftotext` a scanned grootboek first.
2. **Classify each line.** Tag every transaction to exactly one rubriek by (a) direction (output vs. input), (b) rate (21% hoog, 9% laag, 0%/vrijgesteld), and (c) scheme (binnenland, verlegging, intra-EU levering, export, EU-verwerving, invoer).
3. **Aggregate per rubriek.** Sum net **omzet** into the left column and **omzetbelasting** into the right column of each rubriek 1a–4b. Round each line to whole euros.
4. **Compute the totals.** Derive 5a (verschuldigde omzetbelasting) = Σ output tax; 5b (voorbelasting) = deductible input tax; 5c = 5a − 5b; add 5d/5e/5f if applicable; 5g = amount payable/refundable.
5. **Apply KOR / corrections.** If the entrepreneur uses the (degressieve) KOR, handle per the assigned regime; flag any *suppletie* of a prior period (filed separately if ≥ €1,000 net correction).
6. **Emit the XBRL instance.** Build `xbrli:xbrl` with the NT schemaRef, a single period context (instant/duration as the taxonomy requires), the EUR unit, and one fact per non-zero rubriek using the `bd-bedr:` concept names.
7. **Validate.** Run the checklist; confirm 3b ties to the ICP-opgaaf and 5c/5g reconcile.

---

## Source → BTW-aangifte rubriek map

| From the source | → Rubriek (omzet / btw) | XBRL concept (btw amount) |
|---|---|---|
| Domestic sales taxed at 21% | 1a | `bd-bedr:OmzetbelastingHoogTariefVerschuldigd` |
| Domestic sales taxed at 9% | 1b | `bd-bedr:OmzetbelastingLaagTariefVerschuldigd` |
| Sales at other/special rates | 1c | `bd-bedr:OmzetbelastingOverigeTarievenVerschuldigd` |
| Private use (privégebruik) | 1d | `bd-bedr:OmzetbelastingPriveGebruikVerschuldigd` |
| Domestic 0% / vrijgesteld supplies | 1e | (omzet only) `bd-bedr:LeveringenDienstenBelastNulOfVrijgesteldOmzet` |
| Supplies where VAT is reverse-charged to you | 2a | `bd-bedr:OmzetbelastingNaarUVerlegdVerschuldigd` |
| Intra-EU supplies of goods/services (to ICP) | 3b | `bd-bedr:LeveringenNaarLandenBinnenEUOmzet` |
| Exports outside the EU | 3a | `bd-bedr:LeveringenNaarLandenBuitenEUOmzet` |
| Installation/distance sales in other EU states | 3c | `bd-bedr:InstallatieAfstandsverkopenBinnenEUOmzet` |
| Intra-EU acquisitions of goods | 4b | `bd-bedr:VerwervingenVanGoederenUitLandenBinnenEUVerschuldigd` |
| Supplies/services from outside the EU (reverse charge) | 4a | `bd-bedr:LeveringenDienstenUitLandenBuitenEUVerschuldigd` |
| Total output VAT (1a+1b+1c+1d+2a+4a+4b) | 5a | `bd-bedr:OmzetbelastingTotaalVerschuldigd` |
| Deductible input VAT (voorbelasting) | 5b | `bd-bedr:VoorbelastingTotaal` |
| Subtotal (5a − 5b) | 5c | `bd-bedr:OmzetbelastingVoorbelastingSaldo` |
| Reduction under KOR (if applicable) | 5d | `bd-bedr:VerminderingKleineondernemersregeling` |
| Estimate/prior corrections | 5e/5f | `bd-bedr:OmzetbelastingSchattingVorigeAangifte*` |
| Total payable / refundable | 5g | `bd-bedr:OmzetbelastingTeBetalenTerugTeVragen` |

Each rubriek 1a–1c carries **two** facts: the net omzet (left column) and the btw (right column). Reverse-charge and acquisition rubrieken (2a, 4a, 4b) carry both the taxable base and the tax you owe on it.

---

## Document structure

```
xbrli:xbrl                                        (root; declares NT namespaces)
├── link:schemaRef                                (→ bd-rpt-ob-aangifte entrypoint .xsd)
├── xbrli:context  id="ctx"                        (one reporting context)
│   ├── xbrli:entity / xbrli:identifier            (scheme = .../omzetbelastingnummer; OB-nr)
│   └── xbrli:period / xbrli:startDate + endDate   (the tijdvak)
├── xbrli:unit  id="EUR"  → iso4217:EUR
└── facts (one element per reported rubriek)
    ├── bd-bedr:LeveringenDienstenBelastMetHoogTariefOmzet      (1a omzet)
    ├── bd-bedr:OmzetbelastingHoogTariefVerschuldigd           (1a btw)
    ├── bd-bedr:LeveringenDienstenBelastMetLaagTariefOmzet      (1b omzet)
    ├── bd-bedr:OmzetbelastingLaagTariefVerschuldigd           (1b btw)
    ├── bd-bedr:LeveringenNaarLandenBinnenEUOmzet              (3b)
    ├── bd-bedr:OmzetbelastingTotaalVerschuldigd              (5a)
    ├── bd-bedr:VoorbelastingTotaal                            (5b)
    ├── bd-bedr:OmzetbelastingVoorbelastingSaldo               (5c)
    └── bd-bedr:OmzetbelastingTeBetalenTerugTeVragen          (5g)
```

All monetary facts carry `contextRef="ctx"`, `unitRef="EUR"`, and `decimals="0"` (whole euros). Only report rubrieken with a value; omitted rubrieken are treated as nil by the Belastingdienst. The instance is embedded in the SBR aanleverbericht for Digipoort, which adds the routing/authentication envelope.

---

## Code tables

### Rate → rubriek (output side)

| Rate | Rubriek | Note |
|---|---|---|
| 21% (hoog tarief) | 1a | Standard rate |
| 9% (laag tarief) | 1b | Reduced rate (food, books, medicines, etc.) |
| Other/special | 1c | e.g. margin scheme components |
| Privégebruik | 1d | Deemed supply for private use |
| 0% / vrijgesteld | 1e | Zero-rated or exempt domestic |

### Reverse-charge & cross-border rubrieken

| Rubriek | Meaning |
|---|---|
| 2a | Verleggingsregelingen binnenland — VAT reverse-charged **to you** by a domestic supplier (e.g. construction, scrap) |
| 3a | Leveringen naar landen **buiten** de EU (export, 0%) |
| 3b | Leveringen/diensten naar landen **binnen** de EU (intra-EU; must match ICP-opgaaf) |
| 3c | Installatie/afstandsverkopen binnen de EU |
| 4a | Leveringen/diensten **uit** landen buiten de EU (reverse charge to you) |
| 4b | Verwervingen van goederen uit landen binnen de EU (intra-EU acquisitions) |

### Tijdvak (period) examples

| Tijdvak | startDate | endDate | Due date |
|---|---|---|---|
| Q1 2026 | 2026-01-01 | 2026-03-31 | 2026-04-30 |
| Maart 2026 (monthly) | 2026-03-01 | 2026-03-31 | 2026-04-30 |
| Jaar 2026 (yearly) | 2026-01-01 | 2026-12-31 | 2027-01-31 |

---

## Calculation rules

- **Output VAT per rate** = net omzet × rate, rounded to whole euros. (e.g. 21% × €100,000 = €21,000.)
- **Rubriek 5a (verschuldigde omzetbelasting)** = 1a btw + 1b btw + 1c btw + 1d btw + 2a btw + 4a btw + 4b btw.
- **Rubriek 5b (voorbelasting)** = total deductible input VAT on purchases, imports, intra-EU acquisitions (4b VAT is both owed in 5a **and** deductible in 5b when fully deductible), and reverse-charge VAT (2a/4a) where deductible.
- **Rubriek 5c** = 5a − 5b.
- **Rubriek 5g (te betalen / terug te vragen)** = 5c − 5d (KOR reduction) ± 5e/5f corrections. A positive 5g is payable; negative is refundable.
- **3b must equal** the total of the same period's ICP-opgaaf (intra-EU supplies); a mismatch is a common rejection cause — flag it.
- All amounts in **whole euros** (`decimals="0"`); the Belastingdienst rounds in the taxpayer's favour per line. Never copy a printed total — recompute every rubriek from the ledger and flag discrepancies.

---

## Worked example (end-to-end)

A quarterly filer, **Voorbeeld Handel BV**, OB-nummer **NL001234560B01**, tijdvak **Q1 2026** (2026-01-01 → 2026-03-31):

| Item | Net omzet | BTW |
|---|---|---|
| Domestic sales 21% (1a) | €100,000 | €21,000 |
| Domestic sales 9% (1b) | €20,000 | €1,800 |
| Intra-EU supplies (3b) | €30,000 | €0 |
| Voorbelasting on purchases (5b) | — | €8,500 |

Totals: 5a = 21,000 + 1,800 = **22,800**; 5b = **8,500**; 5c = 5g = **14,300** payable.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl
    xmlns:xbrli="http://www.xbrl.org/2003/instance"
    xmlns:link="http://www.xbrl.org/2003/linkbase"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
    xmlns:bd-bedr="http://www.nltaxonomie.nl/nt19/bd/20251203/dictionary/bd-bedragen">
  <link:schemaRef xlink:type="simple"
    xlink:href="http://www.nltaxonomie.nl/nt19/bd/20251203/entrypoints/bd-rpt-ob-aangifte.xsd"/>
  <xbrli:context id="ctx">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.belastingdienst.nl/omzetbelastingnummer">NL001234560B01</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:startDate>2026-01-01</xbrli:startDate>
      <xbrli:endDate>2026-03-31</xbrli:endDate>
    </xbrli:period>
  </xbrli:context>
  <xbrli:unit id="EUR">
    <xbrli:measure>iso4217:EUR</xbrli:measure>
  </xbrli:unit>
  <bd-bedr:LeveringenDienstenBelastMetHoogTariefOmzet contextRef="ctx" unitRef="EUR" decimals="0">100000</bd-bedr:LeveringenDienstenBelastMetHoogTariefOmzet>
  <bd-bedr:OmzetbelastingHoogTariefVerschuldigd contextRef="ctx" unitRef="EUR" decimals="0">21000</bd-bedr:OmzetbelastingHoogTariefVerschuldigd>
  <bd-bedr:LeveringenDienstenBelastMetLaagTariefOmzet contextRef="ctx" unitRef="EUR" decimals="0">20000</bd-bedr:LeveringenDienstenBelastMetLaagTariefOmzet>
  <bd-bedr:OmzetbelastingLaagTariefVerschuldigd contextRef="ctx" unitRef="EUR" decimals="0">1800</bd-bedr:OmzetbelastingLaagTariefVerschuldigd>
  <bd-bedr:LeveringenNaarLandenBinnenEUOmzet contextRef="ctx" unitRef="EUR" decimals="0">30000</bd-bedr:LeveringenNaarLandenBinnenEUOmzet>
  <bd-bedr:OmzetbelastingTotaalVerschuldigd contextRef="ctx" unitRef="EUR" decimals="0">22800</bd-bedr:OmzetbelastingTotaalVerschuldigd>
  <bd-bedr:VoorbelastingTotaal contextRef="ctx" unitRef="EUR" decimals="0">8500</bd-bedr:VoorbelastingTotaal>
  <bd-bedr:OmzetbelastingVoorbelastingSaldo contextRef="ctx" unitRef="EUR" decimals="0">14300</bd-bedr:OmzetbelastingVoorbelastingSaldo>
  <bd-bedr:OmzetbelastingTeBetalenTerugTeVragen contextRef="ctx" unitRef="EUR" decimals="0">14300</bd-bedr:OmzetbelastingTeBetalenTerugTeVragen>
</xbrli:xbrl>
```

Normalisations shown: rate `21%` → btw recomputed `21% × 100,000 = 21,000`; `9%` → `1,800`; amounts to whole euros (`decimals="0"`, no cents); 5a recomputed `21,000 + 1,800 = 22,800`; 5g recomputed `22,800 − 8,500 = 14,300`. The OB-nummer is carried in the entity identifier under the omzetbelastingnummer scheme. This instance is the report payload inside the SBR Digipoort aanleverbericht.

---

## Validation checklist

- [ ] All ledger lines classified to exactly one rubriek; AI asked about anything ambiguous (no invented amounts or OB-nummers)
- [ ] `link:schemaRef` points to the **active NT entrypoint** (NT19 / `bd-rpt-ob-aangifte` for tax year 2026)
- [ ] Single context with the correct tijdvak `startDate`/`endDate`; entity identifier is the OB-nummer under the omzetbelastingnummer scheme
- [ ] EUR unit declared; every monetary fact has `contextRef`, `unitRef`, and `decimals="0"` (whole euros)
- [ ] 1a/1b carry both omzet and btw facts; output VAT recomputed (21% / 9%) per rate
- [ ] Rubriek 5a = sum of output VAT (1a+1b+1c+1d+2a+4a+4b); 5c = 5a − 5b; 5g = 5c − 5d ± corrections
- [ ] Rubriek 3b ties to the period's **ICP-opgaaf** total
- [ ] KOR reduction (5d) applied only if the entrepreneur is in the scheme; suppletie handled separately
- [ ] XML well-formed, namespaces declared, prefixes consistent
- [ ] Return filed and paid by the last day of the month after the tijdvak; instance validated against the NT and Belastingdienst rubriek rules before Digipoort submission

---

*Last updated: 2026-09-27 — verify the active Nederlandse Taxonomie (NT) version, the bd-rpt-ob-aangifte entrypoint concepts, rubriek definitions, and Digipoort/SBR submission rules against the current Belastingdienst specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the ICP Declaration (EC Sales List)

**Type:** Skill  
**Region:** netherlands  
**Skill ID:** `687e3acb-e11f-442f-a563-873490f5f449`

Convert intra-EU supplies into the Dutch ICP declaration (Opgaaf ICP) — per-customer EU VAT number, value and goods/services/triangulation indicator — reconciled to rubriek 3b

**Full skill instructions — Build the ICP Declaration (EC Sales List):**

# Build the ICP Declaration (EC Sales List)

## Skill: Convert intra-EU supplies into the Dutch ICP declaration (Opgaaf ICP)

**Region:** Netherlands
**Category:** VAT — Opgaaf intracommunautaire prestaties (ICP / EC Sales List)
**Does:** Takes a period's intra-EU sales of goods and services and produces the **ICP declaration** dataset — per-customer EU VAT number, taxable amount, and the goods/services/triangulation indicator — ready to file with the **Belastingdienst** and reconcile to the BTW-aangifte.
**Standard:** Opgaaf intracommunautaire prestaties (ICP), filed via the Belastingdienst portal / SBR (Digipoort)

> The AI builds the listing from your sales data; it does **not** file. Submit the ICP through the Belastingdienst (Mijn Belastingdienst Zakelijk or SBR) for the same period as your VAT return — by default monthly, quarterly where permitted — generally by the **last day of the month following the period**. The total of intra-EU supplies must **equal** rubriek 3b of the BTW-aangifte; a mismatch triggers a query.

---

## When this applies

- A Dutch VAT-registered business that makes intra-Community supplies of goods (0% to another EU VAT-registered customer) or B2B services taxed in the customer's member state (reverse charge).
- Use it to list each EU customer and the value supplied for the period.
- Not for the VAT return itself (see `indirect-tax-trade/skills/build-btw-aangifte.md`) — the ICP supplements it.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON sales ledger of intra-EU transactions. Identify the period and the supplier's Dutch VAT number (BTW-id).
2. **Filter** to intra-EU supplies: goods at 0% to VAT-registered customers, qualifying triangulation, and reverse-charge services to EU businesses. Exclude domestic, export (non-EU), and B2C.
3. **Validate counterparties.** Each customer must have a valid EU VAT number (country prefix + number); flag any that fail the VIES format check.
4. **Aggregate per customer** by transaction type (goods / services / triangulation) for the period.
5. **Emit** one line per customer per type, plus the total.
6. **Validate** with the checklist — including reconciliation to rubriek 3b.

---

## Source → ICP field map

| From the source | → ICP field |
|---|---|
| Supplier Dutch VAT number | `supplier.vatId` |
| Period | `period` (`YYYY-MM` or `YYYY-Qn`) |
| Customer EU VAT number | `lines[].customerVatId` |
| Net value of intra-EU supply | `lines[].amount` |
| Type of supply | `lines[].type` (`goods` / `services` / `triangulation`) |
| — computed — | `total` |

---

## Worked example (end-to-end)

### Input — intra-EU sales ledger (CSV)

```
customer_vat,country,amount,type
DE811234565,DE,50000,goods
FR40303265045,FR,15000,services
BE0123456749,BE,8000,triangulation
```

### After extraction + normalization (intermediate)

```json
{
  "supplier": { "vatId": "NL001234560B01" },
  "period": "2026-Q1",
  "lines": [
    { "customerVatId": "DE811234565", "amount": 50000.00, "type": "goods" },
    { "customerVatId": "FR40303265045", "amount": 15000.00, "type": "services" },
    { "customerVatId": "BE0123456749", "amount": 8000.00, "type": "triangulation" }
  ],
  "total": 73000.00,
  "reconciliation": { "btw_rubriek_3b": 73000.00, "note": "goods 50000 + services 15000 + triangulation 8000 = 73000 = 3b" }
}
```

### Output — ICP declaration dataset

The intermediate is the ICP payload, keyed into the Belastingdienst ICP form (or transmitted via SBR). Each line carries the customer VAT number, amount and supply-type indicator.

*Normalisation notes:* amounts are whole euros; the ICP total (goods + services + triangulation) must tie to rubriek **3b** of the VAT return. Validate each VAT number's country prefix against the VIES format.

---

## Document structure

```
ICP declaration
├── supplier (vatId)
├── period
├── lines[]
│   ├── customerVatId (EU VAT, prefix-validated)
│   ├── amount (whole euros)
│   └── type (goods | services | triangulation)
└── total
```

---

## Code tables

### Supply-type indicator

| Type | Meaning |
|---|---|
| `goods` | Intra-Community supply of goods (0%) |
| `services` | B2B services taxed in the customer's state (reverse charge) |
| `triangulation` | ABC triangulation — Dutch party as intermediary (B) |

---

## Calculation rules

- **Per-customer amount** = sum of net values for that customer and supply type in the period; whole euros.
- **Total** = sum of all line amounts.
- **Reconciliation:** the ICP total (intra-EU supplies of goods, services and triangulation) must equal rubriek **3b** of the BTW-aangifte for the period.
- Each customer VAT number must pass the EU format check; recompute every aggregate, never copy a printed total.

---

## Validation checklist

- [ ] Period and supplier VAT number present
- [ ] Only intra-EU goods/services/triangulation included (domestic, export and B2C excluded)
- [ ] Every customer EU VAT number present and format-valid (VIES)
- [ ] Amounts aggregated per customer and supply type, in whole euros
- [ ] Total recomputed and reconciled to rubriek 3b of the BTW-aangifte
- [ ] Period and frequency match the VAT return; filed by the deadline

*Last updated: 2026-09-28 — verify the ICP supply-type indicators, filing frequency and the rubriek 3b reconciliation rule against belastingdienst.nl before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Loonaangifte Payroll Declaration

**Type:** Skill  
**Region:** netherlands  
**Skill ID:** `bc763210-fae8-412a-93df-6421dc8079e7`

Convert payroll into the Dutch loonaangifte XML for the Belastingdienst — collectieve totals plus nominatieve per-employee records keyed by BSN, loonheffingen, sector/premium codes, and correction records

**Full skill instructions — Build the Loonaangifte Payroll Declaration:**

# Build the Loonaangifte Payroll Declaration

## Skill: Convert payroll data into the Dutch Loonaangifte XML

**Region:** Netherlands (Nederland)
**Category:** Payroll — Loonaangifte (loonheffingen) for the Belastingdienst
**Does:** Takes a period payroll run and produces the **Loonaangifte** XML — the periodic wage-tax-and-contributions declaration filed with the Belastingdienst, combining a collective return (`Collectief`) of period totals with a nominative return (`Nominatief`) of one record per employee keyed by BSN.
**Standard:** Belastingdienst Loonaangifte (Gegevensspecificaties Aangifte Loonheffingen) — XML message delivered over Digipoort / BAPI; the specification is reissued each tax year (2026 version).

> The loonaangifte is a structured XML message lodged through Digipoort (or a certified payroll package) with PKIoverheid authentication — not a portal form. The Belastingdienst reconciles the `Collectief` totals against the sum of every `Nominatief` employee record, so the two **must** tie exactly. Code lists (sectoraansluiting, codes for Awf/Aof/Whk, incidentele inkomstenvermindering, etc.) and premium percentages **change every year**; validate against the current year's Gegevensspecificaties before sending. Amounts are in **eurocenten** (whole cents, no decimal point).

---

## When this applies

- A Dutch *inhoudingsplichtige* (withholding agent / employer) files a loonaangifte for every **aangiftetijdvak** (usually a 4-weeks or calendar-month period) covering all employees on the payroll.
- The return is **due and paid by the end of the month following the tijdvak** (e.g. the March 2026 period → 30 April 2026); the declaration deadline and the payment deadline coincide.
- It reports both **loonbelasting/premie volksverzekeringen** (loonheffing) and the employer's **premies werknemersverzekeringen** (Awf, Aof, Whk) plus the **inkomensafhankelijke bijdrage Zvw**.
- Corrections to an already-filed period are sent as **correctieberichten** — a fresh `Nominatief` record for the affected BSN inside a later period's aangifte, with the original tijdvak referenced.
- Excluded: a *nihilaangifte* (no wages) still files a `Collectief` with zero totals and no `Nominatief` records.

---

## Conversion procedure

1. **Read the source.** Accept the payroll run as CSV/JSON (one row per employee: BSN, name, gross wage, loon LB/PH, loon SV, ingehouden loonheffing, premium bases) or a payroll-system export. Parse rows directly; OCR/`pdftotext` a scanned loonstaat first.
2. **Identify the employer and tijdvak.** Capture the loonheffingennummer (BSN/RSIN + `L` + sub-number), the aangiftetijdvak (start/end dates), and the assigned sector/premium settings.
3. **Build one `Nominatief` record per employee.** Key each on the **BSN** (or, if no BSN, the personeelsnummer plus identifying data). Fill the *inkomstenverhouding* (income relationship) with loon SV, loon LB/PH, the ingehouden loonheffing, and the premium bases for Awf, Aof, Whk and Zvw.
4. **Classify the Awf premium.** Tag each income relationship as **Awf hoog** or **Awf laag** (low when there is a written, indefinite, non-on-call contract) — this drives the WW-Awf percentage applied.
5. **Aggregate the `Collectief`.** Sum the ingehouden loonheffing and each premie across all `Nominatief` records to produce the period totals and the `TotaalGeneraleAangifte` (total payable).
6. **Apply corrections.** For a prior-period fix, emit a correction `Nominatief` referencing the original tijdvak; never silently overwrite.
7. **Emit the XML and validate.** Build the `Loonaangifte` message, then run the checklist; confirm `Collectief` = Σ `Nominatief`.

---

## Source → Loonaangifte field map

| From the source | → Target element |
|---|---|
| Employer loonheffingennummer | `LoonaangifteTijdvak/Loonheffingennummer` |
| Tijdvak start / end date | `TijdvakAangifteBegindatum` / `TijdvakAangifteEinddatum` |
| Total wage tax + national-insurance withheld | `Collectief/IngehoudenLoonbelastingPVV` |
| Total employer premies werknemersverz. | `Collectief/PremieAwf` + `PremieAof` + `PremieWhk` |
| Total Zvw employer contribution | `Collectief/BijdrageZvw` |
| Total payable for the period | `Collectief/TotaalGeneraleAangifte` |
| Employee BSN | `Nominatief/Werknemer/BurgerservicenummerWerknemer` |
| Employee initials / surname | `Werknemer/Voorletters`, `SignificantDeelVanDeAchternaam` |
| Date of birth | `Werknemer/Geboortedatum` |
| Income-relationship number | `InkomstenverhoudingNr` |
| Start of the income relationship | `DatumAanvangInkomstenverhouding` |
| Code soort inkomstenverhouding | `CodeSoortInkomstenverhouding` |
| Sector / sectorrisicogroep | `Sector` / `Sectorrisicogroep` |
| Loon for loonbelasting/volksverz. | `LoonLoonbelastingVolksverzekeringen` |
| Loon for werknemersverzekeringen (SV) | `LoonSV` |
| Loon for Zvw | `LoonZvw` |
| Withheld loonheffing | `IngehoudenLoonbelastingPVVTabel` |
| Awf high/low + base | `AwfHoog` / `AwfLaag`, `PremieloonAWf` |
| Aof premium (laag/hoog) base | `PremieloonAOFLaag` / `PremieloonAOFHoog` |
| Whk premium base | `PremieloonWHK` |

---

## Document structure

```
Loonaangifte                                       (root message)
└── Berichtgever                                   (the submitter — name, contact)
    └── AdministratieveEenheid
        └── LoonaangifteTijdvak
            ├── Loonheffingennummer                (NNNNNNNNNL01)
            ├── TijdvakAangifteBegindatum          (yyyy-mm-dd)
            ├── TijdvakAangifteEinddatum           (yyyy-mm-dd)
            ├── Collectief                          (period totals — exactly one)
            │   ├── IngehoudenLoonbelastingPVV
            │   ├── PremieAwf / PremieAof / PremieWhk
            │   ├── BijdrageZvw
            │   └── TotaalGeneraleAangifte
            └── Nominatief                          (one per employee, repeatable)
                └── Werknemer
                    ├── BurgerservicenummerWerknemer  (BSN)
                    ├── Voorletters / SignificantDeelVanDeAchternaam / Geboortedatum
                    └── Inkomstenverhouding          (income relationship)
                        ├── InkomstenverhoudingNr
                        ├── DatumAanvangInkomstenverhouding
                        ├── CodeSoortInkomstenverhouding
                        ├── LoonLoonbelastingVolksverzekeringen
                        ├── LoonSV / LoonZvw
                        ├── IngehoudenLoonbelastingPVVTabel
                        ├── PremieloonAWf  (+ AwfHoog | AwfLaag indicator)
                        ├── PremieloonAOFLaag | PremieloonAOFHoog
                        └── PremieloonWHK
```

The `Collectief` block appears once per tijdvak; `Nominatief` repeats once per income relationship. A *nihilaangifte* carries the `Collectief` with zeros and no `Nominatief`. All amounts are integers in **eurocenten**.

---

## Code tables

### `CodeSoortInkomstenverhouding` (soort IKV, selected)

| Code | Meaning |
|---|---|
| `11` | Loon of salaris ambtenaren in de zin van de Ambtenarenwet |
| `13` | Loon of salaris directeuren van een nv/bv, wel verzekerd |
| `15` | Loon of salaris niet onder te brengen onder andere codes |
| `18` | Werknemer uitzendbureau |
| `31` | Ouderdomspensioen (AOW/pensioen) |

### Awf (WW-Awf) premium indicator

| Indicator | Meaning |
|---|---|
| `AwfHoog` | High WW-Awf percentage — flexibele/oproep/bepaalde-tijd contracts |
| `AwfLaag` | Low WW-Awf percentage — written, indefinite, non-on-call contract |

### Premies werknemersverzekeringen (employer-paid)

| Premie | Stands for |
|---|---|
| Awf | Algemeen Werkloosheidsfonds (WW) — hoog or laag tarief |
| Aof | Arbeidsongeschiktheidsfonds — Aof laag (small employer) or Aof hoog |
| Whk | Werkhervattingskas (gedifferentieerde premie Whk) |
| Zvw | Inkomensafhankelijke bijdrage Zorgverzekeringswet (employer) |

### Tijdvak (period) examples

| Tijdvak | Begindatum | Einddatum | Aangifte/betaal-datum |
|---|---|---|---|
| Maart 2026 (maand) | 2026-03-01 | 2026-03-31 | 2026-04-30 |
| Periode 03 2026 (4-weken) | 2026-02-23 | 2026-03-22 | 2026-04-30 |

---

## Calculation rules

- Amounts are reported in **eurocenten** (integer cents). €3.520,00 → `352000`. Never emit a decimal point.
- **Ingehouden loonheffing** per employee = loonbelasting + premie volksverzekeringen withheld per the loonheffingstabel for that loon LB/PH.
- **Awf premium** = `PremieloonAWf` × the year's WW-Awf percentage (hoog or laag per the contract indicator).
- **Aof premium** = `PremieloonAOF*` × the year's Aof percentage (laag for small employers, hoog otherwise).
- **Whk premium** = `PremieloonWHK` × the employer's gedifferentieerde Whk percentage (sector/own-risk dependent).
- **Zvw bijdrage** = `LoonZvw` × the year's Zvw werkgeversheffing percentage.
- **`Collectief` totals** = Σ over all `Nominatief` records of each corresponding amount; `TotaalGeneraleAangifte` = loonheffing + Awf + Aof + Whk + Zvw for the period.
- Recompute every total from the `Nominatief` records; the `Collectief` must reconcile exactly or the Belastingdienst rejects the message — flag any mismatch with the source.

---

## Worked example (end-to-end)

Employer **Voorbeeld Werkgever BV**, loonheffingennummer **123456789L01**, tijdvak **maart 2026** (2026-03-01 → 2026-03-31), one employee: **J. Jansen**, BSN **111222333**, born 1990-05-12, income relationship `1`, soort IKV `15`. Loon LB/PH €3.520,00, loon SV/Zvw €3.520,00, ingehouden loonheffing €820,00. Contract is permanent → **Awf laag**. Premies (illustrative amounts; in a real run compute them from the year's percentages): Awf €92,84, Aof €228,80, Whk €43,12, Zvw €232,32. Period totals equal this single employee's amounts; `TotaalGeneraleAangifte` = 820,00 + 92,84 + 228,80 + 43,12 + 232,32 = €1.417,08.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Loonaangifte xmlns="http://www.belastingdienst.nl/schemas/loonaangifte/2026">
  <Berichtgever>
    <Naam>Voorbeeld Werkgever BV</Naam>
    <AdministratieveEenheid>
      <LoonaangifteTijdvak>
        <Loonheffingennummer>123456789L01</Loonheffingennummer>
        <TijdvakAangifteBegindatum>2026-03-01</TijdvakAangifteBegindatum>
        <TijdvakAangifteEinddatum>2026-03-31</TijdvakAangifteEinddatum>
        <Collectief>
          <IngehoudenLoonbelastingPVV>82000</IngehoudenLoonbelastingPVV>
          <PremieAwf>9284</PremieAwf>
          <PremieAof>22880</PremieAof>
          <PremieWhk>4312</PremieWhk>
          <BijdrageZvw>23232</BijdrageZvw>
          <TotaalGeneraleAangifte>141708</TotaalGeneraleAangifte>
        </Collectief>
        <Nominatief>
          <Werknemer>
            <BurgerservicenummerWerknemer>111222333</BurgerservicenummerWerknemer>
            <Voorletters>J</Voorletters>
            <SignificantDeelVanDeAchternaam>Jansen</SignificantDeelVanDeAchternaam>
            <Geboortedatum>1990-05-12</Geboortedatum>
            <Inkomstenverhouding>
              <InkomstenverhoudingNr>1</InkomstenverhoudingNr>
              <DatumAanvangInkomstenverhouding>2018-01-01</DatumAanvangInkomstenverhouding>
              <CodeSoortInkomstenverhouding>15</CodeSoortInkomstenverhouding>
              <LoonLoonbelastingVolksverzekeringen>352000</LoonLoonbelastingVolksverzekeringen>
              <LoonSV>352000</LoonSV>
              <LoonZvw>352000</LoonZvw>
              <IngehoudenLoonbelastingPVVTabel>82000</IngehoudenLoonbelastingPVVTabel>
              <AwfLaag>J</AwfLaag>
              <PremieloonAWf>352000</PremieloonAWf>
              <PremieloonAOFLaag>352000</PremieloonAOFLaag>
              <PremieloonWHK>352000</PremieloonWHK>
            </Inkomstenverhouding>
          </Werknemer>
        </Nominatief>
      </LoonaangifteTijdvak>
    </AdministratieveEenheid>
  </Berichtgever>
</Loonaangifte>
```

Normalisations shown: amounts to eurocenten (`€3.520,00` → `352000`, `€820,00` → `82000`, `€1.417,08` → `141708`); permanent contract → `AwfLaag = J`; `Collectief/TotaalGeneraleAangifte` recomputed `82000 + 9284 + 22880 + 4312 + 23232 = 141708`; each `Collectief` total equals the sum of the single `Nominatief` record. This message is wrapped in the Digipoort aanlevering with PKIoverheid authentication.

---

## Validation checklist

- [ ] All employees captured; AI asked about anything missing or ambiguous (no invented BSNs, wages, or premiums)
- [ ] Employer `Loonheffingennummer` and the tijdvak `Begindatum`/`Einddatum` correct for the period
- [ ] Exactly one `Collectief`; one `Nominatief` per income relationship, each keyed by a valid 9-digit **BSN**
- [ ] Every amount in **eurocenten** (integer cents, no decimal point)
- [ ] Each income relationship tagged `AwfHoog` or `AwfLaag` per the contract; premium bases populated for Awf/Aof/Whk/Zvw
- [ ] `CodeSoortInkomstenverhouding` and sector codes valid for the current year
- [ ] `Collectief` totals = Σ of the `Nominatief` records (loonheffing, Awf, Aof, Whk, Zvw); `TotaalGeneraleAangifte` reconciles
- [ ] Corrections sent as correctie `Nominatief` referencing the original tijdvak (prior period not overwritten)
- [ ] XML well-formed; default namespace and element names match the current Gegevensspecificaties
- [ ] Declaration and payment lodged by the end of the month after the tijdvak; validated against the current-year Loonaangifte specification before Digipoort submission

---

*Last updated: 2026-09-27 — verify the current-year Belastingdienst Gegevensspecificaties Aangifte Loonheffingen (element names, code lists, Awf/Aof/Whk/Zvw percentages) and Digipoort delivery rules before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
