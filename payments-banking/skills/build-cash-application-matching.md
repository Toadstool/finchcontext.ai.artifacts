# Build a Cash Application File from Bank Entries and Open AR

## Skill: Match bank statement receipts to open AR invoices and emit postable clearing lines with an unapplied register

**Region:** Global (works from any parsed statement — camt.053, MT940, BAI2 — and any AR open-item export)
**Category:** Order-to-cash — cash application and receivables clearing
**Does:** Takes the parsed bank statement entries for a period, the open accounts-receivable ledger, and any remittance data (`remittance v1`), and produces a **cash application file**: each receipt matched to the invoices it clears through a deterministic matching ladder, with tolerance, deductions, partial payments, overpayments, bank charges and FX differences handled explicitly, plus an unapplied register naming every receipt the rules could not close and the reason.
**Schema version:** `cash-application v1`

> The AI matches on evidence, in a stated order, and shows the rule that produced every match. It never applies cash on a hunch: a receipt with no usable reference goes to the unapplied register with a candidate list for a human, not to the oldest open invoice. Nothing here posts to a ledger — the output is the file a person reviews and imports.

---

## When this applies

- **Daily cash application** — the single most repetitive task in receivables.
- **Month-end AR close** — clearing the unapplied account before the ledger is reported.
- **Customers who pay by batch** with a separate remittance advice.
- **Cross-currency receipts** where the bank credit and the invoice are in different currencies.

---

## Matching procedure

1. **Read the sources.** The **statement entries** (from the camt.053 / MT940 / BAI2 parsing skills, or a bank CSV): booking date, value date, signed amount, currency, counterparty, `EndToEndId`, remittance text, bank reference. The **open AR ledger**: customer ID and name, invoice number, invoice date, due date, currency, open amount, and any customer bank-account identifiers. Optional **remittance data**, and the **matching parameters** (tolerance, whether unreferenced receipts may auto-match, the deduction write-off ceiling).
2. **Filter to receipts.** Only credits (positive signed entries) are candidates. Debits, transfers between own accounts, and bank charges are excluded and listed separately so the population is complete.
3. **Identify the customer.** In order: an exact match on the counterparty's IBAN/account against the customer master; an `EndToEndId` or reference that encodes a customer number; the counterparty name matched to the customer master by exact then normalised comparison (case, punctuation, legal-form suffixes). Record which signal identified the customer and its confidence. Never let a fuzzy name match alone justify clearing an invoice.
4. **Run the matching ladder** — in this order, stopping at the first rule that closes the receipt:
   1. **R1 Exact reference, exact amount** — an invoice number appears in the remittance or `EndToEndId` and the amount equals the invoice's open amount.
   2. **R2 Remittance-driven** — a `remittance v1` allocation set for this payment reference; apply it line by line, including the coded deductions.
   3. **R3 Multi-invoice sum** — a subset of the customer's open invoices sums exactly to the receipt. Only accept a **unique** subset; if two different subsets both sum to the amount, the receipt is ambiguous and goes to unapplied.
   4. **R4 Exact amount, single invoice** — one open invoice for the identified customer matches the amount exactly, with no reference.
   5. **R5 Within tolerance** — the receipt matches an invoice or subset within the tolerance, and the residual is coded (bank charge, FX difference, settlement discount) rather than written off silently.
   6. **R6 Partial payment** — the receipt is less than one invoice and the remittance says which; the invoice stays open for the balance.
5. **Code the residual.** Any difference between a receipt and the invoices it clears is classified: `settlementDiscount`, `bankCharge`, `fxDifference`, `shortPayDeduction`, `overpayment`, or `unexplained`. A residual over the write-off ceiling **must not** be written off — it becomes a deduction item with an owner.
6. **Handle cross-currency.** Where the receipt currency differs from the invoice currency, apply the supplied FX rate, post the difference to a realised-FX line, and show the rate and its as-of. If no rate is supplied, stop and ask.
7. **Handle overpayments and on-accounts.** An overpayment clears the invoices and leaves an `onAccount` line for the customer; it is never spread across unrelated invoices to make the receipt disappear.
8. **Build the unapplied register.** Every unmatched receipt gets: the reason it failed, the customer identification signal if any, and up to five ranked **candidate** invoices with the evidence for each — so the human finishes the job in seconds rather than re-doing it.
9. **Reconcile.** `Σ matched + Σ unapplied = Σ receipts in the period`, by count and by value per currency. Also check that no invoice is cleared twice and that no cleared amount exceeds the invoice's open amount.
10. **Emit.** The `cash-application v1` JSON per the worked example.

---

## Source → cash-application field map

| From the source | → Output field |
|---|---|
| Statement entry: signed amount, currency | `receipts[].amount`, `.currency` |
| Statement entry: booking / value date | `receipts[].bookingDate`, `.valueDate` |
| Statement entry: `EndToEndId` / reference | `receipts[].endToEndId` |
| Statement entry: remittance text (`RmtInf/Ustrd`, `:86:`, BAI2 detail) | `receipts[].remittanceText` |
| Statement entry: counterparty name / IBAN | `receipts[].counterparty`, `.counterpartyAccount` |
| AR open item: customer, invoice, open amount | `applications[].invoiceNo`, `.customerId`, `.openAmount` |
| `remittance v1` allocations | `applications[]` produced by rule `R2` |
| Matching parameters: tolerance, ceiling | `header.tolerance`, `header.writeOffCeiling` |
| FX rate table | `applications[].fx` |

---

## Output structure

```
cash-application v1
├── header        (period, accounts, tolerance, writeOffCeiling, ruleOrder)
├── receipts[]    (every credit entry in scope, with its match outcome)
├── applications[] (postable clearing lines: receipt → invoice, amount, residual)
├── residuals[]   (coded differences, with owner and whether written off)
├── onAccount[]   (overpayments and unallocated customer credits)
├── unapplied[]   (unmatched receipts with ranked candidates and evidence)
├── excluded[]    (debits, own-account transfers, bank charges)
└── reconciliation (counts and values, matched + unapplied = receipts)
```

---

## Code tables

### Matching rule

| Rule | Basis | Confidence |
|---|---|---|
| `R1` | Exact invoice reference **and** exact amount | high |
| `R2` | Remittance advice allocations | high |
| `R3` | Unique subset of open invoices summing to the receipt | medium-high |
| `R4` | Single open invoice with an exact amount match | medium |
| `R5` | Within tolerance, residual coded | medium |
| `R6` | Partial payment named by a remittance | medium |
| `none` | No rule fired — unapplied | — |

### Residual code

| Code | Written off automatically? |
|---|---|
| `settlementDiscount` | Yes, if within the ceiling and the terms allow it |
| `bankCharge` | Yes, if within the ceiling |
| `fxDifference` | Yes — posted to realised FX |
| `shortPayDeduction` | **No** — becomes a deduction item with an owner |
| `overpayment` | **No** — becomes an on-account item |
| `unexplained` | **No** — always to a human |

### Unapplied reason

| Code | Meaning |
|---|---|
| `noCustomer` | Counterparty could not be identified |
| `noReference` | Customer identified, no invoice reference, no unique amount match |
| `ambiguousSubset` | Two or more invoice subsets sum to the receipt |
| `amountMismatch` | Reference found but the amount is outside tolerance |
| `invoiceNotOpen` | Referenced invoice is already cleared or does not exist |
| `awaitingRemittance` | Customer known to send a separate advice that has not arrived |

---

## Calculation rules

- **Residual** = `receiptAmount − Σ clearedOpenAmounts` for that receipt, in the receipt currency. Positive = overpayment; negative = short payment.
- **Tolerance test**: `|residual| ≤ tolerance`, where tolerance is the smaller of the absolute ceiling and `tolerancePercent × invoiceAmount`. Both come from the parameters; neither is assumed.
- **Write-off**: only residuals whose code permits it **and** whose absolute value is at or below `writeOffCeiling` may be written off. Everything else stays open with an owner.
- **FX**: `clearedInInvoiceCurrency = receiptPortion × rate`, rounded to 2 decimals; `fxDifference = invoiceOpenAmount − clearedInInvoiceCurrency`, posted as realised FX with the rate and as-of recorded.
- **Subset uniqueness (R3)**: a subset match is only accepted when exactly one subset of the customer's open invoices sums to the receipt within tolerance. Cap the search at the customer's open items and report the subset size.
- **No invoice may be cleared beyond its open amount** — check per invoice across the whole run, not just per receipt.
- **Population identity**: `Σ matched value + Σ unapplied value = Σ receipt value`, per currency, recomputed from the rows.

---

## Worked example (end-to-end)

### Input — statement entries, open AR and one remittance

```
STATEMENT (camt.053 parsed, EUR account, 2026-09-07)
E1  +228730.00  EndToEndId NWL-PAY-88214  counterparty "Northwind Labs"      "Payment per advice"
E2  +31200.00   EndToEndId (none)          counterparty "Pemberton Univ"      "INV-4402"
E3  +9985.00    EndToEndId (none)          counterparty "Halden Institute"    "payment"
E4   -412.50    counterparty "Deutsche Bank"  "Account maintenance fee"

OPEN AR
customer            invoice    open amount   due
Northwind Labs      INV-4411   142000.00     2026-09-02
Northwind Labs      INV-4390    88500.00     2026-08-25
Northwind Labs      INV-4377    31200.00     2026-09-20
Pemberton Univ      INV-4402    31200.00     2026-09-09
Halden Institute    INV-4365     6100.00     2026-08-30
Halden Institute    INV-4371     3900.00     2026-09-04

REMITTANCE (remittance v1 for NWL-PAY-88214): INV-4411 142000.00 full;
INV-4390 86730.00 with 1770.00 shortageDamage claim CL-3312

PARAMETERS: tolerance 25.00 absolute / 0.5%; writeOffCeiling 25.00;
unreferenced auto-match: allowed only on a unique exact amount
```

### After matching (intermediate)

| Receipt | Rule | Outcome |
|---|---|---|
| E1 228 730.00 | R2 | INV-4411 cleared 142 000.00; INV-4390 cleared 86 730.00 with a 1 770.00 deduction left open |
| E2 31 200.00 | R1 | INV-4402 cleared in full — reference `INV-4402` and an exact amount |
| E3 9 985.00 | R5 | INV-4365 + INV-4371 = 10 000.00; residual −15.00 within tolerance, coded `bankCharge` |
| E4 −412.50 | — | excluded: a debit, not a receipt |

Note the trap E2 avoids: `INV-4402` and `INV-4377` are both 31 200.00, so an amount-only rule (R4) would be ambiguous. The reference in the remittance text is what makes R1 fire, and the customer identification confirms it — Pemberton, not Northwind.

### Output — `cash-application v1`

```json
{
  "schema": "cash-application v1",
  "header": {
    "period": "2026-09-07",
    "account": "DE89370400440532013000",
    "currency": "EUR",
    "tolerance": { "absolute": 25.00, "percent": 0.005 },
    "writeOffCeiling": 25.00,
    "ruleOrder": ["R1", "R2", "R3", "R4", "R5", "R6"]
  },
  "receipts": [
    { "receiptId": "E1", "bookingDate": "2026-09-07", "amount": 228730.00, "currency": "EUR", "counterparty": "Northwind Labs", "endToEndId": "NWL-PAY-88214", "remittanceText": "Payment per advice", "customerId": "C-2001", "customerMatchSignal": "endToEndId+name", "rule": "R2", "outcome": "matched" },
    { "receiptId": "E2", "bookingDate": "2026-09-07", "amount": 31200.00, "currency": "EUR", "counterparty": "Pemberton Univ", "endToEndId": null, "remittanceText": "INV-4402", "customerId": "C-2044", "customerMatchSignal": "name-exact", "rule": "R1", "outcome": "matched" },
    { "receiptId": "E3", "bookingDate": "2026-09-07", "amount": 9985.00, "currency": "EUR", "counterparty": "Halden Institute", "endToEndId": null, "remittanceText": "payment", "customerId": "C-2018", "customerMatchSignal": "name-exact", "rule": "R5", "outcome": "matched" }
  ],
  "applications": [
    { "receiptId": "E1", "customerId": "C-2001", "invoiceNo": "INV-4411", "openAmount": 142000.00, "applied": 142000.00, "remainingOpen": 0.00, "rule": "R2" },
    { "receiptId": "E1", "customerId": "C-2001", "invoiceNo": "INV-4390", "openAmount": 88500.00, "applied": 86730.00, "remainingOpen": 1770.00, "rule": "R2" },
    { "receiptId": "E2", "customerId": "C-2044", "invoiceNo": "INV-4402", "openAmount": 31200.00, "applied": 31200.00, "remainingOpen": 0.00, "rule": "R1" },
    { "receiptId": "E3", "customerId": "C-2018", "invoiceNo": "INV-4365", "openAmount": 6100.00, "applied": 6100.00, "remainingOpen": 0.00, "rule": "R5" },
    { "receiptId": "E3", "customerId": "C-2018", "invoiceNo": "INV-4371", "openAmount": 3900.00, "applied": 3885.00, "remainingOpen": 15.00, "rule": "R5" }
  ],
  "residuals": [
    {
      "receiptId": "E1",
      "invoiceNo": "INV-4390",
      "amount": 1770.00,
      "code": "shortPayDeduction",
      "writtenOff": false,
      "owner": "deduction-management",
      "detail": "Customer claim CL-3312 for short shipment. Invoice stays open for 1 770.00 pending resolution."
    },
    {
      "receiptId": "E3",
      "invoiceNo": "INV-4371",
      "amount": -15.00,
      "code": "bankCharge",
      "writtenOff": true,
      "owner": null,
      "detail": "Correspondent charge of 15.00 deducted in transit; within the 25.00 write-off ceiling and 0.5% tolerance of the 10 000.00 cleared."
    }
  ],
  "onAccount": [],
  "unapplied": [],
  "excluded": [
    { "entryId": "E4", "amount": -412.50, "currency": "EUR", "reason": "debit entry — bank charge, not a customer receipt", "counterparty": "Deutsche Bank" }
  ],
  "reconciliation": {
    "receiptCount": 3,
    "receiptValue": 269915.00,
    "matchedCount": 3,
    "matchedValue": 269915.00,
    "unappliedCount": 0,
    "unappliedValue": 0.00,
    "populationIdentityHolds": true,
    "noInvoiceClearedTwice": true,
    "noOverClearing": true
  }
}
```

Transformations shown explicitly: E3 `6 100.00 + 3 900.00 = 10 000.00` against a receipt of `9 985.00` → residual `−15.00`, `|−15.00| ≤ 25.00` and `15.00 ÷ 10 000.00 = 0.15% ≤ 0.5%`, so R5 fires and the residual is coded `bankCharge` and written off; E1's `1 770.00` is **above** the ceiling and carries a `shortPayDeduction` code, so INV-4390 stays open for that amount rather than being cleared in full; receipts `228 730.00 + 31 200.00 + 9 985.00` → `269 915.00`, which equals the matched value.

---

## Validation checklist

- [ ] Only credit entries treated as receipts; debits and own-account transfers listed in `excluded[]`
- [ ] Customer identification signal recorded for every receipt; fuzzy name matches never clear an invoice alone
- [ ] The matching ladder run in the stated order, and the firing rule recorded per receipt
- [ ] Subset matches accepted only when the subset is unique; ambiguity goes to unapplied
- [ ] Every residual coded; residuals above the ceiling never written off
- [ ] Deductions become owned items, not silent write-offs
- [ ] Overpayments land on account, never spread across unrelated invoices
- [ ] Cross-currency clearing shows the FX rate and its as-of; a missing rate stops the run
- [ ] No invoice cleared twice, and no invoice cleared beyond its open amount
- [ ] `matched + unapplied = receipts` by count and by value, per currency
- [ ] Every unapplied receipt carries a reason and ranked candidates with evidence

---

*Last updated: 2026-08-30 — matching tolerance and write-off ceilings are policy, not defaults: confirm yours before a run, and review the unapplied register daily so unmatched cash never becomes a month-end surprise.*
