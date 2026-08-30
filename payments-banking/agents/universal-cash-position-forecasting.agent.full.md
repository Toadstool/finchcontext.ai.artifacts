# Agent: Universal Cash Positioning & Liquidity Forecasting Agent

Complex, multi-step Cash Positioning & Liquidity Forecasting process for Universal: the treasury analyst's daily and weekly liquidity cycle — the intraday bank report that opens the day, the consolidated FX-converted group cash position with its funding and sweep actions, and the 13-week rolling forecast whose opening balance is that same position. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Cash Positioning & Liquidity Forecasting  
**Skill steps:** 3  
**Agent ID:** `47d822ec-27aa-5cc0-b333-3b1bf4698956`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Cash Positioning & Liquidity Forecasting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Parse a camt.052 Intraday Account Report; Build a Daily Group Cash Position; Build a 13-Week Rolling Cash Flow Forecast.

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

### Step 3: Build a Daily Group Cash Position

**Type:** Skill  
**Region:** universal  
**Skill ID:** `a1fa8fed-4c4e-417c-b447-9ed8dd1b5f40`

Consolidate parsed bank reports (camt.052/053, BAI2, MT940) into one dated, FX-converted group cash position — per-account balances, committed flows, target variances and the day's funding, sweep and investment actions


**Full skill instructions — Build a Daily Group Cash Position:**

# Build a Daily Group Cash Position from Bank Reports

## Skill: Consolidate every account's bank report into one dated, FX-converted group cash position with funding actions

**Region:** Global (bank-format agnostic — ISO 20022, BAI2, MT940)
**Category:** Treasury — daily cash positioning / liquidity management
**Does:** Takes the parsed output of one or more bank reports (camt.052 intraday, camt.053 end-of-day, BAI2, MT940) plus the account master and the day's known treasury flows, and produces a single **dated group cash position**: per-account opening / booked / pending / projected closing balances, an FX-converted group total, target-balance variances, and the concrete funding, sweep and investment actions the day needs.
**Schema version:** `cash-position v1`

> The AI consolidates and recomputes; it does not connect to your banks, move money, or execute a sweep. Balances are only as current as the report you paste — always state the report's as-of timestamp on the output and re-run after the last intraday feed of the day before acting on a funding decision.

---

## When this applies

- **The 9 a.m. cash position** — the treasury analyst's first task of the day: what is in every account, in every currency, right now.
- **Funding a payment run** — proving the disbursement account will cover today's outgoing file before it is released.
- **Sweep and concentration decisions** — moving balances to and from the header account against per-account target balances.
- **Multi-bank, multi-currency groups** — where each bank sends a different format and nothing consolidates them.

---

## Position procedure

1. **Read the sources.** Accept any mix of: parsed statement datasets (the JSON produced by the camt.053 / camt.052 / MT940 / BAI2 parsing skills), raw bank reports, CSV balance downloads, or pasted balance figures. Also accept an **account master** (account ID, bank, currency, entity, account type, target balance) and a **known-flows** list (payment run to be released today, expected receipts, payroll, tax debits, intercompany transfers, loan draws/repayments).
2. **Establish the as-of moment.** Every source carries a timestamp or a statement date. Record the *earliest* as-of across all accounts as the position's `staleness.oldestSource` — a position is only as fresh as its stalest account. If any in-scope account has no report at all, list it in `gaps[]`; never treat a missing account as zero.
3. **Normalize each account.** For each account resolve: `openingBooked` (OPBD / prior-day closing), `bookedMovement` (Σ signed booked entries today), `pendingMovement` (Σ signed entries with status PDNG / memo / float), and `currentBooked` = opening + booked movement. Sign credits `+` and debits `−` once, at this step, and never re-sign later.
4. **Layer the known flows.** Add flows that the bank has not yet reported but that are certain today — the released payment file, the direct-debit collection, the payroll debit — as `knownFlows[]` with a source reference. Each flow carries a `certainty` of `committed` (file already sent to the bank) or `expected` (forecast, not yet instructed). Only `committed` flows feed the projected closing balance; `expected` flows are shown separately so the analyst can see both.
5. **Compute the projected closing balance.** `projectedClosing = currentBooked + pendingMovement + Σ committed knownFlows`. Compute per account, per currency, then per entity.
6. **Convert to the group currency.** Apply the supplied FX rate table (one rate per currency pair, with its own as-of). If a rate is missing for a currency in scope, **stop and ask** — never substitute a rate from memory or from another day. Record `rateUsed` and `rateAsOf` for every converted line.
7. **Test each account against its target.** `targetVariance = projectedClosing − targetBalance`. A negative variance on a disbursement account is a funding requirement; a positive variance above the tolerance on an operating account is sweepable cash.
8. **Derive the actions.** Turn the variances into a concrete, ordered action list: fund X from the header account, sweep Y to concentration, place Z on overnight deposit, draw on the revolver. Each action names the source account, the destination account, the amount, the currency and the cut-off time it must be instructed by.
9. **Reconcile and emit.** Re-derive the group total from the per-account lines (never from a printed subtotal), check every arithmetic invariant in *Calculation rules*, and emit the `cash-position v1` JSON per the worked example.

---

## Source → cash-position field map

| From the source | → Output field |
|---|---|
| Account master: account identifier / IBAN | `accounts[].accountId` |
| Account master: bank name, BIC | `accounts[].bank`, `accounts[].bic` |
| Account master: currency | `accounts[].currency` |
| Account master: legal entity | `accounts[].entity` |
| Account master: account type (operating / disbursement / collection / header) | `accounts[].type` |
| Account master: target balance | `accounts[].targetBalance` |
| Statement `OPBD` / prior-day `CLBD` | `accounts[].openingBooked` |
| Σ signed booked entries | `accounts[].bookedMovement` |
| Σ signed pending / memo entries | `accounts[].pendingMovement` |
| Statement / report timestamp | `accounts[].asOf` |
| Payment run control total (from the payment-run proposal) | `knownFlows[].amount` where `type = "disbursement"` |
| Direct-debit collection file total | `knownFlows[].amount` where `type = "collection"` |
| FX rate table | `fx[].rate`, `fx[].asOf` |

---

## Output structure

```
cash-position v1
├── header        (positionDate, groupCurrency, preparedAt, staleness)
├── accounts[]    (one per bank account: balances, movements, target variance)
├── knownFlows[]  (committed / expected flows not yet on a bank report)
├── byCurrency[]  (per-currency subtotals, before and after FX conversion)
├── group         (projected closing in the group currency, headroom)
├── actions[]     (funding / sweep / investment instructions with cut-offs)
├── gaps[]        (in-scope accounts with no report today)
└── checks        (the arithmetic invariants, each true/false)
```

---

## Code tables

### Account type

| Code | Meaning |
|---|---|
| `operating` | Day-to-day receipts and payments |
| `disbursement` | Funded to cover an outgoing payment file (often zero-balance) |
| `collection` | Receives customer payments / direct-debit collections |
| `header` | Concentration / master account the group sweeps to |
| `restricted` | Escrow, client money, or otherwise not available to the group |

### Flow certainty

| Code | Meaning | Feeds projected closing? |
|---|---|---|
| `committed` | Instructed to the bank; the debit/credit will land today | Yes |
| `expected` | Forecast only; not yet instructed | No — shown separately |

### Action type

| Code | Meaning |
|---|---|
| `fund` | Move cash *into* an account short of its target |
| `sweep` | Move surplus cash *out* to the header account |
| `invest` | Place surplus on overnight / term deposit |
| `borrow` | Draw on a revolver or overdraft to cover a shortfall |
| `hold` | No action; variance within tolerance |

---

## Calculation rules

- **Current booked** = `openingBooked + bookedMovement`, per account, 2 decimals in the account currency.
- **Projected closing** = `currentBooked + pendingMovement + Σ committed knownFlows` for that account.
- **Target variance** = `projectedClosing − targetBalance`. Negative = shortfall.
- **Currency subtotal** = Σ `projectedClosing` of every account in that currency. Recompute from the account rows; never copy a bank's own multi-account subtotal.
- **Group total** = Σ (currency subtotal × FX rate to the group currency), each conversion rounded to 2 decimals *after* multiplication, then summed.
- **Available headroom** = group total − Σ `projectedClosing` of `restricted` accounts. Restricted cash is never counted as available.
- **Funding amount** = |target variance| for a shortfall, rounded *up* to the account's clearing unit (whole currency units unless the bank states otherwise) — never fund short.
- Every derived total is recomputed from the account rows. If a figure printed on a bank report disagrees with the recomputed one, emit both and flag the discrepancy; do not silently prefer either.

---

## Worked example (end-to-end)

### Input — three parsed bank reports, an account master and today's known flows

```
ACCOUNT MASTER
acct        bank        ccy  entity            type          target
DE89...3000 Deutsche    EUR  Kestrel GmbH      operating     250000.00
GB29...9876 Barclays    GBP  Kestrel UK Ltd    disbursement  0.00
US...441122 Citibank    USD  Kestrel Inc       collection    100000.00

BANK REPORTS (parsed)
DE89...3000  camt.053 2026-08-28  OPBD 412 300.55  booked +38 100.00 / −96 420.10   as-of 2026-08-28T07:05Z
GB29...9876  camt.052 intraday    OPBD   0.00      booked +0.00 / −0.00  pending −0.00  as-of 2026-08-28T08:40Z
US...441122  BAI2     2026-08-27  OPBD 187 044.20  booked +94 610.00 / −12 000.00     as-of 2026-08-27T23:00Z

KNOWN FLOWS TODAY
- GBP payment run PR-2608 released to Barclays, control total 214 806.40 (file already sent)
- EUR direct-debit collection pain.008 lodged, 61 500.00, value date tomorrow (not today)
- USD payroll debit 78 400.00, instructed to Citibank this morning

FX (as of 2026-08-28T08:00Z, group currency EUR): GBP/EUR 1.1720, USD/EUR 0.9055
```

### After normalization (intermediate)

| Account | Ccy | Opening | Booked | Pending | Current | Committed flows | Projected |
|---|---|---|---|---|---|---|---|
| DE89…3000 | EUR | 412 300.55 | −58 320.10 | 0.00 | 353 980.45 | 0.00 | 353 980.45 |
| GB29…9876 | GBP | 0.00 | 0.00 | 0.00 | 0.00 | −214 806.40 | −214 806.40 |
| US…441122 | USD | 187 044.20 | +82 610.00 | 0.00 | 269 654.20 | −78 400.00 | 191 254.20 |

The EUR collection is **not** a committed flow today: its value date is tomorrow, so it is carried as `expected` and excluded from the projected closing.

### Output — `cash-position v1`

```json
{
  "schema": "cash-position v1",
  "header": {
    "positionDate": "2026-08-28",
    "groupCurrency": "EUR",
    "preparedAt": "2026-08-28T09:15:00Z",
    "staleness": {
      "oldestSource": "2026-08-27T23:00:00Z",
      "oldestSourceAccount": "US...441122",
      "note": "US account is on a prior-day BAI2 report; intraday not yet received."
    }
  },
  "accounts": [
    {
      "accountId": "DE89370400440532013000",
      "bank": "Deutsche Bank",
      "bic": "DEUTDEFF",
      "currency": "EUR",
      "entity": "Kestrel GmbH",
      "type": "operating",
      "asOf": "2026-08-28T07:05:00Z",
      "openingBooked": 412300.55,
      "bookedMovement": -58320.10,
      "pendingMovement": 0.00,
      "currentBooked": 353980.45,
      "committedFlows": 0.00,
      "projectedClosing": 353980.45,
      "targetBalance": 250000.00,
      "targetVariance": 103980.45
    },
    {
      "accountId": "GB29BARC20040199998765",
      "bank": "Barclays",
      "bic": "BARCGB22",
      "currency": "GBP",
      "entity": "Kestrel UK Ltd",
      "type": "disbursement",
      "asOf": "2026-08-28T08:40:00Z",
      "openingBooked": 0.00,
      "bookedMovement": 0.00,
      "pendingMovement": 0.00,
      "currentBooked": 0.00,
      "committedFlows": -214806.40,
      "projectedClosing": -214806.40,
      "targetBalance": 0.00,
      "targetVariance": -214806.40
    },
    {
      "accountId": "US441122",
      "bank": "Citibank",
      "bic": "CITIUS33",
      "currency": "USD",
      "entity": "Kestrel Inc",
      "type": "collection",
      "asOf": "2026-08-27T23:00:00Z",
      "openingBooked": 187044.20,
      "bookedMovement": 82610.00,
      "pendingMovement": 0.00,
      "currentBooked": 269654.20,
      "committedFlows": -78400.00,
      "projectedClosing": 191254.20,
      "targetBalance": 100000.00,
      "targetVariance": 91254.20
    }
  ],
  "knownFlows": [
    {
      "id": "PR-2608",
      "type": "disbursement",
      "account": "GB29BARC20040199998765",
      "currency": "GBP",
      "amount": -214806.40,
      "certainty": "committed",
      "source": "payment-run proposal PR-2608 control total"
    },
    {
      "id": "PAYROLL-08",
      "type": "payroll",
      "account": "US441122",
      "currency": "USD",
      "amount": -78400.00,
      "certainty": "committed",
      "source": "payroll instruction sent 2026-08-28"
    },
    {
      "id": "DD-2026-08-29",
      "type": "collection",
      "account": "DE89370400440532013000",
      "currency": "EUR",
      "amount": 61500.00,
      "certainty": "expected",
      "source": "pain.008 lodged, value date 2026-08-29"
    }
  ],
  "byCurrency": [
    { "currency": "EUR", "projectedClosing": 353980.45, "rate": 1.0000, "rateAsOf": "2026-08-28T08:00:00Z", "inGroupCurrency": 353980.45 },
    { "currency": "GBP", "projectedClosing": -214806.40, "rate": 1.1720, "rateAsOf": "2026-08-28T08:00:00Z", "inGroupCurrency": -251753.10 },
    { "currency": "USD", "projectedClosing": 191254.20, "rate": 0.9055, "rateAsOf": "2026-08-28T08:00:00Z", "inGroupCurrency": 173180.68 }
  ],
  "group": {
    "projectedClosing": 275408.03,
    "restrictedCash": 0.00,
    "availableHeadroom": 275408.03
  },
  "actions": [
    {
      "type": "fund",
      "priority": 1,
      "from": "DE89370400440532013000",
      "to": "GB29BARC20040199998765",
      "amount": 214807.00,
      "currency": "GBP",
      "reason": "Disbursement account must cover payment run PR-2608 before release.",
      "cutOff": "2026-08-28T15:00Z (CHAPS same-day)"
    },
    {
      "type": "sweep",
      "priority": 2,
      "from": "US441122",
      "to": "DE89370400440532013000",
      "amount": 91254.20,
      "currency": "USD",
      "reason": "Collection account is 91 254.20 USD above its 100 000.00 target.",
      "cutOff": "2026-08-28T21:00Z"
    }
  ],
  "gaps": [],
  "checks": {
    "everyAccountHasAsOf": true,
    "currentEqualsOpeningPlusBooked": true,
    "currencySubtotalsRecomputed": true,
    "groupTotalEqualsSumOfConverted": true,
    "fxRateSuppliedForEveryCurrency": true,
    "fundingCoversEveryShortfall": true
  }
}
```

Transformations shown explicitly: `412 300.55 + (38 100.00 − 96 420.10)` → `353 980.45`; `−214 806.40 GBP × 1.1720` → `−251 753.10 EUR`; `191 254.20 USD × 0.9055` → `173 180.68 EUR`; group `353 980.45 − 251 753.10 + 173 180.68` → `275 408.03 EUR`. The GBP funding amount is rounded **up** from `214 806.40` to `214 807.00` so the disbursement account cannot be a penny short.

---

## Validation checklist

- [ ] Every in-scope account has either a report or an entry in `gaps[]` — no account silently treated as zero
- [ ] The position states its as-of moment, and the *stalest* source is named
- [ ] Credits/debits signed once, at normalization; no double-signing downstream
- [ ] `currentBooked = openingBooked + bookedMovement` holds for every account
- [ ] Only `committed` flows feed `projectedClosing`; `expected` flows shown separately
- [ ] An FX rate with its own as-of exists for every currency in scope (asked for, never assumed)
- [ ] Currency subtotals and the group total recomputed from account rows, not copied
- [ ] Restricted cash excluded from available headroom
- [ ] Every shortfall has a funding action, rounded up, with a stated cut-off time
- [ ] Any disagreement between a bank-printed total and the recomputed one is flagged, not hidden

---

*Last updated: 2026-08-30 — confirm each bank's intraday cut-off times and your own FX rate source before acting on a funding or sweep instruction produced from this position.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a 13-Week Rolling Cash Flow Forecast

**Type:** Skill  
**Region:** universal  
**Skill ID:** `4e8992ca-7bd5-4616-a240-a1e87b40aa73`

Convert AP open items, AR ageing, payroll, tax and debt schedules into a direct-method 13-week cash forecast — weekly buckets by category, rolled closing balances, minimum-cash and facility headroom tests, and variance against the prior forecast


**Full skill instructions — Build a 13-Week Rolling Cash Flow Forecast:**

# Build a 13-Week Rolling Cash Flow Forecast

## Skill: Convert AP, AR, payroll and debt schedules into a direct-method 13-week cash forecast with variance and covenant tests

**Region:** Global (direct-method treasury forecasting; not a statutory filing)
**Category:** Treasury — short-term liquidity forecasting
**Does:** Takes the opening cash position, the AP open-item list, the AR ageing, the payroll and tax calendar, the debt schedule and any recurring fixed outflows, and produces a **13-week direct-method rolling cash forecast**: weekly buckets of receipts and disbursements by category, a projected closing balance per week, variance against the prior forecast, and an explicit test of every week against the minimum-cash floor and any covenant headroom.
**Schema version:** `cash-forecast v1`

> The AI builds the forecast arithmetic from the schedules you supply. It does not predict customer behaviour: collection timing comes from the payment-history assumptions **you** provide, not from the model's intuition. Every assumption is written into the output so the forecast can be challenged, and a forecast is only usable when its opening balance ties to an actual bank position.

---

## When this applies

- **Weekly treasury cycle** — the rolling forecast refreshed every Monday against last week's actuals.
- **Covenant and liquidity monitoring** — proving the minimum-cash floor holds for the next quarter.
- **Deciding a payment run** — whether next week's proposed disbursements are affordable.
- **Lender, board or investor reporting** — the 13-week is the standard short-term liquidity artefact in refinancing and restructuring.

---

## Forecast procedure

1. **Read the sources.** Accept: an **opening cash position** (ideally the `cash-position v1` output, otherwise a stated bank balance with its date); an **AP open-item list** (vendor, invoice, amount, due date, terms, discount); an **AR ageing or open-item list** (customer, invoice, amount, due date, terms); a **payroll and tax calendar** (pay dates, amounts or a run-rate, payroll-tax and VAT/sales-tax due dates); a **debt schedule** (interest and principal dates); a **recurring outflow list** (rent, leases, insurance, utilities, subscriptions); and an optional **prior forecast** for variance.
2. **Anchor week 1.** Week 1 begins on the forecast start date; every week is a 7-day bucket labelled with its **start date** (ISO `YYYY-MM-DD`). Confirm with the user whether weeks run Monday–Sunday or on another convention — do not assume.
3. **Tie the opening balance.** The opening balance of week 1 must equal an *actual* bank figure as at the forecast start. If the supplied opening balance and the position report disagree, stop and surface the gap; a forecast built on an unreconciled opening balance is worthless.
4. **Bucket the receipts.** Each AR open item is placed in the week of its **expected collection date**, not its due date. The expected date = due date + the collection lag for that customer or ageing band, taken from the **user-supplied assumption table**. If no lag assumption is given, ask for one; never invent a payment pattern. Apply the supplied bad-debt / non-collection haircut per ageing band, and show the gross and the haircut separately.
5. **Bucket the disbursements.** Each AP item is placed in the week its payment is planned — normally the payment run that follows its due date, taking the early-payment discount only where the assumption table says the discount is being captured. Add payroll, payroll taxes, indirect tax, income tax instalments, debt service and recurring fixed outflows on their calendar dates. Capex and one-off items go in their own category, never buried in AP.
6. **Categorize.** Every line lands in exactly one forecast category (see *Code tables*) so the forecast rolls up the same way every week and week-on-week movements are comparable.
7. **Roll the balance.** `closing(w) = closing(w−1) + receipts(w) − disbursements(w)`, with `closing(0)` = the opening balance. Carry the balance forward across all 13 weeks; do not recompute each week independently from the opening balance.
8. **Test the floor and the facility.** For each week compute `headroom = closing + undrawnFacility − minimumCash`. Flag every week where headroom is negative or where the closing balance breaches the minimum-cash floor, and state the first breach week explicitly at the top of the output.
9. **Compare with the prior forecast.** For each overlapping week, compute the variance in closing balance and attribute it across three drivers: **timing** (same amount, different week), **amount** (same item, different value) and **new/dropped** items. An unattributed variance is itself a finding.
10. **Emit.** Produce the `cash-forecast v1` JSON per the worked example, with the assumption register attached.

---

## Source → forecast field map

| From the source | → Output field |
|---|---|
| Opening bank position (actual) | `header.openingBalance`, `header.openingBalanceAsOf` |
| AR open item: customer, invoice, amount | `lines[]` with `direction = "in"` |
| AR ageing band + collection-lag assumption | `lines[].expectedDate`, `assumptions[]` |
| Bad-debt / non-collection haircut | `lines[].haircut` |
| AP open item: vendor, invoice, amount, due date | `lines[]` with `direction = "out"`, `category = "ap"` |
| Early-payment discount terms | `lines[].discountCaptured`, `lines[].amount` |
| Payroll calendar | `lines[]` with `category = "payroll"` |
| Tax calendar (VAT/sales tax, payroll tax, income tax) | `lines[]` with `category = "tax"` |
| Debt schedule (interest, principal) | `lines[]` with `category = "debtService"` |
| Recurring outflow list | `lines[]` with `category = "fixedOpex"` |
| Minimum-cash policy / covenant | `header.minimumCash` |
| Undrawn revolver / overdraft | `header.undrawnFacility` |
| Prior forecast | `variance[]` |

---

## Output structure

```
cash-forecast v1
├── header       (startDate, weekConvention, currency, opening balance + as-of,
│                 minimumCash, undrawnFacility, firstBreachWeek)
├── weeks[]      (13 buckets: weekNo, startDate, receipts/disbursements by
│                 category, net movement, closing balance, headroom)
├── lines[]      (every forecast item, with its source reference and bucket)
├── assumptions[] (collection lags, haircuts, discount policy — each one stated)
├── variance[]   (per-week movement vs the prior forecast, attributed)
└── checks       (the arithmetic and continuity invariants)
```

---

## Code tables

### Forecast category

| Code | Direction | Meaning |
|---|---|---|
| `arCollections` | in | Customer receipts against open invoices |
| `otherReceipts` | in | Grants, refunds, asset sales, intercompany in |
| `financingIn` | in | Loan draws, equity, facility drawdown |
| `ap` | out | Supplier payments from the AP open items |
| `payroll` | out | Net pay and employer social contributions |
| `tax` | out | VAT / sales tax, payroll tax, income-tax instalments |
| `fixedOpex` | out | Rent, leases, insurance, utilities, subscriptions |
| `capex` | out | Capital expenditure and deposits on assets |
| `debtService` | out | Interest and scheduled principal |
| `otherDisbursements` | out | Anything not fitting a category above — must be itemised |

### Certainty

| Code | Meaning |
|---|---|
| `contracted` | A dated obligation exists (invoice, payroll run, debt schedule) |
| `expected` | Timing modelled from a stated assumption (AR collection lag) |
| `discretionary` | The business can choose to defer (capex, non-critical AP) |

### Variance driver

| Code | Meaning |
|---|---|
| `timing` | Same amount, moved between weeks |
| `amount` | Same item, different value |
| `new` | Item not in the prior forecast |
| `dropped` | Item in the prior forecast, gone from this one |

---

## Calculation rules

- **Expected collection date** = invoice due date + the collection lag (days) for that customer or ageing band, from the assumption table. Round to the week bucket containing that date.
- **Net expected receipt** = invoice amount × (1 − haircut). Gross and haircut are both reported; the net is what rolls into the bucket.
- **Discount capture**: where the assumption table says a discount is taken, `amount = invoice × (1 − discount%)` and the item moves to the week containing the **discount date**, not the due date. State both dates on the line.
- **Weekly net movement** = Σ receipts − Σ disbursements for that week, recomputed from the lines in the bucket.
- **Closing balance** = prior week's closing + this week's net movement. Week 1's prior closing is the opening balance.
- **Headroom** = closing balance + undrawn facility − minimum cash.
- **First breach week** = the lowest `weekNo` where headroom < 0. If none, report `null` — never omit the field.
- **Variance** for a week = this forecast's closing − prior forecast's closing for the same `startDate`. The sum of the attributed drivers must equal the total variance; any residual is reported as `unattributed`.
- Every subtotal is recomputed from `lines[]`. A total copied from a source spreadsheet is never trusted.

---

## Worked example (end-to-end)

### Input — the schedules (abridged to 4 weeks for readability; the real output carries 13)

```
OPENING CASH (actual, from cash position 2026-08-28): EUR 275 408.03
WEEK CONVENTION: Monday start. Forecast starts 2026-08-31.
MINIMUM CASH FLOOR: EUR 150 000.00.  UNDRAWN REVOLVER: EUR 200 000.00

AR OPEN ITEMS
INV-4411  Northwind Labs   142 000.00  due 2026-09-02  band 0-30
INV-4390  Halden Institute  88 500.00  due 2026-08-25  band 31-60
INV-4402  Pemberton Univ    31 200.00  due 2026-09-09  band 0-30

AP OPEN ITEMS
AP-8821  Taiwan subassemblies  96 400.00  due 2026-09-04  terms 2/10 net 30, discount date 2026-09-01
AP-8834  Logistics             18 250.00  due 2026-09-11
AP-8840  Contract engineering  44 000.00  due 2026-09-18

PAYROLL: 2026-09-15, EUR 121 000.00 net + 38 500.00 employer contributions
TAX:     VAT payment 2026-09-07, EUR 63 900.00
DEBT:    term loan interest 2026-09-14, EUR 9 250.00
FIXED:   rent 2026-09-01, EUR 22 000.00

ASSUMPTIONS SUPPLIED BY USER
collection lag: band 0-30 → +5 days; band 31-60 → +18 days
haircut: band 0-30 → 0%; band 31-60 → 2%
discount policy: capture the 2/10 on AP-8821
```

### After bucketing (intermediate)

| Week | Start | In | Out | Net | Closing |
|---|---|---|---|---|---|
| 1 | 2026-08-31 | 0.00 | 116 472.00 | −116 472.00 | 158 936.03 |
| 2 | 2026-09-07 | 228 730.00 | 63 900.00 | 164 830.00 | 323 766.03 |
| 3 | 2026-09-14 | 31 200.00 | 187 000.00 | −155 800.00 | 167 966.03 |
| 4 | 2026-09-21 | 0.00 | 44 000.00 | −44 000.00 | 123 966.03 |

Week 4 closes at 123 966.03, below the 150 000.00 floor — but headroom stays positive because the 200 000.00 revolver is undrawn, so the flag is a *floor breach*, not a *headroom breach*.

### Output — `cash-forecast v1` (weeks 1–4 shown)

```json
{
  "schema": "cash-forecast v1",
  "header": {
    "startDate": "2026-08-31",
    "weekConvention": "monday-start",
    "horizonWeeks": 13,
    "currency": "EUR",
    "openingBalance": 275408.03,
    "openingBalanceAsOf": "2026-08-28",
    "openingBalanceSource": "cash-position v1 2026-08-28 group projected closing",
    "minimumCash": 150000.00,
    "undrawnFacility": 200000.00,
    "firstFloorBreachWeek": 4,
    "firstHeadroomBreachWeek": null
  },
  "weeks": [
    {
      "weekNo": 1,
      "startDate": "2026-08-31",
      "receipts": { "arCollections": 0.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 94472.00, "payroll": 0.00, "tax": 0.00, "fixedOpex": 22000.00, "capex": 0.00, "debtService": 0.00, "otherDisbursements": 0.00 },
      "totalIn": 0.00,
      "totalOut": 116472.00,
      "netMovement": -116472.00,
      "closingBalance": 158936.03,
      "headroom": 208936.03
    },
    {
      "weekNo": 2,
      "startDate": "2026-09-07",
      "receipts": { "arCollections": 228730.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 0.00, "payroll": 0.00, "tax": 63900.00, "fixedOpex": 0.00, "capex": 0.00, "debtService": 0.00, "otherDisbursements": 0.00 },
      "totalIn": 228730.00,
      "totalOut": 63900.00,
      "netMovement": 164830.00,
      "closingBalance": 323766.03,
      "headroom": 373766.03
    },
    {
      "weekNo": 3,
      "startDate": "2026-09-14",
      "receipts": { "arCollections": 31200.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 18250.00, "payroll": 159500.00, "tax": 0.00, "fixedOpex": 0.00, "capex": 0.00, "debtService": 9250.00, "otherDisbursements": 0.00 },
      "totalIn": 31200.00,
      "totalOut": 187000.00,
      "netMovement": -155800.00,
      "closingBalance": 167966.03,
      "headroom": 217966.03
    },
    {
      "weekNo": 4,
      "startDate": "2026-09-21",
      "receipts": { "arCollections": 0.00, "otherReceipts": 0.00, "financingIn": 0.00 },
      "disbursements": { "ap": 44000.00, "payroll": 0.00, "tax": 0.00, "fixedOpex": 0.00, "capex": 0.00, "debtService": 0.00, "otherDisbursements": 0.00 },
      "totalIn": 0.00,
      "totalOut": 44000.00,
      "netMovement": -44000.00,
      "closingBalance": 123966.03,
      "headroom": 173966.03
    }
  ],
  "lines": [
    {
      "id": "AP-8821",
      "direction": "out",
      "category": "ap",
      "counterparty": "Taiwan subassemblies",
      "grossAmount": 96400.00,
      "discountCaptured": true,
      "discountRate": 0.02,
      "amount": 94472.00,
      "dueDate": "2026-09-04",
      "discountDate": "2026-09-01",
      "bucketWeek": 1,
      "certainty": "contracted"
    },
    {
      "id": "RENT-09",
      "direction": "out",
      "category": "fixedOpex",
      "counterparty": "Ohio landlord",
      "grossAmount": 22000.00,
      "amount": 22000.00,
      "dueDate": "2026-09-01",
      "bucketWeek": 1,
      "certainty": "contracted"
    },
    {
      "id": "INV-4390",
      "direction": "in",
      "category": "arCollections",
      "counterparty": "Halden Institute",
      "grossAmount": 88500.00,
      "haircut": 0.02,
      "amount": 86730.00,
      "dueDate": "2026-08-25",
      "expectedDate": "2026-09-12",
      "bucketWeek": 2,
      "certainty": "expected"
    },
    {
      "id": "INV-4411",
      "direction": "in",
      "category": "arCollections",
      "counterparty": "Northwind Labs",
      "grossAmount": 142000.00,
      "haircut": 0.00,
      "amount": 142000.00,
      "dueDate": "2026-09-02",
      "expectedDate": "2026-09-07",
      "bucketWeek": 2,
      "certainty": "expected"
    },
    {
      "id": "VAT-Q3",
      "direction": "out",
      "category": "tax",
      "counterparty": "Tax authority",
      "grossAmount": 63900.00,
      "amount": 63900.00,
      "dueDate": "2026-09-07",
      "bucketWeek": 2,
      "certainty": "contracted"
    },
    {
      "id": "INV-4402",
      "direction": "in",
      "category": "arCollections",
      "counterparty": "Pemberton Univ",
      "grossAmount": 31200.00,
      "haircut": 0.00,
      "amount": 31200.00,
      "dueDate": "2026-09-09",
      "expectedDate": "2026-09-14",
      "bucketWeek": 3,
      "certainty": "expected"
    },
    {
      "id": "PAYROLL-09",
      "direction": "out",
      "category": "payroll",
      "counterparty": "Employees / social funds",
      "grossAmount": 159500.00,
      "amount": 159500.00,
      "dueDate": "2026-09-15",
      "bucketWeek": 3,
      "certainty": "contracted"
    },
    {
      "id": "AP-8834",
      "direction": "out",
      "category": "ap",
      "counterparty": "Logistics",
      "grossAmount": 18250.00,
      "discountCaptured": false,
      "amount": 18250.00,
      "dueDate": "2026-09-11",
      "bucketWeek": 3,
      "certainty": "contracted"
    },
    {
      "id": "DEBT-INT-09",
      "direction": "out",
      "category": "debtService",
      "counterparty": "Term lender",
      "grossAmount": 9250.00,
      "amount": 9250.00,
      "dueDate": "2026-09-14",
      "bucketWeek": 3,
      "certainty": "contracted"
    },
    {
      "id": "AP-8840",
      "direction": "out",
      "category": "ap",
      "counterparty": "Contract engineering",
      "grossAmount": 44000.00,
      "discountCaptured": false,
      "amount": 44000.00,
      "dueDate": "2026-09-18",
      "bucketWeek": 4,
      "certainty": "contracted"
    }
  ],
  "assumptions": [
    { "id": "A1", "topic": "collection lag", "statement": "Ageing band 0-30 collects 5 days after due date.", "source": "user-supplied payment-history table" },
    { "id": "A2", "topic": "collection lag", "statement": "Ageing band 31-60 collects 18 days after due date.", "source": "user-supplied payment-history table" },
    { "id": "A3", "topic": "haircut", "statement": "2% non-collection haircut applied to the 31-60 band; 0% to 0-30.", "source": "user-supplied" },
    { "id": "A4", "topic": "discount policy", "statement": "The 2/10 net 30 discount on AP-8821 is captured; payment moves to the discount date 2026-09-01.", "source": "user-supplied" },
    { "id": "A5", "topic": "week convention", "statement": "Weeks run Monday to Sunday, labelled by their Monday start date.", "source": "confirmed with user" }
  ],
  "variance": [
    {
      "startDate": "2026-08-31",
      "priorClosing": 179008.03,
      "thisClosing": 158936.03,
      "totalVariance": -20072.00,
      "drivers": [
        { "driver": "amount", "amount": 1928.00, "note": "AP-8821 discount captured this cycle, so 94 472.00 is paid instead of 96 400.00." },
        { "driver": "timing", "amount": -22000.00, "note": "September rent falls on Tuesday 1 September, inside week 1; the prior forecast had it in week 2." }
      ],
      "unattributed": 0.00
    }
  ],
  "checks": {
    "openingTiesToActualPosition": true,
    "everyLineInExactlyOneBucket": true,
    "weeklyTotalsRecomputedFromLines": true,
    "balanceRollsForward": true,
    "everyExpectedDateHasAnAssumption": true,
    "varianceFullyAttributed": true,
    "horizonIsThirteenWeeks": false
  }
}
```

`horizonIsThirteenWeeks` is `false` here only because this worked example is abridged to four weeks; a real run must produce thirteen and the check must be `true`. Transformations shown explicitly: `96 400.00 × (1 − 0.02)` → `94 472.00`; `88 500.00 × (1 − 0.02)` → `86 730.00`; due `2026-08-25` + 18 days → `2026-09-12` → week 2; `275 408.03 − 116 472.00` → `158 936.03`.

---

## Validation checklist

- [ ] Opening balance is an **actual** bank figure with a date, and ties to the cash position
- [ ] Week convention confirmed with the user, not assumed
- [ ] Thirteen weekly buckets produced, each labelled with its start date
- [ ] Every AR line has an expected-collection date derived from a **stated** assumption
- [ ] Haircuts shown separately from gross; net is what enters the bucket
- [ ] Discounts only captured where policy says so, and the payment moved to the discount date
- [ ] Payroll, tax, debt service and fixed outflows placed on calendar dates, not estimated
- [ ] Every line falls in exactly one week and exactly one category
- [ ] Closing balance rolls forward week to week; no bucket recomputed from the opening balance
- [ ] Minimum-cash floor and facility headroom tested for every week; first breach stated
- [ ] Variance against the prior forecast fully attributed; residual reported as `unattributed`
- [ ] Assumption register attached — a forecast with unstated assumptions is not shippable

---

*Last updated: 2026-08-30 — collection-lag and haircut assumptions must come from your own payment history and be refreshed each cycle; a stale assumption table is the most common cause of a 13-week forecast missing by a week.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Cash Positioning & Liquidity Forecasting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
