# Build a UK GDPR Personal Data Breach Notification

## Skill: Convert breach facts into the UK GDPR Article 33/34 notification datasets

**Region:** United Kingdom
**Category:** Data Protection — Personal data breach notification (UK GDPR Art. 33/34)
**Does:** Takes the facts of a personal data breach and produces the structured **ICO notification** (UK GDPR **Article 33**) and, where required, the **data-subject communication** (**Article 34**) — nature of the breach, categories and approximate numbers affected, likely consequences, measures taken, DPO contact, and the **72-hour** timeline/clock.
**Standard:** UK GDPR Articles 33-34 · Data Protection Act 2018 · ICO personal-data-breach guidance · *Legal Data Intelligence model (Data Protection Compliance)*

> A controller must notify the **ICO** of a personal data breach **without undue delay and, where feasible, within 72 hours** of becoming aware — unless the breach is unlikely to result in a risk to individuals. Where the risk is **high**, affected individuals must also be informed. The AI assembles the notification fields and the timeline; it does **not** make the final risk determination — that is confirmed by the DPO/counsel.

---

## When this applies

- A controller assessing and notifying a personal data breach to the ICO.
- Producing the Art. 33 ICO notification and (if high risk) the Art. 34 individual notice, plus the internal breach record (the ICO expects all breaches to be recorded regardless of notification).

---

## Input data required

| Group | Fields |
|---|---|
| Awareness | when the controller became aware (start of the 72h clock) |
| Nature | what happened, breach type (confidentiality/integrity/availability) |
| Data | data-subject categories & approx number; data categories & approx number |
| Consequences | likely consequences / risk level |
| Measures | measures taken or proposed; mitigation of adverse effects |
| Contacts | DPO / contact point |
| Notice | whether Art. 34 individual notice is required (high risk) |

If the awareness time or risk level is unknown, **ask** — the 72-hour clock and the Art. 34 trigger depend on them.

---

## Conversion procedure

1. **Read the source** — breach facts (pasted/notes).
2. **Set the clock** — record awareness time and the 72-hour deadline.
3. **Classify** — breach type; data-subject and data categories with approximate numbers.
4. **Assess** — likely consequences and risk level (input-driven); determine if Art. 34 applies.
5. **Record measures** — taken and proposed.
6. **Emit the Art. 33 (and Art. 34 if high risk) datasets** and **validate**.

---

## Source → notification field map

| From the source | → Field |
|---|---|
| Awareness time | `awareness.becameAwareAt` / `deadline72h` |
| Breach type | `nature.type` |
| Data-subject categories/number | `affected.dataSubjects` |
| Data categories/number | `affected.dataCategories` |
| Consequences / risk | `likelyConsequences` / `riskLevel` |
| Measures | `measures[]` |
| DPO | `contact.dpo` |
| Art. 34 required | `dataSubjectNotice.required` |

---

## Calculation rules

- **72-hour deadline** = awareness timestamp + 72 hours; a later notification records the **reasons for delay** (Art. 33(1)).
- **Art. 34 individual notice** is required when the breach is **likely to result in a high risk** to individuals.
- Numbers are **approximate** where exact figures are not yet known; phased/follow-up notification to the ICO is noted.

---

## Worked example (end-to-end)

### Input — breach facts

```
Became aware 2026-02-18 09:00. A misconfigured bucket exposed a customer export
(names, emails, order history) of ~12,000 customers; no passwords/financial data.
Bucket secured 2026-02-18 10:30; access logs under review. Risk assessed: high (large scale).
```

### Output — breach notification datasets (JSON)

```json
{
  "awareness": { "becameAwareAt": "2026-02-18T09:00:00Z", "deadline72h": "2026-02-21T09:00:00Z", "delayReason": null },
  "article33": {
    "reportTo": "ICO",
    "nature": { "type": "confidentiality", "summary": "Misconfigured storage bucket exposed a customer data export" },
    "affected": {
      "dataSubjects": { "categories": ["customers"], "approxNumber": 12000 },
      "dataCategories": { "items": ["name", "email", "order history"], "approxNumber": 12000 }
    },
    "likelyConsequences": "Possible spam/phishing targeting affected customers; no credentials or financial data exposed",
    "riskLevel": "high",
    "measures": [
      "Bucket access secured 2026-02-18 10:30",
      "Access logs under review to determine exfiltration",
      "Credential reset not required (no credentials exposed)"
    ],
    "contact": { "dpo": "dpo@example.co.uk" }
  },
  "article34": {
    "required": true,
    "communication": {
      "plainLanguageSummary": "Some of your contact details and order history may have been exposed.",
      "advice": "Be alert to unexpected emails; we will never ask for your password by email.",
      "contact": "privacy@example.co.uk"
    }
  }
}
```

Checks shown: the 72-hour deadline `2026-02-21T09:00:00Z` is awareness + 72h; the report goes to the **ICO**; the risk is **high**, so `article34.required` is `true` and a plain-language individual notice is generated; numbers are approximate (~12,000); measures taken and proposed are recorded.

---

## Validation checklist

- [ ] **Awareness time** recorded; **72-hour deadline** computed; delay reason captured if late
- [ ] Notification addressed to the **ICO**; internal breach record kept regardless
- [ ] Data-subject and data categories with **approximate numbers**
- [ ] Likely consequences and risk level stated; Art. 34 trigger applied if **high risk**
- [ ] Measures taken/proposed recorded; DPO contact present
- [ ] Output is valid JSON; risk determination confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — breach-notification thresholds and content are set by UK GDPR Art. 33-34 and ICO guidance (and the ICO breach-report form); confirm the risk assessment, the ICO reporting route and any sector rules with the DPO before notifying.*
