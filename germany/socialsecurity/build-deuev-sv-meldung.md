# Build a DEÜV SV-Meldung (Meldung zur Sozialversicherung)

## Skill: Convert employee data into a DEÜV social-insurance notification dataset (DSME)

**Region:** Germany (Deutschland)
**Category:** Social Security — Sozialversicherung
**Does:** Takes an employee's master and earnings data and builds a *Meldung zur Sozialversicherung* under the DEÜV (Datenerfassungs- und Übermittlungsverordnung) — for example a registration (Anmeldung) or deregistration (Abmeldung) — with the correct Abgabegrund and Personengruppe, for transmission to the Einzugsstelle (Krankenkasse).
**API/Authority/Standard:** GKV-Spitzenverband / Deutsche Rentenversicherung; DEÜV dataset DSME with data modules (DBME etc.); transmitted via certified Entgeltabrechnung software or the SV-Meldeportal.

> Each employee is identified by their **Versicherungsnummer** (SV-Nummer); for new hires without one, a registration triggers its assignment. The Betriebsnummer of the employer and of the Krankenkasse are mandatory. This skill builds the notification record; the certified software/ERiC-equivalent transport (DSKO communication) handles delivery and the kryptographic packaging.

---

## Input data required

| Input | DEÜV element | Used for |
|---|---|---|
| Abgabegrund (reason code) | `GD` (Grund der Abgabe) | notification type |
| Employee SV-Nummer (Versicherungsnummer) | `VSNR` | person identity |
| Employer Betriebsnummer | `BBNRAB` (absender) | filer |
| Krankenkasse Betriebsnummer (Einzugsstelle) | `BBNREP` (empfänger) | recipient |
| Personengruppenschlüssel | `PERSGR` | employment category |
| Beitragsgruppenschlüssel (KV/RV/AV/PV) | `BYGR` | contribution groups |
| Begin / end of employment | `ZRBG` / `ZREN` | reporting period |
| Beitragspflichtiges Entgelt (gross subject to contributions) | `EG` (in DBME) | annual / final earnings |
| Tätigkeitsschlüssel (occupation key, 9-digit) | `TTSC` | activity classification |

---

## Abgabegrund (reason code) field mapping

| Grund (GD) | Meaning | When |
|---|---|---|
| **10** | Anmeldung — Beginn einer Beschäftigung | new hire |
| **11** | Abmeldung wegen Ende einer Beschäftigung | termination |
| **12** | Anmeldung wegen Krankenkassenwechsel | health-fund change (in) |
| **13** | Anmeldung wegen Beitragsgruppenwechsel | contribution-group change |
| **30/31/32/33/34** | Abmeldung (Kassenwechsel / Beitragsgruppe / Ende / sonstige) | paired with the 1x Anmeldung |
| **50** | Jahresmeldung | annual earnings report |

When several reasons coincide for one notification group, the **lowest** applicable Grund is used.

---

## Calculation / format rules

- `EG` (beitragspflichtiges Entgelt) is the gross capped at the **Beitragsbemessungsgrenze** of the relevant branch, in whole euros.
- Anmeldung (10) carries the employment start in `ZRBG`; Abmeldung (3x) carries the end in `ZREN` plus the period's earnings.
- The **Jahresmeldung (50)** for the prior year is due once a year and must reach the Einzugsstelle by **15 February**.
- A new hire's Anmeldung (10) must be transmitted with the **first following payroll run, at the latest within 6 weeks** of starting; in Sofortmeldung industries (Schwarzarbeitsbekämpfungsgesetz) before work begins.
- Betriebsnummern are 8-digit (assigned by the Betriebsnummern-Service of the Bundesagentur für Arbeit).

---

## Worked example (Anmeldung of a new full-time employee)

```
GD      10        (Anmeldung, Beginn der Beschäftigung)
VSNR    65 170839 M 504        (Versicherungsnummer)
BBNRAB  12345678  (Arbeitgeber)
BBNREP  98765432  (Krankenkasse / Einzugsstelle)
PERSGR  101       (sozialversicherungspflichtig Beschäftigte)
BYGR    1111      (KV1 / RV1 / AV1 / PV1 — voller Beitrag)
ZRBG    01.05.2026
TTSC    432141480 (Tätigkeitsschlüssel)
```

The DSME record with its DBME (Meldesachverhalt) data module is wrapped by the certified software and sent to the Krankenkasse; an acknowledgement (DSKO/Rückmeldung) is returned.

---

## Validation checklist

- [ ] Correct Abgabegrund (lowest applicable code when several coincide)
- [ ] Valid 12-character Versicherungsnummer, or registration to assign one
- [ ] Employer and Krankenkasse Betriebsnummern present and 8-digit
- [ ] Personengruppen- and Beitragsgruppenschlüssel consistent with the role
- [ ] Earnings capped at the relevant Beitragsbemessungsgrenze, whole euros
- [ ] Anmeldung transmitted with the first payroll run / within 6 weeks (Sofortmeldung before start where applicable)
- [ ] Jahresmeldung (Grund 50) filed by 15 February for the prior year
- [ ] Sent via certified payroll software or the SV-Meldeportal

---

## Evidence of demand

- The DEÜV governs how employers report registrations, deregistrations and changes for all employees to the social-insurance carriers; reporting is mandatory and runs through certified payroll software or the SV-Meldeportal (Source: Deutsche Rentenversicherung – Meldeverfahren nach der DEÜV, https://www.deutsche-rentenversicherung.de/DRV/DE/Experten/Arbeitgeber-und-Steuerberater/Meldeverfahren_nach_DEUEV/Meldung-nach-DEUV.html).
- The Abgabegründe are standardised two-digit keys (e.g. 10 Anmeldung, 11 Abmeldung); when several reasons coincide the lowest number is reported (Source: lohn-info.de – Meldungen zur Sozialversicherung, https://www.lohn-info.de/meldewesen.html).
- The Jahresmeldung must be submitted for every employed person and must reach the Einzugsstelle by 15 February of the following year (Source: AOK-Arbeitgeberservice – DEÜV-Meldegründe und Fristen, https://www.aok.de/fk/sozialversicherung/meldung-zur-sozialversicherung/deuev-meldegruende-und-fristen/).

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
