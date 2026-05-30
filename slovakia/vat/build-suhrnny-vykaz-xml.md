# Build the Slovak EC Sales List XML (Súhrnný výkaz DPH)

## Skill: Convert intra-EU supply data into the Súhrnný výkaz XML

**Region:** Slovakia (Slovensko)
**Category:** Tax — VAT (DPH) / intra-EU reporting
**Does:** Takes the period's intra-EU supplies (goods, triangular transactions, services with place of supply in another member state) and produces the structured XML for the *súhrnný výkaz k DPH* (form SVDPHv20) filed electronically with the Finančná správa.
**API/Authority/Standard:** Finančná správa SR — súhrnný výkaz (§ 80 zákona č. 222/2004 Z. z. o DPH); XML/XSD per the published SVDPH schema.

> The recapitulative (EC Sales List) statement reports the total value of intra-EU supplies per customer VAT number. It is filed electronically. This skill builds the body only. The customer VAT numbers must be valid (VIES) — invalid IDs cause rejection or mismatches.

---

## Input data required

| Input | XML field |
|---|---|
| Supplier IČ DPH, DIČ | header `icDph`/`dic` |
| Period (month/quarter), year | `obdobie` |
| Customer member-state code + VAT number | `Stat` + `Ic` |
| Total value of supplies to that customer (EUR) | `Hodnota` |
| Transaction code (goods / triangular / service) | `Kod` (0 / 1 / 2) |

---

## Field mapping (per customer line)

| Concept | Element | Rule |
|---|---|---|
| Customer country code | `Stat` | ISO 2-letter member state (e.g. `DE`, `CZ`) |
| Customer VAT number (without country prefix) | `Ic` | digits/chars per that state's format |
| Total value to that customer | `Hodnota` | sum per customer per code, 2 dp, EUR |
| Transaction code | `Kod` | `0` goods, `1` triangular (prostredná osoba), `2` services |

---

## Calculation rules

- One line per combination of customer VAT number + transaction code; `Hodnota` is the **sum** of all supplies to that customer of that type in the period.
- Goods (code 0), triangular transactions (code 1), and cross-border services (code 2) are reported on separate lines.
- Filing period: monthly. A taxpayer may file **quarterly** only if the value of intra-EU goods supplies does not exceed **€50,000** in the current and preceding four calendar quarters; otherwise monthly. Services-only filers may use the calendar quarter. Confirm current thresholds.
- Deadline: by the **25th day** after the end of the period (month or quarter).
- All values in EUR, 2 decimal places.

---

## Worked example (one customer in Germany, goods)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<svdph:SVDPH xmlns:svdph="http://www.financnasprava.sk/forms/SVDPHv20">
  <svdph:Identifikacia>
    <svdph:DIC>2020123456</svdph:DIC>
    <svdph:IcDPH>SK2020123456</svdph:IcDPH>
    <svdph:Obdobie><svdph:Mesiac>04</svdph:Mesiac><svdph:Rok>2026</svdph:Rok></svdph:Obdobie>
    <svdph:Druh>R</svdph:Druh>
  </svdph:Identifikacia>
  <svdph:Transakcia>
    <svdph:Stat>DE</svdph:Stat>
    <svdph:Ic>811569869</svdph:Ic>
    <svdph:Hodnota>25000.00</svdph:Hodnota>
    <svdph:Kod>0</svdph:Kod>
  </svdph:Transakcia>
</svdph:SVDPH>
```

---

## Validation checklist

- [ ] Supplier `IcDPH` is `SK########`; period matches the registered filing frequency
- [ ] Each customer `Stat` + `Ic` is a valid EU VAT number (VIES-checkable)
- [ ] `Hodnota` is the aggregate per customer per `Kod`, 2 dp, EUR
- [ ] Correct `Kod` per line (0 goods, 1 triangular, 2 services)
- [ ] Quarterly filing only if intra-EU goods ≤ €50,000 threshold met; else monthly
- [ ] `Druh` (R/O/D) set correctly
- [ ] Validates against the SVDPHv20 XSD; filed electronically by the 25th after period end

---

## Evidence of demand

- A VAT payer who supplies goods or services intra-EU must submit a recapitulative statement, electronically, by the 25th day after the end of the relevant period. (Source: Finančná správa SR — Súhrnný výkaz, https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/suhrnny-vykaz)
- The statement is filed monthly; a quarterly period is allowed only if the value of intra-EU goods supplies does not exceed €50,000 in the current and prior four quarters. (Source: Finančná správa SR — Súhrnný výkaz / § 80 zákona o DPH, https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/suhrnny-vykaz)
- The recapitulative statement feeds the EU VIES system used to cross-check intra-Community supplies, so customer VAT numbers and per-customer totals must be accurate. (Source: European Commission — VIES (VAT Information Exchange System), https://ec.europa.eu/taxation_customs/vies/)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
