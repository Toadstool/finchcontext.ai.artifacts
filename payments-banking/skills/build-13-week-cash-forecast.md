# Build a 13-Week Rolling Cash Flow Forecast

## Skill: Convert AP, AR, payroll and debt schedules into a direct-method 13-week cash forecast with variance and covenant tests

**Region:** Global (direct-method treasury forecasting; not a statutory filing)
**Category:** Treasury — short-term liquidity forecasting
**Does:** Takes the opening cash position, the AP open-item list, the AR ageing, the payroll and tax calendar, the debt schedule and any recurring fixed outflows, and produces a **13-week direct-method rolling cash forecast**: weekly buckets of receipts and disbursements by category, a projected closing balance per week, variance against the prior forecast, and an explicit test of every week against the minimum-cash floor and any covenant headroom.
**Schema version:** `cash-forecast v1`

> The AI builds the forecast arithmetic from the schedules you supply. It does not predict customer behaviour: collection timing comes from the payment-history assumptions **you** provide, not from the model's intuition. Every assumption is written into the output so the forecast can be challenged, and a forecast is only usable when its opening balance ties to an actual bank position.

---

## When this applies

- **Weekly treasury cycle** — the rolling forecast refreshed every Monday against last week's actuals.
- **Covenant and liquidity monitoring** — proving the minimum-cash floor holds for the next quarter.
- **Deciding a payment run** — whether next week's proposed disbursements are affordable.
- **Lender, board or investor reporting** — the 13-week is the standard short-term liquidity artefact in refinancing and restructuring.

---

## Forecast procedure

1. **Read the sources.** Accept: an **opening cash position** (ideally the `cash-position v1` output, otherwise a stated bank balance with its date); an **AP open-item list** (vendor, invoice, amount, due date, terms, discount); an **AR ageing or open-item list** (customer, invoice, amount, due date, terms); a **payroll and tax calendar** (pay dates, amounts or a run-rate, payroll-tax and VAT/sales-tax due dates); a **debt schedule** (interest and principal dates); a **recurring outflow list** (rent, leases, insurance, utilities, subscriptions); and an optional **prior forecast** for variance.
2. **Anchor week 1.** Week 1 begins on the forecast start date; every week is a 7-day bucket labelled with its **start date** (ISO `YYYY-MM-DD`). Confirm with the user whether weeks run Monday–Sunday or on another convention — do not assume.
3. **Tie the opening balance.** The opening balance of week 1 must equal an *actual* bank figure as at the forecast start. If the supplied opening balance and the position report disagree, stop and surface the gap; a forecast built on an unreconciled opening balance is worthless.
4. **Bucket the receipts.** Each AR open item is placed in the week of its **expected collection date**, not its due date. The expected date = due date + the collection lag for that customer or ageing band, taken from the **user-supplied assumption table**. If no lag assumption is given, ask for one; never invent a payment pattern. Apply the supplied bad-debt / non-collection haircut per ageing band, and show the gross and the haircut separately.
5. **Bucket the disbursements.** Each AP item is placed in the week its payment is planned — normally the payment run that follows its due date, taking the early-payment discount only where the assumption table says the discount is being captured. Add payroll, payroll taxes, indirect tax, income tax instalments, debt service and recurring fixed outflows on their calendar dates. Capex and one-off items go in their own category, never buried in AP.
6. **Categorize.** Every line lands in exactly one forecast category (see *Code tables*) so the forecast rolls up the same way every week and week-on-week movements are comparable.
7. **Roll the balance.** `closing(w) = closing(w−1) + receipts(w) − disbursements(w)`, with `closing(0)` = the opening balance. Carry the balance forward across all 13 weeks; do not recompute each week independently from the opening balance.
8. **Test the floor and the facility.** For each week compute `headroom = closing + undrawnFacility − minimumCash`. Flag every week where headroom is negative or where the closing balance breaches the minimum-cash floor, and state the first breach week explicitly at the top of the output.
9. **Compare with the prior forecast.** For each overlapping week, compute the variance in closing balance and attribute it across three drivers: **timing** (same amount, different week), **amount** (same item, different value) and **new/dropped** items. An unattributed variance is itself a finding.
10. **Emit.** Produce the `cash-forecast v1` JSON per the worked example, with the assumption register attached.

---

## Source → forecast field map

| From the source | → Output field |
|---|---|
| Opening bank position (actual) | `header.openingBalance`, `header.openingBalanceAsOf` |
| AR open item: customer, invoice, amount | `lines[]` with `direction = "in"` |
| AR ageing band + collection-lag assumption | `lines[].expectedDate`, `assumptions[]` |
| Bad-debt / non-collection haircut | `lines[].haircut` |
| AP open item: vendor, invoice, amount, due date | `lines[]` with `direction = "out"`, `category = "ap"` |
| Early-payment discount terms | `lines[].discountCaptured`, `lines[].amount` |
| Payroll calendar | `lines[]` with `category = "payroll"` |
| Tax calendar (VAT/sales tax, payroll tax, income tax) | `lines[]` with `category = "tax"` |
| Debt schedule (interest, principal) | `lines[]` with `category = "debtService"` |
| Recurring outflow list | `lines[]` with `category = "fixedOpex"` |
| Minimum-cash policy / covenant | `header.minimumCash` |
| Undrawn revolver / overdraft | `header.undrawnFacility` |
| Prior forecast | `variance[]` |

---

## Output structure

```
cash-forecast v1
├── header       (startDate, weekConvention, currency, opening balance + as-of,
│                 minimumCash, undrawnFacility, firstBreachWeek)
├── weeks[]      (13 buckets: weekNo, startDate, receipts/disbursements by
│                 category, net movement, closing balance, headroom)
├── lines[]      (every forecast item, with its source reference and bucket)
├── assumptions[] (collection lags, haircuts, discount policy — each one stated)
├── variance[]   (per-week movement vs the prior forecast, attributed)
└── checks       (the arithmetic and continuity invariants)
```

---

## Code tables

### Forecast category

| Code | Direction | Meaning |
|---|---|---|
| `arCollections` | in | Customer receipts against open invoices |
| `otherReceipts` | in | Grants, refunds, asset sales, intercompany in |
| `financingIn` | in | Loan draws, equity, facility drawdown |
| `ap` | out | Supplier payments from the AP open items |
| `payroll` | out | Net pay and employer social contributions |
| `tax` | out | VAT / sales tax, payroll tax, income-tax instalments |
| `fixedOpex` | out | Rent, leases, insurance, utilities, subscriptions |
| `capex` | out | Capital expenditure and deposits on assets |
| `debtService` | out | Interest and scheduled principal |
| `otherDisbursements` | out | Anything not fitting a category above — must be itemised |

### Certainty

| Code | Meaning |
|---|---|
| `contracted` | A dated obligation exists (invoice, payroll run, debt schedule) |
| `expected` | Timing modelled from a stated assumption (AR collection lag) |
| `discretionary` | The business can choose to defer (capex, non-critical AP) |

### Variance driver

| Code | Meaning |
|---|---|
| `timing` | Same amount, moved between weeks |
| `amount` | Same item, different value |
| `new` | Item not in the prior forecast |
| `dropped` | Item in the prior forecast, gone from this one |

---

## Calculation rules

- **Expected collection date** = invoice due date + the collection lag (days) for that customer or ageing band, from the assumption table. Round to the week bucket containing that date.
- **Net expected receipt** = invoice amount × (1 − haircut). Gross and haircut are both reported; the net is what rolls into the bucket.
- **Discount capture**: where the assumption table says a discount is taken, `amount = invoice × (1 − discount%)` and the item moves to the week containing the **discount date**, not the due date. State both dates on the line.
- **Weekly net movement** = Σ receipts − Σ disbursements for that week, recomputed from the lines in the bucket.
- **Closing balance** = prior week's closing + this week's net movement. Week 1's prior closing is the opening balance.
- **Headroom** = closing balance + undrawn facility − minimum cash.
- **First breach week** = the lowest `weekNo` where headroom < 0. If none, report `null` — never omit the field.
- **Variance** for a week = this forecast's closing − prior forecast's closing for the same `startDate`. The sum of the attributed drivers must equal the total variance; any residual is reported as `unattributed`.
- Every subtotal is recomputed from `lines[]`. A total copied from a source spreadsheet is never trusted.

---

## Worked example (end-to-end)

### Input — the schedules (abridged to 4 weeks for readability; the real output carries 13)

```
OPENING CASH (actual, from cash position 2026-08-28): EUR 275 408.03
WEEK CONVENTION: Monday start. Forecast starts 2026-08-31.
MINIMUM CASH FLOOR: EUR 150 000.00.  UNDRAWN REVOLVER: EUR 200 000.00

AR OPEN ITEMS
INV-4411  Northwind Labs   142 000.00  due 2026-09-02  band 0-30
INV-4390  Halden Institute  88 500.00  due 2026-08-25  band 31-60
INV-4402  Pemberton Univ    31 200.00  due 2026-09-09  band 0-30

AP OPEN ITEMS
AP-8821  Taiwan subassemblies  96 400.00  due 2026-09-04  terms 2/10 net 30, discount date 2026-09-01
AP-8834  Logistics             18 250.00  due 2026-09-11
AP-8840  Contract engineering  44 000.00  due 2026-09-18

PAYROLL: 2026-09-15, EUR 121 000.00 net + 38 500.00 employer contributions
TAX:     VAT payment 2026-09-07, EUR 63 900.00
DEBT:    term loan interest 2026-09-14, EUR 9 250.00
FIXED:   rent 2026-09-01, EUR 22 000.00

ASSUMPTIONS SUPPLIED BY USER
collection lag: band 0-30 → +5 days; band 31-60 → +18 days
haircut: band 0-30 → 0%; band 31-60 → 2%
discount policy: capture the 2/10 on AP-8821
```

### After bucketing (intermediate)

| Week | Start | In | Out | Net | Closing |
|---|---|---|---|---|---|
| 1 | 2026-08-31 | 0.00 | 116 472.00 | −116 472.00 | 158 936.03 |
| 2 | 2026-09-07 | 228 730.00 | 63 900.00 | 164 830.00 | 323 766.03 |
| 3 | 2026-09-14 | 31 200.00 | 187 000.00 | −155 800.00 | 167 966.03 |
| 4 | 2026-09-21 | 0.00 | 44 000.00 | −44 000.00 | 123 966.03 |

Week 4 closes at 123 966.03, below the 150 000.00 floor — but headroom stays positive because the 200 000.00 revolver is undrawn, so the flag is a *floor breach*, not a *headroom breach*.

### Output — `cash-forecast v1` (weeks 1–4 shown)

```json
{
  "schema": "cash-forecast v1",
  "header": {
    "startDate": "2026-08-31",
    "weekConvention": "monday-start",
    "horizonWeeks": 13,
    "currency": "EUR",
    "openingBalance": 275408.03,
    "openingBalanceAsOf": "2026-08-28",
    "openingBalanceSource": "cash-position v1 2026-08-28 group projected closing",
    "minimumCash": 150000.00,
    "undrawnFacility": 200000.00,
    "firstFloorBreachWeek": 4,
    "firstHeadroomBreachWeek": null
  },
  "weeks": [
    {
      "weekNo": 1,
      "startDate": "2026-08-31",
      "receipts": { "arCollections": 0.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 94472.00, "payroll": 0.00, "tax": 0.00, "fixedOpex": 22000.00, "capex": 0.00, "debtService": 0.00, "otherDisbursements": 0.00 },
      "totalIn": 0.00,
      "totalOut": 116472.00,
      "netMovement": -116472.00,
      "closingBalance": 158936.03,
      "headroom": 208936.03
    },
    {
      "weekNo": 2,
      "startDate": "2026-09-07",
      "receipts": { "arCollections": 228730.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 0.00, "payroll": 0.00, "tax": 63900.00, "fixedOpex": 0.00, "capex": 0.00, "debtService": 0.00, "otherDisbursements": 0.00 },
      "totalIn": 228730.00,
      "totalOut": 63900.00,
      "netMovement": 164830.00,
      "closingBalance": 323766.03,
      "headroom": 373766.03
    },
    {
      "weekNo": 3,
      "startDate": "2026-09-14",
      "receipts": { "arCollections": 31200.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 18250.00, "payroll": 159500.00, "tax": 0.00, "fixedOpex": 0.00, "capex": 0.00, "debtService": 9250.00, "otherDisbursements": 0.00 },
      "totalIn": 31200.00,
      "totalOut": 187000.00,
      "netMovement": -155800.00,
      "closingBalance": 167966.03,
      "headroom": 217966.03
    },
    {
      "weekNo": 4,
      "startDate": "2026-09-21",
      "receipts": { "arCollections": 0.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 44000.00, "payroll": 0.00, "tax": 0.00, "fixedOpex": 0.00, "capex": 0.00, "debtService": 0.00, "otherDisbursements": 0.00 },
      "totalIn": 0.00,
      "totalOut": 44000.00,
      "netMovement": -44000.00,
      "closingBalance": 123966.03,
      "headroom": 173966.03
    }
  ],
  "lines": [
    {
      "id": "AP-8821",
      "direction": "out",
      "category": "ap",
      "counterparty": "Taiwan subassemblies",
      "grossAmount": 96400.00,
      "discountCaptured": true,
      "discountRate": 0.02,
      "amount": 94472.00,
      "dueDate": "2026-09-04",
      "discountDate": "2026-09-01",
      "bucketWeek": 1,
      "certainty": "contracted"
    },
    {
      "id": "RENT-09",
      "direction": "out",
      "category": "fixedOpex",
      "counterparty": "Ohio landlord",
      "grossAmount": 22000.00,
      "amount": 22000.00,
      "dueDate": "2026-09-01",
      "bucketWeek": 1,
      "certainty": "contracted"
    },
    {
      "id": "INV-4390",
      "direction": "in",
      "category": "arCollections",
      "counterparty": "Halden Institute",
      "grossAmount": 88500.00,
      "haircut": 0.02,
      "amount": 86730.00,
      "dueDate": "2026-08-25",
      "expectedDate": "2026-09-12",
      "bucketWeek": 2,
      "certainty": "expected"
    },
    {
      "id": "INV-4411",
      "direction": "in",
      "category": "arCollections",
      "counterparty": "Northwind Labs",
      "grossAmount": 142000.00,
      "haircut": 0.00,
      "amount": 142000.00,
      "dueDate": "2026-09-02",
      "expectedDate": "2026-09-07",
      "bucketWeek": 2,
      "certainty": "expected"
    },
    {
      "id": "VAT-Q3",
      "direction": "out",
      "category": "tax",
      "counterparty": "Tax authority",
      "grossAmount": 63900.00,
      "amount": 63900.00,
      "dueDate": "2026-09-07",
      "bucketWeek": 2,
      "certainty": "contracted"
    },
    {
      "id": "INV-4402",
      "direction": "in",
      "category": "arCollections",
      "counterparty": "Pemberton Univ",
      "grossAmount": 31200.00,
      "haircut": 0.00,
      "amount": 31200.00,
      "dueDate": "2026-09-09",
      "expectedDate": "2026-09-14",
      "bucketWeek": 3,
      "certainty": "expected"
    },
    {
      "id": "PAYROLL-09",
      "direction": "out",
      "category": "payroll",
      "counterparty": "Employees / social funds",
      "grossAmount": 159500.00,
      "amount": 159500.00,
      "dueDate": "2026-09-15",
      "bucketWeek": 3,
      "certainty": "contracted"
    },
    {
      "id": "AP-8834",
      "direction": "out",
      "category": "ap",
      "counterparty": "Logistics",
      "grossAmount": 18250.00,
      "discountCaptured": false,
      "amount": 18250.00,
      "dueDate": "2026-09-11",
      "bucketWeek": 3,
      "certainty": "contracted"
    },
    {
      "id": "DEBT-INT-09",
      "direction": "out",
      "category": "debtService",
      "counterparty": "Term lender",
      "grossAmount": 9250.00,
      "amount": 9250.00,
      "dueDate": "2026-09-14",
      "bucketWeek": 3,
      "certainty": "contracted"
    },
    {
      "id": "AP-8840",
      "direction": "out",
      "category": "ap",
      "counterparty": "Contract engineering",
      "grossAmount": 44000.00,
      "discountCaptured": false,
      "amount": 44000.00,
      "dueDate": "2026-09-18",
      "bucketWeek": 4,
      "certainty": "contracted"
    }
  ],
  "assumptions": [
    { "id": "A1", "topic": "collection lag", "statement": "Ageing band 0-30 collects 5 days after due date.", "source": "user-supplied payment-history table" },
    { "id": "A2", "topic": "collection lag", "statement": "Ageing band 31-60 collects 18 days after due date.", "source": "user-supplied payment-history table" },
    { "id": "A3", "topic": "haircut", "statement": "2% non-collection haircut applied to the 31-60 band; 0% to 0-30.", "source": "user-supplied" },
    { "id": "A4", "topic": "discount policy", "statement": "The 2/10 net 30 discount on AP-8821 is captured; payment moves to the discount date 2026-09-01.", "source": "user-supplied" },
    { "id": "A5", "topic": "week convention", "statement": "Weeks run Monday to Sunday, labelled by their Monday start date.", "source": "confirmed with user" }
  ],
  "variance": [
    {
      "startDate": "2026-08-31",
      "priorClosing": 179008.03,
      "thisClosing": 158936.03,
      "totalVariance": -20072.00,
      "drivers": [
        { "driver": "amount", "amount": 1928.00, "note": "AP-8821 discount captured this cycle, so 94 472.00 is paid instead of 96 400.00." },
        { "driver": "timing", "amount": -22000.00, "note": "September rent falls on Tuesday 1 September, inside week 1; the prior forecast had it in week 2." }
      ],
      "unattributed": 0.00
    }
  ],
  "checks": {
    "openingTiesToActualPosition": true,
    "everyLineInExactlyOneBucket": true,
    "weeklyTotalsRecomputedFromLines": true,
    "balanceRollsForward": true,
    "everyExpectedDateHasAnAssumption": true,
    "varianceFullyAttributed": true,
    "horizonIsThirteenWeeks": false
  }
}
```

`horizonIsThirteenWeeks` is `false` here only because this worked example is abridged to four weeks; a real run must produce thirteen and the check must be `true`. Transformations shown explicitly: `96 400.00 × (1 − 0.02)` → `94 472.00`; `88 500.00 × (1 − 0.02)` → `86 730.00`; due `2026-08-25` + 18 days → `2026-09-12` → week 2; `275 408.03 − 116 472.00` → `158 936.03`.

---

## Validation checklist

- [ ] Opening balance is an **actual** bank figure with a date, and ties to the cash position
- [ ] Week convention confirmed with the user, not assumed
- [ ] Thirteen weekly buckets produced, each labelled with its start date
- [ ] Every AR line has an expected-collection date derived from a **stated** assumption
- [ ] Haircuts shown separately from gross; net is what enters the bucket
- [ ] Discounts only captured where policy says so, and the payment moved to the discount date
- [ ] Payroll, tax, debt service and fixed outflows placed on calendar dates, not estimated
- [ ] Every line falls in exactly one week and exactly one category
- [ ] Closing balance rolls forward week to week; no bucket recomputed from the opening balance
- [ ] Minimum-cash floor and facility headroom tested for every week; first breach stated
- [ ] Variance against the prior forecast fully attributed; residual reported as `unattributed`
- [ ] Assumption register attached — a forecast with unstated assumptions is not shippable

---

*Last updated: 2026-08-30 — collection-lag and haircut assumptions must come from your own payment history and be refreshed each cycle; a stale assumption table is the most common cause of a 13-week forecast missing by a week.*
