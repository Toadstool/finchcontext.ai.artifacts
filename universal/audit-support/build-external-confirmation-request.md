# Build an ISA 505 External Confirmation Request and Control Log

## Skill: Convert a confirmation population into request letters and a control log

**Region:** Global (region-neutral, ISA 505 / AU-C 505 aligned)
**Category:** Audit & Assurance — external confirmations
**Does:** Takes a population of balances to confirm (bank, trade receivables, trade payables, loans, legal) and produces ready-to-send **external confirmation request letters** plus a **control log** (CSV + JSON) that tracks each request from dispatch to reply and reconciles the confirmed amount to the recorded balance.
**Schema version:** Generic confirmation-control schema (ISA 505 / AU-C 505 aligned); letters follow the positive-confirmation convention.

> The AI drafts the confirmation requests and the tracking log. The auditor maintains control over sending and receiving (ISA 505 requires the auditor, not the client, to control the process). Addresses and balances must be verified before dispatch; the AI asks if a counterparty address is missing.

---

## When this applies

- Audit fieldwork requiring external confirmation of bank balances, receivables, payables, loans or legal matters.
- Output is one letter per counterparty (positive confirmation) and one control-log row per request.
- Excluded: negative confirmations design rationale and non-response alternative procedures (note them, but the AI does not perform them).

---

## Build procedure

1. **Read the source.** Accept a confirmation population (CSV/JSON: counterparty, type, recorded balance, address/contact) and engagement header (entity, period-end, audit firm, return address). Parse all rows.
2. **Extract & classify.** For each row determine the confirmation `type` (bank / AR / AP / loan / legal) and the recorded amount as at period-end. If a counterparty has no address, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. Amounts → 2 decimals with currency code. Assign a stable `confId` (`TYPE-NN`).
4. **Generate letters.** For each request, fill the positive-confirmation template with entity, counterparty, period-end and recorded balance; request the counterparty confirm or dispute directly to the auditor.
5. **Build the control log.** One row per request: sent date, due date, status, reply date, confirmed amount, difference vs. recorded, and a reconciliation note.
6. **Reconcile & validate.** Difference = confirmed − recorded; flag any non-zero difference for follow-up. Run the *Validation checklist*.

---

## Source → confirmation field map

| From the source | → Target field |
|---|---|
| Audit client / period-end | `meta.entity`, `meta.periodEnd` |
| Audit firm / return address | `meta.auditor`, `meta.returnAddress` |
| Counterparty name | `requests[].counterparty` |
| Confirmation type | `requests[].type` |
| Counterparty address | `requests[].address` |
| Recorded balance | `requests[].recorded` |
| Currency | `requests[].currency` |
| Sent / due / reply dates | `requests[].sent`, `dueDate`, `replyDate` |
| Confirmed amount | `requests[].confirmed` |
| Difference | `requests[].difference` |
| Status | `requests[].status` |

---

## Document structure

```
ConfirmationBatch
├── meta (entity, periodEnd, auditor, returnAddress)
├── requests[]  (1..n)
│   ├── confId           (TYPE-NN, e.g. BANK-01)
│   ├── type             (Bank | AR | AP | Loan | Legal)
│   ├── counterparty / address
│   ├── recorded / currency
│   ├── sent / dueDate / replyDate
│   ├── confirmed / difference
│   └── status           (Sent | Replied-Agreed | Replied-Exception | No-reply)
└── letters[]            (rendered letter text, one per request)
```

---

## Code tables

### Confirmation type (`type`)

| Code | Confirms |
|---|---|
| `Bank` | Cash balances, loans, securities, guarantees held |
| `AR` | Trade receivable balance owed by a customer |
| `AP` | Trade payable balance owed to a supplier |
| `Loan` | Loan principal, interest, covenants |
| `Legal` | Pending litigation / claims (to legal counsel) |

### Status (`status`)

| Status | Meaning |
|---|---|
| `Sent` | Dispatched, awaiting reply |
| `Replied-Agreed` | Reply received, confirmed = recorded |
| `Replied-Exception` | Reply received, difference to resolve |
| `No-reply` | Past due — perform alternative procedures |

---

## Calculation rules

- **Difference** = `confirmed − recorded` (per request), 2 decimals; `0.00` for an agreed reply, blank until a reply is received.
- **Response rate** = replies received ÷ requests sent; **coverage** = Σ recorded confirmed ÷ population balance. Recompute on every refresh.
- A `Replied-Exception` (difference ≠ 0) is never closed automatically — it carries a reconciliation note for follow-up.

---

## Worked example (end-to-end)

### Input — confirmation population

```
Audit client: Northwind Trading Ltd | Year-end: 2025-12-31
Auditor: Verity Audit LLP, 1 Exchange Sq, return to Audit Team
Counterparty,            Type, Balance,   Cur, Address
First National Bank,     Bank, 320400.00, USD, "PO Box 11, Metropolis"
Acme Wholesale Inc,      AR,    142500.00, USD, "5 Dock Rd, Portside"
```

### After extraction + normalization (intermediate)

```json
{
  "periodEnd": "2025-12-31",
  "requests": [
    { "type": "Bank", "counterparty": "First National Bank", "recorded": 320400.00, "currency": "USD" },
    { "type": "AR", "counterparty": "Acme Wholesale Inc", "recorded": 142500.00, "currency": "USD" }
  ]
}
```

### Output — control log (JSON) + sample letter

```json
{
  "meta": { "entity": "Northwind Trading Ltd", "periodEnd": "2025-12-31",
            "auditor": "Verity Audit LLP", "returnAddress": "1 Exchange Sq, attn: Audit Team" },
  "requests": [
    { "confId": "BANK-01", "type": "Bank", "counterparty": "First National Bank",
      "address": "PO Box 11, Metropolis", "recorded": 320400.00, "currency": "USD",
      "sent": "2026-01-12", "dueDate": "2026-01-26", "replyDate": null,
      "confirmed": null, "difference": null, "status": "Sent" },
    { "confId": "AR-01", "type": "AR", "counterparty": "Acme Wholesale Inc",
      "address": "5 Dock Rd, Portside", "recorded": 142500.00, "currency": "USD",
      "sent": "2026-01-12", "dueDate": "2026-01-26", "replyDate": null,
      "confirmed": null, "difference": null, "status": "Sent" }
  ]
}
```

```
[Verity Audit LLP letterhead — return to: 1 Exchange Sq, attn: Audit Team]
2026-01-12

First National Bank
PO Box 11, Metropolis

Dear Sir/Madam,

Re: Northwind Trading Ltd — audit confirmation as at 31 December 2025

Our auditors are conducting an audit of the financial statements of Northwind
Trading Ltd. Please confirm directly to Verity Audit LLP at the return address
above the balances and facilities held by your institution for the above
customer as at 31 December 2025, including all current, deposit and loan
accounts, securities held, and any guarantees or liens.

Our records show a cash balance of USD 320,400.00. Please indicate whether you
agree and provide details of any differences. This request is made by the
customer; your reply should be sent only to the auditor.

Yours faithfully,
For and on behalf of Northwind Trading Ltd
```

Normalisations shown: balances to 2 decimals with currency `USD`; `confId` assigned `BANK-01` / `AR-01`; due date = sent `2026-01-12` + 14 days → `2026-01-26`; `confirmed`/`difference` left null until a reply arrives; the letter directs the reply to the auditor (ISA 505 control).

---

## Validation checklist

- [ ] Every population row has a counterparty, type, recorded balance and address (AI asked where address missing)
- [ ] Letters direct the reply to the auditor's return address, not the client (ISA 505 control)
- [ ] Each request has a `confId`, sent date and due date
- [ ] Difference = confirmed − recorded computed once a reply is logged; exceptions flagged, not auto-closed
- [ ] Response rate and coverage recomputed; non-replies marked for alternative procedures
- [ ] Dates `YYYY-MM-DD`; amounts 2dp with currency; CSV and JSON agree

---

*Last updated: 2026-06-23 — verify counterparty addresses and the firm confirmation template; bank confirmations may require a standard form (e.g. a banker's confirmation letter).*
