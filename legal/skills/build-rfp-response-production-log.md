# Build an RFP Response & Production Log (FRCP 34)

## Skill: Convert document requests and production data into a request-by-request response and production log

**Region:** United States
**Category:** Legal — E-Discovery (Production tracking)
**Does:** Takes a set of served document requests (RFPs), the responses/objections taken to each, and the production-volume data (Bates ranges, dates, confidentiality), and produces a structured **RFP response & production log** — every request mapped to its response position, objections, produced Bates ranges and completion status — so counsel can certify what has been produced against what was asked.
**Standard:** FRCP 34(b)(2) (responses & objections, specificity) · FRCP 26(g) certification support

> The AI does **not** decide responsiveness or choose objections — positions must come from the served responses or counsel's instructions. It organises the mapping, checks Bates ranges against the production record, and flags gaps (requests with agreed production but no Bates range). If a response position or range is missing, ask; never infer that a request is complete.

---

## When this applies

- After responses/objections to an RFP set are served and rolling productions begin — maintained per production volume until the set is certified complete.
- Preparing a meet-and-confer on alleged deficiencies, a motion-to-compel response, or the final completeness certification.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, requesting/responding party, RFP set number, service and response dates |
| Per request | RFP number, request text (or summary), response position, objections raised, scope limits agreed |
| Productions | volume id, production date, Bates range(s), confidentiality designation, requests each volume answers |
| Status | per request: complete / rolling / withheld / no responsive documents |

If a request's position or an agreed narrowing is not stated, **ask** — do not default to "will produce".

---

## Conversion procedure

1. **Read the source** — the RFP set, the served responses & objections, and the production log (PDF text, CSV, or pasted).
2. **Extract per-request rows** — RFP number, a faithful one-line summary of the request, the response position, and each objection exactly as taken.
3. **Map productions** — attach to each request every production volume and Bates range produced in answer to it (a volume may answer many requests; a request may span volumes).
4. **Normalize** — Bates ranges as `PREFIX-######## – PREFIX-########` with fixed-width padding preserved; dates ISO `YYYY-MM-DD`; positions and statuses from the code tables.
5. **Compute** — per-request produced-document counts from the Bates ranges (end − start + 1 per range, summed, when each document carries one Bates number; see the calculation rules for page-numbered images); flag any request whose position is `produce` or `produce-as-limited` but has no Bates range; flag Bates ranges cited to a request but absent from the production record.
6. **Emit the log** using the worked example as the template.
7. **Validate** against the checklist below.

---

## Source → log field map

| From the source | → Log field |
|---|---|
| Matter, RFP set, responding party, service / response dates | `matter{}` |
| RFP number | `requests[].rfp` |
| Request text | `requests[].summary` |
| Response position | `requests[].position` |
| Objections | `requests[].objections[]` |
| Agreed narrowing | `requests[].scopeAgreed` |
| Volume / date / Bates | `productions[]`, `requests[].produced[]` |
| Confidentiality | `productions[].confidentiality` |
| Completion status | `requests[].status` |
| Computed counts (from the ranges) | `requests[].produced[].docs`, `requests[].producedDocs` |
| Computed totals and gap flags | `totals{}`, `flags[]` |

---

## Code tables

### Response positions (FRCP 34(b)(2))

| Code | Meaning |
|---|---|
| `produce` | Will produce responsive documents as requested |
| `produce-as-limited` | Will produce subject to stated objections / agreed narrowing |
| `withhold-objection` | Withholding based on objection (must state so per 34(b)(2)(C)) |
| `none-exist` | No responsive documents located after reasonable search |

### Request status

| Code | Meaning |
|---|---|
| `complete` | Production for this request certified complete |
| `rolling` | Production ongoing; further volumes expected |
| `withheld` | Documents withheld under objection or privilege |
| `no-docs` | No responsive documents |

---

## Calculation rules

- **Docs per Bates range** = last number − first number + 1 (same prefix and padding), valid when each document carries one Bates number; if images are numbered per page, that figure is pages, so take the document count from the production record and flag the difference; **per-request produced count** = Σ over its ranges.
- **Coverage flag**: `position` ∈ {`produce`, `produce-as-limited`} and `produced` empty ⇒ flag `no-production-yet` (blocking for a `complete` status).
- **Cross-check**: every Bates range cited under a request must fall inside a volume in `productions[]`; every volume must be cited by ≥1 request or flagged `unmapped-volume`.
- Recompute every count from the ranges; never copy a printed total.

---

## Worked example (end-to-end)

### Input — served responses + production log

```
Matter "Project Atlas" — Plaintiff's RFP Set 1 to Atlas Corp (served 2026-04-01, responded 2026-05-01)
  RFP 1: All documents re pricing communications with competitors, 2024–2025.
         Position: produce as limited (overbreadth objection; agreed: 3 custodians, 2024-01-01..2025-12-31)
  RFP 2: All board minutes referencing Project Atlas. Position: produce.
  RFP 3: All personnel files of the sales team. Position: withhold on objection (proportionality, privacy).
Productions: VOL001 2026-06-01 ATLAS-00000001–ATLAS-00004500 (Confidential; RFPs 1, 2)
             VOL002 2026-07-01 ATLAS-00004501–ATLAS-00006200 (Confidential; RFP 1)
  Within VOL001: RFP 2 (board minutes) = ATLAS-00000001–ATLAS-00000180; RFP 1 = ATLAS-00000181–ATLAS-00004500.
  RFP 1: rolling; RFP 2: complete.
```

### Output — RFP response & production log (JSON)

```json
{
  "matter": { "name": "Project Atlas", "set": "Plaintiff's RFP Set 1", "respondingParty": "Atlas Corp",
              "served": "2026-04-01", "responded": "2026-05-01" },
  "requests": [
    { "rfp": 1, "summary": "Pricing communications with competitors, 2024–2025",
      "position": "produce-as-limited",
      "objections": ["overbreadth"],
      "scopeAgreed": "3 custodians, 2024-01-01..2025-12-31",
      "produced": [
        { "volume": "VOL001", "bates": "ATLAS-00000181 – ATLAS-00004500", "docs": 4320 },
        { "volume": "VOL002", "bates": "ATLAS-00004501 – ATLAS-00006200", "docs": 1700 }
      ],
      "producedDocs": 6020, "status": "rolling" },
    { "rfp": 2, "summary": "Board minutes referencing Project Atlas",
      "position": "produce", "objections": [],
      "produced": [
        { "volume": "VOL001", "bates": "ATLAS-00000001 – ATLAS-00000180", "docs": 180 }
      ],
      "producedDocs": 180, "status": "complete" },
    { "rfp": 3, "summary": "Personnel files of the sales team",
      "position": "withhold-objection", "objections": ["proportionality", "privacy"],
      "produced": [], "producedDocs": 0, "status": "withheld" }
  ],
  "productions": [
    { "volume": "VOL001", "date": "2026-06-01", "bates": "ATLAS-00000001 – ATLAS-00004500",
      "confidentiality": "Confidential", "answers": [1, 2] },
    { "volume": "VOL002", "date": "2026-07-01", "bates": "ATLAS-00004501 – ATLAS-00006200",
      "confidentiality": "Confidential", "answers": [1] }
  ],
  "flags": [],
  "totals": { "requests": 3, "producedDocs": 6200, "openRolling": 1, "withheld": 1 }
}
```

Checks shown: VOL001 range count 4,500 − 1 + 1 = 4,500 split as 180 (RFP 2) + 4,320 (RFP 1); VOL002 6,200 − 4,501 + 1 = 1,700; total produced 180 + 4,320 + 1,700 = 6,200 matches the volume totals; RFP 3 withheld with the 34(b)(2)(C) statement preserved; no unmapped volumes, so `flags` is empty.

---

## Validation checklist

- [ ] Every RFP in the set appears exactly once with a faithful summary
- [ ] Response positions and objections copied from the served responses — never inferred
- [ ] Bates ranges normalised with padding preserved; dates ISO-normalised
- [ ] Per-range and per-request document counts recomputed from the range arithmetic (or taken from the production record and flagged where images are numbered per page)
- [ ] Every produce-position request has ranges or a `no-production-yet` flag; no `complete` status with a gap
- [ ] Every cited range falls inside a logged volume; unmapped volumes flagged
- [ ] Withheld requests carry the FRCP 34(b)(2)(C) withholding statement
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-09-27 — response conventions and range-splitting practice vary by matter; confirm agreed narrowings and rolling-production commitments with counsel, and reconcile this log against the production QC report and transmittal letters before certifying completeness.*
