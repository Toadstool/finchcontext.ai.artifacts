# Build SSA W-2c Correction File (EFW2C, Publication 42-014)

## Skill: Convert a W-2 correction into an EFW2C fixed-width file for SSA filing

**Region:** United States
**Category:** Payroll — W-2 Corrections (SSA EFW2C)
**Does:** Takes the **originally filed** W-2 figures and the **corrected** figures and assembles the EFW2C fixed-width file (Form W-2c Copy A equivalent) — RCA/RCE/RCW/RCT/RCF records carrying *previously-reported* and *correct* values side by side — for upload to SSA Business Services Online.
**Standard:** SSA Publication 42-014 (EFW2C)

> Every EFW2C record is exactly **1,024 characters**, fixed-position ASCII. The defining feature: money and identity fields come in **pairs** — "previously reported" and "correct" — and only fields actually being corrected are populated as a pair. The previously-reported value must equal what was **actually filed** (per the original EFW2), not what should have been filed. If wages change, the related 941-X and any state W-2c follow — flag them, don't leave the quarters inconsistent.

---

## When this applies

- Correcting a filed W-2: wrong wages, withholding, SSN, or name (after the original EFW2 was accepted by SSA).
- Not for a W-2 that was never filed (file an original), and not for the employee-copy reprint alone.

---

## Conversion procedure

1. **Read the source.** Accept (a) the original figures — from the filed EFW2 or the original W-2 — and (b) the corrected figures, per employee. Ask for the original values if only the corrections are given: EFW2C **requires** the previously-reported side.
2. **Diff per employee** — identify exactly which boxes change; only changed fields form previously/correct pairs, all other money pairs stay blank/zero per the spec.
3. **Handle identity corrections** — SSN or name corrections populate the *originally reported* SSN/name fields plus the correct ones on the RCW.
4. **Recompute the employer totals** — RCT totals are the sums of the RCW **correct** amounts (and of the previously-reported amounts) for the employer block.
5. **Assemble the record sequence** — RCA (submitter), RCE (employer, tax year being corrected), RCW/RCO (employees), RCS (state, if the state accepts EFW2C), RCT/RCU (totals), RCF (final).
6. **Emit** a layout summary plus the record data (byte-exact assembly follows the current 42-014 layouts), and list the follow-on filings (941-X, state).
7. **Validate** with the checklist.

---

## Source → EFW2C field map

| From the source | → EFW2C record / field |
|---|---|
| Submitter EIN / BSO ID | `RCA` |
| Employer EIN, name, **tax year corrected** | `RCE` |
| Employee originally reported SSN / name | `RCW` (original identity fields) |
| Employee correct SSN / name | `RCW` (correct identity fields) |
| Box 1 wages: previously reported | `RCW` wages previously-reported field |
| Box 1 wages: correct | `RCW` wages correct field |
| Box 2/4/6 withholding pairs | `RCW` corresponding paired fields |
| Employer sums of pairs | `RCT` (totals of both sides, recomputed) |
| File-level counts | `RCF` |

---

## Worked example (end-to-end)

### Input — correction request (pasted)

```
TY2025 W-2 for Jane Q Public (SSN 987-65-4321), Example Retail Group LLC
(EIN 12-3456789): Box 1 was filed as 61,000.00 but a December bonus of
2,500.00 was omitted — correct wages 63,500.00. Box 2 federal withholding
filed 7,320.00, correct 7,870.00. Social security / Medicare boxes were correct.
```

### After extraction + normalization (intermediate)

```json
{
  "taxYearCorrected": 2025,
  "employer": { "ein": "123456789", "name": "Example Retail Group LLC" },
  "employees": [
    {
      "ssn": "987654321",
      "name": "Jane Q Public",
      "identityCorrection": false,
      "pairs": {
        "wagesTipsOther": { "previouslyReported": 61000.00, "correct": 63500.00 },
        "federalIncomeTaxWithheld": { "previouslyReported": 7320.00, "correct": 7870.00 }
      },
      "unchanged": ["socialSecurityWages", "medicareWages"]
    }
  ],
  "rctTotals": {
    "wagesTipsOther": { "previouslyReported": 61000.00, "correct": 63500.00 },
    "federalIncomeTaxWithheld": { "previouslyReported": 7320.00, "correct": 7870.00 }
  },
  "followOn": ["Form 941-X for Q4 2025 (wage + withholding change)", "State W-2c if the state received the original"]
}
```

### Output — EFW2C record sequence (field summary; byte positions per current 42-014)

```
RCA  Submitter: EIN 998877665, BSO ID EXAMPLE1
RCE  TY 2025 | EIN 123456789 | EXAMPLE RETAIL GROUP LLC
RCW  SSN 987654321 | PUBLIC | JANE | Q
     wages prev 0000006100000  wages corr 0000006350000
     fed WH prev 0000000732000  fed WH corr 0000000787000
     (all other money pairs zero-filled — not corrected)
RCT  1 RCW | wages prev 0000006100000 corr 0000006350000
     fed WH prev 0000000732000 corr 0000000787000
RCF  1 RCW record in file
```

*Normalisation notes:* money fields are **13-digit zero-filled cents with no decimal point** (61,000.00 → `0000006100000` at the current field width); only the two corrected boxes carry pairs; RCT totals **recomputed** from the RCW pairs; SSN unhyphenated.

---

## Record structure

```
RCA  Submitter Record            (once, first)
RCE  Employer Record             (one per employer × tax year corrected)
  RCW  Employee Correction       (previously-reported + correct pairs)
  RCO  Employee Optional         (paired optional money fields)
  RCS  State Correction          (only for states that accept EFW2C)
RCT  Total Record                (sums of both sides of every pair)
RCU  Total Optional Record
RCF  Final Record                (once, last)
```

---

## Code tables

### Which side is which

| Situation | Previously reported | Correct |
|---|---|---|
| Understated wages | The filed (wrong) figure | The true figure |
| Wrong SSN | SSN as filed | True SSN |
| Field never wrong | *(blank/zero — no pair)* | *(blank/zero)* |

---

## Calculation rules

- **Pairs only for changes**: an untouched box must not be re-stated; SSA applies pairs as deltas to the employee record.
- **RCT totals** = Σ RCW previously-reported and Σ RCW correct, per money field; recompute both sides.
- Correct-side social security wages remain subject to the year's **wage base cap**; recheck the cap after the correction.
- A wage/withholding change in any quarter ⇒ **Form 941-X** for that quarter must reconcile to the W-2c deltas (Σ W-2c wage deltas = Σ 941-X wage adjustments for the year).

---

## Validation checklist

- [ ] Previously-reported values match the original filing exactly (source: filed EFW2/W-2, not payroll's intended figures)
- [ ] Only corrected fields carry pairs; everything else blank/zero per spec
- [ ] Identity corrections populate both original and correct SSN/name fields
- [ ] RCT/RCU totals recomputed from the employee records (both sides)
- [ ] Record lengths exactly 1,024; money fields zero-filled cents at current 42-014 widths
- [ ] Follow-on filings flagged: 941-X per affected quarter, state W-2c, employee copies
- [ ] Uploaded via SSA BSO and the acknowledgment checked

*Last updated: 2026-09-27 — verify record layouts, field widths and BSO submission rules against the current SSA Publication 42-014 (EFW2C) for the tax year being corrected.*
