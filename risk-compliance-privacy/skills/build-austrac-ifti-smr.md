# Build an AUSTRAC IFTI / SMR Report (XML)

## Skill: Convert reportable transactions into AUSTRAC IFTI / SMR / TTR XML

**Region:** Australia
**Category:** AML/CTF — AUSTRAC reporting (IFTI / SMR / TTR)
**Does:** Takes reportable transactions or a suspicion case and produces an **AUSTRAC** report — an **International Funds Transfer Instruction (IFTI)**, **Suspicious Matter Report (SMR)**, or **Threshold Transaction Report (TTR)** — as the AUSTRAC **XML** message for submission via **AUSTRAC Online / the reporting channel** under the AML/CTF Act.
**Standard:** Anti-Money Laundering and Counter-Terrorism Financing Act 2006 · AUSTRAC reporting specifications (IFTI-E, SMR, TTR) · AUSTRAC XML message schema

> **Reporting entities** must lodge **TTRs** (cash/physical-currency transactions ≥ AUD 10,000), **IFTIs** (international funds transfer instructions), and **SMRs** (suspicious matters) with **AUSTRAC**. Each report is an XML message with the **reporting entity**, the **transaction/transfer** details, the **parties** (ordering/beneficiary customer, payer/payee), and — for an SMR — the **grounds for suspicion**. AUSTRAC's message specifications and code lists are **versioned** — confirm the **current AUSTRAC report specification and schema** before generating.

---

## When this applies

- Reporting entities enrolled with AUSTRAC (banks, remitters, gaming, bullion, digital-currency exchanges).
- **TTR** within 10 business days; **IFTI** within 10 business days of the instruction; **SMR** within 3 business days (24 hours if terrorism-financing).
- Lodgement via AUSTRAC Online (or system-to-system channel).

---

## Input data required

| Group | Fields |
|---|---|
| Reporting entity | AUSTRAC RE number, name, branch/contact |
| Report | report type (IFTI/SMR/TTR), reference, reporting date |
| Transaction/transfer | date, amount (AUD + foreign currency where applicable), direction (in/out), instructing/beneficiary institution |
| Ordering customer | name, address, DOB/registration, account, identifier |
| Beneficiary | name, address, account, institution, country |
| Suspicion (SMR) | grounds for suspicion narrative; indicator(s) |

If a required field (RE number, amount, a customer identifier) is missing, **ask** — do not fabricate party or amount data.

---

## Conversion procedure

1. **Read the source** — transaction/case data (CSV/JSON/pasted).
2. **Select the report type** — IFTI / SMR / TTR; this fixes mandatory blocks.
3. **Model parties** — ordering customer, beneficiary, instructing/beneficiary institutions.
4. **Normalise** — amounts in AUD (and foreign ccy where relevant); dates `YYYY-MM-DD`; ISO country codes; code values from AUSTRAC lists.
5. **Add grounds (SMR)** — the suspicion narrative and indicator(s).
6. **Emit the AUSTRAC XML** and **validate** against the schema before lodging.

---

## Source → AUSTRAC field map (IFTI, representative)

| From the source | → AUSTRAC element |
|---|---|
| RE number | `Report/ReportingEntity/RENumber` |
| Report type | `Report/ReportType` |
| Transfer date | `Transfer/Date` |
| Amount (AUD) | `Transfer/Amount/AUD` |
| Direction | `Transfer/Direction` (IN/OUT) |
| Ordering customer | `Transfer/OrderingCustomer` |
| Beneficiary | `Transfer/Beneficiary` |
| Beneficiary country | `Transfer/Beneficiary/Country` |
| Grounds (SMR) | `SMR/GroundsForSuspicion` |

---

## Structure (AUSTRAC XML)

```
Report
├── ReportingEntity   (RENumber, name, contact)
├── ReportType        (IFTI | SMR | TTR)
├── Transfer / Transaction
│   ├── Date / Amount / Direction
│   ├── OrderingCustomer   (party + account)
│   ├── Beneficiary        (party + account + country)
│   └── Institutions       (instructing / beneficiary)
└── SMR/GroundsForSuspicion   [SMR only]
```

---

## Code tables (illustrative — confirm AUSTRAC code lists)

### Report types

| Code | Meaning |
|---|---|
| `IFTI` | International Funds Transfer Instruction |
| `SMR` | Suspicious Matter Report |
| `TTR` | Threshold Transaction Report |

### Direction

| Code | Meaning |
|---|---|
| `OUT` | Sent from Australia |
| `IN` | Received into Australia |

---

## Calculation rules

- **TTR threshold:** physical currency ≥ **AUD 10,000** (or foreign equivalent) triggers a TTR.
- Amounts in **AUD**; where the transfer is in a foreign currency, carry both the foreign amount/currency and the AUD equivalent.
- Dates `YYYY-MM-DD`; ISO 3166 country codes; each party has a consistent identifier set.

---

## Worked example (outgoing IFTI — end-to-end)

### Input — transfer

```
RE 100123456 (Example Remittance Pty Ltd). Outgoing international transfer 2026-02-12.
Amount AUD 18,500.00 (= USD 12,100.00). Ordering customer: Liam Carter, 5 King St, Sydney NSW,
DOB 1982-09-30. Beneficiary: Hugo Martins, account PT50000201231234567890154, Lisbon, country PT.
Instructing institution: Example Remittance; beneficiary institution: Banco PT.
Report reference IFTI-2026-02-0099; reporting date 2026-02-13.
```

### Output — AUSTRAC IFTI XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Report>
  <ReportingEntity>
    <RENumber>100123456</RENumber>
    <Name>Example Remittance Pty Ltd</Name>
  </ReportingEntity>
  <ReportType>IFTI</ReportType>
  <Reference>IFTI-2026-02-0099</Reference>
  <ReportingDate>2026-02-13</ReportingDate>
  <Transfer>
    <Date>2026-02-12</Date>
    <Direction>OUT</Direction>
    <Amount>
      <AUD>18500.00</AUD>
      <Foreign currency="USD">12100.00</Foreign>
    </Amount>
    <OrderingCustomer>
      <Name>Liam Carter</Name>
      <DOB>1982-09-30</DOB>
      <Address>5 King St, Sydney NSW</Address>
    </OrderingCustomer>
    <Beneficiary>
      <Name>Hugo Martins</Name>
      <Account>PT50000201231234567890154</Account>
      <Institution>Banco PT</Institution>
      <Country>PT</Country>
    </Beneficiary>
    <InstructingInstitution>Example Remittance Pty Ltd</InstructingInstitution>
  </Transfer>
</Report>
```

Normalisation shown: amount carried as **AUD 18,500.00** with the foreign leg `USD 12,100.00`; direction `OUT`; beneficiary country as ISO `PT`; report type `IFTI`; dates `YYYY-MM-DD`.

---

## Validation checklist

- [ ] Correct **report type** (IFTI/SMR/TTR) and **current AUSTRAC specification/schema**
- [ ] RE number and report reference present; reporting within the deadline (TTR/IFTI 10 business days; SMR 3 business days / 24h)
- [ ] Ordering customer and beneficiary parties present with identifiers; **AUD amount** (plus foreign ccy where applicable)
- [ ] ISO country codes; dates `YYYY-MM-DD`
- [ ] **SMR** includes a grounds-for-suspicion narrative and indicator(s)
- [ ] XML well-formed and **validates against the AUSTRAC schema** before lodging

---

*Last updated: 2026-06-20 — AUSTRAC report specifications, schema versions and code lists (and AML/CTF reforms) change; confirm the current IFTI/SMR/TTR specification, schema and thresholds against AUSTRAC guidance before submitting.*
