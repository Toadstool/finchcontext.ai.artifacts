# Build a Contract Obligation & Milestone Register

## Skill: Convert executed contracts into an obligations and milestones register

**Region:** United Kingdom (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / Contract Lifecycle (obligation management)
**Does:** Takes executed contracts and produces a structured **obligations register** — each obligation with its owner, trigger/date, deliverable, penalty or SLA, and status — for post-signature contract-lifecycle management and compliance tracking.
**Standard:** Legal Data Intelligence model (Corporate — CLM) · common obligation-management models

> Value leaks after signature when obligations, renewals and SLAs go untracked. The register extracts the **commitments** from the contract and assigns ownership and timing. The AI records obligations the contract states and **cites the clause**; it does not invent obligations or deadlines.

---

## When this applies

- Post-execution CLM: tracking deliverables, renewals, reporting duties, and SLAs.
- Compliance and audit readiness across a contract portfolio.

---

## Input data required

| Group | Fields |
|---|---|
| Contract | contract id, parties |
| Obligation | description, obligated party, clause reference |
| Timing | trigger event or due date; recurrence |
| Output | deliverable; penalty/SLA/remedy |
| Tracking | owner, status |

If an obligation lacks a date or trigger, **ask** or mark `trigger-based` — do not assume a deadline.

---

## Conversion procedure

1. **Read the source** — executed contracts / extracted clauses (CSV/JSON/pasted).
2. **Identify obligations** — affirmative duties, deliverables, renewals, reporting, SLAs.
3. **Assign** — owner, trigger/date, recurrence.
4. **Record remedy** — penalty/SLA where stated.
5. **Emit the CSV register** and **validate** that each obligation cites a clause.

---

## Source → register column map

| From the source | → Column |
|---|---|
| Contract id | `CONTRACT` |
| Obligation | `OBLIGATION` |
| Obligated party | `OWED_BY` |
| Clause | `CLAUSE` |
| Trigger / due date | `DUE` |
| Deliverable | `DELIVERABLE` |
| Penalty / SLA | `REMEDY` |
| Owner / status | `OWNER` / `STATUS` |

---

## Calculation rules

- **One row per obligation**; the header column count is fixed and every row matches it.
- Dates `YYYY-MM-DD`; recurring or trigger-based obligations note the recurrence/trigger.
- Each obligation cites a **clause**; fields with commas are quoted.

---

## Worked example (end-to-end)

### Input — executed contract obligations

```
MSA Atlas/Beacon (C-1180):
 - Supplier delivers a monthly service report by the 5th (cl. 7.2) — owner: Vendor Mgr
 - Customer pays invoices within 30 days (cl. 5) — owner: AP
 - Renewal notice 60 days before 2028-02-28 expiry (cl. 12.1) — owner: Contract Mgr
 - 99.5% uptime SLA; 5% credit per 0.5% miss (cl. 9) — owner: Service Mgr
```

### Output — obligation register (CSV)

```csv
CONTRACT,OBLIGATION,OWED_BY,CLAUSE,DUE,DELIVERABLE,REMEDY,OWNER,STATUS
C-1180,"Monthly service report",Beacon,cl. 7.2,"Monthly, by the 5th","Service report","Material breach if persistent",Vendor Mgr,active
C-1180,"Pay invoices within 30 days",Atlas,cl. 5,"30 days from invoice",Payment,"Statutory interest (late payment)",AP,active
C-1180,"Give renewal/non-renewal notice",Atlas,cl. 12.1,2027-12-30,"Written notice","Auto-renews if missed",Contract Mgr,upcoming
C-1180,"Maintain 99.5% uptime",Beacon,cl. 9,"Monthly","Uptime >= 99.5%","5% credit per 0.5% miss",Service Mgr,active
```

Checks shown: one row per obligation; each cites a clause (`cl. 7.2`, `cl. 5`, `cl. 12.1`, `cl. 9`); the renewal-notice due date `2027-12-30` is 60 days before the `2028-02-28` expiry; recurring duties note the recurrence; comma-bearing fields quoted; every row has the same 9 columns.

---

## Validation checklist

- [ ] **One row per obligation**; every row matches the header column count
- [ ] Each obligation cites a **clause** and an obligated party
- [ ] Trigger/due date present (or marked trigger-based/recurring); dates `YYYY-MM-DD`
- [ ] Deliverable and remedy/SLA captured where stated
- [ ] Owner and status assigned; comma-bearing fields quoted; valid CSV
- [ ] No obligation or deadline invented beyond the contract text

---

*Last updated: 2026-06-20 — obligation extraction depends on the executed contract text; confirm obligations, triggers and remedies against the signed agreements and with the contract owner before relying on the register for compliance.*
