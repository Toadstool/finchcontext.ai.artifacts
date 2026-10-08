# Build an HSR Second Request Compliance Tracker

## Skill: Convert an HSR Second Request into a compliance plan and tracker

**Region:** United States
**Category:** Legal — Disputes & Investigations (HSR Second Request)
**Does:** Takes the specifications of a **Second Request** (a request for additional information under the Hart-Scott-Rodino Act in a merger review) and produces a structured **compliance plan/tracker** — specifications mapped to custodians, data sources and search terms, the privilege workflow, rolling productions, and a **substantial-compliance certification** checklist.
**Standard:** Hart-Scott-Rodino Antitrust Improvements Act · FTC/DOJ Second Request model & Model Second Request · *Legal Data Intelligence model (Disputes & Investigations — Investigate/Implement)*

> A **Second Request** is a large, deadline-driven government demand: the merging parties must search broad custodian/data sets, produce documents and data, and **certify substantial compliance** (which starts the clock to closing). The AI organises the compliance project from the specifications and inputs; it does **not** decide responsiveness or privilege. Specifications, custodians and deadlines must come from the user.

---

## When this applies

- A merger under HSR review where the agency has issued a Second Request.
- Project-managing the response: specification tracking, search/negotiation, productions, and certification.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | transaction, agency (FTC/DOJ), issue date, statutory deadline |
| Specifications | each numbered spec: text, type (documents/data/interrogatory) |
| Custodians | custodian list; agreed limits/negotiated modifications |
| Data sources | systems/repositories per spec |
| Search | agreed search terms / TAR approach |
| Privilege | privilege review workflow and log approach |
| Productions | volume schedule; rolling production plan |

If a spec, custodian set, or deadline is missing, **ask** — do not assume the scope of a government specification.

---

## Conversion procedure

1. **Read the source** — the Second Request specifications and project inputs (CSV/JSON/pasted).
2. **Map each specification** to custodians, data sources, and a responsiveness/search approach.
3. **Plan privilege** — the review workflow and log.
4. **Schedule productions** — rolling volumes toward substantial compliance.
5. **Build the certification checklist** — what must be true before certifying substantial compliance.
6. **Emit the tracker** and **validate** that every spec is covered.

---

## Source → tracker field map

| From the source | → Field |
|---|---|
| Transaction, agency, issue date, substantial-compliance target | `matter.transaction`, `.agency`, `.issued`, `.substantialComplianceTarget` |
| Spec number/text | `specifications[].id` / `.text` |
| Spec type | `.type` |
| Custodians per spec | `.custodians[]` |
| Data sources per spec | `.sources[]` |
| Search terms / TAR | `.searchApproach` |
| Status | `.status` |
| Privilege workflow; whether the log is served | `privilege.workflow`, `privilege.logServed` |
| Production volumes, dates, status | `productions[].volume` / `.date` / `.status` |
| Certification items | `certificationChecklist[]` |

---

## Calculation rules

- **Every numbered specification** appears in the tracker with a coverage plan; unmapped specs are flagged.
- The **substantial-compliance certification** is gated on all specifications being addressed, productions complete, the privilege log served, and custodian certifications obtained.
- Deadlines are tracked against the statutory clock; rolling production dates roll up to the certification target.

---

## Worked example (end-to-end)

### Input — Second Request specs

```
Transaction: Atlas/Beacon. Agency: FTC. Issued 2026-02-02. Target substantial compliance: 2026-06-01.
Spec 4 (documents): pricing & discount strategy docs, custodians A.Chen/R.Patel/M.Diaz, source email+CLM, terms {discount, side letter, pricing}, TAR for ranking; status in progress
Spec 11 (data): transaction-level sales data 2023-2025, source ERP, structured extract by date range; status not started
Privilege: two-pass review + privilege log (not yet served)
Rolling productions planned: rolling-1 on 2026-04-15, rolling-2 on 2026-05-15
```

### Output — compliance tracker (JSON)

```json
{
  "matter": { "transaction": "Atlas/Beacon", "agency": "FTC", "issued": "2026-02-02", "substantialComplianceTarget": "2026-06-01" },
  "specifications": [
    {
      "id": "4",
      "type": "documents",
      "text": "Pricing and discount strategy documents",
      "custodians": ["A.Chen", "R.Patel", "M.Diaz"],
      "sources": ["email", "CLM"],
      "searchApproach": "terms: discount, side letter, pricing; TAR for ranking",
      "status": "in-progress"
    },
    {
      "id": "11",
      "type": "data",
      "text": "Transaction-level sales data 2023-2025",
      "custodians": [],
      "sources": ["ERP"],
      "searchApproach": "structured extract by date range",
      "status": "not-started"
    }
  ],
  "privilege": { "workflow": "two-pass review + privilege log", "logServed": false },
  "productions": [
    { "volume": "rolling-1", "date": "2026-04-15", "status": "planned" },
    { "volume": "rolling-2", "date": "2026-05-15", "status": "planned" }
  ],
  "certificationChecklist": [
    { "item": "All specifications addressed", "done": false },
    { "item": "All productions complete", "done": false },
    { "item": "Privilege log served", "done": false },
    { "item": "Custodian certifications obtained", "done": false }
  ]
}
```

Checks shown: each numbered specification (4, 11) is mapped to custodians/sources/search; the certification checklist gates substantial compliance on all specs addressed, productions complete, the privilege log served and custodian certifications obtained; rolling productions schedule toward the 2026-06-01 target.

---

## Validation checklist

- [ ] **Every numbered specification** present with a coverage plan; unmapped specs flagged
- [ ] Custodians, data sources and search approach mapped per spec
- [ ] Privilege workflow and log plan defined
- [ ] Rolling productions scheduled toward the **substantial-compliance** target
- [ ] Certification checklist gates compliance on specs/productions/log/custodian certs
- [ ] Output is valid JSON; deadlines tracked against the statutory clock

---

*Last updated: 2026-06-20 — Second Request scope, model specifications and certification standards are agency- and matter-specific; confirm the specifications, negotiated modifications and deadlines with antitrust counsel, and align the project to the Legal Data Intelligence model before certifying.*
