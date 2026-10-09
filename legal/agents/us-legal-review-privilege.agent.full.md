# Agent: United States Legal Document Review & Privilege Agent

Complex, multi-step Legal Document Review & Privilege process for United States: the review phase — the search-term hit report that defines the review population, coding protocol, PII/PHI and cross-border privacy screening, redaction instructions and the privilege log. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal Document Review & Privilege  
**Skill steps:** 6  
**Agent ID:** `ca665604-2ba2-5c7a-98ee-2027f8219307`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal Document Review & Privilege cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Search Term Hit Report (STR); Generate Document Review Coding Protocol; Detect PII / PHI in a Document Corpus; Build Cross-Border Privacy Review Log; Build Redaction Instruction Set; Build Privilege Log.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Search Term Hit Report (STR)

**Type:** Skill  
**Region:** us  
**Skill ID:** `1f278961-48bc-4737-b9e8-f25bfa52e1b7`

Convert a review platform's per-term search results into a negotiation-ready Search Term Hit Report — hits, unique hits, family-inclusive counts, over-broad flags with factual narrowing notes, consistency invariants and the resulting review population, with a worked example

**Full skill instructions — Build a Search Term Hit Report (STR):**

# Build a Search Term Hit Report (STR)

## Skill: Convert per-term search results into a negotiation-ready Search Term Hit Report

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — E-Discovery (Processing & Culling)
**Does:** Takes the per-term results of running negotiated keyword searches over a processed collection (hits, unique hits, hits with families) and produces a structured **Search Term Hit Report** — per-term and aggregate counts, over-broad-term flags, and the resulting review population — used to negotiate terms with opposing counsel and defensibly cull before review.
**Standard:** EDRM (Processing/Analysis) · FRCP 26(f) search-methodology disclosure · Sedona Conference search & retrieval guidance

> The AI does **not** run the searches — counts must come from the review platform's search-term report export. It organises, recomputes and sanity-checks the figures and drafts the negotiation notes. If a count is missing or two exports disagree, ask; never estimate a hit count.

---

## When this applies

- After processing/de-duplication, when proposed search terms have been run and the parties are negotiating the final term list under the ESI protocol.
- Re-running the report after each round of term revisions, to show the effect of narrowing (e.g. adding proximity connectors) on the review population.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, ESI protocol reference, negotiation round |
| Corpus | searchable population (docs after de-dup/NIST/date culling) |
| Per term | term string (with connectors), documents with hits, unique hits (documents hit by this term only), documents with hits **including families** |
| Aggregate | total documents hitting ≥1 term, and the same total including families (the review population) |
| Thresholds | over-broad flag threshold (e.g. term hits > 15% of corpus), agreed by counsel |

If unique-hit or family-inclusive counts were not exported, **ask** — they change the negotiation.

---

## Conversion procedure

1. **Read the source** — the platform's search-term report (CSV/JSON/pasted table).
2. **Extract per-term rows** — term text exactly as run (preserve connectors like `w/5`, wildcards); hits, unique hits, hits+families.
3. **Normalize** — terms in code formatting, counts as integers, rates as percentages of the searchable corpus (1 decimal).
4. **Compute** — per-term hit rate = hits ÷ corpus; flag any term over the agreed over-broad threshold; note that the aggregate review population is **not** the sum of per-term hits (documents hit multiple terms) — it must come from the platform's combined count, and the sum of unique hits must be ≤ the aggregate.
5. **Draft negotiation notes** — for each flagged term, a factual note (hit rate, unique contribution) supporting narrowing or defending retention.
6. **Emit the report** using the worked example as the template.
7. **Validate** against the checklist below.

---

## Source → STR field map

| From the source | → Report field |
|---|---|
| Matter name, negotiation round, ESI protocol reference | `matter.name`, `matter.round`, `matter.esiProtocolRef` |
| Searchable population | `corpus.searchableDocs` |
| Term string | `terms[].term` |
| Docs with hits | `terms[].hits` |
| Unique hits | `terms[].uniqueHits` |
| Hits incl. families | `terms[].hitsWithFamilies` |
| Combined ≥1-term count | `aggregate.docsWithAnyHit`, `aggregate.withFamilies` |
| Threshold | `thresholds.overBroadPct` → `terms[].flag` |
| *(computed)* Hit rate | `terms[].hitRatePct` |
| *(drafted)* Negotiation note per term | `terms[].note` |
| *(taken from the family-inclusive combined count)* Review population | `reviewPopulation` |

---

## Calculation rules

- **Hit rate** = `hits ÷ corpus.searchableDocs`, shown as a percentage to 1 decimal.
- **Over-broad flag**: hit rate > agreed threshold ⇒ `flag: "over-broad"`.
- **Consistency invariants** (recompute, flag violations):
  - `uniqueHits ≤ hits ≤ hitsWithFamilies` for every term;
  - `Σ uniqueHits ≤ aggregate.docsWithAnyHit ≤ Σ hits`;
  - `aggregate.docsWithAnyHit ≤ corpus.searchableDocs`.
- **Review population** = `aggregate.withFamilies` (the set actually promoted to review). Never derive it by summing per-term hits.

---

## Worked example (end-to-end)

### Input — platform search-term report

```
Matter "Project Atlas" — round 2, ESI Protocol §7 (search methodology), corpus 133,000 docs (post de-dup/NIST/date)
  "pricing w/5 (fix* OR align*)"   hits 4,120 | unique 1,890 | w/fam 6,300
  "rebate*"                        hits 22,600 | unique 9,400 | w/fam 30,150
  "atlas AND launch"               hits 2,480 | unique 610  | w/fam 3,890
  Combined ≥1 term: 27,900 docs; with families 38,400
  Over-broad threshold: 15% of corpus
```

### Output — Search Term Hit Report (JSON)

```json
{
  "matter": { "name": "Project Atlas", "round": 2, "esiProtocolRef": "ESI Protocol §7 (search methodology)" },
  "corpus": { "searchableDocs": 133000 },
  "thresholds": { "overBroadPct": 15.0 },
  "terms": [
    { "term": "pricing w/5 (fix* OR align*)", "hits": 4120, "uniqueHits": 1890,
      "hitsWithFamilies": 6300, "hitRatePct": 3.1, "flag": null,
      "note": "Targeted; retain as agreed." },
    { "term": "rebate*", "hits": 22600, "uniqueHits": 9400,
      "hitsWithFamilies": 30150, "hitRatePct": 17.0, "flag": "over-broad",
      "note": "17.0% of corpus exceeds the 15% threshold; propose narrowing, e.g. rebate* w/10 (program OR tier*)." },
    { "term": "atlas AND launch", "hits": 2480, "uniqueHits": 610,
      "hitsWithFamilies": 3890, "hitRatePct": 1.9, "flag": null,
      "note": "Low unique contribution (610); candidate for consolidation." }
  ],
  "aggregate": { "docsWithAnyHit": 27900, "withFamilies": 38400 },
  "reviewPopulation": 38400
}
```

Checks shown: hit rates 4,120 ÷ 133,000 = 3.1%; 22,600 ÷ 133,000 = 17.0% ⇒ flagged over the 15% threshold; 2,480 ÷ 133,000 = 1.9%. Invariants: each term's unique ≤ hits ≤ w/fam holds; Σ unique 11,900 ≤ combined 27,900 ≤ Σ hits 29,200; review population taken from the platform's family-inclusive combined count (38,400), not a sum of rows.

---

## Validation checklist

- [ ] Every proposed term appears exactly once, verbatim, with connectors preserved
- [ ] All counts copied from the platform export — nothing estimated; missing counts asked about
- [ ] Hit rates recomputed against the stated searchable corpus (1 decimal)
- [ ] `uniqueHits ≤ hits ≤ hitsWithFamilies` verified per term; violations flagged
- [ ] Aggregate bounds verified (`Σ unique ≤ combined ≤ Σ hits`, combined ≤ corpus)
- [ ] Over-broad flags applied at the agreed threshold; each flagged term has a factual negotiation note
- [ ] Review population = the platform's family-inclusive combined count, never a sum of per-term hits
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-07-11 — search syntax and family handling differ by platform (Relativity, Everlaw, Nuix); confirm how the export defines "unique" and "with families", and align thresholds and disclosure duties with the matter's ESI protocol before serving the report.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Generate Document Review Coding Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `75afe2fb-c8e9-438a-aaf5-3bcd66c5deea`

Convert case facts and requests for production into a structured review coding protocol — responsiveness decision tree, issue-code taxonomy, hot-document criteria, privilege-escalation rules, confidentiality/PII tags, and QC sampling methodology — importable into Relativity/Everlaw/Nuix, with a worked example

**Full skill instructions — Generate Document Review Coding Protocol:**

# Generate Document Review Coding Protocol

## Skill: Convert case facts + RFPs into a structured review coding protocol

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the case facts and the requests for production and generates a structured **document-review coding protocol** — tag definitions, a responsiveness decision tree, an issue-code taxonomy, hot-document criteria, privilege-escalation rules, and QC sampling methodology — importable into Relativity, Everlaw, or Nuix as a review workflow.
**Authority:** EDRM Review phase best practices · The Sedona Conference *Commentary on the Defense of Process in the Production of Electronically Stored Information*

> The coding protocol is what makes a large-scale review **consistent and defensible** — every reviewer applies the same definitions, escalations, and QC. It is the document a producing party points to when defending its process. Build it from the **operative RFPs and issues**, and version it as the review and rolling productions evolve.

---

## When this applies

- Standing up a first- or second-pass document review (human or TAR-assisted) before production.
- Onboarding contract reviewers / a review vendor who need unambiguous coding rules and escalation paths.

---

## Input data required

| Group | Fields |
|---|---|
| Case | matter, claims/defenses, key parties, relevant date range, key terminology |
| RFPs | the requests for production (define responsiveness) |
| Issues | the issues/claims to tag for (issue-code taxonomy) |
| Privilege | counsel names/domains, privilege criteria, clawback (FRE 502(d)) terms |
| Sensitivity | confidentiality tiers (protective order), trade secret, PII/PHI categories |
| Workflow | review passes, batching, reviewer roles, QC sampling targets |

---

## Protocol structure (JSON outline)

```json
{
  "responsiveness": {
    "definition": "A document is Responsive if it relates to any RFP topic within <date range>.",
    "decision_tree": ["Is it within the date range?","Does it discuss <topic A/B/C>?","..."],
    "tags": ["Responsive","Not Responsive","Technical Issue/Unreviewable"]
  },
  "issue_codes": ["ISS-Pricing","ISS-Delivery","ISS-Breach","ISS-Damages"],
  "privilege": {
    "tags": ["Privileged-Withhold","Privileged-Redact","Potentially Privileged-Escalate"],
    "escalation_rule": "Any doc with counsel <names/domains> or legal-advice content → escalate to privilege QC team",
    "bases": ["AC","WP-fact","WP-opinion","CI","JDA"]
  },
  "designations": ["Confidential","Highly Confidential - AEO","Contains PII/PHI"],
  "hot_doc_criteria": "Direct evidence on a key claim → tag Hot + notify lead",
  "qc": { "method": "stratified random sample", "sample_rate": 0.10, "target_overturn_rate": "<5%" }
}
```

---

## Build rules

- **Responsiveness must be a testable decision tree**, tied to the RFPs and the date range — not "use your judgment." Ambiguous documents route to a defined escalation, not to inconsistent coding.
- **Make tag sets mutually exclusive where they should be** (Responsive / Not Responsive / Unreviewable) and additive where layered (issue codes, designations) — and forbid contradictory combinations (e.g. Not Responsive + Hot).
- **Privilege escalation is explicit:** any document touching counsel names/domains or legal-advice content goes to a **privilege-QC** queue with the AC/WP basis captured — feeds the privilege log directly.
- **Confidentiality tiers** map to the protective order (Confidential, Highly Confidential - AEO) and **PII/PHI** tags route to redaction.
- **Bake in QC:** define the sampling method (stratified random), sample rate, and an acceptable **overturn/error rate**; record reviewer-disagreement handling. For **TAR**, state the training/validation approach so it ties to a TAR validation report.
- **Version and date** the protocol; note changes across rolling productions so the process is defensible.

---

## Worked example (excerpt)

```
RESPONSIVE if: within 2023-01-01..present AND discusses Beta supply agreement, pricing,
               delivery delays, or related negotiations.
ISSUE CODES:   ISS-Pricing, ISS-Delivery, ISS-Breach, ISS-Damages (apply all that fit).
PRIVILEGE:     Any doc to/from m.lee@acme.com or "@law-firm.com", or reflecting legal advice
               → tag Potentially Privileged-Escalate → privilege QC sets AC / WP-opinion.
DESIGNATIONS:  Pricing/cost docs → Highly Confidential - AEO; HR/medical → Contains PII/PHI → redaction.
HOT:           Admission of late delivery or knowing breach → Hot + notify lead within 24h.
QC:            10% stratified sample of each reviewer's Responsive/Not-Responsive calls;
               re-train if overturn rate > 5%.
```

Imported into the review platform as coding panes, propagation rules, and batch/QC workflows.

---

## Validation checklist

- [ ] Responsiveness defined as a **testable decision tree** tied to the RFPs and date range
- [ ] Tag sets defined; mutually-exclusive vs additive rules set; contradictory combinations blocked
- [ ] **Issue-code taxonomy** covers the operative claims/defenses
- [ ] **Privilege escalation** rule names counsel/domains and routes to a privilege-QC queue with AC/WP bases
- [ ] Confidentiality tiers map to the **protective order**; PII/PHI tags route to redaction
- [ ] **Hot-document** criteria and notification path defined
- [ ] **QC** sampling method, rate, and acceptable overturn/error rate specified; TAR validation approach noted
- [ ] Protocol versioned/dated; importable into the target platform (Relativity/Everlaw/Nuix)

---

*Last updated: 2026-05-31 — confirm responsiveness scope, privilege criteria, and QC/defensibility expectations against the case RFPs, the ESI protocol, current FRCP, and the Sedona Conference defense-of-process commentary before relying on the protocol for review.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Detect PII / PHI in a Document Corpus

**Type:** Skill  
**Region:** us  
**Skill ID:** `72145b80-19ec-453b-ae24-b5e1c581e7cc`

Convert document text into a structured PII/PHI entity-detection report — SSNs, financial accounts, DOB, medical-record numbers, biometrics, and contact data per HIPAA Safe Harbor (18 identifiers), NIST SP 800-122, CCPA, and FRCP 5.2 — with hashed values, offsets, jurisdiction flags, and redaction priority for downstream redaction

**Full skill instructions — Detect PII / PHI in a Document Corpus:**

# Detect PII / PHI in a Document Corpus

## Skill: Convert document text into a structured PII/PHI entity report

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes a document text corpus and produces a structured **PII/PHI entity-detection report** — classifying Social Security numbers, financial-account numbers, dates of birth, medical-record numbers, biometrics, and contact data per the HIPAA Safe Harbor and CCPA categories — to drive redaction, privacy review, and protective-order compliance.
**Authority:** NIST SP 800-122 (PII) · HIPAA Safe Harbor §164.514(b)(2) (18 identifiers) · CCPA §1798.140(v) · FRCP 5.2 (privacy redaction)

> This **detects and classifies** sensitive identifiers; it does not itself redact (see `build-redaction-instruction-set`). Detection should be treated as **decision-support with human review** — false negatives create exposure and false positives waste review time. Store detected values as **hashes/offsets**, never as cleartext, in the report.

---

## When this applies

- Before production, to find personal data requiring **FRCP 5.2** redaction (SSNs, financial accounts, DOB, minors' names).
- On HIPAA-regulated collections, to locate **PHI** (the 18 Safe Harbor identifiers) for de-identification or protective-order handling.
- For CCPA/GDPR cross-border productions, to quantify and locate personal data subject to minimization.

---

## HIPAA Safe Harbor — the 18 identifiers (§164.514(b)(2))

```
Names · Geographic subdivisions < state · All date elements (except year) tied to an
individual · Phone · Fax · Email · SSN · Medical record number · Health-plan beneficiary #
· Account numbers · Certificate/license numbers · Vehicle identifiers/plates · Device
identifiers/serials · URLs · IP addresses · Biometric identifiers (finger/voice prints)
· Full-face photos & comparable images · Any other unique identifying number/code
```

Detect these **plus** NIST SP 800-122 PII (e.g. SSN, passport, financial accounts) and CCPA §1798.140(v) categories (identifiers, financial, biometric, geolocation, etc.).

---

## Output structure (JSON per entity)

```json
{
  "document_id": "DOC000123",
  "bates": "ABC000451",
  "page": 1,
  "span": { "start": 1204, "end": 1215 },
  "entity_type": "US_SSN",
  "entity_value_hash": "sha256:9f86d0...",
  "value_redacted_preview": "***-**-6789",
  "confidence": 0.98,
  "detector": "regex+checksum",
  "jurisdiction_flags": ["FRCP_5.2", "HIPAA_SafeHarbor", "CCPA"],
  "redaction_priority": "high"
}
```

---

## Detection rules

- **Layer detectors:** pattern/regex + **validation** (SSN area/group sanity, Luhn check on card numbers, ABA routing checksum) + context keywords ("SSN", "DOB", "account no.") + NER for names/addresses. Validation cuts false positives sharply.
- **Classify by jurisdiction:** tag each hit with which regimes implicate it (`FRCP_5.2`, `HIPAA_SafeHarbor`, `CCPA`, `GDPR`) — the same SSN may carry multiple flags and drive different handling.
- **Assign redaction priority:** high (SSN, full financial account, biometrics, minor's identity), medium (DOB, MRN, partial account, address), low (business contact info that may be non-sensitive).
- **Never store cleartext** sensitive values in the report — keep a one-way **hash** plus a masked preview and character offsets so redaction can locate them.
- **Record provenance** (`detector`, `confidence`) so reviewers can prioritize low-confidence hits and the process is defensible.
- Treat output as a **review queue**, not an automatic action — counsel confirms before redaction/production.

---

## Worked example (one document, summarized)

```
DOC000123 (Bates ABC000451–453) — 4 entities detected:
  p1  US_SSN            "***-**-6789"   conf 0.98  [FRCP_5.2, HIPAA, CCPA]  → high
  p1  DOB               "**/**/1984"    conf 0.95  [FRCP_5.2, HIPAA, CCPA]  → medium
  p2  FINANCIAL_ACCOUNT "****1234" (Luhn ok) conf 0.92 [FRCP_5.2, CCPA]    → high
  p3  EMAIL             "j***@acme.com" conf 0.99  [HIPAA, CCPA]           → low
→ feeds build-redaction-instruction-set: redact the SSN (last 4 ok), full account, DOB→year
```

---

## Validation checklist

- [ ] Detectors layered (pattern + checksum/validation + context + NER); high-risk types checksum-validated
- [ ] HIPAA Safe Harbor **18 identifiers** covered where PHI is in scope; NIST/CCPA categories covered
- [ ] Each entity carries document_id, bates, page, **offset span**, type, **hashed** value, confidence, detector
- [ ] **Jurisdiction flags** assigned (FRCP 5.2 / HIPAA / CCPA / GDPR) and redaction priority set
- [ ] **No cleartext** sensitive values stored; only hash + masked preview
- [ ] Low-confidence and context-only hits routed for human review (not auto-redacted)
- [ ] Output structured for ingestion by the redaction-instruction step / Relativity-DISCO-Everlaw
- [ ] Sampling/QC done to estimate recall (missed identifiers) before relying on results for production

---

*Last updated: 2026-09-27 — detection is decision-support requiring attorney review; confirm the identifier set and handling against current NIST SP 800-122, HIPAA §164.514(b)(2), CCPA §1798.140(v), FRCP 5.2, and any case-specific protective order before production.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Cross-Border Privacy Review Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `7cc6a956-f986-4b7c-b992-ed659f102168`

Convert document-review results and production specs into a cross-border privacy review log (CSV/JSON) recording per-document personal-data categories, data-subject jurisdiction, legal basis, minimization applied, and transfer mechanism, flagging documents needing minimization or transfer-mechanism justification before production to a foreign party under GDPR Art. 5(1)(c), CCPA, and HIPAA minimum-necessary. Medium confidence.

**Full skill instructions — Build Cross-Border Privacy Review Log:**

# Build Cross-Border Privacy Review Log (CSV/JSON)

## Skill: Convert document-review results into a cross-border privacy review log

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes document-review results and production specifications and assembles a **cross-border privacy review log** (CSV or JSON) that records, per document, the personal-data categories present, the data-subject jurisdiction, the legal basis for production, the minimization applied, and the transfer mechanism — flagging documents that need **minimization** or a **transfer-mechanism justification** before production to a foreign party.
**Spec:** GDPR Art. 5(1)(c) (data minimisation) · CCPA §1798.100 · HIPAA minimum-necessary §164.502(b)

> Cross-border discovery sits at the collision of U.S. broad-disclosure rules and foreign data-protection law. Producing EU/EEA personal data to a U.S. party is a **restricted transfer** requiring a lawful basis and a transfer mechanism (e.g., SCCs, adequacy, or a narrow litigation derogation) and **data minimisation** under GDPR Art. 5(1)(c); CCPA and HIPAA impose their own minimum-necessary and notice constraints. This log is a **privacy-review and tracking artifact**, not legal advice — counsel and the DPO own the legal-basis and transfer-mechanism determinations. **Medium confidence.** Field names below follow the log's columns, not a regulatory schema. The duty is to minimise, document, and justify before production.

---
## When this applies
- A U.S. matter requires producing documents that originate in or describe individuals in **GDPR/EEA, UK, or other data-protection jurisdictions**, or that contain CCPA-covered personal information or HIPAA PHI.
- A review set is being prepared for **production to a foreign party** or transfer outside the originating jurisdiction.
- Counsel needs an auditable record that minimisation and a transfer mechanism were considered **document by document** before any restricted transfer occurred.

---
## Structure (review + production specs → log)
```
Privacy review log (one row/object per document)
  document_id                  (Bates / control number)
  data_subject_jurisdiction    (EEA / UK / US-CA / other)
  personal_data_categories     (name, contact, ID number, financial,
                                special-category/Art.9, PHI, employee data)
  contains_special_category    (Y/N — GDPR Art. 9 / HIPAA PHI)
  legal_basis_for_production    (litigation necessity, consent, SCC-backed, derogation)
  transfer_mechanism            (SCCs, adequacy decision, BCRs, Art.49 derogation, none)
  minimization_applied          (redaction, pseudonymisation, withhold, none)
  minimization_needed_flag      (Y/N — open action before production)
  transfer_justification_flag   (Y/N — needs documented basis before transfer)
  reviewer / DPO_sign_off / date
```

---
## Data rules
- **Minimise first:** under GDPR Art. 5(1)(c), only personal data **adequate, relevant, and limited** to what is necessary may be transferred; flag documents where redaction or pseudonymisation should precede production (`minimization_needed_flag = Y`).
- **Special-category data** (GDPR Art. 9 — health, biometrics, religion, etc.) and **HIPAA PHI** require heightened justification; mark `contains_special_category = Y` and require explicit sign-off.
- Every restricted-transfer document must map to a **transfer mechanism** (SCCs, adequacy, BCRs, or a narrow Art. 49 litigation derogation); a blank or `none` value sets `transfer_justification_flag = Y` and blocks production.
- **HIPAA minimum-necessary §164.502(b):** limit PHI to the minimum needed for the litigation purpose.
- **CCPA §1798.100:** record categories of personal information and ensure disclosure is consistent with notice/consumer-rights obligations.
- No document is marked production-ready while either flag is `Y`; resolve via redaction, withholding, or documented legal basis. Capture reviewer and **DPO sign-off** for the audit trail.

---
## Worked example (outline)
```
document_id: ACME000123
  data_subject_jurisdiction: EEA (Germany)
  personal_data_categories: name, work email, salary, health note
  contains_special_category: Y   (health — Art. 9)
  legal_basis_for_production: litigation necessity (US matter)
  transfer_mechanism: SCCs (controller-to-processor) + supplementary measures
  minimization_applied: pseudonymise non-party names (health-note redaction pending)
  minimization_needed_flag: Y -> action: apply redaction before production
  transfer_justification_flag: N (SCCs in place)
  reviewer: A.Reviewer  DPO_sign_off: pending  date: 2026-06-04
```
Document is held from production until the health-note redaction is applied and DPO sign-off recorded.

---
## Validation checklist
- [ ] Every produced document has a row with `document_id` and `data_subject_jurisdiction`
- [ ] **Personal-data categories** and `contains_special_category` populated; Art. 9 / PHI flagged
- [ ] A **legal basis for production** recorded for each restricted transfer
- [ ] A valid **transfer mechanism** mapped (SCCs / adequacy / BCRs / Art. 49) — `none` blocks production
- [ ] **Minimisation** assessed; redaction/pseudonymisation/withhold recorded; `minimization_needed_flag` resolved
- [ ] HIPAA **minimum-necessary** and CCPA notice/disclosure constraints considered
- [ ] No document marked production-ready while a flag is `Y`
- [ ] Reviewer and **DPO/counsel sign-off** captured with date for the audit trail

---
*Last updated: 2026-09-27 — this is a privacy-review and tracking artifact, not legal advice; cross-border transfer mechanisms and litigation derogations are counsel/DPO determinations. Confirm against current GDPR (Art. 5(1)(c), 9, 49), the applicable SCCs/adequacy status, CCPA §1798.100, HIPAA §164.502(b), and relevant authority guidance before any production.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Redaction Instruction Set

**Type:** Skill  
**Region:** us  
**Skill ID:** `c7f27868-34ea-40ce-b73c-d27a7e5eb9e1`

Convert PII/PHI detection results plus court redaction rules into a per-document redaction instruction set — text-pattern or coordinate targeting, FRCP 5.2 partial forms (last-4/year/initials), burn-in and text/metadata scrubbing, family/near-dup propagation, and a worked example importable into Relativity Redact/Nuix/Everlaw/DISCO

**Full skill instructions — Build Redaction Instruction Set:**

# Build Redaction Instruction Set

## Skill: Convert PII findings + court rules into a per-document redaction instruction set

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes PII/PHI detection results plus the applicable court redaction rules and produces a structured **redaction instruction set** — per-document, per-location instructions (coordinates or text patterns, redaction basis, and code) importable into Relativity Redact, Nuix, Everlaw, or DISCO for automated application.
**Authority:** FRCP 5.2 · FRAP 25(a)(5) · local-court ESI/protective orders · Relativity Redact (and equivalent) import schema

> This produces **instructions**, applied by a redaction tool and then **QC'd by a human** before production. Redaction must **burn in** (flatten) — never rely on a visual overlay that leaves the text layer intact, the classic metadata-leak failure. Confirm the controlling court's redaction rules and the protective order before generating.

---

## When this applies

- Turning a PII/PHI detection report into actionable redactions ahead of production.
- Applying **FRCP 5.2** personal-identifier redactions (SSN → last 4, financial account → last 4, DOB → year, minor → initials) and any case-specific categories (trade secrets, privileged passages, third-party confidential data).

---

## FRCP 5.2 default redaction rules

| Identifier | Permitted form |
|---|---|
| Social Security / taxpayer ID | last **4** digits only |
| Financial-account number | last **4** digits only |
| Date of birth | **year** only |
| Name of a minor | **initials** only |
| (Home address — Fed. R. Crim. P. 49.1, criminal cases only) | city and state only |

Protective orders and local rules may add categories (medical, trade secret, source code) and stricter forms.

---

## Output structure (JSON/XML per redaction)

```json
{
  "document_id": "DOC000123",
  "bates": "ABC000451",
  "page": 1,
  "target": {
    "mode": "text_pattern",        // or "region_coordinates"
    "text_pattern": "\\b\\d{3}-\\d{2}-(\\d{4})\\b",
    "keep_groups": [1],            // keep last 4 (FRCP 5.2 partial)
    "region": null                 // {x, y, width, height} when mode=region_coordinates
  },
  "redaction_type": "partial",     // full | partial
  "redaction_basis": "FRCP 5.2 - SSN",
  "redaction_code": "PII-SSN",
  "burn_in": true,
  "scrub_text_layer": true,
  "scrub_metadata_fields": ["from","to","subject","ocr_text"]
}
```

---

## Build rules

- **Map each detection to a rule:** detection `entity_type` + `jurisdiction_flags` → the redaction form (full vs partial, keep-last-4, year-only). FRCP 5.2 types are usually **partial**; trade-secret/privilege passages are **full**.
- **Two targeting modes:** `text_pattern` (preferred for born-digital text — robust to pagination) and `region_coordinates` (for images/scanned pages where text isn't reliably positioned). OCR scanned docs first so patterns can match.
- **Burn-in + scrub:** every instruction must set `burn_in=true` (flatten the mark) and `scrub_text_layer=true`, and list **metadata fields** to scrub — redacting the image but leaving the extracted text or load-file field is the most common production leak.
- **Carry a `redaction_basis` and `redaction_code`** per redaction — these populate the production's redaction log and let opposing counsel see the justification category (not the content).
- **Family/consistency:** apply the same redaction to **all near-duplicates and family copies** of a document so the same SSN isn't redacted on one copy and produced on another.
- **Always QC** a sampled set after the tool applies the instructions; verify no underlying text/metadata survives.

---

## Worked example (one document, two redactions)

```
DOC000123 / ABC000451:
  R1  page 1  text_pattern SSN \d{3}-\d{2}-(\d{4})  → partial, keep last 4
              basis "FRCP 5.2 - SSN"  code PII-SSN   burn_in+scrub
  R2  page 2  region_coordinates {x:120,y:300,width:240,height:18} (scanned acct no.)
              → full, basis "FRCP 5.2 - financial account"  code PII-ACCT  burn_in+scrub
Apply identically to DOC000123's 2 near-duplicates (DOC000130, DOC000401).
```

Exported as a Relativity Redact / Nuix / Everlaw import set; tool applies, then human QC before the document joins the production volume.

---

## Validation checklist

- [ ] Controlling **court redaction rules + protective order** confirmed; FRCP 5.2 partial forms applied (last-4 / year / initials)
- [ ] Each redaction has a target (`text_pattern` or `region_coordinates`), type (full/partial), **basis**, and **code**
- [ ] Scanned/image docs OCR'd before pattern targeting; coordinate mode used where text isn't reliable
- [ ] **`burn_in=true`** and **`scrub_text_layer=true`** on every redaction; metadata fields to scrub listed
- [ ] Same redactions propagated to **near-duplicates and family members**
- [ ] Output format matches the target tool's import schema (Relativity Redact/Nuix/Everlaw/DISCO)
- [ ] Redaction log (basis/code per doc) generated for the production
- [ ] Post-application **QC**: sampled docs verified — no underlying text or metadata survives

---

*Last updated: 2026-09-27 — instructions are applied by a redaction tool and require human QC; confirm permitted redaction forms and metadata handling against current FRCP 5.2, the case protective order, and the target platform's redaction-import schema before production.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Privilege Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `1f6b2a90-3c29-4f78-8f7e-a2c5c0002a53`

Convert withheld/redacted document metadata into an FRCP 26(b)(5)-compliant privilege log — document-by-document vs metadata vs categorical formats, AC/WP/CI/JDA basis coding, fact vs opinion work product, attorney identification, redacted vs withheld handling, and FRE 502 waiver safeguards, with a worked example

**Full skill instructions — Build Privilege Log:**

# Build Privilege Log

## Skill: Convert withheld/redacted document metadata into an FRCP 26(b)(5) privilege log

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the metadata and communication details of documents withheld or redacted for privilege and assembles an **FRCP 26(b)(5)-compliant privilege log** — the itemized list produced to opposing counsel describing each withheld document well enough to assess the claim without revealing the privileged content.
**Authority:** FRCP 26(b)(5)(A) · Fed. R. Evid. 502 · attorney-client privilege & work-product doctrine

> FRCP 26(b)(5) requires a party withholding on privilege to **describe the nature** of the documents "in a manner that … will enable other parties to assess the claim." The log must say **enough to justify** the privilege but **not so much** that it waives it. Field structure here matches Relativity/DISCO privilege-log templates. Parties increasingly agree to **metadata** or **categorical** logs in the ESI protocol — confirm the agreed format first.

---

## Log types

| Type | When |
|---|---|
| **Document-by-document** | traditional; one row per withheld/redacted doc with a description |
| **Metadata log** | fields auto-populated from metadata (author, recipients, date, subject) + privilege basis — common for large ESI sets |
| **Categorical log** | documents grouped by category where individual logging is disproportionate (per agreement/court) |

---

## Columns (document-by-document)

```
log_id, doc_id, bates_range (if redacted/produced-in-part),
date, doc_type (email/memo/attachment/...),
author/from, recipients_to, recipients_cc, recipients_bcc,
subject_or_description,
privilege_basis,          // AC | WP | CI | JDA | other
work_product_type,        // fact | opinion (if WP)
withheld_or_redacted,     // fully withheld | redacted
attorney_names,           // counsel involved (often flagged)
disposition_notes
```

---

## Privilege basis codes

| Code | Meaning |
|---|---|
| **AC** | Attorney-client privilege |
| **WP** | Work-product doctrine (note **fact** vs **opinion** work product) |
| **CI** | Common-interest privilege |
| **JDA** | Joint-defense agreement |

---

## Build rules

- **Each entry must enable assessment:** a non-conclusory description plus author/recipients/date/basis. "Email reflecting legal advice re: contract dispute" passes; "Privileged" alone does not.
- **Establish the elements in the description:** for **AC**, show a communication between client and counsel made in confidence for legal advice; for **WP**, show the document was prepared in anticipation of litigation (and whether **opinion** work product, which gets stronger protection).
- **Flag attorneys** among authors/recipients so the privileged relationship is visible; mark whether in-house counsel acted in a **legal** (vs business) capacity, a frequent challenge point.
- **Redacted vs fully withheld:** redacted documents are produced with a Bates range and a redaction reason; fully withheld documents have no Bates but are logged. Keep these consistent with the redaction log and production.
- **Maintain family relationships:** if a privileged attachment is withheld but the parent produced (or vice-versa), reflect it so the gap is explained.
- **Watch waiver / FRE 502:** ensure the log itself doesn't disclose privileged substance; pair production with an **FRE 502(d)** clawback order where available.

---

## Worked example (two entries)

```
log_id  date        from           to                 subject/description                                   basis  wp_type  w/r
P-0001  2025-02-10  J. Doe (VP)    M. Lee, Esq (GC)   Email seeking legal advice re: Beta breach claim       AC     -        fully withheld
P-0002  2025-02-12  M. Lee, Esq    J. Doe; R. Roe     Memo analyzing litigation risk & strategy (Beta)       WP     opinion  fully withheld
```

(Both name the attorney (M. Lee, GC); P-0001 is an AC request for advice; P-0002 is opinion work product prepared in anticipation of the Beta dispute. Column labels are abbreviated: `to` = `recipients_to`, `basis` = `privilege_basis`, `wp_type` = `work_product_type`, `w/r` = `withheld_or_redacted`.)

---

## Validation checklist

- [ ] **Agreed log format** (document-by-document / metadata / categorical) per the ESI protocol confirmed
- [ ] Every withheld/redacted document logged; redacted entries carry a **Bates range**, withheld entries do not
- [ ] Each entry has date, author/from, recipients, and a **non-conclusory description** enabling assessment
- [ ] **Privilege basis** coded (AC/WP/CI/JDA); work product marked **fact vs opinion**
- [ ] Attorneys identified among participants; in-house legal-vs-business capacity addressed where relevant
- [ ] Descriptions justify the privilege **without disclosing** privileged content (no waiver)
- [ ] Family relationships and produced-parent/withheld-attachment gaps reflected
- [ ] Consistent with the redaction log and production set; **FRE 502(d)** clawback order in place where available

---

*Last updated: 2026-05-31 — confirm the required log format and detail level against the case ESI protocol, the court's local rules, current FRCP 26(b)(5), and FRE 502 before producing the log to opposing counsel.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal Document Review & Privilege filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
