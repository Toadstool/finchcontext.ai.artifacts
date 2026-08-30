# Parse a Remittance Advice into Invoice-Level Allocations

## Skill: Convert a remittance advice in any shape — EDI 820, PDF, email, CSV or ISO 20022 remittance information — into structured invoice allocations

**Region:** Global (ASC X12 820, ISO 20022 `RmtInf`, EDIFACT REMADV, free-form)
**Category:** Order-to-cash — remittance capture for cash application
**Does:** Takes a remittance advice in whatever form the customer sent it — an ASC X12 **820** transaction set, an ISO 20022 structured or unstructured `RmtInf` block, a PDF or email table, a spreadsheet, or prose in the body of a message — and produces a normalized **remittance dataset**: the payer, the payment reference and amount, and the invoice-level allocations with every deduction, credit note and short-pay coded and explained, checked so the allocations sum exactly to the payment.
**Schema version:** `remittance v1`

> The AI reads what the customer sent; it does not decide whether a deduction is valid. An unexplained short payment is reported as an unexplained short payment — never absorbed into a rounding line to make the arithmetic close. If the advice does not identify an invoice, say so and leave the amount unallocated rather than inferring which invoice the customer meant.

---

## When this applies

- **Daily cash application** — the remittance is what turns a lump bank credit into invoice-level clearing.
- **Customers who pay by batch** — one payment covering forty invoices with six deductions.
- **Deduction and dispute management** — coded deductions are the input to the AR team's chargeback process.
- **Customers who send remittances as PDFs or emails** — the majority, and the reason cash application is still manual in most companies.

---

## Parsing procedure

1. **Identify the source shape.** Detect whether the input is: X12 **820** (look for `ST*820`), EDIFACT **REMADV**, an ISO 20022 `RmtInf` block (structured `Strd` or unstructured `Ustrd`), a tabular PDF/spreadsheet export, or free-form text. State which shape you detected — a mis-detected shape is the first place a remittance parse goes wrong.
2. **Extract the payment header.** Payer name and identifier, payment reference (cheque number, wire reference, `EndToEndId`, trace number), payment date, payment currency and **total payment amount**. The total is the anchor for every later check.
3. **Extract the allocation lines.** For each line: the invoice number as the customer wrote it, the customer's stated invoice amount, the amount paid against it, and any adjustment amount with its reason code and text.
4. **Normalize invoice references.** Strip prefixes and separators the customer added, normalise case and leading zeros, and keep **both** the raw reference and the normalised one. Never overwrite the raw value — when matching later fails, the raw string is the evidence.
5. **Code the adjustments.** Map the customer's reason to the common deduction taxonomy in *Code tables*, keeping the original code and text. A deduction with no reason at all is coded `unexplained`, not guessed.
6. **Handle the shapes that break naive parsers.** A payment covering an invoice **and** a credit note; a single invoice paid across two payments (partial); an overpayment; a payment referencing a statement or a PO instead of an invoice; and a remittance whose lines are stated gross while the payment is net of a settlement discount.
7. **Run the sum check.** `Σ (amountPaid) + Σ (adjustments) ` must equal the payment total. Where it does not, compute the difference and report it as `unallocated` with its sign — a positive difference is money not yet attributed, a negative one means the advice claims more than was paid.
8. **Emit.** The `remittance v1` JSON per the worked example, with the detected source shape, the raw references preserved, and the sum check as an explicit boolean.

---

## Source → remittance field map

| From the source | → Output field |
|---|---|
| X12 `BPR02` / ISO `IntrBkSttlmAmt` / stated total | `payment.amount` |
| X12 `BPR16` / payment date | `payment.date` |
| X12 `TRN02` / `EndToEndId` / cheque number | `payment.reference` |
| X12 `N1*PR` / payer block / email sender org | `payment.payerName`, `payment.payerId` |
| X12 `RMR02` / `Strd/RfrdDocInf/Nb` / invoice column | `allocations[].invoiceRefRaw` |
| X12 `RMR04` (amount paid) | `allocations[].amountPaid` |
| X12 `RMR05` (invoice amount) | `allocations[].invoiceAmountStated` |
| X12 `ADX01`/`ADX02` (adjustment amount and reason) | `allocations[].adjustments[]` |
| ISO `Strd/RfrdDocAmt/DscntApldAmt` etc. | `allocations[].adjustments[]` |
| Free-form "less $250 shortage" | `allocations[].adjustments[]` with `sourceText` |

---

## Output structure

```
remittance v1
├── source        (detectedShape, confidence, notes)
├── payment       (payerName, payerId, reference, date, currency, amount)
├── allocations[] (invoiceRefRaw, invoiceRefNormalized, invoiceAmountStated,
│                  amountPaid, adjustments[], allocationStatus)
├── unallocated   (amount and reason, when the lines do not sum to the payment)
├── openQuestions[] (what the AI needs from a human to finish the job)
└── checks        (sum check, reference-completeness, duplicate lines)
```

---

## Code tables

### Deduction / adjustment taxonomy

| Code | Meaning | Common X12 `ADX02` |
|---|---|---|
| `settlementDiscount` | Early-payment / terms discount taken | `01` |
| `tradeAllowance` | Contractual promotional or volume allowance | `02` |
| `shortageDamage` | Goods short-shipped or damaged | `03` |
| `pricingDifference` | Customer paid a different unit price | `04` |
| `creditNoteApplied` | An issued credit note offset against the invoice | `05` |
| `freightAdjustment` | Freight billed or absorbed differently | `06` |
| `taxAdjustment` | VAT/sales tax difference | `07` |
| `bankCharge` | Correspondent or transfer fee deducted from the payment | `08` |
| `fxDifference` | Currency difference on a cross-currency settlement | `09` |
| `unexplained` | Short paid with no reason given | — |

### Allocation status

| Code | Meaning |
|---|---|
| `full` | Amount paid equals the stated invoice amount |
| `partial` | Paid less, with a reason coded |
| `short-unexplained` | Paid less, no reason given |
| `over` | Paid more than the invoice |
| `creditApplied` | A credit note line, negative amount |
| `unidentified` | No usable invoice reference on the line |

### Detected shape

| Code | Signal |
|---|---|
| `x12-820` | `ST*820` segment present |
| `edifact-remadv` | `UNH` with `REMADV` message type |
| `iso20022-strd` | `RmtInf/Strd` blocks |
| `iso20022-ustrd` | `RmtInf/Ustrd` free text only |
| `tabular` | CSV / spreadsheet / PDF table with an invoice column |
| `freeform` | Prose in an email body |

---

## Calculation rules

- **Line net** = `amountPaid`, taken as sent. Do not derive it from the invoice amount minus adjustments; instead **check** that `invoiceAmountStated − Σ adjustments = amountPaid` and flag any line where it does not.
- **Sum check** = `Σ allocations[].amountPaid` must equal `payment.amount`. Compute to the currency's minor unit; do not allow tolerance.
- **Unallocated** = `payment.amount − Σ allocations[].amountPaid`. Reported with its sign, never rounded away.
- **Adjustment sign convention**: a deduction that reduces what the customer paid is **positive** in `adjustments[].amount` and is subtracted from the stated invoice amount. Overpayments carry a negative adjustment.
- **Free-form amounts** parsed from prose must have their `sourceText` quoted verbatim in the output, so a human can check the reading in one glance.
- Duplicate invoice references inside one advice are reported, not merged — the same invoice appearing twice is usually a customer error worth catching before it hits the ledger.

---

## Worked example (end-to-end)

### Input — an email remittance from a customer (free-form + table)

```
From: ap@northwind-labs.example
Subject: Remittance advice — payment 2026-09-07

Hi,

We have sent EUR 228,730.00 today by transfer, reference NWL-PAY-88214.

Invoice      Invoice amt   Paid        Note
INV-4411     142,000.00    142,000.00
INV-4390     88,500.00     86,730.00   less 1,770.00 short shipment, our claim CL-3312
INV-4377     31,200.00     0.00        held pending credit note

Regards,
Northwind Labs AP
```

### After extraction and normalization (intermediate)

| Raw ref | Normalized | Stated | Paid | Adjustment | Status |
|---|---|---|---|---|---|
| `INV-4411` | `4411` | 142 000.00 | 142 000.00 | — | full |
| `INV-4390` | `4390` | 88 500.00 | 86 730.00 | 1 770.00 `shortageDamage` (CL-3312) | partial |
| `INV-4377` | `4377` | 31 200.00 | 0.00 | — | *not an allocation* — nothing was paid |

Line 3 pays nothing, so it is **not** an allocation: it is reported as an open question, because a remittance that lists an unpaid invoice is telling you a dispute exists. Sum check: `142 000.00 + 86 730.00 = 228 730.00` = the payment total.

### Output — `remittance v1`

```json
{
  "schema": "remittance v1",
  "source": {
    "detectedShape": "freeform",
    "confidence": "high",
    "notes": "Prose header with an embedded three-column table; amounts parsed with thousands separators removed."
  },
  "payment": {
    "payerName": "Northwind Labs",
    "payerId": null,
    "reference": "NWL-PAY-88214",
    "date": "2026-09-07",
    "currency": "EUR",
    "amount": 228730.00
  },
  "allocations": [
    {
      "invoiceRefRaw": "INV-4411",
      "invoiceRefNormalized": "4411",
      "invoiceAmountStated": 142000.00,
      "amountPaid": 142000.00,
      "adjustments": [],
      "allocationStatus": "full"
    },
    {
      "invoiceRefRaw": "INV-4390",
      "invoiceRefNormalized": "4390",
      "invoiceAmountStated": 88500.00,
      "amountPaid": 86730.00,
      "adjustments": [
        {
          "code": "shortageDamage",
          "amount": 1770.00,
          "customerReference": "CL-3312",
          "sourceText": "less 1,770.00 short shipment, our claim CL-3312"
        }
      ],
      "allocationStatus": "partial"
    }
  ],
  "unallocated": {
    "amount": 0.00,
    "reason": null
  },
  "openQuestions": [
    "INV-4377 (31 200.00) is listed on the advice with nothing paid, 'held pending credit note'. No credit note reference was given — confirm with the customer whether a credit note has been requested and, if so, its number, before writing the invoice down.",
    "Deduction CL-3312 of 1 770.00 against INV-4390 is a customer claim, not an agreed credit. Route it to deduction management; do not clear the invoice in full."
  ],
  "checks": {
    "sumOfAllocationsEqualsPayment": true,
    "everyLineHasAnInvoiceReference": true,
    "everyDeductionHasAReasonCode": true,
    "noDuplicateInvoiceReferences": true,
    "statedMinusAdjustmentsEqualsPaid": true
  }
}
```

Transformations shown explicitly: `EUR 228,730.00` → `228730.00`; `INV-4390` → normalised `4390` with the raw string kept; `88 500.00 − 1 770.00` → `86 730.00`, which matches the paid figure, so `statedMinusAdjustmentsEqualsPaid` is `true`; the unpaid `INV-4377` line is excluded from `allocations[]` and raised as an open question instead of being recorded as a zero-value allocation.

---

## Validation checklist

- [ ] Source shape detected and stated; the detection signal named
- [ ] Payment total, reference, date, currency and payer all extracted (missing ones asked for, not guessed)
- [ ] Every allocation keeps the **raw** invoice reference alongside the normalised one
- [ ] `invoiceAmountStated − Σ adjustments = amountPaid` checked per line, mismatches flagged
- [ ] Every deduction carries a reason code; unexplained short pays coded `unexplained`, never invented
- [ ] Free-form amounts quote their `sourceText` verbatim
- [ ] `Σ amountPaid` equals the payment total, with no tolerance; any difference reported as `unallocated` with its sign
- [ ] Duplicate invoice references reported rather than merged
- [ ] Lines with nothing paid raised as open questions, not recorded as allocations
- [ ] Nothing inferred about which invoice an unidentified line "must" mean

---

*Last updated: 2026-08-30 — customer remittance layouts change without notice; re-check the detected shape on the first advice of each cycle, and confirm any customer-specific deduction codes against your own agreed code list.*
