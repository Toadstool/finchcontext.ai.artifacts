# Build the EEO-1 Component 1 Data File

## Skill: Convert an HR census into the EEOC EEO-1 Component 1 upload file

**Region:** United States
**Category:** Payroll & Workforce — EEO-1 Component 1 (EEOC Online Filing System)
**Does:** Takes an HR system census (employees with job classification, sex, race/ethnicity, establishment) and produces the **EEO-1 Component 1 data-file upload** — one row per establishment × job category × sex × race/ethnicity with headcounts, plus the company/establishment header data — matching the EEOC's published data-file specification.
**Standard:** EEOC EEO-1 Component 1 data-file specification (CSV upload, annual collection)

> The AI aggregates and formats; certification happens in the EEOC Online Filing System (OFS). EEO-1 is required from private employers with **100+ employees** (federal contractors: **50+**). Counts come from a **workforce snapshot pay period** the employer selects from Q4 (Oct 1–Dec 31). Race/ethnicity uses the EEO-1 categories from **employee self-identification** — never infer or reassign anyone; missing self-ID follows the EEOC's rules for employer-record fallback, and the AI must ask rather than guess.

---

## When this applies

- The annual EEO-1 Component 1 collection for a multi-establishment or single-establishment filer.
- Building the bulk **data-file upload** instead of keying each establishment report by hand.
- Not for EEO-3/4/5 (unions, state/local government, schools) or VETS-4212.

---

## Conversion procedure

1. **Read the source.** Accept the HR census (CSV/JSON): employee → establishment, EEO job category (1.1/1.2, 2–9), sex (as collected per current EEOC instructions), race/ethnicity self-ID, plus the company/establishment registry (unit name, address, NAICS, headquarters flag).
2. **Fix the snapshot** — filter to employees active in the user's chosen Q4 workforce-snapshot pay period; ask which period if not stated.
3. **Map categories** — job titles → the ten EEO-1 job categories (via the census's existing coding; flag unmapped titles), race/ethnicity self-ID → the seven EEO-1 groups (Hispanic/Latino first — it overrides race per the form's rules).
4. **Aggregate** — count employees per establishment × job category × sex × race/ethnicity cell.
5. **Build establishment records** — type (headquarters / establishment), address, NAICS; every company employee must land in exactly one establishment.
6. **Recompute controls** — establishment totals and the company grand total must equal the snapshot census count.
7. **Emit the CSV** per the current EEOC data-file layout and run the checklist.

---

## Source → EEO-1 field map

| From the source | → data-file field |
|---|---|
| Company EIN / name / HQ address | company header record |
| Establishment unit / address / NAICS | `unit_name`, `address`, `naics` |
| Job title → EEO category | `job_category` (1.1–9) |
| Sex (self-ID) | `sex` column key |
| Race/ethnicity (self-ID) | race/ethnicity column key |
| Snapshot headcount | `count` per cell |
| — recomputed — | establishment + company totals |

---

## Worked example (end-to-end)

### Input — HR census extract

```
Snapshot pay period 2026-11-01..14. Example Retail Group LLC (EIN 12-3456789).
HQ "Springfield Support Center" (NAICS 455110), Store 22 (NAICS 455110).
HQ: 2 executives (1 M White, 1 F Hispanic), 8 professionals
(3 M White, 2 F Black or African American, 2 F Asian, 1 M Two or More Races).
Store 22: 1 first/mid manager (F White), 14 sales workers
(6 F White, 4 M Hispanic, 3 F Black or African American, 1 M Asian).
```

### Output — EEO-1 Component 1 data file (aggregated rows)

```csv
unit_name,unit_type,naics,job_category,sex,race_ethnicity,count
Springfield Support Center,headquarters,455110,1.1,M,White,1
Springfield Support Center,headquarters,455110,1.1,F,Hispanic or Latino,1
Springfield Support Center,headquarters,455110,2,M,White,3
Springfield Support Center,headquarters,455110,2,F,Black or African American,2
Springfield Support Center,headquarters,455110,2,F,Asian,2
Springfield Support Center,headquarters,455110,2,M,Two or More Races,1
Store 22,establishment,455110,1.2,F,White,1
Store 22,establishment,455110,4,F,White,6
Store 22,establishment,455110,4,M,Hispanic or Latino,4
Store 22,establishment,455110,4,F,Black or African American,3
Store 22,establishment,455110,4,M,Asian,1
```

### Control totals (recomputed)

```json
{ "establishments": { "Springfield Support Center": 10, "Store 22": 15 }, "companyTotal": 25, "censusSnapshotCount": 25, "matches": true }
```

*Normalisation notes:* Hispanic/Latino ethnicity **overrides race** per the form's category rules; executives → category 1.1, first/mid-level managers → 1.2, professionals → 2, sales workers → 4; totals **recomputed**: 10 + 15 = 25 = snapshot census count.

---

## Dataset structure

```
EEO-1 Component 1 upload
├── Company header (EIN, name, HQ, contractor status)
├── Establishment records (unit, type, address, NAICS)
└── Detail rows[] (establishment × job category × sex × race/ethnicity → count)
    └── Control totals per establishment + company (recomputed)
```

---

## Code tables

### EEO-1 job categories

| Code | Category |
|---|---|
| `1.1` | Executive/Senior-level officials & managers |
| `1.2` | First/Mid-level officials & managers |
| `2` | Professionals |
| `3` | Technicians |
| `4` | Sales workers |
| `5` | Administrative support |
| `6` | Craft workers |
| `7` | Operatives |
| `8` | Laborers & helpers |
| `9` | Service workers |

### Race / ethnicity categories

| Category |
|---|
| Hispanic or Latino *(ethnicity — overrides race)* |
| White |
| Black or African American |
| Asian |
| Native Hawaiian or Other Pacific Islander |
| American Indian or Alaska Native |
| Two or More Races |

---

## Calculation rules

- **Snapshot**: everyone employed in the chosen Q4 pay period counts once, in one establishment.
- **Hispanic/Latino first**: an employee who self-identifies as Hispanic/Latino is counted there regardless of race responses.
- **Totals**: Σ cells = establishment total; Σ establishments = company total = snapshot census count. Recompute all three.
- Establishments with <50 employees may use the consolidated-type rules for multi-establishment filers — follow the current instruction booklet.

---

## Validation checklist

- [ ] Snapshot pay period confirmed (Q4) and applied to the census
- [ ] Job categories from the census coding; unmapped titles flagged, never guessed
- [ ] Race/ethnicity strictly from self-ID (Hispanic/Latino precedence applied); missing self-ID escalated
- [ ] Every employee in exactly one establishment; establishment registry complete with NAICS
- [ ] Cell, establishment and company totals recomputed and tied to the census
- [ ] File matches the current EEOC data-file layout; certified in OFS by the deadline

*Last updated: 2026-07-04 — the collection window, data-file layout and sex/self-ID instructions change by collection year; verify against the current EEOC EEO-1 instruction booklet and file specification before uploading.*
