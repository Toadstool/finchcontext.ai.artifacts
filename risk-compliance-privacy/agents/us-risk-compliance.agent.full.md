# Agent: United States Risk & Compliance Agent

Complex, multi-step Risk & Compliance process for United States: the financial-crime & regulatory watch — sanctions screening, the full BSA filing set (SAR, CTR, 8300, FBAR, beneficial ownership), FATCA information reporting, prudential call reports and the annual unclaimed-property (escheat) cycle from due diligence to the NAUPA II report. Orchestrates 10 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Risk & Compliance  
**Skill steps:** 10  
**Agent ID:** `d1c8d90f-c5d9-5cfe-9c82-83f2f5f63c01`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Risk & Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Screen Against OFAC SDN / Consolidated Sanctions List; Build a FinCEN SAR Batch XML (Form 111); Build a FinCEN CTR Batch XML (Form 112); Build FinCEN Form 8300 E-File (Cash Payments over $10,000); Build FBAR Batch E-File (FinCEN 114 XML); File Beneficial Ownership Information Report (BOIR); Build the FATCA Form 8966 XML; Build an FFIEC Call Report (XBRL); Build Escheat Due-Diligence Letters & Dormancy Aging; Build a NAUPA II Unclaimed Property Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Screen Against OFAC SDN / Consolidated Sanctions List

**Type:** Skill  
**Region:** us  
**Skill ID:** `4196b400-66bc-4509-b110-d7c78c554255`

Screen a party list against the OFAC SDN and Consolidated Sanctions lists — ingest the official OFAC XML/CSV/SDN-Advanced files, normalize and fuzzy-match names against primary names and aliases (AKA/FKA), disambiguate with DOB/nationality/ID/vessel-IMO, apply the 50% Rule, and emit scored potential matches with block/reject/clear decisions and a worked example

**Full skill instructions — Screen Against OFAC SDN / Consolidated Sanctions List:**

# Screen Against OFAC SDN / Consolidated Sanctions List

## Skill: Convert a party list into OFAC sanctions-screening matches and decisions

**Region:** United States
**Category:** Sanctions / OFAC
**Does:** Takes a list of parties (customers, vendors, counterparties, payees) and screens them against the **OFAC SDN List** and the **Consolidated Sanctions List**, producing scored potential matches with the data needed to make a block/reject/clear decision.
**Spec:** U.S. Treasury OFAC — Specially Designated Nationals (SDN) List + Consolidated Sanctions List (published as SDN/Consolidated **XML**, **CSV**, and fixed-width; plus **SDN Advanced** XML)

> OFAC sanctions are **strict-liability** for U.S. persons — screening is a compliance control, not a filing. This is a **screening recipe** that ingests the official OFAC data files and flags possible matches; a trained compliance analyst makes the final determination. Always pull the **current** OFAC files (they change frequently, sometimes daily) and account for the **OFAC 50% Rule** (entities ≥50% owned by blocked persons are themselves blocked even if not listed).

---

## When this applies

- Onboarding (KYC) and periodic re-screening of customers/vendors; payment/transaction screening; trade and shipping party screening.
- Any U.S. person or U.S.-nexus transaction must avoid dealings with blocked persons/property.

---

## Source data (OFAC files)

| File | Contents |
|---|---|
| `sdn.xml` / `sdn.csv` | SDN List primary records (names, programs, types) |
| `add.csv`, `alt.csv` | SDN addresses; **alternate names (AKA / FKA)** |
| Consolidated list (`cons_*`) | non-SDN sanctions lists (e.g. SSI, FSE, NS-PLC) |
| **SDN Advanced** XML | richer structured data: features (DOB, passport, vessel IMO), relationships, ID documents |

Each record carries: unique ID, name, **type** (Individual / Entity / Vessel / Aircraft), **sanctions program(s)**, addresses, aliases, and identity features (DOB, place of birth, nationality, ID numbers, vessel call sign/IMO).

---

## Screening logic

- **Normalize** both sides: case-fold, strip punctuation/diacritics, expand/standardize common tokens (Mohammed/Muhammad, Ltd/Limited), handle name-order and transliteration variants.
- **Match names against primary + ALL aliases (AKA/FKA)** — many true hits match only an alias.
- **Use fuzzy matching** (e.g. Jaro-Winkler / token-set / edit distance) with a tuned **threshold**; emit a **match score**. Exact-only screening misses misspellings and transliterations.
- **Disambiguate with secondary identifiers** when present (DOB, nationality, passport/national ID, address, vessel IMO) to raise/lower confidence and cut false positives.
- **Apply the 50% Rule:** screen ownership data so entities owned **50% or more**, directly or indirectly and in the aggregate, by one or more blocked persons are treated as blocked even if not separately listed.
- **Decision:** above-threshold hits become **potential matches** for analyst review → **block** (SDN match: block the property and report it to OFAC), **reject** (some programs), or **clear** (false positive) with a documented rationale.

---

## Output structure (per screened party)

```json
{
  "party_id": "CUST-1001",
  "party_name": "Ivan Ivanov",
  "screened_against": "SDN+Consolidated 2026-05-31",
  "matches": [
    {
      "list": "SDN",
      "ofac_uid": "12345",
      "matched_name": "IVANOV, Ivan",
      "match_type": "alias(AKA)",
      "score": 0.93,
      "program": ["UKRAINE-EO13662"],
      "entity_type": "Individual",
      "secondary_match": { "dob": "partial", "nationality": "match" },
      "decision": "potential_match_review",
      "analyst_rationale": null
    }
  ],
  "overall_status": "needs_review"
}
```

---

## Worked example

Screening payee "Ivan Ivanov, DOB 1970" against the SDN list:

```
Normalize → "ivan ivanov"
Candidates: SDN UID 12345 "IVANOV, Ivan" (AKA) program UKRAINE-EO13662, type Individual, DOB 1970-xx-xx
Name score (token-set Jaro-Winkler) = 0.93 ≥ threshold 0.85
Secondary: DOB year matches (1970) → confidence raised
→ POTENTIAL MATCH → route to analyst → if confirmed: BLOCK the funds and file an OFAC blocking report within 10 business days
```

---

## Validation / control checklist

- [ ] **Current** OFAC SDN + Consolidated files loaded (re-pulled on OFAC's update cadence)
- [ ] Names normalized; screened against **primary names and all aliases (AKA/FKA)**
- [ ] **Fuzzy matching** with a tuned, documented threshold; each hit carries a **score**
- [ ] **Secondary identifiers** (DOB, nationality, ID numbers, vessel IMO) used to disambiguate
- [ ] **50% Rule** ownership screening applied
- [ ] Potential matches routed to a trained analyst; **block/reject/clear** decisions documented with rationale
- [ ] Confirmed blocks handled per program rules (block property, **reject prohibited transactions**, file the OFAC report within the required window)
- [ ] Screening list version, parameters, and results retained for audit

---

*Last updated: 2026-09-27 — OFAC lists change frequently and sanctions are strict-liability; confirm the current SDN/Consolidated/SDN-Advanced file formats, the 50% Rule guidance, and blocking/reporting obligations against current Treasury OFAC guidance, and have a qualified analyst review matches, before acting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a FinCEN SAR Batch XML (Form 111)

**Type:** Skill  
**Region:** us  
**Skill ID:** `d510c634-7807-43d2-8a04-ffcbd22e29b2`

Convert a suspicious-activity case file into a FinCEN SAR (Form 111) batch XML — subjects, activity classification codes, recomputed cumulative amounts and the Part V narrative — for BSA E-Filing

**Full skill instructions — Build a FinCEN SAR Batch XML (Form 111):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a FinCEN CTR Batch XML (Form 112)

**Type:** Skill  
**Region:** us  
**Skill ID:** `089e1843-7c05-4894-ab76-95b7ce279eef`

Convert cash-transaction data into a FinCEN Currency Transaction Report (Form 112) batch XML — filing institution, persons and aggregated cash-in/out over $10,000 — for BSA E-Filing

**Full skill instructions — Build a FinCEN CTR Batch XML (Form 112):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build FinCEN Form 8300 E-File (Cash Payments over $10,000)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f01c65d1-0bb0-4c49-a820-d4b1433055b3`

Convert a large cash-receipt record into the Form 8300 BSA e-file — payer identity, treated-as-cash aggregation and payment breakdown — due 15 days after receipt

**Full skill instructions — Build FinCEN Form 8300 E-File (Cash Payments over $10,000):**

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
| Installment / related-transaction flag | Part III item 30 (`MultiplePayments`) |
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

*Last updated: 2026-09-27 — verify the Form 8300 BSA E-Filing schema, the e-file mandate scope and the designated-reporting-transaction definitions against bsaefiling.fincen.gov and the current IRS Form 8300 instructions before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build FBAR Batch E-File (FinCEN 114 XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `c9d2c460-1ed1-4a79-961b-439bc4a8bc92`

Convert foreign financial account data into a FinCEN Report 114 (FBAR) batch XML for the BSA E-Filing System — the $10,000 aggregate threshold, filer identity, financial-interest vs signature-authority accounts, max-value USD conversion, amended/late handling, deadlines (Apr 15 / auto Oct 15), and a worked example

**Full skill instructions — Build FBAR Batch E-File (FinCEN 114 XML):**

# Build FBAR Batch E-File (FinCEN 114 XML)

## Skill: Convert foreign financial account data into a FinCEN 114 (FBAR) batch XML

**Region:** United States
**Category:** FinCEN / BSA
**Does:** Takes a filer's foreign financial account data and assembles the **FinCEN Report 114 (FBAR)** batch XML for the **BSA E-Filing System** — the Report of Foreign Bank and Financial Accounts that U.S. persons file when their foreign accounts exceed the reporting threshold.
**Spec:** FinCEN BSA E-Filing — **FinCEN Report 114 / FinCEN XML Batch Schema 2.0**

> The FBAR is filed with **FinCEN** (Treasury), **not** the IRS, and is **separate from the income-tax return**. Batch filers (institutions, tax-prep firms, software) use the **FinCEN Batch XML schema**; individuals typically use the online form. Element names below follow the FinCEN 114 / BSA batch structure — always validate against the **current** published FinCEN XML schema and batch user guide before transmitting.

---

## When filing is required

- A **U.S. person** (citizen, resident, entity) must file an FBAR if the **aggregate value of all foreign financial accounts exceeds $10,000 at any time** during the calendar year.
- "Foreign financial accounts" include bank, securities, and certain other accounts held outside the U.S., plus accounts over which the person has **signature or other authority**.
- **Due April 15**, with an **automatic extension to October 15** (no separate extension request needed). FBAR is filed **annually** for the prior calendar year.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | TIN (SSN/EIN/ITIN), type, name, DOB (individual), address; filer type (individual/entity/etc.) |
| Filing type | new / amended / late; prior BSA Identifier if amending |
| Account holder relationship | filer has **financial interest** vs **signature authority only**; jointly owned; 25+ accounts indicator |
| Per account | account number, **maximum value during the year** (USD), account type (bank/securities/other) |
| Foreign institution | institution name, full foreign address (country code), account type |
| Joint / authority parties | principal joint owner / owner whose accounts you sign on (name, TIN, address) |

---

## Structure (FinCEN 114 batch → XML)

```
FinCEN Batch (EFilingBatchXML)
  FormTypeCode = FBARX
  Activity                         (one FBAR per subject)
    FilingDateText, ActivityAssociation (new / amended / late flags)
    Party                          (repeating, distinguished by role code)
      role: Transmitter
      role: Transmitter Contact
      role: Filer (Part I — identity, TIN, address, filer type)
      role: Principal Joint Owner (Part III, if applicable)
      role: Owner/Authority subject (Part IV, signature authority)
    Account                        (repeating — Part II separately owned /
                                     Part III jointly owned /
                                     Part IV signature-authority accounts)
      AccountNumberText, AccountMaximumValueAmountText
      Party role = Account institution (foreign bank name + address + country)
```

---

## Data rules

- **Maximum account value** is the largest value the account reached during the year, **converted to U.S. dollars** using the Treasury year-end exchange rate (or another verifiable rate); report whole dollars, rounded up. Mark the **"value unknown"** indicator only when the maximum genuinely cannot be determined.
- **Financial interest (Part II separately owned / Part III jointly owned)** vs **signature authority only (Part IV)** are reported in distinct account/party groupings — keep them separate.
- **Consolidated / 25+ accounts:** if a filer has **financial interest in 25+ accounts** (or signature authority over 25+), set the count indicator and the per-account detail may be summarized per the instructions — but records must be retained.
- **Amended filings** must carry the prior **BSA Identifier** and the amended flag; **late filings** include a reason-for-late code.
- The batch must conform to the FinCEN XML schema (element order, country/state code lists, date formats `YYYYMMDD`); the transmitter receives a **BSA Identifier** acknowledgment per accepted filing.

---

## Worked example (one individual, two accounts — outline)

U.S. individual with two foreign bank accounts; max values $40,000 and $15,000:

```
FormTypeCode = FBARX
Activity
  ActivityAssociation: InitialReportIndicator = Y
  Party (Filer): TIN=123456789 type=SSN, Name=DOE JANE, DOB=19850115, US address
  Account #1 (financial interest):
     AccountNumber = DE89370400440532013000
     MaximumValue  = 40000
     Institution   = DEUTSCHE BANK, address in DE (country=GERMANY)
  Account #2 (financial interest):
     AccountNumber = GB29NWBK60161331926819
     MaximumValue  = 15000
     Institution   = NATWEST, address in GB (country=UNITED KINGDOM)
```

Aggregate $55,000 > $10,000 → FBAR required; both accounts reported under financial interest (Part II). The structure is emitted as a FinCEN batch `EFilingBatchXML` with `FormTypeCode=FBARX` and transmitted through BSA E-Filing.

---

## Validation checklist

- [ ] **Aggregate** max value of all foreign accounts **> $10,000** at any point in the year (filing actually required)
- [ ] Current **FinCEN FBAR batch XML schema** used; `FormTypeCode = FBARX`; transmitter party present
- [ ] Filer identity complete (TIN + type, name, DOB for individuals, address, filer type)
- [ ] **Financial interest (Part II/III)** vs **signature authority (Part IV)** accounts in the correct groupings
- [ ] Each account: number, **max value in USD** (whole dollars, rounded up), and foreign **institution + country**
- [ ] 25+ accounts / consolidated indicators set where applicable; records retained
- [ ] Amended filings carry the prior **BSA Identifier** + amended flag; late filings include a reason code
- [ ] Country/state codes and `YYYYMMDD` dates valid; schema-validated before BSA E-Filing upload; deadline (Apr 15 / auto Oct 15) met

---

*Last updated: 2026-09-27 — the FBAR is filed with FinCEN (not the IRS); confirm element names, the current FinCEN XML batch schema version, code lists, exchange-rate guidance, and deadlines against the current FinCEN BSA E-Filing FBAR batch user guide before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: File Beneficial Ownership Information Report (BOIR)

**Type:** Skill  
**Region:** us  
**Skill ID:** `81402784-e1a8-409b-a897-edefa5aa00b9`

Convert beneficial-ownership data into a FinCEN Beneficial Ownership Information Report filed through the BOI E-Filing System. LOW confidence: the March 2025 interim final rule exempts US-formed entities, leaving only foreign reporting companies obligated, and the rule remains subject to litigation — verify current status before any filing.

**Full skill instructions — File Beneficial Ownership Information Report (BOIR):**

# File Beneficial Ownership Information Report (FinCEN BOIR)

## Skill: Convert beneficial-ownership data into a FinCEN BOI report

**Region:** United States
**Category:** Government — FinCEN
**Does:** Takes a reporting company's beneficial-ownership data and assembles the **Beneficial Ownership Information Report (BOIR)** filed through the **FinCEN BOI E-Filing System**, identifying the company, its beneficial owners, and (where applicable) company applicants.
**Spec:** FinCEN Beneficial Ownership Information (BOI) — BOIR E-Filing (current interim final rule)

> **LOW CONFIDENCE — verify current status before any filing.** The Corporate Transparency Act's BOI regime changed materially: a **March 2025 interim final rule EXEMPTS U.S.-formed entities (domestic reporting companies) and U.S. persons** from BOI reporting. The obligation now applies **only to foreign reporting companies** — entities formed abroad and registered to do business in a U.S. state/tribal jurisdiction — and even that **remains subject to ongoing litigation and possible further rulemaking**. Do **not** rely on this skill to determine whether a given entity must file. Confirm current obligations, deadlines, and exemptions against current FinCEN guidance (fincen.gov) and counsel before use. Element/field names below follow the form of the BOIR, not a verbatim published schema.

---
## When this applies
- The entity is a **foreign reporting company** — formed under the law of a foreign country and **registered to do business** in a U.S. state or tribal jurisdiction by filing with a secretary of state or equivalent — **and** no exemption applies.
- **U.S.-formed (domestic) entities are exempt** under the March 2025 interim final rule and generally should **not** file — confirm status before relying on this.
- A previously filed BOIR needs an **updated** or **corrected** report (e.g., a change in beneficial owners, or to fix an error).
- The 23 statutory **exemptions** (large operating company, regulated entities, etc.) do **not** apply.

---
## Structure (beneficial-ownership data → BOIR)
```
BOIR
  Filing type: initial / update / correction / newly exempt
  Reporting company
    legal name + any trade/DBA names
    foreign jurisdiction of formation
    U.S. registration jurisdiction(s)
    TIN (EIN/ITIN) or foreign tax ID + issuing country
    current U.S. address
  Company applicant(s)        (only if registered on/after 2024-01-01)
    name, DOB, address, identifying document + image (passport/license)
  Beneficial owner(s)         (each individual with >=25% ownership OR
                               substantial control)
    name, DOB, residential address
    identifying document type, number, issuing jurisdiction + image
  (alternative) FinCEN ID in place of an individual's repeated details
```

---
## Data rules
- A **beneficial owner** is any individual who exercises **substantial control** or owns/controls **at least 25%** of the ownership interests; both tests apply.
- **Company applicants** are reported only for foreign companies **first registered on or after January 1, 2024** — companies registered earlier omit them.
- Each individual requires a current **identifying document** (passport, U.S. state license/ID, or foreign passport) with the **document number, issuing jurisdiction, and an image upload**.
- A **FinCEN Identifier** may be supplied in place of an individual's full details once that person has obtained one.
- **Updates** must be filed within **30 days** of a change to reported company or beneficial-owner information; **corrections** within **30 days** of becoming aware of an inaccuracy.
- Confirm whether the entity is **exempt** (domestic entities under the 2025 rule, plus the 23 statutory exemptions) **before** filing — an exempt entity should not submit a report.

---
## Worked example (outline)
```
Filing type: initial
Reporting company:
  legal name = GLOBALCO LTD
  formation jurisdiction = United Kingdom (foreign)
  U.S. registration = Delaware
  TIN = foreign tax ID (issuing country GB) / EIN if assigned
  U.S. address = 100 Market St, Wilmington DE 19801
Company applicant: (registered on/after 2024-01-01) Jane Roe, DOB, address,
  UK passport #, image
Beneficial owner: John Smith — 40% ownership + CEO (substantial control)
  DOB, residential address, UK passport #, image
```
Submitted through the FinCEN BOI E-Filing System as a BOIR — **only if** the foreign-company obligation applies and no exemption is available.

---
## Validation checklist
- [ ] **Current BOI obligation verified** — under the March 2025 interim final rule, U.S.-formed entities are exempt; this applies only to **foreign** reporting companies, and the rule is **subject to litigation** (LOW confidence)
- [ ] Entity is a **foreign reporting company** registered in a U.S. jurisdiction and **not exempt** (23 statutory exemptions checked)
- [ ] Filing type set (initial / update / correction); prior report referenced for updates/corrections
- [ ] Reporting company: legal + trade names, formation jurisdiction, U.S. registration, TIN, U.S. address
- [ ] **Beneficial owners** identified via both tests (>=25% ownership **and** substantial control)
- [ ] **Company applicants** included only if first registered on/after 2024-01-01
- [ ] Each individual: name, DOB, address, **ID document + number + issuing jurisdiction + image** (or FinCEN ID)
- [ ] Update/correction filed within **30 days**; submitted via FinCEN BOI E-Filing System

---
*Last updated: 2026-09-27 — LOW confidence: the March 2025 interim final rule exempts U.S.-formed entities and the foreign-company obligation remains subject to litigation and possible rulemaking. Confirm whether any filing obligation exists, plus element names, the current BOIR schema, exemptions, and deadlines, against current FinCEN BOI E-Filing guidance (fincen.gov) and counsel before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build the FATCA Form 8966 XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `16b6872f-90df-4e7a-a711-52d9cb90fa67`

Convert account-holder data into the FATCA Report (Form 8966) XML for IDES — MessageSpec, ReportingFI GIIN, AccountReport with US TIN and balance, pooled and nil reports, and DocSpec DocRefId/CorrDocRefId corrections

**Full skill instructions — Build the FATCA Form 8966 XML:**

# Build the FATCA Form 8966 Report into IDES XML

## Skill: Convert account-holder data into the FATCA Form 8966 XML for IDES

**Region:** United States
**Category:** FATCA — Form 8966 (FATCA XML for IDES)
**Does:** Takes reportable-account data and produces the **FATCA Report (Form 8966) XML** in the IRS FATCA XML v2.0 schema for transmission through the International Data Exchange Service (IDES).
**Schema version:** IRS FATCA XML v2.0 — `urn:oecd:ties:fatca:v2`

> The AI builds the report payload only. IDES requires the file to be **signed, compressed, and AES/RSA-encrypted** with the IRS public key and packaged per the IDES User Guide — those steps happen in your transmission tooling, not here. Validate against the FATCA XML v2.0 XSD before packaging. Reporting is annual; the Reporting Period is `YYYY-12-31`.

> This skill assists with **authorized, legitimate tax-reporting compliance** only.

---

## When this applies

- A **Foreign Financial Institution (FFI)**, a Model 2 IGA FFI, or a withholding agent reports U.S. accounts (or pooled/aggregate reporting) directly to the IRS via IDES.
- Model 1 IGA filers usually send to their **host tax authority** in the same schema; the wrapper/transmission differs but the `FATCA_OECD` payload is the same.
- Use for new reports (`DocTypeIndic` `FATCA1`), nil reports (`NilReport`), and corrections/voids/amendments (`DocTypeIndic` `FATCA2`/`FATCA3`/`FATCA4`). `FATCA11`–`FATCA14` are the test-data equivalents, for the IDES test environment only.

---

## Conversion procedure

1. **Read the source.** Accept CSV/JSON of accounts plus the FFI's identity (GIIN, name, address, country). Identify the reporting period and message type.
2. **Extract fields.** For each account: account number, holder (individual or organisation), U.S. TIN, address, account balance, and payments (dividends, interest, gross proceeds, other). If a **GIIN**, **U.S. TIN**, **AccountNumber**, or **AccountBalance** is missing, stop and ask.
3. **Normalize.** Dates `YYYY-MM-DD`. Currency codes ISO-4217 (`USD`). Country codes ISO-3166 alpha-2. Generate a unique `MessageRefId` and, for each `DocSpec`, a unique `DocRefId` (convention: GIIN + period + sequence).
4. **Assemble** `MessageSpec` once, then `ReportingFI`, `ReportingGroup`, and one `AccountReport` per account (or a `PoolReport`/`NilReport`).
5. **Emit the XML** per the structure and worked example.
6. **Validate** against the XSD and the checklist.

---

## Source → FATCA XML field map

| From the source | → Target element |
|---|---|
| Sender GIIN | `MessageSpec/SendingCompanyIN`, `ReportingFI/TIN` (the GIIN) |
| Transmitting country | `MessageSpec/TransmittingCountry` |
| Receiving country (IRS = US) | `MessageSpec/ReceivingCountry` |
| Message type (FATCA) | `MessageSpec/MessageType` |
| Unique message id | `MessageSpec/MessageRefId` |
| New vs correction | `MessageSpec/MessageTypeIndic` (FATCA1/FATCA2/FATCA3/FATCA4) |
| Reporting period end | `MessageSpec/ReportingPeriod` (YYYY-12-31) |
| FFI name / address / country | `ReportingFI/Name`, `Address`, `CountryCode` |
| Doc type / ref / correction ref | `DocSpec/DocTypeIndic`, `DocRefId`, `CorrDocRefId` |
| Account number | `AccountReport/AccountNumber` |
| Holder name (individual/org) | `AccountHolder/Individual\|Organisation/Name` |
| Holder U.S. TIN | `AccountHolder/.../TIN issuedBy="US"` |
| Account balance + currency | `AccountBalance currCode="USD"` |
| Payment type + amount | `Payment/Type`, `Payment/PaymentAmnt` |

---

## Document structure

```
FATCA_OECD (version 2.0)
├── MessageSpec
│   ├── SendingCompanyIN            (GIIN)
│   ├── TransmittingCountry         (ISO-2)
│   ├── ReceivingCountry            (US)
│   ├── MessageType                 (FATCA)
│   ├── MessageRefId                (unique)
│   ├── MessageTypeIndic            (FATCA1 new / FATCA2 corrected / FATCA3 void / FATCA4 amended)
│   └── ReportingPeriod             (YYYY-12-31)
└── FATCA
    ├── ReportingFI
    │   ├── ResCountryCode / TIN (GIIN) / Name / Address
    │   └── DocSpec (DocTypeIndic, DocRefId)
    ├── ReportingGroup
    │   └── AccountReport ...        (one per account)
    │       ├── DocSpec (DocTypeIndic, DocRefId[, CorrDocRefId])
    │       ├── AccountNumber
    │       ├── AccountHolder (Individual | Organisation + TIN)
    │       ├── AccountBalance
    │       └── Payment ...
    └── (PoolReport | NilReport as alternatives)
```

---

## Code tables

### `MessageTypeIndic` / `DocTypeIndic`

| Code | Meaning |
|---|---|
| `FATCA1` | New data |
| `FATCA2` | Corrected data |
| `FATCA3` | Void data |
| `FATCA4` | Amended data |
| `FATCA11` (DocTypeIndic) | New test data (IDES test environment only) |
| `FATCA12` | Corrected test data |
| `FATCA13` | Void test data |
| `FATCA14` | Amended test data |

### `Payment/Type` (selected)

| Code | Meaning |
|---|---|
| `FATCA501` | Dividends |
| `FATCA502` | Interest |
| `FATCA503` | Gross proceeds / redemptions |
| `FATCA504` | Other |

### `AcctHolderType` (Organisation accounts)

| Code | Meaning |
|---|---|
| `FATCA101` | Owner-documented FI with specified U.S. owner(s) |
| `FATCA102` | Passive NFFE with substantial U.S. owner(s) |
| `FATCA103` | Non-participating FFI |
| `FATCA104` | Specified U.S. person |

---

## Calculation rules

- **AccountBalance** is the period-end balance/value in the account currency; report `0` only for a closed account flagged accordingly.
- **Payment amounts** are aggregate gross amounts paid/credited during the period, per type, to the cent.
- **DocRefId** must be globally unique and begin with the reporting GIIN; a correction sets `CorrDocRefId` to the prior `DocRefId` and `DocTypeIndic` to the corrected/void/amended code.
- Recompute payment totals from source rows; flag mismatches.

---

## Worked example (end-to-end)

### Input — one reportable individual account

```
Reporting FI: Example Bank Ltd, Hauptstrasse 1, 60311 Frankfurt, Germany, GIIN S519K4.99999.SL.276
Reporting period: 2025
Account: CH9300762011623852957, holder Maria Schmidt, Hauptstrasse 1, 60311 Frankfurt, Germany, US TIN 123-45-6789
Balance: 250000 USD ; Dividends paid: 1200 USD
```

### After normalization (intermediate)

```
MessageRefId  S519K4.99999.SL.276-2025-001
DocRefId(FI)  S519K4.99999.SL.276-2025-FI
DocRefId(acct) S519K4.99999.SL.276-2025-A001
US TIN 123456789 ; ReportingPeriod 2025-12-31
```

### Output — FATCA Form 8966 XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ftc:FATCA_OECD xmlns:ftc="urn:oecd:ties:fatca:v2"
                xmlns:sfa="urn:oecd:ties:stffatcatypes:v2"
                xmlns:iso="urn:oecd:ties:isofatcatypes:v1" version="2.0">
  <ftc:MessageSpec>
    <sfa:SendingCompanyIN>S519K4.99999.SL.276</sfa:SendingCompanyIN>
    <sfa:TransmittingCountry>DE</sfa:TransmittingCountry>
    <sfa:ReceivingCountry>US</sfa:ReceivingCountry>
    <sfa:MessageType>FATCA</sfa:MessageType>
    <sfa:MessageRefId>S519K4.99999.SL.276-2025-001</sfa:MessageRefId>
    <sfa:MessageTypeIndic>FATCA1</sfa:MessageTypeIndic>
    <sfa:ReportingPeriod>2025-12-31</sfa:ReportingPeriod>
  </ftc:MessageSpec>
  <ftc:FATCA>
    <ftc:ReportingFI>
      <sfa:ResCountryCode>DE</sfa:ResCountryCode>
      <sfa:TIN issuedBy="US">S519K4.99999.SL.276</sfa:TIN>
      <sfa:Name>Example Bank Ltd</sfa:Name>
      <sfa:Address>
        <iso:CountryCode>DE</iso:CountryCode>
        <sfa:AddressFree>Hauptstrasse 1, 60311 Frankfurt</sfa:AddressFree>
      </sfa:Address>
      <ftc:DocSpec>
        <sfa:DocTypeIndic>FATCA1</sfa:DocTypeIndic>
        <sfa:DocRefId>S519K4.99999.SL.276-2025-FI</sfa:DocRefId>
      </ftc:DocSpec>
    </ftc:ReportingFI>
    <ftc:ReportingGroup>
      <ftc:AccountReport>
        <ftc:DocSpec>
          <sfa:DocTypeIndic>FATCA1</sfa:DocTypeIndic>
          <sfa:DocRefId>S519K4.99999.SL.276-2025-A001</sfa:DocRefId>
        </ftc:DocSpec>
        <ftc:AccountNumber>CH9300762011623852957</ftc:AccountNumber>
        <ftc:AccountHolder>
          <ftc:Individual>
            <sfa:TIN issuedBy="US">123456789</sfa:TIN>
            <sfa:Name>
              <sfa:FirstName>Maria</sfa:FirstName>
              <sfa:LastName>Schmidt</sfa:LastName>
            </sfa:Name>
            <sfa:Address>
              <iso:CountryCode>DE</iso:CountryCode>
              <sfa:AddressFree>Hauptstrasse 1, 60311 Frankfurt</sfa:AddressFree>
            </sfa:Address>
          </ftc:Individual>
        </ftc:AccountHolder>
        <ftc:AccountBalance currCode="USD">250000</ftc:AccountBalance>
        <ftc:Payment>
          <ftc:Type>FATCA501</ftc:Type>
          <ftc:PaymentAmnt currCode="USD">1200</ftc:PaymentAmnt>
        </ftc:Payment>
      </ftc:AccountReport>
    </ftc:ReportingGroup>
  </ftc:FATCA>
</ftc:FATCA_OECD>
```

Normalisations shown: U.S. TIN `123-45-6789` → `123456789`; reporting year `2025` → `ReportingPeriod 2025-12-31`; `DocRefId`s prefixed with the GIIN; dividends mapped to `FATCA501`.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about any missing GIIN, U.S. TIN, account number, or balance (nothing invented)
- [ ] `MessageRefId` unique; every `DocRefId` globally unique and GIIN-prefixed
- [ ] `MessageTypeIndic` correct (FATCA1 new vs FATCA2/3/4) and `DocTypeIndic` consistent
- [ ] Corrections set `CorrDocRefId` to the prior `DocRefId`
- [ ] `ReportingPeriod` = `YYYY-12-31`; country codes ISO-3166-1 alpha-2; currency ISO-4217
- [ ] U.S. TIN present (9 digits, no hyphens) or the documented missing-TIN handling applied
- [ ] Payment types/amounts reconcile to source; balances at period end
- [ ] XML validates against FATCA XML v2.0 XSD before IDES packaging (sign/compress/encrypt)

---

*Last updated: 2026-09-27 — verify the active FATCA XML schema version, DocTypeIndic/MessageTypeIndic code lists, and IDES packaging requirements before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build an FFIEC Call Report (XBRL)

**Type:** Skill  
**Region:** us  
**Skill ID:** `65faa982-c3c2-4734-9783-e3bfa3bf6c62`

Convert a US bank's balance-sheet and income figures into the FFIEC 031/041/051 Call Report XBRL for the CDR — MDRM data points (RCFD/RCON/RIAD), Schedules RC/RI/RC-R, balance-sheet and ratio reconciliation, edits, and a worked example

**Full skill instructions — Build an FFIEC Call Report (XBRL):**

# Build an FFIEC Call Report (XBRL)

## Skill: Convert a US bank's figures into the FFIEC Call Report XBRL instance

**Region:** United States
**Category:** Finance — FFIEC bank regulatory reporting (Call Report)
**Does:** Takes an insured depository institution's balance-sheet and income figures and produces the **FFIEC Call Report** (FFIEC **031 / 041 / 051**, *Consolidated Reports of Condition and Income*) as an **XBRL instance** keyed to **MDRM** data points, for submission through the FFIEC **Central Data Repository (CDR)**.
**Standard:** Federal Financial Institutions Examination Council (FFIEC) · FFIEC 031/041/051 forms & instructions · MDRM (Micro Data Reference Manual) · CDR XBRL taxonomy (quarterly)

> Every US bank files a quarterly **Call Report** with the FFIEC via the **CDR**, on the form for its size and structure: **FFIEC 031** (banks with foreign offices), **FFIEC 041** (domestic-only), or **FFIEC 051** (small domestic banks, streamlined). Each line is an **MDRM** data point (a 4-char prefix + 4-char item code, e.g. `RCFD2170`), submitted as XBRL facts that must pass the CDR **validation and quality edits**. The taxonomy and edits are **updated each quarter** — confirm the current report form, taxonomy and edits before generating.

---

## When this applies

- FDIC-insured commercial banks and savings institutions filing the quarterly Call Report.
- Form selection: **031** (foreign offices), **041** (domestic, larger), **051** (small domestic, eligible).
- Reporting as of the calendar quarter-end; submission window via the CDR after quarter close.

---

## Input data required

| Group | Fields |
|---|---|
| Institution | RSSD ID, FDIC cert, legal name, report form (031/041/051), report date |
| Schedule RC (balance sheet) | cash, securities, loans (net of allowance), premises, total assets; deposits, borrowings, equity |
| Schedule RI (income) | interest income/expense, provision, noninterest income/expense, net income |
| Schedule RC-R | regulatory capital, risk-weighted assets, leverage and risk-based ratios |
| Supporting schedules | RC-C loans, RC-N past due, RC-O assessments (as applicable) |

If a required MDRM line or the report form is unclear, **ask** — do not default a value or guess the form.

---

## Conversion procedure

1. **Read the source** — call-report worksheet / general ledger mapping (CSV/JSON/pasted).
2. **Select the form** — 031 / 041 / 051; this fixes the schedules and MDRM cell set.
3. **Map each figure to its MDRM data point** — prefix (`RCFD`/`RCON`/`RIAD`…) + item code.
4. **Compute totals and ratios** — total assets, total liabilities + equity, leverage and capital ratios; recompute.
5. **Emit the XBRL instance** — context (RSSD entity, period), USD unit, one fact per MDRM cell.
6. **Validate** — well-formedness, then CDR validity and quality edits.

---

## Source → Call Report field map (representative)

| From the source | → MDRM data point |
|---|---|
| Total assets | `RCFD2170` (031) / `RCON2170` (041/051) |
| Total deposits | `RCON2200` |
| Total loans and leases, net | `RCFD2122` |
| Total bank equity capital (RC item 27.a) | `RCFD3210` |
| Net income | `RIAD4340` |
| Common equity tier 1 capital | `RCFAP859` (RC-R) |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → FFIEC CDR taxonomy entry point for the form/quarter
├── xbrli:context        → entity (RSSD scheme) + period (instant=RC, duration=RI)
├── xbrli:unit           → iso4217:USD ; pure (ratios)
└── facts (1..n)         → <cc:RCON2170 contextRef unitRef decimals>value</…>  (MDRM cells)
```

---

## Code tables

### Report forms

| Form | Use |
|---|---|
| FFIEC 031 | Banks with domestic **and** foreign offices |
| FFIEC 041 | Domestic offices only |
| FFIEC 051 | Small domestic banks (eligible; streamlined) |

### MDRM location prefixes

| Prefix | Scope |
|---|---|
| `RCFD` | Consolidated (domestic + foreign) |
| `RCON` | Domestic offices |
| `RIAD` | Income statement (period flow) |

---

## Calculation rules

- **Balance-sheet identity:** total assets (RC line 12) = total liabilities + total equity capital (RC line 28).
- **Net income (RIAD4340)** = net interest income + noninterest income − noninterest expense − provision − taxes ± extraordinary items.
- **Leverage ratio** = tier 1 capital ÷ average total assets; **CET1 / total capital ratios** = capital ÷ risk-weighted assets (RC-R).
- Recompute every total/ratio; flag any schedule that does not foot or cross-foot.

---

## Worked example (Schedule RC/RI — end-to-end)

### Input — call-report worksheet (extract, domestic bank, FFIEC 041)

```
RSSD 1234567, FDIC cert 56789, Sample National Bank, FFIEC 041, report date 2026-03-31
  Cash & balances 60,000,000 ; Securities 240,000,000 ; Loans net 640,000,000 ;
  Premises 20,000,000 ; Other assets 40,000,000  → Total assets 1,000,000,000
  Deposits 860,000,000 ; Borrowings 30,000,000 ; Other liabilities 10,000,000 ;
  Equity 100,000,000  → Total liab + equity 1,000,000,000
  Net interest income 30,000,000 ; Provision 2,000,000 ; Noninterest income 8,000,000 ;
  Noninterest expense 24,000,000 ; Tax 3,000,000  → Net income 9,000,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:cc="http://www.ffiec.gov/xbrl/call/concepts">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.ffiec.gov/xbrl/call/2026-03-31/ffiec-call-041.xsd"/>
  <xbrli:context id="iAt">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.ffiec.gov/cdr/entity">1234567</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2026-03-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:context id="dYtd">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.ffiec.gov/cdr/entity">1234567</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:startDate>2026-01-01</xbrli:startDate><xbrli:endDate>2026-03-31</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="USD"><xbrli:measure>iso4217:USD</xbrli:measure></xbrli:unit>
  <cc:RCON2170 contextRef="iAt" unitRef="USD" decimals="-3">1000000000</cc:RCON2170>
  <cc:RCON2948 contextRef="iAt" unitRef="USD" decimals="-3">900000000</cc:RCON2948>
  <cc:RCON3210 contextRef="iAt" unitRef="USD" decimals="-3">100000000</cc:RCON3210>
  <cc:RIAD4340 contextRef="dYtd" unitRef="USD" decimals="-3">9000000</cc:RIAD4340>
</xbrli:xbrl>
```

Checks shown: total assets `RCON2170` 1,000,000,000 = total liabilities `RCON2948` 900,000,000 + total bank equity capital `RCON3210` 100,000,000 (equal to total equity capital, as the example has no noncontrolling interests); net income `RIAD4340` reported on a year-to-date **duration** context while balance-sheet items use an **instant** context.

---

## Validation checklist

- [ ] Correct **report form** (031/041/051) and **current quarter taxonomy/edits**
- [ ] RSSD ID, FDIC cert and report date present; entity identifier correct
- [ ] Balance sheet **RC line 12 = RC line 29** (total assets = total liabilities and equity capital)
- [ ] RI foots to net income (RIAD4340) on a year-to-date duration context
- [ ] RC-R capital and ratios reconcile (capital ÷ RWA; leverage)
- [ ] Instance well-formed and passes CDR **validity and quality edits**
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-09-27 — FFIEC Call Report forms, the CDR XBRL taxonomy and the validity/quality edits change every quarter; confirm the current report form, MDRM items, taxonomy and edits against FFIEC/CDR instructions before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build Escheat Due-Diligence Letters & Dormancy Aging

**Type:** Skill  
**Region:** us  
**Skill ID:** `16e8b919-c1c6-494f-9dcd-63174f0b3d27`

Convert dormant-property records into the pre-report escheat artifacts — dormancy aging schedule, due-diligence letter batch and a reconciliation that ties to the NAUPA II report totals

**Full skill instructions — Build Escheat Due-Diligence Letters & Dormancy Aging:**

# Build Escheat Due-Diligence Letters & Dormancy Aging

## Skill: Convert dormant-property records into a due-diligence mailing batch and dormancy aging schedule

**Region:** United States
**Category:** Unclaimed Property (Escheat) — Owner Due Diligence
**Does:** Takes the same dormant-account / outstanding-check population used for NAUPA II reporting and produces the **pre-report compliance artifacts**: a dormancy **aging schedule** (each property's last-activity date, dormancy trigger, reportable year and letter deadline) and the **due-diligence letter batch** (mail-merge dataset + letter text) that state law requires before property is remitted.
**Standard:** State unclaimed-property statutes (RUUPA-pattern); NAUPA II property & dormancy codes

> The AI computes and drafts; mailing and any certified-mail election are yours. Most states require a due-diligence letter **60–120 days before the report** for properties above a threshold (commonly $50). Dormancy periods, thresholds and windows **vary by state and property type** — the aging schedule must carry the specific state rule applied to every line, and the user must confirm the rule table against each state's current statute. Response handling matters: an owner response **removes the property from the report**.

---

## When this applies

- The annual escheat cycle, 60–120 days before the state report is due (fall cycle for most states, spring for insurers in some).
- Directly upstream of the **NAUPA II report skill**: the aging schedule's still-unclaimed lines become that report; totals must reconcile.
- Not for the state filing itself — that is `build-naupa2-unclaimed-property.md`.

---

## Build procedure

1. **Read the source.** Accept the holder's property extract (CSV/JSON): owner name/last known address, property type, last activity/issue date, amount, and state (owner's last-known address drives jurisdiction under the priority rules).
2. **Assign each property its rule** — from the state + NAUPA property type, look up dormancy period, due-diligence threshold and mailing window. If the user hasn't confirmed a state's parameters, ask — do not default.
3. **Compute the aging** — dormancy start (last activity), dormancy end (start + period), reportable year, report deadline, and the letter window (deadline − statutory lead time).
4. **Select the mailing population** — dormant properties at/above the state threshold with a deliverable last-known address; below-threshold and bad-address lines skip straight to the report (flagged as such).
5. **Build the letter batch** — a mail-merge dataset plus the letter text: holder identity, property description and amount, the action and **response deadline**, and the warning that unclaimed property transfers to the state.
6. **Track responses** — the dataset carries a `status` the user updates (responded → removed from report; returned-mail → report; no response → report).
7. **Reconcile** — mailing count + skipped count = population; the no-response + skipped amounts must equal the NAUPA II report totals.

---

## Source → output field map

| From the source | → aging / letter field |
|---|---|
| Owner name + last-known address | `owner`, `address`, `addressDeliverable` |
| Property type | NAUPA code (`CK`, `MS`, `AC`…) → `propertyType` |
| Last activity / issue date | `dormancyStart` |
| Amount | `amount` |
| Owner state | `state` → rule lookup |
| — computed — | `dormancyEnd`, `reportableYear`, `reportDeadline`, `letterDeadline`, `letterRequired` |

---

## Worked example (end-to-end)

### Input — holder extract (CSV)

```csv
owner,address,state,property_type,last_activity,amount
Jane Q Public,12 Oak St Springfield IL 62704,IL,CK,2023-04-15,410.00
John A Doe,unknown,IL,CK,2023-08-02,35.00
Acme LLC,77 Pine Rd Chicago IL 60601,IL,AC,2022-11-30,1250.00
```

### Output — dormancy aging + mailing batch

```json
{
  "ruleTable": { "IL": { "CK": { "dormancyYears": 3, "threshold": 50, "reportDeadline": "2026-11-01", "letterWindowDays": [60, 120] }, "AC": { "dormancyYears": 3, "threshold": 50, "reportDeadline": "2026-11-01", "letterWindowDays": [60, 120] } }, "confirmedByUser": true },
  "aging": [
    { "owner": "Jane Q Public", "propertyType": "CK", "amount": 410.00, "dormancyStart": "2023-04-15", "dormancyEnd": "2026-04-15", "reportableYear": 2026, "letterDeadline": "2026-09-02", "letterRequired": true, "status": "letter_pending" },
    { "owner": "John A Doe", "propertyType": "CK", "amount": 35.00, "dormancyStart": "2023-08-02", "dormancyEnd": "2026-08-02", "reportableYear": 2026, "letterRequired": false, "skipReason": "below_threshold_and_no_address", "status": "report_direct" },
    { "owner": "Acme LLC", "propertyType": "AC", "amount": 1250.00, "dormancyStart": "2022-11-30", "dormancyEnd": "2025-11-30", "reportableYear": 2026, "letterDeadline": "2026-09-02", "letterRequired": true, "status": "letter_pending" }
  ],
  "reconciliation": { "population": 3, "letters": 2, "skipped": 1, "letterAmount": 1660.00, "skippedAmount": 35.00, "expectedReportAmountIfNoResponses": 1695.00 }
}
```

### Output — due-diligence letter (template, merged for line 1)

```
[Holder letterhead — Example Retail Group LLC]

2026-08-20

Jane Q Public
12 Oak St
Springfield, IL 62704

RE: Unclaimed property notice — uncashed check, $410.00

Our records show a check issued to you on 2023-04-15 for $410.00
remains uncashed. Under the Illinois Revised Uniform Unclaimed Property Act,
we must transfer this property to the Illinois State Treasurer as unclaimed
property unless you contact us by 2026-10-02.

To claim these funds, [respond via the enclosed form / portal / phone].
If we do not hear from you by the date above, the funds will be reported and
remitted to the state, and you will need to claim them from the Illinois
State Treasurer's unclaimed-property program.

[Contact block / signature]
```

*Normalisation notes:* dormancy end = last activity + 3 years per the confirmed IL rule; letters go only to the two lines ≥ $50 **with** deliverable addresses; the $35 no-address line is flagged `report_direct`; the reconciliation block's `expectedReportAmountIfNoResponses` (1,660.00 + 35.00 = 1,695.00) is the figure the NAUPA II report must equal if nobody responds.

---

## Dataset structure

```
Due-diligence batch
├── Rule table (per state × property type: dormancy, threshold, window) — user-confirmed
├── Aging schedule[] (dormancy math + letter/report routing per property)
├── Letter batch (mail-merge dataset + letter template)
└── Reconciliation (population = letters + skipped; amounts tie to the NAUPA II report)
```

---

## Code tables

### Common NAUPA property types and typical dormancy (verify per state)

| Code | Property | Typical dormancy |
|---|---|---|
| `CK` (CK01…) | Uncashed vendor checks (payroll checks are `MS01`) | 3–5 years |
| `AC` (AC01…) | Bank deposit accounts | 3–5 years |
| `MS` (MS01…) | Wages/payroll (`MS01`), misc. outstanding credits, AR credit balances | 3 years (payroll often 1) |
| `SC` (SC01…) | Securities / dividends | 3 years |
| `IN` (IN01…) | Insurance proceeds | 3 years (5 in some states) |

### Line status

| Status | Effect on the state report |
|---|---|
| `letter_pending` / `letter_sent` | Awaiting window close |
| `responded` | **Removed** from the report (property reunited) |
| `returned_undeliverable` | Reported |
| `no_response` | Reported |
| `report_direct` | Reported without a letter (below threshold / no address) |

---

## Calculation rules

- **Dormancy end** = last-activity date + the state's dormancy period for that property type.
- **Reportable** when dormancy ends before the state's cut-off for the report year.
- **Letter window**: send no earlier/later than the state's statutory window before the report deadline (commonly 60–120 days); the letter's **response deadline** must leave the owner a realistic response period and still precede the report.
- **Reconciliation invariant**: letters + skipped = population; (no-response + returned + report-direct) amounts = the NAUPA II `SUMINFO` totals.

---

## Validation checklist

- [ ] State × property-type rule table confirmed by the user against current statutes — nothing defaulted
- [ ] Dormancy end, reportable year and letter deadline recomputed per line
- [ ] Mailing population = at/above threshold with deliverable address; every skip carries a reason
- [ ] Letter states the property, amount, response deadline and consequence, on holder letterhead
- [ ] Response statuses update the routing; responded lines removed from the report
- [ ] Reconciliation ties: population, letter and skip counts/amounts sum; expected report total matches the NAUPA II skill's SUMINFO

*Last updated: 2026-09-27 — dormancy periods, thresholds and letter windows are state law and change; verify each state's current unclaimed-property statute (and the NAUPA property-code list) before mailing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build a NAUPA II Unclaimed Property Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `78ef0e17-b291-43dc-8739-21b8afbc3152`

Convert dormant-account and outstanding-check data into NAUPA II state escheat files — dormancy and priority-rule routing, due-diligence drops, and SUMINFO totals equal to the remittance

**Full skill instructions — Build a NAUPA II Unclaimed Property Report:**

# Build a NAUPA II Unclaimed Property Report

## Skill: Convert dormant-account and outstanding-check data into a NAUPA II state escheat report file

**Region:** United States
**Category:** Escheat / Unclaimed Property — NAUPA II standard electronic file (all state programs)
**Does:** Takes the holder's dormancy analysis — uncashed checks, dormant accounts, unclaimed payroll/refunds/securities — and produces the **NAUPA II** fixed-width report file (HOLDER, PROPERTY, SUMINFO records) that every US state unclaimed-property program accepts, ready for upload with the state's report/remittance.
**Schema version:** NAUPA Standard Electronic File Format II (property-type and relationship codes per the current NAUPA publication; states add local variants)

> Unclaimed property is **priority-ruled**: each item reports to the **state of the owner's last known address** (first priority) or, if unknown/foreign, the holder's state of incorporation (second priority) — so one due-diligence population usually becomes **several state files**. Dormancy periods, due-diligence letter thresholds/timing, and filing deadlines differ by state (fall cycle Oct 31/Nov 1 for most; life insurers spring) — confirm each target state's rules. The AI builds the file; the amounts must equal what the holder actually remits.

---

## When this applies

- Every US business ("holder") holding property unclaimed past the state's dormancy period: vendor/payroll checks (typically 1–5 years), customer credits/refunds, deposits, securities and dividends, insurance proceeds, gift obligations where escheatable.
- Annual cycle: dormancy cut → **due-diligence letters** (statutory window before filing) → report + remit per state in NAUPA II format.

---

## Conversion procedure

1. **Read the source.** Accept AP/payroll outstanding-check exports, dormant-account lists, or a consolidated escheat workbook (CSV/JSON): owner name, last known address, property type, check/account number, issue/last-activity date, amount, due-diligence response status.
2. **Extract the holder (HOLDER record):** legal name, FEIN, state of incorporation + date, contact, report year, report type (annual/negative), and whether remittance accompanies the report.
3. **Scope and route each item:** apply the target state's dormancy period from the last-activity date; drop items claimed during due diligence; route each remaining item to a state by the priority rules; split into one file per state.
4. **Extract each item (PROPERTY record):** owner name(s) split `last/first/middle` (or `UNKNOWN`), last known address, SSN/TIN **if held**, property type code, start date (issue/last activity), amount, interest/deduction fields, and check/account number. Aggregate under the state's small-item rule (commonly < $50 → `AGGREGATE` owner) only where allowed.
5. **Normalize:** amounts to cents in the fixed-width fields; dates `CCYYMMDD`; state codes 2-letter; property-type and owner-relationship codes from the NAUPA tables; names uppercase.
6. **Compute SUMINFO:** record counts, total amount, shares totals — recomputed from the PROPERTY records, and equal to the remittance.
7. **Emit one file per state** per *Document structure*; validate with the state's upload tool (many use the standard checker) and file with payment by the state's deadline.

---

## Source → NAUPA II field map

| From the source | → NAUPA II field |
|---|---|
| Holder legal name / FEIN | `HOLDER` — HOLDER-NAME / HOLDER-TAXID |
| State + date of incorporation | `HOLDER` — INC-STATE / INC-DATE |
| Report year / type | `HOLDER` — RPT-YEAR / RPT-TYPE |
| Owner last/first name | `PROPERTY` — OWNER-NAME-LAST / -FIRST |
| Last known address | `PROPERTY` — OWNER-ADDRESS-1..3 / CITY / STATE / ZIP |
| Owner SSN/TIN (if held) | `PROPERTY` — OWNER-TAXID |
| Property type | `PROPERTY` — PROP-TYPE (NAUPA code) |
| Issue / last-activity date | `PROPERTY` — DATE-OF-LAST-TRANSACTION |
| Amount due the owner | `PROPERTY` — AMOUNT-REPORTED |
| Deductions / interest | `PROPERTY` — DEDUCTION fields + code |
| Check / account number | `PROPERTY` — PROP-DESCRIPTION / CHECK-NUMBER |
| Owner relationship | `PROPERTY` — RELATIONSHIP-CODE |
| (computed) totals | `SUMINFO` — counts + AMOUNT-REPORTED total |

---

## Worked example (end-to-end)

### Input — AP outstanding-check export (CSV)

```csv
check_no,issue_date,payee,addr,city,state,zip,amount,dd_response
10412,2022-09-14,"MILLER, JANET R","412 OAK ST","DAYTON",OH,45402,182.50,none
10577,2022-11-02,"BRIGHT SUPPLY CO","88 CANAL RD","TOLEDO",OH,43604,940.00,none
10613,2022-12-08,"CHEN, ROBERT","77 PINE AVE","ERIE",PA,16501,45.00,none
```

Holder: Lakeview Manufacturing Inc., FEIN 34-1234567, incorporated DE 1998-05-20. Report year 2026, Ohio fall filing (3-year dormancy on vendor checks; $50 aggregate limit). Robert Chen's item routes to **Pennsylvania**, not Ohio.

### After extraction + normalization (intermediate)

```json
{
  "holder": {"name": "LAKEVIEW MANUFACTURING INC", "fein": "341234567",
             "incState": "DE", "incDate": "1998-05-20", "reportYear": 2026},
  "files": [
    {
      "state": "OH",
      "properties": [
        {"ownerLast": "MILLER", "ownerFirst": "JANET", "ownerMiddle": "R",
         "addr": "412 OAK ST", "city": "DAYTON", "state": "OH", "zip": "45402",
         "propType": "CK13", "lastActivity": "2022-09-14", "amount": 182.50,
         "checkNo": "10412", "relationship": "SO"},
        {"ownerLast": "BRIGHT SUPPLY CO", "ownerFirst": "", "ownerMiddle": "",
         "addr": "88 CANAL RD", "city": "TOLEDO", "state": "OH", "zip": "43604",
         "propType": "CK13", "lastActivity": "2022-11-02", "amount": 940.00,
         "checkNo": "10577", "relationship": "SO"}
      ],
      "suminfo": {"count": 2, "total": 1122.50}
    },
    {
      "state": "PA",
      "properties": [
        {"ownerLast": "CHEN", "ownerFirst": "ROBERT", "ownerMiddle": "",
         "addr": "77 PINE AVE", "city": "ERIE", "state": "PA", "zip": "16501",
         "propType": "CK13", "lastActivity": "2022-12-08", "amount": 45.00,
         "checkNo": "10613", "relationship": "SO"}
      ],
      "suminfo": {"count": 1, "total": 45.00}
    }
  ]
}
```

### Output — NAUPA II file for Ohio (schematic of the fixed-width records)

```
HOLDER  |TAXID 341234567|LAKEVIEW MANUFACTURING INC|INC DE 19980520|RPT-YEAR 2026|RPT-TYPE A|
PROPERTY|MILLER|JANET|R|412 OAK ST|DAYTON|OH|45402|CK13|SO|20220914|CHECK 10412|AMT 0000018250|
PROPERTY|BRIGHT SUPPLY CO|||88 CANAL RD|TOLEDO|OH|43604|CK13|SO|20221102|CHECK 10577|AMT 0000094000|
SUMINFO |RECORDS 000002|AMOUNT 0000112250|SHARES 0|
```

Amounts render as unsigned cents (`182.50` → `0000018250`); dates `CCYYMMDD`; business payees carry the whole name in the last-name field. The `|` separators are illustrative — the shipped file is contiguous fixed positions per the NAUPA II layout. The Pennsylvania item was **routed out** by the first-priority rule and produces its own file; the SUMINFO total (1,122.50) must equal the Ohio remittance exactly.

---

## Document structure

```
NAUPA II file (fixed-width, one per state)
├── HOLDER     (one — holder identity, report year/type, contact)
├── PROPERTY   (one per item; ADDPROP for extra owners on an item)
├── SECURITIES-related fields on PROPERTY (shares, CUSIP) where applicable
└── SUMINFO    (one — record count, total dollars, total shares)
```

---

## Code tables

### Property type codes (headline NAUPA codes)

| Code | Meaning | Typical dormancy |
|---|---|---|
| `CK13` | Vendor checks | 3–5 yrs |
| `MS01` | Wages / payroll checks | 1–3 yrs |
| `AC01` | Checking accounts | 3–5 yrs |
| `AC02` | Savings accounts | 3–5 yrs |
| `SC01` | Dividends | 3 yrs |
| `SC08`/`SC09` | Underlying shares | 3 yrs |
| `IN01` | Life-insurance proceeds | 3 yrs |
| `MS05` | Customer overpayments / credit balances | 3–5 yrs |
| `TR01` | Utility deposits | 1–5 yrs |

### Owner relationship codes: `SO` sole owner · `JT` joint tenants · `AD` administrator · `BF` beneficiary · `CF` custodian-for · `UN` unknown
### Deduction codes: service charges/drilling fees per the NAUPA table — must be lawful in the reporting state

---

## Calculation rules

- **Dormancy**: last-activity date + the state's period for that property type ≤ report cut-off; items that revived (owner contact, cashed) drop out.
- **Routing**: owner's last-known-address state → that state's file; no address/foreign → state of incorporation. Never split a single item across states.
- **Aggregation**: only below the state's threshold, one AGGREGATE line per property type; keep the item detail off-file for claims support.
- **SUMINFO** totals = Σ PROPERTY amounts (in cents) and counts — recomputed after routing and aggregation; must equal the remittance per state.
- Due-diligence letters: sent within the state's statutory window for items ≥ the state's letter threshold; response log drives drops.

---

## Validation checklist

- [ ] Dormancy computed per state and property type from last activity; revived items removed
- [ ] Priority-rule routing applied; one file per state; no item duplicated across files
- [ ] Due-diligence letters sent and responses honored before filing
- [ ] Names split correctly (business names whole in last-name); addresses as last known, even if stale
- [ ] Property type, relationship, and deduction codes from the current NAUPA tables; deductions lawful in that state
- [ ] SUMINFO recomputed; equals the remittance amount per state
- [ ] File validated with the state's upload checker; filed with payment by the state's deadline (most fall filings Oct 31/Nov 1)

---

*Last updated: 2026-07-04 — verify each target state's dormancy matrix, aggregate/letter thresholds, deadlines, and any state-specific NAUPA II additions before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk & Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
