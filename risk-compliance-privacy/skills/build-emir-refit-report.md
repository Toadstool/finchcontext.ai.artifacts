# Build an EMIR REFIT Derivative Report (ISO 20022)

## Skill: Convert derivative-contract data into an EMIR REFIT ISO 20022 report

**Region:** European Union (EU/EEA-wide)
**Category:** Finance — EMIR derivative trade reporting (ESMA / trade repository)
**Does:** Takes a derivative contract's lifecycle data and produces an **EMIR REFIT** trade report as ESMA **ISO 20022 `auth.030.001.xx`** XML (Derivatives Reporting), submitted to a registered **trade repository (TR)** under Article 9 EMIR.
**Standard:** Regulation (EU) 648/2012 (EMIR) Art. 9 · EMIR REFIT RTS/ITS (Reg. (EU) 2022/1855 & 2022/1860) · ESMA ISO 20022 schemas (`auth.030` report, `auth.031` feedback) · ESMA validation rules

> Counterparties to derivative contracts must report new trades, modifications and lifecycle events to a **trade repository** by **T+1** under **EMIR REFIT** (in force since 29 April 2024), which moved reporting to **ISO 20022 XML** with ~203 fields, **UTI** (Unique Trade Identifier) and **UPI** (Unique Product Identifier), and ISO-standard formats throughout. Each report carries the two **counterparties** (LEI), the **action type / event type**, product and economic terms, valuation and margin/collateral data. Fields and validation rules are **versioned** — confirm the current `auth.030` schema and ESMA validation rules before submission.

---

## When this applies

- EU financial and non-financial counterparties (and, where applicable, the entity responsible for reporting) under EMIR Art. 9.
- New trades, modifications, corrections, terminations, and other lifecycle events — **T+1**.
- Dual-sided reporting (each counterparty/its delegate reports), reconciled by the TRs.

---

## Input data required

| Group | Fields |
|---|---|
| Counterparties | reporting counterparty LEI, other counterparty LEI, counterparty side (buyer/seller), nature/sector |
| Trade identifiers | **UTI**, prior UTI (for lifecycle), report tracking number, PTRR/package id where relevant |
| Action / event | action type (NEWT/MODI/CORR/EROR/TERM/POSC…), event type, event date |
| Product | **UPI**, asset class, contract type, ISIN where available |
| Economic terms | notional, currency, price/rate, effective & maturity dates, payment legs, direction |
| Valuation | contract value, currency, valuation type/date |
| Margins / collateral | initial & variation margin posted/received, collateralisation category |

If a required identifier (UTI, UPI, counterparty LEI) or the action type is missing, **ask** — do not invent a UTI or assume an action type.

---

## Conversion procedure

1. **Read the source** — trade/lifecycle record from the booking system (CSV/JSON/pasted).
2. **Determine the action & event** — NEWT for a new trade, MODI/CORR for changes, TERM for termination, etc.
3. **Assemble identifiers** — UTI (generated per the agreed flow), UPI for the product, both counterparty LEIs.
4. **Normalise** — dates ISO 8601, notionals/prices to ISO decimal formats, currencies ISO 4217, directions per leg.
5. **Emit** the `auth.030` document — counterparty-specific and common data per the report.
6. **Validate** — well-formedness, then ESMA validation rules; expect TR feedback (`auth.031`).

---

## Source → auth.030 field map (representative)

| From the source | → Element |
|---|---|
| Reporting counterparty LEI | `.../RptgCtrPty/Id/LEI` |
| Other counterparty LEI | `.../OthrCtrPty/Id/LEI` |
| Action type | `.../TxData/.../ActnTp` (or `TechAttrbts`) |
| UTI | `.../TxData/CtrctData/.../UnqTxIdr` |
| UPI | `.../TxData/CtrctData/.../UnqPdctIdr` |
| Notional / currency | `.../NtnlAmt/Amt Ccy` |
| Maturity date | `.../XprtnDt` |
| Contract value | `.../Valtn/.../Amt Ccy` |

---

## Structure (ISO 20022 auth.030)

```
Document
└── DerivsTradRpt
    └── TradData
        └── Rpt (1..n)  (New / Mod / Crrctn / Termntn / Pos…)
            ├── CtrPtySpcfcData   (RptgCtrPty, OthrCtrPty, side, sector)
            ├── CmonTradData
            │   ├── CtrctData     (UPI, asset class, product, ISIN)
            │   └── TxData        (UTI, notional, dates, price, legs, ActnTp)
            ├── Valtn             (contract value, type, date)
            └── Mrgns             (initial/variation margin, collateralisation)
```

---

## Code tables (illustrative — confirm against the EMIR REFIT validation rules)

### Action types

| Code | Meaning |
|---|---|
| `NEWT` | New trade |
| `MODI` | Modification |
| `CORR` | Correction |
| `TERM` | Termination |
| `EROR` | Error (cancel) |
| `POSC` | Position component |

### Asset classes

| Code | Meaning |
|---|---|
| `INTR` | Interest rate |
| `CURR` | Foreign exchange |
| `EQUI` | Equity |
| `COMM` | Commodity |
| `CRDT` | Credit |

---

## Calculation rules

- **UTI** is unique per trade and shared by both counterparties; lifecycle events reuse the same UTI.
- Notional and contract value carry an ISO 4217 currency; dates ISO 8601.
- Direction/legs must be internally consistent (payer/receiver, buyer/seller) with the product.
- Valuation and margin amounts reported per the collateralisation category.

---

## Worked example (new IRS trade — end-to-end)

### Input — trade booking

```
Reporting counterparty LEI 529900T8BM49AURSDO55 (financial, pays fixed),
other counterparty LEI 213800LBM6PT85IGM996.
EUR interest-rate swap, notional 50,000,000 EUR, UPI EZ9P2VQ6KXYZ, asset class INTR,
effective 2026-03-02, maturity 2031-03-02, action NEWT, UTI 529900T8BM49AURSDO55SWAP00000001,
mark-to-market value -120,000 EUR as of 2026-03-02.
```

### Output — auth.030 (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:auth.030.001.03">
  <DerivsTradRpt>
    <TradData>
      <Rpt>
        <New>
          <CtrPtySpcfcData>
            <CtrPty>
              <RptgCtrPty><Id><LEI>529900T8BM49AURSDO55</LEI></Id></RptgCtrPty>
              <OthrCtrPty><Id><LEI>213800LBM6PT85IGM996</LEI></Id></OthrCtrPty>
            </CtrPty>
          </CtrPtySpcfcData>
          <CmonTradData>
            <CtrctData>
              <UnqPdctIdr><Id>EZ9P2VQ6KXYZ</Id></UnqPdctIdr>
              <AsstClss>INTR</AsstClss>
            </CtrctData>
            <TxData>
              <UnqTxIdr>529900T8BM49AURSDO55SWAP00000001</UnqTxIdr>
              <ActnTp>NEWT</ActnTp>
              <NtnlAmt><Amt Ccy="EUR">50000000</Amt></NtnlAmt>
              <FctvDt>2026-03-02</FctvDt>
              <XprtnDt>2031-03-02</XprtnDt>
            </TxData>
          </CmonTradData>
          <Valtn>
            <CtrctVal><Amt Ccy="EUR">-120000</Amt></CtrctVal>
            <Tp>MTMA</Tp>
            <Dt>2026-03-02</Dt>
          </Valtn>
        </New>
      </Rpt>
    </TradData>
  </DerivsTradRpt>
</Document>
```

Normalisation shown: both counterparties by **LEI**; action **NEWT** with a shared **UTI** and a **UPI** for the product; notional/value carry `Ccy="EUR"`; dates ISO 8601; mark-to-market contract value `MTMA`.

---

## Validation checklist

- [ ] Correct **`auth.030` schema version** and EMIR REFIT validation rules
- [ ] Both **counterparty LEIs**, side and sector present; reporting responsibility correct
- [ ] **UTI** and **UPI** present and well-formed; lifecycle events reuse the UTI
- [ ] Action/event type valid; economic terms, dates and currencies ISO-formatted
- [ ] Valuation and margin/collateral fields populated per the category
- [ ] Document well-formed and passes ESMA validation; **T+1** deadline met; TR feedback (`auth.031`) reconciled
- [ ] Recomputed/derived values consistent with the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — EMIR REFIT field definitions, the ESMA `auth.030` schema version and validation rules are updated periodically; confirm the current schema, UPI/UTI generation flow and ESMA validation rules with your trade repository before use.*
