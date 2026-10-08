# Build a Subpoena / Third-Party Request Response Index

## Skill: Convert a subpoena's document categories into a response index

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (subpoena / third-party request)
**Does:** Takes the document categories (riders/schedules) of a **subpoena duces tecum** or third-party document request and produces a structured **response index** — each category with the scope or objection, the search performed, the responsive set, items withheld on privilege, and a production reference.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Implement*) · Fed. R. Civ. P. 45 (subpoenas) · EDRM (Production)

> A third-party subpoena response is built **category by category**: for each requested category the responding party states what it will produce, what it objects to (and why), what it searched, and what it withholds as privileged. The AI organises the index and tracks production; it does **not** decide objections or privilege. Confirm objections and the privilege basis with counsel.

---

## When this applies

- Responding to a Rule 45 subpoena duces tecum or other third-party document request.
- The *Implement* phase: category responses, objections, searches, and production tracking.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | issuing case/agency, requesting party, response due date |
| Categories | each numbered category text |
| Response | will-produce / object / partial; objection basis |
| Search | sources/custodians searched; search terms |
| Output | responsive count / Bates range; privilege-withheld count |

If a category's objection or search scope is unclear, **ask** — do not assert an objection or a search the user has not confirmed.

---

## Conversion procedure

1. **Read the source** — subpoena rider categories and response inputs (CSV/JSON/pasted).
2. **Normalise** — one row per numbered category; dates `YYYY-MM-DD`.
3. **State the response** — produce/object/partial with basis.
4. **Record search & output** — sources searched, responsive set, privilege withholds.
5. **Emit the CSV index** and **validate** category coverage.

---

## Source → index column map

| From the source | → Column |
|---|---|
| Category number | `CATEGORY` |
| Category text | `REQUEST` |
| Response posture (will-produce / object / partial) | `RESPONSE` = `produce` / `object` / `partial` |
| Objection basis | `OBJECTION` |
| Sources searched | `SEARCH` |
| Bates range | `PRODUCTION_REF` |
| Privilege withholds | `WITHHELD_PRIV` |

---

## Calculation rules

- **One row per numbered category**; the header column count is fixed and every row matches it.
- An `object` or `partial` response requires a non-empty `OBJECTION`.
- Dates `YYYY-MM-DD`; fields containing commas are quoted; privilege-withheld counts feed the privilege log.

---

## Worked example (end-to-end)

### Input — subpoena rider

```
Case Beacon v. Atlas. Requesting party: Beacon. Response due 2026-05-20.
1) Communications re: the supply agreement, 2024-2025 — will produce; searched email of 3 custodians; ACME010001-010220; 4 withheld (privilege)
2) Internal financial projections — object: trade secret / not relevant; 0 withheld (privilege)
3) Board minutes referencing Beacon — partial; object to non-referencing portions; searched board minute book; ACME010221-010230; 0 withheld (privilege)
```

### Output — response index (CSV)

```csv
CATEGORY,REQUEST,RESPONSE,OBJECTION,SEARCH,PRODUCTION_REF,WITHHELD_PRIV
1,"Communications re: the supply agreement, 2024-2025",produce,,"Email, 3 custodians",ACME010001-ACME010220,4
2,Internal financial projections,object,"Trade secret; not relevant",,,0
3,Board minutes referencing Beacon,partial,"Object to non-referencing portions","Board minute book",ACME010221-ACME010230,0
```

Checks shown: one row per numbered category; `object`/`partial` rows carry an `OBJECTION`; the producing row records the search, Bates range and 4 privilege withholds (feeding the privilege log); comma-bearing fields are quoted; every row has the same 7 columns.

---

## Validation checklist

- [ ] **One row per numbered category**; every row matches the header column count
- [ ] `object`/`partial` rows carry an `OBJECTION`
- [ ] Search scope and responsive output recorded; produced rows carry a Bates range
- [ ] Privilege-withheld counts captured (feed the privilege log)
- [ ] Comma-bearing fields quoted; valid CSV; dates `YYYY-MM-DD`
- [ ] Category responses reconcile to the production set

---

*Last updated: 2026-06-20 — subpoena response standards and objections are jurisdiction- and matter-specific; confirm objections, privilege basis and search scope with counsel, and align to the Legal Data Intelligence model (Implement) before serving the response.*
