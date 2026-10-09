# Build the Digital Annual Report (Bolagsverket iXBRL)

## Skill: Convert Swedish annual accounts into a Bolagsverket digital årsredovisning

**Region:** Sweden
**Category:** Financial Statements — Digital Annual Report (Bolagsverket, K2/K3 taxonomy iXBRL)
**Does:** Takes an aktiebolag's adopted annual accounts (förvaltningsberättelse, income statement, balance sheet, notes) and produces the **digital årsredovisning** — an iXBRL/XHTML document tagged with the Swedish **K2 or K3 taxonomy** plus the fastställelseintyg (adoption certificate) — ready for submission through Bolagsverket's digital filing service (API or portal).
**Standard:** Bolagsverket digital inlämning av årsredovisning; Taxonomier från Taxonomisamverkan (K2 / K3 regelverk)

> The AI tags and assembles; submission uses Bolagsverket's e-service with e-identification, and the **fastställelseintyg** must be signed by a board member/CEO certifying the AGM adopted the accounts. Filing is due within **7 months of fiscal year end** (one month after the AGM at the latest); late filing draws automatic fees and, eventually, forced liquidation risk. Pick the right taxonomy: **K2** (smaller companies' simplified rules) vs **K3** (main rules) — the tag sets differ.

---

## When this applies

- Every Swedish AB files an årsredovisning with Bolagsverket; digital filing is the standard channel.
- Converting accounts prepared in a ledger/close tool into the tagged filing package.
- Pairs with the INK2 skill (same adopted figures feed INK2R) and the AGI/moms skills in the annual close.

---

## Conversion procedure

1. **Read the source.** Accept the adopted annual accounts (PDF text extract or structured data): förvaltningsberättelse (management report incl. changes in equity and result-disposition proposal), resultaträkning, balansräkning, and notes (incl. average employees). Identify org.nr, fiscal year, regelverk (K2/K3), and the certifier for the fastställelseintyg.
2. **Choose the taxonomy** — K2 or K3, current version; confirm the company qualifies for K2 (small-company thresholds) if K2 was used.
3. **Tag the primary statements** — every P&L and balance line to its taxonomy element with the right sign convention, period (duration vs instant) and comparative-year values.
4. **Tag the management report and notes** — text blocks plus the structured items (average employees, equity movements, result disposition).
5. **Recompute the arithmetic** — P&L subtotals, balance-sheet equality (assets = equity + untaxed reserves + provisions + liabilities), equity roll-forward (opening + result + transactions = closing) and that the result-disposition proposal matches free equity.
6. **Attach the fastställelseintyg** — adoption date, AGM date, certifier identity, and the standard certification text with the original-signature statement.
7. **Emit the iXBRL/XHTML package** and run the checklist (Bolagsverket's test service validates before live submission).

---

## Source → filing field map

| From the accounts | → tagged element |
|---|---|
| Org.nr, company name, fiscal year | document/entity context (`se-cd-base` identity elements) |
| Net turnover | `Nettoomsattning` |
| Operating profit | `Rorelseresultat` |
| Profit after financial items | `ResultatEfterFinansiellaPoster` |
| Year's result | `AretsResultat` |
| Total assets | `Tillgangar` |
| Equity | `EgetKapital` |
| Untaxed reserves | `ObeskattadeReserver` |
| Liabilities | `Skulder` |
| Average employees (note) | `MedelantaletAnstallda` |
| Result disposition | disposition elements + free-equity tie |
| Adoption certificate | fastställelseintyg block (AGM date, certifier) |

*(Element names abbreviated; resolve against the current K2/K3 taxonomy version.)*

---

## Worked example (end-to-end)

### Input — adopted accounts (extract)

```
Exempel Handel AB, org.nr 556123-4567, FY 2025 (K2).
Nettoomsättning 12,400,000 (FY2024: 11,050,000). Rörelseresultat 1,500,000.
Resultat efter finansiella poster 1,400,000. Årets resultat 1,106,360.
Balansräkning: tillgångar 8,900,000; eget kapital 3,806,360;
obeskattade reserver 300,000; skulder 4,793,640.
Medelantal anställda: 9. AGM 2026-04-10 adopted the accounts; certifier: CEO Kim Ek.
Disposition: balanseras i ny räkning.
```

### After extraction + normalization (intermediate)

```json
{
  "orgnr": "5561234567",
  "regelverk": "K2",
  "fiscalYear": { "start": "2025-01-01", "end": "2025-12-31" },
  "incomeStatement": { "netTurnover": 12400000, "operatingProfit": 1500000, "profitAfterFinancialItems": 1400000, "yearResult": 1106360 },
  "balanceSheet": { "assets": 8900000, "equity": 3806360, "untaxedReserves": 300000, "liabilities": 4793640 },
  "notes": { "averageEmployees": 9 },
  "checks": { "balanceEquality": "8900000 = 3806360 + 300000 + 4793640", "balances": true },
  "certificate": { "agmDate": "2026-04-10", "certifier": "Kim Ek, VD", "disposition": "carried forward" }
}
```

### Output — iXBRL excerpt (primary statement tagging)

```xml
<div xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
     xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2010-04-20"
     xmlns:se-gen-base="http://www.taxonomier.se/se/fr/gen-base/2021-10-31"
     xmlns:xbrli="http://www.xbrl.org/2003/instance">
  <span>Nettoomsättning:
    <ix:nonFraction name="se-gen-base:Nettoomsattning" contextRef="FY2025"
      unitRef="SEK" decimals="0" format="ixt:numspacecomma">12 400 000</ix:nonFraction>
  </span>
  <span>Årets resultat:
    <ix:nonFraction name="se-gen-base:AretsResultat" contextRef="FY2025"
      unitRef="SEK" decimals="0" format="ixt:numspacecomma">1 106 360</ix:nonFraction>
  </span>
  <span>Eget kapital:
    <ix:nonFraction name="se-gen-base:EgetKapital" contextRef="BS2025"
      unitRef="SEK" decimals="0" format="ixt:numspacecomma">3 806 360</ix:nonFraction>
  </span>
</div>
```

*Normalisation notes:* Swedish thousand-space number style is preserved in the rendered text while the `format` transform yields the raw value; balance equality **recomputed** (assets 8,900,000 = 3,806,360 + 300,000 + 4,793,640) ✓; contexts split **duration** (FY2025) vs **instant** (BS2025) correctly.

---

## Document structure

```
Digital årsredovisning (iXBRL/XHTML)
├── Fastställelseintyg (adoption certificate — AGM date, certifier, signature statement)
├── Förvaltningsberättelse (tagged text + equity movements + disposition)
├── Resultaträkning (duration contexts, comparative year)
├── Balansräkning (instant contexts, comparative year)
└── Noter (accounting principles, average employees, …)
```

---

## Code tables

### K2 vs K3 selection

| Criterion | K2 | K3 |
|---|---|---|
| Company size | Smaller companies (below two of: 50 employees / 40M SEK assets / 80M SEK turnover) | Any; mandatory for larger |
| Rules | Simplified, standardized layouts | Principle-based, more disclosure |
| Taxonomy | K2 taxonomy version | K3 taxonomy version |

---

## Calculation rules

- **Balance equality**: assets = equity + untaxed reserves + provisions + liabilities.
- **Equity roll-forward** in the förvaltningsberättelse: opening + year's result + owner transactions = closing; disposition proposal ≤ free equity.
- Comparative-year figures required on every primary line.
- Values tagged in SEK with consistent `decimals`; sign conventions follow the taxonomy (costs positive in nature-of-expense layouts where the element expects it).

---

## Validation checklist

- [ ] Right regelverk and taxonomy version (K2 qualification checked)
- [ ] Every primary-statement line tagged with correct context (duration/instant) and comparative year
- [ ] Balance equality and equity roll-forward recomputed
- [ ] Result disposition consistent with free equity and the INK2R figures
- [ ] Fastställelseintyg complete (AGM date, certifier, original-signature statement)
- [ ] Package passes Bolagsverket's validation/test service; filed within 7 months of FYE

*Last updated: 2026-09-27 — verify the current K2/K3 taxonomy versions and Bolagsverket's digital-filing technical requirements (taxonomier.se, bolagsverket.se) before submitting.*
