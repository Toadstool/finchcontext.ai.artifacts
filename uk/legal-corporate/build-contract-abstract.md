# Build a Contract Abstract (Metadata Summary)

## Skill: Convert a contract into a structured metadata abstract

**Region:** United Kingdom (the structure is jurisdiction-neutral)
**Category:** Legal — Corporate / Contract Lifecycle (contract abstraction)
**Does:** Takes a contract and produces a structured **abstract** — parties, key dates, term/renewal/notice, value, and the substance of key clauses (assignment, change of control, indemnity, limitation of liability, IP, confidentiality, termination, governing law) — for a contract-lifecycle-management (CLM) repository.
**Standard:** Legal Data Intelligence model (Corporate — contract review) · common CLM metadata models

> A contract **abstract** turns an unstructured agreement into structured, searchable metadata. The AI extracts what the document says and **cites the clause** for each field; if a term is absent or ambiguous, it records `null` or asks rather than inventing it. The abstract is a summary, not legal advice.

---

## When this applies

- Onboarding executed contracts into a CLM/repository; portfolio review; due-diligence support.
- Building searchable metadata for renewals, obligations, and risk reporting.

---

## Input data required

| Group | Fields |
|---|---|
| Identification | title, type, parties and roles, effective date |
| Term | start, end, renewal type, notice period |
| Commercials | value, payment terms, currency |
| Key clauses | assignment, change of control, indemnity, limitation of liability, IP, confidentiality, termination, governing law/jurisdiction |
| References | clause/section number for each extracted field |

If a key clause is missing, record it as `null`/`not present` — do not infer a clause that is not in the document.

---

## Conversion procedure

1. **Read the source** — the contract text (PDF text/pasted).
2. **Extract identification and term** — parties, dates, renewal, notice.
3. **Extract commercials** — value, payment terms.
4. **Summarise key clauses** — short factual summary + the clause reference for each.
5. **Emit the abstract** and **validate** that present clauses are cited and absent ones marked.

---

## Source → abstract field map

| From the source | → Field |
|---|---|
| Title / type | `title` / `type` |
| Parties | `parties[]` |
| Effective / term dates | `term{}` |
| Renewal / notice | `term.renewal` / `term.noticePeriod` |
| Value / payment | `commercials{}` |
| Each key clause | `clauses{}` (summary + `ref`) |

---

## Calculation rules

- Dates `YYYY-MM-DD`; currency amounts as numbers with a currency code.
- Each present clause carries a **clause/section reference**; absent clauses are `null` / `"not present"`.
- The abstract is a faithful summary; no terms invented.

---

## Worked example (end-to-end)

### Input — contract (extract)

```
MASTER SERVICES AGREEMENT between Atlas Ltd ("Customer") and Beacon Services Ltd ("Supplier"),
effective 1 March 2026. Term: 2 years, auto-renews for 1-year terms unless either party gives
60 days' notice (cl. 12.1). Fees £384,000/yr, payable 30 days from invoice (cl. 5). Assignment requires
consent except to a group company (cl. 14.2). Change of control: Customer may terminate on a Supplier
change of control (cl. 14.3). Liability capped at 12 months' fees; no indirect or consequential loss (cl. 11).
Governed by the laws of England and Wales (cl. 18).
```

### Output — contract abstract (JSON)

```json
{
  "title": "Master Services Agreement",
  "type": "MSA",
  "parties": [
    { "name": "Atlas Ltd", "role": "Customer" },
    { "name": "Beacon Services Ltd", "role": "Supplier" }
  ],
  "term": {
    "effectiveDate": "2026-03-01",
    "initialTermMonths": 24,
    "renewal": "auto-renew 1-year terms",
    "noticePeriodDays": 60,
    "ref": "cl. 12.1"
  },
  "commercials": { "annualValue": 384000, "currency": "GBP", "paymentTerms": "30 days from invoice", "ref": "cl. 5" },
  "clauses": {
    "assignment": { "summary": "Consent required except assignment to a group company", "ref": "cl. 14.2" },
    "changeOfControl": { "summary": "Customer may terminate on Supplier change of control", "ref": "cl. 14.3" },
    "limitationOfLiability": { "summary": "Cap = 12 months' fees; no indirect or consequential loss", "ref": "cl. 11" },
    "indemnity": null,
    "ip": null,
    "confidentiality": null,
    "termination": { "summary": "Termination for convenience via non-renewal notice", "ref": "cl. 12.1" },
    "governingLaw": { "summary": "England and Wales", "ref": "cl. 18" }
  }
}
```

Checks shown: each present clause carries its clause reference (`cl. 14.2`, `cl. 11`, `cl. 18`); clauses not present in the extract (indemnity, IP, confidentiality) are `null` rather than invented; dates `YYYY-MM-DD`; value as a number with currency `GBP`.

---

## Validation checklist

- [ ] Parties, roles and effective date captured
- [ ] Term, renewal type and **notice period** with clause reference
- [ ] Commercials (value, currency, payment terms) captured
- [ ] Each **present** key clause summarised with a **clause reference**; absent clauses `null`/"not present"
- [ ] Dates `YYYY-MM-DD`; output is valid JSON
- [ ] No terms invented; ambiguities flagged

---

*Last updated: 2026-06-20 — clause interpretation is contract- and jurisdiction-specific; an abstract is a summary, not legal advice — confirm key terms against the executed contract and with counsel before relying on the metadata for renewals or risk decisions.*
