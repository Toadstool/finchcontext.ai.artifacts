# Build a Matter Status / Reporting Dataset

## Skill: Convert matter records into a status reporting dataset

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter reporting)
**Does:** Takes a portfolio of matter records and produces a structured **status reporting dataset** — per matter: status, phase, budget vs actual, key upcoming dates, and risk — that feeds a legal-operations dashboard or management report.
**Standard:** Legal Data Intelligence model (Business of Law — matter management / analytics) · legal-operations reporting practice

> Management reporting needs a clean, consistent dataset across matters. The AI normalises the records into a reporting table and computes budget variance; it does **not** invent status or dates. Figures tie back to the matter and budget data supplied.

---

## When this applies

- Periodic matter-portfolio reporting for the GC/management or a practice group.
- Producing the dataset behind a legal-ops dashboard.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | id, name, type, owner, status, phase |
| Financials | budget, actual-to-date |
| Dates | next key date / milestone |
| Risk | risk level; flags |

If a matter lacks a status or owner, **ask** — a report row needs accountability and state.

---

## Conversion procedure

1. **Read the source** — matter records (CSV/JSON/pasted).
2. **Normalise** — one row per matter; consistent status/phase vocab.
3. **Compute** budget variance = actual − budget.
4. **Surface** the next key date and risk.
5. **Emit the CSV dataset** and **validate** consistency.

---

## Source → dataset column map

| From the source | → Column |
|---|---|
| Matter id / name | `MATTER` / `NAME` |
| Owner | `OWNER` |
| Status / phase | `STATUS` / `PHASE` |
| Budget / actual | `BUDGET` / `ACTUAL` |
| Variance | `VARIANCE` |
| Next key date | `NEXT_DATE` |
| Risk | `RISK` |

---

## Calculation rules

- **One row per matter**; the header column count is fixed and every row matches it.
- **Variance** = actual − budget; dates `YYYY-MM-DD`.
- Status/phase use a consistent controlled vocabulary; fields with commas are quoted.

---

## Worked example (end-to-end)

### Input — matter records

```
M-44 "EMEA pricing dispute" — owner J.Okafor — status active, phase Discovery — budget 255,000 actual 112,000 — next 2026-04-15 (doc production) — risk high
M-61 "Beacon reseller agreement" — owner L.Sims — status active, phase Negotiation — budget 40,000 actual 18,500 — next 2026-03-10 (markup due) — risk medium
M-50 "Vendor IP claim" — owner P.Rao — status on-hold, phase Assessment — budget 60,000 actual 5,000 — next 2026-03-20 (decision) — risk medium
```

### Output — matter status dataset (CSV)

```csv
MATTER,NAME,OWNER,STATUS,PHASE,BUDGET,ACTUAL,VARIANCE,NEXT_DATE,RISK
M-44,"EMEA pricing dispute",J.Okafor,active,Discovery,255000,112000,-143000,2026-04-15,high
M-61,"Beacon reseller agreement",L.Sims,active,Negotiation,40000,18500,-21500,2026-03-10,medium
M-50,"Vendor IP claim",P.Rao,on-hold,Assessment,60000,5000,-55000,2026-03-20,medium
```

Checks shown: one row per matter; variance = actual − budget (e.g. 112,000 − 255,000 = −143,000, i.e. under budget to date); consistent status/phase vocabulary; comma-bearing names quoted; dates `YYYY-MM-DD`; every row has the same 10 columns.

---

## Validation checklist

- [ ] **One row per matter**; every row matches the header column count
- [ ] Status/phase from a consistent vocabulary; owner present
- [ ] **Variance = actual − budget**; dates `YYYY-MM-DD`
- [ ] Next key date and risk captured
- [ ] Comma-bearing fields quoted; valid CSV
- [ ] No status/date invented; figures tie to the matter/budget data

---

*Last updated: 2026-06-20 — reporting fields and status vocabularies are organisation-specific; confirm the matter data, status definitions and budget figures with legal operations before publishing the report.*
