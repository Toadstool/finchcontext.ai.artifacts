# Summarize a Court Filing or Opinion (US)

## Skill: Convert a US court filing or opinion into a structured case-file summary with triggered deadlines

**Region:** United States
**Category:** Legal — Disputes / Litigation Support (filing & opinion summarisation)
**Does:** Takes a US court document — complaint, motion, brief, order, or opinion — and produces a structured **filing summary**: caption data, procedural posture, the claims/arguments or holdings item by item with pinpoint cites, the relief sought or granted, and a **deadline register** for the response windows the filing triggers, computed only from rule inputs counsel confirms — so the matter team gets the substance and the clock in one page.
**Standard:** house schema `filing-summary v1` · US federal/state caption and citation conventions

> The summary reports what the document says, with pinpoint cites. **Deadlines are computed, never remembered**: the AI must ask counsel to confirm the applicable rule and period (FRCP/FRAP/local rules/state rules and any standing order) before computing any date, and must show the trigger + period + counting-method arithmetic for each. Characterising a holding's breadth, or whether an argument is winning, is counsel's work — the summary stays descriptive.

---

## When this applies

- New filing lands on the docket: the team needs substance + response clock the same day.
- Summarising an opinion for the client update or for a bank of rulings on an issue.
- Building the chronology entry (pairs with the investigation-chronology skill) and the matter-status report.

---

## Input data required

| Group | Fields |
|---|---|
| Document | full text of the filing/opinion (PDF text/pasted), including caption page and signature/date blocks |
| Docket context (optional) | case docket number confirmation, ECF stamp date if service/filing date differs from the document date |
| Deadline rules | for each response window to compute: the rule cite, the period, the counting method and any service-method additions — **confirmed by counsel**, not recalled |

If the user wants deadlines but supplies no rule inputs, list the response obligations as `deadline: rule input needed` — never compute from memory.

---

## Conversion procedure

1. **Read the caption block** — court, caption (parties and roles), case number, judge if shown, document title, filing/entry date (prefer the ECF stamp over the signature date and note both if they differ).
2. **Classify the document** — type (see code table) and posture: what stage the case is at and what this document does procedurally (initiates, responds, decides).
3. **Extract the substance, item by item** —
   - *Pleadings*: each count/claim — legal theory, against which defendant(s), core factual basis, pinpoint (¶¶).
   - *Motions/briefs*: each ground/argument with its pinpoint (pages/sections).
   - *Orders/opinions*: each ruling/holding — issue, disposition (granted/denied/in part), the court's stated reason in one sentence, pinpoint (slip op. pages).
4. **Extract the relief** — demanded (pleadings/motions) or granted/denied (orders), including amounts, injunctions, and conditions, verbatim where operative.
5. **Build the deadline register** — for each response obligation the document triggers: the trigger event and date, the counsel-confirmed rule and period, the counting arithmetic, and the resulting date — flagged `compute-pending` where rule input is missing.
6. **Emit the output** — header, posture, substance table, relief, deadline register, open questions; **validate** against the checklist.

---

## Source → summary field map

| From the document | → Field |
|---|---|
| Caption page | `caption{ court, parties[], caseNo, judge, docTitle, filed, ecf }` |
| Document character | `classification{ type, posture }` |
| Counts / arguments / holdings | `items[]` → `{ n, kind, statement, disposition?, ref }` |
| Prayer / conclusion / order text | `relief[]` → `{ sought/granted, description, amount?, ref }` |
| Response obligations + confirmed rules | `deadlines[]` → `{ obligation, trigger, rule, period, arithmetic, due, status }` |
| Ambiguities, missing pages | `openQuestions[]` |

---

## Worked example (end-to-end)

### Input — order on a motion to dismiss (excerpts) + counsel's rule input

```
UNITED STATES DISTRICT COURT, EASTERN DISTRICT OF PENNSYLVANIA
HARBOR PEAK OUTFITTERS, INC., Plaintiff, v. NOVEX SUPPLY CO., Defendant.
No. 2:26-cv-04412-JMR. MEMORANDUM AND ORDER on Defendant's Rule 12(b)(6) motion
to dismiss — filed July 1, 2026 (ECF 34).

p.6  Count I (breach of contract): motion DENIED. The complaint plausibly
     alleges breach of §4.2's testing warranty.
p.9  Count II (fraud): motion GRANTED; Count II is DISMISSED WITHOUT
     PREJUDICE for failure to plead with particularity under Rule 9(b).
     Plaintiff may amend within 21 days of this Order.
p.10 Defendant shall answer Count I within 14 days of this Order. SO ORDERED.

Counsel-confirmed rule inputs: both periods run from the order date
2026-07-01; count calendar days per FRCP 6(a); if the last day is a
weekend/holiday, roll to the next business day. No service-method additions
(ECF service).
```

### After extraction + normalization (intermediate)

```json
{
  "caption": { "court": "E.D. Pa.", "caseNo": "2:26-cv-04412-JMR",
               "parties": [ { "name": "Harbor Peak Outfitters, Inc.", "role": "Plaintiff" },
                            { "name": "Novex Supply Co.", "role": "Defendant" } ],
               "docTitle": "Memorandum and Order (mot. to dismiss)", "filed": "2026-07-01", "ecf": 34 },
  "classification": { "type": "order-opinion", "posture": "Rule 12(b)(6) motion decided; case proceeds on Count I" },
  "items": [
    { "n": 1, "kind": "holding", "statement": "Count I (breach of contract) — dismissal DENIED; §4.2 testing-warranty breach plausibly alleged.", "disposition": "denied", "ref": "slip op. p.6" },
    { "n": 2, "kind": "holding", "statement": "Count II (fraud) — DISMISSED WITHOUT PREJUDICE under Rule 9(b) particularity; leave to amend 21 days.", "disposition": "granted", "ref": "slip op. p.9" }
  ],
  "deadlines": [
    { "obligation": "Plaintiff: amended complaint (Count II)", "trigger": "order 2026-07-01",
      "rule": "per order, p.9 (confirmed)", "period": "21 days",
      "arithmetic": "2026-07-01 + 21d = 2026-07-22 (Wed, no roll)", "due": "2026-07-22", "status": "computed" },
    { "obligation": "Defendant: answer Count I", "trigger": "order 2026-07-01",
      "rule": "per order, p.10 (confirmed)", "period": "14 days",
      "arithmetic": "2026-07-01 + 14d = 2026-07-15 (Wed, no roll)", "due": "2026-07-15", "status": "computed" }
  ]
}
```

### Output — filing summary (markdown)

```markdown
# Filing Summary — Memorandum & Order (ECF 34) · filed 2026-07-01
*Harbor Peak Outfitters, Inc. v. Novex Supply Co.*, No. 2:26-cv-04412-JMR (E.D. Pa.)
**Type:** order/opinion · **Posture:** 12(b)(6) decided — case proceeds on Count I.

## Holdings
| # | Holding | Disposition | Ref |
|---|---|---|---|
| 1 | Count I (contract): plausibly alleges breach of §4.2 testing warranty | dismissal **denied** | p.6 |
| 2 | Count II (fraud): fails Rule 9(b) particularity; leave to amend | **dismissed w/o prejudice** | p.9 |

## Deadline register (rule inputs confirmed by counsel)
| Obligation | Trigger | Period | Arithmetic | Due |
|---|---|---|---|---|
| Def. answer to Count I | order 2026-07-01 | 14 d (order p.10) | 07-01 + 14d, no roll | **2026-07-15** |
| Pl. amended Count II | order 2026-07-01 | 21 d (order p.9) | 07-01 + 21d, no roll | **2026-07-22** |
```

Normalisations shown: `July 1, 2026` → `2026-07-01`; each deadline shows trigger + period + arithmetic + roll check; dispositions verbatim-equivalent with pinpoints; no assessment of the ruling's strength anywhere.

---

## Document structure

```
filing-summary v1
├── caption        court, parties+roles, caseNo, judge, docTitle,
│                  filed date (+ ECF no.)                      — mandatory
├── classification { type, posture }                           — mandatory
├── items[]        { n, kind, statement, disposition?, ref }   — mandatory
├── relief[]       { sought|granted, description, amount?, ref } — mandatory (may be empty)
├── deadlines[]    { obligation, trigger, rule, period,
│                    arithmetic, due, status }                 — mandatory (may be empty)
└── openQuestions[]                                            — mandatory (may be empty)
```

---

## Code tables

### Document type (`classification.type`)

| Code | Covers |
|---|---|
| `pleading` | complaint, answer, counterclaim, amended pleadings |
| `motion` | motions and supporting briefs |
| `opposition-reply` | response and reply briefs |
| `order-opinion` | orders, memoranda, opinions, judgments |
| `discovery-paper` | discovery motions, protective orders |
| `notice-stipulation` | notices, stipulations, joint submissions |

### Item kind / deadline status

| Code | Meaning |
|---|---|
| `claim` / `argument` / `holding` | per document type |
| `computed` | rule input confirmed; arithmetic shown |
| `compute-pending` | response obligation identified; rule input not yet supplied |

---

## Calculation rules

- **No remembered deadlines.** Every computed date rests on a counsel-confirmed rule cite + period + counting method (+ service additions); the arithmetic and weekend/holiday roll check are always shown. Missing input ⇒ `compute-pending`, never a guess.
- **ECF stamp beats signature date** for the trigger; where they differ, record both and flag.
- **Dispositions verbatim-equivalent** — "without prejudice", "in part", conditions on leave to amend are operative words and must survive intact.
- Amounts as numbers + `USD`; dates `YYYY-MM-DD`; party roles from the caption, short names allowed after first use.

---

## Validation checklist

- [ ] Caption block complete (court, parties/roles, case number, title, filed date/ECF); date conflicts flagged
- [ ] Document type and posture classified; every count/argument/holding itemised with a pinpoint cite and, for rulings, its exact disposition
- [ ] Relief captured with operative wording (amounts, conditions, with/without prejudice)
- [ ] Every deadline shows trigger, confirmed rule input, period, counting arithmetic and roll check — or is marked `compute-pending`; none computed from memory
- [ ] No strength/credibility assessment of claims, arguments or holdings anywhere
- [ ] Unreadable pages, missing exhibits, or docket mismatches logged as open questions

*Last updated: 2026-07-05 — local rules and standing orders vary; the deadline register is a draft for counsel's docketing system, not a substitute for it.*
