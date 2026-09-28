# Build a Decisions & Actions Register from Meeting Minutes

## Skill: Convert minutes, notes or a transcript into a structured decisions-and-actions register

**Region:** Global (jurisdiction-neutral)
**Category:** Document Intelligence (governance records)
**Does:** Takes meeting minutes, informal notes or a transcript and produces a **decisions & actions register** — every decision with its exact wording, who moved it, the outcome and any dissents; every action with an owner, deadline and status; and every open item carried forward — each row anchored to the source — so nothing agreed in the room dies in the document.
**Standard:** house schema `minutes-register v1` (JSON + markdown rendering)

> The register records **what the document says was agreed — nothing more**. A decision without a stated outcome is an open item, not a decision; an action without a named owner or date is recorded with `owner: unassigned` / `due: none stated` and flagged, never filled in. Verbatim wording is kept for decisions; the AI's own words appear only in the one-line gloss.

---

## When this applies

- After any governance or working meeting: board, committee, project steering, ops reviews.
- Consolidating a quarter of minutes into one live register of open actions.
- Reconciling "what we think we agreed" against what the minutes actually record.

---

## Input data required

| Group | Fields |
|---|---|
| Source | the minutes / notes / transcript text; meeting body, date; attendee list if shown |
| Prior register (optional) | last meeting's open actions — enables carry-forward status updates |
| Anchor scheme | agenda-item numbers, page numbers, or timestamp (transcripts); else `¶n` |

If attendance is not recorded and an action's owner is only a first name shared by two attendees, **ask** — never pick one.

---

## Conversion procedure

1. **Read the source** — identify body, date, attendees (present/apologies), and the anchor scheme.
2. **Sweep for decisions** — resolutions, approvals, rejections, deferrals: capture the operative wording verbatim, the mover/sponsor if named, the outcome (see code table), and any recorded dissent or abstention by name.
3. **Sweep for actions** — every commitment to do something: verb, owner, deadline, and the agenda item it arose under. Include actions embedded in narrative ("X agreed to circulate…"), not just bulleted ones.
4. **Update carry-forwards** — if a prior register was supplied, match its open actions by content, and set status from what this meeting's source says (`done`, `in-progress`, `overdue`, `dropped` — with the anchor that says so). Unmentioned prior actions stay `open — not discussed`, flagged.
5. **Collect open items** — questions raised but not resolved, decisions explicitly deferred (with their target meeting if stated).
6. **Emit the output** — register JSON then the markdown rendering, decisions first, then actions sorted by due date; **validate** against the checklist.

---

## Source → register field map

| From the source | → Field |
|---|---|
| Body, date, attendees | `meeting{}` |
| Each resolution/approval | `decisions[]` → `{ id, wording (verbatim), gloss, mover, outcome, dissents[], ref }` |
| Each commitment | `actions[]` → `{ id, action, owner, due, arisingFrom, status, ref }` |
| Prior open actions | `actions[]` with `carriedForward: true` and updated `status` |
| Unresolved questions / deferrals | `openItems[]` → `{ item, deferredTo, ref }` |

---

## Worked example (end-to-end)

### Input — operations committee minutes (excerpt)

```
Ops Committee — Meridian Fixtures LLC — 2026-08-12
Present: J. Alvarez (chair), R. Ostrowski, T. Nguyen, S. Patel. Apologies: M. Roy.

Item 2 — AP remediation (IA-2025-14). R. Ostrowski reported vendor-master
duties were segregated on 2026-07-30 (ahead of the 2025-12-15... [sic] the
revised 2026-08-01 target). The committee APPROVED closure of finding 2.2.
T. Nguyen dissented, noting no independent test yet. Ostrowski to commission
an independent test of the new controls by 2026-09-30.

Item 4 — Warehouse lease. Renewal terms not yet received from the landlord;
decision deferred to the September meeting. Patel to chase the broker this week.
```

### After extraction + normalization (intermediate)

```json
{
  "meeting": { "body": "Ops Committee — Meridian Fixtures LLC", "date": "2026-08-12",
               "present": ["J. Alvarez (chair)", "R. Ostrowski", "T. Nguyen", "S. Patel"],
               "apologies": ["M. Roy"] },
  "decisions": [
    { "id": "DEC-1", "wording": "APPROVED closure of finding 2.2",
      "gloss": "IA-2025-14 vendor-master segregation finding closed.",
      "mover": "R. Ostrowski", "outcome": "approved",
      "dissents": ["T. Nguyen — no independent test yet"], "ref": "Item 2" },
    { "id": "DEC-2", "wording": "decision deferred to the September meeting",
      "gloss": "Warehouse lease renewal decision deferred; landlord's renewal terms not yet received.",
      "mover": "none stated", "outcome": "deferred",
      "dissents": [], "ref": "Item 4" }
  ],
  "actions": [
    { "id": "ACT-1", "action": "Commission independent test of new vendor-master controls",
      "owner": "R. Ostrowski", "due": "2026-09-30", "arisingFrom": "DEC-1",
      "status": "open", "ref": "Item 2" },
    { "id": "ACT-2", "action": "Chase broker for warehouse lease renewal terms",
      "owner": "S. Patel", "due": "2026-08-14 (\"this week\" — inferred from meeting date, flagged)",
      "arisingFrom": "Item 4", "status": "open", "ref": "Item 4" }
  ],
  "openItems": [
    { "item": "Warehouse lease renewal decision", "deferredTo": "September meeting", "ref": "Item 4" }
  ],
  "flags": [
    "Item 2 cites conflicting prior target dates (2025-12-15 vs revised 2026-08-01) — source kept verbatim, discrepancy noted.",
    "ACT-2 due date inferred from 'this week'; confirm."
  ]
}
```

### Output — register (markdown rendering)

```markdown
# Decisions & Actions — Ops Committee · 2026-08-12
Present: Alvarez (chair), Ostrowski, Nguyen, Patel · Apologies: Roy

## Decisions
| # | Decision (verbatim) | Mover | Outcome | Dissent | Ref |
|---|---|---|---|---|---|
| DEC-1 | "APPROVED closure of finding 2.2" — IA-2025-14 vendor-master finding closed | Ostrowski | approved | Nguyen (no independent test yet) | Item 2 |
| DEC-2 | "decision deferred to the September meeting" — warehouse lease renewal | none stated | deferred | — | Item 4 |

## Actions (by due date)
| # | Action | Owner | Due | Status | Ref |
|---|---|---|---|---|---|
| ACT-2 | Chase broker for lease renewal terms | Patel | 2026-08-14 ⚠ inferred from "this week" | open | Item 4 |
| ACT-1 | Commission independent test of vendor-master controls | Ostrowski | 2026-09-30 | open | Item 2 |

## Open items
- Warehouse lease renewal decision — deferred to September meeting. *(Item 4)*

## Flags
- Item 2 cites conflicting prior target dates (2025-12-15 vs 2026-08-01) — verify against IA-2025-14 register.
- ACT-2 due date inferred — confirm with owner.
```

Normalisations shown: decision wording kept **verbatim** with the AI's gloss separate; `"this week"` converted to a date but **flagged as inferred**; the source's internal date conflict surfaced as a flag, not silently resolved.

---

## Document structure

```
minutes-register v1
├── meeting     { body, date, present[], apologies[] }              — mandatory
├── decisions[] { id, wording, gloss, mover, outcome, dissents[], ref } — mandatory (may be empty)
├── actions[]   { id, action, owner, due, arisingFrom, status,
│                 carriedForward?, ref }                            — mandatory (may be empty)
├── openItems[] { item, deferredTo, ref }                           — mandatory (may be empty)
└── flags[]     inferred values, conflicts, unassigned owners       — mandatory (may be empty)
```

---

## Code tables

### Decision outcome (`decisions[].outcome`)

| Code | Meaning |
|---|---|
| `approved` / `rejected` | resolved as recorded |
| `approved-with-conditions` | conditions listed in the gloss |
| `deferred` | goes to `openItems` too, with target meeting |
| `noted` | received without a resolution |

### Action status (`actions[].status`)

| Code | Meaning |
|---|---|
| `open` | agreed this meeting, not yet due-passed |
| `in-progress` / `done` / `dropped` | as the source states for carry-forwards |
| `overdue` | due date before meeting date and not reported done |
| `open — not discussed` | prior action unmentioned this meeting — flagged |

---

## Register rules

- **Verbatim decisions** — operative wording is quoted exactly; paraphrase lives only in `gloss`.
- **No invented owners or dates** — `unassigned` / `none stated` + a flag beats a guess; inferred dates (e.g. "this week") are computed from the meeting date and always flagged.
- **Dissents by name** — recorded abstentions and dissents are part of the decision row, never dropped.
- **Carry-forward is content-matched** — prior actions matched by what they say, not by id; every prior open action gets a status this cycle, even if only `open — not discussed`.
- Dates `YYYY-MM-DD`; ids `DEC-n` / `ACT-n` sequential within the meeting.

---

## Validation checklist

- [ ] Meeting body, date and attendance captured; owner ambiguity resolved by asking, not picking
- [ ] Every approval/rejection/deferral in the source appears as a decision with verbatim wording, outcome and any dissents; deferred items mirrored in open items
- [ ] Every commitment — including narrative ones — appears as an action with owner, due date (or `none stated` + flag) and anchor
- [ ] Prior open actions all carry a current status; inferred dates and source conflicts flagged, never silently normalised
- [ ] Ids sequential; actions sorted by due date; every row anchored

*Last updated: 2026-09-27 — where minutes are a statutory record, keep the register alongside, never in place of, the approved minutes.*
