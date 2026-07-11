# Build the French Financial Transaction Tax (TTF) Declaration

## Skill: Convert securities-transaction data into the French TTF return

**Region:** France
**Category:** Tax — Taxe sur les transactions financières (TTF)
**Does:** Takes a period's in-scope securities-transaction data and produces the **French Financial Transaction Tax** (*Taxe sur les transactions financières*, TTF) declaration dataset — taxable acquisitions of in-scope French equities, the **0.3%** tax base after intraday netting, exemptions, and the tax due — for filing/payment (via the accountable party, typically Euroclear France, or directly to the DGFiP).
**Standard:** Code général des impôts art. 235 ter ZD · DGFiP TTF guidance (BOFiP) · TTF reporting format

> The French **TTF** applies (at **0.3%**) to **acquisitions for consideration of equity securities** of French-headquartered companies whose **market capitalisation exceeds €1 billion**, where the security is admitted to trading. Tax is computed on the **net** end-of-day position per security per account (intraday purchases and sales net off), with statutory **exemptions** (e.g. primary-market issuance, market-making, intragroup, securities financing). The in-scope company list and rate are **set annually/by statute** — confirm the **current rate, the official list of in-scope companies, and the exemption rules** before generating.

---

## When this applies

- Acquisitions of in-scope French equities (and equivalent instruments such as depositary receipts) admitted to trading.
- The accountable party (account keeper / Euroclear France member, or the investment firm) reporting per the TTF cycle.
- Computation on the **net buyer position** per security per account at end of day.

---

## Input data required

| Group | Fields |
|---|---|
| Declarant | accountable party id, period (month), DGFiP reference |
| Per security/account | ISIN, issuer, in-scope flag, gross purchases, gross sales, net taxable quantity, price/value |
| Exemptions | exempt amounts by reason (primary market, market-making, intragroup, SFT) |
| Computation | taxable base (net acquisition value), rate, tax due |

If the in-scope status of a security or an exemption claim is unclear, **ask** — do not assume a security is in scope or that an exemption applies.

---

## Conversion procedure

1. **Read the source** — trade blotter / position data (CSV/JSON/pasted).
2. **Filter to in-scope securities** — match ISINs against the official in-scope list.
3. **Net per security per account** — net taxable acquisition = max(0, purchases − sales) for the day, valued at the acquisition price.
4. **Apply exemptions** — remove exempt amounts by reason.
5. **Compute tax** — taxable base × 0.3%.
6. **Emit the declaration dataset** and **validate** the arithmetic and reconciliation.

---

## Source → TTF field map

| From the source | → TTF field |
|---|---|
| ISIN / issuer | security identification |
| Gross purchases / sales | per-security daily flows |
| Net taxable acquisition value | taxable base component |
| Exempt amount + reason | exemption lines |
| Rate (0.3%) | tax rate |
| Tax due | computed tax |

---

## Document structure (declaration dataset)

```
TTFDeclaration
├── declarant   (accountable party, period)
├── lines[]     (per ISIN: net taxable value, exemptions, taxable base, tax)
└── totals      (taxable base, exemptions, tax due)
```

---

## Code tables (illustrative — confirm BOFiP)

### Exemption reasons

| Code | Meaning |
|---|---|
| `PRIMARY` | Primary-market issuance |
| `MARKETMAKING` | Market-making activity |
| `INTRAGROUP` | Intragroup transaction |
| `SFT` | Securities financing (repo / lending) |

---

## Calculation rules

- **Net taxable acquisition (per security/account/day)** = max(0, purchases − sales), valued at the acquisition price.
- **Taxable base** = net taxable acquisition value − exempt amounts.
- **Tax due** = taxable base × **0.3%**.
- Only **in-scope** securities (French HQ, > €1bn cap, admitted to trading) are taxed; recompute every figure and flag mismatches.

---

## Worked example (one security — end-to-end)

### Input — daily activity

```
Declarant FR-ACCT-0099, period 2026-02. ISIN FR0000120271 (in-scope, > €1bn).
  2026-02-10: bought 10,000 @ €60.00 ; sold 4,000 @ €60.50  → net buy 6,000
  Net acquisition value = 6,000 × €60.00 = €360,000.00
  Exempt (market-making) portion: €60,000.00
```

### Output — declaration dataset

```json
{
  "declarant": { "accountablePartyId": "FR-ACCT-0099", "period": "2026-02" },
  "lines": [
    {
      "isin": "FR0000120271",
      "inScope": true,
      "grossPurchasesQty": 10000,
      "grossSalesQty": 4000,
      "netTaxableQty": 6000,
      "netAcquisitionValue": 360000.00,
      "exemptAmount": 60000.00,
      "exemptReason": "MARKETMAKING",
      "taxableBase": 300000.00,
      "rate": 0.003,
      "taxDue": 900.00
    }
  ],
  "totals": { "taxableBase": 300000.00, "exemptAmount": 60000.00, "taxDue": 900.00 }
}
```

Checks shown: net buy 6,000 = 10,000 − 4,000; net acquisition value 6,000 × €60.00 = €360,000; taxable base = 360,000 − 60,000 exempt = €300,000; tax = 300,000 × 0.3% = €900.00.

---

## Validation checklist

- [ ] **Current rate (0.3%)** and the **official in-scope company list** confirmed; only in-scope ISINs taxed
- [ ] Positions **netted** per security/account/day (max(0, purchases − sales))
- [ ] Exemptions applied with a valid reason; taxable base = net acquisition value − exemptions
- [ ] Tax due = taxable base × 0.3%; totals reconcile to the line items
- [ ] Period and accountable-party reference correct
- [ ] Figures recomputed and match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the TTF rate, the official list of in-scope companies (> €1bn French issuers) and the exemption rules are set by statute/DGFiP and updated; confirm the current rate, in-scope list and BOFiP exemption rules before filing.*
