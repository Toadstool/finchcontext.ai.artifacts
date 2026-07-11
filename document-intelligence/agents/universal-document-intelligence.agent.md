# Agent: Universal Document Intelligence & Briefings Agent

Complex, multi-step Document Intelligence & Briefings process for Universal: the document-to-reader workflow — a layered, citation-anchored summary of the source document, the version delta against the prior draft, a one-page BLUF executive summary or agenda-keyed board pre-read for the named decision-maker, a contextual review of the draft against its intended audience, purpose and rule set, plain-language rewrites, the decisions-and-actions register the meeting produces, and the regulatory-change impact brief that starts the next cycle. Orchestrates 8 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Document Intelligence & Briefings  
**Skill steps:** 8  
**Agent ID:** `71c82956-1ad4-54eb-9990-249e1c693006`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Document Intelligence & Briefings cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Structured Document Summary (Layered, Cited); Build a Document Delta Summary (Two Versions); Build an Executive Summary (BLUF One-Pager); Build a Board Briefing Pack Pre-Read; Build a Contextual Document Review (Audience & Purpose Fit); Build a Plain-Language Rewrite Plan; Build a Decisions & Actions Register from Meeting Minutes; Build a Regulatory-Change Impact Brief.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Structured Document Summary (Layered, Cited)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `7b012f38-0381-48d7-bbd4-ffb57f4b1636`

Convert any business document into a layered, citation-anchored summary — one-line gist, abstract, key points with source refs, a facts register (parties, dates, amounts, obligations) and open questions


[View skill details →](/ai-artifacts/document-intelligence/skills/build-document-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Document Delta Summary (Two Versions)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `4b4036ea-65a6-4d6f-af4c-f03424b42ce0`

Convert two versions of a document into a change log grouped by significance — substantive, clarifying, editorial — each change with both texts, anchors, and who it favours where stated


[View skill details →](/ai-artifacts/document-intelligence/skills/build-document-delta-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build an Executive Summary (BLUF One-Pager)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `92ce2078-f274-4331-a872-998299cb0db7`

Convert a long report and its decision context into a one-page BLUF executive summary — bottom line, 3–5 findings with so-whats, recommendations with owners, dated decision asks, and risks — every figure recomputed


[View skill details →](/ai-artifacts/document-intelligence/skills/build-executive-summary.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Board Briefing Pack Pre-Read

**Type:** Skill  
**Region:** universal  
**Skill ID:** `084a5ecc-402d-44e8-b8a9-852aad5707c0`

Convert an agenda and its source documents into a board pre-read — one agenda-keyed brief per item marked decision vs information, each with a BLUF summary, the ask, and source anchors


[View skill details →](/ai-artifacts/document-intelligence/skills/build-board-briefing-pack.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Contextual Document Review (Audience & Purpose Fit)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `d060c69b-4601-4e89-a0db-c85566c0f60d`

Convert a draft plus a review context — the intended reader, purpose, and a legal/compliance/financial/plain-language lens with its rule set — into a structured review report with severity-ranked findings and a send/hold verdict


[View skill details →](/ai-artifacts/document-intelligence/skills/build-contextual-document-review.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Plain-Language Rewrite Plan

**Type:** Skill  
**Region:** universal  
**Skill ID:** `2147ae28-135b-42bb-8156-46bb15582bfb`

Convert a document and its reader profile into a plain-language rewrite plan — jargon register with replacements, sentence and structure findings, readability metrics recomputed, and rewritten passages


[View skill details →](/ai-artifacts/document-intelligence/skills/build-plain-language-rewrite-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a Decisions & Actions Register from Meeting Minutes

**Type:** Skill  
**Region:** universal  
**Skill ID:** `8689c67d-3022-42a7-9cd7-b61ae51fd446`

Convert meeting minutes, notes or a transcript into a decisions-and-actions register — every decision with its mover and dissents, every action with owner, deadline and status, all anchored to the source


[View skill details →](/ai-artifacts/document-intelligence/skills/build-minutes-decisions-actions-register.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build a Regulatory-Change Impact Brief

**Type:** Skill  
**Region:** universal  
**Skill ID:** `c46d6376-034d-40f1-bbe3-f573b211fcda`

Convert a new rule, act or amendment (Federal Register, EUR-Lex, UK SI, or any gazette text) into an impact brief — applicability test, obligations table with effective and compliance dates, and an affected-policy map


[View skill details →](/ai-artifacts/document-intelligence/skills/build-regulatory-change-impact-brief.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Document Intelligence & Briefings filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
