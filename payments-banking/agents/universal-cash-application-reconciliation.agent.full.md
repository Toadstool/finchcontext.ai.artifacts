# Agent: Universal Cash Application & Bank Reconciliation Agent

Complex, multi-step Cash Application & Bank Reconciliation process for Universal: the receipts half of the cash cycle — end-of-day statements and debit/credit notifications parsed into postable entries, the customer's remittance advice normalised into invoice allocations, receipts matched to open AR through a deterministic rule ladder, the book-to-bank reconciliation that must agree without a plug line, and the bank fee analysis that checks what the bank charged for all of it. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Cash Application & Bank Reconciliation  
**Skill steps:** 7  
**Agent ID:** `d45bd7ab-190a-51f6-a149-5abd8c106a2b`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Cash Application & Bank Reconciliation cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Parse a camt.053 Bank Statement into Reconciliation Data; Parse an MT940 Statement into Reconciliation Data; Parse a camt.054 Debit/Credit Notification; Parse a Remittance Advice into Invoice Allocations; Build a Cash Application File from Bank Entries; Build a Book-to-Bank Reconciliation Statement; Build a Bank Fee Analysis from a Billing Statement.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Parse a camt.053 Bank Statement into Reconciliation Data

**Type:** Skill  
**Region:** universal  
**Skill ID:** `564cfd4b-9d74-494f-9d2a-53a8cdff961e`

Parse an ISO 20022 camt.053 end-of-day statement into postable cash-application data — statement/entry/transaction-details hierarchy, bank-transaction-code domain/family/subfamily, references, balance types (OPBD/CLBD), and a worked example

**Full skill instructions — Parse a camt.053 Bank Statement into Reconciliation Data:**

# Parse a camt.053 Bank Statement into Reconciliation Data

## Skill: Convert an ISO 20022 camt.053 end-of-day statement into postable cash-application data

**Region:** Global (cross-border ISO 20022 standard)
**Category:** Banking — ISO 20022 `camt.053` Bank-to-Customer Statement
**Does:** Takes an **ISO 20022 `camt.053.001.08`** end-of-day bank statement (XML) and extracts a flat, postable reconciliation dataset — the **Statement → Balance → Entry → Entry Details → Transaction Details** hierarchy, bank-transaction-code domain/family/subfamily, references (`EndToEndId`, `AcctSvcrRef`), and opening/closing balances.
**Schema version:** ISO 20022 `camt.053.001.08` (Bank-to-Customer Statement)

> The AI parses and structures the statement; it does not connect to your bank or ERP. Statement layouts vary by bank (proprietary `BkTxCd/Prtry`, `AddtlNtryInf` formatting). Always reconcile the derived entry total back to the closing balance before posting.

---

## When this applies

- **Daily cash application** — matching incoming receipts to open invoices (AR) and outgoing payments to bills (AP).
- **Bank reconciliation** — confirming book cash against the bank's closing balance.
- **Migrating from MT940** to ISO 20022 camt.053 statements.

---

## Parsing procedure

1. **Read the source** — a `camt.053` XML document. Locate `BkToCstmrStmt/Stmt` (there may be several `<Stmt>` per file, one per account/day).
2. **Extract statement header** — account IBAN/other ID, currency, `Stmt/Id`, `CreDtTm`, statement/page numbers.
3. **Extract balances** — read every `<Bal>`; capture `OPBD` (opening booked) and `CLBD` (closing booked), plus `CdtDbtInd` and amount.
4. **Walk entries** — for each `<Ntry>`: amount, `CdtDbtInd` (CRDT/DBIT), `Sts` (BOOK/PDNG), `BookgDt`/`ValDt`, `BkTxCd` (Domn/Cd, Fmly/Cd, SubFmlyCd, or `Prtry`), `AcctSvcrRef`.
5. **Walk transaction details** — for each `<TxDtls>` inside `NtryDtls`: `Refs/EndToEndId`, counterparty name (`RltdPties`), counterparty IBAN (`RltdPties/.../IBAN`), and `RmtInf/Ustrd` for invoice matching.
6. **Normalize** — sign each amount (`+` for CRDT, `−` for DBIT) into a single signed field; dates to `YYYY-MM-DD`; trim references.
7. **Reconcile** — opening balance + Σ signed booked entries must equal the closing balance; flag any gap.
8. **Emit** — a structured JSON (or CSV) reconciliation dataset, per the worked example.

---

## camt.053 → reconciliation field map

| camt.053 element | → Output field |
|---|---|
| `Stmt/Acct/Id/IBAN` | `account.iban` |
| `Stmt/Acct/Ccy` | `account.currency` |
| `Bal[Tp/CdOrPrtry/Cd=OPBD]/Amt` | `balances.opening` |
| `Bal[Tp/CdOrPrtry/Cd=CLBD]/Amt` | `balances.closing` |
| `Ntry/Amt` + `Ntry/CdtDbtInd` | `entries[].amount` (signed) |
| `Ntry/Sts/Cd` | `entries[].status` (BOOK/PDNG) |
| `Ntry/BookgDt/Dt` | `entries[].bookingDate` |
| `Ntry/ValDt/Dt` | `entries[].valueDate` |
| `Ntry/BkTxCd/Domn/Cd` `/Fmly/Cd` `/SubFmlyCd` | `entries[].bankTxCode` |
| `Ntry/NtryRef` / `AcctSvcrRef` | `entries[].bankRef` |
| `TxDtls/Refs/EndToEndId` | `entries[].endToEndId` |
| `TxDtls/RltdPties/.../Nm` | `entries[].counterparty` |
| `TxDtls/RltdPties/.../IBAN` | `entries[].counterpartyIban` |
| `TxDtls/RmtInf/Ustrd` | `entries[].remittance` |

---

## Document structure (camt.053)

```
Document
└── BkToCstmrStmt
    ├── GrpHdr (MsgId, CreDtTm)
    └── Stmt ...
        ├── Id, ElctrncSeqNb, CreDtTm
        ├── Acct (Id/IBAN, Ccy, Ownr)
        ├── Bal ...        (OPBD opening, CLBD closing, ...)
        └── Ntry ...
            ├── Amt (Ccy), CdtDbtInd, Sts
            ├── BookgDt, ValDt
            ├── BkTxCd (Domn/Fmly/SubFmly | Prtry)
            └── NtryDtls/TxDtls
                ├── Refs (EndToEndId, AcctSvcrRef, InstrId)
                ├── RltdPties (Dbtr/Cdtr + accounts)
                └── RmtInf (Ustrd / Strd)
```

---

## Code tables

### Balance type (`Bal/Tp/CdOrPrtry/Cd`)

| Code | Meaning |
|---|---|
| `OPBD` | Opening booked balance |
| `CLBD` | Closing booked balance |
| `OPAV` / `CLAV` | Opening / closing available balance |
| `FWAV` | Forward available balance |

### Bank transaction code domains (`BkTxCd/Domn/Cd`)

| Code | Domain |
|---|---|
| `PMNT` | Payments |
| `ACMT` | Account management (e.g. interest) |
| `LDAS` | Loans, deposits, advances |
| `FORX` | Foreign exchange |

Family/subfamily examples (PMNT): `RCDT/ESCT` received SEPA credit transfer; `ICDT/ESCT` issued; `RDDT/ESDD` received direct debit.

---

## Calculation rules

- Signed amount: `CRDT` → positive, `DBIT` → negative.
- Reconciliation invariant: `opening + Σ(signed booked entries) = closing`. Pending (`PDNG`) entries are excluded from the booked reconciliation.
- A multi-`TxDtls` `<Ntry>` is a **batch**: the entry `Amt` equals Σ its `TxDtls` amounts; expand to individual lines for AR matching but keep the entry total for balance reconciliation.

---

## Worked example (end-to-end)

### Input — camt.053 statement (one credit entry)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>STMT-20260611</MsgId>
      <CreDtTm>2026-06-12T02:00:00</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>STMT-DE21-20260611</Id>
      <CreDtTm>2026-06-12T02:00:00</CreDtTm>
      <Acct>
        <Id><IBAN>DE21500500009876543210</IBAN></Id>
        <Ccy>EUR</Ccy>
      </Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">10000.00</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-06-11</Dt></Dt>
      </Bal>
      <Bal>
        <Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">11500.00</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-06-11</Dt></Dt>
      </Bal>
      <Ntry>
        <Amt Ccy="EUR">1500.00</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-06-11</Dt></BookgDt>
        <ValDt><Dt>2026-06-11</Dt></ValDt>
        <BkTxCd>
          <Domn>
            <Cd>PMNT</Cd>
            <Fmly><Cd>RCDT</Cd><SubFmlyCd>ESCT</SubFmlyCd></Fmly>
          </Domn>
        </BkTxCd>
        <NtryDtls>
          <TxDtls>
            <Refs><EndToEndId>INV-7781</EndToEndId></Refs>
            <RltdPties>
              <Dbtr><Nm>Acme Supplies Ltd</Nm></Dbtr>
              <DbtrAcct><Id><IBAN>DE89370400440532013000</IBAN></Id></DbtrAcct>
            </RltdPties>
            <RmtInf><Ustrd>Invoice INV-7781</Ustrd></RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>
```

### Output — reconciliation dataset (JSON)

```json
{
  "account": { "iban": "DE21500500009876543210", "currency": "EUR" },
  "balances": { "opening": 10000.00, "closing": 11500.00 },
  "entries": [
    {
      "amount": 1500.00,
      "status": "BOOK",
      "bookingDate": "2026-06-11",
      "valueDate": "2026-06-11",
      "bankTxCode": "PMNT/RCDT/ESCT",
      "endToEndId": "INV-7781",
      "counterparty": "Acme Supplies Ltd",
      "counterpartyIban": "DE89370400440532013000",
      "remittance": "Invoice INV-7781"
    }
  ],
  "reconciliation": { "expectedClosing": 11500.00, "balances": true }
}
```

Reconciliation check: 10000.00 + 1500.00 = 11500.00 = closing → `balances: true`.

---

## Validation checklist

- [ ] Every `<Stmt>` in the file parsed (multi-statement files handled)
- [ ] `OPBD` and `CLBD` balances captured with correct sign
- [ ] Each `<Ntry>` amount signed by `CdtDbtInd`; `Sts` recorded (BOOK vs PDNG)
- [ ] Batched entries: entry amount = Σ `TxDtls`; individual lines expanded for AR matching
- [ ] `EndToEndId` / remittance captured for invoice matching
- [ ] opening + Σ booked entries = closing (discrepancy flagged, not hidden)
- [ ] Bank transaction codes mapped (domain/family/subfamily or proprietary)

---

*Last updated: 2026-06-12 — confirm the camt.053 version (`.08` vs `.02`) and your bank's proprietary `BkTxCd/Prtry` and `AddtlNtryInf` conventions before posting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Parse an MT940 Statement into Reconciliation Data

**Type:** Skill  
**Region:** universal  
**Skill ID:** `8f5fd069-d1c3-4df8-8eba-5776deffb1f7`

Parse a SWIFT MT940 customer statement into structured reconciliation data — :20:/:25:/:28C:/:60F:/:61:/:86: tags, transaction-type codes, balance continuity checks, and a worked example

**Full skill instructions — Parse an MT940 Statement into Reconciliation Data:**

# Parse an MT940 Statement into Reconciliation Data

## Skill: Convert a SWIFT MT940 customer statement into structured reconciliation data

**Region:** Global (SWIFT FIN standard)
**Category:** Banking — SWIFT MT940 Customer Statement Message
**Does:** Takes a **SWIFT MT940** end-of-day customer statement (the tag-based text format) and extracts a flat, postable reconciliation dataset — the `:20:` / `:25:` / `:28C:` / `:60F:` / `:61:` / `:86:` / `:62F:` tags, transaction-type (SWIFT) codes, and opening/closing-balance continuity checks.
**Schema version:** SWIFT MT940 (FIN Customer Statement; Category 9)

> The AI parses and structures the statement; it does not connect to your bank. MT940 `:86:` narrative formatting is **bank-specific** (German banks use structured `?20`–`?29` subfields; others use free text). Always reconcile the opening + entries against the closing balance before posting.

---

## When this applies

- **Daily cash application** and **bank reconciliation** from legacy SWIFT statements.
- Banks/regions that still deliver MT940 rather than ISO 20022 camt.053.
- Feeding an ERP/treasury system that imports MT940.

---

## Parsing procedure

1. **Read the source** — an MT940 text block. A file may hold several statements; split on each `:20:` transaction-reference tag.
2. **Header tags** — `:20:` transaction reference, `:25:` account identification, `:28C:` statement/sequence number.
3. **Opening balance `:60F:`** (or `:60M:` intermediate) — parse `D|C` mark, date `YYMMDD`, currency, amount (comma decimal).
4. **Statement lines `:61:`** — value date `YYMMDD`, optional entry date `MMDD`, `D|C`(or `RD`/`RC` reversal) mark, amount, transaction-type code (`N`/`S`/`F` + 3-char code), customer & bank references.
5. **Information `:86:`** — narrative tied to the preceding `:61:`; extract counterparty name, IBAN, and remittance (parse `?`-subfields if present).
6. **Closing balance `:62F:`** (or `:62M:`) — same layout as `:60F:`.
7. **Normalize** — comma decimal `1500,00` → `1500.00`; `YYMMDD` → `YYYY-MM-DD`; sign each amount (`C` positive, `D` negative; reversals flip).
8. **Reconcile** — opening + Σ signed `:61:` amounts must equal `:62F:`; flag any gap.
9. **Emit** — a structured JSON reconciliation dataset, per the worked example.

---

## MT940 tag → field map

| Tag | Meaning | → Output field |
|---|---|---|
| `:20:` | Transaction reference | `statement.reference` |
| `:25:` | Account identification | `account.id` |
| `:28C:` | Statement / sequence number | `statement.number` |
| `:60F:` | Opening booked balance | `balances.opening` (+ date, ccy) |
| `:61:` | Statement line | `entries[]` (date, amount, type) |
| `:86:` | Line narrative | `entries[].counterparty`, `.remittance` |
| `:62F:` | Closing booked balance | `balances.closing` |
| `:64:` | Closing available balance | `balances.available` |

---

## Statement-line `:61:` layout

```
:61:YYMMDD[MMDD]<mark><amount><type-code><cust-ref>//<bank-ref>
       │     │     │       │        │          │          └ account-servicing ref
       │     │     │       │        │          └ customer reference
       │     │     │       │        └ N/S/F + 3-char transaction type code
       │     │     │       └ amount (comma decimal)
       │     │     └ C | D | RC | RD (credit/debit, Rx = reversal)
       │     └ optional entry date (MMDD)
       └ value date (YYMMDD)
```

---

## Code tables

### Debit/Credit mark (`:60F:`/`:61:`/`:62F:`)

| Mark | Meaning |
|---|---|
| `C` | Credit |
| `D` | Debit |
| `RC` | Reversal of credit |
| `RD` | Reversal of debit |

### Transaction type identifier (`:61:`)

| Prefix | Meaning |
|---|---|
| `N` | SWIFT transaction type code follows (e.g. `NTRF`, `NDDT`, `NCHG`) |
| `S` | Identifies an MT message type as the source |
| `F` | First advice / non-SWIFT |

Common `N` codes: `NTRF` transfer, `NDDT` direct debit, `NCHG` charges, `NINT` interest, `NRTI` returned item.

---

## Calculation rules

- Comma is the decimal separator in MT940: `1.234,56` → `1234.56`.
- Signed amount: `C` → positive, `D` → negative; `RC`/`RD` flip the sign of the original.
- Reconciliation invariant: `:60F: amount + Σ signed :61: amounts = :62F: amount`. Mismatch ⇒ flag (often a parsing error in `:86:`-split lines).
- Statement continuity: the `:60F:` of one statement should equal the prior `:62F:` (same account/currency).

---

## Worked example (end-to-end)

### Input — MT940 statement

```
:20:STMT260611
:25:DE21500500009876543210
:28C:00115/001
:60F:C260611EUR10000,00
:61:2606110611C1500,00NTRFINV-7781//BANKREF001
:86:166?20Invoice INV-7781?32ACME SUPPLIES LTD?31DE89370400440532013000
:62F:C260611EUR11500,00
```

### Output — reconciliation dataset (JSON)

```json
{
  "account": { "id": "DE21500500009876543210", "currency": "EUR" },
  "statement": { "reference": "STMT260611", "number": "00115/001" },
  "balances": { "opening": 10000.00, "closing": 11500.00 },
  "entries": [
    {
      "valueDate": "2026-06-11",
      "entryDate": "2026-06-11",
      "amount": 1500.00,
      "typeCode": "NTRF",
      "customerRef": "INV-7781",
      "bankRef": "BANKREF001",
      "counterparty": "ACME SUPPLIES LTD",
      "counterpartyIban": "DE89370400440532013000",
      "remittance": "Invoice INV-7781"
    }
  ],
  "reconciliation": { "expectedClosing": 11500.00, "balances": true }
}
```

Normalization notes: `10000,00` → `10000.00`; value date `260611` → `2026-06-11`; `:86:` `?20`→remittance, `?31`→counterparty IBAN, `?32`→counterparty name; reconcile 10000.00 + 1500.00 = 11500.00.

---

## Validation checklist

- [ ] Multi-statement files split on each `:20:`
- [ ] `:60F:` opening and `:62F:` closing balances parsed with correct D/C sign
- [ ] Each `:61:` line: value date, mark, amount (comma decimal), type code, references
- [ ] `:86:` narrative mapped to the preceding `:61:` (bank-specific `?`-subfields handled)
- [ ] Amounts signed; reversals (`RC`/`RD`) flip the sign
- [ ] opening + Σ entries = closing (discrepancy flagged)
- [ ] Statement continuity: this `:60F:` = prior `:62F:` for the same account

---

*Last updated: 2026-06-12 — confirm your bank's `:86:` narrative convention (structured `?`-subfields vs free text) and transaction-type code set before posting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Parse a camt.054 Debit/Credit Notification

**Type:** Skill  
**Region:** universal  
**Skill ID:** `97a2a788-da21-4f00-89dd-ca01943f51de`

Convert an ISO 20022 camt.054 into structured notification data — each debit/credit entry with amounts, dates, references and remittance — to break a batch booking into its transactions

**Full skill instructions — Parse a camt.054 Debit/Credit Notification:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Parse a Remittance Advice into Invoice Allocations

**Type:** Skill  
**Region:** universal  
**Skill ID:** `aaa5dc11-ae88-4c0f-a29b-312c6e43ad06`

Convert a remittance advice in any shape — X12 820, EDIFACT REMADV, ISO 20022 RmtInf, PDF, spreadsheet or email prose — into normalized invoice-level allocations with coded deductions and an exact sum check against the payment

**Full skill instructions — Parse a Remittance Advice into Invoice Allocations:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Cash Application File from Bank Entries

**Type:** Skill  
**Region:** universal  
**Skill ID:** `f96e0386-0ca1-4d89-a92a-cd24cd117e63`

Match bank statement receipts to open AR invoices through a deterministic rule ladder — remittance-driven, subset and tolerance matching, coded residuals, on-account overpayments — and emit postable clearing lines plus an unapplied register

**Full skill instructions — Build a Cash Application File from Bank Entries:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Book-to-Bank Reconciliation Statement

**Type:** Skill  
**Region:** universal  
**Skill ID:** `31780ade-f996-4941-87eb-e2b0970f353e`

Reconcile the GL cash ledger to the bank statement — matched items, outstanding payments, deposits in transit, unrecorded bank items with proposed journals, aged reconciling items — and prove the two adjusted balances agree, with no plug line

**Full skill instructions — Build a Book-to-Bank Reconciliation Statement:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Bank Fee Analysis from a Billing Statement

**Type:** Skill  
**Region:** universal  
**Skill ID:** `d02861a0-f816-4bc7-807e-4dfb982a898b`

Convert a camt.086 or account-analysis billing statement plus the contracted rate card into a per-service fee dataset — recomputed charges, price, duplicate and waiver variances, earnings-credit shortfall and a claim schedule with evidence

**Full skill instructions — Build a Bank Fee Analysis from a Billing Statement:**

# Build a Bank Fee Analysis from a Billing Statement

## Skill: Convert a camt.086 or paper bank billing statement into a per-service fee dataset with recomputed charges and a variance claim

**Region:** Global (ISO 20022 `camt.086` BSB, AFP Service Codes, paper analysis statements)
**Category:** Treasury — bank relationship and fee management
**Does:** Takes a bank's billing statement — an ISO 20022 **`camt.086`** Bank Services Billing statement, a US-style account analysis statement, or a PDF fee schedule with volumes — plus the **contracted price list**, and produces a **bank fee analysis**: every charged service normalized to a service code, its volume × unit price recomputed from first principles, the variance against the contracted price, the effect of any earnings-credit offset, and a claim schedule for whatever was overcharged.
**Schema version:** `bank-fee-analysis v1`

> The AI recomputes the bank's arithmetic against the prices **you** supply. It has no knowledge of your negotiated rate card and will not assume one — a fee with no contracted price is reported as *uncontracted*, not as compliant. Nothing here disputes a charge on your behalf; the claim schedule is the evidence pack a treasury team sends to its relationship manager.

---

## When this applies

- **Monthly fee review** — the control that pays for itself; billing errors in the 2–5% range are routine and rarely self-correct.
- **Annual bank tender or RFP** — normalized per-service unit costs are what make two banks comparable.
- **After a pricing renegotiation** — proving the new rate card was actually applied.
- **Multi-bank groups** — one dataset across banks that each bill in their own format.

---

## Analysis procedure

1. **Read the sources.** Accept a `camt.086` XML billing statement, a US account analysis statement (PDF/CSV), or any fee table with service, volume and charge columns. Also take the **contracted price list** (service, unit price, currency, effective dates, minimums, tiers) and, where relevant, the **earnings credit** parameters (balance, rate, reserve requirement).
2. **Extract the billing header.** Bank, account, billing period, statement currency and, where present, the settlement method (direct debit, hard charge, or offset by earnings credit).
3. **Extract each service line.** Service identifier and description as billed, volume, unit price as billed, total charge as billed, tax, and the price-type (`fixed`, `tiered`, `minimum`, `waived`).
4. **Normalize to a service code.** Map the bank's own label to the **AFP Service Code** where one is supplied on the statement or derivable from the contract; otherwise keep the bank's label and mark the line `unmapped`. Do not guess an AFP code from a description — a wrong code silently corrupts a benchmarking exercise.
5. **Recompute every charge.** `expectedCharge = volume × contractedUnitPrice`, applying tiers in the contract's own order and any minimum. Compare with the billed charge and compute the variance in amount and in percent.
6. **Classify each variance.** `priceVariance` (unit price differs), `volumeVariance` (volume differs from your own count, where you supply one), `uncontracted` (service not on the price list), `waivedNotApplied` (a service the contract waives but the bank billed), `duplicate` (the same service billed twice in a period), `arithmetic` (the bank's own volume × price does not equal its total), or `agrees`.
7. **Apply the earnings-credit offset** where the account works that way: `earningsCredit = averageCollectedBalance × (1 − reserveRequirement) × ecrRate × days ÷ 365`. Compare with the credit the bank applied, and report the net settlement — a correct fee schedule with a wrong earnings credit costs exactly as much as an overcharge.
8. **Build the claim schedule.** Every line whose variance favours the bank, with the evidence: statement line, contracted price, recomputed expectation, difference, and the period. Total the claim per bank and per service.
9. **Emit.** The `bank-fee-analysis v1` JSON per the worked example, with a per-service unit-cost table suitable for benchmarking.

---

## Source → analysis field map

| From the source | → Output field |
|---|---|
| `camt.086` `BllgStmt/Acct/Id` | `header.account` |
| `camt.086` `BllgStmt/BllgPrd` | `header.periodStart`, `.periodEnd` |
| `camt.086` `Svc/Id` / `Svc/BkSvc/Id` | `lines[].bankServiceId` |
| `camt.086` `Svc/BkSvc/CmonCd` (AFP code) | `lines[].afpCode` |
| `camt.086` `Svc/Vol` | `lines[].volume` |
| `camt.086` `Svc/Pric/Rate` | `lines[].billedUnitPrice` |
| `camt.086` `Svc/SvcChrgAmt` | `lines[].billedCharge` |
| `camt.086` `Svc/TaxDsgnt` / tax blocks | `lines[].tax` |
| `camt.086` `CompstnMtd` / balance blocks | `earningsCredit.*` |
| Contracted price list | `lines[].contractedUnitPrice`, `.priceSource` |
| Your own transaction counts (optional) | `lines[].ownVolume` |

---

## Output structure

```
bank-fee-analysis v1
├── header        (bank, account, period, currency, settlement method)
├── lines[]       (per service: billed vs recomputed, variance, classification)
├── earningsCredit (balance, rate, computed credit vs applied credit)
├── claim[]       (lines favouring the bank, with evidence and amounts)
├── unitCosts[]   (per-service unit cost for benchmarking)
├── totals        (billed, expected, variance, claim, net settlement)
└── checks        (arithmetic and completeness invariants)
```

---

## Code tables

### Variance classification

| Code | Meaning | Claimable? |
|---|---|---|
| `agrees` | Billed charge equals the recomputed expectation | No |
| `priceVariance` | Unit price billed ≠ contracted unit price | Yes, if it favours the bank |
| `volumeVariance` | Billed volume ≠ your own count | Yes, with your evidence |
| `uncontracted` | Service is not on the price list | Review — negotiate or challenge |
| `waivedNotApplied` | Contract waives the service; the bank billed it | Yes |
| `duplicate` | Same service billed twice in the period | Yes |
| `arithmetic` | Bank's own volume × unit price ≠ its stated total | Yes |
| `favoursCustomer` | Billed less than contracted | No — report, do not claim |

### Price type

| Code | Meaning |
|---|---|
| `fixed` | One unit price for all volume |
| `tiered` | Price bands by volume; apply the contract's tier order |
| `minimum` | A monthly minimum applies if volume × price falls below it |
| `waived` | Contractually free |

### Settlement method

| Code | Meaning |
|---|---|
| `hardCharge` | Fees debited directly to the account |
| `earningsCreditOffset` | Fees offset by credit earned on balances; only the excess is debited |
| `invoiced` | Billed separately, paid by transfer |

---

## Calculation rules

- **Expected charge** = `volume × contractedUnitPrice`, rounded to 2 decimals *after* multiplication. For tiered prices, apply each band's volume at its own price and sum the bands.
- **Minimum test**: if the contract carries a monthly minimum and `expectedCharge < minimum`, the expectation is the minimum; state that the minimum applied.
- **Variance** = `billedCharge − expectedCharge`. Positive favours the bank. **Variance percent** = `variance ÷ expectedCharge`, reported only when the expectation is non-zero.
- **Bank arithmetic check**: `billedVolume × billedUnitPrice` must equal `billedCharge`. A failure here is a bank error regardless of the price list, and is claimable on its own.
- **Earnings credit** = `averageCollectedBalance × (1 − reserveRequirement) × ecrRate × daysInPeriod ÷ 365`. Compare with the applied credit; the difference is part of the claim.
- **Net settlement** = `Σ billedCharge + tax − appliedEarningsCredit`.
- **Claim total** = Σ positive variances that are classified claimable, per service and per bank. Lines classified `favoursCustomer` are reported but never netted against the claim — you do not owe the bank its own error.
- Every total is recomputed from the line rows; the statement's own total is compared with it and any difference reported as its own finding.

---

## Worked example (end-to-end)

### Input — a camt.086 billing statement extract and the contracted price list

```
BILLING STATEMENT — Deutsche Bank — account DE89...3000 — Aug 2026 — EUR
settlement: earningsCreditOffset
service                          AFP     volume   unit price   charge
Account maintenance              010000        1     250.00     250.00
SEPA credit transfer, file       250000     1842       0.085     156.57
SEPA direct debit, collected     251000      615       0.120      73.80
camt.053 statement, electronic   400000       31       1.500      46.50
Wire transfer, outgoing dom.     150000        4      12.000      48.00
Wire transfer, outgoing dom.     150000        4      12.000      48.00
Cheque deposit, per item         100000       12       0.400       4.80
statement total (per bank):                                      627.67
average collected balance 380 000.00 | ECR applied 0.0055 | credit applied 14.20

CONTRACTED PRICE LIST (effective 2026-01-01)
010000 account maintenance      250.00 / month
250000 SEPA credit transfer       0.075 / item
251000 SEPA direct debit          0.120 / item
400000 camt.053 statement          waived
150000 wire outgoing domestic    12.000 / item
100000 cheque deposit             0.400 / item
reserve requirement 0.00 | contractual ECR 0.0075 | period days 31
```

### After recomputation (intermediate)

| Service | Billed | Expected | Variance | Class |
|---|---|---|---|---|
| Account maintenance | 250.00 | 250.00 | 0.00 | agrees |
| SEPA credit transfer | 156.57 | 138.15 | +18.42 | priceVariance |
| SEPA direct debit | 73.80 | 73.80 | 0.00 | agrees |
| camt.053 statement | 46.50 | 0.00 | +46.50 | waivedNotApplied |
| Wire outgoing (1st) | 48.00 | 48.00 | 0.00 | agrees |
| Wire outgoing (2nd) | 48.00 | 0.00 | +48.00 | duplicate |
| Cheque deposit | 4.80 | 4.80 | 0.00 | agrees |

Fee claim: `18.42 + 46.50 + 48.00` = `112.92`. Earnings credit expected `380 000.00 × 1.00 × 0.0075 × 31 ÷ 365` = `242.05`, against `14.20` applied — a `227.85` shortfall that dwarfs the fee errors, and would have gone unnoticed in a fee-only review.

### Output — `bank-fee-analysis v1`

```json
{
  "schema": "bank-fee-analysis v1",
  "header": {
    "bank": "Deutsche Bank",
    "account": "DE89370400440532013000",
    "periodStart": "2026-08-01",
    "periodEnd": "2026-08-31",
    "daysInPeriod": 31,
    "currency": "EUR",
    "settlementMethod": "earningsCreditOffset",
    "priceListEffectiveFrom": "2026-01-01"
  },
  "lines": [
    { "lineId": "L1", "afpCode": "010000", "bankServiceId": "Account maintenance", "priceType": "fixed", "volume": 1, "billedUnitPrice": 250.000, "billedCharge": 250.00, "contractedUnitPrice": 250.000, "expectedCharge": 250.00, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false },
    { "lineId": "L2", "afpCode": "250000", "bankServiceId": "SEPA credit transfer, file", "priceType": "fixed", "volume": 1842, "billedUnitPrice": 0.085, "billedCharge": 156.57, "contractedUnitPrice": 0.075, "expectedCharge": 138.15, "variance": 18.42, "variancePercent": 0.1333, "classification": "priceVariance", "claimable": true, "detail": "Billed at 0.085; the rate card effective 2026-01-01 says 0.075." },
    { "lineId": "L3", "afpCode": "251000", "bankServiceId": "SEPA direct debit, collected", "priceType": "fixed", "volume": 615, "billedUnitPrice": 0.120, "billedCharge": 73.80, "contractedUnitPrice": 0.120, "expectedCharge": 73.80, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false },
    { "lineId": "L4", "afpCode": "400000", "bankServiceId": "camt.053 statement, electronic", "priceType": "waived", "volume": 31, "billedUnitPrice": 1.500, "billedCharge": 46.50, "contractedUnitPrice": 0.000, "expectedCharge": 0.00, "variance": 46.50, "variancePercent": null, "classification": "waivedNotApplied", "claimable": true, "detail": "Electronic statements are contractually free; 31 statements were billed at 1.50." },
    { "lineId": "L5", "afpCode": "150000", "bankServiceId": "Wire transfer, outgoing domestic", "priceType": "fixed", "volume": 4, "billedUnitPrice": 12.000, "billedCharge": 48.00, "contractedUnitPrice": 12.000, "expectedCharge": 48.00, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false },
    { "lineId": "L6", "afpCode": "150000", "bankServiceId": "Wire transfer, outgoing domestic", "priceType": "fixed", "volume": 4, "billedUnitPrice": 12.000, "billedCharge": 48.00, "contractedUnitPrice": 12.000, "expectedCharge": 0.00, "variance": 48.00, "variancePercent": null, "classification": "duplicate", "claimable": true, "detail": "Identical service, volume and price to L5 in the same period; only four outgoing domestic wires were instructed." },
    { "lineId": "L7", "afpCode": "100000", "bankServiceId": "Cheque deposit, per item", "priceType": "fixed", "volume": 12, "billedUnitPrice": 0.400, "billedCharge": 4.80, "contractedUnitPrice": 0.400, "expectedCharge": 4.80, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false }
  ],
  "earningsCredit": {
    "averageCollectedBalance": 380000.00,
    "reserveRequirement": 0.0000,
    "contractedEcrRate": 0.0075,
    "appliedEcrRate": 0.0055,
    "daysInPeriod": 31,
    "expectedCredit": 242.05,
    "appliedCredit": 14.20,
    "shortfall": 227.85,
    "detail": "Credit computed as 380 000.00 x (1 - 0.0000) x 0.0075 x 31 / 365. The bank applied 0.0055, below the contracted rate."
  },
  "claim": [
    { "lineId": "L2", "service": "SEPA credit transfer", "amount": 18.42, "basis": "priceVariance", "evidence": "Statement line billed at 0.085/item vs contracted 0.075/item on 1 842 items." },
    { "lineId": "L4", "service": "camt.053 statement", "amount": 46.50, "basis": "waivedNotApplied", "evidence": "Rate card marks electronic statements waived; 31 items billed at 1.50." },
    { "lineId": "L6", "service": "Wire transfer, outgoing domestic", "amount": 48.00, "basis": "duplicate", "evidence": "Two identical 4-item wire lines in one period; payment records show four outgoing domestic wires." },
    { "lineId": "ECR", "service": "Earnings credit", "amount": 227.85, "basis": "rateVariance", "evidence": "ECR applied 0.0055 against a contracted 0.0075 on an average collected balance of 380 000.00 over 31 days." }
  ],
  "unitCosts": [
    { "afpCode": "250000", "service": "SEPA credit transfer", "volume": 1842, "billedCharge": 156.57, "unitCost": 0.0850 },
    { "afpCode": "251000", "service": "SEPA direct debit", "volume": 615, "billedCharge": 73.80, "unitCost": 0.1200 },
    { "afpCode": "150000", "service": "Wire outgoing domestic", "volume": 8, "billedCharge": 96.00, "unitCost": 12.0000 }
  ],
  "totals": {
    "billedTotal": 627.67,
    "statementStatedTotal": 627.67,
    "statementTotalAgrees": true,
    "expectedTotal": 514.75,
    "totalVariance": 112.92,
    "feeClaim": 112.92,
    "earningsCreditClaim": 227.85,
    "totalClaim": 340.77,
    "appliedEarningsCredit": 14.20,
    "netSettlement": 613.47
  },
  "checks": {
    "everyLineHasAContractedPriceOrIsFlagged": true,
    "bankArithmeticCheckedPerLine": true,
    "expectedTotalRecomputedFromLines": true,
    "statementTotalComparedNotCopied": true,
    "favoursCustomerLinesNotNettedAgainstClaim": true,
    "earningsCreditRecomputed": true
  }
}
```

Transformations shown explicitly: `1 842 × 0.075` → `138.15`, against a billed `156.57`, so variance `18.42` and `18.42 ÷ 138.15` → `13.33%`; expected total `250.00 + 138.15 + 73.80 + 0.00 + 48.00 + 0.00 + 4.80` → `514.75`; `627.67 − 514.75` → `112.92`; earnings credit `380 000.00 × 0.0075 × 31 ÷ 365` → `242.05`; net settlement `627.67 − 14.20` → `613.47`.

---

## Validation checklist

- [ ] Billing period, account, currency and settlement method extracted from the statement, not assumed
- [ ] Every billed line has either a contracted price or an explicit `uncontracted` flag
- [ ] AFP codes taken from the statement or the contract — never inferred from a description
- [ ] The bank's own `volume × unit price = charge` checked per line
- [ ] Tiered prices applied band by band; monthly minimums stated where they bind
- [ ] Expected total recomputed from the lines and compared with the statement's stated total
- [ ] Duplicate service lines within a period detected
- [ ] Earnings credit recomputed from balance, reserve requirement, rate and days
- [ ] Lines that favour the customer reported but never netted against the claim
- [ ] Claim schedule carries the evidence for each amount, in a form a relationship manager can check

---

*Last updated: 2026-08-30 — AFP Service Codes and camt.086 versions are revised periodically, and rate cards expire; confirm the effective price list and the current `camt.086` variant with your bank before submitting a claim built from this analysis.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Cash Application & Bank Reconciliation filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
