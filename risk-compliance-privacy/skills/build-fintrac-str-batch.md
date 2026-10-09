# Build a FINTRAC STR / LCTR Batch Report

## Skill: Convert flagged transactions into a FINTRAC batch report (STR / LCTR)

**Region:** Canada
**Category:** AML — FINTRAC reporting (STR / LCTR)
**Does:** Takes a suspicion case or large-cash transactions and produces a **FINTRAC** report — a **Suspicious Transaction Report (STR)** or **Large Cash Transaction Report (LCTR)** — as the **FINTRAC batch XML** for submission through the **FINTRAC Web Reporting System (FWR) / API batch** under the PCMLTFA.
**Standard:** Proceeds of Crime (Money Laundering) and Terrorist Financing Act (PCMLTFA) & Regulations · FINTRAC reporting specifications (STR/LCTR) · FINTRAC batch schema (current reporting system)

> **Reporting entities** must file **STRs**, **LCTRs** (cash ≥ CAD 10,000), **EFTRs** (international electronic funds transfers ≥ CAD 10,000) and other reports with **FINTRAC**. The current system uses a structured **batch** format: a report header (reporting entity, report type), the **transaction(s)** with **starting/completing actions**, the **conductors/on-behalf-of** parties and accounts, and — for an STR — the **reasons for suspicion** and any **ML/TF indicators**. FINTRAC's reporting specifications and code lists are **versioned** — confirm the **current FINTRAC report specification and schema** before generating.

---

## When this applies

- Reporting entities under the PCMLTFA (banks, MSBs, securities dealers, casinos, etc.).
- **LCTR/EFTR** within the prescribed time; **STR** "as soon as practicable" after suspicion is established.
- 24/7 reporting obligation; batch or online submission via the FINTRAC reporting system.

---

## Input data required

| Group | Fields |
|---|---|
| Reporting entity | RE identifier/number, name, location, contact |
| Report | report type (STR/LCTR), reference, reporting date |
| Transaction | date/time, amount (CAD), method, account, direction, starting & completing actions |
| Conductor / on-behalf-of | person/entity name, DOB/registration, ID, address, occupation |
| Suspicion (STR) | reasons for suspicion narrative; ML/TF indicators |

If a required field (RE identifier, transaction amount, conductor identifier) is missing, **ask** — do not fabricate party or amount data.

---

## Conversion procedure

1. **Read the source** — transaction/case data (CSV/JSON/pasted).
2. **Select the report type** — STR vs LCTR (vs EFTR); this fixes mandatory fields.
3. **Model the transaction** — starting action (where funds come from) and completing action (where they go), with conductor / on-behalf-of parties.
4. **Normalise** — amounts in CAD; dates `YYYY-MM-DD` (times where required); code values from FINTRAC lists.
5. **Add reasons/indicators (STR)** — the suspicion narrative and ML/TF indicator codes.
6. **Emit the FINTRAC batch XML** and **validate** against the schema before submission.

---

## Source → FINTRAC field map (representative)

| From the source | → FINTRAC element |
|---|---|
| RE identifier | `Report/ReportingEntity/Identifier` |
| Report type | `Report/ReportType` |
| Transaction date | `Transaction/Date` |
| Amount (CAD) | `Transaction/Amount` |
| Starting action | `Transaction/StartingAction` |
| Completing action | `Transaction/CompletingAction` |
| Conductor | `Transaction/Conductor` |
| Reasons for suspicion | `STR/ReasonsForSuspicion` |
| ML/TF indicators | `STR/Indicators` |

---

## Structure (FINTRAC batch XML)

```
Report
├── ReportingEntity   (identifier, name, location, contact)
├── ReportType        (STR | LCTR | EFTR)
├── Transaction (1..n)
│   ├── Date / Amount / Method
│   ├── StartingAction   (source of funds: conductor, account)
│   ├── CompletingAction (disposition: beneficiary, account)
│   └── OnBehalfOf
└── STR   (ReasonsForSuspicion + Indicators)   [STR only]
```

---

## Code tables (illustrative — confirm FINTRAC code lists)

### Report types

| Code | Meaning |
|---|---|
| `STR` | Suspicious Transaction Report |
| `LCTR` | Large Cash Transaction Report |
| `EFTR` | Electronic Funds Transfer Report |

### Transaction method (illustrative)

| Code | Meaning |
|---|---|
| `Cash` | Cash |
| `EFT` | Electronic funds transfer |
| `Cheque` | Cheque |

---

## Calculation rules

- **LCTR threshold:** cash ≥ **CAD 10,000** (single or per the 24-hour rule) triggers an LCTR.
- Amounts in **CAD**; each transaction has a **starting** and **completing** action that reconcile.
- Dates `YYYY-MM-DD`; conductor/on-behalf-of parties carry consistent identifiers.

---

## Worked example (LCTR — end-to-end)

### Input — large cash transaction

```
RE 87654321 (Example Bank), location Toronto ON. LCTR.
Transaction 2026-02-11 11:05, CAD 14,200.00 cash deposit.
Conductor: Marc Tremblay, DOB 1979-04-22, 22 Yonge St Toronto ON, occupation contractor,
ID driver's licence ON-T1234-56789. Completing action: credit to account 003-12345-6789012.
Report reference LCTR-2026-02-0457; reporting date 2026-02-12.
```

### Output — FINTRAC batch XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Report>
  <ReportingEntity>
    <Identifier>87654321</Identifier>
    <Name>Example Bank</Name>
    <Location>Toronto, ON</Location>
  </ReportingEntity>
  <ReportType>LCTR</ReportType>
  <Reference>LCTR-2026-02-0457</Reference>
  <ReportingDate>2026-02-12</ReportingDate>
  <Transaction>
    <Date>2026-02-11</Date>
    <Time>11:05</Time>
    <Amount currency="CAD">14200.00</Amount>
    <Method>Cash</Method>
    <StartingAction>
      <Conductor>
        <Name>Marc Tremblay</Name>
        <DOB>1979-04-22</DOB>
        <Address>22 Yonge St, Toronto, ON</Address>
        <Occupation>Contractor</Occupation>
        <Identification type="DriversLicence">ON-T1234-56789</Identification>
      </Conductor>
    </StartingAction>
    <CompletingAction>
      <DispositionType>Deposit</DispositionType>
      <Account>003-12345-6789012</Account>
    </CompletingAction>
  </Transaction>
</Report>
```

Normalisation shown: amount `CAD 14,200.00` is ≥ CAD 10,000, triggering the **LCTR**; the cash receipt modelled as a **StartingAction** (conductor) and the deposit as a **CompletingAction** (account); ID carried with its type; dates `YYYY-MM-DD`.

---

## Validation checklist

- [ ] Correct **report type** (STR/LCTR/EFTR) and **current FINTRAC specification/schema**
- [ ] RE identifier and report reference present
- [ ] Each transaction has reconciling **starting and completing actions**; **amounts in CAD**
- [ ] Conductor / on-behalf-of identifiers present; LCTR threshold/24-hour rule applied correctly
- [ ] **STR** includes reasons for suspicion and ML/TF indicator(s)
- [ ] XML well-formed and **validates against the FINTRAC schema** before submission

---

*Last updated: 2026-09-27 — FINTRAC report specifications, the batch schema and code lists are updated as the reporting system evolves; confirm the current STR/LCTR specification, schema and thresholds against FINTRAC guidance before submitting.*
