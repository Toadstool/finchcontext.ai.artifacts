# Generate German Disclosure Filing (Bundesanzeiger Offenlegung — XBRL)

## Skill: Convert annual financial statements into a Bundesanzeiger disclosure filing

**Region:** Germany (Deutschland)
**Category:** Financial statements — Offenlegung (disclosure)
**Does:** Takes a company's annual financial statements and assembles the **Offenlegung** (publication) filing as **XBRL/XML** using the **Digitaler Finanzbericht** taxonomy, submitted for publication via the Bundesanzeiger / Unternehmensregister (now routed through the **company-data filing** since 2022).
**Spec:** Bundesanzeiger / Unternehmensregister — Offenlegung, **Digitaler Finanzbericht (DiFin)** XBRL taxonomy (HGB)

> German companies (esp. Kapitalgesellschaften) must **publish** their annual financial statements. Since the 2022 reform, disclosure is filed to the **Unternehmensregister** (no longer directly to the Bundesanzeiger), increasingly via the **Digitaler Finanzbericht** structured (XBRL) route. The scope of what must be published depends on the **size class** (Kleinst/klein/mittelgroß/groß per §§267, 267a HGB). This is **publication** — distinct from the **E-Bilanz** (tax) and the **tax returns**. Element names below follow the DiFin/HGB taxonomy.

---

## When this applies

- A company subject to disclosure publishes its annual statements within the statutory deadline (generally **within 12 months** of the financial-year end; certain entities shorter) via the Unternehmensregister.
- The **size class** determines the extent: small companies may file only an abbreviated balance sheet + notes; larger companies file the full statements (and management report, auditor's report).

---

## Structure (Offenlegung → XBRL)

```
GCD / identification    company, financial year, legal form, size class
Bilanz                  assets / equity & liabilities (extent per size class)
Gewinn- und Verlustrechnung (where required by size class)
Anhang (notes)          structured + textual
(further documents)     Lagebericht, Bestätigungsvermerk where required (larger companies)
```

---

## Data rules

- **Determine the size class** (§§267, 267a HGB: Kleinstkapitalgesellschaft / klein / mittelgroß / groß) — it dictates which statements and how much detail must be disclosed (small companies enjoy reliefs; micro entities can deposit rather than publish).
- **Use the Digitaler Finanzbericht (HGB) taxonomy**; tag the balance sheet (and P&L/notes per size) with valid contexts (period + entity) and **EUR** units; the Bilanz must balance.
- **The published figures are the HGB commercial statements** (not the tax/E-Bilanz figures); ensure consistency with the adopted annual accounts.
- **Larger companies** additionally publish the management report (Lagebericht) and auditor's report (Bestätigungsvermerk).
- Submit via the Unternehmensregister filing route; the data becomes **publicly available**.

---

## Worked example (small company, outline)

```
GCD: ABC GmbH, FY 2025, kleine Kapitalgesellschaft (§267(1) HGB)
Bilanz (verkürzt): Aktiva 4,800,000 = Passiva 4,800,000  ✓
Anhang: structured + textual notes (small-company extent)
(P&L not required for publication at small-company size; reliefs applied)
```

Emitted as a Digitaler Finanzbericht XBRL and filed to the Unternehmensregister for publication.

---

## Validation checklist

- [ ] **Size class** (§§267, 267a HGB) determined; disclosure extent (which statements/detail) set accordingly
- [ ] **Digitaler Finanzbericht (HGB)** taxonomy used; GCD identification correct
- [ ] **Bilanz balances**; contexts (period + entity) and **EUR** units on facts; prior-year comparatives
- [ ] Published figures are the **HGB commercial statements**, consistent with the adopted accounts
- [ ] Lagebericht / Bestätigungsvermerk included for larger companies; micro reliefs applied where eligible
- [ ] Filed via the **Unternehmensregister** route within the deadline (~12 months after year-end)

---

*Last updated: 2026-09-27 — disclosure routing (Unternehmensregister since 2022), the DiFin taxonomy, and size thresholds change; confirm the current filing route, taxonomy version, size-class extent, and deadline against current Bundesanzeiger / Unternehmensregister guidance before use.*
