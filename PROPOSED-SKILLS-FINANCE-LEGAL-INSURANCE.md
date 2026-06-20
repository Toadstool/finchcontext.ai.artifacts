# Proposed New Skills — Finance, Tax, Legal & Insurance (Existing Regions)

**Date:** 2026-06-20
**Scope:** New skills for **regions that already exist** in the library, in the **finance, tax, legal, and insurance** domains. No new regions are proposed here — the goal is to deepen coverage in regions we already publish and to open the one domain the library does not yet touch at all: the **insurance industry**.
**Companion doc:** This complements `PROPOSED-SKILLS.md` (which focused on *new* regions and 2026 e-invoicing mandates). Items already listed there are not repeated.

> Every new skill becomes an indexable URL with full on-page SEO (`TechArticle` + `HowTo` + `FAQPage` JSON-LD, canonical, sitemap, `llms.txt`). Each proposal below is one new page Google and answer engines can rank, and each must follow `AUTHORING.md` (H1 → metadata → procedure → field map → worked example → structure → code tables → calculation rules → validation checklist).

---

## 1. Review summary — how the four domains are covered today

The library holds **~290 skills across 34 regions**. Mapped to the four requested domains:

| Domain | Strong today | Thin / absent |
|---|---|---|
| **Tax** | Excellent. VAT/GST returns, e-invoicing, payroll/withholding, corporate income tax, EC sales lists, SAF-T across nearly every region. | Long-tail returns inside existing regions; insurance premium tax; financial-transactions taxes. |
| **Finance** | E-invoicing everywhere; financial-statement XBRL in EU/DE/UK/US/IT/ES/CZ/SK/HU/JP; payments in `global` (pain.001/008, camt.053, MT940) + US NACHA, UK Bacs, CA CPA-005; prudential reporting in UK (FCA/BoE), FR (ACPR), CZ (ČNB), HU (MNB), SK (NBS). | **Bank/insurer prudential reporting in the EU, DE, US** (COREP/FINREP, FFIEC, AnaCredit); **securities/derivatives transaction reporting** (MiFIR/EMIR); **statutory financial-statement XBRL** in IN, SG, CA, AU; regional payment rails. |
| **Legal** | Deep in **US** (e-discovery suite, EDRM, LEDES, privilege logs), **UK** (PD57AD disclosure, LEDES, EDQ), **UAE** (DIFC/DIAC arbitration, LEDES), **DE** (GoBD-Z3, DSGVO e-discovery). | **No legal skills in any other region** — Canada, Australia, India, France, EU all lack e-discovery/e-billing/disclosure recipes despite standard formats (LEDES, Sedona) applying. |
| **Insurance** | **Nothing.** Every "insurance" tag in the library is *social / health / national* insurance contributions (ZUS, GOSI, BPJS, 4대 보험, EMP201…), i.e. payroll. Healthcare *claims* (X12 837, eClaimLink, FSE) exist but are provider→payer clinical billing, not the insurance carrier's own reporting. | **The entire insurance carrier/broker stack:** Solvency II QRTs, NAIC statutory statements, ACORD data exchange, IPT/insurance-tax returns, IFRS 17 disclosure. This is the single largest greenfield in the library. |

---

## 2. Gap analysis & rationale

### 2.1 Insurance — the biggest white space (open a new `insurance/` category in existing regions)

Insurance compliance is high-value, low-competition search territory: the format names are precise (`S.02.01`, ACORD `AL3`, NAIC "Annual Statement blanks"), the audience is acutely deadline-driven, and almost nobody publishes an actual how-to. These slot into **existing** regions (EU, UK, US, DE) under a new `insurance/` category folder.

- **Solvency II Quantitative Reporting Templates (QRTs)** — EIOPA DPM/XBRL, filed by every EU insurer (and, in modified form, UK insurers post-Brexit under "Solvency UK"). Quarterly/annual. Maps perfectly to "structured data → exact XBRL instance".
- **US NAIC statutory financial statements** — the Annual/Quarterly Statement "blanks" insurers file with state regulators via the NAIC; a fixed, well-documented data model.
- **ACORD** — the global P&C data-exchange standard (ACORD XML / AL3) for policy, claims and reinsurance messaging between carriers, brokers and MGAs.
- **Insurance Premium Tax** — UK IPT (IPT100), Germany Versicherungsteuer (ELSTER), and similar: a genuine *tax* return that no current skill covers.
- **IFRS 17** disclosure tagging (ESEF taxonomy extension) — insurers' financial statements.

### 2.2 Finance — fill the bank/insurer regulatory and statutory-XBRL gaps

- **EU EBA COREP/FINREP (DPM XBRL)** — the core prudential reporting standard for EU banks/investment firms. The library has national prudential returns (UK, FR, CZ, HU, SK) but not the EU-level EBA framework that underpins them. Very high topical authority.
- **US FFIEC Call Report (FFIEC 031/041/051)** — filed quarterly via the CDR in XBRL; one of the highest-volume US bank-compliance queries with almost no how-to content.
- **Securities/derivatives transaction reporting** — EU **MiFIR** (ESMA ISO 20022 transaction reports) and **EMIR REFIT** (ISO 20022 XML, live since 2024). Evergreen, technical, under-served.
- **Statutory financial-statement XBRL in regions that file it but have no skill:** India **MCA AOC-4 XBRL** (C&I taxonomy), Singapore **ACRA Simplified/Full XBRL** (BizFinx/Seamless), Canada/Australia statutory accounts. India and Singapore are especially under-built (10 and 2 skills) relative to demand.
- **Regional payment rails** to complement `global` ISO 20022: India **NACH**, Australia **BECS/NPP**, Brazil **PIX**, Mexico **SPEI**.

### 2.3 Legal — extend the standard formats to regions that lack any legal skill

The US/UK legal suites prove the model; the same standards are used elsewhere with local rules. Highest-value extensions:

- **LEDES legal e-billing** is an international standard (LEDES 1998B / LEDES XML 2.0). Canada, Australia and India law firms use it but have no skill. Locale differences (currency, GST/HST/VAT lines, UTBMS) justify region-specific pages.
- **E-discovery / disclosure under local procedure:** Canada **Sedona Canada Principles** affidavit of documents; Australia **Federal Court** discovery / Default Document Management Protocol.
- **AML Suspicious Transaction Reporting** is legal/financial-crime compliance and exists only in DE and UAE (goAML). High-value extensions: **South Africa FIC (goAML)**, **India FIU-IND (FINnet XML)**, **Australia AUSTRAC (IFTI/SMR/TTR)**, **Canada FINTRAC (STR/LCTR batch)**.

### 2.4 Tax — targeted long-tail inside existing regions

The tax estate is mature; the remaining wins are insurance-adjacent or financial:
- **Insurance Premium Tax** returns (see 2.1) — UK, DE.
- **Financial Transaction Tax** — France TTF, Italy FTT (Tobin tax) declarations.
- A few country long-tails already noted in `PROPOSED-SKILLS.md` are not repeated here.

---

## 3. Proposed skills

House style: `Build/Convert <source> into <target> — key specifics`. Priority tiers: **P1** = high search velocity / live mandate; **P2** = strong steady volume; **P3** = topical-authority builder. All regions below **already exist** in the library.

### Tier A — Insurance (new `insurance/` category; greenfield)

| Priority | Region | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|---|
| P1 | european-union | `european-union/insurance/build-solvency-ii-qrt-xbrl.md` | Build a Solvency II QRT (EIOPA XBRL Instance) | Convert an insurer's balance-sheet, technical-provisions and own-funds data into an EIOPA Solvency II Quantitative Reporting Template instance — S.02.01 balance sheet, S.23.01 own funds, S.25/28 SCR/MCR, DPM table→fact mapping, quarterly vs annual taxonomy entry points, validation rule set, and a worked example | "solvency ii qrt xbrl", "eiopa taxonomy s.02.01", "solvency ii reporting template" |
| P1 | uk | `uk/insurance/build-solvency-uk-qrt-xbrl.md` | Build a Solvency UK Return (PRA / National Specific Templates) | Convert insurer data into the PRA's Solvency UK XBRL return — NS.xx National Specific Templates, post-2024 Solvency UK reform changes, RegData submission, MCR/SCR reconciliation, and a worked example | "solvency uk reporting", "pra national specific templates", "regdata insurance return" |
| P1 | us | `us/insurance/build-naic-annual-statement.md` | Build a NAIC Statutory Annual Statement Dataset | Convert a US insurer's statutory accounts into the NAIC Annual/Quarterly Statement blanks dataset — Assets / Liabilities-Surplus / Statement of Income pages, Schedule T premium allocation, P&C vs Life vs Health blank selection, NAIC electronic-filing structure, and a worked example | "naic annual statement format", "statutory annual statement blanks", "naic financial filing" |
| P2 | us | `us/insurance/build-acord-xml.md` | Build an ACORD P&C Data Message (XML) | Convert policy, claim or reinsurance data into an ACORD XML message (P&C / Surety) — `InsuranceSvcRq` envelope, `PersAutoPolicyQuoteInqRq` / `ClaimsNotificationAddRq` patterns, ACORD code lists, party and coverage modelling, and a worked example | "acord xml example", "acord p&c standard", "acord claim message" |
| P2 | uk | `uk/insurance/build-ipt-return.md` | Build the Insurance Premium Tax Return (IPT100) | Convert premium ledgers into HMRC's Insurance Premium Tax return figures — standard (12%) vs higher (20%) rate splits, exempt classes, the cash vs special accounting scheme, taxable premium reconciliation, and a worked example | "ipt100 return", "insurance premium tax uk", "ipt rates return" |
| P2 | germany | `germany/insurance/build-versicherungsteuer-anmeldung.md` | Build the Versicherungsteuer-Anmeldung (ELSTER XML) | Convert premium data into the German insurance-tax declaration as ELSTER XML — Steuersätze by insurance class, Feuerschutzsteuer interaction, monthly filing, taxable-premium reconciliation, and a worked example | "versicherungsteuer anmeldung elster", "german insurance tax return" |
| P3 | european-union | `european-union/insurance/build-ifrs17-esef-tagging.md` | Tag an IFRS 17 Insurance Disclosure (ESEF iXBRL) | Convert an insurer's IFRS 17 financial statements into ESEF Inline-XBRL tagging — IFRS 17 taxonomy elements (insurance contract liabilities, CSM, risk adjustment), block vs detailed tagging, and a worked example | "ifrs 17 xbrl tagging", "esef insurance taxonomy" |

### Tier B — Finance (banking / securities regulatory & statutory XBRL, existing regions)

| Priority | Region | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|---|
| P1 | european-union | `european-union/regulatory/build-corep-finrep-xbrl.md` | Build an EBA COREP / FINREP Return (DPM XBRL) | Convert a bank's prudential and financial data into an EBA COREP/FINREP XBRL instance — own funds (C 01.00), capital ratios, FINREP F 01.01 balance sheet, DPM 2.x table→fact mapping, EBA filing rules / filing indicators, and a worked example | "corep xbrl", "finrep reporting template", "eba dpm taxonomy" |
| P1 | us | `us/regulatory/build-ffiec-call-report.md` | Build an FFIEC Call Report (XBRL) | Convert a US bank's data into the FFIEC 031/041/051 Call Report XBRL for the Central Data Repository — RC balance sheet, RI income schedule, MDRM code mapping, edit/validation checks, form-selection by asset size, and a worked example | "ffiec call report format", "call report xbrl cdr", "mdrm code mapping" |
| P2 | european-union | `european-union/regulatory/build-mifir-transaction-report.md` | Build a MiFIR Transaction Report (ESMA ISO 20022) | Convert executed-trade data into an ESMA MiFIR transaction report (`auth.016`) — investment-firm and buyer/seller identification (LEI/national ID), instrument reference data, short-sale and waiver flags, T+1 deadline, and a worked example | "mifir transaction reporting xml", "esma auth.016", "rts 22 fields" |
| P2 | european-union | `european-union/regulatory/build-emir-refit-report.md` | Build an EMIR REFIT Derivative Report (ISO 20022) | Convert derivative-contract data into an EMIR REFIT ISO 20022 XML report — UTI/UPI, counterparty and trade tables, lifecycle event/action types, valuation and margin fields, trade-repository submission, and a worked example | "emir refit iso 20022", "emir reporting xml fields", "uti upi reporting" |
| P1 | india | `india/financial-statements/build-mca-aoc4-xbrl.md` | Build the MCA AOC-4 XBRL Financial Statements | Convert annual accounts into the MCA AOC-4 XBRL instance (C&I taxonomy) for filing with the Indian Registrar of Companies — balance sheet/P&L/notes tagging, taxonomy element selection, business-rule validation, and a worked example | "aoc-4 xbrl", "mca xbrl filing", "india xbrl financial statements" |
| P2 | singapore | `singapore/financial-statements/build-acra-xbrl.md` | Build ACRA Simplified XBRL Financial Statements | Convert financial statements into the ACRA Simplified/Full XBRL format (BizFinx / Seamless Filing) for filing with ACRA — minimum-requirement list elements, scope determination, validation, and a worked example | "acra xbrl format", "bizfinx simplified xbrl", "singapore financial statements filing" |
| P2 | india | `india/payments/build-nach-mandate-file.md` | Build an NPCI NACH Debit/Mandate File | Convert a collection batch into an NPCI NACH file (ACH Debit / API mandate) — fixed-width record layout, sponsor/destination bank codes, UMRN handling, control totals, and a worked example | "nach file format npci", "ach debit nach layout" |
| P3 | australia | `australia/payments/build-becs-aba-file.md` | Build a BECS (ABA) Direct Entry File | Convert a payment run into an Australian BECS / ABA direct-entry file — descriptive/detail/total records, BSB validation, transaction codes, balanced-file rule, and a worked example | "aba file format", "becs direct entry", "australian bank file" |
| P3 | brazil | `brazil/payments/build-cnab240-file.md` | Build a CNAB 240 Payment/Collection File | Convert a payment or boleto-collection batch into a FEBRABAN CNAB 240 file — header/segment/trailer records, segment types (A/B/J/O/P/Q), bank-specific layouts, and a worked example | "cnab 240 layout", "febraban payment file", "boleto cnab" |

### Tier C — Legal (extend proven formats to regions with no legal skill)

| Priority | Region | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|---|
| P2 | canada | `canada/legal-ediscovery/build-ledes-1998b-billing.md` | Build a LEDES 1998B Billing File — Canada | Convert law-firm time and disbursement entries into a LEDES 1998B e-billing file for Canadian matters — CAD currency, GST/HST/PST line treatment, UTBMS task/activity codes, fixed pipe-delimited layout, and a worked example | "ledes 1998b canada", "legal e-billing format gst" |
| P2 | australia | `australia/legal-ediscovery/build-default-document-protocol-load-file.md` | Build a Federal Court Discovery Load File (Default Document Protocol) | Convert a document review export into a Federal Court of Australia Default Document Management Protocol load file — required metadata fields, document ID/coding, image/native references, and a worked example | "federal court australia discovery protocol", "ringtail load file australia" |
| P2 | canada | `canada/legal-ediscovery/build-sedona-affidavit-of-documents.md` | Build a Sedona Canada Affidavit of Documents Schedule | Convert a reviewed document set into an Affidavit of Documents schedule aligned to the Sedona Canada Principles — Schedule A/B (producible vs privileged), privilege grounds, document descriptions, and a worked example | "affidavit of documents schedule", "sedona canada e-discovery" |
| P2 | india | `india/legal-ediscovery/build-ledes-1998b-billing.md` | Build a LEDES 1998B Billing File — India | Convert advocate/firm time entries into a LEDES 1998B e-billing file for Indian matters — INR currency, GST lines, UTBMS coding, fixed layout, and a worked example | "ledes 1998b india", "legal billing gst india" |

### Tier D — AML / financial-crime (legal-compliance; extend goAML coverage)

| Priority | Region | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|---|
| P1 | south-africa | `south-africa/aml/build-fic-goaml-str.md` | Build a FIC Suspicious Transaction Report (goAML XML) | Convert a suspicious-activity case into a South African FIC goAML STR/STN XML — reporting-institution and subject blocks, transaction and account modelling, FIC Act report types, and a worked example | "fic goaml str", "south africa suspicious transaction report xml" |
| P2 | india | `india/aml/build-fiu-ind-str-xml.md` | Build a FIU-IND STR/CTR (FINnet XML) | Convert a flagged case into a FIU-IND report (STR/CTR/NTR) in the FINnet/FINgate XML schema — reporting-entity, account, transaction and person elements, report-type codes, and a worked example | "fiu-ind str xml", "finnet report format", "ctr xml india" |
| P2 | australia | `australia/aml/build-austrac-ifti-smr.md` | Build an AUSTRAC IFTI / SMR Report (XML) | Convert reportable transactions into AUSTRAC IFTI-E / Suspicious Matter Report XML for AUSTRAC Online — designated-service and party data, threshold (TTR) vs suspicious-matter logic, and a worked example | "austrac ifti xml", "smr report format", "ttr austrac" |
| P3 | canada | `canada/aml/build-fintrac-str-batch.md` | Build a FINTRAC STR / LCTR Batch Report | Convert flagged transactions into a FINTRAC batch report (STR / LCTR) in the current FINTRAC schema — reporting-entity, transaction and conductor fields, batch envelope, and a worked example | "fintrac str batch format", "lctr reporting schema" |

### Tier E — Tax long-tail (financial-sector taxes, existing regions)

| Priority | Region | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|---|
| P2 | france | `france/financial-tax/build-ttf-declaration.md` | Build the French Financial Transaction Tax (TTF) Declaration | Convert securities-transaction data into the French TTF return — in-scope French equities (>€1bn cap), 0.3% rate base, intraday netting, exemptions (market-making, primary market), and a worked example | "taxe sur les transactions financières", "french ftt return" |
| P3 | italy | `italy/financial-tax/build-ftt-tobin-declaration.md` | Build the Italian FTT (Tobin Tax) Declaration | Convert in-scope equity and derivative transactions into the Italian FTT return (Modello FTT) — share-transfer vs derivative components, rate tables, exemptions, and a worked example | "italian financial transaction tax", "tobin tax italy modello" |

---

## 4. Suggested rollout order

1. **Insurance (Tier A)** — genuine greenfield, highest differentiation; lead with **EU Solvency II QRT**, **UK Solvency UK**, **US NAIC**, then **UK/DE IPT**. Opening the `insurance/` category also creates four new region-category hub surfaces.
2. **Finance regulatory (Tier B P1)** — **EU COREP/FINREP** and **US FFIEC Call Report**: high topical authority, near-zero competing how-tos.
3. **Statutory XBRL gaps** — **India AOC-4** and **Singapore ACRA** (both regions are under-built relative to demand).
4. **AML extensions (Tier D)** — **South Africa FIC** and **India FIU-IND** first (clear schemas, strong volume).
5. **Legal extensions (Tier C)** and **securities reporting (MiFIR/EMIR)**.
6. **Regional payment rails** (NACH, BECS/ABA, CNAB 240) and **financial-sector taxes (Tier E)**.

## 5. Conventions reminder

Each new skill must:
- Follow `AUTHORING.md` section order and include a complete, accurate worked example.
- Get a `skills.json` entry in its region (new UUID v4; title-case name; `Build/Convert X → Y` description < 200 chars; lowercase hyphenated tags whose **first tag is the category label** — e.g. `insurance`, `regulatory`, `aml`, `legal-ediscovery`).
- Be added to `index.md` and pass the Layer 1/2 test suites (see `TESTING.md`).
- New categories (`insurance/`, `financial-tax/`, `financial-statements/` where absent) need no `build.mjs` change — only new *regions* do, and none are proposed here.
- Close with a `*Last updated: YYYY-MM-DD — verify …*` line, since insurance and prudential taxonomies (EIOPA, EBA, FFIEC) version frequently.

*Last updated: 2026-06-20 — verify EIOPA/EBA/FFIEC taxonomy versions, Solvency UK reform status, and AML schema versions before authoring each skill.*
