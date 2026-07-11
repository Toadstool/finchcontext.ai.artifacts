# Build Polish Payer Annual PIT Returns (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML)

## Skill: Convert payroll withholding data into the annual payer information returns

**Region:** Poland (Polska)
**Category:** Tax — Payroll withholding (PIT płatnika)
**Does:** Takes annual payroll/withholding data and assembles the payer's PIT information returns — **PIT-11** (per-employee income & advances), **PIT-4R** (annual summary of PIT advances), **PIT-8AR** (flat-rate withheld tax) and **IFT-1R** (income paid to non-resident individuals) — as XML for filing to KAS via e-Deklaracje.
**Spec:** Ministerstwo Finansów / KAS — PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML schemas (current form versions)

> A Polish payer (płatnik) of personal income reports each year: **PIT-11** per income earner (employment, civil contracts, etc.) with income, deductible costs, advances collected and contributions; **PIT-4R** as the payer-level monthly summary of progressive-scale advances; **PIT-8AR** for flat-rate (zryczałtowany) withholding; and **IFT-1R** for payments to non-resident individuals. Element names follow each form's parts, not a verbatim XSD.

---

## When this applies

- Employers and other PIT payers (umowa o pracę, zlecenie, dzieło, board fees, etc.) file these after year-end.
- Deadlines: **PIT-4R and PIT-8AR by 31 January**; **PIT-11 to KAS by 31 January** and **to the employee by end of February**; **IFT-1R by end of February** (or 14 days on request). Filing is **electronic only** for payers.

---

## Structure (FORMS → XML)

```
PIT-11   Naglowek (version, tax office, year), Podmiot (payer NIP)
         Per earner: PESEL/NIP, residence; income by source (E.g. employment, zlecenie)
         deductible costs (koszty), advances collected, ZUS social & health contributions
PIT-4R   Payer summary: monthly advances due/collected (progressive scale) Jan–Dec
PIT-8AR  Payer summary of flat-rate (ryczałt) tax withheld, by income title
IFT-1R   Per non-resident individual: income, rate (treaty/statutory), tax withheld, residence state
```

---

## Data rules

- **PIT-11 is per income earner**; one form aggregating all titles paid to that person by the payer in the year; income split by source with the correct **koszty uzyskania** category.
- **PIT-4R aggregates progressive-scale advances by month**; the year total must equal the sum of PIT-11 advances for scale income.
- **PIT-8AR covers flat-rate items** (e.g. small contracts under the lump-sum rule, certain board/awards) — kept separate from PIT-4R.
- **IFT-1R** requires residence state and treaty rate; supported by **certyfikat rezydencji** for reduced rates.
- Amounts in PLN, whole złoty per the forms; health contribution shown but not PIT-deductible under current rules.

---

## Worked example (outline)

```
PIT-11 (employee PESEL 90010112345, year 2025):
   Employment income 84,000.00; koszty 3,000.00; advances collected 6,200.00
   ZUS social (insured part) 11,517.00; health 7,500.00
PIT-4R 2025: monthly scale advances Jan..Dec → annual total = Σ ≈ payer's collected advances
PIT-8AR 2025: flat-rate small-contract tax withheld, by title
```

Emitted as XML and submitted to KAS via e-Deklaracje; PIT-11 advances reconcile to PIT-4R, copies delivered to earners.

---

## Validation checklist

- [ ] Current form versions used (PIT-11/PIT-4R/PIT-8AR/IFT-1R); tax year correct
- [ ] One PIT-11 per earner with valid PESEL/NIP; income split by correct source + koszty
- [ ] PIT-4R monthly advances; year total reconciles with PIT-11 scale advances
- [ ] Flat-rate items on PIT-8AR (not PIT-4R)
- [ ] IFT-1R residence state + treaty rate supported by certyfikat rezydencji
- [ ] Amounts in whole złoty; ZUS social/health shown correctly
- [ ] Filed electronically by deadlines (31 Jan to KAS / PIT-4R / PIT-8AR; PIT-11 to earner by end Feb)

---

*Last updated: 2026-06-04 — confirm the current PIT-11/PIT-4R/PIT-8AR/IFT-1R form versions, koszty categories and rates, contribution treatment, rounding, and deadlines against current Ministerstwo Finansów / KAS (podatki.gov.pl) guidance before use.*
