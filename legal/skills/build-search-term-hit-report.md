# Build a Search Term Hit Report (STR)

## Skill: Convert per-term search results into a negotiation-ready Search Term Hit Report

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — E-Discovery (Processing & Culling)
**Does:** Takes the per-term results of running negotiated keyword searches over a processed collection (hits, unique hits, hits with families) and produces a structured **Search Term Hit Report** — per-term and aggregate counts, over-broad-term flags, and the resulting review population — used to negotiate terms with opposing counsel and defensibly cull before review.
**Standard:** EDRM (Processing/Analysis) · FRCP 26(f) search-methodology disclosure · Sedona Conference search & retrieval guidance

> The AI does **not** run the searches — counts must come from the review platform's search-term report export. It organises, recomputes and sanity-checks the figures and drafts the negotiation notes. If a count is missing or two exports disagree, ask; never estimate a hit count.

---

## When this applies

- After processing/de-duplication, when proposed search terms have been run and the parties are negotiating the final term list under the ESI protocol.
- Re-running the report after each round of term revisions, to show the effect of narrowing (e.g. adding proximity connectors) on the review population.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, ESI protocol reference, negotiation round |
| Corpus | searchable population (docs after de-dup/NIST/date culling) |
| Per term | term string (with connectors), documents with hits, unique hits (documents hit by this term only), documents with hits **including families** |
| Aggregate | total documents hitting ≥1 term, and the same total including families (the review population) |
| Thresholds | over-broad flag threshold (e.g. term hits > 15% of corpus), agreed by counsel |

If unique-hit or family-inclusive counts were not exported, **ask** — they change the negotiation.

---

## Conversion procedure

1. **Read the source** — the platform's search-term report (CSV/JSON/pasted table).
2. **Extract per-term rows** — term text exactly as run (preserve connectors like `w/5`, wildcards); hits, unique hits, hits+families.
3. **Normalize** — terms in code formatting, counts as integers, rates as percentages of the searchable corpus (1 decimal).
4. **Compute** — per-term hit rate = hits ÷ corpus; flag any term over the agreed over-broad threshold; note that the aggregate review population is **not** the sum of per-term hits (documents hit multiple terms) — it must come from the platform's combined count, and the sum of unique hits must be ≤ the aggregate.
5. **Draft negotiation notes** — for each flagged term, a factual note (hit rate, unique contribution) supporting narrowing or defending retention.
6. **Emit the report** using the worked example as the template.
7. **Validate** against the checklist below.

---

## Source → STR field map

| From the source | → Report field |
|---|---|
| Matter name, negotiation round, ESI protocol reference | `matter.name`, `matter.round`, `matter.esiProtocolRef` |
| Searchable population | `corpus.searchableDocs` |
| Term string | `terms[].term` |
| Docs with hits | `terms[].hits` |
| Unique hits | `terms[].uniqueHits` |
| Hits incl. families | `terms[].hitsWithFamilies` |
| Combined ≥1-term count | `aggregate.docsWithAnyHit`, `aggregate.withFamilies` |
| Threshold | `thresholds.overBroadPct` → `terms[].flag` |
| *(computed)* Hit rate | `terms[].hitRatePct` |
| *(drafted)* Negotiation note per term | `terms[].note` |
| *(taken from the family-inclusive combined count)* Review population | `reviewPopulation` |

---

## Calculation rules

- **Hit rate** = `hits ÷ corpus.searchableDocs`, shown as a percentage to 1 decimal.
- **Over-broad flag**: hit rate > agreed threshold ⇒ `flag: "over-broad"`.
- **Consistency invariants** (recompute, flag violations):
  - `uniqueHits ≤ hits ≤ hitsWithFamilies` for every term;
  - `Σ uniqueHits ≤ aggregate.docsWithAnyHit ≤ Σ hits`;
  - `aggregate.docsWithAnyHit ≤ corpus.searchableDocs`.
- **Review population** = `aggregate.withFamilies` (the set actually promoted to review). Never derive it by summing per-term hits.

---

## Worked example (end-to-end)

### Input — platform search-term report

```
Matter "Project Atlas" — round 2, ESI Protocol §7 (search methodology), corpus 133,000 docs (post de-dup/NIST/date)
  "pricing w/5 (fix* OR align*)"   hits 4,120 | unique 1,890 | w/fam 6,300
  "rebate*"                        hits 22,600 | unique 9,400 | w/fam 30,150
  "atlas AND launch"               hits 2,480 | unique 610  | w/fam 3,890
  Combined ≥1 term: 27,900 docs; with families 38,400
  Over-broad threshold: 15% of corpus
```

### Output — Search Term Hit Report (JSON)

```json
{
  "matter": { "name": "Project Atlas", "round": 2, "esiProtocolRef": "ESI Protocol §7 (search methodology)" },
  "corpus": { "searchableDocs": 133000 },
  "thresholds": { "overBroadPct": 15.0 },
  "terms": [
    { "term": "pricing w/5 (fix* OR align*)", "hits": 4120, "uniqueHits": 1890,
      "hitsWithFamilies": 6300, "hitRatePct": 3.1, "flag": null,
      "note": "Targeted; retain as agreed." },
    { "term": "rebate*", "hits": 22600, "uniqueHits": 9400,
      "hitsWithFamilies": 30150, "hitRatePct": 17.0, "flag": "over-broad",
      "note": "17.0% of corpus exceeds the 15% threshold; propose narrowing, e.g. rebate* w/10 (program OR tier*)." },
    { "term": "atlas AND launch", "hits": 2480, "uniqueHits": 610,
      "hitsWithFamilies": 3890, "hitRatePct": 1.9, "flag": null,
      "note": "Low unique contribution (610); candidate for consolidation." }
  ],
  "aggregate": { "docsWithAnyHit": 27900, "withFamilies": 38400 },
  "reviewPopulation": 38400
}
```

Checks shown: hit rates 4,120 ÷ 133,000 = 3.1%; 22,600 ÷ 133,000 = 17.0% ⇒ flagged over the 15% threshold; 2,480 ÷ 133,000 = 1.9%. Invariants: each term's unique ≤ hits ≤ w/fam holds; Σ unique 11,900 ≤ combined 27,900 ≤ Σ hits 29,200; review population taken from the platform's family-inclusive combined count (38,400), not a sum of rows.

---

## Validation checklist

- [ ] Every proposed term appears exactly once, verbatim, with connectors preserved
- [ ] All counts copied from the platform export — nothing estimated; missing counts asked about
- [ ] Hit rates recomputed against the stated searchable corpus (1 decimal)
- [ ] `uniqueHits ≤ hits ≤ hitsWithFamilies` verified per term; violations flagged
- [ ] Aggregate bounds verified (`Σ unique ≤ combined ≤ Σ hits`, combined ≤ corpus)
- [ ] Over-broad flags applied at the agreed threshold; each flagged term has a factual negotiation note
- [ ] Review population = the platform's family-inclusive combined count, never a sum of per-term hits
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-07-11 — search syntax and family handling differ by platform (Relativity, Everlaw, Nuix); confirm how the export defines "unique" and "with families", and align thresholds and disclosure duties with the matter's ESI protocol before serving the report.*
