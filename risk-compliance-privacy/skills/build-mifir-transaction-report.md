# Build a MiFIR Transaction Report (ESMA ISO 20022)

## Skill: Convert executed-trade data into an ESMA MiFIR transaction report (auth.016)

**Region:** European Union (EU/EEA-wide)
**Category:** Finance — MiFIR transaction reporting (ESMA / NCA)
**Does:** Takes an investment firm's executed-order data and produces a **MiFIR transaction report** as the ESMA **ISO 20022 `auth.016.001.xx`** XML (Financial Instrument Reporting Transaction Report), submitted to the national competent authority (NCA) under Article 26 MiFIR.
**Standard:** Regulation (EU) 600/2014 (MiFIR) Art. 26 · Commission Delegated Regulation (EU) 2017/590 (RTS 22) · ESMA ISO 20022 reporting schema (`auth.016`) · ESMA validation rules

> Investment firms executing transactions in reportable financial instruments must send a **transaction report** to their NCA by **T+1**. The message is ESMA's **ISO 20022 `auth.016`**: a header plus one `Tx` block per transaction, identifying the **executing/submitting firm** (LEI), buyer and seller (LEI for legal persons, **national client identifier / CONCAT** for naturals), the instrument (ISIN or reference-data attributes), price, quantity, venue (MIC), and flags (short sale, waiver, OTC post-trade, commodity derivative). The schema version and **RTS 22 validation rules** are **versioned** — confirm the current `auth.016` version and ESMA validations before submission.

---

## When this applies

- Investment firms (and certain credit institutions/ARMs) reporting under MiFIR Art. 26.
- Transactions in instruments admitted to trading / traded on an EU venue, or whose underlying is.
- **T+1** reporting; corrections (CANC/NEWT) and the LEI "no LEI, no trade" rule apply.

---

## Input data required

| Group | Fields |
|---|---|
| Reporting parties | executing firm LEI, submitting entity LEI, NCA |
| Transaction | TxId (TRN), trading date-time (UTC), quantity, price, currency, venue (MIC), trading capacity (DEAL/MTCH/AOTC) |
| Buyer / seller | LEI (legal person) or national ID / **CONCAT** (natural person), country of branch |
| Decision makers | investment & execution decision within firm (LEI / national ID / algo) |
| Instrument | ISIN, or full reference data (CFI, notional, underlying, expiry) for non-ISIN |
| Flags | short-sale indicator, waiver, OTC post-trade, commodity-derivative, securities-financing |

If a required party identifier (LEI / national ID) or instrument identifier is missing, **ask** — under "no LEI, no trade" a legal-person trade cannot be reported without the LEI.

---

## Conversion procedure

1. **Read the source** — order/execution record (CSV/JSON/pasted).
2. **Identify parties** — LEI for legal persons; national identifier / CONCAT for naturals (per the country priority list in RTS 22 Annex II).
3. **Resolve the instrument** — ISIN where it exists; otherwise the reference-data attributes.
4. **Normalise** — date-times to **UTC ISO 8601**, prices/quantities to the schema's decimal rules, MIC for the venue (`XOFF`/`XXXX` where applicable).
5. **Emit** the `auth.016` document — `FinInstrmRptgTxRpt` with one `Tx/New` per transaction.
6. **Validate** — well-formedness, then ESMA / RTS 22 content rules.

---

## Source → auth.016 field map (representative)

| From the source | → Element |
|---|---|
| Transaction reference number | `Tx/New/TxId` |
| Executing firm LEI | `Tx/New/ExctgPty` |
| Buyer LEI / national ID | `Tx/New/Buyr/AcctOwnr/Id` |
| Seller LEI / national ID | `Tx/New/Sellr/AcctOwnr/Id` |
| Trading date-time (UTC) | `Tx/New/Tx/TradDt` |
| Price / currency | `Tx/New/Tx/Pric/Pric/MntryVal/Amt Ccy` |
| Quantity | `Tx/New/Tx/Qty/Unit` |
| Venue MIC | `Tx/New/Tx/TradVn` |
| ISIN | `Tx/New/FinInstrm/Id` |
| Short-sale indicator | `Tx/New/AddtlAttrbts/ShrtSellgInd` |

---

## Structure (ISO 20022 auth.016)

```
Document
└── FinInstrmRptgTxRpt
    └── Tx (1..n)
        └── New
            ├── TxId / ExctgPty / SubmitgPty
            ├── Buyr / Sellr            (AcctOwnr Id: LEI or Prsn/Othr CONCAT)
            ├── OrdrTrnsmssn
            ├── Tx                      (TradDt, TradgCpcty, Qty, Pric, TradVn, CtryOfBrnch)
            ├── FinInstrm               (Id = ISIN, or full Othr ref data)
            ├── InvstmtDcsnPrsn / ExctgPrsn
            └── AddtlAttrbts            (ShrtSellgInd, Wvr, OTCPstTradInd, CmmdtyDerivInd)
```

---

## Code tables (illustrative — confirm against RTS 22)

### Trading capacity

| Code | Meaning |
|---|---|
| `DEAL` | Dealing on own account |
| `MTCH` | Matched principal |
| `AOTC` | Any other capacity (agency) |

### Short-sale indicator

| Code | Meaning |
|---|---|
| `SESH` | Short sale |
| `SELL` | No short sale |
| `SSEX` | Short sale exempt |
| `UNDI` | Information not available |

---

## Calculation rules

- **TxId** unique per executing firm; corrections reference it via a `Cxl` then a new `New`.
- Trading **date-time in UTC** with microsecond/second granularity per venue type.
- Price as `MntryVal` (monetary), `Pctg`, `Yld`, or `BsisPts` per instrument; `NoNAmt`/`NotApplbl` only where allowed.
- Quantity expressed as `Unit`, `NmnlVal`, or `MntryVal` consistent with the instrument.

---

## Worked example (equity trade — end-to-end)

### Input — execution record

```
Executing firm LEI 529900T8BM49AURSDO55, client (legal person) buyer LEI 213800LBM6PT85IGM996
Sold by firm own account. ISIN DE0007100000, 500 shares @ 71.25 EUR, venue XETR (MIC XETR),
trade 2026-02-10T09:31:07.123456Z, capacity DEAL, not a short sale.
Transaction reference TRN20260210000123; submitting entity is the executing firm.
```

### Output — auth.016 (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:auth.016.001.01">
  <FinInstrmRptgTxRpt>
    <Tx>
      <New>
        <TxId>TRN20260210000123</TxId>
        <ExctgPty>529900T8BM49AURSDO55</ExctgPty>
        <SubmitgPty>529900T8BM49AURSDO55</SubmitgPty>
        <Buyr>
          <AcctOwnr><Id><LEI>213800LBM6PT85IGM996</LEI></Id></AcctOwnr>
        </Buyr>
        <Sellr>
          <AcctOwnr><Id><LEI>529900T8BM49AURSDO55</LEI></Id></AcctOwnr>
        </Sellr>
        <Tx>
          <TradDt>2026-02-10T09:31:07.123456Z</TradDt>
          <TradgCpcty>DEAL</TradgCpcty>
          <Qty><Unit>500</Unit></Qty>
          <Pric><Pric><MntryVal><Amt Ccy="EUR">71.25</Amt></MntryVal></Pric></Pric>
          <TradVn>XETR</TradVn>
        </Tx>
        <FinInstrm><Id>DE0007100000</Id></FinInstrm>
        <AddtlAttrbts>
          <ShrtSellgInd>SELL</ShrtSellgInd>
        </AddtlAttrbts>
      </New>
    </Tx>
  </FinInstrmRptgTxRpt>
</Document>
```

Normalisation shown: trade time as **UTC** ISO 8601 with microseconds; price as a monetary value with `Ccy="EUR"`; both parties identified by **LEI** (legal persons); venue carried as the **MIC** `XETR`; short-sale flag `SELL` (not a short sale).

---

## Validation checklist

- [ ] Correct **`auth.016` version** and ESMA / RTS 22 validation rules
- [ ] Executing and submitting firm **LEIs** present; buyer/seller identified by LEI or national ID/CONCAT
- [ ] **"No LEI, no trade"** respected for legal-person parties
- [ ] Trading date-time in **UTC**; price/quantity expressed in the correct schema type; venue MIC valid
- [ ] Flags (short sale, waiver, OTC post-trade, commodity derivative) set correctly
- [ ] Unique **TxId**; corrections modelled as cancel + new
- [ ] Document well-formed and passes ESMA content validation; **T+1** deadline met

---

*Last updated: 2026-06-20 — the ESMA `auth.016` schema version and RTS 22 validation rules evolve (and MiFIR review changes are pending); confirm the current schema version, national-identifier priority list and ESMA validation rules with your NCA before use.*
