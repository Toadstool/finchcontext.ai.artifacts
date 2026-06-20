# Build a DSAR Response & Disclosure Log (GDPR / BDSG)

## Skill: Convert a subject access request into a response workflow and disclosure log (Auskunftsersuchen)

**Region:** Germany (Deutschland)
**Category:** Data Protection — Subject Access Request / Auskunftsrecht (GDPR Art. 15 / §34 BDSG)
**Does:** Takes a **subject access request** (Auskunftsersuchen) under **GDPR Article 15** and the located personal data and produces a structured **response workflow and disclosure log** — identity verification, the search scope, a per-document disclosure decision, the **restrictions applied** (rights of others, §34/§29 BDSG limitations, legal privilege), the redaction record, and the **one-month** deadline tracking.
**Standard:** Regulation (EU) 2016/679 (GDPR/DSGVO) Article 15 · §34 / §29 BDSG (limitations of the right of access) · supervisory-authority guidance · *Legal Data Intelligence model (Data Protection Compliance)*

> The **Auskunftsrecht** (Art. 15) gives an individual the right to a copy of their personal data, subject to **the rights and freedoms of others** (Art. 15(4)) and **BDSG limitations** (e.g. §34 exceptions, §29 confidentiality/professional secrecy). The response is due **without undue delay and within one month** (extendable by two months for complex/numerous requests). The AI organises the disclosure log and applies the stated restriction rules; it does **not** make final legal calls — those are confirmed by the Datenschutzbeauftragter/counsel.

---

## When this applies

- A controller responding to an Auskunftsersuchen under the GDPR/BDSG.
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
4. **Decide per item** — disclose, redact (third-party data / privilege), or withhold (BDSG limitation), recording the basis.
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
- Every located item has a **decision**; a `withhold`/`redact` decision requires a stated **restriction** (Art. 15(4) rights of others, §34/§29 BDSG) or third-party-data basis.
- Disclosure only proceeds once **identity is verified**.

---

## Worked example (end-to-end)

### Input — Auskunftsersuchen

```
Requester: M. Bauer (Beschäftigte). Received 2026-02-03, identity verified 2026-02-04.
Searched: HR-System, E-Mail, Fallnotizen; terms {Bauer, Personalnummer 4471}.
Docs: D-01 Beurteilung (discloses); D-02 E-Mail mit Bezug auf Kollegen (redact third-party);
      D-03 Rechtsrat zu einer Beschwerde (withhold — Berufsgeheimnis/§29 BDSG).
```

### Output — DSAR response & disclosure log (JSON)

```json
{
  "request": {
    "requester": "M. Bauer",
    "receivedDate": "2026-02-03",
    "identityVerified": true,
    "validFrom": "2026-02-04"
  },
  "deadline": { "dueDate": "2026-03-04", "extensionApplied": false },
  "searchScope": {
    "systems": ["HR", "E-Mail", "Fallnotizen"],
    "terms": ["Bauer", "Personalnummer 4471"]
  },
  "items": [
    { "id": "D-01", "source": "HR", "decision": "disclose", "restriction": null, "redaction": null },
    { "id": "D-02", "source": "E-Mail", "decision": "redact", "restriction": "Rechte und Freiheiten anderer (Art. 15(4))", "redaction": "Personenbezogene Daten Dritter (Kollege) geschwärzt" },
    { "id": "D-03", "source": "Fallnotizen", "decision": "withhold", "restriction": "Berufsgeheimnis / §29 BDSG", "redaction": null }
  ]
}
```

Checks shown: the one-month due date `2026-03-04` runs from the valid (identity-verified) request date `2026-02-04`; disclosure proceeds only because identity is verified; the third-party email is **redacted** under Art. 15(4) and the privileged advice is **withheld** under a §29 BDSG limitation; every located item has a decision.

---

## Validation checklist

- [ ] **Identity verified** before any disclosure; valid-request date recorded
- [ ] **Due date** = valid request + 1 month (extension reason recorded if applied)
- [ ] Search scope (systems, date range, terms) logged
- [ ] **Every item has a decision**; redact/withhold decisions cite Art. 15(4) / a §34/§29 BDSG limitation / third-party basis
- [ ] Redaction record present for redacted items
- [ ] Output is valid JSON; privilege/restriction calls confirmed with the Datenschutzbeauftragter/counsel

---

*Last updated: 2026-06-20 — Auskunftsrecht limitations are set by GDPR Art. 15 and §§29/34 BDSG and applied by the German supervisory authorities; confirm the applicable BDSG limitations, the one-month/extension rules and identity-verification standard before responding.*
