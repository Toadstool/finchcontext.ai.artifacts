# Build a FIU-IND STR / CTR (FINnet XML)

## Skill: Convert a flagged case into a FIU-IND report in the FINnet XML schema

**Region:** India
**Category:** AML — FIU-IND reporting (FINnet)
**Does:** Takes a flagged case and produces a **Financial Intelligence Unit – India (FIU-IND)** report — a Suspicious Transaction Report (**STR**), Cash Transaction Report (**CTR**), or other prescribed report — as **FINnet XML**, for submission through the **FINnet / FINGate** portal under the PMLA.
**Standard:** Prevention of Money Laundering Act, 2002 (PMLA) & Rules · FIU-IND reporting formats · FINnet 2.0 XML schema & validation utility

> Reporting entities (banks, FIs, intermediaries, designated businesses) file STR/CTR/NTR/CBWTR/CCR reports to **FIU-IND** through **FINnet**. The report is an XML document keyed to the FIU-IND **report format** for its type: a reporting-entity header, the **account(s)**, **transaction(s)**, **individual/entity** parties, and (for STR) the **grounds of suspicion** narrative. The FINnet schema, codes and the validation utility are **versioned** — confirm the **current FINnet schema and report format** before generating.

---

## When this applies

- Reporting entities under the PMLA filing STR/CTR/NTR/CCR to FIU-IND.
- **CTR** by the 15th of the following month; **STR** within 7 working days of concluding suspicion.
- Submission via FINnet after validation with the FIU report-generation/validation utility.

---

## Input data required

| Group | Fields |
|---|---|
| Reporting entity | RE registration number, name, principal officer, report type & period |
| Account(s) | account number, type, branch, open date, customer link |
| Transaction(s) | transaction id, date, amount (INR), mode (cash/transfer), debit/credit, counterparty |
| Party(ies) | individual (name, DOB, PAN/Aadhaar-masked, address) or entity (name, registration, PAN) |
| Suspicion (STR) | ground codes and the grounds-of-suspicion narrative |

If a required field (RE registration, transaction amount, party identifier) is missing, **ask** — do not invent identifiers or amounts.

---

## Conversion procedure

1. **Read the source** — case/transaction data (CSV/JSON/pasted).
2. **Select the report type** — STR/CTR/NTR/CCR; this fixes the format and mandatory blocks.
3. **Model accounts, transactions and parties** — link transactions to accounts and parties.
4. **Normalise** — amounts in INR (two decimals); dates `YYYY-MM-DD`; mask identifiers per the format; code values from FIU code lists.
5. **Add grounds (STR)** — ground code(s) and narrative.
6. **Emit the FINnet XML** and **validate** with the FIU utility before upload.

---

## Source → FINnet field map (representative)

| From the source | → FINnet element |
|---|---|
| RE registration number | `Report/ReportingEntity/RegNo` |
| Report type | `Report/ReportType` |
| Account number | `Account/AccountNo` |
| Transaction id / date | `Transaction/TxnId` / `Transaction/TxnDate` |
| Amount (INR) | `Transaction/Amount` |
| Debit/credit, mode | `Transaction/DrCr` / `Transaction/Mode` |
| Individual party | `Individual/Name`, `Individual/PAN` |
| Grounds of suspicion | `STR/Grounds` |

---

## Structure (FINnet XML)

```
Report
├── ReportingEntity   (RegNo, name, principal officer, report type/period)
├── Account (1..n)
├── Transaction (1..n)  (TxnId, date, amount, DrCr, mode, counterparty)
├── Individual / LegalEntity (1..n)
└── STR                 (ground codes + grounds-of-suspicion narrative)   [STR only]
```

---

## Code tables (illustrative — confirm the FIU code lists)

### Report types

| Code | Meaning |
|---|---|
| `STR` | Suspicious Transaction Report |
| `CTR` | Cash Transaction Report |
| `NTR` | Non-profit Org. Transaction Report |
| `CCR` | Counterfeit Currency Report |

### Transaction mode (illustrative)

| Code | Meaning |
|---|---|
| `C` | Cash |
| `T` | Transfer / electronic |
| `Q` | Cheque/DD |

---

## Calculation rules

- **Amounts in INR** with two decimals; CTR aggregates integrally-connected cash transactions per the rules (e.g. > ₹10 lakh).
- Each transaction links to an account and at least one party.
- Dates `YYYY-MM-DD`; PAN/identifier formatting and masking per the FIU format.

---

## Worked example (STR — end-to-end)

### Input — case

```
RE INB0001234 (Example Bank), principal officer R. Menon, report STR, period 2026-02.
Account 50100987654321 (savings, branch Mumbai-Fort), customer Ankit Verma PAN ABCPV1234K, DOB 1990-07-12.
Txn TX90011 on 2026-02-08, INR 9,80,000.00, cash credit; TX90012 on 2026-02-09, INR 9,60,000.00, cash credit.
Grounds: structuring of cash deposits just below threshold, inconsistent with declared income.
```

### Output — FINnet XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Report>
  <ReportingEntity>
    <RegNo>INB0001234</RegNo>
    <Name>Example Bank</Name>
    <PrincipalOfficer>R. Menon</PrincipalOfficer>
    <ReportType>STR</ReportType>
    <ReportPeriod>2026-02</ReportPeriod>
  </ReportingEntity>
  <Account>
    <AccountNo>50100987654321</AccountNo>
    <AccountType>SAVINGS</AccountType>
    <Branch>Mumbai-Fort</Branch>
  </Account>
  <Transaction>
    <TxnId>TX90011</TxnId>
    <TxnDate>2026-02-08</TxnDate>
    <Amount>980000.00</Amount>
    <DrCr>C</DrCr>
    <Mode>C</Mode>
    <AccountNo>50100987654321</AccountNo>
  </Transaction>
  <Transaction>
    <TxnId>TX90012</TxnId>
    <TxnDate>2026-02-09</TxnDate>
    <Amount>960000.00</Amount>
    <DrCr>C</DrCr>
    <Mode>C</Mode>
    <AccountNo>50100987654321</AccountNo>
  </Transaction>
  <Individual>
    <Name>Ankit Verma</Name>
    <PAN>ABCPV1234K</PAN>
    <DOB>1990-07-12</DOB>
    <AccountNo>50100987654321</AccountNo>
  </Individual>
  <STR>
    <Grounds>Structuring of cash deposits just below the reporting threshold over consecutive days, inconsistent with the customer's declared income profile.</Grounds>
  </STR>
</Report>
```

Normalisation shown: amounts in INR with two decimals (`980000.00`, `960000.00`); both cash credits linked to the same account and party; report type `STR` with a grounds-of-suspicion narrative; dates `YYYY-MM-DD`; PAN carried verbatim.

---

## Validation checklist

- [ ] Correct **report type** (STR/CTR/NTR/CCR) and **current FINnet schema/format**
- [ ] RE registration number and principal officer present
- [ ] Each transaction links to an account and party; **amounts in INR** (two decimals)
- [ ] Party identifiers (PAN/DOB) present and formatted/masked per the format
- [ ] **STR grounds** code(s) and narrative present
- [ ] XML well-formed and **passes the FIU validation utility** before FINnet upload

---

*Last updated: 2026-06-20 — the FINnet XML schema, report formats, code lists and validation utility are updated by FIU-IND; confirm the current FINnet 2.0 schema, report format and codes against FIU-IND guidance before submitting.*
