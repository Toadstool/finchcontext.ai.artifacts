# Agent: Norway Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Norway: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Norway  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `29d9e980-3909-5f9f-aeeb-9e4ad902d2d8`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Norway Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Norway Personal Tax-Optimization Plan (JSON); Build the Norwegian Company Tax Return (Skattemelding); Build the Annual Accounts Filing (Regnskapsregisteret).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Norway Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** norway  
**Skill ID:** `23925329-a757-4ec9-a7f4-0c70402ee031`

Convert a Norway taxpayer's income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers with their statutory basis, estimated saving, eligibility and deadline.

**Full skill instructions — Build a Norway Personal Tax-Optimization Plan (JSON):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Norwegian Company Tax Return (Skattemelding)

**Type:** Skill  
**Region:** norway  
**Skill ID:** `b71016b6-a2e4-48f7-8831-1e80f0bd76bf`

Convert an AS's books into the new company skattemelding dataset — næringsspesifikasjon, saldo depreciation, temporary-difference roll and a recomputed taxable-income walk at 22%

**Full skill instructions — Build the Norwegian Company Tax Return (Skattemelding):**

# Build the Norwegian Company Tax Return (Skattemelding)

## Skill: Convert an AS's books into the new company skattemelding dataset

**Region:** Norway
**Category:** Corporate Tax — Skattemelding for aksjeselskap (Skatteetaten, via Altinn/system submission)
**Does:** Takes a Norwegian company's trial balance and tax adjustments and produces the **new-format company skattemelding** dataset — the næringsspesifikasjon (business specification replacing the old RF-forms) with the income statement/balance mapped to standard accounts, permanent/temporary difference schedules, and the recomputed taxable income — ready for system-to-system submission or Altinn upload.
**Standard:** Skatteetaten "ny skattemelding for næringsdrivende" (skattemelding + næringsspesifikasjon, XML/JSON via Altinn3 API)

> The AI builds the dataset; submission is via an approved accounting/tax system (system-to-system) or skatteetaten.no with e-ID. The new skattemelding replaced RF-1028/RF-1167 — data is a structured **næringsspesifikasjon** keyed to standard account codes, validated on submission. Deadline: **31 May** after the income year (extensions per Skatteetaten practice). Corporate rate 22% (financial sector 25%) — verify. The temporary-difference schedule (forskjellsskjema logic) must roll: opening + movement = closing, and the movement feeds the taxable-income walk.

---

## When this applies

- Every Norwegian AS/ASA and branch files the company skattemelding annually.
- Building the dataset from a ledger export; auditing a system-produced return against the books.
- Pairs with the SAF-T Financial skill (same ledger) and the annual-accounts filing (Regnskapsregisteret skill).

---

## Conversion procedure

1. **Read the source.** Accept a trial balance (Norwegian standard chart / SAF-T account mapping), prior-year return values (opening temporary differences, losses carried forward) and the year's tax adjustments. Identify org.nr and income year.
2. **Map the P&L and balance to the næringsspesifikasjon** — revenue, costs, assets and liabilities keyed to the standard account structure the specification expects.
3. **Build the permanent differences** — non-deductible costs (representation over limits, fines), non-taxable income (fritaksmetoden dividends/gains on qualifying shares).
4. **Build the temporary differences** — per category (fixed assets: book vs saldo tax values; receivables; provisions; gains/loss account): opening, closing, movement; saldo depreciation computed per asset group rates.
5. **Recompute taxable income** — book profit ± permanent differences ± change in temporary differences − losses carried forward (unlimited carry-forward); tax at 22%.
6. **Emit the dataset** (JSON matching the specification's structure for system submission) and run the checklist.

---

## Source → skattemelding field map

| From the books | → dataset field |
|---|---|
| Org.nr / income year | `entity.orgnr`, `incomeYear` |
| Revenue / costs by standard account | `naeringsspesifikasjon.resultatregnskap[]` |
| Assets / equity / liabilities | `naeringsspesifikasjon.balanse[]` |
| Saldo groups + rates | `temporaryDifferences.fixedAssets[]` |
| Fritaksmetoden income | `permanentDifferences.exemptIncome` |
| Non-deductibles | `permanentDifferences.nonDeductible` |
| Losses carried forward | `lossCarryForward` |
| — computed — | `taxableIncome`, `tax` |

---

## Worked example (end-to-end)

### Input — year figures (extract)

```
Eksempel Handel AS, org.nr 923 456 783, income year 2025.
Book profit before tax 2,000,000 NOK.
Machinery (saldo group d, 20%): book value 1,000,000 / tax opening saldo 800,000; no additions.
Fine (non-deductible) 50,000. Dividend from qualifying subsidiary (fritaksmetoden) 300,000
(3% inntektsføring applies). Loss carried forward 150,000.
```

### Output — skattemelding dataset

```json
{
  "entity": { "orgnr": "923456783", "name": "Eksempel Handel AS" },
  "incomeYear": 2025,
  "resultat": { "bookProfitBeforeTax": 2000000 },
  "permanentDifferences": {
    "nonDeductible": [{ "item": "fine", "amount": 50000 }],
    "exemptIncome": [{ "item": "fritaksmetoden dividend", "amount": 300000, "threePctClawback": 9000 }]
  },
  "temporaryDifferences": {
    "fixedAssets": [
      {
        "saldoGroup": "d",
        "rate": 0.20,
        "taxOpening": 800000,
        "additions": 0,
        "saldoDepreciation": 160000,
        "taxClosing": 640000,
        "bookClosing": 1000000,
        "differenceClosing": 360000,
        "differenceOpening": 200000,
        "movement": 160000
      }
    ],
    "totalMovement": 160000,
    "note": "book depreciation 0 in example; movement = increase in taxable temporary difference reduces taxable income when negative — here book-vs-tax depreciation gap of 160000 recomputed from saldo"
  },
  "lossCarryForward": { "opening": 150000, "used": 150000, "closing": 0 },
  "taxableIncomeWalk": {
    "bookProfit": 2000000,
    "plusNonDeductible": 50000,
    "minusExemptIncome": -300000,
    "plusThreePct": 9000,
    "plusMinusTemporaryMovement": -160000,
    "minusLossCarryForward": -150000,
    "taxableIncome": 1449000
  },
  "tax": { "rate": 0.22, "amount": 318780 }
}
```

*Normalisation notes:* org.nr digits-only; saldo depreciation **recomputed**: 800,000 × 20% = 160,000 → tax closing 640,000; fritaksmetoden dividend exits the base but **3%** (9,000) claws back; walk recomputed: 2,000,000 + 50,000 − 300,000 + 9,000 − 160,000 − 150,000 = **1,449,000**; tax = 1,449,000 × 22% = **318,780**.

---

## Dataset structure

```
Skattemelding (company)
├── Entity + income year
├── Næringsspesifikasjon
│   ├── Resultatregnskap (standard-account P&L)
│   └── Balanse (standard-account BS)
├── Permanent differences (non-deductible / exempt + 3%)
├── Temporary differences (per category: opening, movement, closing)
├── Loss carry-forward schedule
└── Taxable income walk → tax (22%)
```

---

## Code tables

### Saldo depreciation groups (selection)

| Group | Assets | Rate |
|---|---|---|
| `a` | Office equipment | 30% |
| `c` | Trucks, buses | 24% |
| `d` | Machinery, fixtures | 20% |
| `e` | Ships | 14% |
| `h` | Buildings | 4% |
| `i` | Office buildings | 2% |
| `j` | Technical installations | 10% |

### Fritaksmetoden essentials

| Item | Treatment |
|---|---|
| Dividends/gains on qualifying EEA shares | Exempt; **3%** of dividends taxable (inntektsføring) |
| Losses on qualifying shares | Non-deductible |

---

## Calculation rules

- **Taxable income** = book profit + non-deductibles − exempt income + 3% clawback ± temporary-difference movement − losses used. Recompute every leg.
- **Saldo depreciation** per group on (opening saldo + additions − disposals) × rate; negative saldo rules and the gain/loss account (gevinst- og tapskonto, 20%/year) where relevant.
- **Temporary differences** roll: opening + movement = closing per category; the schedule total drives the walk and the deferred-tax note in the accounts.
- Losses carry forward indefinitely; use before computing tax at 22%.

---

## Validation checklist

- [ ] Næringsspesifikasjon P&L/BS ties to the trial balance (and the SAF-T export)
- [ ] Saldo depreciation recomputed per group; closing saldos roll from opening
- [ ] Fritaksmetoden items isolated with the 3% clawback applied
- [ ] Temporary-difference schedule rolls (opening + movement = closing) and matches the walk
- [ ] Loss carry-forward continuity with the prior-year return
- [ ] Taxable income and 22% tax recomputed; deadline 31 May noted
- [ ] Submitted via an approved system / Altinn and the validation feedback cleared

*Last updated: 2026-09-27 — verify the current næringsspesifikasjon structure (Altinn3 API), saldo rates and the corporate rate at skatteetaten.no before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Annual Accounts Filing (Regnskapsregisteret)

**Type:** Skill  
**Region:** norway  
**Skill ID:** `9e4c8683-a2b7-4f91-baed-e981d05d7933`

Convert adopted Norwegian annual accounts into the Regnskapsregisteret filing dataset — register layouts, recomputed result chain and balance equality, adoption metadata — via Altinn

**Full skill instructions — Build the Annual Accounts Filing (Regnskapsregisteret):**

# Build the Annual Accounts Filing (Regnskapsregisteret)

## Skill: Convert Norwegian annual accounts into the Regnskapsregisteret filing dataset

**Region:** Norway
**Category:** Financial Statements — Årsregnskap til Regnskapsregisteret (Brønnøysundregistrene, via Altinn)
**Does:** Takes an AS's adopted annual accounts and produces the **Regnskapsregisteret filing dataset** — income statement and balance sheet mapped to the Regnskapsloven layout, the notes set for the company's size class, and the board/adoption metadata — ready for the Altinn submission (form-based or system-to-system).
**Standard:** Regnskapsloven layouts; Altinn årsregnskap submission (Regnskapsregisteret)

> The AI assembles and recomputes; submission is via Altinn with e-ID, after the general meeting adopts the accounts. Deadline: adopted within **6 months** of fiscal year end and filed **within one month of adoption** (practically: by **31 July**, with late fees accruing thereafter). Size class drives content: **små foretak** (small undertakings) file simplified notes and may omit the cash-flow statement; larger classes add the full set and annual report (årsberetning).

---

## When this applies

- Every Norwegian AS/ASA (and other accounting-obligated entities) files annual accounts with Regnskapsregisteret — the public register.
- Building the filing dataset from close outputs; checking a filing against the skattemelding and SAF-T figures.
- Not for the tax return (skattemelding skill) — same books, different recipient and layout.

---

## Conversion procedure

1. **Read the source.** Accept the adopted accounts (text extract or structured data): resultatregnskap, balanse, noter, and — where required — årsberetning and cash-flow statement. Identify org.nr, fiscal year, size class and adoption date.
2. **Determine the size class** — små / mellomstore / store per the Regnskapsloven thresholds (employees, assets, revenue); confirm which statements and notes are mandatory.
3. **Map the income statement** — the art-based (nature) or function-based layout to the register's line structure (driftsinntekter, driftskostnader, finansposter, skattekostnad, årsresultat).
4. **Map the balance sheet** — anleggsmidler/omløpsmidler; egenkapital split (innskutt/opptjent); avsetninger and gjeld (long/short).
5. **Recompute** — subtotals, balance equality, equity roll-forward (opening + result + transactions = closing) and the disposition of the year's result.
6. **Assemble the notes** — accounting principles, employees/payroll, tied-up equity, and the size-class-specific set.
7. **Attach metadata** — adoption (general-meeting) date, board signatures list, auditor's report reference (or the audit-exemption election for qualifying small companies).
8. **Emit the dataset** and run the checklist.

---

## Source → filing field map

| From the accounts | → filing field |
|---|---|
| Org.nr / fiscal year / size class | `entity.*`, `fiscalYear`, `sizeClass` |
| Driftsinntekter | `resultat.driftsinntekter` |
| Driftskostnader | `resultat.driftskostnader` |
| Driftsresultat | `resultat.driftsresultat` (recomputed) |
| Finansposter | `resultat.nettoFinans` |
| Skattekostnad | `resultat.skattekostnad` |
| Årsresultat | `resultat.aarsresultat` (recomputed) |
| Anleggs-/omløpsmidler | `balanse.eiendeler.*` |
| Egenkapital (innskutt/opptjent) | `balanse.egenkapital.*` |
| Gjeld (avsetninger/lang/kort) | `balanse.gjeld.*` |
| Adoption date / signatures / auditor | `metadata.*` |

---

## Worked example (end-to-end)

### Input — adopted accounts (extract)

```
Eksempel Handel AS, org.nr 923 456 783, FY 2025, små foretak (no audit duty).
Driftsinntekter 14,100,000; driftskostnader 12,000,000; netto finans -100,000;
skattekostnad 440,000. Balanse: anleggsmidler 3,200,000; omløpsmidler 5,700,000.
Egenkapital: innskutt 1,000,000; opptjent 3,060,000. Gjeld: langsiktig 2,000,000;
kortsiktig 2,840,000. Adopted by generalforsamling 2026-05-20; result carried to retained earnings.
Board: Nora Berg (chair), Jens Vik.
```

### Output — Regnskapsregisteret filing dataset

```json
{
  "entity": { "orgnr": "923456783", "name": "Eksempel Handel AS" },
  "fiscalYear": { "start": "2025-01-01", "end": "2025-12-31" },
  "sizeClass": "smaa_foretak",
  "resultat": {
    "driftsinntekter": 14100000,
    "driftskostnader": 12000000,
    "driftsresultat": 2100000,
    "nettoFinans": -100000,
    "resultatFoerSkatt": 2000000,
    "skattekostnad": 440000,
    "aarsresultat": 1560000
  },
  "balanse": {
    "eiendeler": { "anleggsmidler": 3200000, "omloepsmidler": 5700000, "sum": 8900000 },
    "egenkapital": { "innskutt": 1000000, "opptjent": 3060000, "sum": 4060000 },
    "gjeld": { "langsiktig": 2000000, "kortsiktig": 2840000, "sum": 4840000 }
  },
  "checks": { "balanceEquality": "8900000 = 4060000 + 4840000", "balances": true, "resultRecomputed": true },
  "disposition": { "aarsresultat": 1560000, "toRetainedEarnings": 1560000 },
  "metadata": {
    "adoptedByGeneralMeeting": "2026-05-20",
    "fileBy": "2026-06-20",
    "board": ["Nora Berg (styreleder)", "Jens Vik"],
    "audit": { "required": false, "election": "fravalg av revisjon (small-company exemption)" }
  },
  "notes": ["accounting principles (NRS for små foretak)", "employees and payroll costs", "tied-up equity"]
}
```

*Normalisation notes:* driftsresultat **recomputed** 14,100,000 − 12,000,000 = 2,100,000; årsresultat = 2,100,000 − 100,000 − 440,000 = **1,560,000**; balance equality 8,900,000 = 4,060,000 + 4,840,000 ✓; file-by = adoption 2026-05-20 + 1 month = **2026-06-20** (and never later than 31 July).

---

## Dataset structure

```
Årsregnskap filing
├── Entity + size class + fiscal year
├── Resultatregnskap (register layout, comparatives)
├── Balanse (eiendeler / egenkapital / gjeld, comparatives)
├── Noter (size-class set)
├── Disposition of the year's result
├── Årsberetning (medium/large classes)
└── Metadata (adoption date, board, auditor / audit exemption)
```

---

## Code tables

### Size classes (Regnskapsloven — verify current thresholds)

| Class | Typical thresholds (two of three, current values at skatteetaten/lovdata) |
|---|---|
| `små foretak` | ≤ 50 employees; asset and revenue ceilings per current law |
| `mellomstore` | above small, below large |
| `store foretak` | ASA, listed, or above the large thresholds |

### Filing calendar

| Event | Deadline |
|---|---|
| Adoption (generalforsamling) | ≤ 6 months after FYE |
| Filing to Regnskapsregisteret | ≤ 1 month after adoption (practically ≤ 31 July) |
| Late fees | Accrue from 1 August, escalating |

---

## Calculation rules

- **Balance equality**: sum eiendeler = egenkapital + gjeld (incl. avsetninger).
- **Result chain**: driftsinntekter − driftskostnader = driftsresultat; ± finans − skatt = årsresultat; recompute every subtotal.
- **Equity roll-forward**: opening egenkapital + årsresultat ± owner transactions = closing; disposition must match the opptjent movement.
- Comparative-year figures on every line; NOK whole-krone presentation.

---

## Validation checklist

- [ ] Size class determined and the mandatory statement/notes set matched
- [ ] Result chain and balance equality recomputed
- [ ] Equity roll-forward and result disposition consistent
- [ ] Figures tie to the skattemelding's næringsspesifikasjon and the SAF-T ledger
- [ ] Adoption date, board list and audit status (or exemption election) complete
- [ ] Filed via Altinn within one month of adoption (≤ 31 July); receipt archived

*Last updated: 2026-09-27 — verify the current Regnskapsloven size thresholds, note requirements and Altinn submission format at brreg.no before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
