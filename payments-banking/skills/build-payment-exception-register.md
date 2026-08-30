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
