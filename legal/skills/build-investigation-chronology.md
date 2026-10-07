# Build an Investigation Chronology / Timeline

## Skill: Convert reviewed facts and documents into a sourced investigation chronology

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (chronology / timeline)
**Does:** Takes reviewed facts and document references and produces a structured, **sourced chronology** — each entry dated, with the event, actors, a citation to the source/Bates number, an issue tag, and a hot-doc flag — used to build the narrative and drive case strategy.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Investigate*) · EDRM (Review/Analysis)

> A chronology is only useful if every fact is **traceable to a source**. The AI records what the documents/notes say and **cites each entry**; it must not assert facts without a source reference or infer events that the inputs do not support. Conflicting accounts are recorded as separate entries, flagged.

---

## When this applies

- The *Investigate* phase of a dispute or investigation, as documents and interviews are reviewed.
- Building the factual narrative, identifying gaps, and preparing for interviews/depositions.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name or number |
| Event | date (and time if known), description |
| Actors | people/entities involved |
| Source | document id / Bates / interview reference |
| Issue | the issue/element the fact bears on |
| Assessment | hot/key flag; conflict flag; confidence/notes |

If a fact has no source, **ask** or mark it `source: unverified` — never present an unsourced fact as established.

---

## Conversion procedure

1. **Read the source** — reviewed facts, document summaries, interview notes (CSV/JSON/pasted).
2. **Normalise dates** — `YYYY-MM-DD` (with time where known); sort ascending.
3. **Attach a citation** to every entry (Bates/doc id/interview ref).
4. **Tag** each entry by issue and flag hot/key and conflicting items.
5. **Emit the chronology** and **validate** that every entry is sourced and ordered.

---

## Source → chronology field map

| From the source | → Entry field |
|---|---|
| Matter name/number | `matter` (top level, once per chronology) |
| Event date | `date` |
| Description | `event` |
| People involved | `actors[]` |
| Bates/doc/interview | `source` |
| Issue/element | `issueTag` |
| Key/conflict flag | `hot` / `conflict` |

---

## Calculation rules

- Entries **sorted ascending** by date; ties broken by time then source id.
- Every entry has a non-empty `source` (or is explicitly `unverified`).
- Conflicting accounts of the same event are kept as **separate** entries with `conflict: true`.

---

## Worked example (end-to-end)

### Input — reviewed facts

```
Matter: Project Atlas
2025-03-14  email ACME000412: A.Chen to R.Patel proposing an off-policy discount  (issue: approval)  HOT
2025-03-15  CRM note OPP-8891: discount applied to Q1 deal by R.Patel  (issue: revenue)
2025-03-18  interview INT-03: Patel says he "did not approve" the discount  (issue: approval)  CONFLICT
```

### Output — chronology (JSON)

```json
{
  "matter": "Project Atlas",
  "entries": [
    {
      "date": "2025-03-14",
      "event": "A.Chen emails R.Patel proposing an off-policy discount",
      "actors": ["A.Chen", "R.Patel"],
      "source": "ACME000412",
      "issueTag": "approval",
      "hot": true,
      "conflict": false
    },
    {
      "date": "2025-03-15",
      "event": "Discount applied to the Q1 deal",
      "actors": ["R.Patel"],
      "source": "CRM OPP-8891",
      "issueTag": "revenue",
      "hot": false,
      "conflict": false
    },
    {
      "date": "2025-03-18",
      "event": "R.Patel states in interview that he did not approve the discount",
      "actors": ["R.Patel"],
      "source": "INT-03",
      "issueTag": "approval",
      "hot": false,
      "conflict": true
    }
  ]
}
```

Checks shown: entries sorted ascending; every entry carries a `source` (Bates `ACME000412`, `CRM OPP-8891`, interview `INT-03`); the interview denial that contradicts the email/CRM trail is flagged `conflict: true` on the `approval` issue.

---

## Validation checklist

- [ ] **Every entry is sourced** (Bates/doc id/interview ref) or explicitly `unverified`
- [ ] Dates `YYYY-MM-DD`; entries sorted ascending
- [ ] Actors and issue tag present per entry
- [ ] Hot/key facts flagged; **conflicting accounts kept separate** and flagged
- [ ] No event asserted beyond what the inputs support
- [ ] Output is valid JSON

---

*Last updated: 2026-06-20 — a chronology must remain tied to its evidentiary sources; confirm Bates/document references and resolve conflicts with counsel, and align the workflow to the Legal Data Intelligence model (Investigate) before relying on it for strategy.*
