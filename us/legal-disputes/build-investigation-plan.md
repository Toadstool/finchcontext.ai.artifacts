# Build an Internal Investigation Plan & Scoping Memo

## Skill: Convert allegation facts into an internal investigation plan and scoping memo

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (internal investigation scoping)
**Does:** Takes the facts of an allegation or trigger and produces a structured **investigation plan / scoping memo** — issues, legal theories, custodians and data sources, an interview list, the privilege/Upjohn protocol, workstreams, and a timeline — used to launch a defensible internal investigation.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Initiate*) · EDRM (Identification) · *Upjohn Co. v. United States*, 449 U.S. 383 (privilege over employee interviews)

> An internal investigation must be **scoped and privileged** from the outset. The memo records who is investigating (counsel-directed, for legal advice), the issues, the preservation/collection scope, and how privilege will be maintained. The AI organises the plan from the facts provided; it does **not** reach conclusions on culpability. Confirm reporting lines and privilege posture with counsel before circulating.

---

## When this applies

- A whistleblower report, audit finding, regulator contact, or other trigger requiring an internal investigation.
- The *Initiate* phase: scoping, preservation, team, and privilege posture before fact-gathering begins.

---

## Input data required

| Group | Fields |
|---|---|
| Trigger | source, date received, summary of allegation |
| Issues | the questions to be answered; potential legal/regulatory exposure |
| Scope | business units, time period, geographies in scope |
| Data sources | custodians, systems, repositories to preserve/collect |
| People | interviewees and order; investigation team and roles |
| Privilege | counsel directing the work; Upjohn protocol; work-product posture |
| Logistics | reporting line, milestones, target completion |

If the privilege posture or who directs the work is unclear, **ask** — privilege depends on counsel direction for the purpose of legal advice.

---

## Conversion procedure

1. **Read the source** — trigger facts and context (pasted/notes).
2. **Frame the issues** — the specific questions and the legal/regulatory theories at stake.
3. **Define scope** — units, period, geographies, and the preservation/collection list.
4. **Build the plan** — interview order, document workstreams, the privilege/Upjohn protocol.
5. **Schedule** — milestones and target completion.
6. **Emit the memo** with a privilege legend and **validate** completeness.

---

## Source → memo section map

| From the source | → Memo section |
|---|---|
| Allegation summary | Background / Trigger |
| Questions to answer | Issues & Scope |
| Units/period/geos | Scope |
| Custodians/systems | Preservation & Collection |
| Interviewees | Interview Plan (with Upjohn) |
| Team & directing counsel | Team & Privilege |
| Milestones | Timeline |

---

## Calculation rules

- The memo is **privileged & confidential**; every page carries the legend and states that work is at the direction of counsel for legal advice.
- Preservation scope must cover every custodian/system named in the issues; gaps are flagged, not silently omitted.
- Interview order is sequenced (peripheral → central) and each interview notes the Upjohn warning.

---

## Worked example (end-to-end)

### Input — trigger facts

```
Trigger: anonymous hotline report 2026-02-05 alleging a sales director approved
side-letter discounts outside policy in the EMEA unit during FY2025.
Concern: revenue recognition and possible policy/FCPA exposure. Directing: GC's office.
```

### Output — investigation plan & scoping memo (Markdown)

```
PRIVILEGED & CONFIDENTIAL — ATTORNEY-CLIENT / ATTORNEY WORK PRODUCT
Prepared at the direction of the General Counsel for the purpose of legal advice

# Internal Investigation Plan — EMEA Side-Letter Discounts (Project Harbor)

## 1. Background / Trigger
Anonymous hotline report received 2026-02-05 alleging out-of-policy side-letter
discounts approved by the EMEA Sales Director during FY2025.

## 2. Issues
1. Were discounts/side letters granted outside the approval policy?
2. Was revenue recognised consistently with the contractual terms?
3. Any improper payments or third-party intermediaries (FCPA)?

## 3. Scope
- Business unit: EMEA sales. Period: 2025-01-01 to 2025-12-31. Geographies: DE, FR, UK.

## 4. Preservation & Collection
- Custodians: EMEA Sales Director; 2 deal desk analysts; regional controller.
- Systems: email/chat, CRM (opportunities), CLM (contracts/side letters), ERP (revenue).
- Issue legal holds; suspend auto-deletion; collect CRM/CLM exports.

## 5. Interview Plan (Upjohn warnings to be given and documented)
1. Deal desk analysts (process)  2. Regional controller (revenue)  3. Sales Director (subject).

## 6. Team & Privilege
- Directed by GC's office; outside counsel for FCPA; forensic accountants as agents of counsel.
- All work product marked privileged; interview memos counsel-authored.

## 7. Timeline
- Preservation: week 1. Collection/EDA: weeks 2-3. Interviews: weeks 4-5. Report: week 7.
```

The memo carries the privilege legend, states counsel direction, scopes preservation to every system implicated by the issues, sequences interviews peripheral→subject with Upjohn warnings, and sets milestones.

---

## Validation checklist

- [ ] Privilege legend present; work stated to be at the **direction of counsel** for legal advice
- [ ] Issues map to the trigger; legal/regulatory theories identified
- [ ] Scope (units/period/geographies) defined; **preservation covers every system named in the issues**
- [ ] Interview order sequenced; **Upjohn** warning noted for each interview
- [ ] Team, directing counsel and agent-of-counsel experts identified
- [ ] Milestones and target completion set; gaps/assumptions flagged for counsel

---

*Last updated: 2026-06-20 — investigation scoping and privilege posture are matter- and jurisdiction-specific; confirm the privilege framework (Upjohn/work product), preservation obligations and reporting lines with counsel, and align phases to the Legal Data Intelligence model before circulating.*
