# Draft a Board Resolution / Written Consent

## Skill: Convert an authorization request into a ready-to-review board resolution

**Region:** Global (jurisdiction-neutral structure; worked example US-flavoured)
**Category:** Document Drafting (corporate governance)
**Does:** Takes the corporate action to be authorized and produces a **professional first draft of a board resolution or unanimous written consent** — recitals establishing authority and the matter, numbered resolved clauses that approve the action and authorize named officers to execute the documents, and the signature/consent blocks — so the entity's governing body can validly approve the transaction.
**Standard:** house schema `deal-doc v1` (the parties, consideration, documents and dates it authorizes reconcile with the term sheet, MSA and SOW)

> This drafts a **governance instrument** whose validity depends on the entity's charter, bylaws and governing law (quorum, voting thresholds, who may consent). The output is a **draft for review by counsel and the corporate secretary**, not legal advice. The AI **never invents** an entity name, a director/officer name, a vote count, a dollar amount or the documents being approved — every such value comes from the user or the shared register; anything missing stops the run with a question.

---

## When this applies

- Authorizing the corporate action behind a transaction — approving an acquisition, a financing, entry into a material agreement, an officer appointment, a bank account or a distribution.
- Step 5 of the **commercial deal papering** set: the buyer's (or each entity's) board authorizes the officers to execute the MSA, term-sheet transaction and SOW **on the exact terms** those documents state — the resolution's numbers and document titles must match them.
- Recording action by **written consent in lieu of a meeting** where the governing documents permit it.

---

## Input data required

| Group | Fields |
|---|---|
| Entity | full legal name; entity type; jurisdiction of incorporation; governing body (board of directors / managers / members) |
| Instrument | meeting resolution **or** unanimous written consent; if a meeting: date, quorum present, vote tally; if consent: that it is unanimous and the consenting persons |
| Matter | the action being authorized, described precisely (the transaction, the counterparty, the consideration, the documents by title and date) |
| Authorization | which officers are authorized to execute and act, by title (and name if required); scope of their authority |
| Approvals recited | any prior approvals or findings the board relies on (e.g. audit-committee review, fairness opinion) |
| Governing documents | confirmation the action is within the board's power and any threshold the bylaws require (supplied by the user; the AI does not assume it) |

If the **entity's legal name, the governing body, the matter's key terms, or the instrument type (meeting vs. consent)** are missing, **ask**. A resolution that misstates the entity or the approved terms is invalid.

---

## Drafting procedure

1. **Read the source** — the authorization request plus the `deal-doc v1` register (parties, consideration, document titles and dates) from the transaction documents. Reuse those values **verbatim**; the resolution must approve exactly what the documents say.
2. **Fix the instrument** — meeting resolution or written consent. For a meeting, capture the date, quorum and vote tally; for a consent, state that it is by unanimous written consent in lieu of a meeting and identify the consenting persons. Do not assume a threshold is met — record what the user states.
3. **Draft the recitals** — "WHEREAS" clauses establishing the board's authority, the matter, and any prior approvals relied on.
4. **Draft the resolved clauses** — "RESOLVED" clauses that (a) approve the action on the stated terms, (b) authorize named officers to execute the specific documents by title and date, and (c) include an omnibus "further actions" clause.
5. **Cross-check the terms** — every figure, counterparty and document title in the resolution matches the register; recompute any total stated.
6. **Emit the output** — the resolution/consent in markdown with signature or consent blocks, then **validate**. Close with any governance question for the secretary (quorum, threshold, disclosure of interest).

---

## Source → resolution field map

| From the request / register | → Element |
|---|---|
| Entity name, type, jurisdiction | Title & preamble |
| Governing body | "the Board of Directors of …" |
| Meeting date / consent statement | Preamble (meeting) or heading (consent) |
| Quorum & vote tally | Preamble (meeting only) |
| The matter + terms | WHEREAS recitals |
| Counterparty, consideration, documents | RESOLVED (approval) — figures/titles from the register |
| Authorized officers | RESOLVED (authorization to execute) |
| Prior approvals relied on | WHEREAS recitals |
| Omnibus authority | RESOLVED (further actions) |
| Signatories | Signature / consent blocks |

---

## Worked example (end-to-end)

### Input — authorization request, register carried from the transaction documents

```
[Register: acquirer/entity = Northwind Analytics, Inc. (Delaware corp,
 board of directors); counterparty = Cedar Grove Retail LLC; documents =
 Asset Purchase Agreement dated 2026-09-15; MSA dated 2026-07-15;
 total consideration up to $3,250,000 (cash $2,000,000 + deferred $500,000 +
 earn-out up to $750,000)]

Instrument: unanimous written consent in lieu of a meeting.
Consenting directors: Dana Wu (Chair), Ravi Menon, Priya Shah.
Matter: approve the acquisition of Cedar Grove's retail-analytics assets on
  the terms of the Asset Purchase Agreement; authorize execution.
Authorized officers: the CEO and the CFO, each acting alone.
Prior approvals: reviewed by the Audit Committee on 2026-09-10.
```

### Output — unanimous written consent (markdown)

```markdown
# UNANIMOUS WRITTEN CONSENT OF THE BOARD OF DIRECTORS OF
# NORTHWIND ANALYTICS, INC.

The undersigned, being all of the directors of **Northwind Analytics, Inc.**,
a Delaware corporation (the "Corporation"), acting by unanimous written
consent in lieu of a meeting pursuant to the Delaware General Corporation Law
and the Corporation's bylaws, adopt the following resolutions as of
September 15, 2026:

**WHEREAS**, the Corporation proposes to acquire the retail-analytics assets
of Cedar Grove Retail LLC (the "Seller") pursuant to an Asset Purchase
Agreement dated September 15, 2026 (the "Purchase Agreement") for total
consideration of up to $3,250,000, comprising $2,000,000 in cash at closing,
$500,000 deferred, and an earn-out of up to $750,000;

**WHEREAS**, the Audit Committee reviewed the proposed acquisition on
September 10, 2026 and recommended it to the Board; and

**WHEREAS**, the Board has determined that the acquisition is in the best
interests of the Corporation;

**NOW, THEREFORE, BE IT:**

**RESOLVED**, that the acquisition of the Seller's retail-analytics assets on
the terms of the Purchase Agreement, and the transactions contemplated by it,
are approved and adopted in all respects; and further

**RESOLVED**, that the Chief Executive Officer and the Chief Financial
Officer of the Corporation, each acting alone (each an "Authorized Officer"),
are authorized to execute and deliver the Purchase Agreement and all
agreements, certificates and instruments contemplated by it, in the name and
on behalf of the Corporation, with such changes as the Authorized Officer
approves, such approval conclusively evidenced by execution; and further

**RESOLVED**, that the Authorized Officers are authorized to take all further
actions and pay all expenses they deem necessary or advisable to carry out
the intent of these resolutions, and that all such actions previously taken
are ratified and approved.

This consent may be signed in counterparts and is effective as of the date
first written above.

_________________________   _________________________   _________________________
Dana Wu, Director (Chair)   Ravi Menon, Director        Priya Shah, Director
```

Drafting notes: consideration figures and the document title/date are taken **verbatim from the register** (up to $3,250,000 = 2,000,000 + 500,000 + 750,000, recomputed); the instrument is a **unanimous written consent** with all three directors as signatories (no quorum/tally section, which applies only to meetings); officer authority ("each acting alone") matches the input; no director name, figure or document was invented.

---

## Document structure

```
Resolution / Consent (deal-doc v1)
├── Title             entity name + instrument type              — mandatory
├── Preamble          authority basis; meeting date OR consent   — mandatory
│                     statement; quorum & tally (meeting only)
├── WHEREAS recitals  the matter, terms, prior approvals         — mandatory
├── RESOLVED: approve the action on the stated terms             — mandatory
├── RESOLVED: authorize named officers to execute the documents  — mandatory
├── RESOLVED: further actions / ratification (omnibus)           — mandatory
└── Signature / consent blocks  directors or meeting officers    — mandatory
```

---

## Code tables

### Instrument type

| Type | Preamble & signatures |
|---|---|
| `meeting` | "at a meeting duly called and held on [date], at which a quorum was present"; record the vote tally; signed by the meeting chair and secretary (minutes extract) |
| `written-consent` | "by unanimous written consent in lieu of a meeting"; signed by **all** members of the governing body; no quorum/tally section |

### Governing body (use the entity's correct term)

| Entity | Body |
|---|---|
| Corporation | Board of Directors |
| LLC (manager-managed) | Board of Managers / the Managers |
| LLC (member-managed) | the Members |
| Partnership | the General Partner(s) |

### Standard resolved-clause set

`approval` (approve the action) · `authorization` (authorize officers to execute) · `further-actions` (omnibus) — always include all three; add matter-specific resolutions (open bank account, appoint officer) as needed.

---

## Calculation rules

- **Every figure and document title must match the register** the transaction documents produced; recompute any total stated (e.g. consideration build-up) and flag any mismatch rather than restating a wrong figure.
- **Do not assert a governance fact not supplied** — quorum met, threshold satisfied, no conflict of interest. State what the user provides; raise the rest as a question for the secretary.
- For a written consent, **all** members of the body must appear as signatories; for a meeting, the chair/secretary sign and the tally is recorded.
- Dates long-form in the body, ISO in the register.

---

## Validation checklist

- [ ] Entity full legal name, type and jurisdiction correct; governing body named with the entity's correct term
- [ ] Instrument type explicit; meeting shows quorum + tally, consent is unanimous with all members as signatories
- [ ] Recitals establish the matter and any prior approvals relied on; nothing asserted that the user did not supply
- [ ] Approval, officer-authorization and further-actions resolved clauses all present
- [ ] Counterparty, consideration figures and document titles/dates identical to the register; totals recomputed
- [ ] Authorized officers and the scope of their authority match the input
- [ ] Governance questions (quorum, voting threshold, conflicts) raised for the secretary where not supplied
- [ ] No invented entity, director/officer, figure or document; open items in the closing note
- [ ] Output labelled a draft for review by counsel / corporate secretary, not legal advice

*Last updated: 2026-07-09 — verify the entity's charter, bylaws and the governing law's quorum, voting and written-consent rules before adoption.*
