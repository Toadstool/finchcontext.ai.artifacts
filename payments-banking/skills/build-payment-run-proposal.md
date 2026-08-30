# Build a Payment Run Proposal from AP Open Items

## Skill: Convert an AP open-item ledger into an approved, deduplicated, method-routed payment proposal with control totals

**Region:** Global (scheme-agnostic; feeds the market's own payment-file skills)
**Category:** Payments — accounts-payable disbursement cycle
**Does:** Takes the AP open-item ledger, the payment terms and discount policy, the available cash and the payee master, and produces a **payment run proposal**: which invoices are selected and why, early-payment discounts captured, credit notes and debit memos netted per payee, duplicate-payment candidates pulled out, payments routed to the right clearing method, and an approval pack with control totals the payment file must reproduce exactly.
**Schema version:** `payment-run v1`

> The AI selects and arranges; it never releases. The proposal is the artefact a human approves, and the control totals on it are what the built payment file (pain.001, NACHA, Bacs, CNAB, ABA …) must match to the cent. Withholding tax, sanctions screening and beneficiary verification are separate controls — this skill flags where they are required, it does not perform them.

---

## When this applies

- **The weekly or twice-monthly AP run** — the recurring cycle an AP manager owns end to end.
- **A discount-capture review** — deciding which early-payment discounts are worth the cash.
- **Cash-constrained payment prioritisation** — paying what must be paid when the position is tight.
- **Before building any payment file** — the proposal is the file builder's input and its reconciliation anchor.

---

## Proposal procedure

1. **Read the sources.** Accept: the **AP open-item ledger** (vendor, invoice number, invoice date, due date, gross amount, currency, terms, discount terms, blocked flag, PO reference); a **payee master** (bank details, preferred method, remittance email); a **credit-note / debit-memo list**; the **available cash** for the run (ideally the `cash-position v1` projected closing for the disbursement account); and the **run parameters** (payment date, due-date horizon, minimum payment amount, discount policy, priority rules).
2. **Confirm the run parameters.** Payment date, the due-date horizon (pay everything due on or before *X*), whether discounts are captured, the disbursement account and the currency of the run. If any is missing, **ask** — a proposal built on a guessed horizon pays the wrong invoices.
3. **Filter the ledger.** Exclude items that are: already paid, on payment block (state the block reason), in dispute, below the minimum payment amount, or belonging to a payee with no validated bank details. Every exclusion is recorded with a reason — an invoice that silently disappears from a run is how a supplier stops shipping.
4. **Select by due date and discount date.** Include an item if `dueDate ≤ horizon`, or if the discount policy is on and `discountDate ≤ horizon` *and* the discount is economic (see *Calculation rules*).
5. **Capture discounts.** For each selected item with live discount terms, compute the discounted amount and the **annualised return** of taking it. Take it when the annualised return exceeds the cost of the cash (the user-supplied hurdle rate), state the return either way, and never take a discount whose discount date has already passed.
6. **Detect duplicates.** Flag candidate duplicate payments on: same vendor + same invoice number; same vendor + same amount + invoice dates within *n* days; same PO with two invoices of equal value; and an invoice number that differs only by leading zeros, spaces or case. Duplicates are pulled out of the run into a review list — they are never paid on the AI's judgement.
7. **Net per payee.** Group by payee and payment currency. Subtract open credit notes and debit memos from the payee's gross. A payee whose net is **zero** is dropped with a note; a payee whose net is **negative** is never emitted as a negative payment — it stays as an open credit, flagged for the AP team.
8. **Route by method.** Assign each payee payment to a clearing method from the payee master and the run parameters: SEPA credit transfer for EUR/IBAN inside SEPA, ACH for USD domestic, wire for urgent or cross-border, Bacs for GBP domestic, and so on. State the method's **cut-off** and **value date** so the proposal says when the money actually lands.
9. **Apply the cash constraint.** If the run total exceeds available cash, prioritise by the supplied rule (default: discounts about to lapse → statutory/tax → payroll-adjacent → oldest overdue → the rest) and move the remainder to a `deferred` list with its new proposed date. Never trim an invoice to a partial amount unless the user explicitly allows partial payments.
10. **Build the approval pack and control totals.** Per method and per currency: count of payments, count of invoices, gross, discount, net. Then the run control total. These are the figures the payment file must reproduce.
11. **Emit.** The `payment-run v1` JSON per the worked example, plus the exclusion, duplicate and deferred lists.

---

## Source → proposal field map

| From the source | → Output field |
|---|---|
| AP open item: vendor ID, name | `payments[].payeeId`, `payments[].payeeName` |
| AP open item: invoice number, date, due date | `payments[].items[].invoiceNo`, `.invoiceDate`, `.dueDate` |
| AP open item: gross amount, currency | `payments[].items[].gross`, `payments[].currency` |
| Terms / discount terms (e.g. `2/10 net 30`) | `payments[].items[].discountRate`, `.discountDate` |
| Credit note / debit memo | `payments[].items[]` with negative `gross` and `type = "credit"` |
| Payee master: preferred method, bank details | `payments[].method`, `payments[].bank` |
| Payment block flag and reason | `exclusions[]` with `reason = "blocked"` |
| Run parameters: payment date, horizon | `header.paymentDate`, `header.dueDateHorizon` |
| Available cash for the run | `header.availableCash` |
| Hurdle rate for discount economics | `header.hurdleRate` |

---

## Output structure

```
payment-run v1
├── header       (runId, paymentDate, horizon, disbursement account,
│                 availableCash, hurdleRate, policy flags)
├── payments[]   (one per payee+currency+method: items[], gross, discount,
│                 credits, net, method, valueDate, cutOff)
├── exclusions[] (every ledger item not in the run, with a reason)
├── duplicates[] (candidate duplicate payments pulled for review)
├── deferred[]   (items dropped for cash constraint, with a new proposed date)
├── controlTotals (per method, per currency, and the run total)
└── approvals    (what a human must confirm before release)
```

---

## Code tables

### Exclusion reason

| Code | Meaning |
|---|---|
| `alreadyPaid` | Item cleared in an earlier run |
| `blocked` | Payment block on the invoice or the vendor (reason quoted) |
| `disputed` | In dispute; the dispute reference is quoted |
| `notDue` | Due date and discount date both beyond the horizon |
| `belowMinimum` | Net below the run's minimum payment amount |
| `noBankDetails` | Payee has no bank details, or they failed validation |
| `duplicateCandidate` | Pulled into the duplicate review list |
| `cashConstrained` | Deferred to a later run |

### Payment method routing

| Method | Typical use | What it needs |
|---|---|---|
| `sepa-credit-transfer` | EUR, IBAN, SEPA area | IBAN (+ BIC outside the EEA) |
| `ach` | USD domestic, non-urgent | Routing number + account, SEC code |
| `wire` | Urgent or cross-border | BIC/routing, full address, charge bearer |
| `bacs` | GBP domestic, 3-day cycle | Sort code + account, SUN |
| `cross-border-credit-transfer` | Non-SEPA, any currency | BIC, IBAN or national account, charge bearer |
| `local-clearing` | Domestic scheme elsewhere (BECS, CNAB, CPA-005, NACH) | The scheme's own identifiers |

### Priority (cash-constrained runs)

| Rank | Class |
|---|---|
| 1 | Discounts lapsing before the next run |
| 2 | Statutory and tax payments |
| 3 | Payroll-adjacent (benefits, pension, agency) |
| 4 | Oldest overdue |
| 5 | Everything else, by due date |

---

## Calculation rules

- **Discount amount** = `gross × discountRate`, rounded to 2 decimals per invoice, never per payee.
- **Discounted payable** = `gross − discount`.
- **Annualised return of a discount** = `discountRate ÷ (1 − discountRate) × 365 ÷ (netDays − discountDays)`. For `2/10 net 30`: `0.02 ÷ 0.98 × 365 ÷ 20` ≈ **37.2%**. Take the discount when this exceeds the hurdle rate; report the figure either way.
- **Payee net** = Σ discounted payables of that payee's invoices − Σ open credits. Rounded once, at the payee level, after summing per-invoice rounded figures.
- **Run control total** = Σ `payments[].net`, recomputed from the payment rows. It must equal the sum of the per-method totals and the sum of the per-currency totals.
- **Cash test**: `runControlTotal ≤ availableCash`. If it fails, defer by priority until it holds, and report `shortfall = runControlTotal(before) − availableCash`.
- **Invoice count** on the approval pack = the number of `items[]` across all payments, excluding credits, which are counted separately.
- Every derived total is recomputed from the item rows. A ledger's own "total open" figure is never trusted as the run total.

---

## Worked example (end-to-end)

### Input — AP open items and run parameters

```
RUN PARAMETERS
runId PR-2608 | paymentDate 2026-08-31 | horizon: due on/before 2026-09-04
disbursement account GB29...9876 (GBP) and DE89...3000 (EUR)
availableCash EUR 275 408.03 | hurdleRate 8% | discounts: capture | minimum payment 50.00
partial payments: not allowed

AP OPEN ITEMS
vendor            invoice   inv date    due date    gross      ccy  terms        block
Northwind GmbH    NW-7741   2026-08-05  2026-09-04  96400.00   EUR  2/10 net 30
Northwind GmbH    NW-7741   2026-08-05  2026-09-04  96400.00   EUR  2/10 net 30
Vector Logistics  VL-2210   2026-08-12  2026-09-11  18250.00   EUR  net 30
Vector Logistics  VL-2188   2026-07-30  2026-08-29  12750.00   EUR  net 30
Arclight SL       AR-0912   2026-08-01  2026-08-31  31000.00   EUR  net 30       quality-hold
Pemberton Inc     PT-5510   2026-08-03  2026-09-02  44000.00   USD  net 30
Kestrel Fac. Ltd  KF-0031   2026-08-10  2026-09-01  22000.00   GBP  net 21

CREDIT NOTES
Vector Logistics  CN-0455   2026-08-20              -3400.00   EUR
```

### After selection (intermediate)

| Vendor | Item | In run? | Why |
|---|---|---|---|
| Northwind | NW-7741 (1st) | yes | discount date 2026-08-15 has passed, but due 2026-09-04 ≤ horizon → pay at gross |
| Northwind | NW-7741 (2nd) | no | duplicate candidate — same vendor, same invoice number, same amount |
| Vector | VL-2210 | no | due 2026-09-11 > horizon |
| Vector | VL-2188 | yes | overdue since 2026-08-29 |
| Vector | CN-0455 | yes | netted against VL-2188 |
| Arclight | AR-0912 | no | payment block: quality-hold |
| Pemberton | PT-5510 | yes | due 2026-09-02 ≤ horizon |
| Kestrel Fac. | KF-0031 | yes | due 2026-09-01 ≤ horizon |

The `2/10` discount on NW-7741 expired on 2026-08-15; the skill reports the forgone 1 928.00 rather than silently applying a discount the supplier will not honour.

### Output — `payment-run v1`

```json
{
  "schema": "payment-run v1",
  "header": {
    "runId": "PR-2608",
    "paymentDate": "2026-08-31",
    "dueDateHorizon": "2026-09-04",
    "availableCash": 275408.03,
    "availableCashCurrency": "EUR",
    "hurdleRate": 0.08,
    "captureDiscounts": true,
    "partialPaymentsAllowed": false,
    "minimumPayment": 50.00
  },
  "payments": [
    {
      "paymentId": "PR-2608-001",
      "payeeId": "V-1041",
      "payeeName": "Northwind Components GmbH",
      "currency": "EUR",
      "method": "sepa-credit-transfer",
      "bank": { "iban": "DE89370400440532013000", "bic": "COBADEFFXXX" },
      "valueDate": "2026-09-01",
      "cutOff": "2026-08-31T14:00Z",
      "items": [
        {
          "invoiceNo": "NW-7741",
          "type": "invoice",
          "invoiceDate": "2026-08-05",
          "dueDate": "2026-09-04",
          "gross": 96400.00,
          "discountRate": 0.02,
          "discountDate": "2026-08-15",
          "discountTaken": false,
          "discountForgone": 1928.00,
          "discountAnnualisedReturn": 0.3724,
          "payable": 96400.00
        }
      ],
      "gross": 96400.00,
      "discount": 0.00,
      "credits": 0.00,
      "net": 96400.00,
      "remittanceRef": "PR-2608-001"
    },
    {
      "paymentId": "PR-2608-002",
      "payeeId": "V-1131",
      "payeeName": "Vector Logistics BV",
      "currency": "EUR",
      "method": "sepa-credit-transfer",
      "bank": { "iban": "NL91ABNA0417164300", "bic": "ABNANL2A" },
      "valueDate": "2026-09-01",
      "cutOff": "2026-08-31T14:00Z",
      "items": [
        {
          "invoiceNo": "VL-2188",
          "type": "invoice",
          "invoiceDate": "2026-07-30",
          "dueDate": "2026-08-29",
          "gross": 12750.00,
          "discountTaken": false,
          "payable": 12750.00
        },
        {
          "invoiceNo": "CN-0455",
          "type": "credit",
          "invoiceDate": "2026-08-20",
          "gross": -3400.00,
          "payable": -3400.00
        }
      ],
      "gross": 12750.00,
      "discount": 0.00,
      "credits": 3400.00,
      "net": 9350.00,
      "remittanceRef": "PR-2608-002"
    },
    {
      "paymentId": "PR-2608-003",
      "payeeId": "V-1120",
      "payeeName": "Pemberton Tooling Inc",
      "currency": "USD",
      "method": "ach",
      "bank": { "routingNumber": "021000021", "account": "0001234567", "secCode": "CCD" },
      "valueDate": "2026-09-01",
      "cutOff": "2026-08-31T20:00Z",
      "items": [
        {
          "invoiceNo": "PT-5510",
          "type": "invoice",
          "invoiceDate": "2026-08-03",
          "dueDate": "2026-09-02",
          "gross": 44000.00,
          "discountTaken": false,
          "payable": 44000.00
        }
      ],
      "gross": 44000.00,
      "discount": 0.00,
      "credits": 0.00,
      "net": 44000.00,
      "remittanceRef": "PR-2608-003"
    },
    {
      "paymentId": "PR-2608-004",
      "payeeId": "V-1140",
      "payeeName": "Kestrel Facilities Ltd",
      "currency": "GBP",
      "method": "bacs",
      "bank": { "sortCode": "601613", "account": "31926819" },
      "valueDate": "2026-09-02",
      "cutOff": "2026-08-31T15:00Z",
      "items": [
        {
          "invoiceNo": "KF-0031",
          "type": "invoice",
          "invoiceDate": "2026-08-10",
          "dueDate": "2026-09-01",
          "gross": 22000.00,
          "discountTaken": false,
          "payable": 22000.00
        }
      ],
      "gross": 22000.00,
      "discount": 0.00,
      "credits": 0.00,
      "net": 22000.00,
      "remittanceRef": "PR-2608-004"
    }
  ],
  "exclusions": [
    { "invoiceNo": "VL-2210", "payeeId": "V-1131", "gross": 18250.00, "currency": "EUR", "reason": "notDue", "detail": "Due 2026-09-11, beyond the 2026-09-04 horizon." },
    { "invoiceNo": "AR-0912", "payeeId": "V-1152", "gross": 31000.00, "currency": "EUR", "reason": "blocked", "detail": "Payment block: quality-hold raised 2026-08-18." }
  ],
  "duplicates": [
    {
      "payeeId": "V-1041",
      "invoiceNo": "NW-7741",
      "gross": 96400.00,
      "currency": "EUR",
      "rule": "sameVendorSameInvoiceNumber",
      "detail": "Two ledger lines with identical vendor, invoice number, invoice date and amount. One instance is in the run; the second is withheld for review.",
      "action": "AP to confirm whether this is a genuine second invoice before it is paid."
    }
  ],
  "deferred": [],
  "controlTotals": {
    "byCurrency": [
      { "currency": "EUR", "payments": 2, "invoices": 2, "credits": 1, "gross": 109150.00, "discount": 0.00, "creditsApplied": 3400.00, "net": 105750.00 },
      { "currency": "USD", "payments": 1, "invoices": 1, "credits": 0, "gross": 44000.00, "discount": 0.00, "creditsApplied": 0.00, "net": 44000.00 },
      { "currency": "GBP", "payments": 1, "invoices": 1, "credits": 0, "gross": 22000.00, "discount": 0.00, "creditsApplied": 0.00, "net": 22000.00 }
    ],
    "byMethod": [
      { "method": "sepa-credit-transfer", "payments": 2, "currency": "EUR", "net": 105750.00 },
      { "method": "ach", "payments": 1, "currency": "USD", "net": 44000.00 },
      { "method": "bacs", "payments": 1, "currency": "GBP", "net": 22000.00 }
    ],
    "runPaymentCount": 4,
    "runInvoiceCount": 4,
    "runCreditCount": 1,
    "cashTest": {
      "eurNetRequired": 105750.00,
      "eurAvailable": 275408.03,
      "passes": true
    }
  },
  "approvals": [
    "Confirm the duplicate candidate NW-7741 before releasing PR-2608-001.",
    "Confirm the quality-hold on AR-0912 is still valid, or release it into the next run.",
    "Payee bank details must have passed payee-validation v1 for this run; V-1140 was on hold for a shared account and must be cleared or removed.",
    "Withholding tax applies to Pemberton Tooling Inc if a valid W-9 is not on file — confirm before the ACH file is built.",
    "The payment file's batch and file control totals must equal the per-method totals above, to the cent."
  ]
}
```

Transformations shown explicitly: `2/10 net 30` → discount rate `0.02`, discount date `2026-08-05 + 10 days = 2026-08-15`; annualised return `0.02 ÷ 0.98 × 365 ÷ 20` → `0.3724`; discount **not** taken because the discount date has passed, so `discountForgone = 96 400.00 × 0.02 = 1 928.00`; Vector net `12 750.00 − 3 400.00` → `9 350.00`; EUR run net `96 400.00 + 9 350.00` → `105 750.00`.

---

## Validation checklist

- [ ] Run parameters (payment date, horizon, disbursement account, discount policy) confirmed, not assumed
- [ ] Every ledger item is either in `payments[]`, `exclusions[]`, `duplicates[]` or `deferred[]` — nothing is silently dropped
- [ ] Discount economics computed and reported for every discountable invoice, taken or not
- [ ] No discount applied after its discount date has passed
- [ ] Duplicate-payment rules run over the whole selection, and duplicates withheld rather than paid
- [ ] Credits netted per payee; a negative net is never emitted as a payment
- [ ] Every payment routed to a method its bank details can actually carry
- [ ] Per-currency, per-method and run control totals recomputed from the item rows and mutually consistent
- [ ] Cash test performed; any shortfall resolved by documented priority, not by trimming amounts
- [ ] Approval pack lists every human decision the run depends on before release

---

*Last updated: 2026-08-30 — confirm your bank's cut-off times and value-date rules per method, and re-run the proposal if the cash position moves before release; the control totals here are what the payment file must reproduce exactly.*
