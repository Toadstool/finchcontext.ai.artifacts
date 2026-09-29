# Agent: Universal Payment Run & Disbursement Controls Agent

Complex, multi-step Payment Run & Disbursement Controls process for Universal: the accounts-payable disbursement cycle — the payment proposal built from the AP open items, beneficiary bank details screened for checksum and bank-change fraud before anything is released, the credit-transfer and direct-debit files in the market's clearing formats, the status report that says what the bank accepted, and the exception register that turns the rejects into repairs and master-data changes. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Payment Run & Disbursement Controls  
**Skill steps:** 6  
**Agent ID:** `8d469ac3-e78f-599f-a2d6-56a93e12a060`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Payment Run & Disbursement Controls cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Payment Run Proposal from AP Open Items; Validate Payee Bank Details Before a Payment Run; Build an ISO 20022 pain.001 Credit Transfer XML; Build a SEPA Direct Debit pain.008 XML; Parse a pain.002 Payment Status Report; Build a Payment Exception and Returns Register.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Payment Run Proposal from AP Open Items

**Type:** Skill  
**Region:** universal  
**Skill ID:** `63507f82-eed0-422c-80c6-39357606155b`

Convert an AP open-item ledger into an approved payment proposal — due-date and discount selection with annualised return, duplicate-payment detection, credit netting, method routing and the control totals the payment file must reproduce

**Full skill instructions — Build a Payment Run Proposal from AP Open Items:**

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
Kestrel Fac. Ltd  KF-0031   2026-08-10  2026-08-31  22000.00   GBP  net 21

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
| Kestrel Fac. | KF-0031 | yes | due 2026-08-31 ≤ horizon |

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
          "dueDate": "2026-08-31",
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

*Last updated: 2026-09-27 — confirm your bank's cut-off times and value-date rules per method, and re-run the proposal if the cash position moves before release; the control totals here are what the payment file must reproduce exactly.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Validate Payee Bank Details Before a Payment Run

**Type:** Skill  
**Region:** universal  
**Skill ID:** `bac95c2a-7b58-4c02-a0b1-07bc5d8c1b3c`

Screen a payee master or payment proposal for IBAN mod-97, BIC, ABA checksum, sort-code, BSB and transit failures plus bank-change fraud controls — emitting a pass/warn/hold/fail register with remediation and the value blocked

**Full skill instructions — Validate Payee Bank Details Before a Payment Run:**

# Validate Payee Bank Details Before a Payment Run

## Skill: Screen a payee bank-detail file for structural, national and fraud-control failures before the payment file is built

**Region:** Global (IBAN/ISO 13616, BIC/ISO 9362, plus national account schemes)
**Category:** Payments — beneficiary master-data validation and payment-fraud control
**Does:** Takes a payee master extract or a payment-run proposal and validates every beneficiary's bank details **before** a payment file is built: IBAN check digits and country length, BIC format and country agreement, US ABA routing check digit, UK sort code, Australian BSB, Canadian transit, currency/scheme compatibility, and the bank-detail **change controls** that stop business-email-compromise payments. Emits a pass / fail / hold register with a machine-readable reason per payee.
**Schema version:** `payee-validation v1`

> The AI validates structure, checksums and change-control evidence. It cannot confirm that an account *belongs to* the payee — only a confirmation-of-payee service or an out-of-band callback to a number from your own records can do that. Never treat a `pass` here as authorisation to release a payment to newly changed details.

---

## When this applies

- **Before every payment run** — a failed IBAN is a returned payment, a bank charge and a delayed supplier; a *valid* IBAN belonging to a fraudster is far worse.
- **Vendor master onboarding and change requests** — the moment a supplier's bank details change is the single highest-risk event in accounts payable.
- **Migrating a payee master** between ERP or banking platforms.
- **After a returned payment** — re-validating the details that caused an `AC01`/`AC04`/`RC01` reject.

---

## Validation procedure

1. **Read the source.** Accept a payee master or payment proposal as CSV, JSON, XML or pasted table. Required per payee: payee ID, legal name, country, account identifier (IBAN or national account number), bank identifier (BIC, routing number, sort code, BSB, transit), payment currency and payment method. Optional but important: the **change evidence** block (date changed, changed by, verification method, verifier, verification date).
2. **Classify the account scheme.** From the payee country and the shape of the account identifier decide which scheme applies: IBAN, US ACH/wire, UK domestic, AU domestic, CA domestic, or *other national* (validated for length/character class only, with the limitation stated).
3. **Validate the IBAN** where the scheme is IBAN: strip spaces, upper-case, check the country code is a real ISO 3166-1 alpha-2 registered for IBAN, check the length matches the country's registered IBAN length, then run the **mod-97-10 check** — move the first four characters to the end, replace each letter with its number (`A`=10 … `Z`=35), and the resulting integer mod 97 must equal **1**.
4. **Validate the BIC** where present: 8 or 11 characters, `AAAAKKLL[BBB]` — 4 alphabetic bank code, 2 alphabetic ISO country code, 2 alphanumeric location code, optional 3 alphanumeric branch. The BIC country **must equal** the IBAN country unless the payee explicitly banks cross-border; a mismatch is a `warn`, not a silent pass.
5. **Validate national schemes.**
   - **US ABA routing number** — 9 digits, and the weighted checksum `3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9) mod 10 = 0`. The first two digits must fall in a valid Federal Reserve range (`01`–`12`, `21`–`32`, `61`–`72`, `80`).
   - **UK sort code** — exactly 6 digits; account number 8 digits (6- or 7-digit accounts must be zero-padded left by the bank's own rule, which the user must confirm). Full modulus checking requires the VocaLink weight table; where it is not supplied, report `structural-only` rather than claiming a modulus pass.
   - **Australian BSB** — 6 digits, `BBB-BBB`, first digit a valid institution range.
   - **Canadian transit** — 5-digit transit + 3-digit institution; account 7–12 digits.
6. **Check scheme / currency / method compatibility.** SEPA credit transfer and SEPA direct debit require an IBAN in a SEPA country and EUR; a US ACH payment requires a routing number and USD; a Bacs payment requires a sort code and GBP. A currency the scheme cannot carry is a `fail`, not a warning.
7. **Apply the change controls.** For any payee whose bank details changed within the **lookback window** (default 90 days — confirm with the user), require documented evidence: the verification method (`callback-to-known-number`, `confirmation-of-payee`, `penny-test`, `in-person`), the verifier's name, and the verification date. Missing or self-certified evidence produces a `hold`, never a `pass`. Details changed **and** paid in the same cycle, or a change arriving by email only, are always `hold`.
8. **Detect the classic fraud patterns.** Flag: the same account number appearing under two different payee names; a payee name and an account name that do not match; a domestic supplier suddenly banking in a different country; a change request whose email domain differs by one character from the supplier's known domain; and a new payee created and paid within the same run.
9. **Emit.** One record per payee with `status` (`pass` / `warn` / `hold` / `fail`), the failed checks with codes, and a plain-sentence remediation. Summarise the run: counts by status and the total value blocked.

---

## Source → validation field map

| From the source | → Output field |
|---|---|
| Payee ID | `payees[].payeeId` |
| Legal name | `payees[].name` |
| Country (ISO 3166-1 alpha-2) | `payees[].country` |
| IBAN / national account number | `payees[].account`, `payees[].scheme` |
| BIC / routing / sort code / BSB / transit | `payees[].bankId` |
| Payment currency | `payees[].currency` |
| Payment method | `payees[].method` |
| Payment amount this run | `payees[].amount` (drives `valueBlocked`) |
| Bank-detail change date | `payees[].change.changedOn` |
| Verification method / verifier / date | `payees[].change.verification` |

---

## Output structure

```
payee-validation v1
├── header    (runId, validatedAt, lookbackDays, payeeCount)
├── payees[]  (per payee: scheme, checks[], status, remediation)
├── patterns[] (cross-payee findings: duplicate accounts, name mismatches)
├── summary   (counts by status, value blocked, value released)
└── limitations (what this skill did NOT verify)
```

---

## Code tables

### Check codes

| Code | Check | Severity when failed |
|---|---|---|
| `IBAN_LENGTH` | IBAN length matches the country's registered length | fail |
| `IBAN_MOD97` | mod-97-10 check digits resolve to 1 | fail |
| `IBAN_COUNTRY` | Country code is registered for IBAN | fail |
| `BIC_FORMAT` | 8 or 11 characters, correct character classes | fail |
| `BIC_COUNTRY_MATCH` | BIC country equals account country | warn |
| `ABA_CHECKSUM` | 3-7-1 weighted checksum ≡ 0 mod 10 | fail |
| `ABA_PREFIX` | First two digits in a valid Federal Reserve range | fail |
| `SORTCODE_FORMAT` | 6 digits, account 8 digits | fail |
| `BSB_FORMAT` | 6 digits, valid institution range | fail |
| `TRANSIT_FORMAT` | 5-digit transit + 3-digit institution | fail |
| `SCHEME_CURRENCY` | Currency is carriable by the chosen scheme | fail |
| `METHOD_MATCH` | Bank identifier type matches the payment method | fail |
| `CHANGE_UNVERIFIED` | Details changed in the window with no verification evidence | hold |
| `CHANGE_SAME_CYCLE` | Details changed and paid in the same run | hold |
| `DUP_ACCOUNT` | Same account under two payee names | hold |
| `NAME_ACCOUNT_MISMATCH` | Payee name ≠ account holder name | hold |
| `NEW_PAYEE_IMMEDIATE_PAY` | Payee created and paid in the same run | hold |

### Status

| Status | Meaning | Payment file? |
|---|---|---|
| `pass` | All checks clear | Include |
| `warn` | Non-blocking anomaly, documented | Include, note on the approval pack |
| `hold` | Structurally valid but a control failed | **Exclude** until a human clears it |
| `fail` | Structurally invalid; the bank would reject it | **Exclude** and correct the master |

### Verification method (bank-detail changes)

| Code | Acceptable alone? |
|---|---|
| `callback-to-known-number` | Yes — number taken from your own records, never from the change request |
| `confirmation-of-payee` | Yes, where the scheme supports it |
| `penny-test` | Yes, where the payee confirms the exact amount received |
| `in-person` | Yes, documented |
| `email-confirmation` | **No** — the compromised channel cannot verify itself |
| `letterhead` | **No** — trivially forged |

---

## Calculation rules

- **IBAN mod-97-10**: rearrange `CCkkBBAN` → `BBANCCkk`; map `A`→10 … `Z`→35; interpret as a decimal integer; the integer **mod 97 must equal 1**. Compute the modulus piecewise (take the remainder every 9 digits) rather than building one enormous number.
- **ABA checksum**: with digits `d1…d9`, `(3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9)) mod 10` must be `0`.
- **Value blocked** = Σ `amount` of every payee whose status is `hold` or `fail`, recomputed from the payee rows.
- **Value released** = Σ `amount` of every `pass` and `warn` payee. `valueBlocked + valueReleased` must equal the proposal's control total; if it does not, a payee was dropped and the run must stop.
- A payee is `hold` if **any** hold-severity check fails, `fail` if any fail-severity check fails, `warn` if only warn-severity checks fail, otherwise `pass`. `fail` outranks `hold` outranks `warn`.

---

## Worked example (end-to-end)

### Input — payee extract for payment run PR-2608

```csv
payee_id,name,country,account,bank_id,currency,method,amount,changed_on,verification_method,verifier,verified_on
V-1041,Northwind Components GmbH,DE,DE89370400440532013000,COBADEFFXXX,EUR,sepa-credit-transfer,96400.00,,,,
V-1088,Halden Precision Ltd,GB,GB29NWBK60161331926819,NWBKGB2L,GBP,bacs,18250.00,2026-08-26,email-confirmation,a.reyes,2026-08-26
V-1120,Pemberton Tooling Inc,US,0001234567,021000021,USD,ach,44000.00,,,,
V-1131,Vector Logistics BV,NL,NL91ABNA0417164300,ABNANL2A,EUR,sepa-credit-transfer,12750.00,,,,
V-1140,Kestrel Facilities Ltd,GB,GB29NWBK60161331926819,NWBKGB2L,GBP,bacs,22000.00,,,,
V-1152,Arclight Engineering SL,ES,ES9121000418450200051332,CAIXESBB,USD,sepa-credit-transfer,31000.00,,,,
```

### After validation (intermediate)

| Payee | Scheme | Failing checks | Status |
|---|---|---|---|
| V-1041 | IBAN | — | pass |
| V-1088 | UK domestic | `CHANGE_UNVERIFIED`, `CHANGE_SAME_CYCLE`, `DUP_ACCOUNT` | hold |
| V-1120 | US ACH | — | pass |
| V-1131 | IBAN | — | pass |
| V-1140 | UK domestic | `DUP_ACCOUNT` | hold |
| V-1152 | IBAN | `SCHEME_CURRENCY` | fail |

`021000021` splits into digits `0-2-1-0-0-0-0-2-1`, so the 3-7-1 checksum is `3(0+0+0) + 7(2+0+2) + (1+0+1)` = `0 + 28 + 2` = `30`, and `30 mod 10 = 0` → valid.

### Output — `payee-validation v1`

```json
{
  "schema": "payee-validation v1",
  "header": {
    "runId": "PR-2608",
    "validatedAt": "2026-08-28T10:20:00Z",
    "lookbackDays": 90,
    "payeeCount": 6,
    "proposalControlTotal": 224400.00
  },
  "payees": [
    {
      "payeeId": "V-1041",
      "name": "Northwind Components GmbH",
      "country": "DE",
      "scheme": "iban",
      "account": "DE89370400440532013000",
      "bankId": "COBADEFFXXX",
      "currency": "EUR",
      "method": "sepa-credit-transfer",
      "amount": 96400.00,
      "checks": [
        { "code": "IBAN_LENGTH", "result": "pass", "detail": "22 characters, DE registered length 22" },
        { "code": "IBAN_MOD97", "result": "pass", "detail": "remainder 1" },
        { "code": "BIC_FORMAT", "result": "pass" },
        { "code": "BIC_COUNTRY_MATCH", "result": "pass", "detail": "BIC country DE = IBAN country DE" },
        { "code": "SCHEME_CURRENCY", "result": "pass", "detail": "EUR over SEPA credit transfer" }
      ],
      "status": "pass",
      "remediation": null
    },
    {
      "payeeId": "V-1088",
      "name": "Halden Precision Ltd",
      "country": "GB",
      "scheme": "uk-domestic",
      "account": "31926819",
      "bankId": "601613",
      "currency": "GBP",
      "method": "bacs",
      "amount": 18250.00,
      "checks": [
        { "code": "SORTCODE_FORMAT", "result": "pass", "detail": "6 digits; account 8 digits; structural-only, no VocaLink weight table supplied" },
        { "code": "CHANGE_UNVERIFIED", "result": "fail", "detail": "Details changed 2026-08-26, verified only by email-confirmation, which cannot verify itself." },
        { "code": "CHANGE_SAME_CYCLE", "result": "fail", "detail": "Changed 2026-08-26 and included in the 2026-08-28 run." },
        { "code": "DUP_ACCOUNT", "result": "fail", "detail": "Account 601613/31926819 also appears under V-1140 Kestrel Facilities Ltd." }
      ],
      "status": "hold",
      "remediation": "Call Halden Precision on the number held in the vendor master (not the one on the change email), confirm sort code and account, record the verifier and date, then re-run. Investigate why the same account is attached to two payees before releasing either."
    },
    {
      "payeeId": "V-1120",
      "name": "Pemberton Tooling Inc",
      "country": "US",
      "scheme": "us-ach",
      "account": "0001234567",
      "bankId": "021000021",
      "currency": "USD",
      "method": "ach",
      "amount": 44000.00,
      "checks": [
        { "code": "ABA_PREFIX", "result": "pass", "detail": "02 is a valid Federal Reserve range" },
        { "code": "ABA_CHECKSUM", "result": "pass", "detail": "3(0+0+0)+7(2+0+2)+(1+0+1) = 30; 30 mod 10 = 0" },
        { "code": "METHOD_MATCH", "result": "pass", "detail": "routing number supplied for an ACH payment" },
        { "code": "SCHEME_CURRENCY", "result": "pass", "detail": "USD over ACH" }
      ],
      "status": "pass",
      "remediation": null
    },
    {
      "payeeId": "V-1131",
      "name": "Vector Logistics BV",
      "country": "NL",
      "scheme": "iban",
      "account": "NL91ABNA0417164300",
      "bankId": "ABNANL2A",
      "currency": "EUR",
      "method": "sepa-credit-transfer",
      "amount": 12750.00,
      "checks": [
        { "code": "IBAN_LENGTH", "result": "pass", "detail": "18 characters, NL registered length 18" },
        { "code": "IBAN_MOD97", "result": "pass", "detail": "remainder 1" },
        { "code": "BIC_COUNTRY_MATCH", "result": "pass" },
        { "code": "SCHEME_CURRENCY", "result": "pass" }
      ],
      "status": "pass",
      "remediation": null
    },
    {
      "payeeId": "V-1140",
      "name": "Kestrel Facilities Ltd",
      "country": "GB",
      "scheme": "uk-domestic",
      "account": "31926819",
      "bankId": "601613",
      "currency": "GBP",
      "method": "bacs",
      "amount": 22000.00,
      "checks": [
        { "code": "SORTCODE_FORMAT", "result": "pass", "detail": "structural-only" },
        { "code": "DUP_ACCOUNT", "result": "fail", "detail": "Account 601613/31926819 also appears under V-1088 Halden Precision Ltd." }
      ],
      "status": "hold",
      "remediation": "Two unrelated payees share one account. Establish which is correct from source documents before either is paid."
    },
    {
      "payeeId": "V-1152",
      "name": "Arclight Engineering SL",
      "country": "ES",
      "scheme": "iban",
      "account": "ES9121000418450200051332",
      "bankId": "CAIXESBB",
      "currency": "USD",
      "method": "sepa-credit-transfer",
      "amount": 31000.00,
      "checks": [
        { "code": "IBAN_LENGTH", "result": "pass", "detail": "24 characters, ES registered length 24" },
        { "code": "IBAN_MOD97", "result": "pass", "detail": "remainder 1" },
        { "code": "SCHEME_CURRENCY", "result": "fail", "detail": "SEPA credit transfer carries EUR only; this instruction is in USD." }
      ],
      "status": "fail",
      "remediation": "Either pay in EUR over SEPA, or route as a cross-border payment (pain.001 with charge bearer and correspondent details) in USD. The bank will reject the file as it stands."
    }
  ],
  "patterns": [
    {
      "code": "DUP_ACCOUNT",
      "detail": "Account 601613/31926819 is attached to two payees: V-1088 (Halden Precision Ltd) and V-1140 (Kestrel Facilities Ltd).",
      "payees": ["V-1088", "V-1140"],
      "value": 40250.00
    }
  ],
  "summary": {
    "pass": 3,
    "warn": 0,
    "hold": 2,
    "fail": 1,
    "valueReleased": 153150.00,
    "valueBlocked": 71250.00,
    "tiesToControlTotal": true
  },
  "limitations": [
    "Account ownership was not verified — no confirmation-of-payee or callback was performed by this skill.",
    "UK accounts were checked structurally only; no VocaLink modulus weight table was supplied.",
    "Sanctions and PEP screening of the payee is a separate control and was not performed here."
  ]
}
```

Transformations shown explicitly: `GB29NWBK60161331926819` → sort code `601613`, account `31926819` (positions 9–14 and 15–22 of the UK IBAN); `021000021` → checksum `30`, `30 mod 10 = 0`; released `96 400.00 + 44 000.00 + 12 750.00` → `153 150.00`; blocked `18 250.00 + 22 000.00 + 31 000.00` → `71 250.00`; `153 150.00 + 71 250.00` → `224 400.00` = the proposal control total.

---

## Validation checklist

- [ ] Every payee classified into a scheme; `other-national` payees carry an explicit limitation note
- [ ] IBAN length checked against the country's registered length **and** mod-97-10 computed, not assumed
- [ ] BIC format checked and its country compared with the account country
- [ ] ABA checksum computed digit by digit and the prefix range checked
- [ ] Scheme / currency / method compatibility tested for every payee
- [ ] Bank-detail changes inside the lookback window carry documented, non-email verification
- [ ] Same-cycle change-and-pay, duplicate accounts and new-payee-immediate-pay all surfaced
- [ ] `valueReleased + valueBlocked` equals the proposal's control total
- [ ] Every `hold` and `fail` carries a plain-sentence remediation a clerk can act on
- [ ] The limitations block states what was **not** verified — ownership, sanctions, modulus

---

*Last updated: 2026-09-27 — IBAN country lengths and Federal Reserve routing ranges change as registries are updated; confirm against the current ISO 13616 IBAN registry and your bank's own validation service before relying on a pass.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an ISO 20022 pain.001 Credit Transfer XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `cb932688-2bdc-4407-82b3-ba3eb69b3cd9`

Convert a payment batch into a pain.001.001.09 customer credit transfer initiation XML — group header/payment info/transaction blocks, IBAN/BIC, SEPA vs cross-border usage, charge bearer, control-sum rules, and a worked SEPA example

**Full skill instructions — Build an ISO 20022 pain.001 Credit Transfer XML:**

# Build an ISO 20022 pain.001 Credit Transfer XML

## Skill: Convert a payment batch into a pain.001.001.09 customer credit transfer initiation XML

**Region:** Global (cross-border ISO 20022 standard)
**Category:** Payments — ISO 20022 `pain.001` Customer Credit Transfer Initiation
**Does:** Takes a batch of outgoing payments (CSV / JSON / pasted rows) and produces an **ISO 20022 `pain.001.001.09`** `CustomerCreditTransferInitiation` XML for upload to a bank, covering the **Group Header → Payment Information → Credit Transfer Transaction** hierarchy, IBAN/BIC, SEPA vs cross-border usage, charge bearer, and control-sum rules.
**Schema version:** ISO 20022 `pain.001.001.09` (also the basis of the SEPA SCT 2023 rulebook / `pain.001.001.09` CGI-MP profile)

> The AI assembles the message from your data; it does not connect to a bank. The exact version (`.03` for legacy SEPA, `.09` for the 2023 ISO 20022 migration / CBPR+ flows) and any bank-specific usage rules differ per channel — confirm the schema variant and your bank's implementation guidelines (EBA CLEARING, Swift CBPR+, or the CGI-MP profile) before upload.

---

## When this applies

- **SEPA Credit Transfer (SCT)** — euro payments inside SEPA, BIC optional (IBAN-only), `ChargeBearer` = `SLEV`.
- **Cross-border / high-value** payments over correspondent banking (CBPR+), `ChargeBearer` = `SHAR`/`DEBT`/`CRED`.
- **Bulk supplier / payroll runs** uploaded to a corporate banking portal or host-to-host channel.

---

## Conversion procedure

1. **Read the source** — accept CSV/TSV (one row per payment), a JSON array, or pasted key–value rows. Each payment needs: creditor name, creditor IBAN, (optional) creditor BIC, amount, currency, remittance info, and an end-to-end reference.
2. **Extract the debtor (payer) once** — name, IBAN, BIC/financing institution, and the requested execution date for the whole batch.
3. **Group into Payment Information blocks** — one `<PmtInf>` per (debtor account + requested execution date + payment method + service level). Most batches need a single `<PmtInf>`.
4. **Normalize** — IBANs uppercased and stripped of spaces; amounts to 2 decimals with a `.` separator; dates to `YYYY-MM-DD`; currency to ISO 4217; BICs 8 or 11 chars uppercase.
5. **Compute control sums** — `CtrlSum` at group level = Σ all transaction amounts; `CtrlSum` at each `<PmtInf>` = Σ its own transactions; `NbOfTxs` = transaction counts. Recompute; never copy a printed total.
6. **Emit the output** — one `<CstmrCdtTrfInitn>` document, using the worked example as the template.
7. **Validate** — work through the checklist.

---

## Source → pain.001 field map

| From the source | → Target element |
|---|---|
| Message ID (you assign, unique) | `GrpHdr/MsgId` |
| Creation timestamp | `GrpHdr/CreDtTm` |
| Total transaction count | `GrpHdr/NbOfTxs` |
| Sum of all amounts | `GrpHdr/CtrlSum` |
| Initiating party name | `GrpHdr/InitgPty/Nm` |
| Batch reference | `PmtInf/PmtInfId` |
| Payment method (always `TRF`) | `PmtInf/PmtMtd` |
| Service level (`SEPA` for SCT) | `PmtInf/PmtTpInf/SvcLvl/Cd` |
| Requested execution date | `PmtInf/ReqdExctnDt/Dt` |
| Debtor name / IBAN / BIC | `Dbtr/Nm`, `DbtrAcct/Id/IBAN`, `DbtrAgt/FinInstnId/BICFI` |
| Charge bearer | `PmtInf/ChrgBr` |
| Per-payment reference | `CdtTrfTxInf/PmtId/EndToEndId` |
| Amount + currency | `Amt/InstdAmt` (`Ccy` attribute) |
| Creditor BIC (cross-border) | `CdtrAgt/FinInstnId/BICFI` |
| Creditor name / IBAN | `Cdtr/Nm`, `CdtrAcct/Id/IBAN` |
| Remittance information | `RmtInf/Ustrd` (or `Strd/CdtrRefInf` for structured) |

---

## Document structure

```
Document
└── CstmrCdtTrfInitn
    ├── GrpHdr            (MsgId, CreDtTm, NbOfTxs, CtrlSum, InitgPty)
    └── PmtInf ...        (one per debtor account + exec date)
        ├── PmtInfId, PmtMtd (TRF), NbOfTxs, CtrlSum
        ├── PmtTpInf/SvcLvl/Cd (SEPA)
        ├── ReqdExctnDt/Dt
        ├── Dbtr / DbtrAcct / DbtrAgt
        ├── ChrgBr (SLEV | SHAR | DEBT | CRED)
        └── CdtTrfTxInf ...    (one per payment)
            ├── PmtId/EndToEndId
            ├── Amt/InstdAmt
            ├── CdtrAgt (BIC — cross-border)
            ├── Cdtr / CdtrAcct/Id/IBAN
            └── RmtInf/Ustrd
```

`GrpHdr/NbOfTxs` and `GrpHdr/CtrlSum` aggregate **all** `<PmtInf>` blocks; each `<PmtInf>` also carries its own `NbOfTxs`/`CtrlSum`.

---

## Code tables

### Charge bearer (`ChrgBr`)

| Code | Meaning |
|---|---|
| `SLEV` | Following service level (SEPA SCT — shared, each pays own bank) |
| `SHAR` | Shared — debtor pays sending charges, creditor pays receiving |
| `DEBT` | Borne by debtor (OUR) |
| `CRED` | Borne by creditor (BEN) |

### Service level (`SvcLvl/Cd`)

| Code | Meaning |
|---|---|
| `SEPA` | SEPA Credit Transfer scheme |
| `PRPT` | EBA priority (instant-adjacent) |
| `NURG` | Non-urgent (cross-border) |

---

## Calculation rules

- `GrpHdr/CtrlSum` = Σ every `InstdAmt` across all `<PmtInf>` blocks, 2 decimals.
- Each `PmtInf/CtrlSum` = Σ its own transactions' `InstdAmt`.
- `NbOfTxs` is an exact integer count (group level = total; `PmtInf` level = its own).
- SEPA amounts must be in `EUR`; a single SCT instruction is capped per the scheme (no amount cap in SCT, but instant SCT Inst ≤ €100 000 historically — confirm current limit).
- Recompute both control sums from the transactions; flag any mismatch against a source-provided batch total.

---

## Worked example (end-to-end)

### Input — CSV payment batch

```
creditor_name,creditor_iban,amount,currency,reference,remittance
Acme Supplies Ltd,DE89370400440532013000,1500.00,EUR,INV-7781,Invoice INV-7781
Bravo Services SARL,FR1420041010050500013M02606,845.50,EUR,INV-7782,Invoice INV-7782
```

Debtor: *Northwind GmbH*, IBAN `DE21500500009876543210`, BIC `MARKDEF1100`, execute `2026-06-15`.

### After extraction + normalization (intermediate)

NbOfTxs = 2, CtrlSum = 1500.00 + 845.50 = 2345.50.

### Output — pain.001.001.09 XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>NWND-20260612-0001</MsgId>
      <CreDtTm>2026-06-12T09:30:00</CreDtTm>
      <NbOfTxs>2</NbOfTxs>
      <CtrlSum>2345.50</CtrlSum>
      <InitgPty>
        <Nm>Northwind GmbH</Nm>
      </InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>NWND-RUN-20260615</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <NbOfTxs>2</NbOfTxs>
      <CtrlSum>2345.50</CtrlSum>
      <PmtTpInf>
        <SvcLvl>
          <Cd>SEPA</Cd>
        </SvcLvl>
      </PmtTpInf>
      <ReqdExctnDt>
        <Dt>2026-06-15</Dt>
      </ReqdExctnDt>
      <Dbtr>
        <Nm>Northwind GmbH</Nm>
      </Dbtr>
      <DbtrAcct>
        <Id>
          <IBAN>DE21500500009876543210</IBAN>
        </Id>
      </DbtrAcct>
      <DbtrAgt>
        <FinInstnId>
          <BICFI>MARKDEF1100</BICFI>
        </FinInstnId>
      </DbtrAgt>
      <ChrgBr>SLEV</ChrgBr>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>INV-7781</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="EUR">1500.00</InstdAmt>
        </Amt>
        <Cdtr>
          <Nm>Acme Supplies Ltd</Nm>
        </Cdtr>
        <CdtrAcct>
          <Id>
            <IBAN>DE89370400440532013000</IBAN>
          </Id>
        </CdtrAcct>
        <RmtInf>
          <Ustrd>Invoice INV-7781</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>INV-7782</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="EUR">845.50</InstdAmt>
        </Amt>
        <Cdtr>
          <Nm>Bravo Services SARL</Nm>
        </Cdtr>
        <CdtrAcct>
          <Id>
            <IBAN>FR1420041010050500013M02606</IBAN>
          </Id>
        </CdtrAcct>
        <RmtInf>
          <Ustrd>Invoice INV-7782</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>
```

Normalization notes: `de89 3704 0044 0532 0130 00` → `DE89370400440532013000`; `1500` → `1500.00`; execution date `15/06/2026` → `2026-06-15`.

---

## Validation checklist

- [ ] `xmlns` namespace matches the exact schema version your bank expects (`pain.001.001.09` vs `.03`)
- [ ] `MsgId` unique; `CreDtTm` is a valid ISO 8601 dateTime
- [ ] `GrpHdr/NbOfTxs` = total transactions; `GrpHdr/CtrlSum` = Σ all `InstdAmt`
- [ ] Each `PmtInf/NbOfTxs` and `CtrlSum` reconcile with its own transactions
- [ ] All IBANs uppercase, no spaces, pass the mod-97 check; BICs 8/11 chars
- [ ] `ChrgBr` correct for the rail (`SLEV` for SEPA SCT)
- [ ] Amounts have exactly 2 decimals and a valid `Ccy`
- [ ] Validated against the official ISO 20022 XSD and your bank's usage guidelines

---

*Last updated: 2026-06-12 — confirm the active pain.001 version (e.g. `.09`), SEPA SCT rulebook year, and your bank's CGI-MP / CBPR+ usage rules before upload.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a SEPA Direct Debit pain.008 XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c8961fb7-948a-4b0c-8ab1-514ca3b2cdaf`

Convert collection instructions into a pain.008 SEPA direct debit XML — creditor identifier, mandate data, FRST/RCUR/OOFF/FNAL sequence types, pre-notification rules, and a worked example

**Full skill instructions — Build a SEPA Direct Debit pain.008 XML:**

# Build a SEPA Direct Debit pain.008 XML

## Skill: Convert collection instructions into a pain.008 SEPA Direct Debit initiation XML

**Region:** Global (SEPA / ISO 20022 standard)
**Category:** Payments — ISO 20022 `pain.008` Customer Direct Debit Initiation (SEPA SDD Core / B2B)
**Does:** Takes a batch of direct-debit collections (CSV / JSON / pasted rows) and produces an **ISO 20022 `pain.008.001.08`** `CustomerDirectDebitInitiation` XML for the **SEPA SDD Core** (or **B2B**) scheme — creditor identifier, mandate data, `FRST`/`RCUR`/`OOFF`/`FNAL` sequence types, due dates and pre-notification rules.
**Schema version:** ISO 20022 `pain.008.001.08` (SEPA SDD Core & B2B 2023 rulebooks)

> The AI assembles the collection file; it does not debit anyone. SEPA SDD requires a valid signed mandate per debtor and lawful pre-notification (default 14 calendar days, can be shortened by agreement). Confirm the schema variant, scheme (Core vs B2B), and your bank's submission deadlines before upload.

---

## When this applies

- **SEPA SDD Core** — recurring/one-off euro collections from consumer or business debtors (8-week no-questions refund right).
- **SEPA SDD B2B** — collections from business debtors only; no refund right; debtor bank verifies the mandate.
- **Subscription / utility / membership billing** uploaded to a corporate banking channel.

---

## Collection procedure

1. **Read the source** — CSV/JSON/pasted rows, one per collection: debtor name, debtor IBAN, amount, mandate ID, mandate signature date, and the sequence type.
2. **Extract the creditor once** — name, IBAN, BIC, the **Creditor Identifier (CI)**, and the requested collection (due) date for the batch.
3. **Group into Payment Information blocks** — one `<PmtInf>` per (sequence type + due date + scheme). SEPA requires **separate** `<PmtInf>` blocks for `FRST` vs `RCUR` vs `OOFF` vs `FNAL`.
4. **Normalize** — IBANs uppercased/de-spaced; amounts 2 decimals; dates `YYYY-MM-DD`; sequence type uppercase enum.
5. **Compute control sums** — group and per-`PmtInf` `NbOfTxs`/`CtrlSum` as for pain.001.
6. **Emit the output** — one `<CstmrDrctDbtInitn>` document from the worked example.
7. **Validate** — work through the checklist.

---

## Source → pain.008 field map

| From the source | → Target element |
|---|---|
| Message ID (you assign) | `GrpHdr/MsgId` |
| Creation timestamp | `GrpHdr/CreDtTm` |
| Total count / sum | `GrpHdr/NbOfTxs`, `GrpHdr/CtrlSum` |
| Batch reference | `PmtInf/PmtInfId` |
| Payment method (always `DD`) | `PmtInf/PmtMtd` |
| Scheme (`CORE` / `B2B`) | `PmtInf/PmtTpInf/LclInstrm/Cd` |
| Sequence type | `PmtInf/PmtTpInf/SeqTp` |
| Requested collection date | `PmtInf/ReqdColltnDt` |
| Creditor name / IBAN / BIC | `Cdtr/Nm`, `CdtrAcct/Id/IBAN`, `CdtrAgt/FinInstnId/BICFI` |
| Creditor Identifier (CI) | `CdtrSchmeId/Id/PrvtId/Othr/Id` (`SchmeNm/Prtry` = `SEPA`) |
| Per-collection reference | `DrctDbtTxInf/PmtId/EndToEndId` |
| Amount | `InstdAmt` (`Ccy="EUR"`) |
| Mandate ID | `MndtRltdInf/MndtId` |
| Mandate signature date | `MndtRltdInf/DtOfSgntr` |
| Debtor name / IBAN | `Dbtr/Nm`, `DbtrAcct/Id/IBAN` |
| Remittance information | `RmtInf/Ustrd` |

---

## Document structure

```
Document
└── CstmrDrctDbtInitn
    ├── GrpHdr            (MsgId, CreDtTm, NbOfTxs, CtrlSum, InitgPty)
    └── PmtInf ...        (one per sequence type + due date)
        ├── PmtInfId, PmtMtd (DD), NbOfTxs, CtrlSum
        ├── PmtTpInf/SvcLvl/Cd (SEPA), LclInstrm/Cd (CORE|B2B), SeqTp
        ├── ReqdColltnDt
        ├── Cdtr / CdtrAcct / CdtrAgt
        ├── ChrgBr (SLEV)
        ├── CdtrSchmeId  (Creditor Identifier)
        └── DrctDbtTxInf ...
            ├── PmtId/EndToEndId
            ├── InstdAmt
            ├── DrctDbtTx/MndtRltdInf (MndtId, DtOfSgntr)
            ├── DbtrAgt
            ├── Dbtr / DbtrAcct
            └── RmtInf/Ustrd
```

---

## Code tables

### Sequence type (`SeqTp`)

| Code | Meaning |
|---|---|
| `FRST` | First collection of a recurring series |
| `RCUR` | Subsequent recurring collection |
| `OOFF` | One-off (single) collection |
| `FNAL` | Final collection of a series |

> Note: under the 2017+ rulebook `FRST` and `RCUR` may be merged operationally, but generating distinct values remains valid; keep them in separate `<PmtInf>` blocks.

### Local instrument (`LclInstrm/Cd`)

| Code | Scheme |
|---|---|
| `CORE` | SEPA Direct Debit Core |
| `B2B` | SEPA Direct Debit Business-to-Business |

---

## Calculation rules

- `CtrlSum` (group and per-`PmtInf`) = Σ `InstdAmt`, 2 decimals; `NbOfTxs` exact counts.
- All amounts in `EUR`.
- `ReqdColltnDt` must respect scheme lead times from the submission date (Core D-1 for FRST/OOFF and recurring under the unified timeline; B2B D-1 business day — confirm current rulebook).
- Pre-notification to the debtor at least 14 calendar days before `ReqdColltnDt` unless a shorter period was agreed.

---

## Worked example (end-to-end)

### Input — collection batch (JSON)

```json
[
  {"debtor": "Jane Doe", "iban": "DE75512108001245126199", "amount": 29.99, "mandate": "MND-1001", "signed": "2025-01-10", "seq": "RCUR", "ref": "SUB-2026-06-0001"},
  {"debtor": "John Roe", "iban": "NL02ABNA0123456789", "amount": 29.99, "mandate": "MND-1002", "signed": "2026-05-02", "seq": "RCUR", "ref": "SUB-2026-06-0002"}
]
```

Creditor: *StreamCo GmbH*, IBAN `DE21500500009876543210`, BIC `MARKDEF1100`, CI `DE98ZZZ09999999999`, collect `2026-06-20`.

### Output — pain.008.001.08 XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.008.001.08">
  <CstmrDrctDbtInitn>
    <GrpHdr>
      <MsgId>STRM-20260612-0001</MsgId>
      <CreDtTm>2026-06-12T10:00:00</CreDtTm>
      <NbOfTxs>2</NbOfTxs>
      <CtrlSum>59.98</CtrlSum>
      <InitgPty>
        <Nm>StreamCo GmbH</Nm>
      </InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>STRM-RCUR-20260620</PmtInfId>
      <PmtMtd>DD</PmtMtd>
      <NbOfTxs>2</NbOfTxs>
      <CtrlSum>59.98</CtrlSum>
      <PmtTpInf>
        <SvcLvl>
          <Cd>SEPA</Cd>
        </SvcLvl>
        <LclInstrm>
          <Cd>CORE</Cd>
        </LclInstrm>
        <SeqTp>RCUR</SeqTp>
      </PmtTpInf>
      <ReqdColltnDt>2026-06-20</ReqdColltnDt>
      <Cdtr>
        <Nm>StreamCo GmbH</Nm>
      </Cdtr>
      <CdtrAcct>
        <Id>
          <IBAN>DE21500500009876543210</IBAN>
        </Id>
      </CdtrAcct>
      <CdtrAgt>
        <FinInstnId>
          <BICFI>MARKDEF1100</BICFI>
        </FinInstnId>
      </CdtrAgt>
      <ChrgBr>SLEV</ChrgBr>
      <CdtrSchmeId>
        <Id>
          <PrvtId>
            <Othr>
              <Id>DE98ZZZ09999999999</Id>
              <SchmeNm>
                <Prtry>SEPA</Prtry>
              </SchmeNm>
            </Othr>
          </PrvtId>
        </Id>
      </CdtrSchmeId>
      <DrctDbtTxInf>
        <PmtId>
          <EndToEndId>SUB-2026-06-0001</EndToEndId>
        </PmtId>
        <InstdAmt Ccy="EUR">29.99</InstdAmt>
        <DrctDbtTx>
          <MndtRltdInf>
            <MndtId>MND-1001</MndtId>
            <DtOfSgntr>2025-01-10</DtOfSgntr>
          </MndtRltdInf>
        </DrctDbtTx>
        <DbtrAgt>
          <FinInstnId/>
        </DbtrAgt>
        <Dbtr>
          <Nm>Jane Doe</Nm>
        </Dbtr>
        <DbtrAcct>
          <Id>
            <IBAN>DE75512108001245126199</IBAN>
          </Id>
        </DbtrAcct>
        <RmtInf>
          <Ustrd>Subscription June 2026</Ustrd>
        </RmtInf>
      </DrctDbtTxInf>
      <DrctDbtTxInf>
        <PmtId>
          <EndToEndId>SUB-2026-06-0002</EndToEndId>
        </PmtId>
        <InstdAmt Ccy="EUR">29.99</InstdAmt>
        <DrctDbtTx>
          <MndtRltdInf>
            <MndtId>MND-1002</MndtId>
            <DtOfSgntr>2026-05-02</DtOfSgntr>
          </MndtRltdInf>
        </DrctDbtTx>
        <DbtrAgt>
          <FinInstnId/>
        </DbtrAgt>
        <Dbtr>
          <Nm>John Roe</Nm>
        </Dbtr>
        <DbtrAcct>
          <Id>
            <IBAN>NL02ABNA0123456789</IBAN>
          </Id>
        </DbtrAcct>
        <RmtInf>
          <Ustrd>Subscription June 2026</Ustrd>
        </RmtInf>
      </DrctDbtTxInf>
    </PmtInf>
  </CstmrDrctDbtInitn>
</Document>
```

Normalization notes: amounts `29.99` kept to 2 decimals; CtrlSum 29.99 + 29.99 = 59.98; sequence type forced to a separate `RCUR` `<PmtInf>`.

---

## Validation checklist

- [ ] `xmlns` matches the exact `pain.008` version your bank accepts
- [ ] One `<PmtInf>` per sequence type (`FRST`/`RCUR`/`OOFF`/`FNAL`)
- [ ] `LclInstrm/Cd` matches the scheme (`CORE` vs `B2B`) on every mandate
- [ ] Creditor Identifier present, well-formed, `SchmeNm/Prtry` = `SEPA`
- [ ] Each collection carries `MndtId` + `DtOfSgntr` from a valid signed mandate
- [ ] `NbOfTxs`/`CtrlSum` reconcile at group and `PmtInf` level
- [ ] `ReqdColltnDt` respects scheme lead time; debtor pre-notified
- [ ] Validated against the official ISO 20022 XSD and bank guidelines

---

*Last updated: 2026-06-12 — confirm the active pain.008 version, SEPA SDD Core/B2B rulebook lead times, and your bank's submission cut-offs before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Parse a pain.002 Payment Status Report

**Type:** Skill  
**Region:** universal  
**Skill ID:** `2899c26a-8964-443b-9a71-b525dd399230`

Convert an ISO 20022 pain.002 into structured payment-status data — group/payment/transaction status and ISO reason codes — to match accepted vs rejected items against the original pain.001/pain.008

**Full skill instructions — Parse a pain.002 Payment Status Report:**

# Parse a pain.002 Payment Status Report

## Skill: Convert an ISO 20022 pain.002 into structured payment-status data

**Region:** Global
**Category:** Payments — ISO 20022 pain.002 (Customer Payment Status Report)
**Does:** Takes a bank's **pain.002** status report (the acknowledgement/rejection response to a pain.001 or pain.008) and produces a structured dataset — group/payment/transaction status, ISO reason codes, and the original references — so the originator can match accepted vs rejected items and act on rejections.
**Standard:** ISO 20022 `pain.002.001` Customer Payment Status Report

> The AI parses the bank's status report; it does **not** transmit anything. Use it to reconcile the response against the original pain.001 (see `payments-banking/skills/build-iso20022-pain001.md`) or pain.008 (see `payments-banking/skills/build-sepa-direct-debit-pain008.md`). Status and reason codes follow the ISO 20022 external code lists — map rejections to a remediation action.

---

## When this applies

- An originator (corporate/treasury) that submitted a pain.001 credit transfer or pain.008 direct debit and received the bank's pain.002 response.
- Use it to extract the status at group, payment-information and transaction level, and surface every rejected item with its reason.
- Not for building the payment itself (see the pain.001 / pain.008 skills) or for statement parsing (see camt.053 / camt.054).

---

## Conversion procedure

1. **Read the source.** Accept the pain.002 XML. Identify the message namespace/version and the original message reference.
2. **Read the group status** (`OrgnlGrpInfAndSts`) — original message id, group status, and any group-level reason.
3. **Read each payment-information status** (`OrgnlPmtInfAndSts`) — original `PmtInfId` and its status.
4. **Read each transaction status** (`TxInfAndSts`) — original end-to-end id, status, and reason code/additional information for rejections.
5. **Summarise** — counts of ACCP/ACSP vs RJCT and the rejected references.
6. **Emit** the structured dataset.
7. **Validate** with the checklist.

---

## Source → status field map

| From the pain.002 | → Field |
|---|---|
| `OrgnlGrpInfAndSts/OrgnlMsgId` | `original.messageId` |
| `GrpSts` | `groupStatus` |
| `OrgnlPmtInfAndSts/OrgnlPmtInfId` | `paymentInfo[].id` |
| `OrgnlPmtInfAndSts/PmtInfSts` | `paymentInfo[].status` |
| `TxInfAndSts/OrgnlEndToEndId` | `paymentInfo[].transactions[].endToEndId` |
| `TxSts` | `...transactions[].status` |
| `StsRsnInf/Rsn/Cd` + `AddtlInf` | `...transactions[].reasonCode`, `reason` |

---

## Worked example (end-to-end)

### Input — pain.002 (XML)

```xml
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.002.001.10">
  <CstmrPmtStsRpt>
    <OrgnlGrpInfAndSts>
      <OrgnlMsgId>MSG-2026-0001</OrgnlMsgId>
      <GrpSts>PART</GrpSts>
    </OrgnlGrpInfAndSts>
    <OrgnlPmtInfAndSts>
      <OrgnlPmtInfId>PMT-001</OrgnlPmtInfId>
      <TxInfAndSts>
        <OrgnlEndToEndId>E2E-0001</OrgnlEndToEndId>
        <TxSts>ACSP</TxSts>
      </TxInfAndSts>
      <TxInfAndSts>
        <OrgnlEndToEndId>E2E-0002</OrgnlEndToEndId>
        <TxSts>RJCT</TxSts>
        <StsRsnInf><Rsn><Cd>AC04</Cd></Rsn><AddtlInf>Account closed</AddtlInf></StsRsnInf>
      </TxInfAndSts>
    </OrgnlPmtInfAndSts>
  </CstmrPmtStsRpt>
</Document>
```

### Output — structured status data

```json
{
  "original": { "messageId": "MSG-2026-0001" },
  "groupStatus": "PART",
  "paymentInfo": [
    {
      "id": "PMT-001",
      "transactions": [
        { "endToEndId": "E2E-0001", "status": "ACSP" },
        { "endToEndId": "E2E-0002", "status": "RJCT", "reasonCode": "AC04", "reason": "Account closed" }
      ]
    }
  ],
  "summary": { "accepted": 1, "rejected": 1, "rejectedRefs": ["E2E-0002"] }
}
```

*Normalisation notes:* group status `PART` means partially accepted; the rejected transaction carries reason code `AC04`; the summary counts each transaction's terminal status and lists rejected end-to-end references for remediation.

---

## Document structure

```
CstmrPmtStsRpt
├── OrgnlGrpInfAndSts (OrgnlMsgId, GrpSts)
└── OrgnlPmtInfAndSts[]
    ├── OrgnlPmtInfId / PmtInfSts
    └── TxInfAndSts[]
        ├── OrgnlEndToEndId
        ├── TxSts
        └── StsRsnInf (Rsn/Cd, AddtlInf)
```

---

## Code tables

### Status codes (ISO 20022 external)

| Code | Meaning |
|---|---|
| `ACCP` | Accepted (customer profile checks ok) |
| `ACSP` | Accepted, settlement in process |
| `ACSC` | Accepted, settlement completed |
| `PDNG` | Pending |
| `PART` | Partially accepted (group level) |
| `RJCT` | Rejected |

### Common rejection reason codes

| Code | Meaning |
|---|---|
| `AC01` | Incorrect account number |
| `AC04` | Account closed |
| `AC06` | Account blocked |
| `AM04` | Insufficient funds |
| `RR04` | Regulatory reason |

---

## Calculation rules

- A transaction's terminal status is its `TxSts`; absent that, it inherits the payment-info status, else the group status.
- **Summary counts**: accepted = transactions whose status starts `AC` (excluding RJCT); rejected = `RJCT`.
- Every rejected transaction must carry its original reference and reason code for matching back to the pain.001/pain.008.

---

## Validation checklist

- [ ] Message namespace/version identified; original message id captured
- [ ] Group, payment-information and transaction statuses extracted
- [ ] Every rejection carries its reason code and original end-to-end id
- [ ] Summary counts reconcile to the number of transactions in the report
- [ ] Rejected references matched back to the original pain.001 / pain.008
- [ ] Reason codes mapped to a remediation action

*Last updated: 2026-06-26 — verify the pain.002 version and the current ISO 20022 status/reason external code lists against iso20022.org and your bank's implementation guidelines.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Payment Exception and Returns Register

**Type:** Skill  
**Region:** universal  
**Skill ID:** `ecd4cdec-16a7-4a69-97d2-ffe7e15e1658`

Merge pain.002 rejects, ACH returns and notifications of change, camt.054 reversals and bank reject listings into one exception register — normalized reasons, repair vs re-presentment class, master-data actions, owners and a population reconciliation

**Full skill instructions — Build a Payment Exception and Returns Register:**

# Build a Payment Exception and Returns Register

## Skill: Convert rejects, returns and reversals from every payment channel into one normalized exception register with re-presentment decisions

**Region:** Global (ISO 20022 status reasons, NACHA return codes, national scheme rejects)
**Category:** Payments — payment exception management and repair
**Does:** Takes the status and return files produced after a payment or collection run — `pain.002` payment-status reports, ACH return and notification-of-change files, `camt.054` reversals and unpaid notifications, and the bank's own reject listings — and merges them into a single **exception register**: every failed item normalized to a common reason taxonomy, matched back to the originating payment run, classified as repairable / re-presentable / permanent, with an owner, a deadline and the master-data change the failure demands.
**Schema version:** `payment-exceptions v1`

> The AI classifies and routes; it does not re-submit. Re-presentment limits, mandate rules and correction deadlines are scheme law — the register states them, a human decides. A return that says "account closed" is also a master-data event: repairing only the payment and not the vendor record guarantees the same failure next cycle.

---

## When this applies

- **The day after a payment run** — reconciling what the bank accepted against what was sent.
- **Direct-debit collection cycles** — unpaids, refunds and mandate failures arrive for days after the collection date.
- **Chasing a "missing" supplier payment** — the answer is almost always a reject nobody read.
- **Master-data hygiene** — notifications of change and `AC01`/`AC03` rejects are the bank telling you your vendor record is wrong.

---

## Register procedure

1. **Read the sources.** Accept, in any combination: the parsed output of the `pain.002` status-report skill, an ACH return / notification-of-change file, parsed `camt.054` notifications, a bank reject listing (CSV or PDF), and the **originating payment run proposal** (`payment-run v1`) or payment file. The proposal is what makes the register complete rather than a list of orphan rejects.
2. **Establish the population.** Every payment in the originating run is either **accepted**, **exception**, or **unreported**. Count all three. An unreported payment is not a success: it is an item the bank has said nothing about, and it belongs in the register with status `unreported` and a chase action.
3. **Match each exception to its origin.** Match on, in order of reliability: the end-to-end identifier (`EndToEndId` / trace number), the payment reference, then payee + amount + date. Record which key matched — a low-confidence match is itself a finding.
4. **Normalize the reason.** Map each channel's native code to the common taxonomy in *Code tables* while keeping the original code and its literal text. Never paraphrase a scheme code into a guess: if a code is unknown to you, carry it through as `unmapped` with its raw text and say so.
5. **Classify the failure.** Assign a `class`: `repairable` (fix the data and re-send), `representable` (re-submit unchanged within scheme limits), `permanent` (never re-send), `dispute` (customer/authorisation challenge), or `informational` (accepted with a mandated data change, e.g. a notification of change).
6. **Derive the master-data action.** Where the reason implies a record change — new account number, changed routing/branch, closed account, changed name, cancelled mandate — emit an explicit `masterDataAction` naming the field, the old value, the new value where the bank supplied it, and the deadline the scheme imposes.
7. **Derive the re-presentment decision.** For representable items, state the attempt number, the scheme's limit, the earliest and latest re-presentment dates, and whether the item is still inside them. Never propose an attempt beyond the stated limit.
8. **Assign owner and deadline.** Each exception gets an owner role (AP, AR/collections, treasury, vendor master, customer service) and a due date derived from the scheme deadline or the internal SLA.
9. **Reconcile the money.** `acceptedValue + exceptionValue + unreportedValue` must equal the originating run's control total. If it does not, an item is missing from one of the inputs and the register is incomplete — say so loudly rather than presenting a tidy but partial list.
10. **Emit.** The `payment-exceptions v1` JSON per the worked example, with an ageing view of anything still open from earlier cycles if the user supplies the prior register.

---

## Source → register field map

| From the source | → Output field |
|---|---|
| `pain.002` `OrgnlEndToEndId` / ACH trace number | `exceptions[].endToEndId` |
| `pain.002` `TxSts` (`RJCT`/`ACCP`/`PDNG`) | `exceptions[].nativeStatus` |
| `pain.002` `StsRsnInf/Rsn/Cd` + `AddtlInf` | `exceptions[].nativeCode`, `.nativeText` |
| ACH return addenda: return reason code | `exceptions[].nativeCode` (channel `ach-return`) |
| ACH notification of change: change code + corrected data | `exceptions[].masterDataAction` |
| `camt.054` reversal reason | `exceptions[].nativeCode` (channel `camt054`) |
| Originating run: paymentId, payee, amount, currency | `exceptions[].paymentId`, `.payee`, `.amount`, `.currency` |
| Originating run: control total | `reconciliation.runControlTotal` |
| Prior register (optional) | `ageing[]` |

---

## Output structure

```
payment-exceptions v1
├── header        (registerId, originatingRunId, sources[], preparedAt)
├── exceptions[]  (per failed item: origin match, native + normalized reason,
│                  class, masterDataAction, representment, owner, dueDate)
├── unreported[]  (payments with no status from any channel)
├── masterData[]  (the consolidated record changes the returns demand)
├── reconciliation (accepted / exception / unreported vs the run control total)
├── ageing[]      (exceptions still open from prior cycles, by bucket)
└── summary       (counts and value by class and by normalized reason)
```

---

## Code tables

### Normalized reason taxonomy

| Normalized reason | Meaning | Typical class |
|---|---|---|
| `accountInvalid` | Account number or IBAN does not exist / is malformed | repairable |
| `accountClosed` | Account existed, now closed | repairable |
| `bankIdInvalid` | Routing / BIC / sort code wrong or the branch has moved | repairable |
| `nameMismatch` | Account holder name does not match the instruction | repairable |
| `insufficientFunds` | Debtor account could not fund the collection | representable |
| `noMandate` | Mandate missing, cancelled or expired | permanent until re-signed |
| `mandateAmended` | Mandate data changed at the debtor's bank | informational |
| `customerRefused` | Debtor refused / requested a refund | dispute |
| `duplicate` | Scheme detected a duplicate instruction | permanent |
| `formatError` | File or message failed structural validation | repairable |
| `regulatoryReason` | Blocked for sanctions/regulatory review | permanent — escalate |
| `beneficiaryDeceased` | Payee deceased | permanent |
| `currencyNotSupported` | Scheme cannot carry the instructed currency | repairable |
| `unmapped` | Code not recognised; raw text carried through | review |

### Channel

| Code | Source |
|---|---|
| `pain002` | ISO 20022 payment status report |
| `ach-return` | NACHA return entry (addenda) |
| `ach-noc` | NACHA notification of change |
| `camt054` | Debit/credit notification, reversals and unpaids |
| `bank-listing` | The bank's proprietary reject report |

### Class → action

| Class | What happens next |
|---|---|
| `repairable` | Correct the payee master, rebuild the payment, include in the next run |
| `representable` | Re-submit unchanged within the scheme's attempt limit and window |
| `permanent` | Do not re-send; resolve commercially or legally |
| `dispute` | Route to collections / customer service with the evidence pack |
| `informational` | Payment succeeded; apply the mandated data change before the next cycle |

---

## Calculation rules

- **Exception value** = Σ `amount` of every exception, per currency. Never mix currencies in one total; report per currency and state the FX-converted group figure separately with its rate.
- **Population identity**: `acceptedCount + exceptionCount + unreportedCount = originatingRunPaymentCount`, and the same identity must hold for value per currency. A failure here means an input file is missing.
- **Re-presentment window**: earliest = return date + the scheme's minimum wait; latest = original due date + the scheme's maximum window. Both come from the **user-supplied scheme rules**; if they are not supplied, emit the dates as `null` and say the rules are required — never invent a scheme deadline.
- **Attempt number** = prior attempts on the same underlying receivable + 1. Compare against the scheme's limit before proposing a re-presentment.
- **Ageing buckets** for open exceptions: `0-7`, `8-30`, `31-60`, `60+` days from first failure.
- **Recovery rate** = `Σ value resolved ÷ Σ value entering the register`, over the period the user asks for; recomputed from the item rows.

---

## Worked example (end-to-end)

### Input — a pain.002, an ACH return file and an ACH NOC, against run PR-2608

```
ORIGINATING RUN PR-2608 — 4 payments, control totals:
  EUR 105 750.00 (2 payments) | USD 44 000.00 (1) | GBP 22 000.00 (1)

pain.002 (EUR file, MsgId PR2608-EUR)
  OrgnlEndToEndId PR-2608-001  TxSts ACCP
  OrgnlEndToEndId PR-2608-002  TxSts RJCT  Rsn/Cd AC04  AddtlInf "Closed account number"

ACH return file (USD)
  trace 021000021000455  R02  "Account Closed"  amount 44000.00  entry PR-2608-003

ACH notification of change (USD)
  trace 021000021000455  C01  corrected DFI account number 0009988776

Bacs (GBP): no report received as at 2026-09-02.
```

### After normalization (intermediate)

| Payment | Channel | Native | Normalized | Class |
|---|---|---|---|---|
| PR-2608-001 | pain002 | ACCP | — | accepted |
| PR-2608-002 | pain002 | AC04 | `accountClosed` | repairable |
| PR-2608-003 | ach-return | R02 | `accountClosed` | repairable |
| PR-2608-003 | ach-noc | C01 | `mandateAmended` → account correction | informational |
| PR-2608-004 | — | — | — | unreported |

The ACH case is the instructive one: the return says the account is closed **and** the notification of change supplies the replacement account number. The payment is repaired from the NOC rather than by asking the supplier, and the vendor master must be updated within the scheme's six banking days.

### Output — `payment-exceptions v1`

```json
{
  "schema": "payment-exceptions v1",
  "header": {
    "registerId": "EXC-2026-09-02",
    "originatingRunId": "PR-2608",
    "preparedAt": "2026-09-02T09:00:00Z",
    "sources": [
      { "channel": "pain002", "reference": "PR2608-EUR", "receivedAt": "2026-09-01T06:12:00Z" },
      { "channel": "ach-return", "reference": "RET-20260901", "receivedAt": "2026-09-01T13:40:00Z" },
      { "channel": "ach-noc", "reference": "NOC-20260901", "receivedAt": "2026-09-01T13:40:00Z" }
    ]
  },
  "exceptions": [
    {
      "exceptionId": "EXC-001",
      "paymentId": "PR-2608-002",
      "endToEndId": "PR-2608-002",
      "matchKey": "endToEndId",
      "matchConfidence": "high",
      "payee": "Vector Logistics BV",
      "amount": 9350.00,
      "currency": "EUR",
      "channel": "pain002",
      "nativeStatus": "RJCT",
      "nativeCode": "AC04",
      "nativeText": "Closed account number",
      "normalizedReason": "accountClosed",
      "class": "repairable",
      "masterDataAction": {
        "field": "iban",
        "oldValue": "NL91ABNA0417164300",
        "newValue": null,
        "note": "Bank did not supply a replacement IBAN. Obtain the new account from the supplier by callback to a number in the vendor master, then re-validate before re-sending."
      },
      "representment": null,
      "owner": "vendor-master",
      "dueDate": "2026-09-05",
      "status": "open"
    },
    {
      "exceptionId": "EXC-002",
      "paymentId": "PR-2608-003",
      "endToEndId": "021000021000455",
      "matchKey": "traceNumber",
      "matchConfidence": "high",
      "payee": "Pemberton Tooling Inc",
      "amount": 44000.00,
      "currency": "USD",
      "channel": "ach-return",
      "nativeStatus": "RETURNED",
      "nativeCode": "R02",
      "nativeText": "Account Closed",
      "normalizedReason": "accountClosed",
      "class": "repairable",
      "masterDataAction": {
        "field": "accountNumber",
        "oldValue": "0001234567",
        "newValue": "0009988776",
        "note": "Replacement account supplied by the paired notification of change C01; apply to the vendor master before the next run.",
        "sourceChannel": "ach-noc",
        "sourceCode": "C01"
      },
      "representment": null,
      "owner": "vendor-master",
      "dueDate": "2026-09-09",
      "deadlineBasis": "Scheme requires the notified change to be applied before the next entry to that account; confirm the current NACHA timing rule.",
      "status": "open"
    }
  ],
  "unreported": [
    {
      "paymentId": "PR-2608-004",
      "payee": "Kestrel Facilities Ltd",
      "amount": 22000.00,
      "currency": "GBP",
      "method": "bacs",
      "sentOn": "2026-08-31",
      "expectedReportBy": "2026-09-02",
      "action": "Chase Barclays for the Bacs input report; a three-day cycle should have reported by 2026-09-02.",
      "owner": "treasury"
    }
  ],
  "masterData": [
    {
      "payeeId": "V-1120",
      "payee": "Pemberton Tooling Inc",
      "field": "accountNumber",
      "oldValue": "0001234567",
      "newValue": "0009988776",
      "evidence": "ACH notification of change C01, trace 021000021000455",
      "requiresCallback": false,
      "dueDate": "2026-09-09"
    },
    {
      "payeeId": "V-1131",
      "payee": "Vector Logistics BV",
      "field": "iban",
      "oldValue": "NL91ABNA0417164300",
      "newValue": null,
      "evidence": "pain.002 AC04 — closed account, no replacement supplied",
      "requiresCallback": true,
      "dueDate": "2026-09-05"
    }
  ],
  "reconciliation": {
    "runControlTotal": [
      { "currency": "EUR", "payments": 2, "value": 105750.00 },
      { "currency": "USD", "payments": 1, "value": 44000.00 },
      { "currency": "GBP", "payments": 1, "value": 22000.00 }
    ],
    "accepted": [
      { "currency": "EUR", "payments": 1, "value": 96400.00 }
    ],
    "exceptions": [
      { "currency": "EUR", "payments": 1, "value": 9350.00 },
      { "currency": "USD", "payments": 1, "value": 44000.00 }
    ],
    "unreported": [
      { "currency": "GBP", "payments": 1, "value": 22000.00 }
    ],
    "populationIdentityHolds": true
  },
  "ageing": [],
  "summary": {
    "byClass": [
      { "class": "repairable", "count": 2, "value": [{ "currency": "EUR", "value": 9350.00 }, { "currency": "USD", "value": 44000.00 }] }
    ],
    "byReason": [
      { "normalizedReason": "accountClosed", "count": 2 }
    ],
    "unmappedCodes": []
  }
}
```

Transformations shown explicitly: ISO `AC04` and NACHA `R02` both normalize to `accountClosed` while their native codes and literal texts are preserved; the NOC `C01` becomes a `masterDataAction` on the account-number field rather than a second exception; population identity `96 400.00 + 9 350.00 = 105 750.00` EUR, `44 000.00 = 44 000.00` USD, `22 000.00 = 22 000.00` GBP → every payment in PR-2608 is accounted for.

---

## Validation checklist

- [ ] Every payment in the originating run is classified accepted, exception or unreported — none missing
- [ ] Population identity holds by count **and** by value, per currency
- [ ] Each exception matched to its origin, with the match key and confidence recorded
- [ ] Native code and literal text preserved alongside the normalized reason
- [ ] Unrecognised codes carried through as `unmapped` rather than guessed
- [ ] Every reason implying a record change produces an explicit `masterDataAction`
- [ ] A bank-supplied replacement account is used; a *missing* replacement triggers a callback, never an email
- [ ] Re-presentment dates and attempt limits come from supplied scheme rules, or are `null` with the gap stated
- [ ] Every exception has an owner and a due date
- [ ] Unreported items have a chase action and an expected-report date — silence is not success

---

*Last updated: 2026-08-30 — return-code meanings, re-presentment limits and notification-of-change deadlines are scheme rules that change; confirm the current NACHA, SEPA and national scheme rulebooks before acting on a re-presentment date produced here.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payment Run & Disbursement Controls filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
