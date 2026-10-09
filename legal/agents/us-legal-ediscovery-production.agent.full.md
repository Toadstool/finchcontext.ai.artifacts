# Agent: United States Legal E-Discovery — Production & Delivery Agent

Complex, multi-step Legal E-Discovery — Production & Delivery process for United States: the production phase — Bates numbering, TAR validation, production QC, the transmittal letter, the EDRM / Concordance-Relativity load files and the FRCP 34 request-by-request production log. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal E-Discovery — Production & Delivery  
**Skill steps:** 7  
**Agent ID:** `b7dfdad3-2d49-559b-8823-1107693a00ac`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal E-Discovery — Production & Delivery cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate Bates Number Plan; Build TAR Validation Report; Build Production QC Report; Build Production Transmittal Letter; Build EDRM XML Load File (Interchange Package); Build Concordance/Relativity Load File (DAT + OPT); Build an RFP Response & Production Log (FRCP 34).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate Bates Number Plan

**Type:** Skill  
**Region:** us  
**Skill ID:** `bcd80beb-b0a7-463e-b438-bb3f6e804e24`

Convert a document set, prefix requirements, and confidentiality designations into a Bates numbering plan and per-document assignment manifest — fixed-width padding, sequential no-gap/no-reuse numbering, family contiguity, confidentiality endorsement, native slip-sheets, and load-file reconciliation, with a worked example

**Full skill instructions — Generate Bates Number Plan:**

# Generate Bates Number Plan

## Skill: Convert a document set + requirements into a Bates numbering plan and manifest

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the document-set size, Bates prefix requirements, and confidentiality designations and produces a **Bates numbering plan** — the scheme (prefix, padding, start number) plus a complete per-document number-assignment manifest, ready to apply in Relativity, Nuix, or DISCO ahead of production.
**Authority:** Industry standard practice · court ESI/production orders · local rules

> Bates numbering gives every produced page a unique, sequential identifier so documents can be cited unambiguously across the litigation. The scheme is usually fixed by the **ESI protocol or production order** (prefix per producing party, endorsement of confidentiality). Plan it **once, up front** — renumbering mid-litigation after pages are cited is painful and error-prone.

---

## When this applies

- Preparing a production volume: assigning Bates ranges to documents and pages and endorsing confidentiality designations.
- Coordinating multiple producing parties or rolling productions that must not collide in numbering.

---

## Plan parameters

| Parameter | Example | Notes |
|---|---|---|
| Prefix | `ACME` | identifies the producing party; agreed in the ESI protocol |
| Padding width | `7` → `ACME0000001` | fixed width so numbers sort correctly as text |
| Start number | `1` (or continue from prior volume) | rolling productions continue the sequence |
| Volume mapping | VOL001 = `ACME0000001`–`ACME0004500` | range per production volume |
| Family handling | keep family pages contiguous | parent then attachments, no gaps within a family |
| Confidentiality endorsement | `CONFIDENTIAL`, `HIGHLY CONFIDENTIAL – AEO` | stamped alongside the Bates per the protective order |

---

## Manifest structure (CSV/JSON per document)

```
doc_id, beg_bates, end_bates, beg_attach, end_attach,
page_count, volume, confidentiality, redacted (Y/N), native_produced (Y/N)
```

- `beg_bates`/`end_bates` are the document's page range; `beg_attach`/`end_attach` are the **family** range (parent BEGBATES → last child ENDBATES).
- For documents produced **natively** (e.g. spreadsheets), assign a **single placeholder Bates** to the slip-sheet and track the native file name.

---

## Build rules

- **Strict sequential, no gaps, no reuse:** number documents in a stable order (custodian, then family, then date) and assign contiguous pages; a number is never reused, even after a clawback (track pulled ranges instead).
- **Fixed-width padding** so `ACME0000010` sorts after `ACME0000009` as text — choose a width comfortably larger than the expected volume.
- **Family contiguity:** all pages of an email and its attachments get a contiguous block; set `beg_attach`/`end_attach` across the whole family.
- **Endorse confidentiality** from the review designations onto the same pages (per the protective order); keep it consistent with the produced load file's `CONFIDENTIALITY` field.
- **Natives:** a natively produced file gets a slip-sheet with one Bates number and a load-file pointer to the native; page-image Bates apply to imaged documents.
- **Reconcile to the load file:** the manifest's `beg_bates`/`end_bates` must match the DAT/OPT Bates fields and the OPT `DocBreak` boundaries (see `build-concordance-dat-load-file`).

---

## Worked example (manifest excerpt)

```
prefix=ACME  width=7  start=1  volume=VOL001
doc_id     beg_bates    end_bates    beg_attach   end_attach   page_count  volume  confidentiality            redacted  native_produced
DOC000001  ACME0000001  ACME0000001  ACME0000001  ACME0000003  1           VOL001  CONFIDENTIAL               N         N
DOC000002  ACME0000002  ACME0000003  ACME0000001  ACME0000003  2           VOL001  CONFIDENTIAL               N         N
DOC000003  ACME0000004  ACME0000004  ACME0000004  ACME0000004  1           VOL001  HIGHLY CONFIDENTIAL – AEO  Y         N
DOC000050  ACME0000451  ACME0000451  ACME0000451  ACME0000451  1           VOL001  CONFIDENTIAL               N         Y  → native slip-sheet: budget.xlsx
```

(Email `DOC000001` + its 2-page attachment `DOC000002` form a family `ACME0000001–0000003`; `DOC000003` is AEO and redacted; `DOC000050` is a native spreadsheet on a slip-sheet.)

---

## Validation checklist

- [ ] Prefix, **fixed padding width**, and start number set per the ESI protocol / production order
- [ ] Numbering is strictly **sequential with no gaps or reuse**; stable document order defined
- [ ] **Family** pages contiguous; `beg_attach`/`end_attach` span the whole family
- [ ] Width large enough for the full (and future rolling) volume; rolling productions continue the sequence
- [ ] **Confidentiality** endorsement assigned per document/page consistent with the protective order and load file
- [ ] Natives handled via slip-sheet with a single Bates + native pointer
- [ ] Manifest `beg_bates`/`end_bates` **reconcile** with the DAT/OPT load file and `DocBreak` boundaries
- [ ] Plan finalized **before** application; no mid-litigation renumbering of cited pages

---

*Last updated: 2026-05-31 — confirm the prefix/format, confidentiality endorsement, and native-production handling against the case ESI protocol, the protective order, and the target platform's Bates/production module before applying.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build TAR Validation Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `803d28ee-a903-48c7-8d6e-436e7ba3e2af`

Convert Technology-Assisted Review (predictive-coding) metrics into a defensibility validation report — methodology narrative, prevalence/richness, training and cutoff, recall with confidence interval, precision, elusion testing on the null set, and a defensibility statement scoped to the ESI protocol, per Da Silva Moore / Rio Tinto and Sedona guidance, with a worked example

**Full skill instructions — Build TAR Validation Report:**

# Build TAR Validation Report

## Skill: Convert TAR/predictive-coding metrics into a defensibility validation report

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the outputs and metrics of a Technology-Assisted Review (TAR / predictive coding) effort and assembles a **validation report** — seed/training detail, recall and precision estimates, elusion testing, and a defensibility statement — for disclosure to opposing counsel or the court and to satisfy ESI-protocol obligations.
**Authority:** EDRM Technology-Assisted Review · The Sedona Conference *TAR Case Law Primer* / TAR perspectives · *Da Silva Moore v. Publicis Groupe* (SDNY 2012) · *Rio Tinto plc v. Vale S.A.* (SDNY 2015)

> Courts accept TAR where the **process is reasonable and validated**, not where a particular tool is used — *Rio Tinto* framed the question as the **reasonableness and transparency** of the process. This report documents that the review met a defensible **recall** target via statistically sound sampling. Metric targets and disclosure scope are **case- and protocol-specific** (this is a Medium-confidence skill) — confirm against the ESI protocol and current case law before relying on it.

---

## When this applies

- Closing out a TAR 1.0 (SAL/SPL) or TAR 2.0 (continuous active learning) review to demonstrate completeness before certifying substantial completion.
- Responding to an ESI-protocol requirement or an opposing-party/court request to validate the TAR process.

---

## Input data required

| Group | Fields |
|---|---|
| Workflow | TAR method (TAR 1.0 SAL/SPL vs TAR 2.0 CAL), tool/version, reviewer roles |
| Population | total documents, documents excluded (non-text, etc.), date range |
| Training | seed-set size & selection (judgmental/random), number of training rounds, documents reviewed for training |
| Control set | control-set size, prevalence (richness) estimate, confidence level & margin of error |
| Results | documents classified responsive/non-responsive, cutoff/threshold, documents produced for review |
| Validation | **recall** estimate + CI, **precision**, **elusion test** (responsive rate in the discard/null set) |
| QC | reviewer-consistency checks, resolution of disagreements |

---

## Report structure

```
1. Scope & methodology — population, TAR method, tool, workflow narrative
2. Prevalence (richness) — estimated responsive rate with confidence level & margin of error
3. Training — seed selection, rounds, stabilization criteria
4. Cutoff determination — how the responsiveness threshold was set
5. Validation results:
     - Recall estimate (+ confidence interval)
     - Precision
     - Elusion test — responsive rate in the null/discard set (key completeness check)
     - Control-set performance
6. QC — reviewer-consistency / disagreement resolution
7. Defensibility statement — why the process was reasonable & proportional; what is disclosed
8. Appendices — sampling math, statistical assumptions
```

---

## Build rules

- **Recall is the headline metric** (what share of all responsive documents were found); report it with a **confidence interval**, not a bare point estimate, and state the sampling design (confidence level, margin of error, sample size) that supports it.
- **Run an elusion test** on the discard/null set — the responsive rate among documents *not* produced for review is the most persuasive completeness evidence; a low elusion rate supports defensibility, a high one means the cutoff is too aggressive.
- **Use statistically valid sampling** (random control/validation samples sized to the target confidence/margin); document the math so the numbers are reproducible.
- **Describe the workflow honestly** — TAR 1.0 vs 2.0, seed selection, training rounds, stabilization — and how the **cutoff** was chosen; transparency is what *Rio Tinto*/*Da Silva Moore* reward.
- **Scope the disclosure to the protocol** — parties often disclose recall and methodology but not work-product seed coding; state what is and isn't disclosed and why.
- **Don't overclaim:** present estimates with their uncertainty; note limitations (e.g. low prevalence widening intervals).

---

## Worked example (results summary)

```
Population: 480,000 docs (text-bearing). Method: TAR 2.0 (CAL), Tool vX.
Prevalence: 4.2% responsive (95% confidence, ±0.6%).
Training: judgmental seeds + CAL; 11 batches; stabilized when batch yield < 2 responsive/200.
Cutoff: rank score ≥ 0.55 → 27,400 docs produced for review.
Validation (95% confidence):
   Recall   = 82% (CI 78–86%)
   Precision= 61%
   Elusion test on the 452,600 discarded docs: responsive rate 0.7% (CI 0.4–1.0%)
Conclusion: recall target (≥80%) met; low elusion rate supports completeness. Methodology and
   recall disclosed to opposing counsel per ESI Protocol §5; seed coding withheld as work product.
```

---

## Validation checklist

- [ ] TAR method (1.0 vs 2.0), tool/version, and workflow narrative documented
- [ ] **Prevalence/richness** estimated with confidence level and margin of error
- [ ] **Recall** reported **with a confidence interval** and the supporting sample design; precision reported
- [ ] **Elusion test** run on the null/discard set; responsive rate reported with CI
- [ ] Sampling is statistically valid and the math is reproducible (documented assumptions)
- [ ] **Cutoff/threshold** rationale stated; training/stabilization described
- [ ] Recall target (per protocol/agreement) met; limitations noted; no overclaiming
- [ ] Disclosure scope matches the **ESI protocol**; work-product boundaries stated

---

*Last updated: 2026-09-27 — TAR validation metrics, recall targets, and disclosure obligations are case- and protocol-specific; confirm the statistical approach and what must be disclosed against the case ESI protocol, current FRCP, and TAR case law (Da Silva Moore, Rio Tinto) and Sedona Conference guidance before relying on the report.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Production QC Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `00ac59d5-c8bb-461c-88d8-10949447e831`

Convert a production volume + load files into a pre-delivery QC report — Bates continuity, three-way count reconciliation, load-file field/OPT-DAT validation, redaction completeness (image + scrubbed text), native-file hash integrity, privilege-log cross-reference, and confidentiality-designation completeness, with blocking pass/fail rules and a worked example

**Full skill instructions — Build Production QC Report:**

# Build Production QC Report

## Skill: Convert a production volume + load files into a pre-delivery QC report

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes a prepared production volume and its load files and produces a **quality-control report** — verifying Bates continuity, document-count reconciliation, redaction completeness, load-file field validity, native-file integrity, privilege-log cross-reference, and confidentiality-designation completeness — run **before** the volume is delivered to the requesting party.
**Authority:** EDRM Production phase best practices · court ESI production orders · producing-party counsel review standards

> A defective production (Bates gaps, leaked privileged or PII content, broken load files) is expensive and embarrassing to fix after delivery and can waive privilege. This QC report is the **last gate before delivery**. It checks the volume against the agreed ESI protocol and the upstream work product (privilege log, redaction set, Bates plan).

---

## When this applies

- Immediately before serving any production volume (especially rolling productions where errors compound).
- After applying Bates numbers, redactions, and confidentiality endorsements and generating the load files.

---

## QC checks performed

| Check | Verifies |
|---|---|
| **Bates continuity** | sequential, no gaps, no duplicates, no overlap with prior volumes; family ranges contiguous |
| **Document/page count reconciliation** | volume count = load-file row count = image/native count = transmittal-letter count |
| **Load-file field validation** | DAT field count consistent per row; required metadata fields populated; delimiters intact; OPT `DocBreak`/page counts match the DAT Bates ranges |
| **Redaction completeness** | every document flagged for redaction has burned-in redactions **and** scrubbed text/metadata; sampled OCR/text contains no redacted values |
| **Native-file integrity** | native slip-sheets resolve to a native file; **hash** matches the processed source; produced natives open |
| **Privilege-log cross-reference** | withheld docs are absent from the volume; redacted-for-privilege docs appear with redactions and are logged; no privileged doc produced in the clear |
| **Confidentiality designations** | every document carries the designation the review assigned; AEO/Confidential endorsements present on images and in the load-file field |
| **Format conformity** | form of production matches the ESI protocol (native vs image, metadata field list, text/OCR present) |

---

## Output structure

```json
{
  "volume": "VOL003",
  "bates_range": "BETA0008001-BETA0011200",
  "checks": {
    "bates_continuity":      { "status": "pass", "gaps": [], "overlaps": [] },
    "count_reconciliation":  { "status": "fail", "volume": 1040, "loadfile_rows": 1039, "delta": 1 },
    "loadfile_validation":   { "status": "pass", "field_count": 28, "missing_required": [] },
    "redaction_completeness":{ "status": "fail", "docs_flagged": 14, "verified": 13, "exceptions": ["BETA0009055"] },
    "native_integrity":      { "status": "pass", "natives": 22, "hash_mismatches": [] },
    "privilege_crossref":    { "status": "pass", "withheld_present": [], "redacted_logged": true },
    "confidentiality":       { "status": "pass", "undesignated": [] },
    "format_conformity":     { "status": "pass", "deviations": [] }
  },
  "overall": "HOLD - resolve count delta and BETA0009055 redaction before release"
}
```

---

## QC rules

- **Reconcile counts three ways** (volume ↔ load file ↔ images/natives ↔ transmittal). A single-document delta usually means a dropped family member or a slip-sheet mismatch — find it before release.
- **Treat redaction and privilege failures as blocking** — these risk waiver/exposure. A produced-in-the-clear privileged or unredacted-PII document is a release-stopper, not a warning.
- **Sample the text/OCR layer**, not just the image, to confirm redactions scrubbed the underlying text and metadata fields.
- **Validate the load file mechanically** (field count per row, delimiters, date formats, path resolution) and confirm **OPT page boundaries reconcile to DAT Bates ranges**.
- **Verify native hashes** against the processed source so produced natives aren't corrupted or swapped.
- Classify each check **pass / warn / fail** and set an **overall HOLD/RELEASE**; document exceptions and their resolution for the production record.

---

## Worked example (summary)

```
VOL003 (BETA0008001–0011200) QC:
  ✔ Bates continuous, families intact
  ✘ Count reconciliation: volume 1040 vs load file 1039 → 1 missing (attachment BETA0009101 not in DAT)
  ✘ Redaction: 13/14 verified; BETA0009055 image redacted but text layer still contains the SSN
  ✔ Native integrity (22 natives, hashes match)
  ✔ No privileged docs in volume; redacted-for-privilege docs match the privilege log
→ OVERALL: HOLD — add BETA0009101 to load file; re-scrub BETA0009055 text layer; re-QC, then RELEASE
```

---

## Validation checklist

- [ ] **Bates** continuous (no gaps/dupes/overlaps); family ranges contiguous
- [ ] **Counts reconcile** across volume, load file, images/natives, and transmittal letter
- [ ] **Load file** validated (field count, delimiters, required metadata, date formats, paths); OPT ↔ DAT Bates agree
- [ ] **Redactions** burned in **and** text/metadata scrubbed; sampled text confirms no leaked values
- [ ] **Native** slip-sheets resolve; **hashes** match source; files open
- [ ] **Privilege** cross-check: no withheld/privileged doc produced in the clear; redacted-priv docs logged
- [ ] **Confidentiality** designations complete on images and in the load file
- [ ] **Format** conforms to the ESI protocol (native vs image, metadata field list, text/OCR present)
- [ ] Redaction/privilege failures treated as **blocking**; overall HOLD/RELEASE set; exceptions documented

---

*Last updated: 2026-05-31 — align the QC checks and pass/fail thresholds with the case ESI protocol, the protective order, and producing-counsel standards; confirm form-of-production requirements against current FRCP 34 before releasing the volume.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Production Transmittal Letter

**Type:** Skill  
**Region:** us  
**Skill ID:** `1b36a60d-9ef2-443e-ab66-c5b55941558c`

Convert production-volume metadata into an FRCP 34(b)(2)(E)-compliant production transmittal letter + optional inventory — Bates range tied to responsive RFPs, form of production, custodians/date range, confidentiality designations, redaction/privilege exceptions, FRE 502(d) clawback reservation, delivery terms, and count reconciliation, with a worked example

**Full skill instructions — Build Production Transmittal Letter:**

# Build Production Transmittal Letter

## Skill: Convert production-volume metadata into an FRCP-compliant transmittal letter

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the metadata for a document production volume and generates a **production transmittal letter** (cover letter) plus an optional per-volume inventory — the document that accompanies a discovery production and records what was produced, in what form, and under what terms.
**Authority:** FRCP 34(b)(2)(E) · FRCP 26(a)(1)(A)(ii) · local-court ESI production orders · governing protective order

> The transmittal letter is the **official record of a production**: it ties a Bates range to a set of responsive requests, states the production format, and preserves objections, confidentiality designations, and clawback rights. It is sent to opposing counsel with each volume (often rolling). Confirm the format and content against the case **ESI protocol and protective order**.

---

## When this applies

- Delivering a production volume (rolling or final) to a requesting party.
- Memorializing the form of production (native / image+load file), confidentiality designations, and any redaction/withholding so the production is defensible under FRCP 34.

---

## Input data required

| Group | Fields |
|---|---|
| Parties | producing party + counsel; receiving party + counsel; matter caption & case number |
| Volume | volume name/number (e.g. VOL003), production date, **Bates range** (begin–end), document & page counts |
| Format | form of production (native, single-/multi-page TIFF + text + load file), load-file type (DAT/OPT/EDRM), metadata fields produced, native file types |
| Scope | the **requests for production (RFPs)** this volume responds to; date range; custodians covered |
| Designations | confidentiality tiers applied (Confidential / Highly Confidential–AEO) |
| Exceptions | redactions made (with basis), documents withheld for privilege (refer to privilege log), families |
| Delivery & terms | delivery method (SFTP/encrypted media), **FRE 502(d) clawback** reservation, objections preserved |

---

## Letter structure

```
1. Caption & date — matter, case number, addressee counsel
2. Production statement — "Producing party hereby produces documents Bates ABC000001–ABC004500"
3. Responsive scope — the RFP numbers this volume responds to (and any continued/rolling note)
4. Form of production — native vs imaged; load-file format; metadata fields; text/OCR
5. Custodians & date range covered (if disclosed)
6. Confidentiality — designations applied under the protective order
7. Redactions & withholdings — categories redacted + basis; privileged docs withheld (see privilege log)
8. Clawback / reservation — FRE 502(d) order reference; reservation of objections; no waiver
9. Delivery — method, encryption, volume contents (load files, natives, images, text)
10. Inventory attachment (optional) — per-volume: Bates range, doc/page counts, designation breakdown
```

---

## Drafting rules

- **Tie the Bates range to the responsive RFPs** — FRCP 34(b)(2)(E) requires producing as kept in the usual course **or** organized to correspond to the requests; the letter states which.
- **State the form of production precisely** — it must match the agreed ESI protocol (native vs image, load-file fields, metadata list, de-dup). Mismatches invite motions to compel re-production.
- **Account for exceptions:** note redactions and their basis, cross-reference the **privilege log** for withheld documents, and explain any family-member handling.
- **Preserve rights:** reference the **FRE 502(d)** clawback order (non-waiver of inadvertently produced privileged material) and reserve standing objections — but don't use boilerplate to contradict what's actually produced.
- **Reconcile counts** to the production volume and load file (doc/page counts, Bates range) before sending.

---

## Worked example (outline)

```
Re: Acme Corp v. Beta LLC, No. 25-cv-014 — Defendant's Third Production (VOL003)
Date: 2026-05-31
Produced: Bates BETA0008001–BETA0011200 (1,040 documents / 3,200 pages)
Responsive to: RFP Nos. 4, 7, 9–12
Format: Multi-page TIFF + extracted text + Concordance DAT/OPT load file; spreadsheets produced natively
        with slip-sheets; metadata fields per ESI Protocol §5
Custodians: J. Doe, R. Roe (Jan 2023–present)
Confidentiality: 212 documents designated "HIGHLY CONFIDENTIAL – AEO" per Protective Order ¶7
Redactions: PII redacted under FRCP 5.2; 14 documents withheld for privilege (see concurrently served Privilege Log P-0001–P-0014)
Clawback: Produced subject to the FRE 502(d) Order entered 2025-09-01; no waiver
Delivery: Encrypted SFTP, password under separate cover
```

---

## Validation checklist

- [ ] Matter caption, case number, and addressee counsel correct; production date stated
- [ ] **Bates range** stated and **reconciles** to the volume and load-file counts (docs/pages)
- [ ] Responsive **RFP numbers** identified; rolling/continued status noted
- [ ] **Form of production** matches the ESI protocol (native/image, load-file fields, metadata list)
- [ ] Confidentiality **designations** stated per the protective order
- [ ] Redactions (with basis) and **privilege withholdings** noted; privilege log cross-referenced
- [ ] **FRE 502(d)** clawback referenced; objections reserved without contradicting the production
- [ ] Delivery method/encryption stated; optional inventory attached and consistent

---

*Last updated: 2026-05-31 — confirm production-format and content requirements against the case ESI protocol, the protective order, local rules, and current FRCP 34(b)(2)(E) before serving the production.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build EDRM XML Load File (Interchange Package)

**Type:** Skill  
**Region:** us  
**Skill ID:** `eff1a3ed-5c6d-417d-90bc-4a9fef620411`

Convert a processed ESI document set into an EDRM XML v1.2 interchange package — Document/Tag/File/Relationship structure, native/text/image references with hashes, family and duplicate relationships, DocID join-key integrity, and a worked example for ingestion into Relativity/Nuix/Everlaw/Reveal

**Full skill instructions — Build EDRM XML Load File (Interchange Package):**

# Build EDRM XML Load File (Interchange Package)

## Skill: Convert a document collection into an EDRM XML interchange package

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes a processed ESI document set (metadata + native/text/image references) and assembles an **EDRM XML** interchange package — the vendor-neutral load file used to move documents and their metadata, tags, and relationships between eDiscovery platforms (Relativity, Nuix, Everlaw, Reveal).
**Spec:** EDRM XML Interchange Format v1.2 (edrm.net / LegalXML)

> EDRM XML is an **industry interchange standard**, not a government schema — its authority is the EDRM/LegalXML working group. It travels with an external file store (the natives/images/text referenced by path), so the XML + the file payload must stay together. Element names below follow the EDRM XML v1.2 structure; confirm against the published schema and the **target platform's import mapping** before delivery.

---

## When this applies

- Moving a processed collection **between review platforms or vendors** without re-processing — EDRM XML preserves field metadata, families, tags, and custodian assignments.
- An alternative to flat **Concordance DAT/OPT** load files when relationships (parent/child, duplicates) and typed fields must survive the hand-off.

---

## Structure

```
<Root DataInterchangeType="Update|Append">
  <Batch>
    <Documents>
      <Document DocType="Message|File|..." MimeType="..." DocID="DOC000001">
        <Tags>
          <Tag TagName="#Custodian" TagDataType="Text" TagValue="Doe, Jane"/>
          <Tag TagName="#DateSent"  TagDataType="DateTime" TagValue="2025-01-15T09:30:00"/>
          <Tag TagName="#BegBates"  TagDataType="Text" TagValue="ABC000001"/>
          ...
        </Tags>
        <Files>
          <File FileType="Native">
            <ExternalFile FilePath="\NATIVE\001\" FileName="DOC000001.msg" FileSize="..." Hash="<MD5/SHA1>"/>
          </File>
          <File FileType="Text"><ExternalFile FilePath="\TEXT\001\" FileName="DOC000001.txt"/></File>
          <File FileType="Image"><ExternalFile FilePath="\IMAGES\001\" FileName="ABC000001.tif"/></File>
        </Files>
        <Locations/>
      </Document>
    </Documents>
    <Relationships>
      <Relationship Type="Attachment" ParentDocID="DOC000001" ChildDocID="DOC000002"/>
      <Relationship Type="Duplicate"  .../>
    </Relationships>
  </Batch>
</Root>
```

---

## Key elements

| Element | Carries |
|---|---|
| `Root@DataInterchangeType` | **Update** (full) vs **Append** (add to existing) load semantics |
| `Document@DocID` | the stable unique key used by relationships and the file store |
| `Tag` | one metadata field — `TagName` / `TagDataType` (Text, DateTime, Number, Boolean, LongText) / `TagValue` |
| `File@FileType` | **Native**, **Text** (extracted), or **Image** (TIFF/PDF) |
| `ExternalFile` | path + filename + size + **hash** of the actual file on disk |
| `Relationship@Type` | **Attachment** (family), **Duplicate**, **NearDuplicate**, **EmailThread** |

---

## Data rules

- **DocID is the join key** — every `Relationship` ParentDocID/ChildDocID must reference an existing `Document@DocID`; orphaned references fail import.
- **Family integrity:** a parent email and its attachments are linked by `Type="Attachment"`; keep families together so review coding (and privilege) propagates correctly.
- **Field datatypes must match** the target workspace field types — a `DateTime` tag delivered as free text imports as text and breaks date sorting/searching.
- **Hashes** (MD5/SHA-1) on `ExternalFile` let the importer verify file integrity and support dedup.
- Bates fields (`#BegBates`/`#EndBates`/`#BegAttach`/`#EndAttach`) are conventional tag names — align them with the production Bates plan.

---

## Worked example (one email + one attachment — skeleton)

```xml
<Root DataInterchangeType="Update">
 <Batch>
  <Documents>
   <Document DocType="Message" MimeType="application/vnd.ms-outlook" DocID="DOC000001">
    <Tags>
     <Tag TagName="#Custodian" TagDataType="Text" TagValue="Doe, Jane"/>
     <Tag TagName="#From" TagDataType="Text" TagValue="jane@acme.com"/>
     <Tag TagName="#DateSent" TagDataType="DateTime" TagValue="2025-01-15T09:30:00"/>
     <Tag TagName="#BegBates" TagDataType="Text" TagValue="ABC000001"/>
     <Tag TagName="#EndBates" TagDataType="Text" TagValue="ABC000001"/>
    </Tags>
    <Files>
     <File FileType="Native"><ExternalFile FilePath="\NATIVE\001\" FileName="DOC000001.msg" Hash="9e107d9d..."/></File>
     <File FileType="Text"><ExternalFile FilePath="\TEXT\001\" FileName="DOC000001.txt"/></File>
    </Files>
   </Document>
   <Document DocType="File" MimeType="application/pdf" DocID="DOC000002">
    <Tags><Tag TagName="#BegBates" TagDataType="Text" TagValue="ABC000002"/></Tags>
    <Files><File FileType="Native"><ExternalFile FilePath="\NATIVE\001\" FileName="DOC000002.pdf"/></File></Files>
   </Document>
  </Documents>
  <Relationships>
   <Relationship Type="Attachment" ParentDocID="DOC000001" ChildDocID="DOC000002"/>
  </Relationships>
 </Batch>
</Root>
```

---

## Validation checklist

- [ ] `DataInterchangeType` (Update/Append) set to the intended load semantics
- [ ] Every `Document` has a unique `DocID`; all `Relationship` references resolve to existing DocIDs
- [ ] Email/attachment **families** linked via `Type="Attachment"`; families kept intact
- [ ] Each document has the expected `File` types (Native/Text/Image) and the paths/files exist in the payload
- [ ] `Tag` datatypes match the **target workspace** field types (esp. DateTime, Number)
- [ ] Bates tag names align with the production Bates plan; `#BegBates`/`#EndBates` populated
- [ ] File `Hash` values present for integrity/dedup
- [ ] Test-loaded into the target platform (or against its import map) before bulk delivery

---

*Last updated: 2026-05-31 — EDRM XML is an industry interchange format; confirm element/attribute usage against the published EDRM XML v1.2 schema and the receiving platform's (Relativity/Nuix/Everlaw/Reveal) import mapping before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Concordance/Relativity Load File (DAT + OPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `97de9710-7f45-4641-8ce6-59ebc29ab7ec`

Convert a processed document set into Concordance DAT (delimited metadata) + Opticon OPT (image cross-reference) load files — default delimiters (¶/þ/®), Bates and family fields, DocBreak page boundaries, native/text paths, date-format rules, and a worked example for review-platform import

**Full skill instructions — Build Concordance/Relativity Load File (DAT + OPT):**

# Build Concordance/Relativity Load File (DAT + OPT)

## Skill: Convert a processed document set into Concordance DAT + Opticon OPT load files

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes a processed ESI document set and assembles the **Concordance DAT** (delimited metadata) and **Opticon OPT** (image cross-reference) load files — the de-facto standard pair for importing documents, metadata, and images into Concordance, Relativity, and most review platforms.
**Spec:** Concordance DAT (Concordance default delimiters) + Opticon OPT image load file (industry standard)

> DAT/OPT is an **industry convention**, not a published government schema. The single most common failure is **delimiter handling** — Concordance's defaults are unusual ASCII/extended-ASCII characters (20, 254, 174) chosen so they rarely collide with document text. Always confirm the **receiving party's load-file specification** (field list, order, delimiters, date format, path style) before delivery; many ESI protocols dictate it exactly.

---

## The two files

| File | Purpose |
|---|---|
| **.DAT** | One row per document: all metadata/coding fields, delimited |
| **.OPT** (Opticon) | Image cross-reference: maps each page image to its document and marks document boundaries |
| (+ native / text manifests) | Paths to native files and extracted text, referenced by DAT fields |

---

## Concordance default delimiters

| Role | Character | ASCII |
|---|---|---|
| Field separator | `¶` | 20 (0x14) |
| Text qualifier (quote) | `þ` | 254 (0xFE) |
| In-field newline (replaces a hard line break inside a value) | `®` | 174 (0xAE) |
| Multi-value separator | `;` | 59 (0x3B) |

The **first row of the DAT is the header** (field names, same delimiters). Every value is wrapped in the text qualifier; multi-value fields (e.g. multiple recipients) separate entries with the multi-value separator (`;`), and any line break inside a value is replaced with the newline character (`®`).

---

## Typical DAT fields

```
BEGBATES, ENDBATES, BEGATTACH, ENDATTACH        (Bates + family boundaries)
CUSTODIAN, DUPCUSTODIAN
DOCTYPE, FILEEXT, FILENAME, FILESIZE
FROM, TO, CC, BCC, SUBJECT                        (email)
DATESENT, TIMESENT, DATERCVD, DATECREATED, DATEMOD
MD5HASH (or SHA1HASH)
NATIVEPATH, TEXTPATH, PAGECOUNT
CONFIDENTIALITY                                   (designation, if produced)
```

`BEGATTACH`/`ENDATTACH` define the **family range** (parent Bates → last child Bates).

---

## Opticon (OPT) format

Comma-delimited, one row **per page image**:

```
ImageKey, VolumeLabel, FullPath\Image.tif, DocBreak(Y/blank), , , PageCount
```

- `ImageKey` is usually the page's Bates number; the first page of a document has `DocBreak = Y`, continuation pages leave it blank.
- `PageCount` appears on the document's first page.

```
ABC000001,VOL001,\IMAGES\001\ABC000001.tif,Y,,,1
ABC000002,VOL001,\IMAGES\001\ABC000002.tif,Y,,,3
ABC000003,VOL001,\IMAGES\001\ABC000003.tif,,,,
ABC000004,VOL001,\IMAGES\001\ABC000004.tif,,,,
```

(A 1-page document `ABC000001` then a 3-page document `ABC000002–004`.)

---

## Data rules

- **DAT and OPT must agree on Bates:** `BEGBATES`/`ENDBATES` in the DAT must match the document's page range and `DocBreak` boundaries in the OPT.
- **Family integrity:** `BEGATTACH`=parent BEGBATES and `ENDATTACH`=last child ENDBATES for every member of a family; all members share the family range.
- **Dates** use a single agreed format (commonly `MM/DD/YYYY`); keep date and time in the agreed fields; normalize time zone per the ESI protocol.
- **Paths** are relative to the production root and must resolve to the actual native/text/image files; use the agreed path separator.
- **Field order in the data rows must match the header row exactly**; every row has the same field count.

---

## Worked example (DAT header + one row — delimiters shown as ¶ / þ)

```
þBEGBATESþ¶þENDBATESþ¶þBEGATTACHþ¶þENDATTACHþ¶þCUSTODIANþ¶þFROMþ¶þSUBJECTþ¶þDATESENTþ¶þNATIVEPATHþ¶þPAGECOUNTþ
þABC000001þ¶þABC000001þ¶þABC000001þ¶þABC000004þ¶þDoe, Janeþ¶þjane@acme.comþ¶þQ1 forecastþ¶þ01/15/2025þ¶þ\NATIVE\001\ABC000001.msgþ¶þ1þ
```

(One-page email `ABC000001` with a three-page attachment `ABC000002–ABC000004`; family range `BEGATTACH ABC000001 → ENDATTACH ABC000004`. These are the same four pages as the OPT sample above.)

---

## Validation checklist

- [ ] **Receiving party's load-file spec confirmed** (field list/order, delimiters, date format, path style, time zone)
- [ ] DAT header row present; every data row has the **same field count** and order as the header
- [ ] Concordance delimiters consistent (field ¶ 20 / quote þ 254 / newline ® 174 / multi-value ; 59) or the agreed alternates
- [ ] `BEGBATES`/`ENDBATES` match the OPT page ranges and `DocBreak=Y` boundaries
- [ ] **Family** fields `BEGATTACH`/`ENDATTACH` set for every family member
- [ ] `NATIVEPATH`/`TEXTPATH`/image paths resolve to real files; hashes present
- [ ] Dates in the single agreed format; confidentiality designations populated if produced
- [ ] Test-loaded into the target platform before bulk delivery

---

*Last updated: 2026-09-27 — DAT/OPT is an industry convention; confirm the exact field set, delimiters, date/time format, path style, and the OPT layout against the receiving party's load-file specification / ESI protocol before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build an RFP Response & Production Log (FRCP 34)

**Type:** Skill  
**Region:** us  
**Skill ID:** `96c84c5e-e44a-430a-86f4-30c0ffb75f8a`

Convert served document requests, responses/objections and production volumes into a request-by-request FRCP 34 response and production log — positions, objections, produced Bates ranges with recomputed counts, coverage flags and completion status, with a worked example

**Full skill instructions — Build an RFP Response & Production Log (FRCP 34):**

# Build an RFP Response & Production Log (FRCP 34)

## Skill: Convert document requests and production data into a request-by-request response and production log

**Region:** United States
**Category:** Legal — E-Discovery (Production tracking)
**Does:** Takes a set of served document requests (RFPs), the responses/objections taken to each, and the production-volume data (Bates ranges, dates, confidentiality), and produces a structured **RFP response & production log** — every request mapped to its response position, objections, produced Bates ranges and completion status — so counsel can certify what has been produced against what was asked.
**Standard:** FRCP 34(b)(2) (responses & objections, specificity) · FRCP 26(g) certification support

> The AI does **not** decide responsiveness or choose objections — positions must come from the served responses or counsel's instructions. It organises the mapping, checks Bates ranges against the production record, and flags gaps (requests with agreed production but no Bates range). If a response position or range is missing, ask; never infer that a request is complete.

---

## When this applies

- After responses/objections to an RFP set are served and rolling productions begin — maintained per production volume until the set is certified complete.
- Preparing a meet-and-confer on alleged deficiencies, a motion-to-compel response, or the final completeness certification.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, requesting/responding party, RFP set number, service and response dates |
| Per request | RFP number, request text (or summary), response position, objections raised, scope limits agreed |
| Productions | volume id, production date, Bates range(s), confidentiality designation, requests each volume answers |
| Status | per request: complete / rolling / withheld / no responsive documents |

If a request's position or an agreed narrowing is not stated, **ask** — do not default to "will produce".

---

## Conversion procedure

1. **Read the source** — the RFP set, the served responses & objections, and the production log (PDF text, CSV, or pasted).
2. **Extract per-request rows** — RFP number, a faithful one-line summary of the request, the response position, and each objection exactly as taken.
3. **Map productions** — attach to each request every production volume and Bates range produced in answer to it (a volume may answer many requests; a request may span volumes).
4. **Normalize** — Bates ranges as `PREFIX-######## – PREFIX-########` with fixed-width padding preserved; dates ISO `YYYY-MM-DD`; positions and statuses from the code tables.
5. **Compute** — per-request produced-document counts from the Bates ranges (end − start + 1 per range, summed, when each document carries one Bates number; see the calculation rules for page-numbered images); flag any request whose position is `produce` or `produce-as-limited` but has no Bates range; flag Bates ranges cited to a request but absent from the production record.
6. **Emit the log** using the worked example as the template.
7. **Validate** against the checklist below.

---

## Source → log field map

| From the source | → Log field |
|---|---|
| Matter, RFP set, responding party, service / response dates | `matter{}` |
| RFP number | `requests[].rfp` |
| Request text | `requests[].summary` |
| Response position | `requests[].position` |
| Objections | `requests[].objections[]` |
| Agreed narrowing | `requests[].scopeAgreed` |
| Volume / date / Bates | `productions[]`, `requests[].produced[]` |
| Confidentiality | `productions[].confidentiality` |
| Completion status | `requests[].status` |
| Computed counts (from the ranges) | `requests[].produced[].docs`, `requests[].producedDocs` |
| Computed totals and gap flags | `totals{}`, `flags[]` |

---

## Code tables

### Response positions (FRCP 34(b)(2))

| Code | Meaning |
|---|---|
| `produce` | Will produce responsive documents as requested |
| `produce-as-limited` | Will produce subject to stated objections / agreed narrowing |
| `withhold-objection` | Withholding based on objection (must state so per 34(b)(2)(C)) |
| `none-exist` | No responsive documents located after reasonable search |

### Request status

| Code | Meaning |
|---|---|
| `complete` | Production for this request certified complete |
| `rolling` | Production ongoing; further volumes expected |
| `withheld` | Documents withheld under objection or privilege |
| `no-docs` | No responsive documents |

---

## Calculation rules

- **Docs per Bates range** = last number − first number + 1 (same prefix and padding), valid when each document carries one Bates number; if images are numbered per page, that figure is pages, so take the document count from the production record and flag the difference; **per-request produced count** = Σ over its ranges.
- **Coverage flag**: `position` ∈ {`produce`, `produce-as-limited`} and `produced` empty ⇒ flag `no-production-yet` (blocking for a `complete` status).
- **Cross-check**: every Bates range cited under a request must fall inside a volume in `productions[]`; every volume must be cited by ≥1 request or flagged `unmapped-volume`.
- Recompute every count from the ranges; never copy a printed total.

---

## Worked example (end-to-end)

### Input — served responses + production log

```
Matter "Project Atlas" — Plaintiff's RFP Set 1 to Atlas Corp (served 2026-04-01, responded 2026-05-01)
  RFP 1: All documents re pricing communications with competitors, 2024–2025.
         Position: produce as limited (overbreadth objection; agreed: 3 custodians, 2024-01-01..2025-12-31)
  RFP 2: All board minutes referencing Project Atlas. Position: produce.
  RFP 3: All personnel files of the sales team. Position: withhold on objection (proportionality, privacy).
Productions: VOL001 2026-06-01 ATLAS-00000001–ATLAS-00004500 (Confidential; RFPs 1, 2)
             VOL002 2026-07-01 ATLAS-00004501–ATLAS-00006200 (Confidential; RFP 1)
  Within VOL001: RFP 2 (board minutes) = ATLAS-00000001–ATLAS-00000180; RFP 1 = ATLAS-00000181–ATLAS-00004500.
  RFP 1: rolling; RFP 2: complete.
```

### Output — RFP response & production log (JSON)

```json
{
  "matter": { "name": "Project Atlas", "set": "Plaintiff's RFP Set 1", "respondingParty": "Atlas Corp",
              "served": "2026-04-01", "responded": "2026-05-01" },
  "requests": [
    { "rfp": 1, "summary": "Pricing communications with competitors, 2024–2025",
      "position": "produce-as-limited",
      "objections": ["overbreadth"],
      "scopeAgreed": "3 custodians, 2024-01-01..2025-12-31",
      "produced": [
        { "volume": "VOL001", "bates": "ATLAS-00000181 – ATLAS-00004500", "docs": 4320 },
        { "volume": "VOL002", "bates": "ATLAS-00004501 – ATLAS-00006200", "docs": 1700 }
      ],
      "producedDocs": 6020, "status": "rolling" },
    { "rfp": 2, "summary": "Board minutes referencing Project Atlas",
      "position": "produce", "objections": [],
      "produced": [
        { "volume": "VOL001", "bates": "ATLAS-00000001 – ATLAS-00000180", "docs": 180 }
      ],
      "producedDocs": 180, "status": "complete" },
    { "rfp": 3, "summary": "Personnel files of the sales team",
      "position": "withhold-objection", "objections": ["proportionality", "privacy"],
      "produced": [], "producedDocs": 0, "status": "withheld" }
  ],
  "productions": [
    { "volume": "VOL001", "date": "2026-06-01", "bates": "ATLAS-00000001 – ATLAS-00004500",
      "confidentiality": "Confidential", "answers": [1, 2] },
    { "volume": "VOL002", "date": "2026-07-01", "bates": "ATLAS-00004501 – ATLAS-00006200",
      "confidentiality": "Confidential", "answers": [1] }
  ],
  "flags": [],
  "totals": { "requests": 3, "producedDocs": 6200, "openRolling": 1, "withheld": 1 }
}
```

Checks shown: VOL001 range count 4,500 − 1 + 1 = 4,500 split as 180 (RFP 2) + 4,320 (RFP 1); VOL002 6,200 − 4,501 + 1 = 1,700; total produced 180 + 4,320 + 1,700 = 6,200 matches the volume totals; RFP 3 withheld with the 34(b)(2)(C) statement preserved; no unmapped volumes, so `flags` is empty.

---

## Validation checklist

- [ ] Every RFP in the set appears exactly once with a faithful summary
- [ ] Response positions and objections copied from the served responses — never inferred
- [ ] Bates ranges normalised with padding preserved; dates ISO-normalised
- [ ] Per-range and per-request document counts recomputed from the range arithmetic (or taken from the production record and flagged where images are numbered per page)
- [ ] Every produce-position request has ranges or a `no-production-yet` flag; no `complete` status with a gap
- [ ] Every cited range falls inside a logged volume; unmapped volumes flagged
- [ ] Withheld requests carry the FRCP 34(b)(2)(C) withholding statement
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-09-27 — response conventions and range-splitting practice vary by matter; confirm agreed narrowings and rolling-production commitments with counsel, and reconcile this log against the production QC report and transmittal letters before certifying completeness.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal E-Discovery — Production & Delivery filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
