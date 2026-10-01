# Agent: Switzerland End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Switzerland: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Switzerland  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `ffeeb22a-d3e3-5d20-84aa-d4ef90db917d`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Switzerland End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Switzerland Personal Tax-Optimization Plan (JSON); Build the Swiss VAT Return (MWST-Abrechnung); Build the Swiss VAT Annual Reconciliation; Build a Swiss QR-Bill Payment Part; Build the Swiss Payroll Declaration (swissdec ELM / Lohnausweis).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Switzerland Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** switzerland  
**Skill ID:** `6ed94f05-9a6c-4277-ba2c-79957df0cb7c`

Convert a Switzerland taxpayer's income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers with their statutory basis, estimated saving, eligibility and deadline.

**Full skill instructions — Build a Switzerland Personal Tax-Optimization Plan (JSON):**

# Build a Switzerland Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Swiss taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Switzerland
**Category:** Tax optimization / planning (Bundes-, Kantons- und Gemeindesteuern; Vorsorge)
**Does:** Takes a taxpayer's income, household, canton and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (DBG/StHG and cantonal law), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Switzerland taxes at **federal, cantonal and communal** levels, so the marginal rate and every cap depend on the **canton and commune of residence** — confirm them before quoting figures. Pillar 3a limits and rates change yearly; never invent a threshold. Stay lawful (no abusive *Steuerumgehung*).

---

## Input data required

| Input | Why it matters |
|---|---|
| Canton & commune of residence | Sets the cantonal/communal multiplier and the marginal rate |
| Marital status, dependants | Splitting/joint assessment and family reliefs |
| Income type (employment, self-employment, pension, capital, rental) & amount | Drives the bracket and levers |
| Pillar 3a contributions YTD; employee vs self-employed | The 3a deduction cap differs |
| Pillar 2 (BVG) buy-in capacity (*Einkauf*) | Large deductible buy-ins |
| Property ownership / *Eigenmietwert*, mortgage | Maintenance vs interest deductions |
| Foreign nationals without C permit | Quellensteuer / Nachträgliche ordentliche Veranlagung |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the canton — it changes the answer materially.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `pillar_3a` — tied private pension | DBG art. 33; BVG | Deduct contribution at marginal rate | Annual cap (employee vs self-employed without Pillar 2) |
| `pillar_2_buyin` — pension fund buy-in | BVG art. 79b; DBG art. 33 | Deduct the buy-in; tax-free growth | Up to the fund's *Einkaufspotenzial*; 3-yr lock before lump-sum |
| `property_maintenance` — property upkeep | DBG art. 32 | Deduct actual or flat-rate maintenance | Owner-occupier with Eigenmietwert |
| `mortgage_interest` — debt interest | DBG art. 33 | Deduct interest on private debt | Capped at investment income + CHF 50,000 |
| `staggered_3a_withdrawal` — phased payout | cantonal law | Lower the lump-sum tax on 3a/2 | Spread withdrawals across tax years |
| `donations` — charitable gifts | DBG art. 33a | Deduct gifts to recognised charities | % of net income cap |
| `childcare` — childcare costs | DBG art. 33 | Deduct documented external childcare | Federal and cantonal caps |
| `quellensteuer_correction` — NOV filing | StHG | Reclaim over-withheld Quellensteuer | Non-C-permit holders within the deadline |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse canton/commune, marital status, income type & amount, 3a/2 contributions, property, goals.
2. **Fix the location first** — the canton/commune multiplier sets the marginal rate that drives every saving.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — `saving = deductible_amount × marginal_rate`, capped.
5. **Rank** — by estimated saving × fit, then complexity.
6. **Emit the plan** — JSON per the worked example.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Canton | `taxpayer.canton` |
| Residency status | `taxpayer.residency_status` |
| Combined marginal rate (federal + cantonal + communal) | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_chf` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Deduction levers** (3a, buy-in, maintenance, donations, childcare): `saving = deductible × combined_marginal_rate` (federal + cantonal + communal), capped at the statutory limit.
- **Pillar 2 buy-in**: deductible in the year paid; spreading buy-ins across years multiplies the benefit and respects the 3-year lump-sum lock.
- **Staggered 3a/2 withdrawal**: lump-sum tax is progressive and levied separately; splitting across calendar years lowers the rate.
- Recompute from the taxpayer's figures and the canton's rates; sum into `summary.total_estimated_saving_chf`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Employed engineer in canton Zürich, married, one child, CHF 140,000 salary, has
a Pillar 2 pension fund and has not yet paid into Pillar 3a this year. Owns the
flat she lives in with a mortgage. Goal: cut this year's tax bill.
```

### Output — Switzerland tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "CH",
  "currency": "CHF",
  "taxpayer": {
    "canton": "ZH",
    "residency_status": "resident",
    "marginal_rate_pct": 30,
    "goal": "reduce_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "pillar_3a",
      "title": "Make the maximum Pillar 3a contribution",
      "legal_basis": "DBG art. 33; BVG",
      "estimated_saving_chf": 2150,
      "assumptions": "Full employee 3a cap deducted at a ~30% combined marginal rate",
      "eligibility": "eligible: employed with a Pillar 2 fund; no 3a paid yet this year",
      "action": "Pay into a Pillar 3a account before 31 December",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "pillar_2_buyin",
      "title": "Buy into the Pillar 2 pension fund",
      "legal_basis": "BVG art. 79b; DBG art. 33",
      "estimated_saving_chf": 3000,
      "assumptions": "Voluntary buy-in deducted at the marginal rate; respect the 3-year lock before any lump-sum",
      "eligibility": "conditional: confirm the fund's Einkaufspotenzial on the pension certificate",
      "action": "Request the buy-in capacity from the fund and pay before year end",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "property_maintenance",
      "title": "Claim property maintenance deductions",
      "legal_basis": "DBG art. 32",
      "estimated_saving_chf": 600,
      "assumptions": "Actual or flat-rate maintenance on the owner-occupied flat against the Eigenmietwert",
      "eligibility": "eligible: owner-occupier with imputed rental value",
      "action": "Collect invoices and elect actual vs flat-rate maintenance in the return",
      "deadline": "2027-03-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_chf": 5750,
    "regime_note": "Savings depend on the Zürich cantonal and communal multipliers; confirm the current 3a cap and the fund's buy-in capacity",
    "disclaimer": "Estimates only. Re-confirm all caps, rates and cantonal multipliers for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: canton normalised (`ZH`); CHF amounts are integers; the combined federal/cantonal/communal marginal rate drives each saving.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (canton, residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_chf,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_chf, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_chf`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Canton & commune fixed first; combined marginal rate used for every saving
- [ ] Pillar 3a cap matches the taxpayer's status (employee vs self-employed without Pillar 2)
- [ ] Pillar 2 buy-in checked against the fund's stated capacity; 3-year lump-sum lock noted
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_chf` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current DBG/StHG and cantonal rules, Pillar 3a/2 caps and the resident canton's multipliers before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Swiss VAT Return (MWST-Abrechnung)

**Type:** Skill  
**Region:** switzerland  
**Skill ID:** `abd7f12f-9077-446a-a1ce-4b1c9b56eeb2`

Convert a VAT ledger into the Swiss MWST-Abrechnung figure set for ESTV SuisseTax — Ziffer 200-900 mapping, effective vs Saldosteuersatz method, post-2024 rates (8.1/2.6/3.8%), Bezugsteuer and input-tax reconciliation

**Full skill instructions — Build the Swiss VAT Return (MWST-Abrechnung):**

# Build the Swiss VAT Return (MWST-Abrechnung)

## Skill: Convert a VAT ledger into the Swiss MWST-Abrechnung dataset for ESTV SuisseTax

**Region:** Switzerland (Schweiz / Suisse / Svizzera)
**Category:** VAT — Mehrwertsteuer-Abrechnung (TVA / IVA) via ESTV SuisseTax
**Does:** Takes a period VAT ledger (turnover and input tax by rate and method) and produces the **MWST-Abrechnung** figure set keyed to the official Ziffern (200–900) of the ESTV online return, ready to enter or upload in **ESTV SuisseTax**.
**Standard:** Eidgenössische Steuerverwaltung (ESTV) MWST online return; effective method (*effektive Methode*) or net-tax-rate method (*Saldosteuersatz / Pauschalsteuersatz*).

> Switzerland is **not** in the EU VAT system — there is no reverse-charge box in the EU sense, but **Bezugsteuer** (acquisition tax on services/imports from abroad) applies. Rates changed on **1 January 2024**: standard **8.1%**, reduced **2.6%**, special lodging **3.8%**. Amounts are in **CHF**. The return is filed **quarterly** (effective method) or **half-yearly** (Saldosteuersatz). Never copy a printed total — recompute every Ziffer from the ledger.

---

## When this applies

- A VAT-registered Swiss taxpayer files the periodic **MWST-Abrechnung** with the ESTV — quarterly under the effective method, semi-annually under the Saldosteuersatz method.
- Due **60 days after the end of the reporting period** (e.g. Q1 → 31 May); the *Abrechnungsperiode* and method are set at registration.
- Mandatory VAT registration applies above **CHF 100,000** worldwide turnover.
- Excluded: businesses below the threshold that have not opted in; pure exempt-without-credit activities (*ausgenommene Leistungen*, Art. 21 MWSTG).

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, counterparty, country, net amount, rate, VAT amount, method tag) or a trial-balance extract. OCR/`pdftotext` scanned ledgers first.
2. **Determine the method.** Effective method reports output tax minus input tax (Vorsteuer); Saldosteuersatz applies an ESTV-assigned flat rate to gross turnover with **no** input-tax deduction.
3. **Classify turnover.** Split total agreed/collected consideration (Ziffer 200) into taxable, zero-rated exports, exempt and non-consideration, then total deductions (Ziffer 289) to reach taxable turnover (Ziffer 299).
4. **Apply rates.** Compute output tax per rate (8.1% / 2.6% / 3.8%) into Ziffern 302/312/342.
5. **Add Bezugsteuer.** Acquisition tax on services bought from abroad → Ziffer 382.
6. **Deduct input tax** (effective only): input VAT on materials/services (400) and investments (405) → total Vorsteuer (479).
7. **Compute the amount due.** Total tax (399) − total Vorsteuer (479) = amount payable/credit (Ziffer 500/510).
8. **Validate.** Run the checklist; confirm turnover reconciles to the financial accounts (annual *Finalisierung* / reconciliation).

---

## Source → Ziffer map (effective method)

| From the source | → Ziffer | Meaning |
|---|---|---|
| Total consideration (agreed/collected) | 200 | Total turnover incl. exempt/export |
| Non-taxable / abroad services | 221 | Leistungen im Ausland |
| Zero-rated exports | 220 | Steuerbefreite Leistungen (Art. 23) |
| Exempt-without-credit | 230 | Ausgenommene Leistungen (Art. 21) |
| Price reductions (Skonti, Rabatte) | 235 | Entgeltsminderungen |
| Total deductions | 289 | Total der Abzüge (220–280) |
| Taxable turnover | 299 | 200 − 289 |
| Turnover × 8.1% | 302 | Output tax, standard rate |
| Turnover × 2.6% | 312 | Output tax, reduced rate |
| Turnover × 3.8% | 342 | Output tax, lodging rate |
| Acquisition tax (services from abroad) | 382 | Bezugsteuer |
| Total tax due | 399 | 302+312+342+382 |
| Input tax on goods/services | 400 | Vorsteuer Material/Dienstleistungen |
| Input tax on investments | 405 | Vorsteuer Investitionen |
| Subsequent input-tax deduction (Einlageentsteuerung) | 410 | Art. 32 MWSTG |
| Corrections / own use | 415/420 | Vorsteuerkorrekturen / -kürzungen |
| Total input tax | 479 | Total Vorsteuer |
| Amount payable | 500 | 399 − 479 (if positive) |
| Credit in your favour | 510 | 479 − 399 (if positive) |

Saldosteuersatz method skips Ziffern 400–479: report turnover in 200/299 and apply the assigned flat rate(s) in Ziffer 321/331.

---

## Code tables

### Rates (from 1 January 2024)

| Rate | % | Ziffer | Applies to |
|---|---|---|---|
| Normalsatz (standard) | 8.1 | 302 | Most goods and services |
| Reduzierter Satz (reduced) | 2.6 | 312 | Food, books, medicines, newspapers |
| Sondersatz (lodging) | 3.8 | 342 | Accommodation / hotel |
| Befreit (zero) | 0 | 220 | Exports (Art. 23) |

### Reporting period

| Method | Period | Example | Due |
|---|---|---|---|
| Effektiv | Quarter | Q1 2026 (Jan–Mar) | 2026-05-31 |
| Saldosteuersatz | Half-year | H1 2026 (Jan–Jun) | 2026-08-31 |

---

## Calculation rules

- **Output tax per rate** = net turnover × rate, in CHF (round to CHF 0.01). 8.1% × CHF 100,000 = CHF 8,100.
- **Ziffer 399 (total tax)** = 302 + 312 + 342 + 382 (Bezugsteuer).
- **Ziffer 479 (total Vorsteuer)** = 400 + 405 + 410 − corrections (415) − reductions (420).
- **Amount due (500)** = 399 − 479; a negative result is a credit (510).
- **Bezugsteuer**: self-assess tax on services acquired from non-Swiss suppliers; deductible as input tax in the same period if the activity is taxable.
- **Saldosteuersatz**: tax = gross turnover (incl. VAT) × assigned flat rate; no separate input-tax deduction.
- **Annual reconciliation** (*Umsatz- und Vorsteuerabstimmung*): turnover declared across all periods must tie to the annual accounts; corrections are reported in the final period or via a correction return.

---

## Worked example (end-to-end)

**Muster GmbH**, MWST-Nr **CHE-123.456.788 MWST**, effective method, Q1 2026:

| Item | Net CHF | VAT CHF |
|---|---|---|
| Domestic sales 8.1% (302) | 100,000 | 8,100 |
| Domestic sales 2.6% (312) | 20,000 | 520 |
| Exports 0% (220) | 30,000 | 0 |
| Input tax on goods/services (400) | — | 3,200 |
| Input tax on investments (405) | — | 1,000 |

Totals: 299 = 150,000 − 30,000 = **120,000** taxable; 399 = 8,100 + 520 = **8,620**; 479 = 3,200 + 1,000 = **4,200**; Ziffer 500 = 8,620 − 4,200 = **CHF 4,420 payable**.

```json
{
  "vatNumber": "CHE-123.456.788 MWST",
  "method": "effective",
  "period": { "year": 2026, "quarter": 1 },
  "currency": "CHF",
  "figures": {
    "200": 150000.00,
    "220": 30000.00,
    "289": 30000.00,
    "299": 120000.00,
    "302": 8100.00,
    "312": 520.00,
    "399": 8620.00,
    "400": 3200.00,
    "405": 1000.00,
    "479": 4200.00,
    "500": 4420.00
  }
}
```

Normalisations shown: output tax recomputed (8.1% × 100,000 = 8,100; 2.6% × 20,000 = 520); 289 = exports (220); 299 = 200 − 289; 399 = Σ output tax; 500 = 399 − 479. The MWST-Nr is the UID with the `MWST` suffix.

---

## Validation checklist

- [ ] All ledger lines classified to exactly one Ziffer; nothing invented (no guessed UID or amounts)
- [ ] Correct method applied (effective vs Saldosteuersatz) — the two are mutually exclusive per registration
- [ ] Rates are the **post-2024** rates (8.1 / 2.6 / 3.8); not the old 7.7 / 2.5 / 3.7
- [ ] Output tax recomputed per rate; Ziffer 399 = 302 + 312 + 342 + 382
- [ ] Bezugsteuer (382) assessed on services acquired from abroad
- [ ] Input tax (479) only under the effective method; corrections/own-use applied
- [ ] Amount due (500/510) = 399 − 479; sign correct
- [ ] Turnover reconciles to the financial accounts for the annual Finalisierung
- [ ] Filed within 60 days of period end via ESTV SuisseTax; figures validated before submission

---

*Last updated: 2026-09-27 — verify the current ESTV MWST rates, Ziffer definitions, the effective/Saldosteuersatz rules and SuisseTax submission requirements against the active ESTV specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Swiss VAT Annual Reconciliation

**Type:** Skill  
**Region:** switzerland  
**Skill ID:** `4e804a14-df6f-4d33-bf3a-588cb59dfabb`

Convert the year's VAT returns and accounts into the Swiss annual reconciliation (Umsatz- und Bezugsteuerabstimmung / Finalisierung) — turnover and input-tax differences and the net correction — for ESTV

**Full skill instructions — Build the Swiss VAT Annual Reconciliation:**

# Build the Swiss VAT Annual Reconciliation (Umsatzabstimmung / Finalisierung)

## Skill: Convert the year's VAT figures into the Swiss annual reconciliation dataset

**Region:** Switzerland
**Category:** VAT — Annual reconciliation (Umsatz- und Vorsteuerabstimmung / Finalisierung, ESTV)
**Does:** Takes the year's filed periodic VAT returns plus the annual accounts and produces the **VAT annual reconciliation** dataset — turnover reconciliation (Umsatzabstimmung), input-tax reconciliation (Vorsteuerabstimmung), and any correction to declare — ready to submit the **Finalisierung** to the **ESTV**.
**Standard:** ESTV annual VAT reconciliation / finalisation (MWSTG art. 72)

> The AI computes the reconciliation from your returns and accounts; it does **not** file. The annual reconciliation (Finalisierung) is due within **180 days** after the financial year-end; any difference must be corrected (a correction return). This is **distinct** from the periodic MWST-Abrechnung (see `indirect-tax-trade/skills/build-mwst-abrechnung.md`) — it reconciles the four quarters/two semesters to the audited accounts.

---

## When this applies

- A Swiss VAT-registered business performing the mandatory annual reconciliation of declared VAT to the annual accounts.
- Use it to tie declared turnover and input tax to the books and quantify any correction to finalise.
- Not for a periodic return — this reconciles the periods already filed.

---

## Conversion procedure

1. **Read the source.** Accept the year's filed VAT returns (per period) and the annual accounts / trial balance (CSV/JSON). Identify the VAT number (UID/MWST) and financial year.
2. **Turnover reconciliation** — compare total declared turnover (by rate) to the revenue per the accounts; identify differences (timing, non-taxable, corrections).
3. **Input-tax reconciliation** — compare declared input tax to the input tax per the accounts; identify differences.
4. **Quantify the correction** — net VAT to pay or recover from the reconciliation.
5. **Emit** the reconciliation dataset (declared vs accounts vs difference) and the finalisation correction.
6. **Validate** with the checklist.

---

## Source → reconciliation field map

| From the source | → Field |
|---|---|
| VAT number (UID/MWST) | `business.uid` |
| Financial year | `year` |
| Declared turnover by rate (from returns) | `turnover.declared` |
| Turnover per accounts | `turnover.perAccounts` |
| Declared input tax (from returns) | `inputTax.declared` |
| Input tax per accounts | `inputTax.perAccounts` |
| — computed — | `turnover.difference`, `inputTax.difference`, `correction` |

---

## Worked example (end-to-end)

### Input — returns + accounts

```
Declared turnover (8.1% standard) per 4 quarters: 4,000,000
Revenue per accounts (standard-rated): 4,050,000
Declared input tax: 180,000
Input tax per accounts: 182,000
```

### After computation (intermediate)

```json
{
  "business": { "uid": "CHE-123.456.788 MWST" },
  "year": 2025,
  "turnover": {
    "declared": 4000000.00,
    "perAccounts": 4050000.00,
    "difference": 50000.00,
    "vatOnDifference": 4050.00
  },
  "inputTax": {
    "declared": 180000.00,
    "perAccounts": 182000.00,
    "difference": 2000.00
  },
  "correction": { "additionalOutputTax": 4050.00, "additionalInputTax": 2000.00, "netPayable": 2050.00 }
}
```

### Output — finalisation reconciliation dataset

The intermediate is the reconciliation payload; the `correction.netPayable` is declared via a correction return in the ESTV portal as part of the Finalisierung.

*Normalisation notes:* turnover difference 50,000 × 8.1% = **4,050** additional output tax; input-tax difference **2,000**; net correction payable = 4,050 − 2,000 = **2,050**.

---

## Document structure

```
VAT annual reconciliation
├── business (uid)
├── year
├── turnover { declared, perAccounts, difference, vatOnDifference }
├── inputTax { declared, perAccounts, difference }
└── correction { additionalOutputTax, additionalInputTax, netPayable }
```

---

## Code tables

### Swiss VAT rates (confirm for the year)

| Rate | Use |
|---|---|
| 8.1% | Standard rate |
| 2.6% | Reduced rate |
| 3.8% | Special rate (accommodation) |

---

## Calculation rules

- **Turnover difference** = turnover per accounts − declared turnover; VAT on the difference at the applicable rate.
- **Input-tax difference** = input tax per accounts − declared input tax.
- **Net correction** = additional output tax − additional input tax (positive = pay; negative = recover).
- Recompute every figure; reconcile by rate. Differences must be explained (timing vs error).

---

## Validation checklist

- [ ] VAT number and financial year present
- [ ] Declared turnover (by rate) reconciled to revenue per accounts
- [ ] Declared input tax reconciled to input tax per accounts
- [ ] VAT on turnover difference computed at the correct rate
- [ ] Net correction recomputed and explained
- [ ] Finalisation correction filed within 180 days of year-end via ESTV

*Last updated: 2026-09-27 — verify the Swiss VAT rates, the finalisation deadline and reconciliation rules (MWSTG art. 72) against estv.admin.ch before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Swiss QR-Bill Payment Part

**Type:** Skill  
**Region:** switzerland  
**Skill ID:** `0a8fb4c5-43d4-4689-afb3-3ab74aecc223`

Convert invoice data into the Swiss QR Code data record — QR-IBAN/QRR pairing, a recomputed recursive mod-10 reference check digit and the exact line-order payload

**Full skill instructions — Build a Swiss QR-Bill Payment Part:**

# Build a Swiss QR-Bill Payment Part

## Skill: Convert invoice data into a Swiss QR-bill data record

**Region:** Switzerland
**Category:** Payments — QR-bill (QR-Rechnung, Swiss Payment Standards)
**Does:** Takes an invoice's payment details (creditor, QR-IBAN or IBAN, amount, debtor, reference) and produces the **Swiss QR Code data record** — the exact 30+ line payload the QR symbol encodes — plus the computed **QR reference with check digit** and the payment-part field layout, ready for any QR generator/print pipeline.
**Standard:** Swiss Payment Standards — Implementation Guidelines QR-bill (SIX); ISO 20022-aligned

> The AI builds and validates the data record; rendering the Swiss-cross QR symbol and the A6 payment part layout is your print step. Hard rules: a **QR-IBAN** (IID 30000–31999) **requires** a QR reference (QRR — 26 digits + recursive mod-10 check digit); a normal IBAN uses a Creditor Reference (SCOR, ISO 11649) or no reference (NON). Every QR-bill in Switzerland/Liechtenstein uses this one standard — banks reject malformed records, so the checklist is the gate.

---

## When this applies

- Every CHF/EUR invoice with a Swiss payment part — B2B and B2C, from a one-line freelancer bill to ERP batch runs.
- Rebuilding/validating the payload of a received QR-bill before paying it.
- Pairs with the MWST skills (the referenced invoices feed the VAT return) and pain.001 (paying received QR-bills).

---

## Conversion procedure

1. **Read the source.** Accept invoice data as text/JSON/CSV: creditor name + address + (QR-)IBAN, amount + currency, debtor, and the reference basis (customer/invoice number). Ask for the IBAN type if unclear.
2. **Pick the reference type** — QR-IBAN → `QRR` (build the 26+1-digit reference); plain IBAN → `SCOR` (RF-reference with ISO 11649 check) or `NON`.
3. **Compute the QR reference** — left-pad the numeric basis to 26 digits, append the **recursive mod-10** check digit.
4. **Normalize parties** — structured address type `S` (name / street / number / postal code / town / country), field lengths per the guideline, permitted character set (Latin subset).
5. **Assemble the data record** — fixed line order: header (`SPC`, version `0200`, coding `1`), creditor account + address, empty ultimate-creditor block, amount + currency, debtor address, reference block, additional information, trailer `EPD` (+ optional billing information `//S1/...`).
6. **Emit** the record and the payment-part field summary; run the checklist.

---

## Source → QR data record field map

| From the invoice | → data-record line |
|---|---|
| — fixed — | `SPC` / `0200` / `1` (header) |
| QR-IBAN or IBAN | line 4 (account) |
| Creditor name/address | lines 5–11 (type `S`, structured) |
| Ultimate creditor | lines 12–18 (empty — reserved) |
| Amount / currency | `Amount`, `Ccy` (CHF/EUR) |
| Debtor name/address | debtor block (type `S`) |
| Reference type + reference | `QRR`/`SCOR`/`NON` + reference line |
| Unstructured message | additional information |
| — fixed — | `EPD` trailer |
| Swico billing info (optional) | `//S1/10/...` line |

---

## Worked example (end-to-end)

### Input — invoice data (pasted)

```
Muster Treuhand AG, Bahnhofstrasse 7, 8001 Zürich, QR-IBAN CH44 3199 9123 0008 8901 2.
Invoice 2026-0455 to Beispiel Gastro GmbH, Seestrasse 12, 8802 Kilchberg.
Amount CHF 3,949.75. Reference basis: customer 10502, invoice 20260455.
```

### After extraction + normalization (intermediate)

```json
{
  "account": { "iban": "CH4431999123000889012", "type": "QR-IBAN", "iid": "31999", "referenceTypeRequired": "QRR" },
  "creditor": { "name": "Muster Treuhand AG", "street": "Bahnhofstrasse", "number": "7", "zip": "8001", "town": "Zürich", "country": "CH" },
  "debtor": { "name": "Beispiel Gastro GmbH", "street": "Seestrasse", "number": "12", "zip": "8802", "town": "Kilchberg", "country": "CH" },
  "amount": 3949.75,
  "currency": "CHF",
  "reference": { "type": "QRR", "basis": "10502-20260455", "padded26": "00000000000001050220260455", "checkDigit": 0, "value": "000000000000010502202604550" },
  "additionalInfo": "Rechnung 2026-0455"
}
```

### Output — Swiss QR Code data record

```
SPC
0200
1
CH4431999123000889012
S
Muster Treuhand AG
Bahnhofstrasse
7
8001
Zürich
CH







3949.75
CHF
S
Beispiel Gastro GmbH
Seestrasse
12
8802
Kilchberg
CH
QRR
000000000000010502202604550
Rechnung 2026-0455
EPD
```

*Normalisation notes:* IBAN despaced; IID `31999` ∈ 30000–31999 → QR-IBAN → reference type **QRR mandatory**; the 26-digit base `00000000000001050220260455` gets recursive **mod-10 check digit 0** (verify by recomputation — the payment fails on a wrong digit); amount uses a dot decimal, no thousands separator; the seven empty lines are the reserved ultimate-creditor block.

---

## Data-record structure

```
Header        SPC / 0200 / 1
CdtrInf       (QR-)IBAN + creditor structured address (S)
UltmtCdtr     7 empty lines (reserved)
CcyAmt        Amount + Ccy
UltmtDbtr     debtor structured address (S)
RmtInf        reference type (QRR/SCOR/NON) + reference
              additional information (unstructured, ≤140)
Trailer       EPD
Billing info  optional //S1/… (Swico syntax)
```

---

## Code tables

### Reference types

| Type | With | Format |
|---|---|---|
| `QRR` | QR-IBAN only | 26 digits + 1 recursive-mod-10 check digit |
| `SCOR` | IBAN | `RF` + 2 check digits + ≤21 alphanumeric (ISO 11649) |
| `NON` | IBAN | no reference |

### Recursive mod-10 carry table

| Carry + digit → new carry | via table `[0,9,4,6,8,2,7,1,3,5]` |
|---|---|
| check digit | `(10 − final carry) mod 10` |

---

## Calculation rules

- **QR reference check digit**: start carry 0; for each of the 26 digits, carry = table[(carry + digit) mod 10]; check digit = (10 − carry) mod 10.
- **Amount**: 0.01–999,999,999.99, dot decimal, 2 decimals, or empty for open-amount bills (notification use).
- **Field lengths**: name ≤70, street ≤70, number ≤16, zip ≤16, town ≤35; unsupported characters must be transliterated, not dropped.
- QR-IBAN ⇔ QRR and IBAN ⇔ SCOR/NON pairings are absolute.

---

## Validation checklist

- [ ] IBAN valid (ISO 13616 mod-97) and correctly classified as QR-IBAN vs IBAN
- [ ] Reference type legal for the account type; QRR/SCOR check digits recomputed
- [ ] Data record line order and the 7 reserved empty lines exact
- [ ] Addresses structured (type S), lengths and character set respected
- [ ] Amount format valid; currency CHF or EUR
- [ ] Rendered payment part follows the layout spec (Swiss cross, fonts, A6) before printing

*Last updated: 2026-09-27 — verify the current SIX Implementation Guidelines QR-bill version (data record version, Swico billing-info syntax) at six-group.com before generating at scale.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Swiss Payroll Declaration (swissdec ELM / Lohnausweis)

**Type:** Skill  
**Region:** switzerland  
**Skill ID:** `99b57c89-da2e-4e51-8f8e-5c84c5695b03`

Convert a payroll register into the Swiss swissdec ELM salary declaration and per-employee Lohnausweis — AHV/IV/EO and ALV bases, BVG, Quellensteuer by cantonal tariff, and cross-recipient reconciliation

**Full skill instructions — Build the Swiss Payroll Declaration (swissdec ELM / Lohnausweis):**

# Build the Swiss Payroll Declaration (swissdec ELM / Lohnausweis)

## Skill: Convert payroll data into a Swiss swissdec ELM salary declaration and Lohnausweis

**Region:** Switzerland (Schweiz / Suisse / Svizzera)
**Category:** Payroll — Lohnstandard-CH (ELM) salary declaration + Lohnausweis (salary certificate, Form 11)
**Does:** Takes a period's payroll register and produces the **swissdec ELM** (*Einheitliches Lohnmeldeverfahren*) salary-declaration dataset and each employee's **Lohnausweis** — gross pay, AHV/IV/EO and ALV social-security bases and deductions, BVG (pension), source tax (Quellensteuer) for the relevant recipients, and the certified totals distributed to AHV, the tax authorities, SUVA/accident insurer and the BVG fund.
**Standard:** swissdec Lohnstandard-CH (ELM) uniform salary-declaration process; Lohnausweis per the Federal Tax Administration (ESTV) Form 11 layout.

> swissdec ELM sends **one** certified salary declaration that fans out to AHV compensation offices, cantonal tax authorities, accident insurers and pension funds — figures must reconcile across all recipients. Social-security rates change yearly (AHV/IV/EO and ALV are split employer/employee); the **ALV ceiling** caps the contribution. **Quellensteuer** applies to non-C-permit employees at cantonal tariff codes. Amounts are in **CHF**.

---

## When this applies

- A Swiss employer files the **annual** salary declaration (and monthly Quellensteuer settlements) through a swissdec-certified payroll system via ELM.
- The **Lohnausweis** is issued to every employee for the tax year and to the cantonal authority.
- Quellensteuer is withheld monthly for employees without a C permit (and certain cross-border workers) and settled with the canton.
- Excluded: the AHV-exempt (below the minor income threshold per employer) and recipients outside the mandatory schemes; pure expense reimbursements are not salary.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee, AHV-Nr (756.x social-security number), gross pay, allowances, BVG, permit type, canton). OCR scanned registers first.
2. **Compute the AHV/IV/EO base** = AHV-liable gross; apply the combined employee rate (verify current %).
3. **Compute the ALV base** = AHV base capped at the ALV ceiling; apply the ALV employee rate; handle the solidarity tier if present.
4. **Add BVG (pension)** employee/employer split per the fund's certificate.
5. **Apply Quellensteuer** for in-scope employees using the canton's tariff code (A0, B0, …) on the source-tax base.
6. **Build the Lohnausweis** per employee (boxes 1–15: gross salary, contributions, benefits in kind, expenses).
7. **Assemble the ELM declaration** with per-employee records and the institution totals.
8. **Validate.** Run the checklist; confirm cross-recipient reconciliation.

---

## Source → declaration field map

| From the source | → Field | Meaning |
|---|---|---|
| Employee AHV-Nr | `EmployeeSV-AS-Number` | 756.xxxx.xxxx.xx |
| Gross salary | Lohnausweis box 1 | Bruttolohn |
| AHV/IV/EO + ALV + NBUV deductions | Lohnausweis box 9 | AHV/IV/EO/ALV/NBUV-Beiträge |
| BVG (occupational pension) | Lohnausweis box 10 | Berufliche Vorsorge |
| Benefits in kind / car | boxes 2–7 | Gehaltsnebenleistungen |
| Net salary | box 11 | Nettolohn |
| Source tax withheld | box 12 | Quellensteuer |
| Effective expenses | box 13 | Spesen |
| AHV gross (declaration) | ELM AHV record | Compensation-office base |
| ALV gross (capped) | ELM ALV record | Unemployment-insurance base |
| Quellensteuer base + tariff | ELM tax record | Cantonal source-tax settlement |

---

## Code tables

### Social-security components (verify current rates/ceilings)

| Scheme | Base | Split |
|---|---|---|
| AHV/IV/EO | AHV-liable gross (no ceiling) | Employer = employee |
| ALV | AHV base up to the ALV ceiling | Employer = employee |
| BVG | Coordinated salary per the fund | Age-banded |
| UVG (accident) | Up to the UVG ceiling | NBU employee / BU employer |

### Quellensteuer tariff codes (examples)

| Code | Situation |
|---|---|
| A0 | Single, no children |
| B0 | Married, single earner |
| C0 | Married, dual earner |
| H0 | Single parent |

---

## Calculation rules

- **AHV/IV/EO deduction** = AHV gross × employee rate (verify current %); no upper ceiling.
- **ALV deduction** = min(AHV gross, ALV ceiling) × ALV employee rate; apply the solidarity rate above the ceiling if in force.
- **Quellensteuer** = source-tax base × the cantonal tariff rate for the employee's code; settled monthly with the canton.
- **Net salary** (Lohnausweis box 11, Nettolohn) = gross (box 8) − AHV/IV/EO/ALV/NBUV (box 9) − BVG (box 10); Quellensteuer (box 12) and reimbursed expenses (box 13) are shown separately and do not enter box 11 (expenses are not salary).
- **Reconciliation**: the sum of per-employee bases must equal each institution's declared total (AHV, ALV, BVG, accident); never copy a printed total.

---

## Worked example (end-to-end)

**Muster GmbH**, one employee, **Anna Beispiel**, AHV-Nr **756.1234.5678.97**, canton Zürich, B permit (Quellensteuer), monthly gross **CHF 8,000**:

| Item | Amount CHF |
|---|---|
| Gross salary (box 1) | 8,000.00 |
| AHV/IV/EO + ALV (box 9, illustrative ~6.4%) | 512.00 |
| BVG (box 10) | 400.00 |
| Quellensteuer (box 12, tariff B0, illustrative) | 600.00 |
| Net salary (box 11 before tax) | 7,088.00 |

```json
{
  "employer": { "ahvAccount": "...", "uid": "CHE-123.456.788" },
  "period": { "year": 2026, "month": 3 },
  "currency": "CHF",
  "employee": {
    "ahvNumber": "756.1234.5678.97",
    "name": "Anna Beispiel",
    "canton": "ZH",
    "permit": "B",
    "lohnausweis": {
      "box1_gross": 8000.00,
      "box9_social": 512.00,
      "box10_bvg": 400.00,
      "box11_net": 7088.00,
      "box12_quellensteuer": 600.00
    },
    "elm": {
      "ahvBase": 8000.00,
      "alvBase": 8000.00,
      "quellensteuerTariff": "B0",
      "quellensteuerBase": 8000.00
    }
  }
}
```

Normalisations shown: social-security deductions recomputed on the AHV/ALV bases; ALV base capped at the ceiling; Quellensteuer applied via the cantonal tariff; net (box 11) = 8,000.00 − 512.00 − 400.00 = 7,088.00, with source tax shown separately in box 12. Rates shown are illustrative — confirm the current year.

---

## Validation checklist

- [ ] Every employee carries a valid AHV-Nr (756.xxxx.xxxx.xx); nothing invented
- [ ] AHV/IV/EO computed on full AHV gross; ALV capped at the current ceiling
- [ ] Current-year social-security rates used (employer/employee split correct)
- [ ] BVG taken from the fund certificate; UVG/accident handled
- [ ] Quellensteuer applied only to in-scope employees with the correct cantonal tariff code
- [ ] Lohnausweis boxes 1–15 populated; net (box 11) = gross (box 8) − contributions (box 9) − BVG (box 10); Quellensteuer (box 12) and expenses (box 13) shown separately, not in box 11
- [ ] Per-employee bases reconcile to the AHV / ALV / BVG / accident institution totals in the ELM declaration
- [ ] Declaration transmitted via a swissdec-certified system (ELM); Lohnausweis issued for the tax year

---

*Last updated: 2026-09-27 — verify the current swissdec Lohnstandard-CH (ELM) guidelines, AHV/IV/EO and ALV rates and ceilings, Quellensteuer tariffs and the Lohnausweis Form 11 layout against the active swissdec / ESTV specification before use.*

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
