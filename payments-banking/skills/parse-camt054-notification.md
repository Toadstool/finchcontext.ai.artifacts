# Parse a camt.054 Debit/Credit Notification

## Skill: Convert an ISO 20022 camt.054 into structured transaction-notification data

**Region:** Global
**Category:** Banking — ISO 20022 camt.054 (Bank-to-Customer Debit/Credit Notification)
**Does:** Takes a bank's **camt.054** notification and produces a structured dataset — each notified debit/credit entry with amount, side, value/booking dates, references and remittance information — so the customer can post and reconcile transaction-level advices (often the detail behind a camt.053 batch booking).
**Standard:** ISO 20022 `camt.054.001` Bank-to-Customer Debit/Credit Notification

> The AI parses the notification; it does **not** connect to the bank. Use it to break a collective booking (e.g. a batch of direct debits or card settlements) into its individual transactions for reconciliation. It complements the camt.053 end-of-day statement (see `payments-banking/skills/parse-camt053-statement.md`).

---

## When this applies

- A customer receiving intraday/transaction-level debit or credit advices from the bank.
- Use it to extract each entry and its underlying transactions (the detail behind a lump-sum credit, e.g. a SEPA DD collection batch).
- Not for the end-of-day statement with balances (camt.053) or payment status (pain.002).

---

## Conversion procedure

1. **Read the source.** Accept the camt.054 XML. Identify the account (IBAN) and the notification id.
2. **Read each notification (`Ntfctn`)** and its account.
3. **Read each entry (`Ntry`)** — amount, credit/debit indicator (`CdtDbtInd`), status, booking and value dates.
4. **Read entry details (`NtryDtls/TxDtls`)** — per-transaction amount, references (end-to-end id), related parties and remittance information.
5. **Summarise** — total credited and total debited; entry count.
6. **Emit** the structured dataset.
7. **Validate** with the checklist (entry amount = sum of its transaction details).

---

## Source → notification field map

| From the camt.054 | → Field |
|---|---|
| `Ntfctn/Id` | `notificationId` |
| `Acct/Id/IBAN` | `account.iban` |
| `Ntry/Amt` + `CdtDbtInd` | `entries[].amount`, `side` |
| `Ntry/BookgDt` / `ValDt` | `entries[].bookingDate`, `valueDate` |
| `TxDtls/Refs/EndToEndId` | `entries[].transactions[].endToEndId` |
| `TxDtls/Amt` | `entries[].transactions[].amount` |
| `RmtInf/Ustrd` | `entries[].transactions[].remittance` |

---

## Worked example (end-to-end)

### Input — camt.054 (XML)

```xml
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.054.001.08">
  <BkToCstmrDbtCdtNtfctn>
    <Ntfctn>
      <Id>NTF-2026-03-04</Id>
      <Acct><Id><IBAN>DE89370400440532013000</IBAN></Id></Acct>
      <Ntry>
        <Amt Ccy="EUR">1500.00</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <BookgDt><Dt>2026-03-04</Dt></BookgDt>
        <NtryDtls>
          <TxDtls><Refs><EndToEndId>E2E-0001</EndToEndId></Refs><Amt Ccy="EUR">1000.00</Amt><RmtInf><Ustrd>Invoice 5001</Ustrd></RmtInf></TxDtls>
          <TxDtls><Refs><EndToEndId>E2E-0002</EndToEndId></Refs><Amt Ccy="EUR">500.00</Amt><RmtInf><Ustrd>Invoice 5002</Ustrd></RmtInf></TxDtls>
        </NtryDtls>
      </Ntry>
    </Ntfctn>
  </BkToCstmrDbtCdtNtfctn>
</Document>
```

### Output — structured notification data

```json
{
  "notificationId": "NTF-2026-03-04",
  "account": { "iban": "DE89370400440532013000" },
  "entries": [
    {
      "amount": 1500.00,
      "currency": "EUR",
      "side": "credit",
      "bookingDate": "2026-03-04",
      "transactions": [
        { "endToEndId": "E2E-0001", "amount": 1000.00, "remittance": "Invoice 5001" },
        { "endToEndId": "E2E-0002", "amount": 500.00, "remittance": "Invoice 5002" }
      ]
    }
  ],
  "summary": { "credited": 1500.00, "debited": 0.00, "entries": 1 }
}
```

*Normalisation notes:* `CRDT` → `side: "credit"`; the entry amount (1,500) equals the sum of its two transaction details (1,000 + 500); each transaction keeps its end-to-end id and remittance for invoice matching.

---

## Document structure

```
BkToCstmrDbtCdtNtfctn
└── Ntfctn
    ├── Id / Acct (IBAN)
    └── Ntry[]
        ├── Amt (Ccy) / CdtDbtInd / BookgDt / ValDt
        └── NtryDtls/TxDtls[]
            ├── Refs/EndToEndId
            ├── Amt
            └── RmtInf/Ustrd
```

---

## Code tables

### Credit/debit indicator

| Code | Meaning |
|---|---|
| `CRDT` | Credit (money in) |
| `DBIT` | Debit (money out) |

---

## Calculation rules

- **Entry side** from `CdtDbtInd` (CRDT/DBIT).
- **Entry amount** must equal the sum of its `TxDtls` amounts (batch booking detail).
- **Summary**: credited = sum of CRDT entries; debited = sum of DBIT entries.
- Preserve every end-to-end id and remittance string for reconciliation; recompute totals.

---

## Validation checklist

- [ ] Notification id and account IBAN captured
- [ ] Each entry's amount, side and dates extracted
- [ ] Transaction details parsed with references and remittance
- [ ] Each entry amount reconciles to the sum of its transaction details
- [ ] Summary credited/debited reconcile to the entries
- [ ] References matched to open items / the originating pain.001 / pain.008

*Last updated: 2026-06-26 — verify the camt.054 version and element structure against iso20022.org and your bank's implementation guidelines.*
