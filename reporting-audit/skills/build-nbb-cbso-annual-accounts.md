# Build the NBB/CBSO Annual Accounts Filing

## Skill: Convert a trial balance into the NBB Central Balance Sheet Office annual accounts (XBRL)

**Region:** Belgium (België/Belgique)
**Category:** Financial Statements — NBB CBSO (Centrale des bilans / Balanscentrale), Filing portal, Belgian GAAP models
**Does:** Takes the year-end trial balance and produces the **annual accounts** dataset in the CBSO structure — balance sheet, income statement, and the mandatory disclosures/social balance mapped to the standardised model (micro/abbreviated/full) — as the XBRL instance the NBB Filing application accepts.
**Schema version:** NBB CBSO XBRL taxonomy (annual releases; models: full/abbreviated/micro per company size)

> Belgian annual accounts are filed with the **National Bank**, not the registry, in a **standardised model** whose line codes (rubrieken, e.g. `10/15` equity, `70` turnover) come from the Belgian GAAP chart (MAR). The model (micro `MIC`, abbreviated `VKT`, full `VOL`) follows the size criteria — ask which applies rather than inferring from one metric. Deadline: within **30 days of approval by the general meeting** and at latest **7 months after year-end**; late filing triggers tariff surcharges. Validate the instance against the current CBSO taxonomy and the arithmetical/logical controls the Filing app enforces.

---

## When this applies

- Every Belgian company (and Belgian branches of foreign companies) filing statutory annual accounts — annually after AGM approval.
- The accounts' payroll and tax figures must reconcile to the year's DmfA quarters and fiches (see the Belgium payroll skills) — the annual-close tie-out.

---

## Conversion procedure

1. **Read the source.** Accept a trial balance export (CSV: MAR account, description, debit/credit balance), prior-year figures, and the company's registry data.
2. **Extract entity data:** enterprise number (KBO/BCE), name, legal form, address, financial year start/end, AGM date, model type (MIC/VKT/VOL), and the directors/auditor lists for the disclosure pages.
3. **Map MAR accounts to rubriek codes:** group trial-balance accounts into the model's line codes (assets `20/28`, `29/58`; equity & liabilities `10/15`, `16`, `17/49`; income statement `70`, `60/66`, `9901`…), respecting the model's level of detail.
4. **Normalize:** amounts in euro (whole euros or cents per the taxonomy's precision); credits/debits signed per the model's conventions; prior-year comparatives aligned to the same codes.
5. **Compute the controls:** total assets = total equity + liabilities; result of the year (`9904`) consistent between balance sheet (accumulated result movement) and income statement; social-balance headcounts consistent with payroll.
6. **Complete the disclosures:** valuation rules, participations, remuneration of directors/auditor, social balance (FTE, hours, personnel costs) — from user-provided data; **ask** for anything missing rather than defaulting.
7. **Emit the XBRL instance** per *Document structure*; run the Filing app validation; file after AGM approval and pay the filing fee.

---

## Source → CBSO field map

| From the source | → CBSO rubriek/element |
|---|---|
| Enterprise number, name, legal form | Identification page |
| Fixed assets balances | `20/28` |
| Current assets | `29/58` (stocks `3`, receivables `40/41`, cash `54/58`) |
| Equity | `10/15` (capital `10`, reserves `13`, result carried `14`) |
| Provisions | `16` |
| Debts | `17/49` (payable after more than one year `17`; short-term financial `43`, trade `44`, tax/social `45`) |
| Turnover | `70` |
| Goods/services/other costs | `60`, `61`, `64` |
| Personnel costs | `62` |
| Depreciation | `630` |
| Operating result | `9901` |
| Result of the year | `9904` |
| Average FTE / hours / personnel cost | Social balance codes (`100x` series) |

---

## Worked example (end-to-end)

### Input — trial balance extract (year ended 31-12-2025)

```
Voorbeeld BV, KBO 0412.345.614, model VKT (abbreviated), AGM 2026-05-19
MAR 22 buildings ................. 250,000.00 D
MAR 40 trade receivables ......... 118,000.00 D
MAR 55 banks .....................  64,500.00 D
MAR 10 capital ................... 100,000.00 C
MAR 14 accumulated profits ....... 152,300.00 C
MAR 44 trade payables ............ 113,400.00 C
MAR 70 turnover .................. 910,000.00 C
MAR 60/61 goods & services ....... 655,000.00 D
MAR 62 personnel costs ........... 163,200.00 D  (= DmfA + fiches year total)
MAR 630 depreciation .............  25,000.00 D
Result of the year (9904): 66,800.00 profit → appropriation: carried forward
```

### After extraction + normalization (intermediate)

```json
{
  "entity": {"kbo": "0412345614", "name": "Voorbeeld BV", "model": "VKT",
             "yearEnd": "2025-12-31", "agmDate": "2026-05-19"},
  "balanceSheet": {
    "20_28_fixedAssets": 250000.00,
    "29_58_currentAssets": 182500.00,
    "totalAssets": 432500.00,
    "10_15_equity": 319100.00,
    "17_49_debts": 113400.00,
    "totalEquityLiabilities": 432500.00,
    "note": "equity = 100000 capital + 152300 carried + 66800 result appropriated 2025"
  },
  "incomeStatement": {
    "70_turnover": 910000.00,
    "60_61_goodsServices": 655000.00,
    "62_personnel": 163200.00,
    "630_depreciation": 25000.00,
    "9901_operatingResult": 66800.00,
    "9904_resultOfYear": 66800.00
  },
  "reconciliation": {"personnel62_vs_dmfa_fiches": true},
  "controls": {"balance": true, "resultConsistency": true}
}
```

### Output — CBSO XBRL instance (schematic; generate against the current taxonomy)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrl xmlns="http://www.xbrl.org/2003/instance"
      xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
      xmlns:pfs="http://www.nbb.be/be/fr/pfs/ci/vkt">
  <context id="CY"><entity><identifier scheme="http://www.kbo.be">0412345614</identifier></entity>
    <period><startDate>2025-01-01</startDate><endDate>2025-12-31</endDate></period></context>
  <unit id="EUR"><measure>iso4217:EUR</measure></unit>
  <pfs:FixedAssets contextRef="CY" unitRef="EUR" decimals="2">250000.00</pfs:FixedAssets>
  <pfs:CurrentAssets contextRef="CY" unitRef="EUR" decimals="2">182500.00</pfs:CurrentAssets>
  <pfs:Equity contextRef="CY" unitRef="EUR" decimals="2">319100.00</pfs:Equity>
  <pfs:AmountsPayable contextRef="CY" unitRef="EUR" decimals="2">113400.00</pfs:AmountsPayable>
  <pfs:Turnover contextRef="CY" unitRef="EUR" decimals="2">910000.00</pfs:Turnover>
  <pfs:RemunerationSocialSecurityPensions contextRef="CY" unitRef="EUR" decimals="2">163200.00</pfs:RemunerationSocialSecurityPensions>
  <pfs:GainLossPeriod contextRef="CY" unitRef="EUR" decimals="2">66800.00</pfs:GainLossPeriod>
</xbrl>
```

Element names above are schematic of the CBSO taxonomy's concept style — the real instance uses the current year's released taxonomy (per model) with its exact concepts, contexts and the identification/disclosure pages. Controls shown: assets (432,500.00) = equity + liabilities; personnel costs tie to the DmfA/fiches year total — the annual-close reconciliation.

---

## Document structure

```
CBSO annual accounts (per model MIC/VKT/VOL)
├── Identification    (entity, directors, auditor, AGM date)
├── Balance sheet     (rubriek codes, current + prior year)
├── Income statement  (rubriek codes, current + prior year)
├── Appropriation of result
├── Disclosures       (valuation rules, participations, rights & commitments)
└── Social balance    (headcount, FTE, hours, personnel costs)
```

---

## Code tables

### Models: `MIC` micro · `VKT` abbreviated · `VOL` full — per the Code of Companies and Associations' size criteria (balance-sheet total, turnover, headcount; verify current thresholds)
### Key rubriek codes: `20/28` fixed assets · `29/58` current assets · `10/15` equity · `16` provisions · `17/49` debts · `70` turnover · `62` personnel · `9901`/`9904` results

---

## Calculation rules

- **Balance control:** `20/28` + `29/58` = `10/15` + `16` + `17/49` (both years).
- **Result consistency:** `9904` on the income statement = the result appropriated in the appropriation table = the movement explaining equity (with dividends/reserves).
- **Social balance ↔ books:** personnel cost lines = MAR 62 = the DmfA/fiches year totals; FTE from actual payroll data.
- Signs follow the model conventions (costs positive in their own rubrics); prior-year comparatives from the previous filing, not recomputed.

---

## Validation checklist

- [ ] Correct model (MIC/VKT/VOL) confirmed with the user against the size criteria
- [ ] Every trial-balance account mapped to a rubriek; nothing dropped (mapping residue = 0)
- [ ] Balance and result-consistency controls pass; prior-year column aligned
- [ ] Personnel costs reconcile to DmfA quarters and 281.10 fiches
- [ ] Disclosures and social balance complete from user data (asked, not defaulted)
- [ ] Instance validates against the current CBSO taxonomy and the Filing app's controls
- [ ] Filed within 30 days of the AGM (≤ 7 months after year-end); fee paid

---

*Last updated: 2026-09-28 — verify the current CBSO taxonomy release, model size criteria, and filing tariffs against NBB Balance Sheet Office publications.*
