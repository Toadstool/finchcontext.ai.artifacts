# Parse a BAI2 Bank Balance/Transaction Report

## Skill: Convert a BAI2 cash-management file into a reconciled statement dataset

**Region:** United States
**Category:** Banking — Cash Management Balance Reporting (BAI2)
**Does:** Takes a raw **BAI2** file (the US bank-reporting format for prior-day and intraday balance/transaction feeds) and produces a clean, reconciled JSON dataset — accounts, opening/closing balances, transaction detail with decoded BAI type codes — with every control total **recomputed and checked** against the file's trailer records.
**Standard:** BAI2 — Cash Management Balance Reporting Specifications, Version 2

> The AI parses and reconciles; the BAI2 file comes from your bank's reporting portal or transmission. Amounts in BAI2 are in **implied minor units** (no decimal point) with the currency's decimal places taken from the account header. Every 49/98/99 control total must be recomputed from the records it covers — a mismatch means truncation or corruption, and the file must not be trusted.

---

## When this applies

- Daily treasury cash positioning from prior-day (type 03 account) or intraday feeds.
- Bank-to-ledger cash reconciliation, or converting BAI2 into a system-neutral dataset.
- The US counterpart of the camt.053 / MT940 parsers — use those skills for ISO/SWIFT statements.

---

## Parsing procedure

1. **Read the file.** BAI2 is line-oriented: each record starts with a 2-digit code (`01` file header … `99` file trailer). A record may continue on the next line via a `88` continuation record — splice continuations onto their parent before parsing fields. Records end with `/`; fields are comma-delimited.
2. **Parse the envelope** — `01` file header (sender/receiver, file date/time), `02` group header (originator bank, as-of date, currency), `03` account identifier.
3. **Parse each `03` account record** — account number, currency, then repeating (type code, amount, item count, funds type) summary/status tuples: opening ledger (010), closing ledger (015), opening available (040), closing available (045), 1-day float (072), etc.
4. **Parse `16` transaction records** — detail type code, amount, funds type (plus its extra availability fields for `S`, `V` or `D`), bank reference, customer reference, and free text (with `88` continuations).
5. **Normalize amounts** — divide by 10^(currency decimals, USD = 2); credits vs debits from the type-code range (100–399 credits, 400–699 debits).
6. **Recompute and verify controls** — `49` account trailer (sum of the account's summary amounts + transaction amounts, record count), `98` group trailer, `99` file trailer.
7. **Emit** the JSON dataset and flag any control mismatch or unknown type codes.

---

## BAI2 → dataset field map

| BAI2 record / field | → dataset field |
|---|---|
| `01` sender, receiver, file date/time | `file.sender`, `file.receiver`, `file.createdAt` |
| `02` originator, as-of date, currency | `group.bank`, `group.asOfDate`, `group.currency` |
| `03` account number | `accounts[].accountNumber` |
| `03` code 010 / 015 amounts | `accounts[].openingLedger`, `closingLedger` |
| `03` code 040 / 045 amounts | `accounts[].openingAvailable`, `closingAvailable` |
| `16` detail code + amount | `transactions[].typeCode`, `amount`, `direction` |
| `16` bank/customer reference | `transactions[].bankRef`, `customerRef` |
| `88` continuation text | appended to the parent record's `text` |
| `49`/`98`/`99` control totals | `controls.*` (recomputed + `matches`) |

---

## Worked example (end-to-end)

### Input — raw BAI2 file

```
01,122099999,123456789,260610,0800,1,80,1,2/
02,123456789,122099999,1,260609,,USD,2/
03,0975312468,USD,010,478500,,,015,523500,,,045,510000,,/
16,165,45000,0,,,EXAMPLE CORP/
88,PAYROLL FUNDING/
49,1557000,4/
98,1557000,1,6/
99,1557000,1,8/
```

### Output — parsed & reconciled dataset

```json
{
  "file": { "sender": "122099999", "receiver": "123456789", "createdAt": "2026-06-10T08:00" },
  "group": { "bank": "122099999", "asOfDate": "2026-06-09", "currency": "USD" },
  "accounts": [
    {
      "accountNumber": "0975312468",
      "currency": "USD",
      "openingLedger": 4785.00,
      "closingLedger": 5235.00,
      "closingAvailable": 5100.00,
      "transactions": [
        {
          "typeCode": "165",
          "meaning": "Preauthorized ACH credit",
          "direction": "credit",
          "amount": 450.00,
          "fundsType": "immediate",
          "text": "EXAMPLE CORP PAYROLL FUNDING"
        }
      ]
    }
  ],
  "controls": {
    "accountTrailer": { "reported": 15570.00, "recomputed": 15570.00, "matches": true },
    "groupTrailer": { "reported": 15570.00, "recomputed": 15570.00, "matches": true },
    "fileTrailer": { "reported": 15570.00, "recomputed": 15570.00, "matches": true },
    "ledgerRollForward": { "opening": 4785.00, "credits": 450.00, "debits": 0.00, "expectedClosing": 5235.00, "matches": true }
  },
  "warnings": []
}
```

*Normalisation notes:* `478500` → `4785.00` (implied 2 decimals for USD); the `88` record's `PAYROLL FUNDING` is spliced onto the `16` text; type `165` is in the 100–399 range → **credit**; the `49` account control is **recomputed** as 478,500 + 523,500 + 510,000 (summary amounts) + 45,000 (transaction) = **1,557,000** and matches; roll-forward 4,785.00 + 450.00 = 5,235.00 = closing ledger ✓.

---

## Record structure

```
01  File header
└── 02  Group header (one per originating bank / as-of date)
    └── 03  Account identifier + summary/status codes
        ├── 16  Transaction detail  (+ 88 continuations)
        └── 49  Account trailer (control total, record count)
    98  Group trailer
99  File trailer
```

---

## Code tables

### Summary / status type codes (selection)

| Code | Meaning |
|---|---|
| `010` | Opening ledger balance |
| `015` | Closing ledger balance |
| `040` | Opening available balance |
| `045` | Closing available balance |
| `072` | One-day float |
| `100` | Total credits (summary) |
| `400` | Total debits (summary) |

### Transaction detail codes (selection)

| Code | Meaning | Direction |
|---|---|---|
| `165` | Preauthorized ACH credit | credit |
| `195` | Incoming money transfer (wire) | credit |
| `275` | ZBA credit | credit |
| `451` | ACH debit received | debit |
| `475` | Check paid | debit |
| `495` | Outgoing money transfer (wire) | debit |
| `575` | ZBA debit | debit |

### Funds type

| Code | Meaning |
|---|---|
| `0` | Immediate availability |
| `1` | One-day availability |
| `2` | Two-or-more-day availability |
| `S` | Distributed availability; the next 3 fields are the immediate, one-day and two-or-more-day amounts |
| `V` | Value-dated; the next 2 fields are the value date (YYMMDD) and value time |
| `D` | Distributed availability; the next field is the number of distributions, followed by that many (days, amount) pairs |
| `Z` | Unknown |

> Funds types `S`, `V` and `D` insert these extra fields after the funds-type code, in `03` summary tuples and in `16` records alike. Consume them before reading the next field (the bank and customer references in a `16`).

---

## Calculation rules

- **Amount** = raw integer ÷ 10^currency-decimals (USD: 2). BAI2 amounts are unsigned; direction comes from the **type-code range** (100–399 credit, 400–699 debit).
- **`49` account control** = sum of all summary/status amounts **plus** all `16` transaction amounts in the account block (absolute values, per the spec); record count includes the `03`, all `16`/`88`, and the `49` itself.
- **`98`/`99` controls** roll up account/group control totals and counts the same way.
- Closing ledger should equal opening ledger + credits − debits when the bank sends full detail; if summary-only, report the check as *not evaluable* rather than passing it.

---

## Validation checklist

- [ ] Every `88` continuation spliced onto its parent before field parsing
- [ ] All amounts converted with the correct implied decimals for the account currency
- [ ] Direction assigned from the type-code range; unknown codes flagged, never guessed
- [ ] `49`, `98` and `99` control totals and record counts recomputed and matching (mismatch ⇒ file rejected/flagged)
- [ ] Opening + credits − debits reconciles to closing when full detail is present
- [ ] Output dataset lists every account and transaction from the source, none dropped

*Last updated: 2026-09-27 — verify code meanings against your bank's BAI2 implementation guide (banks extend the type-code list) and the current Cash Management Balance Reporting Specifications before relying on the mapping.*
