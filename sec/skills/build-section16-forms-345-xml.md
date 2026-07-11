# Build SEC Section 16 Ownership XML (Forms 3/4/5)

## Skill: Convert an insider transaction record into an EDGAR ownership-form XML

**Region:** United States
**Category:** SEC — Section 16 Beneficial Ownership (Forms 3, 4, 5; EDGAR Ownership XML)
**Does:** Takes an insider's transaction details (grant, purchase, sale, exercise) and holdings and produces the **EDGAR ownership XML** for Form 3 (initial), Form 4 (transaction) or Form 5 (annual) — issuer/owner identity, non-derivative and derivative tables with transaction codes, and the **recomputed post-transaction beneficial-ownership balance** — ready for EDGAR Online Forms or a filer-agent submission.
**Standard:** EDGAR Ownership Documents XML technical specification (OWNERSHIP DOCUMENT schema)

> The AI builds the XML; filing requires EDGAR CIK/CCC codes. **Form 4 is due before the end of the second business day** after the transaction — the tightest statutory clock in securities reporting. The post-transaction shares-owned figure is a running balance: it must be **recomputed from the prior filing's balance ± this transaction**, never copied from a broker note. Footnotes carry anything the tables can't (10b5-1 plans, indirect ownership vehicles).

---

## When this applies

- Officers, directors and >10% owners of a company with a class of registered equity.
- Form 3 within 10 days of becoming an insider; Form 4 within 2 business days of a transaction; Form 5 within 45 days of fiscal year end for exempt/missed items.
- Not for 13D/13G (5% owners) or 13F (institutional managers — separate skill).

---

## Conversion procedure

1. **Read the source.** Accept the transaction as pasted text/JSON: issuer (name, ticker, CIK), owner (name, address, CIK, relationship), security, transaction date/code/shares/price, direct vs indirect, and the **prior beneficial-ownership balance** (from the last filed form). Ask for the prior balance if missing — the running balance cannot be derived without it.
2. **Pick the form** — 3 (initial position, no transactions), 4 (non-exempt transaction), 5 (year-end catch-up). This skill emits all three shapes; the example shows a Form 4.
3. **Classify each transaction** — table I (non-derivative) vs table II (derivative: options, RSUs with exercise/conversion terms); transaction **code** (P purchase, S sale, A grant, M exercise, F tax withholding…); acquired/disposed flag.
4. **Recompute the running balance** — prior balance + acquired − disposed per security and ownership form (direct/indirect).
5. **Attach footnotes** — 10b5-1 indicator with plan adoption date, weighted-average price ranges, indirect-ownership explanations.
6. **Emit the ownership XML** with remarks and the owner/issuer blocks; state the filing deadline.
7. **Validate** with the checklist.

---

## Source → ownership XML field map

| From the source | → XML element |
|---|---|
| Issuer name / ticker / CIK | `issuer/issuerName`, `issuerTradingSymbol`, `issuerCik` |
| Owner name / CIK / address | `reportingOwner/reportingOwnerId`, `reportingOwnerAddress` |
| Relationship | `reportingOwnerRelationship/isDirector`, `isOfficer` (+ `officerTitle`), `isTenPercentOwner` |
| Transaction date | `transactionDate/value` |
| Transaction code | `transactionCoding/transactionCode` |
| Shares / price | `transactionAmounts/transactionShares`, `transactionPricePerShare` |
| Acquired / disposed | `transactionAcquiredDisposedCode` |
| Post-transaction balance | `postTransactionAmounts/sharesOwnedFollowingTransaction` (recomputed) |
| Direct / indirect (+ nature) | `ownershipNature/directOrIndirectOwnership`, `natureOfOwnership` |
| 10b5-1 plan | `aff10b5One` + footnote with adoption date |

---

## Worked example (end-to-end)

### Input — broker confirmation (pasted)

```
Maria Chen, CFO of Example Tech Inc (ticker EXTC, issuer CIK 0001234567,
owner CIK 0007654321), sold 5,000 common shares at $42.10 on 2026-06-16
under her 10b5-1 plan adopted 2026-01-05. Prior Form 4 balance: 87,500 shares direct.
```

### After extraction + normalization (intermediate)

```json
{
  "form": "4",
  "deadline": "2026-06-18",
  "issuer": { "cik": "0001234567", "name": "Example Tech Inc", "ticker": "EXTC" },
  "owner": { "cik": "0007654321", "name": "Chen Maria", "relationship": { "officer": true, "title": "Chief Financial Officer" } },
  "transaction": { "security": "Common Stock", "date": "2026-06-16", "code": "S", "shares": 5000, "price": 42.10, "acquiredDisposed": "D", "tenB51": true, "planAdopted": "2026-01-05" },
  "balance": { "prior": 87500, "post": 82500, "ownership": "D" }
}
```

### Output — EDGAR ownership XML (Form 4)

```xml
<?xml version="1.0"?>
<ownershipDocument>
  <schemaVersion>X0508</schemaVersion>
  <documentType>4</documentType>
  <periodOfReport>2026-06-16</periodOfReport>
  <aff10b5One>1</aff10b5One>
  <issuer>
    <issuerCik>0001234567</issuerCik>
    <issuerName>Example Tech Inc</issuerName>
    <issuerTradingSymbol>EXTC</issuerTradingSymbol>
  </issuer>
  <reportingOwner>
    <reportingOwnerId>
      <rptOwnerCik>0007654321</rptOwnerCik>
      <rptOwnerName>Chen Maria</rptOwnerName>
    </reportingOwnerId>
    <reportingOwnerRelationship>
      <isOfficer>1</isOfficer>
      <officerTitle>Chief Financial Officer</officerTitle>
    </reportingOwnerRelationship>
  </reportingOwner>
  <nonDerivativeTable>
    <nonDerivativeTransaction>
      <securityTitle><value>Common Stock</value></securityTitle>
      <transactionDate><value>2026-06-16</value></transactionDate>
      <transactionCoding>
        <transactionFormType>4</transactionFormType>
        <transactionCode>S</transactionCode>
        <equitySwapInvolved>0</equitySwapInvolved>
      </transactionCoding>
      <transactionAmounts>
        <transactionShares><value>5000</value></transactionShares>
        <transactionPricePerShare><value>42.10</value></transactionPricePerShare>
        <transactionAcquiredDisposedCode><value>D</value></transactionAcquiredDisposedCode>
      </transactionAmounts>
      <postTransactionAmounts>
        <sharesOwnedFollowingTransaction><value>82500</value></sharesOwnedFollowingTransaction>
      </postTransactionAmounts>
      <ownershipNature>
        <directOrIndirectOwnership><value>D</value></directOrIndirectOwnership>
      </ownershipNature>
    </nonDerivativeTransaction>
  </nonDerivativeTable>
  <footnotes>
    <footnote id="F1">Sale effected pursuant to a Rule 10b5-1 trading plan adopted January 5, 2026.</footnote>
  </footnotes>
  <ownerSignature>
    <signatureName>/s/ Maria Chen</signatureName>
    <signatureDate>2026-06-17</signatureDate>
  </ownerSignature>
</ownershipDocument>
```

*Normalisation notes:* post-transaction balance **recomputed** 87,500 − 5,000 = 82,500; owner name in EDGAR conformance order (`Chen Maria`); the deadline is transaction date + 2 business days = **2026-06-18**; the 10b5-1 flag sets `aff10b5One` **and** footnote F1 with the plan-adoption date.

---

## Document structure

```
ownershipDocument
├── documentType (3 | 4 | 5) + periodOfReport + aff10b5One
├── issuer (CIK, name, ticker)
├── reportingOwner (ID, address, relationship)
├── nonDerivativeTable (Table I — holdings on Form 3; transactions on 4/5)
├── derivativeTable (Table II — options/RSUs: conversion price, exercise dates, underlying)
├── footnotes (F1…)
└── ownerSignature
```

---

## Code tables

### Transaction codes (selection)

| Code | Meaning |
|---|---|
| `P` | Open-market purchase |
| `S` | Open-market sale |
| `A` | Grant / award |
| `M` | Exercise or conversion of derivative |
| `F` | Shares withheld for tax on vesting/exercise |
| `G` | Gift |
| `D` | Disposition to the issuer |
| `C` | Conversion of derivative |

### Ownership

| Code | Meaning |
|---|---|
| `D` | Direct |
| `I` | Indirect — `natureOfOwnership` explains (trust, LLC, spouse…) |

---

## Calculation rules

- **Running balance** = prior filing's `sharesOwnedFollowingTransaction` + acquired − disposed, per security and per direct/indirect bucket. Multiple same-day transactions chain in table order.
- **Deadline**: Form 4 = transaction date + 2 **business** days; Form 3 = insider event + 10 calendar days; Form 5 = FYE + 45 days.
- Weighted-average prices need a footnote giving the range and offering the breakdown.
- Derivative rows must carry the underlying security and share count; exercises produce **two** rows (M in table II, matching A/D in table I).

---

## Validation checklist

- [ ] Correct form type; deadline computed and stated (2 business days for Form 4)
- [ ] Issuer/owner CIKs present; relationship boxes and officer title set
- [ ] Transaction code, A/D flag and price match the confirmation
- [ ] Post-transaction balance recomputed from the prior filing — mismatch with the broker note flagged
- [ ] Direct/indirect split with `natureOfOwnership` for every indirect line
- [ ] 10b5-1 indicator + adoption-date footnote when the plan applies
- [ ] XML validates against the current EDGAR ownership schema before submission

*Last updated: 2026-07-04 — verify the EDGAR Ownership XML schema version (X05xx), transaction-code list and 10b5-1 checkbox usage against the current EDGAR Filer Manual before submitting.*
