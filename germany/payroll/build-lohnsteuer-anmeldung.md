# Build the ELSTER Lohnsteuer-Anmeldung (LStA)

## Skill: Convert withheld payroll tax figures into the ELSTER Lohnsteuer-Anmeldung dataset

**Region:** Germany (Deutschland)
**Category:** Payroll — Lohnsteuer
**Does:** Takes the amounts of wage tax, solidarity surcharge and church tax an employer withheld in a period and maps them onto the official ELSTER *Lohnsteuer-Anmeldung* (LStA) Kennzahlen for electronic transmission to the Betriebsstätten-Finanzamt.
**API/Authority/Standard:** ELSTER (Finanzverwaltung), transmitted via ERiC; steuerart `LStA`, current year (e.g. LStA 2026); legal basis § 41a EStG.

> The employer is the filer and the tax debtor for amounts withheld from employees. Electronic transmission is mandatory under § 41a Abs. 1 EStG. This skill builds the Kennzahl mapping; it does not perform per-employee Lohnabrechnung — feed it the period totals already computed by payroll.

---

## Input data required

| Input | LStA Kennzahl | Used for |
|---|---|---|
| Filing period (month / quarter / year) + year | header `Zeitraum`, `Jahr` | period selection |
| Tax number of the Betriebsstätte | header `Steuernummer` | employer identity |
| Total wage tax withheld (regular) | Kz **42** | Lohnsteuer |
| Wage tax on multi-year remuneration (§ 34/39b) | Kz **43** | special remuneration |
| Pauschal (flat-rate) wage tax | Kz **44** | pauschalierte LSt |
| Solidarity surcharge | Kz **47** | Solidaritätszuschlag |
| Church tax (per denomination) | Kz **48 / 61 / 62 …** | Kirchensteuer |

---

## Kennzahl field mapping

| Kennzahl | Meaning | Type / rule |
|---|---|---|
| **42** | Regularly withheld wage tax | EUR, 2 decimals |
| **43** | Wage tax on multi-year / extraordinary remuneration | EUR, 2 decimals |
| **44** | Lump-sum (pauschalierte) wage tax | EUR, 2 decimals |
| **47** | Solidaritätszuschlag | EUR, 2 decimals |
| **48** | Evangelische Kirchensteuer (and parallel Kz per denomination) | EUR, 2 decimals |
| **83** | **Total to be paid** (computed) | EUR, 2 decimals |

Church-tax Kennzahlen vary by denomination/Bundesland; report each in its own Kennzahl.

---

## Calculation rules

- **Kz83 (Summe)** = Kz42 + Kz43 + Kz44 + Kz47 + Σ church-tax Kennzahlen, less any anrechenbare/erstattete amounts where applicable.
- All amounts in EUR with **2 decimals**.
- A **Nullmeldung** (zero) is still due where the employer is registered for LStA but withheld nothing in the period.
- The filing period (monthly / quarterly / annual) is fixed by the **prior year's wage tax volume**: > €5,000 → monthly; > €1,080 to €5,000 → quarterly; ≤ €1,080 → annual.

---

## Worked example (monthly, €4,200 wage tax, €0 SolZ, €336 church tax)

```
Steuernummer: 151/815/08156
Zeitraum: 05 (Mai)   Jahr: 2026

Kz 42  Lohnsteuer                       4.200,00
Kz 47  Solidaritätszuschlag                 0,00
Kz 48  Kirchensteuer ev.                  336,00
Kz 83  Summe (zu zahlen)                4.536,00
```

```xml
<Anmeldungssteuern art="LStA" version="2026">
  <Steuerfall>
    <Lohnsteueranmeldung>
      <Jahr>2026</Jahr><Zeitraum>05</Zeitraum>
      <Steuernummer>1518150815</Steuernummer>
      <Kz42>4200.00</Kz42>
      <Kz48>336.00</Kz48>
      <Kz83>4536.00</Kz83>
    </Lohnsteueranmeldung>
  </Steuerfall>
</Anmeldungssteuern>
```

---

## Validation checklist

- [ ] Filing period matches the prior-year wage-tax-volume thresholds (€1,080 / €5,000)
- [ ] All amounts in EUR with 2 decimals
- [ ] Kz83 = sum of wage tax + SolZ + all church-tax Kennzahlen
- [ ] Church tax split into the correct per-denomination Kennzahlen
- [ ] Nullmeldung transmitted when registered but nothing withheld
- [ ] Filed by the 10th day after the end of the period (§ 41a Abs. 1 EStG)
- [ ] Authenticated with the employer's ELSTER-Zertifikat via ERiC

---

## Evidence of demand

- The Lohnsteuer-Anmeldung must be transmitted electronically and must reach the tax office no later than the 10th day after the end of the Lohnsteuer-Anmeldungszeitraum under § 41a EStG (Source: lohn-info.de – Lohnsteueranmeldung, https://www.lohn-info.de/lohnsteueranmeldung.html).
- Kennzahl 42 records the regularly withheld wage tax — the central figure every employer with payroll reports each period (Source: ELSTER – Lohnsteuer-Anmeldung, https://www.elster.de/eportal/formulare-leistungen/alleformulare/lsta).
- The Bundesfinanzministerium publishes the binding Muster der Lohnsteuer-Anmeldung 2026, confirming the form and Kennzahl structure used for the 2026 filing year (Source: Bundesfinanzministerium – Muster der Lohnsteuer-Anmeldung 2026, https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Lohnsteuer/2025-08-14-Muster-Lohnsteuer-Anmeldung-2026.html).

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
