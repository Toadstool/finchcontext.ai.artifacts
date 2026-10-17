# Build an IRS 1099 Correction (IRIS CSV)

## Skill: Convert an original return plus its error into an IRIS corrected-return CSV

**Region:** United States
**Category:** Information Returns (IRIS corrections)
**Does:** Takes a previously filed 1099 return and the nature of its error, classifies the error as a one-step or two-step correction, and produces the IRIS Taxpayer Portal corrected CSV row(s) — setting the corrected indicator, carrying forward the unchanged identifiers, and (for a wrong TIN/name/payer) emitting the void-then-replace pair.
**System:** IRIS (Information Returns Intake System)

> **Corrections for information returns now flow through IRIS, not FIRE** — once FIRE shuts down after TY2026 it cannot accept corrections (current or prior year). You may only correct a return that was **originally filed and accepted**; a rejected return is re-filed as an original. **Corrected returns do not count toward the 10-return e-file threshold.** The one-step/two-step error model below mirrors Publication 1220 Part C — confirm the exact corrected-indicator handling against the current IRIS guidance and CSV template for your form and tax year.

> **How the correction is submitted depends on how the original was filed.** For returns filed through the **IRIS Taxpayer Portal**, IRS guidance says corrections are made **in the portal itself**: the CSV upload is for original returns only, so key the corrected values into the portal's correction screens (Publication 5717, "Make a correction"). For returns filed by **IRIS A2A**, the correction is transmitted as A2A XML. In both cases the output below is the exact set of values to enter or transmit: which return, which fields change, and to what. Check the current Publication 5717 before relying on either route.

---

## Classify the error first

| Error type | What was wrong | How many submissions |
|---|---|---|
| **Type 1 — one-step** | Wrong **money amount**, wrong code/checkbox, or a return filed that should not have been (payee TIN **and** name were correct) | **One** corrected return |
| **Type 2 — two-step** | Wrong or missing **payee TIN**, wrong **payee name**, or wrong **payer/issuer** (the IRS could not match the recipient) | **Two** transactions: (1) void the original by repeating it with **zero amounts**, then (2) a fresh return with the correct identifiers |

The classifier rule: if the recipient identity (TIN + name) on the original was correct, it is Type 1; if the recipient could not be identified from the original, it is Type 2.

---

## Conversion procedure

1. **Read the source** — the originally filed return (its IRIS CSV row or the underlying data) and a description of what was wrong.
2. **Classify** the error as Type 1 or Type 2 using the rule above. If it is ambiguous whether the payee TIN/name was correct on the original, **ask**.
3. **Carry forward** every field that is not changing from the original (issuer block, account number, and for Type 1 the recipient identity).
4. **Apply the fix** — Type 1: correct the wrong amount/code on a single row. Type 2: row A repeats the original identifiers with **all amounts zeroed**; row B is the correct return with the right TIN/name and the real amounts.
5. **Set the corrected indicator** on every correction row.
6. **Normalize** amounts to 2-decimal dollars-and-cents; never carry a printed total — recompute from the corrected source.
7. **Emit** one corrected CSV per form type, using the official current-year IRIS template headers.
8. **Validate** against the checklist.

---

## Source → IRIS corrected-CSV field map

| From the source | → IRIS CSV column |
|---|---|
| Original issuer EIN / name / address | `IssuerTIN`, `IssuerName`, `IssuerCity`, `IssuerState`, `IssuerZip` (unchanged) |
| Recipient TIN type / TIN | `RecipientTINType`, `RecipientTIN` (Type 1: unchanged; Type 2: row A original, row B corrected) |
| Recipient name / address | `RecipientName`, `RecipientAddress`, … |
| Account number | `AccountNumber` (unchanged — helps the IRS match the correction to the original) |
| Corrected box amounts | `Box1`, `Box4`, … (Type 1: corrected values; Type 2 row A: `0.00`; row B: correct values) |
| Correction flag | `CorrectedInd` = corrected on every correction row |

---

## Worked example (end-to-end)

### Input — original return and the error

```
Originally filed (accepted) 1099-NEC:
  Issuer:    Acme LLC, EIN 12-3456789, Austin TX 78701
  Recipient: Beta Consulting LLC, EIN 98-7654321, Dallas TX 75201, acct A1001
  Box1 (nonemployee comp): 15000.00   Box4: 0.00

Error: Box1 should have been 13500.00 (overstated by 1500). Payee TIN and name were correct.
```

### Classification

Recipient TIN + name were correct → **Type 1 (one-step)**. A single corrected return with the right Box1.

### Output — IRIS 1099-NEC corrected CSV

```csv
IssuerTIN,IssuerName,IssuerCity,IssuerState,IssuerZip,RecipientTINType,RecipientTIN,RecipientName,RecipientAddress,RecipientCity,RecipientState,RecipientZip,AccountNumber,Box1,Box4,CorrectedInd
12-3456789,Acme LLC,Austin,TX,78701,EIN,98-7654321,Beta Consulting LLC,7 Market St,Dallas,TX,75201,A1001,13500.00,0.00,1
```

Had this instead been a **wrong TIN** (Type 2), the output would be two rows — first the original identifiers with `Box1` = `0.00` and `CorrectedInd` set (voiding it), then a second row with the **correct** TIN and `Box1` = `15000.00` — submitted together as the correction.

---

## Code tables

### Corrected indicator

| Value | Meaning |
|---|---|
| (blank) | Original return — not a correction |
| set | Corrected return (use the template's corrected-indicator value for your form/year) |

### Decision: how many rows?

| Recipient identity on the original | Result |
|---|---|
| TIN **and** name correct | 1 row (Type 1) — fix the amount/code |
| TIN missing/wrong, name wrong, or payer wrong | 2 rows (Type 2) — zero-out original, then correct return |

---

## Calculation / data rules

- **Recompute** corrected amounts from the corrected source; flag any mismatch with what was originally filed.
- **Type 2 zeroing:** the void row repeats the *original* (wrong) identifiers exactly, with every amount `0.00`, so the IRS can back out the original; the replacement row carries the corrected identity and the true amounts.
- **Account number stability:** keep the original `AccountNumber` on the correction so the IRS can match it to the original filing.
- **Threshold:** corrected returns are excluded from the 10-return electronic-filing count.
- **Only accepted originals:** if the original was rejected (never accepted), file it as a new original, not a correction.

---

## Validation checklist

- [ ] Original return confirmed **filed and accepted** (not a rejected return)
- [ ] Error classified Type 1 (one-step) vs Type 2 (two-step); asked if recipient identity correctness was ambiguous
- [ ] Type 2 produced **two** rows — original zeroed-out, then corrected — submitted together
- [ ] Corrected indicator set on every correction row
- [ ] Unchanged fields (issuer, account number) carried forward exactly
- [ ] Corrected amounts recomputed and 2-decimal formatted; no `$`/commas
- [ ] Correct current-year IRIS CSV template used; one CSV per form type
- [ ] Correction filed through IRIS (not FIRE): **keyed in the Taxpayer Portal** if the original went in through the portal, or sent by A2A XML if it went in by A2A

---

*Last updated: 2026-10-17 — portal-filed returns are corrected in the portal, not by CSV upload; A2A-filed returns by A2A XML. Corrections route through IRIS after FIRE's TY2026 shutdown. Confirm the corrected-indicator value, one-step/two-step handling, and template headers against the current IRS IRIS guidance and Publication 1220 Part C for your form and tax year before use.*
