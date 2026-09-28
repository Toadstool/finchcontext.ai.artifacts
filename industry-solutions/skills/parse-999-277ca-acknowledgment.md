# Parse X12 999 / 277CA Acknowledgments

## Skill: Convert 999 and 277CA acknowledgment EDI into a claim-triage dataset

**Region:** United States
**Category:** Healthcare EDI — Acknowledgments (X12 999 Implementation Acknowledgment, 277CA Claim Acknowledgment)
**Does:** Takes the **999** (005010X231) and/or **277CA** (005010X214) files a payer/clearinghouse returns after an 837 submission and produces a **triage dataset** — batch accept/reject status, per-claim accept/reject with decoded category/status codes, and a fix-and-resubmit worklist keyed back to the original claim numbers.
**Standard:** ASC X12N 999 (005010X231A1) and 277CA (005010X214)

> The AI parses and decodes; resubmission goes back through your 837 channel. The two acknowledgments answer different questions: the **999** says whether the *batch/transaction* passed implementation-guide edits (IK5/AK9), the **277CA** says which *individual claims* the payer accepted into adjudication (STC codes). **A rejected claim was never received for adjudication** — it will not appear on an 835, and it silently ages toward timely-filing limits unless this triage catches it.

---

## When this applies

- After every 837P/837I batch: pair each submission with its 999, then its 277CA.
- Building the resubmission worklist and detecting claims that got **no** acknowledgment at all.
- Not for the 835 remittance (payment detail — separate skill) or the TA1 interchange acknowledgment (envelope-level, handled here only as a flag).

---

## Parsing procedure

1. **Read the file(s).** Accept raw X12 (999 and/or 277CA). Note the delimiters from ISA; split segments and loops.
2. **Parse the 999** — AK2 loops (one per ST in the original 837), IK5 transaction status (A/R/E), IK3/IK4 error detail (segment/element position + error code), AK9 functional-group totals.
3. **Parse the 277CA** — the HL hierarchy (information source → receiver → billing provider → patient/claim), and per claim: TRN (claim trace = your patient control number), STC segments (category:status:entity codes, dates, amounts), REF ids (payer claim number when assigned).
4. **Decode codes** — 999 IK-codes; 277CA claim status **category** codes (A1/A2 accepted, A3/A4 rejected…) and status codes against the external code lists; keep raw codes alongside decoded text.
5. **Join to the submission** — match AK2/TRN back to the 837's ST02 / CLM01 so every original claim gets a state: `accepted`, `rejected`, or `unacknowledged`.
6. **Build the worklist** — for each rejected item: what failed, the fix, and resubmit-by date vs the payer's timely-filing limit.
7. **Emit the dataset**; recompute the counts (AK9 totals must equal parsed AK2 results; 277CA accepted + rejected = claims submitted).

---

## Acknowledgment → dataset field map

| From the EDI | → dataset field |
|---|---|
| 999 `IK5` / `AK9` | `batch.transactionStatus`, `batch.groupTotals` |
| 999 `IK3`/`IK4` | `batch.errors[]` (segment, element, code) |
| 277CA `TRN02` | `claims[].patientControlNumber` |
| 277CA `STC01` (cat:status:entity) | `claims[].statusCategory`, `statusCode`, `entity` |
| 277CA `STC04/05` | `claims[].chargeAmount`, `acceptedAmount` |
| 277CA `REF*1K` | `claims[].payerClaimNumber` |
| — computed — | `claims[].state`, `worklist[]`, `reconciliation` |

---

## Worked example (end-to-end)

### Input — 277CA (excerpt, `*` element / `~` segment delimiters)

```
ST*277*0001*005010X214~
BHT*0085*08*0va1*20260618*1200*TH~
HL*1**20*1~
NM1*PR*2*EXAMPLE HEALTH PLAN*****PI*EHP01~
HL*2*1*21*1~
NM1*41*2*SPRINGFIELD CLINIC*****46*TIN123456789~
HL*3*2*19*1~
NM1*85*2*SPRINGFIELD CLINIC*****XX*1234567893~
HL*4*3*22~
NM1*QC*1*PUBLIC*JANE~
TRN*2*CLM-88101~
STC*A2:20*20260618*WQ*450~
REF*1K*EHP26170001234~
HL*5*3*22~
NM1*QC*1*DOE*JOHN~
TRN*2*CLM-88102~
STC*A3:562:85*20260618*U*180~
SE*18*0001~
```

### Output — triage dataset

```json
{
  "acknowledgment": { "type": "277CA", "payer": "EXAMPLE HEALTH PLAN", "received": "2026-06-18" },
  "batch999": { "transactionStatus": "A", "note": "999 for the same GS accepted (IK5*A, AK9*A)" },
  "claims": [
    {
      "patientControlNumber": "CLM-88101",
      "patient": "PUBLIC, JANE",
      "state": "accepted",
      "statusCategory": "A2",
      "statusCode": "20",
      "decoded": "Accepted for adjudication / claim received",
      "chargeAmount": 450.00,
      "payerClaimNumber": "EHP26170001234"
    },
    {
      "patientControlNumber": "CLM-88102",
      "patient": "DOE, JOHN",
      "state": "rejected",
      "statusCategory": "A3",
      "statusCode": "562",
      "entity": "85",
      "decoded": "Rejected before adjudication: entity's NPI issue (entity 85 = billing provider)",
      "chargeAmount": 180.00,
      "fix": "Correct/enroll the billing provider NPI with this payer, then resubmit CLM-88102",
      "resubmitBy": "check payer timely-filing limit from DOS"
    }
  ],
  "reconciliation": { "submitted": 2, "accepted": 1, "rejected": 1, "unacknowledged": 0, "matchesSubmission": true }
}
```

*Normalisation notes:* `STC*A2:20` splits into category `A2` + status `20`; `A3:562:85` adds entity `85` (billing provider); the rejected claim gets a concrete **fix + resubmit** action; the reconciliation recount (accepted + rejected = submitted) is the guard against silently lost claims.

---

## Message structure

```
999:   ISA/GS/ST … AK1 (group echo) → AK2 (per original ST) → IK3/IK4 (errors)
       → IK5 (transaction A/R/E) … AK9 (group totals) SE/GE/IEA
277CA: ISA/GS/ST … BHT → HL chain (payer → receiver → provider → patient)
       → per claim: TRN (trace) + STC (category:status:entity) + REF (payer claim no.)
```

---

## Code tables

### 999 transaction status (IK5/AK9)

| Code | Meaning |
|---|---|
| `A` | Accepted |
| `E` | Accepted with errors noted |
| `R` | Rejected — nothing in this transaction reached the payer |

### 277CA claim-status categories (selection)

| Code | Meaning |
|---|---|
| `A1` | Acknowledged — received |
| `A2` | Accepted for adjudication |
| `A3` | Rejected — returned before adjudication |
| `A4` | Not found |
| `A6` | Rejected — missing information |
| `A7` | Rejected — invalid information |

### Common entity codes in STC

| Code | Entity |
|---|---|
| `85` | Billing provider |
| `IL` | Insured / subscriber |
| `QC` | Patient |
| `PR` | Payer |

---

## Calculation rules

- **Reconciliation**: accepted + rejected (+ pended) from the 277CA must equal the claims submitted in the matched 837; every unmatched CLM01 is `unacknowledged` and escalates.
- A 999 `R` means **every claim** in that transaction is unsent — the whole batch enters the worklist regardless of 277CA absence.
- Amounts in STC are informational; recompute batch totals from per-claim amounts when comparing with the 837.
- Worklist deadline = payer timely-filing limit measured from date of service, not from the rejection.

---

## Validation checklist

- [ ] Delimiters read from ISA; segment counts (SE) verified before trusting content
- [ ] 999 status parsed first; a transaction-level R fails the whole batch
- [ ] Every submitted claim resolved to accepted / rejected / unacknowledged — none silently missing
- [ ] Category/status/entity codes decoded with raw codes preserved
- [ ] Rejected claims carry a concrete fix and a timely-filing-aware resubmit deadline
- [ ] Reconciliation counts recomputed and tied to the 837 submission

*Last updated: 2026-09-27 — claim-status category/status code lists are maintained externally (X12/WPC) and revised; verify current lists and your payer's companion guide before triaging.*
