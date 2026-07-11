# Build a Fedwire ISO 20022 Funds Transfer (pacs.008)

## Skill: Convert a wire-payment instruction into a Fedwire pacs.008 customer credit transfer

**Region:** United States
**Category:** Payments — Fedwire Funds Service (ISO 20022)
**Does:** Takes an ordinary wire instruction (debtor, creditor, banks, amount, remittance detail) and produces the **Fedwire Funds Service pacs.008** customer credit transfer XML under the ISO 20022 message set Fedwire adopted in **July 2025** — routing numbers as clearing-system member IDs, the Fedwire business function code, and structured remittance — ready for your bank's or service participant's channel.
**Standard:** ISO 20022 `pacs.008.001.08` per the Fedwire Funds Service MyStandards usage guidelines

> The AI builds the message; submission runs through your Fedwire participant bank or FedLine channel. Fedwire replaced its proprietary tag format with ISO 20022 — the same pacs.008 grammar as the Global pain.001/SEPA skills, but with **Fedwire-specific usage**: 9-digit ABA routing numbers as `USABA` clearing members, `LiquidityCreditTransfer`-style rules out of scope, amounts in USD with same-day settlement. Wires are **irrevocable once settled** — verify the creditor account against a trusted source before sending.

---

## When this applies

- A US-dollar wire (vendor payment, closing funds, intercompany funding) sent over Fedwire.
- Not for ACH (use the NACHA skill), SEPA (pain.008/pain.001 skills), or cross-border SWIFT MX messages that your bank originates from a pain.001.

---

## Conversion procedure

1. **Read the source.** Accept the instruction as pasted text, JSON, or a payment-request form: debtor (name, account, address), debtor agent (sender bank ABA), creditor, creditor agent (receiver bank ABA), amount, value date, and remittance information. Ask for anything missing — especially the **creditor account and ABA**, which must never be inferred.
2. **Normalize identifiers** — ABA routing numbers to 9 digits (validate the checksum), account numbers stripped of spaces/hyphens, names/addresses to the ISO 140/70-char limits.
3. **Set the Fedwire envelope fields** — instruction ID, end-to-end ID, UETR (UUIDv4), business function (customer transfer = `CTR`), settlement method `CLRG` with clearing system `FDW`, and the interbank settlement amount/date.
4. **Build the parties** — debtor / debtor agent / creditor agent / creditor with `ClrSysMmbId` (`USABA` + routing number) for the agents.
5. **Carry remittance** — unstructured (max 140 chars ×  lines allowed by the guideline) or structured (invoice numbers/amounts) so the beneficiary can apply the cash.
6. **Emit the XML** and run the checklist.

---

## Source → pacs.008 field map

| From the source | → pacs.008 element |
|---|---|
| Sender reference | `GrpHdr/MsgId`, `CdtTrfTxInf/PmtId/InstrId` |
| End-to-end reference | `PmtId/EndToEndId` |
| Generated UUID | `PmtId/UETR` |
| Amount + currency | `IntrBkSttlmAmt Ccy="USD"` |
| Value date | `IntrBkSttlmDt` |
| Sender bank ABA | `InstgAgt` & `DbtrAgt/FinInstnId/ClrSysMmbId/MmbId` |
| Receiver bank ABA | `InstdAgt` & `CdtrAgt/FinInstnId/ClrSysMmbId/MmbId` |
| Originator | `Dbtr/Nm`, `PstlAdr`; account → `DbtrAcct/Id/Othr/Id` |
| Beneficiary | `Cdtr/Nm`, `PstlAdr`; account → `CdtrAcct/Id/Othr/Id` |
| Payment purpose / invoice detail | `RmtInf/Ustrd` or `RmtInf/Strd` |

---

## Worked example (end-to-end)

### Input — wire request (pasted)

```
Please wire $250,000.00 today (2026-06-15) from Example Manufacturing Inc,
operating account 1122334455 at First Example Bank (ABA 122099999),
to Widget Supply Co, account 998877665 at Second Sample Bank (ABA 021000089),
reference: settlement of invoices INV-4501 ($150,000) and INV-4502 ($100,000).
Our ref EMI-20260615-01.
```

### After extraction + normalization (intermediate)

```json
{
  "msgId": "EMI-20260615-01",
  "endToEndId": "INV-4501-4502",
  "uetr": "7dd12f35-2a60-4f9d-9a1b-3c0e6f5a8b21",
  "settlementDate": "2026-06-15",
  "amount": 250000.00,
  "currency": "USD",
  "debtor": { "name": "Example Manufacturing Inc", "account": "1122334455", "agentAba": "122099999" },
  "creditor": { "name": "Widget Supply Co", "account": "998877665", "agentAba": "021000089" },
  "remittance": [
    { "invoice": "INV-4501", "amount": 150000.00 },
    { "invoice": "INV-4502", "amount": 100000.00 }
  ],
  "checks": { "abaChecksumsValid": true, "remittanceSumsToAmount": true }
}
```

### Output — Fedwire pacs.008 XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>EMI-20260615-01</MsgId>
      <CreDtTm>2026-06-15T09:30:00</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <SttlmInf>
        <SttlmMtd>CLRG</SttlmMtd>
        <ClrSys><Cd>FDW</Cd></ClrSys>
      </SttlmInf>
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId>
        <InstrId>EMI-20260615-01</InstrId>
        <EndToEndId>INV-4501-4502</EndToEndId>
        <UETR>7dd12f35-2a60-4f9d-9a1b-3c0e6f5a8b21</UETR>
      </PmtId>
      <IntrBkSttlmAmt Ccy="USD">250000.00</IntrBkSttlmAmt>
      <IntrBkSttlmDt>2026-06-15</IntrBkSttlmDt>
      <ChrgBr>SLEV</ChrgBr>
      <Dbtr>
        <Nm>Example Manufacturing Inc</Nm>
      </Dbtr>
      <DbtrAcct><Id><Othr><Id>1122334455</Id></Othr></Id></DbtrAcct>
      <DbtrAgt>
        <FinInstnId><ClrSysMmbId><ClrSysId><Cd>USABA</Cd></ClrSysId><MmbId>122099999</MmbId></ClrSysMmbId></FinInstnId>
      </DbtrAgt>
      <CdtrAgt>
        <FinInstnId><ClrSysMmbId><ClrSysId><Cd>USABA</Cd></ClrSysId><MmbId>021000089</MmbId></ClrSysMmbId></FinInstnId>
      </CdtrAgt>
      <Cdtr>
        <Nm>Widget Supply Co</Nm>
      </Cdtr>
      <CdtrAcct><Id><Othr><Id>998877665</Id></Othr></Id></CdtrAcct>
      <RmtInf>
        <Ustrd>Settlement INV-4501 USD150000.00 INV-4502 USD100000.00</Ustrd>
      </RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>
```

*Normalisation notes:* both ABA numbers pass the position-weighted checksum (3-7-1 rule); the remittance invoices are **recomputed** (150,000 + 100,000 = 250,000 = wire amount); the UETR is a freshly generated UUIDv4 — never reuse one from a prior wire.

---

## Document structure

```
Document (pacs.008.001.08)
└── FIToFICstmrCdtTrf
    ├── GrpHdr (MsgId, CreDtTm, NbOfTxs, SttlmInf: CLRG + FDW)
    └── CdtTrfTxInf
        ├── PmtId (InstrId, EndToEndId, UETR)
        ├── IntrBkSttlmAmt / IntrBkSttlmDt
        ├── Dbtr / DbtrAcct / DbtrAgt (USABA member ID)
        ├── CdtrAgt (USABA member ID) / Cdtr / CdtrAcct
        └── RmtInf (Ustrd or Strd)
```

---

## Code tables

### Fedwire-relevant codes

| Field | Value | Meaning |
|---|---|---|
| `SttlmMtd` | `CLRG` | Settled through a clearing system |
| `ClrSys/Cd` | `FDW` | Fedwire Funds Service |
| `ClrSysId/Cd` | `USABA` | US ABA routing number scheme |
| `ChrgBr` | `SLEV` | Charges per service-level agreement |
| Business function | `CTR` | Customer transfer (maps from the legacy tag {3600}) |

---

## Calculation rules

- **ABA checksum**: 3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9) mod 10 = 0. Reject any routing number that fails.
- **Amount**: exactly 2 decimals, USD; structured/unstructured remittance amounts must **sum to the settlement amount** — recompute, flag any mismatch.
- **UETR**: generate a new UUIDv4 per transaction.
- Same-day value only — if the requested date is in the past, ask; never roll it silently.

---

## Validation checklist

- [ ] Creditor account and ABA taken verbatim from the instruction and flagged for out-of-band verification (wires are irrevocable)
- [ ] Both routing numbers pass the ABA checksum
- [ ] Remittance detail sums to the wire amount
- [ ] UETR generated fresh; MsgId/InstrId unique per the sender's scheme
- [ ] Names/addresses within ISO length limits; no unsupported characters
- [ ] XML validates against the Fedwire pacs.008 usage guideline (MyStandards) before release to the bank channel

*Last updated: 2026-07-04 — verify the current Fedwire ISO 20022 usage-guideline version (pacs.008 variant, business-function code usage, character set) on the Federal Reserve's MyStandards portal before use.*
