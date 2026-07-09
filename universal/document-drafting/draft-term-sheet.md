# Draft a Term Sheet / Letter of Intent (LOI)

## Skill: Convert agreed commercial terms into a ready-to-review non-binding term sheet

**Region:** Global (jurisdiction-neutral structure; worked example US-flavoured)
**Category:** Document Drafting (commercial contracts)
**Does:** Takes the commercial terms the parties have provisionally agreed and produces a **professional first draft of a term sheet / letter of intent** — the parties, the transaction structure, price/consideration with its build-up, key conditions, exclusivity and confidentiality, and a clear **binding-vs-non-binding** section — so the parties can align before spending on definitive documents.
**Standard:** house schema `deal-doc v1` (adds the commercial figures to the shared Deal Facts register; every derived total recomputed)

> This skill drafts a **non-binding** term sheet by default; only the clauses expressly named as binding (typically confidentiality, exclusivity, expenses and governing law) create obligations. The output is a **draft for review by counsel**, not legal advice. The AI **recomputes every derived figure** (totals, per-unit prices, earn-out caps) from its components and **never invents** a price, a party, a date or a condition — missing terms stop the run with a question.

---

## When this applies

- Recording the heads of terms for an acquisition, investment, partnership, financing or major services deal before drafting the definitive agreement.
- Step 2 of the **commercial deal papering** set: it inherits the parties, effective date and governing law from the NDA's Deal Facts register and **adds the money** the services agreement and authorizing resolution will reference.
- Any "let's write down what we agreed" moment where the binding/non-binding line must be explicit.

---

## Input data required

| Group | Fields |
|---|---|
| Parties | inherited from the Deal Facts register, or supplied: legal names, entity types, defined terms, roles (buyer/seller, investor/company, customer/provider) |
| Transaction | structure (asset/equity purchase, investment, services engagement, JV), a one-line description |
| Consideration | total price or fee; its components (cash at close, deferred, earn-out, equity); payment timing |
| Key terms | conditions to closing/signing; key reps or covenants the parties want flagged; assumed liabilities if any |
| Process terms | exclusivity/no-shop period; expense allocation; target signing/closing dates; due-diligence scope |
| Binding scope | which clauses are binding (default: confidentiality, exclusivity, expenses, governing law); everything else non-binding |
| Governing law | inherited or supplied |

If the consideration, the parties, or the binding/non-binding split are missing, **ask**. A term sheet whose price or binding scope is guessed is worse than none.

---

## Drafting procedure

1. **Read the source** — commercial terms plus, if present, the `deal-doc v1` register from the NDA. Reuse the parties, effective date and governing law **unchanged**.
2. **Extract the consideration build-up** — list every component (cash at close, deferred, earn-out, equity) with its amount and timing.
3. **Recompute the total** — total consideration = sum of components; flag any mismatch with a stated headline figure rather than adopting either blindly. Recompute per-unit and capped figures (e.g. earn-out maximum).
4. **Fix the binding scope** — mark each clause binding or non-binding; default only confidentiality, exclusivity, expenses and governing law to binding. Put the binding/non-binding statement in its own numbered section.
5. **Assemble the draft** — fill the template in order, using the register's defined terms.
6. **Emit the output** — the term sheet in markdown, then **validate**. Close with the arithmetic shown and a list of every open term.

---

## Source → term-sheet field map

| From the terms | → Section |
|---|---|
| Parties & roles | Header + § Parties |
| Structure + description | § Transaction |
| Consideration components | § Consideration (table + build-up) |
| Payment timing | § Payment terms |
| Conditions | § Conditions to closing |
| Flagged reps/covenants | § Key terms |
| Exclusivity period | § Exclusivity (binding) |
| Expense allocation | § Expenses (binding) |
| Confidentiality reference | § Confidentiality (binding) |
| Target dates | § Timetable |
| Binding scope | § Binding effect |
| Governing law | § Governing law (binding) |

---

## Worked example (end-to-end)

### Input — agreed terms (pasted), Deal Facts register carried from the NDA

```
[Deal Facts register: Company = Northwind Analytics, Inc. (buyer);
 Partner = Cedar Grove Retail LLC (seller of a data asset);
 governing law = Delaware; effective date 2026-07-15]

Transaction: Company to acquire Partner's retail-analytics dataset and the
  two-person team that maintains it (asset purchase).
Consideration: $2,000,000 cash at closing; $500,000 deferred, paid 12 months
  after closing; earn-out of up to $750,000 tied to FY2027 renewal revenue.
Headline price quoted to the board: "$3.25M".
Exclusivity: 60 days no-shop from signing this term sheet.
Expenses: each party bears its own.
Conditions: satisfactory due diligence; transfer of the two key employees;
  consent of Partner's members.
Target signing: 2026-09-15. Binding: confidentiality, exclusivity, expenses,
  governing law only.
```

### After extraction + recompute (intermediate)

```json
{
  "consideration": {
    "cashAtClose": 2000000,
    "deferred": { "amount": 500000, "when": "12 months after closing" },
    "earnOutMax": 750000,
    "computedMax": 3250000,
    "headlineQuoted": 3250000,
    "reconciles": true
  },
  "exclusivityDays": 60,
  "conditions": ["due diligence", "transfer of two key employees", "member consent"],
  "targetSigning": "2026-09-15",
  "binding": ["confidentiality", "exclusivity", "expenses", "governingLaw"]
}
```

### Output — term sheet (markdown)

```markdown
# NON-BINDING TERM SHEET — Acquisition of Retail-Analytics Dataset

**Dated:** July 15, 2026
**Buyer:** Northwind Analytics, Inc., a Delaware corporation ("Buyer")
**Seller:** Cedar Grove Retail LLC, a California limited liability company ("Seller")

This term sheet summarizes the principal terms on which Buyer proposes to
acquire from Seller the assets described below. Except for the Sections
expressly stated to be binding in Section 9, this term sheet is **non-binding**
and creates no obligation to proceed.

## 1. Transaction
Buyer will purchase Seller's retail-analytics dataset and related maintenance
team (the "Assets") in an asset purchase (the "Transaction").

## 2. Consideration
Total consideration of up to **$3,250,000**, comprising:
| Component | Amount | Timing |
|---|---|---|
| Cash at closing | $2,000,000 | at Closing |
| Deferred payment | $500,000 | 12 months after Closing |
| Earn-out (maximum) | $750,000 | on achievement of FY2027 renewal-revenue targets |

Maximum total = $2,000,000 + $500,000 + $750,000 = **$3,250,000**.

## 3. Conditions to Closing
Closing is conditioned on (a) Buyer's satisfactory completion of due
diligence; (b) transfer of the two key employees; and (c) the consent of
Seller's members.

## 4. Timetable
The parties will target signing a definitive agreement by September 15, 2026.

## 5. Exclusivity (binding)
For sixty (60) days from the date of this term sheet, Seller will not
solicit, negotiate or accept any competing offer for the Assets.

## 6. Expenses (binding)
Each party bears its own expenses in connection with the Transaction.

## 7. Confidentiality (binding)
This term sheet and the negotiations are Confidential Information under the
Mutual Non-Disclosure Agreement between the parties dated July 15, 2026.

## 8. Governing Law (binding)
This term sheet is governed by the laws of the State of Delaware.

## 9. Binding Effect
Only Sections 5 (Exclusivity), 6 (Expenses), 7 (Confidentiality) and 8
(Governing Law) are binding. All other provisions are an expression of intent
only and create no obligation unless and until set out in a definitive
written agreement signed by both parties.

Agreed as an accurate summary of the parties' current intent:

NORTHWIND ANALYTICS, INC.            CEDAR GROVE RETAIL LLC
By: ____________________             By: ____________________
```

Recompute note: maximum total **recomputed** as 2,000,000 + 500,000 + 750,000 = 3,250,000, which reconciles with the "$3.25M" quoted to the board (`reconciles: true`). Had they differed, the draft would show both and flag the gap rather than printing one.

---

## Document structure

```
Term sheet (deal-doc v1)
├── Header              date, buyer/seller with entity types      — mandatory
├── Non-binding legend  up-front statement of non-binding nature  — mandatory, first
├── §1 Transaction      structure + asset/target description      — mandatory
├── §2 Consideration    component table + recomputed total        — mandatory
├── §3 Conditions       conditions to closing/signing             — mandatory
├── §4 Timetable        target signing/closing dates              — optional
├── §5 Exclusivity      no-shop period                            — binding
├── §6 Expenses         allocation                                — binding
├── §7 Confidentiality  ties to the NDA                           — binding
├── §8 Governing law                                              — binding
├── §9 Binding effect   the explicit binding/non-binding split    — mandatory
└── Signature lines     acknowledgement of intent                 — mandatory
```

---

## Code tables

### Consideration component types

| Component | Meaning |
|---|---|
| `cashAtClose` | paid at Closing |
| `deferred` | fixed sum paid later on a stated date/trigger |
| `earnOut` | contingent, capped; state the **maximum** in the total and label it "up to" |
| `equity` | shares/units issued; state count and basis, not a guessed valuation |
| `assumedLiabilities` | liabilities the buyer takes on; net against price only if the parties say so |

### Default binding clauses

| Clause | Binding by default? |
|---|---|
| Confidentiality | yes |
| Exclusivity / no-shop | yes |
| Expenses | yes |
| Governing law | yes |
| Everything else | **no** — non-binding unless the user elects otherwise |

---

## Calculation rules

- **Total consideration = sum of its components**, recomputed from the listed amounts; contingent components (earn-out) enter at their **maximum** and the total is labelled "up to". Show the arithmetic in a closing note.
- If a headline price was quoted, **reconcile** it against the recomputed total; on mismatch, show both and flag — never overwrite one with the other.
- Per-unit or per-share figures recomputed from totals and counts; never copy a printed per-unit figure without checking it against the total.
- Money with explicit unit and currency; dates long-form in the body, ISO in the register.

---

## Validation checklist

- [ ] Non-binding nature stated up front **and** in a dedicated Binding Effect section that lists exactly which clauses bind
- [ ] Parties, entity types and governing law identical to the Deal Facts register (NDA)
- [ ] Consideration shown as a component table; total **recomputed** from components and labelled "up to" where contingent
- [ ] Any quoted headline price reconciled against the recomputed total; mismatch flagged
- [ ] Conditions to closing enumerated; none invented
- [ ] Exclusivity, expenses, confidentiality, governing law present and marked binding
- [ ] No invented parties, prices, dates or conditions; every open term listed in the closing note
- [ ] Output labelled a draft for legal review, not legal advice

*Last updated: 2026-07-09 — verify the house term-sheet template and confirm which clauses the parties intend to be binding before circulating.*
