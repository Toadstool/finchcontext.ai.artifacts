# Build the ELSTER Einkommensteuererklärung (ESt 1 A)

## Skill: Convert a person's income and deduction data into the ELSTER Einkommensteuererklärung dataset

**Region:** Germany (Deutschland)
**Category:** Income Tax — Einkommensteuer
**Does:** Takes an individual's income, withholdings and deductible expenses for a calendar year and maps them onto the official ELSTER *Einkommensteuererklärung* (main form ESt 1 A) plus the relevant Anlagen, ready for electronic transmission to the Finanzamt via ERiC.
**API/Authority/Standard:** ELSTER (Finanzverwaltung), transmitted through the ERiC client; form `ESt 1 A` (unbeschränkte Steuerpflicht) for the assessment year (e.g. ESt 2025); legal basis § 25, § 46 EStG.

> This skill builds the field mapping for the main form and the most common Anlagen (N, KAP, Vorsorgeaufwand, Sonderausgaben). It does not compute the final assessment (Steuerbescheid) — the Finanzamt calculates the tax; the income tax tariff (§ 32a EStG) is shown here only to sanity-check expectations. Filing is per person (joint assessment uses a shared ESt 1 A with both spouses).

---

## Input data required

| Input | Form / line | Used for |
|---|---|---|
| Assessment year + Steuernummer / Steuer-ID (IdNr) | main form header | filer identity |
| Marital status / Zusammenveranlagung election | main form (Zeile for Veranlagungsart) | assessment type |
| Gross wages + wage tax withheld (from Lohnsteuerbescheinigung) | Anlage N | employment income |
| Work-related expenses (Werbungskosten) | Anlage N | deductions |
| Investment income + Kapitalertragsteuer withheld | Anlage KAP | capital income |
| Pension/insurance contributions (Vorsorgeaufwendungen) | Anlage Vorsorgeaufwand | special expenses |
| Sonderausgaben (donations, church tax paid, etc.) | Anlage Sonderausgaben | special expenses |
| Außergewöhnliche Belastungen | main form / Anlage | extraordinary burdens |
| Bank account (IBAN) for refund | main form | settlement |

---

## Field mapping (main form + key Anlagen)

| Field | Form | Type / rule |
|---|---|---|
| Identifikationsnummer (IdNr) | main form | 11-digit Steuer-Identifikationsnummer |
| Steuernummer | main form | Finanzamt tax number |
| Bruttoarbeitslohn | Anlage N (eDaten from Lohnsteuerbescheinigung) | EUR, 2 decimals |
| Einbehaltene Lohnsteuer | Anlage N | EUR, 2 decimals |
| Werbungskosten (Pauschbetrag €1,230 if higher not claimed) | Anlage N | EUR, 2 decimals |
| Kapitalerträge / Sparer-Pauschbetrag €1,000 (single) | Anlage KAP | EUR, 2 decimals |
| Vorsorgeaufwendungen (Renten-, Kranken-, Pflegeversicherung) | Anlage Vorsorgeaufwand | EUR, 2 decimals |

Most wage and contribution figures are pre-filled as **eDaten** (vorausgefüllte Steuererklärung) pulled from employer and insurer reports; the filer confirms or overrides them.

---

## Calculation rules (orientation only — Finanzamt is authoritative)

- Summe der Einkünfte = wage income (after Werbungskosten) + capital income (after Sparer-Pauschbetrag) + other income.
- Gesamtbetrag der Einkünfte − Sonderausgaben − außergewöhnliche Belastungen = **zu versteuerndes Einkommen (zvE)**.
- Income tax is computed from the zvE via the § 32a EStG tariff; the Grundfreibetrag for 2025 is **€12,084** (tax-free). Above it the tariff rises progressively to the 42% / 45% top rates.
- Solidaritätszuschlag applies only above the SolZ-Freigrenze; church tax (8% / 9%) applies if the filer is a church member.
- Refund/payment = tax due − (wage tax + capital-gains tax + prepayments already withheld).

---

## Worked example (single employee, wages €48,000, €120 union dues)

```
Steuer-IdNr: 12 345 678 901    Steuernummer: 151/815/08156
Veranlagungsjahr: 2025    Veranlagung: Einzelveranlagung

Anlage N
  Bruttoarbeitslohn .......................... 48.000,00
  Einbehaltene Lohnsteuer .....................  7.452,00
  Werbungskosten (Gewerkschaftsbeitrag) ......... 120,00
    -> Arbeitnehmer-Pauschbetrag 1.230,00 angesetzt (höher)

Ermittlung (orientierend)
  Einkünfte aus nichtselbständiger Arbeit .... 46.770,00
  Sonderausgaben-Pauschbetrag .................... 36,00
  Vorsorgeaufwendungen ....................... (eDaten)
  zu versteuerndes Einkommen ................. ~41.000,00

Erstattung/Nachzahlung: errechnet das Finanzamt im Bescheid
IBAN für Erstattung: DE02 1203 0000 0000 2020 51
```

Transmitted as the `ESt` Nutzdaten block inside the ERiC envelope (authenticated with the ELSTER-Zertifikat).

---

## Validation checklist

- [ ] Assessment year and Steuer-IdNr (11 digits) present and correct
- [ ] Veranlagungsart (Einzel-/Zusammenveranlagung) set; both spouses on a joint ESt 1 A
- [ ] eDaten (wages, withholdings, insurance) confirmed against the Lohnsteuerbescheinigung
- [ ] Werbungskosten only claimed in excess of the €1,230 Arbeitnehmer-Pauschbetrag
- [ ] Sparer-Pauschbetrag (€1,000 single / €2,000 joint) applied in Anlage KAP
- [ ] IBAN for any refund supplied
- [ ] Filed by 31 July of the following year (later with a Steuerberater); Verspätungszuschlag risk if late
- [ ] Authenticated and transmitted via ERiC / Mein ELSTER

---

## Evidence of demand

- The income tax return for 2025 must generally be filed by 31 July 2026 (extended to 1 March 2027 if prepared by a Steuerberater or Lohnsteuerhilfeverein); a Verspätungszuschlag of at least €25 per started month applies when late (Source: Finanztip – Steuererklärung Frist, https://www.finanztip.de/steuererklaerung/steuererklaerung-frist/).
- The Finanzverwaltung provides the Einkommensteuererklärung (ESt 1 A, unbeschränkte Steuerpflicht) exclusively through the free Mein ELSTER online portal for electronic submission to the Finanzamt (Source: ELSTER – Einkommensteuererklärung unbeschränkte Steuerpflicht (ESt 1 A), https://www.elster.de/eportal/formulare-leistungen/alleformulare/est).
- Many employees and all self-employed / mixed-income taxpayers are obliged to file (§ 46 EStG, Pflichtveranlagung), making the ESt 1 A one of the highest-volume tax forms processed each year (Source: Finanzamt NRW – Abgabepflichten und -fristen, https://www.finanzamt.nrw.de/steuerinfos/weitere-themen/steuererklaerung/abgabepflichten-und-fristen).

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
