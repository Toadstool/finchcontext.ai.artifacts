# Parse a Schedule K-1 into a Structured Investor Dataset

## Skill: Convert a Schedule K-1 (Form 1065 / 1120-S) into structured JSON

**Region:** United States
**Category:** Business Tax — Schedule K-1 Data Extraction (1065 / 1120-S)
**Does:** Takes a Schedule K-1 (extracted PDF text of the form plus its statements/footnotes) and produces a **structured investor dataset** — entity and partner/shareholder identity, every box with its code breakdown (including box 20 / box 17 code soup and the 199A statement), capital-account roll-forward with the reconciliation **recomputed** — ready to load into a tax workpaper or aggregate across a K-1 stack.
**Standard:** IRS Schedule K-1 (Form 1065) and (Form 1120-S), current-year layout and code lists

> The AI extracts and reconciles; it does not decide how items are used on the recipient's return (basis limits, passive rules, state sourcing are preparer judgments). K-1 packages hide half their content in **attached statements** — a box that says `STMT` is a pointer, and the dataset is incomplete until the statement values are captured. The capital-account roll-forward must recompute: beginning + contributions + income − distributions − withdrawals = ending; a mismatch is flagged, never smoothed.

---

## When this applies

- Funds, family offices and preparers re-keying stacks of K-1s each spring into workpapers or software.
- Aggregating multiple K-1s for one investor (totals by box across partnerships).
- The consumption-side complement of the 1065/1120-S build skills. Not for 1041 K-1s (similar shape, different boxes — flag, don't force).

---

## Parsing procedure

1. **Read the source.** Accept the K-1's extracted text (and its statement pages). Identify the form flavor — 1065 (partner) vs 1120-S (shareholder) — from the header; the box maps differ.
2. **Extract Part I/II identity** — entity EIN/name, partner/shareholder SSN-EIN/name, partner type (general/limited, domestic/foreign), and the **1065-only** Part II items: profit/loss/capital percentages (beginning + ending), share of liabilities by tier (recourse / qualified nonrecourse / nonrecourse, beginning + ending).
3. **Extract Part III boxes** — every populated box with amount; where a box carries **codes** (1065 box 11, 13, 20; 1120-S box 12, 17), capture each code-amount pair.
4. **Chase every `STMT`** — pull the statement detail into the matching node: the **199A/QBI statement** (per-activity: QBI, W-2 wages, UBIA, REIT dividends), foreign-tax (K-3 pointer), disallowed 163(j), state apportionment footnotes.
5. **Recompute the capital account (1065 item L)** — beginning + capital contributed + current-year increase (decrease) − withdrawals/distributions = ending; verify the tax-basis method note.
6. **Normalize** — negatives from parentheses, amounts to cents, dates to ISO, codes uppercased.
7. **Emit the dataset** with an `unmapped[]` list for anything unrecognized (never silently dropped), and run the checklist.

---

## Source → dataset field map

| From the K-1 | → dataset field |
|---|---|
| Part I: entity EIN / name / address | `entity.*` |
| Part II: recipient TIN / name / type | `recipient.*` |
| Profit/loss/capital % (1065) | `ownership.{profit,loss,capital}.{begin,end}` |
| Liabilities share (1065, item K) | `liabilities.{recourse,qualifiedNonrecourse,nonrecourse}` |
| Box 1 ordinary business income | `boxes.ordinaryBusinessIncome` |
| Box 2 net rental real estate | `boxes.netRentalRealEstate` |
| Interest / dividends / royalties / cap gains | `boxes.{interest,ordinaryDividends,qualifiedDividends,royalties,netShortTermGain,netLongTermGain}` |
| Box 13 / 12 deductions (coded) | `boxes.deductions[{code,amount,statement}]` |
| Box 19 / 16 distributions | `boxes.distributions[{code,amount}]` |
| Box 20 / 17 other info (coded) | `boxes.otherInfo[{code,amount,statement}]` |
| 199A statement | `statements.qbi[]` per activity |
| Item L capital account | `capitalAccount.*` (+ recomputed check) |

---

## Worked example (end-to-end)

### Input — K-1 (1065) extracted text (abridged)

```
Schedule K-1 (Form 1065) 2025. Partnership: Example Growth Partners LP, EIN 83-1234567.
Partner: Jane Q Public, SSN 987-65-4321, Limited partner, Domestic.
Profit 2.5% / 2.5%; Loss 2.5% / 2.5%; Capital 2.4% / 2.5%.
Partner's share of liabilities: nonrecourse beginning 120,000 ending 135,000.
Box 1: 48,200. Box 5 interest: 1,150. Box 9a net LT capital gain: 22,400.
Box 13 code W: 3,000 (STMT: investment management fees).
Box 19 code A distributions: 30,000. Box 20 codes: A 1,150; Z STMT.
Statement A - QBI (Box 20Z): Ordinary income 48,200; W-2 wages 210,000; UBIA 1,540,000.
Item L: Beginning 310,500; contributions 0; current year net income 71,750;
distributions (30,000); ending 352,250. Tax basis method: yes.
```

### Output — structured K-1 dataset

```json
{
  "form": "1065-K1",
  "taxYear": 2025,
  "entity": { "name": "Example Growth Partners LP", "ein": "831234567" },
  "recipient": { "name": "Jane Q Public", "tin": "987654321", "partnerType": "limited", "domestic": true },
  "ownership": { "profit": { "begin": 2.5, "end": 2.5 }, "loss": { "begin": 2.5, "end": 2.5 }, "capital": { "begin": 2.4, "end": 2.5 } },
  "liabilities": { "nonrecourse": { "begin": 120000, "end": 135000 } },
  "boxes": {
    "ordinaryBusinessIncome": 48200,
    "interest": 1150,
    "netLongTermGain": 22400,
    "deductions": [{ "code": "W", "amount": 3000, "statement": "investment management fees" }],
    "distributions": [{ "code": "A", "amount": 30000 }],
    "otherInfo": [
      { "code": "A", "amount": 1150, "meaning": "investment income" },
      { "code": "Z", "amount": null, "statement": "qbi" }
    ]
  },
  "statements": {
    "qbi": [{ "activity": "Example Growth Partners LP", "qbi": 48200, "w2Wages": 210000, "ubia": 1540000 }]
  },
  "capitalAccount": {
    "method": "tax_basis",
    "beginning": 310500,
    "contributions": 0,
    "currentYearNet": 71750,
    "distributions": -30000,
    "endingReported": 352250,
    "endingRecomputed": 352250,
    "matches": true,
    "note": "current-year net 71,750 = box 1 48,200 + box 5 1,150 + box 9a 22,400"
  },
  "unmapped": []
}
```

*Normalisation notes:* EIN/SSN hyphens stripped (`83-1234567` → `831234567`, `987-65-4321` → `987654321`); parenthesized `(30,000)` → **−30,000**; the box 20 code Z `STMT` pointer resolves to the QBI statement node; the capital roll-forward **recomputes**: 310,500 + 0 + 71,750 − 30,000 = **352,250 = reported** ✓, and the current-year net itself re-derives from the income boxes (48,200 + 1,150 + 22,400 = 71,750).

---

## Dataset structure

```
K-1 dataset
├── form + taxYear
├── entity / recipient identity
├── ownership % + liabilities (1065)
├── boxes (scalars + coded arrays: deductions, credits, distributions, otherInfo)
├── statements (qbi[], foreignTax/K-3 pointer, 163(j), state footnotes)
├── capitalAccount (roll-forward + recomputed check)
└── unmapped[] (anything unrecognized — surfaced, not dropped)
```

---

## Code tables

### 1065 vs 1120-S box equivalents (selection)

| Item | 1065 box | 1120-S box |
|---|---|---|
| Ordinary business income | 1 | 1 |
| Interest income | 5 | 4 |
| Net LT capital gain | 9a | 8a |
| Section 179 | 12 | 11 |
| Other deductions (coded) | 13 | 12 |
| Credits | 15 | 13 |
| Distributions | 19 | 16 |
| Other information (coded) | 20 | 17 |
| AMT items | 17 | 15 |

### High-frequency box 20 codes (1065)

| Code | Meaning |
|---|---|
| `A` | Investment income |
| `B` | Investment expenses |
| `N` | Business interest expense (163(j)) |
| `Z` | Section 199A (QBI) — always a statement |
| `AH` | Other / additional information |

---

## Calculation rules

- **Capital roll-forward** (item L): beginning + contributions + current-year net − distributions/withdrawals = ending. Recompute; flag a mismatch with both figures.
- **Current-year net** should re-derive from the Part III income/loss boxes for simple cases; where it can't (Section 743(b), book-ups), keep the reported figure and note why.
- **Aggregation across K-1s**: sum per box **per code**; QBI aggregates per activity, never blended across entities.
- Percentages and liability shares carry beginning **and** ending values.

---

## Validation checklist

- [ ] Form flavor identified (1065 vs 1120-S) and the right box map applied
- [ ] Every populated box captured; coded boxes as code-amount pairs
- [ ] Every `STMT` pointer resolved into the dataset — no dangling references
- [ ] Capital account recomputed and matching (or mismatch flagged with both values)
- [ ] Negatives, cents and identifiers normalized; nothing landed in `unmapped` silently
- [ ] K-3 presence noted when foreign items exist
- [ ] Reminder: usage on the recipient's return (basis, at-risk, passive) is preparer judgment

*Last updated: 2026-09-27 — box numbers and code lists shift by tax year; verify against the current Schedule K-1 instructions (1065 and 1120-S) before mapping.*
