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
