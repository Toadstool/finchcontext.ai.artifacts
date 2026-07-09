# Agent: Universal Contract & Deal Documentation Agent

Complex, multi-step Contract & Deal Documentation process for Universal: the commercial deal-papering set — the mutual NDA that opens discussions, the non-binding term sheet that records the agreed commercials, the master services agreement that binds the framework, the statement of work that orders the specific engagement, and the board resolution that authorizes the officers to execute them, all sharing one Deal Facts register so parties, dates, governing law and consideration tie out and every fee total is recomputed across the set. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Contract & Deal Documentation  
**Skill steps:** 5  
**Agent ID:** `c8bd3a6c-79a0-5c8d-bbb0-2d5dcef38bb8`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Contract & Deal Documentation cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Draft a Mutual Non-Disclosure Agreement (NDA); Draft a Term Sheet / Letter of Intent (LOI); Draft a Master Services Agreement (MSA); Draft a Statement of Work (SOW); Draft a Board Resolution / Written Consent.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Draft a Mutual Non-Disclosure Agreement (NDA)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `7eb4d320-7f25-43e3-afb6-aa75f8657c8a`

Convert deal facts (parties, purpose, confidentiality terms) into a ready-to-review mutual NDA — recitals, confidentiality obligation, standard carve-outs, term and survival, and boilerplate, with ask-don't-guess on every party name, date and governing law


**Full skill instructions — Draft a Mutual Non-Disclosure Agreement (NDA):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Draft a Term Sheet / Letter of Intent (LOI)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `3ff66572-ff2f-4e34-bc7d-2be2175b63aa`

Convert agreed commercial terms into a ready-to-review non-binding term sheet — transaction structure, consideration build-up with the total recomputed, conditions, exclusivity, and an explicit binding-vs-non-binding section


**Full skill instructions — Draft a Term Sheet / Letter of Intent (LOI):**

# Draft a Term Sheet / Letter of Intent (LOI)

## Skill: Convert agreed commercial terms into a ready-to-review non-binding term sheet

**Region:** Global (jurisdiction-neutral structure; worked example US-flavoured)
**Category:** Document Drafting (commercial contracts)
**Does:** Takes the commercial terms the parties have provisionally agreed and produces a **professional first draft of a term sheet / letter of intent** — the parties, the transaction structure, price/consideration with its build-up, key conditions, exclusivity and confidentiality, and a clear **binding-vs-non-binding** section — so the parties can align before spending on definitive documents.
**Standard:** house schema `deal-doc v1` (adds the commercial figures to the shared Deal Facts register; every derived total recomputed)

> This skill drafts a **non-binding** term sheet by default; only the clauses expressly named as binding (typically confidentiality, exclusivity, expenses and governing law) create obligations. The output is a **draft for review by counsel**, not legal advice. The AI **recomputes every derived figure** (totals, per-unit prices, earn-out caps) from its components and **never invents** a price, a party, a date or a condition — missing terms stop the run with a question.

---

## When this applies

- Recording the heads of terms for an acquisition, investment, partnership, financing or major services deal before drafting the definitive agreement.
- Step 2 of the **commercial deal papering** set: it inherits the parties, effective date and governing law from the NDA's Deal Facts register and **adds the money** the services agreement and authorizing resolution will reference.
- Any "let's write down what we agreed" moment where the binding/non-binding line must be explicit.

---

## Input data required

| Group | Fields |
|---|---|
| Parties | inherited from the Deal Facts register, or supplied: legal names, entity types, defined terms, roles (buyer/seller, investor/company, customer/provider) |
| Transaction | structure (asset/equity purchase, investment, services engagement, JV), a one-line description |
| Consideration | total price or fee; its components (cash at close, deferred, earn-out, equity); payment timing |
| Key terms | conditions to closing/signing; key reps or covenants the parties want flagged; assumed liabilities if any |
| Process terms | exclusivity/no-shop period; expense allocation; target signing/closing dates; due-diligence scope |
| Binding scope | which clauses are binding (default: confidentiality, exclusivity, expenses, governing law); everything else non-binding |
| Governing law | inherited or supplied |

If the consideration, the parties, or the binding/non-binding split are missing, **ask**. A term sheet whose price or binding scope is guessed is worse than none.

---

## Drafting procedure

1. **Read the source** — commercial terms plus, if present, the `deal-doc v1` register from the NDA. Reuse the parties, effective date and governing law **unchanged**.
2. **Extract the consideration build-up** — list every component (cash at close, deferred, earn-out, equity) with its amount and timing.
3. **Recompute the total** — total consideration = sum of components; flag any mismatch with a stated headline figure rather than adopting either blindly. Recompute per-unit and capped figures (e.g. earn-out maximum).
4. **Fix the binding scope** — mark each clause binding or non-binding; default only confidentiality, exclusivity, expenses and governing law to binding. Put the binding/non-binding statement in its own numbered section.
5. **Assemble the draft** — fill the template in order, using the register's defined terms.
6. **Emit the output** — the term sheet in markdown, then **validate**. Close with the arithmetic shown and a list of every open term.

---

## Source → term-sheet field map

| From the terms | → Section |
|---|---|
| Parties & roles | Header + § Parties |
| Structure + description | § Transaction |
| Consideration components | § Consideration (table + build-up) |
| Payment timing | § Payment terms |
| Conditions | § Conditions to closing |
| Flagged reps/covenants | § Key terms |
| Exclusivity period | § Exclusivity (binding) |
| Expense allocation | § Expenses (binding) |
| Confidentiality reference | § Confidentiality (binding) |
| Target dates | § Timetable |
| Binding scope | § Binding effect |
| Governing law | § Governing law (binding) |

---

## Worked example (end-to-end)

### Input — agreed terms (pasted), Deal Facts register carried from the NDA

```
[Deal Facts register: Company = Northwind Analytics, Inc. (buyer);
 Partner = Cedar Grove Retail LLC (seller of a data asset);
 governing law = Delaware; effective date 2026-07-15]

Transaction: Company to acquire Partner's retail-analytics dataset and the
  two-person team that maintains it (asset purchase).
Consideration: $2,000,000 cash at closing; $500,000 deferred, paid 12 months
  after closing; earn-out of up to $750,000 tied to FY2027 renewal revenue.
Headline price quoted to the board: "$3.25M".
Exclusivity: 60 days no-shop from signing this term sheet.
Expenses: each party bears its own.
Conditions: satisfactory due diligence; transfer of the two key employees;
  consent of Partner's members.
Target signing: 2026-09-15. Binding: confidentiality, exclusivity, expenses,
  governing law only.
```

### After extraction + recompute (intermediate)

```json
{
  "consideration": {
    "cashAtClose": 2000000,
    "deferred": { "amount": 500000, "when": "12 months after closing" },
    "earnOutMax": 750000,
    "computedMax": 3250000,
    "headlineQuoted": 3250000,
    "reconciles": true
  },
  "exclusivityDays": 60,
  "conditions": ["due diligence", "transfer of two key employees", "member consent"],
  "targetSigning": "2026-09-15",
  "binding": ["confidentiality", "exclusivity", "expenses", "governingLaw"]
}
```

### Output — term sheet (markdown)

```markdown
# NON-BINDING TERM SHEET — Acquisition of Retail-Analytics Dataset

**Dated:** July 15, 2026
**Buyer:** Northwind Analytics, Inc., a Delaware corporation ("Buyer")
**Seller:** Cedar Grove Retail LLC, a California limited liability company ("Seller")

This term sheet summarizes the principal terms on which Buyer proposes to
acquire from Seller the assets described below. Except for the Sections
expressly stated to be binding in Section 9, this term sheet is **non-binding**
and creates no obligation to proceed.

## 1. Transaction
Buyer will purchase Seller's retail-analytics dataset and related maintenance
team (the "Assets") in an asset purchase (the "Transaction").

## 2. Consideration
Total consideration of up to **$3,250,000**, comprising:
| Component | Amount | Timing |
|---|---|---|
| Cash at closing | $2,000,000 | at Closing |
| Deferred payment | $500,000 | 12 months after Closing |
| Earn-out (maximum) | $750,000 | on achievement of FY2027 renewal-revenue targets |

Maximum total = $2,000,000 + $500,000 + $750,000 = **$3,250,000**.

## 3. Conditions to Closing
Closing is conditioned on (a) Buyer's satisfactory completion of due
diligence; (b) transfer of the two key employees; and (c) the consent of
Seller's members.

## 4. Timetable
The parties will target signing a definitive agreement by September 15, 2026.

## 5. Exclusivity (binding)
For sixty (60) days from the date of this term sheet, Seller will not
solicit, negotiate or accept any competing offer for the Assets.

## 6. Expenses (binding)
Each party bears its own expenses in connection with the Transaction.

## 7. Confidentiality (binding)
This term sheet and the negotiations are Confidential Information under the
Mutual Non-Disclosure Agreement between the parties dated July 15, 2026.

## 8. Governing Law (binding)
This term sheet is governed by the laws of the State of Delaware.

## 9. Binding Effect
Only Sections 5 (Exclusivity), 6 (Expenses), 7 (Confidentiality) and 8
(Governing Law) are binding. All other provisions are an expression of intent
only and create no obligation unless and until set out in a definitive
written agreement signed by both parties.

Agreed as an accurate summary of the parties' current intent:

NORTHWIND ANALYTICS, INC.            CEDAR GROVE RETAIL LLC
By: ____________________             By: ____________________
```

Recompute note: maximum total **recomputed** as 2,000,000 + 500,000 + 750,000 = 3,250,000, which reconciles with the "$3.25M" quoted to the board (`reconciles: true`). Had they differed, the draft would show both and flag the gap rather than printing one.

---

## Document structure

```
Term sheet (deal-doc v1)
├── Header              date, buyer/seller with entity types      — mandatory
├── Non-binding legend  up-front statement of non-binding nature  — mandatory, first
├── §1 Transaction      structure + asset/target description      — mandatory
├── §2 Consideration    component table + recomputed total        — mandatory
├── §3 Conditions       conditions to closing/signing             — mandatory
├── §4 Timetable        target signing/closing dates              — optional
├── §5 Exclusivity      no-shop period                            — binding
├── §6 Expenses         allocation                                — binding
├── §7 Confidentiality  ties to the NDA                           — binding
├── §8 Governing law                                              — binding
├── §9 Binding effect   the explicit binding/non-binding split    — mandatory
└── Signature lines     acknowledgement of intent                 — mandatory
```

---

## Code tables

### Consideration component types

| Component | Meaning |
|---|---|
| `cashAtClose` | paid at Closing |
| `deferred` | fixed sum paid later on a stated date/trigger |
| `earnOut` | contingent, capped; state the **maximum** in the total and label it "up to" |
| `equity` | shares/units issued; state count and basis, not a guessed valuation |
| `assumedLiabilities` | liabilities the buyer takes on; net against price only if the parties say so |

### Default binding clauses

| Clause | Binding by default? |
|---|---|
| Confidentiality | yes |
| Exclusivity / no-shop | yes |
| Expenses | yes |
| Governing law | yes |
| Everything else | **no** — non-binding unless the user elects otherwise |

---

## Calculation rules

- **Total consideration = sum of its components**, recomputed from the listed amounts; contingent components (earn-out) enter at their **maximum** and the total is labelled "up to". Show the arithmetic in a closing note.
- If a headline price was quoted, **reconcile** it against the recomputed total; on mismatch, show both and flag — never overwrite one with the other.
- Per-unit or per-share figures recomputed from totals and counts; never copy a printed per-unit figure without checking it against the total.
- Money with explicit unit and currency; dates long-form in the body, ISO in the register.

---

## Validation checklist

- [ ] Non-binding nature stated up front **and** in a dedicated Binding Effect section that lists exactly which clauses bind
- [ ] Parties, entity types and governing law identical to the Deal Facts register (NDA)
- [ ] Consideration shown as a component table; total **recomputed** from components and labelled "up to" where contingent
- [ ] Any quoted headline price reconciled against the recomputed total; mismatch flagged
- [ ] Conditions to closing enumerated; none invented
- [ ] Exclusivity, expenses, confidentiality, governing law present and marked binding
- [ ] No invented parties, prices, dates or conditions; every open term listed in the closing note
- [ ] Output labelled a draft for legal review, not legal advice

*Last updated: 2026-07-09 — verify the house term-sheet template and confirm which clauses the parties intend to be binding before circulating.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Draft a Master Services Agreement (MSA)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `068ce5c8-8167-4c10-8c47-f4eefdf4b5e7`

Convert services deal terms into a ready-to-review MSA framework — SOW mechanics, fees, IP ownership, warranties, a determinable liability cap with explicit carve-outs, indemnities, and term/termination, with risk terms asked-for never guessed


**Full skill instructions — Draft a Master Services Agreement (MSA):**

# Draft a Master Services Agreement (MSA)

## Skill: Convert deal terms into a ready-to-review master services agreement framework

**Region:** Global (jurisdiction-neutral structure; worked example US-flavoured)
**Category:** Document Drafting (commercial contracts)
**Does:** Takes the parties and the commercial and risk terms of a services relationship and produces a **professional first draft of a master services agreement (MSA)** — the framework contract that governs services delivered under one or more statements of work: services & SOW mechanics, fees & payment, IP ownership, confidentiality, warranties, liability cap, indemnities, term & termination, and boilerplate.
**Standard:** house schema `deal-doc v1` (parties, dates, governing law and fee basis reconcile with the term sheet, SOW and authorizing resolution)

> This drafts a **framework** — the commercial specifics (scope, deliverables, price) live in a **Statement of Work** drafted separately and attached. The output is a **draft for review by counsel**, not legal advice. The AI **never invents** a liability cap, an indemnity scope, a fee, a party or a governing law; it recomputes any derived figure and stops to ask when a risk-allocation term (cap, indemnity, warranty) is not supplied rather than choosing one.

---

## When this applies

- Papering an ongoing services, vendor, SaaS or consulting relationship where work will be ordered over time under successive SOWs.
- Step 3 of the **commercial deal papering** set: it turns the term sheet's agreed terms into the binding framework and defines how each SOW attaches.
- Standing up a reusable house MSA whose only per-deal variables are the parties, fee basis and negotiated risk terms.

---

## Input data required

| Group | Fields |
|---|---|
| Parties | from the Deal Facts register or supplied: legal names, entity types, defined terms, which is Provider and which is Customer |
| Services model | how work is ordered (SOWs under this MSA); whether the MSA alone binds nothing until a SOW is signed |
| Fees & payment | fee basis (fixed / time-and-materials / subscription); invoicing cadence; payment window (e.g. net 30); late-payment terms; expenses |
| IP | who owns deliverables; who owns pre-existing/background IP; licence granted back |
| Risk terms | warranty scope; **liability cap** (e.g. fees paid in prior 12 months); excluded/uncapped items; indemnities (IP, confidentiality, each party's scope); insurance |
| Term | initial term; renewal; termination for convenience/for cause; effect of termination |
| Governing law | inherited or supplied; dispute mechanism (courts / arbitration) |

If the **liability cap, indemnity scope, IP ownership or fee basis** is missing, **ask** — these are the terms an MSA exists to fix and must never be guessed.

---

## Drafting procedure

1. **Read the source** — deal terms plus the `deal-doc v1` register (parties, dates, governing law) from the term sheet. Reuse them unchanged; confirm Provider vs. Customer roles.
2. **Confirm the risk allocation** — liability cap, indemnities, warranty and IP ownership. If any is absent, stop and ask; do not select a market-standard default silently.
3. **Set the SOW mechanics** — state that services are performed under SOWs, that each SOW incorporates the MSA, and the order of precedence between MSA and SOW.
4. **Assemble the draft** — fill the template in order, using the register's defined terms; keep the liability cap and its carve-outs internally consistent.
5. **Render figures** — express the cap and payment window explicitly ("the fees paid in the twelve (12) months preceding the claim"; "within thirty (30) days"); recompute any stated example figure.
6. **Emit the output** — the MSA in markdown, then **validate**. Close with every open risk term and placeholder listed for counsel.

---

## Source → MSA clause map

| From the terms | → Clause |
|---|---|
| Parties & roles | Preamble; § Definitions |
| SOW model | § Services & Statements of Work; § Order of Precedence |
| Fee basis, invoicing, payment window | § Fees & Payment |
| IP ownership & licence-back | § Intellectual Property |
| Confidentiality | § Confidentiality (or reference to the NDA) |
| Warranty scope | § Warranties |
| Liability cap + carve-outs | § Limitation of Liability |
| Indemnities | § Indemnification |
| Insurance | § Insurance |
| Term & termination | § Term & Termination |
| Governing law & disputes | § Governing Law; § Dispute Resolution |
| Notices | § Notices |

---

## Worked example (end-to-end)

### Input — services terms, Deal Facts register carried forward

```
[Deal Facts register: Provider = Northwind Analytics, Inc.;
 Customer = Cedar Grove Retail LLC; governing law = Delaware;
 effective date 2026-07-15]

Model: services ordered under SOWs; MSA governs, SOW controls on conflict for
  that SOW's scope only.
Fees: time-and-materials per the SOW rate card; invoiced monthly; net 30;
  1.5%/month late interest; pre-approved expenses reimbursed at cost.
IP: deliverables assigned to Customer on full payment; Provider retains its
  pre-existing tools and grants Customer a perpetual licence to use them
  within the deliverables.
Warranty: services performed in a professional and workmanlike manner; 30-day
  re-performance remedy.
Liability cap: fees paid in the prior 12 months; carve-outs: confidentiality
  breach, IP indemnity, and each party's indemnity obligations are uncapped;
  no consequential damages either way.
Indemnities: Provider indemnifies for third-party IP infringement; each party
  indemnifies for its own confidentiality breach.
Term: 2 years initial; auto-renew 1 year; either party may terminate for
  convenience on 60 days' notice or for uncured material breach on 30 days.
Disputes: Delaware courts.
```

### Output — master services agreement (markdown, excerpted to key operative clauses)

```markdown
# MASTER SERVICES AGREEMENT

This Master Services Agreement (this "Agreement") is entered into as of
July 15, 2026 by and between **Northwind Analytics, Inc.**, a Delaware
corporation ("Provider"), and **Cedar Grove Retail LLC**, a California
limited liability company ("Customer").

## 1. Services and Statements of Work
Provider will perform the services described in one or more statements of
work executed by the parties (each, a "SOW"). Each SOW incorporates this
Agreement by reference. This Agreement alone does not obligate either party
to order or perform services; only a signed SOW does.

## 2. Order of Precedence
In a conflict between this Agreement and a SOW, this Agreement controls,
except where the SOW expressly states that a specific provision supersedes
this Agreement for that SOW only.

## 3. Fees and Payment
Fees are charged on a time-and-materials basis at the rates in the applicable
SOW. Provider invoices monthly; Customer pays undisputed amounts within
thirty (30) days of the invoice date. Late amounts accrue interest at the
lesser of 1.5% per month or the maximum rate permitted by law. Pre-approved
expenses are reimbursed at cost.

## 4. Intellectual Property
Upon full payment for a deliverable, Provider assigns to Customer all right,
title and interest in that deliverable, excluding Provider's pre-existing
tools, methods and know-how ("Provider Materials"). Provider retains all
right in Provider Materials and grants Customer a perpetual, non-exclusive
licence to use Provider Materials solely as incorporated in the deliverables.

## 5. Confidentiality
Each party's confidentiality obligations are governed by the Mutual
Non-Disclosure Agreement between the parties dated July 15, 2026, which
survives and is incorporated by reference.

## 6. Warranties
Provider warrants that the services will be performed in a professional and
workmanlike manner. Customer's exclusive remedy for breach of this warranty
is re-performance of the deficient services within thirty (30) days of
notice. EXCEPT AS STATED, THE SERVICES ARE PROVIDED WITHOUT OTHER WARRANTIES,
EXPRESS OR IMPLIED.

## 7. Limitation of Liability
Except for the Excluded Claims, each party's total liability arising out of
this Agreement will not exceed the fees paid or payable under the applicable
SOW in the twelve (12) months preceding the event giving rise to the claim.
Neither party is liable for indirect, incidental or consequential damages.
"Excluded Claims" means breaches of confidentiality, a party's
indemnification obligations, and Provider's IP-infringement indemnity, none
of which are subject to the cap.

## 8. Indemnification
Provider will defend and indemnify Customer against third-party claims that a
deliverable infringes that third party's intellectual-property rights. Each
party will indemnify the other for its own breach of Section 5
(Confidentiality).

## 9. Term and Termination
This Agreement has an initial term of two (2) years and renews for successive
one-year terms unless either party gives notice of non-renewal at least
sixty (60) days before the end of the then-current term. Either party may
terminate for convenience on sixty (60) days' written notice, or for an
uncured material breach on thirty (30) days' written notice. Termination of
this Agreement terminates all SOWs unless the parties agree otherwise.

## 10. Governing Law; Disputes
This Agreement is governed by the laws of the State of Delaware. The parties
submit to the exclusive jurisdiction of the state and federal courts located
in Wilmington, Delaware.

## 11. Notices; General
Notices are effective on receipt at the addresses on the signature blocks.
This Agreement, the NDA and each SOW are the entire agreement on their
subject matter, amendable only in a signed writing, and may be executed in
counterparts.

PROVIDER: NORTHWIND ANALYTICS, INC.   CUSTOMER: CEDAR GROVE RETAIL LLC
By: ____________________              By: ____________________
Name / Title:                         Name / Title:
```

Drafting notes: the liability cap is rendered as "the fees paid or payable … in the twelve (12) months preceding" with an **explicit Excluded-Claims carve-out list** matching the inputs; confidentiality **points to the existing NDA** rather than restating it (register consistency); no cap figure, indemnity scope or fee rate was invented — all trace to the supplied terms, and the SOW rate card is deferred to the SOW skill.

---

## Document structure

```
MSA (deal-doc v1)
├── Preamble             parties, roles, effective date         — mandatory
├── §1 Services & SOWs   SOW model; MSA binds nothing alone     — mandatory
├── §2 Order of precedence                                      — mandatory
├── §3 Fees & payment    basis, cadence, window, late interest  — mandatory
├── §4 Intellectual property  ownership + licence-back          — mandatory
├── §5 Confidentiality   restate or reference the NDA           — mandatory
├── §6 Warranties        scope + exclusive remedy               — mandatory
├── §7 Limitation of liability  cap + Excluded Claims           — mandatory
├── §8 Indemnification   IP + confidentiality (as elected)      — mandatory
├── §9 Term & termination  initial, renewal, for cause/convenience — mandatory
├── §10 Governing law & disputes                                — mandatory
├── §11 Notices & general boilerplate                           — mandatory
├── §  Insurance         only if required                       — optional
└── Signature blocks                                            — mandatory
```

---

## Code tables

### Fee basis

| Basis | Payment clause phrasing |
|---|---|
| `fixed` | fixed fee per the SOW, invoiced on the SOW's milestone schedule |
| `time-and-materials` | rates per the SOW rate card, invoiced on actuals |
| `subscription` | recurring fee per billing period, invoiced in advance |

### Liability-cap references (state one explicitly; never leave the cap open)

| Cap basis | Rendered as |
|---|---|
| `fees-12-months` | fees paid or payable in the 12 months preceding the claim |
| `total-fees` | total fees paid or payable under the applicable SOW |
| `fixed-amount` | a stated currency amount (only if the parties agreed one) |

### Common uncapped carve-outs (include only those elected)

`confidentiality breach` · `IP indemnity` · `indemnification obligations` · `gross negligence / wilful misconduct` · `payment obligations`

---

## Calculation rules

- **The liability cap must resolve to a determinable figure** — a stated basis (12-month fees, total fees) or an agreed fixed amount. Never leave "$___" or an unstated cap; if not supplied, ask.
- **Excluded Claims are listed explicitly** and must be internally consistent between the cap clause and the indemnity clause (an item indemnified uncapped must appear in the carve-out list).
- Any example figure in the draft (late interest, a sample cap) is **recomputed**, not copied.
- Payment window, notice periods and term rendered as spelled-out-then-bracketed numbers; dates long-form in the body, ISO in the register.

---

## Validation checklist

- [ ] Parties, roles, effective date and governing law identical to the Deal Facts register (term sheet / NDA)
- [ ] SOW model stated: services performed under SOWs; MSA alone binds nothing; order of precedence fixed
- [ ] Fee basis, invoicing cadence and payment window all present and explicit
- [ ] IP ownership and any licence-back stated; nothing about ownership left implicit
- [ ] Liability cap resolves to a determinable figure; Excluded Claims listed and consistent with the indemnities
- [ ] Warranty scope and its exclusive remedy present; disclaimer of other warranties included
- [ ] Term, renewal and both termination routes (convenience / for cause) present
- [ ] No invented cap, indemnity, fee, party or governing law; open risk terms and placeholders listed in the closing note
- [ ] Output labelled a draft for legal review, not legal advice

*Last updated: 2026-07-09 — verify the house MSA template and confirm the negotiated liability cap, indemnities and IP terms with counsel before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Draft a Statement of Work (SOW)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `ad8c9cb7-d78a-4857-bead-426685b103b9`

Convert a scope brief into a ready-to-review SOW under an MSA — deliverables with acceptance criteria, milestone schedule, and a fee schedule whose total is recomputed from its milestones, plus assumptions, dependencies and change control


**Full skill instructions — Draft a Statement of Work (SOW):**

# Draft a Statement of Work (SOW)

## Skill: Convert a scope brief into a ready-to-review statement of work under an MSA

**Region:** Global (jurisdiction-neutral structure; worked example US-flavoured)
**Category:** Document Drafting (commercial contracts)
**Does:** Takes a scope brief and produces a **professional first draft of a statement of work** that attaches to a master services agreement — scope and deliverables, milestones and schedule, acceptance criteria, the fee schedule with its build-up, assumptions and dependencies, and change-control — so the parties can order a specific piece of work under their framework contract.
**Standard:** house schema `deal-doc v1` (parties and fee basis reconcile with the MSA; the milestone fee schedule recomputes to the total)

> This drafts the **work order** that hangs off an MSA; risk terms (liability, IP, warranties) live in the MSA and are **not** restated here. The output is a **draft for review**, not legal or professional advice. The AI **recomputes the fee total** from its milestones and **never invents** a deliverable, a date, a rate or an acceptance standard — a missing scope element, rate or milestone stops the run with a question.

---

## When this applies

- Ordering a specific engagement under an existing MSA (consulting, implementation, creative, managed services).
- Step 4 of the **commercial deal papering** set: it inherits parties and fee basis from the MSA and turns the term sheet's commercials into a schedule of deliverables and payments.
- Any repeatable "here is exactly what we'll do, by when, for how much" work order.

---

## Input data required

| Group | Fields |
|---|---|
| Governing MSA | the MSA it attaches to (parties, date); confirmation the SOW incorporates the MSA |
| Scope | the deliverables (each named and described); explicit out-of-scope items |
| Schedule | milestones with dates; the overall start and end dates |
| Acceptance | acceptance criteria and the review/acceptance window per deliverable |
| Fees | fee basis (fixed / T&M / milestone); the rate card or milestone amounts; invoicing trigger per milestone; expenses treatment |
| Assumptions & dependencies | what the SOW assumes; what the customer must provide and by when |
| Personnel (optional) | key roles/named staff; customer's responsible contact |
| Change control | how scope changes are ordered and priced (default: written change order signed by both) |

If a deliverable, a milestone date, a rate/amount, or the acceptance criteria are missing, **ask** — a SOW that guesses scope or price is the document most likely to cause a dispute.

---

## Drafting procedure

1. **Read the source** — the scope brief plus the `deal-doc v1` register and fee basis from the MSA. Name the MSA it attaches to; reuse the parties unchanged.
2. **Enumerate deliverables** — one row each, with description and acceptance criteria. List out-of-scope items explicitly to bound the work.
3. **Build the milestone schedule** — each milestone with its deliverable(s), date and payment amount or trigger.
4. **Recompute the fee total** — total fee = sum of milestone amounts (fixed) or the stated cap/estimate (T&M); flag any mismatch with a quoted total.
5. **State assumptions and dependencies** — including customer-provided inputs and their due dates, since these drive the schedule.
6. **Emit the output** — the SOW in markdown, then **validate**. Close with the fee arithmetic and every open scope/date/rate for confirmation.

---

## Source → SOW field map

| From the brief | → Section |
|---|---|
| Governing MSA | Header ("under the MSA dated …") |
| Deliverables | § Scope & Deliverables (table) |
| Out-of-scope | § Out of Scope |
| Milestones & dates | § Schedule & Milestones |
| Acceptance criteria & window | § Acceptance |
| Rate card / milestone amounts | § Fees (schedule + recomputed total) |
| Invoicing triggers | § Invoicing |
| Assumptions | § Assumptions |
| Customer inputs & due dates | § Customer Dependencies |
| Change process | § Change Control |
| Key roles | § Personnel (optional) |

---

## Worked example (end-to-end)

### Input — scope brief, MSA register carried forward

```
[Under MSA dated 2026-07-15 between Provider = Northwind Analytics, Inc. and
 Customer = Cedar Grove Retail LLC; fee basis: milestone fixed fees]

Engagement: build Customer a retail demand-forecasting model and dashboard.
Deliverables:
  D1 Data assessment & plan — accepted when Customer signs off the plan.
  D2 Forecasting model (trained, documented) — accepted on hitting agreed
     backtest accuracy of ≥ 85% on the holdout set.
  D3 Dashboard + handover training — accepted after a 10-business-day review.
Out of scope: ongoing model retraining; data-warehouse migration.
Milestones & fees:
  M1 (D1) due 2026-08-15 — $40,000
  M2 (D2) due 2026-10-01 — $95,000
  M3 (D3) due 2026-11-15 — $45,000
Quoted total: $180,000. Invoicing: on acceptance of each milestone, net 30
  per the MSA. Expenses: pre-approved travel at cost.
Customer dependencies: production sales data by 2026-08-01; a named data owner.
Change control: written change order signed by both.
```

### After extraction + recompute (intermediate)

```json
{
  "milestones": [
    { "id": "M1", "deliverable": "D1", "due": "2026-08-15", "fee": 40000 },
    { "id": "M2", "deliverable": "D2", "due": "2026-10-01", "fee": 95000 },
    { "id": "M3", "deliverable": "D3", "due": "2026-11-15", "fee": 45000 }
  ],
  "computedTotal": 180000,
  "quotedTotal": 180000,
  "reconciles": true
}
```

### Output — statement of work (markdown)

```markdown
# STATEMENT OF WORK #1

This Statement of Work ("SOW") is entered into as of July 15, 2026 under, and
incorporates, the Master Services Agreement between **Northwind Analytics,
Inc.** ("Provider") and **Cedar Grove Retail LLC** ("Customer") dated
July 15, 2026 (the "MSA"). Capitalized terms not defined here have the
meanings given in the MSA. In a conflict, the MSA controls except where this
SOW expressly states otherwise for this SOW.

## 1. Scope and Deliverables
Provider will build Customer a retail demand-forecasting model and dashboard,
comprising:
| ID | Deliverable | Acceptance criteria |
|---|---|---|
| D1 | Data assessment & plan | Customer's written sign-off of the plan |
| D2 | Forecasting model (trained, documented) | Backtest accuracy ≥ 85% on the agreed holdout set |
| D3 | Dashboard + handover training | Completion of a 10-business-day review with no material defects |

## 2. Out of Scope
Ongoing model retraining and any data-warehouse migration are out of scope
and, if required, will be ordered by a change order.

## 3. Schedule and Fees
| Milestone | Deliverable | Due | Fee |
|---|---|---|---|
| M1 | D1 | Aug 15, 2026 | $40,000 |
| M2 | D2 | Oct 1, 2026 | $95,000 |
| M3 | D3 | Nov 15, 2026 | $45,000 |
| **Total** | | | **$180,000** |

Total fee = $40,000 + $95,000 + $45,000 = **$180,000**.

## 4. Acceptance
Customer will review each deliverable within the window stated in Section 1
and either accept it or give written notice of the specific criteria not met.
A deliverable is deemed accepted if Customer does not respond within the
review window.

## 5. Invoicing
Provider invoices each milestone fee upon Customer's acceptance of the
corresponding deliverable; payment terms are net 30 per the MSA. Pre-approved
travel expenses are reimbursed at cost.

## 6. Assumptions and Customer Dependencies
This SOW assumes Customer provides production sales data by August 1, 2026
and designates a data owner as Provider's point of contact. Delay in a
dependency extends the affected milestone dates day-for-day.

## 7. Change Control
Any change to scope, schedule or fees requires a written change order signed
by both parties before the changed work begins.

PROVIDER: NORTHWIND ANALYTICS, INC.   CUSTOMER: CEDAR GROVE RETAIL LLC
By: ____________________              By: ____________________
```

Recompute note: total **recomputed** as 40,000 + 95,000 + 45,000 = 180,000, reconciling with the quoted $180,000 (`reconciles: true`); no deliverable, date, rate or acceptance standard invented — all trace to the brief, and no risk terms were restated (they live in the MSA).

---

## Document structure

```
SOW (deal-doc v1)
├── Header               attaches to & incorporates the MSA       — mandatory
├── §1 Scope & deliverables  deliverable table + acceptance each  — mandatory
├── §2 Out of scope      explicit exclusions                      — mandatory
├── §3 Schedule & fees   milestone table + recomputed total       — mandatory
├── §4 Acceptance        criteria + review window + deemed-accept — mandatory
├── §5 Invoicing         trigger per milestone; ties to MSA terms — mandatory
├── §6 Assumptions & dependencies  customer inputs + due dates    — mandatory
├── §7 Change control    written change order                     — mandatory
├── §  Personnel         key roles / named staff                  — optional
└── Signature blocks                                              — mandatory
```

---

## Code tables

### Fee basis (must match the MSA's basis)

| Basis | Fee section shows |
|---|---|
| `fixed-milestone` | milestone table; total = sum of milestone fees |
| `time-and-materials` | rate card + an estimate/cap; total labelled "estimated, not to exceed" |
| `recurring` | period fee × number of periods |

### Acceptance mechanisms

| Mechanism | Phrasing |
|---|---|
| `sign-off` | accepted on Customer's written sign-off |
| `criteria` | accepted on meeting stated objective criteria (e.g. an accuracy threshold) |
| `review-window` | deemed accepted if no written rejection within N business days |

---

## Calculation rules

- **Fixed fee total = sum of milestone fees**, recomputed and shown; T&M totals are an **estimate/not-to-exceed**, never a firm total. Show the arithmetic in a closing note.
- Reconcile any quoted total against the recomputed schedule; on mismatch, show both and flag.
- Milestone dates are consistent and ordered; dependency delays are tied to the schedule explicitly.
- Money with explicit currency; dates long-form in the body, ISO in the register.

---

## Validation checklist

- [ ] Header states the MSA it attaches to and that it incorporates the MSA; parties identical to the register
- [ ] Every deliverable has a description **and** an acceptance criterion; out-of-scope items listed
- [ ] Milestone schedule complete with dates and amounts; total **recomputed** from the schedule
- [ ] Any quoted total reconciled against the recomputed total; mismatch flagged
- [ ] Acceptance mechanism and review window stated per deliverable
- [ ] Invoicing trigger ties to the MSA's payment terms; no risk/IP/warranty terms restated here
- [ ] Assumptions and customer dependencies (with due dates) stated
- [ ] No invented scope, dates, rates or acceptance standards; open items listed in the closing note
- [ ] Output labelled a draft for review, not legal or professional advice

*Last updated: 2026-07-09 — verify the governing MSA's terms and confirm scope, milestones and fees with the engagement owner before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Draft a Board Resolution / Written Consent

**Type:** Skill  
**Region:** universal  
**Skill ID:** `28dcda6e-3446-40dc-97b8-28f3dc77a814`

Convert a corporate-action request into a ready-to-review board resolution or unanimous written consent — recitals, resolved clauses approving the action and authorizing named officers to execute the documents, with figures and document titles matched to the transaction papers


**Full skill instructions — Draft a Board Resolution / Written Consent:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Contract & Deal Documentation filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
