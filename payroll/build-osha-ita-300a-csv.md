# Build the OSHA ITA Injury & Illness Submission (300A/300/301)

## Skill: Convert OSHA recordkeeping logs into the ITA electronic submission (CSV/JSON)

**Region:** United States
**Category:** Payroll & Workforce — OSHA Injury Tracking Application (ITA)
**Does:** Takes an establishment's OSHA recordkeeping data (Form 300 log, 301 incident detail, annual-average employment and hours) and produces the **ITA electronic submission** — the Form **300A summary** dataset (CSV or API JSON) and, for establishments in the expanded-scope rule, the case-level **300/301** rows — with every summary count **recomputed from the log**.
**Standard:** OSHA Injury Tracking Application CSV templates / API schema; 29 CFR 1904.41

> The AI builds and recomputes; submission is through the ITA portal or API by **March 2** each year for the prior calendar year's data. Scope (verify annually): establishments with **250+ employees**, or **20–249** in designated high-hazard industries, submit the 300A; establishments with **100+ employees in the highest-hazard list** also submit case-level 300/301 data. 301 case detail contains health information — the ITA submission must **omit employee names and sensitive fields** exactly as the spec prescribes.

---

## When this applies

- The annual electronic submission of injury/illness data per establishment (not per company).
- Recomputing the 300A summary from the 300 log before certification.
- Not for reporting a fatality/hospitalization to OSHA (8/24-hour phone or online report — different obligation).

---

## Conversion procedure

1. **Read the source.** Accept the Form 300 log (CSV/JSON: case number, date, job, injury/illness classification, outcome, days away / days restricted), plus establishment data (name, address, NAICS, annual average employees, total hours worked). Ask for hours/employment if missing — the rates depend on them.
2. **Check scope** — establishment size and NAICS against the current 1904.41 lists; state which submissions apply (300A only, or 300A + 300/301).
3. **Recompute the 300A counts from the log** — deaths (G), cases with days away (H), job-transfer/restriction cases (I), other recordables (J); total days away (K) and days restricted (L); illness breakdown by type (M1–M6).
4. **Build the establishment header** — one ITA record per establishment with size class and NAICS.
5. **Build case-level rows (if in scope)** — 300 columns and the 301 incident fields, applying the ITA's PII exclusions (no employee name in the electronic submission).
6. **Emit** the ITA CSV rows (or API JSON) and run the checklist.

---

## Source → ITA field map

| From the source | → ITA field |
|---|---|
| Establishment name / address / NAICS | `establishment_name`, `street`, `naics_code` |
| Annual average employees | `annual_average_employees` |
| Total hours worked | `total_hours_worked` |
| Log: outcome = death | `total_deaths` (G) |
| Log: outcome = days away | `total_dafw_cases` (H), `total_dafw_days` (K) |
| Log: outcome = transfer/restriction | `total_djtr_cases` (I), `total_djtr_days` (L) |
| Log: other recordable | `total_other_cases` (J) |
| Log: illness typing | `total_injuries`, `total_skin_disorders`, … (M) |
| 300/301 case rows (expanded scope) | case-level CSV per the ITA template, PII stripped |

---

## Worked example (end-to-end)

### Input — Form 300 log + establishment data

```
Example Foods DC, 1 Warehouse Rd, Springfield IL, NAICS 493110,
annual average employees 240, total hours worked 480,000. CY2025 log:
Case 1: 2025-02-10, order picker, laceration, days away 5
Case 2: 2025-06-18, forklift op, sprain, restricted duty 12 days
Case 3: 2025-09-03, loader, hearing loss (illness), other recordable
```

### Output — ITA 300A submission (CSV)

```csv
establishment_name,naics_code,annual_average_employees,total_hours_worked,total_deaths,total_dafw_cases,total_djtr_cases,total_other_cases,total_dafw_days,total_djtr_days,total_injuries,total_hearing_loss
Example Foods DC,493110,240,480000,0,1,1,1,5,12,2,1
```

### Recomputation trace

```json
{
  "scope": { "rule": "20-249 employees in designated industry (NAICS 493110)", "submissions": ["300A"] },
  "recomputed": {
    "G_deaths": 0,
    "H_daysAwayCases": 1,
    "I_transferRestrictionCases": 1,
    "J_otherRecordables": 1,
    "K_totalDaysAway": 5,
    "L_totalDaysRestricted": 12,
    "M_injuries": 2,
    "M_hearingLoss": 1
  },
  "rates": { "trir": 1.25, "dart": 0.83 },
  "deadline": "2026-03-02"
}
```

*Normalisation notes:* every 300A box is **recomputed from the log**, never copied from a posted summary; TRIR = (3 recordables × 200,000) ÷ 480,000 = **1.25** and DART = (2 × 200,000) ÷ 480,000 = **0.83** (reported for management context — not ITA fields); NAICS 493110 at 240 employees lands in the 20–249 designated-industry rule → 300A only.

---

## Dataset structure

```
ITA submission (per establishment)
├── Establishment header (name, address, NAICS, size, employment, hours)
├── 300A summary (G–J case counts, K–L day counts, M illness types)
└── Case detail (only when the 100+ high-hazard rule applies)
    ├── 300 row per case (classification, outcome, days)
    └── 301 fields per case (incident detail, PII-stripped)
```

---

## Code tables

### 300A outcome columns

| Column | Meaning |
|---|---|
| `G` | Deaths |
| `H` | Cases with days away from work |
| `I` | Cases with job transfer or restriction |
| `J` | Other recordable cases |
| `K` | Total days away |
| `L` | Total days of transfer/restriction |

### Illness types (M)

| Code | Type |
|---|---|
| `M1` | Injuries |
| `M2` | Skin disorders |
| `M3` | Respiratory conditions |
| `M4` | Poisonings |
| `M5` | Hearing loss |
| `M6` | All other illnesses |

---

## Calculation rules

- **Counts** G–J: each case counted once, by its **most serious** outcome.
- **Days** K–L capped at 180 per case; count calendar days from the day after the incident.
- **TRIR** = total recordables × 200,000 ÷ hours worked; **DART** = (H + I cases) × 200,000 ÷ hours.
- One submission per **establishment** (a company submits many); employment/hours are establishment-level.

---

## Validation checklist

- [ ] Scope determined from current 1904.41 size/NAICS lists; the right submission set chosen
- [ ] Every 300A box recomputed from the log; discrepancies with the posted summary flagged
- [ ] Day counts capped and case outcomes classified by most-serious rule
- [ ] Employment and hours present and plausible (rates sanity-checked)
- [ ] Case-level rows PII-stripped exactly per the ITA template (no names)
- [ ] Submitted per establishment by March 2; 300A also certified and posted Feb 1 – Apr 30

*Last updated: 2026-07-04 — verify the current ITA CSV/API templates and the 1904.41 designated-industry (Appendix A/B) lists at osha.gov before submitting.*
