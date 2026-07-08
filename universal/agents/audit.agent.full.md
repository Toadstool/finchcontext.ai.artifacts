# Agent: Universal Audit & Assurance Agent

Complex, multi-step Audit & Assurance process for Universal: the audit & assurance cycle — produce the tax authority's standard audit files (SAF-T / FEC / e-audit data exports) and the statutory-audit support artifacts (PBC request lists, lead schedules, external confirmations, sampling plans and journal-entry testing), each reconciled back to the books. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Audit & Assurance  
**Skill steps:** 4  
**Agent ID:** `41e04a1e-a851-553f-a7e1-5d448559f29e`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Audit & Assurance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Audit Lead Schedules from a Trial Balance; Build an ISA 530 Audit Sampling Plan (MUS); Build an ISA 505 External Confirmation Request & Log; Build an Audit PBC (Prepared-by-Client) Request List.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Audit Lead Schedules from a Trial Balance

**Type:** Skill  
**Region:** universal  
**Skill ID:** `e29f1c8a-9234-4eb6-8da3-3df1c111c95d`

Convert current- and prior-year trial balances into audit lead schedules (CSV + JSON) — GL accounts grouped to FS captions with current vs. prior balances, absolute and percentage movements, a materiality focus flag and a tie-out to the TB; ISA 230/320 aligned with a worked example


**Full skill instructions — Build Audit Lead Schedules from a Trial Balance:**

# Build Audit Lead Schedules from a Trial Balance

## Skill: Convert a trial balance into grouped audit lead schedules with prior-year comparatives

**Region:** Global (region-neutral, ISA / GAAS aligned)
**Category:** Audit & Assurance — lead schedules / TB grouping
**Does:** Takes the current- and prior-year trial balance and produces **lead schedules** (CSV + JSON) — GL accounts grouped to financial-statement captions, with current vs. prior balances, the absolute and percentage movement, and a materiality/threshold flag that drives where work is focused.
**Schema version:** Generic audit working-paper schema (ISA 230 / ISA 320 aligned); not a regulator-filed format.

> The AI builds the *lead schedule* working paper — the bridge between the TB and the financial statements. It groups and reconciles; it does not conclude on any balance. The reviewer confirms the grouping map and thresholds.

---

## When this applies

- Audit/review fieldwork where the TB must be grouped to FS captions and analysed year-on-year before substantive work.
- Output is one workbook of lead schedules (one section per FS caption) plus a top-level summary that ties to the FS.
- Excluded: detailed substantive testing and the sampling selection (see the sampling-plan skill).

---

## Build procedure

1. **Read the source.** Accept current-year TB and prior-year TB (CSV/JSON: account, description, balance), plus an optional grouping map and planning/performance materiality. Parse all accounts.
2. **Group accounts.** Map every account to an FS caption via the grouping map; if no map is given, infer from account description and ask the reviewer to confirm. **Never silently drop an account.**
3. **Normalize.** Amounts → dot decimal, 2 decimals, debit positive / credit negative (state the sign convention). Account IDs as strings.
4. **Compute.** Per caption: current total, prior total, movement = current − prior, movement % = movement ÷ |prior| (blank if prior = 0). Flag `> performance materiality` or `|movement %| ≥ 25%` for focus.
5. **Reconcile.** Sum of all caption totals must equal the TB net (zero for a balanced TB); surface any out-of-balance.
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → lead schedule field map

| From the source | → Target field |
|---|---|
| Entity / period | `meta.entity`, `meta.periodEnd` |
| Performance materiality | `meta.performanceMateriality` |
| GL account / description | `lines[].account`, `lines[].description` |
| Current-year balance | `lines[].current` |
| Prior-year balance | `lines[].prior` |
| FS caption (from map) | `lines[].caption` |
| Caption subtotal | `schedules[].current`, `schedules[].prior` |
| Movement / movement % | `schedules[].movement`, `schedules[].movementPct` |
| Focus flag | `schedules[].flag` |

---

## Document structure

```
LeadSchedules
├── meta (entity, periodEnd, basis, performanceMateriality, signConvention)
├── schedules[]  (one per FS caption)
│   ├── caption           (e.g. "Trade receivables")
│   ├── current / prior   (caption subtotals)
│   ├── movement / movementPct
│   ├── flag              (Focus | "")
│   └── lines[]           (the grouped accounts)
│       └── account, description, current, prior
└── summary  (totalCurrent, totalPrior, inBalance: true|false)
```

---

## Code tables

### Focus flag (`flag`)

| Flag | Trigger |
|---|---|
| `Focus` | Caption \|current\| > performance materiality **or** \|movementPct\| ≥ 25% |
| `""` | Below both thresholds |

---

## Calculation rules

- **Caption subtotal** = Σ grouped account balances (signed).
- **Movement** = `current − prior`. **Movement %** = `movement ÷ |prior|`, 1 decimal; blank when `prior = 0`.
- **Summary tie-out:** `totalCurrent` = Σ caption `current` = TB net; `inBalance` = `(totalCurrent == 0)` for a full TB (or = expected net assets for a balance-sheet-only TB). Recompute — never copy a printed subtotal.
- Round to 2 decimals; debit positive, credit negative.

---

## Worked example (end-to-end)

### Input — current & prior trial balance (extract)

```
Entity: Northwind Trading Ltd | Year-end: 2025-12-31 | Performance materiality: 37,500
Grouping: 1200/1210 -> Trade receivables ; 1250 -> Other receivables
Account, Description,            CY,        PY
1200,    Trade debtors control, 820000,    610000
1210,    Trade debtors - retail,  60250,     55000
1250,    Prepayments,             41000,     39000
```

### After extraction + normalization (intermediate)

```json
{
  "performanceMateriality": 37500,
  "lines": [
    { "account": "1200", "caption": "Trade receivables", "current": 820000.00, "prior": 610000.00 },
    { "account": "1210", "caption": "Trade receivables", "current": 60250.00, "prior": 55000.00 },
    { "account": "1250", "caption": "Other receivables", "current": 41000.00, "prior": 39000.00 }
  ]
}
```

### Output — lead schedules (JSON)

```json
{
  "meta": { "entity": "Northwind Trading Ltd", "periodEnd": "2025-12-31",
            "basis": "IFRS", "performanceMateriality": 37500, "signConvention": "Debit positive" },
  "schedules": [
    { "caption": "Trade receivables", "current": 880250.00, "prior": 665000.00,
      "movement": 215250.00, "movementPct": 32.4, "flag": "Focus",
      "lines": [
        { "account": "1200", "description": "Trade debtors control", "current": 820000.00, "prior": 610000.00 },
        { "account": "1210", "description": "Trade debtors - retail", "current": 60250.00, "prior": 55000.00 }
      ] },
    { "caption": "Other receivables", "current": 41000.00, "prior": 39000.00,
      "movement": 2000.00, "movementPct": 5.1, "flag": "",
      "lines": [
        { "account": "1250", "description": "Prepayments", "current": 41000.00, "prior": 39000.00 }
      ] }
  ],
  "summary": { "totalCurrent": 921250.00, "totalPrior": 704000.00, "inBalance": false }
}
```

Normalisations shown: amounts to 2 decimals; `1200`+`1210` grouped to "Trade receivables" (current `880250.00`); movement `880250 − 665000 = 215250.00`, movement % `215250 ÷ 665000 = 32.4%` → `Focus` (> 25% and > performance materiality `37,500`); "Other receivables" `5.1%` → no flag. (`inBalance:false` here because only the receivables extract is shown, not a full TB.)

---

## Validation checklist

- [ ] Both CY and PY balances read; every account mapped to a caption (no account dropped)
- [ ] Grouping map confirmed or inferred mapping flagged for reviewer
- [ ] Sign convention stated and applied consistently
- [ ] Caption subtotals = Σ grouped accounts; movement and movement % recomputed
- [ ] Focus flag set where \|balance\| > performance materiality or \|movement %\| ≥ 25%
- [ ] Summary ties to the TB net; `inBalance` reflects the recomputed total
- [ ] Amounts dot-decimal 2dp; CSV and JSON agree

---

*Last updated: 2026-06-23 — verify the engagement grouping map, sign convention and materiality thresholds before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build an ISA 530 Audit Sampling Plan (MUS)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c3c66440-5021-45b2-8e51-1cb13e7ff4ef`

Convert a population and risk parameters into a monetary-unit (MUS) audit sampling plan (JSON) — sample size, sampling interval, systematic monetary selections with the item each hits, and top-stratum certainty items, all recomputed with the arithmetic shown; ISA 530 / AU-C 530 aligned with a worked example


**Full skill instructions — Build an ISA 530 Audit Sampling Plan (MUS):**

# Build an ISA 530 Audit Sampling Plan (Monetary-Unit Sampling)

## Skill: Convert a population and risk parameters into a monetary-unit sampling plan with selections

**Region:** Global (region-neutral, ISA 530 / AU-C 530 aligned)
**Category:** Audit & Assurance — audit sampling
**Does:** Takes a population (a transaction or balance listing with amounts) and the sampling parameters (tolerable misstatement, expected misstatement, confidence) and produces a **monetary-unit (MUS) sampling plan** (JSON) — sample size, sampling interval, the systematic monetary selections with the item each hits, and the top-stratum (≥ interval) items selected with certainty.
**Schema version:** Generic MUS plan schema (ISA 530 aligned); deterministic given a fixed random start.

> The AI computes the plan and the selections; it does **not** evaluate results or project misstatement (that is a separate step once the sample is tested). Parameters must be set by the engagement team. The AI recomputes every figure and shows the arithmetic.

---

## When this applies

- Substantive tests of details where MUS (probability-proportional-to-size) is the chosen method — typically tests for overstatement of a balance (receivables, additions, payments).
- Output is one sampling plan: parameters, sample size, interval, and the list of selected items with the monetary hit point.
- Excluded: classical variables and attribute sampling, and the evaluation/projection step after testing.

---

## Build procedure

1. **Read the source.** Accept the population as CSV/JSON (item id, description, book amount) plus parameters: tolerable misstatement (TM), expected misstatement (EM), and confidence level (or risk of incorrect acceptance). Parse all rows in a stable order.
2. **Extract & validate parameters.** Confirm TM, EM and confidence are present and `EM < TM`. If a parameter is missing, **stop and ask** — never assume a confidence factor.
3. **Compute the plan.** Population value = Σ book amounts. Reliability (confidence) factor R from the standard Poisson table (see code tables). Sample size n = `R × Population ÷ (TM − EM × expansion)` (basic MUS form below). Sampling interval SI = `Population ÷ n`.
4. **Select.** Separate top-stratum items (book amount ≥ SI) — selected with certainty. For the remaining population, apply systematic monetary selection from a random start `0 ≤ start < SI`, stepping by SI through the cumulative book amount; record which item each monetary hit lands in.
5. **Emit the plan.** Produce JSON per *Document structure*, listing parameters, computed plan and every selection.
6. **Validate.** Run the *Validation checklist*; confirm interval × sample size ≈ population and no high-value item escapes selection.

---

## Source → sampling plan field map

| From the source | → Target field |
|---|---|
| Engagement / population name | `meta.entity`, `meta.population` |
| Tolerable misstatement | `params.tolerableMisstatement` |
| Expected misstatement | `params.expectedMisstatement` |
| Confidence / RIA | `params.confidence`, `params.reliabilityFactor` |
| Σ book amounts | `plan.populationValue` |
| Computed sample size | `plan.sampleSize` |
| Sampling interval | `plan.samplingInterval` |
| Random start | `plan.randomStart` |
| High-value items | `selections[].certainty = true` |
| Each selected item | `selections[]` (itemId, amount, hitAmount) |

---

## Document structure

```
SamplingPlan
├── meta (entity, population, periodEnd, method: "MUS")
├── params (tolerableMisstatement, expectedMisstatement, confidence, reliabilityFactor)
├── plan
│   ├── populationValue / populationCount
│   ├── sampleSize
│   ├── samplingInterval
│   └── randomStart
└── selections[]  (1..n)
    ├── itemId / description / amount
    ├── hitAmount       (cumulative monetary point selected; "" for certainty items)
    └── certainty       (true if amount >= samplingInterval)
```

---

## Code tables

### Reliability (confidence) factors — zero expected errors, Poisson

| Confidence | Risk of incorrect acceptance | Reliability factor R |
|---|---|---|
| `99%` | 1% | `4.61` |
| `95%` | 5% | `3.00` |
| `90%` | 10% | `2.31` |
| `85%` | 15% | `1.90` |
| `80%` | 20% | `1.61` |

(Use the firm's table; factors increase when expected misstatement > 0.)

---

## Calculation rules

- **Population value** = Σ book amounts (overstatement testing assumes positive amounts; segregate credits/zeros and ask if material).
- **Sample size** n = `ceil( R × PopulationValue ÷ (TM − (EM × 1.6)) )` — the EM expansion factor `1.6` is the common default; confirm the firm's factor.
- **Sampling interval** SI = `PopulationValue ÷ n`, 2 decimals.
- **Top stratum:** any item with `amount ≥ SI` is selected with certainty and removed before systematic selection.
- **Systematic selection:** monetary hits at `start, start+SI, start+2·SI, …`; the item is the one whose cumulative book amount first reaches the hit. `0 ≤ start < SI`.
- Recompute every value; an item can be hit once (certainty) — do not double-count.

---

## Worked example (end-to-end)

### Input — population + parameters

```
Population: Trade receivables ledger, 6 customers, as at 2025-12-31
Parameters: Tolerable misstatement = 50,000 ; Expected misstatement = 5,000 ; Confidence = 95%
Item, Customer,        Amount
R-01, Acme Wholesale,  142500.00
R-02, Borealis Foods,   31000.00
R-03, Crest Retail,     18750.00
R-04, Delta Supplies,    9600.00
R-05, Echo Pharma,       7200.00
R-06, Forge Tools,       3950.00
```

### After extraction + normalization (intermediate)

```json
{
  "params": { "tolerableMisstatement": 50000, "expectedMisstatement": 5000, "confidence": "95%", "reliabilityFactor": 3.00 },
  "population": { "value": 213000.00, "count": 6 }
}
```

### Output — sampling plan (JSON)

```json
{
  "meta": { "entity": "Northwind Trading Ltd", "population": "Trade receivables ledger",
            "periodEnd": "2025-12-31", "method": "MUS" },
  "params": { "tolerableMisstatement": 50000.00, "expectedMisstatement": 5000.00,
              "confidence": "95%", "reliabilityFactor": 3.00, "expansionFactor": 1.6 },
  "plan": { "populationValue": 213000.00, "populationCount": 6,
            "sampleSize": 16, "samplingInterval": 13312.50, "randomStart": 4200.00 },
  "selections": [
    { "itemId": "R-01", "description": "Acme Wholesale", "amount": 142500.00, "hitAmount": "", "certainty": true },
    { "itemId": "R-02", "description": "Borealis Foods", "amount": 31000.00, "hitAmount": "", "certainty": true },
    { "itemId": "R-03", "description": "Crest Retail", "amount": 18750.00, "hitAmount": "", "certainty": true },
    { "itemId": "R-04", "description": "Delta Supplies", "amount": 9600.00, "hitAmount": 178500.00, "certainty": false },
    { "itemId": "R-05", "description": "Echo Pharma", "amount": 7200.00, "hitAmount": 191750.00, "certainty": false }
  ]
}
```

Normalisations shown: population value `Σ = 213,000.00`; sample size `n = ceil(3.00 × 213000 ÷ (50000 − 5000×1.6)) = ceil(639000 ÷ 42000) = ceil(15.21) = 16`; interval `SI = 213000 ÷ 16 = 13312.50`; items ≥ `13,312.50` (R-01, R-02, R-03) selected with certainty and removed; systematic monetary selection from random start `4,200.00` steps through the remaining cumulative amounts (R-04 reached at cumulative `≈178,500`, R-05 at `≈191,750`). Every amount recomputed from the listing.

---

## Validation checklist

- [ ] Population read in a stable order; amounts 2dp; credits/zeros segregated and queried if material
- [ ] TM, EM and confidence all supplied; `EM < TM`; reliability factor taken from the firm's table (not invented)
- [ ] Sample size = `ceil(R × Pop ÷ (TM − EM × expansion))`; arithmetic shown
- [ ] Sampling interval = Pop ÷ n; random start within `[0, SI)`
- [ ] Every item ≥ interval selected with certainty and excluded from systematic selection
- [ ] Systematic hits stepped by interval; each mapped to the correct item via cumulative amount
- [ ] No double-counting; plan reconciles (interval × n ≈ population)

---

*Last updated: 2026-06-23 — verify the firm's reliability and expansion factors and confirm MUS is appropriate (overstatement testing of positive balances) before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an ISA 505 External Confirmation Request & Log

**Type:** Skill  
**Region:** universal  
**Skill ID:** `3bcf89d1-d251-4328-8b77-09052da66284`

Convert a confirmation population (bank, receivables, payables, loans, legal) into positive external-confirmation request letters plus a control log (CSV + JSON) that tracks each request from dispatch to reply and reconciles confirmed vs. recorded balances; ISA 505 / AU-C 505 aligned with a worked example


**Full skill instructions — Build an ISA 505 External Confirmation Request & Log:**

# Build an ISA 505 External Confirmation Request and Control Log

## Skill: Convert a confirmation population into request letters and a control log

**Region:** Global (region-neutral, ISA 505 / AU-C 505 aligned)
**Category:** Audit & Assurance — external confirmations
**Does:** Takes a population of balances to confirm (bank, trade receivables, trade payables, loans, legal) and produces ready-to-send **external confirmation request letters** plus a **control log** (CSV + JSON) that tracks each request from dispatch to reply and reconciles the confirmed amount to the recorded balance.
**Schema version:** Generic confirmation-control schema (ISA 505 / AU-C 505 aligned); letters follow the positive-confirmation convention.

> The AI drafts the confirmation requests and the tracking log. The auditor maintains control over sending and receiving (ISA 505 requires the auditor, not the client, to control the process). Addresses and balances must be verified before dispatch; the AI asks if a counterparty address is missing.

---

## When this applies

- Audit fieldwork requiring external confirmation of bank balances, receivables, payables, loans or legal matters.
- Output is one letter per counterparty (positive confirmation) and one control-log row per request.
- Excluded: negative confirmations design rationale and non-response alternative procedures (note them, but the AI does not perform them).

---

## Build procedure

1. **Read the source.** Accept a confirmation population (CSV/JSON: counterparty, type, recorded balance, address/contact) and engagement header (entity, period-end, audit firm, return address). Parse all rows.
2. **Extract & classify.** For each row determine the confirmation `type` (bank / AR / AP / loan / legal) and the recorded amount as at period-end. If a counterparty has no address, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. Amounts → 2 decimals with currency code. Assign a stable `confId` (`TYPE-NN`).
4. **Generate letters.** For each request, fill the positive-confirmation template with entity, counterparty, period-end and recorded balance; request the counterparty confirm or dispute directly to the auditor.
5. **Build the control log.** One row per request: sent date, due date, status, reply date, confirmed amount, difference vs. recorded, and a reconciliation note.
6. **Reconcile & validate.** Difference = confirmed − recorded; flag any non-zero difference for follow-up. Run the *Validation checklist*.

---

## Source → confirmation field map

| From the source | → Target field |
|---|---|
| Audit client / period-end | `meta.entity`, `meta.periodEnd` |
| Audit firm / return address | `meta.auditor`, `meta.returnAddress` |
| Counterparty name | `requests[].counterparty` |
| Confirmation type | `requests[].type` |
| Counterparty address | `requests[].address` |
| Recorded balance | `requests[].recorded` |
| Currency | `requests[].currency` |
| Sent / due / reply dates | `requests[].sent`, `dueDate`, `replyDate` |
| Confirmed amount | `requests[].confirmed` |
| Difference | `requests[].difference` |
| Status | `requests[].status` |

---

## Document structure

```
ConfirmationBatch
├── meta (entity, periodEnd, auditor, returnAddress)
├── requests[]  (1..n)
│   ├── confId           (TYPE-NN, e.g. BANK-01)
│   ├── type             (Bank | AR | AP | Loan | Legal)
│   ├── counterparty / address
│   ├── recorded / currency
│   ├── sent / dueDate / replyDate
│   ├── confirmed / difference
│   └── status           (Sent | Replied-Agreed | Replied-Exception | No-reply)
└── letters[]            (rendered letter text, one per request)
```

---

## Code tables

### Confirmation type (`type`)

| Code | Confirms |
|---|---|
| `Bank` | Cash balances, loans, securities, guarantees held |
| `AR` | Trade receivable balance owed by a customer |
| `AP` | Trade payable balance owed to a supplier |
| `Loan` | Loan principal, interest, covenants |
| `Legal` | Pending litigation / claims (to legal counsel) |

### Status (`status`)

| Status | Meaning |
|---|---|
| `Sent` | Dispatched, awaiting reply |
| `Replied-Agreed` | Reply received, confirmed = recorded |
| `Replied-Exception` | Reply received, difference to resolve |
| `No-reply` | Past due — perform alternative procedures |

---

## Calculation rules

- **Difference** = `confirmed − recorded` (per request), 2 decimals; `0.00` for an agreed reply, blank until a reply is received.
- **Response rate** = replies received ÷ requests sent; **coverage** = Σ recorded confirmed ÷ population balance. Recompute on every refresh.
- A `Replied-Exception` (difference ≠ 0) is never closed automatically — it carries a reconciliation note for follow-up.

---

## Worked example (end-to-end)

### Input — confirmation population

```
Audit client: Northwind Trading Ltd | Year-end: 2025-12-31
Auditor: Verity Audit LLP, 1 Exchange Sq, return to Audit Team
Counterparty,            Type, Balance,   Cur, Address
First National Bank,     Bank, 320400.00, USD, "PO Box 11, Metropolis"
Acme Wholesale Inc,      AR,    142500.00, USD, "5 Dock Rd, Portside"
```

### After extraction + normalization (intermediate)

```json
{
  "periodEnd": "2025-12-31",
  "requests": [
    { "type": "Bank", "counterparty": "First National Bank", "recorded": 320400.00, "currency": "USD" },
    { "type": "AR", "counterparty": "Acme Wholesale Inc", "recorded": 142500.00, "currency": "USD" }
  ]
}
```

### Output — control log (JSON) + sample letter

```json
{
  "meta": { "entity": "Northwind Trading Ltd", "periodEnd": "2025-12-31",
            "auditor": "Verity Audit LLP", "returnAddress": "1 Exchange Sq, attn: Audit Team" },
  "requests": [
    { "confId": "BANK-01", "type": "Bank", "counterparty": "First National Bank",
      "address": "PO Box 11, Metropolis", "recorded": 320400.00, "currency": "USD",
      "sent": "2026-01-12", "dueDate": "2026-01-26", "replyDate": null,
      "confirmed": null, "difference": null, "status": "Sent" },
    { "confId": "AR-01", "type": "AR", "counterparty": "Acme Wholesale Inc",
      "address": "5 Dock Rd, Portside", "recorded": 142500.00, "currency": "USD",
      "sent": "2026-01-12", "dueDate": "2026-01-26", "replyDate": null,
      "confirmed": null, "difference": null, "status": "Sent" }
  ]
}
```

```
[Verity Audit LLP letterhead — return to: 1 Exchange Sq, attn: Audit Team]
2026-01-12

First National Bank
PO Box 11, Metropolis

Dear Sir/Madam,

Re: Northwind Trading Ltd — audit confirmation as at 31 December 2025

Our auditors are conducting an audit of the financial statements of Northwind
Trading Ltd. Please confirm directly to Verity Audit LLP at the return address
above the balances and facilities held by your institution for the above
customer as at 31 December 2025, including all current, deposit and loan
accounts, securities held, and any guarantees or liens.

Our records show a cash balance of USD 320,400.00. Please indicate whether you
agree and provide details of any differences. This request is made by the
customer; your reply should be sent only to the auditor.

Yours faithfully,
For and on behalf of Northwind Trading Ltd
```

Normalisations shown: balances to 2 decimals with currency `USD`; `confId` assigned `BANK-01` / `AR-01`; due date = sent `2026-01-12` + 14 days → `2026-01-26`; `confirmed`/`difference` left null until a reply arrives; the letter directs the reply to the auditor (ISA 505 control).

---

## Validation checklist

- [ ] Every population row has a counterparty, type, recorded balance and address (AI asked where address missing)
- [ ] Letters direct the reply to the auditor's return address, not the client (ISA 505 control)
- [ ] Each request has a `confId`, sent date and due date
- [ ] Difference = confirmed − recorded computed once a reply is logged; exceptions flagged, not auto-closed
- [ ] Response rate and coverage recomputed; non-replies marked for alternative procedures
- [ ] Dates `YYYY-MM-DD`; amounts 2dp with currency; CSV and JSON agree

---

*Last updated: 2026-06-23 — verify counterparty addresses and the firm confirmation template; bank confirmations may require a standard form (e.g. a banker's confirmation letter).*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an Audit PBC (Prepared-by-Client) Request List

**Type:** Skill  
**Region:** universal  
**Skill ID:** `752c576b-d4b2-4acf-aed2-22191af9b95e`

Convert engagement scope, a trial balance and the prior-year file into a structured PBC request list (CSV + JSON) — one row per requested item mapped to the FS area, assertion and client owner, with priorities, due dates and a status tracker; ISA 230/300 aligned with a worked example


**Full skill instructions — Build an Audit PBC (Prepared-by-Client) Request List:**

# Build an Audit PBC (Prepared-by-Client) Request List

## Skill: Convert engagement scope and a trial balance into a structured PBC request list

**Region:** Global (region-neutral, ISA / GAAS aligned)
**Category:** Audit & Assurance — PBC (Prepared-by-Client) request list
**Does:** Takes the engagement scope, period-end trial balance and prior-year file and produces a structured **PBC request list** (CSV + JSON) — one row per requested item, mapped to the financial-statement area, assertion and responsible client owner, with due dates and a status tracker the engagement team can issue and chase.
**Schema version:** Generic audit-data-request schema (aligns with ISA 230 audit documentation and ISA 300 planning); not a regulator-filed format.

> The AI builds the *request list* an external auditor sends the client at planning. It does not perform the audit or conclude on any balance. Items, due dates and owners must be confirmed by the engagement leader before issue; partner/manager sign-off on scope is assumed.

---

## When this applies

- An external (statutory) audit or a review engagement at planning stage, where the team must request supporting documents from the client.
- Output is one PBC list covering every material FS area plus standing items (minutes, agreements, confirmations, IT access).
- Excluded: the substantive testing itself, and tax-authority audit data files (see the region's SAF-T / e-audit skills).

---

## Build procedure

1. **Read the source.** Accept the engagement scope (entity, period, framework, materiality), a trial balance (CSV/JSON), and optionally last year's PBC list or FS. Parse FS captions and balances.
2. **Derive requested items.** For each material FS area (cash, receivables, inventory, fixed assets, payables, debt, equity, revenue, payroll, tax) generate the standard supporting items (lead schedule, reconciliations, ageing, agreements, confirmations). Add standing items (board/shareholder minutes, statutory registers, related-party listing, going-concern support, subsequent-events, IT/system access). If the framework or period-end is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. One item per row with a stable `ItemID` (`AREA-NN`). Map each item to an FS area code, the relevant assertion(s), a format (e.g. PDF, Excel, system export) and a client owner.
4. **Prioritize & schedule.** Flag items on the critical path (confirmations, inventory count instructions) as `Priority = High`; set `DueDate` relative to fieldwork start.
5. **Emit the list.** Produce the CSV (issue-ready) and the JSON (for tracking tools) per the *Document structure* section.
6. **Validate.** Run the *Validation checklist*; confirm every material TB area maps to at least one request.

---

## Source → PBC list field map

| From the source | → Target field |
|---|---|
| Engagement entity / period / framework | `meta.entity`, `meta.periodEnd`, `meta.framework` |
| Planning materiality | `meta.materiality` |
| TB account / caption | `items[].fsArea`, `items[].caption` |
| Standard supporting doc for the area | `items[].request` |
| Relevant assertion(s) | `items[].assertions` |
| Expected file format | `items[].format` |
| Client contact | `items[].owner` |
| Fieldwork start − lead time | `items[].dueDate` |
| Critical-path flag | `items[].priority` |
| Received / outstanding | `items[].status` |

Repeat `items[]` for every requested document.

---

## Document structure

```
PBCList
├── meta (entity, periodEnd, framework, materiality, fieldworkStart, preparedBy)
└── items[]  (1..n)
    ├── itemId          (AREA-NN, e.g. REC-01)
    ├── fsArea          (FS area code — see code tables)
    ├── caption         (FS line / topic)
    ├── request         (the document requested)
    ├── assertions[]    (E, C, RO, VA, PD, CO …)
    ├── format          (PDF | Excel | System export | Original)
    ├── owner           (client responsible person)
    ├── priority        (High | Normal)
    ├── dueDate         (YYYY-MM-DD)
    └── status          (Requested | Received | Outstanding | N/A)
```

The CSV mirrors `items[]`, one row per item, with the `meta` block carried as a header comment or a separate tab.

---

## Code tables

### FS area codes (`fsArea`)

| Code | Area |
|---|---|
| `CASH` | Cash & bank |
| `REC` | Trade & other receivables |
| `INV` | Inventory |
| `FA` | Property, plant & equipment / intangibles |
| `AP` | Trade & other payables |
| `DEBT` | Borrowings & leases |
| `EQ` | Equity & reserves |
| `REV` | Revenue |
| `PAY` | Payroll & employee benefits |
| `TAX` | Income & indirect tax |
| `GEN` | Entity-level / standing items |

### Assertion codes (`assertions`)

| Code | Assertion |
|---|---|
| `E` | Existence / occurrence |
| `C` | Completeness |
| `RO` | Rights & obligations |
| `VA` | Valuation / accuracy |
| `PD` | Presentation & disclosure |
| `CO` | Cut-off |

---

## Calculation rules

- **Coverage check:** every TB account whose absolute balance ≥ planning materiality must map to at least one PBC item; list any uncovered material account as a gap rather than dropping it.
- **Due date** = `fieldworkStart` − lead time (High priority: 10 business days before; Normal: 5). Express as a calendar date in `YYYY-MM-DD`.
- **Status rollup:** `% complete` = received items ÷ total items; recompute on every refresh — do not carry a stale figure.

---

## Worked example (end-to-end)

### Input — engagement scope + trial-balance extract

```
Entity: Northwind Trading Ltd  |  Year-end: 2025-12-31  |  Framework: IFRS
Planning materiality: 50,000  |  Fieldwork start: 2026-03-02
Trial balance (extract):
  1000 Cash at bank ............ 320,400 Dr
  1200 Trade receivables ....... 880,250 Dr
  1400 Inventory .............. 1,150,000 Dr
  4000 Revenue ............... 6,420,000 Cr
Client contacts: Finance Manager = A. Stone; Treasury = R. Patel
```

### After extraction + normalization (intermediate)

```json
{
  "entity": "Northwind Trading Ltd",
  "periodEnd": "2025-12-31",
  "framework": "IFRS",
  "materiality": 50000,
  "fieldworkStart": "2026-03-02",
  "materialAreas": ["CASH", "REC", "INV", "REV"]
}
```

### Output — PBC list (JSON)

```json
{
  "meta": {
    "entity": "Northwind Trading Ltd",
    "periodEnd": "2025-12-31",
    "framework": "IFRS",
    "materiality": 50000,
    "fieldworkStart": "2026-03-02",
    "preparedBy": "Engagement team"
  },
  "items": [
    { "itemId": "CASH-01", "fsArea": "CASH", "caption": "Cash at bank",
      "request": "Year-end bank reconciliations for all accounts", "assertions": ["E", "VA"],
      "format": "Excel", "owner": "R. Patel", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "CASH-02", "fsArea": "CASH", "caption": "Cash at bank",
      "request": "List of all bank accounts for confirmation requests", "assertions": ["E", "C", "RO"],
      "format": "Excel", "owner": "R. Patel", "priority": "High", "dueDate": "2026-02-16", "status": "Requested" },
    { "itemId": "REC-01", "fsArea": "REC", "caption": "Trade receivables",
      "request": "Aged receivables listing reconciled to the GL", "assertions": ["E", "VA", "CO"],
      "format": "System export", "owner": "A. Stone", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "INV-01", "fsArea": "INV", "caption": "Inventory",
      "request": "Stock count instructions and final count sheets", "assertions": ["E", "C", "VA"],
      "format": "PDF", "owner": "A. Stone", "priority": "High", "dueDate": "2026-02-16", "status": "Requested" },
    { "itemId": "REV-01", "fsArea": "REV", "caption": "Revenue",
      "request": "Revenue by month with cut-off detail around year-end", "assertions": ["C", "CO", "VA"],
      "format": "Excel", "owner": "A. Stone", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "GEN-01", "fsArea": "GEN", "caption": "Governance",
      "request": "Board and shareholder minutes for the period and to date", "assertions": ["PD"],
      "format": "PDF", "owner": "A. Stone", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" }
  ]
}
```

Normalisations shown: year-end `2025-12-31` kept ISO; due dates derived from fieldwork start `2026-03-02` (High = −10 business days → `2026-02-16`; Normal = −5 → `2026-02-23`); every material TB area (`CASH`, `REC`, `INV`, `REV`) maps to ≥1 item; standing governance item added under `GEN`.

---

## Validation checklist

- [ ] All required scope fields extracted (entity, period-end, framework, materiality); AI asked about anything missing
- [ ] Every TB account ≥ materiality maps to at least one PBC item (coverage gap flagged, never dropped)
- [ ] Each item has an `itemId`, `fsArea`, assertion(s), format, owner, priority and `dueDate`
- [ ] Standing items present (minutes, statutory registers, related parties, going concern, subsequent events, IT access)
- [ ] Critical-path items (confirmations, inventory count) flagged `High` with earlier due dates
- [ ] Dates normalised to `YYYY-MM-DD`; due dates consistent with fieldwork start
- [ ] CSV and JSON agree row-for-row; status rollup recomputed

---

*Last updated: 2026-06-23 — verify the engagement's framework, materiality basis and firm PBC template; assertion sets vary by methodology.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Audit & Assurance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
