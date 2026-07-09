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
