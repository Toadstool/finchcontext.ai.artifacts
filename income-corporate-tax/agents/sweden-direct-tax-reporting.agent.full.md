# Agent: Sweden Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Sweden: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Sweden  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `27b853dd-0075-5342-92c2-d3f041870d86`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Sweden Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the INK2 Corporate Tax Return (SRU Files); Build a Sweden Personal Tax-Optimization Plan (JSON); Build the Digital Annual Report (Bolagsverket iXBRL).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the INK2 Corporate Tax Return (SRU Files)

**Type:** Skill  
**Region:** sweden  
**Skill ID:** `2ffb1090-5f09-45a6-b06a-f42c33963fcc`

Convert a Swedish AB's books into INK2 SRU files — INFO.SRU plus BLANKETTER.SRU with INK2R/INK2S field codes and a recomputed book-to-taxable-income walk — for Skatteverket file transfer

**Full skill instructions — Build the INK2 Corporate Tax Return (SRU Files):**

# Build the INK2 Corporate Tax Return (SRU Files)

## Skill: Convert a Swedish company's books into INK2 SRU files for Skatteverket

**Region:** Sweden
**Category:** Corporate Tax — Inkomstdeklaration 2 (INK2), SRU file transfer
**Does:** Takes an aktiebolag's trial balance / annual accounts and produces the **INK2 return as SRU files** — the `INFO.SRU` envelope plus `BLANKETTER.SRU` carrying the INK2R (räkenskapsschema), INK2S (skattemässiga justeringar) and main-form field codes — ready for upload via Skatteverket's filöverföring.
**Standard:** Skatteverket SRU format (INFO.SRU / BLANKETTER.SRU), current-year INK2 field-code list (SRU-koder)

> The AI builds the files; upload requires Swedish e-identification on skatteverket.se. SRU **field codes change every income year** — verify the year's SRU-kod list before filing. The INK2R must equal the adopted annual accounts, and INK2S walks book profit to taxable profit (non-deductible items, tax allocation reserves); the corporate tax then applies at the current rate (20.6%). Deadlines follow the fiscal year-end cycle (calendar-year companies: paper 1 July, e-filing later per Skatteverket's schedule).

---

## When this applies

- Every Swedish limited company (AB) and other INK2 filers — annual, per fiscal year.
- Producing SRU files from accounting exports instead of keying the return into commercial software.
- Not for the VAT return (momsdeklaration skill), employer AGI, or the K10 owner form (INK1 appendix).

---

## Conversion procedure

1. **Read the source.** Accept a trial balance (BAS chart), the adopted annual accounts, or a JSON extract. Identify org.nr, fiscal year, and the filer/contact for `INFO.SRU`.
2. **Map the balance sheet and P&L to INK2R** — each INK2R line has an SRU code (e.g. assets, equity, net turnover, personnel costs); aggregate BAS accounts to those lines.
3. **Build INK2S** — start from book profit (code for årets resultat), add back non-deductible items (representation over limits, fines, non-deductible pension premiums), deduct non-taxable items (dividends from business-related shares), apply tax allocation reserve (periodiseringsfond) changes and the standard interest add-back on reserves.
4. **Compute taxable income and tax** — taxable profit × 20.6%; carry the figure to the main-form code.
5. **Emit the SRU files** — `INFO.SRU` (sender org.nr, contact, file list) and `BLANKETTER.SRU` (`#BLANKETT INK2R-…`, `#IDENTITET`, `#UPPGIFT <code> <value>` rows, `#BLANKETTSLUT`, `#FIL_SLUT`).
6. **Validate** with the checklist (Skatteverket's file-transfer test service accepts trial uploads).

---

## Source → INK2/SRU field map

| From the books | → SRU target |
|---|---|
| Org.nr (+ file creation date and time) | `#IDENTITET <orgnr> <date> <time>` |
| Fiscal year | blankett identifier `#BLANKETT INK2R-<year>P4` / `INK2S-<year>P4` |
| Net turnover (BAS 30xx–37xx) | INK2R income-statement code (e.g. `7410`-series SRU code) |
| Personnel costs (BAS 70xx–76xx) | INK2R cost code |
| Total assets / equity | INK2R balance codes |
| Book profit (8999) | INK2S starting code |
| Non-deductible expenses | INK2S add-back codes |
| Periodiseringsfond change | INK2S reserve codes |
| Taxable income | INK2S/main-form result code |
| Filer + contact | `INFO.SRU` |

*(Codes are year-specific — resolve every line against the current SRU-kod list; the example uses illustrative codes.)*

---

## Worked example (end-to-end)

### Input — year figures (extract)

```
Exempel Handel AB, org.nr 556123-4567, fiscal year 2025-01-01..2025-12-31.
Net turnover 12,400,000 SEK; operating costs 10,900,000; net financial items -100,000;
book profit (årets resultat före skatt) 1,400,000.
Non-deductible representation 40,000; non-taxable capital gain on business shares 200,000.
New periodiseringsfond allocation: 300,000 (25% of pre-reserve taxable profit cap respected).
```

### After extraction + normalization (intermediate)

```json
{
  "orgnr": "5561234567",
  "period": "2025P4",
  "fiscalYear": { "start": "2025-01-01", "end": "2025-12-31" },
  "ink2r": { "netTurnover": 12400000, "operatingCosts": 10900000, "netFinancial": -100000, "bookProfitBeforeTax": 1400000 },
  "ink2s": {
    "bookProfit": 1400000,
    "addBacks": [{ "item": "non-deductible representation", "amount": 40000 }],
    "deductions": [{ "item": "non-taxable gain, business-related shares", "amount": 200000 }],
    "periodiseringsfond": { "allocation": 300000 },
    "taxableIncome": 940000
  },
  "tax": { "rate": 0.206, "amount": 193640 }
}
```

### Output — SRU files (illustrative field codes)

```
INFO.SRU
#DATABESKRIVNING_START
#PRODUKT SRU
#FILNAMN BLANKETTER.SRU
#DATABESKRIVNING_SLUT
#MEDIELEV_START
#ORGNR 5561234567
#NAMN Exempel Handel AB
#POSTNR 11122
#POSTORT STOCKHOLM
#MEDIELEV_SLUT

BLANKETTER.SRU
#BLANKETT INK2R-2025P4
#IDENTITET 5561234567 20260415 120000
#UPPGIFT 7410 12400000
#UPPGIFT 7511 10900000
#UPPGIFT 7650 1400000
#BLANKETTSLUT
#BLANKETT INK2S-2025P4
#IDENTITET 5561234567 20260415 120000
#UPPGIFT 7650 1400000
#UPPGIFT 7653 40000
#UPPGIFT 7751 200000
#UPPGIFT 7810 300000
#UPPGIFT 7770 940000
#BLANKETTSLUT
#FIL_SLUT
```

*Normalisation notes:* org.nr unhyphenated in SRU records; taxable income **recomputed**: 1,400,000 + 40,000 − 200,000 − 300,000 = **940,000**; tax = 940,000 × 20.6% = **193,640** (rounded per Skatteverket rules); the `#UPPGIFT` codes shown are placeholders for the year's SRU-kod list — resolve each before filing.

---

## File structure

```
INFO.SRU        (sender identity + file manifest)
BLANKETTER.SRU
├── #BLANKETT INK2R-<year>P4   räkenskapsschema (BS/P&L per SRU codes)
│   ├── #IDENTITET orgnr date time
│   └── #UPPGIFT <sru-code> <value> …
├── #BLANKETT INK2S-<year>P4   tax adjustments → taxable income
└── #FIL_SLUT
```

---

## Code tables

### Common INK2S adjustment directions

| Item | Direction |
|---|---|
| Non-deductible representation, fines, penalties | + add back |
| Non-taxable dividends/gains on business-related shares (näringsbetingade andelar) | − deduct |
| Periodiseringsfond allocation (max 25% of profit) | − deduct |
| Periodiseringsfond reversal (year 6 at latest) | + add back |
| Standard interest on reserves (schablonintäkt) | + add back |

---

## Calculation rules

- **Taxable income** = book profit + add-backs − deductions − net reserve allocation; recompute, never copy the accountant's memo figure.
- **Periodiseringsfond** ≤ 25% of the pre-allocation taxable profit; reserves reverse within 6 years; the annual schablonintäkt on outstanding reserves is computed at the government borrowing rate.
- **Tax** = taxable income × 20.6% (current rate — verify).
- INK2R must equal the **adopted** annual accounts (the same figures filed to Bolagsverket).

---

## Validation checklist

- [ ] Every `#UPPGIFT` code resolved against the current year's SRU-kod list
- [ ] INK2R ties to the adopted annual accounts line for line
- [ ] INK2S walk recomputed (book profit → taxable income), reserve cap respected
- [ ] Tax at the current rate; öre-rounding per Skatteverket practice
- [ ] `INFO.SRU` sender identity and file manifest consistent with `BLANKETTER.SRU`
- [ ] Test upload accepted by Skatteverket's filöverföring test service before live filing

*Last updated: 2026-09-27 — SRU codes, the INK2 form set and the corporate rate are year-specific; verify against skatteverket.se (SRU-koder and filöverföring specifications) before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Sweden Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** sweden  
**Skill ID:** `8fc224ee-63d7-4800-a8b2-0d77fb5bad63`

Convert a Swedish taxpayer's income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers with their statutory basis, estimated saving, eligibility and deadline.

**Full skill instructions — Build a Sweden Personal Tax-Optimization Plan (JSON):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Digital Annual Report (Bolagsverket iXBRL)

**Type:** Skill  
**Region:** sweden  
**Skill ID:** `19049030-cb37-45c1-898f-64abf793b1a3`

Convert adopted Swedish annual accounts into the Bolagsverket digital årsredovisning — K2/K3 taxonomy iXBRL tagging, recomputed balance equality and the fastställelseintyg

**Full skill instructions — Build the Digital Annual Report (Bolagsverket iXBRL):**

# Build the Digital Annual Report (Bolagsverket iXBRL)

## Skill: Convert Swedish annual accounts into a Bolagsverket digital årsredovisning

**Region:** Sweden
**Category:** Financial Statements — Digital Annual Report (Bolagsverket, K2/K3 taxonomy iXBRL)
**Does:** Takes an aktiebolag's adopted annual accounts (förvaltningsberättelse, income statement, balance sheet, notes) and produces the **digital årsredovisning** — an iXBRL/XHTML document tagged with the Swedish **K2 or K3 taxonomy** plus the fastställelseintyg (adoption certificate) — ready for submission through Bolagsverket's digital filing service (API or portal).
**Standard:** Bolagsverket digital inlämning av årsredovisning; Taxonomier från Taxonomisamverkan (K2 / K3 regelverk)

> The AI tags and assembles; submission uses Bolagsverket's e-service with e-identification, and the **fastställelseintyg** must be signed by a board member/CEO certifying the AGM adopted the accounts. Filing is due within **7 months of fiscal year end** (one month after the AGM at the latest); late filing draws automatic fees and, eventually, forced liquidation risk. Pick the right taxonomy: **K2** (smaller companies' simplified rules) vs **K3** (main rules) — the tag sets differ.

---

## When this applies

- Every Swedish AB files an årsredovisning with Bolagsverket; digital filing is the standard channel.
- Converting accounts prepared in a ledger/close tool into the tagged filing package.
- Pairs with the INK2 skill (same adopted figures feed INK2R) and the AGI/moms skills in the annual close.

---

## Conversion procedure

1. **Read the source.** Accept the adopted annual accounts (PDF text extract or structured data): förvaltningsberättelse (management report incl. changes in equity and result-disposition proposal), resultaträkning, balansräkning, and notes (incl. average employees). Identify org.nr, fiscal year, regelverk (K2/K3), and the certifier for the fastställelseintyg.
2. **Choose the taxonomy** — K2 or K3, current version; confirm the company qualifies for K2 (small-company thresholds) if K2 was used.
3. **Tag the primary statements** — every P&L and balance line to its taxonomy element with the right sign convention, period (duration vs instant) and comparative-year values.
4. **Tag the management report and notes** — text blocks plus the structured items (average employees, equity movements, result disposition).
5. **Recompute the arithmetic** — P&L subtotals, balance-sheet equality (assets = equity + untaxed reserves + provisions + liabilities), equity roll-forward (opening + result + transactions = closing) and that the result-disposition proposal matches free equity.
6. **Attach the fastställelseintyg** — adoption date, AGM date, certifier identity, and the standard certification text with the original-signature statement.
7. **Emit the iXBRL/XHTML package** and run the checklist (Bolagsverket's test service validates before live submission).

---

## Source → filing field map

| From the accounts | → tagged element |
|---|---|
| Org.nr, company name, fiscal year | document/entity context (`se-cd-base` identity elements) |
| Net turnover | `Nettoomsattning` |
| Operating profit | `Rorelseresultat` |
| Profit after financial items | `ResultatEfterFinansiellaPoster` |
| Year's result | `AretsResultat` |
| Total assets | `Tillgangar` |
| Equity | `EgetKapital` |
| Untaxed reserves | `ObeskattadeReserver` |
| Liabilities | `Skulder` |
| Average employees (note) | `MedelantaletAnstallda` |
| Result disposition | disposition elements + free-equity tie |
| Adoption certificate | fastställelseintyg block (AGM date, certifier) |

*(Element names abbreviated; resolve against the current K2/K3 taxonomy version.)*

---

## Worked example (end-to-end)

### Input — adopted accounts (extract)

```
Exempel Handel AB, org.nr 556123-4567, FY 2025 (K2).
Nettoomsättning 12,400,000 (FY2024: 11,050,000). Rörelseresultat 1,500,000.
Resultat efter finansiella poster 1,400,000. Årets resultat 1,106,360.
Balansräkning: tillgångar 8,900,000; eget kapital 3,806,360;
obeskattade reserver 300,000; skulder 4,793,640.
Medelantal anställda: 9. AGM 2026-04-10 adopted the accounts; certifier: CEO Kim Ek.
Disposition: balanseras i ny räkning.
```

### After extraction + normalization (intermediate)

```json
{
  "orgnr": "5561234567",
  "regelverk": "K2",
  "fiscalYear": { "start": "2025-01-01", "end": "2025-12-31" },
  "incomeStatement": { "netTurnover": 12400000, "operatingProfit": 1500000, "profitAfterFinancialItems": 1400000, "yearResult": 1106360 },
  "balanceSheet": { "assets": 8900000, "equity": 3806360, "untaxedReserves": 300000, "liabilities": 4793640 },
  "notes": { "averageEmployees": 9 },
  "checks": { "balanceEquality": "8900000 = 3806360 + 300000 + 4793640", "balances": true },
  "certificate": { "agmDate": "2026-04-10", "certifier": "Kim Ek, VD", "disposition": "carried forward" }
}
```

### Output — iXBRL excerpt (primary statement tagging)

```xml
<div xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
     xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2010-04-20"
     xmlns:se-gen-base="http://www.taxonomier.se/se/fr/gen-base/2021-10-31"
     xmlns:xbrli="http://www.xbrl.org/2003/instance">
  <span>Nettoomsättning:
    <ix:nonFraction name="se-gen-base:Nettoomsattning" contextRef="FY2025"
      unitRef="SEK" decimals="0" format="ixt:numspacecomma">12 400 000</ix:nonFraction>
  </span>
  <span>Årets resultat:
    <ix:nonFraction name="se-gen-base:AretsResultat" contextRef="FY2025"
      unitRef="SEK" decimals="0" format="ixt:numspacecomma">1 106 360</ix:nonFraction>
  </span>
  <span>Eget kapital:
    <ix:nonFraction name="se-gen-base:EgetKapital" contextRef="BS2025"
      unitRef="SEK" decimals="0" format="ixt:numspacecomma">3 806 360</ix:nonFraction>
  </span>
</div>
```

*Normalisation notes:* Swedish thousand-space number style is preserved in the rendered text while the `format` transform yields the raw value; balance equality **recomputed** (assets 8,900,000 = 3,806,360 + 300,000 + 4,793,640) ✓; contexts split **duration** (FY2025) vs **instant** (BS2025) correctly.

---

## Document structure

```
Digital årsredovisning (iXBRL/XHTML)
├── Fastställelseintyg (adoption certificate — AGM date, certifier, signature statement)
├── Förvaltningsberättelse (tagged text + equity movements + disposition)
├── Resultaträkning (duration contexts, comparative year)
├── Balansräkning (instant contexts, comparative year)
└── Noter (accounting principles, average employees, …)
```

---

## Code tables

### K2 vs K3 selection

| Criterion | K2 | K3 |
|---|---|---|
| Company size | Smaller companies (below two of: 50 employees / 40M SEK assets / 80M SEK turnover) | Any; mandatory for larger |
| Rules | Simplified, standardized layouts | Principle-based, more disclosure |
| Taxonomy | K2 taxonomy version | K3 taxonomy version |

---

## Calculation rules

- **Balance equality**: assets = equity + untaxed reserves + provisions + liabilities.
- **Equity roll-forward** in the förvaltningsberättelse: opening + year's result + owner transactions = closing; disposition proposal ≤ free equity.
- Comparative-year figures required on every primary line.
- Values tagged in SEK with consistent `decimals`; sign conventions follow the taxonomy (costs positive in nature-of-expense layouts where the element expects it).

---

## Validation checklist

- [ ] Right regelverk and taxonomy version (K2 qualification checked)
- [ ] Every primary-statement line tagged with correct context (duration/instant) and comparative year
- [ ] Balance equality and equity roll-forward recomputed
- [ ] Result disposition consistent with free equity and the INK2R figures
- [ ] Fastställelseintyg complete (AGM date, certifier, original-signature statement)
- [ ] Package passes Bolagsverket's validation/test service; filed within 7 months of FYE

*Last updated: 2026-09-27 — verify the current K2/K3 taxonomy versions and Bolagsverket's digital-filing technical requirements (taxonomier.se, bolagsverket.se) before submitting.*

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
