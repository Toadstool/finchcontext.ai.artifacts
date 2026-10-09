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
4. **Compute.** Per caption: current total, prior total, movement = current − prior, movement % = movement ÷ |prior| (blank if prior = 0). Flag `|current| > performance materiality` or `|movement %| ≥ 25%` for focus.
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
      "movement": 2000.00, "movementPct": 5.1, "flag": "Focus",
      "lines": [
        { "account": "1250", "description": "Prepayments", "current": 41000.00, "prior": 39000.00 }
      ] }
  ],
  "summary": { "totalCurrent": 921250.00, "totalPrior": 704000.00, "inBalance": false }
}
```

Normalisations shown: amounts to 2 decimals; `1200`+`1210` grouped to "Trade receivables" (current `880250.00`); movement `880250 − 665000 = 215250.00`, movement % `215250 ÷ 665000 = 32.4%` → `Focus` (> 25% and > performance materiality `37,500`); "Other receivables" `5.1%` (< 25%) but `41,000` > performance materiality `37,500` → `Focus`. (`inBalance:false` here because only the receivables extract is shown, not a full TB.)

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

*Last updated: 2026-09-27 — verify the engagement grouping map, sign convention and materiality thresholds before use.*
