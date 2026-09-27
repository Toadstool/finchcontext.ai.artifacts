# Parse a pain.002 Payment Status Report

## Skill: Convert an ISO 20022 pain.002 into structured payment-status data

**Region:** Global
**Category:** Payments — ISO 20022 pain.002 (Customer Payment Status Report)
**Does:** Takes a bank's **pain.002** status report (the acknowledgement/rejection response to a pain.001 or pain.008) and produces a structured dataset — group/payment/transaction status, ISO reason codes, and the original references — so the originator can match accepted vs rejected items and act on rejections.
**Standard:** ISO 20022 `pain.002.001` Customer Payment Status Report

> The AI parses the bank's status report; it does **not** transmit anything. Use it to reconcile the response against the original pain.001 (see `payments-banking/skills/build-iso20022-pain001.md`) or pain.008 (see `payments-banking/skills/build-sepa-direct-debit-pain008.md`). Status and reason codes follow the ISO 20022 external code lists — map rejections to a remediation action.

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
