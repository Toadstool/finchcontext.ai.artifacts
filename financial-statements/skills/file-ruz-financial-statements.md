# File Slovak Financial Statements (Register účtovných závierok)

## Skill: Convert annual accounts into a Register of Financial Statements filing

**Region:** Slovakia (Slovensko)
**Category:** Financial statements — Register účtovných závierok (RÚZ)
**Does:** Takes a company's annual accounts and assembles the structured electronic financial-statement filing for the **Register účtovných závierok (RÚZ)** — Slovakia's central register where all accounting entities deposit their financial statements.
**Spec:** Register účtovných závierok (RÚZ) — structured electronic forms (účtovná závierka) per entity type

> The RÚZ is the **single public register** of Slovak financial statements (administered under the MF SR / DataCentrum). Entities file the prescribed **structured forms** — balance sheet (Súvaha), income statement (Výkaz ziskov a strát), and notes (Poznámky) — in the template for their entity type (podnikatelia v PÚ, mikro, malá, veľká, neziskové…). Filing is electronic (via the Finančná správa portal / data box). Element names below follow the form structure.

---

## When this applies

- Every accounting entity deposits its **approved** (or, by the deadline, at least prepared) financial statements in the RÚZ — typically within **6 months** of the balance-sheet date (confirm per entity).
- The filing comprises the structured statements plus, where required, the auditor's report and annual report (deposited as documents).

---

## Structure (RÚZ filing)

```
General data (Všeobecné náležitosti):  IČO, name, legal form, balance-sheet date, period,
                                        statement type (riadna/mimoriadna), template type
Súvaha (balance sheet):                 Aktíva (assets) / Pasíva (equity & liabilities)
Výkaz ziskov a strát (income statement)
Poznámky (notes):                        structured + textual disclosures
(attachments):                           auditor's report, annual report where required
```

---

## Data rules

- **Use the correct entity-type template** (mikro / malá / veľká účtovná jednotka / neziskové), which determines the form layout and required detail.
- **Súvaha must balance:** total Aktíva = total Pasíva; current-period and **prior-period** columns are reported; opening ties to the prior close.
- **Income-statement result** ties into equity in the Súvaha and is disclosed in the Poznámky.
- **General data** (IČO, period, statement type) must match the business register (ORSR); the statement type marks ordinary vs extraordinary.
- Amounts in **EUR**; the filing is electronic and, once accepted, the financial statements become **publicly available** in the register.

---

## Worked example (outline)

```
General: IČO=12345678, ALFA s.r.o., malá účtovná jednotka, balance-sheet date 2025-12-31, riadna
Súvaha:  Aktíva spolu 4,000,000 = Pasíva spolu 4,000,000  ✓  (+ prior-period column)
VZaS:    Výnosy 9,000,000 − Náklady 8,500,000 → výsledok hospodárenia 500,000
Poznámky: structured + textual disclosures; auditor's report attached if required
```

The structured statements are filed electronically to the RÚZ.

---

## Validation checklist

- [ ] Correct **entity-type template** (mikro/malá/veľká/neziskové); statement type (riadna/mimoriadna) right
- [ ] General data (IČO, period, balance-sheet date) match ORSR
- [ ] **Súvaha balances** (Aktíva = Pasíva); prior-period column present; opening ties to last close
- [ ] Income-statement result ties to equity and is disclosed in Poznámky
- [ ] Auditor's report / annual report attached where required
- [ ] EUR amounts; filed electronically within the deadline (~6 months after period end)

---

*Last updated: 2026-05-31 — RÚZ templates, entity-size thresholds, and deadlines may change; confirm the current form template for your entity type, attachment requirements, and the deadline against current Register účtovných závierok / Finančná správa (registeruz.sk, financnasprava.sk) guidance before use.*
