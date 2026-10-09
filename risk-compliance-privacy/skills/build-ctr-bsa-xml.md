# Build a FinCEN CTR (Currency Transaction Report) Batch XML

## Skill: Convert cash-transaction data into a FinCEN CTR BSA E-Filing XML

**Region:** United States
**Category:** FinCEN — Currency Transaction Report (FinCEN Form 112, BSA E-Filing)
**Does:** Takes a financial institution's reportable cash transactions and produces the **FinCEN CTR (Form 112)** batch XML — the filing institution, each person involved (conductor / person on whose behalf), and the cash-in / cash-out amounts and accounts — ready to submit through the **BSA E-Filing System**.
**Standard:** FinCEN CTR (Form 112) BSA E-Filing XML batch schema

> The AI builds the report from your transaction data; it does **not** submit (BSA E-Filing requires enrolled credentials). A CTR is required for cash transactions **exceeding $10,000** in a business day (aggregated by person), and is due within **15 days**. Complete and aggregate accurately — under-reporting or structuring is a serious offense. Validate against the BSA XML schema before submission.

---

## When this applies

- A financial institution (bank, MSB, casino) reporting currency transactions over $10,000.
- Use it to aggregate cash-in and cash-out per person per business day and build the Part I person records and Part III institution record.
- Not for suspicious activity (SAR) — that is a separate FinCEN report.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON list of cash transactions with person, account, type (cash-in/out), and amount. Identify the filing institution.
2. **Aggregate per person per business day** — sum cash-in and cash-out separately; flag if either exceeds $10,000 (reportable).
3. **Build Part I person records** — each person, role (conductor / person on whose behalf / common carrier), identity (name, address, TIN, ID document).
4. **Build the transaction amounts** — total cash-in, total cash-out, and the accounts/foreign-cash details.
5. **Build Part III** — the filing institution (name, EIN, type, address).
6. **Emit** the batch XML.
7. **Validate** with the checklist — totals exceed $10,000 and are correctly aggregated.

---

## Source → CTR field map

| From the source | → CTR element |
|---|---|
| Filing institution name + EIN | `FilingInstitution/Name`, `EIN` |
| Person name | `CurrencyTransaction/Person/Name` |
| Person role | `CurrencyTransaction/Person/Role` |
| Person TIN / ID | `CurrencyTransaction/Person/TIN`, `CurrencyTransaction/Person/IdentificationDocument` |
| Cash-in amount | `CurrencyTransaction/CashInAmount` |
| Cash-out amount | `CurrencyTransaction/CashOutAmount` |
| Account number | `Account/AccountNumber` |
| Transaction date | `ActivityDate` |

---

## Worked example (end-to-end)

### Input — cash transactions (CSV)

Filing institution: First Example Bank NA (bank), EIN 98-7654321. John A Doe made both deposits for himself.

```
person,tin,date,type,amount,account
John A Doe,123-45-6789,2026-03-04,cash_in,8000,1001
John A Doe,123-45-6789,2026-03-04,cash_in,5000,1001
```

### After extraction + normalization (intermediate)

```json
{
  "filingInstitution": { "name": "First Example Bank NA", "ein": "987654321", "type": "bank" },
  "activityDate": "2026-03-04",
  "persons": [
    {
      "name": "John A Doe",
      "tin": "123456789",
      "role": "conductor_and_on_behalf",
      "cashIn": 13000.00,
      "cashOut": 0.00,
      "account": "1001"
    }
  ],
  "reportable": true
}
```

### Output — FinCEN CTR batch XML

```xml
<EFilingBatchXML xmlns="www.fincen.gov/base">
  <FinCENReport>
    <FilingInstitution>
      <Name>First Example Bank NA</Name>
      <EIN>987654321</EIN>
    </FilingInstitution>
    <CurrencyTransaction>
      <ActivityDate>2026-03-04</ActivityDate>
      <Person>
        <Name>John A Doe</Name>
        <TIN>123456789</TIN>
        <Role>ConductorAndOnBehalfOf</Role>
      </Person>
      <CashInAmount>13000</CashInAmount>
      <CashOutAmount>0</CashOutAmount>
      <Account><AccountNumber>1001</AccountNumber></Account>
    </CurrencyTransaction>
  </FinCENReport>
</EFilingBatchXML>
```

*Normalisation notes:* the two same-day cash-ins for the same person aggregate to **13,000**, which exceeds $10,000 → reportable; TIN and EIN are 9 digits without hyphens; the person is both conductor and the person on whose behalf the transaction was made.

---

## Document structure

```
EFilingBatchXML
└── FinCENReport
    ├── FilingInstitution (Name, EIN, type, address)   ← Part III
    └── CurrencyTransaction
        ├── ActivityDate
        ├── Person[]  (role, Name, TIN, ID document, address)  ← Part I
        ├── CashInAmount / CashOutAmount                       ← Part II
        └── Account (AccountNumber)
```

---

## Code tables

### Person role

| Role | Meaning |
|---|---|
| `Conductor` | Individual conducting the transaction |
| `OnBehalfOf` | Person on whose behalf the transaction is conducted |
| `ConductorAndOnBehalfOf` | Both (acting for self) |
| `CommonCarrier` | Common carrier |

---

## Calculation rules

- **Aggregate** cash-in and cash-out **separately** per person per business day.
- **Reportable** if cash-in OR cash-out **exceeds $10,000** (more than, not equal to).
- Multiple transactions by/for the same person in a day aggregate; do not split.
- Recompute aggregates from the transaction list; never copy a printed total.

---

## Validation checklist

- [ ] Filing institution identity (name, EIN, type) present
- [ ] Cash-in and cash-out aggregated per person per business day
- [ ] Reportable threshold (> $10,000) correctly applied
- [ ] Each person's role and identity (name, TIN, ID document) complete
- [ ] Accounts and transaction date captured
- [ ] XML well-formed and validated against the BSA CTR schema before BSA E-Filing submission (within 15 days)

*Last updated: 2026-06-26 — verify the FinCEN CTR (Form 112) BSA E-Filing XML schema, role codes and aggregation rules against bsaefiling.fincen.gov before submitting.*
