# Build a Records of Processing Activities (ROPA) Register (GDPR / BDSG)

## Skill: Convert processing data into a GDPR Article 30 ROPA register (Verzeichnis von Verarbeitungstätigkeiten)

**Region:** Germany (Deutschland)
**Category:** Data Protection — Records of Processing Activities (GDPR Art. 30 / BDSG)
**Does:** Takes an organisation's processing-activity data and produces a structured **Records of Processing Activities** — the German **Verzeichnis von Verarbeitungstätigkeiten** required by **GDPR Article 30** — one row per processing activity with controller/processor (Verantwortlicher/Auftragsverarbeiter), purposes, data-subject and data categories, recipients, third-country transfers and safeguards, retention, and technical & organisational measures (TOMs / TOM).
**Standard:** Regulation (EU) 2016/679 (GDPR/DSGVO) Article 30 · Bundesdatenschutzgesetz (BDSG) · guidance of the competent supervisory authority (Landesdatenschutzbehörde / BfDI) · *Legal Data Intelligence model (Data Protection Compliance)*

> **Article 30** of the GDPR (directly applicable in Germany, supplemented by the **BDSG**) requires controllers and processors to maintain the **Verzeichnis von Verarbeitungstätigkeiten**. It is the backbone for accountability, the **Auskunftsrecht** (DSAR), and breach scoping, and the competent **Aufsichtsbehörde** may request it. The AI structures the register from the inputs; it does **not** invent purposes, lawful bases (Rechtsgrundlagen), or transfer safeguards — these must be supplied and confirmed by the data protection officer (Datenschutzbeauftragter).

---

## When this applies

- Controllers/processors maintaining the Art. 30 record (expected of most organisations; the BDSG narrows the small-organisation exemption in practice).
- Feeds Auskunft (DSAR) fulfilment, DPIAs (Datenschutz-Folgenabschätzung), breach assessment, and supervisory-authority accountability.

---

## Input data required

| Group | Fields |
|---|---|
| Activity | name, controller/processor role, business owner |
| Purpose & basis | processing purpose, lawful basis (Art. 6), special-category condition (Art. 9 / §22 BDSG) if any |
| Data subjects | categories (Beschäftigte, Kunden, …) |
| Data categories | personal data categories; special categories flagged |
| Recipients | internal/external recipients, processors |
| Transfers | third countries, transfer mechanism (adequacy / SCCs / BCRs) |
| Retention | retention period / criteria (Löschfristen) |
| Security | technical & organisational measures (TOM) |

If a lawful basis or transfer mechanism is missing, **ask** — these are mandatory Art. 30 / accountability fields.

---

## Conversion procedure

1. **Read the source** — processing inventory (CSV/JSON/pasted).
2. **Normalise** — one row per processing activity.
3. **Map** purposes, lawful basis, data-subject and data categories, recipients.
4. **Record transfers** — third country + mechanism; flag special-category data.
5. **Capture retention (Löschfristen) and TOM.**
6. **Emit the CSV register** and **validate** mandatory fields.

---

## Source → ROPA column map

| From the source | → Column |
|---|---|
| Activity name | `ACTIVITY` |
| Role | `ROLE` |
| Purpose | `PURPOSE` |
| Lawful basis | `LAWFUL_BASIS` |
| Data subjects | `DATA_SUBJECTS` |
| Data categories | `DATA_CATEGORIES` |
| Recipients | `RECIPIENTS` |
| Transfers + mechanism | `TRANSFERS` |
| Retention | `RETENTION` |
| TOMs | `TOMS` |

---

## Calculation rules

- **One row per processing activity**; the header column count is fixed and every row matches it.
- Every activity has a **lawful basis**; special-category processing also records an Art. 9 / §22 BDSG condition.
- Third-country transfers record a **mechanism** (adequacy / SCCs / BCRs / derogation).
- Fields containing commas are quoted.

---

## Worked example (end-to-end)

### Input — processing inventory

```
1) Lohnabrechnung (payroll) — controller — purpose: pay staff — basis: legal obligation/contract — subjects: Beschäftigte —
   data: Name, Bankverbindung, Gehalt, Steuer-ID — recipients: Finanzamt, payroll processor (US) — transfer: US via SCCs —
   retention: 10 Jahre — TOM: Verschlüsselung, Zugriffskontrolle
2) Marketing-E-Mails — controller — purpose: Direktwerbung — basis: Einwilligung — subjects: Interessenten —
   data: Name, E-Mail — recipients: E-Mail-Plattform (EU) — transfer: none — retention: bis Widerruf — TOM: Zugriffskontrolle
```

### Output — ROPA register (CSV)

```csv
ACTIVITY,ROLE,PURPOSE,LAWFUL_BASIS,DATA_SUBJECTS,DATA_CATEGORIES,RECIPIENTS,TRANSFERS,RETENTION,TOMS
Lohnabrechnung,Controller,Entgeltabrechnung und steuerliche Pflichten,"Rechtliche Verpflichtung; Vertrag",Beschäftigte,"Name, Bankverbindung, Gehalt, Steuer-ID","Finanzamt, Lohnabrechnungsdienstleister","US — Standardvertragsklauseln (SCC)",10 Jahre,"Verschlüsselung, Zugriffskontrolle"
Marketing-E-Mails,Controller,Direktwerbung,Einwilligung,Interessenten,"Name, E-Mail",E-Mail-Plattform (EU),Keine,Bis Widerruf,Zugriffskontrolle
```

Checks shown: one row per activity; every row carries a `LAWFUL_BASIS` (Rechtsgrundlage); the payroll activity records a US transfer with the **SCC** mechanism; comma-bearing fields (e.g. `"Name, Bankverbindung, Gehalt, Steuer-ID"`) are quoted; every row has the same 10 columns.

---

## Validation checklist

- [ ] **One row per processing activity**; every row matches the header column count
- [ ] Every activity has a **lawful basis**; special-category activities record an Art. 9 / §22 BDSG condition
- [ ] Data-subject and data categories, recipients and retention (Löschfristen) populated
- [ ] Third-country **transfers record a mechanism** (adequacy/SCCs/BCRs/derogation)
- [ ] TOM recorded; comma-bearing fields quoted; valid CSV
- [ ] Purposes/bases confirmed with the Datenschutzbeauftragter; nothing invented

---

*Last updated: 2026-06-20 — Article 30 content, the BDSG supplements and transfer mechanisms (adequacy, SCCs) are updated by the EDPB/Commission and the German supervisory authorities; confirm the Rechtsgrundlagen, transfer safeguards and Art. 30 applicability with the Datenschutzbeauftragter before relying on the Verzeichnis.*
