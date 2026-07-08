# Agent: Universal Payments & Treasury Agent

Complex, multi-step Payments & Treasury process for Universal: treasury disbursement — building bank-ready payment and collection files in the market's clearing formats. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Payments & Treasury  
**Skill steps:** 7  
**Agent ID:** `8d469ac3-e78f-599f-a2d6-56a93e12a060`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Payments & Treasury cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Parse a camt.052 Intraday Account Report; Parse a camt.053 Bank Statement into Reconciliation Data; Parse a camt.054 Debit/Credit Notification; Parse an MT940 Statement into Reconciliation Data; Build an ISO 20022 pain.001 Credit Transfer XML; Build a SEPA Direct Debit pain.008 XML; Parse a pain.002 Payment Status Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Parse a camt.052 Intraday Account Report

**Type:** Skill  
**Region:** universal  
**Skill ID:** `758456d8-c507-4377-ab8f-77c073608bed`

Convert an ISO 20022 camt.052 intraday report into a cash-position dataset — sequence handling, OPBD/ITBD balance checks, booked vs pending entries matched to pain.001 payments


**Full skill instructions — Parse a camt.052 Intraday Account Report:**

# Parse a camt.052 Intraday Account Report

## Skill: Convert an ISO 20022 camt.052 bank report into an intraday cash-position dataset

**Region:** Global (ISO 20022)
**Category:** Banking / Treasury — camt.052 `BankToCustomerAccountReport`, intraday reporting
**Does:** Reads a **camt.052** intraday account report, extracts the report sequence, balances (opening/intraday/available) and booked/pending entries with their bank transaction codes and references, and produces the reconciliation-ready JSON dataset treasury uses for same-day cash positioning — the intraday sibling of `parse-camt053-statement.md` (end-of-day) and `parse-camt054-notification.md` (debit/credit advice).
**Schema version:** ISO 20022 camt.052.001.xx (bank profiles vary; CGI-MP conventions common)

> camt.052 is a **snapshot, not a statement**: several reports arrive per day per account, sequence-numbered, and later reports supersede earlier ones — position logic must key on `ElctrncSeqNb`/`CreDtTm` and tolerate both **delta** profiles (only new entries per report) and **cumulative** profiles (all of today's entries every time). Entries may be `BOOK`ed or merely `PDNG`; only booked entries belong in a reconciled position, but treasury usually wants both with the status kept visible. Bank profiles differ in which balance types they send — never assume `ITAV` exists.

---

## When this applies

- Treasury/cash-management teams polling intraday positions across banks; the parsed output feeds the day's funding decisions and pairs with pain.001 initiation and camt.053 end-of-day reconciliation (see the sibling skills).

---

## Parsing procedure

1. **Read the XML.** Accept one or more camt.052 files (or a paste). Namespace `urn:iso:std:iso:20022:tech:xsd:camt.052.001.xx`.
2. **Extract the group header:** `GrpHdr/MsgId`, `CreDtTm`.
3. **Per `Rpt` block:** report `Id`, **`ElctrncSeqNb`**, `CreDtTm`, account (`Acct/Id/IBAN` or `Othr`, currency, owner), and the pagination (`RptPgntn`) if the report spans pages.
4. **Extract balances (`Bal`):** for each, the type code (`Tp/CdOrPrtry/Cd`), amount, currency, `CdtDbtInd`, and date. Expect any of `OPBD` (opening booked), `ITBD` (interim booked), `ITAV` (interim available), `CLBD`/`CLAV` on some profiles.
5. **Extract entries (`Ntry`):** amount + `CdtDbtInd`, **status** (`BOOK`/`PDNG`), booking/value dates, `BkTxCd` (domain/family/subfamily), `AcctSvcrRef`, and per `NtryDtls/TxDtls` the end-to-end/instruction ids, related parties, and remittance info — the keys that match payments initiated via pain.001.
6. **Normalize:** amounts decimal with `CdtDbtInd` applied as sign (credits +, debits −); dates ISO; sequence numbers integers.
7. **Recompute the position:** latest `ITBD` should equal `OPBD` + Σ booked entries since opening (delta profiles: across all reports so far today; cumulative: within the latest report). Flag a mismatch — it usually means a missed report in the sequence.
8. **Emit the dataset** per the output shape below; hand pending entries and unmatched booked entries to the reconciliation list.

---

## Source → dataset field map

| From camt.052 | → Dataset field |
|---|---|
| `GrpHdr/MsgId` / `CreDtTm` | `messageId` / `createdAt` |
| `Rpt/Id` + `ElctrncSeqNb` | `reportId` / `sequence` |
| `Acct/Id/IBAN`, `Ccy` | `account.iban` / `account.currency` |
| `Bal[Tp=OPBD]` | `balances.openingBooked` |
| `Bal[Tp=ITBD]` | `balances.interimBooked` |
| `Bal[Tp=ITAV]` | `balances.interimAvailable` |
| `Ntry/Amt` + `CdtDbtInd` | `entries[].amount` (signed) |
| `Ntry/Sts` | `entries[].status` (`BOOK`/`PDNG`) |
| `Ntry/BkTxCd/Domn` | `entries[].btc` (`PMNT.RCDT.ESCT` …) |
| `Ntry/AcctSvcrRef` | `entries[].bankRef` |
| `TxDtls/Refs/EndToEndId` | `entries[].endToEndId` |
| `TxDtls/RmtInf/Ustrd` | `entries[].remittance` |

---

## Worked example (end-to-end)

### Input — camt.052 (received XML)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.052.001.08">
  <BkToCstmrAcctRpt>
    <GrpHdr><MsgId>CAMT052-20260704-0003</MsgId><CreDtTm>2026-07-04T11:30:00</CreDtTm></GrpHdr>
    <Rpt>
      <Id>RPT-0003</Id>
      <ElctrncSeqNb>3</ElctrncSeqNb>
      <CreDtTm>2026-07-04T11:30:00</CreDtTm>
      <Acct><Id><IBAN>DE89370400440532013000</IBAN></Id><Ccy>EUR</Ccy></Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">150000.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-07-04</Dt></Dt>
      </Bal>
      <Bal>
        <Tp><CdOrPrtry><Cd>ITBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">172400.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-07-04</Dt></Dt>
      </Bal>
      <Ntry>
        <Amt Ccy="EUR">30000.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
        <Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-07-04</Dt></BookgDt><ValDt><Dt>2026-07-04</Dt></ValDt>
        <AcctSvcrRef>BK-99231</AcctSvcrRef>
        <BkTxCd><Domn><Cd>PMNT</Cd><Fmly><Cd>RCDT</Cd><SubFmlyCd>ESCT</SubFmlyCd></Fmly></Domn></BkTxCd>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-0651</EndToEndId></Refs>
          <RmtInf><Ustrd>Invoice 2026-0651 Client GmbH</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">7600.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
        <Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-07-04</Dt></BookgDt><ValDt><Dt>2026-07-04</Dt></ValDt>
        <AcctSvcrRef>BK-99244</AcctSvcrRef>
        <BkTxCd><Domn><Cd>PMNT</Cd><Fmly><Cd>ICDT</Cd><SubFmlyCd>ESCT</SubFmlyCd></Fmly></Domn></BkTxCd>
        <NtryDtls><TxDtls><Refs><EndToEndId>PAY-RUN-0704-017</EndToEndId></Refs></TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">12500.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
        <Sts><Cd>PDNG</Cd></Sts>
        <BkTxCd><Domn><Cd>PMNT</Cd><Fmly><Cd>ICDT</Cd><SubFmlyCd>ESCT</SubFmlyCd></Fmly></Domn></BkTxCd>
        <NtryDtls><TxDtls><Refs><EndToEndId>PAY-RUN-0704-022</EndToEndId></Refs></TxDtls></NtryDtls>
      </Ntry>
    </Rpt>
  </BkToCstmrAcctRpt>
</Document>
```

### Output — intraday position dataset (JSON)

```json
{
  "messageId": "CAMT052-20260704-0003",
  "account": {"iban": "DE89370400440532013000", "currency": "EUR"},
  "reportId": "RPT-0003",
  "sequence": 3,
  "asOf": "2026-07-04T11:30:00",
  "balances": {
    "openingBooked": 150000.00,
    "interimBooked": 172400.00,
    "interimAvailable": null
  },
  "entries": [
    {"amount": 30000.00, "status": "BOOK", "btc": "PMNT.RCDT.ESCT",
     "bankRef": "BK-99231", "endToEndId": "INV-2026-0651",
     "remittance": "Invoice 2026-0651 Client GmbH", "valueDate": "2026-07-04"},
    {"amount": -7600.00, "status": "BOOK", "btc": "PMNT.ICDT.ESCT",
     "bankRef": "BK-99244", "endToEndId": "PAY-RUN-0704-017", "valueDate": "2026-07-04"},
    {"amount": -12500.00, "status": "PDNG", "btc": "PMNT.ICDT.ESCT",
     "endToEndId": "PAY-RUN-0704-022"}
  ],
  "position": {
    "bookedMovement": 22400.00,
    "check": "OPBD 150000.00 + 22400.00 = 172400.00 = ITBD (OK)",
    "projectedWithPending": 159900.00
  },
  "reconciliation": {
    "matchedToPain001": ["PAY-RUN-0704-017"],
    "pendingOutflows": ["PAY-RUN-0704-022"],
    "unmatchedCredits": ["INV-2026-0651 -> AR matching"]
  }
}
```

Checks shown: signed entry sum (+30,000.00 − 7,600.00 = +22,400.00) reconciles `OPBD` to `ITBD`; the pending debit is **excluded** from the booked position but carried in the projection; `EndToEndId`s tie outgoing entries back to the pain.001 run.

---

## Document structure (of the incoming report)

```
Document/BkToCstmrAcctRpt
├── GrpHdr            (MsgId, CreDtTm)
└── Rpt ...           (one per account/report; ElctrncSeqNb sequences the day)
    ├── Acct          (IBAN/Othr, Ccy, Ownr)
    ├── Bal ...       (OPBD / ITBD / ITAV / CLBD …)
    └── Ntry ...      (Amt + CdtDbtInd, Sts BOOK|PDNG, BkTxCd, NtryDtls/TxDtls)
```

---

## Code tables

### Balance types: `OPBD` opening booked · `ITBD` interim booked · `ITAV` interim available · `CLBD`/`CLAV` closing (some profiles) · `FWAV` forward available
### Entry status: `BOOK` booked · `PDNG` pending · (`INFO` on some profiles)
### Bank transaction codes (domain.family.subfamily, headline): `PMNT.RCDT.ESCT` SEPA credit received · `PMNT.ICDT.ESCT` SEPA credit sent · `PMNT.RDDT.ESDD` direct debit received · `PMNT.CCRD/ICDT…` cards/transfers per the ISO 20022 BTC list

---

## Consistency rules

- Order reports by `ElctrncSeqNb`; a gap in the sequence = a missed report — re-poll before trusting the position.
- Detect the profile: if entries from earlier reports reappear, treat reports as **cumulative** (dedupe on `AcctSvcrRef`); otherwise delta (accumulate).
- Booked-position check: `OPBD` + Σ booked signed entries = `ITBD` (within the report's scope); mismatch → flag, don't force.
- Pending entries never enter the booked position; they feed the projection only.
- End-of-day: the day's final camt.052 position should agree with the camt.053 `CLBD`; reconcile and investigate residues.

---

## Validation checklist

- [ ] Namespace/version identified; pagination handled (multi-page reports merged)
- [ ] Sequence numbers contiguous; profile (delta vs cumulative) detected and deduped accordingly
- [ ] Signs applied from `CdtDbtInd`; currencies consistent with the account
- [ ] Booked-position equation holds; pending kept separate with visible status
- [ ] EndToEndIds matched against initiated payments; unmatched items listed for AR/AP follow-up
- [ ] Day closed against camt.053 (`CLBD`) with zero unexplained residue

---

*Last updated: 2026-07-04 — verify the bank's camt.052 version/profile (balance types sent, delta vs cumulative entries) against its ISO 20022 implementation guide.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Parse a camt.053 Bank Statement into Reconciliation Data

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

> The AI parses the notification; it does **not** connect to the bank. Use it to break a collective booking (e.g. a batch of direct debits or card settlements) into its individual transactions for reconciliation. It complements the camt.053 end-of-day statement (see `banking/parse-camt053-statement.md`).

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

### Step 5: Parse an MT940 Statement into Reconciliation Data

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

### Step 6: Build an ISO 20022 pain.001 Credit Transfer XML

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

### Step 7: Build a SEPA Direct Debit pain.008 XML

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

### Step 8: Parse a pain.002 Payment Status Report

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

> The AI parses the bank's status report; it does **not** transmit anything. Use it to reconcile the response against the original pain.001 (see `payments/build-iso20022-pain001.md`) or pain.008 (see `payments/build-sepa-direct-debit-pain008.md`). Status and reason codes follow the ISO 20022 external code lists — map rejections to a remediation action.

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

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payments & Treasury filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
