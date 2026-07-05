# Build FinCEN Form 8300 E-File (Cash Payments over $10,000)

## Skill: Convert a cash-receipt record into a Form 8300 BSA E-Filing submission

**Region:** United States
**Category:** FinCEN — Report of Cash Payments Over $10,000 Received in a Trade or Business (Form 8300, BSA E-Filing)
**Does:** Takes a business's record of a large cash receipt (payer identity, transaction, payment breakdown) and produces the **FinCEN/IRS Form 8300** e-file dataset — Parts I–IV with the cash aggregation and payment-method breakdown — ready to submit through the **BSA E-Filing System**.
**Standard:** FinCEN Form 8300 BSA E-Filing (single/batch XML)

> The AI builds the report; it does **not** submit (BSA E-Filing requires enrolled credentials). Form 8300 is due within **15 days** of receiving more than **$10,000 in cash** in one transaction or related transactions, and e-filing is **mandatory** for businesses required to e-file information returns. A written statement to each named payer is due by **January 31** of the following year. "Cash" includes currency plus certain cashier's checks / money orders ≤ $10,000 received in a designated reporting transaction.

---

## When this applies

- Any trade or business (dealer, jeweler, contractor, law firm, university…) receiving > $10,000 in cash in a single or related transactions — not just financial institutions.
- Related transactions within 24 hours — or a series of connected installments within 12 months — aggregate toward the threshold.
- Not for bank currency transactions — banks file the CTR (Form 112) instead.

---

## Conversion procedure

1. **Read the source.** Accept the receipt record as JSON/CSV/pasted text: payer (Part I), any person on whose behalf the transaction was conducted (Part II), the transaction and payment breakdown (Part III), and the receiving business (Part IV). Ask for missing required identity fields — payer TIN and ID document are required unless a documented exception applies.
2. **Aggregate the cash received** — sum currency and treated-as-cash instruments across related transactions/installments; confirm the total **exceeds $10,000**.
3. **Break down the payment method** — US currency, foreign currency (with country), cashier's checks, money orders, bank drafts, traveler's checks (issuer and serial numbers for instruments).
4. **Classify the transaction** — map to the Part III transaction-type codes (e.g. personal property purchase, real property, services, loan repayment, escrow).
5. **Flag if suspicious** — if the source indicates suspicion (structured installments, refused ID), set the suspicious-transaction indicator; remind the user a SAR-style voluntary report or referral may also apply.
6. **Emit** the 8300 e-file dataset and report both deadlines (15 days; payer statement by January 31).
7. **Validate** with the checklist.

---

## Source → Form 8300 field map

| From the source | → Form 8300 part / field |
|---|---|
| Payer name / address / TIN / DOB | Part I, items 2–14 (`Payer/Name`, `TIN`, `BirthDate`) |
| Payer ID document (type, number, issuer) | Part I item 14 (`IdentificationDocument`) |
| Person on whose behalf conducted | Part II (`OnBehalfOf/...`) |
| Date cash received / total cash | Part III items 28–29 (`TransactionDate`, `TotalCashAmount`) |
| Installment / related-transaction flag | Part III item 31 (`MultiplePayments`) |
| Payment breakdown | Part III item 32 (`CashBreakdown/...`) |
| Transaction type | Part III item 33–34 (`TransactionTypeCode`) |
| Suspicious indicator | Item 1b (`SuspiciousTransaction`) |
| Receiving business name / EIN / address | Part IV (`Business/Name`, `EIN`) |

---

## Worked example (end-to-end)

### Input — dealership receipt (pasted)

```
Example Motors LLC (EIN 12-3456789, 500 Auto Row, Springfield IL 62701) sold a vehicle
to Jane Q Public (SSN 987-65-4321, DOB 1985-06-15, 12 Oak St, Springfield IL 62704,
driver's license IL D123-4567-8901) on 2026-06-10 for $27,500:
$18,000 in US currency + a $9,500 cashier's check (First Example Bank, serial 00012345).
Single transaction, buyer acting for herself.
```

### After extraction + normalization (intermediate)

```json
{
  "suspicious": false,
  "payer": {
    "name": "Jane Q Public",
    "tin": "987654321",
    "birthDate": "1985-06-15",
    "address": "12 Oak St, Springfield, IL 62704",
    "idDocument": { "type": "drivers_license", "number": "D12345678901", "issuer": "IL" }
  },
  "onBehalfOf": null,
  "transaction": {
    "date": "2026-06-10",
    "totalCash": 27500.00,
    "multiplePayments": false,
    "breakdown": {
      "usCurrency": 18000.00,
      "cashiersChecks": [{ "amount": 9500.00, "issuer": "First Example Bank", "serial": "00012345" }]
    },
    "typeCode": "personal_property_purchased"
  },
  "business": { "name": "Example Motors LLC", "ein": "123456789", "address": "500 Auto Row, Springfield, IL 62701" },
  "deadlines": { "file8300": "2026-06-25", "payerStatement": "2027-01-31" }
}
```

### Output — Form 8300 BSA e-file XML

```xml
<EFilingBatchXML xmlns="www.fincen.gov/base">
  <FinCENReport>
    <Form8300>
      <SuspiciousTransaction>false</SuspiciousTransaction>
      <Payer>
        <Name>Jane Q Public</Name>
        <TIN>987654321</TIN>
        <BirthDate>1985-06-15</BirthDate>
        <Address>12 Oak St, Springfield, IL 62704</Address>
        <IdentificationDocument>
          <TypeCode>DriversLicense</TypeCode>
          <Number>D12345678901</Number>
          <Issuer>IL</Issuer>
        </IdentificationDocument>
      </Payer>
      <Transaction>
        <TransactionDate>2026-06-10</TransactionDate>
        <TotalCashAmount>27500</TotalCashAmount>
        <MultiplePayments>false</MultiplePayments>
        <CashBreakdown>
          <USCurrency>18000</USCurrency>
          <CashiersCheck issuer="First Example Bank" serial="00012345">9500</CashiersCheck>
        </CashBreakdown>
        <TransactionTypeCode>PersonalPropertyPurchased</TransactionTypeCode>
      </Transaction>
      <Business>
        <Name>Example Motors LLC</Name>
        <EIN>123456789</EIN>
        <Address>500 Auto Row, Springfield, IL 62701</Address>
      </Business>
    </Form8300>
  </FinCENReport>
</EFilingBatchXML>
```

*Normalisation notes:* `12-3456789` → `123456789`, `987-65-4321` → `987654321`, license `D123-4567-8901` → `D12345678901`; the $9,500 cashier's check **counts as cash** (≤ $10,000 in a designated reporting transaction — vehicle sale), so total cash = 18,000 + 9,500 = **27,500 > 10,000** → reportable; deadline = 2026-06-10 + 15 days = **2026-06-25**.

---

## Document structure

```
EFilingBatchXML
└── FinCENReport
    └── Form8300
        ├── SuspiciousTransaction (item 1b)
        ├── Payer (Part I — identity + ID document)
        ├── OnBehalfOf (Part II — only if an agent conducted it)
        ├── Transaction (Part III — date, total, breakdown, type)
        └── Business (Part IV — receiving trade or business)
```

---

## Code tables

### Transaction type (Part III item 33)

| Code | Meaning |
|---|---|
| `PersonalPropertyPurchased` | Vehicle, jewelry, goods |
| `RealPropertyPurchased` | Real estate |
| `PersonalServicesProvided` | Services |
| `BusinessServicesProvided` | Business services |
| `IntangiblePropertyPurchased` | Intangibles |
| `DebtObligationPaid` | Loan/debt repayment |
| `ExchangeOfCash` | Currency exchange |
| `EscrowOrTrustFunds` | Escrow / trust deposit |
| `BailBond` | Bail received by court clerks |
| `Other` | Describe in item 34 |

### What counts as "cash"

| Instrument | Counts? |
|---|---|
| US / foreign currency | Always |
| Cashier's check, money order, bank draft, traveler's check **≤ $10,000** | Yes, in a designated reporting transaction (retail sale of consumer durable, collectible, travel) or when used to avoid reporting |
| Same instruments **> $10,000** | No (the issuing bank reports) |
| Personal check, wire transfer, ACH | Never |

---

## Calculation rules

- **Reportable** when total cash **exceeds $10,000** (more than, not equal) in one transaction or related transactions.
- **Aggregate**: transactions within 24 hours are related; installments are aggregated within 12 months of the first payment — file within 15 days of the payment that crosses $10,000, and again for each subsequent $10,000 accumulation.
- The breakdown must **sum to TotalCashAmount**; recompute, never copy.
- Report **both deadlines**: filing (receipt + 15 days) and the January 31 payer statement.

---

## Validation checklist

- [ ] Total cash recomputed from the payment breakdown and > $10,000
- [ ] Treated-as-cash instruments (≤ $10,000 in a designated reporting transaction) correctly included, with issuer and serial captured
- [ ] Payer identity complete — TIN, DOB and ID document present, or the user confirmed a documented exception
- [ ] Part II completed only when someone conducted the transaction on another's behalf
- [ ] Transaction type code mapped; suspicious indicator set from the source facts only
- [ ] 15-day filing deadline and January 31 payer-statement deadline computed and reported
- [ ] XML well-formed and validated against the current BSA 8300 schema before BSA E-Filing submission

*Last updated: 2026-07-04 — verify the Form 8300 BSA E-Filing schema, the e-file mandate scope and the designated-reporting-transaction definitions against bsaefiling.fincen.gov and the current IRS Form 8300 instructions before submitting.*
