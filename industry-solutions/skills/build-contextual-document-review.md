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
