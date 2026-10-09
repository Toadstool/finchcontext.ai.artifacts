# Build a BEPS Action 13 Transfer Pricing Local File

## Skill: Convert intercompany data into a structured OECD Local File

**Region:** Global
**Category:** Transfer Pricing — OECD BEPS Action 13 Local File
**Does:** Takes an entity's intercompany transactions, functional analysis inputs and benchmarking data and produces a structured **Local File** dataset — the local entity, its controlled transactions, the functional/risk analysis, the selected transfer-pricing method and the arm's-length results — following the OECD Transfer Pricing Documentation (Annex II to Chapter V) outline.
**Standard:** OECD Transfer Pricing Guidelines, BEPS Action 13, Local File (Annex II, Chapter V)

> The AI assembles and structures the Local File from your data; it does **not** replace a qualified transfer-pricing analysis or local-law specifics. Content, thresholds and the filing/retention deadline vary by country (many require it with, or on demand after, the corporate tax return). Validate against local TP documentation rules and ensure the benchmarking supports the arm's-length conclusion.

---

## When this applies

- A group entity preparing the Local File component of its transfer-pricing documentation for a fiscal year.
- Use it to organise controlled transactions, the functional analysis, the method selection and the economic (benchmarking) analysis into the OECD outline.
- Pairs with the Master File (see `income-corporate-tax/skills/build-tp-master-file.md`) and the CbCR (see `income-corporate-tax/skills/build-cbcr-dac4-xml.md`) in the three-tier documentation set.

---

## Conversion procedure

1. **Read the source.** Accept the entity's management/structure data, an intercompany-transaction ledger, the functional-analysis inputs and benchmarking (comparables) results as CSV/JSON/text. Identify the entity and fiscal year.
2. **Describe the local entity** — management structure, business strategy, restructurings, and key competitors.
3. **Catalogue controlled transactions** — category, counterparties (and their jurisdictions), amounts, and the intercompany agreements.
4. **Functional analysis** — functions performed, assets used, risks assumed for each material transaction category.
5. **Method & economic analysis** — selected TP method, tested party, PLI, the comparables set and the arm's-length range; compare the tested result to the range.
6. **Emit** the structured Local File dataset.
7. **Validate** with the checklist.

---

## Source → Local File field map

| From the source | → Local File element |
|---|---|
| Local entity identity / structure | `localEntity` |
| Controlled transaction (category, amount, counterparty) | `controlledTransactions[]` |
| Intercompany agreement reference | `controlledTransactions[].agreement` |
| Functions / assets / risks | `controlledTransactions[].far` |
| Selected method + PLI | `controlledTransactions[].method` |
| Comparables / arm's-length range | `controlledTransactions[].economicAnalysis` |
| Tested result | `controlledTransactions[].testedResult` (+ computed `withinRange`) |

---

## Worked example (end-to-end)

### Input — intercompany + benchmarking (text)

```
Entity: ACME Distribution GmbH (Germany), FY2025, limited-risk distributor
Transaction: purchase of finished goods from ACME Mfg (Ireland), EUR 40,000,000
Method: TNMM, tested party = GmbH, PLI = EBIT/Sales (operating margin)
Tested margin: 2.1%; benchmark interquartile range 1.8%–4.5%, median 3.0%
```

### After extraction + normalization (intermediate)

```json
{
  "localEntity": { "name": "ACME Distribution GmbH", "jurisdiction": "DE", "fiscalYear": 2025, "characterization": "limited-risk distributor" },
  "controlledTransactions": [
    {
      "category": "purchase of finished goods",
      "counterparty": { "name": "ACME Mfg Ltd", "jurisdiction": "IE" },
      "amount": 40000000.00,
      "currency": "EUR",
      "agreement": "Distribution Agreement 2019",
      "far": { "functions": ["marketing", "local sales"], "assets": ["local working capital"], "risks": ["limited market risk"] },
      "method": { "name": "TNMM", "testedParty": "ACME Distribution GmbH", "pli": "operating margin (EBIT/Sales)" },
      "economicAnalysis": { "rangeLow": 1.8, "median": 3.0, "rangeHigh": 4.5 },
      "testedResult": 2.1,
      "withinRange": true
    }
  ]
}
```

### Output — structured Local File

The intermediate is the Local File dataset; rendered to the OECD Annex II outline (local entity → controlled transactions → financial information), it forms the documentation filed/retained per local rules.

*Normalisation notes:* the tested operating margin (2.1%) sits within the interquartile range (1.8%–4.5%) → `withinRange: true`; amounts carry their currency; each transaction links to its intercompany agreement.

---

## Document structure

```
Local File (OECD Annex II)
├── localEntity (structure, strategy, competitors)
├── controlledTransactions[]
│   ├── category, counterparty (+jurisdiction), amount/currency
│   ├── agreement
│   ├── far (functions, assets, risks)
│   ├── method (name, tested party, PLI)
│   ├── economicAnalysis (range low/median/high)
│   └── testedResult / withinRange
└── financialInformation (tie to statutory accounts)
```

---

## Code tables

### OECD transfer-pricing methods

| Method | Use |
|---|---|
| `CUP` | Comparable Uncontrolled Price |
| `RPM` | Resale Price Method |
| `CPM` | Cost Plus Method |
| `TNMM` | Transactional Net Margin Method |
| `PSM` | Profit Split Method |

---

## Calculation rules

- **Within range:** tested PLI must fall within the arm's-length interquartile range; if outside, quantify the adjustment to the median (or appropriate point).
- **Financial information** in the Local File must tie to the entity's statutory accounts.
- Each material transaction category gets its own functional analysis and method selection.
- Recompute the tested PLI from the financial data; never copy an asserted margin.

---

## Validation checklist

- [ ] Local entity, fiscal year and characterization described
- [ ] All material controlled transactions catalogued with counterparties and amounts
- [ ] Functional analysis (functions/assets/risks) per transaction category
- [ ] Method selected and justified, with tested party and PLI
- [ ] Comparables set and arm's-length range documented; tested result compared
- [ ] Financial information ties to statutory accounts
- [ ] Documentation meets local-law content, threshold and deadline rules

*Last updated: 2026-06-26 — verify local transfer-pricing documentation requirements (content, thresholds, deadlines, penalty-protection rules) against the relevant tax authority and the latest OECD Transfer Pricing Guidelines before relying on it.*
