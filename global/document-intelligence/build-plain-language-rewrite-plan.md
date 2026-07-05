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
  "metrics": { "baseline": { "passage": "¶4", "words": 55, "sentences": 1, "avgSentence": 55,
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
**Baseline ¶4:** 1 sentence, 55 words (target avg ≤ 20) · 4 undefined terms

## Jargon register
| Term | Action | Plain version |
|---|---|---|
| HRIS self-service portal | replace | the HR website |
| qualifying life event (QLE) | gloss | keep, add: "a big change like marriage, a new child, or losing other coverage" |
| GroupFlex Select | keep (protected) | — |

## Findings
**F1 · sentence-length + jargon · ¶4.** One 55-word sentence hides the deadline
and the consequence. Rewrite:

> Enrol in GroupFlex Select on the HR website by **November 15, 2026**.
> If you miss this date, you cannot get coverage until the next
> open-enrolment period. The only exception is a qualifying life event —
> a big change like marriage, a new child, or losing other coverage.

Metrics: 55 → 47 words, 1 → 3 sentences, avg 55 → 15.7 words/sentence ✓
Meaning check: deadline 2026-11-15 ✓ · consequence (no coverage until next
open enrolment) ✓ · QLE exception ✓ · plan name verbatim ✓
```

Normalisations shown: metrics **counted** (55 words / 1 sentence → avg 55; rewrite 47/3 → 15.7); protected term untouched; the QLE term of art kept and glossed rather than replaced; every operative element ticked through the meaning check.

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

*Last updated: 2026-07-05 — verify the applicable plain-language standard (e.g. US Plain Writing Act guidance, EU Clear Writing) with the document owner.*
