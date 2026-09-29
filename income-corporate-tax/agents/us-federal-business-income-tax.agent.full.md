# Agent: United States Federal Business Income Tax Agent

Complex, multi-step Federal Business Income Tax process for United States: the annual entity-return cycle — partnership, corporate and exempt-organization e-files (1065, 1120, 1120-S, 990) built from the books, K-1 data extraction on the investor side, and the Delaware franchise report that closes the entity's annual state duty. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Federal Business Income Tax  
**Skill steps:** 6  
**Agent ID:** `d86a6c6d-ba81-507d-a720-753340effe35`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Federal Business Income Tax cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build IRS Form 1065 E-File (Partnership MeF XML); Parse a Schedule K-1 into a Structured Dataset; Build IRS Form 1120 E-File (Business MeF XML); Build IRS Form 1120-S E-File (Business MeF XML); Build IRS Form 990 E-File (Exempt Org MeF XML); Build the Delaware Annual Franchise Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build IRS Form 1065 E-File (Partnership MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f0268e47-bed8-4df9-99fc-ba558378c76e`

Convert partnership books and per-partner allocations into a Form 1065 (U.S. Return of Partnership Income) Partnership MeF XML with Schedule K and per-partner Schedule K-1 — distributive-share allocation (ΣK-1 = K), separately-stated items, tax-basis capital accounts, M-1/M-3, BBA representative, deadlines, and a worked example

**Full skill instructions — Build IRS Form 1065 E-File (Partnership MeF XML):**

# Build IRS Form 1065 E-File (Partnership MeF XML)

## Skill: Convert partnership books into a Form 1065 + Schedule K-1 MeF XML return

**Region:** United States
**Category:** Business Tax
**Does:** Takes a partnership's books and per-partner allocations and maps them onto the IRS Partnership Modernized e-File (MeF) XML schema for **Form 1065, *U.S. Return of Partnership Income***, including **Schedule K** (total partnership items) and a **Schedule K-1** for each partner.
**System:** IRS Partnership MeF (Pub. 4163 / Pub. 4164)

> Form 1065 is an **information return** — the partnership itself generally pays no income tax; income/loss **passes through** to partners via Schedule K-1. The MeF schema set is **tax-year-specific**; element names below follow Form 1065 / Schedule K / K-1 structure, not verbatim XSDs. Partnerships with **more than 100 partners** must e-file; many others e-file by choice through an approved provider.

---

## When e-filing applies

- Form 1065 is due the **15th day of the 3rd month** after year-end — **March 15** for calendar-year partnerships (rolls to the next business day on a weekend/holiday).
- **Form 7004** gives an automatic 6-month extension.
- The partnership must furnish each partner their **Schedule K-1** by the filing deadline. Under the **BBA centralized partnership audit regime**, the return designates a **Partnership Representative** (and reports adjustments via AAR/Form 8082 where applicable).

---

## Input data required

| Group | Fields |
|---|---|
| Filer | EIN, name, address, tax year, principal business activity/code, number of partners |
| Income | gross receipts, COGS (Form 1125-A), ordinary business income, other income |
| Deductions | salaries/wages, guaranteed payments, rent, taxes, interest, depreciation (Form 4562), other |
| Schedule K | ordinary income, rental income, interest/dividends, capital gains, §1231, §179, credits, foreign items, distributions, self-employment earnings |
| Per partner | name, TIN, address, entity type, profit/loss/capital %, beginning/ending capital account, K-1 box allocations |
| Schedules | L (balance sheet), M-1 or **M-3**, M-2 (partners' capital accounts) |

---

## Structure (Form 1065 → XML)

```
Page 1
  Lines 1–8     Income (receipts → COGS → gross profit → +other → total income)
  Lines 9–21    Deductions → ordinary business income (loss) Line 22
Schedule B      Other information (partnership questions, ownership, BBA election)
Schedule K      Partners' DISTRIBUTIVE SHARE items (totals for all partners)
Schedule K-1    Per-partner share of every Schedule K line  (one per partner)
Schedule L      Balance sheet per books
Schedule M-1    Reconciliation of book income to return income (M-3 if required)
Schedule M-2    Analysis of partners' capital accounts
```

---

## Calculation rules

- **The sum of all Schedule K-1s must equal Schedule K** for every line — each partner's K-1 box is their **distributive share** of the corresponding Schedule K total, allocated per the partnership agreement (profit/loss/special allocations).
- **Ordinary business income (Line 22)** flows to Schedule K Line 1; separately-stated items (capital gains, §1231, §179, interest, credits, foreign) bypass Line 22 and appear on their own Schedule K lines so they keep their character at the partner level.
- **Schedule M-3** is required when total assets ≥ **$10 million** (or other tests); otherwise M-1. **Schedule M-2** must reconcile partners' capital accounts (beginning + contributions + income − losses − distributions = ending), reported on a **tax basis**.
- Guaranteed payments are deductible by the partnership and separately stated to partners.

---

## Worked example (two equal partners)

Ordinary business income $400,000; long-term capital gain $50,000; two partners at 50/50:

```
Form 1065 Line 22   400000   Ordinary business income
Schedule K Line 1   400000   Ordinary business income (loss)
Schedule K Line 9a   50000   Net long-term capital gain
  K-1 Partner A: Box 1 = 200000 ; Box 9a = 25000
  K-1 Partner B: Box 1 = 200000 ; Box 9a = 25000
  (ΣK-1 Box 1 = 400000 = Schedule K Line 1 ✓ ; ΣK-1 Box 9a = 50000 = K Line 9a ✓)
```

The figures are emitted as the IRS1065 element set inside the MeF ReturnData, with one Schedule K and N Schedule K-1 elements plus L/M-1/M-2, wrapped for MeF transmission.

---

## Validation checklist

- [ ] Correct **tax year** and current-year Partnership MeF (1065) schema set
- [ ] Filer EIN + name-control match; Partnership Representative (BBA) designated
- [ ] Ordinary income (Line 22) ties to Schedule K Line 1; separately-stated items on their own K lines
- [ ] **Σ of all Schedule K-1 amounts = Schedule K** for every line/box
- [ ] Each K-1 has partner TIN, entity type, profit/loss/capital %, and beginning/ending **tax-basis** capital
- [ ] Schedule L balances; M-1/M-3 reconciliation ties; M-2 capital roll-forward ties to ending capital
- [ ] **M-3 used if assets ≥ $10M / 100+ partner e-file mandate** considered
- [ ] K-1s furnished to partners; transmitted via approved MeF channel; deadline (Mar 15) met / 7004 filed

---

*Last updated: 2026-05-31 — 1065 MeF schemas, capital-account reporting, and thresholds change yearly; confirm element names, the tax-basis capital reporting rules, M-1/M-3 and e-file thresholds, BBA designations, and deadlines against current IRS Partnership MeF / Pub. 4163 guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Parse a Schedule K-1 into a Structured Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `d8e00448-aac8-4d64-93e9-130bd360744c`

Convert a Schedule K-1 (1065/1120-S) into structured JSON — every box and code pair, resolved STMT statements including 199A, and a recomputed capital-account roll-forward

**Full skill instructions — Parse a Schedule K-1 into a Structured Dataset:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Form 1120 E-File (Business MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fb5b742f-d38b-42fd-80d5-5d8a7f3c4476`

Convert C-corporation financials into a Form 1120 (U.S. Corporation Income Tax Return) Business MeF XML — income/deduction lines, Schedules C/J/K/L/M-1 or M-3, 21% tax computation, balance-sheet and book-to-tax reconciliation, e-file mandate thresholds, deadlines, and a worked example

**Full skill instructions — Build IRS Form 1120 E-File (Business MeF XML):**

# Build IRS Form 1120 E-File (Business MeF XML)

## Skill: Convert corporate financials into a Form 1120 MeF XML return

**Region:** United States
**Category:** Business Tax
**Does:** Takes a C corporation's books (income, deductions, balance sheet, and reconciliations) and maps them onto the IRS Business Modernized e-File (MeF) XML schema for **Form 1120, *U.S. Corporation Income Tax Return***, plus its common schedules (C, J, K, L, M-1/M-2 or M-3).
**System:** IRS Business MeF (Pub. 4163 / Pub. 4164)

> The 1120 MeF schema set is **tax-year-specific** and large (the base form plus dozens of attachable forms/schedules as their own XSDs). Element names below follow Form 1120 line/schedule structure, not verbatim XSD element names — map onto the **current** TY schema. Large corporations (generally **≥ $10M assets / 10+ returns**) are **required** to e-file; transmission is through an approved MeF provider or A2A with an EFIN/ETIN.

---

## When e-filing applies

- Form 1120 is the annual income-tax return for a **C corporation**. Calendar-year filers are due the **15th day of the 4th month** after year-end (**April 15**); fiscal-year filers the 15th day of the 4th month after their year-end. (A June 30 year-end has a different rule — verify.)
- **Form 7004** gives an automatic 6-month extension to file (not to pay).
- Related business returns share the MeF family: **1120-S** (S corp), **1120-F** (foreign), **1120-H** (HOA), **1120-REIT/-RIC**. Each has its own schema but the same transmission mechanics.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | EIN, name, address, tax year, incorporation date, total assets |
| Income | gross receipts, returns/allowances, COGS (Form 1125-A), dividends (Sch C), interest, rents, royalties, capital gain (Sch D), other income |
| Deductions | compensation of officers (1125-E), salaries, repairs, bad debts, rents, taxes, interest, charitable, depreciation (Form 4562), advertising, employee benefits, other |
| Tax & payments | taxable income, tax (Sch J, 21% flat), credits, estimated payments, prior overpayment |
| Schedules | L (balance sheet), M-1 or **M-3** (book-tax reconciliation), M-2 (retained earnings) |

---

## Structure (Form 1120 → XML)

```
Page 1
  Lines 1a–11   Income (gross receipts → COGS → gross profit → +dividends/interest/…)
  Lines 12–29   Deductions (officer comp, salaries, … depreciation, → total deductions)
  Line 30       Taxable income
  Line 31       Total tax (from Schedule J)
  Lines 32–37   Payments, estimated tax penalty, amount owed / overpayment
Schedule C      Dividends, inclusions, and special deductions
Schedule J      Tax computation (21% rate, credits, other taxes)
Schedule K      Other information (accounting method, ownership, etc.)
Schedule L      Balance sheet per books
Schedule M-1    Reconciliation of book income to taxable income  (M-3 if assets ≥ $10M)
Schedule M-2    Analysis of unappropriated retained earnings
```

---

## Calculation rules

- The **corporate tax rate is a flat 21%** (post-TCJA) applied to taxable income on Schedule J; subtract credits and add other taxes to reach total tax.
- **Schedule M-1/M-3** reconciles **book income to taxable income** — it must tie net income per books to Line 28/30; corporations with **total assets ≥ $10 million** must file **Schedule M-3** instead of M-1.
- **Schedule L** (balance sheet) must reflect the books; beginning/ending totals must balance (assets = liabilities + equity).
- COGS goes on **Form 1125-A**; depreciation on **Form 4562**; officer compensation on **Form 1125-E** — each attaches as its own schema within the return.
- Money is dollars (the schema carries whole-dollar or dollars-and-cents amounts per the form; follow the schema's type).

---

## Worked example (simplified)

C corp, gross receipts $5,000,000, COGS $3,000,000, operating deductions $1,200,000:

```
Line 1a/1c  5000000   Gross receipts
Line 2      3000000   COGS (Form 1125-A)
Line 3      2000000   Gross profit
Line 11     2000000   Total income
Line 27     1200000   Total deductions
Line 30      800000   Taxable income
Sched J      168000   Tax = 800000 × 0.21
Line 31      168000   Total tax
Line 35      168000   Amount owed (no estimated payments shown)
```

The figures are emitted as the IRS1120 element set inside the MeF ReturnData (ReturnHeader carries the EIN/tax-period/officer signature), with Schedules C/J/K/L/M-1 and any 1125-A/4562 attached as their schemas, wrapped for MeF transmission.

---

## Validation checklist

- [ ] Correct **tax year** and current-year Business MeF (1120) schema set
- [ ] Filer EIN + name-control match IRS records; tax period and signature (officer) present
- [ ] Income/deduction lines tie to the books; COGS on 1125-A, depreciation on 4562, officer comp on 1125-E
- [ ] Schedule J tax = taxable income × 21% (− credits + other taxes)
- [ ] Schedule L balances (assets = liabilities + equity); beginning ties to prior-year ending
- [ ] **M-3 used if total assets ≥ $10M**, else M-1; book-to-tax reconciliation ties out
- [ ] Estimated payments/overpayment applied; amount owed or refund correct
- [ ] Transmitted via approved MeF channel; Form 7004 filed if extending; deadline met

---

*Last updated: 2026-09-27 — 1120 MeF schemas and thresholds change yearly; confirm element names, the M-1/M-3 asset threshold, the current tax rate/credits, e-file mandate thresholds, and deadlines against current IRS Business MeF / Pub. 4163 guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS Form 1120-S E-File (Business MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `887cf023-d337-45aa-968a-33118ef97437`

Convert an S-corporation's books into Form 1120-S MeF XML — ordinary business income, Schedule K totals and per-shareholder K-1 allocations — for an authorized e-file provider

**Full skill instructions — Build IRS Form 1120-S E-File (Business MeF XML):**

# Build IRS Form 1120-S E-File (Business MeF XML)

## Skill: Convert an S-corporation's books into Form 1120-S MeF XML

**Region:** United States
**Category:** Business Tax — IRS Form 1120-S (S-Corporation, MeF / Modernized e-File)
**Does:** Takes an S-corporation's income statement, balance sheet and shareholder data and produces the **Form 1120-S** MeF XML — ordinary business income, separately stated items, the Schedule K totals, and per-shareholder Schedule K-1 allocations — ready for transmission through an IRS-authorized e-file provider.
**Standard:** IRS MeF Form 1120-S (with Schedules K and K-1), current tax-year schema

> The AI builds the return XML from your data; it does **not** transmit (MeF requires an authorized e-file provider / EFIN). Form 1120-S is due by the **15th day of the 3rd month** after year-end (March 15 for a calendar year), with a 6-month extension via Form 7004. The income/deduction lines flow to Schedule K, which must allocate exactly across the K-1s. Validate against the year's MeF schema before transmission.

---

## When this applies

- An S-corporation filing its annual federal income tax return and issuing K-1s to shareholders.
- Use it to compute ordinary business income, separately stated items, and per-shareholder allocations by ownership percentage.
- Not for a C-corporation (Form 1120, see `income-corporate-tax/skills/build-1120-mef-xml.md`) or a partnership (Form 1065, see `income-corporate-tax/skills/build-1065-mef-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept the income statement, balance sheet, and shareholder register (CSV/JSON/PDF text). Identify the EIN, tax year, and S-election details.
2. **Compute ordinary business income** (page 1) — gross receipts − COGS − deductions (excluding separately stated items).
3. **Separate the separately stated items** — those that flow directly to shareholders (e.g. rental income, interest, dividends, §179, charitable contributions).
4. **Build Schedule K** — total each ordinary and separately stated item.
5. **Allocate to Schedule K-1** per each shareholder's ownership percentage (pro-rata by shares × days).
6. **Emit** the MeF XML with the return, Schedule K, and one K-1 per shareholder.
7. **Validate** with the checklist — K-1 allocations sum to Schedule K.

---

## Source → 1120-S field map

| From the source | → 1120-S element |
|---|---|
| EIN | `ReturnHeader/Filer/EIN` |
| Tax year | `ReturnHeader/TaxPeriodBeginDt`/`EndDt` |
| Gross receipts | `IRS1120S/GrossReceipts` |
| Cost of goods sold | `IRS1120S/CostOfGoodsSold` |
| Ordinary business income | `IRS1120S/OrdinaryBusinessIncomeLossAmt` |
| Separately stated items | `IRS1120SScheduleK/*` |
| Shareholder + ownership % | `IRS1120SScheduleK1/*` |

---

## Worked example (end-to-end)

### Input — books + shareholders

```
EIN: 12-3456789, tax year 2025
Gross receipts: 2,000,000; COGS: 1,100,000; salaries/wages: 400,000; other deductions: 200,000
Separately stated: interest income 5,000
Shareholders: Alice 60%, Bob 40%
```

### After computation (intermediate)

```json
{
  "filer": { "ein": "123456789", "taxYear": 2025 },
  "ordinaryBusinessIncome": 300000.00,
  "scheduleK": { "ordinaryBusinessIncome": 300000.00, "interestIncome": 5000.00 },
  "k1": [
    { "shareholder": "Alice", "pct": 0.60, "ordinaryBusinessIncome": 180000.00, "interestIncome": 3000.00 },
    { "shareholder": "Bob", "pct": 0.40, "ordinaryBusinessIncome": 120000.00, "interestIncome": 2000.00 }
  ]
}
```

### Output — Form 1120-S MeF XML

```xml
<Return xmlns="http://www.irs.gov/efile" returnVersion="2025v1.0">
  <ReturnHeader>
    <TaxPeriodBeginDt>2025-01-01</TaxPeriodBeginDt>
    <TaxPeriodEndDt>2025-12-31</TaxPeriodEndDt>
    <Filer><EIN>123456789</EIN></Filer>
    <ReturnTypeCd>1120S</ReturnTypeCd>
  </ReturnHeader>
  <ReturnData>
    <IRS1120S>
      <GrossReceiptsOrSalesAmt>2000000</GrossReceiptsOrSalesAmt>
      <CostOfGoodsSoldAmt>1100000</CostOfGoodsSoldAmt>
      <OrdinaryBusinessIncomeLossAmt>300000</OrdinaryBusinessIncomeLossAmt>
    </IRS1120S>
    <IRS1120SScheduleK>
      <OrdinaryBusinessIncomeLossAmt>300000</OrdinaryBusinessIncomeLossAmt>
      <InterestIncomeAmt>5000</InterestIncomeAmt>
    </IRS1120SScheduleK>
    <IRS1120SScheduleK1>
      <ShareholderName>Alice</ShareholderName>
      <OrdinaryBusinessIncomeLossAmt>180000</OrdinaryBusinessIncomeLossAmt>
      <InterestIncomeAmt>3000</InterestIncomeAmt>
    </IRS1120SScheduleK1>
    <IRS1120SScheduleK1>
      <ShareholderName>Bob</ShareholderName>
      <OrdinaryBusinessIncomeLossAmt>120000</OrdinaryBusinessIncomeLossAmt>
      <InterestIncomeAmt>2000</InterestIncomeAmt>
    </IRS1120SScheduleK1>
  </ReturnData>
</Return>
```

*Normalisation notes:* EIN is 9 digits without the hyphen; ordinary business income = 2,000,000 − 1,100,000 − 400,000 − 200,000 = **300,000**; K-1 allocations are pro-rata (60/40) and sum back to Schedule K (180,000 + 120,000 = 300,000; 3,000 + 2,000 = 5,000).

---

## Document structure

```
Return
├── ReturnHeader (TaxPeriod, Filer/EIN, ReturnTypeCd=1120S)
└── ReturnData
    ├── IRS1120S (page 1 income/deductions, ordinary business income)
    ├── IRS1120SScheduleK (totals: ordinary + separately stated)
    └── IRS1120SScheduleK1 [one per shareholder] (pro-rata allocations)
```

---

## Code tables

### Selected Schedule K / K-1 items

| Item | Meaning |
|---|---|
| Ordinary business income | Line 1 — flows from page 1 |
| Interest income | Separately stated |
| Dividend income | Separately stated |
| Section 179 deduction | Separately stated |
| Charitable contributions | Separately stated |

---

## Calculation rules

- **Ordinary business income** = gross receipts − COGS − ordinary deductions (excluding separately stated items).
- **Schedule K** totals each ordinary and separately stated item.
- **K-1 allocation** = Schedule K item × shareholder pro-rata share (shares × days held / total share-days).
- **Invariant:** the sum of each item across all K-1s must equal the Schedule K total. Recompute every figure; never copy a printed total.

---

## Validation checklist

- [ ] EIN (9 digits) and tax period present; S-election valid
- [ ] Ordinary business income recomputed from page-1 components
- [ ] Separately stated items excluded from ordinary income and shown on Schedule K
- [ ] Each shareholder's K-1 allocated pro-rata
- [ ] Every item's K-1 allocations sum exactly to the Schedule K total
- [ ] XML well-formed and validated against the tax-year MeF 1120-S schema before transmission via an authorized e-file provider

*Last updated: 2026-06-26 — verify the Form 1120-S MeF schema version, element names and Schedule K/K-1 line items for the tax year against irs.gov before transmitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build IRS Form 990 E-File (Exempt Org MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `46d30570-91b2-42d6-b696-2abafc50da94`

Convert a nonprofit's books into the Form 990 MeF XML — revenue, three-column functional expenses, balance sheet and Schedule A public-support test, all recomputed

**Full skill instructions — Build IRS Form 990 E-File (Exempt Org MeF XML):**

# Build IRS Form 990 E-File (Exempt Organization MeF XML)

## Skill: Convert a nonprofit's books into a Form 990 MeF XML return

**Region:** United States
**Category:** Exempt Organizations — Annual Information Return (IRS Form 990, Modernized e-File)
**Does:** Takes an exempt organization's trial balance, revenue/expense detail and governance answers and produces the **Form 990** return as IRS **MeF XML** — Part I summary, Part VIII revenue, Part IX functional expenses, Part X balance sheet and the core schedules — ready for transmission through an approved MeF provider.
**Standard:** IRS MeF TY-current 990 schema set (990 / 990-EZ / 990-PF families)

> The AI builds the return dataset; transmission requires an authorized MeF transmitter. E-filing is **mandatory** for all 990-series returns (Taxpayer First Act). Due the **15th day of the 5th month** after year end (May 15 for calendar-year filers; Form 8868 extends 6 months). Most of the 990 is **publicly disclosed** — flag anything in the source marked confidential, and never place donor names from Schedule B into public parts.

---

## Which form in the family

| Filer | Form |
|---|---|
| Gross receipts ≤ $50,000 | 990-N (e-Postcard — out of scope here) |
| Gross receipts < $200,000 **and** total assets < $500,000 | 990-EZ |
| Everything else | **990** (this skill's primary target) |
| Private foundation (any size) | 990-PF |

The AI must **compute gross receipts and total assets from the source** and confirm the right form before building it.

---

## Conversion procedure

1. **Read the source.** Accept a trial balance (CSV/JSON), a prior-year 990 (extracted PDF text), and governance/program answers as text. Identify EIN, legal name, exemption paragraph (501(c)(3)…), and accounting method.
2. **Classify revenue into Part VIII lines** — contributions (1a–1h split: federated, membership, fundraising events, related orgs, government grants, other), program service revenue by activity (2a–2g with business codes), investment income, and special-events gross/direct-expense netting.
3. **Spread expenses into Part IX columns** — every line allocated across **program services / management & general / fundraising**; the three columns must sum to the total column.
4. **Build Part X balance sheet** — beginning (prior-year ending) and end-of-year; net assets split **without / with donor restrictions**.
5. **Recompute Part I summary** from Parts VIII–X — never copy summary figures from the source.
6. **Attach schedules that trigger** — Schedule A (public-charity status & public-support test, every 501(c)(3)), Schedule B (contributors ≥ $5,000 or 2% of contributions), Schedule O (required narratives), and flag any other schedule the answers trigger (C lobbying, G fundraising events > $15,000, J compensation, L transactions with interested persons).
7. **Emit the MeF XML** — ReturnHeader (EIN, tax period, officer) + IRS990 body + schedule elements.
8. **Validate** with the checklist.

---

## Source → Form 990 field map

| From the source | → 990 element |
|---|---|
| EIN / legal name / address | `ReturnHeader/Filer/EIN`, `BusinessName` |
| Exemption type | `Organization501c3Ind` / `Organization501cInd` |
| Mission statement | `ActivityOrMissionDesc` (Part I line 1) |
| Contributions & grants | `PYContributionsGrantsAmt` / `CYContributionsGrantsAmt` (Part I 8), Part VIII 1a–1h |
| Program service revenue | Part VIII 2a–2g (`ProgramServiceRevenueGrp`) |
| Investment income | Part VIII 3 (`InvestmentIncomeGrp`) |
| Expense lines with allocation | Part IX 1–24 (`...ProgramServicesAmt`, `...ManagementAndGeneralAmt`, `...FundraisingAmt`) |
| Assets / liabilities / net assets | Part X (`TotalAssetsEOYAmt`, `TotalLiabilitiesEOYAmt`, `NoDonorRestrictionNetAssetsGrp`…) |
| Voting board members | Part I 3 (`VotingMembersGoverningBodyCnt`) |
| Public-support figures (5 years) | Schedule A Part II/III |
| Contributors ≥ threshold | Schedule B (`ContributorInformationGrp`) |

---

## Worked example (end-to-end)

### Input — trial balance extract (CSV-like)

```
account,amount
Contributions - individuals,420000
Government grants,180000
Program fees - education workshops,150000
Investment income,12000
Salaries - program,310000
Salaries - admin,80000
Salaries - fundraising,45000
Rent (60/25/15 program/admin/fundraising),60000
Total assets EOY,910000
Total liabilities EOY,140000
Net assets without restriction EOY,620000
Net assets with restriction EOY,150000
```

### After extraction + normalization (intermediate)

```json
{
  "ein": "412345678",
  "name": "Example Community Education Fund",
  "exemption": "501(c)(3)",
  "taxYear": 2025,
  "period": { "begin": "2025-01-01", "end": "2025-12-31" },
  "partVIII": {
    "contributions": { "individuals": 420000, "governmentGrants": 180000, "total": 600000 },
    "programServiceRevenue": [{ "activity": "Education workshops", "businessCode": "611710", "amount": 150000 }],
    "investmentIncome": 12000,
    "totalRevenue": 762000
  },
  "partIX": {
    "lines": [
      { "desc": "Salaries and wages", "total": 435000, "program": 310000, "mgmtGeneral": 80000, "fundraising": 45000 },
      { "desc": "Occupancy", "total": 60000, "program": 36000, "mgmtGeneral": 15000, "fundraising": 9000 }
    ],
    "totalExpenses": 495000,
    "columns": { "program": 346000, "mgmtGeneral": 95000, "fundraising": 54000 }
  },
  "partX": {
    "totalAssetsEOY": 910000,
    "totalLiabilitiesEOY": 140000,
    "netAssetsWithoutRestriction": 620000,
    "netAssetsWithRestriction": 150000
  },
  "checks": {
    "grossReceipts": 762000,
    "formRequired": "990",
    "revenueLessExpenses": 267000,
    "netAssetsEOY": 770000,
    "balanceSheetTies": true
  }
}
```

### Output — Form 990 MeF XML (core excerpt)

```xml
<Return xmlns="http://www.irs.gov/efile" returnVersion="2025v1.0">
  <ReturnHeader>
    <TaxPeriodBeginDt>2025-01-01</TaxPeriodBeginDt>
    <TaxPeriodEndDt>2025-12-31</TaxPeriodEndDt>
    <Filer>
      <EIN>412345678</EIN>
      <BusinessName><BusinessNameLine1Txt>Example Community Education Fund</BusinessNameLine1Txt></BusinessName>
    </Filer>
    <ReturnTypeCd>990</ReturnTypeCd>
  </ReturnHeader>
  <ReturnData>
    <IRS990>
      <Organization501c3Ind>X</Organization501c3Ind>
      <CYContributionsGrantsAmt>600000</CYContributionsGrantsAmt>
      <CYProgramServiceRevenueAmt>150000</CYProgramServiceRevenueAmt>
      <CYInvestmentIncomeAmt>12000</CYInvestmentIncomeAmt>
      <CYTotalRevenueAmt>762000</CYTotalRevenueAmt>
      <CYTotalExpensesAmt>495000</CYTotalExpensesAmt>
      <CYRevenuesLessExpensesAmt>267000</CYRevenuesLessExpensesAmt>
      <TotalAssetsEOYAmt>910000</TotalAssetsEOYAmt>
      <TotalLiabilitiesEOYAmt>140000</TotalLiabilitiesEOYAmt>
      <NetAssetsOrFundBalancesEOYAmt>770000</NetAssetsOrFundBalancesEOYAmt>
    </IRS990>
    <IRS990ScheduleA>
      <PublicOrganization170Ind>X</PublicOrganization170Ind>
    </IRS990ScheduleA>
  </ReturnData>
</Return>
```

*Normalisation notes:* the 60/25/15 rent allocation note becomes explicit Part IX columns (36,000 / 15,000 / 9,000); total revenue (600,000 + 150,000 + 12,000 = 762,000), total expenses (435,000 + 60,000 = 495,000) and net assets (910,000 − 140,000 = 770,000 = 620,000 + 150,000) are all **recomputed and cross-checked**; gross receipts 762,000 ≥ $200,000 → full Form 990 required.

---

## Document structure

```
Return (MeF)
├── ReturnHeader (EIN, tax period, officer signature, ReturnTypeCd 990)
└── ReturnData
    ├── IRS990
    │   ├── Part I   Summary (recomputed from VIII/IX/X)
    │   ├── Part III Program service accomplishments (per program: expenses, grants, revenue)
    │   ├── Part VII Officers/directors/key employees & compensation
    │   ├── Part VIII Statement of revenue
    │   ├── Part IX  Functional expenses (3-column allocation)
    │   ├── Part X   Balance sheet (BOY/EOY)
    │   └── Part XII Financial statements & reporting
    ├── IRS990ScheduleA  (public-charity status — required for every 501(c)(3))
    ├── IRS990ScheduleB  (contributors — NOT publicly disclosed)
    └── IRS990ScheduleO  (required narrative overflow)
```

---

## Calculation rules

- **Gross receipts** = Part VIII total revenue *before* netting special-event direct expenses and cost of goods sold — used for the 990 / 990-EZ / 990-N routing.
- **Part IX rows**: program + management & general + fundraising = total, per line and in the column totals.
- **Part X tie-out**: total assets − total liabilities = net assets; EOY net assets = BOY net assets + revenue less expenses ± other changes; BOY equals the prior-year return's EOY.
- **Schedule A public-support test** (170(b)(1)(A)(vi)): public support ÷ total support over the 5-year window ≥ **33⅓ %** (excess contributions from one donor above 2% of total support are excluded from the numerator).
- Recompute every total from the detail; flag any mismatch with the source books.

---

## Validation checklist

- [ ] Correct form in the family (990 vs 990-EZ vs 990-PF) confirmed from recomputed gross receipts and assets
- [ ] Part I summary recomputed from Parts VIII/IX/X — no copied figures
- [ ] Part IX three-column allocation sums to the total column on every line
- [ ] Part X balances: assets = liabilities + net assets; BOY ties to the prior-year return
- [ ] Schedule A attached for a 501(c)(3) and the public-support percentage recomputed
- [ ] Schedule B donor detail kept out of every publicly disclosed part
- [ ] All triggered schedules identified from the governance answers (C, G, J, L, O…)
- [ ] Deadline computed (15th day of 5th month; Form 8868 extension noted); transmitted via an approved MeF provider

*Last updated: 2026-07-04 — 990 MeF schemas change yearly; verify element names, the schedule trigger list and the public-support test details against the current IRS TY schema set and instructions before transmitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build the Delaware Annual Franchise Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `038ee6a0-a178-45db-8ef8-8fe737781aa4`

Convert cap-table and balance-sheet data into the Delaware annual report dataset — franchise tax computed under both methods with the lower selected — due March 1

**Full skill instructions — Build the Delaware Annual Franchise Report:**

# Build the Delaware Annual Franchise Report Dataset

## Skill: Convert corporate records into the Delaware annual report + franchise tax computation

**Region:** United States
**Category:** Business Tax — Delaware Annual Franchise Report (Division of Corporations)
**Does:** Takes a Delaware corporation's stock and balance-sheet data and produces the **annual franchise report dataset** — officer/director block, issued shares and gross assets, and the franchise tax computed under **both** methods (authorized shares vs assumed par value capital) with the **lower** result selected — ready to key into the Division of Corporations e-filing.
**Standard:** Delaware Division of Corporations annual report / franchise tax rules (8 Del. C. §503)

> The AI computes and prepares; filing and payment are on corp.delaware.gov (no public API). Due **March 1** for corporations (LLCs pay a flat tax June 1 with no report). The whole game is the dual computation: Delaware bills at the **authorized-shares method** by default, which for a startup with 10M authorized shares is ~$85k — while the **assumed-par-value method** usually collapses it to $400–$800. Both methods must be computed from source data, never trusted from the state's invoice.

---

## When this applies

- Every corporation incorporated in Delaware (operating anywhere) — the annual report + franchise tax.
- Recomputing/right-sizing a Delaware invoice before paying; quarterly estimated payments when the prior-year tax exceeded $5,000.
- Not for the Delaware corporate income tax (Form 1100), LLC/LP flat taxes, or foreign-qualification annual reports in other states.

---

## Build procedure

1. **Read the source.** Accept the cap-table/charter data (authorized shares by class with par values, issued shares) and the balance sheet (total gross assets — Form 1120 Schedule L, line 15 figure — for the fiscal year ending in the report year), plus the officer/director roster and registered-agent details. Ask for anything missing; **issued shares and gross assets are mandatory** for the assumed-par method.
2. **Compute Method 1 — authorized shares**: tiered charge on total authorized shares regardless of par ($175 minimum at ≤5,000 shares; $250 for 5,001–10,000; +$85 per additional 10,000-share block or part; cap $200,000).
3. **Compute Method 2 — assumed par value capital**: assumed par = gross assets ÷ total **issued** shares (carry to 6 decimals, never below any actual par); assumed par value capital = assumed par × total **authorized** shares (+ actual-par capital for above-assumed-par classes per the rule); tax = $400 per $1,000,000 (or part) of assumed par value capital; minimum $400, same $200,000 cap.
4. **Select the lower** method and state both figures.
5. **Add the annual-report data** — principal place of business, one officer, all directors, registered agent — and the $50 report filing fee.
6. **Check estimated-payment duty** — prior-year tax > $5,000 ⇒ 40/20/20/20 quarterly schedule.
7. **Emit the dataset** and run the checklist.

---

## Source → report field map

| From the source | → report field |
|---|---|
| Authorized shares by class + par | `stock.authorized[]` |
| Issued/outstanding shares | `stock.issued` |
| Total gross assets (Sch. L basis) | `assets.grossAssets` + `assets.fiscalYearEnd` |
| Officer + directors | `annualReport.officer`, `directors[]` |
| Principal place of business | `annualReport.principalPlace` |
| Registered agent | `annualReport.registeredAgent` |
| — computed — | `tax.method1`, `tax.method2`, `tax.due`, `fees.report` |

---

## Worked example (end-to-end)

### Input — cap table + balance sheet (pasted)

```
Example Robotics Inc, DE file no. 7654321. Authorized: 10,000,000 common
@ $0.0001 par. Issued: 8,200,000. Total gross assets at FYE 2025-12-31: $6,400,000.
CEO Alex Rivera (officer), directors: Rivera, Okafor, Patel.
Principal place: 1 Innovation Dr, Austin TX. Registered agent: Example Agents LLC, Wilmington.
```

### Output — franchise report dataset

```json
{
  "entity": { "name": "Example Robotics Inc", "fileNumber": "7654321", "reportYear": 2025, "due": "2026-03-01" },
  "stock": { "authorized": [{ "class": "Common", "shares": 10000000, "par": 0.0001 }], "issued": 8200000 },
  "assets": { "grossAssets": 6400000, "fiscalYearEnd": "2025-12-31" },
  "tax": {
    "method1_authorizedShares": {
      "blocksOver10000": 999,
      "computation": "250 + 999 x 85",
      "tax": 85165
    },
    "method2_assumedParValue": {
      "assumedPar": 0.780487,
      "assumedParValueCapital": 7804870,
      "millionsOrPart": 8,
      "computation": "8 x 400",
      "tax": 3200
    },
    "methodSelected": "assumed_par_value",
    "taxDue": 3200
  },
  "fees": { "annualReport": 50, "totalDue": 3250 },
  "estimatedPayments": { "required": false, "rule": "prior-year tax <= 5000" },
  "annualReport": {
    "principalPlace": "1 Innovation Dr, Austin, TX",
    "officer": "Alex Rivera, CEO",
    "directors": ["Alex Rivera", "Sam Okafor", "Priya Patel"],
    "registeredAgent": "Example Agents LLC, Wilmington DE"
  }
}
```

*Normalisation notes:* Method 1: 10,000,000 authorized → (10,000,000 − 10,000) ÷ 10,000 = 999 blocks → 250 + 999 × 85 = **$85,165**; Method 2: assumed par = 6,400,000 ÷ 8,200,000 = **0.780487** (> actual par 0.0001 ✓); capital = 0.780487 × 10,000,000 = 7,804,870 → rounds **up** to 8 million-units → 8 × 400 = **$3,200**; lower method selected saves **$81,965**; total due = 3,200 + 50 report fee.

---

## Dataset structure

```
Franchise report
├── Entity (file number, report year, March 1 deadline)
├── Stock (authorized by class + par; issued)
├── Assets (gross assets, FYE)
├── Tax (method 1, method 2, lower selected)
├── Fees ($50 report) + estimated-payment schedule if triggered
└── Annual-report block (principal place, officer, directors, agent)
```

---

## Code tables

### Authorized-shares method tiers

| Authorized shares | Tax |
|---|---|
| ≤ 5,000 | $175 |
| 5,001 – 10,000 | $250 |
| each additional 10,000 (or part) | + $85 |
| maximum | $200,000 |

### Assumed-par-value method parameters

| Parameter | Value |
|---|---|
| Rate | $400 per $1,000,000 (or part) of assumed par value capital |
| Minimum | $400 |
| Maximum | $200,000 ($250,000 for identified large corporate filers) |

---

## Calculation rules

- **Assumed par** = gross assets ÷ issued shares, ≥ every class's actual par; classes with par **above** the assumed par contribute at actual par × authorized instead.
- **Round up**: million-units of assumed par value capital round **up** ("or part thereof"); so do 10,000-share blocks in method 1.
- **Multi-class**: run the assumed-par capital per the statute's class-by-class rule, then sum before applying the rate.
- **Zero issued shares** makes method 2 unavailable — method 1 applies; flag this on fresh incorporations.
- Prior-year tax > $5,000 ⇒ quarterly estimates (40% Jun 1, 20% Sep 1, 20% Dec 1, remainder Mar 1).

---

## Validation checklist

- [ ] Authorized (by class, with par) and issued share counts confirmed from the charter/cap table
- [ ] Gross assets taken from the Schedule L basis for the right fiscal year
- [ ] Both methods computed with roundings up; the lower selected and both shown
- [ ] Assumed par floored at actual par; multi-class rule applied where relevant
- [ ] Officer/director/principal-place block complete (report rejects without them)
- [ ] March 1 deadline, $50 fee, and any estimated-payment schedule stated
- [ ] Figures rechecked against the state's calculator before payment — never pay the default invoice unexamined

*Last updated: 2026-07-04 — verify current tier amounts, caps and the large-filer rules at corp.delaware.gov before filing; rates are statutory and change.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Federal Business Income Tax filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
