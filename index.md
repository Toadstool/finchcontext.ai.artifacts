# Skills Repository Index

Regional library of **actionable** regulatory/finance skills, organized by geography and topic category. Each skill *does something* — it converts ordinary invoice or return data into the exact structured format (XML/JSON) the local tax authority or e-invoicing system expects.

---

## Structure

```
<region>/
  <category>/
    <skill-name>.md
```

Each `.md` file is a self-contained conversion recipe: the input data required, target namespaces/identifiers, field-level mapping, code tables, calculation rules, a complete worked example, and a validation checklist.

---

## Regions and Skills

### Poland

| Category | Skill | Description |
|---|---|---|
| [ksef](poland/ksef/) | [generate-ksef-fa2-xml](poland/ksef/generate-ksef-fa2-xml.md) | Convert a source invoice (PDF/CSV/JSON) into upload-ready KSeF FA(2) XML — extraction (incl. PDF), normalization, source→FA(2) mapping, total recomputation, and an end-to-end PDF-in/XML-out example |
| [jpk](poland/jpk/) | [build-jpk-v7m-xml](poland/jpk/build-jpk-v7m-xml.md) | Convert monthly VAT sales/purchase records and return figures into a valid JPK_V7M XML (JPK_VAT z deklaracją) — header/entity/declaration (P_* positions) and records (K_* rows, GTU and procedure markers) mapping, whole-złoty rounding, control sums, and a worked sale+purchase example ready for the KAS gateway |
| [zus](poland/zus/) | [build-zus-dra-rca-xml](poland/zus/build-zus-dra-rca-xml.md) | Convert monthly payroll into a ZUS DRA settlement + per-insured RCA reports as a KEDU XML — payer ID, insurance title codes, social & health contribution bases/rates, insured-vs-payer financing split, DRA↔RCA reconciliation, ready for Płatnik/ePłatnik |
| [financial-statements](poland/financial-statements/) | [build-jpk-sf-xml](poland/financial-statements/build-jpk-sf-xml.md) | Convert annual accounts into a structured e-Sprawozdanie Finansowe (JPK_SF) XML — entity-type schema, Wprowadzenie/Bilans/RZiS/cash-flow/notes, balance check, comparatives, electronic signature, filed to KRS RDF or Szef KAS |
| [vat](poland/vat/) | [build-vat-ue-xml](poland/vat/build-vat-ue-xml.md) | Convert intra-Community transactions into a VAT-UE recapitulative statement (EC Sales List) XML — parts C/D/E (WDT/WNT/services), per-counterparty VAT IDs (VIES), whole-złoty net values, JPK_V7M reconciliation, and VAT-UEK corrections |
| [intrastat](poland/intrastat/) | [build-intrastat-pl-xml](poland/intrastat/build-intrastat-pl-xml.md) | Convert intra-EU goods movements into a Polish Intrastat declaration XML (arrivals/dispatches) for KAS via PUESC — CN8 codes, partner & origin country, nature-of-transaction, net mass/supplementary units, invoice & statistical value, Incoterms/transport, corrections and nil declarations |
| [ubo](poland/ubo/) | [file-crbr-ubo-xml](poland/ubo/file-crbr-ubo-xml.md) | Convert an ownership structure into a CRBR beneficial-owners notification — >25% ownership/control tests, indirect-chain tracing, BO identity (PESEL/DOB), nature & scope of interest, senior-official fallback, update deadline, and qualified-signature filing to the Min. Finansów CRBR |
| [zus](poland/zus/) | [build-zus-rsa-zua-xml](poland/zus/build-zus-rsa-zua-xml.md) | Convert HR events & contribution breaks into ZUS ZUA/ZWUA registration and RSA absence/benefit reports in a KEDU XML — insured PESEL, insurance-title code, deregistration reason codes, benefit/break codes, RCA reconciliation, ready for Płatnik/ePłatnik (PUE/eZUS) |
| [jpk](poland/jpk/) | [build-jpk-kr-pd-xml](poland/jpk/build-jpk-kr-pd-xml.md) | Convert the general ledger, chart of accounts and accounting-to-tax reconciliation into a JPK_KR_PD SAF-T accounting-books file for CIT, transmitted to KAS and reconciling to CIT-8 |
| [jpk](poland/jpk/) | [build-jpk-st-kr-xml](poland/jpk/build-jpk-st-kr-xml.md) | Convert the fixed-asset and intangibles register into a JPK_ST_KR SAF-T file accompanying JPK_KR_PD, with KŚT classification and accounting-vs-tax depreciation feeding the CIT result |
| [wht](poland/wht/) | [build-ift-2r-xml](poland/wht/build-ift-2r-xml.md) | Convert withholding-tax payments to foreign legal entities into the annual IFT-2R(12) information return XML filed by the payer to KAS via e-Deklaracje, with treaty/exemption handling and CIT-10Z reconciliation |
| [pit](poland/pit/) | [build-pit-11-pit-4r-xml](poland/pit/build-pit-11-pit-4r-xml.md) | Convert annual payroll withholding data into the payer information returns PIT-11, PIT-4R, PIT-8AR and IFT-1R as XML for electronic filing to KAS, with PIT-11-to-PIT-4R reconciliation and statutory deadlines |
| [zus](poland/zus/) | [build-zus-kedu-xml](poland/zus/build-zus-kedu-xml.md) | Assemble the individual ZUS documents (DRA/RCA/RSA and ZUA/ZWUA/ZZA) into a single consolidated KEDU XML envelope with one payer identity for submission via Płatnik/ePłatnik (PUE/eZUS) to ZUS |
| [zus](poland/zus/) | [build-zus-zswa-xml](poland/zus/build-zus-zswa-xml.md) | Convert special/hazardous-conditions work records into the annual ZUS ZSWA report feeding bridging-pension entitlement, classified by Annex 1/2 statutory point and filed in a KEDU XML by 31 March |
| [healthcare](poland/healthcare/) | [build-nfz-medical-event-cda](poland/healthcare/build-nfz-medical-event-cda.md) | Convert a clinical encounter into an HL7 CDA medical event and linked EDM reported by the provider to the P1 platform (CeZ) and made available to NFZ, with PESEL/PWZ/RPWDL identifiers and ICD-10/ICD-9 coding |
| [healthcare](poland/healthcare/) | [build-nfz-zla-record](poland/healthcare/build-nfz-zla-record.md) | Convert a physician's incapacity assessment into a structured eZLA electronic sick-leave certificate issued on PUE ZUS and routed automatically to ZUS, the employer and NFZ, with ICD-10 plus statutory A–E codes |
| [statistics](poland/statistics/) | [build-gus-dg1-report](poland/statistics/build-gus-dg1-report.md) | Convert monthly turnover, output, employment and orders data into the GUS DG-1 short-term business statistics report (PKD 2025) submitted electronically via the Portal Sprawozdawczy |
| [statistics](poland/statistics/) | [build-gus-z06-report](poland/statistics/build-gus-z06-report.md) | Convert annual employment, working-time and gross-wage data into the GUS Z-06 labour report submitted electronically via the Portal Sprawozdawczy, reconciling with monthly DG-1 figures and payroll |

---

### United States

| Category | Skill | Description |
|---|---|---|
| [information-returns](us/information-returns/) | [build-1099-iris-csv](us/information-returns/build-1099-iris-csv.md) | Convert payee payment data into an IRIS-ready 1099 e-file — Taxpayer Portal CSV or A2A XML, field mapping, the 10-return threshold, deadlines, and a worked 1099-NEC example |
| [payroll](us/payroll/) | [build-w2-efw2](us/payroll/build-w2-efw2.md) | Convert annual payroll data into the SSA EFW2 512-byte fixed-width file (Publication 42-007) for Business Services Online — record sequence, W-2 box mapping, and reconciliation rules |
| [foia](us/foia/) | [foia-request-guide](us/foia/foia-request-guide.md) | Filing and managing federal FOIA requests — agency identification, request drafting, fee waivers, exemptions, appeals, and litigation |
| [employment-tax](us/employment-tax/) | [build-941-mef-xml](us/employment-tax/build-941-mef-xml.md) | Convert a quarter's payroll figures into a Form 941 (Employer's Quarterly Federal Tax Return) 94x MeF XML — line mapping, SS 12.4% / Medicare 2.9% / Add'l Medicare 0.9%, deposit reconciliation, Schedule B vs Line 16, and a worked example |
| [employment-tax](us/employment-tax/) | [build-940-mef-xml](us/employment-tax/build-940-mef-xml.md) | Convert annual FUTA wage data into a Form 940 94x MeF XML — $7,000 wage base, 6.0% rate with 5.4% credit (net 0.6%), Schedule A multi-state and credit-reduction states, deposit threshold, and a worked example |
| [payroll](us/payroll/) | [build-suta-sui-wage-icesa](us/payroll/build-suta-sui-wage-icesa.md) | Convert quarterly per-employee payroll into a state unemployment-insurance (SUI/SUTA) wage-detail file in the ICESA fixed-width layout — A/B/E/S/T/F records, taxable-wage-base capping, reconciliation, and a worked example |
| [business-tax](us/business-tax/) | [build-1120-mef-xml](us/business-tax/build-1120-mef-xml.md) | Convert C-corporation financials into a Form 1120 Business MeF XML — income/deduction lines, Schedules C/J/K/L/M-1 or M-3, 21% tax computation, balance-sheet and book-to-tax reconciliation, and a worked example |
| [business-tax](us/business-tax/) | [build-1065-mef-xml](us/business-tax/build-1065-mef-xml.md) | Convert partnership books into a Form 1065 Partnership MeF XML with Schedule K and per-partner Schedule K-1 — distributive-share allocation (ΣK-1 = K), separately-stated items, tax-basis capital, and a worked example |
| [healthcare-edi](us/healthcare-edi/) | [build-837-claim-edi](us/healthcare-edi/build-837-claim-edi.md) | Convert a patient encounter into an ASC X12N 837 health care claim (837P/I/D, 005010) — ISA/GS/ST envelope, hierarchical loops, NPI/ICD-10-CM/CPT-HCPCS mapping, diagnosis pointers, charge reconciliation, and a worked 837P example |
| [healthcare-edi](us/healthcare-edi/) | [parse-835-remittance-edi](us/healthcare-edi/parse-835-remittance-edi.md) | Parse an ASC X12N 835 remittance advice (005010X221A1) into postable A/R data — BPR/TRN reassociation, CLP/SVC payments, CAS adjustments by group code and CARC/RARC, PLB provider-level adjustments, and a worked posting example |
| [healthcare-edi](us/healthcare-edi/) | [build-834-enrollment-edi](us/healthcare-edi/build-834-enrollment-edi.md) | Convert member eligibility changes into an ASC X12N 834 Benefit Enrollment and Maintenance transaction (005010X220A1) — sponsor/payer IDs, INS maintenance types and relationships, HD coverage/dates, full-vs-change files, and a worked example |
| [healthcare-edi](us/healthcare-edi/) | [build-270-271-eligibility-edi](us/healthcare-edi/build-270-271-eligibility-edi.md) | Build an ASC X12N 270 eligibility inquiry and parse the 271 response (005010X279A1) — source/receiver/subscriber hierarchy, member matching, EQ service-type codes, TRN trace round-trip, EB/AAA parsing, and a worked example |
| [fincen](us/fincen/) | [build-fbar-114-batch-xml](us/fincen/build-fbar-114-batch-xml.md) | Convert foreign financial account data into a FinCEN Report 114 (FBAR) batch XML for BSA E-Filing — the $10,000 aggregate threshold, financial-interest vs signature-authority accounts, max-value USD conversion, amended/late handling, and a worked example |
| [legal-ediscovery](us/legal-ediscovery/) | [build-edrm-xml-package](us/legal-ediscovery/build-edrm-xml-package.md) | Convert a processed ESI set into an EDRM XML v1.2 interchange package — Document/Tag/File/Relationship structure, native/text/image references with hashes, families, and DocID integrity for Relativity/Nuix/Everlaw/Reveal |
| [legal-ediscovery](us/legal-ediscovery/) | [build-concordance-dat-load-file](us/legal-ediscovery/build-concordance-dat-load-file.md) | Convert a document set into Concordance DAT + Opticon OPT load files — default delimiters (¶/þ/®), Bates and family fields, DocBreak boundaries, native/text paths, and a worked example for review-platform import |
| [legal-ediscovery](us/legal-ediscovery/) | [build-ledes-1998b-invoice](us/legal-ediscovery/build-ledes-1998b-invoice.md) | Convert law-firm time & expense records into a LEDES 1998B pipe-delimited e-billing file — 24-field layout, UTBMS task/activity/expense codes, fee vs expense lines, invoice-total reconciliation, and a worked example |
| [legal-ediscovery](us/legal-ediscovery/) | [generate-legal-hold-notice](us/legal-ediscovery/generate-legal-hold-notice.md) | Convert matter trigger facts + custodian roster into a court-defensible litigation hold notice — scope, affirmative preservation duties, modern/BYOD sources, central IT holds, and acknowledgment tracking per FRCP 37(e) |
| [legal-ediscovery](us/legal-ediscovery/) | [build-custodian-esi-source-map](us/legal-ediscovery/build-custodian-esi-source-map.md) | Convert custodian interviews into a structured ESI source inventory (custodian × source × type × volume × retention × accessibility × priority) for the FRCP 26(f) meet-and-confer and collection scoping |
| [legal-ediscovery](us/legal-ediscovery/) | [detect-pii-phi-in-document](us/legal-ediscovery/detect-pii-phi-in-document.md) | Convert document text into a structured PII/PHI entity report — HIPAA Safe Harbor 18 identifiers, NIST 800-122, CCPA, FRCP 5.2 — with hashed values, offsets, jurisdiction flags, and redaction priority |
| [legal-ediscovery](us/legal-ediscovery/) | [build-redaction-instruction-set](us/legal-ediscovery/build-redaction-instruction-set.md) | Convert PII findings + court rules into a per-document redaction instruction set — text/coordinate targeting, FRCP 5.2 partial forms, burn-in and metadata scrubbing, family propagation, for Relativity Redact/Nuix/Everlaw/DISCO |
| [legal-ediscovery](us/legal-ediscovery/) | [build-privilege-log](us/legal-ediscovery/build-privilege-log.md) | Convert withheld/redacted document metadata into an FRCP 26(b)(5) privilege log — AC/WP/CI/JDA basis coding, fact vs opinion work product, redacted vs withheld handling, and FRE 502 safeguards |
| [legal-ediscovery](us/legal-ediscovery/) | [generate-review-coding-protocol](us/legal-ediscovery/generate-review-coding-protocol.md) | Convert case facts + RFPs into a review coding protocol — responsiveness decision tree, issue-code taxonomy, hot-doc criteria, privilege escalation, and QC sampling — importable into Relativity/Everlaw/Nuix |
| [legal-ediscovery](us/legal-ediscovery/) | [generate-bates-number-plan](us/legal-ediscovery/generate-bates-number-plan.md) | Convert a document set + prefix/confidentiality requirements into a Bates numbering plan and per-document manifest — fixed-width padding, no-gap sequencing, family contiguity, native slip-sheets, and load-file reconciliation |
| [employment-tax](us/employment-tax/) | [build-943-944-945-mef-xml](us/employment-tax/build-943-944-945-mef-xml.md) | Convert annual payroll or nonpayroll-withholding figures into a Form 943 (ag), 944 (small-employer annual), or 945 (nonpayroll/backup withholding) 94x MeF XML — form selection, SS/Medicare vs income-tax-only, deposit reconciliation, 943-A/945-A schedules, and a worked example |
| [healthcare-edi](us/healthcare-edi/) | [build-aca-1095c-air-xml](us/healthcare-edi/build-aca-1095c-air-xml.md) | Convert an ALE's coverage-offer data into the IRS AIR XML pair (Manifest + Form Data) for Forms 1094-C/1095-C — Authoritative Transmittal, monthly counts, Line 14/15/16 codes, self-insured Part III, checksum matching, and a worked example |
| [healthcare-edi](us/healthcare-edi/) | [build-script-eprescribe](us/healthcare-edi/build-script-eprescribe.md) | Convert a prescription into an NCPDP SCRIPT transaction (NewRx/renewal/change/cancel/ePA/EPCS) — NPI/DEA/SPI/NCPDP identifiers, NDC/RxNorm coding, coded quantity units, structured Sig, EPCS two-factor signing, Surescripts routing, and a worked NewRx example |
| [sec](us/sec/) | [build-edgar-ixbrl](us/sec/build-edgar-ixbrl.md) | Convert financial statements into SEC EDGAR Inline XBRL — facts, contexts (period + CIK), units, dimensions, scale/sign/decimals, custom-extension anchoring, calculation footing, and DEI cover data per the EDGAR Filer Manual and current US-GAAP taxonomy |
| [sanctions](us/sanctions/) | [screen-ofac-sdn](us/sanctions/screen-ofac-sdn.md) | Screen a party list against the OFAC SDN + Consolidated lists — ingest the official OFAC files, normalize and fuzzy-match names and aliases, disambiguate with DOB/nationality/ID, apply the 50% Rule, and emit scored matches with block/reject/clear decisions |
| [legal-ediscovery](us/legal-ediscovery/) | [build-production-transmittal-letter](us/legal-ediscovery/build-production-transmittal-letter.md) | Convert production-volume metadata into an FRCP 34(b)(2)(E) transmittal letter + inventory — Bates range tied to responsive RFPs, form of production, designations, redaction/privilege exceptions, FRE 502(d) clawback, and count reconciliation |
| [legal-ediscovery](us/legal-ediscovery/) | [build-production-qc-report](us/legal-ediscovery/build-production-qc-report.md) | Convert a production volume + load files into a pre-delivery QC report — Bates continuity, three-way count reconciliation, load-file/OPT-DAT validation, redaction completeness, native hash integrity, and privilege-log cross-reference with blocking pass/fail rules |
| [legal-ediscovery](us/legal-ediscovery/) | [build-frcp-26f-esi-protocol](us/legal-ediscovery/build-frcp-26f-esi-protocol.md) | Convert a case data-source inventory into an FRCP Rule 26(f) ESI protocol — preservation, sources, search methodology/validation, de-duplication, form of production with metadata field list, FRE 502(d) clawback, privilege-log format, phasing, and dispute resolution |
| [legal-ediscovery](us/legal-ediscovery/) | [build-hold-compliance-report](us/legal-ediscovery/build-hold-compliance-report.md) | Convert legal-hold system data into a custodian compliance and escalation report — acknowledgment aging, overdue/escalation queues, system-hold vs acknowledgment tracking, departed-employee at-risk flags, and a timestamped FRCP 37(e) audit trail |
| [legal-ediscovery](us/legal-ediscovery/) | [build-tar-validation-report](us/legal-ediscovery/build-tar-validation-report.md) | Convert Technology-Assisted Review metrics into a defensibility validation report — methodology, prevalence, training/cutoff, recall with confidence interval, precision, elusion testing on the null set, and a defensibility statement per Da Silva Moore / Rio Tinto |
| [payroll](us/payroll/) | [file-new-hire-report](us/payroll/file-new-hire-report.md) | Convert a new or rehired employee's W-4 data into a state new-hire report forwarded to the National Directory of New Hires, filed within ~20 days of hire |
| [legal-ediscovery](us/legal-ediscovery/) | [build-privacy-review-log](us/legal-ediscovery/build-privacy-review-log.md) | Convert document-review results into a cross-border privacy review log flagging documents needing minimization or a transfer-mechanism justification before production to a foreign party under GDPR/CCPA/HIPAA |
| [legal-ediscovery](us/legal-ediscovery/) | [build-legal-hold-notice-schema](us/legal-ediscovery/build-legal-hold-notice-schema.md) | Convert a custodian list and matter data into a structured litigation-hold record (Purview JSON / EDRM XML) with delivery-confirmation and acknowledgment audit trail for hold-management platforms |
| [fincen](us/fincen/) | [build-boi-foreign-fincen](us/fincen/build-boi-foreign-fincen.md) | Convert beneficial-ownership data into a FinCEN BOI report; under the March 2025 rule only foreign reporting companies are obligated and the rule remains subject to litigation (verify current status) |
| [information-returns](us/information-returns/) | [build-1042-s-xml](us/information-returns/build-1042-s-xml.md) | Convert US-source payments to foreign persons into the IRS Form 1042-S e-file XML |
| [payments](us/payments/) | [build-nacha-ach-file](us/payments/build-nacha-ach-file.md) | Convert a payment batch into a NACHA-formatted ACH file (94-character fixed records) |
| [fatca](us/fatca/) | [build-fatca-8966-xml](us/fatca/build-fatca-8966-xml.md) | Convert account-holder data into the FATCA Form 8966 XML for IDES |
| [sales-tax](us/sales-tax/) | [build-state-sales-tax-return](us/sales-tax/build-state-sales-tax-return.md) | Convert sales data into a multi-jurisdiction state sales & use tax return dataset |
| [insurance](us/insurance/) | [build-naic-annual-statement](us/insurance/build-naic-annual-statement.md) | Convert a US insurer's statutory financials into the NAIC Annual/Quarterly Statement dataset — pages 2-4, Schedule T, blank selection, reconciliations |
| [insurance](us/insurance/) | [build-acord-xml](us/insurance/build-acord-xml.md) | Convert policy or claim (FNOL) data into an ACORD P&C/Surety XML message — SignonRq envelope, ClaimsNotificationAddRq/PolicyAddRq, parties, coverages, code lists |
| [regulatory](us/regulatory/) | [build-ffiec-call-report](us/regulatory/build-ffiec-call-report.md) | Convert a US bank's figures into the FFIEC 031/041/051 Call Report XBRL for the CDR — MDRM data points, Schedules RC/RI/RC-R, edits, reconciliation |
| [legal-disputes](us/legal-disputes/) | [build-early-data-assessment-report](us/legal-disputes/build-early-data-assessment-report.md) | Convert collection statistics into an Early Data Assessment (EDA) report — cull funnel, projected review population, cost model (JSON) |
| [legal-disputes](us/legal-disputes/) | [build-investigation-plan](us/legal-disputes/build-investigation-plan.md) | Convert allegation facts into a privileged internal investigation plan & scoping memo — scope, custodians, Upjohn protocol, timeline (Markdown) |
| [legal-disputes](us/legal-disputes/) | [build-investigation-chronology](us/legal-disputes/build-investigation-chronology.md) | Convert reviewed facts into a sourced investigation chronology — date, event, actors, Bates citation, issue tag, conflict flags (JSON) |
| [legal-disputes](us/legal-disputes/) | [build-interview-memo](us/legal-disputes/build-interview-memo.md) | Convert interview notes into a privileged witness interview memo — Upjohn warning, topics, summary, follow-ups (Markdown) |
| [legal-disputes](us/legal-disputes/) | [build-second-request-compliance-tracker](us/legal-disputes/build-second-request-compliance-tracker.md) | Convert an HSR Second Request into a compliance tracker — specs to custodians/search, productions, substantial-compliance checklist (JSON) |
| [legal-disputes](us/legal-disputes/) | [build-rfi-response-tracker](us/legal-disputes/build-rfi-response-tracker.md) | Convert a regulator's information requests into a response tracker — item, owner, due date, status, objections, production ref (CSV) |
| [legal-disputes](us/legal-disputes/) | [build-subpoena-response-index](us/legal-disputes/build-subpoena-response-index.md) | Convert a subpoena's document categories into a response index — scope/objection, search, responsive set, privilege withholds (CSV) |
| [data-protection](us/data-protection/) | [build-consumer-rights-request-log](us/data-protection/build-consumer-rights-request-log.md) | Convert consumer privacy requests into a multi-state rights-request log (CCPA/CPRA and peers) — type, statute, deadline, exemptions (CSV) |
| [legal-corporate](us/legal-corporate/) | [build-contract-abstract](us/legal-corporate/build-contract-abstract.md) | Convert a contract into a structured metadata abstract — parties, term/renewal, value, key clauses with clause references (JSON) |
| [legal-corporate](us/legal-corporate/) | [build-contract-review-issues-list](us/legal-corporate/build-contract-review-issues-list.md) | Convert a contract + playbook into a clause-by-clause issues list — deviation, risk rating, fallback position, redline note (JSON) |
| [legal-corporate](us/legal-corporate/) | [build-obligation-register](us/legal-corporate/build-obligation-register.md) | Convert executed contracts into an obligations & milestones register — obligation, owner, clause, due date, remedy/SLA (CSV) |
| [legal-corporate](us/legal-corporate/) | [build-ma-due-diligence-index](us/legal-corporate/build-ma-due-diligence-index.md) | Convert a data room into an M&A due-diligence index & red-flag list — documents by workstream, severity, impact, follow-ups (CSV) |
| [legal-corporate](us/legal-corporate/) | [build-disclosure-schedules](us/legal-corporate/build-disclosure-schedules.md) | Convert diligence findings into M&A disclosure schedules keyed to the reps & warranties — exceptions, supporting docs, explicit None (Markdown) |
| [legal-billing](us/legal-billing/) | [build-ocg-billing-exception-report](us/legal-billing/build-ocg-billing-exception-report.md) | Convert a LEDES invoice + OCG ruleset into a billing exception report — rate-cap/no-charge/block-billing flags, proposed adjustments (JSON) |
| [legal-billing](us/legal-billing/) | [build-matter-budget](us/legal-billing/build-matter-budget.md) | Convert a matter plan into a phased UTBMS budget — budgeted fees/hours by phase, actuals, estimate-at-completion, variance flags (JSON) |
| [legal-billing](us/legal-billing/) | [build-legal-spend-analytics](us/legal-billing/build-legal-spend-analytics.md) | Convert e-billing data into a legal spend analytics summary — spend by matter/firm/practice, blended rates, AFA mix, budget variance (JSON) |
| [legal-ops](us/legal-ops/) | [build-matter-intake-record](us/legal-ops/build-matter-intake-record.md) | Convert an intake request into a matter record — metadata, scope, risk/value flags, conflicts-check party list, routing/approval (JSON) |
| [legal-ops](us/legal-ops/) | [build-matter-status-report](us/legal-ops/build-matter-status-report.md) | Convert matter records into a status reporting dataset — status, phase, budget vs actual, next dates, risk per matter (CSV) |

---

### Czech Republic

| Category | Skill | Description |
|---|---|---|
| [einvoicing](czech/einvoicing/) | [generate-isdoc-xml](czech/einvoicing/generate-isdoc-xml.md) | Convert invoice data into a valid Czech ISDOC 6.0.1 invoice XML — party/line/tax mapping, IČO/DIČ handling, calculation rules, and a worked example |
| [social-security](czech/social-security/) | [build-cssz-pvpoj-xml](czech/social-security/build-cssz-pvpoj-xml.md) | Convert monthly payroll into a ČSSZ PVPOJ social-insurance summary XML (e-Podání) — employer IČO/variable symbol, assessment base, employer & employee premium, max base cap, sickness offsets, and a worked example (PVPOJ25 schema) |
| [vat](czech/vat/) | [build-dphdp3-xml](czech/vat/build-dphdp3-xml.md) | Convert a VAT ledger into a Czech VAT return (DPHDP3) XML for EPO / MOJE daně — domestic supplies by rate, intra-EU/reverse-charge self-assessment, deduction (full/partial/coefficient), liability (ř.64) or excess deduction (ř.65), control/recapitulative reconciliation |
| [financial-statements](czech/financial-statements/) | [build-cnb-esef-xhtml](czech/financial-statements/build-cnb-esef-xhtml.md) | Convert a consolidated IFRS annual report into ESEF Inline XBRL (XHTML + embedded XBRL) — primary-statement line-item tagging, note block-tagging, contexts (period + LEI), mandatory extension anchoring to the IFRS/ESEF taxonomy, calculation footing, for regulated-market disclosure (ČNB) |
| [social-security](czech/social-security/) | [build-cssz-onz-xml](czech/social-security/build-cssz-onz-xml.md) | Convert employee start/end events into a ČSSZ ONZ registration XML for e-Podání — employer IČO/variable symbol, employee rodné číslo (or foreign identifier), activity type, start/end dates, sickness-insurance participation, přihláška/odhláška/oprava actions, 8-day deadline |
| [vat](czech/vat/) | [build-dphkh1-xml](czech/vat/build-dphkh1-xml.md) | Convert transactional VAT data into the Czech VAT control statement (DPHKH1) XML for EPO / MOJE daně, reconciling with the DPHDP3 return |
| [corporate-tax](czech/corporate-tax/) | [build-dppdp-xml](czech/corporate-tax/build-dppdp-xml.md) | Convert a corporate-tax computation into the Czech corporate income tax return (DPPDP) XML for EPO / DIS+ |
| [withholding-tax](czech/withholding-tax/) | [build-vyuctsd-xml](czech/withholding-tax/build-vyuctsd-xml.md) | Convert annual withheld/advance income-tax data into the Czech withholding-tax statement (VYUCTSD) XML for EPO |
| [social-security](czech/social-security/) | [build-cssz-eldp-xml](czech/social-security/build-cssz-eldp-xml.md) | Convert annual per-employee pension data into the ČSSZ pension record sheet (ELDP) XML for e-Podání / ePortál |
| [social-security](czech/social-security/) | [build-zp-hoz-xml](czech/social-security/build-zp-hoz-xml.md) | Convert employee enrol/de-enrol events into the health-insurer bulk notification (HOZ) XML, electronic-only from 2026 |
| [intrastat](czech/intrastat/) | [build-intrastat-cz-xml](czech/intrastat/build-intrastat-cz-xml.md) | Convert intra-EU goods movements into a Czech Intrastat declaration (XML) for InstatOnline, with CN8 codes and arrivals/dispatches |
| [financial-statements](czech/financial-statements/) | [file-sbirka-listin-statements](czech/financial-statements/file-sbirka-listin-statements.md) | Submit approved financial statements to the Collection of Deeds (Sbírka listin) via data box / ePodatelna |
| [statistics](czech/statistics/) | [build-csu-danteweb-report](czech/statistics/build-csu-danteweb-report.md) | Convert business data into a mandatory ČSÚ statistical report via DANTE WEB / the 2026 Respondent Portal |
| [regulatory](czech/regulatory/) | [build-cnb-sdat-report](czech/regulatory/build-cnb-sdat-report.md) | Convert supervised-entity prudential/statistical data into a ČNB SDAT statement (XML) per the SDAT technical spec |

---

### Slovakia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](slovakia/einvoicing/) | [generate-en16931-ubl-xml](slovakia/einvoicing/generate-en16931-ubl-xml.md) | Convert invoice data into an EN 16931 UBL 2.1 invoice (Peppol BIS Billing 3.0) for IS EFA / Peppol — identifiers, party/line/tax mapping, calculation rules, and a worked example |
| [vat](slovakia/vat/) | [build-kvdph-xml](slovakia/vat/build-kvdph-xml.md) | Convert detailed VAT transactions into a Slovak VAT control statement (KVDPH) XML for Finančná správa — sections A.1/A.2/B.1/B.2/B.3/C/D, base+VAT per rate, aggregated simplified invoices, return reconciliation, and a worked example (KVDPHv25) |
| [vat](slovakia/vat/) | [build-dphv-xml](slovakia/vat/build-dphv-xml.md) | Convert a VAT ledger into a Slovak VAT return XML for eDane — output VAT by rate, intra-EU/reverse-charge self-assessment, deduction (full/proportional/coefficient), own tax liability or excess deduction, reconciled with KVDPH and SVDPH |
| [ubo](slovakia/ubo/) | [file-rpvs-ubo](slovakia/ubo/file-rpvs-ubo.md) | Convert partner & beneficial-owner data into a Register of Public Sector Partners (RPVS) filing — KÚV identification via ownership (>25%)/control with full-chain documentation, BO identity, public-official flag, verification document, filed via an authorised person (Act 315/2016) |
| [social-security](slovakia/social-security/) | [build-socpoist-rlfo-xml](slovakia/social-security/build-socpoist-rlfo-xml.md) | Convert hire/leave/change events into a Sociálna poisťovňa RLFO registration XML for e-Služby — employer IČO/odvodové číslo, employee rodné číslo/BIČ, insurance type & legal-relationship type (incl. DoVP/DoPČ/DoBPŠ), insurance start/end, NP/DP/PvN/GP/UP flags (v2026 schema, from 1.11.2025) |
| [vat](slovakia/vat/) | [build-svdph-xml](slovakia/vat/build-svdph-xml.md) | Convert intra-EU supply records into the Slovak recapitulative statement (SVDPH, SVDPHv20) XML filed to the Finančná správa via eDane, reconciled with the VAT return |
| [corporate-tax](slovakia/corporate-tax/) | [build-dppo-xml](slovakia/corporate-tax/build-dppo-xml.md) | Convert an annual CIT computation into the Slovak corporate income tax return (DPPO) XML filed to the Finančná správa via eDane |
| [intrastat](slovakia/intrastat/) | [build-intrastat-sk-xml](slovakia/intrastat/build-intrastat-sk-xml.md) | Convert intra-EU goods movements into the Slovak Intrastat-SK XML declaration (arrivals/dispatches, CN8) filed monthly to the Finančná správa for the Štatistický úrad SR |
| [social-security](slovakia/social-security/) | [build-socpoist-vpp-xml](slovakia/social-security/build-socpoist-vpp-xml.md) | Convert irregular and closed-period incomes into the Sociálna poisťovňa VPP (Výkaz poistného a príspevkov) XML statement filed via e-Služby |
| [health-insurance](slovakia/health-insurance/) | [build-zp-vpp-vszp-xml](slovakia/health-insurance/build-zp-vpp-vszp-xml.md) | Convert monthly payroll into the health-insurer premium advance statement (Výkaz preddavkov, Form 514) XML filed per insurer (VšZP/Dôvera/Union) via ePobočka |
| [health-insurance](slovakia/health-insurance/) | [build-zp-oznamenie-xml](slovakia/health-insurance/build-zp-oznamenie-xml.md) | Convert employee insurance start/end/change events into the health-insurer employer notification (Oznámenie zamestnávateľa) XML filed per insurer via ePobočka |
| [statistics](slovakia/statistics/) | [build-susr-statistical-report](slovakia/statistics/build-susr-statistical-report.md) | Convert business data into a mandatory ŠÚ SR statistical survey (štatistický výkaz) submitted electronically via zber.statistics.sk |
| [regulatory](slovakia/regulatory/) | [build-nbs-iscp-report](slovakia/regulatory/build-nbs-iscp-report.md) | Convert supervised-entity prudential/activity data into the prescribed NBS statement submitted through the IS SCP collection system |
| [financial-statements](slovakia/financial-statements/) | [build-nbs-esef-xhtml](slovakia/financial-statements/build-nbs-esef-xhtml.md) | Convert a consolidated IFRS annual report into an ESEF Inline XBRL (XHTML) document filed to NBS issuer supervision using the 2025 IFRS taxonomy |

---

### United Kingdom

| Category | Skill | Description |
|---|---|---|
| [mtd](uk/mtd/) | [build-mtd-vat-return-json](uk/mtd/build-mtd-vat-return-json.md) | Convert the nine VAT-return box figures into the JSON body for HMRC's MTD VAT API — field mapping, computed boxes, decimal rules, periodKey/finalised handling, and a worked example |
| [paye-rti](uk/paye-rti/) | [build-rti-fps-xml](uk/paye-rti/build-rti-fps-xml.md) | Convert a payroll run into the HMRC PAYE RTI Full Payment Submission (FPS) GovTalk XML — IRmark/EmpRefs envelope, per-employee pay/tax/NIC this-period and YTD, NI category and LEL/PT/UEL bands, starter/leaver handling, sent on or before payday |
| [corporation-tax](uk/corporation-tax/) | [generate-ct600-and-ixbrl-accounts](uk/corporation-tax/generate-ct600-and-ixbrl-accounts.md) | Convert accounts & computations into the HMRC Company Tax Return — CT600 + iXBRL accounts (FRC taxonomy) + iXBRL computations, PCTCT from accounting profit, capital allowances/losses, main/small-profits rate & marginal relief, R&D, and three-part reconciliation |
| [cis](uk/cis/) | [build-cis300-return-xml](uk/cis/build-cis300-return-xml.md) | Convert subcontractor payments into the HMRC CIS300 monthly return GovTalk XML — per-subcontractor gross payment, materials and deduction at 20%/30%/0% (verified/unverified/gross), verification numbers, monthly declarations, mandatory nil returns from 6 Apr 2026, due by the 19th |
| [mtd](uk/mtd/) | [build-mtd-itsa-quarterly-update-json](uk/mtd/build-mtd-itsa-quarterly-update-json.md) | Convert a business's cumulative income & expenses into the JSON body for HMRC's MTD for Income Tax quarterly update API — per business source (self-employment/property), standard or calendar quarter periods, category or consolidated expenses, GBP 2-dp, cumulative year-to-date basis, fraud-prevention headers, mandatory from 6 Apr 2026 over £50k |
| [mtd](uk/mtd/) | [build-mtd-itsa-final-declaration-json](uk/mtd/build-mtd-itsa-final-declaration-json.md) | Convert year-end figures into the MTD ITSA End of Period Statement and Final Declaration JSON over the HMRC MTD for Income Tax API |
| [vat](uk/vat/) | [build-ec-sales-list-vat101-ni](uk/vat/build-ec-sales-list-vat101-ni.md) | Convert Northern Ireland→EU B2B goods sales into the EC Sales List (VAT101) under the Windsor Framework, filed online/XML to HMRC |
| [pensions](uk/pensions/) | [build-pension-ae-papdis-file](uk/pensions/build-pension-ae-papdis-file.md) | Convert payroll contribution data into a PAPDIS CSV for the auto-enrolment pension provider under the TPR regime |
| [healthcare](uk/healthcare/) | [build-nhs-eps-prescription-message](uk/healthcare/build-nhs-eps-prescription-message.md) | Convert a prescription into an NHS Electronic Prescription Service (EPS) HL7/FHIR message (dm+d) routed via the NHS Spine |
| [intrastat](uk/intrastat/) | [build-intrastat-ni-declaration](uk/intrastat/build-intrastat-ni-declaration.md) | Convert NI↔EU goods movements into an Intrastat declaration (INSTAT, Notice 60) for HMRC uktradeinfo — Northern Ireland only |
| [regulatory](uk/regulatory/) | [generate-fca-regdata-xbrl](uk/regulatory/generate-fca-regdata-xbrl.md) | Convert prudential data into COREP/FINREP/PRA returns as XBRL (EBA Taxonomy DPM) for FCA RegData / BoE BEEDS |
| [legal-ediscovery](uk/legal-ediscovery/) | [build-pd31b-edq-form](uk/legal-ediscovery/build-pd31b-edq-form.md) | Convert a case ESI inventory into a completed Electronic Documents Questionnaire (CPR PD31B) for High Court / County Court disclosure |
| [legal-ediscovery](uk/legal-ediscovery/) | [build-ledes-1998b-uk-invoice](uk/legal-ediscovery/build-ledes-1998b-uk-invoice.md) | Convert UK solicitor time and expense entries into a LEDES 1998B fixed-layout e-billing file (UTBMS, GBP) |
| [legal-ediscovery](uk/legal-ediscovery/) | [generate-litigation-hold-uk](uk/legal-ediscovery/generate-litigation-hold-uk.md) | Convert matter facts and a custodian list into a UK litigation hold notice aligned with CPR PD57AD (Business & Property Courts) / PD31A |
| [legal-ediscovery](uk/legal-ediscovery/) | [build-extended-disclosure-models-draft](uk/legal-ediscovery/build-extended-disclosure-models-draft.md) | Convert the Issues for Disclosure and agreed search parameters into a draft Extended Disclosure order specifying Models A–E per CPR PD57AD |
| [companies-house](uk/companies-house/) | [file-companies-house-ixbrl-accounts](uk/companies-house/file-companies-house-ixbrl-accounts.md) | Convert company accounts into iXBRL (FRC taxonomy) filed to Companies House, reusing the CT600 iXBRL accounts |
| [trusts](uk/trusts/) | [register-trust-trs](uk/trusts/register-trust-trs.md) | Convert trust details (trustees, settlor, beneficiaries, assets) into an HMRC Trust Registration Service (TRS) registration or update |
| [paye-rti](uk/paye-rti/) | [build-p11d-expenses-benefits](uk/paye-rti/build-p11d-expenses-benefits.md) | Convert employee benefits data into HMRC P11D / P11D(b) submission XML |
| [payments](uk/payments/) | [build-bacs-standard18-file](uk/payments/build-bacs-standard18-file.md) | Convert a payment run into a Bacs Standard 18 file (Bacstel-IP) |
| [insurance](uk/insurance/) | [build-solvency-uk-qrt-xbrl](uk/insurance/build-solvency-uk-qrt-xbrl.md) | Convert a UK insurer's prudential figures into a Solvency UK / National Specific Template XBRL return (Bank of England taxonomy) for BEEDS/RegData |
| [insurance](uk/insurance/) | [build-ipt-return](uk/insurance/build-ipt-return.md) | Convert premium ledgers into the HMRC Insurance Premium Tax return (IPT100) — standard 12% / higher 20% splits, exemptions, accounting basis, net IPT payable |
| [data-protection](uk/data-protection/) | [build-dsar-response-log](uk/data-protection/build-dsar-response-log.md) | Convert a subject access request into a DSAR response & disclosure log — identity verification, search scope, disclose/redact/withhold, exemptions, one-month deadline (JSON) |
| [data-protection](uk/data-protection/) | [build-ropa-register](uk/data-protection/build-ropa-register.md) | Convert processing data into a UK GDPR Article 30 ROPA register — role, purposes, lawful basis, categories, recipients, transfers (IDTA), retention, TOMs (CSV) |
| [data-protection](uk/data-protection/) | [build-gdpr-breach-notification](uk/data-protection/build-gdpr-breach-notification.md) | Convert breach facts into the UK GDPR Art. 33/34 notification datasets — ICO notification, categories/numbers, consequences, measures, 72-hour clock (JSON) |
| [data-protection](uk/data-protection/) | [build-dpia](uk/data-protection/build-dpia.md) | Convert a processing description into a UK GDPR DPIA — necessity & proportionality, risks, mitigations, Art. 36 ICO consultation trigger (JSON) |
| [data-protection](uk/data-protection/) | [build-data-map-inventory](uk/data-protection/build-data-map-inventory.md) | Convert system inputs into a UK GDPR personal data inventory / data map — categories, lawful basis, flows, transfers, retention (CSV) |
| [legal-corporate](uk/legal-corporate/) | [build-contract-abstract](uk/legal-corporate/build-contract-abstract.md) | Convert a contract into a structured metadata abstract — parties, term/renewal, value, key clauses with clause references (JSON) |
| [legal-corporate](uk/legal-corporate/) | [build-contract-review-issues-list](uk/legal-corporate/build-contract-review-issues-list.md) | Convert a contract + playbook into a clause-by-clause issues list — deviation, risk rating, fallback position, redline note (JSON) |
| [legal-corporate](uk/legal-corporate/) | [build-obligation-register](uk/legal-corporate/build-obligation-register.md) | Convert executed contracts into an obligations & milestones register — obligation, owner, clause, due date, remedy/SLA (CSV) |
| [legal-corporate](uk/legal-corporate/) | [build-ma-due-diligence-index](uk/legal-corporate/build-ma-due-diligence-index.md) | Convert a data room into an M&A due-diligence index & red-flag list — documents by workstream, severity, impact, follow-ups (CSV) |
| [legal-billing](uk/legal-billing/) | [build-ocg-billing-exception-report](uk/legal-billing/build-ocg-billing-exception-report.md) | Convert a LEDES invoice + OCG ruleset into a billing exception report — rate-cap/no-charge/block-billing flags, proposed adjustments (JSON) |
| [legal-billing](uk/legal-billing/) | [build-matter-budget](uk/legal-billing/build-matter-budget.md) | Convert a matter plan into a phased UTBMS budget — budgeted fees/hours by phase, fees-to-date, estimate-at-completion, variance flags (JSON) |
| [legal-billing](uk/legal-billing/) | [build-legal-spend-analytics](uk/legal-billing/build-legal-spend-analytics.md) | Convert e-billing data into a legal spend analytics summary — spend by matter/firm/practice, blended rates, AFA mix, budget variance (JSON) |
| [legal-ops](uk/legal-ops/) | [build-matter-intake-record](uk/legal-ops/build-matter-intake-record.md) | Convert an intake request into a matter record — metadata, scope, risk/value flags, SRA conflicts-check party list, routing/approval (JSON) |
| [legal-ops](uk/legal-ops/) | [build-matter-status-report](uk/legal-ops/build-matter-status-report.md) | Convert matter records into a status reporting dataset — status, phase, budget vs actual, next dates, risk per matter (CSV) |
| [legal-disputes](uk/legal-disputes/) | [build-early-data-assessment-report](uk/legal-disputes/build-early-data-assessment-report.md) | Convert collection statistics into an Early Data Assessment (EDA) report for CPR PD57AD — cull funnel, review population, cost model (JSON) |
| [legal-disputes](uk/legal-disputes/) | [build-investigation-chronology](uk/legal-disputes/build-investigation-chronology.md) | Convert reviewed facts into a sourced investigation chronology — date, event, actors, disclosure citation, issue tag, conflict flags (JSON) |
| [legal-disputes](uk/legal-disputes/) | [build-rfi-response-tracker](uk/legal-disputes/build-rfi-response-tracker.md) | Convert a UK regulator's requests (FCA/CMA/ICO/SFO) into a response tracker — item, owner, due date, status, objections/privilege, reference (CSV) |

---

### Germany

| Category | Skill | Description |
|---|---|---|
| [einvoicing](germany/einvoicing/) | [generate-xrechnung-xml](germany/einvoicing/generate-xrechnung-xml.md) | Convert invoice data into an EN 16931 XRechnung (UN/CEFACT CII) XML — BT-mapped fields, VAT category codes, totals rules, and a worked example ready for KoSIT validation |
| [vat](germany/vat/) | [generate-umsatzsteuervoranmeldung-xml](germany/vat/generate-umsatzsteuervoranmeldung-xml.md) | Convert periodic VAT figures into the Umsatzsteuer-Voranmeldung (UStVA) ELSTER XML via ERiC — Kennzahlen mapping (Kz 81/86/66/83), §13b reverse charge, intra-EU acquisitions, Dauerfristverlängerung, and a worked example |
| [social-security](germany/social-security/) | [build-deuev-sv-meldung-datensatz](germany/social-security/build-deuev-sv-meldung-datensatz.md) | Convert employee master/wage data into a DEÜV SV-Meldung (DSME/DBME) dataset for the GKV data centre — Meldegrund, contribution/person/occupation keys, contribution-relevant pay to the ceiling, KENNZRK removed 1.1.2025, encrypted transmission |
| [vat](germany/vat/) | [generate-zusammenfassende-meldung-xml](germany/vat/generate-zusammenfassende-meldung-xml.md) | Convert intra-EU B2B sales into the Zusammenfassende Meldung (EC Sales List) ELSTER XML to the BZSt — one line per customer per type (goods / §3a Abs.2 services / triangular), USt-IdNr./VIES validation, whole-euro values, UStVA reconciliation |
| [financial-statements](germany/financial-statements/) | [generate-e-bilanz-xbrl](germany/financial-statements/generate-e-bilanz-xbrl.md) | Convert the tax balance sheet & P&L into an E-Bilanz XBRL filing (§ 5b EStG) via ELSTER/ERiC — HGB Kerntaxonomie, GCD identification, Bilanz/GuV/Überleitungsrechnung, mandatory Mussfelder (NIL where empty), required granularity, balance check, and ERiC validation |
| [social-security](germany/social-security/) | [build-beitragsnachweis-datensatz](germany/social-security/build-beitragsnachweis-datensatz.md) | Convert monthly payroll totals into a Beitragsnachweis (DSBD) to the health fund — Beitragsgruppenschlüssel (KV/RV/AV/PV) amounts to the Beitragsbemessungsgrenze, PV childless surcharge, U1/U2 and Insolvenzgeldumlage, Fälligkeit on the third-last banking day, Ist/Schätzbeitrag, reconciled to DEÜV (BW02 v13 from 1.1.2026) |
| [vat](germany/vat/) | [generate-umsatzsteuer-jahreserklaerung-xml](germany/vat/generate-umsatzsteuer-jahreserklaerung-xml.md) | Assemble the annual VAT return (Umsatzsteuer-Jahreserklärung) as ELSTER XML, reconciled with the year's periodic UStVA filings |
| [payroll](germany/payroll/) | [build-elstam-anmeldung-xml](germany/payroll/build-elstam-anmeldung-xml.md) | Build the ELStAM employer registration/deregistration (An-/Abmeldung) as ELSTER XML to retrieve electronic wage-tax deduction features |
| [healthcare](germany/healthcare/) | [build-eau-anfrage](germany/healthcare/build-eau-anfrage.md) | Build the employer's eAU retrieval request (Arbeitgeberabruf) sent over KIM/TI to pull the electronic sick-note dataset from the health insurer |
| [healthcare](germany/healthcare/) | [build-erezept-fhir-bundle](germany/healthcare/build-erezept-fhir-bundle.md) | Build an e-prescription HL7 FHIR Bundle on the gematik/KBV eRezept profiles, signed and transmitted over the Telematikinfrastruktur |
| [intrastat](germany/intrastat/) | [build-intrastat-idev-meldung](germany/intrastat/build-intrastat-idev-meldung.md) | Build the Intrastat (Intrahandelsstatistik) declaration in INSTAT format for arrivals and dispatches, filed to Destatis via IDEV |
| [legal-ediscovery](germany/legal-ediscovery/) | [build-gobd-index-xml](germany/legal-ediscovery/build-gobd-index-xml.md) | Build a GoBD Z3 data-access export (index.xml plus original records in a ZIP) for tax-audit and litigation-hold readiness |
| [legal-ediscovery](germany/legal-ediscovery/) | [build-dsgvo-ediscovery-impact-assessment](germany/legal-ediscovery/build-dsgvo-ediscovery-impact-assessment.md) | Build a structured DSGVO lawfulness assessment (Art. 6 basis, Art. 49 transfer derogations, minimisation) for a foreign discovery request |
| [dac7](germany/dac7/) | [build-dac7-dip-xml](germany/dac7/build-dac7-dip-xml.md) | Build the DAC7 platform-operator report (PStTG) as DIP-XML from digital-platform seller and transaction data, filed to the BZSt |
| [aml](germany/aml/) | [file-goaml-verdachtsmeldung-xml](germany/aml/file-goaml-verdachtsmeldung-xml.md) | Build a suspicious-activity report (Verdachtsmeldung/STR) as goAML XML for filing to the German FIU |
| [insurance](germany/insurance/) | [build-versicherungsteuer-anmeldung](germany/insurance/build-versicherungsteuer-anmeldung.md) | Convert insurer premium data into the Versicherungsteuer-Anmeldung as ELSTER XML (via ERiC to the BZSt) — 19% / reduced rates, exemptions, Feuerschutzsteuer, self-assessed tax |
| [data-protection](germany/data-protection/) | [build-ropa-register](germany/data-protection/build-ropa-register.md) | Convert processing data into the GDPR Art. 30 Verzeichnis von Verarbeitungstätigkeiten — role, purposes, Rechtsgrundlage, categories, transfers, Löschfristen, TOM (CSV) |
| [data-protection](germany/data-protection/) | [build-gdpr-breach-notification](germany/data-protection/build-gdpr-breach-notification.md) | Convert breach facts into the GDPR Art. 33/34 Datenpanne notification — competent Aufsichtsbehörde (Land/BfDI), categories/numbers, measures, 72-hour clock (JSON) |
| [data-protection](germany/data-protection/) | [build-dpia](germany/data-protection/build-dpia.md) | Convert a processing description into a GDPR Datenschutz-Folgenabschätzung (DSFA) — Erforderlichkeit/Verhältnismäßigkeit, risks, mitigations, Art. 36 trigger (JSON) |
| [data-protection](germany/data-protection/) | [build-data-map-inventory](germany/data-protection/build-data-map-inventory.md) | Convert system inputs into a personal data inventory / Datenflussanalyse — categories, Rechtsgrundlage, flows, transfers, Löschfristen (CSV) |
| [data-protection](germany/data-protection/) | [build-dsar-response-log](germany/data-protection/build-dsar-response-log.md) | Convert an Auskunftsersuchen into a GDPR Art. 15 response workflow & disclosure log — verification, decisions, Art. 15(4)/BDSG limitations, one-month deadline (JSON) |

---

### France

| Category | Skill | Description |
|---|---|---|
| [einvoicing](france/einvoicing/) | [generate-facturx-xml](france/einvoicing/generate-facturx-xml.md) | Convert invoice data into the Factur-X (UN/CEFACT CII) XML payload — profile identifiers, SIREN/SIRET and VAT mapping, totals rules, and a worked example ready for EN 16931 validation and PDP routing |
| [social-security](france/social-security/) | [build-dsn-mensuelle-neodes](france/social-security/build-dsn-mensuelle-neodes.md) | Convert monthly payroll into the Déclaration Sociale Nominative (DSN) NEODeS file for net-entreprises — S10/S20/S21 blocks, NIR/NTT identification, bases & cotisations, Prélèvement à la source, Montant Net Social, organisme payment block, and a worked example |
| [vat](france/vat/) | [generate-ca3-edi-tva](france/vat/generate-ca3-edi-tva.md) | Convert VAT figures into the CA3 VAT return via the DGFiP EDI-TVA (EDIFACT) channel — output VAT by rate (20/10/5,5/2,1%), intra-EU autoliquidation, deductible VAT (immobilisations vs biens & services), coefficient de déduction, TVA nette due or crédit de TVA |
| [ubo](france/ubo/) | [build-rbe-declaration-inpi](france/ubo/build-rbe-declaration-inpi.md) | Convert an ownership structure into a registre des bénéficiaires effectifs (RBE) declaration filed to the INPI via the Guichet unique — >25% capital/voting or control tests, indirect-chain tracing, BO identity and modalités du contrôle, représentant-légal fallback, 30-day updates |
| [healthcare](france/healthcare/) | [build-fse-b2-sesam-vitale](france/healthcare/build-fse-b2-sesam-vitale.md) | Convert a care act into a Feuille de Soins Électronique (FSE) in Norme B2 inter-régime for SESAM-Vitale teletransmission to the Assurance Maladie — assuré NIR+rang via Carte Vitale, PS RPPS/FINESS, CCAM/NGAP acts, taux de remboursement, part AMO/AMC, ticket modérateur & franchises, tiers payant, SCOR pieces, NOEMIE-ready |
| [social-security](france/social-security/) | [build-pasrau-declaration](france/social-security/build-pasrau-declaration.md) | Convert withholding on non-DSN income (pensions, replacement & non-salary income) into a monthly PASRAU declaration for net-entreprises (DGFiP) — NEODeS S10/S20/S21 blocks, beneficiaries by NIR (or temporary NTT), taux (personnalisé via CRM/default grille/forfaitaire), assiette & montant prélevé, DGFiP payment block = Σ withholdings |
| [vat](france/vat/) | [build-ertva-recapitulative](france/vat/build-ertva-recapitulative.md) | Assemble intra-EU B2B supplies into the état récapitulatif TVA (ERTVA) filed to the DGDDI via DEBWEB2 |
| [healthcare](france/healthcare/) | [parse-noemie-retour](france/healthcare/parse-noemie-retour.md) | Parse a NOEMIE 580 (RSP) return from the Assurance Maladie into payment/rejection reconciliation data matched to the FSE B2 |
| [healthcare](france/healthcare/) | [build-dmp-vsm-cda](france/healthcare/build-dmp-vsm-cda.md) | Build a patient Volet de Synthèse Médicale (VSM) as an HL7 CDA R2 (CI-SIS, INS-i) for the DMP in Mon espace santé |
| [regulatory](france/regulatory/) | [generate-acpr-ruba-xbrl](france/regulatory/generate-acpr-ruba-xbrl.md) | Convert prudential banking data into RUBA XBRL (with COREP/FINREP/AnaCredit) filed to the ACPR via OneGate |
| [einvoicing](france/einvoicing/) | [build-france-ereporting-transaction-data](france/einvoicing/build-france-ereporting-transaction-data.md) | Assemble B2C/B2B-international transaction and payment data into e-reporting transmitted to the DGFiP through a certified PDP |
| [einvoicing](france/einvoicing/) | [build-france-einvoice-ubl-for-pdp](france/einvoicing/build-france-einvoice-ubl-for-pdp.md) | Build an EN 16931 e-invoice (UBL 2.1 / CII / Factur-X) routed through a certified PDP in the Y-model reform |
| [financial-tax](france/financial-tax/) | [build-ttf-declaration](france/financial-tax/build-ttf-declaration.md) | Convert securities-transaction data into the French TTF return — in-scope French equities (>€1bn), 0.3% base after intraday netting, exemptions |

---

### Japan

| Category | Skill | Description |
|---|---|---|
| [qualified-invoice](japan/qualified-invoice/) | [generate-jp-pint-invoice-xml](japan/qualified-invoice/generate-jp-pint-invoice-xml.md) | Convert invoice data into a JP PINT (Peppol/UBL) qualified-invoice XML — registration number (T+13), 10%/8% per-rate subtotals, zero-decimal JPY rules, and a worked example |
| [disclosure](japan/disclosure/) | [build-edinet-xbrl](japan/disclosure/build-edinet-xbrl.md) | Convert financial statements into FSA EDINET Inline XBRL — EDINET taxonomy (JGAAP/IFRS) tagging, facts/contexts (period + EDINET code)/units (JPY)/dimensions (consolidated vs non-consolidated), scale/decimals, calculation footing, cover items, and a worked 有価証券報告書 example |
| [tax](japan/tax/) | [build-shohizei-etax-xml](japan/tax/build-shohizei-etax-xml.md) | Convert sales/purchase ledgers into the Consumption Tax & Local Consumption Tax return (e-Tax XML) — taxable sales by rate (10%/8%), input-tax credit under the qualified-invoice system (general/簡易課税/2割特例), local tax = national × 22/78, and a worked example |
| [social-security](japan/social-security/) | [build-shakai-hoken-egov](japan/social-security/build-shakai-hoken-egov.md) | Convert employee data into 社会保険 (health + pension) notifications via e-Gov (GビズID) — 資格取得/資格喪失/算定基礎/月額変更/賞与 forms, 基礎年金番号/マイナンバー identification, 標準報酬月額 grade derivation, 5-day acquisition deadline, dependents, and a worked example |
| [healthcare](japan/healthcare/) | [build-iryo-receipt-uke](japan/healthcare/build-iryo-receipt-uke.md) | Convert monthly clinical encounters into an electronic レセプト (診療報酬明細書) .UKE CSV for online claims to 支払基金/国保連 — RECEIPTC/D/S per 医科/歯科/調剤, IR/RE/HO/KO/SI/IY/TO/CO/SY records, 保険者番号, 点数×回数 (¥10/point), 給付割合 & 一部負担金, master codes, due by the 10th |
| [tax](japan/tax/) | [build-houtei-chosho-xml](japan/tax/build-houtei-chosho-xml.md) | Assemble Japanese statutory payment records (法定調書) and their summary table (合計表) in NTA e-Tax XML for annual electronic filing |
| [social-security](japan/social-security/) | [build-roudou-hoken-egov](japan/social-security/build-roudou-hoken-egov.md) | Build the labour-insurance annual declaration (労働保険 年度更新: 確定・概算保険料) for MHLW submission via e-Gov (GビズID) as API XML/CSV |
| [payroll](japan/payroll/) | [build-nenmatsu-chosei](japan/payroll/build-nenmatsu-chosei.md) | Convert year-end-adjustment (年末調整) results into employee withholding slips (源泉徴収票) and municipal 給与支払報告書 via e-Tax and eLTAX |
| [statistics](japan/statistics/) | [build-estat-statistics](japan/statistics/build-estat-statistics.md) | Convert business operational data into a mandatory government statistical survey return for the e-Stat online survey portal (政府統計オンライン調査) |

---

### United Arab Emirates

| Category | Skill | Description |
|---|---|---|
| [einvoicing](uae/einvoicing/) | [generate-pint-ae-invoice-xml](uae/einvoicing/generate-pint-ae-invoice-xml.md) | Convert invoice data into a PINT AE (Peppol/UBL) invoice XML for the 5-corner (DCTCE) model — TRN handling, VAT category codes, calculation rules, and a worked example |
| [payroll](uae/payroll/) | [build-wps-sif](uae/payroll/build-wps-sif.md) | Convert monthly payroll into a UAE Wage Protection System Salary Information File (SIF) — EDR employee records + SCR control record, MOHRE establishment/employee IDs, bank routing/IBAN, fixed+variable components, SCR↔EDR reconciliation, agent submission, and a worked example |
| [vat](uae/vat/) | [file-vat-return-emaratax](uae/vat/file-vat-return-emaratax.md) | Convert sales/purchase VAT data into the UAE VAT 201 return via FTA EmaraTax — standard-rated supplies by Emirate at 5%, zero-rated/exempt, reverse-charge & customs-linked imports, recoverable input VAT with apportionment, net VAT payable/refundable, and a worked example |
| [aml](uae/aml/) | [build-goaml-str-xml](uae/aml/build-goaml-str-xml.md) | Convert a suspicious-activity case into a goAML STR/SAR XML for the UAE FIU (CBUAE) — STR transaction blocks vs SAR activity blocks, full party/account/entity identification, grounds-for-suspicion narrative, AED amounts, no-tipping-off, and schema validation before portal upload |
| [healthcare](uae/healthcare/) | [build-doh-shafafiya-xml](uae/healthcare/build-doh-shafafiya-xml.md) | Convert an Abu Dhabi clinical encounter into a DoH Shafafiya Claim.Submission XML — Sender/Receiver IDs, claim member/payer/provider & Emirates ID, Gross/PatientShare/Net, ICD-10-CM diagnoses, CPT/HCPCS/drug activities, prior authorisation, RecordCount, reconciled against Remittance.Advice |
| [einvoicing](uae/einvoicing/) | [build-uae-einvoice-pint-ae-5corner](uae/einvoicing/build-uae-einvoice-pint-ae-5corner.md) | Route a PINT AE e-invoice through an accredited ASP under the Peppol 5-corner CTC model so it reaches both the buyer and the FTA (Ministerial Decisions 243 & 244 of 2025) |
| [payroll](uae/payroll/) | [build-gpssa-pension-file](uae/payroll/build-gpssa-pension-file.md) | Convert UAE/GCC-national payroll into the monthly GPSSA pension and social-security contribution file with employee/employer/government shares |
| [healthcare](uae/healthcare/) | [build-eprescription-eclaim](uae/healthcare/build-eprescription-eclaim.md) | Convert a clinical prescription into a Dubai eClaimLink ePrescription XML coded with the Dubai Drug Code (DDC) and ICD-10-CM |
| [esr](uae/esr/) | [file-esr-notification-report](uae/esr/file-esr-notification-report.md) | Turn relevant-activity and income data into the Economic Substance Regulations Notification and Substance Report for the MoF ESR Portal |
| [ubo](uae/ubo/) | [file-ubo-declaration](uae/ubo/file-ubo-declaration.md) | Turn an ownership structure into a UAE Ultimate Beneficial Owner declaration and registers under Cabinet Resolution 109 of 2023 |
| [legal-arbitration](uae/legal-arbitration/) | [build-difc-diac-disclosure-index](uae/legal-arbitration/build-difc-diac-disclosure-index.md) | Turn a document collection into a DIFC/DIAC arbitration disclosure index (PDF/A documents plus a metadata CSV) per the IBA Rules on Taking of Evidence 2020 |
| [legal-arbitration](uae/legal-arbitration/) | [build-ledes-billing-uae](uae/legal-arbitration/build-ledes-billing-uae.md) | Turn UAE legal time and expenses into a LEDES 1998B fixed-layout e-billing invoice coded with UTBMS, in USD or AED |

---

### Hungary

| Category | Skill | Description |
|---|---|---|
| [online-szamla](hungary/online-szamla/) | [build-nav-online-invoice-xml](hungary/online-szamla/build-nav-online-invoice-xml.md) | Convert invoice data into the NAV Online Invoice 3.0 invoiceData XML — tax-number splitting, line/summary mapping, decimal-fraction VAT rates, and a worked example ready to base64-encode and report |
| [vat](hungary/vat/) | [build-nav-2565a-xml](hungary/vat/build-nav-2565a-xml.md) | Convert VAT ledger figures into the Hungarian VAT return (NAV 2565A, ÁNYK → eÁFA) — output VAT per rate (27%/18%/5%), deductible input VAT, reverse-charge & intra-EU, payable/reclaimable settlement, M-sheet & Online Számla consistency, and a worked example |
| [social-security](hungary/social-security/) | [build-nav-08-xml](hungary/social-security/build-nav-08-xml.md) | Convert monthly payroll into the NAV form 08 declaration XML (ÁNYK) — per-employee (nominative) withheld SZJA, employee TB contribution, and employer szocho by adóazonosító/TAJ, allowances, detail↔main-sheet reconciliation, and a worked example |
| [vat](hungary/vat/) | [build-nav-2565m-xml](hungary/vat/build-nav-2565m-xml.md) | Convert itemized domestic purchase invoices with deducted VAT into the M-sheet (belföldi összesítő / 2565M) annex to the 2565A VAT return for ÁNYK (→ eÁFA) — per invoice supplier adószám, invoice number, adóalap & deductible VAT, modification handling, reconciliation to 2565A and Online Számla (no itemisation threshold) |
| [vat](hungary/vat/) | [build-nav-eafa-m2m-xml](hungary/vat/build-nav-eafa-m2m-xml.md) | Convert a period's VAT ledger into an eÁFA machine-to-machine (M2M) VAT submission XML for NAV |
| [ekaer](hungary/ekaer/) | [build-ekaer-xml](hungary/ekaer/build-ekaer-xml.md) | Convert a road transport of risky goods into an EKÁER notification XML for NAV's road-transport control system |
| [social-security](hungary/social-security/) | [build-nav-t1041-xml](hungary/social-security/build-nav-t1041-xml.md) | Convert employee insurance enrolment/exit events into the NAV T1041 insurance-registration notification XML |
| [healthcare](hungary/healthcare/) | [build-eeszt-erecept-record](hungary/healthcare/build-eeszt-erecept-record.md) | Convert a prescriber's medication order into an eRecept/eVény prescription event recorded in the EESZT |
| [healthcare](hungary/healthcare/) | [build-eeszt-event-record](hungary/healthcare/build-eeszt-event-record.md) | Convert a clinical encounter into an EESZT reportable medical event (egészségügyi esemény) for the central EHR |
| [healthcare](hungary/healthcare/) | [build-neak-reimbursement-claim](hungary/healthcare/build-neak-reimbursement-claim.md) | Convert dispensing/treatment data into a NEAK subsidy/reimbursement (támogatási/finanszírozási) claim |
| [statistics](hungary/statistics/) | [build-ksh-elektra-osap](hungary/statistics/build-ksh-elektra-osap.md) | Convert business data into a mandatory OSAP statistical questionnaire (CSV/dataXML) for KSH via KSH-ELEKTRA/iFORM |
| [regulatory](hungary/regulatory/) | [build-mnb-supervisory-report](hungary/regulatory/build-mnb-supervisory-report.md) | Convert supervised-entity data into a statement-specific MNB supervisory report in structured XML/XBRL |
| [financial-statements](hungary/financial-statements/) | [build-mnb-esef-xhtml](hungary/financial-statements/build-mnb-esef-xhtml.md) | Convert a consolidated IFRS annual report into an ESEF Inline XBRL (XHTML) report for MNB/BSE issuer disclosure |

---

### India

| Category | Skill | Description |
|---|---|---|
| [einvoicing](india/einvoicing/) | [generate-gst-einvoice-irn-json](india/einvoicing/generate-gst-einvoice-irn-json.md) | Convert invoice data into the IRP e-invoice JSON to obtain an IRN + signed QR |
| [gst](india/gst/) | [build-gstr1-json](india/gst/build-gstr1-json.md) | Convert sales data into the GSTR-1 offline-utility JSON |
| [gst](india/gst/) | [build-gstr3b-json](india/gst/build-gstr3b-json.md) | Convert summary GST figures into the GSTR-3B JSON |
| [eway](india/eway/) | [build-eway-bill-json](india/eway/build-eway-bill-json.md) | Convert consignment data into the E-Way Bill JSON |
| [tds](india/tds/) | [build-tds-return-26q-24q-fvu](india/tds/build-tds-return-26q-24q-fvu.md) | Convert TDS deduction data into the quarterly TDS return FVU |
| [payroll](india/payroll/) | [build-epf-ecr-text](india/payroll/build-epf-ecr-text.md) | Convert payroll into the EPFO ECR text file |
| [payroll](india/payroll/) | [build-esic-return-csv](india/payroll/build-esic-return-csv.md) | Convert payroll into the ESIC monthly contribution file |
| [gst](india/gst/) | [build-gstr9-json](india/gst/build-gstr9-json.md) | Convert the year's GST data into the GSTR-9 annual return JSON |
| [gst](india/gst/) | [reconcile-gstr2b-itc](india/gst/reconcile-gstr2b-itc.md) | Reconcile a GSTR-2B JSON against the purchase register into an ITC reconciliation report |
| [tax](india/tax/) | [build-form16](india/tax/build-form16.md) | Convert annual payroll and investment proofs into Form 16 Part B figures (JSON) |
| [financial-statements](india/financial-statements/) | [build-mca-aoc4-xbrl](india/financial-statements/build-mca-aoc4-xbrl.md) | Convert annual accounts into the MCA AOC-4 XBRL instance (C&I/Ind-AS taxonomy) for the RoC — balance sheet/P&L/notes tagging, MCA21 validation |
| [payments](india/payments/) | [build-nach-mandate-file](india/payments/build-nach-mandate-file.md) | Convert a recurring-collection batch into an NPCI NACH ACH Debit fixed-width file — header/detail/trailer, UMRN mandates, IFSC, amounts in paise |
| [aml](india/aml/) | [build-fiu-ind-str-xml](india/aml/build-fiu-ind-str-xml.md) | Convert a flagged case into a FIU-IND report (STR/CTR) in FINnet XML — reporting entity, accounts, transactions, parties, grounds of suspicion |
| [legal-ediscovery](india/legal-ediscovery/) | [build-ledes-1998b-billing](india/legal-ediscovery/build-ledes-1998b-billing.md) | Convert Indian firm time entries into a LEDES 1998B e-billing file — INR amounts, GST (forward/reverse charge), UTBMS codes, invoice reconciliation |

---

### Brazil

| Category | Skill | Description |
|---|---|---|
| [einvoicing](brazil/einvoicing/) | [generate-nfe-xml](brazil/einvoicing/generate-nfe-xml.md) | Convert sale data into the SEFAZ NF-e modelo 55 XML and obtain authorization |
| [einvoicing](brazil/einvoicing/) | [generate-nfse-padrao-nacional-xml](brazil/einvoicing/generate-nfse-padrao-nacional-xml.md) | Convert a service invoice into the national-standard NFS-e via the DPS sent to the ADN |
| [sped](brazil/sped/) | [build-sped-efd-icms-ipi](brazil/sped/build-sped-efd-icms-ipi.md) | Convert fiscal bookkeeping into the EFD ICMS/IPI text file |
| [sped](brazil/sped/) | [build-sped-efd-contribuicoes](brazil/sped/build-sped-efd-contribuicoes.md) | Convert revenue and credit data into the EFD-Contribuições text file |
| [payroll](brazil/payroll/) | [build-esocial-event-xml](brazil/payroll/build-esocial-event-xml.md) | Convert payroll/labor data into an eSocial event XML |
| [payroll](brazil/payroll/) | [build-efd-reinf-r2010-xml](brazil/payroll/build-efd-reinf-r2010-xml.md) | Convert withholding/service data into an EFD-Reinf event XML |
| [tax](brazil/tax/) | [build-dctfweb](brazil/tax/build-dctfweb.md) | Convert consolidated debits into the DCTFWeb declaration and generate the DARF |
| [payments](brazil/payments/) | [build-cnab240-file](brazil/payments/build-cnab240-file.md) | Convert a payment/boleto-collection batch into a FEBRABAN CNAB 240 file — 240-position header/batch/segment/trailer records, segments A/B/J/O/P/Q |

---

### Mexico

| Category | Skill | Description |
|---|---|---|
| [einvoicing](mexico/einvoicing/) | [generate-cfdi-40-xml](mexico/einvoicing/generate-cfdi-40-xml.md) | Convert a sale into a CFDI 4.0 Comprobante XML stamped by a PAC |
| [payroll](mexico/payroll/) | [generate-cfdi-nomina-xml](mexico/payroll/generate-cfdi-nomina-xml.md) | Convert a payroll run into a CFDI 4.0 with the Nómina 1.2 complemento, stamped by a PAC |
| [logistics](mexico/logistics/) | [generate-cfdi-carta-porte-xml](mexico/logistics/generate-cfdi-carta-porte-xml.md) | Convert a goods-transport movement into a CFDI with the Carta Porte 3.1 complemento, stamped by a PAC |
| [vat](mexico/vat/) | [build-diot-batch](mexico/vat/build-diot-batch.md) | Convert third-party operations into the DIOT batch file uploaded to the SAT portal |
| [accounting](mexico/accounting/) | [build-contabilidad-electronica-xml](mexico/accounting/build-contabilidad-electronica-xml.md) | Convert the ledger into the SAT Contabilidad Electrónica XML deliverables |
| [einvoicing](mexico/einvoicing/) | [generate-cfdi-retenciones-xml](mexico/einvoicing/generate-cfdi-retenciones-xml.md) | Convert withholdings into the CFDI de Retenciones e información de pagos XML, stamped by a PAC |

---

### Italy

| Category | Skill | Description |
|---|---|---|
| [einvoicing](italy/einvoicing/) | [generate-fatturapa-xml](italy/einvoicing/generate-fatturapa-xml.md) | Convert invoice data into the FatturaPA `FatturaElettronica` XML |
| [einvoicing](italy/einvoicing/) | [generate-cross-border-td-sdi-xml](italy/einvoicing/generate-cross-border-td-sdi-xml.md) | Convert estero (cross-border) transactions into the SdI integrazione/autofattura XML |
| [vat](italy/vat/) | [build-lipe-comunicazione-liquidazioni-iva-xml](italy/vat/build-lipe-comunicazione-liquidazioni-iva-xml.md) | Convert periodic VAT settlement figures into the LIPE XML |
| [vat](italy/vat/) | [build-intrastat-elenchi](italy/vat/build-intrastat-elenchi.md) | Convert intra-EU movements into the INTRASTAT elenchi riepilogativi |
| [payroll](italy/payroll/) | [build-uniemens-xml](italy/payroll/build-uniemens-xml.md) | Convert payroll into the UniEmens XML transmitted to INPS |
| [tax](italy/tax/) | [build-f24-delega-pagamento](italy/tax/build-f24-delega-pagamento.md) | Convert tax/contribution debits into the F24 telematic payment delega |
| [financial-statements](italy/financial-statements/) | [build-bilancio-xbrl](italy/financial-statements/build-bilancio-xbrl.md) | Convert annual financial statements into the Bilancio XBRL instance |
| [financial-tax](italy/financial-tax/) | [build-ftt-tobin-declaration](italy/financial-tax/build-ftt-tobin-declaration.md) | Convert in-scope transactions into the Italian FTT (Tobin Tax) return — share component (0.1%/0.2%) on net balances, derivative tariffs, HFT, exemptions |

---

### Spain

| Category | Skill | Description |
|---|---|---|
| [einvoicing](spain/einvoicing/) | [generate-facturae-xml](spain/einvoicing/generate-facturae-xml.md) | Convert invoice data into the Facturae 3.2.2 e-invoice XML (FACe / B2B) |
| [einvoicing](spain/einvoicing/) | [build-verifactu-registro-alta-xml](spain/einvoicing/build-verifactu-registro-alta-xml.md) | Convert an issued invoice into the VERI*FACTU RegistroAlta XML (RD 1007/2023) |
| [einvoicing](spain/einvoicing/) | [build-ticketbai-xml](spain/einvoicing/build-ticketbai-xml.md) | Convert an issued invoice into the TicketBAI XML (País Vasco) |
| [vat](spain/vat/) | [build-sii-facturas-emitidas-xml](spain/vat/build-sii-facturas-emitidas-xml.md) | Convert issued-invoice records into the AEAT SII Facturas Emitidas XML |
| [vat](spain/vat/) | [build-sii-facturas-recibidas-xml](spain/vat/build-sii-facturas-recibidas-xml.md) | Convert received-invoice records into the AEAT SII Facturas Recibidas XML |
| [financial-statements](spain/financial-statements/) | [build-cuentas-anuales-xbrl](spain/financial-statements/build-cuentas-anuales-xbrl.md) | Convert annual accounts into the Cuentas Anuales XBRL instance (Registro Mercantil) |
| [vat](spain/vat/) | [build-modelo-303](spain/vat/build-modelo-303.md) | Convert a VAT ledger into the AEAT Modelo 303 periodic VAT self-assessment (casillas dataset) |
| [vat](spain/vat/) | [build-modelo-349](spain/vat/build-modelo-349.md) | Convert intra-EU transactions into the AEAT Modelo 349 recapitulative statement XML |
| [corporate-tax](spain/corporate-tax/) | [build-modelo-200](spain/corporate-tax/build-modelo-200.md) | Convert annual accounts and adjustments into the AEAT Modelo 200 corporate tax return dataset |
| [payroll](spain/payroll/) | [build-sistema-red-files](spain/payroll/build-sistema-red-files.md) | Convert monthly payroll into the Seguridad Social SILTRA liquidation files (Sistema de Liquidación Directa) |

---

### China

| Category | Skill | Description |
|---|---|---|
| [einvoicing](china/einvoicing/) | [build-fully-digitalized-e-fapiao-data](china/einvoicing/build-fully-digitalized-e-fapiao-data.md) | Convert sale data into the fully digitalized e-fapiao payload submitted to the national e-invoice service platform |
| [vat](china/vat/) | [build-vat-filing-data](china/vat/build-vat-filing-data.md) | Convert sales and purchase ledgers into the periodic VAT return dataset filed via the electronic tax bureau |
| [tax](china/tax/) | [build-iit-withholding-filing](china/tax/build-iit-withholding-filing.md) | Convert payroll into the individual income tax withholding declaration filed via the withholding client |
| [payroll](china/payroll/) | [build-social-insurance-housing-fund](china/payroll/build-social-insurance-housing-fund.md) | Convert payroll into the social insurance and housing fund contribution file submitted to local 社保 / 公积金 systems |
| [customs](china/customs/) | [build-customs-declaration-single-window](china/customs/build-customs-declaration-single-window.md) | Convert shipment data into the China customs declaration dataset submitted through the International Trade Single Window |

---

### South Korea

| Category | Skill | Description |
|---|---|---|
| [einvoicing](korea/einvoicing/) | [build-etax-invoice-xml](korea/einvoicing/build-etax-invoice-xml.md) | Convert a sale into the mandatory NTS electronic tax invoice XML |
| [vat](korea/vat/) | [build-hometax-vat-return](korea/vat/build-hometax-vat-return.md) | Convert sales/purchase data into the HomeTax VAT return dataset |
| [tax](korea/tax/) | [build-withholding-tax-filing](korea/tax/build-withholding-tax-filing.md) | Convert payroll/payments into the HomeTax withholding tax return dataset |
| [payroll](korea/payroll/) | [build-four-major-insurances-report](korea/payroll/build-four-major-insurances-report.md) | Convert payroll into the 4대 사회보험 acquisition/loss/monthly report |
| [tax](korea/tax/) | [build-yearend-tax-settlement](korea/tax/build-yearend-tax-settlement.md) | Convert annual payroll + deduction data into the HomeTax 연말정산 dataset |

---

### Indonesia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](indonesia/einvoicing/) | [build-e-faktur-pajak-xml](indonesia/einvoicing/build-e-faktur-pajak-xml.md) | Convert a taxable sale into the e-Faktur Pajak record submitted via DJP e-Faktur / Coretax |
| [tax](indonesia/tax/) | [build-e-bupot-unifikasi-xml](indonesia/tax/build-e-bupot-unifikasi-xml.md) | Convert withholding data into e-Bupot Unifikasi evidence and the SPT Masa PPh Unifikasi |
| [vat](indonesia/vat/) | [build-spt-masa-ppn](indonesia/vat/build-spt-masa-ppn.md) | Convert a period's VAT data into the SPT Masa PPN 1111 return filed via DJP / Coretax |
| [tax](indonesia/tax/) | [build-spt-tahunan-badan](indonesia/tax/build-spt-tahunan-badan.md) | Convert annual financials into the SPT Tahunan PPh Badan 1771 corporate return |
| [payroll](indonesia/payroll/) | [build-bpjs-contribution-file](indonesia/payroll/build-bpjs-contribution-file.md) | Convert payroll into the BPJS contribution file for Ketenagakerjaan and Kesehatan |

---

### Saudi Arabia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](saudi-arabia/einvoicing/) | [build-zatca-fatoorah-xml](saudi-arabia/einvoicing/build-zatca-fatoorah-xml.md) | Convert invoice data into a ZATCA FATOORAH Phase 2 UBL 2.1 e-invoice with QR |
| [vat](saudi-arabia/vat/) | [build-zatca-vat-return](saudi-arabia/vat/build-zatca-vat-return.md) | Convert sales/purchase data into a ZATCA VAT return for the ZATCA portal |
| [tax](saudi-arabia/tax/) | [build-zakat-declaration](saudi-arabia/tax/build-zakat-declaration.md) | Convert financial-statement figures into a ZATCA Zakat declaration |
| [tax](saudi-arabia/tax/) | [build-withholding-tax-return-zatca](saudi-arabia/tax/build-withholding-tax-return-zatca.md) | Convert payments to non-residents into a ZATCA withholding tax return |
| [payroll](saudi-arabia/payroll/) | [build-gosi-wps-mudad-file](saudi-arabia/payroll/build-gosi-wps-mudad-file.md) | Convert payroll into the GOSI contribution data and the WPS wage file via Mudad |

---

### Türkiye

| Category | Skill | Description |
|---|---|---|
| [einvoicing](turkey/einvoicing/) | [build-e-fatura-ubl-tr-xml](turkey/einvoicing/build-e-fatura-ubl-tr-xml.md) | Convert a B2B invoice into the e-Fatura UBL-TR XML routed through GİB |
| [einvoicing](turkey/einvoicing/) | [build-e-arsiv-fatura-xml](turkey/einvoicing/build-e-arsiv-fatura-xml.md) | Convert a B2C / unregistered-recipient invoice into the e-Arşiv Fatura XML reported to GİB |
| [accounting](turkey/accounting/) | [build-e-defter-gib](turkey/accounting/build-e-defter-gib.md) | Convert the general ledger into e-Defter XBRL-GL files plus GİB-approved berat |
| [vat](turkey/vat/) | [build-kdv-beyannamesi](turkey/vat/build-kdv-beyannamesi.md) | Convert sales/purchase data into the KDV1 beyannamesi prepared in BDP and filed via e-Beyanname |
| [tax](turkey/tax/) | [build-muhtasar-prim-hizmet-beyannamesi](turkey/tax/build-muhtasar-prim-hizmet-beyannamesi.md) | Convert payroll withholding + SGK premium data into the combined Muhtasar ve Prim Hizmet Beyannamesi filed via e-Beyanname |

---

### Australia

| Category | Skill | Description |
|---|---|---|
| [payroll](australia/payroll/) | [build-stp-pay-event](australia/payroll/build-stp-pay-event.md) | Convert a pay run into the STP Phase 2 pay event reported to the ATO |
| [tax](australia/tax/) | [build-bas-gst](australia/tax/build-bas-gst.md) | Convert accounting data into the Business Activity Statement lodged with the ATO |
| [einvoicing](australia/einvoicing/) | [build-peppol-a-nz-einvoice](australia/einvoicing/build-peppol-a-nz-einvoice.md) | Convert invoice data into the Australian Peppol (A-NZ) UBL e-invoice |
| [super](australia/super/) | [build-superstream-contribution](australia/super/build-superstream-contribution.md) | Convert super contributions into the SuperStream contribution data message |
| [tax](australia/tax/) | [build-taxable-payments-annual-report](australia/tax/build-taxable-payments-annual-report.md) | Convert contractor payment data into the ATO TPAR |
| [payroll](australia/payroll/) | [build-tfn-declaration](australia/payroll/build-tfn-declaration.md) | Convert new-employee TFN declaration data into the ATO electronic TFN declaration report XML |
| [payments](australia/payments/) | [build-becs-aba-file](australia/payments/build-becs-aba-file.md) | Convert a payment/direct-debit run into an Australian ABA (BECS) file — 120-char Type 0/1/7 records, BSB addressing, amounts in cents, file totals |
| [aml](australia/aml/) | [build-austrac-ifti-smr](australia/aml/build-austrac-ifti-smr.md) | Convert reportable transactions or a suspicion case into AUSTRAC IFTI/SMR/TTR XML — parties, AUD amounts, grounds for suspicion |
| [legal-ediscovery](australia/legal-ediscovery/) | [build-default-document-protocol-load-file](australia/legal-ediscovery/build-default-document-protocol-load-file.md) | Convert a reviewed set into a Federal Court discovery load file (Default Document Management Protocol) — metadata fields, Document IDs, families |

---

### Canada

| Category | Skill | Description |
|---|---|---|
| [tax](canada/tax/) | [build-gst-hst-return](canada/tax/build-gst-hst-return.md) | Convert sales and purchase data into the GST/HST return line figures filed via GST/HST NETFILE |
| [payroll](canada/payroll/) | [build-t4-t4a-xml](canada/payroll/build-t4-t4a-xml.md) | Convert payroll data into the T4/T4A information return XML filed via CRA Internet File Transfer |
| [payroll](canada/payroll/) | [build-roe-web](canada/payroll/build-roe-web.md) | Convert an employment interruption into a Record of Employment (ROE) filed via ROE Web |
| [tax](canada/tax/) | [build-t2-corporation-internet-filing](canada/tax/build-t2-corporation-internet-filing.md) | Convert corporate financials into the T2 return for CRA Corporation Internet Filing |
| [tax](canada/tax/) | [build-t5-investment-income-xml](canada/tax/build-t5-investment-income-xml.md) | Convert investment-income data into the T5 information return XML for CRA |
| [payments](canada/payments/) | [build-cpa005-eft-file](canada/payments/build-cpa005-eft-file.md) | Convert a payment batch into the Canadian CPA Standard 005 EFT file |
| [legal-ediscovery](canada/legal-ediscovery/) | [build-ledes-1998b-billing](canada/legal-ediscovery/build-ledes-1998b-billing.md) | Convert Canadian firm time entries into a LEDES 1998B e-billing file — CAD amounts, GST/HST/PST, UTBMS codes, invoice reconciliation |
| [legal-ediscovery](canada/legal-ediscovery/) | [build-sedona-affidavit-of-documents](canada/legal-ediscovery/build-sedona-affidavit-of-documents.md) | Convert a reviewed set into an Affidavit of Documents schedule (Schedules A/B/C) aligned to the Sedona Canada Principles — privilege grounds, dispositions |
| [aml](canada/aml/) | [build-fintrac-str-batch](canada/aml/build-fintrac-str-batch.md) | Convert a suspicion case or large-cash transactions into a FINTRAC STR/LCTR batch report — starting/completing actions, conductors, CAD amounts |

---

### Argentina

| Category | Skill | Description |
|---|---|---|
| [einvoicing](argentina/einvoicing/) | [build-factura-electronica-cae](argentina/einvoicing/build-factura-electronica-cae.md) | Convert a sale into an authorised factura electrónica and obtain its CAE |
| [vat](argentina/vat/) | [build-libro-iva-digital](argentina/vat/build-libro-iva-digital.md) | Convert sales and purchase ledgers into the Libro IVA Digital files |
| [tax](argentina/tax/) | [build-sire-retenciones](argentina/tax/build-sire-retenciones.md) | Convert withholding data into the SIRE import file and certificados |
| [payroll](argentina/payroll/) | [build-libro-sueldos-digital](argentina/payroll/build-libro-sueldos-digital.md) | Convert payroll into the Libro de Sueldos Digital file submitted to ARCA |
| [social-security](argentina/social-security/) | [build-f931-sicoss](argentina/social-security/build-f931-sicoss.md) | Convert payroll into the F.931 / SICOSS declaración jurada de seguridad social |

---

### South Africa

| Category | Skill | Description |
|---|---|---|
| [vat](south-africa/vat/) | [build-vat201-efiling](south-africa/vat/build-vat201-efiling.md) | Convert sales and purchase data into the VAT201 return field values |
| [payroll](south-africa/payroll/) | [build-emp201-paye](south-africa/payroll/build-emp201-paye.md) | Convert a payroll run into the EMP201 monthly employer declaration values |
| [payroll](south-africa/payroll/) | [build-emp501-irp5-it3a](south-africa/payroll/build-emp501-irp5-it3a.md) | Convert annual/interim payroll into the EMP501 reconciliation and IRP5/IT3(a) import |
| [tax](south-africa/tax/) | [build-itr14-corporate](south-africa/tax/build-itr14-corporate.md) | Convert company financials into the ITR14 corporate income tax return |
| [customs](south-africa/customs/) | [build-sars-customs-declaration](south-africa/customs/build-sars-customs-declaration.md) | Convert shipment data into the SARS customs clearance declaration |
| [aml](south-africa/aml/) | [build-fic-goaml-str](south-africa/aml/build-fic-goaml-str.md) | Convert a suspicious-activity case into a South African FIC goAML STR/SAR XML — rentity_id, t_from/t_to parties and accounts, ZAR amounts, narrative |

---

### European Union

| Category | Skill | Description |
|---|---|---|
| [einvoicing](european-union/einvoicing/) | [build-en16931-peppol-bis-invoice-xml](european-union/einvoicing/build-en16931-peppol-bis-invoice-xml.md) | Convert invoice data into the EU core-standard EN 16931 invoice via Peppol BIS Billing 3.0 (UBL) |
| [tax](european-union/tax/) | [build-dac7-dpi-platform-operator-xml](european-union/tax/build-dac7-dpi-platform-operator-xml.md) | Convert platform seller/transaction data into the DAC7 DPI XML report |
| [tax](european-union/tax/) | [build-dac6-mdr-cross-border-arrangement-xml](european-union/tax/build-dac6-mdr-cross-border-arrangement-xml.md) | Convert a reportable cross-border arrangement into the DAC6 MDR XML |
| [tax](european-union/tax/) | [build-cbcr-dac4-xml](european-union/tax/build-cbcr-dac4-xml.md) | Convert MNE group financial data into the CbC XML report (DAC4) |
| [customs](european-union/customs/) | [build-cbam-quarterly-report-xml](european-union/customs/build-cbam-quarterly-report-xml.md) | Convert imported-goods embedded-emissions data into the CBAM quarterly report |
| [financial-reporting](european-union/financial-reporting/) | [build-esef-annual-report-ixbrl](european-union/financial-reporting/build-esef-annual-report-ixbrl.md) | Convert IFRS consolidated financial statements into the ESEF iXBRL annual report |
| [sustainability](european-union/sustainability/) | [build-csrd-esrs-digital-tagging-xbrl](european-union/sustainability/build-csrd-esrs-digital-tagging-xbrl.md) | Convert sustainability data into the ESRS-tagged sustainability statement (iXBRL) |
| [vat](european-union/vat/) | [build-vat-oss-union-return-xml](european-union/vat/build-vat-oss-union-return-xml.md) | Convert cross-border B2C sales into the VAT OSS Union-scheme return |
| [insurance](european-union/insurance/) | [build-solvency-ii-qrt-xbrl](european-union/insurance/build-solvency-ii-qrt-xbrl.md) | Convert an insurer's balance sheet, own funds and capital figures into a Solvency II QRT XBRL instance (EIOPA taxonomy) — S.02.01, S.23.01, S.25/S.28, dimensional contexts |
| [insurance](european-union/insurance/) | [build-ifrs17-esef-tagging](european-union/insurance/build-ifrs17-esef-tagging.md) | Convert a listed insurer's IFRS 17 financial statements into ESEF Inline-XBRL tagging — insurance contract liabilities, CSM and risk-adjustment movements, anchored extensions |
| [regulatory](european-union/regulatory/) | [build-corep-finrep-xbrl](european-union/regulatory/build-corep-finrep-xbrl.md) | Convert a bank's own-funds and financial figures into an EBA COREP/FINREP XBRL instance (DPM) — C 01.00/C 03.00, FINREP F 01.01/F 02.00, filing indicators |
| [regulatory](european-union/regulatory/) | [build-mifir-transaction-report](european-union/regulatory/build-mifir-transaction-report.md) | Convert executed-trade data into an ESMA MiFIR transaction report (auth.016 ISO 20022) — LEI/CONCAT parties, instrument, venue MIC, flags, T+1 |
| [regulatory](european-union/regulatory/) | [build-emir-refit-report](european-union/regulatory/build-emir-refit-report.md) | Convert derivative-contract data into an EMIR REFIT ISO 20022 report (auth.030) — UTI/UPI, counterparty tables, action types, valuation, margins, T+1 |
| [data-protection](european-union/data-protection/) | [build-ropa-register](european-union/data-protection/build-ropa-register.md) | Convert processing data into a GDPR Article 30 ROPA register — role, purposes, lawful basis, categories, recipients, transfers, retention, TOMs (CSV) |
| [data-protection](european-union/data-protection/) | [build-gdpr-breach-notification](european-union/data-protection/build-gdpr-breach-notification.md) | Convert breach facts into the GDPR Art. 33/34 notification datasets — nature, categories/numbers, consequences, measures, 72-hour clock (JSON) |
| [data-protection](european-union/data-protection/) | [build-dpia](european-union/data-protection/build-dpia.md) | Convert a processing description into a GDPR DPIA — necessity & proportionality, risks (likelihood x severity), mitigations, Art. 36 trigger (JSON) |
| [data-protection](european-union/data-protection/) | [build-data-map-inventory](european-union/data-protection/build-data-map-inventory.md) | Convert system inputs into a personal data inventory / data map — per system: categories, lawful basis, flows, transfers, retention (CSV) |
| [data-protection](european-union/data-protection/) | [build-dsar-response-log](european-union/data-protection/build-dsar-response-log.md) | Convert a subject access request into a GDPR Article 15 response workflow & disclosure log — verification, search scope, decisions, Art. 15(4)/Art. 23 restrictions, one-month deadline (JSON) |

---

### Romania

| Category | Skill | Description |
|---|---|---|
| [einvoicing](romania/einvoicing/) | [build-ro-efactura-ubl-xml](romania/einvoicing/build-ro-efactura-ubl-xml.md) | Convert invoice data into a CIUS-RO UBL 2.1 e-invoice for ANAF SPV (RO e-Factura) |
| [saf-t](romania/saf-t/) | [build-saft-d406](romania/saf-t/build-saft-d406.md) | Convert accounting and invoice data into the Romanian SAF-T (D406) XML for ANAF |
| [logistics](romania/logistics/) | [build-ro-etransport](romania/logistics/build-ro-etransport.md) | Convert a high-fiscal-risk goods shipment into the RO e-Transport declaration (UIT code) |
| [vat](romania/vat/) | [build-d300-vat-return](romania/vat/build-d300-vat-return.md) | Convert a VAT ledger into the Romanian D300 VAT return XML for ANAF |

---

### Belgium

| Category | Skill | Description |
|---|---|---|
| [einvoicing](belgium/einvoicing/) | [build-peppol-be-invoice](belgium/einvoicing/build-peppol-be-invoice.md) | Convert invoice data into a Belgian Peppol BIS 3.0 B2B e-invoice (mandatory 2026) |
| [vat](belgium/vat/) | [file-intervat-vat-return](belgium/vat/file-intervat-vat-return.md) | Convert a VAT ledger into the Belgian periodic VAT return XML for Intervat |
| [vat](belgium/vat/) | [build-client-listing-xml](belgium/vat/build-client-listing-xml.md) | Convert customer revenue data into the annual VAT client listing XML (Intervat) |

---

### Portugal

| Category | Skill | Description |
|---|---|---|
| [saf-t](portugal/saf-t/) | [build-saft-pt](portugal/saf-t/build-saft-pt.md) | Convert invoicing/accounting data into the Portuguese SAF-T (PT) XML (ATCUD, hash chain) |
| [payroll](portugal/payroll/) | [build-dmr-declaration](portugal/payroll/build-dmr-declaration.md) | Convert monthly payroll into the Declaração Mensal de Remunerações (DMR) XML for the AT |

---

### Greece

| Category | Skill | Description |
|---|---|---|
| [mydata](greece/mydata/) | [build-mydata-invoice](greece/mydata/build-mydata-invoice.md) | Convert invoice data into an AADE myDATA InvoicesDoc XML |

---

### Netherlands

| Category | Skill | Description |
|---|---|---|
| [vat](netherlands/vat/) | [build-btw-aangifte](netherlands/vat/build-btw-aangifte.md) | Convert a VAT ledger into the Dutch BTW-aangifte SBR/XBRL dataset (Digipoort) |
| [payroll](netherlands/payroll/) | [build-loonaangifte](netherlands/payroll/build-loonaangifte.md) | Convert payroll into the Dutch loonaangifte XML for the Belastingdienst |

---

### Malaysia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](malaysia/einvoicing/) | [build-myinvois-einvoice](malaysia/einvoicing/build-myinvois-einvoice.md) | Convert invoice data into an LHDN MyInvois e-invoice (UBL 2.1 JSON) |

---

### Singapore

| Category | Skill | Description |
|---|---|---|
| [tax](singapore/tax/) | [build-gst-f5-return](singapore/tax/build-gst-f5-return.md) | Convert sales/purchase data into the IRAS GST F5 return boxes (JSON) |
| [einvoicing](singapore/einvoicing/) | [build-invoicenow-peppol-invoice](singapore/einvoicing/build-invoicenow-peppol-invoice.md) | Convert invoice data into a Peppol PINT SG e-invoice for InvoiceNow |
| [financial-statements](singapore/financial-statements/) | [build-acra-xbrl](singapore/financial-statements/build-acra-xbrl.md) | Convert financial statements into the ACRA Simplified/Full XBRL format (BizFinx/Seamless Filing) — required elements, UEN context, validation |

---

### Global

Cross-cutting, cross-border standards that are not tied to a single jurisdiction — bank payment and statement formats, and OECD information returns.

| Category | Skill | Description |
|---|---|---|
| [payments](global/payments/) | [build-iso20022-pain001](global/payments/build-iso20022-pain001.md) | Convert a payment batch into a pain.001.001.09 customer credit transfer initiation XML — group/payment/transaction blocks, IBAN/BIC, SEPA vs cross-border, charge bearer, control sums |
| [payments](global/payments/) | [build-sepa-direct-debit-pain008](global/payments/build-sepa-direct-debit-pain008.md) | Convert collection instructions into a pain.008 SEPA direct debit XML — creditor identifier, mandate data, FRST/RCUR/OOFF/FNAL sequence types, pre-notification rules |
| [banking](global/banking/) | [parse-camt053-statement](global/banking/parse-camt053-statement.md) | Parse an ISO 20022 camt.053 end-of-day statement into postable cash-application data — entry/transaction-details hierarchy, bank-transaction codes, OPBD/CLBD balances |
| [banking](global/banking/) | [parse-mt940-statement](global/banking/parse-mt940-statement.md) | Parse a SWIFT MT940 customer statement into structured reconciliation data — :20:/:25:/:28C:/:60F:/:61:/:86: tags, transaction-type codes, balance continuity checks |
| [tax](global/tax/) | [build-pillar2-globe-information-return](global/tax/build-pillar2-globe-information-return.md) | Convert MNE constituent-entity data into the OECD GIR XML — jurisdictional ETR and top-up tax, safe-harbour elections, corporate-structure section (first filings due 30 June 2026) |
| [tax](global/tax/) | [build-crs-oecd-xml](global/tax/build-crs-oecd-xml.md) | Convert reportable-account data into the OECD CRS XML schema v3 — reporting FI/account-holder/controlling-person blocks, TIN rules, nil reporting, corrections (DocRefId) |
| [customs](global/customs/) | [build-wco-sad-declaration](global/customs/build-wco-sad-declaration.md) | Convert shipment data into a Single Administrative Document dataset — HS classification, customs-value build-up (incoterm), origin/preference, procedure codes |

---

## Adding New Skills

1. Create or reuse a region folder: `<region>/`
2. Create or reuse a category folder: `<region>/<category>/`
3. Add a skill file named after the skill: `<region>/<category>/<skill-name>.md`
4. Add a row to the relevant region table in this index

---

*Last updated: 2026-06-08*
