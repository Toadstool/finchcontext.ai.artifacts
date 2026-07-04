# Build Form 8955-SSA (Separated Participants with Deferred Benefits)

## Skill: Convert plan census data into a Form 8955-SSA filing dataset

**Region:** United States
**Category:** Employee Benefits — Form 8955-SSA (IRS/SSA registration of separated participants)
**Does:** Takes the retirement-plan census (separated participants with vested, undistributed benefits; prior-year reported participants who were paid out) and produces the **Form 8955-SSA** filing dataset — plan/ sponsor identity plus Part III participant entries with the right entry codes and vested-benefit amounts — for e-filing (FIRE-format transmitter file or the current IRS channel).
**Standard:** IRS Form 8955-SSA and current e-file specifications (Publication 4810 layout)

> The AI builds the dataset; filing is by the plan administrator via an approved transmitter. Due with the 5500: the **last day of the 7th month** after plan year end (+ 2½ months on Form 5558 extension). The form registers deferred vested benefits with **SSA** — participants see them decades later on their Social Security statements — so stale entries matter in both directions: report new separations with code **A**, and **remove (code D)** everyone previously reported who was since paid out, or retirees get phantom-benefit letters.

---

## When this applies

- Every ERISA plan with participants who separated in the reporting window and still have vested, undistributed benefits (report no later than the year **after** the separation year's 5500 filing).
- Cleaning up prior reports: paid-out/transferred participants (code D), changed benefit info (code B), transfers between plans (code C).
- Pairs with the Form 5500 skill: same census, same deadline; participant counts should reconcile.

---

## Conversion procedure

1. **Read the source.** Accept the census extract (CSV/JSON): SSN, name, separation date, vesting %, benefit form, vested accrued benefit (DB: annuity amount; DC: account balance), distribution date/amount if any, and the prior 8955-SSA entries. Ask for the plan number (3-digit PN) and sponsor EIN if missing.
2. **Select code A entries** — separated in the reporting window, vested benefit not fully distributed by the filing cut-off.
3. **Select code D entries** — previously reported participants who since took a full distribution (or were transferred out / died with benefits settled).
4. **Select code B / C entries** — previously reported with corrected benefit data (B) or moved to another plan (C — include the new plan's EIN/PN).
5. **Encode the benefit** — annuity type and payment frequency codes (DB) or the defined-contribution total-account code with the balance (DC).
6. **Recompute** the participant counts per code and the Part III line count.
7. **Emit the dataset** (form-line layout + e-file record values) and run the checklist.

---

## Source → Form 8955-SSA field map

| From the source | → 8955-SSA field |
|---|---|
| Sponsor EIN / plan number / plan name | Part I–II (`sponsorEIN`, `planNumber`, `planName`) |
| Plan year | Part I (`planYearBegin`, `planYearEnd`) |
| Participant SSN / name | Part III columns (a)–(c) |
| Entry code A/B/C/D | column (a) `entryCode` |
| Annuity type / payment frequency | columns (d)(e) codes |
| Vested benefit amount | column (g) (DB annuity or DC account balance) |
| Transfer plan EIN/PN (code C) | columns (h)(i) |
| — recomputed — | Part III counts per code, total entries |

---

## Worked example (end-to-end)

### Input — census extract (CSV)

```csv
ssn,name,separated,vested_pct,plan_type,vested_amount,distributed,prior_reported
987-65-4321,PUBLIC JANE,2025-04-30,100,DC,48250.00,,no
123-45-6789,DOE JOHN,2023-08-15,100,DC,15900.00,2025-10-01 full,yes
```

### Output — Form 8955-SSA dataset

```json
{
  "plan": { "sponsorEIN": "123456789", "planNumber": "001", "planName": "Example Retail Group 401(k) Plan", "planYearBegin": "2025-01-01", "planYearEnd": "2025-12-31" },
  "entries": [
    {
      "entryCode": "A",
      "ssn": "987654321",
      "name": "PUBLIC JANE",
      "annuityTypeCode": "A",
      "paymentFrequencyCode": "A",
      "vestedBenefit": 48250.00,
      "basis": "separated 2025-04-30, 100% vested DC balance undistributed"
    },
    {
      "entryCode": "D",
      "ssn": "123456789",
      "name": "DOE JOHN",
      "basis": "previously reported; full distribution 2025-10-01 — remove from SSA records"
    }
  ],
  "counts": { "codeA": 1, "codeB": 0, "codeC": 0, "codeD": 1, "totalEntries": 2 },
  "deadline": { "due": "2026-07-31", "extension": "2026-10-15 with Form 5558" }
}
```

*Normalisation notes:* SSNs unhyphenated; code **A** for the 2025 separation still holding a $48,250 balance; code **D** removes the 2023 separation that was fully paid in 2025; DC plans use annuity type `A` (single sum / total balance) with frequency `A` per the current instructions — verify the code pairing for the plan's benefit forms; due date = 7 months after 2025-12-31 year end → **2026-07-31**.

---

## Dataset structure

```
Form 8955-SSA
├── Part I–II  Plan year, sponsor (EIN), administrator, plan (name, PN)
└── Part III   Participant entries[]
    ├── (a) entry code A/B/C/D
    ├── (b)(c) SSN + name
    ├── (d)(e) annuity type + payment frequency codes
    ├── (g) vested benefit amount
    └── (h)(i) transferee plan EIN/PN (code C only)
```

---

## Code tables

### Entry codes

| Code | Meaning |
|---|---|
| `A` | New — separated with deferred vested benefit |
| `B` | Modify previously reported benefit information |
| `C` | Transferred to another plan (give new EIN/PN) |
| `D` | Delete — previously reported, benefit since paid/settled |

### Annuity type (column d, selection)

| Code | Type |
|---|---|
| `A` | Single sum |
| `B` | Annuity payable over fixed years |
| `C` | Life annuity |
| `D` | Life annuity with period certain |
| `M` | Defined-contribution total account balance (per current instructions pairing) |

### Payment frequency (column e, selection)

| Code | Frequency |
|---|---|
| `A` | Lump sum |
| `B` | Annually |
| `C` | Semiannually |
| `D` | Quarterly |
| `E` | Monthly |

---

## Calculation rules

- **Report-by year**: a participant separating in plan year Y appears no later than the return for year **Y+1**; earlier is fine and preferred.
- **Code D hygiene**: every prior A/B entry with a full distribution before this plan-year end must be deleted this cycle.
- **Vested benefit** = account balance × vesting % (DC) or the accrued deferred annuity (DB); recompute the vesting math, don't copy.
- Counts per code and the total must equal the entry list; the 5500 participant reconciliation (separated w/ vested benefits) should tie.

---

## Validation checklist

- [ ] Every window separation with undistributed vested benefit carried as code A
- [ ] Every previously reported, now paid-out participant carried as code D
- [ ] Vested amounts recomputed (balance × vesting % / accrued benefit)
- [ ] Annuity type and frequency codes consistent with the plan's benefit forms
- [ ] Sponsor EIN + 3-digit plan number on every record; SSNs valid format
- [ ] Deadline (7th month after PYE; 5558 extension) stated; e-filed via an approved transmitter
- [ ] Counts reconcile to the Form 5500 census

*Last updated: 2026-07-04 — verify the current 8955-SSA instructions, the e-file channel (FIRE retirement/IRIS migration status) and code pairings before filing.*
