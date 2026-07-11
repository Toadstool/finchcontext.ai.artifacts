# Build an SEC Filing Brief (10-K / 10-Q / 8-K)

## Skill: Convert an SEC periodic or current report into an item-keyed brief with period-over-period deltas

**Region:** United States
**Category:** Reporting — SEC / EDGAR (filing analysis)
**Does:** Takes a filed Form 10-K, 10-Q or 8-K (EDGAR text or extracted PDF), optionally with the prior comparable filing, and produces an **item-keyed brief** — filer header, per-Item summaries following the form's own Item numbering, headline financials recomputed from the statements, MD&A and risk-factor **deltas** versus the prior filing, and 8-K trigger-item identification — for IR, board, credit or competitive review.
**Standard:** SEC Forms 10-K / 10-Q (Regulation S-K items) · Form 8-K item numbering

> The brief reports **what the filing discloses, keyed to its Item numbers**, with every statement anchored (Item/page). Figures are recomputed from the filing's own statements — never from memory or outside data; the AI adds no valuation, no investment view, and no materiality judgement beyond what the filer states. If the filing text is partial (e.g. exhibits not supplied), the gaps are listed, not filled.

---

## When this applies

- A watched company files: the team needs the substance and what *changed* the same day.
- Board/IR packs summarising the company's own filing; credit or counterparty reviews of a customer's 10-K.
- Building a quarter-over-quarter register of risk-factor and MD&A drift.

---

## Input data required

| Group | Fields |
|---|---|
| Filing | the full filing text (EDGAR HTML→text or PDF text), with form type, filer, CIK, period, filing date |
| Prior filing (optional) | the prior comparable filing (prior 10-K, or prior-quarter 10-Q) — enables the delta sections |
| Focus (optional) | audience and angle: IR, credit, competitive, board — reorders emphasis, never content |

If the form type or period can't be confirmed from the header, **ask**. Without the prior filing, emit the brief with `deltas: prior filing not supplied` — never reconstruct the prior period from memory.

---

## Conversion procedure

1. **Read the header** — filer name, CIK, form type, period covered, filing date, fiscal-year end; for 10-K/10-Q note auditor (10-K) and any amendment marker (`/A`).
2. **Key the content to Items** — walk the form's own Item structure (see code tables) and summarise each present Item in 1–4 sentences with page/section anchors; mark Items incorporated by reference and where they point.
3. **Recompute headline financials** — from the statements in the filing: revenue, operating and net income, EPS as stated, cash and total debt, operating cash flow; recompute YoY/QoQ percentage changes from the filing's own comparative columns and show the arithmetic.
4. **Delta the risk factors** (10-K, and 10-Q Part II Item 1A) — against the prior filing: added, removed, and materially reworded factors, quoting the changed language; count unchanged ones.
5. **Delta the MD&A** — new drivers/headwinds the filer names, guidance or trend-language changes, liquidity and covenant statements that changed; each with both filings' anchors.
6. **For 8-K: identify the trigger Item(s)** — map the disclosed events to 8-K Item numbers, summarise each event with its stated facts and dates, and list exhibits (e.g. press release 99.1). **Emit** the brief and **validate**.

---

## Source → brief field map

| From the filing | → Brief element |
|---|---|
| Cover page / EDGAR header | `header{ filer, cik, form, period, filed, fye }` |
| Each present Item | `items[]` → `{ item, title, summary, ref }` |
| Financial statements (comparative columns) | `financials{}` + recomputed deltas |
| Item 1A vs prior Item 1A | `riskDeltas{ added[], removed[], reworded[], unchangedCount }` |
| MD&A vs prior MD&A | `mdaDeltas[]` → `{ change, thisRef, priorRef }` |
| 8-K events | `items[]` keyed to 8-K Item numbers + `exhibits[]` |
| Missing sections/exhibits | `gaps[]` |

---

## Worked example (end-to-end)

### Input — 10-Q excerpts + prior-quarter comparison points

```
FORM 10-Q — Kestrel Foods Ltd — CIK 0001845522 — Quarterly period ended
June 28, 2026 — filed August 6, 2026. FYE: Dec.

Part I, Item 1 (p.4): Net sales Q2-26 $412.6M (Q2-25: $377.9M). Operating
income $38.1M (Q2-25: $41.5M). Diluted EPS $0.51 (Q2-25: $0.57).
Cash $88.2M; total long-term debt $310.0M (p.6).
Part I, Item 2 MD&A (p.19): "Sales growth was driven by the cold-chain
segment (+18%), partially offset by a 9% input-cost increase in packaging
we do not expect to fully recover through pricing until Q4."
Part II, Item 1A (p.31): Adds a new risk factor: "Concentration of cold-chain
revenue with two national grocery customers." States: other risk factors
unchanged from the 2025 Form 10-K.

Prior 10-Q (Q1-26): MD&A attributed growth to "broad-based demand"; no
customer-concentration risk factor; packaging costs described as "stable".
```

### After extraction + normalization (intermediate)

```json
{
  "header": { "filer": "Kestrel Foods Ltd", "cik": "0001845522", "form": "10-Q",
              "period": "2026-06-28", "filed": "2026-08-06", "fye": "December" },
  "financials": {
    "netSales":   { "q": 412600000, "prior": 377900000, "delta": "+9.2% (recomputed: 412.6/377.9 − 1)" },
    "opIncome":   { "q": 38100000,  "prior": 41500000,  "delta": "−8.2% (recomputed)" },
    "dilutedEPS": { "q": 0.51, "prior": 0.57, "delta": "−10.5% (recomputed)" },
    "cash": 88200000, "ltDebt": 310000000
  },
  "riskDeltas": { "added": [ { "factor": "Concentration of cold-chain revenue with two national grocery customers", "ref": "Item 1A p.31" } ],
                  "removed": [], "reworded": [], "unchangedCount": "balance unchanged per filer statement" },
  "mdaDeltas": [
    { "change": "Growth driver narrowed: 'broad-based demand' (Q1) → cold-chain segment +18% (Q2).", "thisRef": "Item 2 p.19", "priorRef": "Q1-26 MD&A" },
    { "change": "Packaging costs: 'stable' (Q1) → +9%, recovery via pricing not expected until Q4.", "thisRef": "Item 2 p.19", "priorRef": "Q1-26 MD&A" }
  ]
}
```

### Output — filing brief (markdown)

```markdown
# SEC Filing Brief — Kestrel Foods Ltd · Form 10-Q · period ended 2026-06-28 (filed 2026-08-06)

**Headline (recomputed from Part I Item 1):** Net sales $412.6M, **+9.2%** YoY;
operating income $38.1M, **−8.2%**; diluted EPS $0.51, **−10.5%**. Cash $88.2M;
LT debt $310.0M. Growth is narrowing to one segment while margins compress.

## Items (Part I)
- **Item 1 — Financial statements** (p.4): comparatives as above; arithmetic:
  412.6/377.9−1 = +9.18%; 38.1/41.5−1 = −8.19%; 0.51/0.57−1 = −10.5%.
- **Item 2 — MD&A** (p.19): cold-chain +18% drives sales; 9% packaging-cost
  inflation unrecovered until Q4 per filer.

## Risk-factor delta vs Q1-26 (Part II Item 1A, p.31)
- **Added:** customer-concentration risk — two national grocery customers in
  cold-chain. **Removed:** none. Balance stated unchanged from 2025 10-K.

## MD&A delta vs Q1-26
| Change | This filing | Prior |
|---|---|---|
| Growth driver narrowed to cold-chain (+18%) from "broad-based demand" | Item 2 p.19 | Q1 MD&A |
| Packaging costs "stable" → +9%, pricing recovery deferred to Q4 | Item 2 p.19 | Q1 MD&A |

**Gaps:** exhibits and notes not supplied — segment detail not briefed.
```

Normalisations shown: `$412.6M` → `412600000` internally; every delta **recomputed with the arithmetic shown**; risk/MD&A changes quote both filings with anchors; the new risk factor is reported as the filer frames it, with no added materiality judgement.

---

## Document structure

```
sec-filing-brief v1
├── header       filer, CIK, form, period, filed, FYE (+ /A marker)  — mandatory
├── headline     3–4 sentences, recomputed figures only              — mandatory
├── items[]      per form-Item summary with anchors                  — mandatory
├── financials   stated + recomputed deltas (arithmetic shown)       — 10-K/10-Q
├── riskDeltas   added / removed / reworded vs prior                 — when prior supplied
├── mdaDeltas[]  change + both anchors                               — when prior supplied
├── exhibits[]   number + description                                — 8-K, or as listed
└── gaps[]       sections/exhibits not supplied                      — mandatory (may be empty)
```

---

## Code tables

### Form 10-K Items (key ones briefed)

| Item | Content |
|---|---|
| 1 / 1A / 1B / 1C | Business / Risk factors / Unresolved staff comments / Cybersecurity |
| 2 / 3 | Properties / Legal proceedings |
| 5 | Market for common equity |
| 7 / 7A | MD&A / Quantitative & qualitative market risk |
| 8 | Financial statements & supplementary data |
| 9A | Controls and procedures (ICFR conclusion) |
| 10–14 | Governance, compensation, ownership (often incorporated by reference to the proxy — record the pointer) |

### Form 10-Q structure

| Part / Item | Content |
|---|---|
| I: 1 / 2 / 3 / 4 | Financials / MD&A / Market risk / Controls |
| II: 1 / 1A / 2 / 5 / 6 | Legal / Risk-factor updates / Unregistered sales & buybacks / Other / Exhibits |

### Form 8-K trigger Items (most common)

| Item | Event |
|---|---|
| 1.01 / 1.02 | Material agreement entered / terminated |
| 2.02 | Results of operations (earnings release) |
| 4.01 / 4.02 | Auditor change / Non-reliance on prior financials (restatement) |
| 5.02 | Director/officer departures & appointments |
| 5.07 | Shareholder vote results |
| 7.01 / 8.01 | Reg FD disclosure / Other events |
| 9.01 | Exhibits (e.g. 99.1 press release) |

---

## Calculation rules

- **Recompute every delta** from the filing's own comparative columns; show the arithmetic (`412.6/377.9 − 1 = +9.18%`). A delta the filer states that fails recomputation is flagged, with both values shown.
- **Filing figures only** — no outside data, consensus, or market prices; the `focus` input reorders emphasis but never imports content.
- Report EPS exactly as stated (basic/diluted, GAAP/non-GAAP as labelled); non-GAAP measures always carry the filer's label and reconciliation anchor.
- Amounts normalised to numbers + `USD` internally, rendered in the filing's own units ($M) for readability; dates `YYYY-MM-DD`.
- Incorporation by reference is recorded as a pointer (e.g. "Items 10–14 → 2026 proxy"), never summarised from memory of the referenced document.

---

## Validation checklist

- [ ] Header complete: filer, CIK, form type (incl. `/A`), period, filed date, FYE; form confirmed with the user if ambiguous
- [ ] Every present Item briefed under the form's own numbering with anchors; incorporations by reference recorded as pointers
- [ ] All headline figures and deltas recomputed with arithmetic shown; recomputation failures flagged with both values
- [ ] Risk-factor and MD&A deltas quote or anchor both filings; sections skipped when the prior filing wasn't supplied are marked, not reconstructed
- [ ] 8-K events mapped to trigger Item numbers; exhibits listed
- [ ] No valuation, recommendation or materiality judgement beyond the filer's own statements; gaps listed

*Last updated: 2026-07-05 — Regulation S-K item requirements evolve; verify the form's current item list against the SEC's instructions for filings after this date.*
