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
