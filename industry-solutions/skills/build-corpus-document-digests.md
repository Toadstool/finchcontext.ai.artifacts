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
