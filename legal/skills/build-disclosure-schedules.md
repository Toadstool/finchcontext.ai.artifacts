# Build M&A Disclosure Schedules

## Skill: Convert diligence findings into disclosure schedules keyed to the reps & warranties

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / M&A (disclosure schedules)
**Does:** Takes the representations & warranties of a purchase agreement and the seller's diligence findings and produces structured **disclosure schedules** — each schedule keyed to a numbered rep, listing the exceptions and supporting documents that qualify that rep.
**Standard:** Legal Data Intelligence model (Corporate — M&A) · common SPA disclosure-schedule practice

> **Disclosure schedules** qualify the seller's representations: each rep that says "except as set forth in Schedule X" is backed by a schedule listing the exceptions. The AI organises exceptions against the rep numbers from the inputs; it does **not** decide what must be disclosed (an omission can breach a rep) — disclosure decisions are confirmed by deal counsel.

---

## When this applies

- Preparing seller disclosure schedules to an SPA/merger agreement.
- Mapping diligence exceptions to the specific reps they qualify.

---

## Input data required

| Group | Fields |
|---|---|
| Agreement | rep & warranty numbers and text (those calling for a schedule) |
| Exceptions | per rep: the exception, supporting document reference |
| Definitions | materiality/threshold definitions referenced by the reps |
| Cross-refs | exceptions disclosed once and cross-referenced |

If a rep calls for a schedule but no exceptions are supplied, **ask** or mark "None" explicitly — a blank schedule and an omitted exception are different things.

---

## Conversion procedure

1. **Read the source** — the reps & warranties and the diligence exception list (pasted/JSON).
2. **Key exceptions to reps** — one schedule per rep that calls for one.
3. **List exceptions** with supporting-document references; cross-reference shared exceptions.
4. **Mark "None"** explicitly where a rep has no exceptions.
5. **Emit the schedules** and **validate** that every schedule-calling rep is addressed.

---

## Source → schedule section map

| From the source | → Schedule |
|---|---|
| Rep number/text | Schedule heading |
| Exception | Schedule item |
| Supporting document | Item reference |
| No exceptions | "None" |

---

## Calculation rules

- **Every rep that calls for a schedule** has a corresponding schedule (with exceptions or an explicit "None").
- Each exception references its **supporting document**; shared exceptions are disclosed once and cross-referenced.
- Schedule numbering matches the agreement's rep numbering.

---

## Worked example (end-to-end)

### Input — reps + exceptions

```
SPA reps calling for schedules:
 §3.7 Material Contracts — exceptions: MSA Atlas Corp / Beacon LLC dated 2026-03-01 (customer may terminate on a change of control) [DR-3.4a]
 §3.9 Litigation — exceptions: none
 §3.12 Intellectual Property — exceptions: IP assignments outstanding for 2 founders (J. Okafor; M. Diaz), executed assignments to be delivered at or before Closing [DR-5.1]
```

### Output — disclosure schedules (Markdown)

```
# Seller Disclosure Schedules

These Schedules are delivered pursuant to the Stock Purchase Agreement and qualify the
representations and warranties in Article III. Disclosure of an item in one Schedule applies
to other Schedules where its relevance is reasonably apparent.

## Schedule 3.7 — Material Contracts
1. Master Services Agreement, Atlas Corp / Beacon LLC, dated 2026-03-01 — contains a
   change-of-control termination right in favour of the customer. (Ref: DR-3.4a)

## Schedule 3.9 — Litigation
None.

## Schedule 3.12 — Intellectual Property
1. IP assignment agreements for two founders (J. Okafor; M. Diaz) remain outstanding as of
   the date hereof; executed assignments to be delivered at or before Closing. (Ref: DR-5.1)
```

Checks shown: every rep that calls for a schedule (§3.7, §3.9, §3.12) has a corresponding schedule; §3.9 is marked **"None"** explicitly rather than omitted; each exception references its supporting document (`DR-3.4a`, `DR-5.1`); schedule numbering matches the rep numbering.

---

## Validation checklist

- [ ] **Every schedule-calling rep** has a corresponding schedule
- [ ] Reps with no exceptions marked **"None"** explicitly (not omitted)
- [ ] Each exception references its **supporting document**
- [ ] Shared exceptions disclosed once and cross-referenced
- [ ] Schedule numbering matches the agreement
- [ ] Disclosure decisions confirmed with deal counsel (omissions can breach a rep)

---

*Last updated: 2026-06-20 — disclosure adequacy is deal-specific and an omitted exception can breach a representation; confirm what must be disclosed, the materiality definitions and the schedule structure with deal counsel before delivering the schedules.*
