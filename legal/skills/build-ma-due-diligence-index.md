# Build an M&A Due Diligence Index & Red-Flag List

## Skill: Convert a data room into a due-diligence index and issues list

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / M&A (due diligence)
**Does:** Takes a transaction data room and produces a structured **due-diligence index** (documents organised by workstream) and a **red-flag issues list** — surfacing findings that bear on value, risk, or deal terms — for an M&A buy-side or sell-side review.
**Standard:** Legal Data Intelligence model (Corporate — M&A / due diligence) · common M&A diligence checklists

> Diligence is organised by **workstream** (corporate, commercial, IP, employment, data/privacy, litigation, regulatory, real estate, tax) and produces both an index and an **issues/red-flag** list feeding the disclosure schedules and the SPA. The AI organises documents and flags issues the inputs reveal; it does **not** opine on deal value or legal conclusions — findings are confirmed by counsel.

---

## When this applies

- Buy-side or sell-side M&A diligence, or a vendor due-diligence (VDD) exercise.
- Producing the index, the issues list, and the follow-up request list.

---

## Input data required

| Group | Fields |
|---|---|
| Transaction | target, deal type, scope of review |
| Documents | per item: data-room ref, title, workstream |
| Findings | issue, severity, affected workstream, impact (value/terms/condition) |
| Follow-ups | outstanding requests / missing documents |

If a document's workstream or an issue's severity is unclear, **ask** — do not guess materiality.

---

## Conversion procedure

1. **Read the source** — data-room index and review notes (CSV/JSON/pasted).
2. **Classify** each document by workstream.
3. **Surface issues** — red flags by severity and impact (price, terms, condition to closing).
4. **List follow-ups** — missing or requested documents.
5. **Emit the index (CSV)** and the issues list, and **validate** coverage.

---

## Source → index column map

| From the source | → Column |
|---|---|
| Data-room reference | `DOC_REF` |
| Title | `TITLE` |
| Workstream | `WORKSTREAM` |
| Issue / red flag | `ISSUE` |
| Severity | `SEVERITY` |
| Impact | `IMPACT` |
| Follow-up | `FOLLOW_UP` |

---

## Calculation rules

- **One row per data-room document**; the header column count is fixed and every row matches it.
- Each row carries a **workstream**; rows with an `ISSUE` carry a `SEVERITY` (high/medium/low) and an `IMPACT`.
- Fields containing commas are quoted; missing documents are listed as follow-ups.

---

## Worked example (end-to-end)

### Input — data room

```
Target: Beacon LLC. Buy-side diligence.
 DR-1.2 Cap table (corporate) — clean
 DR-3.4 Top-10 customer contracts (commercial) — DR-3.4a has change-of-control termination → red flag (high; affects deal certainty / value)
 DR-5.1 IP assignment agreements (IP) — 2 founders' assignments missing → red flag (medium; IP ownership) + follow-up
 DR-7.3 Data processing agreements (data/privacy) — no SCCs for US transfer → red flag (medium; compliance risk / condition)
```

### Output — due-diligence index (CSV)

```csv
DOC_REF,TITLE,WORKSTREAM,ISSUE,SEVERITY,IMPACT,FOLLOW_UP
DR-1.2,Cap table,Corporate,,,,
DR-3.4,"Top-10 customer contracts",Commercial,"Change-of-control termination in a top customer contract (DR-3.4a)",high,"Deal certainty / value",
DR-5.1,IP assignment agreements,IP,"Two founders' IP assignments missing",medium,"IP ownership","Request executed founder assignments"
DR-7.3,Data processing agreements,Data/Privacy,"No SCCs for US transfer",medium,"Compliance risk / condition",
```

Checks shown: one row per data-room document, each tagged to a workstream; the change-of-control finding is `high` severity affecting deal certainty; the missing IP assignments generate a follow-up; comma-bearing fields are quoted; every row has the same 7 columns.

---

## Validation checklist

- [ ] **One row per data-room document**; every row matches the header column count
- [ ] Each document tagged to a **workstream**
- [ ] Issue rows carry a **severity** and an **impact** (value/terms/condition)
- [ ] Missing documents captured as **follow-ups**
- [ ] Comma-bearing fields quoted; valid CSV
- [ ] Materiality/findings confirmed with counsel; nothing concluded as legal advice

---

*Last updated: 2026-06-20 — diligence scope, workstreams and materiality are deal-specific; confirm the review scope, severity calls and follow-ups with deal counsel, and align findings to the disclosure schedules and SPA before relying on the index.*
