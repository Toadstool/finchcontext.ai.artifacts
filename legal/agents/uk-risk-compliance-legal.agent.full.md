# Agent: United Kingdom Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for United Kingdom: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 6  
**Agent ID:** `a8227b3d-d634-562b-a7c3-52b7c48dc908`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a DSAR Response & Disclosure Log; Generate FCA RegData / BoE BEEDS Return (XBRL); Build Extended Disclosure Order Draft (PD57AD Models A–E); Build LEDES 1998B Billing File — UK Solicitor (Fixed-Layout); Build Electronic Documents Questionnaire (PD31B EDQ); Generate UK Litigation Hold Notice (PD57AD-aligned).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a DSAR Response & Disclosure Log

**Type:** Skill  
**Region:** uk  
**Skill ID:** `4b09592d-3983-44a6-990e-bfa031a1f406`

Convert a subject access request into a response workflow and disclosure log — identity verification, search scope, per-document disclose/redact/withhold decisions, exemptions applied and the one-month deadline, and a worked example

**Full skill instructions — Build a DSAR Response & Disclosure Log:**

# Build a DSAR Response & Disclosure Log

## Skill: Convert a subject access request into a response workflow and disclosure log

**Region:** United Kingdom
**Category:** Data Protection — Subject Access Request (UK GDPR / DPA 2018)
**Does:** Takes a **Data Subject Access Request (DSAR)** and the located personal data and produces a structured **response workflow and disclosure log** — identity verification, the search scope, a per-document disclosure decision, the **exemptions applied** (legal professional privilege, third-party data, management forecasts, crime/taxation), the redaction record, and the one-month deadline tracking.
**Standard:** UK GDPR Article 15 · Data Protection Act 2018 (Sch. 2-4 exemptions) · ICO Right of Access guidance · *Legal Data Intelligence model (Data Protection Compliance)*

> A DSAR gives an individual the right to a copy of their personal data, subject to **exemptions** and to protecting **other people's** data. The response must be provided **within one month** (extendable by two months for complex/numerous requests). The AI organises the disclosure log and applies the stated exemption rules; it does **not** make final legal calls on privilege — those are confirmed by the data protection officer / counsel.

---

## When this applies

- An organisation responding to a DSAR under UK GDPR (the EU GDPR equivalent is Article 15).
- Logging the search, the per-item disclose/redact/withhold decision, exemptions, and the deadline.

---

## Input data required

| Group | Fields |
|---|---|
| Request | requester, date received, identity verified (Y/N), clarification sought |
| Scope | systems searched, date range, search terms |
| Items | per document: id, source, contains-third-party-data, privilege flag |
| Decision | disclose / redact / withhold; exemption applied |
| Deadline | due date (one month from valid request); extension applied |

If identity is unverified or scope is ambiguous, **ask** — the clock starts on a *valid, clarified* request, and disclosure to an unverified requester is a breach.

---

## Conversion procedure

1. **Read the source** — the request, search results and review coding (CSV/JSON/pasted).
2. **Verify & date** — record identity verification and compute the one-month due date.
3. **Log the search** — systems, date range, terms.
4. **Decide per item** — disclose, redact (third-party data / privilege), or withhold (exemption), recording the basis.
5. **Track redactions** — what and why.
6. **Emit the log** and **validate** that every item has a decision and the deadline is set.

---

## Source → log field map

| From the source | → Field |
|---|---|
| Requester / received date | `request{}` |
| Identity verified | `request.identityVerified` |
| Systems/terms | `searchScope{}` |
| Per-document decision | `items[].decision` |
| Exemption | `items[].exemption` |
| Third-party redaction | `items[].redaction` |
| Due date | `deadline` |

---

## Calculation rules

- **Due date** = valid-request date + 1 month (extendable +2 months for complex/numerous; record the reason).
- Every located item has a **decision**; a `withhold`/`redact` decision requires a stated **exemption** or third-party-data basis.
- Disclosure only proceeds once **identity is verified**.

---

## Worked example (end-to-end)

### Input — DSAR

```
Requester: J. Adeyemi (employee). Received 2026-02-03, identity verified 2026-02-04.
Searched: HR system, email, case notes; terms {Adeyemi, employee id 4471}.
Docs: D-01 appraisal, from HR (discloses); D-02 email mentioning a colleague, from email (redact third-party);
      D-03 legal advice on a grievance, from case notes (withhold — legal privilege).
```

### Output — DSAR response & disclosure log (JSON)

```json
{
  "request": {
    "requester": "J. Adeyemi",
    "receivedDate": "2026-02-03",
    "identityVerified": true,
    "validFrom": "2026-02-04"
  },
  "deadline": { "dueDate": "2026-03-04", "extensionApplied": false },
  "searchScope": {
    "systems": ["HR", "email", "case notes"],
    "terms": ["Adeyemi", "employee id 4471"]
  },
  "items": [
    { "id": "D-01", "source": "HR", "decision": "disclose", "exemption": null, "redaction": null },
    { "id": "D-02", "source": "email", "decision": "redact", "exemption": null, "redaction": "Third-party personal data (colleague) redacted" },
    { "id": "D-03", "source": "case notes", "decision": "withhold", "exemption": "Legal professional privilege (DPA 2018 Sch. 2 para. 19)", "redaction": null }
  ]
}
```

Checks shown: the one-month due date `2026-03-04` runs from the valid (identity-verified) request date `2026-02-04`; disclosure proceeds only because identity is verified; the third-party email is **redacted** and the privileged advice is **withheld** with the exemption cited; every located item has a decision.

---

## Validation checklist

- [ ] **Identity verified** before any disclosure; valid-request date recorded
- [ ] **Due date** = valid request + 1 month (extension reason recorded if applied)
- [ ] Search scope (systems, date range, terms) logged
- [ ] **Every item has a decision**; redact/withhold decisions cite third-party basis or a DPA exemption
- [ ] Redaction record present for redacted items
- [ ] Output is valid JSON; privilege/exemption calls confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — DSAR exemptions and timescales are set by UK GDPR / DPA 2018 and ICO guidance (the EU GDPR Art. 15 equivalent differs in detail); confirm the applicable exemptions, the one-month/extension rules and identity-verification standard before responding.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Generate FCA RegData / BoE BEEDS Return (XBRL)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `62663b10-256f-4bdd-a2cc-86b0a944a1fd`

Assemble a firm's prudential and financial data into a regulatory return as XBRL for the FCA RegData platform or Bank of England BEEDS portal — COREP/FINREP/PRA templates against the EBA Taxonomy 3.x DPM, LEI context, GBP facts, filing indicators and EBA validation rules, with a worked example.

**Full skill instructions — Generate FCA RegData / BoE BEEDS Return (XBRL):**

# Generate FCA RegData / BoE BEEDS Return (XBRL)

## Skill: Assemble prudential data into a COREP/FINREP/PRA XBRL return

**Region:** United Kingdom
**Category:** Government — Regulatory
**Does:** Takes a firm's prudential and financial data and assembles the **regulatory return** as **XBRL** for submission to the **FCA RegData** platform or the **Bank of England BEEDS** portal, mapping figures to the EBA Data Point Model taxonomy.
**Spec:** **FCA RegData / BoE BEEDS** — **XBRL** instance against the relevant EBA Taxonomy 3.x DPM (COREP, FINREP and PRA-specific returns)

> Submits prudential metrics (own funds, capital ratios, large exposures, liquidity, balance-sheet data). The UK uses adapted EBA taxonomies; concept/datapoint names below follow the DPM taxonomy and return template, not a verbatim schema.

---
## When this applies
- A **PRA/FCA-authorised firm** (bank, investment firm, building society) reporting periodic prudential returns. Insurers file Solvency UK QRTs against the Bank of England insurance taxonomy, which this skill does not cover.
- Returns such as **COREP** (own funds, large exposures, leverage), **FINREP** (financial reporting), and PRA-specific templates.
- Frequency varies by return: monthly, quarterly, semi-annual or annual per the reporting calendar and remittance dates.

---
## Structure (data → XBRL instance)
```
XBRL instance:
  - schemaRef -> EBA Taxonomy 3.x entry point (e.g. corep_of, finrep9)
  - context: entity (LEI), period (instant/duration), scenario (dimensions)
  - units: iso4217:GBP (monetary), pure (ratios)
  - facts: dimensional datapoints keyed by the DPM
    (table/row/column -> metric + dimension members)
  - filing indicators: which templates are reported (filed = true)
```

---
## Data rules
- **Identifiers** — firm **LEI** (and FRN where the return requires); reporting reference date in the context period.
- **Currency** — monetary facts in **GBP** (iso4217:GBP) unless the template specifies reporting currency; decimals/precision per taxonomy.
- **Filing indicators** — every reported template flagged; suppressed templates omitted/flagged false.
- **Validation rules** — instance must pass the **EBA validation rules** (v_xxxx) and FCA/PRA platform checks before acceptance.
- **Dimensions** — datapoints carry the correct DPM dimension members; sign conventions per the taxonomy.

---
## Worked example (outline)
```
Firm LEI 213800LBM6PT85IGM996, COREP own funds, ref date 2026-03-31
  Template C 01.00: CET1 capital £42.5m, Tier 1 £45.0m, Total own funds £52.0m
  Filing indicators: C_01.00 = true, C_02.00 = true
  unit iso4217:GBP; context period instant 2026-03-31
  Passes EBA validation v_0001..v_xxxx -> upload to RegData/BEEDS
```
Submitted as an XBRL instance via RegData (FCA) or BEEDS (BoE) by the remittance date.

---
## Validation checklist
- [ ] Correct **EBA Taxonomy 3.x entry point** for the return
- [ ] **LEI** and reporting reference date in context
- [ ] Monetary facts in **GBP**; ratios as pure
- [ ] **Filing indicators** set for all reported templates
- [ ] Passes **EBA validation rules** and platform checks
- [ ] Dimensions / members and sign conventions correct
- [ ] Submitted to **RegData / BEEDS** by the remittance date

---
*Last updated: 2026-09-27 — confirm the current schema/version, taxonomy, identifiers and remittance dates against current authority (fca.org.uk, bankofengland.co.uk, EBA) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Extended Disclosure Order Draft (PD57AD Models A–E)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f1301980-2c05-4a90-b3be-0cbe84a34808`

Assemble the agreed Issues for Disclosure and proposed search parameters into a draft Extended Disclosure order under CPR PD57AD — assigning a Disclosure Model (A–E) per issue, recording custodians, sources, date ranges and search terms in the Disclosure Review Document, with proportionality and costs, and a worked example for the CMC.

**Full skill instructions — Build Extended Disclosure Order Draft (PD57AD Models A–E):**

# Build Extended Disclosure Order Draft (PD57AD Models A–E)

## Skill: Assemble Issues for Disclosure and search params into an Extended Disclosure draft

**Region:** United Kingdom
**Category:** Legal / eDiscovery
**Does:** Takes the agreed **Issues for Disclosure** and proposed search parameters and assembles a draft **Extended Disclosure order**, assigning a **Disclosure Model (A–E)** to each issue and recording search terms, sources and custodians, under **CPR PD57AD**.
**Spec:** **CPR Practice Direction 57AD** — Disclosure in the Business & Property Courts; Disclosure Review Document (DRD) / Extended Disclosure Models A–E

> Used in the Business & Property Courts disclosure regime. The draft order and DRD-style content below follow PD57AD and the DRD, not a verbatim schema.

---
## When this applies
- A claim in the **Business & Property Courts** subject to **PD57AD** (after Initial Disclosure, where Extended Disclosure is sought).
- The parties have produced a **List of Issues for Disclosure** and are completing the **Disclosure Review Document (DRD)** before the CMC.
- Each issue is matched to a Disclosure Model and (for Models C–E) to search parameters.

---
## Structure (issues + search → Extended Disclosure draft)
```
For each Issue for Disclosure:
  - Issue reference and short description
  - Disclosure Model requested:
      Model A — no search-based disclosure (known adverse docs only)
      Model B — limited disclosure (key/known docs)
      Model C — request-led search-based (specified requests)
      Model D — narrow search-based (with or without Narrative Documents)
      Model E — wide search (exceptional; train of inquiry)
  - For C–E: custodians, data sources, date ranges, keyword/concept
    search terms, document types, technology (TAR/CAL) if used
DRD Section 2: search/data summary, proportionality, costs estimate
Draft order: models per issue, search methodology, timetable
```

---
## Data rules
- **Model per issue** — every Issue for Disclosure assigned a Model (A–E); narrative justification for C–E.
- **Known adverse documents** — duty to disclose persists under **all** models (PD57AD para 3.1(2)).
- **Search parameters** — custodians, sources, date ranges and search terms defined proportionately; technology-assisted review noted where used.
- **Proportionality / costs** — DRD records reasonableness factors and a costs estimate; over-broad searches challenged.
- **Identifiers** — claim number, parties, court; consistency with the List of Issues.

---
## Worked example (outline)
```
Claim BL-2026-000123, Acme Ltd v Beta plc
  Issue 1 (existence of oral variation): Model C — 3 custodians,
    Exchange + Teams, 2023-01..2024-06, terms ("variation" w/2 "supply") ...
  Issue 2 (quantum of loss): Model B — known finance docs only
  Issue 3 (notice of breach): Model D — 4 custodians, narrow search, TAR
  DRD costs estimate £85,000; draft order with per-issue models + timetable
```
Filed with the DRD ahead of the CMC; the court orders the Models adopted.

---
## Validation checklist
- [ ] Every **Issue for Disclosure** assigned a **Model A–E**
- [ ] **Known adverse documents** duty acknowledged across all models
- [ ] For **C–E**: custodians, sources, date ranges, search terms set out
- [ ] **Proportionality** and **costs estimate** in the DRD
- [ ] **TAR/CAL** methodology noted where used
- [ ] Claim number / parties consistent with the List of Issues
- [ ] Draft order and timetable ready for the CMC

---
*Last updated: 2026-09-27 — confirm the current CPR PD57AD, Disclosure Review Document and Model definitions against current authority (justice.gov.uk, CPR PD57AD) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build LEDES 1998B Billing File — UK Solicitor (Fixed-Layout)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `5bc1043d-f6d1-4d1a-88e1-05be9b6e4646`

Assemble a UK law firm's recorded time and disbursement entries into a LEDES 1998B pipe-delimited electronic billing file for a client's e-billing system — UTBMS task/activity/expense codes, F/E line types, GBP 2-decimal amounts and INVOICE_TOTAL reconciliation, with a worked example.

**Full skill instructions — Build LEDES 1998B Billing File — UK Solicitor (Fixed-Layout):**

# Build LEDES 1998B Billing File — UK Solicitor (Fixed-Layout)

## Skill: Assemble UK solicitor time and expense into a LEDES 1998B file

**Region:** United Kingdom
**Category:** Legal / eDiscovery
**Does:** Takes a UK law firm's recorded **time and disbursement** entries and assembles the **LEDES 1998B** electronic billing file for submission to a client's e-billing / matter-management system, coded with UTBMS task/activity codes and GBP amounts.
**Spec:** **LEDES Oversight Committee (LOC)** — **LEDES 1998B** pipe-delimited fixed-layout, UTBMS task/activity/expense codes

> A standard format for transmitting legal invoices to clients electronically. Field names below follow the LEDES 1998B layout, not a verbatim schema.

---
## When this applies
- A UK firm bills a corporate/insurer client that mandates **LEDES e-billing** (often litigation/eDiscovery matters).
- One invoice (or multiple) per file; line items are fee (time) or expense (disbursement) entries.
- Amounts in **GBP**; UK VAT shown where charged.

---
## Structure (entries → LEDES 1998B)
```
Line 1 header: LEDES1998B[]
Line 2 field names (pipe-delimited, terminated with [])
  INVOICE_DATE|INVOICE_NUMBER|CLIENT_ID|LAW_FIRM_MATTER_ID|
  INVOICE_TOTAL|BILLING_START_DATE|BILLING_END_DATE|
  INVOICE_DESCRIPTION|LINE_ITEM_NUMBER|EXP/FEE/INV_ADJ_TYPE|
  LINE_ITEM_NUMBER_OF_UNITS|LINE_ITEM_ADJUSTMENT_AMOUNT|
  LINE_ITEM_TOTAL|LINE_ITEM_DATE|LINE_ITEM_TASK_CODE|
  LINE_ITEM_EXPENSE_CODE|LINE_ITEM_ACTIVITY_CODE|TIMEKEEPER_ID|
  LINE_ITEM_DESCRIPTION|LAW_FIRM_ID|LINE_ITEM_UNIT_COST|
  TIMEKEEPER_NAME|TIMEKEEPER_CLASSIFICATION|CLIENT_MATTER_ID[]
Data rows: one per line item, each ending []
```

---
## Data rules
- **Delimiter** — pipe `|`; every record terminated with the `[]` end-of-line token.
- **EXP/FEE type** — `F` for fee (time), `E` for expense (disbursement), `IF`/`IE` for adjustments.
- **UTBMS codes** — task (Lxxx litigation), activity (Axxx) and expense (Exxx) codes per the agreed code set.
- **GBP rounding** — monetary fields to **2 decimals**; INVOICE_TOTAL must equal the sum of LINE_ITEM_TOTAL.
- **Dates** — `YYYYMMDD`; consistent invoice/billing period.
- **Identifiers** — CLIENT_ID, LAW_FIRM_MATTER_ID/CLIENT_MATTER_ID, TIMEKEEPER_ID; INVOICE_NUMBER unique.

---
## Worked example (outline)
```
LEDES1998B[]
INVOICE_DATE|INVOICE_NUMBER|...|CLIENT_MATTER_ID[]
20260531|INV-2026-044|ACME|M-1001|1020.00|20260501|20260531|May fees|1|F|3.00|0.00|975.00|20260512|L320||A104|TK-07|Review disclosure docs|FIRM01|325.00|J Smith|Associate|M-1001[]
20260531|INV-2026-044|ACME|M-1001|1020.00|20260501|20260531|May fees|2|E|1.00|0.00|45.00|20260520||E112|||Court filing fee|FIRM01|45.00|||M-1001[]
```
Invoice total £1,020.00 (975.00 + 45.00) reconciles to line totals; uploaded to the client's e-billing portal.

---
## Validation checklist
- [ ] Header `LEDES1998B[]` and field-name row present
- [ ] Every record terminated with `[]`, pipe-delimited
- [ ] **F/E** types correct; valid **UTBMS** task/activity/expense codes
- [ ] Monetary fields 2 dp in **GBP**; INVOICE_TOTAL = sum of line totals
- [ ] Dates in `YYYYMMDD`
- [ ] Unique **INVOICE_NUMBER**; client/matter/timekeeper IDs consistent
- [ ] VAT handled per client e-billing requirements

---
*Last updated: 2026-09-27 — confirm the current LEDES 1998B layout, UTBMS code set and client e-billing rules against current authority (ledes.org) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Electronic Documents Questionnaire (PD31B EDQ)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `b322042d-4c29-4c7d-96ae-d4955283eecb`

Assemble a party's inventory of electronically stored information into a completed Electronic Documents Questionnaire in the form annexed to CPR Practice Direction 31B — data sources, custodians, preservation, proposed search scope and exchange format, with a statement of truth, served ahead of the CMC, with a worked example.

**Full skill instructions — Build Electronic Documents Questionnaire (PD31B EDQ):**

# Build Electronic Documents Questionnaire (PD31B EDQ)

## Skill: Assemble a case ESI inventory into a completed PD31B EDQ

**Region:** United Kingdom
**Category:** Legal / eDiscovery
**Does:** Takes a party's inventory of **electronically stored information (ESI)** and assembles the completed **Electronic Documents Questionnaire** in the form annexed to **CPR Practice Direction 31B**, describing the documents, sources, custodians, and proposed search and disclosure approach.
**Spec:** **CPR Practice Direction 31B** — Electronic Documents Questionnaire (the form annexed to PD31B)

> The EDQ is exchanged in larger cases to inform discussion of electronic disclosure. Section/field names below follow the PD31B questionnaire, not a verbatim schema.

---
## When this applies
- Multi-track cases (typically outside the Business & Property Courts, where PD57AD applies instead) where the parties must address electronic disclosure under **CPR 31**.
- Ordered or agreed to be completed and served, usually **not less than 14 days before** the first Case Management Conference.
- Must be verified by a **statement of truth** signed by a person with knowledge of the ESI.

---
## Structure (ESI inventory → EDQ sections)
```
Section 1 — Scope and extent of the search proposed
  date ranges, custodians, document types, keyword/concept searches
Section 2 — Data sources
  per source: type (email, file share, mobile, cloud, backup),
  custodian, approx. volume, format, accessibility/cost
Section 3 — Preservation
  steps taken to preserve ESI; deleted/overwritten data
Section 4 — Tools and formats
  review platform, de-duplication, proposed exchange format (native/TIFF/load file)
Section 5 — Difficulties / disproportionality
  Statement of Truth (signed, dated)
```

---
## Data rules
- **Proportionality** — searches and sources framed against CPR 31.7 reasonable-search / proportionality factors (value, complexity, significance).
- **Custodians and sources** — each data source tied to named custodians, locations and approximate volumes.
- **Exchange format** — proposed disclosure format (native + metadata, or image + load file) stated and ideally agreed.
- **Identifiers** — claim number, parties, court; consistency with the case statements.
- **Statement of truth** — current CPR wording; signatory and date completed.

---
## Worked example (outline)
```
Claim no. BL-2026-000123, Claimant Acme Ltd v Beta plc
  Search scope: 01/01/2023–31/12/2025; 4 custodians; keywords (12 terms)
  Sources: Exchange mailboxes (~80 GB), shared drive (~40 GB), 2 laptops
  Preservation: legal hold issued 2026-02; backups suspended
  Format: native + extracted text + standard load file
  Statement of Truth signed by Head of Legal, 2026-06-01
```
Served on the other party and filed ahead of the CMC.

---
## Validation checklist
- [ ] All **data sources** and **custodians** listed with volumes/formats
- [ ] **Search scope** (dates, keywords, types) stated and proportionate
- [ ] **Preservation** steps described
- [ ] Proposed **exchange format** specified
- [ ] Claim number / parties consistent
- [ ] **Statement of truth** signed and dated
- [ ] Completed/served per the CMC timetable (≈14 days before)

---
*Last updated: 2026-06-04 — confirm the current form, CPR PD31B wording, and timetable against current authority (justice.gov.uk, CPR Part 31 / PD31B) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Generate UK Litigation Hold Notice (PD57AD-aligned)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `78e5a765-d173-4bc1-b030-3db09893103a`

Assemble the matter facts and custodian list into a structured litigation hold (preservation) notice directing custodians and IT to preserve relevant documents and suspend auto-deletion, aligned with the document-preservation duties under CPR PD57AD (Business & Property Courts) and PD31A, with acknowledgment tracking and a worked example.

**Full skill instructions — Generate UK Litigation Hold Notice (PD57AD-aligned):**

# Generate UK Litigation Hold Notice (PD57AD-aligned)

## Skill: Assemble matter facts and custodians into a UK litigation hold notice

**Region:** United Kingdom
**Category:** Legal / eDiscovery
**Does:** Takes the matter facts and a custodian list and assembles a structured **litigation hold (preservation) notice** that directs custodians and IT to preserve relevant documents, aligned with the document-preservation duties under **CPR PD57AD** (Business & Property Courts) and PD31A.
**Spec:** **CPR PD57AD** (Disclosure) / PD31A — duty to preserve documents; structured hold notice (custodian, trigger, in-scope data, IT instructions, acknowledgment)

> A hold notice suspends routine deletion and instructs preservation once litigation is contemplated. Section names below follow standard hold-notice practice and the PD57AD preservation duty, not a prescribed form.

---
## When this applies
- Litigation is **contemplated or commenced** in the Business & Property Courts (PD57AD) or other courts (PD31A duty to preserve).
- A party/legal team must instruct named **custodians** and **IT** to preserve potentially relevant documents and suspend auto-deletion.
- Re-issued/refreshed periodically; lifted only by a formal release notice.

---
## Structure (matter + custodians → hold notice)
```
1. Header: matter name/ref, date issued, issued by (solicitor/in-house)
2. Trigger / background: nature of dispute, key dates, why preservation arises
3. Scope: in-scope subject matter, relevant date range, parties/topics
4. In-scope data types & sources:
   email, documents, messaging (Teams/Slack/WhatsApp), shared drives,
   cloud, mobile devices, databases, backups, physical documents
5. Custodian instructions: do not delete/alter; preserve in place
6. IT instructions: suspend auto-delete/retention purge, journaling,
   hold backups, image leavers' devices
7. Acknowledgment: each custodian confirms receipt and compliance
8. Contact / questions; reminder of consequences (sanctions)
```

---
## Data rules
- **Trigger date** — preservation duty arises when litigation is reasonably contemplated; the notice records the trigger and date.
- **Scope** — subject matter and date range defined to be reasonable and proportionate (CPR 31.7 / PD57AD principles).
- **Custodians** — each named individual/role listed; acknowledgments tracked.
- **IT actions** — explicit instruction to suspend routine destruction (retention policies, mailbox cleanup, backup rotation) for in-scope data.
- **Audit trail** — issue/acknowledgment/refresh/release dates retained to evidence compliance and defend against spoliation.

---
## Worked example (outline)
```
Matter: Acme Ltd v Beta plc (BL-2026-000123), issued 2026-02-10 by Head of Legal
Trigger: letter before claim received 2026-02-05
Scope: supply contract dispute; date range 01/01/2023–present
Custodians: 6 (Sales Director, 2 account managers, finance, 2 IT)
Data: Exchange mailboxes, Teams chats, shared drive folder /Acme,
      2 laptops, ERP order records
IT: suspend 90-day mailbox purge + backup rotation for custodians
Acknowledgments: tracked; refresh due 2026-08-10
```
Issued to all custodians and IT with acknowledgment tracking.

---
## Validation checklist
- [ ] **Trigger** and issue date recorded
- [ ] **Scope** (subject matter + date range) defined and proportionate
- [ ] All **custodians** named with acknowledgment tracking
- [ ] **Data types/sources** itemised (incl. messaging, mobile, backups)
- [ ] Explicit **IT instructions** to suspend auto-deletion
- [ ] Consequences of non-compliance stated
- [ ] **Refresh/release** process and audit trail in place

---
*Last updated: 2026-06-04 — confirm the current CPR PD57AD / PD31A preservation duties and practice against current authority (justice.gov.uk, CPR) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
