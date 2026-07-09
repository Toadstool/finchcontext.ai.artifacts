# Draft a Mutual Non-Disclosure Agreement (NDA)

## Skill: Convert a set of deal facts into a ready-to-review mutual NDA

**Region:** Global (jurisdiction-neutral structure; worked example US-flavoured)
**Category:** Document Drafting (commercial contracts)
**Does:** Takes the parties, purpose and confidentiality terms of a proposed discussion and produces a **professional first draft of a mutual (two-way) non-disclosure agreement** — recitals, defined terms, the confidentiality obligation, standard carve-outs, term and survival, return/destruction, and the boilerplate — assembled from the user's supplied deal facts so it is ready for legal review and execution.
**Standard:** house schema `deal-doc v1` (shared Deal Facts register — see *Reconciliation surface* — flows identically through every document in the drafting set)

> This skill drafts; it **does not advise**. The output is a **draft for review by qualified counsel**, not legal advice, and must be reviewed and adapted to the governing law before signature. The AI **never invents** a party's legal name, an address, a dollar figure, a date, a governing law or a term length — every such value comes from the user; anything missing stops the run with a question, or is emitted as a clearly marked `[BRACKETED PLACEHOLDER]` **only** when the user explicitly asks for a blank to fill later.

---

## When this applies

- Opening commercial, partnership, financing, M&A or vendor discussions where both sides will exchange confidential information.
- The first document in the **commercial deal papering** set — its parties, effective date, governing law and notice addresses seed every later document (term sheet, services agreement, SOW, authorizing resolution).
- Re-issuing a house NDA for a new counterparty: same structure, new Deal Facts.

Use a **one-way** variant only if information flows in a single direction; this skill drafts the mutual form by default and states the switch in *Code tables*.

---

## Input data required

| Group | Fields |
|---|---|
| Parties | for each party: full legal name, entity type (e.g. Delaware corporation, LLC), jurisdiction of formation, principal address, and its short defined term (e.g. "Company", "Counterparty") |
| Purpose | the "Purpose" — the permitted reason the parties share information (one sentence, as specific as possible) |
| Confidentiality terms | confidentiality period (years from disclosure or from termination); agreement term; whether trade secrets survive indefinitely |
| Governing law & venue | governing-law jurisdiction; courts/venue for disputes; whether injunctive relief is expressly preserved |
| Effective date | the date the NDA takes effect |
| Options (optional) | residuals clause yes/no; non-solicit of employees yes/no + period; whether "Representatives" includes affiliates/advisors |

If the parties' legal names, the Purpose, the confidentiality period or the governing law are missing, **ask** — do not default them. An NDA with an invented party name or an assumed governing law is unusable.

---

## Drafting procedure

1. **Read the source** — the deal facts (form fields, pasted text, a filled term list, or a prior `deal-doc v1` Deal Facts register). Confirm both parties' full legal names and the Purpose verbatim.
2. **Build the Deal Facts register** — normalise the shared block (parties, effective date, governing law, notices) into `deal-doc v1` so it can be reused unchanged by the rest of the drafting set.
3. **Select clauses** — decide mutual vs. one-way (default mutual), pick the carve-out set, and switch optional clauses (residuals, non-solicit) on/off per the inputs. Never add an obligation the user did not ask for; never drop a standard protective clause silently.
4. **Assemble the draft** — fill the template below in order, substituting defined terms consistently. Every party reference after the preamble uses the defined short term, never the full legal name.
5. **Compute and check dates** — resolve the confidentiality period and survival into explicit language (e.g. "for three (3) years from the date of disclosure"); confirm term and survival are internally consistent.
6. **Emit the output** — the full agreement in markdown, then **validate** against the checklist. Flag every placeholder and every open drafting decision in a closing note.

---

## Source → NDA clause map

| From the deal facts | → Clause / element |
|---|---|
| Party legal names, entity types, addresses | Preamble & signature blocks |
| Short defined terms | Party definitions used throughout |
| Purpose | Recitals + "Permitted Purpose" definition |
| What counts as confidential | § Definition of Confidential Information |
| Standard exceptions | § Exclusions (public, already known, independently developed, rightfully received) |
| Confidentiality period / survival | § Term and § Survival |
| Governing law & venue | § Governing Law; § Jurisdiction |
| Injunctive-relief election | § Equitable Remedies |
| Return/destruction preference | § Return or Destruction |
| Optional: residuals / non-solicit | § Residuals / § Non-Solicitation (only if elected) |
| Effective date | Preamble date |
| Notice addresses | § Notices |

Every clause the template marks *mandatory* must appear. Optional clauses appear only when elected.

---

## Worked example (end-to-end)

### Input — deal facts (form fields)

```
Party A: Northwind Analytics, Inc., a Delaware corporation, 400 Harbor St,
  Seattle, WA 98104  — defined term "Company"
Party B: Cedar Grove Retail LLC, a California limited liability company,
  1200 Vine Ave, Los Angeles, CA 90038 — defined term "Partner"
Purpose: to evaluate a potential data-analytics services engagement
Confidentiality period: 3 years from disclosure; trade secrets survive
  indefinitely
Agreement term: 2 years
Governing law: State of Delaware; venue: state and federal courts in
  Wilmington, Delaware
Injunctive relief: expressly preserved
Return/destruction: on written request or termination
Effective date: 2026-07-15
Options: non-solicit = no; residuals = no
```

### After normalization — Deal Facts register (`deal-doc v1`, reused by the whole set)

```json
{
  "schema": "deal-doc v1",
  "parties": [
    { "term": "Company", "legalName": "Northwind Analytics, Inc.",
      "entity": "Delaware corporation", "address": "400 Harbor St, Seattle, WA 98104" },
    { "term": "Partner", "legalName": "Cedar Grove Retail LLC",
      "entity": "California limited liability company", "address": "1200 Vine Ave, Los Angeles, CA 90038" }
  ],
  "effectiveDate": "2026-07-15",
  "purpose": "to evaluate a potential data-analytics services engagement",
  "governingLaw": "State of Delaware",
  "venue": "state and federal courts in Wilmington, Delaware",
  "confidentiality": { "periodYears": 3, "from": "disclosure", "tradeSecretsIndefinite": true },
  "termYears": 2,
  "options": { "mutual": true, "nonSolicit": false, "residuals": false, "injunctiveRelief": true }
}
```

### Output — mutual NDA (markdown)

```markdown
# MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement (this "**Agreement**") is entered into
as of July 15, 2026 (the "**Effective Date**") by and between **Northwind
Analytics, Inc.**, a Delaware corporation ("**Company**"), and **Cedar Grove
Retail LLC**, a California limited liability company ("**Partner**"). Company
and Partner are each a "**Party**" and together the "**Parties**".

## Recitals

The Parties wish to evaluate a potential data-analytics services engagement
(the "**Purpose**") and, in connection with the Purpose, each Party may
disclose to the other certain confidential and proprietary information. The
Parties enter into this Agreement to protect that information.

## 1. Definition of Confidential Information

"**Confidential Information**" means any non-public information disclosed by a
Party (the "**Disclosing Party**") to the other Party (the "**Receiving
Party**"), whether orally, in writing or in any other form, that is
designated as confidential or that a reasonable person would understand to
be confidential given its nature and the circumstances of disclosure,
including business plans, financial data, customer data, technology and the
terms of the Parties' discussions.

## 2. Exclusions

Confidential Information does not include information that: (a) is or becomes
publicly available through no breach of this Agreement by the Receiving
Party; (b) was rightfully known to the Receiving Party without restriction
before disclosure; (c) is independently developed by the Receiving Party
without use of the Confidential Information; or (d) is rightfully received
from a third party without a duty of confidentiality.

## 3. Obligations

The Receiving Party shall (a) use the Confidential Information solely for the
Purpose; (b) protect it using at least the degree of care it uses for its
own confidential information, and no less than reasonable care; and (c)
disclose it only to its directors, officers, employees and professional
advisors who need to know it for the Purpose and are bound by
confidentiality obligations no less protective than these
("**Representatives**"). The Receiving Party is responsible for any breach by
its Representatives.

## 4. Compelled Disclosure

If the Receiving Party is required by law or legal process to disclose
Confidential Information, it shall, to the extent legally permitted, give the
Disclosing Party prompt written notice and reasonable cooperation to seek
protective treatment.

## 5. Term and Survival

This Agreement begins on the Effective Date and continues for two (2) years,
unless earlier terminated on thirty (30) days' written notice. The
confidentiality obligations survive for three (3) years from the date of
disclosure of the applicable Confidential Information; obligations with
respect to trade secrets survive for as long as the information remains a
trade secret under applicable law.

## 6. Return or Destruction

Upon the Disclosing Party's written request or termination of this
Agreement, the Receiving Party shall return or destroy all Confidential
Information in its possession and, on request, certify such destruction,
except for one archival copy retained for legal-compliance purposes and any
copies in routine backups.

## 7. Equitable Remedies

The Parties agree that a breach of this Agreement may cause irreparable harm
for which monetary damages are inadequate, and that the Disclosing Party is
entitled to seek injunctive relief in addition to any other remedy, without
the necessity of posting a bond.

## 8. No License; No Warranty

No license or other right to Confidential Information is granted except the
limited right to use it for the Purpose. All Confidential Information is
provided "as is", with no warranty of accuracy or completeness.

## 9. Governing Law; Jurisdiction

This Agreement is governed by the laws of the State of Delaware, without
regard to its conflict-of-laws rules. The Parties submit to the exclusive
jurisdiction of the state and federal courts located in Wilmington, Delaware.

## 10. Notices

Notices must be in writing and sent to the address on the signature block
(or as updated in writing) and are effective on receipt.

## 11. General

This Agreement is the entire agreement between the Parties on its subject
matter and supersedes prior understandings. It may be amended only in a
writing signed by both Parties. It does not create any partnership, agency
or obligation to proceed with any transaction. It may be signed in
counterparts, including electronically.

**IN WITNESS WHEREOF**, the Parties have executed this Agreement as of the
Effective Date.

NORTHWIND ANALYTICS, INC.            CEDAR GROVE RETAIL LLC

By: ________________________         By: ________________________
Name:                                Name:
Title:                               Title:
Address: 400 Harbor St,              Address: 1200 Vine Ave,
  Seattle, WA 98104                    Los Angeles, CA 90038
```

Drafting notes: mutual form (both Parties can disclose); non-solicit and residuals **omitted** because not elected; confidentiality period rendered as "three (3) years from the date of disclosure" from `periodYears: 3, from: "disclosure"`; trade-secret survival added because `tradeSecretsIndefinite: true`; no dollar figures, names or dates were invented — all trace to the Deal Facts register.

---

## Document structure

```
Mutual NDA (deal-doc v1)
├── Title & preamble        parties, entity types, Effective Date   — mandatory
├── Recitals                the Purpose                             — mandatory
├── §1 Definition of CI                                             — mandatory
├── §2 Exclusions           4 standard carve-outs                   — mandatory
├── §3 Obligations          use, care, Representatives              — mandatory
├── §4 Compelled disclosure                                         — mandatory
├── §5 Term & survival      term + confidentiality period           — mandatory
├── §6 Return/destruction                                           — mandatory
├── §7 Equitable remedies   only if injunctive relief elected       — conditional
├── §8 No license/warranty                                          — mandatory
├── §9 Governing law/venue                                          — mandatory
├── §10 Notices                                                     — mandatory
├── §11 General/boilerplate entire agreement, amendment, counterparts — mandatory
├── §  Residuals            only if elected                         — optional
├── §  Non-solicitation     only if elected                         — optional
└── Signature blocks        one per Party, with address             — mandatory
```

---

## Code tables

### Direction

| Value | Effect |
|---|---|
| `mutual` | both Parties are Disclosing and Receiving; symmetric obligations (default) |
| `one-way` | one named Disclosing Party; obligations run only against the Receiving Party — restate §3 accordingly and drop the reciprocal language |

### Confidentiality-period phrasing

| `from` | Rendered as |
|---|---|
| `disclosure` | "for N years from the date of disclosure of the applicable Confidential Information" |
| `termination` | "for N years following termination or expiration of this Agreement" |
| `perpetual` | "for so long as the information remains confidential" (use sparingly; flag for counsel) |

### Optional clauses (include only if elected)

| Option | Clause added |
|---|---|
| `nonSolicit` | § Non-Solicitation — no soliciting the other Party's employees for the stated period |
| `residuals` | § Residuals — permits use of unaided memory retention (favours the Receiving Party; flag prominently) |

---

## Drafting rules

- **Never invent a required value.** Party legal names, addresses, the Purpose, dates, periods, governing law and venue come from the user. Missing → ask, or emit a labelled `[PLACEHOLDER]` only on explicit request.
- **Defined terms are consistent.** Introduce each defined term in **bold** in quotes once, then reuse it verbatim; never mix "the Company" and the full legal name after the preamble.
- **Spell out then bracket numbers** in operative text: "three (3) years", "thirty (30) days" — matching legal drafting convention.
- **Do not silently drop protective clauses.** Exclusions, compelled-disclosure, survival, governing law and notices are mandatory; if the user asks to remove one, keep it and flag the request for counsel rather than deleting it.
- **Every optional obligation is opt-in.** Non-solicit, residuals, indefinite survival and one-way asymmetry appear only when the inputs elect them.
- Dates in the body use the document's long form (e.g. "July 15, 2026"); the Deal Facts register keeps ISO `YYYY-MM-DD`.

---

## Reconciliation surface (shared with the drafting set)

The `deal-doc v1` register this skill produces — **parties, effective date, governing law, venue and notice addresses** — is the shared surface every other document in the commercial-deal set must match. When this NDA is drafted as step 1 of the *Contract & Deal Documentation* agent, the same register is passed to the term sheet, services agreement, SOW and authorizing resolution so that party names, entity descriptions, dates and governing law are **identical, character-for-character**, across the packet. Any downstream document that needs a value not in the register (e.g. a fee) adds it to the register rather than inventing a conflicting one.

---

## Validation checklist

- [ ] Both parties' full legal names, entity types and addresses present and identical in preamble and signature blocks
- [ ] Purpose stated verbatim from the input; no scope invented
- [ ] Every defined term introduced once and reused consistently
- [ ] Mutual vs. one-way matches the election; obligations symmetric iff mutual
- [ ] Exclusions, compelled-disclosure, survival, governing law and notices all present
- [ ] Confidentiality period and term rendered explicitly and internally consistent
- [ ] Optional clauses (non-solicit, residuals) present **iff** elected; none added unrequested
- [ ] No invented names, dates, figures, governing law or venue; every placeholder flagged in the closing note
- [ ] Closing note lists all `[PLACEHOLDER]`s and open drafting decisions for counsel
- [ ] Output labelled a draft for legal review, not legal advice

*Last updated: 2026-07-09 — verify the house NDA template and the governing law's confidentiality/trade-secret rules before use.*
