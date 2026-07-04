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
