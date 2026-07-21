# Agent: Universal Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for Universal: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 12 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Healthcare Data Exchange  
**Skill steps:** 12  
**Agent ID:** `e40675c1-fd1e-5c93-83b1-a303cd23b26b`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Board Briefing Pack Pre-Read; Build a Contextual Document Review (Audience & Purpose Fit); Build Corpus Document Digests (Batch Map Summaries); Build a Corpus Inventory & Map-Reduce Summarization Plan; Answer Questions Across a Document Corpus (Grounded Q&A Brief); Build a Corpus Rollup Synthesis (Hierarchical Reduce); Build a Document Delta Summary (Two Versions); Build a Structured Document Summary (Layered, Cited); Build an Executive Summary (BLUF One-Pager); Build a Decisions & Actions Register from Meeting Minutes; Build a Plain-Language Rewrite Plan; Build a Regulatory-Change Impact Brief.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Board Briefing Pack Pre-Read

**Type:** Skill  
**Region:** universal  
**Skill ID:** `084a5ecc-402d-44e8-b8a9-852aad5707c0`

Convert an agenda and its source documents into a board pre-read — one agenda-keyed brief per item marked decision vs information, each with a BLUF summary, the ask, and source anchors


[View skill details →](/ai-artifacts/industry-solutions/skills/build-board-briefing-pack.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Contextual Document Review (Audience & Purpose Fit)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `d060c69b-4601-4e89-a0db-c85566c0f60d`

Convert a draft plus a review context — the intended reader, purpose, and a legal/compliance/financial/plain-language lens with its rule set — into a structured review report with severity-ranked findings and a send/hold verdict


[View skill details →](/ai-artifacts/industry-solutions/skills/build-contextual-document-review.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Corpus Document Digests (Batch Map Summaries)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `ad30903b-8f9c-4c1e-a200-dcd3156eef58`

Convert one batch of corpus documents into fixed-schema per-document digest records (JSONL) — gist, taxonomy topics, anchored key facts and a parties/dates/amounts register — with batch counts that reconcile to the manifest


[View skill details →](/ai-artifacts/industry-solutions/skills/build-corpus-document-digests.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Corpus Inventory & Map-Reduce Summarization Plan

**Type:** Skill  
**Region:** universal  
**Skill ID:** `17a8ca8d-e0ce-4c75-b97f-007d5954f2a5`

Convert a raw document-corpus listing — up to millions of files — into a map-reduce processing plan: dedupe and tier rules, batch/shard layout, digest contract, coverage ledger and recomputed workload model


[View skill details →](/ai-artifacts/industry-solutions/skills/build-corpus-inventory-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Answer Questions Across a Document Corpus (Grounded Q&A Brief)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `507d211c-73b6-48b2-afc0-3fd8a7c8b2c6`

Convert a question plus retrieved corpus evidence into a grounded answer brief — direct answer, docId-and-anchor evidence table, coverage statement, conflicts and a confidence rating — answered from the corpus only


[View skill details →](/ai-artifacts/industry-solutions/skills/build-corpus-qa-brief.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Corpus Rollup Synthesis (Hierarchical Reduce)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `7da59f11-cd77-4294-914d-0ab319290c8b`

Convert per-document digest shards into a corpus-level synthesis — themes with doc counts and exemplar citations, entity and obligation tables, timeline, contradictions register — with coverage reconciled to the plan ledger


[View skill details →](/ai-artifacts/industry-solutions/skills/build-corpus-rollup-synthesis.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Document Delta Summary (Two Versions)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `4b4036ea-65a6-4d6f-af4c-f03424b42ce0`

Convert two versions of a document into a change log grouped by significance — substantive, clarifying, editorial — each change with both texts, anchors, and who it favours where stated


[View skill details →](/ai-artifacts/industry-solutions/skills/build-document-delta-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build a Structured Document Summary (Layered, Cited)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `7b012f38-0381-48d7-bbd4-ffb57f4b1636`

Convert any business document into a layered, citation-anchored summary — one-line gist, abstract, key points with source refs, a facts register (parties, dates, amounts, obligations) and open questions


[View skill details →](/ai-artifacts/industry-solutions/skills/build-document-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build an Executive Summary (BLUF One-Pager)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `92ce2078-f274-4331-a872-998299cb0db7`

Convert a long report and its decision context into a one-page BLUF executive summary — bottom line, 3–5 findings with so-whats, recommendations with owners, dated decision asks, and risks — every figure recomputed


[View skill details →](/ai-artifacts/industry-solutions/skills/build-executive-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build a Decisions & Actions Register from Meeting Minutes

**Type:** Skill  
**Region:** universal  
**Skill ID:** `8689c67d-3022-42a7-9cd7-b61ae51fd446`

Convert meeting minutes, notes or a transcript into a decisions-and-actions register — every decision with its mover and dissents, every action with owner, deadline and status, all anchored to the source


[View skill details →](/ai-artifacts/industry-solutions/skills/build-minutes-decisions-actions-register.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Build a Plain-Language Rewrite Plan

**Type:** Skill  
**Region:** universal  
**Skill ID:** `2147ae28-135b-42bb-8156-46bb15582bfb`

Convert a document and its reader profile into a plain-language rewrite plan — jargon register with replacements, sentence and structure findings, readability metrics recomputed, and rewritten passages


[View skill details →](/ai-artifacts/industry-solutions/skills/build-plain-language-rewrite-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Build a Regulatory-Change Impact Brief

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c46d6376-034d-40f1-bbe3-f573b211fcda`

Convert a new rule, act or amendment (Federal Register, EUR-Lex, UK SI, or any gazette text) into an impact brief — applicability test, obligations table with effective and compliance dates, and an affected-policy map


[View skill details →](/ai-artifacts/industry-solutions/skills/build-regulatory-change-impact-brief.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Healthcare Data Exchange filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
