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
