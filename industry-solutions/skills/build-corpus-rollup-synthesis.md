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
