# Build the Slovak VAT Return XML (Daňové priznanie k DPH)

## Skill: Convert VAT figures into the XML payload for the Slovak VAT return

**Region:** Slovakia (Slovensko)
**Category:** Tax — VAT (DPH)
**Does:** Takes period VAT figures (output tax, input deduction, intra-EU acquisitions, reverse charge) and produces the structured XML for the *daňové priznanie k DPH* (form DPHv21) submitted electronically through the Finančná správa portal (Portál finančnej správy / eDane).
**API/Authority/Standard:** Finančná správa SR — electronic filing of the VAT return (zákon č. 222/2004 Z. z. o DPH); XML/XSD per the published DPH form schema.

> Filing is mandatory and exclusively electronic for VAT payers. Submission requires an authenticated session (eID/KEP qualified electronic signature, or authorised access via the Portál finančnej správy). This skill builds the return body; it does not replace the authentication and submission handshake. The figures declared are a legal statement — confirm them before sending.

---

## Input data required

| Input | XML field (form DPHv21 ~ box) |
|---|---|
| Taxpayer IČ DPH (VAT number), DIČ | header `ico`/`dic`/`icdph` |
| Period type (month/quarter), year, period number | `obdobie` (mesiac/stvrtrok), `rok` |
| Supplies at 23% standard rate — base / tax | r01 / r02 |
| Supplies at 19% reduced rate — base / tax | r03 / r04 |
| Supplies at 5% reduced rate — base / tax | r05 / r06 |
| Intra-EU acquisitions of goods — base / tax | r07–r10 |
| Reverse-charge received supplies (§ 69) — base / tax | r11–r12 |
| Deductible input VAT | r19–r20 |
| Net VAT payable / excess deduction | r31 / r32 |

---

## Field mapping (figures → XML)

| Concept | Element | Rule |
|---|---|---|
| Output VAT base per rate | `r01`, `r03`, `r05` | net taxable base, 2 dp |
| Output VAT per rate | `r02`, `r04`, `r06` | base × rate, 2 dp |
| Intra-EU acquisitions | `r07`/`r08` (goods), `r09`/`r10` | base + self-assessed tax |
| Total tax (daň) | `r18` | Σ output tax + acquisition tax + reverse charge |
| Deductible input tax | `r20` | total input VAT eligible for deduction |
| Own tax liability (vlastná daňová povinnosť) | `r31` | when `r18 − r20 > 0` |
| Excess deduction (nadmerný odpočet) | `r32` | when `r20 − r18 > 0` |

---

## Calculation rules

- Standard VAT rate is **23%** (since 1 Jan 2025); reduced rates **19%** and **5%**. Confirm current rates before use.
- Output tax per rate = taxable base × rate, rounded to 2 decimals.
- `r18` (total tax) = sum of all output tax rows + tax on intra-EU acquisitions + reverse-charge tax.
- If `r18 − r20 ≥ 0` → own tax liability goes in `r31`; otherwise the excess deduction goes in `r32`.
- All monetary values in EUR, 2 decimal places, dot or comma per the schema (the XSD uses plain decimals).
- Filing and payment deadline: by the **25th day** after the end of the tax period (month or quarter).

---

## Worked example

A monthly payer with €10,000 standard-rated sales (23%) and €1,500 of deductible input VAT:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<dphv21:Dokument xmlns:dphv21="http://www.drsr.sk/forms/DPHv21">
  <dphv21:hlavicka>
    <dphv21:dic>2020123456</dphv21:dic>
    <dphv21:icdph>SK2020123456</dphv21:icdph>
    <dphv21:obdobie>
      <dphv21:mesiac>04</dphv21:mesiac>
      <dphv21:rok>2026</dphv21:rok>
    </dphv21:obdobie>
    <dphv21:druhPriznania>R</dphv21:druhPriznania>
  </dphv21:hlavicka>
  <dphv21:telo>
    <dphv21:r01>10000.00</dphv21:r01>
    <dphv21:r02>2300.00</dphv21:r02>
    <dphv21:r18>2300.00</dphv21:r18>
    <dphv21:r20>1500.00</dphv21:r20>
    <dphv21:r31>800.00</dphv21:r31>
    <dphv21:r32>0.00</dphv21:r32>
  </dphv21:telo>
</dphv21:Dokument>
```

(`druhPriznania` = R for a riadne/regular return, O for opravné, D for dodatočné.)

---

## Validation checklist

- [ ] `icdph` is a valid Slovak `SK########` VAT number; `dic` matches the taxpayer
- [ ] Period (`mesiac`/`stvrtrok` + `rok`) matches the registered tax period
- [ ] Output tax rows = base × correct rate (23% / 19% / 5%), 2 dp
- [ ] `r18` = Σ output tax + acquisition tax + reverse-charge tax
- [ ] Exactly one of `r31` (liability) or `r32` (excess deduction) is non-zero
- [ ] `druhPriznania` set (R / O / D) correctly
- [ ] Validates against the published DPHv21 XSD before submission through the Portál finančnej správy
- [ ] Submitted by the 25th day after period end; payment scheduled by the same deadline

---

## Evidence of demand

- VAT-registered persons must file the VAT return and pay any tax by the 25th day after the end of the tax period (calendar month or quarter), filed electronically. (Source: Finančná správa SR — DPH / daňové priznanie, https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty)
- The standard VAT rate rose to 23% from 1 January 2025, with reduced rates of 19% and 5%, changing all output-tax calculations on returns. (Source: Finančná správa SR — Zmeny v DPH od 1.1.2025, https://www.financnasprava.sk/sk/aktualne-dphzmeny)
- Electronic communication with the tax authority is mandatory for VAT payers and legal persons, so the VAT return can only be submitted electronically (eID/KEP or via the portal). (Source: Finančná správa SR — Elektronická komunikácia, https://www.financnasprava.sk/sk/elektronicke-sluzby)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
