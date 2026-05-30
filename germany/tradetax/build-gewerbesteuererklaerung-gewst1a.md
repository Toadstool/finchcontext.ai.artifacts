# Build the ELSTER Gewerbesteuererklärung (GewSt 1 A)

## Skill: Convert trade-income data into the ELSTER Gewerbesteuererklärung dataset

**Region:** Germany (Deutschland)
**Category:** Trade Tax — Gewerbesteuer
**Does:** Takes a business's profit and the statutory add-backs (Hinzurechnungen) and reductions (Kürzungen) and maps them onto the official ELSTER *Gewerbesteuererklärung* (GewSt 1 A), producing the Gewerbeertrag and Steuermessbetrag, ready for electronic transmission to the Finanzamt via ERiC.
**API/Authority/Standard:** ELSTER (Finanzverwaltung), transmitted through ERiC; form `GewSt 1 A`; legal basis Gewerbesteuergesetz (GewStG), in particular §§ 7–11.

> The Finanzamt assesses the Steuermessbetrag; the municipality (Gemeinde) then applies its Hebesatz to levy the actual Gewerbesteuer. This skill builds the GewSt 1 A field mapping and computes the Messbetrag; the final tax bill comes from the Gemeinde. The €24,500 Freibetrag applies only to Einzelunternehmen and Personengesellschaften — not to Kapitalgesellschaften (GmbH/AG/UG).

---

## Input data required

| Input | GewSt 1 A field | Used for |
|---|---|---|
| Assessment year + Steuernummer | header | filer identity |
| Legal form (Einzel-/Personengesellschaft vs Kapitalgesellschaft) | header | Freibetrag eligibility |
| Gewinn aus Gewerbebetrieb (per EStG/KStG) | Gewerbeertrag base | starting profit |
| Hinzurechnungen (§ 8 GewStG: interest, rents, leases shares) | add-back lines | increases base |
| Kürzungen (§ 9 GewStG: 1.2% of property unit value, dividends, etc.) | reduction lines | decreases base |
| Gewerbeverlust carried forward (§ 10a GewStG) | loss line | offsets ertrag |
| Municipality / Betriebsstätte (Gemeinde) | header | Hebesatz attribution |

---

## Field mapping

| Field | Meaning | Type / rule |
|---|---|---|
| Gewinn aus Gewerbebetrieb | Profit per income/corporate tax law | EUR, signed |
| Hinzurechnungen § 8 | Add-backs (financing portion of interest/rents above €200,000 allowance, 25% of the excess) | EUR |
| Kürzungen § 9 | Reductions (e.g. 1.2% of the Grundbesitz-Einheitswert) | EUR |
| Gewerbeertrag | Profit + Hinzurechnungen − Kürzungen, rounded **down to full €100** | EUR (multiple of 100) |
| Freibetrag | €24,500 (only natural persons / partnerships) | EUR |
| Steuermesszahl | **3.5 %** (§ 11 Abs. 2 GewStG) | fixed |
| Steuermessbetrag | (Gewerbeertrag − Freibetrag) × 3.5 % | EUR |

---

## Calculation rules

- **Gewerbeertrag** = Gewinn aus Gewerbebetrieb + Hinzurechnungen (§ 8) − Kürzungen (§ 9) − Gewerbeverlust (§ 10a); rounded **down** to the next full €100.
- For Einzelunternehmen / Personengesellschaften, subtract the **€24,500 Freibetrag** (not for Kapitalgesellschaften).
- **Steuermessbetrag** = (Gewerbeertrag − Freibetrag) × **3.5 %** (Steuermesszahl).
- **Gewerbesteuer** (levied by the Gemeinde) = Steuermessbetrag × **Hebesatz** (municipality-specific, minimum 200 %). This is not in the GewSt 1 A itself.
- Hinzurechnungen apply only to the financing portion of interest/rents/leases that exceeds the **€200,000** allowance, and only **25 %** of that excess is added back.

---

## Worked example (sole trader, profit €90,000, Hebesatz 400 %)

```
Steuernummer: 151/815/08156    Erhebungszeitraum: 2025
Rechtsform: Einzelunternehmen   Gemeinde: Musterstadt (Hebesatz 400 %)

Gewinn aus Gewerbebetrieb ................. 90.000
Hinzurechnungen § 8 GewStG ....................... 0
Kürzungen § 9 GewStG ............................. 0
Gewerbeertrag (abgerundet auf volle 100 €) 90.000
Freibetrag (§ 11 Abs. 1) ................. -24.500
Verbleibender Betrag ..................... 65.500
Steuermessbetrag = 65.500 × 3,5 % ........ 2.292,50 -> 2.292,00 (abgerundet)

Festsetzung durch die Gemeinde:
  Gewerbesteuer = 2.292 × 400 % = 9.168,00 EUR
```

The GewSt 1 A reports up to the Steuermessbetrag; the Gewerbesteuer line is the Gemeinde's assessment.

---

## Validation checklist

- [ ] Legal form set correctly — €24,500 Freibetrag only for natural persons / partnerships
- [ ] Gewerbeertrag = profit + § 8 Hinzurechnungen − § 9 Kürzungen − § 10a loss
- [ ] Gewerbeertrag rounded **down** to full €100
- [ ] Hinzurechnungen apply only above the €200,000 allowance (25 % of excess)
- [ ] Steuermesszahl is 3.5 %; Steuermessbetrag rounded down to full euro
- [ ] Correct Betriebsstätte-Gemeinde stated for Hebesatz attribution (Zerlegung if multiple)
- [ ] Filed by 31 July of the following year (later with a Steuerberater) via ERiC
- [ ] Authenticated with a valid ELSTER-Zertifikat

---

## Evidence of demand

- The Gewerbesteuererklärung must be submitted electronically in the officially prescribed data format via ELSTER; the paper forms are no longer provided for download by the Finanzverwaltung (Source: ELSTER – Gewerbesteuererklärung (GewSt 1 A), https://www.elster.de/eportal/formulare-leistungen/alleformulare/gewst).
- The statutory trade-tax Freibetrag of €24,500 applies to Einzelunternehmen and Personengesellschaften but not to Kapitalgesellschaften, and the Steuermesszahl is a uniform 3.5 % (§ 11 GewStG) (Source: sevdesk – Gewerbesteuer 2026, https://sevdesk.de/ratgeber/buchhaltung-finanzen/steuern/gewerbesteuer/).
- For the 2025 trade-tax year the return is generally due by 31 July 2026 without a tax adviser, extended to 30 April 2027 with one (Source: Taxfix – Gewerbesteuererklärung 2026, https://taxfix.de/gewerbesteuererklaerung/).

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
