# Agent: United States Information Requests & Disclosure Agent

Complex, multi-step Information Requests & Disclosure process for United States: the records & privacy-request workflow — FOIA requests, state-privacy consumer-rights logging, and regulatory RFI / subpoena response tracking. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Information Requests & Disclosure  
**Skill steps:** 4  
**Agent ID:** `0443e086-d0d5-5eb0-9578-66214041f3b4`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Information Requests & Disclosure cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: FOIA Request Guide; Build a US State-Privacy Consumer-Rights Request Log; Build a Regulatory RFI / Request Response Tracker; Build a Subpoena / Third-Party Request Response Index.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: FOIA Request Guide

**Type:** Skill  
**Region:** us  
**Skill ID:** `de157ca7-1e77-42c1-a887-fa68d4b60b4d`

Filing and managing federal FOIA requests — agency identification, request drafting, fee waivers, exemptions, appeals, and litigation under 5 U.S.C. § 552

**Full skill instructions — FOIA Request Guide:**

# FOIA Request Guide

## Skill: Filing and Managing FOIA Requests

---

## Skill Overview

**Name:** FOIA Request Guide  
**Region:** United States  
**Category:** FOIA (Freedom of Information Act)  
**Does:** Turns a description of the records sought into a complete FOIA request letter addressed to the right agency, then tracks it through the statutory response, appeal and litigation deadlines  
**Applies to:** Individuals, journalists, researchers, businesses, and attorneys seeking federal agency records

---

## What This Skill Covers

The Freedom of Information Act (5 U.S.C. § 552) gives any person the right to request access to records held by federal executive branch agencies. This skill covers how to identify the right agency, draft an effective request, navigate the response process, handle denials, and appeal or litigate when necessary.

---

## Legal Framework

| Element | Detail |
|---|---|
| Statute | 5 U.S.C. § 552 (FOIA); 5 U.S.C. § 552a (Privacy Act for records about yourself) |
| Scope | Federal executive branch agencies only — does not cover Congress, federal courts, the President's immediate staff, or state/local governments |
| Who can request | Any person — U.S. citizen or not; individual or organization |
| Response deadline | 20 business days (standard); 10 additional business days allowed for "unusual circumstances" |
| Fee categories | Commercial, news media, educational/scientific institution, other (affects fee waivers) |

---

## Step 1: Identify the Correct Agency

- Determine which agency created or is likely to hold the records.
- Many records are held by sub-agencies or field offices — be specific.
- Use FOIA.gov to find agency FOIA contacts and portals.
- If uncertain, file with multiple agencies or ask the agency's FOIA Public Liaison for guidance.

---

## Step 2: Search for Existing Records First

Before filing, check:
- Agency FOIA reading rooms (required by law for frequently requested records)
- FOIA.gov's central repository of released documents
- USASpending.gov, Regulations.gov, and agency websites for proactively disclosed records
- MuckRock.com for previously filed requests on similar topics

---

## Step 3: Draft the Request

### Minimum Required Elements
1. Clear description of the records sought (date range, subject, document type, office)
2. Requester's name and contact information (mailing address or email)
3. Statement of willingness to pay fees up to a specified limit (or fee waiver request)

### Best Practices
- Be specific but not so narrow you miss related records ("all records" of a specific type in a date range is often better than asking for a named document)
- Identify the record by form number, case number, or program name where known
- Request records in electronic format to reduce duplication costs
- State your requester category (news media, educational, etc.) if seeking a fee waiver

### Fee Waiver Language (news media / public interest)
> "I request a waiver of all fees associated with this request. Disclosure of the requested information is in the public interest because it is likely to contribute significantly to public understanding of the operations or activities of the government and is not primarily in the commercial interest of the requester. [Explain specifically how.] I am a representative of the news media / educational institution / [category]."

---

## Step 4: Submit the Request

- **Portal:** Use the agency's online FOIA portal if available (FOIA.gov lists portals by agency)
- **Email:** Most agencies accept requests by email to their FOIA office
- **Mail:** Certified mail to the agency FOIA office; address the envelope "FOIA Request"
- **Fax:** Still accepted by some agencies

Retain proof of submission (confirmation number, certified mail receipt, email timestamp).

---

## Step 5: Track and Follow Up

- Log the request date, tracking number, and statutory deadline (20 business days from receipt)
- At deadline, follow up in writing with the FOIA office — reference your tracking number
- Request an estimated completion date in writing
- Contact the agency's FOIA Public Liaison if follow-up is unproductive
- File with the Office of Government Information Services (OGIS) for mediation if stalled

---

## Step 6: Review the Response

Agencies may:
- **Produce records** — in full or with redactions
- **Deny in full** — citing one or more exemptions
- **Narrow the request** — ask you to clarify before searching
- **Refer to another agency** — if that agency originated the records

### The Nine FOIA Exemptions

| Exemption | Covers |
|---|---|
| 1 | Classified national security information |
| 2 | Internal personnel rules and practices |
| 3 | Records exempt by another statute (e.g., tax return data, grand jury materials) |
| 4 | Trade secrets and confidential commercial/financial information |
| 5 | Deliberative process, attorney-client, attorney work product privileges |
| 6 | Personal privacy (personnel, medical files) — balanced against public interest |
| 7 | Law enforcement records (sub-exemptions 7A–7F cover specific harms) |
| 8 | Financial institution examination records |
| 9 | Geological and geophysical information |

Exemption 5 (deliberative process) and Exemption 7 are the most commonly invoked and most frequently litigated.

---

## Step 7: Appeal an Adverse Determination

If the agency denies records, withholds more than expected, or fails to respond:

1. **Administrative Appeal** — file within the agency's deadline (typically 90 days from denial; check the denial letter). Address to the agency's appellate authority named in the denial.
2. **OGIS Mediation** — Office of Government Information Services offers free mediation; can be pursued alongside or instead of administrative appeal.
3. **Litigation** — file in U.S. District Court after exhausting administrative remedies (or after constructive denial due to agency inaction). Venue options (5 U.S.C. § 552(a)(4)(B)): D.C. District Court, the district where the requester resides or has its principal place of business, or the district where the records are located.

---

## Expedited Processing

Available when requester demonstrates:
- Compelling need involving imminent threat to life or physical safety
- Urgency to inform the public about actual or alleged federal government activity (for requesters primarily engaged in disseminating information, such as the news media)

Submit a written certification of the basis for expedited processing with the request.

---

## Worked Example: Complete Request Letter

A model FOIA request to a federal agency for a named program's records, by a
news-media requester seeking a fee waiver and expedited processing. Fill in the
bracketed fields, then submit it through the agency's portal, email, or mail.

```text
[Date]

FOIA Officer
[Agency name — e.g., Federal Bureau of Investigation]
[FOIA office mailing address from FOIA.gov]

Re: Freedom of Information Act Request

Dear FOIA Officer:

Under the Freedom of Information Act, 5 U.S.C. § 552, I request copies of the
following records:

  All records — including emails, memoranda, reports, contracts, and meeting
  minutes — created between January 1, 2023 and December 31, 2024 concerning
  [specific program / subject / case number]. I request these records in
  electronic format (searchable PDF or native file) where available.

Fee waiver: I request a waiver of all fees. Disclosure is in the public
interest because it is likely to contribute significantly to public
understanding of the operations or activities of the government and is not
primarily in my commercial interest. I am a representative of the news media;
the records will be used to prepare reporting for [publication].

Expedited processing: I request expedited processing under 5 U.S.C.
§ 552(a)(6)(E) because there is an urgency to inform the public about actual or
alleged federal government activity, and I am primarily engaged in
disseminating information. I certify that the foregoing is true and correct to
the best of my knowledge and belief.

If you deny any part of this request, please cite each exemption relied on and
release all reasonably segregable non-exempt portions. If fees apply despite
the waiver request, please notify me before incurring costs above $25.

I can be reached at [email] or [phone]. I look forward to your response within
the 20 business days set by the statute.

Sincerely,
[Name]
[Mailing address]
[Email / phone]
```

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| No acknowledgment received | Request not received or misrouted | Confirm receipt; resubmit with proof if no response within 5 business days |
| Request narrowed by agency | Description too broad | Accept narrowing or clarify scope; ask agency to search the broader scope and redact as needed |
| High fee estimate | Large search / duplication scope | Narrow date range or record types; request fee waiver; ask for a fee estimate before search proceeds |
| Exemption 5 over-applied | Agency redacting opinions and analyses | Appeal citing Foreseeable Harm Standard (FOIA Improvement Act 2016 — agency must show foreseeable harm from disclosure) |
| No response past deadline | Agency backlog | Send written follow-up; contact FOIA Public Liaison; consider OGIS mediation or litigation for constructive denial |

---

## State and Local Records

FOIA covers only federal agencies. For state and local records:
- Each state has its own open records law (e.g., California Public Records Act, New York FOIL, Texas PIA)
- Sunshine laws vary significantly in scope, deadlines, exemptions, and fee structures
- MuckRock and the Reporters Committee for Freedom of the Press maintain state-by-state guides

---

## Resources

- FOIA.gov — central portal, agency contacts, submitted request tracking
- OGIS (Office of Government Information Services): ogis.archives.gov
- DOJ FOIA Guide (comprehensive legal reference): justice.gov/oip/doj-guide-freedom-information-act
- Reporters Committee for Freedom of the Press: rcfp.org/open-government-guide
- MuckRock (request filing and tracking platform): muckrock.com

---

## Compliance and Validation Checklist

- [ ] Identified the correct federal agency and FOIA office
- [ ] Searched reading rooms and FOIA.gov for existing releases
- [ ] Drafted request with clear description, date range, and format preference
- [ ] Included fee category statement and fee waiver request if applicable
- [ ] Submitted with proof of delivery; obtained tracking number
- [ ] Logged statutory response deadline (20 business days from agency receipt)
- [ ] Followed up in writing at deadline if no response
- [ ] Reviewed any production for over-redaction and exemption citations
- [ ] Filed administrative appeal within deadline if response is adverse
- [ ] Considered OGIS mediation for stalled or disputed requests

---

*Last updated: 2026-09-27 — deadlines, appeal periods, fee rules and contact points vary by agency and change over time; confirm them against the agency's own FOIA regulations and denial letter (or with counsel) before relying on this guide.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a US State-Privacy Consumer-Rights Request Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `8ca37221-1b40-43cb-8c4a-89db82ff606c`

Convert consumer privacy requests into a multi-state rights-request log — request type (access/delete/correct/opt-out/appeal), governing statute and deadline, verification, exemptions and response, and a worked example

**Full skill instructions — Build a US State-Privacy Consumer-Rights Request Log:**

# Build a US State-Privacy Consumer-Rights Request Log

## Skill: Convert consumer privacy requests into a multi-state rights-request log

**Region:** United States
**Category:** Data Protection — US state-privacy consumer rights (CCPA/CPRA and peers)
**Does:** Takes incoming consumer privacy requests and produces a structured **consumer-rights request log** for US state privacy laws — request type (access / delete / correct / opt-out / appeal), identity verification, the governing statute and **statutory deadline**, exemptions applied, and the response — used to manage compliant, on-time responses across states.
**Standard:** California CCPA/CPRA · Virginia VCDPA · Colorado CPA · Connecticut CTDPA · Texas TDPSA (and peers) · *Legal Data Intelligence model (Data Protection Compliance)*

> US state privacy laws grant consumers rights (access, deletion, correction, opt-out of sale/sharing/targeted advertising, and — in several states — appeal), each with its **own deadline** (commonly **45 days**, extendable) and verification rules. The AI tracks requests and computes deadlines from the governing statute; it does **not** decide exemptions — those are confirmed by counsel.

---

## When this applies

- A business handling consumer rights requests under one or more US state privacy laws.
- Logging request type, the applicable statute/deadline, verification, exemptions, and response.

---

## Input data required

| Group | Fields |
|---|---|
| Request | requester (or pseudonymous id), state, received date, request type |
| Verification | identity verified (Y/N), method |
| Statute | governing law; statutory response window |
| Handling | systems searched; exemption applied; opt-out propagation |
| Response | outcome, response date, appeal (if any) |

If the consumer's state or request type is unclear, **ask** — the deadline and rights depend on the governing statute.

---

## Conversion procedure

1. **Read the source** — request intake data (CSV/JSON/pasted).
2. **Classify** — request type and governing statute (by the consumer's state).
3. **Compute the deadline** — received date + the statute's window (e.g. 45 days).
4. **Track verification, exemptions, and response.**
5. **Emit the CSV log** and **validate** deadlines and coverage.

---

## Source → log column map

| From the source | → Column |
|---|---|
| Requester / id | `REQUESTER` |
| State | `STATE` |
| Request type | `TYPE` |
| Governing law | `STATUTE` |
| Received date | `RECEIVED` |
| Deadline | `DUE_DATE` |
| Verified | `VERIFIED` |
| Exemption / outcome | `EXEMPTION` / `OUTCOME` |

---

## Calculation rules

- **Due date** = received date + the governing statute's window (commonly **45 days**; extensions recorded separately).
- **Exception — CCPA/CPRA opt-out of sale/sharing:** comply as soon as feasibly possible and **no later than 15 business days** from receipt (11 CCR § 7026(f)), not 45 days. Count Monday–Friday and exclude public holidays; confirm the business-day convention with counsel.
- Substantive fulfilment proceeds only when **identity is verified** (opt-outs generally need no verification).
- Fields containing commas are quoted; one row per request.

---

## Worked example (end-to-end)

### Input — incoming requests

```
1) Consumer in CA, "delete my data", received 2026-02-10, verified — fulfilled, no exemption
2) Consumer in VA, "access", received 2026-02-12, not yet verified
3) Consumer in CA, "opt-out of sale/sharing", received 2026-02-13 — actioned, no verification needed
```

### Output — consumer-rights request log (CSV)

```csv
REQUESTER,STATE,TYPE,STATUTE,RECEIVED,DUE_DATE,VERIFIED,EXEMPTION,OUTCOME
CA-REQ-1001,CA,delete,CCPA/CPRA,2026-02-10,2026-03-27,yes,,Fulfilled
VA-REQ-1002,VA,access,VCDPA,2026-02-12,2026-03-29,no,,Pending verification
CA-REQ-1003,CA,opt-out,CCPA/CPRA,2026-02-13,2026-03-09,n/a,,"Opt-out of sale/sharing actioned, no verification needed"
```

Checks shown: the delete and access due dates are received + 45 days (e.g. `2026-02-10` → `2026-03-27`); the CCPA/CPRA opt-out is due in 15 business days (`2026-02-13` → `2026-03-09`, skipping weekends and the `2026-02-16` public holiday); the access request is `Pending verification` (substantive fulfilment gated on identity); the opt-out needs no verification (`n/a`); the comma-bearing outcome is quoted; every row has the same 9 columns.

---

## Validation checklist

- [ ] **One row per request**; every row matches the header column count
- [ ] Governing **statute** set by the consumer's state; request type captured
- [ ] **Due date** = received + the statutory window (CCPA/CPRA opt-out of sale/sharing: 15 business days); extensions recorded separately
- [ ] Substantive fulfilment gated on **identity verification** (opt-outs excepted)
- [ ] Exemptions/outcomes recorded; comma-bearing fields quoted; valid CSV
- [ ] Exemption calls confirmed with counsel

---

*Last updated: 2026-09-27 — US state privacy laws, their deadlines, verification rules and exemptions differ by state and are expanding; confirm the governing statute, response window and exemptions for each consumer's state with counsel before responding.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Regulatory RFI / Request Response Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `edd9687f-e8b3-4aea-ab20-77ecebb04dd6`

Convert a regulator's information requests into a response tracker — request item, owner, due date, status, responsive documents, objections and production reference, and a worked example

**Full skill instructions — Build a Regulatory RFI / Request Response Tracker:**

# Build a Regulatory RFI / Request Response Tracker

## Skill: Convert a regulator's information requests into a response tracker

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (regulatory request tracking)
**Does:** Takes a regulator's request for information (RFI / CID / document request) and produces a structured **response tracker** — each request item with an owner, due date, status, responsive documents, objections, and a production reference — used to manage a defensible, on-time response.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Implement*) · EDRM (Production)

> Regulatory responses are **item-by-item and deadline-driven**. The tracker is the system of record showing, for every numbered request, who owns it, what was searched, what is being produced or withheld, and on what basis. The AI organises and tracks; it does **not** decide responsiveness or waive objections. Confirm objections and privilege calls with counsel.

---

## When this applies

- Responding to a regulator's RFI, civil investigative demand, or document request.
- The *Implement* phase: managing responses, objections, and rolling productions to deadline.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | regulator, matter id, overall deadline |
| Request items | number, text, type (document/data/narrative) |
| Ownership | responsible owner, reviewer |
| Status | not-started / in-progress / produced / withheld |
| Response | responsive document set / Bates range; objection basis |
| Dates | item due date, produced date |

If a request item lacks an owner or due date, **ask** — every item needs accountability and a deadline.

---

## Conversion procedure

1. **Read the source** — the request list and assignments (CSV/JSON/pasted).
2. **Normalise** — one row per numbered item; dates `YYYY-MM-DD`.
3. **Assign** — owner, reviewer, status per item.
4. **Record the response** — Bates range or objection basis.
5. **Emit the CSV tracker** and **validate** coverage and dates.

---

## Source → tracker column map

| From the source | → Column |
|---|---|
| Request number | `ITEM` |
| Request text | `REQUEST` |
| Type | `TYPE` |
| Owner | `OWNER` |
| Status | `STATUS` |
| Due date | `DUE_DATE` |
| Bates / objection | `PRODUCTION_REF` / `OBJECTION` |

---

## Calculation rules

- **One row per numbered request item**; the header column count is fixed and every row matches it.
- Dates `YYYY-MM-DD`; a `withheld` status requires a non-empty `OBJECTION`.
- Fields containing commas are quoted.

---

## Worked example (end-to-end)

### Input — RFI items

```
Regulator: State AG. Matter SAG-2026-44. Deadline 2026-05-30.
1) All pricing policies 2023-2025 (documents) — owner J.Okafor — produced ACME000001-000540, due 2026-04-30
2) Org charts, sales leadership (documents) — owner L.Sims — in progress, due 2026-05-10
3) Customer complaint logs (data) — owner P.Rao — withheld, due 2026-05-15, objection: overbroad/unduly burdensome
```

### Output — response tracker (CSV)

```csv
ITEM,REQUEST,TYPE,OWNER,STATUS,DUE_DATE,PRODUCTION_REF,OBJECTION
1,"Pricing policies, 2023-2025",documents,J.Okafor,produced,2026-04-30,ACME000001-ACME000540,
2,"Org charts, sales leadership",documents,L.Sims,in-progress,2026-05-10,,
3,Customer complaint logs,data,P.Rao,withheld,2026-05-15,,"Overbroad and unduly burdensome"
```

Checks shown: one row per numbered item; the `produced` item carries a Bates range; the `withheld` item carries an objection; fields with commas (e.g. `"Pricing policies, 2023-2025"`) are quoted; every row has the same 8 columns. Normalisation: `ACME000001-000540` expanded to `ACME000001-ACME000540`; `in progress` → `in-progress`; objection text expanded from `overbroad/unduly burdensome` without adding grounds.

---

## Validation checklist

- [ ] **One row per numbered request item**; every row matches the header column count
- [ ] Owner and due date present for every item
- [ ] Dates `YYYY-MM-DD`; `withheld` rows carry an `OBJECTION`
- [ ] Produced rows carry a Bates/production reference
- [ ] Comma-bearing fields quoted; valid CSV
- [ ] Item due dates roll up to the overall deadline

---

*Last updated: 2026-06-20 — request scope and objection standards are regulator- and matter-specific; confirm objections, privilege calls and deadlines with counsel, and align tracking to the Legal Data Intelligence model (Implement) before responding.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Subpoena / Third-Party Request Response Index

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b3edcb7-1e24-4a8a-9de3-086c1f1ec1df`

Convert a subpoena's document categories into a response index — category, scope/objection, search performed, responsive set, privilege withholds and production reference, and a worked example

**Full skill instructions — Build a Subpoena / Third-Party Request Response Index:**

# Build a Subpoena / Third-Party Request Response Index

## Skill: Convert a subpoena's document categories into a response index

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (subpoena / third-party request)
**Does:** Takes the document categories (riders/schedules) of a **subpoena duces tecum** or third-party document request and produces a structured **response index** — each category with the scope or objection, the search performed, the responsive set, items withheld on privilege, and a production reference.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Implement*) · Fed. R. Civ. P. 45 (subpoenas) · EDRM (Production)

> A third-party subpoena response is built **category by category**: for each requested category the responding party states what it will produce, what it objects to (and why), what it searched, and what it withholds as privileged. The AI organises the index and tracks production; it does **not** decide objections or privilege. Confirm objections and the privilege basis with counsel.

---

## When this applies

- Responding to a Rule 45 subpoena duces tecum or other third-party document request.
- The *Implement* phase: category responses, objections, searches, and production tracking.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | issuing case/agency, requesting party, response due date |
| Categories | each numbered category text |
| Response | will-produce / object / partial; objection basis |
| Search | sources/custodians searched; search terms |
| Output | responsive count / Bates range; privilege-withheld count |

If a category's objection or search scope is unclear, **ask** — do not assert an objection or a search the user has not confirmed.

---

## Conversion procedure

1. **Read the source** — subpoena rider categories and response inputs (CSV/JSON/pasted).
2. **Normalise** — one row per numbered category; dates `YYYY-MM-DD`.
3. **State the response** — produce/object/partial with basis.
4. **Record search & output** — sources searched, responsive set, privilege withholds.
5. **Emit the CSV index** and **validate** category coverage.

---

## Source → index column map

| From the source | → Column |
|---|---|
| Category number | `CATEGORY` |
| Category text | `REQUEST` |
| Response posture (will-produce / object / partial) | `RESPONSE` = `produce` / `object` / `partial` |
| Objection basis | `OBJECTION` |
| Sources searched | `SEARCH` |
| Bates range | `PRODUCTION_REF` |
| Privilege withholds | `WITHHELD_PRIV` |

---

## Calculation rules

- **One row per numbered category**; the header column count is fixed and every row matches it.
- An `object` or `partial` response requires a non-empty `OBJECTION`.
- Dates `YYYY-MM-DD`; fields containing commas are quoted; privilege-withheld counts feed the privilege log.

---

## Worked example (end-to-end)

### Input — subpoena rider

```
Case Beacon v. Atlas. Requesting party: Beacon. Response due 2026-05-20.
1) Communications re: the supply agreement, 2024-2025 — will produce; searched email of 3 custodians; ACME010001-010220; 4 withheld (privilege)
2) Internal financial projections — object: trade secret / not relevant; 0 withheld (privilege)
3) Board minutes referencing Beacon — partial; object to non-referencing portions; searched board minute book; ACME010221-010230; 0 withheld (privilege)
```

### Output — response index (CSV)

```csv
CATEGORY,REQUEST,RESPONSE,OBJECTION,SEARCH,PRODUCTION_REF,WITHHELD_PRIV
1,"Communications re: the supply agreement, 2024-2025",produce,,"Email, 3 custodians",ACME010001-ACME010220,4
2,Internal financial projections,object,"Trade secret; not relevant",,,0
3,Board minutes referencing Beacon,partial,"Object to non-referencing portions","Board minute book",ACME010221-ACME010230,0
```

Checks shown: one row per numbered category; `object`/`partial` rows carry an `OBJECTION`; the producing row records the search, Bates range and 4 privilege withholds (feeding the privilege log); comma-bearing fields are quoted; every row has the same 7 columns.

---

## Validation checklist

- [ ] **One row per numbered category**; every row matches the header column count
- [ ] `object`/`partial` rows carry an `OBJECTION`
- [ ] Search scope and responsive output recorded; produced rows carry a Bates range
- [ ] Privilege-withheld counts captured (feed the privilege log)
- [ ] Comma-bearing fields quoted; valid CSV; dates `YYYY-MM-DD`
- [ ] Category responses reconcile to the production set

---

*Last updated: 2026-06-20 — subpoena response standards and objections are jurisdiction- and matter-specific; confirm objections, privilege basis and search scope with counsel, and align to the Legal Data Intelligence model (Implement) before serving the response.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Information Requests & Disclosure filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
