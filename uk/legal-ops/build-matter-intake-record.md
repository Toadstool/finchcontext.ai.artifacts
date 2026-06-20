# Build a Matter Intake & Conflicts-Triage Record

## Skill: Convert an intake request into a structured matter record

**Region:** United Kingdom (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter intake / triage)
**Does:** Takes a new-matter intake request and produces a structured **matter record** — matter metadata, requested scope, risk and value flags, **conflicts-check inputs** (parties and related entities), and routing/approval — to standardise legal intake and triage.
**Standard:** Legal Data Intelligence model (Business of Law — matter management) · SRA Code of Conduct (conflicts of interest) · legal-operations intake practice

> Standardised intake routes work to the right team, captures the data a **conflicts check** needs (SRA conflict-of-interest rules for firms; internal conflicts for in-house), and triages by risk/value. The AI structures the record and assembles the conflicts-check party list; it does **not** clear conflicts — that is run against the conflicts system and confirmed by the responsible lawyer.

---

## When this applies

- A business unit requesting legal support, or a new client/matter being opened.
- Producing the intake record, the conflicts party list, and the routing decision.

---

## Input data required

| Group | Fields |
|---|---|
| Requester | name, business unit, date |
| Matter | type, description, desired outcome, urgency |
| Parties | our entity, counterparties, related entities/adverse parties (for conflicts) |
| Risk/value | estimated value, risk level, regulatory exposure |
| Routing | suggested practice group / owner; approval needed |

If a counterparty or related entity is unknown, **ask** — conflicts checks depend on a complete party list.

---

## Conversion procedure

1. **Read the source** — the intake request (form/pasted).
2. **Structure** the matter metadata and requested scope.
3. **Assemble the conflicts party list** — all entities to be checked.
4. **Triage** — risk/value flags and urgency.
5. **Route** — suggested practice group and approval.
6. **Emit the record** and **validate** completeness.

---

## Source → record field map

| From the source | → Field |
|---|---|
| Requester / BU | `requester{}` |
| Matter type/description | `matter{}` |
| Parties for conflicts | `conflictsCheck.parties[]` |
| Risk / value | `triage{}` |
| Routing / approval | `routing{}` |

---

## Calculation rules

- The **conflicts party list** includes our entity, all counterparties, and known related/adverse entities.
- Triage assigns a **risk level** and **value band**; high-risk/high-value matters flag for approval.
- The record is `conflicts: pending` until the check is run; intake does not clear conflicts.

---

## Worked example (end-to-end)

### Input — intake request

```
Requester: Sales Ops (D. Marsh), 2026-02-20. Need: review and negotiate a reseller agreement with
Beacon Services Ltd (and its parent Beacon Holdings plc) for the UK & EMEA region. Est. value £950k/yr.
Urgency: 2 weeks. Known adverse: none. Suggested: Commercial Contracts team.
```

### Output — matter intake record (JSON)

```json
{
  "requester": { "name": "D. Marsh", "businessUnit": "Sales Operations", "date": "2026-02-20" },
  "matter": {
    "type": "commercial-contract",
    "description": "Review and negotiate a UK & EMEA reseller agreement",
    "desiredOutcome": "Signed reseller agreement",
    "urgency": "2 weeks"
  },
  "conflictsCheck": {
    "parties": ["Our Company Ltd", "Beacon Services Ltd", "Beacon Holdings plc (parent)"],
    "status": "pending"
  },
  "triage": { "estimatedAnnualValue": 950000, "currency": "GBP", "valueBand": "high", "riskLevel": "medium", "regulatoryExposure": false },
  "routing": { "suggestedGroup": "Commercial Contracts", "approvalRequired": true }
}
```

Checks shown: the conflicts party list includes our entity, the counterparty **and its parent** (related entity); `conflictsCheck.status` is `pending` (intake does not clear conflicts); the £950k value lands in the `high` band and flags `approvalRequired`; routing suggests the Commercial Contracts team.

---

## Validation checklist

- [ ] Requester, matter type/description and desired outcome captured
- [ ] **Conflicts party list** includes our entity, counterparties and related/adverse entities
- [ ] `conflicts: pending` — intake does **not** clear conflicts
- [ ] Risk level and value band assigned; high-risk/high-value flagged for approval
- [ ] Routing suggested; output is valid JSON
- [ ] Missing parties flagged (conflicts depend on a complete list)

---

*Last updated: 2026-06-20 — intake and conflicts processes are organisation-specific (and, for firms, governed by the SRA conflict-of-interest rules); confirm the conflicts-check is run in the firm's system and cleared by the responsible lawyer, and align routing/approval thresholds to the legal-operations model before opening the matter.*
