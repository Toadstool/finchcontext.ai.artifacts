# Build the Annual Accounts Filing (Regnskapsregisteret)

## Skill: Convert Norwegian annual accounts into the Regnskapsregisteret filing dataset

**Region:** Norway
**Category:** Financial Statements — Årsregnskap til Regnskapsregisteret (Brønnøysundregistrene, via Altinn)
**Does:** Takes an AS's adopted annual accounts and produces the **Regnskapsregisteret filing dataset** — income statement and balance sheet mapped to the Regnskapsloven layout, the notes set for the company's size class, and the board/adoption metadata — ready for the Altinn submission (form-based or system-to-system).
**Standard:** Regnskapsloven layouts; Altinn årsregnskap submission (Regnskapsregisteret)

> The AI assembles and recomputes; submission is via Altinn with e-ID, after the general meeting adopts the accounts. Deadline: adopted within **6 months** of fiscal year end and filed **within one month of adoption** (practically: by **31 July**, with late fees accruing thereafter). Size class drives content: **små foretak** (small undertakings) file simplified notes and may omit the cash-flow statement; larger classes add the full set and annual report (årsberetning).

---

## When this applies

- Every Norwegian AS/ASA (and other accounting-obligated entities) files annual accounts with Regnskapsregisteret — the public register.
- Building the filing dataset from close outputs; checking a filing against the skattemelding and SAF-T figures.
- Not for the tax return (skattemelding skill) — same books, different recipient and layout.

---

## Conversion procedure

1. **Read the source.** Accept the adopted accounts (text extract or structured data): resultatregnskap, balanse, noter, and — where required — årsberetning and cash-flow statement. Identify org.nr, fiscal year, size class and adoption date.
2. **Determine the size class** — små / mellomstore / store per the Regnskapsloven thresholds (employees, assets, revenue); confirm which statements and notes are mandatory.
3. **Map the income statement** — the art-based (nature) or function-based layout to the register's line structure (driftsinntekter, driftskostnader, finansposter, skattekostnad, årsresultat).
4. **Map the balance sheet** — anleggsmidler/omløpsmidler; egenkapital split (innskutt/opptjent); avsetninger and gjeld (long/short).
5. **Recompute** — subtotals, balance equality, equity roll-forward (opening + result + transactions = closing) and the disposition of the year's result.
6. **Assemble the notes** — accounting principles, employees/payroll, tied-up equity, and the size-class-specific set.
7. **Attach metadata** — adoption (general-meeting) date, board signatures list, auditor's report reference (or the audit-exemption election for qualifying small companies).
8. **Emit the dataset** and run the checklist.

---

## Source → filing field map

| From the accounts | → filing field |
|---|---|
| Org.nr / fiscal year / size class | `entity.*`, `fiscalYear`, `sizeClass` |
| Driftsinntekter | `resultat.driftsinntekter` |
| Driftskostnader | `resultat.driftskostnader` |
| Driftsresultat | `resultat.driftsresultat` (recomputed) |
| Finansposter | `resultat.nettoFinans` |
| Skattekostnad | `resultat.skattekostnad` |
| Årsresultat | `resultat.aarsresultat` (recomputed) |
| Anleggs-/omløpsmidler | `balanse.eiendeler.*` |
| Egenkapital (innskutt/opptjent) | `balanse.egenkapital.*` |
| Gjeld (avsetninger/lang/kort) | `balanse.gjeld.*` |
| Adoption date / signatures / auditor | `metadata.*` |

---

## Worked example (end-to-end)

### Input — adopted accounts (extract)

```
Eksempel Handel AS, org.nr 923 456 783, FY 2025, små foretak (no audit duty).
Driftsinntekter 14,100,000; driftskostnader 12,000,000; netto finans -100,000;
skattekostnad 440,000. Balanse: anleggsmidler 3,200,000; omløpsmidler 5,700,000.
Egenkapital: innskutt 1,000,000; opptjent 3,060,000. Gjeld: langsiktig 2,000,000;
kortsiktig 2,840,000. Adopted by generalforsamling 2026-05-20; result carried to retained earnings.
Board: Nora Berg (chair), Jens Vik.
```

### Output — Regnskapsregisteret filing dataset

```json
{
  "entity": { "orgnr": "923456783", "name": "Eksempel Handel AS" },
  "fiscalYear": { "start": "2025-01-01", "end": "2025-12-31" },
  "sizeClass": "smaa_foretak",
  "resultat": {
    "driftsinntekter": 14100000,
    "driftskostnader": 12000000,
    "driftsresultat": 2100000,
    "nettoFinans": -100000,
    "resultatFoerSkatt": 2000000,
    "skattekostnad": 440000,
    "aarsresultat": 1560000
  },
  "balanse": {
    "eiendeler": { "anleggsmidler": 3200000, "omloepsmidler": 5700000, "sum": 8900000 },
    "egenkapital": { "innskutt": 1000000, "opptjent": 3060000, "sum": 4060000 },
    "gjeld": { "langsiktig": 2000000, "kortsiktig": 2840000, "sum": 4840000 }
  },
  "checks": { "balanceEquality": "8900000 = 4060000 + 4840000", "balances": true, "resultRecomputed": true },
  "disposition": { "aarsresultat": 1560000, "toRetainedEarnings": 1560000 },
  "metadata": {
    "adoptedByGeneralMeeting": "2026-05-20",
    "fileBy": "2026-06-20",
    "board": ["Nora Berg (styreleder)", "Jens Vik"],
    "audit": { "required": false, "election": "fravalg av revisjon (small-company exemption)" }
  },
  "notes": ["accounting principles (NRS for små foretak)", "employees and payroll costs", "tied-up equity"]
}
```

*Normalisation notes:* driftsresultat **recomputed** 14,100,000 − 12,000,000 = 2,100,000; årsresultat = 2,100,000 − 100,000 − 440,000 = **1,560,000**; balance equality 8,900,000 = 4,060,000 + 4,840,000 ✓; file-by = adoption 2026-05-20 + 1 month = **2026-06-20** (and never later than 31 July).

---

## Dataset structure

```
Årsregnskap filing
├── Entity + size class + fiscal year
├── Resultatregnskap (register layout, comparatives)
├── Balanse (eiendeler / egenkapital / gjeld, comparatives)
├── Noter (size-class set)
├── Disposition of the year's result
├── Årsberetning (medium/large classes)
└── Metadata (adoption date, board, auditor / audit exemption)
```

---

## Code tables

### Size classes (Regnskapsloven — verify current thresholds)

| Class | Typical thresholds (two of three, current values at skatteetaten/lovdata) |
|---|---|
| `små foretak` | ≤ 50 employees; asset and revenue ceilings per current law |
| `mellomstore` | above small, below large |
| `store foretak` | ASA, listed, or above the large thresholds |

### Filing calendar

| Event | Deadline |
|---|---|
| Adoption (generalforsamling) | ≤ 6 months after FYE |
| Filing to Regnskapsregisteret | ≤ 1 month after adoption (practically ≤ 31 July) |
| Late fees | Accrue from 1 August, escalating |

---

## Calculation rules

- **Balance equality**: sum eiendeler = egenkapital + gjeld (incl. avsetninger).
- **Result chain**: driftsinntekter − driftskostnader = driftsresultat; ± finans − skatt = årsresultat; recompute every subtotal.
- **Equity roll-forward**: opening egenkapital + årsresultat ± owner transactions = closing; disposition must match the opptjent movement.
- Comparative-year figures on every line; NOK whole-krone presentation.

---

## Validation checklist

- [ ] Size class determined and the mandatory statement/notes set matched
- [ ] Result chain and balance equality recomputed
- [ ] Equity roll-forward and result disposition consistent
- [ ] Figures tie to the skattemelding's næringsspesifikasjon and the SAF-T ledger
- [ ] Adoption date, board list and audit status (or exemption election) complete
- [ ] Filed via Altinn within one month of adoption (≤ 31 July); receipt archived

*Last updated: 2026-09-27 — verify the current Regnskapsloven size thresholds, note requirements and Altinn submission format at brreg.no before filing.*
