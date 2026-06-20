# Build a Data Protection Impact Assessment (DPIA) (UK GDPR)

## Skill: Convert a processing description into a structured UK GDPR DPIA

**Region:** United Kingdom
**Category:** Data Protection — Data Protection Impact Assessment (UK GDPR Art. 35)
**Does:** Takes a description of a high-risk processing operation and produces a structured **Data Protection Impact Assessment (DPIA)** — the processing description, an assessment of **necessity and proportionality**, the risks to individuals, mitigations, residual risk, and the **prior-consultation** trigger.
**Standard:** UK GDPR Articles 35-36 · Data Protection Act 2018 · ICO DPIA guidance & screening checklist · *Legal Data Intelligence model (Data Protection Compliance)*

> A **DPIA** is required where processing is **likely to result in a high risk** to individuals (the ICO publishes screening criteria and a list of operations always requiring one). It must describe the processing, assess necessity/proportionality and risks, and set mitigations; where high residual risk remains, the controller must **consult the ICO (Art. 36)** before processing. The AI structures the assessment from the inputs; the **risk and necessity judgements are confirmed by the DPO/counsel**.

---

## When this applies

- Planning processing that meets the DPIA threshold (the ICO screening criteria / "likely high risk" list).
- Producing the DPIA record and identifying whether prior consultation with the ICO is required.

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

If the lawful basis or a key risk is missing, **ask** — necessity and risk are the core of a DPIA.

---

## Conversion procedure

1. **Read the source** — the processing description and risk inputs (pasted/notes).
2. **Describe** the processing, purposes, scope and data flows.
3. **Assess necessity & proportionality** against the lawful basis.
4. **Score risks** — likelihood × severity for each identified risk.
5. **Map mitigations** and compute residual risk.
6. **Determine the Art. 36 trigger** and **emit** the DPIA.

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
- **Prior consultation with the ICO (Art. 36)** is flagged when any residual risk remains **high**.
- Necessity must tie to a stated lawful basis; special-category data flags an Art. 9 / DPA 2018 Sch. 1 condition.

---

## Worked example (end-to-end)

### Input — processing description

```
New: AI-based monitoring of customer-service calls (speech-to-text + sentiment) to score agent quality.
Large scale; voice data (special category? — biometric only if voiceprint used: no voiceprint here).
Basis: legitimate interests. Risks: intrusive monitoring of staff; inaccurate scoring; secondary use.
Mitigations: notice, opt-out for QA sampling, no automated decisions, retention 90 days, access controls.
```

### Output — DPIA (JSON)

```json
{
  "processing": {
    "description": "AI monitoring of customer-service calls (speech-to-text + sentiment) for agent quality scoring",
    "purposes": ["quality assurance", "training"],
    "scope": "large-scale, all recorded calls",
    "dataFlows": ["call recording", "transcription", "sentiment model", "QA dashboard"]
  },
  "necessity": {
    "lawfulBasis": "legitimate interests",
    "assessment": "QA can be achieved with sampling and aggregated scoring; full-population scoring is not strictly necessary",
    "proportionate": false
  },
  "data": { "categories": ["voice recordings", "transcripts"], "specialCategory": false, "dataSubjects": ["agents", "customers"] },
  "risks": [
    { "risk": "Intrusive staff monitoring", "likelihood": "high", "severity": "high", "mitigations": ["notice", "QA sampling not 100%", "no automated decisions"], "residual": "medium" },
    { "risk": "Inaccurate sentiment scoring", "likelihood": "medium", "severity": "medium", "mitigations": ["human review of scores", "model accuracy monitoring"], "residual": "low" },
    { "risk": "Secondary use of recordings", "likelihood": "medium", "severity": "high", "mitigations": ["purpose limitation", "90-day retention", "access controls"], "residual": "low" }
  ],
  "priorConsultationRequired": false
}
```

Checks shown: necessity flags the proportionality concern (full-population vs sampling); each risk scores likelihood × severity and a residual after mitigation; because no residual risk remains **high**, `priorConsultationRequired` is `false` — it would flip to `true` (consult the ICO) if any residual were high.

---

## Validation checklist

- [ ] Processing, purposes, scope and data flows described
- [ ] **Necessity & proportionality** assessed against a stated lawful basis
- [ ] Risks scored (likelihood × severity); **residual risk after mitigation** captured
- [ ] **Art. 36 prior consultation with the ICO** flagged when any residual risk is high
- [ ] Special-category data flagged with an Art. 9 / DPA 2018 Sch. 1 condition where relevant
- [ ] Output is valid JSON; risk/necessity judgements confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — DPIA thresholds and the high-risk criteria are set by UK GDPR Art. 35 and ICO guidance; confirm whether a DPIA is required, the risk scoring and the consultation trigger with the DPO before finalising.*
