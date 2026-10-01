# Build the Swiss VAT Return (MWST-Abrechnung)

## Skill: Convert a VAT ledger into the Swiss MWST-Abrechnung dataset for ESTV SuisseTax

**Region:** Switzerland (Schweiz / Suisse / Svizzera)
**Category:** VAT — Mehrwertsteuer-Abrechnung (TVA / IVA) via ESTV SuisseTax
**Does:** Takes a period VAT ledger (turnover and input tax by rate and method) and produces the **MWST-Abrechnung** figure set keyed to the official Ziffern (200–900) of the ESTV online return, ready to enter or upload in **ESTV SuisseTax**.
**Standard:** Eidgenössische Steuerverwaltung (ESTV) MWST online return; effective method (*effektive Methode*) or net-tax-rate method (*Saldosteuersatz / Pauschalsteuersatz*).

> Switzerland is **not** in the EU VAT system — there is no reverse-charge box in the EU sense, but **Bezugsteuer** (acquisition tax on services/imports from abroad) applies. Rates changed on **1 January 2024**: standard **8.1%**, reduced **2.6%**, special lodging **3.8%**. Amounts are in **CHF**. The return is filed **quarterly** (effective method) or **half-yearly** (Saldosteuersatz). Never copy a printed total — recompute every Ziffer from the ledger.

---

## When this applies

- A VAT-registered Swiss taxpayer files the periodic **MWST-Abrechnung** with the ESTV — quarterly under the effective method, semi-annually under the Saldosteuersatz method.
- Due **60 days after the end of the reporting period** (e.g. Q1 → 31 May); the *Abrechnungsperiode* and method are set at registration.
- Mandatory VAT registration applies above **CHF 100,000** worldwide turnover.
- Excluded: businesses below the threshold that have not opted in; pure exempt-without-credit activities (*ausgenommene Leistungen*, Art. 21 MWSTG).

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, counterparty, country, net amount, rate, VAT amount, method tag) or a trial-balance extract. OCR/`pdftotext` scanned ledgers first.
2. **Determine the method.** Effective method reports output tax minus input tax (Vorsteuer); Saldosteuersatz applies an ESTV-assigned flat rate to gross turnover with **no** input-tax deduction.
3. **Classify turnover.** Split total agreed/collected consideration (Ziffer 200) into taxable, zero-rated exports, exempt and non-consideration, then total deductions (Ziffer 289) to reach taxable turnover (Ziffer 299).
4. **Apply rates.** Compute output tax per rate (8.1% / 2.6% / 3.8%) into Ziffern 302/312/342.
5. **Add Bezugsteuer.** Acquisition tax on services bought from abroad → Ziffer 382.
6. **Deduct input tax** (effective only): input VAT on materials/services (400) and investments (405) → total Vorsteuer (479).
7. **Compute the amount due.** Total tax (399) − total Vorsteuer (479) = amount payable/credit (Ziffer 500/510).
8. **Validate.** Run the checklist; confirm turnover reconciles to the financial accounts (annual *Finalisierung* / reconciliation).

---

## Source → Ziffer map (effective method)

| From the source | → Ziffer | Meaning |
|---|---|---|
| Total consideration (agreed/collected) | 200 | Total turnover incl. exempt/export |
| Non-taxable / abroad services | 221 | Leistungen im Ausland |
| Zero-rated exports | 220 | Steuerbefreite Leistungen (Art. 23) |
| Exempt-without-credit | 230 | Ausgenommene Leistungen (Art. 21) |
| Price reductions (Skonti, Rabatte) | 235 | Entgeltsminderungen |
| Total deductions | 289 | Total der Abzüge (220–280) |
| Taxable turnover | 299 | 200 − 289 |
| Turnover × 8.1% | 302 | Output tax, standard rate |
| Turnover × 2.6% | 312 | Output tax, reduced rate |
| Turnover × 3.8% | 342 | Output tax, lodging rate |
| Acquisition tax (services from abroad) | 382 | Bezugsteuer |
| Total tax due | 399 | 302+312+342+382 |
| Input tax on goods/services | 400 | Vorsteuer Material/Dienstleistungen |
| Input tax on investments | 405 | Vorsteuer Investitionen |
| Subsequent input-tax deduction (Einlageentsteuerung) | 410 | Art. 32 MWSTG |
| Corrections / own use | 415/420 | Vorsteuerkorrekturen / -kürzungen |
| Total input tax | 479 | Total Vorsteuer |
| Amount payable | 500 | 399 − 479 (if positive) |
| Credit in your favour | 510 | 479 − 399 (if positive) |

Saldosteuersatz method skips Ziffern 400–479: report turnover in 200/299 and apply the assigned flat rate(s) in Ziffer 321/331.

---

## Code tables

### Rates (from 1 January 2024)

| Rate | % | Ziffer | Applies to |
|---|---|---|---|
| Normalsatz (standard) | 8.1 | 302 | Most goods and services |
| Reduzierter Satz (reduced) | 2.6 | 312 | Food, books, medicines, newspapers |
| Sondersatz (lodging) | 3.8 | 342 | Accommodation / hotel |
| Befreit (zero) | 0 | 220 | Exports (Art. 23) |

### Reporting period

| Method | Period | Example | Due |
|---|---|---|---|
| Effektiv | Quarter | Q1 2026 (Jan–Mar) | 2026-05-31 |
| Saldosteuersatz | Half-year | H1 2026 (Jan–Jun) | 2026-08-31 |

---

## Calculation rules

- **Output tax per rate** = net turnover × rate, in CHF (round to CHF 0.01). 8.1% × CHF 100,000 = CHF 8,100.
- **Ziffer 399 (total tax)** = 302 + 312 + 342 + 382 (Bezugsteuer).
- **Ziffer 479 (total Vorsteuer)** = 400 + 405 + 410 − corrections (415) − reductions (420).
- **Amount due (500)** = 399 − 479; a negative result is a credit (510).
- **Bezugsteuer**: self-assess tax on services acquired from non-Swiss suppliers; deductible as input tax in the same period if the activity is taxable.
- **Saldosteuersatz**: tax = gross turnover (incl. VAT) × assigned flat rate; no separate input-tax deduction.
- **Annual reconciliation** (*Umsatz- und Vorsteuerabstimmung*): turnover declared across all periods must tie to the annual accounts; corrections are reported in the final period or via a correction return.

---

## Worked example (end-to-end)

**Muster GmbH**, MWST-Nr **CHE-123.456.788 MWST**, effective method, Q1 2026:

| Item | Net CHF | VAT CHF |
|---|---|---|
| Domestic sales 8.1% (302) | 100,000 | 8,100 |
| Domestic sales 2.6% (312) | 20,000 | 520 |
| Exports 0% (220) | 30,000 | 0 |
| Input tax on goods/services (400) | — | 3,200 |
| Input tax on investments (405) | — | 1,000 |

Totals: 299 = 150,000 − 30,000 = **120,000** taxable; 399 = 8,100 + 520 = **8,620**; 479 = 3,200 + 1,000 = **4,200**; Ziffer 500 = 8,620 − 4,200 = **CHF 4,420 payable**.

```json
{
  "vatNumber": "CHE-123.456.788 MWST",
  "method": "effective",
  "period": { "year": 2026, "quarter": 1 },
  "currency": "CHF",
  "figures": {
    "200": 150000.00,
    "220": 30000.00,
    "289": 30000.00,
    "299": 120000.00,
    "302": 8100.00,
    "312": 520.00,
    "399": 8620.00,
    "400": 3200.00,
    "405": 1000.00,
    "479": 4200.00,
    "500": 4420.00
  }
}
```

Normalisations shown: output tax recomputed (8.1% × 100,000 = 8,100; 2.6% × 20,000 = 520); 289 = exports (220); 299 = 200 − 289; 399 = Σ output tax; 500 = 399 − 479. The MWST-Nr is the UID with the `MWST` suffix.

---

## Validation checklist

- [ ] All ledger lines classified to exactly one Ziffer; nothing invented (no guessed UID or amounts)
- [ ] Correct method applied (effective vs Saldosteuersatz) — the two are mutually exclusive per registration
- [ ] Rates are the **post-2024** rates (8.1 / 2.6 / 3.8); not the old 7.7 / 2.5 / 3.7
- [ ] Output tax recomputed per rate; Ziffer 399 = 302 + 312 + 342 + 382
- [ ] Bezugsteuer (382) assessed on services acquired from abroad
- [ ] Input tax (479) only under the effective method; corrections/own-use applied
- [ ] Amount due (500/510) = 399 − 479; sign correct
- [ ] Turnover reconciles to the financial accounts for the annual Finalisierung
- [ ] Filed within 60 days of period end via ESTV SuisseTax; figures validated before submission

---

*Last updated: 2026-09-27 — verify the current ESTV MWST rates, Ziffer definitions, the effective/Saldosteuersatz rules and SuisseTax submission requirements against the active ESTV specification before use.*
