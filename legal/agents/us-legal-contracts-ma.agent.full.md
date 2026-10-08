# Agent: United States Contracts & M&A Agent

Complex, multi-step Contracts & M&A process for United States: the transactional workflow — contract abstraction and playbook review, obligation tracking, and M&A due-diligence index and disclosure schedules. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Contracts & M&A  
**Skill steps:** 5  
**Agent ID:** `9bfea8d4-f889-5732-96dd-9750daa6256f`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Contracts & M&A cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Contract Abstract (Metadata Summary); Build a Playbook-Based Contract Review Issues List; Build a Contract Obligation & Milestone Register; Build an M&A Due Diligence Index & Red-Flag List; Build M&A Disclosure Schedules.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Contract Abstract (Metadata Summary)

**Type:** Skill  
**Region:** us  
**Skill ID:** `0009b44d-131a-492d-b67b-f1a1151536b3`

Convert a contract into a structured metadata abstract — parties, term/renewal/notice, value, and key clauses (assignment, change of control, indemnity, limitation of liability, IP, governing law) with clause references, and a worked example

**Full skill instructions — Build a Contract Abstract (Metadata Summary):**

# Build a Contract Abstract (Metadata Summary)

## Skill: Convert a contract into a structured metadata abstract

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / Contract Lifecycle (contract abstraction)
**Does:** Takes a contract and produces a structured **abstract** — parties, key dates, term/renewal/notice, value, and the substance of key clauses (assignment, change of control, indemnity, limitation of liability, IP, confidentiality, termination, governing law) — for a contract-lifecycle-management (CLM) repository.
**Standard:** Legal Data Intelligence model (Corporate — contract review) · common CLM metadata models

> A contract **abstract** turns an unstructured agreement into structured, searchable metadata. The AI extracts what the document says and **cites the clause** for each field; if a term is absent or ambiguous, it records `null` or asks rather than inventing it. The abstract is a summary, not legal advice.

---

## When this applies

- Onboarding executed contracts into a CLM/repository; portfolio review; due-diligence support.
- Building searchable metadata for renewals, obligations, and risk reporting.

---

## Input data required

| Group | Fields |
|---|---|
| Identification | title, type, parties and roles, effective date |
| Term | start, end, renewal type, notice period |
| Commercials | value, payment terms, currency |
| Key clauses | assignment, change of control, indemnity, limitation of liability, IP, confidentiality, termination, governing law/venue |
| References | clause/section number for each extracted field |

If a key clause is missing, record it as `null`/`not present` — do not infer a clause that is not in the document.

---

## Conversion procedure

1. **Read the source** — the contract text (PDF text/pasted).
2. **Extract identification and term** — parties, dates, renewal, notice.
3. **Extract commercials** — value, payment terms.
4. **Summarise key clauses** — short factual summary + the clause reference for each.
5. **Emit the abstract** and **validate** that present clauses are cited and absent ones marked.

---

## Source → abstract field map

| From the source | → Field |
|---|---|
| Title / type | `title` / `type` |
| Parties | `parties[]` |
| Effective / term dates | `term{}` |
| Renewal / notice | `term.renewal` / `term.noticePeriodDays` |
| Value / payment | `commercials{}` |
| Each key clause | `clauses{}` (summary + `ref`) |

---

## Calculation rules

- Dates `YYYY-MM-DD`; currency amounts as numbers with a currency code.
- Each present clause carries a **clause/section reference**; absent clauses are `null` / `"not present"`.
- The abstract is a faithful summary; no terms invented.

---

## Worked example (end-to-end)

### Input — contract (extract)

```
MASTER SERVICES AGREEMENT between Atlas Corp ("Customer") and Beacon LLC ("Supplier"),
effective March 1, 2026. Term: 2 years, auto-renews for 1-year terms unless either party gives
60 days' notice (§12.1). Fees $480,000/yr, net 30 (§5). Assignment requires consent except to an
affiliate (§14.2). Change of control: Customer may terminate on a Supplier change of control (§14.3).
Liability capped at 12 months' fees; no consequential damages (§11). Governed by New York law (§18).
```

### Output — contract abstract (JSON)

```json
{
  "title": "Master Services Agreement",
  "type": "MSA",
  "parties": [
    { "name": "Atlas Corp", "role": "Customer" },
    { "name": "Beacon LLC", "role": "Supplier" }
  ],
  "term": {
    "effectiveDate": "2026-03-01",
    "initialTermMonths": 24,
    "renewal": "auto-renew 1-year terms",
    "noticePeriodDays": 60,
    "ref": "§12.1"
  },
  "commercials": { "annualValue": 480000, "currency": "USD", "paymentTerms": "net 30", "ref": "§5" },
  "clauses": {
    "assignment": { "summary": "Consent required except assignment to an affiliate", "ref": "§14.2" },
    "changeOfControl": { "summary": "Customer may terminate on Supplier change of control", "ref": "§14.3" },
    "limitationOfLiability": { "summary": "Cap = 12 months' fees; no consequential damages", "ref": "§11" },
    "indemnity": null,
    "ip": null,
    "confidentiality": null,
    "termination": { "summary": "Non-renewal only: either party may stop auto-renewal on 60 days' notice; no termination for convenience in the extract", "ref": "§12.1" },
    "governingLaw": { "summary": "New York", "ref": "§18" }
  }
}
```

Checks shown: each present clause carries its section reference (`§14.2`, `§11`, `§18`); clauses not present in the extract (indemnity, IP, confidentiality) are `null` rather than invented; dates `YYYY-MM-DD`; value as a number with currency.

---

## Validation checklist

- [ ] Parties, roles and effective date captured
- [ ] Term, renewal type and **notice period** with clause reference
- [ ] Commercials (value, currency, payment terms) captured
- [ ] Each **present** key clause summarised with a **clause reference**; absent clauses `null`/"not present"
- [ ] Dates `YYYY-MM-DD`; output is valid JSON
- [ ] No terms invented; ambiguities flagged

---

*Last updated: 2026-09-27 — clause interpretation is contract- and jurisdiction-specific; an abstract is a summary, not legal advice — confirm key terms against the executed contract and with counsel before relying on the metadata for renewals or risk decisions.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Playbook-Based Contract Review Issues List

**Type:** Skill  
**Region:** us  
**Skill ID:** `7cf1c389-598e-4ab1-8360-7dea7ea286be`

Convert a contract and a review playbook into a clause-by-clause issues list — deviation from standard, risk rating, preferred/fallback position and a redline-ready note per issue, and a worked example

**Full skill instructions — Build a Playbook-Based Contract Review Issues List:**

# Build a Playbook-Based Contract Review Issues List

## Skill: Convert a contract and a playbook into a clause-by-clause issues list

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / Contract Lifecycle (contract review)
**Does:** Takes a contract and a review **playbook** (standard positions and fallbacks) and produces a structured **issues list** — each clause compared to the playbook, the deviation, a **risk rating**, the preferred and fallback positions, and a redline-ready note — to speed and standardise review.
**Standard:** Legal Data Intelligence model (Corporate — contract review) · organisation contract playbook

> Playbook-based review compares a third-party paper against the organisation's standard positions and flags deviations by risk. The AI applies the **provided playbook** and identifies deviations; it does **not** substitute its own legal preferences or approve terms. Risk ratings and fallback acceptability are confirmed by the reviewing lawyer.

---

## When this applies

- First-pass review of an inbound contract against a negotiation playbook.
- Standardising review output and prioritising negotiation by risk.

---

## Input data required

| Group | Fields |
|---|---|
| Contract | the agreement text (by clause) |
| Playbook | per topic: standard position, acceptable fallback, dealbreaker |
| Risk model | risk rating scale (e.g. high/medium/low) |
| Context | deal value, counterparty leverage (optional) |

If the playbook lacks a position for a clause present in the contract, **ask** or mark `no-playbook-position` — do not improvise a standard.

---

## Conversion procedure

1. **Read the source** — contract clauses and the playbook (pasted/JSON).
2. **Match clauses to playbook topics.**
3. **Compare** — does the clause meet the standard, the fallback, or breach a dealbreaker?
4. **Rate risk** and write the **preferred / fallback** position.
5. **Draft a redline-ready note** per issue.
6. **Emit the issues list** and **validate** coverage.

---

## Source → issues-list field map

| From the source | → Field |
|---|---|
| Clause topic | `issues[].topic` |
| Contract language | `issues[].contractPosition` |
| Playbook standard/fallback | `issues[].playbookStandard` / `.fallback` |
| Compliance verdict | `issues[].status` |
| Risk | `issues[].risk` |
| Redline note | `issues[].note` |

---

## Calculation rules

- Each reviewed clause yields a `status` of `meets-standard`, `within-fallback`, `deviation`, `dealbreaker`, or `no-playbook-position` (the playbook has no position for that clause).
- **Risk** is taken from the playbook/risk scale; `dealbreaker` items are always escalated.
- Every `deviation`/`dealbreaker` carries a **redline-ready note** with the preferred position.

---

## Worked example (end-to-end)

### Input — contract vs playbook

```
Playbook: Liability cap standard = 12 months' fees (fallback: 24 months; dealbreaker: uncapped).
          Governing law standard = New York (fallback: Delaware; dealbreaker: non-US).
Contract: Liability uncapped (§11). Governing law: England & Wales (§18). Payment net 60 (no playbook position).
```

### Output — issues list (JSON)

```json
{
  "issues": [
    {
      "topic": "Limitation of liability",
      "contractPosition": "Liability uncapped",
      "playbookStandard": "Cap = 12 months' fees",
      "fallback": "Cap = 24 months' fees",
      "status": "dealbreaker",
      "risk": "high",
      "note": "Reject uncapped liability. Insert cap at 12 months' fees (fallback 24). (§11)"
    },
    {
      "topic": "Governing law",
      "contractPosition": "England & Wales",
      "playbookStandard": "New York",
      "fallback": "Delaware",
      "status": "dealbreaker",
      "risk": "high",
      "note": "Non-US governing law is a dealbreaker. Propose New York (fallback Delaware). (§18)"
    },
    {
      "topic": "Payment terms",
      "contractPosition": "Net 60",
      "playbookStandard": null,
      "fallback": null,
      "status": "no-playbook-position",
      "risk": "low",
      "note": "No playbook position for payment terms; refer net 60 to finance and the reviewing lawyer for a position. (§5)"
    }
  ]
}
```

Checks shown: the uncapped liability and non-US governing law are flagged `dealbreaker` (escalated) with redline-ready notes citing the section and the preferred/fallback positions; the payment-term clause with no playbook position is marked `no-playbook-position` rather than improvised; risk ratings come from the playbook scale.

---

## Validation checklist

- [ ] Every reviewed clause has a **status** (meets/within-fallback/deviation/dealbreaker/no-playbook-position)
- [ ] **Risk rating** from the playbook scale; dealbreakers escalated
- [ ] Preferred and fallback positions stated for deviations
- [ ] **Redline-ready note** with the clause reference per issue
- [ ] No standard improvised where the playbook is silent
- [ ] Output is valid JSON; risk/acceptability confirmed with the reviewing lawyer

---

*Last updated: 2026-09-27 — review output depends on the organisation's playbook and is not legal advice; confirm risk ratings, fallback acceptability and final positions with the reviewing lawyer, and keep the playbook current.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Contract Obligation & Milestone Register

**Type:** Skill  
**Region:** us  
**Skill ID:** `5629158c-8910-443b-abb6-61e2f73db046`

Convert executed contracts into an obligations register — obligation, obligated party, clause reference, trigger/due date, deliverable, penalty/SLA and status, and a worked example

**Full skill instructions — Build a Contract Obligation & Milestone Register:**

# Build a Contract Obligation & Milestone Register

## Skill: Convert executed contracts into an obligations and milestones register

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / Contract Lifecycle (obligation management)
**Does:** Takes executed contracts and produces a structured **obligations register** — each obligation with its owner, trigger/date, deliverable, penalty or SLA, and status — for post-signature contract-lifecycle management and compliance tracking.
**Standard:** Legal Data Intelligence model (Corporate — CLM) · common obligation-management models

> Value leaks after signature when obligations, renewals and SLAs go untracked. The register extracts the **commitments** from the contract and assigns ownership and timing. The AI records obligations the contract states and **cites the clause**; it does not invent obligations or deadlines.

---

## When this applies

- Post-execution CLM: tracking deliverables, renewals, reporting duties, and SLAs.
- Compliance and audit readiness across a contract portfolio.

---

## Input data required

| Group | Fields |
|---|---|
| Contract | contract id, parties |
| Obligation | description, obligated party, clause reference |
| Timing | trigger event or due date; recurrence |
| Output | deliverable; penalty/SLA/remedy |
| Tracking | owner, status |

If an obligation lacks a date or trigger, **ask** or mark `trigger-based` — do not assume a deadline.

---

## Conversion procedure

1. **Read the source** — executed contracts / extracted clauses (CSV/JSON/pasted).
2. **Identify obligations** — affirmative duties, deliverables, renewals, reporting, SLAs.
3. **Assign** — owner, trigger/date, recurrence.
4. **Record remedy** — penalty/SLA where stated.
5. **Emit the CSV register** and **validate** that each obligation cites a clause.

---

## Source → register column map

| From the source | → Column |
|---|---|
| Contract id | `CONTRACT` |
| Obligation | `OBLIGATION` |
| Obligated party | `OWED_BY` |
| Clause | `CLAUSE` |
| Trigger / due date | `DUE` |
| Deliverable | `DELIVERABLE` |
| Penalty / SLA | `REMEDY` |
| Owner / status | `OWNER` / `STATUS` |

---

## Calculation rules

- **One row per obligation**; the header column count is fixed and every row matches it.
- Dates `YYYY-MM-DD`; recurring or trigger-based obligations note the recurrence/trigger.
- Each obligation cites a **clause**; fields with commas are quoted.

---

## Worked example (end-to-end)

### Input — executed contract obligations

```
MSA Atlas (Customer) / Beacon (Supplier) (C-1180):
 - Supplier delivers a monthly service report by the 5th (§7.2); persistent failure is a material breach — owner: Vendor Mgr
 - Customer pays invoices net 30 (§5); late payment bears interest — owner: AP
 - Customer gives written renewal/non-renewal notice 60 days before 2028-02-28 expiry (§12.1); auto-renews if missed — owner: Contract Mgr
 - Supplier meets a 99.5% monthly uptime SLA; 5% credit per 0.5% miss (§9) — owner: Service Mgr
```

### Output — obligation register (CSV)

```csv
CONTRACT,OBLIGATION,OWED_BY,CLAUSE,DUE,DELIVERABLE,REMEDY,OWNER,STATUS
C-1180,"Monthly service report",Beacon,§7.2,"Monthly, by the 5th","Service report","Material breach if persistent",Vendor Mgr,active
C-1180,"Pay invoices net 30",Atlas,§5,"30 days from invoice",Payment,"Late interest",AP,active
C-1180,"Give renewal/non-renewal notice",Atlas,§12.1,2027-12-30,"Written notice","Auto-renews if missed",Contract Mgr,upcoming
C-1180,"Maintain 99.5% uptime",Beacon,§9,"Monthly","Uptime >= 99.5%","5% credit per 0.5% miss",Service Mgr,active
```

Checks shown: one row per obligation; each cites a clause (`§7.2`, `§5`, `§12.1`, `§9`); the renewal-notice due date `2027-12-30` is 60 days before the `2028-02-28` expiry; recurring duties note the recurrence; comma-bearing fields quoted; every row has the same 9 columns.

---

## Validation checklist

- [ ] **One row per obligation**; every row matches the header column count
- [ ] Each obligation cites a **clause** and an obligated party
- [ ] Trigger/due date present (or marked trigger-based/recurring); dates `YYYY-MM-DD`
- [ ] Deliverable and remedy/SLA captured where stated
- [ ] Owner and status assigned; comma-bearing fields quoted; valid CSV
- [ ] No obligation or deadline invented beyond the contract text

---

*Last updated: 2026-06-20 — obligation extraction depends on the executed contract text; confirm obligations, triggers and remedies against the signed agreements and with the contract owner before relying on the register for compliance.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an M&A Due Diligence Index & Red-Flag List

**Type:** Skill  
**Region:** us  
**Skill ID:** `73bcb149-6882-4c4a-9cc1-bb56b5f48e56`

Convert a data room into a due-diligence index and red-flag issues list — documents by workstream (corporate, commercial, IP, employment, data/privacy, litigation), severity, impact and follow-ups, and a worked example

**Full skill instructions — Build an M&A Due Diligence Index & Red-Flag List:**

# Build an M&A Due Diligence Index & Red-Flag List

## Skill: Convert a data room into a due-diligence index and issues list

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / M&A (due diligence)
**Does:** Takes a transaction data room and produces a structured **due-diligence index** (documents organised by workstream) and a **red-flag issues list** — surfacing findings that bear on value, risk, or deal terms — for an M&A buy-side or sell-side review.
**Standard:** Legal Data Intelligence model (Corporate — M&A / due diligence) · common M&A diligence checklists

> Diligence is organised by **workstream** (corporate, commercial, IP, employment, data/privacy, litigation, regulatory, real estate, tax) and produces both an index and an **issues/red-flag** list feeding the disclosure schedules and the SPA. The AI organises documents and flags issues the inputs reveal; it does **not** opine on deal value or legal conclusions — findings are confirmed by counsel.

---

## When this applies

- Buy-side or sell-side M&A diligence, or a vendor due-diligence (VDD) exercise.
- Producing the index, the issues list, and the follow-up request list.

---

## Input data required

| Group | Fields |
|---|---|
| Transaction | target, deal type, scope of review |
| Documents | per item: data-room ref, title, workstream |
| Findings | issue, severity, affected workstream, impact (value/terms/condition) |
| Follow-ups | outstanding requests / missing documents |

If a document's workstream or an issue's severity is unclear, **ask** — do not guess materiality.

---

## Conversion procedure

1. **Read the source** — data-room index and review notes (CSV/JSON/pasted).
2. **Classify** each document by workstream.
3. **Surface issues** — red flags by severity and impact (price, terms, condition to closing).
4. **List follow-ups** — missing or requested documents.
5. **Emit the index (CSV)** and the issues list, and **validate** coverage.

---

## Source → index column map

| From the source | → Column |
|---|---|
| Data-room reference | `DOC_REF` |
| Title | `TITLE` |
| Workstream | `WORKSTREAM` |
| Issue / red flag | `ISSUE` |
| Severity | `SEVERITY` |
| Impact | `IMPACT` |
| Follow-up | `FOLLOW_UP` |

---

## Calculation rules

- **One row per data-room document**; the header column count is fixed and every row matches it.
- Each row carries a **workstream**; rows with an `ISSUE` carry a `SEVERITY` (high/medium/low) and an `IMPACT`.
- Fields containing commas are quoted; missing documents are listed as follow-ups.

---

## Worked example (end-to-end)

### Input — data room

```
Target: Beacon LLC. Buy-side diligence.
 DR-1.2 Cap table (corporate) — clean
 DR-3.4 Top-10 customer contracts (commercial) — DR-3.4a has change-of-control termination → red flag (high; affects deal certainty / value)
 DR-5.1 IP assignment agreements (IP) — 2 founders' assignments missing → red flag (medium; IP ownership) + follow-up
 DR-7.3 Data processing agreements (data/privacy) — no SCCs for US transfer → red flag (medium; compliance risk / condition)
```

### Output — due-diligence index (CSV)

```csv
DOC_REF,TITLE,WORKSTREAM,ISSUE,SEVERITY,IMPACT,FOLLOW_UP
DR-1.2,Cap table,Corporate,,,,
DR-3.4,"Top-10 customer contracts",Commercial,"Change-of-control termination in a top customer contract (DR-3.4a)",high,"Deal certainty / value",
DR-5.1,IP assignment agreements,IP,"Two founders' IP assignments missing",medium,"IP ownership","Request executed founder assignments"
DR-7.3,Data processing agreements,Data/Privacy,"No SCCs for US transfer",medium,"Compliance risk / condition",
```

Checks shown: one row per data-room document, each tagged to a workstream; the change-of-control finding is `high` severity affecting deal certainty; the missing IP assignments generate a follow-up; comma-bearing fields are quoted; every row has the same 7 columns.

---

## Validation checklist

- [ ] **One row per data-room document**; every row matches the header column count
- [ ] Each document tagged to a **workstream**
- [ ] Issue rows carry a **severity** and an **impact** (value/terms/condition)
- [ ] Missing documents captured as **follow-ups**
- [ ] Comma-bearing fields quoted; valid CSV
- [ ] Materiality/findings confirmed with counsel; nothing concluded as legal advice

---

*Last updated: 2026-06-20 — diligence scope, workstreams and materiality are deal-specific; confirm the review scope, severity calls and follow-ups with deal counsel, and align findings to the disclosure schedules and SPA before relying on the index.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build M&A Disclosure Schedules

**Type:** Skill  
**Region:** us  
**Skill ID:** `8d1ac891-462e-48c7-ada0-da7aa5ad9afc`

Convert diligence findings into disclosure schedules keyed to the reps & warranties — schedule per rep, exceptions with supporting-document references, explicit None entries and cross-references, and a worked example

**Full skill instructions — Build M&A Disclosure Schedules:**

# Build M&A Disclosure Schedules

## Skill: Convert diligence findings into disclosure schedules keyed to the reps & warranties

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / M&A (disclosure schedules)
**Does:** Takes the representations & warranties of a purchase agreement and the seller's diligence findings and produces structured **disclosure schedules** — each schedule keyed to a numbered rep, listing the exceptions and supporting documents that qualify that rep.
**Standard:** Legal Data Intelligence model (Corporate — M&A) · common SPA disclosure-schedule practice

> **Disclosure schedules** qualify the seller's representations: each rep that says "except as set forth in Schedule X" is backed by a schedule listing the exceptions. The AI organises exceptions against the rep numbers from the inputs; it does **not** decide what must be disclosed (an omission can breach a rep) — disclosure decisions are confirmed by deal counsel.

---

## When this applies

- Preparing seller disclosure schedules to an SPA/merger agreement.
- Mapping diligence exceptions to the specific reps they qualify.

---

## Input data required

| Group | Fields |
|---|---|
| Agreement | rep & warranty numbers and text (those calling for a schedule) |
| Exceptions | per rep: the exception, supporting document reference |
| Definitions | materiality/threshold definitions referenced by the reps |
| Cross-refs | exceptions disclosed once and cross-referenced |

If a rep calls for a schedule but no exceptions are supplied, **ask** or mark "None" explicitly — a blank schedule and an omitted exception are different things.

---

## Conversion procedure

1. **Read the source** — the reps & warranties and the diligence exception list (pasted/JSON).
2. **Key exceptions to reps** — one schedule per rep that calls for one.
3. **List exceptions** with supporting-document references; cross-reference shared exceptions.
4. **Mark "None"** explicitly where a rep has no exceptions.
5. **Emit the schedules** and **validate** that every schedule-calling rep is addressed.

---

## Source → schedule section map

| From the source | → Schedule |
|---|---|
| Rep number/text | Schedule heading |
| Exception | Schedule item |
| Supporting document | Item reference |
| No exceptions | "None" |

---

## Calculation rules

- **Every rep that calls for a schedule** has a corresponding schedule (with exceptions or an explicit "None").
- Each exception references its **supporting document**; shared exceptions are disclosed once and cross-referenced.
- Schedule numbering matches the agreement's rep numbering.

---

## Worked example (end-to-end)

### Input — reps + exceptions

```
SPA reps calling for schedules:
 §3.7 Material Contracts — exceptions: MSA Atlas Corp / Beacon LLC dated 2026-03-01 (customer may terminate on a change of control) [DR-3.4a]
 §3.9 Litigation — exceptions: none
 §3.12 Intellectual Property — exceptions: IP assignments outstanding for 2 founders (J. Okafor; M. Diaz), executed assignments to be delivered at or before Closing [DR-5.1]
```

### Output — disclosure schedules (Markdown)

```
# Seller Disclosure Schedules

These Schedules are delivered pursuant to the Stock Purchase Agreement and qualify the
representations and warranties in Article III. Disclosure of an item in one Schedule applies
to other Schedules where its relevance is reasonably apparent.

## Schedule 3.7 — Material Contracts
1. Master Services Agreement, Atlas Corp / Beacon LLC, dated 2026-03-01 — contains a
   change-of-control termination right in favour of the customer. (Ref: DR-3.4a)

## Schedule 3.9 — Litigation
None.

## Schedule 3.12 — Intellectual Property
1. IP assignment agreements for two founders (J. Okafor; M. Diaz) remain outstanding as of
   the date hereof; executed assignments to be delivered at or before Closing. (Ref: DR-5.1)
```

Checks shown: every rep that calls for a schedule (§3.7, §3.9, §3.12) has a corresponding schedule; §3.9 is marked **"None"** explicitly rather than omitted; each exception references its supporting document (`DR-3.4a`, `DR-5.1`); schedule numbering matches the rep numbering.

---

## Validation checklist

- [ ] **Every schedule-calling rep** has a corresponding schedule
- [ ] Reps with no exceptions marked **"None"** explicitly (not omitted)
- [ ] Each exception references its **supporting document**
- [ ] Shared exceptions disclosed once and cross-referenced
- [ ] Schedule numbering matches the agreement
- [ ] Disclosure decisions confirmed with deal counsel (omissions can breach a rep)

---

*Last updated: 2026-06-20 — disclosure adequacy is deal-specific and an omitted exception can breach a representation; confirm what must be disclosed, the materiality definitions and the schedule structure with deal counsel before delivering the schedules.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Contracts & M&A filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
