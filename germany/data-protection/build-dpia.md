# Build a Data Protection Impact Assessment (DPIA / DSFA) (GDPR / BDSG)

## Skill: Convert a processing description into a structured GDPR Datenschutz-Folgenabschätzung

**Region:** Germany (Deutschland)
**Category:** Data Protection — Data Protection Impact Assessment (GDPR Art. 35 / BDSG)
**Does:** Takes a description of a high-risk processing operation and produces a structured **Data Protection Impact Assessment** — the German **Datenschutz-Folgenabschätzung (DSFA)** — the processing description, an assessment of **necessity and proportionality** (Erforderlichkeit und Verhältnismäßigkeit), the risks to data subjects, mitigations, residual risk, and the **prior-consultation** trigger.
**Standard:** Regulation (EU) 2016/679 (GDPR/DSGVO) Articles 35-36 · Bundesdatenschutzgesetz (BDSG) · the supervisory authorities' "Muss-Liste" (list of processing requiring a DSFA) · *Legal Data Intelligence model (Data Protection Compliance)*

> A **DSFA** is required where processing is **likely to result in a high risk** to individuals (the German supervisory authorities publish a **Muss-Liste** of operations always requiring one). It must describe the processing, assess Erforderlichkeit/Verhältnismäßigkeit and risks, and set mitigations; where high residual risk remains, the controller must **consult the competent Aufsichtsbehörde (Art. 36)** before processing. The AI structures the assessment from the inputs; the **risk and necessity judgements are confirmed by the Datenschutzbeauftragter/counsel**.

---

## When this applies

- Planning processing that meets the DSFA threshold (the supervisory authorities' Muss-Liste / "likely high risk" criteria).
- Producing the DSFA record and identifying whether prior consultation is required.

---

## Input data required

| Group | Fields |
|---|---|
| Processing | description, purposes, scope, data flows |
| Necessity | lawful basis, why the processing is necessary and proportionate |
| Data | data categories (special categories flagged), data subjects |
| Risks | risks to rights and freedoms (likelihood × severity) |
| Mitigations | measures to address each risk |
| Residual | residual risk after mitigation; consultation needed? |
| Stakeholders | DPO advice; data-subject views where sought |

If the lawful basis or a key risk is missing, **ask** — necessity and risk are the core of a DSFA.

---

## Conversion procedure

1. **Read the source** — the processing description and risk inputs (pasted/notes).
2. **Describe** the processing, purposes, scope and data flows.
3. **Assess Erforderlichkeit & Verhältnismäßigkeit** against the lawful basis.
4. **Score risks** — likelihood × severity for each identified risk.
5. **Map mitigations** and compute residual risk.
6. **Determine the Art. 36 trigger** and **emit** the DSFA.

---

## Source → DPIA field map

| From the source | → Field |
|---|---|
| Processing description | `processing{}` |
| Lawful basis / necessity | `necessity{}` |
| Data categories | `data{}` |
| Risk (likelihood/severity) | `risks[]` |
| Mitigations | `risks[].mitigations` |
| Residual risk | `risks[].residual` |
| Consultation trigger | `priorConsultationRequired` |

---

## Calculation rules

- Each risk has a **likelihood** and **severity**; residual risk is assessed **after** mitigations.
- **Prior consultation with the competent Aufsichtsbehörde (Art. 36)** is flagged when any residual risk remains **high**.
- Necessity must tie to a stated lawful basis; special-category data flags an Art. 9 / §22 BDSG condition.

---

## Worked example (end-to-end)

### Input — processing description

```
New: KI-gestützte Auswertung von Kundenservice-Anrufen (Speech-to-Text + Sentiment) zur Qualitätsbewertung.
Large scale; Sprachdaten (besondere Kategorie? — biometrisch nur bei Stimmprofil: hier kein Stimmprofil).
Basis: berechtigtes Interesse. Risks: intrusive Mitarbeiterüberwachung; ungenaue Bewertung; Zweckänderung.
Mitigations: Information, Opt-out für QA-Stichprobe, keine automatisierten Entscheidungen, Speicherung 90 Tage, Zugriffskontrolle.
```

### Output — DSFA (JSON)

```json
{
  "processing": {
    "description": "KI-Auswertung von Kundenservice-Anrufen (Speech-to-Text + Sentiment) zur Qualitätsbewertung",
    "purposes": ["Qualitätssicherung", "Schulung"],
    "scope": "large-scale, alle aufgezeichneten Anrufe",
    "dataFlows": ["Anrufaufzeichnung", "Transkription", "Sentiment-Modell", "QA-Dashboard"]
  },
  "necessity": {
    "lawfulBasis": "berechtigtes Interesse",
    "assessment": "QA ist mit Stichproben und aggregierter Bewertung erreichbar; eine Vollerhebung ist nicht erforderlich",
    "proportionate": false
  },
  "data": { "categories": ["Sprachaufzeichnungen", "Transkripte"], "specialCategory": false, "dataSubjects": ["Beschäftigte", "Kunden"] },
  "risks": [
    { "risk": "Intrusive Mitarbeiterüberwachung", "likelihood": "high", "severity": "high", "mitigations": ["Information", "QA-Stichprobe statt 100%", "keine automatisierten Entscheidungen"], "residual": "medium" },
    { "risk": "Ungenaue Sentiment-Bewertung", "likelihood": "medium", "severity": "medium", "mitigations": ["menschliche Überprüfung", "Genauigkeits-Monitoring"], "residual": "low" },
    { "risk": "Zweckänderung der Aufzeichnungen", "likelihood": "medium", "severity": "high", "mitigations": ["Zweckbindung", "90-Tage-Speicherung", "Zugriffskontrolle"], "residual": "low" }
  ],
  "priorConsultationRequired": false
}
```

Checks shown: necessity flags the Verhältnismäßigkeit concern (Vollerhebung vs Stichprobe); each risk scores likelihood × severity and a residual after mitigation; because no residual risk remains **high**, `priorConsultationRequired` is `false` — it would flip to `true` (consult the Aufsichtsbehörde) if any residual were high.

---

## Validation checklist

- [ ] Processing, purposes, scope and data flows described
- [ ] **Erforderlichkeit & Verhältnismäßigkeit** assessed against a stated lawful basis
- [ ] Risks scored (likelihood × severity); **residual risk after mitigation** captured
- [ ] **Art. 36 prior consultation** flagged when any residual risk is high
- [ ] Special-category data flagged with an Art. 9 / §22 BDSG condition where relevant
- [ ] Output is valid JSON; risk/necessity judgements confirmed with the Datenschutzbeauftragter/counsel

---

*Last updated: 2026-06-20 — DSFA thresholds and the Muss-Liste are set by GDPR Art. 35, the BDSG and the German supervisory authorities; confirm whether a DSFA is required, the risk scoring and the consultation trigger with the Datenschutzbeauftragter before finalising.*
