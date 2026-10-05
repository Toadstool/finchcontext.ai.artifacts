# Agent: Italy Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Italy: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Italy  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `14abda8c-0564-5711-a2ad-bd29728d137d`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Italy Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build F24 Delega di Pagamento (Telematico); Build the Italian FTT (Tobin Tax) Declaration; Build an Italy Personal Tax-Optimization Plan (JSON); Build the Modello 770 Withholding Return; Build Bilancio d'Esercizio XBRL (Registro delle Imprese).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build F24 Delega di Pagamento (Telematico)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `a586ece1-c72e-4385-a889-48b463680596`

Convert tax and contribution amounts due into the F24 delega di pagamento (modello F24 telematico) with the correct codici tributo / causali contributo, transmitted via Entratel/Fisconline for unified payment of imposte and contributi and the compensazione of crediti

**Full skill instructions — Build F24 Delega di Pagamento (Telematico):**

# Build F24 Delega di Pagamento (Telematico)

## Skill: Convert tax/contribution debits into the F24 telematic payment delega

**Region:** Italy (Italia)
**Category:** Tax — versamenti unificati (unified payment)
**Does:** Takes tax and contribution amounts due and produces the **F24** delega di pagamento (modello F24 telematico) with the correct **codici tributo / causali contributo**, transmitted via **Entratel / Fisconline** (Agenzia delle Entrate) for unified payment of imposte, contributi, and the offsetting of crediti (compensazione).
**System:** Agenzia delle Entrate — F24 telematico (Entratel/Fisconline; tracciato del versamento unificato)

> The F24 is the single **payment** instrument for most Italian taxes and social-security contributions, allowing **compensazione** (offsetting debits against credits) across sections. It must be filed telematically (directly or via intermediary/home banking) and is debited from a bank account; when fully offset to zero it must still be sent via Entratel/Fisconline. The codici tributo and the section layout change periodically — confirm the current codes and tracciato before sending.

---

## When this applies

- Paying periodic VAT (LIPE settlement), withholding taxes (ritenute), IRPEF/IRES/IRAP, IMU, INPS/INAIL contributions, and many other levies, optionally offsetting available credits.
- Filed telematically by the relevant deadline (e.g. the **16th** of the month for VAT, ritenute and INPS); F24 with compensazione has stricter channels (Entratel/Fisconline mandatory).
- The same delega can carry multiple lines across the Erario, INPS, Regioni, IMU and other sections.

---

## Input data required

| Input | F24 field |
|---|---|
| Taxpayer codice fiscale / Partita IVA, anagrafica | `Contribuente` (codice fiscale, dati anagrafici, domicilio) |
| Co-obligor (if any) | `CoobligatoCodiceFiscale`, `CodiceIdentificativo` |
| Section | Sezione **Erario / INPS / Regioni / IMU ed altri tributi locali / Altri enti** |
| Codice tributo / causale contributo | `CodiceTributo` (Erario) / `CausaleContributo` (INPS) |
| Reference period | `Rateazione/RegioneProvMese`, `AnnoRiferimento`, `MeseRiferimento` |
| Debit amount | `ImportiADebito` (importi a debito versati) |
| Credit amount (compensazione) | `ImportiACredito` (importi a credito compensati) |
| Payment date, bank/IBAN | `DataVersamento`, coordinate bancarie (addebito) |

---

## File structure

The telematic F24 is a fixed-format record file (or XML per the home-banking/CBI tracciato) organised by section:

```
F24 delega
├── Intestazione / Contribuente (codice fiscale, anagrafica, domicilio fiscale)
├── Sezione Erario
│     righe: CodiceTributo | Rateazione | AnnoRiferimento | ImportiADebito | ImportiACredito
├── Sezione INPS
│     righe: CodiceSede | CausaleContributo | Matricola/CF | PeriodoDa-Periodo A | ImportiADebito | ImportiACredito
├── Sezione Regioni            (codice regione, codice tributo, anno, importi)
├── Sezione IMU ed altri tributi locali  (codice ente/comune, codice tributo, importi)
├── Sezione Altri enti previdenziali e assicurativi (INAIL, ...)
└── Saldo finale = Σ debiti − Σ crediti  (importo addebitato)
```

Common **codici tributo** (Erario): **6031/6032/6033/6034** periodic VAT (Q1–Q4/annual area); **1040** ritenute lavoro autonomo; **1001** ritenute lavoro dipendente; **2003** saldo IRES. **3800** IRAP goes in the Sezione Regioni (with the codice regione). INPS uses **causali contributo** (e.g. **DM10** for dipendenti, **CXX** gestione separata). Always verify against the current tabella.

---

## Calculation rules

- Each section's `Totale A debito` − `Totale A credito` gives the section balance; the **saldo finale** = sum across all sections and must be ≥ 0.
- Compensazione cannot make the overall F24 negative; unused credit is carried to a later F24.
- `AnnoRiferimento` (and `MeseRiferimento` where required) must match the debt's period; the codice tributo determines which fields are mandatory.
- Amounts in EUR with 2 decimals; the addebito date must be a valid bank working day on/before the deadline.

---

## Worked example (VAT Q1 settlement, partial compensazione)

```
Contribuente: CF/P.IVA 01234567897  -  ACME S.R.L.

Sezione Erario
  CodiceTributo  Rateaz.  Anno   ImportiADebito  ImportiACredito
  6031           0101     2026      13200.00
  6099           0000     2025                         3200.00   (credito IVA anno prec.)

Totale Erario A debito ... 13200.00
Totale Erario A credito ..  3200.00
Saldo finale (addebito) .. 10000.00
DataVersamento ........... 2026-05-15
```

Transmitted via Entratel/Fisconline; €10 000,00 is debited from the indicated account. The 6031 line pays the LIPE Q1 `ImportoDaVersare`.

---

## Validation checklist

- [ ] **Current** codici tributo / causali contributo and F24 tracciato used
- [ ] Contribuente codice fiscale / Partita IVA and anagrafica correct; co-obligor if applicable
- [ ] Each line in the right **sezione** (Erario / INPS / Regioni / IMU / Altri enti)
- [ ] `AnnoRiferimento` / `MeseRiferimento` / rateazione match the debt's period
- [ ] Compensazione credits valid and available; overall **saldo finale ≥ 0**
- [ ] Amounts in EUR (2 decimals); section totals and final balance reconcile
- [ ] Filed telematically (Entratel/Fisconline; mandatory when compensazione is used) by the deadline (e.g. the 16th)
- [ ] Even a zero (fully offset) F24 is transmitted; addebito date is a valid working day

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and Agenzia delle Entrate / SdI requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Italian FTT (Tobin Tax) Declaration

**Type:** Skill  
**Region:** italy  
**Skill ID:** `9a11a8ca-daa6-47b1-8255-6637ad3bcbfd`

Convert in-scope transactions into the Italian FTT return (Modello FTT) — share-transfer component (0.1%/0.2%) on net daily balances, derivative fixed tariffs, HFT component, exemptions, and a worked example

**Full skill instructions — Build the Italian FTT (Tobin Tax) Declaration:**

# Build the Italian FTT (Tobin Tax) Declaration

## Skill: Convert in-scope transactions into the Italian Financial Transaction Tax return (Modello FTT)

**Region:** Italy
**Category:** Tax — Imposta sulle transazioni finanziarie (FTT / "Tobin Tax")
**Does:** Takes a period's in-scope transaction data and produces the **Italian Financial Transaction Tax** declaration dataset (**Modello FTT**) — the share-transfer component, the derivatives component, and the high-frequency-trading component — for filing/payment to the **Agenzia delle Entrate**.
**Standard:** Legge 228/2012 (art. 1 cc. 491-500) · Decreto MEF 21/02/2013 · Agenzia delle Entrate FTT (Modello FTT) instructions

> The Italian **FTT** ("Tobin Tax") has three components: (1) **transfers of ownership of shares** and participating instruments issued by Italian-resident companies (rate **0.2%**, reduced to **0.1%** for regulated-market trades), on the **net daily balance** per instrument per person; (2) **derivatives** whose underlying is mainly Italian shares (a **fixed amount** per contract by notional band/instrument type); and (3) **high-frequency trading** on a portion of modified/cancelled orders. Exemptions apply (market-making, primary market, pension funds, etc.). Rates, bands and the small-cap exclusion list are **set by statute/MEF** — confirm the **current rates, derivative tariff and exemptions** before generating.

---

## When this applies

- Transfers of in-scope Italian shares/participating instruments; in-scope derivatives; HFT activity.
- The accountable party (intermediary, or the taxpayer where none intervenes) reporting per the FTT cycle.
- Share component on the **net daily balance** per instrument per beneficial owner.

---

## Input data required

| Group | Fields |
|---|---|
| Declarant | taxpayer/intermediary id, period (month/year), Agenzia reference |
| Shares | ISIN, issuer, net daily acquisition value, execution venue (regulated vs OTC), rate band |
| Derivatives | instrument type, notional band, number of contracts, fixed tariff per contract |
| HFT | count of modified/cancelled orders, taxable ratio |
| Exemptions | exempt amounts by reason |
| Computation | taxable base, rate/tariff, tax due per component |

If the in-scope status or the correct rate/tariff band is unclear, **ask** — do not assume scope, venue rate, or a derivative tariff band.

---

## Conversion procedure

1. **Read the source** — trade/position and derivative data (CSV/JSON/pasted).
2. **Classify by component** — shares, derivatives, HFT.
3. **Shares:** net per instrument per owner per day; value the net acquisition; apply **0.2%** (OTC) or **0.1%** (regulated market).
4. **Derivatives:** map each contract to its **fixed tariff** by instrument type and notional band; multiply by the number of contracts.
5. **HFT:** apply the rate to the taxable portion of cancelled/modified orders.
6. **Apply exemptions, sum, and emit** the declaration dataset; **validate** the arithmetic.

---

## Source → FTT field map

| From the source | → FTT field |
|---|---|
| ISIN / issuer | share-component instrument |
| Net daily acquisition value | share taxable base |
| Venue (regulated/OTC) | rate selector (0.1% / 0.2%) |
| Derivative type / notional band | derivative tariff selector |
| Number of contracts | derivative quantity |
| Cancelled/modified orders | HFT base |
| Exempt amount + reason | exemption lines |

---

## Document structure (declaration dataset)

```
FTTDeclaration
├── declarant       (taxpayer/intermediary, period)
├── shares[]        (per ISIN: net value, venue, rate, tax)
├── derivatives[]   (per type/band: contracts, tariff, tax)
├── hft             (orders base, rate, tax)
└── totals          (tax due by component + grand total)
```

---

## Code tables (illustrative — confirm MEF/Agenzia instructions)

### Share rates

| Venue | Rate |
|---|---|
| Regulated market / MTF | **0.1%** |
| OTC / other | **0.2%** |

### Derivative tariff (illustrative — by notional band)

| Instrument | Example fixed amount per contract |
|---|---|
| Options/warrants (low notional band) | small fixed € amount |
| Futures (higher notional band) | larger fixed € amount |

---

## Calculation rules

- **Share tax** = net daily acquisition value × rate (0.1% regulated / 0.2% OTC), per instrument per owner.
- **Derivative tax** = Σ (contracts × fixed tariff for the instrument/notional band).
- **HFT tax** = taxable order base × the HFT rate.
- **Total FTT** = share component + derivative component + HFT component − exemptions.
- Recompute every figure; flag mismatches with the source.

---

## Worked example (share + derivative — end-to-end)

### Input — period activity

```
Declarant IT-INT-0042, period 02/2026.
  Shares: ISIN IT0003128367 (in-scope), net daily acquisition value €500,000.00, executed OTC → 0.2%
  Derivatives: 20 futures contracts on an in-scope Italian-share index, notional band tariff €5.00/contract
```

### Output — declaration dataset

```json
{
  "declarant": { "intermediaryId": "IT-INT-0042", "period": "2026-02" },
  "shares": [
    {
      "isin": "IT0003128367",
      "inScope": true,
      "netAcquisitionValue": 500000.00,
      "venue": "OTC",
      "rate": 0.002,
      "taxDue": 1000.00
    }
  ],
  "derivatives": [
    {
      "instrumentType": "Future",
      "notionalBand": "B",
      "contracts": 20,
      "tariffPerContract": 5.00,
      "taxDue": 100.00
    }
  ],
  "hft": { "orderBase": 0.00, "rate": 0.0002, "taxDue": 0.00 },
  "totals": { "sharesTax": 1000.00, "derivativesTax": 100.00, "hftTax": 0.00, "grandTotal": 1100.00 }
}
```

Checks shown: share tax = €500,000 × 0.2% (OTC) = €1,000.00; derivative tax = 20 contracts × €5.00 tariff = €100.00; grand total €1,100.00 = 1,000 + 100 + 0.

---

## Validation checklist

- [ ] **Current rates** (0.1% regulated / 0.2% OTC), **derivative tariff bands** and exemptions confirmed
- [ ] Only **in-scope** Italian shares/derivatives taxed; small-cap/exclusion list applied
- [ ] Shares **netted** per instrument/owner/day; correct venue rate selected
- [ ] Derivative tax = contracts × the correct fixed tariff; HFT component computed where applicable
- [ ] Exemptions applied with a valid reason; totals reconcile by component and overall
- [ ] Period and declarant reference correct; figures recomputed and match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the Italian FTT rates, derivative tariff tables, the small-cap exclusion list and exemptions are set by statute/MEF and updated; confirm the current rates, tariff bands and Agenzia delle Entrate (Modello FTT) instructions before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an Italy Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `d84c2df2-bd2e-4235-9852-696caf53a1b4`

Convert an Italian taxpayer’s income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers (regime forfettario, cedolare secca, previdenza, impatriati) with their statutory basis (TUIR and special laws), estimated saving and deadline.

**Full skill instructions — Build an Italy Personal Tax-Optimization Plan (JSON):**

# Build an Italy Personal Tax-Optimization Plan (JSON)

## Skill: Convert an Italian taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Italy
**Category:** Tax optimization / planning (IRPEF, cedolare secca, regime forfettario)
**Does:** Takes a taxpayer's income, family situation and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (TUIR / Legge di Bilancio), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *consulenza fiscale*. IRPEF *scaglioni*, the *forfettario* ceiling and *detrazioni* change with each *Legge di Bilancio* — every figure is a template the AI must re-confirm for the current year. Never invent a ceiling or rate; ask for missing inputs. Stay lawful (no *abuso del diritto*, L. 212/2000 art. 10-bis).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence, family (*coniuge/figli a carico*) | Detrazioni for dependants |
| Income type (*lavoro dipendente*, *autonomo/partita IVA*, *redditi fondiari*, capital) and amount | Drives the bracket and regime choice |
| For self-employed: turnover, ATECO sector, years active, prior-regime history | Tests *regime forfettario* eligibility |
| Residential property let out (rent, contract type) | Enables *cedolare secca* |
| Pension-fund (*previdenza complementare*) contributions YTD | Deduction ceiling |
| Medical / mortgage-interest / education spend, *bonus edilizi* works YTD | 19% detrazioni / building bonuses |
| Inbound-worker status (*impatriati*) | Major exemption lever |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume turnover, sector coefficient or bracket.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `forfettario` — flat-tax regime | L. 190/2014 art. 1 c. 54-89 | 15% substitute tax (5% first 5 yrs) | Revenue ceiling (~€85k); exclusion rules |
| `cedolare_secca` — flat tax on residential rent | D.Lgs. 23/2011 art. 3 | 21% (10% *canone concordato*) vs IRPEF | Residential lease; landlord is an individual |
| `previdenza_complementare` — pension fund | D.Lgs. 252/2005 art. 8 | Deduction from income | Up to €5,164.57/yr |
| `detrazioni_19` — 19% itemised reliefs | TUIR art. 15 | 19% of medical, mortgage interest, education, etc. | Per-item caps; traceable payment |
| `impatriati` — inbound-worker regime | D.Lgs. 209/2023 (new) | 50% of employment/self-employment income exempt | Residency/qualification conditions; income cap |
| `bonus_edilizi` — building renovation bonuses | TUIR art. 16-bis; special laws | Detrazione spread over years | Per-work caps; documentation/bonifico parlante |
| `neo_residenti` — flat tax for new residents | TUIR art. 24-bis | Flat substitute tax on foreign income | New residency; annual flat fee |
| `familiari_a_carico` — dependants detrazioni | TUIR art. 12 | Reduces tax due | Income thresholds for dependants |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residence, income type & amount, self-employment details, property, contributions, goals.
2. **Establish the regime context** — for self-employed, test *forfettario* eligibility first (it changes which other levers apply). Read or estimate the IRPEF bracket.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity. Flag mutually-exclusive choices (e.g. *forfettario* vs ordinary detrazioni).
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Income type | `taxpayer.income_type` |
| Bracket / top income | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Regime substitution** (forfettario, cedolare, neo-residenti): `saving = ordinary_tax − substitute_tax` on the affected income; compute both sides.
- **Deduction levers** (previdenza): `saving = min(amount, ceiling) × marginal_rate`.
- **Detrazione levers** (19% items, bonus edilizi, dependants): `saving = eligible_base × rate`, capped; a detrazione reduces tax due.
- **Impatriati**: `saving = exempt_share × marginal_rate` on qualifying income.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`. Note any mutually-exclusive levers.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Freelance consultant (partita IVA), ATECO professional services, in year 3 of
activity, turnover 70,000 EUR, currently on the ordinary regime. Also lets a
flat for 9,000 EUR/yr under an ordinary lease. Pays 3,000 EUR/yr to a pension
fund and 1,500 EUR of medical expenses. Goal: lower the overall tax burden.
```

### Output — Italy tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "IT",
  "currency": "EUR",
  "taxpayer": {
    "residence": "IT",
    "income_type": "self_employed",
    "marginal_rate_pct": 35,
    "goal": "reduce_overall_tax"
  },
  "recommendations": [
    {
      "lever": "forfettario",
      "title": "Switch to the regime forfettario",
      "legal_basis": "L. 190/2014 art. 1 c. 54-89",
      "estimated_saving_eur": 7000,
      "assumptions": "15% substitute tax on the coefficiented base vs ordinary IRPEF on 70000 EUR turnover; under the ~85k ceiling",
      "eligibility": "conditional: revenue under ceiling, no disqualifying participations or prior-employer rule",
      "action": "Verify exclusion rules with the commercialista, then elect the regime; note it disables ordinary detrazioni",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "cedolare_secca",
      "title": "Apply cedolare secca to the rental",
      "legal_basis": "D.Lgs. 23/2011 art. 3",
      "estimated_saving_eur": 1200,
      "assumptions": "21% flat on 9000 EUR rent vs IRPEF + addizionali + imposta di registro",
      "eligibility": "eligible: residential lease, individual landlord",
      "action": "Opt for cedolare secca at registration or renewal (model RLI)",
      "deadline": "2026-06-30",
      "confidence": "high"
    },
    {
      "lever": "previdenza_complementare",
      "title": "Maximise the pension-fund deduction",
      "legal_basis": "D.Lgs. 252/2005 art. 8",
      "estimated_saving_eur": 1050,
      "assumptions": "3000 EUR deducted at 35% (only if staying on the ordinary regime)",
      "eligibility": "conditional: deduction is lost under the forfettario regime",
      "action": "If remaining ordinary, top up toward the 5164.57 EUR ceiling before year end",
      "deadline": "2026-12-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 9250,
    "exclusivity_note": "forfettario and the ordinary-regime detrazioni/previdenza deduction are mutually exclusive; compare the two scenarios before choosing",
    "disclaimer": "Estimates only. Re-confirm all ceilings and rates against the current Legge di Bilancio; this is not consulenza fiscale."
  }
}
```

> Normalisation notes: income type normalised to `self_employed`; euro amounts are integers; the exclusivity between *forfettario* and ordinary reliefs is surfaced, not silently summed.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, income_type, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, exclusivity_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] *Forfettario* eligibility tested first for self-employed, since it gates other levers
- [ ] Mutually-exclusive levers flagged, not double-counted
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Regime-substitution levers computed as (ordinary − substitute) on the affected income
- [ ] `summary.total_estimated_saving_eur` consistent with the chosen scenario
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current IRPEF scaglioni and Legge di Bilancio before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Modello 770 Withholding Return

**Type:** Skill  
**Region:** italy  
**Skill ID:** `96c8549f-a9a8-43df-99d2-3a25ca98ff5a`

Convert the year's withholding ledger and F24 payments into the Modello 770 quadri (ST, SV, SX) — every period × codice tributo row balanced and reconciled to the CU certifications

**Full skill instructions — Build the Modello 770 Withholding Return:**

# Build the Modello 770 Withholding Agents' Annual Return

## Skill: Convert the year's withholding and payment data into the Modello 770 quadri for Entratel filing

**Region:** Italy (Italia)
**Category:** Tax — Modello 770 (dichiarazione dei sostituti d'imposta), Agenzia delle Entrate, Entratel
**Does:** Takes the sostituto d'imposta's yearly withholding ledger — monthly ritenute, F24 payments, compensations and refunds — and produces the **Modello 770** dataset: frontespizio plus the quadri (above all **ST**, **SV**, **SX**) that reconcile every euro withheld to a payment, ready to render into the telematic flusso.
**Schema version:** Modello 770 (annual model; specifiche tecniche republished every year)

> The 770 is the **reconciliation return**: it does not re-certify income (the CU does that) — it proves that the ritenute certified were **paid**, month by month, with the right codici tributo, periods, and any compensations. The quadri layout and record positions are reissued annually; build the dataset here, then render and check it with the current specifiche tecniche and the Entratel control procedure. Deadline: **31 October** of the year after the income year (confirm the current calendar).

---

## When this applies

- Every sostituto d'imposta that withheld tax during the year: employers (IRPEF on wages, addizionali), clients of professionals (ritenute d'acconto), payers of dividends/interest (capital-income quadri), condominiums.
- Prerequisite inputs: the year's **CU flusso** totals (see `payroll/skills/build-certificazione-unica-xml.md`) and the **F24** payment history (see `build-f24-delega-pagamento.md`).

---

## Conversion procedure

1. **Read the source.** Accept a withholding ledger export (CSV/JSON: month, codice tributo, amount withheld, amount paid, payment date, ravvedimento flags), F24 archives, and the CU totals.
2. **Extract the frontespizio:** sostituto identification (codice fiscale, denominazione), tipo di dichiarazione, and which quadri are present.
3. **Build quadro ST (erario):** one row per (period × codice tributo): month/year the withholding matured, codice tributo, amount due, amount paid, payment date, and note codes for ravvedimento or suspensions.
4. **Build quadro SV (addizionali):** same row shape for addizionale regionale/comunale, keyed additionally by region/comune codes.
5. **Build quadro SX (crediti e compensazioni):** opening credits, credits formed in the year (e.g. conguaglio refunds, bonus recoveries), amounts offset in F24, closing credit.
6. **Normalize:** amounts 2-decimal euro; periods `MM/YYYY`; codici tributo from the F24 table; region/comune codes from the official lists.
7. **Reconcile — the core step:** for every ST/SV row, *amount due* (from payroll/CU) vs *amount paid* (from F24) must match; differences must be explained by ravvedimento (interest/sanction codes), suspension notes, or SX compensations. Recompute; **flag any unexplained gap instead of forcing the row to balance**.
8. **Assemble and render** per *Document structure* with the current specifiche tecniche; run the Entratel control procedure; file by the deadline.

---

## Source → 770 field map

| From the source | → 770 field |
|---|---|
| Sostituto CF / denominazione | Frontespizio |
| Month withholding matured | `ST` col. 1 (periodo di riferimento) |
| Amount withheld (due) | `ST` col. 2 (ritenute operate) |
| Ravvedimento interest | `ST` interest column + nota |
| Codice tributo | `ST` col. 11 |
| Amount paid | `ST` col. 7 (importo versato) |
| Payment date | `ST` col. 8 |
| Region / comune code | `SV` dedicated columns |
| Credit brought forward | `SX1` |
| Credits formed in the year | `SX4` sections |
| Credits used in F24 compensation | `SX4` col. compensazioni |
| Closing credit | `SX32`-area (riepilogo) |

*Column numbers are indicative of the stable shape — pin them to the current year's model.*

---

## Worked example (end-to-end)

### Input — withholding ledger (CSV)

```csv
period,tributo,withheld_eur,paid_eur,paid_date,note
01/2025,1001,6520.00,6520.00,2025-02-17,
02/2025,1001,6480.00,6480.00,2025-03-17,
03/2025,1001,6510.00,6510.00,2025-04-16,
03/2025,1040,2400.00,2400.00,2025-04-16,
12/2025,1001,7850.00,7850.00,2026-01-16,
12/2025,3802,561.32,561.32,2026-01-16,
```

Plus: €300.00 conguaglio refund credit formed in December, offset in the January F24.

### After extraction + normalization (intermediate)

```json
{
  "modelYear": 2026,
  "incomeYear": 2025,
  "sostituto": {"cf": "01234567897", "name": "Esempio S.r.l."},
  "quadroST": [
    {"period": "01/2025", "tributo": "1001", "due": 6520.00, "paid": 6520.00, "paidDate": "2025-02-17"},
    {"period": "02/2025", "tributo": "1001", "due": 6480.00, "paid": 6480.00, "paidDate": "2025-03-17"},
    {"period": "03/2025", "tributo": "1001", "due": 6510.00, "paid": 6510.00, "paidDate": "2025-04-16"},
    {"period": "03/2025", "tributo": "1040", "due": 2400.00, "paid": 2400.00, "paidDate": "2025-04-16"},
    {"period": "12/2025", "tributo": "1001", "due": 7850.00, "paid": 7850.00, "paidDate": "2026-01-16"}
  ],
  "quadroSV": [
    {"period": "12/2025", "tributo": "3802", "region": "09", "due": 561.32, "paid": 561.32, "paidDate": "2026-01-16"}
  ],
  "quadroSX": {
    "openingCredit": 0.00,
    "creditsFormed": 300.00,
    "usedInF24": 300.00,
    "closingCredit": 0.00
  },
  "reconciliation": {"unexplainedGaps": []}
}
```

### Output — 770 quadri (schematic; render per the current specifiche tecniche)

```
FRONTESPIZIO : CF 01234567897 ESEMPIO S.R.L. — quadri: ST, SV, SX

QUADRO ST — Sezione I (erario)
  riga 1: periodo 01/2025 · operate 6.520,00 · tributo 1001 · versato 6.520,00 · 17/02/2025
  riga 2: periodo 02/2025 · operate 6.480,00 · tributo 1001 · versato 6.480,00 · 17/03/2025
  riga 3: periodo 03/2025 · operate 6.510,00 · tributo 1001 · versato 6.510,00 · 16/04/2025
  riga 4: periodo 03/2025 · operate 2.400,00 · tributo 1040 · versato 2.400,00 · 16/04/2025
  riga 5: periodo 12/2025 · operate 7.850,00 · tributo 1001 · versato 7.850,00 · 16/01/2026

QUADRO SV — addizionali
  riga 1: periodo 12/2025 · regione 09 · operate 561,32 · tributo 3802 · versato 561,32 · 16/01/2026

QUADRO SX — crediti e compensazioni
  SX1 credito precedente 0,00 · SX4 credito formato 300,00 · compensato in F24 300,00 · residuo 0,00
```

Reconciliation shown: every ST/SV row balances due = paid; the December conguaglio refund appears **only** in SX (formed 300,00, used 300,00) — it never silently reduces an ST row. Cross-filing tie-outs: ST tributo 1001 total (27.360,00 across the year's rows) = CU punto 21 totals; tributo 1040 = CU autonomi punto 9 totals.

---

## Document structure

```
Modello 770
├── Frontespizio        (sostituto, tipo dichiarazione, quadri compilati)
├── Quadro ST           (erario — one row per period × codice tributo)
│   ├── Sezione I  IRPEF/erario
│   └── Sezione II addizionale regionale (or in SV per the model year)
├── Quadro SV           (addizionali comunali/regionali with location codes)
├── Quadro SX           (credits, compensations, riepilogo)
├── Quadri SF/SC/SL/…   (capital income, dividends — when applicable)
└── Coda / firma
```

---

## Code tables

### Codici tributo the ST/SV rows carry

| Codice | Meaning |
|---|---|
| `1001` | Ritenute IRPEF su retribuzioni |
| `1040` | Ritenute su lavoro autonomo |
| `1712`/`1713` | Imposta sostitutiva sulla rivalutazione del TFR (acconto / saldo) |
| `3802` | Addizionale regionale |
| `3847` | Addizionale comunale (acconto) |
| `3848` | Addizionale comunale (saldo) |
| `1655` | Recupero trattamento integrativo |

### ST note codes: ravvedimento, suspension events, and merger/succession markers — take from the current istruzioni.

---

## Calculation rules

- **Row balance:** paid = due, or the difference is fully explained (ravvedimento adds interest under its own code; SX compensation reduces the cash paid but is disclosed in SX).
- **Yearly tie-outs (recompute all three):**
  - Σ ST(1001) = Σ CU dipendenti punto 21;
  - Σ ST(1040) = Σ CU autonomi punto 9;
  - Σ SV(3802/3847/3848) = Σ CU punti 22/26/27.
- **SX continuity:** opening credit + credits formed − used in F24 − refunds = closing credit; closing credit carries to next year's SX1.
- Dates: payment dates must fall on/before the 16th of the following month (or the next working day) unless a note explains otherwise.

---

## Validation checklist

- [ ] One ST/SV row per period × codice tributo; no merged periods
- [ ] Every row balances or carries the explaining note/interest; **no unexplained gaps**
- [ ] The three CU tie-outs recomputed and matching (1001↔punto 21, 1040↔punto 9, addizionali↔punti 22/26/27)
- [ ] SX continuity equation holds; F24 compensations agree with the F24 archive
- [ ] Region/comune codes valid; codici tributo from the current table
- [ ] Rendered with the current specifiche tecniche and passed the Entratel control procedure
- [ ] Filed by 31 October (confirm the current deadline)

---

*Last updated: 2026-09-27 — verify quadri/column layout, note codes, and the deadline against the current year's Modello 770 istruzioni and specifiche tecniche.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Bilancio d'Esercizio XBRL (Registro delle Imprese)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `381ea8a8-53a6-4ee7-a8f9-2a7c0db8de96`

Convert annual financial statements into the Bilancio d'esercizio XBRL instance (tassonomia XBRL Italia, itcc-ci — Stato Patrimoniale, Conto Economico, Nota Integrativa, Rendiconto Finanziario) for deposit at the Registro delle Imprese via InfoCamere (DIRE / Webtelemaco)

**Full skill instructions — Build Bilancio d'Esercizio XBRL (Registro delle Imprese):**

# Build Bilancio d'Esercizio XBRL (Registro delle Imprese)

## Skill: Convert annual financial statements into the Bilancio XBRL instance

**Region:** Italy (Italia)
**Category:** Financial statements — bilancio d'esercizio
**Does:** Takes the annual financial statements and produces the **Bilancio d'esercizio XBRL** instance document (tassonomia **XBRL Italia**, aligned to the Codice Civile / OIC Principi Contabili) for deposit at the **Registro delle Imprese** held by the Camera di Commercio via **InfoCamere** (DIRE / Webtelemaco).
**Standard:** Tassonomia XBRL Italia (Principi Contabili — `itcc-ci` schema; Stato Patrimoniale, Conto Economico, Nota Integrativa, Rendiconto Finanziario)

> Italian companies (S.r.l., S.p.A. and others) deposit the approved bilancio at the Registro delle Imprese **within 30 days of approval** (typically by end of the AGM season). The numerical prospetti (Stato Patrimoniale, Conto Economico, and the Rendiconto Finanziario where required) are filed as an **XBRL** instance against the current tassonomia; the Nota Integrativa is either tagged XBRL or attached as PDF/A depending on the taxonomy module. Confirm the current tassonomia version and InfoCamere requirements before filing.

---

## When this applies

- Capital companies depositing the **bilancio ordinario**, **abbreviato** (art. 2435-bis) or **micro** (art. 2435-ter) at the Registro delle Imprese.
- Filed within **30 days** of the assembly approving the bilancio; the document set includes the XBRL instance plus verbale di assemblea and other attachments.
- The applicable taxonomy module depends on the company size (ordinario / abbreviato / micro) and whether the Rendiconto Finanziario and tagged Nota Integrativa are required.

---

## Input data required

| Input | XBRL element |
|---|---|
| Company identity (denominazione, codice fiscale, REA) | context `entity/identifier` (codice fiscale), `DatiAnagrafici` facts |
| Reporting period (esercizio) and prior-year comparative | `context/period` (current and prior) |
| Stato Patrimoniale — Attivo | `itcc-ci:StatoPatrimonialeAttivo...` (Immobilizzazioni, Attivo circolante, ...) |
| Stato Patrimoniale — Passivo | `itcc-ci:StatoPatrimonialePassivo...` (Patrimonio netto, Debiti, Fondi, ...) |
| Conto Economico | `itcc-ci:ContoEconomico...` (Valore della produzione, Costi, ...) |
| Rendiconto Finanziario (if due) | `itcc-ci:RendicontoFinanziario...` |
| Nota Integrativa | tagged facts or PDF/A attachment |
| Currency, decimals, unit | `unit` (EUR), `decimals` |

---

## Document structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef  href="…itcc-ci-2018-11-04.xsd" (current tassonomia)
├── xbrli:context   (id="…")
│     ├── entity/identifier scheme="…codicefiscale" → codice fiscale
│     └── period/instant (SP) | startDate–endDate (CE)   — current + prior comparative
├── xbrli:unit  id="EUR"  → iso4217:EUR
├── (Dati anagrafici) facts: denominazione, sede, capitale sociale, …
├── Stato Patrimoniale facts   itcc-ci:* (Attivo = Passivo)
├── Conto Economico facts      itcc-ci:* (Valore − Costi → Risultato d'esercizio)
└── Nota Integrativa facts / Rendiconto Finanziario (per il modulo applicabile)
```

Monetary facts carry `contextRef`, `unitRef="EUR"` and `decimals` (e.g. `0` for whole euro). Each line item maps to a taxonomy concept (e.g. `itcc-ci:TotaleAttivo`, `itcc-ci:TotalePatrimonioNetto`, `itcc-ci:UtilePerditaEsercizio`).

---

## Calculation rules

- **Stato Patrimoniale must balance:** `Totale attivo` = `Totale passivo` (Patrimonio netto + Fondi + TFR + Debiti + Ratei e risconti).
- **Conto Economico:** `Risultato prima delle imposte` = (Valore della produzione − Costi della produzione) ± proventi/oneri finanziari ± rettifiche di valore di attività e passività finanziarie; `Utile/Perdita d'esercizio` = risultato − imposte, and must equal the corresponding Patrimonio netto line.
- Each fact requires both the **current** and **prior-year comparative** context.
- Amounts in EUR; signs and the taxonomy's calculation linkbase relationships must hold (totals = sum of children).

---

## Worked example (Stato Patrimoniale extract, abbreviato)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:itcc-ci="http://www.infocamere.it/itcc/ci/...">
  <link:schemaRef xlink:type="simple"
    xlink:href="http://www.infocamere.it/.../itcc-ci-2018-11-04.xsd"/>
  <xbrli:context id="E2025">
    <xbrli:entity><xbrli:identifier scheme="http://www.infocamere.it/codicefiscale">01234567897</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>

  <itcc-ci:TotaleImmobilizzazioni contextRef="E2025" unitRef="EUR" decimals="0">450000</itcc-ci:TotaleImmobilizzazioni>
  <itcc-ci:TotaleAttivoCircolante contextRef="E2025" unitRef="EUR" decimals="0">300000</itcc-ci:TotaleAttivoCircolante>
  <itcc-ci:TotaleAttivo contextRef="E2025" unitRef="EUR" decimals="0">750000</itcc-ci:TotaleAttivo>

  <itcc-ci:TotalePatrimonioNetto contextRef="E2025" unitRef="EUR" decimals="0">250000</itcc-ci:TotalePatrimonioNetto>
  <itcc-ci:TotaleDebiti contextRef="E2025" unitRef="EUR" decimals="0">480000</itcc-ci:TotaleDebiti>
  <itcc-ci:TotalePassivo contextRef="E2025" unitRef="EUR" decimals="0">750000</itcc-ci:TotalePassivo>

  <itcc-ci:UtilePerditaEsercizio contextRef="E2025" unitRef="EUR" decimals="0">35000</itcc-ci:UtilePerditaEsercizio>
</xbrli:xbrl>
```

`TotaleAttivo` (750 000) = `TotalePassivo` (750 000). The instance is uploaded with the verbale via DIRE/Webtelemaco to the Registro delle Imprese.

---

## Validation checklist

- [ ] **Current** tassonomia XBRL Italia (itcc-ci) module matching company size (ordinario / abbreviato / micro)
- [ ] `schemaRef` points to the in-force taxonomy version; correct `entity/identifier` (codice fiscale)
- [ ] Both **current** and **prior-year** contexts present for each fact; `unitRef="EUR"`, `decimals` set
- [ ] Stato Patrimoniale balances: **Totale attivo = Totale passivo**
- [ ] Conto Economico ties out; `UtilePerditaEsercizio` matches the Patrimonio netto line
- [ ] Calculation linkbase relationships hold (each total = sum of its children)
- [ ] Nota Integrativa tagged or attached as PDF/A per the module; Rendiconto Finanziario included if required
- [ ] Filed within **30 days** of approval via InfoCamere (DIRE/Webtelemaco) with the verbale d'assemblea
- [ ] Passes the InfoCamere XBRL validation before deposit

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and InfoCamere / Registro delle Imprese requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
