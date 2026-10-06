# Agent: Universal Corpus Summarization & Q&A Agent

Complex, multi-step Corpus Summarization & Q&A process for Universal: the corpus-scale document-intelligence pipeline — inventory a large document corpus (thousands to millions of files) and cut the map-reduce plan, digest every batch into fixed-schema per-document records, roll the shards up into a corpus synthesis whose coverage reconciles to the plan ledger, and answer any question over the corpus with cited, coverage-qualified answer briefs. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Corpus Summarization & Q&A  
**Skill steps:** 4  
**Agent ID:** `c2260a6a-6e61-5a4f-ab4f-f734b8b22c47`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Corpus Summarization & Q&A cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Corpus Inventory & Map-Reduce Summarization Plan; Build Corpus Document Digests (Batch Map Summaries); Build a Corpus Rollup Synthesis (Hierarchical Reduce); Answer Questions Across a Document Corpus (Grounded Q&A Brief).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Corpus Inventory & Map-Reduce Summarization Plan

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

### Step 3: Build Corpus Document Digests (Batch Map Summaries)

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

### Step 4: Build a Corpus Rollup Synthesis (Hierarchical Reduce)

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

### Step 5: Answer Questions Across a Document Corpus (Grounded Q&A Brief)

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

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corpus Summarization & Q&A filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
