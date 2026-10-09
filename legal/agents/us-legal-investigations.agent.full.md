# Agent: United States Internal Investigations & Regulatory Response Agent

Complex, multi-step Internal Investigations & Regulatory Response process for United States: the investigation workflow — scoping memo, chronology, Upjohn interview memos, and second-request / subpoena response tracking. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Internal Investigations & Regulatory Response  
**Skill steps:** 5  
**Agent ID:** `70302475-7b2a-54a4-b786-11b3e73741f4`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Internal Investigations & Regulatory Response cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an Internal Investigation Plan & Scoping Memo; Build an Investigation Chronology / Timeline; Build a Witness Interview Memo (Upjohn); Build an HSR Second Request Compliance Tracker; Build a Subpoena / Third-Party Request Response Index.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an Internal Investigation Plan & Scoping Memo

**Type:** Skill  
**Region:** us  
**Skill ID:** `84a4b189-82bc-47b2-be15-cb346b793476`

Convert allegation facts into a privileged internal investigation plan and scoping memo — issues, scope, custodians/data sources, interview list, Upjohn/privilege protocol, workstreams and timeline, and a worked example

**Full skill instructions — Build an Internal Investigation Plan & Scoping Memo:**

# Build an Internal Investigation Plan & Scoping Memo

## Skill: Convert allegation facts into an internal investigation plan and scoping memo

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (internal investigation scoping)
**Does:** Takes the facts of an allegation or trigger and produces a structured **investigation plan / scoping memo** — issues, legal theories, custodians and data sources, an interview list, the privilege/Upjohn protocol, workstreams, and a timeline — used to launch a defensible internal investigation.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Initiate*) · EDRM (Identification) · *Upjohn Co. v. United States*, 449 U.S. 383 (privilege over employee interviews)

> An internal investigation must be **scoped and privileged** from the outset. The memo records who is investigating (counsel-directed, for legal advice), the issues, the preservation/collection scope, and how privilege will be maintained. The AI organises the plan from the facts provided; it does **not** reach conclusions on culpability. Confirm reporting lines and privilege posture with counsel before circulating.

---

## When this applies

- A whistleblower report, audit finding, regulator contact, or other trigger requiring an internal investigation.
- The *Initiate* phase: scoping, preservation, team, and privilege posture before fact-gathering begins.

---

## Input data required

| Group | Fields |
|---|---|
| Trigger | source, date received, summary of allegation |
| Issues | the questions to be answered; potential legal/regulatory exposure |
| Scope | business units, time period, geographies in scope |
| Data sources | custodians, systems, repositories to preserve/collect |
| People | interviewees and order; investigation team and roles |
| Privilege | counsel directing the work; Upjohn protocol; work-product posture |
| Logistics | reporting line, milestones, target completion |

If the privilege posture or who directs the work is unclear, **ask** — privilege depends on counsel direction for the purpose of legal advice.

---

## Conversion procedure

1. **Read the source** — trigger facts and context (pasted/notes).
2. **Frame the issues** — the specific questions and the legal/regulatory theories at stake.
3. **Define scope** — units, period, geographies, and the preservation/collection list.
4. **Build the plan** — interview order, document workstreams, the privilege/Upjohn protocol.
5. **Schedule** — milestones and target completion.
6. **Emit the memo** with a privilege legend and **validate** completeness.

---

## Source → memo section map

| From the source | → Memo section |
|---|---|
| Allegation summary | Background / Trigger |
| Questions to answer | Issues |
| Units/period/geos | Scope |
| Custodians/systems | Preservation & Collection |
| Interviewees | Interview Plan (with Upjohn) |
| Team & directing counsel | Team & Privilege |
| Milestones | Timeline |

---

## Calculation rules

- The memo is **privileged & confidential**; every page carries the legend and states that work is at the direction of counsel for legal advice.
- Preservation scope must cover every custodian/system named in the issues; gaps are flagged, not silently omitted.
- Interview order is sequenced (peripheral → central) and each interview notes the Upjohn warning.

---

## Worked example (end-to-end)

### Input — trigger facts

```
Trigger: anonymous hotline report 2026-02-05 alleging a sales director approved
side-letter discounts outside policy in the EMEA unit during FY2025.
Concern: revenue recognition and possible policy/FCPA exposure. Directing: GC's office.
```

### Output — investigation plan & scoping memo (Markdown)

```
PRIVILEGED & CONFIDENTIAL — ATTORNEY-CLIENT / ATTORNEY WORK PRODUCT
Prepared at the direction of the General Counsel for the purpose of legal advice

# Internal Investigation Plan — EMEA Side-Letter Discounts (Project Harbor)

## 1. Background / Trigger
Anonymous hotline report received 2026-02-05 alleging out-of-policy side-letter
discounts approved by the EMEA Sales Director during FY2025.

## 2. Issues
1. Were discounts/side letters granted outside the approval policy?
2. Was revenue recognised consistently with the contractual terms?
3. Any improper payments or third-party intermediaries (FCPA)?

## 3. Scope
- Business unit: EMEA sales. Period: 2025-01-01 to 2025-12-31. Geographies: DE, FR, UK.

## 4. Preservation & Collection
- Custodians: EMEA Sales Director; 2 deal desk analysts; regional controller.
- Systems: email/chat, CRM (opportunities), CLM (contracts/side letters), ERP (revenue).
- Issue legal holds; suspend auto-deletion; collect CRM/CLM exports.

## 5. Interview Plan (Upjohn warnings to be given and documented)
1. Deal desk analysts (process)  2. Regional controller (revenue)  3. Sales Director (subject).

## 6. Team & Privilege
- Directed by GC's office; outside counsel for FCPA; forensic accountants as agents of counsel.
- All work product marked privileged; interview memos counsel-authored.

## 7. Timeline
- Preservation: week 1. Collection/EDA: weeks 2-3. Interviews: weeks 4-5. Report: week 7.
```

The memo carries the privilege legend, states counsel direction, scopes preservation to every system implicated by the issues, sequences interviews peripheral→subject with Upjohn warnings, and sets milestones.

---

## Validation checklist

- [ ] Privilege legend present; work stated to be at the **direction of counsel** for legal advice
- [ ] Issues map to the trigger; legal/regulatory theories identified
- [ ] Scope (units/period/geographies) defined; **preservation covers every system named in the issues**
- [ ] Interview order sequenced; **Upjohn** warning noted for each interview
- [ ] Team, directing counsel and agent-of-counsel experts identified
- [ ] Milestones and target completion set; gaps/assumptions flagged for counsel

---

*Last updated: 2026-06-20 — investigation scoping and privilege posture are matter- and jurisdiction-specific; confirm the privilege framework (Upjohn/work product), preservation obligations and reporting lines with counsel, and align phases to the Legal Data Intelligence model before circulating.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build an Investigation Chronology / Timeline

**Type:** Skill  
**Region:** us  
**Skill ID:** `1a0c3753-1c99-4cd3-93cc-27a90835ca82`

Convert reviewed facts and documents into a sourced investigation chronology — date, event, actors, Bates/source citation, issue tag, hot-doc and conflict flags, and a worked example

**Full skill instructions — Build an Investigation Chronology / Timeline:**

# Build an Investigation Chronology / Timeline

## Skill: Convert reviewed facts and documents into a sourced investigation chronology

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (chronology / timeline)
**Does:** Takes reviewed facts and document references and produces a structured, **sourced chronology** — each entry dated, with the event, actors, a citation to the source/Bates number, an issue tag, and a hot-doc flag — used to build the narrative and drive case strategy.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Investigate*) · EDRM (Review/Analysis)

> A chronology is only useful if every fact is **traceable to a source**. The AI records what the documents/notes say and **cites each entry**; it must not assert facts without a source reference or infer events that the inputs do not support. Conflicting accounts are recorded as separate entries, flagged.

---

## When this applies

- The *Investigate* phase of a dispute or investigation, as documents and interviews are reviewed.
- Building the factual narrative, identifying gaps, and preparing for interviews/depositions.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name or number |
| Event | date (and time if known), description |
| Actors | people/entities involved |
| Source | document id / Bates / interview reference |
| Issue | the issue/element the fact bears on |
| Assessment | hot/key flag; conflict flag; confidence/notes |

If a fact has no source, **ask** or mark it `source: unverified` — never present an unsourced fact as established.

---

## Conversion procedure

1. **Read the source** — reviewed facts, document summaries, interview notes (CSV/JSON/pasted).
2. **Normalise dates** — `YYYY-MM-DD` (with time where known); sort ascending.
3. **Attach a citation** to every entry (Bates/doc id/interview ref).
4. **Tag** each entry by issue and flag hot/key and conflicting items.
5. **Emit the chronology** and **validate** that every entry is sourced and ordered.

---

## Source → chronology field map

| From the source | → Entry field |
|---|---|
| Matter name/number | `matter` (top level, once per chronology) |
| Event date | `date` |
| Description | `event` |
| People involved | `actors[]` |
| Bates/doc/interview | `source` |
| Issue/element | `issueTag` |
| Key/conflict flag | `hot` / `conflict` |

---

## Calculation rules

- Entries **sorted ascending** by date; ties broken by time then source id.
- Every entry has a non-empty `source` (or is explicitly `unverified`).
- Conflicting accounts of the same event are kept as **separate** entries with `conflict: true`.

---

## Worked example (end-to-end)

### Input — reviewed facts

```
Matter: Project Atlas
2025-03-14  email ACME000412: A.Chen to R.Patel proposing an off-policy discount  (issue: approval)  HOT
2025-03-15  CRM note OPP-8891: discount applied to Q1 deal by R.Patel  (issue: revenue)
2025-03-18  interview INT-03: Patel says he "did not approve" the discount  (issue: approval)  CONFLICT
```

### Output — chronology (JSON)

```json
{
  "matter": "Project Atlas",
  "entries": [
    {
      "date": "2025-03-14",
      "event": "A.Chen emails R.Patel proposing an off-policy discount",
      "actors": ["A.Chen", "R.Patel"],
      "source": "ACME000412",
      "issueTag": "approval",
      "hot": true,
      "conflict": false
    },
    {
      "date": "2025-03-15",
      "event": "Discount applied to the Q1 deal",
      "actors": ["R.Patel"],
      "source": "CRM OPP-8891",
      "issueTag": "revenue",
      "hot": false,
      "conflict": false
    },
    {
      "date": "2025-03-18",
      "event": "R.Patel states in interview that he did not approve the discount",
      "actors": ["R.Patel"],
      "source": "INT-03",
      "issueTag": "approval",
      "hot": false,
      "conflict": true
    }
  ]
}
```

Checks shown: entries sorted ascending; every entry carries a `source` (Bates `ACME000412`, `CRM OPP-8891`, interview `INT-03`); the interview denial that contradicts the email/CRM trail is flagged `conflict: true` on the `approval` issue.

---

## Validation checklist

- [ ] **Every entry is sourced** (Bates/doc id/interview ref) or explicitly `unverified`
- [ ] Dates `YYYY-MM-DD`; entries sorted ascending
- [ ] Actors and issue tag present per entry
- [ ] Hot/key facts flagged; **conflicting accounts kept separate** and flagged
- [ ] No event asserted beyond what the inputs support
- [ ] Output is valid JSON

---

*Last updated: 2026-06-20 — a chronology must remain tied to its evidentiary sources; confirm Bates/document references and resolve conflicts with counsel, and align the workflow to the Legal Data Intelligence model (Investigate) before relying on it for strategy.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Witness Interview Memo (Upjohn)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e1274b7-9977-4d8a-ac47-6c12246425ab`

Convert interview notes into a privileged witness interview memo — Upjohn warning record, topics, factual summary, credibility notes, follow-ups and privilege designation, and a worked example

**Full skill instructions — Build a Witness Interview Memo (Upjohn):**

# Build a Witness Interview Memo (Upjohn)

## Skill: Convert interview notes into a privileged witness interview memo

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (interview memo)
**Does:** Takes an investigator's interview notes and produces a structured, privileged **interview memo** — recording the **Upjohn warning**, the topics covered, a factual summary, credibility observations, follow-ups, and the privilege designation — for an internal investigation file.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Investigate*) · *Upjohn Co. v. United States*, 449 U.S. 383 · attorney work-product doctrine

> An interview memo is **attorney work product** and typically privileged. It must record that the **Upjohn ("corporate Miranda") warning** was given — counsel represents the company, not the witness; the privilege belongs to the company and may be waived by it. The AI summarises the notes faithfully and does **not** embellish or draw conclusions about guilt. Confirm the privilege posture with counsel.

---

## When this applies

- Documenting a witness interview during an internal/regulatory investigation.
- The *Investigate* phase: contemporaneous, privileged record of what was said.

---

## Input data required

| Group | Fields |
|---|---|
| Header | witness name/role, date, interviewers, counsel present, location/remote |
| Upjohn | warning given (Y/N), witness acknowledgement |
| Topics | list of topics/areas covered |
| Substance | the factual summary by topic |
| Assessment | credibility/demeanour notes; documents shown |
| Follow-up | open items, documents to obtain, re-interview needs |

If the Upjohn warning status is unknown, **ask** — its presence is material to privilege and admissibility.

---

## Conversion procedure

1. **Read the source** — interview notes (pasted).
2. **Build the header** and record the **Upjohn** warning and acknowledgement.
3. **Summarise by topic** — faithful factual summary; quote sparingly and mark verbatim quotes.
4. **Note assessment** — credibility/demeanour as observations, not conclusions.
5. **List follow-ups** — open items and documents to obtain.
6. **Emit the memo** with a privilege legend.

---

## Source → memo section map

| From the source | → Memo section |
|---|---|
| Witness/date/interviewers | Header |
| Warning given/acknowledged | Upjohn Warning |
| Topics | Topics Covered |
| Notes by topic | Summary |
| Demeanour/documents shown | Assessment / Exhibits |
| Open items | Follow-Up |

---

## Calculation rules

- The memo is **privileged work product**; the legend appears at the top.
- The **Upjohn warning** section is mandatory and states whether it was given and acknowledged.
- Verbatim quotes are marked as quotes; everything else is a paraphrase attributed to the witness.

---

## Worked example (end-to-end)

### Input — interview notes

```
Witness: R. Patel, Deal Desk Analyst. Date 2026-02-26, remote (video). Interviewers: J. Okafor
(counsel), L. Sims (investigator). Upjohn given and acknowledged. Topics: discount approvals, the
Q1 deal, communications with A. Chen.
Notes: Patel says he applied the discount after Chen's email proposing it; believed Chen had approved
it; "I never sign off on pricing myself." Will provide the approval email thread. Calm, cooperative.
Open: reconcile with CRM note OPP-8891; possible re-interview after document review.
```

### Output — interview memo (Markdown)

```
PRIVILEGED & CONFIDENTIAL — ATTORNEY WORK PRODUCT
Prepared at the direction of counsel for the purpose of legal advice

# Interview Memorandum — R. Patel

Witness: R. Patel (Deal Desk Analyst)   Date: 2026-02-26   Location: Remote (video)
Interviewers: J. Okafor (counsel), L. Sims (investigator)

## Upjohn Warning
Counsel advised that counsel represents the Company and not the witness, that the
conversation is privileged and the privilege belongs to and may be waived by the Company.
Witness acknowledged understanding.

## Topics Covered
1. Discount approval process   2. The Q1 deal   3. Communications with A. Chen

## Summary
- Patel applied the discount to the Q1 deal after receiving A. Chen's email proposing it.
- Patel believed the discount had been approved by Chen.
- Patel stated, verbatim: "I never sign off on pricing myself."

## Assessment / Exhibits
- Demeanour calm and cooperative (observation only).
- Witness agreed to provide the approval email thread.

## Follow-Up
- Obtain the approval email thread from the witness.
- Reconcile with CRM note OPP-8891; consider re-interview after document review.
```

The memo carries the privilege legend, records the **Upjohn** warning and acknowledgement, summarises faithfully by topic with the one verbatim quote marked, keeps demeanour as an observation, and lists follow-ups.

---

## Validation checklist

- [ ] Privilege/work-product legend present
- [ ] **Upjohn warning** recorded (given + acknowledged)
- [ ] Header complete (witness, date, interviewers, counsel present)
- [ ] Summary faithful to the notes; verbatim quotes marked; no added conclusions
- [ ] Assessment kept as observation; exhibits/documents noted
- [ ] Follow-up items listed

---

*Last updated: 2026-06-20 — interview-memo privilege and the Upjohn framework are jurisdiction-specific; confirm the privilege posture and warning language with counsel, and align to the Legal Data Intelligence model (Investigate) before filing the memo.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an HSR Second Request Compliance Tracker

**Type:** Skill  
**Region:** us  
**Skill ID:** `e4511fc7-d2a4-4304-8e3f-200cc2f2feee`

Convert an HSR Second Request into a compliance plan/tracker — specifications mapped to custodians/data sources/search terms, privilege workflow, rolling productions, substantial-compliance certification checklist, and a worked example

**Full skill instructions — Build an HSR Second Request Compliance Tracker:**

# Build an HSR Second Request Compliance Tracker

## Skill: Convert an HSR Second Request into a compliance plan and tracker

**Region:** United States
**Category:** Legal — Disputes & Investigations (HSR Second Request)
**Does:** Takes the specifications of a **Second Request** (a request for additional information under the Hart-Scott-Rodino Act in a merger review) and produces a structured **compliance plan/tracker** — specifications mapped to custodians, data sources and search terms, the privilege workflow, rolling productions, and a **substantial-compliance certification** checklist.
**Standard:** Hart-Scott-Rodino Antitrust Improvements Act · FTC/DOJ Second Request model & Model Second Request · *Legal Data Intelligence model (Disputes & Investigations — Investigate/Implement)*

> A **Second Request** is a large, deadline-driven government demand: the merging parties must search broad custodian/data sets, produce documents and data, and **certify substantial compliance** (which starts the clock to closing). The AI organises the compliance project from the specifications and inputs; it does **not** decide responsiveness or privilege. Specifications, custodians and deadlines must come from the user.

---

## When this applies

- A merger under HSR review where the agency has issued a Second Request.
- Project-managing the response: specification tracking, search/negotiation, productions, and certification.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | transaction, agency (FTC/DOJ), issue date, statutory deadline |
| Specifications | each numbered spec: text, type (documents/data/interrogatory) |
| Custodians | custodian list; agreed limits/negotiated modifications |
| Data sources | systems/repositories per spec |
| Search | agreed search terms / TAR approach |
| Privilege | privilege review workflow and log approach |
| Productions | volume schedule; rolling production plan |

If a spec, custodian set, or deadline is missing, **ask** — do not assume the scope of a government specification.

---

## Conversion procedure

1. **Read the source** — the Second Request specifications and project inputs (CSV/JSON/pasted).
2. **Map each specification** to custodians, data sources, and a responsiveness/search approach.
3. **Plan privilege** — the review workflow and log.
4. **Schedule productions** — rolling volumes toward substantial compliance.
5. **Build the certification checklist** — what must be true before certifying substantial compliance.
6. **Emit the tracker** and **validate** that every spec is covered.

---

## Source → tracker field map

| From the source | → Field |
|---|---|
| Transaction, agency, issue date, substantial-compliance target | `matter.transaction`, `.agency`, `.issued`, `.substantialComplianceTarget` |
| Spec number/text | `specifications[].id` / `.text` |
| Spec type | `.type` |
| Custodians per spec | `.custodians[]` |
| Data sources per spec | `.sources[]` |
| Search terms / TAR | `.searchApproach` |
| Status | `.status` |
| Privilege workflow; whether the log is served | `privilege.workflow`, `privilege.logServed` |
| Production volumes, dates, status | `productions[].volume` / `.date` / `.status` |
| Certification items | `certificationChecklist[]` |

---

## Calculation rules

- **Every numbered specification** appears in the tracker with a coverage plan; unmapped specs are flagged.
- The **substantial-compliance certification** is gated on all specifications being addressed, productions complete, the privilege log served, and custodian certifications obtained.
- Deadlines are tracked against the statutory clock; rolling production dates roll up to the certification target.

---

## Worked example (end-to-end)

### Input — Second Request specs

```
Transaction: Atlas/Beacon. Agency: FTC. Issued 2026-02-02. Target substantial compliance: 2026-06-01.
Spec 4 (documents): pricing & discount strategy docs, custodians A.Chen/R.Patel/M.Diaz, source email+CLM, terms {discount, side letter, pricing}, TAR for ranking; status in progress
Spec 11 (data): transaction-level sales data 2023-2025, source ERP, structured extract by date range; status not started
Privilege: two-pass review + privilege log (not yet served)
Rolling productions planned: rolling-1 on 2026-04-15, rolling-2 on 2026-05-15
```

### Output — compliance tracker (JSON)

```json
{
  "matter": { "transaction": "Atlas/Beacon", "agency": "FTC", "issued": "2026-02-02", "substantialComplianceTarget": "2026-06-01" },
  "specifications": [
    {
      "id": "4",
      "type": "documents",
      "text": "Pricing and discount strategy documents",
      "custodians": ["A.Chen", "R.Patel", "M.Diaz"],
      "sources": ["email", "CLM"],
      "searchApproach": "terms: discount, side letter, pricing; TAR for ranking",
      "status": "in-progress"
    },
    {
      "id": "11",
      "type": "data",
      "text": "Transaction-level sales data 2023-2025",
      "custodians": [],
      "sources": ["ERP"],
      "searchApproach": "structured extract by date range",
      "status": "not-started"
    }
  ],
  "privilege": { "workflow": "two-pass review + privilege log", "logServed": false },
  "productions": [
    { "volume": "rolling-1", "date": "2026-04-15", "status": "planned" },
    { "volume": "rolling-2", "date": "2026-05-15", "status": "planned" }
  ],
  "certificationChecklist": [
    { "item": "All specifications addressed", "done": false },
    { "item": "All productions complete", "done": false },
    { "item": "Privilege log served", "done": false },
    { "item": "Custodian certifications obtained", "done": false }
  ]
}
```

Checks shown: each numbered specification (4, 11) is mapped to custodians/sources/search; the certification checklist gates substantial compliance on all specs addressed, productions complete, the privilege log served and custodian certifications obtained; rolling productions schedule toward the 2026-06-01 target.

---

## Validation checklist

- [ ] **Every numbered specification** present with a coverage plan; unmapped specs flagged
- [ ] Custodians, data sources and search approach mapped per spec
- [ ] Privilege workflow and log plan defined
- [ ] Rolling productions scheduled toward the **substantial-compliance** target
- [ ] Certification checklist gates compliance on specs/productions/log/custodian certs
- [ ] Output is valid JSON; deadlines tracked against the statutory clock

---

*Last updated: 2026-06-20 — Second Request scope, model specifications and certification standards are agency- and matter-specific; confirm the specifications, negotiated modifications and deadlines with antitrust counsel, and align the project to the Legal Data Intelligence model before certifying.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Subpoena / Third-Party Request Response Index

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

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Internal Investigations & Regulatory Response filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
