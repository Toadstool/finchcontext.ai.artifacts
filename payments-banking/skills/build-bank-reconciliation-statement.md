# Build a Book-to-Bank Reconciliation Statement

## Skill: Reconcile the GL cash ledger to the bank statement and emit an auditable statement whose adjusted balances agree

**Region:** Global (bank-format agnostic; supports any GL cash-account export)
**Category:** Reporting & controls — period-end bank reconciliation
**Does:** Takes the general-ledger cash account for a period and the bank's statement for the same account and period, matches them item by item, and produces an **auditable bank reconciliation statement**: matched items, outstanding cheques and payments in transit, deposits in transit, unrecorded bank items (fees, interest, returns), errors on either side, an ageing of every reconciling item, and the two adjusted balances — which must agree exactly.
**Schema version:** `bank-rec v1`

> The AI reconciles and proposes; it does not post. Every adjusting journal it suggests is a proposal for a preparer to accept, with the evidence attached. A reconciliation that "balances" only because a plug line was added is a failed reconciliation — this skill emits the unexplained difference as its own line and marks the reconciliation as not agreed.

---

## When this applies

- **Every month-end close** — the control auditors test first, and the one most often carrying stale items.
- **Daily reconciliation of a high-volume account** — collections or disbursement accounts where the exposure is real.
- **Investigating a cash variance** before the ledger is reported.
- **Preparing the reconciliation an auditor will inspect** — the ageing of reconciling items is the finding, not the balance.

---

## Reconciliation procedure

1. **Read the sources.** The **GL cash ledger** for the account and period: date, journal/document reference, description, debit/credit or signed amount, cleared flag if the system carries one. The **bank statement** for the same account and period (ideally the parsed `camt.053` / `MT940` / `BAI2` dataset): opening balance, entries, closing balance. Optionally the **prior period's reconciliation** so brought-forward items are carried in rather than rediscovered.
2. **Agree the perimeter.** Confirm the account identifier, the currency and the exact period on both sides. A ledger for a different date range or a statement covering two accounts is the most common cause of an unreconcilable difference — check first, reconcile second.
3. **Carry forward.** Load the prior reconciliation's open items. Each one is expected to clear this period; any that has not is aged, and any that has cleared is matched off and removed.
4. **Match.** Run the ladder: (a) exact bank reference or cheque number plus amount; (b) exact amount and date within a tolerance of *n* days; (c) a many-to-one match where one bank entry corresponds to a batch of ledger lines (a payment run, a lockbox deposit) and the batch sums to the entry; (d) a one-to-many match where the bank split a single ledger entry. Record the rule and the confidence for each match.
5. **Classify what is left.**
   - **In the ledger, not on the bank** → outstanding cheque / payment in transit (credit side), or deposit in transit (debit side).
   - **On the bank, not in the ledger** → unrecorded bank item: fee, interest, standing order, returned item, direct debit, or a receipt not yet booked. Each of these produces a **proposed journal**.
   - **Amount differs on both sides** → an error; state which side is wrong and by how much, and never adjust the bank's figure in the ledger's favour without evidence.
6. **Age every reconciling item.** Days since the item's own date, bucketed. An outstanding cheque older than the country's staleness period (commonly six months — confirm) is flagged for write-back; a deposit in transit older than a few days is a genuine exception, not a timing difference.
7. **Compute the adjusted balances.** Both directions, from the two ends toward the middle (see *Calculation rules*). They must be equal. If they are not, emit the difference as `unexplainedDifference` and set `agreed: false` — never force it.
8. **Propose the journals.** One per unrecorded bank item and per ledger error, with account, amount, direction and the statement line as evidence.
9. **Emit.** The `bank-rec v1` JSON per the worked example, with the sign-off block (preparer, reviewer, date) left for humans to complete.

---

## Source → reconciliation field map

| From the source | → Output field |
|---|---|
| GL: account code, account name | `header.glAccount` |
| GL: period-end balance | `balances.bookBalance` |
| GL line: date, reference, description, signed amount | `ledgerItems[]` |
| Bank: statement closing balance (`CLBD`) | `balances.bankBalance` |
| Bank entry: booking date, reference, amount, bank tx code | `bankItems[]` |
| Bank entry with no ledger counterpart | `unrecordedBankItems[]`, `proposedJournals[]` |
| Ledger line with no bank counterpart | `outstandingPayments[]` or `depositsInTransit[]` |
| Prior reconciliation open items | `broughtForward[]` |

---

## Output structure

```
bank-rec v1
├── header       (account, currency, period, preparedAt, source references)
├── balances     (bookBalance, bankBalance, adjusted balances, agreed flag)
├── matched[]    (ledger ↔ bank pairs with the rule that matched them)
├── outstandingPayments[]  (issued, not yet presented)
├── depositsInTransit[]    (banked, not yet credited)
├── unrecordedBankItems[]  (on the bank, not in the ledger)
├── errors[]     (amount differs; which side and by how much)
├── broughtForward[] (prior-period items, with clear/still-open status)
├── ageing[]     (reconciling items by bucket, with the oldest named)
├── proposedJournals[] (one per unrecorded item or ledger error)
└── signOff      (preparer / reviewer fields, left blank for humans)
```

---

## Code tables

### Reconciling-item type

| Code | Side | Meaning |
|---|---|---|
| `outstandingPayment` | ledger | Cheque or transfer issued, not yet presented |
| `depositInTransit` | ledger | Receipt banked, not yet credited |
| `bankFee` | bank | Charge taken by the bank, not booked |
| `bankInterest` | bank | Interest credited or debited, not booked |
| `standingOrder` | bank | Recurring debit not booked |
| `returnedItem` | bank | Payment or collection reversed by the bank |
| `unbookedReceipt` | bank | Customer receipt not yet applied in the ledger |
| `ledgerError` | ledger | Wrong amount or wrong sign posted |
| `bankError` | bank | Bank posted an entry in error; raise with the bank |
| `unexplained` | — | Difference no rule accounts for |

### Match rule

| Rule | Basis |
|---|---|
| `M1` | Bank reference / cheque number **and** amount |
| `M2` | Amount **and** date within the day tolerance |
| `M3` | Many ledger lines to one bank entry, summing exactly |
| `M4` | One ledger line split across several bank entries |
| `M5` | Manual carry-forward match from the prior reconciliation |

### Ageing bucket

`0-7` · `8-30` · `31-90` · `91-180` · `180+` days

---

## Calculation rules

- **Adjusted bank balance** = `bankBalance + Σ depositsInTransit − Σ outstandingPayments ± bankErrors`.
- **Adjusted book balance** = `bookBalance + Σ unrecorded bank credits − Σ unrecorded bank debits ± ledgerErrors`.
- **Agreement test**: `adjustedBankBalance − adjustedBookBalance` must equal `0.00`. Any residual is reported as `unexplainedDifference` and sets `agreed: false`.
- **Never plug.** A balancing line with no supporting item is prohibited; the unexplained difference is the output, not a line item to be absorbed.
- **Signs are set once**, at intake: money into the account is positive on both sides. Do not re-sign in any later step.
- **Ageing** = period-end date − the item's own date, in days, bucketed as above. The **oldest** open item in each category is named explicitly on the output.
- **Batch match (M3)** requires the ledger lines to sum **exactly** to the bank entry, to the minor unit; a near-sum is not a match, it is an error.
- Every subtotal is recomputed from the item rows; the ledger's own closing balance is checked against the sum of its lines and the difference reported if they disagree.

---

## Worked example (end-to-end)

### Input — GL cash ledger and bank statement, August 2026

```
GL CASH ACCOUNT 1010 — EUR — closing book balance 2026-08-31: 351 205.45

date        ref        description                     amount
2026-08-03  JV-8801    Customer receipt Northwind      +142000.00
2026-08-12  PR-2601    Payment run Aug 1               -118420.10
2026-08-27  DEP-0433   Cheque deposit Halden           +9985.00
2026-08-28  JV-8840    Receipt Pemberton               +31200.00
2026-08-31  PR-2608    Payment run Aug 2 (issued)      -105750.00
... (prior lines omitted; balance rolls to 351 205.45)

BANK STATEMENT (camt.053 parsed) — closing 2026-08-31: 456 542.95
2026-08-03  +142000.00  Northwind Labs        ref NWL-PAY-88101
2026-08-13  -118420.10  Payment run           ref PR-2601
2026-08-28   +31200.00  Pemberton Univ        ref INV-4402
2026-08-31     -412.50  Account maintenance fee
2026-08-31     +120.00  Credit interest

PRIOR RECONCILIATION (2026-07-31): outstanding cheque CHQ-2287, 1 800.00, issued 2026-02-14 — still open
```

### After matching (intermediate)

| Item | Side | Treatment |
|---|---|---|
| 142 000.00 receipt | both | matched `M2` |
| 118 420.10 payment run | both | matched `M1` (ref PR-2601), bank booked one day later |
| 31 200.00 receipt | both | matched `M1` |
| 9 985.00 cheque deposit | ledger only | deposit in transit, banked 2026-08-27 |
| 105 750.00 payment run PR-2608 | ledger only | outstanding payment, issued 2026-08-31 |
| 412.50 fee | bank only | unrecorded bank item → journal |
| 120.00 interest | bank only | unrecorded bank item → journal |
| CHQ-2287 1 800.00 | brought forward | still outstanding, 198 days old → write-back review |

Adjusted bank = `456 542.95 + 9 985.00 − 105 750.00 − 1 800.00` = `358 977.95`.
Adjusted book = `351 205.45 − 412.50 + 120.00` = `350 912.95`.
These do **not** agree: the difference is `8 065.00`, which is investigated before the reconciliation is issued.

### Output — `bank-rec v1`

```json
{
  "schema": "bank-rec v1",
  "header": {
    "glAccount": "1010 Cash at bank — EUR",
    "bankAccount": "DE89370400440532013000",
    "currency": "EUR",
    "periodStart": "2026-08-01",
    "periodEnd": "2026-08-31",
    "preparedAt": "2026-09-02T11:00:00Z",
    "sources": ["GL export 1010 2026-08", "camt.053 statement 2026-08-31", "reconciliation 2026-07-31"]
  },
  "balances": {
    "bookBalance": 351205.45,
    "bankBalance": 456542.95,
    "adjustedBankBalance": 358977.95,
    "adjustedBookBalance": 350912.95,
    "unexplainedDifference": 8065.00,
    "agreed": false
  },
  "matched": [
    { "ledgerRef": "JV-8801", "bankRef": "NWL-PAY-88101", "amount": 142000.00, "rule": "M2", "confidence": "high" },
    { "ledgerRef": "PR-2601", "bankRef": "PR-2601", "amount": -118420.10, "rule": "M1", "confidence": "high", "note": "Bank booked 2026-08-13, ledger dated 2026-08-12 — within the 3-day tolerance." },
    { "ledgerRef": "JV-8840", "bankRef": "INV-4402", "amount": 31200.00, "rule": "M1", "confidence": "high" }
  ],
  "outstandingPayments": [
    { "ref": "PR-2608", "description": "Payment run Aug 2, issued 2026-08-31", "date": "2026-08-31", "amount": 105750.00, "ageDays": 0, "bucket": "0-7" }
  ],
  "depositsInTransit": [
    { "ref": "DEP-0433", "description": "Cheque deposit Halden Institute", "date": "2026-08-27", "amount": 9985.00, "ageDays": 4, "bucket": "0-7" }
  ],
  "unrecordedBankItems": [
    { "type": "bankFee", "date": "2026-08-31", "description": "Account maintenance fee", "amount": -412.50, "bankRef": "FEE-0831" },
    { "type": "bankInterest", "date": "2026-08-31", "description": "Credit interest", "amount": 120.00, "bankRef": "INT-0831" }
  ],
  "errors": [],
  "broughtForward": [
    { "ref": "CHQ-2287", "type": "outstandingPayment", "date": "2026-02-14", "amount": 1800.00, "status": "stillOpen", "ageDays": 198, "bucket": "180+", "action": "Beyond the six-month cheque staleness period — confirm the local rule, then propose a write-back and reissue if the payee still expects the funds." }
  ],
  "ageing": [
    { "bucket": "0-7", "count": 2, "value": 115735.00 },
    { "bucket": "180+", "count": 1, "value": 1800.00, "oldestItem": "CHQ-2287 dated 2026-02-14" }
  ],
  "proposedJournals": [
    { "id": "PJ-1", "description": "Record August bank charges", "debit": "6400 Bank charges", "credit": "1010 Cash at bank", "amount": 412.50, "evidence": "Statement line 2026-08-31 'Account maintenance fee'" },
    { "id": "PJ-2", "description": "Record August credit interest", "debit": "1010 Cash at bank", "credit": "7200 Interest income", "amount": 120.00, "evidence": "Statement line 2026-08-31 'Credit interest'" }
  ],
  "investigation": [
    "The reconciliation does not agree: 8 065.00. Before issuing, check (a) whether any August ledger line was posted to a different cash account, (b) whether the statement covers the full period, and (c) whether a receipt banked in August was posted in September. Do not add a balancing entry."
  ],
  "signOff": { "preparer": null, "preparedOn": null, "reviewer": null, "reviewedOn": null },
  "checks": {
    "perimeterConfirmed": true,
    "ledgerLinesSumToBookBalance": true,
    "signsSetOnceAtIntake": true,
    "noPlugLine": true,
    "adjustedBalancesAgree": false
  }
}
```

Transformations shown explicitly: adjusted bank `456 542.95 + 9 985.00 − 105 750.00 − 1 800.00` → `358 977.95`; adjusted book `351 205.45 − 412.50 + 120.00` → `350 912.95`; difference `358 977.95 − 350 912.95` → `8 065.00`, reported as `unexplainedDifference` with `agreed: false` and an investigation list, rather than absorbed into a balancing line. This is the correct behaviour: a reconciliation that does not agree must say so.

---

## Validation checklist

- [ ] Account, currency and period confirmed identical on both sides before matching
- [ ] Prior-period open items carried forward and each one cleared or aged
- [ ] Every ledger line and every bank entry is either matched or classified — none left silent
- [ ] Match rule and confidence recorded per pair; batch matches sum exactly
- [ ] Ledger lines sum to the stated book balance (difference reported if not)
- [ ] Signs set once at intake and never flipped downstream
- [ ] Adjusted bank and adjusted book balances computed from the two ends and compared
- [ ] Any residual reported as `unexplainedDifference` with `agreed: false` — **no plug line**
- [ ] Every unrecorded bank item has a proposed journal with the statement line as evidence
- [ ] Reconciling items aged, and the oldest item in each category named
- [ ] Sign-off block left for a human preparer and reviewer

---

*Last updated: 2026-08-30 — cheque staleness periods, write-back rules and the tolerance for date differences are local policy and local law; confirm both before acting on a write-back proposal produced here.*
