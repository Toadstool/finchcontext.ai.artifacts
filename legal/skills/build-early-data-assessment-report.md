# Build an Early Data Assessment (EDA) Report

## Skill: Convert collection statistics into an Early Data Assessment report

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (Early Data Assessment)
**Does:** Takes the raw statistics from a data collection (volumes by custodian, source, date range, file type, plus de-duplication and keyword hit counts) and produces a structured **Early Data Assessment (EDA)** report — culling estimates, a projected review population, and a cost model — used to scope a matter before formal review begins.
**Standard:** EDRM (Identification → Preservation/Collection → Processing/Analysis) · Legal Data Intelligence model (Disputes & Investigations — *Initiate/Investigate*)

> **Early Data Assessment** is the systematic analysis of collected (or sampled) data at the earliest stage of a dispute or investigation to drive strategy and avoid over-collection and over-review. The AI does **not** make legal judgements about responsiveness — it organises the metrics and projects review burden/cost from the inputs given. Volumes, rates and unit costs must be supplied or confirmed by the user; the AI must not invent counts.

---

## When this applies

- The start of a litigation, regulatory request, or internal investigation, once initial collection/sampling statistics exist.
- Scoping decisions: which custodians/sources/date ranges to carry forward, what to cull, and the expected review cost.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, scope question, key date range |
| Custodians | per custodian: document/GB count, sources |
| Sources | source type (mailbox, file share, chat, mobile), volume |
| File types | type → count (email, edoc, media, system files) |
| Culling | de-dup %, NIST/system-file %, date-range %, keyword hit % |
| Cost model | review rate (docs/hr), hosting $/GB/mo, review $/doc or $/hr |

If a required count or rate is missing, **ask** — do not assume a de-dup rate or a unit cost.

---

## Conversion procedure

1. **Read the source** — collection statistics (CSV/JSON/pasted).
2. **Summarise** — totals by custodian, source, file type, and date range.
3. **Apply culling** — sequentially remove duplicates, system/NIST files, out-of-range, and (optionally) non-keyword-hit documents; show the funnel.
4. **Project review population** — documents remaining after culling.
5. **Model cost** — review hours = population ÷ docs/hr; cost = hours × rate (or population × $/doc); add hosting.
6. **Emit the report** and **validate** the funnel arithmetic.

---

## Source → EDA report field map

| From the source | → Report field |
|---|---|
| Matter name, scope, date range | `matter{}` (`name`, `scope`, `dateRange`) |
| Collected totals | `collected{}` (`totalDocs`, `totalGB`) |
| Per-custodian counts | `custodians[]` |
| Source volumes | `sources[]` |
| File-type counts | `fileTypes{}` |
| Cull rates | `cullFunnel[]` (one entry per stage: `stage`, `rate`, `docs`) |
| Remaining after cull | `reviewPopulation` |
| Rate / unit cost | `costModel{}` (`reviewHours`, `reviewCost`, `hostingMonthly`, plus the rates used) |

---

## Calculation rules

- **Cull funnel** is sequential: `afterDedup = total × (1 − dedupPct)`, then NIST and date range the same way (`× (1 − pct)`), then keyword, which keeps only the hits (`afterKeyword = afterDateRange × keywordHitPct`). Each `cullFunnel[].rate` is the fraction removed at that stage (keyword stage: `1 − keywordHitPct`).
- **Review population** = documents surviving all applied cull stages.
- **Review hours** = review population ÷ docs-per-hour; **review cost** = hours × hourly rate (or population × per-doc rate).
- **Hosting per month** = hosted GB × $/GB/month (the worked example hosts the full 180 GB collected).
- Recompute every figure from the inputs; flag any total that does not reconcile.

---

## Worked example (end-to-end)

### Input — collection statistics

```
Matter "Project Atlas" — scope: pricing communications, 2024-01-01..2025-12-31
  Custodians: A.Chen 120,000 docs; R.Patel 90,000; M.Diaz 40,000  → total 250,000
  De-dup 30% ; NIST/system 5% ; out-of-date-range 20% ; keyword hit rate 35%
  Review 50 docs/hr @ $90/hr ; hosting $8/GB/mo, 180 GB
```

### Output — EDA report (JSON)

```json
{
  "matter": { "name": "Project Atlas", "scope": "pricing communications", "dateRange": "2024-01-01..2025-12-31" },
  "collected": { "totalDocs": 250000, "totalGB": 180 },
  "custodians": [
    { "name": "A.Chen", "docs": 120000 },
    { "name": "R.Patel", "docs": 90000 },
    { "name": "M.Diaz", "docs": 40000 }
  ],
  "cullFunnel": [
    { "stage": "collected", "docs": 250000 },
    { "stage": "afterDedup", "rate": 0.30, "docs": 175000 },
    { "stage": "afterNIST", "rate": 0.05, "docs": 166250 },
    { "stage": "afterDateRange", "rate": 0.20, "docs": 133000 },
    { "stage": "afterKeyword", "rate": 0.65, "docs": 46550 }
  ],
  "reviewPopulation": 46550,
  "costModel": {
    "docsPerHour": 50, "reviewRatePerHour": 90,
    "reviewHours": 931, "reviewCost": 83790,
    "hostingPerGBMonth": 8, "hostingMonthly": 1440
  }
}
```

Checks shown: dedup 250,000 × 0.70 = 175,000; NIST × 0.95 = 166,250; date-range × 0.80 = 133,000; keyword hit 35% ⇒ × 0.35 = 46,550; review hours 46,550 ÷ 50 = 931; cost 931 × $90 = $83,790; hosting 180 × $8 = $1,440/mo.

---

## Validation checklist

- [ ] All custodian/source/file-type counts reflected; nothing invented
- [ ] Cull **funnel is sequential** and each stage's arithmetic reconciles
- [ ] Review population = documents surviving the applied cull stages
- [ ] Review hours/cost computed from the stated rates; hosting included
- [ ] Scope and date range stated; assumptions flagged for counsel
- [ ] Output is valid JSON; figures recomputed, discrepancies flagged

---

*Last updated: 2026-09-27 — EDA culling assumptions and unit costs are matter-specific; confirm de-dup/NIST/date/keyword rates and review/hosting rates with the team, and align the funnel to the EDRM and the Legal Data Intelligence model before relying on the projection.*
