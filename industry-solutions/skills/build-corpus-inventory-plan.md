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
