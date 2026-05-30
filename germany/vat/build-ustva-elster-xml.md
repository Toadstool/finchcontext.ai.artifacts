# Build the ELSTER Umsatzsteuer-Voranmeldung (UStVA)

## Skill: Convert VAT figures into the ELSTER UStVA dataset for ERiC transmission

**Region:** Germany (Deutschland)
**Category:** VAT — Umsatzsteuer
**Does:** Takes a period's output- and input-VAT figures and maps them onto the official ELSTER *Umsatzsteuer-Voranmeldung* (UStVA) Kennzahlen, ready for electronic transmission to the Finanzamt via ELSTER/ERiC.
**API/Authority/Standard:** ELSTER (Finanzverwaltung), transmitted through the ERiC client; form steuerart `UStVA`, current year taxonomy (e.g. UStVA 2026).

> Electronic submission via ELSTER is mandatory (§ 18 Abs. 1 UStG). This skill builds the Kennzahl mapping and the totals; it does not replace the ERiC handshake (certificate authentication, ELSTER-Zertifikat). Values are reported in EUR; tax amounts are derived, not free-typed, for the rate-bound Kennzahlen.

---

## Input data required

| Input | UStVA Kennzahl | Used for |
|---|---|---|
| Reporting period (month / quarter) + year | header `Zeitraum`, `Jahr` | period selection |
| Tax number (Steuernummer) of the business | header `Steuernummer` | filer identity |
| Net sales taxed at 19% | Kz **81** | standard-rate base |
| Net sales taxed at 7% | Kz **86** | reduced-rate base |
| Tax-free intra-community supplies (§ 4 Nr. 1b) | Kz **41** | EU supplies |
| Intra-community acquisitions taxed at 19% | Kz **89** (base), tax in **89**-group | innergem. Erwerb |
| Reverse-charge received (§ 13b) | Kz **46/47** | Leistungsempfänger tax |
| Input VAT from invoices of other businesses | Kz **66** | Vorsteuer |
| Input VAT on intra-community acquisitions | Kz **61** | Erwerb-Vorsteuer |
| Special prepayment / Sondervorauszahlung credit | Kz **39** | offset |

---

## Kennzahl field mapping

| Kennzahl | Meaning | Type / rule |
|---|---|---|
| **81** | Net revenue at 19% | integer EUR (no cents on base), tax auto = base × 19% |
| **86** | Net revenue at 7% | integer EUR, tax auto = base × 7% |
| **35 / 36** | Revenue at other tax rate | base (Kz 35) + manually stated tax (Kz 36) |
| **41** | Tax-free intra-community supplies (§ 4 Nr. 1b UStG) | integer EUR, no tax |
| **89** | Intra-community acquisitions at 19% | base + auto tax |
| **66** | Vorsteuer from invoices of other Unternehmer | EUR with 2 decimals |
| **61** | Vorsteuer from intra-community acquisitions | EUR with 2 decimals |
| **47** | Vorsteuer from § 13b reverse-charge services received | EUR with 2 decimals |
| **83** | **Verbleibende Umsatzsteuer-Vorauszahlung / Überschuss** (computed) | signed EUR, 2 decimals |

The rate-bound Kennzahlen (81, 86, 89) take only the **net base**; ELSTER computes the tax. The Vorsteuer Kennzahlen (66, 61, 47) take **tax amounts** directly.

---

## Calculation rules

- Output VAT = (Kz81 × 19%) + (Kz86 × 7%) + Kz36 + (Kz89 × 19%) + § 13b tax owed as Leistungsempfänger.
- Total Vorsteuer = Kz66 + Kz61 + Kz47 + other input-tax Kennzahlen.
- **Kz83** = total Umsatzsteuer − total Vorsteuer − Sondervorauszahlung (Kz39). A negative value is a refund (Überschuss).
- Bases (81/86/89) are reported as **full euros** (no cents); Vorsteuer Kennzahlen carry **2 decimals**.
- A "Nullmeldung" (no turnover) is still required for the period if the business is registered for it.

---

## Worked example (monthly filing, €20,000 sales @19%, €1,000 input VAT)

```
Steuernummer: 151/815/08156
Zeitraum: 05 (Mai)   Jahr: 2026

Kz 81  Lieferungen/Leistungen zu 19 %         20000   -> USt 3.800,00
Kz 66  Vorsteuer aus Rechnungen                        1.000,00
Kz 83  Verbleibende USt-Vorauszahlung                  2.800,00
```

Transmitted as the `UStVA` Nutzdaten block inside the ERiC envelope:

```xml
<Anmeldungssteuern art="UStVA" version="2026">
  <Erstellungsdatum>20260610</Erstellungsdatum>
  <Steuerfall>
    <Umsatzsteuervoranmeldung>
      <Jahr>2026</Jahr>
      <Zeitraum>05</Zeitraum>
      <Steuernummer>1518150815</Steuernummer>
      <Kz81>20000</Kz81>
      <Kz66>1000.00</Kz66>
      <Kz83>2800.00</Kz83>
    </Umsatzsteuervoranmeldung>
  </Steuerfall>
</Anmeldungssteuern>
```

---

## Validation checklist

- [ ] Period (`Zeitraum`) uses the correct code (01–12 monthly, 41–44 quarterly)
- [ ] Bases in Kz 81/86/89 are whole euros; Vorsteuer Kennzahlen carry 2 decimals
- [ ] Kz83 = total USt − total Vorsteuer − Sondervorauszahlung (Kz39)
- [ ] Negative Kz83 correctly signals a refund (Überschuss)
- [ ] Nullmeldung still transmitted when no turnover but registration active
- [ ] Filed by the 10th of the following month (plus a month if Dauerfristverlängerung granted)
- [ ] Signed/authenticated with a valid ELSTER-Zertifikat through ERiC

---

## Evidence of demand

- Electronic transmission of the UStVA via the official ELSTER interface is legally mandatory under § 18 Abs. 1 UStG; the form is provided only online by the Finanzverwaltung (Source: ELSTER – Umsatzsteuer-Voranmeldung, https://www.elster.de/eportal/formulare-leistungen/alleformulare/ustvaeru).
- The UStVA must reach the Finanzamt by the 10th day after the end of the reporting period (monthly or quarterly), with a one-month deferral only where a Dauerfristverlängerung has been granted (Source: ELSTER Hilfe – Umsatzsteuer-Voranmeldung, https://www.elster.de/eportal/helpGlobal?themaGlobal=help_ustva_2019).
- Kennzahl 81 records turnover at 19% and Kennzahl 66 the input tax (Vorsteuer) from other businesses' invoices — the two highest-volume fields filed by virtually every VAT-registered German business (Source: sevdesk Wissensdatenbank – Kennzahlen der Umsatzsteuervoranmeldung, https://hilfe.sevdesk.de/de/articles/9418927-kennzahlen-der-umsatzsteuervoranmeldung-v1).

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
