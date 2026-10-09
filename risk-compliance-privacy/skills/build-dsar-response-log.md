# Build a DSAR Response & Disclosure Log

## Skill: Convert a subject access request into a response workflow and disclosure log

**Region:** United Kingdom
**Category:** Data Protection — Subject Access Request (UK GDPR / DPA 2018)
**Does:** Takes a **Data Subject Access Request (DSAR)** and the located personal data and produces a structured **response workflow and disclosure log** — identity verification, the search scope, a per-document disclosure decision, the **exemptions applied** (legal professional privilege, third-party data, management forecasts, crime/taxation), the redaction record, and the one-month deadline tracking.
**Standard:** UK GDPR Article 15 · Data Protection Act 2018 (Sch. 2-4 exemptions) · ICO Right of Access guidance · *Legal Data Intelligence model (Data Protection Compliance)*

> A DSAR gives an individual the right to a copy of their personal data, subject to **exemptions** and to protecting **other people's** data. The response must be provided **within one month** (extendable by two months for complex/numerous requests). The AI organises the disclosure log and applies the stated exemption rules; it does **not** make final legal calls on privilege — those are confirmed by the data protection officer / counsel.

---

## When this applies

- An organisation responding to a DSAR under UK GDPR (the EU GDPR equivalent is Article 15).
- Logging the search, the per-item disclose/redact/withhold decision, exemptions, and the deadline.

---

## Input data required

| Group | Fields |
|---|---|
| Request | requester, date received, identity verified (Y/N), clarification sought |
| Scope | systems searched, date range, search terms |
| Items | per document: id, source, contains-third-party-data, privilege flag |
| Decision | disclose / redact / withhold; exemption applied |
| Deadline | due date (one month from valid request); extension applied |

If identity is unverified or scope is ambiguous, **ask** — the clock starts on a *valid, clarified* request, and disclosure to an unverified requester is a breach.

---

## Conversion procedure

1. **Read the source** — the request, search results and review coding (CSV/JSON/pasted).
2. **Verify & date** — record identity verification and compute the one-month due date.
3. **Log the search** — systems, date range, terms.
4. **Decide per item** — disclose, redact (third-party data / privilege), or withhold (exemption), recording the basis.
5. **Track redactions** — what and why.
6. **Emit the log** and **validate** that every item has a decision and the deadline is set.

---

## Source → log field map

| From the source | → Field |
|---|---|
| Requester / received date | `request{}` |
| Identity verified | `request.identityVerified` |
| Systems/terms | `searchScope{}` |
| Per-document decision | `items[].decision` |
| Exemption | `items[].exemption` |
| Third-party redaction | `items[].redaction` |
| Due date | `deadline` |

---

## Calculation rules

- **Due date** = valid-request date + 1 month (extendable +2 months for complex/numerous; record the reason).
- Every located item has a **decision**; a `withhold`/`redact` decision requires a stated **exemption** or third-party-data basis.
- Disclosure only proceeds once **identity is verified**.

---

## Worked example (end-to-end)

### Input — DSAR

```
Requester: J. Adeyemi (employee). Received 2026-02-03, identity verified 2026-02-04.
Searched: HR system, email, case notes; terms {Adeyemi, employee id 4471}.
Docs: D-01 appraisal, from HR (discloses); D-02 email mentioning a colleague, from email (redact third-party);
      D-03 legal advice on a grievance, from case notes (withhold — legal privilege).
```

### Output — DSAR response & disclosure log (JSON)

```json
{
  "request": {
    "requester": "J. Adeyemi",
    "receivedDate": "2026-02-03",
    "identityVerified": true,
    "validFrom": "2026-02-04"
  },
  "deadline": { "dueDate": "2026-03-04", "extensionApplied": false },
  "searchScope": {
    "systems": ["HR", "email", "case notes"],
    "terms": ["Adeyemi", "employee id 4471"]
  },
  "items": [
    { "id": "D-01", "source": "HR", "decision": "disclose", "exemption": null, "redaction": null },
    { "id": "D-02", "source": "email", "decision": "redact", "exemption": null, "redaction": "Third-party personal data (colleague) redacted" },
    { "id": "D-03", "source": "case notes", "decision": "withhold", "exemption": "Legal professional privilege (DPA 2018 Sch. 2 para. 19)", "redaction": null }
  ]
}
```

Checks shown: the one-month due date `2026-03-04` runs from the valid (identity-verified) request date `2026-02-04`; disclosure proceeds only because identity is verified; the third-party email is **redacted** and the privileged advice is **withheld** with the exemption cited; every located item has a decision.

---

## Validation checklist

- [ ] **Identity verified** before any disclosure; valid-request date recorded
- [ ] **Due date** = valid request + 1 month (extension reason recorded if applied)
- [ ] Search scope (systems, date range, terms) logged
- [ ] **Every item has a decision**; redact/withhold decisions cite third-party basis or a DPA exemption
- [ ] Redaction record present for redacted items
- [ ] Output is valid JSON; privilege/exemption calls confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — DSAR exemptions and timescales are set by UK GDPR / DPA 2018 and ICO guidance (the EU GDPR Art. 15 equivalent differs in detail); confirm the applicable exemptions, the one-month/extension rules and identity-verification standard before responding.*
