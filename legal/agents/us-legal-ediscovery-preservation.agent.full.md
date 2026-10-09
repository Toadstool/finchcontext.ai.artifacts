# Agent: United States Legal E-Discovery — Preservation & Collection Agent

Complex, multi-step Legal E-Discovery — Preservation & Collection process for United States: the duty-to-preserve phase — issue and track the litigation hold, map custodian ESI sources, set the FRCP 26(f) protocol, run early data assessment and close collection with a hash-verified chain-of-custody manifest. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal E-Discovery — Preservation & Collection  
**Skill steps:** 7  
**Agent ID:** `9b31badf-4354-5195-9e6f-8d9649c1e3b1`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal E-Discovery — Preservation & Collection cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate Litigation Hold Notice; Build Legal Hold Notice Schema; Build Legal Hold Compliance Report; Build Custodian ESI Source Map; Build FRCP 26(f) ESI Protocol; Build an Early Data Assessment (EDA) Report; Build ESI Collection Manifest & Chain-of-Custody Log.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate Litigation Hold Notice

**Type:** Skill  
**Region:** us  
**Skill ID:** `69bfbbe5-7b30-4849-bd3d-1f21401a89a8`

Convert matter trigger facts and a custodian roster into a court-defensible litigation hold notice — scope (data types, date range, topics), affirmative preservation duties, modern/BYOD sources, central IT/system holds, acknowledgment tracking and reminders, meeting the FRCP 37(e) spoliation-avoidance standard

**Full skill instructions — Generate Litigation Hold Notice:**

# Generate Litigation Hold Notice

## Skill: Convert matter facts into a court-defensible litigation hold notice

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the trigger facts of a dispute and a custodian roster and generates a structured **litigation hold (legal hold) notice** — the preservation directive that suspends routine deletion and instructs custodians to preserve relevant ESI, scoped to meet the FRCP 37(e) spoliation-avoidance standard.
**Authority:** FRCP 37(e) · *Zubulake v. UBS Warburg* (SDNY 2004) · The Sedona Principles, 3rd ed. (2017)

> The duty to preserve attaches when litigation is **reasonably anticipated** — often *before* a complaint is filed. The hold notice is the primary defensible record that the duty was met; **FRCP 37(e)** lets a court order curative measures on a finding of prejudice for ESI lost through failure to take reasonable preservation steps and, only on a finding of intent to deprive, impose an adverse-inference instruction, dismissal or default judgment. This produces the **notice and tracking structure**; legal counsel owns scope and timing decisions.

---

## When this applies

- A complaint, demand letter, government inquiry, or any credible indication of a dispute makes litigation **reasonably anticipated** → the preservation duty triggers and a hold should issue promptly.
- Holds are **living**: new custodians get added, the matter scope evolves, and the hold is **released** only when the matter and any appeal/limitations period closes.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/number, trigger event + date, anticipated claims, preservation duty date |
| Legal basis | brief statement of the dispute and why preservation is required (privileged-but-discoverable framing) |
| Custodians | name, role, department, email, manager; relationship to the issues |
| Scope | in-scope **data types** (email, files, chat/Teams/Slack, texts, voicemail, databases, physical docs), **date range**, key topics/terms |
| Sources | systems and devices per custodian (laptop, mailbox, shared drives, phone, cloud apps) |
| IT actions | auto-deletion/retention suspensions, journaling, mailbox holds to apply |
| Process | acknowledgment requirement, reminder cadence, escalation contact |

---

## Notice structure

```
1. Subject + CONFIDENTIAL / ATTORNEY WORK PRODUCT header
2. Purpose — a legal matter requires you to preserve information
3. Trigger & scope — what the matter is about; date range; topics
4. What to preserve — in-scope data types and example sources (non-exhaustive)
5. Affirmative duties — DO NOT delete, alter, overwrite, or move in-scope ESI;
   suspend auto-delete / do-not-disturb retention; preserve devices
6. Specific instructions — mailboxes, drives, chat, texts, removable media, cloud
7. Questions / contact — named in-house or outside counsel contact
8. Acknowledgment — required confirmation, with a deadline
9. Consequences — preservation is mandatory; failure can harm the company and the individual
```

---

## Drafting rules

- **Scope to the matter, not the world:** identify in-scope data types, a defined **date range**, and the topics/issues — over-broad holds are unenforceable in practice and under-broad holds risk spoliation. Iterate scope with counsel.
- **Plain, directive language:** custodians are non-lawyers; the affirmative "do not delete / suspend auto-deletion / preserve your device" instructions must be unambiguous.
- **Pair the notice with IT/system holds:** custodian self-preservation alone is not "reasonable steps" for systems with auto-deletion — record the **journaling/retention-suspension/in-place hold** actions applied centrally (Microsoft Purview, Google Vault, archive).
- **Track acknowledgments** and send **periodic reminders**; document new-custodian additions and the eventual **release** notice. The audit trail is the defense to a future spoliation motion.
- Mark the notice **privileged / work product**, but write it expecting it may be discoverable on a preservation challenge.

---

## Worked example (outline)

```
Matter:        Acme Corp v. Beta LLC — breach of supply contract (Matter 2025-014)
Trigger:       Demand letter received 2025-03-01 → duty to preserve as of 2025-03-01
Date range:    2023-01-01 → present
Topics:        Beta supply agreement, pricing disputes, delivery delays, related emails/chats
Custodians:    J. Doe (VP Procurement), R. Roe (Contracts Mgr), team distribution list
Data types:    Outlook mail + calendar, OneDrive/SharePoint, Teams chat, mobile texts, contract DB
IT actions:    Purview eDiscovery hold on the 3 mailboxes + Teams; suspend 90-day auto-delete
Acknowledge:   Reply-to-confirm within 5 business days; reminders at 30/60 days
```

This becomes a complete hold notice (sections 1–9) plus an acknowledgment-tracking row per custodian.

---

## Validation checklist

- [ ] Trigger event and **preservation-duty date** identified; hold issued promptly thereafter
- [ ] In-scope **data types**, **date range**, and topics defined with counsel (not over/under-broad)
- [ ] All known custodians listed with role and contact; method to add custodians later
- [ ] Affirmative "do not delete / suspend auto-deletion / preserve device" instructions in plain language
- [ ] Modern sources covered (email, files, **chat/Teams/Slack, mobile texts**, cloud apps, databases)
- [ ] Central **IT/system holds** (Purview/Vault/archive) recorded — not custodian self-preservation alone
- [ ] **Acknowledgment** required with a deadline; reminder cadence and escalation set
- [ ] Marked privileged/work product; release process defined for matter close

---

*Last updated: 2026-09-27 — this generates a hold notice and tracking structure; scope, timing, and release are legal judgments. Confirm against current FRCP 37(e), controlling case law in your jurisdiction, and the Sedona Principles before issuing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Legal Hold Notice Schema

**Type:** Skill  
**Region:** us  
**Skill ID:** `3e52d1d1-639f-4af7-8515-4083020d4203`

Convert a custodian list and matter data into a structured litigation-hold record (Microsoft Purview eDiscovery hold JSON or EDRM custodian XML) with delivery-confirmation and acknowledgment audit trail for ingestion by hold-management platforms; the platform-interchange variant of the court-defensible prose notice (see generate-legal-hold-notice). Medium confidence.

**Full skill instructions — Build Legal Hold Notice Schema:**

# Build Legal Hold Notice Schema (Purview / EDRM)

## Skill: Convert custodian and matter data into a platform-ingestible legal-hold record

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes a custodian list and matter data and assembles a **structured litigation-hold notice** — a Microsoft Purview eDiscovery hold JSON or an EDRM custodian-record XML, with delivery-confirmation and custodian-acknowledgment fields — for ingestion by **hold-management platforms** (Purview / Exterro / EDRM-conformant tools).
**Spec:** Microsoft Purview eDiscovery (hold/case API) · Exterro · EDRM (Electronic Discovery Reference Model)

> This is the **platform-interchange / schema variant** of a litigation hold. It produces the machine-readable record a hold-management system ingests to issue, track, and audit a hold — **not** the human-facing prose notice. For the court-defensible written preservation directive itself, see the sibling skill **`generate-legal-hold-notice`** (the prose notice); this one targets **Purview / Exterro / EDRM ingestion** and the surrounding delivery/acknowledgment audit trail. **Medium confidence.** Element/field names below follow the form of the platform record, not a single canonical schema — vendor APIs differ. Counsel owns scope and timing; the platform owns issuance, reminders, and the audit log.

---
## When this applies
- A litigation hold must be **issued and tracked through a platform** (Microsoft Purview eDiscovery, Exterro, or another EDRM-conformant hold tool) rather than only as an email/PDF notice.
- Custodian acknowledgments, reminders, escalations, and release events need to be **logged in a defensible audit trail** the platform can produce on demand.
- Custodian and matter data must be exchanged between systems (HR roster, matter-management system, hold platform) in a structured format.

---
## Structure (custodians + matter → hold record)
```
Hold / Case record
  matter_id / case_name / matter_number
  hold_id, hold_status (active / released)
  issued_date, preservation_scope (date range, sources, keywords)
  legal_basis_reference (link to prose notice / FRCP 37(e) trigger)
Custodian record (repeating)
  custodian_id, display_name, email, department, manager
  in_scope_sources (mailbox, OneDrive/SharePoint, Teams, file share, devices)
  notice_sent_datetime, delivery_confirmed (Y/N)
  acknowledgment_status (pending / acknowledged / declined)
  acknowledgment_datetime, reminder_count, escalation_flag
Audit-trail event (repeating)
  event_type (issued / delivered / reminded / acknowledged / released)
  event_datetime, actor, notes
Release record (when matter closes)
  release_date, release_authorized_by
```

---
## Data rules
- The structured record **complements** the prose notice — store a `legal_basis_reference` linking to the human-readable hold (from `generate-legal-hold-notice`) so scope wording and the machine record stay aligned.
- **Delivery confirmation** and **acknowledgment** are distinct: a sent notice is not an acknowledged one. Track `delivery_confirmed` and `acknowledgment_status` separately so non-acknowledgments trigger reminders/escalation.
- **Preservation scope** (date range, custodial data sources, search terms) must match the matter's scope; in Purview this maps to the hold query/locations, in EDRM to the custodian/source elements.
- Every status change is an **immutable audit-trail event** with timestamp and actor — this is the defensibility record under FRCP 37(e).
- **Release** only on documented authorization after the matter and any appeal/limitations period close; never silently drop a custodian — record a release event.
- Identifiers (`custodian_id`, `hold_id`, `matter_id`) must be stable and unique so cross-system reconciliation works.

---
## Worked example (outline)
```
Hold: hold_id=H-2026-0042  matter=Acme v. Doe (No. 26-cv-1234)
  status=active  issued=2026-06-04
  scope: 2023-01-01..present; sources=Exchange,OneDrive,Teams; terms="Project Falcon"
  legal_basis_reference: notice-Acme-Doe-v1.pdf (FRCP 37(e) trigger)
Custodian:
  custodian_id=C-118  name="Jane Doe"  email=jdoe@acme.com  dept=Finance
  in_scope_sources: mailbox, OneDrive, Teams
  notice_sent: 2026-06-04T14:02Z  delivery_confirmed: Y
  acknowledgment_status: pending  reminder_count: 0  escalation_flag: N
Audit events: [issued 2026-06-04, delivered 2026-06-04]
```
Emitted as a Purview hold JSON (or EDRM custodian XML) and ingested by the hold-management platform, which issues the notice, tracks acknowledgment, and maintains the audit log.

---
## Validation checklist
- [ ] Target platform/schema confirmed (Purview hold JSON / Exterro / EDRM XML) — element names match the **current** vendor API
- [ ] `matter_id`, `hold_id`, and per-custodian `custodian_id` present, stable, and unique
- [ ] Preservation **scope** (date range, sources, terms) matches the matter scope and the prose notice
- [ ] `legal_basis_reference` links to the court-defensible prose notice (`generate-legal-hold-notice`)
- [ ] **Delivery confirmation** and **acknowledgment status** tracked separately; reminders/escalation modeled
- [ ] In-scope **data sources** enumerated per custodian (mailbox, OneDrive/SharePoint, Teams, devices)
- [ ] **Audit-trail events** captured immutably with timestamp + actor for every status change
- [ ] **Release** modeled with date + authorizing party; no silent custodian drops

---
*Last updated: 2026-06-04 — this is the platform/schema interchange variant; for the court-defensible prose notice see `generate-legal-hold-notice`. Counsel owns scope and timing. Confirm the current Microsoft Purview eDiscovery hold schema/API, Exterro/EDRM record formats, and FRCP 37(e) preservation obligations against current vendor and edrm.net guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Legal Hold Compliance Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `362d21f3-199e-44d7-99ca-33b4f0c150ed`

Convert legal-hold system data into a custodian compliance and escalation report — acknowledgment aging, overdue and escalation queues, system-hold-vs-acknowledgment tracking, departed-employee at-risk flags, and a timestamped audit trail supporting an FRCP 37(e) reasonable-steps showing, with a worked example

**Full skill instructions — Build Legal Hold Compliance Report:**

# Build Legal Hold Compliance Report

## Skill: Convert hold-system data into a custodian compliance and escalation report

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes an export from a legal-hold management system (or a custodian tracking spreadsheet) and produces a **hold compliance report** — per-custodian acknowledgment status, overdue and escalation queues, and a defensible audit trail demonstrating reasonable preservation steps.
**Authority:** FRCP 37(e) (reasonable steps to preserve) · *Zubulake* duty-to-monitor · Exterro / Relativity Legal Hold / ZL Unified Archive platform schemas

> A hold is only defensible if it is **monitored and enforced** — issuing a notice and never tracking acknowledgments is the failure pattern that draws FRCP 37(e) sanctions. This report turns hold-system data into the **audit trail** counsel needs to answer a spoliation challenge and to manage follow-up. It complements `generate-legal-hold-notice` (issuing) and `build-custodian-esi-source-map` (scoping).

---

## When this applies

- Ongoing management of an active legal hold: tracking who has acknowledged, who is overdue, and who needs escalation.
- Preparing evidence of reasonable preservation steps in response to a spoliation motion or court inquiry.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/number, hold issue date, hold status (active/released) |
| Custodian | name, role, department, employment status (active/departed) |
| Notice | notice-sent date, reminder count, last-reminder date |
| Acknowledgment | acknowledgment status, acknowledgment date |
| Sources | data sources on hold per custodian, central system-hold status (Purview/Vault/archive) |
| Lifecycle | added date, release date (if released), departed-employee disposition |

---

## Report structure (per custodian + summary)

```
custodian, role, department, employment_status,
notice_sent_date, acknowledged (Y/N), acknowledgment_date,
days_since_notice, days_overdue, reminder_count, last_reminder_date,
data_source_count, system_hold_applied (Y/N),
escalation_flag, status (compliant | overdue | escalate | departed-at-risk)

Summary:
  total custodians, % acknowledged, # overdue, # in escalation,
  # departed without preserved data, oldest-overdue age
```

---

## Build rules

- **Compute acknowledgment aging:** `days_overdue = today − notice_sent_date − grace_period`. Flag any custodian past the grace period as **overdue**, and past a second threshold (or N reminders) as **escalate**.
- **Acknowledgment ≠ preservation:** track whether a **central system hold** (Purview/Vault/archive) is applied per custodian — a custodian who never acknowledged but whose mailbox is on an in-place hold is lower-risk than an acknowledged custodian with no system hold. Surface both.
- **Departed employees are a priority risk:** flag custodians who left the organization; verify their data was **preserved/collected** before offboarding deletion, and mark "departed-at-risk" if not confirmed.
- **Escalation queue:** produce a prioritized list (overdue longest, key custodians, departed-at-risk) for counsel follow-up; record each reminder and escalation for the audit trail.
- **Keep it timestamped and versioned** — the report's value in a spoliation fight is showing continuous monitoring over time, not a single snapshot.

---

## Worked example (summary + exceptions)

```
Matter 2025-014 (hold issued 2025-03-01, ACTIVE) — 12 custodians, grace 5 business days
Summary: 9/12 acknowledged (75%); 2 overdue; 1 in escalation; 1 departed-at-risk
Exceptions:
  R. Roe      overdue 9 days, 2 reminders → ESCALATE (system hold applied, so data preserved)
  T. Smith    not acknowledged, DEPARTED 2025-04-15 → DEPARTED-AT-RISK: confirm mailbox was
              collected before the 30-day offboarding purge — verify with IT immediately
  K. Patel    overdue 3 days, 1 reminder → monitor (within escalation window)
```

---

## Validation checklist

- [ ] Every in-scope custodian from the hold roster present; matter and hold status (active/released) shown
- [ ] **Acknowledgment aging** computed; overdue and **escalation** thresholds applied consistently
- [ ] **System-hold status** tracked alongside acknowledgment (preservation ≠ acknowledgment)
- [ ] **Departed employees** flagged; data-preservation/collection confirmed before offboarding deletion
- [ ] Prioritized **escalation queue** produced for counsel follow-up
- [ ] Reminders and escalations recorded; report **timestamped/versioned** for the audit trail
- [ ] Released custodians (if hold partially released) reflected with release dates
- [ ] Reconciles to the hold notice roster (`generate-legal-hold-notice`) and ESI source map

---

*Last updated: 2026-09-27 — confirm grace-period and escalation thresholds with counsel; the report supports a reasonable-steps showing under FRCP 37(e) but does not itself satisfy the preservation duty. Verify hold-system export fields against your platform (Exterro/Relativity/ZL/Purview).*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Custodian ESI Source Map

**Type:** Skill  
**Region:** us  
**Skill ID:** `5a5aeb28-4fa7-4fa6-9946-ae60ce65c2d8`

Convert custodian-interview responses into a structured ESI source inventory (custodian × data-source × data-type × volume × retention × accessibility × priority) for the FRCP 26(f) meet-and-confer, collection scoping, and preservation certification — including not-reasonably-accessible flags and a worked example

**Full skill instructions — Build Custodian ESI Source Map:**

# Build Custodian ESI Source Map

## Skill: Convert custodian interviews into a structured ESI source inventory

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes custodian-interview responses and IT input and assembles a structured **ESI source map** — a custodian × data-source × data-type inventory with volumes, locations, retention policies, and collection priority — used to scope preservation and collection and to drive the FRCP 26(f) meet-and-confer.
**Authority:** EDRM Information Governance Reference Model (IGRM) · The Sedona Principles, Principle 3 · FRCP 26(f) / 26(b)(2)(B)

> The ESI source map is the factual backbone of a defensible discovery plan: it turns "where could relevant data live?" into a tracked inventory. It feeds the **26(f) conference** (scope, accessibility, cost), the **preservation certification**, and the collection work plan. Sources flagged **not reasonably accessible** (FRCP 26(b)(2)(B)) are identified here for cost-shifting arguments.

---

## When this applies

- After a legal hold issues and before collection — to map every place in-scope ESI may reside per custodian.
- To prepare the **26(f) meet-and-confer**: what will be collected, from where, in what format, and at what cost; which sources are accessible vs not.

---

## Input data required

| Group | Fields |
|---|---|
| Custodian | name, role/title, department, employment status, hold status |
| Data source | system/app (mailbox, OneDrive, SharePoint, Teams/Slack, file share, laptop, mobile, cloud SaaS, legacy archive, paper) |
| Data type | email, documents, chat/IM, text/SMS, voicemail, structured DB records, images |
| Location | on-prem / M365 / Google / third-party SaaS / personal device (BYOD) / offsite |
| Volume | estimated size or item count (GB / # items) |
| Retention | governing retention policy + auto-deletion window |
| Accessibility | reasonably accessible vs **not reasonably accessible** (legacy/backup/proprietary) |
| Priority | collection priority (key custodian, peripheral, on-hold-only) |

---

## Output structure (CSV/JSON columns)

```
custodian_name, role, department, hold_status,
data_source, data_type, location, custody_owner,
estimated_volume, volume_unit, item_count,
retention_policy, auto_delete_window, accessibility,
collection_method, collection_priority, notes
```

One row per **custodian × data-source** combination. A single custodian typically spans many rows (mailbox, OneDrive, Teams, laptop, phone…).

---

## Build rules

- **Granularity = custodian × source.** Each distinct repository for each custodian is its own row so volume, retention, and priority can differ.
- **Capture retention + auto-deletion** per source — this is what justifies the urgency and scope of the hold and identifies spoliation risk windows.
- **Flag accessibility explicitly.** Mark backup tapes, decommissioned systems, and proprietary/legacy formats as **not reasonably accessible** to support FRCP 26(b)(2)(B) cost/burden positions at the 26(f) conference.
- **Record collection method** (in-place/Purview export, forensic image, targeted collection, API pull) — drives cost and defensibility.
- **Don't forget modern + personal sources:** Teams/Slack chat, mobile texts (incl. BYOD), ephemeral messaging, and SaaS apps are routinely overlooked and routinely sanctioned.
- Keep it **living** — update as custodians are added/removed and as IT refines volumes.

---

## Worked example (CSV — one custodian, several sources)

```csv
custodian_name,role,department,hold_status,data_source,data_type,location,estimated_volume,volume_unit,retention_policy,auto_delete_window,accessibility,collection_method,collection_priority
"Doe, Jane",VP Procurement,Procurement,Acknowledged,Exchange Online mailbox,Email,M365,8.5,GB,Default MRM,24 months,Accessible,Purview eDiscovery export,High
"Doe, Jane",VP Procurement,Procurement,Acknowledged,OneDrive,Documents,M365,42,GB,Default,None,Accessible,Purview export,High
"Doe, Jane",VP Procurement,Procurement,Acknowledged,Teams chat,Chat/IM,M365,1.2,GB,Teams retention,90 days,Accessible,Purview export,High
"Doe, Jane",VP Procurement,Procurement,Acknowledged,iPhone (BYOD),Text/SMS,Personal device,,items,N/A,N/A,Limited,Targeted mobile collection,Medium
"Doe, Jane",VP Procurement,Procurement,Acknowledged,Legacy SAP archive,DB records,On-prem legacy,,GB,7-year,N/A,Not reasonably accessible,Vendor extract (cost-shift),Low
```

The map shows the high-priority M365 sources for immediate collection, the BYOD texts needing a targeted method, and the legacy SAP archive flagged for a cost-shifting discussion.

---

## Validation checklist

- [ ] One row per **custodian × data-source**; key custodians fully decomposed across all their repositories
- [ ] **Retention policy + auto-deletion window** captured per source (spoliation-risk windows visible)
- [ ] **Accessibility** flagged; not-reasonably-accessible sources identified for FRCP 26(b)(2)(B)
- [ ] Modern and **personal/BYOD** sources included (Teams/Slack, mobile texts, SaaS, ephemeral apps)
- [ ] Estimated volumes/item counts present to support cost and proportionality at 26(f)
- [ ] Collection method and **priority** assigned per source
- [ ] Map cross-checked against the legal-hold custodian roster; kept updated as scope changes
- [ ] Ready to drive the 26(f) conference and the collection work plan

---

*Last updated: 2026-05-31 — confirm source categories, accessibility determinations, and proportionality positions against the current FRCP 26(f)/26(b)(2)(B), the EDRM IGRM, and the Sedona Principles before relying on the map for the meet-and-confer.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build FRCP 26(f) ESI Protocol

**Type:** Skill  
**Region:** us  
**Skill ID:** `f15b1d78-dbd6-440a-b64b-7cf61b394565`

Convert a case data-source inventory and agreed parameters into an FRCP Rule 26(f) ESI protocol — scope, preservation, sources/custodians (incl. not-reasonably-accessible), search methodology and validation (terms/TAR), de-duplication, form of production with metadata field list, FRE 502(d) clawback and privilege-log format, phasing, cost, and dispute resolution, with a worked example

**Full skill instructions — Build FRCP 26(f) ESI Protocol:**

# Build FRCP 26(f) ESI Protocol

## Skill: Convert a case data inventory into an FRCP Rule 26(f) ESI protocol

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes the case's data-source inventory and the parties' agreed parameters and assembles a structured **FRCP Rule 26(f) ESI protocol** — the discovery-of-electronically-stored-information agreement covering preservation, sources/custodians, search methodology, production format, privilege handling, and dispute resolution.
**Authority:** FRCP 26(f) / 26(b)(2)(B) / 34(b)(2)(E) · The Sedona Conference WG1 Principles & Commentary · (often entered as a stipulated order)

> The ESI protocol is negotiated at the **Rule 26(f) "meet-and-confer"** and frequently entered as a court order. It is the contract that governs how every later step (collection, review, production) is done — getting **production format and privilege/clawback** terms right here prevents the most common downstream disputes. This drafts a protocol from structured inputs; the **negotiated terms are the parties' and counsel's to set**.

---

## When this applies

- Preparing for or memorializing the Rule 26(f) conference; standing up the discovery plan in federal litigation (and many state analogues).
- Feeds directly off the **custodian ESI source map** and informs the **review coding protocol** and **production** specs.

---

## Input data required

| Group | Fields |
|---|---|
| Case | caption, court, claims, relevant date range |
| Sources | data sources & custodians (from the ESI source map); not-reasonably-accessible sources |
| Preservation | scope, hold status, auto-deletion suspensions, exclusions agreed |
| Search | search terms / TAR approach, validation method, iteration process |
| Format | production form (native vs image), load-file spec, **metadata fields**, de-duplication, family handling |
| Privilege | clawback (**FRE 502(d)**), privilege-log format (doc-by-doc / metadata / categorical) |
| Process | phasing, rolling-production cadence, cost allocation, dispute-resolution mechanism |

---

## Protocol sections

```
1. Scope & definitions (ESI, custodian, document family, metadata)
2. Preservation — scope, sources on hold, auto-deletion suspension, agreed exclusions
3. Identification of sources & custodians — in-scope list; not-reasonably-accessible sources (26(b)(2)(B))
4. Collection — methods; forensic vs targeted
5. Search methodology — search terms and/or TAR; validation/sampling; iteration & disclosure
6. De-duplication & threading — global vs custodial dedup; email-thread suppression rules
7. Form of production — native categories; image+text+load file; load-file format (DAT/OPT/EDRM);
   METADATA FIELD LIST; redaction handling; color/confidentiality endorsement; Bates conventions
8. Privilege — FRE 502(d) clawback (non-waiver); privilege-log format and timing; redaction of privileged content
9. Phasing & timing — rolling-production cadence; substantial-completion date
10. Cost allocation & proportionality (FRCP 26(b)(1))
11. Dispute resolution — meet-and-confer escalation; court intervention process
```

---

## Drafting rules

- **The metadata field list and production form are the heart of the protocol** — enumerate the exact load-file fields, which file types produce **natively** (spreadsheets, databases), text/OCR delivery, and redaction format. Vague format terms cause re-production fights.
- **Search methodology must be disclosed and validated** — if using search terms, specify the terms (or the process to agree them) and a sampling/validation method; if **TAR**, state the workflow and validation (ties to the TAR validation report) per evolving Sedona/case-law expectations.
- **Lock in FRE 502(d) clawback** so inadvertent production doesn't waive privilege; specify the **privilege-log format** (doc-by-doc vs metadata vs categorical) and timing to match the privilege-log skill.
- **Identify not-reasonably-accessible sources** (legacy, backup) up front under **26(b)(2)(B)** to frame cost/burden and proportionality.
- **Make it proportional** (FRCP 26(b)(1)) — scope sources, terms, and phasing to the matter's stakes.
- Write it to be entered as a **stipulated order** where the court allows.

---

## Worked example (key terms excerpt)

```
Sources: M365 (mail, OneDrive, SharePoint, Teams) for 6 custodians; legacy SAP archive = NOT
         reasonably accessible (preserved, production only on showing of need / cost-shift).
Search:  Agreed term list (Exhibit A) with validation by 10% null-set sampling; TAR permitted for
         the email population with recall-based validation disclosed to opposing counsel.
Format:  TIFF + extracted text + Concordance DAT/OPT; spreadsheets & DBs produced NATIVELY with
         slip-sheets; metadata fields per Exhibit B (Custodian, From/To/CC, DateSent, Subject,
         FileName, MD5Hash, BegBates/EndBates/BegAttach/EndAttach, Confidentiality).
Privilege: FRE 502(d) order; metadata-style privilege log served within 30 days of each volume.
Phasing: Rolling productions every 30 days; substantial completion by 2026-09-15.
```

---

## Validation checklist

- [ ] All sections present (scope, preservation, sources, collection, search, dedup, **format**, privilege, phasing, cost, disputes)
- [ ] **Metadata field list** and **form of production** (native vs image, load-file spec) enumerated precisely
- [ ] **Search methodology** (terms and/or TAR) specified with a **validation/sampling** method and disclosure
- [ ] **FRE 502(d)** clawback included; **privilege-log format** and timing specified
- [ ] **Not-reasonably-accessible** sources identified under 26(b)(2)(B); proportionality (26(b)(1)) addressed
- [ ] De-duplication and email-threading rules stated; family handling defined
- [ ] Phasing/rolling cadence and a dispute-resolution mechanism set
- [ ] Consistent with the ESI source map; drafted to be enterable as a stipulated order

---

*Last updated: 2026-05-31 — ESI-protocol terms are negotiated by counsel; confirm format, search-validation, and privilege/clawback provisions against current FRCP 26(f)/26(b)/34(b), FRE 502(d), the court's local rules, and current Sedona Conference guidance before relying on the protocol.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build an Early Data Assessment (EDA) Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `6ede66de-0135-4669-bb4b-b787eba948f7`

Convert collection statistics into an Early Data Assessment report — volume by custodian/source/date-range/file-type, de-dup/NIST/keyword cull funnel, projected review population and cost model, and a worked example

**Full skill instructions — Build an Early Data Assessment (EDA) Report:**

# Build an Early Data Assessment (EDA) Report

## Skill: Convert collection statistics into an Early Data Assessment report

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — Disputes & Investigations (Early Data Assessment)
**Does:** Takes the raw statistics from a data collection (volumes by custodian, source, date range, file type, plus de-duplication and keyword hit counts) and produces a structured **Early Data Assessment (EDA)** report — culling estimates, a projected review population, and a cost model — used to scope a matter before formal review begins.
**Standard:** EDRM (Identification → Preservation/Collection → Processing/Analysis) · Legal Data Intelligence model (Disputes & Investigations — *Initiate/Investigate*)

> **Early Data Assessment** is the systematic analysis of collected (or sampled) data at the earliest stage of a dispute or investigation to drive strategy and avoid over-collection and over-review. The AI does **not** make legal judgements about responsiveness — it organises the metrics and projects review burden/cost from the inputs given. Volumes, rates and unit costs must be supplied or confirmed by the user; the AI must not invent counts.

---

## When this applies

- The start of a litigation, regulatory request, or internal investigation, once initial collection/sampling statistics exist.
- Scoping decisions: which custodians/sources/date ranges to carry forward, what to cull, and the expected review cost.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, scope question, key date range |
| Custodians | per custodian: document/GB count, sources |
| Sources | source type (mailbox, file share, chat, mobile), volume |
| File types | type → count (email, edoc, media, system files) |
| Culling | de-dup %, NIST/system-file %, date-range %, keyword hit % |
| Cost model | review rate (docs/hr), hosting $/GB/mo, review $/doc or $/hr |

If a required count or rate is missing, **ask** — do not assume a de-dup rate or a unit cost.

---

## Conversion procedure

1. **Read the source** — collection statistics (CSV/JSON/pasted).
2. **Summarise** — totals by custodian, source, file type, and date range.
3. **Apply culling** — sequentially remove duplicates, system/NIST files, out-of-range, and (optionally) non-keyword-hit documents; show the funnel.
4. **Project review population** — documents remaining after culling.
5. **Model cost** — review hours = population ÷ docs/hr; cost = hours × rate (or population × $/doc); add hosting.
6. **Emit the report** and **validate** the funnel arithmetic.

---

## Source → EDA report field map

| From the source | → Report field |
|---|---|
| Matter name, scope, date range | `matter{}` (`name`, `scope`, `dateRange`) |
| Collected totals | `collected{}` (`totalDocs`, `totalGB`) |
| Per-custodian counts | `custodians[]` |
| Source volumes | `sources[]` |
| File-type counts | `fileTypes{}` |
| Cull rates | `cullFunnel[]` (one entry per stage: `stage`, `rate`, `docs`) |
| Remaining after cull | `reviewPopulation` |
| Rate / unit cost | `costModel{}` (`reviewHours`, `reviewCost`, `hostingMonthly`, plus the rates used) |

---

## Calculation rules

- **Cull funnel** is sequential: `afterDedup = total × (1 − dedupPct)`, then NIST and date range the same way (`× (1 − pct)`), then keyword, which keeps only the hits (`afterKeyword = afterDateRange × keywordHitPct`). Each `cullFunnel[].rate` is the fraction removed at that stage (keyword stage: `1 − keywordHitPct`).
- **Review population** = documents surviving all applied cull stages.
- **Review hours** = review population ÷ docs-per-hour; **review cost** = hours × hourly rate (or population × per-doc rate).
- **Hosting per month** = hosted GB × $/GB/month (the worked example hosts the full 180 GB collected).
- Recompute every figure from the inputs; flag any total that does not reconcile.

---

## Worked example (end-to-end)

### Input — collection statistics

```
Matter "Project Atlas" — scope: pricing communications, 2024-01-01..2025-12-31
  Custodians: A.Chen 120,000 docs; R.Patel 90,000; M.Diaz 40,000  → total 250,000
  De-dup 30% ; NIST/system 5% ; out-of-date-range 20% ; keyword hit rate 35%
  Review 50 docs/hr @ $90/hr ; hosting $8/GB/mo, 180 GB
```

### Output — EDA report (JSON)

```json
{
  "matter": { "name": "Project Atlas", "scope": "pricing communications", "dateRange": "2024-01-01..2025-12-31" },
  "collected": { "totalDocs": 250000, "totalGB": 180 },
  "custodians": [
    { "name": "A.Chen", "docs": 120000 },
    { "name": "R.Patel", "docs": 90000 },
    { "name": "M.Diaz", "docs": 40000 }
  ],
  "cullFunnel": [
    { "stage": "collected", "docs": 250000 },
    { "stage": "afterDedup", "rate": 0.30, "docs": 175000 },
    { "stage": "afterNIST", "rate": 0.05, "docs": 166250 },
    { "stage": "afterDateRange", "rate": 0.20, "docs": 133000 },
    { "stage": "afterKeyword", "rate": 0.65, "docs": 46550 }
  ],
  "reviewPopulation": 46550,
  "costModel": {
    "docsPerHour": 50, "reviewRatePerHour": 90,
    "reviewHours": 931, "reviewCost": 83790,
    "hostingPerGBMonth": 8, "hostingMonthly": 1440
  }
}
```

Checks shown: dedup 250,000 × 0.70 = 175,000; NIST × 0.95 = 166,250; date-range × 0.80 = 133,000; keyword hit 35% ⇒ × 0.35 = 46,550; review hours 46,550 ÷ 50 = 931; cost 931 × $90 = $83,790; hosting 180 × $8 = $1,440/mo.

---

## Validation checklist

- [ ] All custodian/source/file-type counts reflected; nothing invented
- [ ] Cull **funnel is sequential** and each stage's arithmetic reconciles
- [ ] Review population = documents surviving the applied cull stages
- [ ] Review hours/cost computed from the stated rates; hosting included
- [ ] Scope and date range stated; assumptions flagged for counsel
- [ ] Output is valid JSON; figures recomputed, discrepancies flagged

---

*Last updated: 2026-09-27 — EDA culling assumptions and unit costs are matter-specific; confirm de-dup/NIST/date/keyword rates and review/hosting rates with the team, and align the funnel to the EDRM and the Legal Data Intelligence model before relying on the projection.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build ESI Collection Manifest & Chain-of-Custody Log

**Type:** Skill  
**Region:** us  
**Skill ID:** `37820f28-96eb-45b1-a659-3bbef2317b4e`

Convert collection-tool exports and transfer logs into a hash-verified ESI collection manifest and chain-of-custody log — per-custodian source acquisitions, SHA-256 verification, transfer events, exceptions with dispositions, and recomputed totals, with a worked example

**Full skill instructions — Build ESI Collection Manifest & Chain-of-Custody Log:**

# Build an ESI Collection Manifest & Chain-of-Custody Log

## Skill: Convert collection records into a hash-verified ESI collection manifest and chain-of-custody log

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — E-Discovery (Collection)
**Does:** Takes the raw records of a data collection (per-item source, custodian, method, dates, hashes, volumes, and any exceptions) and produces a structured **collection manifest** plus a **chain-of-custody log** — the defensibility record that proves what was collected, from where, by whom, how, and that nothing changed in transit.
**Standard:** EDRM (Collection) · NIST SHA-256/MD5 hash verification · FRCP 26(g) certification support

> The AI does **not** decide what should have been collected — it organises the collection records supplied and verifies their internal consistency. Hash values, volumes and dates must come from the collection tool's output or the collector; the AI must never invent a hash, a byte count, or a transfer event. If a required value is missing, ask.

---

## When this applies

- After (or during) a preservation-driven collection, when each custodian/source has been acquired and the matter needs a defensible record before processing.
- Preparing the FRCP 26(g) certification, a collection declaration, or a vendor hand-off where the receiving party will re-verify hashes.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, collecting party, collection window |
| Collection items | per item: custodian, source (mailbox, file share, chat, mobile, cloud), collection method/tool, collected-by, collection date, item/doc count, size (GB), acquisition hash (SHA-256 and/or MD5) |
| Custody events | per transfer: from, to, date/time, medium (SFTP, encrypted drive), verification hash |
| Exceptions | per exception: item, type (inaccessible, corrupt, encrypted, missing), disposition |

If a hash, count, or transfer record is missing or ambiguous, **ask** — do not assume verification passed.

---

## Conversion procedure

1. **Read the source** — collection-tool exports (CSV/JSON), vendor transfer logs, or pasted collection notes.
2. **Extract items** — one manifest row per custodian × source acquisition; carry method, dates, counts, sizes and hashes exactly as recorded.
3. **Normalize** — dates to ISO `YYYY-MM-DD` (times to `YYYY-MM-DDTHH:MM` with timezone), sizes to GB with 2 decimals, hash algorithm labelled per value.
4. **Build the custody chain** — order every transfer event chronologically per item; each hand-off must name the releasing and receiving party and the verification hash at receipt.
5. **Verify** — compare acquisition hash vs. every downstream verification hash for the same item; totals (items, docs, GB) must sum across custodians and match any stated grand total. Flag every mismatch — never silently accept.
6. **Emit the manifest + log** using the worked example as the template, exceptions listed with dispositions.
7. **Validate** against the checklist below.

---

## Source → manifest field map

| From the source | → Manifest / log field |
|---|---|
| Matter name, collecting party, collection window | `matter.name`, `matter.collectedBy`, `matter.window` |
| Item reference (`COL-001`, `COL-002`, … one per manifest row) | `items[].id` (repeated in `custodyLog[].item`) |
| Custodian name | `items[].custodian` |
| Data source + type | `items[].source`, `items[].sourceType` |
| Tool / method | `items[].method` |
| Collector | `items[].collectedBy` |
| Collection date | `items[].collectedOn` |
| Item & doc counts | `items[].itemCount`; `items[].docCount` only when the tool reports documents separately from items (omitted in the worked example) |
| Volume | `items[].sizeGB` |
| Acquisition hash | `items[].hash.value`, `items[].hash.algorithm` |
| Transfer events | `custodyLog[]` (item, from, to, at, medium, verifiedHash, match) |
| Exceptions | `exceptions[]` (custodian, source, type, disposition) |

---

## Code tables

### Source types

| Code | Meaning |
|---|---|
| `mailbox` | Email mailbox (Exchange/M365/Gmail) |
| `fileshare` | Network file share / home drive |
| `chat` | Chat/collaboration (Teams, Slack) |
| `mobile` | Mobile device image or targeted extraction |
| `cloud` | Cloud storage (OneDrive, Drive, Box) |
| `endpoint` | Laptop/desktop forensic or targeted image |

### Exception types

| Code | Meaning |
|---|---|
| `inaccessible` | Source could not be reached in the window |
| `corrupt` | Item unreadable after acquisition |
| `encrypted` | Password/encryption unresolved |
| `missing` | Expected source not found for custodian |

---

## Calculation rules

- **Hash match** = acquisition hash equals every later verification hash for the same item (same algorithm). Any mismatch is a blocking flag.
- **Totals**: `totals.items = Σ items[].itemCount`, `totals.docs = Σ items[].docCount` (only when `docCount` is reported), `totals.sizeGB = Σ items[].sizeGB` (2 decimals). Recompute; never copy a printed grand total.
- **Flags**: `totals.hashMismatches` = number of `custodyLog[]` events with `match: false`; `totals.openExceptions` = number of `exceptions[]` not yet resolved.
- **Chain completeness**: every item must have an unbroken, chronologically ordered custody chain from acquisition to current holder — a gap (receiving party of one event ≠ releasing party of the next) is a flag.

---

## Worked example (end-to-end)

### Input — collection tool export + transfer log

```
Matter "Project Atlas" — collected by D. Reyes (LitTech Inc.), window 2026-03-02..2026-03-06
  A.Chen  | M365 mailbox   | Purview export | 2026-03-03 | 48,210 items | 22.40 GB | SHA-256 9f2c…a1
  A.Chen  | OneDrive       | Purview export | 2026-03-03 | 12,050 items |  9.10 GB | SHA-256 4b77…c3
  R.Patel | Teams chat     | Purview export | 2026-03-04 | 30,400 items |  3.75 GB | SHA-256 e01d…88
Transfers: all three → encrypted SFTP to VendorX 2026-03-06T17:30-05:00, VendorX verified same hashes on receipt.
Exception: R.Patel legacy laptop — encrypted, password pending (disposition: escalated to IT, re-collect).
```

### Output — collection manifest + chain-of-custody log (JSON)

```json
{
  "matter": { "name": "Project Atlas", "collectedBy": "D. Reyes (LitTech Inc.)", "window": "2026-03-02..2026-03-06" },
  "items": [
    { "id": "COL-001", "custodian": "A.Chen", "source": "M365 mailbox", "sourceType": "mailbox",
      "method": "Purview export", "collectedBy": "D. Reyes", "collectedOn": "2026-03-03",
      "itemCount": 48210, "sizeGB": 22.40, "hash": { "algorithm": "SHA-256", "value": "9f2c…a1" } },
    { "id": "COL-002", "custodian": "A.Chen", "source": "OneDrive", "sourceType": "cloud",
      "method": "Purview export", "collectedBy": "D. Reyes", "collectedOn": "2026-03-03",
      "itemCount": 12050, "sizeGB": 9.10, "hash": { "algorithm": "SHA-256", "value": "4b77…c3" } },
    { "id": "COL-003", "custodian": "R.Patel", "source": "Teams chat", "sourceType": "chat",
      "method": "Purview export", "collectedBy": "D. Reyes", "collectedOn": "2026-03-04",
      "itemCount": 30400, "sizeGB": 3.75, "hash": { "algorithm": "SHA-256", "value": "e01d…88" } }
  ],
  "custodyLog": [
    { "item": "COL-001", "from": "D. Reyes (LitTech Inc.)", "to": "VendorX", "at": "2026-03-06T17:30-05:00",
      "medium": "encrypted SFTP", "verifiedHash": "9f2c…a1", "match": true },
    { "item": "COL-002", "from": "D. Reyes (LitTech Inc.)", "to": "VendorX", "at": "2026-03-06T17:30-05:00",
      "medium": "encrypted SFTP", "verifiedHash": "4b77…c3", "match": true },
    { "item": "COL-003", "from": "D. Reyes (LitTech Inc.)", "to": "VendorX", "at": "2026-03-06T17:30-05:00",
      "medium": "encrypted SFTP", "verifiedHash": "e01d…88", "match": true }
  ],
  "exceptions": [
    { "custodian": "R.Patel", "source": "legacy laptop", "type": "encrypted",
      "disposition": "escalated to IT for credentials; re-collection scheduled" }
  ],
  "totals": { "items": 90660, "sizeGB": 35.25, "hashMismatches": 0, "openExceptions": 1 }
}
```

Checks shown: totals 48,210 + 12,050 + 30,400 = 90,660 items; 22.40 + 9.10 + 3.75 = 35.25 GB; all three verification hashes equal their acquisition hashes (`match: true`); one open exception carried forward, not dropped.

---

## Validation checklist

- [ ] Every collected custodian × source appears exactly once as a manifest item
- [ ] Every hash, count, size and date copied from records — nothing invented; missing values asked about
- [ ] Dates/times ISO-normalised with timezone; sizes in GB (2 decimals); hash algorithm labelled
- [ ] Custody chain per item is chronological and unbroken; each hand-off names both parties
- [ ] Acquisition vs. verification hashes compared for every item; any mismatch flagged as blocking
- [ ] Totals recomputed from the items and reconciled to any stated grand total
- [ ] Every exception listed with type and disposition — open exceptions never silently dropped
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-09-27 — collection tooling and hash conventions vary by vendor; confirm the tool's export fields and the receiving party's verification procedure, and align the manifest with the matter's FRCP 26(f) ESI protocol before certifying.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal E-Discovery — Preservation & Collection filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
