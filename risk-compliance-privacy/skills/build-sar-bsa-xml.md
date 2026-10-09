# Build a FinCEN SAR (Suspicious Activity Report) Batch XML

## Skill: Convert a suspicious-activity case file into a FinCEN SAR BSA E-Filing XML

**Region:** United States
**Category:** FinCEN — Suspicious Activity Report (FinCEN Form 111, BSA E-Filing)
**Does:** Takes an investigation/case record (subjects, activity dates and amounts, activity-type indicators, narrative) and produces the **FinCEN SAR (Form 111)** batch XML — filing institution, branch where the activity occurred, subject parties, suspicious-activity classification codes and the Part V narrative — ready to submit through the **BSA E-Filing System**.
**Standard:** FinCEN SAR (Form 111) BSA E-Filing XML batch schema

> The AI builds the report from your case data; it does **not** submit (BSA E-Filing requires enrolled credentials). A SAR is due within **30 calendar days** of initial detection (60 days if no subject was identified). A SAR — and its existence — is **strictly confidential**: never disclose it to the subject, and handle the narrative and this output as SAR-protected material. Validate against the current FinCEN SAR XML schema before submission.

---

## When this applies

- A bank, credit union, MSB, casino, broker-dealer or other BSA-covered institution reporting suspicious activity.
- Typical thresholds: banks file at **$5,000+** where a suspect is identified (**$25,000+** with no suspect); MSBs at **$2,000+**; insider abuse is reportable at **any amount**.
- Not for routine large-cash reporting — that is the CTR (Form 112) skill. A transaction can require both.

---

## Conversion procedure

1. **Read the source.** Accept a case file as JSON/CSV/pasted text: filing institution, branch, subject(s), activity date range, total amount, activity-type indicators, and the investigator's narrative. Ask for anything missing — especially the **date of initial detection**, which drives the deadline.
2. **Build the filing-institution and branch records** — legal name, EIN, primary regulator, address, and the branch where the activity occurred (if different).
3. **Build each subject (Part I)** — name, address, TIN and TIN type, ID document, occupation, account number(s) and the subject's relationship to the institution. If **no subject** is identified, mark the report "no known subject" instead of inventing one.
4. **Classify the activity (Part II)** — map each indicator in the source to the official suspicious-activity type/subtype codes (structuring, money laundering, fraud, identity theft, cyber event…). Record the activity date range and recompute the **cumulative amount** from the listed transactions.
5. **Write Part V (narrative)** — a clear who/what/when/where/why account assembled from the case notes: introduction (institution + activity summary), body (chronological transaction detail), conclusion (action taken). Never truncate user-provided narrative facts.
6. **Emit** the batch XML and report the filing deadline (detection date + 30/60 days).
7. **Validate** with the checklist.

---

## Source → SAR field map

| From the source | → SAR element |
|---|---|
| Filing institution name / EIN / regulator | `FilingInstitution/Name`, `EIN`, `PrimaryRegulatorCode` |
| Branch where activity occurred | `Branch/Address` |
| Subject name / address / TIN | `Subject/Name`, `Address`, `TIN` |
| Subject account(s) | `Subject/Account/AccountNumber` |
| Relationship to institution | `Subject/RelationshipCode` |
| Activity date range | `SuspiciousActivity/FromDate`, `ToDate` |
| Cumulative amount | `SuspiciousActivity/TotalAmount` |
| Activity indicators | `SuspiciousActivity/Classification/TypeCode`, `SubtypeCode` |
| Case narrative | `Narrative` |
| Date of initial detection | *(not filed — drives the 30/60-day deadline)* |

---

## Worked example (end-to-end)

### Input — case record (pasted)

```
Case 2026-0412. First Example Bank NA (EIN 98-7654321, OCC-regulated), Main St branch.
Customer John A Doe (SSN 123-45-6789, checking 1001, customer since 2019, occupation: retail owner)
made cash deposits of $9,500 on 2026-03-02, $9,700 on 2026-03-03 and $9,400 on 2026-03-04,
each just under $10,000. Teller noted customer asked about reporting thresholds.
Detected by AML monitoring 2026-03-05. Indicators: structuring.
Account remains open and is under enhanced monitoring.
```

### After extraction + normalization (intermediate)

```json
{
  "filingInstitution": { "name": "First Example Bank NA", "ein": "987654321", "primaryRegulator": "OCC" },
  "detectionDate": "2026-03-05",
  "filingDeadline": "2026-04-04",
  "subjects": [
    {
      "name": "John A Doe",
      "tin": "123456789",
      "tinType": "SSN",
      "account": "1001",
      "relationship": "customer",
      "occupation": "retail owner"
    }
  ],
  "activity": {
    "fromDate": "2026-03-02",
    "toDate": "2026-03-04",
    "totalAmount": 28600.00,
    "classifications": [{ "type": "structuring", "subtype": "transactions_below_ctr_threshold" }]
  },
  "narrative": "First Example Bank NA is filing this SAR to report cash deposits structured to evade the CTR threshold. Between 03/02/2026 and 03/04/2026, John A Doe made three cash deposits ($9,500; $9,700; $9,400) totaling $28,600 to checking account 1001, each just below $10,000. The customer asked a teller about reporting thresholds. The activity was detected by automated monitoring on 03/05/2026. The account remains open and under enhanced monitoring."
}
```

### Output — FinCEN SAR batch XML

```xml
<EFilingBatchXML xmlns="www.fincen.gov/base">
  <FinCENReport>
    <FilingInstitution>
      <Name>First Example Bank NA</Name>
      <EIN>987654321</EIN>
      <PrimaryRegulatorCode>OCC</PrimaryRegulatorCode>
    </FilingInstitution>
    <SuspiciousActivityReport>
      <Subject>
        <Name>John A Doe</Name>
        <TIN>123456789</TIN>
        <TINTypeCode>SSN</TINTypeCode>
        <Account><AccountNumber>1001</AccountNumber></Account>
        <RelationshipCode>Customer</RelationshipCode>
        <Occupation>Retail owner</Occupation>
      </Subject>
      <SuspiciousActivity>
        <FromDate>2026-03-02</FromDate>
        <ToDate>2026-03-04</ToDate>
        <TotalAmount>28600</TotalAmount>
        <Classification>
          <TypeCode>Structuring</TypeCode>
          <SubtypeCode>TransactionsBelowCTRThreshold</SubtypeCode>
        </Classification>
      </SuspiciousActivity>
      <Narrative>First Example Bank NA is filing this SAR to report cash deposits structured to evade the CTR threshold. Between 03/02/2026 and 03/04/2026, John A Doe made three cash deposits ($9,500; $9,700; $9,400) totaling $28,600 to checking account 1001, each just below $10,000. The customer asked a teller about reporting thresholds. The activity was detected by automated monitoring on 03/05/2026. The account remains open and under enhanced monitoring.</Narrative>
    </SuspiciousActivityReport>
  </FinCENReport>
</EFilingBatchXML>
```

*Normalisation notes:* `98-7654321` → `987654321` and `123-45-6789` → `123456789` (identifiers unhyphenated); the cumulative amount is **recomputed** from the three deposits (9,500 + 9,700 + 9,400 = 28,600), not copied; the deadline is detection date **2026-03-05 + 30 days = 2026-04-04**.

---

## Document structure

```
EFilingBatchXML
└── FinCENReport
    ├── FilingInstitution (Name, EIN, PrimaryRegulatorCode, address)   ← Part III/IV
    └── SuspiciousActivityReport
        ├── Subject[]  (Name, TIN, ID, Account, RelationshipCode)      ← Part I
        ├── SuspiciousActivity
        │   ├── FromDate / ToDate
        │   ├── TotalAmount (cumulative, recomputed)
        │   └── Classification[] (TypeCode, SubtypeCode)               ← Part II
        └── Narrative                                                  ← Part V
```

---

## Code tables

### Primary federal regulator

| Code | Regulator |
|---|---|
| `OCC` | Office of the Comptroller of the Currency |
| `FRB` | Federal Reserve Board |
| `FDIC` | Federal Deposit Insurance Corporation |
| `NCUA` | National Credit Union Administration |
| `SEC` | Securities and Exchange Commission |
| `CFTC` | Commodity Futures Trading Commission |
| `IRS` | IRS (MSBs and other non-bank filers) |

### Suspicious-activity type (selection)

| Type | Examples of subtypes |
|---|---|
| `Structuring` | Alters/cancels transaction to avoid CTR or BSA recordkeeping requirement; transaction(s) below the CTR or BSA recordkeeping threshold; suspicious customer inquiry about BSA requirements |
| `MoneyLaundering` | Funnel account, trade-based, suspicious EFT/wire, shell-company activity |
| `Fraud` | ACH, check, credit/debit card, wire, mail, healthcare, securities |
| `IdentityTheft` | Account takeover, synthetic identity |
| `CyberEvent` | Intrusion, DDoS against the institution |
| `TerroristFinancing` | Known/suspected terrorist or terrorist organization |
| `InsiderAbuse` | Embezzlement, self-dealing (reportable at any amount) |

---

## Calculation rules

- **Deadline** = date of initial detection + **30 calendar days** (**60** days in total, only if no subject is identified).
- **TotalAmount** = sum of every transaction in the activity date range; recompute from the transaction list, never copy a case-file total.
- One SAR covers **one continuing pattern**: for continuing activity, file follow-up SARs every **120 days** covering the new period, and say so in the narrative.
- Threshold check by filer type: bank $5,000 (suspect known) / $25,000 (unknown); MSB $2,000; insider abuse any amount. If below threshold, tell the user filing is voluntary.

---

## Validation checklist

- [ ] Filing institution identity (name, EIN, primary regulator) and branch present
- [ ] Every subject complete — or the report explicitly marked "no known subject"; nothing invented
- [ ] Activity type/subtype codes mapped from the source indicators, none guessed
- [ ] TotalAmount recomputed from the listed transactions and equal to the narrative figure
- [ ] Narrative covers who/what/when/where/why and the action taken; no SAR-confidentiality breach in any output shared outside the BSA function
- [ ] Filing deadline computed from the detection date (30/60 days) and reported to the user
- [ ] XML well-formed and validated against the current FinCEN SAR schema before BSA E-Filing submission

*Last updated: 2026-09-27 — verify the FinCEN SAR (Form 111) BSA E-Filing XML schema version, activity type/subtype code list and filer thresholds against bsaefiling.fincen.gov before submitting.*
