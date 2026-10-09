# Build a US State-Privacy Consumer-Rights Request Log

## Skill: Convert consumer privacy requests into a multi-state rights-request log

**Region:** United States
**Category:** Data Protection — US state-privacy consumer rights (CCPA/CPRA and peers)
**Does:** Takes incoming consumer privacy requests and produces a structured **consumer-rights request log** for US state privacy laws — request type (access / delete / correct / opt-out / appeal), identity verification, the governing statute and **statutory deadline**, exemptions applied, and the response — used to manage compliant, on-time responses across states.
**Standard:** California CCPA/CPRA · Virginia VCDPA · Colorado CPA · Connecticut CTDPA · Texas TDPSA (and peers) · *Legal Data Intelligence model (Data Protection Compliance)*

> US state privacy laws grant consumers rights (access, deletion, correction, opt-out of sale/sharing/targeted advertising, and — in several states — appeal), each with its **own deadline** (commonly **45 days**, extendable) and verification rules. The AI tracks requests and computes deadlines from the governing statute; it does **not** decide exemptions — those are confirmed by counsel.

---

## When this applies

- A business handling consumer rights requests under one or more US state privacy laws.
- Logging request type, the applicable statute/deadline, verification, exemptions, and response.

---

## Input data required

| Group | Fields |
|---|---|
| Request | requester (or pseudonymous id), state, received date, request type |
| Verification | identity verified (Y/N), method |
| Statute | governing law; statutory response window |
| Handling | systems searched; exemption applied; opt-out propagation |
| Response | outcome, response date, appeal (if any) |

If the consumer's state or request type is unclear, **ask** — the deadline and rights depend on the governing statute.

---

## Conversion procedure

1. **Read the source** — request intake data (CSV/JSON/pasted).
2. **Classify** — request type and governing statute (by the consumer's state).
3. **Compute the deadline** — received date + the statute's window (e.g. 45 days).
4. **Track verification, exemptions, and response.**
5. **Emit the CSV log** and **validate** deadlines and coverage.

---

## Source → log column map

| From the source | → Column |
|---|---|
| Requester / id | `REQUESTER` |
| State | `STATE` |
| Request type | `TYPE` |
| Governing law | `STATUTE` |
| Received date | `RECEIVED` |
| Deadline | `DUE_DATE` |
| Verified | `VERIFIED` |
| Exemption / outcome | `EXEMPTION` / `OUTCOME` |

---

## Calculation rules

- **Due date** = received date + the governing statute's window (commonly **45 days**; extensions recorded separately).
- **Exception — CCPA/CPRA opt-out of sale/sharing:** comply as soon as feasibly possible and **no later than 15 business days** from receipt (11 CCR § 7026(f)), not 45 days. Count Monday–Friday and exclude public holidays; confirm the business-day convention with counsel.
- Substantive fulfilment proceeds only when **identity is verified** (opt-outs generally need no verification).
- Fields containing commas are quoted; one row per request.

---

## Worked example (end-to-end)

### Input — incoming requests

```
1) Consumer in CA, "delete my data", received 2026-02-10, verified — fulfilled, no exemption
2) Consumer in VA, "access", received 2026-02-12, not yet verified
3) Consumer in CA, "opt-out of sale/sharing", received 2026-02-13 — actioned, no verification needed
```

### Output — consumer-rights request log (CSV)

```csv
REQUESTER,STATE,TYPE,STATUTE,RECEIVED,DUE_DATE,VERIFIED,EXEMPTION,OUTCOME
CA-REQ-1001,CA,delete,CCPA/CPRA,2026-02-10,2026-03-27,yes,,Fulfilled
VA-REQ-1002,VA,access,VCDPA,2026-02-12,2026-03-29,no,,Pending verification
CA-REQ-1003,CA,opt-out,CCPA/CPRA,2026-02-13,2026-03-09,n/a,,"Opt-out of sale/sharing actioned, no verification needed"
```

Checks shown: the delete and access due dates are received + 45 days (e.g. `2026-02-10` → `2026-03-27`); the CCPA/CPRA opt-out is due in 15 business days (`2026-02-13` → `2026-03-09`, skipping weekends and the `2026-02-16` public holiday); the access request is `Pending verification` (substantive fulfilment gated on identity); the opt-out needs no verification (`n/a`); the comma-bearing outcome is quoted; every row has the same 9 columns.

---

## Validation checklist

- [ ] **One row per request**; every row matches the header column count
- [ ] Governing **statute** set by the consumer's state; request type captured
- [ ] **Due date** = received + the statutory window (CCPA/CPRA opt-out of sale/sharing: 15 business days); extensions recorded separately
- [ ] Substantive fulfilment gated on **identity verification** (opt-outs excepted)
- [ ] Exemptions/outcomes recorded; comma-bearing fields quoted; valid CSV
- [ ] Exemption calls confirmed with counsel

---

*Last updated: 2026-09-27 — US state privacy laws, their deadlines, verification rules and exemptions differ by state and are expanding; confirm the governing statute, response window and exemptions for each consumer's state with counsel before responding.*
