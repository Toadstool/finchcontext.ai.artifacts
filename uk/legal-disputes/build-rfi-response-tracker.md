# Build a Regulatory RFI / Request Response Tracker

## Skill: Convert a regulator's information requests into a response tracker

**Region:** United Kingdom (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (regulatory request tracking)
**Does:** Takes a UK regulator's request for information (e.g. an FCA s.165 request, a CMA s.26 notice, an ICO information notice, or an SFO s.2 notice) and produces a structured **response tracker** — each request item with an owner, due date, status, responsive documents, objections, and a production reference — used to manage a defensible, on-time response.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Implement*) · EDRM (Production) · FCA/CMA/ICO/SFO compulsory-information powers

> Regulatory responses are **item-by-item and deadline-driven**. The tracker is the system of record showing, for every numbered request, who owns it, what was searched, what is being produced or withheld, and on what basis (including legal professional privilege). The AI organises and tracks; it does **not** decide responsiveness or waive objections. Confirm objections and privilege calls with counsel.

---

## When this applies

- Responding to an FCA, CMA, ICO, SFO, PRA or other UK regulator's information request or notice.
- The *Implement* phase: managing responses, objections, and rolling productions to deadline.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | regulator, matter id, overall deadline |
| Request items | number, text, type (document/data/narrative) |
| Ownership | responsible owner, reviewer |
| Status | not-started / in-progress / produced / withheld |
| Response | responsive document set / reference; objection or privilege basis |
| Dates | item due date, produced date |

If a request item lacks an owner or due date, **ask** — every item needs accountability and a deadline.

---

## Conversion procedure

1. **Read the source** — the request list and assignments (CSV/JSON/pasted).
2. **Normalise** — one row per numbered item; dates `YYYY-MM-DD`.
3. **Assign** — owner, reviewer, status per item.
4. **Record the response** — document reference or objection/privilege basis.
5. **Emit the CSV tracker** and **validate** coverage and dates.

---

## Source → tracker column map

| From the source | → Column |
|---|---|
| Request number | `ITEM` |
| Request text | `REQUEST` |
| Type | `TYPE` |
| Owner | `OWNER` |
| Status | `STATUS` |
| Due date | `DUE_DATE` |
| Reference / objection | `PRODUCTION_REF` / `OBJECTION` |

---

## Calculation rules

- **One row per numbered request item**; the header column count is fixed and every row matches it.
- Dates `YYYY-MM-DD`; a `withheld` status requires a non-empty `OBJECTION` (e.g. legal professional privilege).
- Fields containing commas are quoted.

---

## Worked example (end-to-end)

### Input — RFI items

```
Regulator: FCA (s.165). Matter FCA-2026-44. Deadline 2026-05-30.
1) All pricing policies 2023-2025 (documents) — owner J.Okafor — produced ATL000001-000540
2) Org charts, sales leadership (documents) — owner L.Sims — in progress, due 2026-05-10
3) Customer complaint logs (data) — owner P.Rao — withheld, objection: legal professional privilege
```

### Output — response tracker (CSV)

```csv
ITEM,REQUEST,TYPE,OWNER,STATUS,DUE_DATE,PRODUCTION_REF,OBJECTION
1,"Pricing policies, 2023-2025",documents,J.Okafor,produced,2026-04-30,ATL000001-ATL000540,
2,"Org charts, sales leadership",documents,L.Sims,in-progress,2026-05-10,,
3,Customer complaint logs,data,P.Rao,withheld,2026-05-15,,"Legal professional privilege"
```

Checks shown: one row per numbered item; the `produced` item carries a reference range; the `withheld` item carries a privilege objection; fields with commas (e.g. `"Pricing policies, 2023-2025"`) are quoted; every row has the same 8 columns.

---

## Validation checklist

- [ ] **One row per numbered request item**; every row matches the header column count
- [ ] Owner and due date present for every item
- [ ] Dates `YYYY-MM-DD`; `withheld` rows carry an `OBJECTION` (e.g. privilege)
- [ ] Produced rows carry a production reference
- [ ] Comma-bearing fields quoted; valid CSV
- [ ] Item due dates roll up to the overall deadline

---

*Last updated: 2026-06-20 — request scope, compulsory-powers and privilege standards are regulator- and matter-specific; confirm objections, privilege calls and deadlines with counsel, and align tracking to the Legal Data Intelligence model (Implement) before responding.*
