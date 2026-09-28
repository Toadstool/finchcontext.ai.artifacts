# Build a Regulatory-Change Impact Brief

## Skill: Convert a new rule or amendment into an applicability-tested impact brief

**Region:** Global (multi-jurisdiction — US Federal Register, EU EUR-Lex, UK SIs, or any official-gazette text)
**Category:** Document Intelligence (regulatory change)
**Does:** Takes the text of a new or amended rule (a US Federal Register document, an EU regulation/directive from EUR-Lex, a UK statutory instrument, or any jurisdiction's gazette text) plus the organisation's profile, and produces an **impact brief** — instrument identification, an applicability test answered against the profile, an obligations table with every effective/compliance/transition date, and a map of affected internal policies — so compliance knows *whether it applies, what it requires, and by when*.
**Standard:** house schema `reg-impact v1` (JSON + markdown rendering)

> The brief works from the **supplied rule text only** — the AI must not fill gaps from memory of the rule, and must pin every obligation and date to a pinpoint citation (§/article/recital). Applicability answers are `in-scope / out-of-scope / needs-facts`, each tied to a scope provision and a profile fact; where the profile lacks the fact, the brief asks rather than assumes. The output is triage for counsel/compliance — not legal advice.

---

## When this applies

- Horizon scanning: a new rule lands and someone must decide in a day whether it matters.
- Building the compliance plan once a rule is confirmed in scope (obligations → owners → dates).
- The same procedure runs on any jurisdiction's instrument — only the identification step and citation grammar change (see code tables).

---

## Input data required

| Group | Fields |
|---|---|
| Instrument | the rule text (or the operative excerpts) with its official identifiers; publication source and date |
| Organisation profile | jurisdictions of operation; sector/activities; relevant size thresholds (employees, revenue, balance sheet); entity types; existing licences/registrations |
| Policy inventory (optional) | list of internal policies/procedures with one-line scope each — enables the affected-policy map |

If only a summary or press release is supplied, **stop and ask for the rule text** — a brief built on a summary inherits its omissions.

---

## Conversion procedure

1. **Identify the instrument** — jurisdiction, type (see code table), official citation, issuing body, publication date and source. Record whether it is final/adopted or a proposal — a proposal's brief must say so in the header.
2. **Extract the dates** — publication, entry into force, applicability/compliance date(s), transposition deadline (directives), transition/grandfathering windows. One row per date with its pinpoint citation; compute intervals (e.g. "180 days after publication") explicitly and show the arithmetic.
3. **Extract the scope provisions** — who/what is covered, exclusions, thresholds. Decompose into individually answerable applicability questions.
4. **Run the applicability test** — answer each question from the organisation profile: `in-scope`, `out-of-scope`, or `needs-facts` (state exactly which fact is missing). The overall verdict is the conjunction, stated conservatively.
5. **Build the obligations table** — one row per distinct duty: what must be done, who inside the rule it binds, the trigger/deadline, the pinpoint citation, and (if a policy inventory was supplied) which internal policy it touches.
6. **Emit the output** — header verdict first, then dates, applicability detail, obligations, affected-policy map, and open questions; **validate** against the checklist.

---

## Source → brief field map

| From the inputs | → Field |
|---|---|
| Identifiers, body, publication | `instrument{}` (incl. `status: final/proposal`) |
| Each date provision | `dates[]` → `{ event, date, basis, ref }` |
| Each scope/exclusion/threshold provision | `applicability.questions[]` → `{ question, ref, answer, profileFact }` |
| Conjunction of answers | `applicability.verdict` |
| Each duty | `obligations[]` → `{ duty, boundParty, deadline, ref, policiesTouched[] }` |
| Profile gaps | `openQuestions[]` |

---

## Worked example (end-to-end)

### Input — organisation profile + a US Federal Register final rule (fictional, excerpted)

```
Profile: Harbor Peak Outfitters, Inc. — US online retailer; 640 employees;
FY2025 revenue $92M; not a financial institution; operates a consumer
loyalty program with stored payment credentials; existing policies:
P-07 Incident Response, P-11 Vendor Management, P-14 Privacy Notice.

Rule text (excerpts): "Consumer Data Incident Reporting Rule", Agency: FTC.
91 FR 41220, published 2026-06-15. Final rule.
  § 402.2 Scope. This part applies to any person that collects or maintains
  covered consumer data of more than 250,000 US consumers annually, other
  than financial institutions subject to [separate rule].
  § 402.4(a) A covered person shall report a qualifying data incident to the
  Commission within 72 hours of determination.
  § 402.4(c) A covered person shall maintain a written incident-response
  program reasonably designed to detect qualifying incidents.
  § 402.6 Effective date. This part is effective 60 days after publication;
  compliance with § 402.4(c) is required within 180 days after the
  effective date.
```

### After extraction + normalization (intermediate)

```json
{
  "instrument": { "jurisdiction": "US", "type": "federal-register-final-rule",
                  "title": "Consumer Data Incident Reporting Rule", "citation": "91 FR 41220",
                  "body": "FTC", "published": "2026-06-15", "status": "final" },
  "dates": [
    { "event": "publication", "date": "2026-06-15", "basis": "91 FR 41220", "ref": "header" },
    { "event": "effective", "date": "2026-08-14", "basis": "60 days after publication: 2026-06-15 + 60d", "ref": "§402.6" },
    { "event": "compliance — §402.4(c) IR program", "date": "2027-02-10", "basis": "180 days after effective: 2026-08-14 + 180d", "ref": "§402.6" }
  ],
  "applicability": {
    "questions": [
      { "question": "Collects/maintains covered data of > 250,000 US consumers annually?", "ref": "§402.2",
        "answer": "needs-facts", "profileFact": "loyalty program exists; consumer count not in profile" },
      { "question": "Financial institution (excluded)?", "ref": "§402.2", "answer": "in-scope (not excluded)",
        "profileFact": "profile: not a financial institution" }
    ],
    "verdict": "likely in-scope — pending consumer-count confirmation"
  },
  "obligations": [
    { "duty": "Report qualifying incidents to FTC within 72h of determination", "boundParty": "covered person",
      "deadline": "from 2026-08-14 (effective date)", "ref": "§402.4(a)", "policiesTouched": ["P-07 Incident Response"] },
    { "duty": "Maintain written incident-response program designed to detect qualifying incidents", "boundParty": "covered person",
      "deadline": "by 2027-02-10", "ref": "§402.4(c)", "policiesTouched": ["P-07 Incident Response", "P-11 Vendor Management"] }
  ],
  "openQuestions": [
    "Annual count of US consumers whose covered data is maintained — needed to settle §402.2 scope.",
    "Definition of 'qualifying data incident' (§402.3, not supplied) — request full rule text."
  ]
}
```

### Output — impact brief (markdown rendering)

```markdown
# Regulatory Impact Brief — FTC Consumer Data Incident Reporting Rule (91 FR 41220)
**Status: FINAL · Verdict: LIKELY IN-SCOPE** — pending one fact (consumer count).
Published 2026-06-15 · Effective **2026-08-14** · IR-program compliance **2027-02-10**

## Applicability
| Scope question (ref) | Answer | Basis |
|---|---|---|
| > 250k US consumers' covered data annually? (§402.2) | **needs-facts** | loyalty program suggests yes; count unconfirmed |
| Financial-institution exclusion? (§402.2) | not excluded | profile: not a financial institution |

## Obligations
| Duty | Deadline | Ref | Policies touched |
|---|---|---|---|
| Report qualifying incidents to FTC within 72h of determination | from 2026-08-14 | §402.4(a) | P-07 |
| Written incident-response program detecting qualifying incidents | by 2027-02-10 | §402.4(c) | P-07, P-11 |

## Open questions
1. Annual US-consumer count — settles scope.
2. §402.3 definitions not supplied — obtain full text.

*Dates recomputed: effective = 2026-06-15 + 60d = 2026-08-14; compliance = 2026-08-14 + 180d = 2027-02-10.*
```

Normalisations shown: relative dates **computed and shown** (+60d, +180d); the missing definitions section becomes an open question, not a from-memory gloss; the scope threshold the profile can't answer yields `needs-facts`, and the verdict stays conservative.

---

## Document structure

```
reg-impact v1
├── instrument      { jurisdiction, type, title, citation, body,
│                     published, status }                       — mandatory
├── dates[]         { event, date, basis (arithmetic shown), ref } — mandatory
├── applicability   { questions[], verdict }                    — mandatory
├── obligations[]   { duty, boundParty, deadline, ref,
│                     policiesTouched[] }                       — mandatory (may be empty if out-of-scope)
├── policyMap       derived view: policy → obligations          — when inventory supplied
└── openQuestions[]                                             — mandatory (may be empty)
```

---

## Code tables

### Instrument type by jurisdiction (`instrument.type`)

| Jurisdiction | Types | Identifier / citation form |
|---|---|---|
| US | `federal-register-final-rule`, `federal-register-proposed-rule` (NPRM), `agency-guidance` | `NN FR NNNNN`; codified `NN CFR Part NNN` |
| EU | `regulation` (directly applicable), `directive` (needs national transposition — record the deadline), `delegated/implementing-act` | CELEX / OJ reference, e.g. `Regulation (EU) 2026/NNN` |
| UK | `statutory-instrument`, `act-commencement`, `regulator-rules` (e.g. handbook instrument) | `SI 2026/NNN` |
| other | `gazette-instrument` | jurisdiction's official citation, recorded verbatim |

### Date events (`dates[].event`)

| Event | Notes |
|---|---|
| `publication` | gazette/OJ/FR date |
| `entry-into-force` / `effective` | compute relative formulas; show arithmetic |
| `applicability` | EU regulations often split force vs. application |
| `transposition-deadline` | directives only — national law may add stricter/earlier duties |
| `compliance` | per-obligation, may differ by provision |
| `transition-ends` | grandfathering windows |

### Applicability answer

| Code | Meaning |
|---|---|
| `in-scope` | profile fact satisfies the provision — both cited |
| `out-of-scope` | exclusion/threshold met — cited |
| `needs-facts` | profile lacks the fact — named explicitly |

---

## Calculation rules

- **Every relative date computed** ("60 days after publication") with the arithmetic shown; day-count conventions taken from the rule text, and flagged if the text is silent.
- **Verdict is conservative** — one `needs-facts` on a conjunctive scope test caps the verdict at "likely"; the brief never declares out-of-scope on a missing fact.
- **One duty per obligations row** — a provision imposing three duties yields three rows, each with its own deadline and citation.
- Directives (EU): record both the transposition deadline and a note that national implementing law governs the final obligations.
- Proposals: header must carry `status: PROPOSAL` and the comment deadline as a date row.

---

## Validation checklist

- [ ] Full rule text (not a summary) supplied; instrument type, citation, body, status identified per the jurisdiction's form
- [ ] All dates extracted, relative dates recomputed with arithmetic shown; transposition/transition rows present where the type requires
- [ ] Scope decomposed into single-provision questions; every answer cites both the provision and the profile fact (or names the missing fact)
- [ ] Verdict follows conservatively from the answers; no scope conclusion rests on facts the profile doesn't contain
- [ ] Every obligation has one duty, a bound party, a deadline, a pinpoint citation, and policy mapping where an inventory was supplied
- [ ] Nothing sourced from memory of the rule; gaps in supplied text logged as open questions; brief framed as triage for counsel/compliance

*Last updated: 2026-09-27 — rule texts amend; confirm you hold the current consolidated text before relying on the brief.*
