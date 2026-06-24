# Audit & Assurance — Process Design and Regional Backlog

This document designs the **Audit & Assurance** process for the FinchContext skill
library and tracks the per-region skills that feed it. It is the audit counterpart of
the agent design recorded in [`AUTHORING.md` → Agents](AUTHORING.md#agents).

---

## 1. Why a new process

The six existing processes (indirect-tax, payroll-workforce, direct-tax-reporting,
risk-compliance-legal, healthcare, payments-treasury) cover the *filing* calendar. None
of them models the **audit** — the point at which a tax authority or a statutory auditor
asks the entity to *prove* the numbers already filed. That is a distinct, recurring,
cross-cutting process with its own deliverables, so it gets its own domain and agent.

Audit splits into two real-world strands, both in scope:

| Strand | Who drives it | Canonical deliverables |
|---|---|---|
| **Tax-authority audit files** | The tax authority, during an audit/inspection | SAF-T (the OECD *Standard Audit File for Tax*), FEC, GoBD/GDPdU exports, JPK-on-demand, electronic-accounting files, IDR responses |
| **Statutory external-audit support** | The independent (statutory) auditor | PBC request lists, lead schedules, external confirmations, sampling plans, journal-entry testing, ICFR / SOX control matrices |

A region typically has **both**: the data file its revenue body can demand, and the
working papers its statutory auditor needs.

---

## 2. How it wires into the generator

Audit is a first-class **domain** and **process**, mirroring the existing model so the
pre-built regional agents generate with no special-casing.

- **Domain `audit`** — added to `SLUG_DOMAIN` in `build-agents.mjs` and to
  `CATEGORY_BY_SLUG` in `finchcontext.web/src/categories.js`. Category folder slugs that
  map to it:
  `audit`, `audit-support`, `tax-audit`, `e-audit`, `saf-t`, `fec`, `gobd`, `assurance`.
- **`saf-t` reclassified** from `einvoicing` to `audit` — SAF-T is literally the *Standard
  Audit File **for Tax***, so it belongs with the audit files. (Only Romania and Portugal
  used the slug; both now anchor their audit agent on it.)
- **Process `audit` ("Audit & Assurance")** — added to `PROCESS` bundles
  (`domains: ["audit"]`). An audit agent emits for a region once it has **≥3 audit skills**,
  exactly like every other process bundle.
- **Web category** — `audit` ("Audit & Assurance") added to `CATEGORY_ORDER` (after
  `reporting`) with localized labels in every bundle, so skill cards show an Audit chip.

The agent workflow spine is unchanged (intake → run skills → cross-filing reconciliation →
validate & submit); for audit, "cross-filing reconciliation" means tying the audit files
and working papers back to the books and to each other (e.g. SAF-T totals vs. the filed
VAT return; lead schedules vs. the trial balance).

---

## 3. Seeded in this change (flagship regions)

Authored now, so the audit agent generates for four English-locale flagships covering both
strands:

| Region | Skills | Strand |
|---|---|---|
| **Global** | PBC request list · audit lead schedules · ISA 505 external confirmation · ISA 530 sampling plan (MUS) | Statutory support (region-neutral toolkit) |
| **United States** | IRS IDR (Form 4564) response index · journal-entry testing (AU-C 240) · SOX 404 ICFR control matrix | Both |
| **Romania** | SAF-T D406 (existing) · D406 Assets (D406A) · D406 Stocks (D406T) | Tax-authority audit files |
| **Portugal** | SAF-T (PT) accounting (existing) · monthly SAF-T (PT) billing · ROC statutory-audit PBC pack | Both |

The Global toolkit is deliberately region-neutral (ISA/GAAS) so any market without its own
statutory-support skills can still run those four steps.

---

## 4. Per-region backlog (the next waves)

Each region's canonical **tax-authority audit file** and the **statutory-support** items it
still needs. Authoring ≥3 audit skills in a region unlocks its Audit & Assurance agent.
Localized regions must be authored in their own language (see the existing skills).

| Region | Tax-authority audit file (priority) | Statutory support gap | Language |
|---|---|---|---|
| Poland | JPK on demand — `JPK_KR` (books), `JPK_MAG` (warehouse), `JPK_WB` (bank), `JPK_FA` | reuse Global toolkit, localize | Polish |
| France | **FEC** (Fichier des Écritures Comptables) | commissaire aux comptes lead schedules | French |
| Germany | **GoBD / GDPdU** Z3 data export · Verfahrensdokumentation | HGB §316 audit support | German |
| Spain | SII detail extract / Libros registro export | auditoría de cuentas (ICAC) support | Spanish |
| Italy | Esterometro / bookkeeping export for `Agenzia delle Entrate` | revisione legale support | Italian |
| Mexico | **Contabilidad electrónica** (catálogo, balanza, pólizas XML to SAT) | dictamen fiscal (SAT) support | Spanish (MX) |
| Brazil | **SPED ECD/ECF** (digital bookkeeping/tax) | auditoria independente support | Portuguese (BR) |
| India | **Tax audit report 3CA/3CB-3CD** (s.44AB) · GST audit `GSTR-9C` | Companies Act audit support | English (IN) |
| UAE | **FTA Audit File (FAF)** | external audit support | English |
| Saudi Arabia | ZATCA audit data / e-invoicing audit extract | external audit support | Arabic |
| UK | HMRC Schedule 36 information-notice response pack | ISA (UK) / FRC working papers | English (GB) |
| China | Golden Tax / CTAIS audit data extract | statutory audit support | Chinese |
| Japan | e-Tax audit data · J-SOX internal-control report | Financial Instruments Act audit support | Japanese |
| Korea | NTS audit data extract | external audit (External Audit Act) support | Korean |
| Czech / Slovakia / Hungary | Kontrolní hlášení / KV DPH on-demand ledgers | statutory audit support | localized |
| Australia / Canada / Singapore / South Africa / Indonesia / Turkey / Argentina / Netherlands / Belgium / Greece / European Union | Revenue-body data request packs / general-ledger detail extracts | reuse + localize Global toolkit | localized / English |

Regions with **<3 audit skills** get no audit agent yet — adding skills from this backlog is
how each unlocks one (the same gap rule as `AUTHORING.md`).

---

## 5. Authoring notes specific to audit skills

- **The AI never concludes.** Audit-support skills produce *working papers and selections*,
  not opinions. State explicitly that privilege calls, materiality, key-control designation
  and effectiveness conclusions belong to counsel / the engagement team.
- **Carry, don't forge.** Document hashes, ATCUD, digital signatures and certified-software
  artifacts are carried verbatim from the source — the AI must not generate them.
- **Recompute every roll-forward.** Closing balances, depreciation, control totals, sample
  sizes and scores are always recomputed and shown, never copied from a printed figure.
- **Reconcile to what was filed.** Where a region also has indirect-tax / reporting skills,
  the audit file must tie back (SAF-T ↔ VAT return; lead schedule ↔ TB ↔ statutory accounts).
  This is the value the Audit & Assurance agent adds over running the skills singly.

---

*Last updated: 2026-06-23 — verify each region's current audit-file schema version and
statutory-audit framework before authoring; audit mandates and phase-in dates change often.*
