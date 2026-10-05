# Build IRS Form 1042-S E-File (IRIS)

## Skill: Convert US-source payments to foreign persons into an IRIS 1042-S CSV

**Region:** United States
**Category:** Information Returns (IRIS — 1042-S)
**Does:** Takes a withholding agent's records of US-source income paid to foreign persons and maps each payment onto a Form 1042-S (Foreign Person's U.S. Source Income Subject to Withholding) IRIS Taxpayer Portal CSV row — the income code, chapter 3 vs chapter 4 indicators, exemption and status codes, treaty/withholding rates, and the gross-income/withholding amounts.
**System:** IRIS (Information Returns Intake System)

> **1042-S electronic filing moves to IRIS as FIRE retires after TY2026.** 1042-S is governed by a distinct code set (income, exemption, status, and chapter 3/4 indicators) and is **reconciled annually on Form 1042** — total withholding reported across all 1042-S forms must tie to the 1042. The columns and codes below are representative; confirm the exact IRIS 1042-S CSV template headers and the current-year code tables against the IRS 1042-S instructions before use.

---

## What a 1042-S reports

- **Who:** a US **withholding agent** (payer) and a **foreign recipient** (the beneficial owner or intermediary).
- **What:** US-source FDAP income — interest, dividends, royalties, services, scholarships, etc. — and the tax withheld on it under **chapter 3** (NRA withholding) and/or **chapter 4** (FATCA).
- **Why a 1042-S vs a 1099:** payments to **foreign** persons use 1042-S; payments to US persons use the 1099 series. A payee on a valid Form W-8 is a 1042-S recipient.

---

## Input data required (per 1042-S)

| Group | Fields |
|---|---|
| Withholding agent | EIN, name, address, chapter 3 & chapter 4 status codes |
| Recipient | name, address, **country code**, TIN/foreign TIN, chapter 3 & chapter 4 status codes |
| Income | **income code**, gross income, withholding allowance, net income |
| Chapter / rates | chapter indicator (3 or 4), tax rate, **exemption code**, treaty country |
| Withholding | US tax withheld, withholding by other agents, total withholding credit |
| Identifiers | unique form identifier, amendment indicator |

---

## Source → IRIS 1042-S CSV field map

| From the source | → IRIS CSV column |
|---|---|
| Withholding agent EIN / name | `WithholdingAgentTIN`, `WithholdingAgentName` |
| Agent chapter 3 / chapter 4 status | `WAChap3StatusCode`, `WAChap4StatusCode` |
| Income type | `IncomeCode` |
| Chapter under which withheld (3/4) | `ChapterIndicator` |
| Tax rate applied | `TaxRate` |
| Reason income is exempt/reduced | `ExemptionCode` (chapter 3) / `Chap4ExemptionCode` |
| Recipient name / country | `RecipientName`, `RecipientCountryCode` |
| Recipient chapter 3 / chapter 4 status | `RecipientChap3StatusCode`, `RecipientChap4StatusCode` |
| Recipient US/foreign TIN | `RecipientTIN`, `RecipientForeignTIN` |
| Gross income | `GrossIncome` |
| US tax withheld | `FederalTaxWithheld` |
| Total withholding credit | `TotalWithholdingCredit` |
| Unique form id / amended | `UniqueFormId`, `AmendedInd` |

---

## Worked example (end-to-end)

### Input — royalty payment to a UK resident

```
Withholding agent: Acme Media LLC, EIN 12-3456789 (Chap3 status 01, Chap4 status 01)
Recipient: Example Content UK Ltd, United Kingdom (GB), foreign TIN GB123456789
           (Chap3 status 15 - corporation, Chap4 status 05)
Income: royalties (income code 12), gross 10000.00
Chapter 3 NRA withholding; US-UK treaty caps copyright royalties at 0% →
  tax rate 00.00, exemption code 04 (exempt under tax treaty)
US tax withheld: 0.00
```

### After normalization (intermediate)

- Income code `12` (royalties), chapter indicator `3`.
- Treaty rate `00.00`; exemption code `04` (exempt under tax treaty) because the rate is reduced to zero by treaty.
- Gross income `10000.00`; federal tax withheld `0.00`.
- Recipient country `GB`; status codes per the recipient's W-8BEN-E.

### Output — IRIS 1042-S CSV

```csv
WithholdingAgentTIN,WithholdingAgentName,WAChap3StatusCode,WAChap4StatusCode,IncomeCode,ChapterIndicator,TaxRate,ExemptionCode,RecipientName,RecipientCountryCode,RecipientForeignTIN,RecipientChap3StatusCode,RecipientChap4StatusCode,GrossIncome,FederalTaxWithheld,TotalWithholdingCredit,UniqueFormId
12-3456789,Acme Media LLC,01,01,12,3,00.00,04,Example Content UK Ltd,GB,GB123456789,15,05,10000.00,0.00,0.00,0001
```

Transformations shown: royalties → income code `12`; treaty 0% → `TaxRate` `00.00` plus `ExemptionCode` `04`; amounts as 2-decimal dollars. A taxable dividend instead (income code `06`, 15% treaty rate) would carry `TaxRate` `15.00`, no exemption code, and `FederalTaxWithheld` = gross × 0.15.

---

## Code tables (representative — confirm current-year values)

### Income code (subset)

| Code | Income |
|---|---|
| `01` | Interest paid by US obligors — general |
| `06` | Dividends paid by US corporations — general |
| `12` | Royalties — copyrights |
| `16` | Scholarship or fellowship grants |
| `17` | Compensation for independent personal services |

### Chapter 3 exemption code (subset)

| Code | Meaning |
|---|---|
| `00` | Not exempt (tax withheld at the stated rate) |
| `02` | Exempt under the Internal Revenue Code (income not from US sources) |
| `04` | Exempt under tax treaty |

### Chapter indicator

| Value | Meaning |
|---|---|
| `3` | Withheld / reported under chapter 3 (NRA withholding) |
| `4` | Withheld / reported under chapter 4 (FATCA) |

---

## Calculation / data rules

- **Withholding** = gross income × applicable rate, unless an exemption code zeroes it; recompute, do not copy a printed figure.
- **Rate format** is a percentage with 2 decimals (e.g. `15.00`, `30.00`, `00.00`).
- **Exemption vs rate:** a non-zero exemption code generally pairs with a `00.00` rate; a positive rate generally pairs with exemption `00`. Flag any combination that contradicts this.
- **Country code required:** every recipient needs a valid country code; a missing or `US` country on a 1042-S is an error — ask.
- **1042 reconciliation:** the sum of withholding across all 1042-S forms must reconcile to the annual Form 1042; surface any variance.

---

## Validation checklist

- [ ] Recipient is a **foreign person** (W-8 on file); US persons go on a 1099, not a 1042-S
- [ ] Income code, chapter indicator, and exemption code are consistent with the rate
- [ ] Recipient country code present and valid (not `US`)
- [ ] Chapter 3 and chapter 4 status codes set for both agent and recipient
- [ ] Withholding recomputed = gross × rate (or zero with a valid exemption code)
- [ ] Rate formatted as a 2-decimal percentage; amounts as 2-decimal dollars
- [ ] Unique form identifier assigned; amended indicator set only for amendments
- [ ] Total withholding across all 1042-S reconciles to Form 1042
- [ ] Filer enrolled with an IRIS TCC; correct current-year 1042-S template used

---

*Last updated: 2026-09-27 — 1042-S electronic filing moves to IRIS as FIRE retires after TY2026. Confirm the IRIS 1042-S CSV template headers and the current-year income/exemption/status code tables against the IRS Form 1042-S instructions before use.*
