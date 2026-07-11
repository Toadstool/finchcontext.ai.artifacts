# Build the Italian FTT (Tobin Tax) Declaration

## Skill: Convert in-scope transactions into the Italian Financial Transaction Tax return (Modello FTT)

**Region:** Italy
**Category:** Tax — Imposta sulle transazioni finanziarie (FTT / "Tobin Tax")
**Does:** Takes a period's in-scope transaction data and produces the **Italian Financial Transaction Tax** declaration dataset (**Modello FTT**) — the share-transfer component, the derivatives component, and the high-frequency-trading component — for filing/payment to the **Agenzia delle Entrate**.
**Standard:** Legge 228/2012 (art. 1 cc. 491-500) · Decreto MEF 21/02/2013 · Agenzia delle Entrate FTT (Modello FTT) instructions

> The Italian **FTT** ("Tobin Tax") has three components: (1) **transfers of ownership of shares** and participating instruments issued by Italian-resident companies (rate **0.2%**, reduced to **0.1%** for regulated-market trades), on the **net daily balance** per instrument per person; (2) **derivatives** whose underlying is mainly Italian shares (a **fixed amount** per contract by notional band/instrument type); and (3) **high-frequency trading** on a portion of modified/cancelled orders. Exemptions apply (market-making, primary market, pension funds, etc.). Rates, bands and the small-cap exclusion list are **set by statute/MEF** — confirm the **current rates, derivative tariff and exemptions** before generating.

---

## When this applies

- Transfers of in-scope Italian shares/participating instruments; in-scope derivatives; HFT activity.
- The accountable party (intermediary, or the taxpayer where none intervenes) reporting per the FTT cycle.
- Share component on the **net daily balance** per instrument per beneficial owner.

---

## Input data required

| Group | Fields |
|---|---|
| Declarant | taxpayer/intermediary id, period (month/year), Agenzia reference |
| Shares | ISIN, issuer, net daily acquisition value, execution venue (regulated vs OTC), rate band |
| Derivatives | instrument type, notional band, number of contracts, fixed tariff per contract |
| HFT | count of modified/cancelled orders, taxable ratio |
| Exemptions | exempt amounts by reason |
| Computation | taxable base, rate/tariff, tax due per component |

If the in-scope status or the correct rate/tariff band is unclear, **ask** — do not assume scope, venue rate, or a derivative tariff band.

---

## Conversion procedure

1. **Read the source** — trade/position and derivative data (CSV/JSON/pasted).
2. **Classify by component** — shares, derivatives, HFT.
3. **Shares:** net per instrument per owner per day; value the net acquisition; apply **0.2%** (OTC) or **0.1%** (regulated market).
4. **Derivatives:** map each contract to its **fixed tariff** by instrument type and notional band; multiply by the number of contracts.
5. **HFT:** apply the rate to the taxable portion of cancelled/modified orders.
6. **Apply exemptions, sum, and emit** the declaration dataset; **validate** the arithmetic.

---

## Source → FTT field map

| From the source | → FTT field |
|---|---|
| ISIN / issuer | share-component instrument |
| Net daily acquisition value | share taxable base |
| Venue (regulated/OTC) | rate selector (0.1% / 0.2%) |
| Derivative type / notional band | derivative tariff selector |
| Number of contracts | derivative quantity |
| Cancelled/modified orders | HFT base |
| Exempt amount + reason | exemption lines |

---

## Document structure (declaration dataset)

```
FTTDeclaration
├── declarant       (taxpayer/intermediary, period)
├── shares[]        (per ISIN: net value, venue, rate, tax)
├── derivatives[]   (per type/band: contracts, tariff, tax)
├── hft             (orders base, rate, tax)
└── totals          (tax due by component + grand total)
```

---

## Code tables (illustrative — confirm MEF/Agenzia instructions)

### Share rates

| Venue | Rate |
|---|---|
| Regulated market / MTF | **0.1%** |
| OTC / other | **0.2%** |

### Derivative tariff (illustrative — by notional band)

| Instrument | Example fixed amount per contract |
|---|---|
| Options/warrants (low notional band) | small fixed € amount |
| Futures (higher notional band) | larger fixed € amount |

---

## Calculation rules

- **Share tax** = net daily acquisition value × rate (0.1% regulated / 0.2% OTC), per instrument per owner.
- **Derivative tax** = Σ (contracts × fixed tariff for the instrument/notional band).
- **HFT tax** = taxable order base × the HFT rate.
- **Total FTT** = share component + derivative component + HFT component − exemptions.
- Recompute every figure; flag mismatches with the source.

---

## Worked example (share + derivative — end-to-end)

### Input — period activity

```
Declarant IT-INT-0042, period 02/2026.
  Shares: ISIN IT0003128367 (in-scope), net daily acquisition value €500,000.00, executed OTC → 0.2%
  Derivatives: 20 futures contracts on an in-scope Italian-share index, notional band tariff €5.00/contract
```

### Output — declaration dataset

```json
{
  "declarant": { "intermediaryId": "IT-INT-0042", "period": "2026-02" },
  "shares": [
    {
      "isin": "IT0003128367",
      "inScope": true,
      "netAcquisitionValue": 500000.00,
      "venue": "OTC",
      "rate": 0.002,
      "taxDue": 1000.00
    }
  ],
  "derivatives": [
    {
      "instrumentType": "Future",
      "notionalBand": "B",
      "contracts": 20,
      "tariffPerContract": 5.00,
      "taxDue": 100.00
    }
  ],
  "hft": { "orderBase": 0.00, "rate": 0.0002, "taxDue": 0.00 },
  "totals": { "sharesTax": 1000.00, "derivativesTax": 100.00, "hftTax": 0.00, "grandTotal": 1100.00 }
}
```

Checks shown: share tax = €500,000 × 0.2% (OTC) = €1,000.00; derivative tax = 20 contracts × €5.00 tariff = €100.00; grand total €1,100.00 = 1,000 + 100 + 0.

---

## Validation checklist

- [ ] **Current rates** (0.1% regulated / 0.2% OTC), **derivative tariff bands** and exemptions confirmed
- [ ] Only **in-scope** Italian shares/derivatives taxed; small-cap/exclusion list applied
- [ ] Shares **netted** per instrument/owner/day; correct venue rate selected
- [ ] Derivative tax = contracts × the correct fixed tariff; HFT component computed where applicable
- [ ] Exemptions applied with a valid reason; totals reconcile by component and overall
- [ ] Period and declarant reference correct; figures recomputed and match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the Italian FTT rates, derivative tariff tables, the small-cap exclusion list and exemptions are set by statute/MEF and updated; confirm the current rates, tariff bands and Agenzia delle Entrate (Modello FTT) instructions before filing.*
