# Agent: Canada Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for Canada: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Canada  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 3  
**Agent ID:** `a4f249fb-7491-5cbe-aeee-01950160d3c1`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Canada Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a FINTRAC STR / LCTR Batch Report; Build a LEDES 1998B Billing File — Canada; Build a Sedona Canada Affidavit of Documents Schedule.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a FINTRAC STR / LCTR Batch Report

**Type:** Skill  
**Region:** canada  
**Skill ID:** `ccd479f7-c49c-48dc-a266-19f8e5ac276f`

Convert a suspicion case or large-cash transactions into a FINTRAC STR/LCTR batch report — reporting entity, transactions with starting/completing actions, conductors, CAD amounts, reasons for suspicion, and a worked example

**Full skill instructions — Build a FINTRAC STR / LCTR Batch Report:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a LEDES 1998B Billing File — Canada

**Type:** Skill  
**Region:** canada  
**Skill ID:** `70cb1b5d-82f1-4d2e-aaed-e1817951bb7b`

Convert Canadian law-firm time and disbursement entries into a LEDES 1998B pipe-delimited e-billing file — CAD amounts, GST/HST/PST handling, UTBMS task/activity/expense codes, invoice-total reconciliation, and a worked example

**Full skill instructions — Build a LEDES 1998B Billing File — Canada:**

# Build a LEDES 1998B Billing File — Canada

## Skill: Convert Canadian law-firm time and disbursement entries into a LEDES 1998B e-billing file

**Region:** Canada
**Category:** Legal — e-billing (LEDES 1998B)
**Does:** Takes a law firm's time and disbursement records for a Canadian matter and produces a **LEDES 1998B** pipe-delimited e-billing file — the standard format e-billing systems (and corporate legal departments) ingest — with **CAD** amounts, **GST/HST/PST** handling and **UTBMS** task/activity/expense codes.
**Standard:** LEDES 1998B file format (Legal Electronic Data Exchange Standard) · UTBMS code sets · Canadian sales-tax rules (GST/HST/PST/QST)

> **LEDES 1998B** is a pipe-delimited (`|`) text file beginning with the format identifier line, a header row of field names, and one row per fee or expense line, each terminated by `[]`. It carries the invoice, client, law-firm and timekeeper identifiers, UTBMS **task/activity/expense** codes, units, rates and line totals. The Canadian wrinkle is **sales tax**: GST/HST (and PST/QST in some provinces) apply to legal fees and many disbursements, so tax must be represented consistently with the receiving system's convention. Confirm the **UTBMS code set, the client's LEDES field requirements and the correct provincial tax treatment** before generating.

---

## When this applies

- Canadian firms (or firms billing Canadian matters) submitting e-bills to clients using LEDES 1998B.
- Fees and disbursements coded with UTBMS; amounts in CAD; sales tax per the matter's province.
- The invoice total must reconcile to the sum of line totals (plus tax per the agreed convention).

---

## Input data required

| Group | Fields |
|---|---|
| Invoice | invoice number, invoice date, billing period start/end, total, client & law-firm IDs, matter ID |
| Fee line | date, timekeeper ID/name/classification, UTBMS task & activity codes, hours, rate, line total, narrative |
| Expense line | date, UTBMS expense code, units, rate, line total, narrative |
| Tax | GST/HST/PST rate(s) and amounts per the province; tax representation per the client's spec |

If a required field (invoice number, client ID, line total) is missing, **ask** — do not guess identifiers or totals.

---

## Conversion procedure

1. **Read the source** — time/disbursement export (CSV/JSON/pasted).
2. **Map UTBMS codes** — task (`Lxxx`…), activity (`A1xx`), and expense (`E1xx`) codes per line.
3. **Compute line totals** — fees = hours × rate; expenses = units × rate.
4. **Apply sales tax** — GST/HST (+ PST/QST where applicable) per province, represented as the client's LEDES spec requires (line tax fields or tax lines).
5. **Emit the 1998B file** — format id, header row, one `[]`-terminated row per line.
6. **Validate** — field count per row, invoice-total reconciliation, code validity.

---

## Source → LEDES 1998B field map (representative)

| From the source | → LEDES field |
|---|---|
| Invoice date | `INVOICE_DATE` (YYYYMMDD) |
| Invoice number | `INVOICE_NUMBER` |
| Client ID | `CLIENT_ID` |
| Matter / law-firm matter ID | `LAW_FIRM_MATTER_ID` |
| Invoice description (or a billing-period summary) | `INVOICE_DESCRIPTION` |
| Line total | `LINE_ITEM_TOTAL` |
| UTBMS task code | `LINE_ITEM_TASK_CODE` |
| UTBMS activity/expense code | `LINE_ITEM_ACTIVITY_CODE` / `LINE_ITEM_EXPENSE_CODE` |
| Hours / units | `LINE_ITEM_NUMBER_OF_UNITS` |
| Rate | `LINE_ITEM_UNIT_COST` |
| Timekeeper | `TIMEKEEPER_ID` / `TIMEKEEPER_NAME` / `TIMEKEEPER_CLASSIFICATION` |
| Tax rate / amount | A separate tax line (`EXP/FEE/INV_ADJ_TYPE` = `E`, e.g. code `E124`), as in the worked example; `LINE_ITEM_TAX_RATE` / `LINE_ITEM_TAX_TOTAL` only if the client's spec adds them (they are not among the 24 LEDES 1998B fields) |

---

## Document structure (pipe-delimited)

```
LEDES1998B[]
<header row of field names>[]
<fee line>[]
<expense line>[]
...
```

Every data row has the same number of `|`-separated fields as the header (24 in LEDES 1998B) and ends with `[]`.

---

## Code tables (illustrative — confirm the client's UTBMS set)

### Sample UTBMS codes

| Code | Meaning |
|---|---|
| `L110` | Fact investigation / development |
| `L120` | Analysis / strategy |
| `A101` | Plan and prepare for |
| `A104` | Review/analyze |
| `E101` | Copying |
| `E118` | Litigation support vendors |
| `E124` | Other (e.g. a separate tax line, where the client's convention uses one) |

### Canadian sales tax (illustrative)

| Province | Tax |
|---|---|
| ON | HST 13% |
| BC | GST 5% + PST 7% |
| AB | GST 5% |
| QC | GST 5% + QST 9.975% |

---

## Calculation rules

- **Fee line total** = hours × rate; **expense line total** = units × rate.
- **Tax** computed on the taxable base at the province's rate(s); represent per the client's LEDES convention.
- **Invoice total** = Σ line totals (+ tax per convention); must reconcile exactly.
- Dates `YYYYMMDD`; amounts as plain decimals; CAD throughout.

---

## Worked example (Ontario matter — end-to-end)

### Input — time & disbursements

```
Invoice 2026-0455, date 2026-02-28, client BELLWOOD, matter BW-1180, firm 12345 (CAD, Ontario HST 13%)
  2026-02-03 TK A.Roy (Partner, ID 8801) L120/A104 review pleadings 2.0h @ 450.00
  2026-02-10 TK M.Diallo (Associate, ID 8809) L110/A101 fact investigation 3.5h @ 300.00
  Disbursement 2026-02-12 E101 copying 400 units @ 0.15
```

### Output — LEDES 1998B

```
LEDES1998B[]
INVOICE_DATE|INVOICE_NUMBER|CLIENT_ID|LAW_FIRM_MATTER_ID|INVOICE_TOTAL|BILLING_START_DATE|BILLING_END_DATE|INVOICE_DESCRIPTION|LINE_ITEM_NUMBER|EXP/FEE/INV_ADJ_TYPE|LINE_ITEM_NUMBER_OF_UNITS|LINE_ITEM_ADJUSTMENT_AMOUNT|LINE_ITEM_TOTAL|LINE_ITEM_DATE|LINE_ITEM_TASK_CODE|LINE_ITEM_EXPENSE_CODE|LINE_ITEM_ACTIVITY_CODE|TIMEKEEPER_ID|LINE_ITEM_DESCRIPTION|LAW_FIRM_ID|LINE_ITEM_UNIT_COST|TIMEKEEPER_NAME|TIMEKEEPER_CLASSIFICATION|CLIENT_MATTER_ID[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|1|F|2.00|0.00|900.00|20260203|L120||A104|8801|Review pleadings|12345|450.00|A.Roy|Partner|BW-1180[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|2|F|3.50|0.00|1050.00|20260210|L110||A101|8809|Fact investigation|12345|300.00|M.Diallo|Associate|BW-1180[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|3|E|400.00|0.00|60.00|20260212||E101||8809|Photocopying|12345|0.15|M.Diallo|Associate|BW-1180[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|4|E|1.00|0.00|261.30|20260228||E124|||HST 13% on fees and disbursements|12345|261.30|||BW-1180[]
```

Checks shown: fee line 1 = 2.0 × 450.00 = 900.00; fee line 2 = 3.5 × 300.00 = 1050.00; expense = 400 × 0.15 = 60.00; net fees+disbursements = 2010.00, HST 13% = 261.30, carried as tax line 4 (the "tax lines" option — the 24-field 1998B layout has no tax fields) → Σ line totals = invoice total = 2271.30 reconciles; dates `YYYYMMDD`; every row has the header's 24 fields and ends with `[]`.

---

## Validation checklist

- [ ] First line is `LEDES1998B[]`; header row present; every data row has the **same field count** and ends with `[]`
- [ ] Dates `YYYYMMDD`; CAD decimal amounts
- [ ] UTBMS **task/activity/expense** codes valid for the client's set
- [ ] Fee = hours × rate; expense = units × rate; **invoice total reconciles** to the line totals (+ tax per convention)
- [ ] **GST/HST/PST/QST** applied per the matter's province and represented per the client's LEDES spec
- [ ] Timekeeper IDs, classifications and client/matter IDs present and consistent

---

*Last updated: 2026-09-27 — UTBMS code sets, client-specific LEDES field requirements and Canadian provincial sales-tax rates change; confirm the client's LEDES 1998B field map, the UTBMS version and the correct provincial tax treatment before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Sedona Canada Affidavit of Documents Schedule

**Type:** Skill  
**Region:** canada  
**Skill ID:** `f4f0a111-8629-44a0-8376-01852cd1bb7e`

Convert a reviewed document set into an Affidavit of Documents schedule (Schedules A/B/C) aligned to the Sedona Canada Principles — producible vs privileged vs former-possession, privilege grounds, dispositions, and a worked example

**Full skill instructions — Build a Sedona Canada Affidavit of Documents Schedule:**

# Build a Sedona Canada Affidavit of Documents Schedule

## Skill: Convert a reviewed document set into an Affidavit of Documents schedule (Sedona Canada)

**Region:** Canada
**Category:** Legal — e-discovery (Affidavit of Documents / Sedona Canada)
**Does:** Takes a reviewed document set and produces the **Schedules to an Affidavit of Documents** — Schedule A (producible / no privilege), Schedule B (relevant but privileged, with the ground), and Schedule C (formerly in the party's possession) — aligned to the **Sedona Canada Principles** and the discovery rules of the governing jurisdiction.
**Standard:** Sedona Canada Principles (Addressing Electronic Discovery) · provincial Rules of Civil Procedure (e.g. Ontario Rule 30 / Form 30A) · Federal Courts Rules

> A party giving documentary discovery in Canada serves an **Affidavit of Documents** listing relevant documents in numbered **schedules**: **Schedule A** (documents it does not object to producing), **Schedule B** (documents over which **privilege** is claimed, with the basis stated), and **Schedule C** (documents it once had but no longer has, with what became of them). The **Sedona Canada Principles** guide proportionate, defensible identification and listing of **electronically stored information**. Exact form and numbering vary by jurisdiction (Ontario Form 30A, Federal Courts, etc.) — confirm the **governing rule and form** before generating.

---

## When this applies

- A party preparing documentary discovery in a Canadian civil proceeding.
- ESI and paper documents reviewed for relevance and privilege, organised into Schedules A/B/C.
- The schedule feeds the sworn Affidavit of Documents and the document brief/production.

---

## Input data required

| Group | Fields |
|---|---|
| Document | document number, date, type, author/recipients, description |
| Relevance | relevant (yes/no) and basis; issues tags as used in the matter |
| Privilege | for Schedule B: privilege type (solicitor-client, litigation, settlement), brief basis |
| Disposition | for Schedule C: what happened to the document and when, current holder |
| Production | Bates/production reference where producible |

If relevance or a privilege ground is ambiguous, **ask** — privilege must be asserted on a stated basis, not guessed.

---

## Conversion procedure

1. **Read the source** — the reviewed document inventory with relevance and privilege coding (CSV/JSON/pasted).
2. **Triage into schedules** — A (producible), B (privileged), C (no longer in possession).
3. **State the privilege basis** — for every Schedule B entry, the ground (and enough description to assess the claim without waiving it).
4. **Normalise** — dates `YYYY-MM-DD`; consistent document numbering; quote fields containing commas.
5. **Emit the schedule** — a table per schedule (or one combined table with a `SCHEDULE` column).
6. **Validate** — every relevant document appears in exactly one schedule; Schedule B grounds present.

---

## Source → schedule field map

| From the source | → Schedule column |
|---|---|
| Document number | `DOC_NO` |
| Document date | `DOC_DATE` |
| Type | `DOC_TYPE` |
| Description | `DESCRIPTION` |
| Schedule (A/B/C) | `SCHEDULE` |
| Privilege ground (B) | `PRIVILEGE_BASIS` |
| Disposition (C) | `DISPOSITION` |
| Production reference (A) | `PRODUCTION_REF` |

---

## Document structure

```
Affidavit of Documents
├── Schedule A  (documents producible — no privilege)
├── Schedule B  (relevant documents withheld — privilege claimed, ground stated)
└── Schedule C  (documents formerly in possession — disposition stated)
```

---

## Code tables (illustrative — confirm the governing rule)

### Privilege grounds (Schedule B)

| Value | Meaning |
|---|---|
| `Solicitor-Client` | Legal advice privilege |
| `Litigation` | Litigation (work-product) privilege |
| `Settlement` | Settlement / without-prejudice privilege |
| `Common-Interest` | Common-interest privilege |

---

## Calculation rules

- Every **relevant** document appears in **exactly one** schedule (A, B, or C).
- Each **Schedule B** entry states a **privilege ground** and a description sufficient to assess the claim without disclosing the privileged content.
- Each **Schedule C** entry states the **disposition** (what happened and when).
- Dates `YYYY-MM-DD`; document numbers unique; fields with commas quoted.

---

## Worked example (combined schedule — end-to-end)

### Input — reviewed inventory

```
DOC-0001  2025-11-02  Email   relevant, not privileged  "Purchase order, revised"  → produce, Bates BELL000123
DOC-0014  2025-11-09  Memo    relevant, privileged      "Internal memo re: claim assessment" — solicitor-client legal advice re: claim
DOC-0027  2025-08-01  Contract  "Executed supply contract" — was held, lost in office move 2026-01, no copy retained
```

### Output — Affidavit of Documents schedule (CSV)

```csv
SCHEDULE,DOC_NO,DOC_DATE,DOC_TYPE,DESCRIPTION,PRIVILEGE_BASIS,DISPOSITION,PRODUCTION_REF
A,DOC-0001,2025-11-02,Email,"Purchase order, revised",,,BELL000123
B,DOC-0014,2025-11-09,Memo,"Internal memo re: claim assessment",Solicitor-Client,,
C,DOC-0027,2025-08-01,Contract,"Executed supply contract","","Lost during office relocation Jan 2026; no copy retained",
```

Normalisation shown: each document placed in exactly one schedule; the Schedule B entry states the **Solicitor-Client** ground with a non-waiving description; the Schedule C entry states the disposition; the `DESCRIPTION` "Purchase order, revised" is quoted because it contains a comma; dates `YYYY-MM-DD`; every row has the same column count.

---

## Validation checklist

- [ ] **Governing rule and form** confirmed (e.g. Ontario Form 30A / Federal Courts)
- [ ] Header row present; **every row has the same column count**; comma-bearing fields quoted
- [ ] Every relevant document appears in **exactly one** schedule (A/B/C); document numbers unique
- [ ] Each **Schedule B** entry states a **privilege ground** and a non-waiving description
- [ ] Each **Schedule C** entry states the **disposition**
- [ ] Schedule A producible documents carry a production/Bates reference
- [ ] Identification and listing are proportionate and defensible per **Sedona Canada**

---

*Last updated: 2026-06-20 — the Affidavit of Documents form and schedule requirements vary by Canadian jurisdiction and the Sedona Canada Principles are periodically updated; confirm the governing Rules of Civil Procedure, the applicable form and the current Sedona Canada guidance before swearing/serving.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
