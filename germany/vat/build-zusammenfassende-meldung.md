# Build the Zusammenfassende Meldung (ZM) for the BZSt

## Skill: Convert intra-community sales data into the ZM dataset filed with the BZSt

**Region:** Germany (Deutschland)
**Category:** VAT — Umsatzsteuer (EU-Meldungen)
**Does:** Takes a period's intra-community supplies, triangular (§ 25b) transactions and intra-community services, and builds the *Zusammenfassende Meldung* (ZM) line set keyed by customer VAT-ID, ready for electronic submission to the Bundeszentralamt für Steuern (BZSt).
**API/Authority/Standard:** Bundeszentralamt für Steuern (BZSt), § 18a UStG; transmitted via BZStOnline-Portal (BOP) / ELSTER.

> The ZM is a control return, not a tax return — no tax is paid through it. It cross-checks against the recipients' VAT returns across the EU (MIAS/VIES). Each line must carry a **valid, qualified** customer USt-IdNr; an invalid ID will be rejected. Kleinunternehmer (§ 19 UStG) do not file a ZM.

---

## Input data required

| Input | ZM field | Used for |
|---|---|---|
| Reporting period (month / quarter) + year | header `Meldezeitraum` | period selection |
| Own USt-IdNr (DE...) | header `USt-IdNr` | filer identity |
| Customer VAT-ID (country prefix + number) | line `USt-IdNr` | recipient |
| Net value of intra-community supplies of goods | line `Betrag` (Warenlieferungen) | base |
| Net value of triangular transactions (§ 25b) | line + `Kennzeichen` = `1` (Dreiecksgeschäft) | base |
| Net value of intra-community services (§ 3a Abs. 2) | line + `Kennzeichen` = `2` (sonstige Leistungen) | base |

---

## Line field mapping

| Field | Meaning | Type / rule |
|---|---|---|
| `Laenderkennzeichen` | Customer country code | 2-letter (e.g. `FR`, `IT`, `PL`) |
| `USt-IdNr` | Customer VAT-ID without country prefix | string, must be valid |
| `Betrag` | Net taxable base for that customer + type | whole euros, no cents |
| `Kennzeichen` | Transaction type | empty = goods supply; `1` = § 25b triangular; `2` = intra-EU service |

One line is reported per **(customer VAT-ID × transaction type)** combination; multiple invoices to the same customer of the same type are aggregated into one summed line.

---

## Calculation rules

- Aggregate net amounts per `(Laenderkennzeichen + USt-IdNr + Kennzeichen)` key into a single `Betrag`.
- Amounts are **net** (no German VAT — intra-community supplies are tax-free under § 4 Nr. 1b / § 6a UStG) and reported in **whole euros**.
- The per-customer sums in the ZM goods lines must reconcile with Kz **41** (tax-free intra-community supplies) in the UStVA for the same period.
- Corrections to a previously filed ZM are submitted as a **Berichtigung** for the original period, not netted into a later one.

---

## Worked example (one quarter, two EU customers)

```
USt-IdNr (Melder): DE123456789
Meldezeitraum: Quartal 2 / 2026

Land  USt-IdNr        Betrag   Kennzeichen
FR    12345678901     40000              (Warenlieferung)
IT    01234567890     12000    2          (sonstige Leistung § 3a Abs. 2)
```

Reconciliation: goods-supply lines (€40,000) = UStVA Kz41 for Q2/2026.

---

## Calculation / format rules — filing frequency

- **Monthly** ZM is required if intra-community supplies of goods exceed **€50,000** in the current quarter or in any of the four preceding quarters.
- Otherwise **quarterly** filing applies. Intra-community **services** alone may be reported quarterly even when goods are monthly.
- Deadline: the **25th day** after the end of the reporting period (electronic submission).

---

## Validation checklist

- [ ] Filer is not a Kleinunternehmer (§ 19 UStG) — those do not file a ZM
- [ ] Every line carries a structurally valid customer USt-IdNr with country prefix
- [ ] Amounts are net, in whole euros, aggregated per customer × type
- [ ] `Kennzeichen` set correctly (blank goods / `1` triangular / `2` service)
- [ ] Goods total reconciles with UStVA Kz41 for the same period
- [ ] Monthly vs quarterly frequency matches the €50,000 goods threshold test
- [ ] Submitted by the 25th of the month after period end via BOP/ELSTER

---

## Evidence of demand

- The ZM must be transmitted electronically to the BZSt by the 25th day after the end of the reporting period under § 18a UStG (Source: BZSt – Zusammenfassende Meldung, Fristen, https://www.bzst.de/DE/Unternehmen/Umsatzsteuer/ZusammenfassendeMeldung/Fristen/fristen.html).
- Monthly filing is mandatory once intra-community supplies of goods exceed €50,000 in the current or any of the four preceding quarters; otherwise quarterly (Source: BZSt – Abgabepflicht, https://www.bzst.de/DE/Unternehmen/Umsatzsteuer/ZusammenfassendeMeldung/Abgabepflicht/abgabepflicht.html).
- Kleinunternehmer under § 19 UStG are exempt from submitting a ZM, but all other businesses making intra-community supplies must file (Source: BZSt – FAQ Zusammenfassende Meldung, https://www.bzst.de/DE/Unternehmen/Umsatzsteuer/ZusammenfassendeMeldung/FAQ/faq_zm.html).

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
