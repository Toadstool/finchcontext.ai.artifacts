# File Hungarian Annual Report (OBR e-beszámoló)

## Skill: Convert annual accounts into an e-beszámoló filing

**Region:** Hungary (Magyarország)
**Category:** Financial statements — e-beszámoló (OBR)
**Does:** Takes a company's annual accounts and assembles the electronic **e-beszámoló** (annual report) filing — balance sheet (mérleg), income statement (eredménykimutatás), and notes (kiegészítő melléklet) — submitted via the Ministry of Justice **Online Beszámoló- és Űrlapkitöltő Rendszer (OBR)** through Cégkapu.
**Spec:** Igazságügyi Minisztérium **OBR / e-beszámoló** electronic forms (per accounting-law schema)

> Hungarian companies deposit and publish their annual financial statements electronically via the **OBR** (the e-beszámoló portal), submitted through **Cégkapu** (the company gateway). The forms follow the Accounting Act (Sztv.) templates by report type (full/simplified annual report, micro). Filing the e-beszámoló also satisfies the corporate-tax-linked deposit obligation. Element names below follow the form structure.

---

## When this applies

- A company files its **approved** annual report electronically by the statutory deadline — generally within **5 months** of the balance-sheet date (by 31 May for a calendar year); some entities differ.
- The submission includes the mérleg, eredménykimutatás, kiegészítő melléklet, and (where applicable) the auditor's report and the resolution on the adózott eredmény allocation.

---

## Structure (e-beszámoló → OBR form)

```
General data:     cégjegyzékszám (company reg. no.), adószám, name, period, report type
Mérleg:           Eszközök (assets) / Források (equity & liabilities) — "A" or "B" layout
Eredménykimutatás: income statement (összköltség or forgalmi költség eljárás)
Kiegészítő melléklet: notes (structured + textual)
(attachments):    auditor's report; resolution on the result allocation
```

---

## Data rules

- **Use the correct report-type template** (éves beszámoló / egyszerűsített éves beszámoló / mikrogazdálkodói) per the company's size thresholds.
- **Mérleg must balance:** Eszközök = Források; current and **prior-year** columns; opening ties to the prior close.
- **Income-statement result (adózott eredmény)** ties to equity and to the result-allocation resolution.
- **General data** (cégjegyzékszám, adószám) must match the company register; the report type and accounting method (összköltség vs forgalmi költség) are declared.
- Amounts in **HUF** (thousands, per the form convention); filed via **Cégkapu**; the report becomes publicly available.

---

## Worked example (outline)

```
General: cégjegyzékszám 01-09-123456, adószám 12345676-2-42, period 2025, éves beszámoló
Mérleg:  Eszközök 800,000 eFt = Források 800,000 eFt  ✓  (+ prior-year column)
Eredménykimutatás: Értékesítés nettó árbevétele 1,200,000 eFt − ráfordítások → adózott eredmény 90,000 eFt
Kiegészítő melléklet: structured + textual notes; result-allocation resolution attached
```

The e-beszámoló is submitted via the OBR through Cégkapu.

---

## Validation checklist

- [ ] Correct **report-type template** (éves / egyszerűsített / mikro) per size thresholds
- [ ] General data (cégjegyzékszám, adószám, period) match the company register; report type & method declared
- [ ] **Mérleg balances** (Eszközök = Források); prior-year column present; opening ties to last close
- [ ] Income-statement result ties to equity and the result-allocation resolution
- [ ] Auditor's report attached where required
- [ ] HUF (thousands) amounts; submitted via **Cégkapu / OBR** by the deadline (~5 months / 31 May)

---

*Last updated: 2026-09-27 — e-beszámoló templates, size thresholds, and deadlines may change; confirm the current OBR form for your report type, attachment requirements, and the deadline against current Igazságügyi Minisztérium (e-beszamolo.im.gov.hu) guidance before use.*
