# Build a Playbook-Based Contract Review Issues List

## Skill: Convert a contract and a playbook into a clause-by-clause issues list

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / Contract Lifecycle (contract review)
**Does:** Takes a contract and a review **playbook** (standard positions and fallbacks) and produces a structured **issues list** — each clause compared to the playbook, the deviation, a **risk rating**, the preferred and fallback positions, and a redline-ready note — to speed and standardise review.
**Standard:** Legal Data Intelligence model (Corporate — contract review) · organisation contract playbook

> Playbook-based review compares a third-party paper against the organisation's standard positions and flags deviations by risk. The AI applies the **provided playbook** and identifies deviations; it does **not** substitute its own legal preferences or approve terms. Risk ratings and fallback acceptability are confirmed by the reviewing lawyer.

---

## When this applies

- First-pass review of an inbound contract against a negotiation playbook.
- Standardising review output and prioritising negotiation by risk.

---

## Input data required

| Group | Fields |
|---|---|
| Contract | the agreement text (by clause) |
| Playbook | per topic: standard position, acceptable fallback, dealbreaker |
| Risk model | risk rating scale (e.g. high/medium/low) |
| Context | deal value, counterparty leverage (optional) |

If the playbook lacks a position for a clause present in the contract, **ask** or mark `no-playbook-position` — do not improvise a standard.

---

## Conversion procedure

1. **Read the source** — contract clauses and the playbook (pasted/JSON).
2. **Match clauses to playbook topics.**
3. **Compare** — does the clause meet the standard, the fallback, or breach a dealbreaker?
4. **Rate risk** and write the **preferred / fallback** position.
5. **Draft a redline-ready note** per issue.
6. **Emit the issues list** and **validate** coverage.

---

## Source → issues-list field map

| From the source | → Field |
|---|---|
| Clause topic | `issues[].topic` |
| Contract language | `issues[].contractPosition` |
| Playbook standard/fallback | `issues[].playbookStandard` / `.fallback` |
| Compliance verdict | `issues[].status` |
| Risk | `issues[].risk` |
| Redline note | `issues[].note` |

---

## Calculation rules

- Each reviewed clause yields a `status` of `meets-standard`, `within-fallback`, `deviation`, `dealbreaker`, or `no-playbook-position` (the playbook has no position for that clause).
- **Risk** is taken from the playbook/risk scale; `dealbreaker` items are always escalated.
- Every `deviation`/`dealbreaker` carries a **redline-ready note** with the preferred position.

---

## Worked example (end-to-end)

### Input — contract vs playbook

```
Playbook: Liability cap standard = 12 months' fees (fallback: 24 months; dealbreaker: uncapped).
          Governing law standard = New York (fallback: Delaware; dealbreaker: non-US).
Contract: Liability uncapped (§11). Governing law: England & Wales (§18). Payment net 60 (§5; no playbook position).
```

### Output — issues list (JSON)

```json
{
  "issues": [
    {
      "topic": "Limitation of liability",
      "contractPosition": "Liability uncapped",
      "playbookStandard": "Cap = 12 months' fees",
      "fallback": "Cap = 24 months' fees",
      "status": "dealbreaker",
      "risk": "high",
      "note": "Reject uncapped liability. Insert cap at 12 months' fees (fallback 24). (§11)"
    },
    {
      "topic": "Governing law",
      "contractPosition": "England & Wales",
      "playbookStandard": "New York",
      "fallback": "Delaware",
      "status": "dealbreaker",
      "risk": "high",
      "note": "Non-US governing law is a dealbreaker. Propose New York (fallback Delaware). (§18)"
    },
    {
      "topic": "Payment terms",
      "contractPosition": "Net 60",
      "playbookStandard": null,
      "fallback": null,
      "status": "no-playbook-position",
      "risk": "low",
      "note": "No playbook position for payment terms; refer net 60 to finance and the reviewing lawyer for a position. (§5)"
    }
  ]
}
```

Checks shown: the uncapped liability and non-US governing law are flagged `dealbreaker` (escalated) with redline-ready notes citing the section and the preferred/fallback positions; the payment-term clause with no playbook position is marked `no-playbook-position` rather than improvised; risk ratings come from the playbook scale.

---

## Validation checklist

- [ ] Every reviewed clause has a **status** (meets/within-fallback/deviation/dealbreaker/no-playbook-position)
- [ ] **Risk rating** from the playbook scale; dealbreakers escalated
- [ ] Preferred and fallback positions stated for deviations
- [ ] **Redline-ready note** with the clause reference per issue
- [ ] No standard improvised where the playbook is silent
- [ ] Output is valid JSON; risk/acceptability confirmed with the reviewing lawyer

---

*Last updated: 2026-09-27 — review output depends on the organisation's playbook and is not legal advice; confirm risk ratings, fallback acceptability and final positions with the reviewing lawyer, and keep the playbook current.*
