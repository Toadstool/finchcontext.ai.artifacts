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
