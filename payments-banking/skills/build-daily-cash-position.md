# Build a Daily Group Cash Position from Bank Reports

## Skill: Consolidate every account's bank report into one dated, FX-converted group cash position with funding actions

**Region:** Global (bank-format agnostic — ISO 20022, BAI2, MT940)
**Category:** Treasury — daily cash positioning / liquidity management
**Does:** Takes the parsed output of one or more bank reports (camt.052 intraday, camt.053 end-of-day, BAI2, MT940) plus the account master and the day's known treasury flows, and produces a single **dated group cash position**: per-account opening / booked / pending / projected closing balances, an FX-converted group total, target-balance variances, and the concrete funding, sweep and investment actions the day needs.
**Schema version:** `cash-position v1`

> The AI consolidates and recomputes; it does not connect to your banks, move money, or execute a sweep. Balances are only as current as the report you paste — always state the report's as-of timestamp on the output and re-run after the last intraday feed of the day before acting on a funding decision.

---

## When this applies

- **The 9 a.m. cash position** — the treasury analyst's first task of the day: what is in every account, in every currency, right now.
- **Funding a payment run** — proving the disbursement account will cover today's outgoing file before it is released.
- **Sweep and concentration decisions** — moving balances to and from the header account against per-account target balances.
- **Multi-bank, multi-currency groups** — where each bank sends a different format and nothing consolidates them.

---

## Position procedure

1. **Read the sources.** Accept any mix of: parsed statement datasets (the JSON produced by the camt.053 / camt.052 / MT940 / BAI2 parsing skills), raw bank reports, CSV balance downloads, or pasted balance figures. Also accept an **account master** (account ID, bank, currency, entity, account type, target balance) and a **known-flows** list (payment run to be released today, expected receipts, payroll, tax debits, intercompany transfers, loan draws/repayments).
2. **Establish the as-of moment.** Every source carries a timestamp or a statement date. Record the *earliest* as-of across all accounts as the position's `staleness.oldestSource` — a position is only as fresh as its stalest account. If any in-scope account has no report at all, list it in `gaps[]`; never treat a missing account as zero.
3. **Normalize each account.** For each account resolve: `openingBooked` (OPBD / prior-day closing), `bookedMovement` (Σ signed booked entries today), `pendingMovement` (Σ signed entries with status PDNG / memo / float), and `currentBooked` = opening + booked movement. Sign credits `+` and debits `−` once, at this step, and never re-sign later.
4. **Layer the known flows.** Add flows that the bank has not yet reported but that are certain today — the released payment file, the direct-debit collection, the payroll debit — as `knownFlows[]` with a source reference. Each flow carries a `certainty` of `committed` (file already sent to the bank) or `expected` (forecast, not yet instructed). Only `committed` flows feed the projected closing balance; `expected` flows are shown separately so the analyst can see both.
5. **Compute the projected closing balance.** `projectedClosing = currentBooked + pendingMovement + Σ committed knownFlows`. Compute per account, per currency, then per entity.
6. **Convert to the group currency.** Apply the supplied FX rate table (one rate per currency pair, with its own as-of). If a rate is missing for a currency in scope, **stop and ask** — never substitute a rate from memory or from another day. Record `rateUsed` and `rateAsOf` for every converted line.
7. **Test each account against its target.** `targetVariance = projectedClosing − targetBalance`. A negative variance on a disbursement account is a funding requirement; a positive variance above the tolerance on an operating account is sweepable cash.
8. **Derive the actions.** Turn the variances into a concrete, ordered action list: fund X from the header account, sweep Y to concentration, place Z on overnight deposit, draw on the revolver. Each action names the source account, the destination account, the amount, the currency and the cut-off time it must be instructed by.
9. **Reconcile and emit.** Re-derive the group total from the per-account lines (never from a printed subtotal), check every arithmetic invariant in *Calculation rules*, and emit the `cash-position v1` JSON per the worked example.

---

## Source → cash-position field map

| From the source | → Output field |
|---|---|
| Account master: account identifier / IBAN | `accounts[].accountId` |
| Account master: bank name, BIC | `accounts[].bank`, `accounts[].bic` |
| Account master: currency | `accounts[].currency` |
| Account master: legal entity | `accounts[].entity` |
| Account master: account type (operating / disbursement / collection / header) | `accounts[].type` |
| Account master: target balance | `accounts[].targetBalance` |
| Statement `OPBD` / prior-day `CLBD` | `accounts[].openingBooked` |
| Σ signed booked entries | `accounts[].bookedMovement` |
| Σ signed pending / memo entries | `accounts[].pendingMovement` |
| Statement / report timestamp | `accounts[].asOf` |
| Payment run control total (from the payment-run proposal) | `knownFlows[].amount` where `type = "disbursement"` |
| Direct-debit collection file total | `knownFlows[].amount` where `type = "collection"` |
| FX rate table | `fx[].rate`, `fx[].asOf` |

---

## Output structure

```
cash-position v1
├── header        (positionDate, groupCurrency, preparedAt, staleness)
├── accounts[]    (one per bank account: balances, movements, target variance)
├── knownFlows[]  (committed / expected flows not yet on a bank report)
├── byCurrency[]  (per-currency subtotals, before and after FX conversion)
├── group         (projected closing in the group currency, headroom)
├── actions[]     (funding / sweep / investment instructions with cut-offs)
├── gaps[]        (in-scope accounts with no report today)
└── checks        (the arithmetic invariants, each true/false)
```

---

## Code tables

### Account type

| Code | Meaning |
|---|---|
| `operating` | Day-to-day receipts and payments |
| `disbursement` | Funded to cover an outgoing payment file (often zero-balance) |
| `collection` | Receives customer payments / direct-debit collections |
| `header` | Concentration / master account the group sweeps to |
| `restricted` | Escrow, client money, or otherwise not available to the group |

### Flow certainty

| Code | Meaning | Feeds projected closing? |
|---|---|---|
| `committed` | Instructed to the bank; the debit/credit will land today | Yes |
| `expected` | Forecast only; not yet instructed | No — shown separately |

### Action type

| Code | Meaning |
|---|---|
| `fund` | Move cash *into* an account short of its target |
| `sweep` | Move surplus cash *out* to the header account |
| `invest` | Place surplus on overnight / term deposit |
| `borrow` | Draw on a revolver or overdraft to cover a shortfall |
| `hold` | No action; variance within tolerance |

---

## Calculation rules

- **Current booked** = `openingBooked + bookedMovement`, per account, 2 decimals in the account currency.
- **Projected closing** = `currentBooked + pendingMovement + Σ committed knownFlows` for that account.
- **Target variance** = `projectedClosing − targetBalance`. Negative = shortfall.
- **Currency subtotal** = Σ `projectedClosing` of every account in that currency. Recompute from the account rows; never copy a bank's own multi-account subtotal.
- **Group total** = Σ (currency subtotal × FX rate to the group currency), each conversion rounded to 2 decimals *after* multiplication, then summed.
- **Available headroom** = group total − Σ `projectedClosing` of `restricted` accounts. Restricted cash is never counted as available.
- **Funding amount** = |target variance| for a shortfall, rounded *up* to the account's clearing unit (whole currency units unless the bank states otherwise) — never fund short.
- Every derived total is recomputed from the account rows. If a figure printed on a bank report disagrees with the recomputed one, emit both and flag the discrepancy; do not silently prefer either.

---

## Worked example (end-to-end)

### Input — three parsed bank reports, an account master and today's known flows

```
ACCOUNT MASTER
acct        bank        ccy  entity            type          target
DE89...3000 Deutsche    EUR  Kestrel GmbH      operating     250000.00
GB29...9876 Barclays    GBP  Kestrel UK Ltd    disbursement  0.00
US...441122 Citibank    USD  Kestrel Inc       collection    100000.00

BANK REPORTS (parsed)
DE89...3000  camt.053 2026-08-28  OPBD 412 300.55  booked +38 100.00 / −96 420.10   as-of 2026-08-28T07:05Z
GB29...9876  camt.052 intraday    OPBD   0.00      booked +0.00 / −0.00  pending −0.00  as-of 2026-08-28T08:40Z
US...441122  BAI2     2026-08-27  OPBD 187 044.20  booked +94 610.00 / −12 000.00     as-of 2026-08-27T23:00Z

KNOWN FLOWS TODAY
- GBP payment run PR-2608 released to Barclays, control total 214 806.40 (file already sent)
- EUR direct-debit collection pain.008 lodged, 61 500.00, value date tomorrow (not today)
- USD payroll debit 78 400.00, instructed to Citibank this morning

FX (as of 2026-08-28T08:00Z, group currency EUR): GBP/EUR 1.1720, USD/EUR 0.9055
```

### After normalization (intermediate)

| Account | Ccy | Opening | Booked | Pending | Current | Committed flows | Projected |
|---|---|---|---|---|---|---|---|
| DE89…3000 | EUR | 412 300.55 | −58 320.10 | 0.00 | 353 980.45 | 0.00 | 353 980.45 |
| GB29…9876 | GBP | 0.00 | 0.00 | 0.00 | 0.00 | −214 806.40 | −214 806.40 |
| US…441122 | USD | 187 044.20 | +82 610.00 | 0.00 | 269 654.20 | −78 400.00 | 191 254.20 |

The EUR collection is **not** a committed flow today: its value date is tomorrow, so it is carried as `expected` and excluded from the projected closing.

### Output — `cash-position v1`

```json
{
  "schema": "cash-position v1",
  "header": {
    "positionDate": "2026-08-28",
    "groupCurrency": "EUR",
    "preparedAt": "2026-08-28T09:15:00Z",
    "staleness": {
      "oldestSource": "2026-08-27T23:00:00Z",
      "oldestSourceAccount": "US...441122",
      "note": "US account is on a prior-day BAI2 report; intraday not yet received."
    }
  },
  "accounts": [
    {
      "accountId": "DE89370400440532013000",
      "bank": "Deutsche Bank",
      "bic": "DEUTDEFF",
      "currency": "EUR",
      "entity": "Kestrel GmbH",
      "type": "operating",
      "asOf": "2026-08-28T07:05:00Z",
      "openingBooked": 412300.55,
      "bookedMovement": -58320.10,
      "pendingMovement": 0.00,
      "currentBooked": 353980.45,
      "committedFlows": 0.00,
      "projectedClosing": 353980.45,
      "targetBalance": 250000.00,
      "targetVariance": 103980.45
    },
    {
      "accountId": "GB29BARC20040199998765",
      "bank": "Barclays",
      "bic": "BARCGB22",
      "currency": "GBP",
      "entity": "Kestrel UK Ltd",
      "type": "disbursement",
      "asOf": "2026-08-28T08:40:00Z",
      "openingBooked": 0.00,
      "bookedMovement": 0.00,
      "pendingMovement": 0.00,
      "currentBooked": 0.00,
      "committedFlows": -214806.40,
      "projectedClosing": -214806.40,
      "targetBalance": 0.00,
      "targetVariance": -214806.40
    },
    {
      "accountId": "US441122",
      "bank": "Citibank",
      "bic": "CITIUS33",
      "currency": "USD",
      "entity": "Kestrel Inc",
      "type": "collection",
      "asOf": "2026-08-27T23:00:00Z",
      "openingBooked": 187044.20,
      "bookedMovement": 82610.00,
      "pendingMovement": 0.00,
      "currentBooked": 269654.20,
      "committedFlows": -78400.00,
      "projectedClosing": 191254.20,
      "targetBalance": 100000.00,
      "targetVariance": 91254.20
    }
  ],
  "knownFlows": [
    {
      "id": "PR-2608",
      "type": "disbursement",
      "account": "GB29BARC20040199998765",
      "currency": "GBP",
      "amount": -214806.40,
      "certainty": "committed",
      "source": "payment-run proposal PR-2608 control total"
    },
    {
      "id": "PAYROLL-08",
      "type": "payroll",
      "account": "US441122",
      "currency": "USD",
      "amount": -78400.00,
      "certainty": "committed",
      "source": "payroll instruction sent 2026-08-28"
    },
    {
      "id": "DD-2026-08-29",
      "type": "collection",
      "account": "DE89370400440532013000",
      "currency": "EUR",
      "amount": 61500.00,
      "certainty": "expected",
      "source": "pain.008 lodged, value date 2026-08-29"
    }
  ],
  "byCurrency": [
    { "currency": "EUR", "projectedClosing": 353980.45, "rate": 1.0000, "rateAsOf": "2026-08-28T08:00:00Z", "inGroupCurrency": 353980.45 },
    { "currency": "GBP", "projectedClosing": -214806.40, "rate": 1.1720, "rateAsOf": "2026-08-28T08:00:00Z", "inGroupCurrency": -251753.10 },
    { "currency": "USD", "projectedClosing": 191254.20, "rate": 0.9055, "rateAsOf": "2026-08-28T08:00:00Z", "inGroupCurrency": 173180.68 }
  ],
  "group": {
    "projectedClosing": 275408.03,
    "restrictedCash": 0.00,
    "availableHeadroom": 275408.03
  },
  "actions": [
    {
      "type": "fund",
      "priority": 1,
      "from": "DE89370400440532013000",
      "to": "GB29BARC20040199998765",
      "amount": 214807.00,
      "currency": "GBP",
      "reason": "Disbursement account must cover payment run PR-2608 before release.",
      "cutOff": "2026-08-28T15:00Z (CHAPS same-day)"
    },
    {
      "type": "sweep",
      "priority": 2,
      "from": "US441122",
      "to": "DE89370400440532013000",
      "amount": 91254.20,
      "currency": "USD",
      "reason": "Collection account is 91 254.20 USD above its 100 000.00 target.",
      "cutOff": "2026-08-28T21:00Z"
    }
  ],
  "gaps": [],
  "checks": {
    "everyAccountHasAsOf": true,
    "currentEqualsOpeningPlusBooked": true,
    "currencySubtotalsRecomputed": true,
    "groupTotalEqualsSumOfConverted": true,
    "fxRateSuppliedForEveryCurrency": true,
    "fundingCoversEveryShortfall": true
  }
}
```

Transformations shown explicitly: `412 300.55 + (38 100.00 − 96 420.10)` → `353 980.45`; `−214 806.40 GBP × 1.1720` → `−251 753.10 EUR`; `191 254.20 USD × 0.9055` → `173 180.68 EUR`; group `353 980.45 − 251 753.10 + 173 180.68` → `275 408.03 EUR`. The GBP funding amount is rounded **up** from `214 806.40` to `214 807.00` so the disbursement account cannot be a penny short.

---

## Validation checklist

- [ ] Every in-scope account has either a report or an entry in `gaps[]` — no account silently treated as zero
- [ ] The position states its as-of moment, and the *stalest* source is named
- [ ] Credits/debits signed once, at normalization; no double-signing downstream
- [ ] `currentBooked = openingBooked + bookedMovement` holds for every account
- [ ] Only `committed` flows feed `projectedClosing`; `expected` flows shown separately
- [ ] An FX rate with its own as-of exists for every currency in scope (asked for, never assumed)
- [ ] Currency subtotals and the group total recomputed from account rows, not copied
- [ ] Restricted cash excluded from available headroom
- [ ] Every shortfall has a funding action, rounded up, with a stated cut-off time
- [ ] Any disagreement between a bank-printed total and the recomputed one is flagged, not hidden

---

*Last updated: 2026-08-30 — confirm each bank's intraday cut-off times and your own FX rate source before acting on a funding or sweep instruction produced from this position.*
