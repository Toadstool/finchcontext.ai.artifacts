# Build a Personal Data Breach Notification (GDPR / BDSG)

## Skill: Convert breach facts into the GDPR Article 33/34 notification datasets (Datenpanne-Meldung)

**Region:** Germany (Deutschland)
**Category:** Data Protection — Personal data breach notification (GDPR Art. 33/34 / BDSG)
**Does:** Takes the facts of a personal data breach (Datenpanne / Verletzung des Schutzes personenbezogener Daten) and produces the structured **supervisory-authority notification** (GDPR **Article 33**) to the competent German **Aufsichtsbehörde** and, where required, the **data-subject communication** (**Article 34**) — nature, categories and approximate numbers affected, likely consequences, measures taken, DPO contact, and the **72-hour** timeline/clock.
**Standard:** Regulation (EU) 2016/679 (GDPR/DSGVO) Articles 33-34 · Bundesdatenschutzgesetz (BDSG) · competent Landesdatenschutzbehörde / BfDI breach-report channel · *Legal Data Intelligence model (Data Protection Compliance)*

> A controller must notify the **competent German supervisory authority** (the Landesdatenschutzbehörde of the relevant Land, or the BfDI for federal/telecoms bodies) **without undue delay and, where feasible, within 72 hours** of becoming aware — unless the breach is unlikely to result in a risk. Where the risk is **high**, affected individuals must also be informed. The AI assembles the notification fields and the timeline; it does **not** make the final risk determination — that is confirmed by the Datenschutzbeauftragter/counsel.

---

## When this applies

- A controller assessing and notifying a Datenpanne to the competent German Aufsichtsbehörde.
- Producing the Art. 33 notification and (if high risk) the Art. 34 individual notice, plus the internal breach record.

---

## Input data required

| Group | Fields |
|---|---|
| Awareness | when the controller became aware (start of the 72h clock) |
| Nature | what happened, breach type (confidentiality/integrity/availability) |
| Data | data-subject categories & approx number; data categories & approx number |
| Consequences | likely consequences / risk level |
| Measures | measures taken or proposed; mitigation of adverse effects |
| Contacts | DPO / contact point; competent Aufsichtsbehörde |
| Notice | whether Art. 34 individual notice is required (high risk) |

If the awareness time or risk level is unknown, **ask** — the 72-hour clock and the Art. 34 trigger depend on them.

---

## Conversion procedure

1. **Read the source** — breach facts (pasted/notes).
2. **Set the clock** — record awareness time and the 72-hour deadline.
3. **Identify the competent authority** — the Landesdatenschutzbehörde of the relevant Land (or BfDI).
4. **Classify** — breach type; data-subject and data categories with approximate numbers.
5. **Assess** — likely consequences and risk level (input-driven); determine if Art. 34 applies.
6. **Emit the Art. 33 (and Art. 34 if high risk) datasets** and **validate**.

---

## Source → notification field map

| From the source | → Field |
|---|---|
| Awareness time | `awareness.becameAwareAt` / `deadline72h` |
| Competent authority | `article33.reportTo` |
| Breach type | `nature.type` |
| Data-subject categories/number | `affected.dataSubjects` |
| Data categories/number | `affected.dataCategories` |
| Consequences / risk | `likelyConsequences` / `riskLevel` |
| Measures | `measures[]` |
| Art. 34 required | `dataSubjectNotice.required` |

---

## Calculation rules

- **72-hour deadline** = awareness timestamp + 72 hours; a later notification records the **reasons for delay** (Art. 33(1)).
- The notification is addressed to the **competent German Aufsichtsbehörde** (by Land / BfDI).
- **Art. 34 individual notice** is required when the breach is **likely to result in a high risk** to individuals.
- Numbers are **approximate** where exact figures are not yet known.

---

## Worked example (end-to-end)

### Input — breach facts

```
Became aware 2026-02-18 09:00. Controller established in Bayern. A misconfigured bucket exposed a customer
export (Name, E-Mail, Bestellhistorie) of ~12,000 Kunden; no passwords/financial data.
Bucket secured 2026-02-18 10:30. Risk assessed: high (large scale).
```

### Output — breach notification datasets (JSON)

```json
{
  "awareness": { "becameAwareAt": "2026-02-18T09:00:00Z", "deadline72h": "2026-02-21T09:00:00Z", "delayReason": null },
  "article33": {
    "reportTo": "Bayerisches Landesamt für Datenschutzaufsicht (BayLDA)",
    "nature": { "type": "confidentiality", "summary": "Fehlkonfigurierter Speicher legte einen Kundendatenexport offen" },
    "affected": {
      "dataSubjects": { "categories": ["Kunden"], "approxNumber": 12000 },
      "dataCategories": { "items": ["Name", "E-Mail", "Bestellhistorie"], "approxNumber": 12000 }
    },
    "likelyConsequences": "Mögliche Spam-/Phishing-Angriffe gegen betroffene Kunden; keine Zugangsdaten oder Finanzdaten betroffen",
    "riskLevel": "high",
    "measures": [
      "Speicherzugriff am 2026-02-18 10:30 gesichert",
      "Zugriffsprotokolle werden ausgewertet",
      "Kein Passwort-Reset erforderlich (keine Zugangsdaten betroffen)"
    ],
    "contact": { "dpo": "datenschutz@example.de" }
  },
  "article34": {
    "required": true,
    "communication": {
      "plainLanguageSummary": "Einige Ihrer Kontaktdaten und Ihre Bestellhistorie könnten offengelegt worden sein.",
      "advice": "Seien Sie wachsam bei unerwarteten E-Mails; wir fragen Sie niemals per E-Mail nach Ihrem Passwort.",
      "contact": "datenschutz@example.de"
    }
  }
}
```

Checks shown: the 72-hour deadline `2026-02-21T09:00:00Z` is awareness + 72h; the report is addressed to the **competent Land authority** (BayLDA for Bayern); the risk is **high**, so `article34.required` is `true` with a plain-language individual notice; numbers are approximate (~12,000).

---

## Validation checklist

- [ ] **Awareness time** recorded; **72-hour deadline** computed; delay reason captured if late
- [ ] Notification addressed to the **competent German Aufsichtsbehörde** (Land / BfDI); internal record kept
- [ ] Data-subject and data categories with **approximate numbers**
- [ ] Likely consequences and risk level stated; Art. 34 trigger applied if **high risk**
- [ ] Measures taken/proposed recorded; DPO contact present
- [ ] Output is valid JSON; risk determination confirmed with the Datenschutzbeauftragter/counsel

---

*Last updated: 2026-06-20 — breach-notification thresholds and content are set by GDPR Art. 33-34 and the BDSG, and the competent authority and its reporting portal vary by Land; confirm the risk assessment, the competent Aufsichtsbehörde and any sector rules with the Datenschutzbeauftragter before notifying.*
