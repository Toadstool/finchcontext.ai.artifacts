# Proposed New Skills — Legal (non-XML), mapped to the Legal Data Intelligence model

**Date:** 2026-06-20
**Scope:** New **legal** skills whose deliverable is a **non-XML** structured artifact (JSON, CSV, or Markdown), proposed by reviewing the use-case model published at **[legaldataintelligence.org](https://legaldataintelligence.org)** (the *Legal Data Intelligence* / "LDI" model). No XML-producing skills are proposed here.
**Companion docs:** Complements `PROPOSED-SKILLS.md`, `PROPOSED-SKILLS-FINANCE-LEGAL-INSURANCE.md`, and the shipped US/UK/UAE/DE legal suites — items already in those are not repeated.

> Every new skill becomes an indexable URL with full on-page SEO. Each must follow `AUTHORING.md` (H1 → `## Skill:` → procedure → field map → **complete worked example** → validation checklist → dated footer). Because none of these produce XML, their worked examples are **JSON** (parse-checked), **CSV** (column-checked), or a structured **Markdown/prose** artifact registered in the Layer 2 prose-only ledger — matching how existing non-XML legal skills (privilege log, custodian map, redaction set, legal-hold notice) are handled.

---

## 1. What the Legal Data Intelligence model covers

The LDI model ([about](https://legaldataintelligence.org/about/) · [model](https://legaldataintelligence.org/)) organises legal data work into **four use-case categories**, and for each use case lists steps grouped into three phases — **Initiate → Investigate → Implement**. It draws explicitly on the **EDRM** for the Disputes & Investigations and Data Protection Compliance categories.

| LDI category | What it covers | Representative use cases named |
|---|---|---|
| **Disputes & Investigations** | Synthesising data in data-intensive matters | Litigation, regulatory requests, third-party subpoenas, internal investigations, **Early Data Assessment (EDA)**, **governmental investigations** |
| **Corporate** | Transactional data challenges | **Contract review / CLM**, M&A, divestitures, due diligence |
| **Data Protection Compliance** | Adherence to data-protection law | **DSARs**, data-breach response, records of processing, privacy in AI workflows |
| **Business of Law** | Running the legal function | **Matter management**, e-billing & spend, **pricing & outside-counsel management**, knowledge management, analytics |

Sources: [About | LDI](https://legaldataintelligence.org/about/), [Early Data Assessment](https://legaldataintelligence.org/data/resources/early-data-assessment-leveraging-ldi-for-dispute-avoidance-strategic-response/), [Governmental Investigations white paper](https://legaldataintelligence.org/sites/legaldataintelligence/assets/whitepapers/The-Application-of-Legal-Data-Intelligence-to-Governmental-Investigations.pdf), [ComplexDiscovery overview](https://complexdiscovery.com/legal-data-intelligence-leading-the-charge-in-data-driven-legal-transformation/).

---

## 2. What the library already has (and the gap)

The shipped legal estate is almost entirely **Disputes & Investigations / e-discovery production mechanics** (US): EDRM package, Concordance/Bates/load files, privilege log, redaction set, custodian map, PII/PHI detection, review-coding protocol, TAR validation, production QC, FRCP 26(f) ESI protocol, litigation-hold notice & compliance report — plus UK PD57AD disclosure, UAE arbitration, DE GoBD/DSGVO, and the LEDES e-billing skills.

**The gap, mapped to LDI:**

1. **Early/strategic disputes work is missing** — there is *production* tooling but no **Early Data Assessment**, no **investigation plan/scoping**, no **chronology/timeline**, no **interview memo**, no **second-request / RFI response** workflow. LDI puts these in the *Initiate/Investigate* phases.
2. **Data Protection Compliance is barely covered** — no **DSAR** response workflow, **ROPA** (GDPR Art. 30), **breach notification** (Art. 33/34), **DPIA**, **data map**, or **US state-privacy consumer-rights** log. This is a whole LDI category.
3. **Corporate / CLM is absent** — no **contract abstraction**, **obligation register**, **playbook-based review issues list**, or **M&A due-diligence index**. LDI's entire Corporate category.
4. **Business of Law is absent** — no **outside-counsel-guidelines billing review**, **matter budget**, **spend analytics**, or **matter intake/triage**. These pair naturally with the existing LEDES skills.

All of these have **non-XML** deliverables (JSON/CSV/Markdown), which is exactly the requested shape.

---

## 3. Proposed skills

House style: `Build/Generate <source> into <artifact>`. Priority: **P1** high search + clear LDI anchor; **P2** strong; **P3** topical builder. "Output" is the non-XML deliverable. Region is the anchor (most are jurisdiction-neutral; GDPR items anchor to EU/UK, state-privacy to US).

### Tier A — Disputes & Investigations *(LDI: Initiate / Investigate)*

| P | Region | Proposed file | Skill | Output | Description / target queries |
|---|---|---|---|---|---|
| P1 | us | `us/legal-disputes/build-early-data-assessment-report.md` | Build an Early Data Assessment (EDA) Report | JSON | Convert collection statistics into an EDA report — volume by custodian/source/date-range/file-type, de-dup/NIST/keyword cull estimates, projected review population and cost model, recommended scoping. *"early data assessment report", "EDA ediscovery metrics"* |
| P1 | us | `us/legal-disputes/build-investigation-plan.md` | Build an Internal Investigation Plan & Scoping Memo | Markdown | Convert allegation facts into a scoping memo — issues, legal theories, custodians, data sources, interview list, privilege/Upjohn protocol, workstreams and timeline. *"internal investigation plan template", "investigation scoping memo"* |
| P1 | us | `us/legal-disputes/build-investigation-chronology.md` | Build an Investigation Chronology / Timeline | JSON/CSV | Convert reviewed facts and documents into a sourced chronology — date, event, actors, source/Bates cite, issue tag, hot-doc flag. *"investigation chronology", "case timeline with citations"* |
| P2 | us | `us/legal-disputes/build-interview-memo.md` | Build a Witness Interview Memo (Upjohn) | Markdown | Convert interview notes into a privileged interview memo — Upjohn warning record, topics covered, factual summary, credibility notes, follow-ups, privilege designation. *"upjohn interview memo", "witness interview memo template"* |
| P1 | us | `us/legal-disputes/build-second-request-compliance-tracker.md` | Build an HSR Second Request Compliance Tracker | JSON/CSV | Convert a Second Request into a compliance plan/tracker — specifications, custodians, data sources, search terms, privilege workflow, rolling productions, substantial-compliance certification checklist. *"HSR second request response", "second request substantial compliance"* |
| P2 | us | `us/legal-disputes/build-rfi-response-tracker.md` | Build a Regulatory RFI / Request Response Tracker | CSV/JSON | Convert a regulator's information requests into a response tracker — request item, owner, due date, status, responsive documents, objections, production reference. *"regulatory request tracker", "RFI response log"* |
| P3 | us | `us/legal-disputes/build-subpoena-response-index.md` | Build a Subpoena / Third-Party Request Response Index | CSV/JSON | Convert a subpoena's document categories into a response index — category, scope/objection, search performed, responsive set, withheld-on-privilege, production reference. *"subpoena response index", "third party document request log"* |

### Tier B — Data Protection Compliance *(LDI: Initiate / Investigate / Implement)*

| P | Region | Proposed file | Skill | Output | Description / target queries |
|---|---|---|---|---|---|
| P1 | uk | `uk/data-protection/build-dsar-response-log.md` | Build a DSAR Response & Disclosure Log | JSON/CSV | Convert a subject access request into a response workflow — identity verification, search scope, the disclosure log, **exemptions applied** (legal privilege, third-party data, management-forecast, crime/tax), redaction record, one-month/extension deadline. *"DSAR response template", "subject access request exemptions log"* |
| P1 | european-union | `european-union/data-protection/build-ropa-register.md` | Build a Records of Processing Activities (ROPA) Register | CSV/JSON | Convert processing data into a GDPR **Article 30** ROPA — controller/processor, purposes, data subject & data categories, recipients, third-country transfers + safeguards, retention, TOMs. *"ROPA template article 30", "records of processing activities"* |
| P1 | european-union | `european-union/data-protection/build-gdpr-breach-notification.md` | Build a GDPR Personal Data Breach Notification | JSON | Convert breach facts into the **Art. 33** supervisory-authority notification dataset and the **Art. 34** data-subject notice — nature, categories & approximate numbers, likely consequences, measures taken, DPO contact, and the **72-hour** timeline/clock. *"gdpr breach notification 72 hours", "article 33 notification template"* |
| P2 | european-union | `european-union/data-protection/build-dpia.md` | Build a Data Protection Impact Assessment (DPIA) | Markdown/JSON | Convert a processing description into a DPIA — necessity & proportionality, risks to data subjects, mitigations, residual risk, and the **prior-consultation** trigger (Art. 35–36). *"DPIA template gdpr", "data protection impact assessment"* |
| P2 | european-union | `european-union/data-protection/build-data-map-inventory.md` | Build a Personal Data Inventory / Data Map | CSV/JSON | Convert system/interview data into a data inventory — system, data categories, lawful basis, flows, transfers, retention — the backbone for ROPA, DSAR search and breach scoping. *"personal data inventory", "data mapping gdpr"* |
| P1 | us | `us/data-protection/build-consumer-rights-request-log.md` | Build a US State-Privacy Consumer-Rights Request Log | CSV/JSON | Convert consumer requests into a tracker for CCPA/CPRA, VCDPA, CPA and peers — request type (access/delete/correct/opt-out/appeal), verification, statutory deadline, exemptions, response. *"ccpa request log", "consumer rights request tracker"* |

### Tier C — Corporate / Contract Lifecycle *(LDI: Corporate)*

| P | Region | Proposed file | Skill | Output | Description / target queries |
|---|---|---|---|---|---|
| P1 | us | `us/legal-corporate/build-contract-abstract.md` | Build a Contract Abstract (Metadata Summary) | JSON | Convert a contract into a structured abstract — parties, dates, term/renewal/notice, value, and key clauses (assignment, **change of control**, indemnity, **limitation of liability**, IP, confidentiality, termination, governing law/venue). *"contract abstraction template", "contract metadata extraction"* |
| P1 | us | `us/legal-corporate/build-contract-review-issues-list.md` | Build a Playbook-Based Contract Review Issues List | JSON/Markdown | Convert a contract + playbook into a clause-by-clause issues list — deviation from standard, **risk rating**, fallback/preferred position, and a redline-ready note per issue. *"contract review checklist", "contract playbook deviations"* |
| P2 | us | `us/legal-corporate/build-obligation-register.md` | Build a Contract Obligation & Milestone Register | CSV/JSON | Convert executed contracts into an obligations register — obligation, owner, trigger/date, deliverable, penalty/SLA, status — for post-signature CLM. *"contract obligation tracker", "contract milestone register"* |
| P1 | us | `us/legal-corporate/build-ma-due-diligence-index.md` | Build an M&A Due Diligence Index & Red-Flag List | CSV/JSON | Convert a data room into a due-diligence index and issues list — document index by workstream (corporate, commercial, IP, employment, data/privacy, litigation), **red-flag** findings, and follow-up request list. *"due diligence checklist m&a", "data room index"* |
| P3 | us | `us/legal-corporate/build-disclosure-schedules.md` | Build M&A Disclosure Schedules | Markdown/JSON | Convert diligence findings into disclosure schedules keyed to the reps & warranties — schedule number, rep reference, exceptions, supporting documents. *"disclosure schedules template", "reps and warranties schedule"* |

### Tier D — Business of Law *(LDI: Business of Law — pairs with the LEDES skills)*

| P | Region | Proposed file | Skill | Output | Description / target queries |
|---|---|---|---|---|---|
| P1 | us | `us/legal-billing/build-ocg-billing-exception-report.md` | Build an Outside-Counsel-Guidelines Billing Exception Report | JSON/CSV | Convert a LEDES invoice + OCG ruleset into an exception report — block-billing, rate-cap and timekeeper-staffing violations, non-billable tasks, UTBMS misuse, with a proposed adjustment per line. *"outside counsel guidelines billing review", "legal invoice audit ledes"* |
| P2 | us | `us/legal-billing/build-matter-budget.md` | Build a Phased Matter Budget (UTBMS) | JSON/CSV | Convert a matter plan into a phase/task budget on the ABA/UTBMS litigation code set — budget by phase, accruals vs budget, estimate-at-completion, variance flags. *"litigation budget by phase", "utbms matter budget"* |
| P2 | us | `us/legal-billing/build-legal-spend-analytics.md` | Build a Legal Spend Analytics Summary | JSON | Convert e-billing data into a spend-analytics summary — spend by matter/firm/practice/timekeeper, blended rates, AFA vs hourly, diversity and budget-variance metrics. *"legal spend analytics", "law department spend report"* |
| P1 | us | `us/legal-ops/build-matter-intake-record.md` | Build a Matter Intake & Conflicts-Triage Record | JSON | Convert an intake request into a structured matter record — matter metadata, requested scope, risk/value flags, **conflicts-check inputs**, routing and approval. *"legal matter intake form", "new matter intake conflicts"* |
| P3 | us | `us/legal-ops/build-matter-status-report.md` | Build a Matter Status / Reporting Dataset | JSON/CSV | Convert matter records into a reporting dataset — status, phase, budget vs actual, key dates, risks — feeding a legal-ops dashboard. *"legal matter status report", "matter dashboard data"* |

---

## 4. Output-format discipline (no XML)

| Deliverable shape | Use for | Layer 2 handling |
|---|---|---|
| **JSON** | structured records, abstracts, trackers, analytics, notification datasets | parse-checked (counts as covered) |
| **CSV** | registers, logs, indexes, schedules (tabular) | header + column-width-checked (counts as covered) |
| **Markdown / prose** | memos, plans, DPIAs, disclosure schedules | register in `prose_only_examples.txt` (as existing memo/plan skills are) |

This mirrors the existing non-XML legal skills (e.g. `build-custodian-esi-source-map` = CSV, `build-legal-hold-notice-schema` = JSON, `generate-legal-hold-notice` = prose) and the per-region tax-optimization-plan JSON skills.

## 5. Suggested rollout order

1. **Data Protection Compliance (Tier B)** — DSAR, ROPA, GDPR breach notification: highest search velocity, clear regulatory hooks (Art. 30/33/34/35), entirely uncovered. EU + UK first, then US state-privacy log.
2. **Disputes & Investigations early-phase (Tier A)** — EDA report, investigation plan, chronology: complete the LDI *Initiate/Investigate* phases the library skips.
3. **Business of Law (Tier D)** — OCG billing exception report and matter budget: directly extend the shipped LEDES skills.
4. **Corporate / CLM (Tier C)** — contract abstract, playbook review issues list, M&A diligence index.

## 6. Conventions reminder

Each new skill must follow `AUTHORING.md`, get a `skills.json` entry (new UUID v4; lowercase hyphenated tags whose **first tag is the category label** — suggested new categories: `legal-disputes`, `data-protection`, `legal-corporate`, `legal-billing`, `legal-ops`), be added to `index.md`, carry a complete worked example (JSON/CSV machine-validated, or prose registered in the coverage ledger), and pass the Layer 1/2 suites. No `build.mjs` change is needed — all anchor regions (US, UK, European Union) already exist. Cross-reference the related EDRM/LEDES skills via "See also" lines, since LDI use cases chain (EDA → review-coding → production QC; LEDES → OCG billing review → spend analytics).

*Last updated: 2026-06-20 — based on the Legal Data Intelligence model at legaldataintelligence.org (use-case categories and Initiate/Investigate/Implement phases) as reviewed on this date; verify the model's current use-case list and any standard/statutory references (EDRM, GDPR Articles, UTBMS, US state-privacy statutes) before authoring each skill.*
