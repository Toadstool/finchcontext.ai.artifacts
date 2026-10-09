# Agent: United States Litigation Support & Case Summaries Agent

Complex, multi-step Litigation Support & Case Summaries process for United States: the live-matter record workflow — page:line deposition summaries, structured court-filing and opinion summaries with counsel-confirmed deadline registers, and the master chronology they feed. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Litigation Support & Case Summaries  
**Skill steps:** 3  
**Agent ID:** `6f61e583-9810-5ae3-a226-940d9f832fdc`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Litigation Support & Case Summaries cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Summarize a Deposition Transcript (Page:Line-Cited); Summarize a Court Filing or Opinion (US); Build an Investigation Chronology / Timeline.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Summarize a Deposition Transcript (Page:Line-Cited)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f2a291af-9cd9-4d81-94f6-1c3c5f41f537`

Convert a US deposition transcript into the standard litigation-support summary — topical entries with page:line cites, a candidate-admissions and contradictions index, exhibit index, and objection log

**Full skill instructions — Summarize a Deposition Transcript (Page:Line-Cited):**

# Summarize a Deposition Transcript (Page:Line-Cited)

## Skill: Convert a deposition transcript into a topical, page:line-cited summary with admissions and exhibit indexes

**Region:** United States
**Category:** Legal — Disputes / Litigation Support (deposition summarisation)
**Does:** Takes a US deposition transcript (court-reporter format) and produces the standard litigation-support **deposition summary** — header data, a topical summary where every entry carries its `page:line` range, an admissions/key-testimony index, an exhibit index, and a log of objections and instructions not to answer — so the trial team can find any testimony in seconds without rereading the transcript.
**Standard:** litigation-support page:line summary conventions · works from the certified transcript text

> The summary reports **what the witness said, where** — it never characterises credibility, supplies facts the witness didn't state, or resolves contradictions (contradictory testimony is indexed at both locations and cross-referenced). Quotes are verbatim; paraphrase is marked as such. Whether testimony is an "admission" in the legal sense is counsel's call — the index flags *candidates* against the issues list counsel supplies.

---

## When this applies

- After each deposition in discovery: same-day or next-day summaries for the trial team.
- Preparing cross-examination, motion practice (citing testimony by page:line), or witness-prep contrast charts.
- Building a testimony database across many depositions in the same matter.

---

## Input data required

| Group | Fields |
|---|---|
| Transcript | the full text with page and line numbers (ASCII/condensed transcript, or PDF text keeping page:line markers) |
| Case data | caption, case number, court — from the transcript cover if present |
| Issues list | counsel's topics/issues to index against (recommended); else summarise by the examination's own topic flow |
| Format | summary style: `page-line` (chronological) or `topical` (default: topical with chronological refs) |

If the text has lost its line numbers, **stop and ask** for a format that preserves them — a deposition summary without `page:line` cites is unusable in motion practice.

---

## Conversion procedure

1. **Read the transcript** — capture cover data: deponent, date, case caption/number/court, appearances (examining and defending counsel), court reporter, and whether the deposition was videotaped.
2. **Map the examination** — segment by examiner (direct/cross/redirect) and by topic; note the page:line span of each segment.
3. **Summarise topically** — for each topic: 1–3 sentence summary entries, each ending with its `p:l–p:l` range. Verbatim quotes (in quotation marks) for testimony likely to be cited; paraphrase otherwise.
4. **Index key testimony** — against the issues list: candidate admissions, damaging/helpful testimony, "I don't know / can't recall" patterns, and internal contradictions (both locations, cross-referenced).
5. **Index exhibits** — every exhibit marked or discussed: number, description as stated on the record, and the page:line where marked and where discussed.
6. **Log objections** — objections with stated grounds, instructions not to answer (with the instructing attorney and asserted basis, e.g. privilege), and questions certified for ruling. **Emit** the summary and **validate**.

---

## Source → summary field map

| From the transcript | → Output element |
|---|---|
| Cover page / appearances page | header block |
| Examination segments | `Examination map` (examiner, topic, span) |
| Testimony per topic | `Topical summary` entries + `p:l` ranges |
| Testimony matching the issues list | `Key testimony index` (issue, quote/paraphrase, `p:l`) |
| "Marked as Exhibit N" passages | `Exhibit index` |
| "Objection…", "I instruct the witness…" | `Objection log` |
| Contradictory statements | cross-referenced pair in the key-testimony index |

---

## Worked example (end-to-end)

### Input — transcript excerpt (condensed format)

```
DEPOSITION OF ROBERT OSTROWSKI — Vol. I
Harbor Peak Outfitters, Inc. v. Novex Supply Co., No. 2:26-cv-04412 (E.D. Pa.)
June 18, 2026 — 9:04 a.m. — videotaped
APPEARANCES: For Plaintiff: D. Chen (examining). For Defendant: M. Reyes.

  45:12  Q. When did Novex first learn the couplings failed testing?
  45:14  A. We got the lab report on March 3rd, 2025.
  45:16  Q. And shipments to Harbor Peak continued after that date?
  45:18  A. Yes. Through April.
  46:02  Q. I'm handing you what's been marked Exhibit 7. Is that the
  46:04     lab report you mentioned?
  46:06  A. That's the one.
  71:10  Q. Who decided to continue shipping?
  71:11  MR. REYES: Objection, calls for speculation. You can answer.
  71:14  A. I don't recall who made that call.
  88:20  Q. Earlier you said the March 3rd report reached you directly.
  88:22     Didn't your team hold it for two weeks?
  88:24  A. It may have sat with QA before I saw it, yes.
```

### After extraction + normalization (intermediate)

```json
{
  "header": { "deponent": "Robert Ostrowski", "volume": "I", "date": "2026-06-18",
              "caption": "Harbor Peak Outfitters, Inc. v. Novex Supply Co.",
              "caseNo": "2:26-cv-04412", "court": "E.D. Pa.", "video": true,
              "examining": "D. Chen (Plaintiff)", "defending": "M. Reyes (Defendant)" },
  "examinationMap": [
    { "examiner": "D. Chen (Plaintiff)", "topic": "Notice of coupling defect", "span": "45:12-46:06; 88:20-88:24" },
    { "examiner": "D. Chen (Plaintiff)", "topic": "Shipping decision", "span": "71:10-71:14" }
  ],
  "keyTestimony": [
    { "issue": "notice of defect", "type": "candidate-admission",
      "entry": "Novex received the failing lab report on 2025-03-03: \"We got the lab report on March 3rd, 2025.\" Cross-ref 88:20-88:24.", "ref": "45:12-45:14" },
    { "issue": "post-notice shipments", "type": "candidate-admission",
      "entry": "Shipments continued through April after the report: \"Yes. Through April.\"", "ref": "45:16-45:18" },
    { "issue": "notice of defect", "type": "contradiction",
      "entry": "At 45:14 report received 3/3; at 88:24 states it \"may have sat with QA\" first — cross-ref 45:12-45:14 ↔ 88:20-88:24.", "ref": "88:20-88:24" }
  ],
  "exhibits": [ { "no": 7, "description": "lab report (per witness: the March 3, 2025 report)", "marked": "46:02", "discussed": "46:02-46:06" } ],
  "objections": [ { "ground": "calls for speculation", "by": "Reyes", "answerGiven": true, "ref": "71:11" } ]
}
```

### Output — deposition summary (markdown)

```markdown
# Deposition Summary — Robert Ostrowski, Vol. I · 2026-06-18 (videotaped)
*Harbor Peak Outfitters, Inc. v. Novex Supply Co.*, No. 2:26-cv-04412 (E.D. Pa.)
Examining: D. Chen (Pl.) · Defending: M. Reyes (Def.)

## Examination map
D. Chen (Pl.): Notice of coupling defect 45:12–46:06, 88:20–24 · Shipping decision 71:10–14

## Topical summary
**Notice of coupling defect.** Witness testified Novex received the failing
lab report on March 3, 2025 (45:12–14) and that shipments to Harbor Peak
continued "through April" (45:16–18). Identified Exhibit 7 as that report
(46:02–06). Later stated the report "may have sat with QA" before reaching
him (88:20–24).
**Shipping decision.** Could not recall who decided to continue shipping
(71:10–14; objection: speculation, answer given).

## Key-testimony index
| Issue | Type | Testimony | p:l |
|---|---|---|---|
| Notice of defect | candidate admission | report received 2025-03-03 (cross-ref 88:20–24) | 45:12–14 |
| Post-notice shipments | candidate admission | continued "through April" | 45:16–18 |
| Notice of defect | contradiction ↔ 45:12–14 | report "may have sat with QA" first | 88:20–24 |

## Exhibits: Ex. 7 — lab report; marked 46:02, discussed 46:02–06.
## Objections: speculation (Reyes) 71:11 — answer given. No instructions not to answer in the excerpt.
```

Normalisations shown: `March 3rd, 2025` → `2025-03-03` in structured data, verbatim inside quotes; every entry ends in a `page:line` range; the contradiction is indexed at **both** locations (cross-referenced each way) and not resolved, while admissions are labelled `candidate`.

---

## Document structure

```
deposition summary
├── Header        deponent, volume, date, caption, case no, court,
│                 video flag, appearances                     — mandatory
├── Examination map  examiner → topic → p:l span              — mandatory
├── Topical summary  entries, each with p:l range             — mandatory
├── Key-testimony index  issue / type / quote-paraphrase / p:l — mandatory
├── Exhibit index    no / description / marked / discussed     — mandatory (may be empty)
└── Objection log    ground / by / answer given? / p:l         — mandatory (may be empty)
```

---

## Code tables

### Key-testimony type

| Code | Meaning |
|---|---|
| `candidate-admission` | statement against the deponent's side's interest on a listed issue — counsel confirms |
| `helpful` | supports the requesting side's position on a listed issue |
| `no-recollection` | "don't know / can't recall" on a material topic |
| `contradiction` | conflicts with other testimony — always cross-referenced both ways |
| `foundation` | authenticates or dates a document/exhibit |

### Citation format

| Form | Meaning |
|---|---|
| `45:12` | page 45, line 12 |
| `45:12-45:18` (rendered 45:12–18) | range; always page:line to page:line |

---

## Summarisation rules

- **Every entry carries a `page:line` range** — no uncited summary sentence anywhere in the output.
- **Quotes verbatim, marked as quotes**; everything else is paraphrase and must stay neutral — no credibility language ("admitted evasively" is prohibited; "testified" / "stated" only).
- **Contradictions are indexed, not resolved** — both passages cited, cross-referenced, labelled.
- **Nothing beyond the transcript** — exhibit descriptions come from the record; issues come from counsel's list; missing volumes are flagged, not filled.
- Dates in structured fields `YYYY-MM-DD`; deponent and party names verbatim from the caption.

---

## Validation checklist

- [ ] Transcript retained page:line integrity (stopped and asked otherwise); header block complete from the cover/appearances pages
- [ ] Every topical entry, index row, exhibit row and objection row carries page:line cites; quotes verbatim and quoted
- [ ] Key testimony indexed against counsel's issues list; admission entries labelled `candidate`; contradictions cross-referenced at both locations
- [ ] All exhibits marked on the record appear in the exhibit index; all instructions not to answer logged with asserted basis
- [ ] No credibility characterisations, no facts beyond the transcript, no legal conclusions
- [ ] Volume coverage stated (e.g. Vol. I only); gaps flagged

*Last updated: 2026-07-05 — confirm the transcript is the certified/final version (not a rough draft) before the summary is used in motion practice.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Summarize a Court Filing or Opinion (US)

**Type:** Skill  
**Region:** us  
**Skill ID:** `c42b92bd-05d7-43c2-9c58-70d4747e2cae`

Convert a US court filing or opinion into a structured summary — caption, posture, claims/holdings with pinpoint cites, relief, and a deadline register computed only from counsel-confirmed rule inputs

**Full skill instructions — Summarize a Court Filing or Opinion (US):**

# Summarize a Court Filing or Opinion (US)

## Skill: Convert a US court filing or opinion into a structured case-file summary with triggered deadlines

**Region:** United States
**Category:** Legal — Disputes / Litigation Support (filing & opinion summarisation)
**Does:** Takes a US court document — complaint, motion, brief, order, or opinion — and produces a structured **filing summary**: caption data, procedural posture, the claims/arguments or holdings item by item with pinpoint cites, the relief sought or granted, and a **deadline register** for the response windows the filing triggers, computed only from rule inputs counsel confirms — so the matter team gets the substance and the clock in one page.
**Standard:** house schema `filing-summary v1` · US federal/state caption and citation conventions

> The summary reports what the document says, with pinpoint cites. **Deadlines are computed, never remembered**: the AI must ask counsel to confirm the applicable rule and period (FRCP/FRAP/local rules/state rules and any standing order) before computing any date, and must show the trigger + period + counting-method arithmetic for each. Characterising a holding's breadth, or whether an argument is winning, is counsel's work — the summary stays descriptive.

---

## When this applies

- New filing lands on the docket: the team needs substance + response clock the same day.
- Summarising an opinion for the client update or for a bank of rulings on an issue.
- Building the chronology entry (pairs with the investigation-chronology skill) and the matter-status report.

---

## Input data required

| Group | Fields |
|---|---|
| Document | full text of the filing/opinion (PDF text/pasted), including caption page and signature/date blocks |
| Docket context (optional) | case docket number confirmation, ECF stamp date if service/filing date differs from the document date |
| Deadline rules | for each response window to compute: the rule cite, the period, the counting method and any service-method additions — **confirmed by counsel**, not recalled |

If the user wants deadlines but supplies no rule inputs, list the response obligations as `deadline: rule input needed` — never compute from memory.

---

## Conversion procedure

1. **Read the caption block** — court, caption (parties and roles), case number, judge if shown, document title, filing/entry date (prefer the ECF stamp over the signature date and note both if they differ).
2. **Classify the document** — type (see code table) and posture: what stage the case is at and what this document does procedurally (initiates, responds, decides).
3. **Extract the substance, item by item** —
   - *Pleadings*: each count/claim — legal theory, against which defendant(s), core factual basis, pinpoint (¶¶).
   - *Motions/briefs*: each ground/argument with its pinpoint (pages/sections).
   - *Orders/opinions*: each ruling/holding — issue, disposition (granted/denied/in part), the court's stated reason in one sentence, pinpoint (slip op. pages).
4. **Extract the relief** — demanded (pleadings/motions) or granted/denied (orders), including amounts, injunctions, and conditions, verbatim where operative.
5. **Build the deadline register** — for each response obligation the document triggers: the trigger event and date, the counsel-confirmed rule and period, the counting arithmetic, and the resulting date — flagged `compute-pending` where rule input is missing.
6. **Emit the output** — header, posture, substance table, relief, deadline register, open questions; **validate** against the checklist.

---

## Source → summary field map

| From the document | → Field |
|---|---|
| Caption page | `caption{ court, parties[], caseNo, judge, docTitle, filed, ecf }` |
| Document character | `classification{ type, posture }` |
| Counts / arguments / holdings | `items[]` → `{ n, kind, statement, disposition?, ref }` |
| Prayer / conclusion / order text | `relief[]` → `{ sought/granted, description, amount?, ref }` |
| Response obligations + confirmed rules | `deadlines[]` → `{ obligation, trigger, rule, period, arithmetic, due, status }` |
| Ambiguities, missing pages | `openQuestions[]` |

---

## Worked example (end-to-end)

### Input — order on a motion to dismiss (excerpts) + counsel's rule input

```
UNITED STATES DISTRICT COURT, EASTERN DISTRICT OF PENNSYLVANIA
HARBOR PEAK OUTFITTERS, INC., Plaintiff, v. NOVEX SUPPLY CO., Defendant.
No. 2:26-cv-04412-JMR. MEMORANDUM AND ORDER on Defendant's Rule 12(b)(6) motion
to dismiss — filed July 1, 2026 (ECF 34).

p.6  Count I (breach of contract): motion DENIED. The complaint plausibly
     alleges breach of §4.2's testing warranty.
p.9  Count II (fraud): motion GRANTED; Count II is DISMISSED WITHOUT
     PREJUDICE for failure to plead with particularity under Rule 9(b).
     Plaintiff may amend within 21 days of this Order.
p.10 Defendant shall answer Count I within 14 days of this Order. SO ORDERED.

Counsel-confirmed rule inputs: both periods run from the order date
2026-07-01; count calendar days per FRCP 6(a); if the last day is a
weekend/holiday, roll to the next business day. No service-method additions
(ECF service).
```

### After extraction + normalization (intermediate)

```json
{
  "caption": { "court": "E.D. Pa.", "caseNo": "2:26-cv-04412-JMR",
               "parties": [ { "name": "Harbor Peak Outfitters, Inc.", "role": "Plaintiff" },
                            { "name": "Novex Supply Co.", "role": "Defendant" } ],
               "docTitle": "Memorandum and Order (mot. to dismiss)", "filed": "2026-07-01", "ecf": 34 },
  "classification": { "type": "order-opinion", "posture": "Rule 12(b)(6) motion decided; case proceeds on Count I" },
  "items": [
    { "n": 1, "kind": "holding", "statement": "Count I (breach of contract) — dismissal DENIED; §4.2 testing-warranty breach plausibly alleged.", "disposition": "denied", "ref": "slip op. p.6" },
    { "n": 2, "kind": "holding", "statement": "Count II (fraud) — DISMISSED WITHOUT PREJUDICE under Rule 9(b) particularity; leave to amend 21 days.", "disposition": "granted", "ref": "slip op. p.9" }
  ],
  "deadlines": [
    { "obligation": "Plaintiff: amended complaint (Count II)", "trigger": "order 2026-07-01",
      "rule": "per order, p.9 (confirmed)", "period": "21 days",
      "arithmetic": "2026-07-01 + 21d = 2026-07-22 (Wed, no roll)", "due": "2026-07-22", "status": "computed" },
    { "obligation": "Defendant: answer Count I", "trigger": "order 2026-07-01",
      "rule": "per order, p.10 (confirmed)", "period": "14 days",
      "arithmetic": "2026-07-01 + 14d = 2026-07-15 (Wed, no roll)", "due": "2026-07-15", "status": "computed" }
  ]
}
```

### Output — filing summary (markdown)

```markdown
# Filing Summary — Memorandum & Order (ECF 34) · filed 2026-07-01
*Harbor Peak Outfitters, Inc. v. Novex Supply Co.*, No. 2:26-cv-04412-JMR (E.D. Pa.)
**Type:** order/opinion · **Posture:** 12(b)(6) decided — case proceeds on Count I.

## Holdings
| # | Holding | Disposition | Ref |
|---|---|---|---|
| 1 | Count I (contract): plausibly alleges breach of §4.2 testing warranty | dismissal **denied** | p.6 |
| 2 | Count II (fraud): fails Rule 9(b) particularity; leave to amend | **dismissed w/o prejudice** | p.9 |

## Deadline register (rule inputs confirmed by counsel)
| Obligation | Trigger | Period | Arithmetic | Due |
|---|---|---|---|---|
| Def. answer to Count I | order 2026-07-01 | 14 d (order p.10) | 07-01 + 14d, no roll | **2026-07-15** |
| Pl. amended Count II | order 2026-07-01 | 21 d (order p.9) | 07-01 + 21d, no roll | **2026-07-22** |
```

Normalisations shown: `July 1, 2026` → `2026-07-01`; each deadline shows trigger + period + arithmetic + roll check; dispositions verbatim-equivalent with pinpoints; no assessment of the ruling's strength anywhere.

---

## Document structure

```
filing-summary v1
├── caption        court, parties+roles, caseNo, judge, docTitle,
│                  filed date (+ ECF no.)                      — mandatory
├── classification { type, posture }                           — mandatory
├── items[]        { n, kind, statement, disposition?, ref }   — mandatory
├── relief[]       { sought|granted, description, amount?, ref } — mandatory (may be empty)
├── deadlines[]    { obligation, trigger, rule, period,
│                    arithmetic, due, status }                 — mandatory (may be empty)
└── openQuestions[]                                            — mandatory (may be empty)
```

---

## Code tables

### Document type (`classification.type`)

| Code | Covers |
|---|---|
| `pleading` | complaint, answer, counterclaim, amended pleadings |
| `motion` | motions and supporting briefs |
| `opposition-reply` | response and reply briefs |
| `order-opinion` | orders, memoranda, opinions, judgments |
| `discovery-paper` | discovery motions, protective orders |
| `notice-stipulation` | notices, stipulations, joint submissions |

### Item kind / deadline status

| Code | Meaning |
|---|---|
| `claim` / `argument` / `holding` | per document type |
| `computed` | rule input confirmed; arithmetic shown |
| `compute-pending` | response obligation identified; rule input not yet supplied |

---

## Calculation rules

- **No remembered deadlines.** Every computed date rests on a counsel-confirmed rule cite + period + counting method (+ service additions); the arithmetic and weekend/holiday roll check are always shown. Missing input ⇒ `compute-pending`, never a guess.
- **ECF stamp beats signature date** for the trigger; where they differ, record both and flag.
- **Dispositions verbatim-equivalent** — "without prejudice", "in part", conditions on leave to amend are operative words and must survive intact.
- Amounts as numbers + `USD`; dates `YYYY-MM-DD`; party roles from the caption, short names allowed after first use.

---

## Validation checklist

- [ ] Caption block complete (court, parties/roles, case number, title, filed date/ECF); date conflicts flagged
- [ ] Document type and posture classified; every count/argument/holding itemised with a pinpoint cite and, for rulings, its exact disposition
- [ ] Relief captured with operative wording (amounts, conditions, with/without prejudice)
- [ ] Every deadline shows trigger, confirmed rule input, period, counting arithmetic and roll check — or is marked `compute-pending`; none computed from memory
- [ ] No strength/credibility assessment of claims, arguments or holdings anywhere
- [ ] Unreadable pages, missing exhibits, or docket mismatches logged as open questions

*Last updated: 2026-07-05 — local rules and standing orders vary; the deadline register is a draft for counsel's docketing system, not a substitute for it.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an Investigation Chronology / Timeline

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

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Litigation Support & Case Summaries filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
