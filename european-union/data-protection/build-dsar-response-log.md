# Build a DSAR Response & Disclosure Log (EU GDPR)

## Skill: Convert a subject access request into a response workflow and disclosure log

**Region:** European Union (EU/EEA-wide)
**Category:** Data Protection — Subject Access Request (GDPR Article 15)
**Does:** Takes a **Data Subject Access Request (DSAR)** and the located personal data and produces a structured **response workflow and disclosure log** — identity verification, the search scope, a per-document disclosure decision, the **restrictions/limits applied** (rights of others, member-state restrictions under Art. 23, legal professional privilege), the redaction record, and the **one-month** deadline tracking.
**Standard:** Regulation (EU) 2016/679 (GDPR) Article 15 · Article 12(3) (one-month response) · Article 23 / national restrictions · EDPB Guidelines 01/2022 on the right of access · *Legal Data Intelligence model (Data Protection Compliance)*

> A DSAR gives an individual the right to a copy of their personal data under **Article 15**, subject to **the rights and freedoms of others** (Art. 15(4)), **member-state restrictions** (Art. 23, e.g. legal privilege, crime/tax), and the manifestly-unfounded/excessive limit (Art. 12(5)). The response is due **without undue delay and within one month** (extendable by two months for complex/numerous requests). The AI organises the disclosure log and applies the stated restriction rules; it does **not** make final legal calls — those are confirmed by the data protection officer / counsel.

---

## When this applies

- A controller responding to a DSAR under the GDPR (the UK GDPR Art. 15 equivalent differs in the detail of national exemptions).
- Logging the search, the per-item disclose/redact/withhold decision, restrictions, and the deadline.

---

## Input data required

| Group | Fields |
|---|---|
| Request | requester, date received, identity verified (Y/N), clarification sought |
| Scope | systems searched, date range, search terms |
| Items | per document: id, source, contains-third-party-data, privilege flag |
| Decision | disclose / redact / withhold; restriction basis |
| Deadline | due date (one month from valid request); extension applied |

If identity is unverified or scope is ambiguous, **ask** — the clock starts on a *valid, clarified* request, and disclosure to an unverified requester is a breach.

---

## Conversion procedure

1. **Read the source** — the request, search results and review coding (CSV/JSON/pasted).
2. **Verify & date** — record identity verification and compute the one-month due date.
3. **Log the search** — systems, date range, terms.
4. **Decide per item** — disclose, redact (third-party data / privilege), or withhold (restriction), recording the basis.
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
| Restriction | `items[].restriction` |
| Third-party redaction | `items[].redaction` |
| Due date | `deadline` |

---

## Calculation rules

- **Due date** = valid-request date + 1 month (extendable +2 months for complex/numerous; record the reason).
- Every located item has a **decision**; a `withhold`/`redact` decision requires a stated **restriction** (Art. 15(4) rights of others, Art. 23 national restriction) or third-party-data basis.
- Disclosure only proceeds once **identity is verified**.

---

## Worked example (end-to-end)

### Input — DSAR

```
Requester: M. Lefèvre (employee). Received 2026-02-03, identity verified 2026-02-04.
Searched: HR system, email, case notes; terms {Lefèvre, employee id 4471}.
Docs: D-01 appraisal (discloses); D-02 email mentioning a colleague (redact third-party);
      D-03 legal advice on a grievance (withhold — legal privilege under national law).
```

### Output — DSAR response & disclosure log (JSON)

```json
{
  "request": {
    "requester": "M. Lefèvre",
    "receivedDate": "2026-02-03",
    "identityVerified": true,
    "validFrom": "2026-02-04"
  },
  "deadline": { "dueDate": "2026-03-04", "extensionApplied": false },
  "searchScope": {
    "systems": ["HR", "email", "case notes"],
    "terms": ["Lefèvre", "employee id 4471"]
  },
  "items": [
    { "id": "D-01", "source": "HR", "decision": "disclose", "restriction": null, "redaction": null },
    { "id": "D-02", "source": "email", "decision": "redact", "restriction": "Rights and freedoms of others (Art. 15(4))", "redaction": "Third-party personal data (colleague) redacted" },
    { "id": "D-03", "source": "case notes", "decision": "withhold", "restriction": "Legal professional privilege (national restriction under Art. 23)", "redaction": null }
  ]
}
```

Checks shown: the one-month due date `2026-03-04` runs from the valid (identity-verified) request date `2026-02-04`; disclosure proceeds only because identity is verified; the third-party email is **redacted** under Art. 15(4) and the privileged advice is **withheld** under a national Art. 23 restriction; every located item has a decision.

---

## Validation checklist

- [ ] **Identity verified** before any disclosure; valid-request date recorded
- [ ] **Due date** = valid request + 1 month (extension reason recorded if applied)
- [ ] Search scope (systems, date range, terms) logged
- [ ] **Every item has a decision**; redact/withhold decisions cite Art. 15(4) / an Art. 23 national restriction / third-party basis
- [ ] Redaction record present for redacted items
- [ ] Output is valid JSON; privilege/restriction calls confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — DSAR restrictions vary by Member State (Art. 23) and the EDPB right-of-access guidelines apply across the EEA; confirm the applicable national restrictions, the one-month/extension rules and identity-verification standard before responding.*
