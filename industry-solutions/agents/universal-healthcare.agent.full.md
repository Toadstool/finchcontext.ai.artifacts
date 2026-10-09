# Agent: Universal Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for Universal: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 12 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Healthcare Data Exchange  
**Skill steps:** 12  
**Agent ID:** `e40675c1-fd1e-5c93-83b1-a303cd23b26b`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Board Briefing Pack Pre-Read; Build a Contextual Document Review (Audience & Purpose Fit); Build Corpus Document Digests (Batch Map Summaries); Build a Corpus Inventory & Map-Reduce Summarization Plan; Answer Questions Across a Document Corpus (Grounded Q&A Brief); Build a Corpus Rollup Synthesis (Hierarchical Reduce); Build a Document Delta Summary (Two Versions); Build a Structured Document Summary (Layered, Cited); Build an Executive Summary (BLUF One-Pager); Build a Decisions & Actions Register from Meeting Minutes; Build a Plain-Language Rewrite Plan; Build a Regulatory-Change Impact Brief.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Board Briefing Pack Pre-Read

**Type:** Skill  
**Region:** universal  
**Skill ID:** `084a5ecc-402d-44e8-b8a9-852aad5707c0`

Convert an agenda and its source documents into a board pre-read — one agenda-keyed brief per item marked decision, information or noting, each with a BLUF summary, the ask, and source anchors

**Full skill instructions — Build a Board Briefing Pack Pre-Read:**

# Build a Board Briefing Pack Pre-Read

## Skill: Convert an agenda and its source documents into an agenda-keyed board pre-read

**Region:** Global (jurisdiction-neutral)
**Category:** Document Intelligence (governance briefing)
**Does:** Takes a meeting agenda plus the source document(s) behind each item and produces a **board pre-read pack** — a cover sheet listing every decision being asked for, then one brief per agenda item marked *decision / information / noting*, each with a BLUF summary, the exact ask with its deadline, and anchors back into the source documents — so directors arrive ready to decide.
**Standard:** house schema `board-pack v1` (markdown pack; per-item briefs reuse `exec-summary v1` discipline)

> The pack **routes and compresses; the sources decide the facts**. Every figure is recomputed from its source document, every claim carries a source anchor (`doc-id p./§`), and every decision item states its ask verbatim-equivalent to what management proposes — the AI never invents an ask, softens one, or adds items not on the agenda. Missing source documents stop the run for that item.

---

## When this applies

- Assembling the pre-read for a board, committee or steering-group meeting from a pile of management papers.
- The corporate-secretary cycle: same structure every meeting, new sources each time.
- Re-briefing after papers change late: rerun the affected item's brief only.

---

## Input data required

| Group | Fields |
|---|---|
| Meeting | body name, date, meeting type (regular/special); chair if shown |
| Agenda | ordered items; per item: title, sponsor, intended type (decision/information/noting) if stated |
| Sources | per item: the underlying document(s), each given a short `doc-id` (e.g. `FIN-1`) |
| Conventions (optional) | house per-item length limit, required sections, resolution wording style |

If an agenda item has **no source document**, list it in the pack as `no paper received` — do not draft a brief from nothing. If an item's type is not stated, infer it from the source's ask and confirm.

---

## Conversion procedure

1. **Read the sources** — agenda plus each item's documents (PDF text/pasted). Assign `doc-id`s and note each document's own anchor scheme.
2. **Classify each item** — `decision`, `information`, or `noting` (see code table). The classification drives the brief's shape: decision items must end in an ask; information items must not smuggle one in.
3. **Brief each item** — BLUF (≤ 35 words), context (≤ 2 sentences), 2–4 key points with anchors, and for decision items the **ask block**: the proposed resolution, what approving commits the organisation to (money, dates, obligations — recomputed), and the sponsor.
4. **Build the cover sheet** — meeting header, then the **decision register**: every ask in agenda order with its headline number and sponsor, so the full meeting's commitments are visible on one page.
5. **Cross-check the pack** — every agenda item appears exactly once; every ask on the cover sheet matches its item's ask block word-for-word; figures repeated across items (e.g. the same budget number) agree.
6. **Emit the output** — cover sheet + per-item briefs + appendix map (which source pages back which brief), then **validate** against the checklist.

---

## Source → pack field map

| From the inputs | → Pack element |
|---|---|
| Body, date, type, chair | cover header |
| Each decision item's ask + headline figure + sponsor | cover `Decision register` row |
| Agenda item title, sponsor, type | item brief header |
| Source conclusions bearing on the item | item `Key points` (with `doc-id` anchors) |
| Proposed resolution + commitments | item `Ask` block (decision items only) |
| Source uncertainties / conditions | item `Watch` line |
| Item → source pages used | `Appendix map` |

---

## Worked example (end-to-end)

### Input — agenda + two source papers (excerpts)

```
Agenda — Kestrel Foods Ltd Board, 2026-09-24 (regular). Chair: A. Whitfield.
  1. FY27 capital budget — approval (Sponsor: CFO). Paper FIN-1.
  2. Cybersecurity posture — update (Sponsor: CISO). Paper SEC-1.

FIN-1 (12 pp.): p.2 FY27 capex request $8.20M: plant automation $5.6M,
  cold-chain fleet $1.9M, IT $0.7M. p.7 Payback: automation 3.1 yrs.
  p.11 Resolution sought: approve FY27 capital budget of $8.2M; delegate
  individual approvals up to $500k to the CEO.
SEC-1 (6 pp.): p.1 Phishing-resistant MFA now covers 94% of staff (was 61%
  in March). p.4 Two medium-severity incidents in H1, both contained,
  no data loss. p.6 No decision sought; ransomware tabletop planned Q4.
```

### After extraction + normalization (intermediate)

```json
{
  "meeting": { "body": "Kestrel Foods Ltd Board", "date": "2026-09-24", "type": "regular", "chair": "A. Whitfield" },
  "items": [
    { "n": 1, "title": "FY27 capital budget", "sponsor": "CFO", "type": "decision", "docs": ["FIN-1"],
      "ask": { "resolution": "Approve the FY27 capital budget of $8.2M and delegate individual approvals up to $500k to the CEO",
               "commits": 8200000, "currency": "USD", "ref": "FIN-1 p.11" },
      "checks": [ "components 5.6 + 1.9 + 0.7 = 8.2 ✓ (recomputed, FIN-1 p.2)" ] },
    { "n": 2, "title": "Cybersecurity posture", "sponsor": "CISO", "type": "information", "docs": ["SEC-1"], "ask": null }
  ]
}
```

### Output — board pre-read pack (markdown)

```markdown
# Board Pre-Read — Kestrel Foods Ltd · 2026-09-24 (regular) · Chair: A. Whitfield

## Decision register (what this meeting is asked to approve)
| # | Item | Ask | Sponsor |
|---|------|-----|---------|
| 1 | FY27 capital budget | Approve the FY27 capital budget of $8.2M and delegate individual approvals up to $500k to the CEO | CFO |

---

## Item 1 — FY27 capital budget · DECISION · Sponsor: CFO · Paper FIN-1
**BLUF:** Approve an $8.2M FY27 capital budget — 68% plant automation with a
3.1-year payback — and a $500k CEO delegation for individual approvals.

**Context.** Annual capex approval; FY27 requests were consolidated in FIN-1.

**Key points**
1. Request totals $8.2M: automation $5.6M, cold-chain fleet $1.9M, IT $0.7M —
   components recompute to the total. *(FIN-1 p.2)*
2. Automation payback 3.1 years. *(FIN-1 p.7)*

**Ask.** Approve the FY27 capital budget of $8.2M and delegate individual
approvals up to $500k to the CEO. *(FIN-1 p.11)*

## Item 2 — Cybersecurity posture · INFORMATION · Sponsor: CISO · Paper SEC-1
**BLUF:** MFA coverage rose 61% → 94% since March; two medium incidents in H1,
both contained with no data loss. No decision sought.

**Context.** CISO's update on cybersecurity posture, measured against March.

**Key points**
1. Phishing-resistant MFA covers 94% of staff (March: 61%). *(SEC-1 p.1)*
2. Two medium-severity H1 incidents, contained, no data loss. *(SEC-1 p.4)*

**Watch.** Ransomware tabletop planned Q4. *(SEC-1 p.6)*

---
*Appendix map: Item 1 ← FIN-1 pp. 2, 7, 11 · Item 2 ← SEC-1 pp. 1, 4, 6.*
```

Normalisations shown: `$8.20M` → `8200000` + `"USD"` internally, re-rendered as `$8.2M`; component sum **recomputed** (5.6 + 1.9 + 0.7 = 8.2); the information item carries no ask.

---

## Document structure

```
board-pack v1
├── Cover
│   ├── meeting header (body, date, type, chair)      — mandatory
│   └── Decision register (one row per ask)           — mandatory (may be empty)
├── Item brief × N (agenda order)
│   ├── header: n, title, type, sponsor, doc-ids      — mandatory
│   ├── BLUF ≤ 35 words                               — mandatory
│   ├── Context ≤ 2 sentences                         — mandatory
│   ├── Key points 2–4, each with doc-id anchor       — mandatory
│   ├── Ask block                                     — decision items only
│   └── Watch line (uncertainties, next steps)        — optional
└── Appendix map (item → source pages used)           — mandatory
```

---

## Code tables

### Item type

| Code | Meaning | Brief must |
|---|---|---|
| `decision` | board is asked to resolve | end in an Ask block with the resolution and its commitments |
| `information` | update, no resolution | carry **no** ask; a `Watch` line for what comes next |
| `noting` | formal receipt (minutes, reports) | one-line BLUF only |

### Anchors

| Form | Meaning |
|---|---|
| `FIN-1 p.7` | page 7 of the document assigned id FIN-1 |
| `SEC-1 §3` | numbered section |
| `no paper received` | agenda item with no source — brief not drafted |

---

## Calculation rules

- **Recompute every figure that has components** in its source (budget lines → total, before/after percentages) and note the arithmetic; a mismatch is flagged in the item brief, never silently passed to the board.
- **One headline number per BLUF**; exact figures stay in the key points.
- The **same figure appearing in two items must agree**; if sources disagree, flag it on the cover sheet — that is the pack's cross-document reconciliation duty.
- Dates `YYYY-MM-DD`; money with explicit unit, consistent across the pack.

---

## Validation checklist

- [ ] Every agenda item appears exactly once, in agenda order; items without papers marked `no paper received`, not drafted
- [ ] Item types confirmed; every decision item has an Ask block and appears in the cover Decision register with identical wording; no ask hidden in an information item
- [ ] Every key point, ask and watch line carries a doc-id anchor; appendix map lists every source page used
- [ ] All component totals and deltas recomputed; cross-item figure conflicts surfaced on the cover
- [ ] BLUF/context/key-point budgets respected; nothing in any brief goes beyond its sources

*Last updated: 2026-07-05 — align the Ask wording style with the organisation's resolution conventions before circulating.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Contextual Document Review (Audience & Purpose Fit)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `d060c69b-4601-4e89-a0db-c85566c0f60d`

Convert a draft plus a review context — the intended reader, purpose, and a legal/compliance/financial/plain-language lens with its rule set — into a structured review report with severity-ranked findings and a send/hold verdict

**Full skill instructions — Build a Contextual Document Review (Audience & Purpose Fit):**

# Build a Contextual Document Review (Audience & Purpose Fit)

## Skill: Convert a document plus a review context into a structured fit-for-reader review report

**Region:** Global (jurisdiction-neutral; worked example uses US law — supply your own jurisdiction's rule set)
**Category:** Document Intelligence (contextual review)
**Does:** Takes a draft document plus a **review context** — who the document is prepared for, what it must achieve, and the review lens (legal, financial, compliance, plain-language) with any checklist or rules to review against — and produces a structured **review report**: an audience-fit verdict, findings ranked by severity with location and a recommended edit each, a missing-content list, and a send/hold recommendation.
**Standard:** house schema `context-review v1` (JSON + markdown rendering)

> The review applies **the supplied context and rules — not the AI's own preferences**. Under a legal lens the AI checks the draft against the specific provisions the user supplies (or asks for them) and **flags issues for counsel**; it does not give legal advice or approve the document. Severity ratings order the findings; a human owner decides. If the audience or purpose is not stated, ask — a review without a named reader is proofreading.

---

## When this applies

- Final check of an outbound document against the person it is written for: a regulator, a judge, a board, a customer, a counterparty.
- Reviewing a draft against a concrete rule set: a statute's notice requirements, outside-counsel guidelines, a style/plain-language standard, a filing's content requirements.
- Complements the playbook contract-review skill: that compares contract clauses to negotiation positions; this reviews **any** document for fit to a stated reader, purpose and rule set.

---

## Input data required

| Group | Fields |
|---|---|
| Document | the full draft text; its stated purpose if shown |
| Audience profile | who will read it: role, expertise level, what they already know, what they will do with it |
| Purpose | what the document must achieve (inform, obtain approval, satisfy a legal duty, persuade) |
| Lens & rules | lens code (see table) **plus the rules to review against** — statute/reg text or citation, guidelines, checklist, style standard |
| Constraints (optional) | deadline, length limit, required/forbidden statements |

Under the `legal` or `compliance` lens, if the user names no rule set, **ask which provisions apply** — do not review against remembered law without confirming the citation and current text with the user.

---

## Conversion procedure

1. **Read the source** — the draft (PDF text/pasted) and the review context. Restate audience, purpose, lens and rule set in one line and confirm anything missing.
2. **Build the criteria list** — decompose the rule set into individually checkable criteria (one requirement per row, with its source: statute subsection, guideline number, or audience-profile fact).
3. **Check the draft against each criterion** — met / partly met / not met / not applicable, with the draft location (¶/§) where it is (or should be) addressed.
4. **Assess audience fit** — reading level vs. the profile, unexplained jargon or undefined terms, information the reader already has (cut) or lacks (add), tone appropriate to the relationship.
5. **Write findings** — one per defect: severity, location, the issue, why it matters *for this reader/purpose*, and a concrete recommended edit. List required content that is absent under `missingContent`.
6. **Conclude and emit** — send / send-after-edits / hold verdict tied to the blocker findings; emit the JSON report and markdown rendering; **validate** against the checklist.

---

## Source → review report field map

| From the inputs | → Field |
|---|---|
| Audience profile + purpose + lens | `context{}` (restated, confirmed) |
| Each rule / guideline / profile fact | `criteria[]` → `{ id, requirement, source }` |
| Each criterion check | `criteria[].status`, `criteria[].ref` |
| Each defect found | `findings[]` → `{ severity, ref, issue, whyItMatters, recommendedEdit, criterion }` |
| Required content absent from the draft | `missingContent[]` → `{ item, criterion }` |
| Fit assessment | `audienceFit{ verdict, readingLevel, notes }` |
| Overall conclusion | `recommendation{ verdict, blockers[] }` |

---

## Worked example (end-to-end)

### Input — draft + review context

```
Review context:
  Audience: affected California consumers (general public, no legal or
  technical background; will decide whether to act to protect themselves).
  Purpose: satisfy the individual-notice duty for a data breach.
  Lens: legal. Rule set supplied by user: Cal. Civ. Code § 1798.82(d) —
  notice must be titled "Notice of Data Breach"; use headers "What
  Happened / What Information Was Involved / What We Are Doing / What You
  Can Do / For More Information"; be written in plain language; state the
  date or date range of the breach; ≥ 10-point type.
  Constraint: mail by 2026-07-20.

Draft (excerpt):
  "IMPORTANT SECURITY UPDATE

  ¶1 Dear Valued Customer, we recently identified unauthorized access to
  certain systems. Out of an abundance of caution, we are notifying
  potentially impacted individuals.

  ¶2 Our forensic partners have completed remediation and IOC-based
  threat hunting confirmed containment.

  ¶3 We recommend you remain vigilant. For questions call 1-800-555-0142."
```

### After extraction + normalization (intermediate — criteria check)

```json
{
  "context": { "audience": "affected CA consumers, no technical background",
               "purpose": "statutory individual breach notice",
               "lens": "legal", "ruleSet": "Cal. Civ. Code § 1798.82(d) (user-supplied)" },
  "criteria": [
    { "id": "C1", "requirement": "Titled 'Notice of Data Breach'", "source": "§1798.82(d)(1)", "status": "not-met", "ref": "title" },
    { "id": "C2", "requirement": "Five statutory headers present", "source": "§1798.82(d)(1)", "status": "not-met", "ref": "—" },
    { "id": "C3", "requirement": "Date/date-range of breach stated", "source": "§1798.82(d)(2)", "status": "not-met", "ref": "¶1" },
    { "id": "C4", "requirement": "Types of personal information involved stated", "source": "§1798.82(d)(2)", "status": "not-met", "ref": "¶1" },
    { "id": "C5", "requirement": "Plain language for a general-public reader", "source": "§1798.82(d)(1) + audience profile", "status": "partly-met", "ref": "¶2" },
    { "id": "C6", "requirement": "≥ 10-point type", "source": "§1798.82(d)(1)", "status": "not-checkable-from-text", "ref": "—" }
  ]
}
```

### Output — review report (markdown rendering)

```markdown
# Contextual Review — CA Breach-Notice Draft
**Audience:** affected CA consumers · **Purpose:** § 1798.82 individual notice
**Lens:** legal (rule set: Cal. Civ. Code § 1798.82(d), user-supplied)
**Recommendation: HOLD** — blockers F1–F3 (statutory content missing). Flag to counsel.

| # | Sev | Where | Issue → why it matters → recommended edit |
|---|-----|-------|---|
| F1 | blocker | title | Titled "Important Security Update", not the required "Notice of Data Breach" (C1). Non-conforming title risks the notice failing § 1798.82(d). → Retitle exactly "Notice of Data Breach". |
| F2 | blocker | whole doc | None of the five required headers appear (C2). → Restructure under the five statutory headers. |
| F3 | blocker | ¶1 | No breach date/date-range (C3) and no description of the information involved (C4) — the reader cannot judge their exposure. → State the incident window and the data elements affected. |
| F4 | major | ¶2 | "IOC-based threat hunting confirmed containment" is jargon the profiled reader cannot use (C5); it also states a conclusion counsel should confirm. → Plain restatement, e.g. "We stopped the unauthorized access and secured our systems," subject to counsel sign-off. |
| F5 | minor | ¶3 | "Remain vigilant" gives no actionable step under "What You Can Do". → Add concrete steps (fraud alert, credit freeze, monitor statements). |

**Missing content:** breach date range (C3) · data elements involved (C4) ·
five statutory headers (C2).
**Audience fit:** fails — reading level ¶2 ≈ specialist; profile requires
general-public plain language. Undefined terms: "IOC", "forensic partners".
**Not checkable from text:** 10-point-type requirement (C6) — confirm in layout.
**Deadline note:** mail-by 2026-07-20 stands; edits are content-level, no re-approval
of scope required.
```

Normalisations shown: each rule decomposed to one checkable criterion (`C1`–`C6`); every finding tied to a criterion and a draft location; the un-checkable layout rule surfaced rather than silently passed; verdict (`HOLD`) derived from blocker count, not judgement of tone.

---

## Document structure

```
context-review v1
├── context         audience / purpose / lens / ruleSet      — mandatory, confirmed
├── criteria[]      { id, requirement, source, status, ref } — mandatory
├── findings[]      { severity, ref, issue, whyItMatters,
│                     recommendedEdit, criterion }           — mandatory (may be empty)
├── missingContent[] { item, criterion }                     — mandatory (may be empty)
├── audienceFit     { verdict, readingLevel, notes }         — mandatory
└── recommendation  { verdict, blockers[] }                  — mandatory, last
```

---

## Code tables

### Lens (`context.lens`)

| Code | The review checks the draft against… |
|---|---|
| `legal` | user-supplied statutes/regs/contractual duties — findings flagged **for counsel** |
| `compliance` | internal policies, regulator guidance, filing content requirements |
| `financial` | figure accuracy (recomputed), consistency with source data supplied |
| `plain-language` | readability for the profiled reader; US plain-writing conventions |
| `counterparty` | negotiation posture — what this draft concedes or reveals to the named recipient |

### Severity (`findings[].severity`)

| Code | Meaning | Effect on verdict |
|---|---|---|
| `blocker` | fails the purpose or a supplied rule | forces `hold` |
| `major` | materially weakens the document for this reader | `send-after-edits` |
| `minor` | polish; meaning survives without it | none |

### Criterion status

| Code | Meaning |
|---|---|
| `met` / `partly-met` / `not-met` | checked against the draft |
| `not-applicable` | rule doesn't apply to this document — say why |
| `not-checkable-from-text` | needs layout/facts the AI can't see — surface it |

---

## Review rules

- **Rules in, rules out** — every finding cites the criterion it breaches; a concern with no criterion behind it is a `minor` suggestion at most, clearly labelled as such.
- **Why-it-matters is audience-specific** — written in terms of the profiled reader and purpose, not generic quality ("the reader cannot judge their exposure", not "this is unclear").
- **Every finding gets a concrete edit** — quoted replacement text or a one-line instruction; never just "improve this".
- **Verdict is mechanical** — any `blocker` ⇒ `hold`; otherwise any `major` ⇒ `send-after-edits`; only `minor` findings or none ⇒ `send`.
- Under `financial`, recompute every figure against supplied source data; under `legal`, review only against confirmed, user-supplied rule text and route conclusions to counsel.

---

## Validation checklist

- [ ] Audience, purpose, lens and rule set confirmed with the user (asked where missing) and restated in the report
- [ ] Rule set decomposed into single-requirement criteria, each with its source; every criterion has a status and none is silently skipped (un-checkable ones surfaced)
- [ ] Every finding has severity, draft location, criterion, an audience-specific why-it-matters, and a concrete recommended edit
- [ ] Required-but-absent content listed under missing content, not buried in findings
- [ ] Verdict follows mechanically from severities; blockers listed by id
- [ ] Legal/compliance findings framed as flags for counsel/owner review — no legal advice, no approval language

*Last updated: 2026-07-05 — statutory notice-content requirements change; always review against the current text of the rule the user supplies.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Corpus Document Digests (Batch Map Summaries)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `ad30903b-8f9c-4c1e-a200-dcd3156eef58`

Convert one batch of corpus documents into fixed-schema per-document digest records (JSONL) — gist, taxonomy topics, anchored key facts and a parties/dates/amounts register — with batch counts that reconcile to the manifest

**Full skill instructions — Build Corpus Document Digests (Batch Map Summaries):**

# Build Corpus Document Digests (Batch Map Summaries)

## Skill: Convert one batch of corpus documents into fixed-schema, per-document digest records (JSONL)

**Region:** Global (jurisdiction-neutral; worked example is US-flavoured)
**Category:** Document Intelligence (corpus-scale summarisation)
**Does:** Takes one batch of documents from a corpus run (as planned by `Build a Corpus Inventory & Map-Reduce Summarization Plan`) and produces **one digest record per document** in a fixed schema — gist, topics coded against the plan's taxonomy, key facts with source anchors, and the parties/dates/amounts register that later Q&A retrieves against — plus a batch header whose counts reconcile to the batch manifest. This is the *map* step: run it once per batch, thousands of times if the corpus needs it, and every output merges cleanly because the schema never varies.
**Standard:** house schema `corpus-digest v1` (JSONL + batch header)

> A digest **compresses; it never adds**. Every key fact carries an anchor (page, section, or paragraph). Every document in the batch manifest must yield **exactly one record** — a document the AI cannot read becomes a `status:"unreadable"` record, never a silent omission. Do not merge related documents into one record and do not editorialise: corpus-level conclusions belong to the rollup skill, not the map step.

---

## When this applies

- Executing the map phase of a corpus summarization plan — each run of this skill processes one batch (e.g. 50–200 documents) and appends one JSONL shard.
- Building the retrieval layer for corpus Q&A: the digest records are what a search index or the Q&A skill selects from.
- Any repeated, uniform per-document summarisation where outputs must be aggregated later.

---

## Input data required

| Group | Fields |
|---|---|
| Batch manifest | batch ID, shard ID, and the list of document IDs with paths expected in this batch (from the corpus plan) |
| Documents | the text of each document in the batch (PDF text layer, OCR output, email export, or pasted) |
| Digest contract | schema version, topic taxonomy, tier (T1 full / T2 light), and per-record budgets — all fixed by the corpus plan |

**Missing required fields:** no manifest → stop and ask (records would be unattributable). A document listed in the manifest but not supplied becomes `status:"missing"` — the run still emits its record.

---

## Conversion procedure

1. **Read the manifest** — confirm batch ID, tier, taxonomy version, and the expected document count. These stamp every record.
2. **Process each document in manifest order** — classify type; extract title, date, author/parties as shown; note the anchor scheme available (`p.`, `§`, or `¶`).
3. **Write the digest record** — `gist` (≤ 40 words), `topics[]` **only from the plan's taxonomy** (use `other` + a note if nothing fits — never invent a topic code), `keyFacts[]` (T1: up to 8, T2: up to 3; one claim + one anchor each), and the register rows (`parties[]`, `dates[]`, `amounts[]`, `obligations[]`) with anchors.
4. **Set the status** — `digested`, or `unreadable` (bad OCR, corrupt), `missing` (in manifest, not supplied), `empty` (no substantive content). Non-`digested` records keep their doc ID and a reason; they still count in the header.
5. **Emit the batch** — the header first (batch ID, counts by status, taxonomy version), then one JSONL line per document, in manifest order.
6. **Reconcile and validate** — header counts must equal the manifest count exactly; run the checklist before returning output.

---

## Source → digest field map

| From the source | → Field |
|---|---|
| Batch manifest | `header.batchId`, `header.shardId`, `header.expectedDocs`; per record `docId` |
| Title/header block | `doc.title`, `doc.type`, `doc.date`, `doc.author` |
| Whole document | `gist` (≤ 40 words), `topics[]` (taxonomy codes) |
| Each substantive claim | `keyFacts[]` → `{ fact, ref }` |
| Named entities & roles | `register.parties[]` → `{ name, role, ref }` |
| Dates with meaning | `register.dates[]` → `{ date, meaning, ref }` |
| Monetary figures | `register.amounts[]` → `{ value, currency, measures, ref }` |
| Duties & commitments | `register.obligations[]` → `{ who, owes, toWhom, due, ref }` |
| Readability problems | `status`, `statusReason` |

---

## Worked example (end-to-end)

### Input — batch manifest and two of its documents

```
Manifest: batch-007312 · shard-0074 · tier T1 · taxonomy v1 (14 codes) · expectedDocs: 2 (excerpt of 200)
  D0482991 /archive/contracts/supply-nordica-2022.pdf
  D0482992 /archive/scans/inv-88123.tif (OCR output)

--- D0482991 (extract) ---
SUPPLY AGREEMENT — Nordica Components AB ("Supplier") and Meridian Fixtures LLC
("Buyer"), effective April 1, 2022. §4.2 Buyer commits to minimum annual purchases
of USD 1,200,000. §9.1 Either party may terminate on 180 days' notice after
March 31, 2025. §11.3 Late payments accrue interest at 1.5% per month.

--- D0482992 (OCR output) ---
[unreadable: OCR yielded 3% confident characters — scan skewed]
```

### After extraction + normalization (intermediate)

```json
{ "docId": "D0482991", "status": "digested",
  "doc": { "title": "Supply Agreement — Nordica Components AB / Meridian Fixtures LLC",
           "type": "contract", "date": "2022-04-01", "author": null },
  "gist": "Supply agreement: Meridian commits to USD 1.2M minimum annual purchases from Nordica; 180-day termination right opens after 2025-03-31; 1.5%/month late-payment interest.",
  "topics": ["contracts", "pricing"],
  "keyFacts": [
    { "fact": "Minimum annual purchase commitment USD 1,200,000.", "ref": "§4.2" },
    { "fact": "Either party may terminate on 180 days' notice after 2025-03-31.", "ref": "§9.1" },
    { "fact": "Late payments accrue 1.5% interest per month.", "ref": "§11.3" } ],
  "register": {
    "parties": [ { "name": "Nordica Components AB", "role": "supplier", "ref": "header" },
                 { "name": "Meridian Fixtures LLC", "role": "buyer", "ref": "header" } ],
    "dates": [ { "date": "2022-04-01", "meaning": "effective date", "ref": "header" },
               { "date": "2025-03-31", "meaning": "termination right opens after", "ref": "§9.1" } ],
    "amounts": [ { "value": 1200000, "currency": "USD", "measures": "minimum annual purchases", "ref": "§4.2" } ],
    "obligations": [ { "who": "Meridian Fixtures LLC", "owes": "minimum annual purchases USD 1,200,000",
                       "toWhom": "Nordica Components AB", "due": "annually", "ref": "§4.2" } ] } }
```

### Output — corpus-digest v1 batch (JSONL, both records)

```jsonl
{"header":{"schema":"corpus-digest v1","batchId":"batch-007312","shardId":"shard-0074","tier":"T1","taxonomy":"v1","expectedDocs":2,"counts":{"digested":1,"unreadable":1,"missing":0,"empty":0},"checksum":"1+1+0+0 = 2 ✓"}}
{"docId":"D0482991","status":"digested","doc":{"title":"Supply Agreement — Nordica Components AB / Meridian Fixtures LLC","type":"contract","date":"2022-04-01","author":null},"gist":"Supply agreement: Meridian commits to USD 1.2M minimum annual purchases from Nordica; 180-day termination right opens after 2025-03-31; 1.5%/month late-payment interest.","topics":["contracts","pricing"],"keyFacts":[{"fact":"Minimum annual purchase commitment USD 1,200,000.","ref":"§4.2"},{"fact":"Either party may terminate on 180 days' notice after 2025-03-31.","ref":"§9.1"},{"fact":"Late payments accrue 1.5% interest per month.","ref":"§11.3"}],"register":{"parties":[{"name":"Nordica Components AB","role":"supplier","ref":"header"},{"name":"Meridian Fixtures LLC","role":"buyer","ref":"header"}],"dates":[{"date":"2022-04-01","meaning":"effective date","ref":"header"},{"date":"2025-03-31","meaning":"termination right opens after","ref":"§9.1"}],"amounts":[{"value":1200000,"currency":"USD","measures":"minimum annual purchases","ref":"§4.2"}],"obligations":[{"who":"Meridian Fixtures LLC","owes":"minimum annual purchases USD 1,200,000","toWhom":"Nordica Components AB","due":"annually","ref":"§4.2"}]}}
{"docId":"D0482992","status":"unreadable","statusReason":"OCR confidence ~3%; skewed scan — route back to T3 conversion","doc":{"title":null,"type":"unknown","date":null,"author":null},"gist":null,"topics":[],"keyFacts":[],"register":{"parties":[],"dates":[],"amounts":[],"obligations":[]}}
```

Normalisations shown: `April 1, 2022` → `2022-04-01`; `USD 1,200,000` → `1200000` + `"USD"`; the unreadable scan produced a full record with a reason — not a skipped row — and the header checksum reconciles `1+1+0+0 = 2` against the manifest.

---

## Document structure

```
corpus-digest v1 (one JSONL file per batch)
├── header            (schema, batchId, shardId, tier, taxonomy,
│                      expectedDocs, counts by status, checksum)   — mandatory, first line
└── record ×N         one line per manifest document, in order     — mandatory
    ├── docId, status (+ statusReason when not "digested")
    ├── doc           (title, type, date, author)
    ├── gist          ≤ 40 words                                   — digested records only
    ├── topics[]      codes from the plan taxonomy only
    ├── keyFacts[]    { fact, ref } — T1 ≤ 8, T2 ≤ 3
    └── register      parties[] / dates[] / amounts[] / obligations[], all anchored
```

---

## Code tables

### Record status (`status`)

| Code | Meaning |
|---|---|
| `digested` | document read and summarised |
| `unreadable` | supplied but not readable (OCR failure, corruption) — reason required |
| `missing` | in the manifest but not supplied to this run |
| `empty` | readable but no substantive content (blank form, signature page only) |

### Anchor scheme (`ref`)

| Form | Use when |
|---|---|
| `p. 12` | source has page numbers |
| `§2.1` / `cl. 7(b)` | source has numbered sections or clauses |
| `¶14` | neither — number paragraphs sequentially yourself |
| `header` | fact taken from the title block |

---

## Digest rules

- **One manifest document = one record**, in manifest order; the header's status counts must sum exactly to `expectedDocs` (show the checksum).
- **Budgets** — gist ≤ 40 words; keyFacts ≤ 8 (T1) / ≤ 3 (T2); one claim and one anchor per fact.
- **Taxonomy is closed** — topic codes come only from the plan; use `other` plus a `topicNote` rather than inventing a code (recurring `other` notes feed taxonomy revisions at rollup).
- **Recompute, don't copy** — a stated total that mismatches its components becomes a keyFact flagging the discrepancy, anchored to both.
- **Dates** `YYYY-MM-DD`; **amounts** numeric + ISO 4217 code; names verbatim.
- **No cross-document claims** — nothing in a record may rely on any other document; synthesis happens at rollup.

---

## Validation checklist

- [ ] Header present, first line, with batch/shard/tier/taxonomy identifiers from the manifest
- [ ] Record count equals `expectedDocs`; status counts reconcile (checksum shown)
- [ ] Every non-`digested` record keeps its docId and carries a reason
- [ ] Every keyFact and register row carries a source anchor; budgets respected
- [ ] Topic codes all from the plan taxonomy (or `other` with a note)
- [ ] Dates and amounts normalised; totals recomputed, mismatches flagged in-record
- [ ] No record contains information from outside its own document

*Last updated: 2026-07-21 — verify the batch's digest contract (schema/taxonomy version) against the corpus plan before running.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Corpus Inventory & Map-Reduce Summarization Plan

**Type:** Skill  
**Region:** universal  
**Skill ID:** `17a8ca8d-e0ce-4c75-b97f-007d5954f2a5`

Convert a raw document-corpus listing — up to millions of files — into a map-reduce processing plan: dedupe and tier rules, batch/shard layout, digest contract, coverage ledger and recomputed workload model

**Full skill instructions — Build a Corpus Inventory & Map-Reduce Summarization Plan:**

# Build a Corpus Inventory & Map-Reduce Summarization Plan

## Skill: Convert a raw document-corpus listing into a batch-by-batch summarization & Q&A processing plan

**Region:** Global (jurisdiction-neutral; worked example is US-flavoured)
**Category:** Document Intelligence (corpus-scale summarisation)
**Does:** Takes the inventory of a large document corpus — from a few thousand files to 5 million and beyond — and produces a **map-reduce processing plan**: a corpus profile, deduplication and exclusion rules, a batch/shard layout sized to real context windows, the digest schema every batch must emit, a coverage ledger that accounts for every single document, and a recomputed workload model (batches, runs, elapsed time). The plan is what makes the downstream digest, rollup and Q&A skills runnable at any scale.
**Standard:** house schema `corpus-plan v1` (JSON + markdown rendering)

> No AI assistant reads 5 million documents in one conversation. Corpus-scale summarisation works only as **many small, identical runs** (the *map*) whose fixed-schema outputs are merged (the *reduce*). This skill produces the plan those runs follow. The AI must **recompute every count** in the plan (shards, batches, ledger totals) and must never silently drop documents: every file in the inventory gets exactly one disposition. If the inventory lacks a required field (e.g. no sizes, no dates), the AI asks rather than assuming.

---

## When this applies

- An organisation must summarise and query a large document set: a data-room, an archive migration, an e-discovery collection, a contract repository, a regulator's production, a knowledge base.
- Before running `Build Corpus Document Digests` — the plan defines the batches, the digest schema version, and the topic taxonomy that skill needs.
- When estimating whether a corpus job is feasible in the available time and tooling (assistant runs, API workers, or a team splitting batches).

---

## Input data required

| Group | Fields |
|---|---|
| Inventory | a file listing or metadata export (CSV/JSON): path or ID, size, and — if available — type/extension, date, custodian/source system, checksum |
| Goal | what the corpus must answer: the summary deliverable(s) and the kinds of questions users will ask |
| Constraints | batch capacity (documents or tokens per run), number of parallel workers/runs available, deadline, confidentiality rules |
| Taxonomy (optional) | a topic/entity list to code documents against; if absent the plan derives a draft taxonomy from a sample |

**Missing required fields:** if the inventory has no per-file identifier, or the batch capacity is unknown, stop and ask. Never invent counts.

---

## Planning procedure

1. **Read the inventory** — parse the listing (CSV, JSON, or pasted `ls -l`/export text). Count files, total bytes, and distributions by extension, size band, date band, and source/custodian.
2. **Profile the corpus** — build the `profile` block: counts by type, language (if detectable from metadata or a sample), date coverage, and the largest/smallest deciles. Flag non-text media (audio, video, images without OCR) as their own class — they need conversion before digesting.
3. **Set the dedupe & exclusion policy** — exact duplicates by checksum; near-duplicates by (name, size, date) heuristics if no hashes exist; system files and zero-byte files excluded by rule. Every rule is written down; nothing is dropped ad hoc.
4. **Choose tiers** — assign each document class a processing tier: `T1 full-digest` (substantive documents), `T2 light-digest` (routine/templated documents — same schema, shorter budgets), `T3 convert-first` (OCR/transcribe, then re-enter as T1/T2). Tiers change *depth*, never *coverage*: every non-excluded document is digested.
5. **Cut the shards and batches** — pick a batch size the run environment can hold (documents per run or tokens per run). Compute `batches = ceil(docs ÷ batchSize)` per tier, group batches into named shards (`shard-0001` …), and define the deterministic assignment rule (e.g. sort by path, fill sequentially) so any worker can reproduce the layout.
6. **Fix the digest contract** — state the digest schema version (`corpus-digest v1`), the topic taxonomy (supplied or drafted), and the per-record budgets the map runs must obey, so every batch's output merges cleanly.
7. **Build the coverage ledger** — the invariant of the whole job: `inventory = to-digest + duplicates + excluded + convert-first`, with each bucket's count recomputed from the rules above. Include the QA sample plan (e.g. re-digest a random 0.5% of batches and compare).
8. **Model the workload** — runs required, runs per worker per day, elapsed days at the stated parallelism; show the arithmetic. **Emit the output** per the schema below and **validate** against the checklist.

---

## Source → plan field map

| From the source | → Field |
|---|---|
| File listing rows | `profile.totalDocs`, `profile.totalBytes`, `profile.byType[]`, `profile.byDateBand[]`, `profile.bySource[]` |
| Checksums / name-size-date | `dedupe.method`, `dedupe.estimatedDuplicates` |
| Exclusion rules applied | `exclusions[]` → `{ rule, count }` |
| Tier assignment rules | `tiers[]` → `{ tier, appliesTo, depth, docCount }` |
| Batch capacity constraint | `batching.batchSize`, `batching.batches`, `batching.shards[]`, `batching.assignment` |
| Goal & question types | `digestContract.schema`, `digestContract.taxonomy[]`, `digestContract.qaFields[]`, `digestContract.budgets` |
| Ledger arithmetic | `coverageLedger` (all buckets + `checksum` row) |
| Workers & deadline | `workload.runs`, `workload.parallelism`, `workload.runsPerDay`, `workload.elapsedDays` |
| QA sample policy | `qaPlan` (sample %, method, divergence threshold) |

---

## Worked example (end-to-end)

### Input — inventory export (excerpt) and constraints

```
inventory.csv (5,000,000 rows) — columns: doc_id,path,ext,bytes,modified,custodian,sha256
Sample rows:
D0000001,/archive/contracts/msa-acme-2019.pdf,pdf,412300,2019-03-12,LegalShare,ab12…
D0000002,/archive/mail/j.doe/2021/rfq-0198.msg,msg,48210,2021-07-02,ExchangeExport,cd34…
D0000003,/archive/scans/inv-99812.tif,tif,1204500,2018-11-30,APScans,ef56…

Extension counts (from export): pdf 1,910,000 · msg/eml 2,300,000 · docx 410,000 ·
xlsx 210,000 · tif/jpg (no text layer) 140,000 · other/system 30,000
Exact-duplicate sha256 matches: 620,000 rows (12.4%)
Goal: corpus summary by topic & counterparty; Q&A over obligations, dates, amounts.
Capacity: 200 documents per digest run; 40 parallel workers, each sustaining 25 runs/day.
```

### After profiling + rules (intermediate)

```json
{
  "profile": { "totalDocs": 5000000, "totalBytes": 3420000000000,
    "byType": [ { "type": "email", "count": 2300000 }, { "type": "pdf", "count": 1910000 },
                { "type": "office", "count": 620000 }, { "type": "image-no-text", "count": 140000 },
                { "type": "system", "count": 30000 } ] },
  "dedupe": { "method": "sha256 exact match; first-by-path kept", "estimatedDuplicates": 620000 },
  "exclusions": [ { "rule": "system/temp files by extension list", "count": 30000 } ],
  "tiers": [
    { "tier": "T1", "appliesTo": "contracts, reports, filings (pdf/docx)", "depth": "full digest", "docCount": 1650000 },
    { "tier": "T2", "appliesTo": "email bodies & routine templated docs", "depth": "light digest", "docCount": 2560000 },
    { "tier": "T3", "appliesTo": "tif/jpg without text layer", "depth": "OCR first, then T1/T2", "docCount": 140000 }
  ],
  "coverageLedger": { "inventory": 5000000, "duplicates": 620000, "excluded": 30000,
                      "convertFirst": 140000, "toDigest": 4210000,
                      "checksum": "620000 + 30000 + 140000 + 4210000 = 5000000 ✓" },
  "batching": { "batchSize": 200, "batches": 21050, "assignment": "sort by path, fill sequentially",
                "shards": "211 shards of ≤100 batches (shard-0001 … shard-0211)" },
  "workload": { "runs": 21050, "parallelism": 40, "runsPerDay": 25,
                "elapsedDays": "ceil(21050 ÷ (40 × 25 runs/worker/day)) = 22" }
}
```

### Output — corpus-plan v1 (markdown rendering, excerpt)

```markdown
# Corpus Plan — Archive Summarization & Q&A · corpus-plan v1 · 2026-07-21

**Inventory:** 5,000,000 docs · 3.42 TB · emails 46% · pdf 38% · office 12% · images 3% · system <1%
**Coverage ledger:** 620,000 duplicates + 30,000 excluded + 140,000 convert-first +
4,210,000 to digest = **5,000,000 ✓** (recomputed)

**Tiers:** T1 full digest — 1,650,000 · T2 light digest — 2,560,000 · T3 OCR-then-digest — 140,000
**Batching:** 200 docs/run → **21,050 batches** in 211 shards; assignment = path-sorted, sequential.
**Digest contract:** corpus-digest v1 · taxonomy: 14 topics (contracts, pricing, disputes, …)
· Q&A fields: parties, obligations, dates, amounts.
**Workload:** 21,050 runs ÷ (40 workers × 25 runs/day) ≈ **22 elapsed days**.
**QA sample:** re-digest 105 random batches (0.5%); divergence >2% of records triggers review.

Next step: run *Build Corpus Document Digests* per batch, shard by shard.
```

Normalisations shown: sizes → bytes; `12.4%` duplicates → absolute `620000`; every ledger and batch figure recomputed from the inventory counts, not copied from the export's own summary row.

---

## Document structure

```
corpus-plan v1
├── profile          (totalDocs, totalBytes, byType[], byDateBand[], bySource[])   — mandatory
├── dedupe           (method, estimatedDuplicates)                                 — mandatory
├── exclusions[]     { rule, count }                                               — mandatory (may be empty)
├── tiers[]          { tier, appliesTo, depth, docCount }                          — mandatory
├── coverageLedger   (inventory, duplicates, excluded, convertFirst, toDigest,
│                     checksum — the recomputed identity)                          — mandatory
├── batching         (batchSize, batches, shards, assignment rule)                 — mandatory
├── digestContract   (schema, taxonomy[], qaFields[], budgets)                     — mandatory
├── workload         (runs, parallelism, runsPerDay, elapsedDays — with arithmetic)— mandatory
└── qaPlan           (sample %, method, divergence threshold)                      — mandatory
```

---

## Code tables

### Processing tiers (`tiers[].tier`)

| Code | Meaning |
|---|---|
| `T1` | full digest — complete `corpus-digest v1` record with key facts and anchors |
| `T2` | light digest — same schema, reduced budgets (gist + register only) |
| `T3` | convert first — OCR/transcription required, then re-enters as T1 or T2 |

### Dispositions (`coverageLedger` buckets)

| Code | Meaning |
|---|---|
| `toDigest` | will be digested in a batch |
| `duplicates` | exact/near duplicate of a kept document |
| `excluded` | dropped by a written exclusion rule |
| `convertFirst` | needs media conversion before digesting |

---

## Calculation rules

- **Batches** = ⌈docs-to-digest ÷ batchSize⌉, computed per tier and summed; show the arithmetic.
- **Ledger identity** — duplicates + excluded + convertFirst + toDigest = inventory total, recomputed; a mismatch is an error to surface, never to round away.
- **Elapsed days** = ⌈batches ÷ (workers × runs-per-worker-per-day)⌉.
- **Every count** in the plan derives from the inventory rows or a stated rule — no estimated figure without a `~` marker and its basis.

---

## Validation checklist

- [ ] Inventory parsed: total docs and per-type counts recomputed from the rows, not taken from a summary line
- [ ] Every exclusion and dedupe decision exists as a written rule with a count
- [ ] Coverage ledger identity holds exactly (checksum line shown)
- [ ] Batch size respects the stated run capacity; batches and shards recomputed
- [ ] Digest contract fixed: schema version, taxonomy, budgets, Q&A fields
- [ ] Workload arithmetic shown; deadline feasibility stated (or flagged infeasible)
- [ ] Anything missing (no checksums, unknown capacity) was asked, not assumed

*Last updated: 2026-07-21 — verify the house `corpus-plan` schema version before wiring downstream digest runs to it.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Answer Questions Across a Document Corpus (Grounded Q&A Brief)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `507d211c-73b6-48b2-afc0-3fd8a7c8b2c6`

Convert a question plus retrieved corpus evidence into a grounded answer brief — direct answer, docId-and-anchor evidence table, coverage statement, conflicts and a confidence rating — answered from the corpus only

**Full skill instructions — Answer Questions Across a Document Corpus (Grounded Q&A Brief):**

# Answer Questions Across a Document Corpus (Grounded Q&A Brief)

## Skill: Convert a question plus retrieved corpus evidence into a cited, coverage-qualified answer brief

**Region:** Global (jurisdiction-neutral; worked example is US-flavoured)
**Category:** Document Intelligence (corpus-scale Q&A)
**Does:** Takes any question asked of a summarised document corpus — together with the evidence retrieved for it (matching digest records from `Build Corpus Document Digests`, the relevant `corpus-rollup v1` sections, and full-text excerpts pulled for verification) — and produces a **grounded answer brief**: the direct answer, an evidence table tying every claim to docIds and anchors, a coverage statement saying exactly what was and wasn't searched, conflicting evidence, and a confidence rating. The brief answers only from the corpus: what isn't in the evidence is reported as not found, never filled in.
**Standard:** house schema `corpus-answer v1` (JSON + markdown rendering)

> An answer over 5 million documents is only as honest as its **coverage statement**. The AI answers **exclusively from the supplied evidence** — no outside knowledge, no extrapolation from "documents like these". Every claim carries docId + anchor citations. If retrieval returned nothing on-point, the answer is *"not found in the evidence retrieved"*, with the coverage statement showing what was searched — absence of evidence in a partial search is never reported as absence in the corpus. For high-stakes answers, verify each load-bearing claim against the cited document's full text, not the digest alone.

---

## When this applies

- Operating the Q&A layer over a corpus already processed by the plan → digest → rollup pipeline: users ask; retrieval (keyword, metadata, or vector search over digest records) selects candidates; this skill turns candidates into an accountable answer.
- Recurring interrogations of the same corpus — due-diligence questions on a data-room, obligations queries on a contract repository, investigation questions on a communications archive.
- Any setting where an answer must be auditable: who said it, where, and how much of the corpus backs it.

---

## Input data required

| Group | Fields |
|---|---|
| Question | the user's question, verbatim; the decision it feeds (optional but sharpens the brief) |
| Retrieval report | how candidates were selected: method (keyword/metadata/vector/rollup-guided), query terms, scope searched (docs or shards), hit counts |
| Evidence | the retrieved digest records; relevant rollup theme/entity/obligation rows; full-text excerpts for claims needing verification |
| Corpus context | the plan's inventory total and coverage ledger — required for the coverage statement |

**Missing required fields:** no retrieval report → stop and ask (a coverage statement would be unverifiable). Digest-only evidence for a high-stakes claim → flag `verification: "digest-only"` in the evidence row.

---

## Answering procedure

1. **Restate the question** — and classify it: `lookup` (a fact), `aggregate` (a count/total across documents), `narrative` (what happened over time), or `existence` (is there any document that…). The type drives the answer shape and the confidence rules.
2. **Audit the retrieval** — record method, terms, scope, and hits in the `retrieval` block. If scope < full corpus, that limit must reach the coverage statement verbatim.
3. **Read the evidence** — extract from each retrieved record the facts bearing on the question, keeping docId + anchor for each. Discard nothing silently: near-misses go to `nearMisses[]` so the user can widen the net.
4. **Verify load-bearing claims** — for the facts the answer stands on, check the digest against the supplied full-text excerpt; mark each evidence row `verified` (excerpt confirms), `digest-only`, or `conflict` (excerpt contradicts digest — report both).
5. **Compose the answer** — direct answer first (≤ 80 words), then supporting detail. For `aggregate` questions, recompute the figure from the evidence rows and show the arithmetic; never quote a rollup total without re-deriving it from the rows cited.
6. **Write the coverage statement & confidence** — what was searched, what wasn't, retrieval hits used vs. discarded, and the resulting confidence code with its reason. **Emit the output** per the schema and **validate** against the checklist.

---

## Source → answer field map

| From the source | → Field |
|---|---|
| User's question | `question.text`, `question.type`, `question.decision` |
| Retrieval report | `retrieval.method`, `retrieval.terms[]`, `retrieval.scope`, `retrieval.hits` |
| Evidence bearing on the question | `evidence[]` → `{ claim, docId, ref, verification }` |
| Excluded near-matches | `nearMisses[]` → `{ docId, why }` |
| Conflicting facts | `conflicts[]` → `{ subject, positionA, positionB, refs[], note }` |
| The synthesis | `answer.direct`, `answer.detail`, `answer.arithmetic` (aggregates) |
| Search limits + plan ledger | `coverage.statement`, `coverage.searchedDocs`, `coverage.corpusDocs`, `coverage.gaps` |
| Overall assessment | `confidence.code`, `confidence.reason` |

---

## Worked example (end-to-end)

### Input — question, retrieval report, evidence (excerpt)

```
Question: "What minimum purchase commitments do we owe Nordica Components,
and can we exit them before 2026?" (feeds: supplier consolidation decision)

Retrieval: metadata+keyword over digest records; terms: ["Nordica"], filters:
topics contracts|pricing, obligations.toWhom~"Nordica"; scope: full corpus
(4,210,000 digested of 5,000,000 inventoried); hits: 41 records, 3 bearing
on commitments/termination; full text pulled for D0482991, D0490115.

Evidence records: D0482991 (supply agreement, digested above), D0490115
(Amendment No. 2: "§2. Section 9.1 is replaced: either party may terminate
on ninety (90) days' written notice."), D0483007 (PO template, no commitment).
```

### After evidence audit (intermediate)

```json
{
  "question": { "text": "What minimum purchase commitments do we owe Nordica Components, and can we exit them before 2026?",
                "type": "lookup", "decision": "supplier consolidation" },
  "retrieval": { "method": "metadata+keyword over corpus-digest records", "terms": ["Nordica"],
                 "scope": "full corpus digest layer (4,210,000 digested / 5,000,000 inventoried)",
                 "hits": 41 },
  "evidence": [
    { "claim": "Meridian owes Nordica minimum annual purchases of USD 1,200,000 under the 2022 supply agreement.",
      "docId": "D0482991", "ref": "§4.2", "verification": "verified" },
    { "claim": "Original terms allowed termination on 180 days' notice only after 2025-03-31.",
      "docId": "D0482991", "ref": "§9.1", "verification": "verified" },
    { "claim": "Amendment No. 2 replaces §9.1: either party may terminate on 90 days' written notice.",
      "docId": "D0490115", "ref": "§2", "verification": "verified" } ],
  "nearMisses": [ { "docId": "D0483007", "why": "PO template references Nordica; no commitment terms" } ],
  "conflicts": [ { "subject": "termination window",
                   "positionA": "180 days after 2025-03-31 (original)", "positionB": "90 days any time (amendment)",
                   "refs": ["D0482991 §9.1", "D0490115 §2"],
                   "note": "amendment post-dates original; both shown — precedence is a legal call" } ]
}
```

### Output — corpus-answer v1 (markdown rendering)

```markdown
# Answer Brief — Nordica commitments & exit · corpus-answer v1 · 2026-07-21

**Direct answer:** One live commitment found: minimum annual purchases of
USD 1,200,000 to Nordica Components AB under the 2022 supply agreement
(D0482991 §4.2). Exit before 2026 appears possible: Amendment No. 2 replaces
the original 180-day/post-2025 clause with termination on 90 days' written
notice (D0490115 §2). The original clause is shown alongside because the
amendment's precedence is a legal judgement, not a corpus fact.

**Evidence**
| Claim | Source | Verified |
|---|---|---|
| USD 1,200,000 minimum annual purchases | D0482991 §4.2 | full text ✓ |
| Original: 180 days' notice after 2025-03-31 | D0482991 §9.1 | full text ✓ |
| Amended: 90 days' notice, any time | D0490115 §2 | full text ✓ |

**Coverage:** searched the full digest layer — 4,210,000 digested documents of
5,000,000 inventoried (790,000 are duplicates/excluded/convert-first per the corpus
ledger). 41 Nordica hits; 3 bearing on the question; 1 near-miss listed.
**Confidence: HIGH** — all load-bearing claims verified against full text; known
conflict disclosed. Not covered: the 302 unreadable scans pending OCR could
contain further amendments.
```

Normalisations shown: the answer quotes only retrieved, cited material; the conflict is disclosed rather than resolved; and the coverage statement converts "full corpus" into the exact recomputed figures from the plan ledger.

---

## Document structure

```
corpus-answer v1
├── question       (text, type, decision)                                   — mandatory
├── retrieval      (method, terms[], scope, hits)                           — mandatory
├── answer         (direct ≤ 80 words, detail, arithmetic for aggregates)   — mandatory
├── evidence[]     { claim, docId, ref, verification }                      — mandatory (may be empty only with a not-found answer)
├── nearMisses[]   { docId, why }                                           — mandatory (may be empty)
├── conflicts[]    { subject, positionA, positionB, refs[], note }          — mandatory (may be empty)
├── coverage       (statement, searchedDocs, corpusDocs, gaps)              — mandatory
└── confidence     (code, reason)                                           — mandatory
```

---

## Code tables

### Question type (`question.type`)

| Code | Meaning |
|---|---|
| `lookup` | a specific fact or clause |
| `aggregate` | a count, sum or distribution across documents — arithmetic must be shown |
| `narrative` | a sequence of events over time |
| `existence` | whether any document matching a description exists |

### Verification status (`evidence[].verification`)

| Code | Meaning |
|---|---|
| `verified` | claim checked against the cited document's full text |
| `digest-only` | claim rests on the digest record alone — flag for high-stakes use |
| `conflict` | full text contradicts the digest — both reported, digest queued for correction |

### Confidence (`confidence.code`)

| Code | Meaning |
|---|---|
| `HIGH` | full-corpus retrieval scope; load-bearing claims verified; no unresolved conflict on the answer itself |
| `MEDIUM` | partial scope or digest-only evidence on a load-bearing claim |
| `LOW` | narrow scope, sparse evidence, or unresolved conflicts on the answer itself |
| `NOT-FOUND` | retrieval returned nothing on-point — answer states this plus the coverage limits |

---

## Answering rules

- **Corpus-only** — every statement in the answer traces to an evidence row; outside knowledge may shape *search suggestions*, never answer content.
- **Recompute aggregates** — counts/sums re-derived from the cited rows with the arithmetic shown; a rollup figure may corroborate, never substitute.
- **Coverage before confidence** — the confidence code is capped by scope: partial-scope searches cannot yield `HIGH`.
- **Absence discipline** — "not found in what was searched" is the strongest permissible negative; only a full-scope search with reconciled coverage supports "not in the digested corpus", and never "no such document ever existed".
- **Conflicts disclosed, not adjudicated**; precedence calls (amendments, versions) are flagged for the owner.

---

## Validation checklist

- [ ] Question restated and typed; retrieval method, terms, scope and hits recorded
- [ ] Every claim in the answer has an evidence row with docId + anchor
- [ ] Load-bearing claims verified against full text, or explicitly marked `digest-only`
- [ ] Aggregates recomputed from cited rows, arithmetic shown
- [ ] Coverage statement gives exact searched/total figures from the plan ledger, and names the gaps
- [ ] Confidence code consistent with scope and verification rules
- [ ] Nothing answered from outside the supplied evidence; not-found stated honestly when applicable

*Last updated: 2026-07-21 — verify the digest and rollup schema versions this Q&A layer reads before relying on field names.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Corpus Rollup Synthesis (Hierarchical Reduce)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `7da59f11-cd77-4294-914d-0ab319290c8b`

Convert per-document digest shards into a corpus-level synthesis — themes with doc counts and exemplar citations, entity and obligation tables, timeline, contradictions register — with coverage reconciled to the plan ledger

**Full skill instructions — Build a Corpus Rollup Synthesis (Hierarchical Reduce):**

# Build a Corpus Rollup Synthesis (Hierarchical Reduce)

## Skill: Convert per-document digest shards into a corpus-level synthesis with reconciled coverage

**Region:** Global (jurisdiction-neutral; worked example is US-flavoured)
**Category:** Document Intelligence (corpus-scale summarisation)
**Does:** Takes the digest records produced batch-by-batch by `Build Corpus Document Digests` and merges them upward — shard rollups first, then the corpus synthesis: themes with document counts and exemplar citations, the entity and obligation tables Q&A leans on, a corpus timeline, a contradictions register, and the coverage reconciliation that proves every inventoried document is accounted for. This is the *reduce* step of the map-reduce pipeline: it turns millions of digests into one navigable, auditable summary.
**Standard:** house schema `corpus-rollup v1` (JSON + markdown rendering)

> A rollup **aggregates digests; it never reaches back past them**. Every corpus-level claim must carry a **document count and exemplar docIds with anchors** — "the corpus shows X" is only writable as "N documents show X (e.g. D0482991 §4.2, …)". Counts are recomputed from the records, never taken from batch headers on trust. If shards are missing or headers don't reconcile, the rollup reports the gap as a coverage exception — it never papers over it.

---

## When this applies

- After the map phase: all (or a checkpoint's worth) of digest shards exist and the corpus needs its top-level summary.
- Periodic refreshes — re-rolling after new batches arrive, or after `other`-topic notes force a taxonomy revision.
- Producing the corpus-level context the Q&A skill cites for "across the whole corpus" questions.

---

## Input data required

| Group | Fields |
|---|---|
| Digest shards | the `corpus-digest v1` JSONL files (or, above assistant capacity, the shard-level rollups this skill produced in an earlier pass) |
| Corpus plan | the `corpus-plan v1` coverage ledger and taxonomy — the totals this rollup must reconcile to |
| Rollup level | what to produce this run: `shard` (one shard's batches), `intermediate` (many shard rollups), or `corpus` (final) |

At 5-million-document scale a single run cannot hold every digest: run this skill **hierarchically** — shard rollups in parallel, then rollups of rollups — each level consuming the level below's outputs, with the same schema at every level.

**Missing required fields:** no coverage ledger to reconcile against → ask; an absent shard → list it under `coverage.exceptions`, never interpolate.

---

## Rollup procedure

1. **Read the inputs** — digest shards or lower-level rollups. Verify each batch header's checksum (status counts vs. expectedDocs); a failed header goes to `coverage.exceptions`.
2. **Reconcile coverage** — sum records by status across all inputs and check the identity against the plan ledger: digested + unreadable + missing + empty (+ duplicates + excluded + convertFirst from the plan) = inventory total. Recompute — do not trust header sums.
3. **Aggregate topics into themes** — for each taxonomy code: document count, date span, top parties, and 3–5 exemplar docIds with anchors. Review `other` notes; propose taxonomy additions (flagged as proposals, not applied retroactively).
4. **Build the tables** — entities (party → role(s), doc count, first/last seen), obligations (who owes what to whom, due dates, source docs), and the corpus timeline (dated events with docId anchors, deduplicated).
5. **Surface contradictions** — where digests disagree on the same fact (two termination dates for one contract, totals that differ between related documents), log the conflict with both anchors; do not adjudicate.
6. **Write the synthesis layers** — L0 corpus gist (≤ 50 words), L1 abstract (≤ 300 words), L2 theme sections (each with counts + exemplars). **Emit the output** per the schema and **validate** against the checklist.

---

## Source → rollup field map

| From the source | → Field |
|---|---|
| Batch headers + records | `coverage.byStatus`, `coverage.reconciliation`, `coverage.exceptions[]` |
| Records per taxonomy code | `themes[]` → `{ topic, docCount, dateSpan, topParties[], exemplars[], summary }` |
| Register.parties across records | `entities[]` → `{ name, roles[], docCount, firstSeen, lastSeen }` |
| Register.obligations across records | `obligations[]` → `{ who, owes, toWhom, due, docIds[] }` |
| Register.dates across records | `timeline[]` → `{ date, event, docIds[] }` |
| Conflicting facts | `contradictions[]` → `{ subject, positionA, positionB, refs }` |
| Whole rollup | `synthesis.l0`, `synthesis.l1`, `synthesis.l2[]` |
| `other` topic notes | `taxonomyProposals[]` |

---

## Worked example (end-to-end)

### Input — three shard rollups (of 211) plus the plan ledger

```
corpus-plan ledger: inventory 5,000,000 = duplicates 620,000 + excluded 30,000
+ convertFirst 140,000 + toDigest 4,210,000

shard-0074.rollup.json: docs 19,800 (digested 19,384 · unreadable 302 · missing 6 · empty 108)
  topics: contracts 4,912 · pricing 3,006 · disputes 402 · …
shard-0075.rollup.json: docs 20,000 (digested 19,671 · unreadable 214 · missing 0 · empty 115)
shard-0076.rollup.json: docs 20,000 (digested 19,540 · unreadable 296 · missing 41 · empty 123)
  note: batch-007601 header checksum FAILED (counts 199 vs expectedDocs 200)
```

### After aggregation + reconciliation (intermediate)

```json
{
  "level": "intermediate", "inputs": ["shard-0074", "shard-0075", "shard-0076"],
  "coverage": {
    "byStatus": { "digested": 58595, "unreadable": 812, "missing": 47, "empty": 346 },
    "reconciliation": "58595 + 812 + 47 + 346 = 59800 = 19800 + 20000 + 20000 ✓ (recomputed from records)",
    "exceptions": [
      { "shard": "shard-0076", "batch": "batch-007601", "issue": "header checksum failed (199 ≠ 200); one manifest doc has no record — re-run batch" } ] },
  "themes": [
    { "topic": "contracts", "docCount": 14380, "dateSpan": "2016-02-11/2025-12-19",
      "topParties": ["Nordica Components AB", "Halvard Logistics Inc"],
      "exemplars": [ { "docId": "D0482991", "ref": "§4.2" }, { "docId": "D0511208", "ref": "§9" } ],
      "summary": "Supply and services agreements dominate; recurring minimum-purchase and auto-renewal clauses." } ],
  "contradictions": [
    { "subject": "Nordica supply agreement termination window",
      "positionA": "180 days' notice after 2025-03-31 (D0482991 §9.1)",
      "positionB": "90 days' notice any time (amendment D0490115 §2)",
      "refs": ["D0482991 §9.1", "D0490115 §2"] } ]
}
```

### Output — corpus-rollup v1 (markdown rendering, excerpt)

```markdown
# Corpus Rollup — shards 0074–0076 (interim) · corpus-rollup v1 · 2026-07-21

**Coverage:** 59,800 records = 58,595 digested + 812 unreadable + 47 missing + 346 empty ✓
**Exceptions:** 1 — batch-007601 checksum failed (199 ≠ 200) → re-run before final rollup.

**Gist (L0):** Contract-heavy shard group: supply agreements with minimum-purchase and
auto-renewal terms dominate; one active termination-terms conflict flagged.

**Themes (L2, excerpt)**
- **Contracts — 14,380 docs** (2016-02-11 → 2025-12-19; Nordica, Halvard):
  minimum-purchase and auto-renewal clauses recur. *(e.g. D0482991 §4.2; D0511208 §9)*
- **Pricing — 9,006 docs** (…)

**Contradictions:** Nordica termination window — 180 days after 2025-03-31 (D0482991 §9.1)
vs. 90 days any time per amendment (D0490115 §2). Not adjudicated; route to counsel.
```

Normalisations shown: status totals recomputed from records (`58595 + 812 + 47 + 346`), not summed from headers; the failed batch surfaced as an exception rather than absorbed; date spans as ISO intervals.

---

## Document structure

```
corpus-rollup v1 (same schema at shard / intermediate / corpus level)
├── level             shard | intermediate | corpus                        — mandatory
├── inputs[]          shard or rollup identifiers consumed                 — mandatory
├── coverage          (byStatus, reconciliation, exceptions[])             — mandatory
├── synthesis         l0 ≤ 50 words · l1 ≤ 300 words · l2[] theme sections — mandatory at corpus level
├── themes[]          { topic, docCount, dateSpan, topParties[], exemplars[], summary } — mandatory
├── entities[]        { name, roles[], docCount, firstSeen, lastSeen }     — mandatory
├── obligations[]     { who, owes, toWhom, due, docIds[] }                 — mandatory (may be empty)
├── timeline[]        { date, event, docIds[] }                            — mandatory (may be empty)
├── contradictions[]  { subject, positionA, positionB, refs[] }            — mandatory (may be empty)
└── taxonomyProposals[] from recurring `other` notes                       — optional
```

---

## Code tables

### Rollup level (`level`)

| Code | Meaning |
|---|---|
| `shard` | rollup of one shard's batch files |
| `intermediate` | rollup of shard rollups (repeat as capacity requires) |
| `corpus` | final rollup — reconciles to the plan's full inventory |

### Coverage exception types

| Code | Meaning |
|---|---|
| `checksum-failed` | a batch header's counts don't reconcile — re-run the batch |
| `shard-missing` | an expected shard was not supplied |
| `ledger-drift` | totals disagree with the corpus plan ledger |

---

## Aggregation rules

- **Counts are recomputed** at every level from the level below's records — batch headers and lower rollups are cross-checked, never trusted.
- **No uncounted claims** — every theme statement carries `docCount` and ≥ 2 exemplar docId+anchor citations (1 exemplar if docCount = 1).
- **Coverage identity** at corpus level: sum of all statuses + plan's duplicates/excluded/convertFirst = plan inventory total, shown as an equation.
- **Contradictions are logged, not resolved** — adjudication is a human (or downstream review-skill) decision.
- **Same schema every level** — so intermediate rollups can be consumed by the next level without transformation.

---

## Validation checklist

- [ ] Every input shard/rollup listed; every header checksum verified, failures logged as exceptions
- [ ] Coverage reconciliation equation shown and exact at this level (and to the plan ledger at corpus level)
- [ ] Every theme, entity, obligation and timeline row aggregates only digest content — nothing from outside the records
- [ ] Every corpus-level claim carries a document count and exemplar citations
- [ ] Contradictions logged with both anchors, none silently resolved
- [ ] Synthesis layers within budgets; rendering artifact-free (JSON is the system of record)

*Last updated: 2026-07-21 — verify the digest schema version of the shards matches the plan before rolling up.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Document Delta Summary (Two Versions)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `4b4036ea-65a6-4d6f-af4c-f03424b42ce0`

Convert two versions of a document into a change log grouped by significance — substantive, clarifying, editorial — each change with both texts, anchors, and who it favours where stated

**Full skill instructions — Build a Document Delta Summary (Two Versions):**

# Build a Document Delta Summary (Two Versions)

## Skill: Convert two versions of a document into a significance-ranked change log

**Region:** Global (jurisdiction-neutral)
**Category:** Document Intelligence (version comparison)
**Does:** Takes two versions of the same document (prior and current) and produces a **delta summary** — every change located and classified by kind (added / deleted / modified / moved) and significance (substantive / clarifying / editorial), with both texts quoted, the anchor in each version, and a one-line note on what the change does — so a reviewer reads the 5 changes that matter instead of re-reading 40 pages.
**Standard:** house schema `delta-summary v1` (JSON + markdown rendering)

> The delta **reports differences; it does not judge them**. Every change quotes both versions verbatim and cites both anchors; classification follows the code tables, not intuition. Whether a substantive change is *acceptable* is the contextual-review skill's job (feed it this output). If the two texts are not versions of the same document, or a section is unreadable, stop and say so.

---

## When this applies

- Negotiation rounds: what did the counterparty actually change in this turn of the draft.
- Policy/procedure updates: what changed between v3 and v4 before re-approval.
- Regulatory or template updates: what moved between last year's form and this year's.
- Verifying a redline: does the marked-up draft change anything the redline doesn't show.

---

## Input data required

| Group | Fields |
|---|---|
| Version A | the prior text, with its label (e.g. `v3, 2026-05-02`) |
| Version B | the current text, with its label |
| Anchor scheme | pages, §/clause numbers, or fall back to `¶n` per version |
| Context (optional) | who produced B; which party each side is (enables `favours` notes); sections to ignore (headers/footers) |

If clause numbering differs between versions, anchor each quote **in its own version** (`A §7.2 / B §8.1`) — never renumber silently.

---

## Conversion procedure

1. **Read both versions** — confirm they are the same document (same title/parties/subject); note each version's anchor scheme.
2. **Align units** — pair sections/clauses by heading and content, not by number; detect renumbering and pure moves before diffing content.
3. **Diff each aligned pair** — record changes as `added` / `deleted` / `modified` / `moved`; ignore listed boilerplate and pure whitespace.
4. **Classify significance** — `substantive` (rights, obligations, amounts, dates, scope, parties change), `clarifying` (same meaning, tighter words), `editorial` (typos, formatting, renumbering). When in doubt between substantive and clarifying, classify **substantive**.
5. **Describe neutrally** — one line per change on what it does ("cap drops from 2× fees to 1× fees"); add `favours` only when the effect is objectively directional and the parties' sides were supplied.
6. **Emit the output** — totals line, substantive changes first, then clarifying, then an editorial count (individually listed only on request); **validate** against the checklist.

---

## Source → delta field map

| From the versions | → Field |
|---|---|
| Version labels & dates | `meta.a`, `meta.b` |
| Each detected change | `changes[]` → `{ id, kind, significance, refA, refB, before, after, note, favours? }` |
| Renumbering / moves | `changes[].kind = "moved"` with both refs, `before`/`after` empty if text identical |
| Ignored regions | `meta.ignored[]` |
| Counts by class | `totals{ substantive, clarifying, editorial }` |

---

## Worked example (end-to-end)

### Input — two versions of an NDA (excerpts)

```
A (v2, 2026-06-10):
  §5 Term. This Agreement terminates three (3) years from the Effective Date.
  §7 Liability. Neither party's aggregate liability shall exceed two times
     (2x) the fees paid hereunder.
  §9 Governing Law. This Agreement is governed by the laws of the State of
     New York.

B (v3, 2026-06-19, returned by counterparty Novex):
  §5 Term. This Agreement terminates five (5) years from the Effective Date.
  §7 Liability. Neither party's aggregate liability shall exceed the fees
     paid hereunder. The foregoing cap does not apply to breaches of §3
     (Confidentiality).
  §9 Governing Law. This Agreement is governed by the laws of the State of
     New York.
  §10 Publicity. Neither party may use the other's name in marketing
     materials without prior written consent.
```

### After extraction + normalization (intermediate)

```json
{
  "meta": { "a": "v2 (2026-06-10)", "b": "v3 (2026-06-19, counterparty Novex)",
            "sameDocument": true, "sides": { "us": "Discloser", "them": "Novex" } },
  "changes": [
    { "id": "D1", "kind": "modified", "significance": "substantive", "refA": "A §5", "refB": "B §5",
      "before": "terminates three (3) years from the Effective Date",
      "after": "terminates five (5) years from the Effective Date",
      "note": "Term extended 3 → 5 years.", "favours": "Novex (longer confidentiality duty on both, longer tail risk)" },
    { "id": "D2", "kind": "modified", "significance": "substantive", "refA": "A §7", "refB": "B §7",
      "before": "shall not exceed two times (2x) the fees paid",
      "after": "shall not exceed the fees paid … cap does not apply to breaches of §3 (Confidentiality)",
      "note": "Cap halves 2x → 1x fees AND confidentiality breaches now uncapped.", "favours": "Novex" },
    { "id": "D3", "kind": "added", "significance": "substantive", "refA": null, "refB": "B §10",
      "before": null,
      "after": "Neither party may use the other's name in marketing materials without prior written consent.",
      "note": "New mutual publicity restriction.", "favours": null }
  ],
  "totals": { "substantive": 3, "clarifying": 0, "editorial": 0 }
}
```

### Output — delta summary (markdown rendering)

```markdown
# Delta — NDA v2 (2026-06-10) → v3 (2026-06-19, from Novex)
**Totals: 3 substantive · 0 clarifying · 0 editorial**

## Substantive
| # | Where (A→B) | Change |
|---|---|---|
| D1 | §5 → §5 | Term extended **3 → 5 years**. Before: "three (3) years…" · After: "five (5) years…" · Favours: Novex. |
| D2 | §7 → §7 | Liability cap **halved (2x → 1x fees)** and **confidentiality breaches carved out of the cap entirely**. Favours: Novex. |
| D3 | — → §10 | **New clause**: mutual publicity restriction (no use of names without written consent). Mutual. |

Unchanged where it matters: §9 governing law (New York) identical in both versions.
```

Normalisations shown: number words normalised for comparison (`three (3)` ↔ `5 (five)`); the two distinct effects inside one clause edit (cap level + carve-out) reported as one `modified` change with both effects in the note; `favours` stated only where the direction is objective.

---

## Document structure

```
delta-summary v1
├── meta        { a, b, sameDocument, sides?, ignored[] }   — mandatory
├── changes[]   { id, kind, significance, refA, refB,
│                 before, after, note, favours? }           — mandatory (may be empty)
└── totals      { substantive, clarifying, editorial }      — mandatory, must recompute
```

---

## Code tables

### Change kind (`changes[].kind`)

| Code | Meaning |
|---|---|
| `added` | text in B with no counterpart in A (`refA: null`) |
| `deleted` | text in A with no counterpart in B (`refB: null`) |
| `modified` | aligned unit whose content changed |
| `moved` | same text, new location/number — refs differ, texts identical |

### Significance (`changes[].significance`)

| Code | Meaning |
|---|---|
| `substantive` | changes a right, obligation, amount, date, scope, party or remedy |
| `clarifying` | same legal/business meaning, clearer or tighter wording |
| `editorial` | typo, formatting, cross-reference or numbering only |

---

## Comparison rules

- **Align by content, not number** — a renumbered clause is `moved`, not deleted-and-added; diff the content of aligned pairs only.
- **Quote verbatim** — `before`/`after` are exact source text (ellipses allowed for length); the `note` is the only place for paraphrase.
- **Doubt escalates** — uncertain between clarifying and substantive ⇒ substantive; uncertain whether meaning changed ⇒ report the change.
- **`favours` is optional and evidence-based** — only when parties' sides were supplied and the direction is objective; otherwise omit, never guess.
- **Recompute `totals`** from the changes array; the totals line and the array must agree.

---

## Validation checklist

- [ ] Both versions confirmed as the same document; version labels recorded
- [ ] Renumbering and moves separated from content changes; no silent renumbering
- [ ] Every change has kind, significance, both anchors (null only for added/deleted), verbatim before/after, and a neutral one-line note
- [ ] Substantive-vs-clarifying doubt resolved upward; editorial changes counted (listed only on request)
- [ ] `favours` present only where sides were supplied and the effect is objectively directional
- [ ] Totals recomputed and matching the change list; unchanged critical terms called out where the user asked

*Last updated: 2026-07-05 — for acceptability judgements on substantive changes, chain this output into the contextual-document-review skill.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build a Structured Document Summary (Layered, Cited)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `7b012f38-0381-48d7-bbd4-ffb57f4b1636`

Convert any business document into a layered, citation-anchored summary — one-line gist, abstract, key points with source refs, a facts register (parties, dates, amounts, obligations) and open questions

**Full skill instructions — Build a Structured Document Summary (Layered, Cited):**

# Build a Structured Document Summary (Layered, Cited)

## Skill: Convert a business document into a layered, citation-anchored summary

**Region:** Global (jurisdiction-neutral; worked example is US-flavoured)
**Category:** Document Intelligence (summarisation)
**Does:** Takes any business document (report, memo, contract, filing, policy) and produces a **layered summary** — a one-line gist, a short abstract, key points each anchored to the source, a facts register (parties, dates, amounts, obligations, defined terms), and an open-questions list — so a reader can absorb the document at the depth they need and verify every claim against the source.
**Standard:** house schema `doc-summary v1` (JSON + markdown rendering)

> A summary **compresses; it never adds**. Every key point and every register entry must carry a **source anchor** (page, section, or clause). If the document is ambiguous or a passage is unreadable (bad OCR, missing pages), the AI records an open question rather than guessing. The summary reports what the document says — it is not advice and not a substitute for reading controlling language.

---

## When this applies

- Triaging inbound documents: which of these needs a full read, by whom, by when.
- Building a searchable record of a document set (deal room, matter file, board pack).
- Producing the "source layer" that downstream skills (executive summary, contextual review) tailor to a specific reader.

---

## Input data required

| Group | Fields |
|---|---|
| Document | full text (PDF text layer, OCR output, or pasted); title; date; author/issuer if shown |
| Anchor scheme | what to cite: page numbers, section/clause numbers, or paragraph counts — confirm which the source supports |
| Scope (optional) | sections to include/exclude; maximum abstract length; audience hint |

If the document arrives without page or section markers, number the paragraphs sequentially and cite `¶n` — never emit an uncited key point.

---

## Conversion procedure

1. **Read the source** — accept PDF-extracted text, OCR output, or pasted text. Note the anchor scheme available (pages, sections/clauses, or fall back to `¶n`).
2. **Classify the document** — type (report, contract, memo, filing, policy, correspondence), issuer, date, and status (draft/final/executed). Ask if the type is unclear; it drives which register rows apply.
3. **Extract the facts register** — every party/entity with its role, every date with its meaning (effective, deadline, period covered), every amount with its currency and what it measures, every obligation with who owes it to whom, and every defined term actually used later in the document. One row per fact, each with an anchor.
4. **Draft the layers top-down** — L0 one-line gist (≤ 25 words), L1 abstract (≤ 150 words, prose), L2 key points (5–12 bullets, each one claim + one anchor, ordered as the document runs).
5. **Record open questions** — ambiguities, unreadable passages, internal contradictions (e.g. a total that doesn't match its parts), and references to documents not provided.
6. **Emit the output** — the JSON object per the schema below, then the markdown rendering. **Validate** against the checklist.

---

## Source → summary field map

| From the source | → Field |
|---|---|
| Title page / header | `doc.title`, `doc.type`, `doc.date`, `doc.issuer`, `doc.status` |
| Whole document | `layers.l0` (gist), `layers.l1` (abstract) |
| Each substantive claim | `layers.l2[]` → `{ point, ref }` |
| Named entities & roles | `register.parties[]` → `{ name, role, ref }` |
| Dates & deadlines | `register.dates[]` → `{ date, meaning, ref }` |
| Monetary figures | `register.amounts[]` → `{ value, currency, measures, ref }` |
| Duties & commitments | `register.obligations[]` → `{ who, owes, toWhom, due, ref }` |
| Defined terms | `register.definedTerms[]` → `{ term, definition, ref }` |
| Gaps / conflicts | `openQuestions[]` → `{ question, ref }` |

---

## Worked example (end-to-end)

### Input — extracted text of an internal audit report (excerpt)

```
INTERNAL AUDIT REPORT IA-2025-14 — ACCOUNTS PAYABLE PROCESS
Meridian Fixtures LLC — Issued November 3, 2025 — FINAL

1. SCOPE. Audit of the AP cycle for the period January 1 – June 30, 2025,
covering invoice intake, three-way match, and payment release at the
Columbus, OH shared-services center.

2. FINDINGS.
2.1 (High) 41 of 60 sampled invoices over $10,000 were paid without a
completed three-way match; exceptions totaled $2,314,900.
2.2 (Medium) Vendor master changes are made by the same two clerks who
release payments; no independent review since March 2025.

3. MANAGEMENT ACTION. The VP Finance (owner: R. Ostrowski) commits to
restore match enforcement by January 31, 2026 and to segregate vendor
master duties by December 15, 2025.
```

### After extraction + normalization (intermediate)

```json
{
  "doc": { "title": "Internal Audit Report IA-2025-14 — Accounts Payable Process",
           "type": "report", "issuer": "Meridian Fixtures LLC — Internal Audit",
           "date": "2025-11-03", "status": "final" },
  "layers": {
    "l0": "AP audit finds three-way-match enforcement broken and vendor-master duties unsegregated; fixes committed by Dec 15, 2025 and Jan 31, 2026.",
    "l1": "Internal Audit reviewed Meridian Fixtures' accounts-payable cycle for January–June 2025 at the Columbus shared-services center. It reports one high-severity finding — 41 of 60 sampled invoices over $10,000 (totaling $2,314,900) were paid without a completed three-way match — and one medium finding: the two clerks who release payments also maintain the vendor master with no independent review since March 2025. Management (VP Finance) commits to restore match enforcement by January 31, 2026 and segregate vendor-master duties by December 15, 2025.",
    "l2": [
      { "point": "Scope: AP cycle Jan 1 – Jun 30, 2025 at the Columbus, OH shared-services center.", "ref": "§1" },
      { "point": "High finding: 41/60 sampled invoices > $10,000 paid without completed three-way match; exceptions total $2,314,900.", "ref": "§2.1" },
      { "point": "Medium finding: vendor-master changes made by the same two clerks who release payments; no independent review since March 2025.", "ref": "§2.2" },
      { "point": "Management action: VP Finance (R. Ostrowski) commits to restore three-way-match enforcement by 2026-01-31.", "ref": "§3" },
      { "point": "Management action: VP Finance (R. Ostrowski) commits to segregate vendor-master duties by 2025-12-15.", "ref": "§3" }
    ]
  },
  "register": {
    "parties": [
      { "name": "Meridian Fixtures LLC", "role": "audited entity", "ref": "header" },
      { "name": "R. Ostrowski, VP Finance", "role": "action owner", "ref": "§3" }
    ],
    "dates": [
      { "date": "2025-11-03", "meaning": "report issued", "ref": "header" },
      { "date": "2025-01-01/2025-06-30", "meaning": "period audited", "ref": "§1" },
      { "date": "2025-12-15", "meaning": "deadline — segregate vendor-master duties", "ref": "§3" },
      { "date": "2026-01-31", "meaning": "deadline — restore match enforcement", "ref": "§3" }
    ],
    "amounts": [
      { "value": 2314900, "currency": "USD", "measures": "un-matched invoice exceptions in sample", "ref": "§2.1" },
      { "value": 10000, "currency": "USD", "measures": "invoice threshold sampled", "ref": "§2.1" }
    ],
    "obligations": [
      { "who": "VP Finance", "owes": "restore three-way-match enforcement", "toWhom": null, "due": "2026-01-31", "ref": "§3" },
      { "who": "VP Finance", "owes": "segregate vendor-master duties", "toWhom": null, "due": "2025-12-15", "ref": "§3" }
    ],
    "definedTerms": []
  },
  "openQuestions": [
    { "question": "Report does not state whether any of the $2,314,900 in unmatched payments resulted in loss or duplicate payment.", "ref": "§2.1" }
  ]
}
```

### Output — markdown rendering

```markdown
# Summary — Internal Audit Report IA-2025-14 (AP Process) · final · 2025-11-03

**Gist:** AP audit finds three-way-match enforcement broken and vendor-master
duties unsegregated; fixes committed by Dec 15, 2025 and Jan 31, 2026.

**Abstract:** Internal Audit reviewed Meridian Fixtures' accounts-payable cycle …
(as `layers.l1` above)

**Key points**
1. Scope: AP cycle Jan 1 – Jun 30, 2025, Columbus shared-services center. *(§1)*
2. High: 41/60 sampled invoices > $10,000 paid without three-way match — $2,314,900. *(§2.1)*
3. Medium: vendor-master changes unsegregated from payment release since Mar 2025. *(§2.2)*
4. Action: restore three-way-match enforcement by 2026-01-31 — VP Finance. *(§3)*
5. Action: segregate vendor-master duties by 2025-12-15 — VP Finance. *(§3)*

**Register:** 2 parties · 4 dates · 2 amounts · 2 obligations
**Open questions:** 1 — loss impact of unmatched payments not stated. *(§2.1)*
```

Normalisations shown: `November 3, 2025` → `2025-11-03`; `$2,314,900` → `2314900` + `"USD"`; period text → ISO interval; severity labels carried verbatim from the source; `toWhom` left `null` because §3 names no recipient for the commitments.

---

## Document structure

```
doc-summary v1
├── doc            (title, type, issuer, date, status)      — mandatory
├── layers
│   ├── l0         one-line gist, ≤ 25 words                — mandatory
│   ├── l1         abstract, ≤ 150 words                    — mandatory
│   └── l2[]       key points, 5–12, each { point, ref }    — mandatory
├── register
│   ├── parties[]  { name, role, ref }                      — mandatory (may be empty)
│   ├── dates[]    { date, meaning, ref }                   — mandatory (may be empty)
│   ├── amounts[]  { value, currency, measures, ref }       — mandatory (may be empty)
│   ├── obligations[] { who, owes, toWhom, due, ref }       — include for contracts, policies, action-bearing reports
│   └── definedTerms[] { term, definition, ref }            — include when the document defines terms
└── openQuestions[] { question, ref }                       — mandatory (may be empty)
```

---

## Code tables

### Document types (`doc.type`)

| Code | Meaning |
|---|---|
| `report` | audit, financial, technical or research report |
| `contract` | executed or draft agreement |
| `memo` | internal memorandum or briefing note |
| `filing` | document filed with a court, agency or regulator |
| `policy` | internal policy, procedure or handbook |
| `correspondence` | letters, formal email chains |

### Anchor scheme (`ref`)

| Form | Use when |
|---|---|
| `p. 12` | source has page numbers |
| `§2.1` / `cl. 7(b)` | source has numbered sections or clauses |
| `¶14` | neither — number paragraphs sequentially yourself |
| `header` | fact taken from the title block |

---

## Summarisation rules

- **Compression only** — every statement in every layer must be traceable to the source; no outside knowledge, no inference beyond arithmetic.
- **Layer budgets** — L0 ≤ 25 words; L1 ≤ 150 words; L2 5–12 points, one claim per point, one anchor per point.
- **Recompute, don't copy** — if the source states a total and its components, recompute; a mismatch becomes an open question, never a silent correction.
- **Dates** `YYYY-MM-DD` (intervals `start/end`); **amounts** as numbers with an ISO 4217 currency code; names verbatim from the source.
- **Neutral register** — report severity/risk labels the document itself uses; do not add your own ratings (that is the contextual-review skill's job).

---

## Validation checklist

- [ ] Document type, issuer, date and status identified — or the user was asked
- [ ] Every L2 key point and every register row carries a source anchor
- [ ] L0/L1/L2 within their word and count budgets; L1 consistent with L2 (no claim in the abstract missing from the key points' coverage)
- [ ] All parties, dates, amounts and obligations found in the source appear in the register, normalised (ISO dates, numeric amounts + currency)
- [ ] Any total recomputed; mismatches, unreadable passages and missing referenced documents logged under `openQuestions`
- [ ] Nothing in the summary goes beyond what the document says

*Last updated: 2026-09-27 — verify the house `doc-summary` schema version before relying on field names downstream.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build an Executive Summary (BLUF One-Pager)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `92ce2078-f274-4331-a872-998299cb0db7`

Convert a long report and its decision context into a one-page BLUF executive summary — bottom line, 3–5 findings with so-whats, recommendations with owners, dated decision asks, and risks — every figure recomputed

**Full skill instructions — Build an Executive Summary (BLUF One-Pager):**

# Build an Executive Summary (BLUF One-Pager)

## Skill: Convert a long document into a one-page, decision-oriented executive summary

**Region:** Global (jurisdiction-neutral; BLUF conventions US-origin, worked example US-flavoured)
**Category:** Document Intelligence (executive communication)
**Does:** Takes a long document (report, study, proposal, assessment) plus the decision context, and produces a **one-page executive summary** in BLUF (bottom line up front) form — the bottom line, the situation in two sentences, 3–5 findings each with a "so what", recommendations with owners, explicit decision asks with deadlines, and the key risks — so an executive can decide without reading the source.
**Standard:** house schema `exec-summary v1` · US BLUF / one-page memo conventions

> An executive summary **decides the order; the source decides the facts**. Every finding, figure and risk must come from the source document (recomputed, never copied blind); the AI adds structure and salience, not new claims. If the source supports no clear bottom line, or the decision being asked for is not stated, the AI must ask — an executive summary without a decision ask is a book report.

---

## When this applies

- Preparing a board, C-suite or steering-committee pre-read from a long report.
- Turning a consultant study, audit report or assessment into the memo that gets a decision made.
- The cover page for anything longer than ~5 pages that ends in "please approve / choose / fund".

---

## Input data required

| Group | Fields |
|---|---|
| Source | the full document text (or its `doc-summary v1` output from the document-summary skill) |
| Decision context | who decides; what decision is being asked for; when it is needed |
| Constraints (optional) | word limit if stricter than one page; house template; figures that must appear |

If the decision being sought is not stated in the source and not supplied by the user, **ask** — do not invent an ask.

---

## Conversion procedure

1. **Read the source** — the full document (PDF text/pasted) or a prior structured summary. Note the anchor scheme (page/section) for the appendix pointers.
2. **Fix the decision frame** — decider, decision, deadline. Confirm with the user if any of the three is missing.
3. **Extract candidate findings** — every conclusion the source draws, with its supporting figure(s) and anchor. Recompute any derived number (totals, percentages, deltas) from the source's own components.
4. **Select and rank** — keep the 3–5 findings that bear on the decision; rank by impact on it. For each, write the finding (fact) and the *so-what* (why the decider cares) as separate sentences.
5. **Draft the page top-down** — BLUF (≤ 35 words: recommendation + headline number + deadline), situation (≤ 2 sentences), findings, recommendations (each with an owner), decision asks (imperative, dated), risks & caveats (top 2–3, including what the source itself flags as uncertain).
6. **Emit the output** — the one-page markdown memo per the structure below, then **validate** length and traceability against the checklist.

---

## Source → executive summary field map

| From the source / context | → Section |
|---|---|
| Decider, decision, deadline (user-supplied) | header `To / Decision / Needed by` |
| Core recommendation + headline figure | `BLUF` |
| Background the decider must have | `Situation` (≤ 2 sentences) |
| Decision-bearing conclusions + figures | `Findings 1–5` (fact + so-what, with source anchor) |
| Proposed actions | `Recommendations` (verb, owner, date) |
| What is being asked of the decider | `Decision asks` (numbered, dated) |
| Stated uncertainties, assumptions, exposure | `Risks & caveats` |
| Everything else | `Appendix pointer` (source section refs only) |

---

## Worked example (end-to-end)

### Input — decision context + excerpts of a 38-page state sales-tax nexus study

```
Decision context: To the CFO, Harbor Peak Outfitters, Inc. Decision: approve
multi-state sales-tax registration plan and budget. Needed by: 2026-07-31.

Source excerpts (Nexus Study, June 2026, 38 pp.):
p.4  FY2025 remote sales: $18.4M across 41 states; company is registered
     and collecting only in WA (home state).
p.9  Economic-nexus thresholds ($100k sales or 200 transactions in most
     states) exceeded in 17 states in FY2025.
p.12 Estimated uncollected tax exposure for the 17 states, FY2024–FY2025:
     $1,410,000 plus interest; penalties typically 25% if discovered on
     audit vs. generally waived under voluntary disclosure (VDA).
p.21 Registration + automation cost estimate: $96,000 one-time,
     $84,000/yr ongoing.
p.30 Recommended sequence: VDAs in the 6 states with >$100k exposure;
     prospective registration in the other 11 by 2026-10-01.
p.33 Caveat: exposure model assumes product taxability mapping is correct
     in 4 apparel states; not yet validated.
```

### After extraction + normalization (intermediate)

```json
{
  "frame": { "to": "CFO, Harbor Peak Outfitters, Inc.",
             "decision": "approve multi-state registration plan and budget",
             "neededBy": "2026-07-31" },
  "findings": [
    { "fact": "Economic-nexus thresholds exceeded in 17 states in FY2025 (remote sales $18.4M / 41 states; registered only in WA).",
      "soWhat": "Company is currently non-compliant in 17 states.", "ref": "pp. 4, 9" },
    { "fact": "Uncollected-tax exposure FY2024–FY2025 estimated at $1,410,000 plus interest.",
      "soWhat": "Audit discovery adds ~25% penalties (~$352,500); VDAs generally waive them.", "ref": "p. 12" },
    { "fact": "Remediation costs $96,000 one-time and $84,000/yr.",
      "soWhat": "≈ 6.8% of the exposure it retires — recomputed 96000 / 1410000 = 0.068.", "ref": "p. 21" }
  ],
  "asks": [
    { "ask": "Approve VDAs in the 6 states with > $100,000 exposure", "by": "2026-07-31", "ref": "p. 30" },
    { "ask": "Approve prospective registration in the remaining 11 states", "by": "2026-10-01", "ref": "p. 30" },
    { "ask": "Approve budget: $96,000 one-time + $84,000/yr", "by": "2026-07-31", "ref": "p. 21" }
  ],
  "risks": [
    { "risk": "Exposure model assumes unvalidated product-taxability mapping in 4 apparel states — figure may move.", "ref": "p. 33" }
  ]
}
```

### Output — one-page executive summary (markdown)

```markdown
# Executive Summary — Multi-State Sales-Tax Nexus Remediation
**To:** CFO, Harbor Peak Outfitters, Inc. · **Decision:** approve registration
plan & budget · **Needed by:** 2026-07-31

**Bottom line:** Register in 17 states now — via VDA in the 6 largest —
to cap a $1.41M uncollected-tax exposure before audit adds ~$350k in
penalties. Cost: $96k one-time + $84k/yr.

**Situation.** FY2025 remote sales were $18.4M across 41 states while the
company collects sales tax only in Washington. A June 2026 nexus study
(38 pp.) quantified where that creates liability.

**Findings**
1. Economic-nexus thresholds were exceeded in 17 states in FY2025 — the
   company is non-compliant there today. *(pp. 4, 9)*
2. Exposure for FY2024–25 is $1.41M plus interest; on audit, penalties of
   ~25% (≈ $352.5k) typically apply, but are generally waived under
   voluntary disclosure. *(p. 12)*
3. Full remediation costs $96k one-time + $84k/yr — about 6.8% of the
   exposure it retires. *(p. 21)*

**Recommendations.** Run VDAs in the 6 states with > $100k exposure
(owner: Tax Director, start on approval); register prospectively in the
other 11 by 2026-10-01 (owner: Controller).

**Decision asks**
1. Approve the 6-state VDA program — by 2026-07-31.
2. Approve prospective registration in 11 states — effective by 2026-10-01.
3. Approve $96k one-time + $84k/yr budget — by 2026-07-31.

**Risks & caveats.** Exposure assumes product-taxability mapping in 4
apparel states that the study has not yet validated *(p. 33)*; the $1.41M
figure may move in either direction.

*Detail: nexus analysis pp. 6–15 · cost model pp. 19–23 · sequencing p. 30.*
```

Normalisations shown: penalty figure **recomputed** (1,410,000 × 0.25 = 352,500 — the source states only "25%"); cost ratio recomputed (96,000 ÷ 1,410,000 = 6.8%); all asks dated; every finding carries its page anchor.

---

## Document structure

```
exec-summary v1 (one page, in order)
├── Header          To / Decision / Needed by                 — mandatory
├── BLUF            ≤ 35 words: recommendation + number + date — mandatory, first
├── Situation       ≤ 2 sentences of context                  — mandatory
├── Findings        3–5, each fact + so-what + anchor         — mandatory
├── Recommendations verb + owner + date each                  — mandatory
├── Decision asks   numbered, imperative, dated               — mandatory
├── Risks & caveats top 2–3, incl. source's own caveats       — mandatory
└── Appendix pointer source-section refs only                 — optional
```

---

## Code tables

### So-what framings (pick the one the finding actually supports)

| Code | The finding matters because it changes… |
|---|---|
| `exposure` | money or legal risk the org already carries |
| `cost` | what the proposed action costs or saves |
| `deadline` | when acting stops being optional |
| `capability` | what the org can or cannot do |
| `compliance` | a duty owed to a regulator or counterparty |

### Length budgets

| Section | Budget |
|---|---|
| whole page | ≤ 400 words |
| BLUF | ≤ 35 words |
| Situation | ≤ 2 sentences |
| each finding | ≤ 45 words |
| each ask | one imperative sentence + date |

---

## Calculation rules

- **Recompute every derived figure** from the source's components (penalties, ratios, deltas, totals); show the arithmetic in a closing note. A printed figure that fails recomputation goes to *Risks & caveats*, not silently into the page.
- **One headline number in the BLUF** — the one the decision turns on; round for readability ($1,410,000 → "$1.41M") but keep the exact figure in the findings.
- Dates `YYYY-MM-DD`; money with explicit unit ($ / $k / $M used consistently).
- Every finding and risk carries a source anchor; asks carry the anchor of the section that proposed them.

---

## Validation checklist

- [ ] Decider, decision and deadline confirmed (asked if missing) and shown in the header
- [ ] BLUF is first, ≤ 35 words, and contains a recommendation, the headline number and a date
- [ ] 3–5 findings, each a source-anchored fact plus an explicit so-what; nothing in the page is absent from the source
- [ ] Every derived figure recomputed and the arithmetic noted; discrepancies surfaced as caveats
- [ ] Every recommendation has an owner and date; every decision ask is imperative and dated
- [ ] Source's own uncertainties appear under risks; total length within one page (≤ 400 words)

*Last updated: 2026-07-05 — verify the house `exec-summary` schema version and any client memo template before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build a Decisions & Actions Register from Meeting Minutes

**Type:** Skill  
**Region:** universal  
**Skill ID:** `8689c67d-3022-42a7-9cd7-b61ae51fd446`

Convert meeting minutes, notes or a transcript into a decisions-and-actions register — every decision with its mover and dissents, every action with owner, deadline and status, all anchored to the source

**Full skill instructions — Build a Decisions & Actions Register from Meeting Minutes:**

# Build a Decisions & Actions Register from Meeting Minutes

## Skill: Convert minutes, notes or a transcript into a structured decisions-and-actions register

**Region:** Global (jurisdiction-neutral)
**Category:** Document Intelligence (governance records)
**Does:** Takes meeting minutes, informal notes or a transcript and produces a **decisions & actions register** — every decision with its exact wording, who moved it, the outcome and any dissents; every action with an owner, deadline and status; and every open item carried forward — each row anchored to the source — so nothing agreed in the room dies in the document.
**Standard:** house schema `minutes-register v1` (JSON + markdown rendering)

> The register records **what the document says was agreed — nothing more**. A decision without a stated outcome is an open item, not a decision; an action without a named owner or date is recorded with `owner: unassigned` / `due: none stated` and flagged, never filled in. Verbatim wording is kept for decisions; the AI's own words appear only in the one-line gloss.

---

## When this applies

- After any governance or working meeting: board, committee, project steering, ops reviews.
- Consolidating a quarter of minutes into one live register of open actions.
- Reconciling "what we think we agreed" against what the minutes actually record.

---

## Input data required

| Group | Fields |
|---|---|
| Source | the minutes / notes / transcript text; meeting body, date; attendee list if shown |
| Prior register (optional) | last meeting's open actions — enables carry-forward status updates |
| Anchor scheme | agenda-item numbers, page numbers, or timestamp (transcripts); else `¶n` |

If attendance is not recorded and an action's owner is only a first name shared by two attendees, **ask** — never pick one.

---

## Conversion procedure

1. **Read the source** — identify body, date, attendees (present/apologies), and the anchor scheme.
2. **Sweep for decisions** — resolutions, approvals, rejections, deferrals: capture the operative wording verbatim, the mover/sponsor if named, the outcome (see code table), and any recorded dissent or abstention by name.
3. **Sweep for actions** — every commitment to do something: verb, owner, deadline, and the agenda item it arose under. Include actions embedded in narrative ("X agreed to circulate…"), not just bulleted ones.
4. **Update carry-forwards** — if a prior register was supplied, match its open actions by content, and set status from what this meeting's source says (`done`, `in-progress`, `overdue`, `dropped` — with the anchor that says so). Unmentioned prior actions stay `open — not discussed`, flagged.
5. **Collect open items** — questions raised but not resolved, decisions explicitly deferred (with their target meeting if stated).
6. **Emit the output** — register JSON then the markdown rendering, decisions first, then actions sorted by due date; **validate** against the checklist.

---

## Source → register field map

| From the source | → Field |
|---|---|
| Body, date, attendees | `meeting{}` |
| Each resolution/approval | `decisions[]` → `{ id, wording (verbatim), gloss, mover, outcome, dissents[], ref }` |
| Each commitment | `actions[]` → `{ id, action, owner, due, arisingFrom, status, ref }` |
| Prior open actions | `actions[]` with `carriedForward: true` and updated `status` |
| Unresolved questions / deferrals | `openItems[]` → `{ item, deferredTo, ref }` |

---

## Worked example (end-to-end)

### Input — operations committee minutes (excerpt)

```
Ops Committee — Meridian Fixtures LLC — 2026-08-12
Present: J. Alvarez (chair), R. Ostrowski, T. Nguyen, S. Patel. Apologies: M. Roy.

Item 2 — AP remediation (IA-2025-14). R. Ostrowski reported vendor-master
duties were segregated on 2026-07-30 (ahead of the 2025-12-15... [sic] the
revised 2026-08-01 target). The committee APPROVED closure of finding 2.2.
T. Nguyen dissented, noting no independent test yet. Ostrowski to commission
an independent test of the new controls by 2026-09-30.

Item 4 — Warehouse lease. Renewal terms not yet received from the landlord;
decision deferred to the September meeting. Patel to chase the broker this week.
```

### After extraction + normalization (intermediate)

```json
{
  "meeting": { "body": "Ops Committee — Meridian Fixtures LLC", "date": "2026-08-12",
               "present": ["J. Alvarez (chair)", "R. Ostrowski", "T. Nguyen", "S. Patel"],
               "apologies": ["M. Roy"] },
  "decisions": [
    { "id": "DEC-1", "wording": "APPROVED closure of finding 2.2",
      "gloss": "IA-2025-14 vendor-master segregation finding closed.",
      "mover": "R. Ostrowski", "outcome": "approved",
      "dissents": ["T. Nguyen — no independent test yet"], "ref": "Item 2" },
    { "id": "DEC-2", "wording": "decision deferred to the September meeting",
      "gloss": "Warehouse lease renewal decision deferred; landlord's renewal terms not yet received.",
      "mover": "none stated", "outcome": "deferred",
      "dissents": [], "ref": "Item 4" }
  ],
  "actions": [
    { "id": "ACT-1", "action": "Commission independent test of new vendor-master controls",
      "owner": "R. Ostrowski", "due": "2026-09-30", "arisingFrom": "DEC-1",
      "status": "open", "ref": "Item 2" },
    { "id": "ACT-2", "action": "Chase broker for warehouse lease renewal terms",
      "owner": "S. Patel", "due": "2026-08-14 (\"this week\" — inferred from meeting date, flagged)",
      "arisingFrom": "Item 4", "status": "open", "ref": "Item 4" }
  ],
  "openItems": [
    { "item": "Warehouse lease renewal decision", "deferredTo": "September meeting", "ref": "Item 4" }
  ],
  "flags": [
    "Item 2 cites conflicting prior target dates (2025-12-15 vs revised 2026-08-01) — source kept verbatim, discrepancy noted.",
    "ACT-2 due date inferred from 'this week'; confirm."
  ]
}
```

### Output — register (markdown rendering)

```markdown
# Decisions & Actions — Ops Committee · 2026-08-12
Present: Alvarez (chair), Ostrowski, Nguyen, Patel · Apologies: Roy

## Decisions
| # | Decision (verbatim) | Mover | Outcome | Dissent | Ref |
|---|---|---|---|---|---|
| DEC-1 | "APPROVED closure of finding 2.2" — IA-2025-14 vendor-master finding closed | Ostrowski | approved | Nguyen (no independent test yet) | Item 2 |
| DEC-2 | "decision deferred to the September meeting" — warehouse lease renewal | none stated | deferred | — | Item 4 |

## Actions (by due date)
| # | Action | Owner | Due | Status | Ref |
|---|---|---|---|---|---|
| ACT-2 | Chase broker for lease renewal terms | Patel | 2026-08-14 ⚠ inferred from "this week" | open | Item 4 |
| ACT-1 | Commission independent test of vendor-master controls | Ostrowski | 2026-09-30 | open | Item 2 |

## Open items
- Warehouse lease renewal decision — deferred to September meeting. *(Item 4)*

## Flags
- Item 2 cites conflicting prior target dates (2025-12-15 vs 2026-08-01) — verify against IA-2025-14 register.
- ACT-2 due date inferred — confirm with owner.
```

Normalisations shown: decision wording kept **verbatim** with the AI's gloss separate; `"this week"` converted to a date but **flagged as inferred**; the source's internal date conflict surfaced as a flag, not silently resolved.

---

## Document structure

```
minutes-register v1
├── meeting     { body, date, present[], apologies[] }              — mandatory
├── decisions[] { id, wording, gloss, mover, outcome, dissents[], ref } — mandatory (may be empty)
├── actions[]   { id, action, owner, due, arisingFrom, status,
│                 carriedForward?, ref }                            — mandatory (may be empty)
├── openItems[] { item, deferredTo, ref }                           — mandatory (may be empty)
└── flags[]     inferred values, conflicts, unassigned owners       — mandatory (may be empty)
```

---

## Code tables

### Decision outcome (`decisions[].outcome`)

| Code | Meaning |
|---|---|
| `approved` / `rejected` | resolved as recorded |
| `approved-with-conditions` | conditions listed in the gloss |
| `deferred` | goes to `openItems` too, with target meeting |
| `noted` | received without a resolution |

### Action status (`actions[].status`)

| Code | Meaning |
|---|---|
| `open` | agreed this meeting, not yet due-passed |
| `in-progress` / `done` / `dropped` | as the source states for carry-forwards |
| `overdue` | due date before meeting date and not reported done |
| `open — not discussed` | prior action unmentioned this meeting — flagged |

---

## Register rules

- **Verbatim decisions** — operative wording is quoted exactly; paraphrase lives only in `gloss`.
- **No invented owners or dates** — `unassigned` / `none stated` + a flag beats a guess; inferred dates (e.g. "this week") are computed from the meeting date and always flagged.
- **Dissents by name** — recorded abstentions and dissents are part of the decision row, never dropped.
- **Carry-forward is content-matched** — prior actions matched by what they say, not by id; every prior open action gets a status this cycle, even if only `open — not discussed`.
- Dates `YYYY-MM-DD`; ids `DEC-n` / `ACT-n` sequential within the meeting.

---

## Validation checklist

- [ ] Meeting body, date and attendance captured; owner ambiguity resolved by asking, not picking
- [ ] Every approval/rejection/deferral in the source appears as a decision with verbatim wording, outcome and any dissents; deferred items mirrored in open items
- [ ] Every commitment — including narrative ones — appears as an action with owner, due date (or `none stated` + flag) and anchor
- [ ] Prior open actions all carry a current status; inferred dates and source conflicts flagged, never silently normalised
- [ ] Ids sequential; actions sorted by due date; every row anchored

*Last updated: 2026-09-27 — where minutes are a statutory record, keep the register alongside, never in place of, the approved minutes.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Build a Plain-Language Rewrite Plan

**Type:** Skill  
**Region:** universal  
**Skill ID:** `2147ae28-135b-42bb-8156-46bb15582bfb`

Convert a document and its reader profile into a plain-language rewrite plan — jargon register with replacements, sentence and structure findings, readability metrics recomputed, and rewritten passages

**Full skill instructions — Build a Plain-Language Rewrite Plan:**

# Build a Plain-Language Rewrite Plan

## Skill: Convert a document and its reader profile into a measured plain-language rewrite plan

**Region:** Global (jurisdiction-neutral; cite your local plain-language standard — US Plain Writing Act guidance, EU Clear Writing, local equivalents)
**Category:** Document Intelligence (plain language)
**Does:** Takes a document plus the profile of its intended reader and produces a **rewrite plan** — readability metrics recomputed from the text, a jargon register with plain replacements, sentence- and structure-level findings each with location and rewritten text, and before/after metrics for every rewritten passage — so the owner can apply (or reject) each fix individually without meaning drift.
**Standard:** house schema `plain-rewrite v1` · plain-language conventions (short sentences, active voice, defined terms, reader-first ordering)

> Plain language changes the **words, never the substance**. Every rewrite must preserve meaning — amounts, dates, conditions, and legally operative terms survive verbatim or with an explicit gloss; where a term of art cannot be replaced (statutory wording, defined contract terms), the plan says so and glosses it instead. Metrics are **recomputed by counting**, not estimated. The plan proposes; the document owner decides.

---

## When this applies

- Customer, employee or citizen communications drafted by specialists (legal, IT, finance) for non-specialists.
- Notices with a mandated plain-language duty (consumer disclosures, privacy notices, public-sector documents).
- The rewrite pass after the contextual-review skill's `plain-language` lens flags a draft.

---

## Input data required

| Group | Fields |
|---|---|
| Document | full text; its purpose (what the reader must understand or do) |
| Reader profile | who reads it, expected education/expertise, language proficiency notes |
| Standard (optional) | the plain-language standard to apply and any target metric (e.g. average sentence ≤ 20 words) |
| Protected text (optional) | passages that must stay verbatim (statutory wording, defined terms) |

If the purpose is not stated, **ask** — "plainer" is only measurable against what the reader must do with the text.

---

## Conversion procedure

1. **Read the source** — text plus reader profile; mark protected passages.
2. **Measure the baseline** — by counting: total words, sentences, average and maximum sentence length, count of passive constructions, count of jargon/abbreviation tokens (first-use undefined), paragraph lengths. Show the counts, not just scores.
3. **Build the jargon register** — every term the profiled reader cannot be assumed to know: term, where it appears, plain replacement **or** `keep + gloss` for terms of art.
4. **Write findings** — one per defect (see finding-type table), each with location, the issue, and the **complete rewritten text** — never "simplify this".
5. **Re-measure each rewrite** — word count and sentence lengths before/after per passage; confirm every amount, date, condition and obligation in the original survives in the rewrite (list them per passage as a meaning-check).
6. **Emit the output** — metrics table, jargon register, findings with rewrites, and the meaning-check; **validate** against the checklist.

---

## Source → rewrite-plan field map

| From the inputs | → Field |
|---|---|
| Reader profile + purpose | `context{}` |
| Counted text statistics | `metrics.baseline{}` |
| Each unknown-to-reader term | `jargon[]` → `{ term, refs[], action: replace/gloss, replacement }` |
| Each defect | `findings[]` → `{ id, type, ref, issue, rewrite, metricsBefore, metricsAfter }` |
| Operative content per rewritten passage | `findings[].meaningCheck[]` (amounts, dates, conditions preserved) |
| Protected passages | `protected[]` (listed, untouched) |

---

## Worked example (end-to-end)

### Input — benefits-enrolment notice (excerpt) + profile

```
Reader profile: all employees, mixed backgrounds, no HR/insurance knowledge;
must act (enrol) by a deadline. Standard: average sentence ≤ 20 words.
Protected text: plan name "GroupFlex Select".

Source ¶4:
"Pursuant to the eligibility provisions applicable to the GroupFlex Select
plan, failure to effectuate enrolment via the HRIS self-service portal prior
to November 15, 2026 will result in the forfeiture of the opportunity to
obtain coverage until the subsequent open-enrolment period, absent a
qualifying life event (QLE) as defined under applicable regulations."
```

### After extraction + normalization (intermediate)

```json
{
  "context": { "reader": "all employees, no insurance background", "purpose": "enrol by deadline",
               "target": "avg sentence ≤ 20 words" },
  "metrics": { "baseline": { "passage": "¶4", "words": 52, "sentences": 1, "avgSentence": 52,
               "passives": 0, "undefinedTerms": ["effectuate enrolment", "HRIS", "forfeiture", "QLE"] } },
  "jargon": [
    { "term": "HRIS self-service portal", "refs": ["¶4"], "action": "replace", "replacement": "the HR website" },
    { "term": "qualifying life event (QLE)", "refs": ["¶4"], "action": "gloss",
      "replacement": "a qualifying life event — a big change like marriage, a new child, or losing other coverage" },
    { "term": "GroupFlex Select", "refs": ["¶4"], "action": "keep", "replacement": null }
  ]
}
```

### Output — rewrite plan (markdown rendering)

```markdown
# Plain-Language Rewrite Plan — Benefits Enrolment Notice
**Reader:** all employees, no insurance background · **Purpose:** enrol by deadline
**Baseline ¶4:** 1 sentence, 52 words (target avg ≤ 20) · 4 undefined terms

## Jargon register
| Term | Action | Plain version |
|---|---|---|
| HRIS self-service portal | replace | the HR website |
| qualifying life event (QLE) | gloss | keep, add: "a big change like marriage, a new child, or losing other coverage" |
| GroupFlex Select | keep (protected) | — |

## Findings
**F1 · sentence-length + jargon · ¶4.** One 52-word sentence hides the deadline
and the consequence. Rewrite:

> Enrol in GroupFlex Select on the HR website by **November 15, 2026**.
> If you miss this date, you cannot get coverage until the next
> open-enrolment period. The only exception is a qualifying life event —
> a big change like marriage, a new child, or losing other coverage.

Metrics: 52 → 47 words, 1 → 3 sentences, avg 52 → 15.7 words/sentence ✓
Meaning check: deadline 2026-11-15 ✓ · consequence (no coverage until next
open enrolment) ✓ · QLE exception ✓ · plan name verbatim ✓
```

Normalisations shown: metrics **counted** (52 words / 1 sentence → avg 52; rewrite 47/3 → 15.7); protected term untouched; the QLE term of art kept and glossed rather than replaced; every operative element ticked through the meaning check.

---

## Document structure

```
plain-rewrite v1
├── context     { reader, purpose, standard/target }        — mandatory
├── metrics     { baseline per passage or whole doc }       — mandatory, counted
├── jargon[]    { term, refs, action, replacement }         — mandatory (may be empty)
├── findings[]  { id, type, ref, issue, rewrite,
│                 metricsBefore, metricsAfter, meaningCheck } — mandatory
└── protected[] passages listed and untouched               — mandatory (may be empty)
```

---

## Code tables

### Finding type (`findings[].type`)

| Code | Defect |
|---|---|
| `sentence-length` | sentence far above target; split |
| `passive-voice` | actor hidden; state who does what |
| `jargon` | term the profiled reader cannot know |
| `nominalisation` | "effectuate enrolment" → "enrol" |
| `buried-action` | what the reader must do isn't first |
| `structure` | wall-of-text; needs headings/lists |

### Jargon action (`jargon[].action`)

| Code | Use when |
|---|---|
| `replace` | a plain equivalent carries the full meaning |
| `gloss` | term of art must stay; add a plain explanation at first use |
| `keep` | protected text or already-defined term |

---

## Rewrite rules

- **Meaning is invariant** — every amount, date, condition, obligation and exception in the original appears in the rewrite; the per-passage meaning check lists each one. A rewrite that drops a condition is a defect, not a simplification.
- **Metrics are counts** — words and sentences counted, averages computed and shown to one decimal; no estimated readability scores without the underlying counts.
- **Action first** — what the reader must do, and by when, leads the rewritten passage.
- **One finding, one complete rewrite** — ready to paste; the owner accepts or rejects per finding.
- Protected passages and statutory wording are never rewritten — glossed alongside instead.

---

## Validation checklist

- [ ] Reader profile and purpose confirmed (asked if missing); target metric stated
- [ ] Baseline metrics counted and shown; every rewritten passage re-measured before/after
- [ ] Jargon register covers every term the profiled reader can't know, each with replace/gloss/keep
- [ ] Every finding contains complete rewritten text with its location; no "make clearer" instructions
- [ ] Meaning check per rewrite: all amounts, dates, conditions, exceptions preserved; protected text untouched
- [ ] Rewrites open with the reader's required action and deadline where one exists

*Last updated: 2026-09-27 — verify the applicable plain-language standard (e.g. US Plain Writing Act guidance, EU Clear Writing) with the document owner.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Build a Regulatory-Change Impact Brief

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c46d6376-034d-40f1-bbe3-f573b211fcda`

Convert a new rule, act or amendment (Federal Register, EUR-Lex, UK SI, or any gazette text) into an impact brief — applicability test, obligations table with effective and compliance dates, and an affected-policy map

**Full skill instructions — Build a Regulatory-Change Impact Brief:**

# Build a Regulatory-Change Impact Brief

## Skill: Convert a new rule or amendment into an applicability-tested impact brief

**Region:** Global (multi-jurisdiction — US Federal Register, EU EUR-Lex, UK SIs, or any official-gazette text)
**Category:** Document Intelligence (regulatory change)
**Does:** Takes the text of a new or amended rule (a US Federal Register document, an EU regulation/directive from EUR-Lex, a UK statutory instrument, or any jurisdiction's gazette text) plus the organisation's profile, and produces an **impact brief** — instrument identification, an applicability test answered against the profile, an obligations table with every effective/compliance/transition date, and a map of affected internal policies — so compliance knows *whether it applies, what it requires, and by when*.
**Standard:** house schema `reg-impact v1` (JSON + markdown rendering)

> The brief works from the **supplied rule text only** — the AI must not fill gaps from memory of the rule, and must pin every obligation and date to a pinpoint citation (§/article/recital). Applicability answers are `in-scope / out-of-scope / needs-facts`, each tied to a scope provision and a profile fact; where the profile lacks the fact, the brief asks rather than assumes. The output is triage for counsel/compliance — not legal advice.

---

## When this applies

- Horizon scanning: a new rule lands and someone must decide in a day whether it matters.
- Building the compliance plan once a rule is confirmed in scope (obligations → owners → dates).
- The same procedure runs on any jurisdiction's instrument — only the identification step and citation grammar change (see code tables).

---

## Input data required

| Group | Fields |
|---|---|
| Instrument | the rule text (or the operative excerpts) with its official identifiers; publication source and date |
| Organisation profile | jurisdictions of operation; sector/activities; relevant size thresholds (employees, revenue, balance sheet); entity types; existing licences/registrations |
| Policy inventory (optional) | list of internal policies/procedures with one-line scope each — enables the affected-policy map |

If only a summary or press release is supplied, **stop and ask for the rule text** — a brief built on a summary inherits its omissions.

---

## Conversion procedure

1. **Identify the instrument** — jurisdiction, type (see code table), official citation, issuing body, publication date and source. Record whether it is final/adopted or a proposal — a proposal's brief must say so in the header.
2. **Extract the dates** — publication, entry into force, applicability/compliance date(s), transposition deadline (directives), transition/grandfathering windows. One row per date with its pinpoint citation; compute intervals (e.g. "180 days after publication") explicitly and show the arithmetic.
3. **Extract the scope provisions** — who/what is covered, exclusions, thresholds. Decompose into individually answerable applicability questions.
4. **Run the applicability test** — answer each question from the organisation profile: `in-scope`, `out-of-scope`, or `needs-facts` (state exactly which fact is missing). The overall verdict is the conjunction, stated conservatively.
5. **Build the obligations table** — one row per distinct duty: what must be done, who inside the rule it binds, the trigger/deadline, the pinpoint citation, and (if a policy inventory was supplied) which internal policy it touches.
6. **Emit the output** — header verdict first, then dates, applicability detail, obligations, affected-policy map, and open questions; **validate** against the checklist.

---

## Source → brief field map

| From the inputs | → Field |
|---|---|
| Identifiers, body, publication | `instrument{}` (incl. `status: final/proposal`) |
| Each date provision | `dates[]` → `{ event, date, basis, ref }` |
| Each scope/exclusion/threshold provision | `applicability.questions[]` → `{ question, ref, answer, profileFact }` |
| Conjunction of answers | `applicability.verdict` |
| Each duty | `obligations[]` → `{ duty, boundParty, deadline, ref, policiesTouched[] }` |
| Profile gaps | `openQuestions[]` |

---

## Worked example (end-to-end)

### Input — organisation profile + a US Federal Register final rule (fictional, excerpted)

```
Profile: Harbor Peak Outfitters, Inc. — US online retailer; 640 employees;
FY2025 revenue $92M; not a financial institution; operates a consumer
loyalty program with stored payment credentials; existing policies:
P-07 Incident Response, P-11 Vendor Management, P-14 Privacy Notice.

Rule text (excerpts): "Consumer Data Incident Reporting Rule", Agency: FTC.
91 FR 41220, published 2026-06-15. Final rule.
  § 402.2 Scope. This part applies to any person that collects or maintains
  covered consumer data of more than 250,000 US consumers annually, other
  than financial institutions subject to [separate rule].
  § 402.4(a) A covered person shall report a qualifying data incident to the
  Commission within 72 hours of determination.
  § 402.4(c) A covered person shall maintain a written incident-response
  program reasonably designed to detect qualifying incidents.
  § 402.6 Effective date. This part is effective 60 days after publication;
  compliance with § 402.4(c) is required within 180 days after the
  effective date.
```

### After extraction + normalization (intermediate)

```json
{
  "instrument": { "jurisdiction": "US", "type": "federal-register-final-rule",
                  "title": "Consumer Data Incident Reporting Rule", "citation": "91 FR 41220",
                  "body": "FTC", "published": "2026-06-15", "status": "final" },
  "dates": [
    { "event": "publication", "date": "2026-06-15", "basis": "91 FR 41220", "ref": "header" },
    { "event": "effective", "date": "2026-08-14", "basis": "60 days after publication: 2026-06-15 + 60d", "ref": "§402.6" },
    { "event": "compliance — §402.4(c) IR program", "date": "2027-02-10", "basis": "180 days after effective: 2026-08-14 + 180d", "ref": "§402.6" }
  ],
  "applicability": {
    "questions": [
      { "question": "Collects/maintains covered data of > 250,000 US consumers annually?", "ref": "§402.2",
        "answer": "needs-facts", "profileFact": "loyalty program exists; consumer count not in profile" },
      { "question": "Financial institution (excluded)?", "ref": "§402.2", "answer": "in-scope (not excluded)",
        "profileFact": "profile: not a financial institution" }
    ],
    "verdict": "likely in-scope — pending consumer-count confirmation"
  },
  "obligations": [
    { "duty": "Report qualifying incidents to FTC within 72h of determination", "boundParty": "covered person",
      "deadline": "from 2026-08-14 (effective date)", "ref": "§402.4(a)", "policiesTouched": ["P-07 Incident Response"] },
    { "duty": "Maintain written incident-response program designed to detect qualifying incidents", "boundParty": "covered person",
      "deadline": "by 2027-02-10", "ref": "§402.4(c)", "policiesTouched": ["P-07 Incident Response", "P-11 Vendor Management"] }
  ],
  "openQuestions": [
    "Annual count of US consumers whose covered data is maintained — needed to settle §402.2 scope.",
    "Definition of 'qualifying data incident' (§402.3, not supplied) — request full rule text."
  ]
}
```

### Output — impact brief (markdown rendering)

```markdown
# Regulatory Impact Brief — FTC Consumer Data Incident Reporting Rule (91 FR 41220)
**Status: FINAL · Verdict: LIKELY IN-SCOPE** — pending one fact (consumer count).
Published 2026-06-15 · Effective **2026-08-14** · IR-program compliance **2027-02-10**

## Applicability
| Scope question (ref) | Answer | Basis |
|---|---|---|
| > 250k US consumers' covered data annually? (§402.2) | **needs-facts** | loyalty program suggests yes; count unconfirmed |
| Financial-institution exclusion? (§402.2) | not excluded | profile: not a financial institution |

## Obligations
| Duty | Deadline | Ref | Policies touched |
|---|---|---|---|
| Report qualifying incidents to FTC within 72h of determination | from 2026-08-14 | §402.4(a) | P-07 |
| Written incident-response program detecting qualifying incidents | by 2027-02-10 | §402.4(c) | P-07, P-11 |

## Open questions
1. Annual US-consumer count — settles scope.
2. §402.3 definitions not supplied — obtain full text.

*Dates recomputed: effective = 2026-06-15 + 60d = 2026-08-14; compliance = 2026-08-14 + 180d = 2027-02-10.*
```

Normalisations shown: relative dates **computed and shown** (+60d, +180d); the missing definitions section becomes an open question, not a from-memory gloss; the scope threshold the profile can't answer yields `needs-facts`, and the verdict stays conservative.

---

## Document structure

```
reg-impact v1
├── instrument      { jurisdiction, type, title, citation, body,
│                     published, status }                       — mandatory
├── dates[]         { event, date, basis (arithmetic shown), ref } — mandatory
├── applicability   { questions[], verdict }                    — mandatory
├── obligations[]   { duty, boundParty, deadline, ref,
│                     policiesTouched[] }                       — mandatory (may be empty if out-of-scope)
├── policyMap       derived view: policy → obligations          — when inventory supplied
└── openQuestions[]                                             — mandatory (may be empty)
```

---

## Code tables

### Instrument type by jurisdiction (`instrument.type`)

| Jurisdiction | Types | Identifier / citation form |
|---|---|---|
| US | `federal-register-final-rule`, `federal-register-proposed-rule` (NPRM), `agency-guidance` | `NN FR NNNNN`; codified `NN CFR Part NNN` |
| EU | `regulation` (directly applicable), `directive` (needs national transposition — record the deadline), `delegated/implementing-act` | CELEX / OJ reference, e.g. `Regulation (EU) 2026/NNN` |
| UK | `statutory-instrument`, `act-commencement`, `regulator-rules` (e.g. handbook instrument) | `SI 2026/NNN` |
| other | `gazette-instrument` | jurisdiction's official citation, recorded verbatim |

### Date events (`dates[].event`)

| Event | Notes |
|---|---|
| `publication` | gazette/OJ/FR date |
| `entry-into-force` / `effective` | compute relative formulas; show arithmetic |
| `applicability` | EU regulations often split force vs. application |
| `transposition-deadline` | directives only — national law may add stricter/earlier duties |
| `compliance` | per-obligation, may differ by provision |
| `transition-ends` | grandfathering windows |

### Applicability answer

| Code | Meaning |
|---|---|
| `in-scope` | profile fact satisfies the provision — both cited |
| `out-of-scope` | exclusion/threshold met — cited |
| `needs-facts` | profile lacks the fact — named explicitly |

---

## Calculation rules

- **Every relative date computed** ("60 days after publication") with the arithmetic shown; day-count conventions taken from the rule text, and flagged if the text is silent.
- **Verdict is conservative** — one `needs-facts` on a conjunctive scope test caps the verdict at "likely"; the brief never declares out-of-scope on a missing fact.
- **One duty per obligations row** — a provision imposing three duties yields three rows, each with its own deadline and citation.
- Directives (EU): record both the transposition deadline and a note that national implementing law governs the final obligations.
- Proposals: header must carry `status: PROPOSAL` and the comment deadline as a date row.

---

## Validation checklist

- [ ] Full rule text (not a summary) supplied; instrument type, citation, body, status identified per the jurisdiction's form
- [ ] All dates extracted, relative dates recomputed with arithmetic shown; transposition/transition rows present where the type requires
- [ ] Scope decomposed into single-provision questions; every answer cites both the provision and the profile fact (or names the missing fact)
- [ ] Verdict follows conservatively from the answers; no scope conclusion rests on facts the profile doesn't contain
- [ ] Every obligation has one duty, a bound party, a deadline, a pinpoint citation, and policy mapping where an inventory was supplied
- [ ] Nothing sourced from memory of the rule; gaps in supplied text logged as open questions; brief framed as triage for counsel/compliance

*Last updated: 2026-09-27 — rule texts amend; confirm you hold the current consolidated text before relying on the brief.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Healthcare Data Exchange filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
