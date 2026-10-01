# Build the Norwegian SAF-T Financial Export

## Skill: Convert the general ledger into the Norwegian SAF-T Financial XML

**Region:** Norway
**Category:** Audit & Assurance — SAF-T Financial (Standard Audit File for Tax, Skatteetaten)
**Does:** Takes a period's chart of accounts, customers/suppliers, and general-ledger transactions and produces the **Norwegian SAF-T Financial** XML — master files plus the journal of GL entries — that bookkeeping-obliged businesses must produce on demand for **Skatteetaten**.
**Standard:** Norwegian SAF-T Financial, version 1.30 (Skatteetaten)

> The AI builds the SAF-T XML from your accounting data; you submit it via Altinn on request (or hand it to an auditor). It is produced **on demand** when the tax authority asks (and must always be producible). The general-ledger debits and credits must balance, and the closing balances must reconcile to the trial balance. Validate against the official XSD before relying on it.

---

## When this applies

- A Norwegian bookkeeping-obliged enterprise that must export its accounting records in SAF-T on demand.
- Use it to map the chart of accounts (mapped to the standard accounts), customers, suppliers, tax codes and GL transactions into SAF-T Financial.
- Not for the MVA-melding VAT return (see `vat/build-mva-melding.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON export of the chart of accounts, customer/supplier ledgers, tax-code table and GL transactions. Identify the company org number and the period.
2. **Build the Header** — company, tax registration, software, currency (NOK) and the selection period.
3. **Build MasterFiles** — `GeneralLedgerAccounts` (each mapped to a standard account), `Customers`, `Suppliers`, `TaxTable`.
4. **Build GeneralLedgerEntries** — one `Journal` with `Transaction`/`Line` records (debit/credit, account, tax code, amounts).
5. **Compute control totals** — number of entries and total debit/credit.
6. **Emit** the well-formed XML.
7. **Validate** with the checklist (debits = credits; closing balances tie to the trial balance).

---

## Source → SAF-T field map

| From the source | → SAF-T element |
|---|---|
| Company org number | `Header/Company/RegistrationNumber` |
| Period start/end | `Header/SelectionCriteria` |
| GL account + standard mapping | `MasterFiles/GeneralLedgerAccounts/Account` |
| Customer / supplier | `MasterFiles/Customers/Customer`, `.../Suppliers/Supplier` |
| Tax code + rate | `MasterFiles/TaxTable/TaxCodeDetails` |
| GL transaction line | `GeneralLedgerEntries/Journal/Transaction/Line` |
| Totals | `GeneralLedgerEntries/NumberOfEntries`, `TotalDebit`, `TotalCredit` |

---

## Worked example (end-to-end)

### Input — GL extract (CSV)

```
account,std,date,debit,credit,tax_code,desc
3000,3000,2026-03-04,0,10000,3,Sales
1500,1500,2026-03-04,12500,0,,AR
2700,2700,2026-03-04,0,2500,,Output VAT
```

### After extraction + normalization (intermediate)

```json
{
  "header": { "regNo": "999888771", "from": "2026-03-01", "to": "2026-03-31", "currency": "NOK" },
  "accounts": [ { "id": "3000", "std": "3000" }, { "id": "1500", "std": "1500" }, { "id": "2700", "std": "2700" } ],
  "transaction": {
    "id": "JE-77", "date": "2026-03-04",
    "lines": [
      { "account": "1500", "debit": 12500.00, "credit": 0.00 },
      { "account": "3000", "debit": 0.00, "credit": 10000.00, "taxCode": "3" },
      { "account": "2700", "debit": 0.00, "credit": 2500.00 }
    ]
  },
  "totals": { "entries": 1, "totalDebit": 12500.00, "totalCredit": 12500.00 }
}
```

### Output — SAF-T Financial XML

```xml
<AuditFile xmlns="urn:StandardAuditFile-Taxation-Financial:NO">
  <Header>
    <Company><RegistrationNumber>999888771</RegistrationNumber></Company>
    <DefaultCurrencyCode>NOK</DefaultCurrencyCode>
    <SelectionCriteria><PeriodStart>3</PeriodStart></SelectionCriteria>
  </Header>
  <GeneralLedgerEntries>
    <NumberOfEntries>1</NumberOfEntries>
    <TotalDebit>12500.00</TotalDebit>
    <TotalCredit>12500.00</TotalCredit>
    <Journal>
      <Transaction>
        <TransactionID>JE-77</TransactionID>
        <Line><AccountID>1500</AccountID><DebitAmount><Amount>12500.00</Amount></DebitAmount></Line>
        <Line><AccountID>3000</AccountID><CreditAmount><Amount>10000.00</Amount></CreditAmount></Line>
        <Line><AccountID>2700</AccountID><CreditAmount><Amount>2500.00</Amount></CreditAmount></Line>
      </Transaction>
    </Journal>
  </GeneralLedgerEntries>
</AuditFile>
```

*Normalisation notes:* amounts use a dot decimal and two places; the transaction's total debit (12,500) equals total credit (10,000 + 2,500); every local account carries its standard-account mapping.

---

## Document structure

```
AuditFile
├── Header (company, currency NOK, selection period)
├── MasterFiles
│   ├── GeneralLedgerAccounts (local → standard)
│   ├── Customers / Suppliers
│   └── TaxTable
└── GeneralLedgerEntries
    ├── NumberOfEntries / TotalDebit / TotalCredit
    └── Journal → Transaction → Line[]
```

---

## Code tables

### Standard tax codes (selected, confirm against the spec)

| Code | Meaning |
|---|---|
| `3` | Output VAT, standard rate (25%) |
| `1` | Input VAT, standard rate (deductible) |
| `31` | Output VAT, reduced rate (15% food) |
| `0` | No VAT treatment |

---

## Calculation rules

- **Per transaction:** total debit = total credit.
- **TotalDebit / TotalCredit** = sums across all lines; **NumberOfEntries** = count of transactions.
- **Closing balances** in the master accounts must reconcile to the trial balance.
- Amounts use `.` decimals, 2 places; recompute every total. The XML must be well-formed and pass the official XSD.

---

## Validation checklist

- [ ] Company org number, currency NOK and selection period present
- [ ] Every local GL account mapped to a standard account
- [ ] Customers, suppliers and tax codes in MasterFiles
- [ ] Each transaction balances (debit = credit)
- [ ] NumberOfEntries / TotalDebit / TotalCredit recomputed and consistent
- [ ] XML well-formed and validated against the SAF-T Financial 1.30 XSD before submission via Altinn

*Last updated: 2026-09-27 — verify the SAF-T Financial 1.30 element structure, tax codes and standard-account mapping against skatteetaten.no before relying on the export.*
