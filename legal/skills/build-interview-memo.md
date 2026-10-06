# Build a Witness Interview Memo (Upjohn)

## Skill: Convert interview notes into a privileged witness interview memo

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (interview memo)
**Does:** Takes an investigator's interview notes and produces a structured, privileged **interview memo** — recording the **Upjohn warning**, the topics covered, a factual summary, credibility observations, follow-ups, and the privilege designation — for an internal investigation file.
**Standard:** Legal Data Intelligence model (Disputes & Investigations — *Investigate*) · *Upjohn Co. v. United States*, 449 U.S. 383 · attorney work-product doctrine

> An interview memo is **attorney work product** and typically privileged. It must record that the **Upjohn ("corporate Miranda") warning** was given — counsel represents the company, not the witness; the privilege belongs to the company and may be waived by it. The AI summarises the notes faithfully and does **not** embellish or draw conclusions about guilt. Confirm the privilege posture with counsel.

---

## When this applies

- Documenting a witness interview during an internal/regulatory investigation.
- The *Investigate* phase: contemporaneous, privileged record of what was said.

---

## Input data required

| Group | Fields |
|---|---|
| Header | witness name/role, date, interviewers, counsel present, location/remote |
| Upjohn | warning given (Y/N), witness acknowledgement |
| Topics | list of topics/areas covered |
| Substance | the factual summary by topic |
| Assessment | credibility/demeanour notes; documents shown |
| Follow-up | open items, documents to obtain, re-interview needs |

If the Upjohn warning status is unknown, **ask** — its presence is material to privilege and admissibility.

---

## Conversion procedure

1. **Read the source** — interview notes (pasted).
2. **Build the header** and record the **Upjohn** warning and acknowledgement.
3. **Summarise by topic** — faithful factual summary; quote sparingly and mark verbatim quotes.
4. **Note assessment** — credibility/demeanour as observations, not conclusions.
5. **List follow-ups** — open items and documents to obtain.
6. **Emit the memo** with a privilege legend.

---

## Source → memo section map

| From the source | → Memo section |
|---|---|
| Witness/date/interviewers | Header |
| Warning given/acknowledged | Upjohn Warning |
| Topics | Topics Covered |
| Notes by topic | Summary |
| Demeanour/documents shown | Assessment / Exhibits |
| Open items | Follow-Up |

---

## Calculation rules

- The memo is **privileged work product**; the legend appears at the top.
- The **Upjohn warning** section is mandatory and states whether it was given and acknowledged.
- Verbatim quotes are marked as quotes; everything else is a paraphrase attributed to the witness.

---

## Worked example (end-to-end)

### Input — interview notes

```
Witness: R. Patel, Deal Desk Analyst. Date 2026-02-26, remote (video). Interviewers: J. Okafor
(counsel), L. Sims (investigator). Upjohn given and acknowledged. Topics: discount approvals, the
Q1 deal, communications with A. Chen.
Notes: Patel says he applied the discount after Chen's email proposing it; believed Chen had approved
it; "I never sign off on pricing myself." Will provide the approval email thread. Calm, cooperative.
Open: reconcile with CRM note OPP-8891; possible re-interview after document review.
```

### Output — interview memo (Markdown)

```
PRIVILEGED & CONFIDENTIAL — ATTORNEY WORK PRODUCT
Prepared at the direction of counsel for the purpose of legal advice

# Interview Memorandum — R. Patel

Witness: R. Patel (Deal Desk Analyst)   Date: 2026-02-26   Location: Remote (video)
Interviewers: J. Okafor (counsel), L. Sims (investigator)

## Upjohn Warning
Counsel advised that counsel represents the Company and not the witness, that the
conversation is privileged and the privilege belongs to and may be waived by the Company.
Witness acknowledged understanding.

## Topics Covered
1. Discount approval process   2. The Q1 deal   3. Communications with A. Chen

## Summary
- Patel applied the discount to the Q1 deal after receiving A. Chen's email proposing it.
- Patel believed the discount had been approved by Chen.
- Patel stated, verbatim: "I never sign off on pricing myself."

## Assessment / Exhibits
- Demeanour calm and cooperative (observation only).
- Witness agreed to provide the approval email thread.

## Follow-Up
- Obtain the approval email thread from the witness.
- Reconcile with CRM note OPP-8891; consider re-interview after document review.
```

The memo carries the privilege legend, records the **Upjohn** warning and acknowledgement, summarises faithfully by topic with the one verbatim quote marked, keeps demeanour as an observation, and lists follow-ups.

---

## Validation checklist

- [ ] Privilege/work-product legend present
- [ ] **Upjohn warning** recorded (given + acknowledged)
- [ ] Header complete (witness, date, interviewers, counsel present)
- [ ] Summary faithful to the notes; verbatim quotes marked; no added conclusions
- [ ] Assessment kept as observation; exhibits/documents noted
- [ ] Follow-up items listed

---

*Last updated: 2026-06-20 — interview-memo privilege and the Upjohn framework are jurisdiction-specific; confirm the privilege posture and warning language with counsel, and align to the Legal Data Intelligence model (Investigate) before filing the memo.*
