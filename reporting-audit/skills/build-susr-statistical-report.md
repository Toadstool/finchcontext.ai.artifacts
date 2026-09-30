# Build Slovak Statistical Survey Report (ŠÚ SR štatistický výkaz)

## Skill: Convert business data into a mandatory ŠÚ SR statistical survey

**Region:** Slovakia (Slovensko)
**Category:** Government — Statistics
**Does:** Takes a reporting unit's business data and assembles the prescribed electronic **štatistický výkaz (statistical survey/questionnaire)** as a structured electronic submission to the **Štatistický úrad Slovenskej republiky (ŠÚ SR)** via its electronic collection portal (**zber.statistics.sk** / Elektronický zber údajov).
**Spec:** ŠÚ SR — structured electronic questionnaire per survey form (the survey's current methodology and electronic form definition).

> ŠÚ SR runs the **Program štátnych štatistických zisťovaní** — a programme of mandatory statistical surveys (e.g. monthly/quarterly/annual production, trade, services, labour and investment forms) that selected reporting units must complete. Each survey has its own form code, periodicity and methodology; reporting is compulsory under the State Statistics Act and is for statistical purposes only. The submission follows the **survey's electronic form**, not a single fixed XSD — field names below follow the questionnaire.

---

## When this applies
- A reporting unit (spravodajská jednotka) that ŠÚ SR has **selected and notified** for a given survey must submit by the survey's deadline (varies by form — monthly forms are typically due within a couple of weeks after the period; annual forms have later deadlines — confirm per form).
- Periodicity is **per survey** (mesačné / štvrťročné / ročné); a unit may be in several surveys at once.
- A correction is filed by resubmitting the corrected questionnaire for the period before/after the deadline as the portal allows.

---

## Structure (FORM → submission)
```
Identifikácia spravodajskej jednotky   IČO, name, survey form code (e.g. Prod, Šport, Roč...),
                                       reference period, periodicity
Moduly / oddiely (sections)            the survey's prescribed sections/tables:
   numeric indicators (ukazovatele)    e.g. revenues, output, headcount, hours, investment
   classifications                     SK NACE activity, region (kraj/okres) where required
   textual / qualitative fields        as the form requires
Kontrolné súčty / totals               built-in totals and cross-checks per the form
```

---

## Data rules
- **Use the exact form selected for the unit**: form code, period and section structure are fixed by the survey methodology; do not import another form's layout.
- Indicators are reported in the **prescribed units** (often thousands of EUR or natural units per the form) — follow the questionnaire's unit and rounding instructions.
- Classifications (**SK NACE**, region) must use the current code lists.
- The portal enforces **built-in validations and control sums**; section totals and cross-period checks must pass before submission.
- Data is collected for statistical purposes only and is confidential; it is not a tax filing.

---

## Worked example (outline)
```
Identifikácia: IČO=12345679, form=quarterly production survey, period 2025-Q1
Section 1: revenues (in prescribed units), output, headcount
Section 2: SK NACE activity, region
Control sums: section totals reconcile; period-over-period checks pass
```
Submitted electronically via zber.statistics.sk; portal validations and control sums pass before acceptance.

---

## Validation checklist
- [ ] Correct **survey form code** and reference period for the notified unit
- [ ] IČO, name, SK NACE and region match the register and current code lists
- [ ] Indicators in the **prescribed units / rounding**; required sections complete
- [ ] **Control sums and cross-checks pass** in the portal
- [ ] Periodicity correct (monthly/quarterly/annual); submitted by the survey deadline
- [ ] Submitted via zber.statistics.sk (Elektronický zber údajov)

---

*Last updated: 2026-09-27 — confirm the current survey form, its sections, units/rounding, code lists, and deadline against current Štatistický úrad SR (statistics.sk / zber.statistics.sk) guidance before use.*
