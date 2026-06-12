# Proposed New Skills — SEO & Google Visibility Plan

**Date:** 2026-06-12
**Goal:** Grow organic search visibility of `finchcontext.com/skills` by adding skills that match high-volume, mandate-driven queries. Every new skill becomes an indexable URL with its own `<title>`, meta description, keywords, canonical link, schema.org `TechArticle` + `HowTo` + `FAQPage` JSON-LD, a sitemap entry, and an `llms.txt` line — so each proposal below is a new page Google (and answer engines) can rank.

---

## 1. Research summary — what the library covers today

The library currently holds **~250 skills across 24 regions** (US, UK, DE, FR, PL, CZ, SK, HU, IT, ES—*missing*, JP, KR, CN, IN, ID, BR, MX, AR, AU, CA, ZA, SA, AE, TR, EU). Coverage is deep in:

- **E-invoicing** (KSeF, XRechnung, Factur-X, FatturaPA, CFDI, NF-e, ZATCA, PINT AE/JP, Peppol BIS)
- **VAT returns & control statements** (JPK_V7M, DPHDP3/KH1, KVDPH, UStVA, CA3, MTD VAT, VAT 201…)
- **Payroll / social security** (RTI, DSN, DEÜV, ZUS, UniEmens, eSocial, STP…)
- **US legal e-discovery and healthcare EDI** (X12 837/835/834/270, NCPDP, EDRM, LEDES)
- **Financial statements** (iXBRL: ESEF, EDGAR, E-Bilanz, CT600)

### Gaps with the highest search demand

1. **Entire high-traffic countries are missing** — above all **Spain** (Veri*Factu mandatory from Jan/Jul 2026 — currently one of the highest-velocity compliance queries in Europe), plus Romania, Belgium, Portugal, Greece, Netherlands, Malaysia, Singapore.
2. **2026 mandate keywords with live search spikes** are uncovered: Belgium's Peppol B2B mandate (in force since 1 Jan 2026), Greece myDATA phase-in (Feb/Oct 2026), Malaysia MyInvois (all businesses > RM 1M since Jan 2026), Romania RO e-Factura / SAF-T D406, OECD Pillar Two GIR (first filings due 30 June 2026).
3. **Cross-border banking/payment formats** (ISO 20022 pain.001, camt.053, MT940, NACHA ACH) — evergreen developer queries with very high volume that fit the library's "convert data → exact file format" promise perfectly.
4. **Long-tail gaps inside existing strong regions** (US 1042-S/FATCA/NACHA, India GSTR-9/2B, UK P11D/BACS).

Mandate sources: [VATupdate — 2026: the year mandatory e-invoicing sweeps across Europe](https://www.vatupdate.com/2025/11/03/2026-the-year-mandatory-e-invoicing-sweeps-across-europe/), [Tradeshift — Belgium B2B mandate 2026](https://tradeshift.com/resources/compliance/belgium-b2b-e-invoicing-mandate-2026-tolerance-period/), [e-invoice.app — global 2026 mandates](https://www.e-invoice.app/blog/global-einvoice-mandates-2026), [EC eInvoicing country factsheets](https://ec.europa.eu/digital-building-blocks/sites/spaces/DIGITAL/pages/467108874/eInvoicing+Country+Factsheets+for+each+Member+State+and+other+countries).

---

## 2. Why new skills are the right SEO lever for this site

- **Each skill = one URL** with full on-page SEO baked in by `build.mjs` (TechArticle/HowTo/FAQ JSON-LD, canonical, OG tags, sitemap, llms.txt). Adding skills is the highest-leverage way to grow indexed pages.
- **Mandate-driven queries convert** — people searching "Verifactu XML format" or "MyInvois e-invoice JSON" in 2026 are in an acute compliance moment; pages that answer with a concrete worked recipe earn featured snippets and AI-answer citations.
- **New region landing pages** — every new country adds a `…/skills/<region>/` hub page, widening the site's topical authority footprint ("Spain AI Skills", "Belgium AI Skills").
- **Long-tail, low-competition keywords** — official format names (D406, pain.001.001.09, EFW2, KVDPH) have weak competition: mostly vendor marketing pages, rarely an actual how-to. The library's recipe format out-specifies them.

---

## 3. Proposed skills

Descriptions follow the house style (`Convert <source> into <target> — key specifics`) so they can be reused directly in `skills.json` manifests and the index. Priority tiers: **P1** = mandate live or imminent, highest search velocity; **P2** = high steady volume; **P3** = topical-authority builders.

### Tier 1 — New regions with active 2026 mandates

#### Spain *(new region — biggest single gap in the library)*

| Priority | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|
| P1 | `spain/einvoicing/build-verifactu-billing-record.md` | Build a Veri*Factu Billing Record (Registro de Facturación) | Convert invoice data into a Veri*Factu registro de facturación (alta/anulación) for AEAT under RD 1007/2023 — chained SHA-256 hash (huella), QR code content, NIF/IDOtro identification, real-time submission vs non-Veri*Factu mode, and a worked example | "verifactu xml format", "registro de facturación verifactu", "verifactu requirements 2026" |
| P1 | `spain/vat/build-sii-xml.md` | Build SII Suministro de Libros XML | Convert issued/received invoice ledgers into AEAT SII (Suministro Inmediato de Información) SOAP XML — LRFacturasEmitidas/Recibidas blocks, invoice type & clave régimen codes, 4-day reporting window, period assignment, and a worked example | "SII AEAT xml", "suministro inmediato de información format" |
| P1 | `spain/einvoicing/generate-facturae-xml.md` | Generate a Facturae 3.2.2 Invoice XML | Convert invoice data into a signed Facturae 3.2.2 XML for Spanish B2G via FACe — DIR3 routing codes (órgano gestor/unidad tramitadora/oficina contable), NIF parties, tax breakdowns, XAdES signature requirement, and a worked example | "facturae xml example", "FACe invoice format", "facturae 3.2.2" |
| P1 | `spain/vat/build-modelo-303.md` | Build the Modelo 303 VAT Return | Convert a VAT ledger into the Modelo 303 periodic VAT self-assessment for the AEAT — output VAT by rate (21/10/4%), intra-EU and reverse-charge boxes, deductible input VAT, prorrata, result (a ingresar/a compensar/a devolver), SII reconciliation | "modelo 303 instructions", "spanish vat return" |
| P2 | `spain/vat/build-modelo-349.md` | Build the Modelo 349 EC Sales List | Convert intra-EU transactions into the Modelo 349 recapitulative statement — operation keys (E/A/T/S/I…), per-counterparty VAT-ID rows, period corrections, Modelo 303 reconciliation | "modelo 349 format" |
| P2 | `spain/payroll/build-sistema-red-files.md` | Build Sistema RED / SILTRA Contribution Files | Convert monthly payroll into the Seguridad Social liquidation files exchanged via SILTRA under the Sistema de Liquidación Directa — CCC/NAF identification, bases de cotización, tramos, and response-file reconciliation | "sistema red siltra file", "seguridad social liquidación directa" |
| P2 | `spain/einvoicing/build-ticketbai-xml.md` | Build a TicketBAI Invoice XML | Convert invoice data into a TicketBAI XML for the Basque provincial treasuries (Araba/Bizkaia/Gipuzkoa) — chained signature, TBAI identifier and QR, software-garante declaration, and a worked example | "ticketbai xml", "tbai invoice" |
| P3 | `spain/corporate-tax/build-modelo-200.md` | Build the Modelo 200 Corporate Tax Return | Convert annual accounts and tax adjustments into the Modelo 200 corporate income tax return dataset for AEAT — accounting result to BI bridge, ajustes extracontables, tax rates and deductions, payment/refund result | "modelo 200 corporate tax" |

#### Romania *(new region — RO e-Factura & SAF-T are top EU compliance queries)*

| Priority | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|
| P1 | `romania/einvoicing/build-ro-efactura-ubl-xml.md` | Build a RO e-Factura UBL XML | Convert invoice data into a CIUS-RO UBL 2.1 e-invoice for upload to ANAF SPV (RO e-Factura) — CIF/CUI parties, RO-specific business rules, 5-day transmission deadline, B2B/B2C scope, index/response handling, and a worked example | "ro e-factura xml", "CIUS-RO ubl", "ANAF e-factura format" |
| P1 | `romania/saf-t/build-saft-d406.md` | Build the SAF-T D406 Informative Declaration | Convert accounting, ledger and invoice data into the Romanian SAF-T (D406) XML per the ANAF schema — header/master files/GL entries/source documents sections, monthly vs quarterly cadence, nomenclature codes, and a worked example | "saf-t d406", "romania saf-t xml" |
| P2 | `romania/logistics/build-ro-etransport.md` | Build a RO e-Transport Declaration | Convert a road shipment of high-fiscal-risk goods into the RO e-Transport declaration to obtain the UIT code — CN goods codes, route/vehicle data, validity window, and ANAF SPV submission | "ro e-transport UIT" |
| P2 | `romania/vat/build-d300-vat-return.md` | Build the D300 VAT Return | Convert a VAT ledger into the Romanian D300 VAT return XML for ANAF — output/input VAT by rate, intra-EU and reverse-charge rows, balance carry-forward, e-Factura/SAF-T consistency | "d300 vat return romania" |

#### Belgium *(new region — Peppol B2B mandatory since 1 Jan 2026)*

| Priority | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|
| P1 | `belgium/einvoicing/build-peppol-be-invoice.md` | Build a Belgian Peppol BIS B2B E-Invoice | Convert invoice data into an EN 16931 Peppol BIS 3.0 UBL invoice for Belgium's mandatory B2B regime (in force 1 Jan 2026) — CBE/KBO enterprise number as Peppol ID, Belgian VAT category usage, Hermes fallback, structured-communication payment reference, and a worked example | "belgium e-invoicing mandate 2026", "peppol belgium b2b" |
| P2 | `belgium/vat/file-intervat-vat-return.md` | File the Periodic VAT Return via Intervat | Convert a VAT ledger into the Belgian periodic VAT return XML for Intervat — grid mapping (00–91), restitution/payment, intracom and import grids, and a worked example | "intervat xml", "belgian vat return grids" |
| P3 | `belgium/vat/build-client-listing-xml.md` | Build the Annual Client Listing XML | Convert customer revenue data into the annual listing of VAT-registered Belgian clients (> €250) as Intervat XML, due 30 March | "belgium client listing vat" |

#### Portugal, Greece, Netherlands, Malaysia, Singapore *(new regions)*

| Priority | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|
| P1 | `portugal/saf-t/build-saft-pt.md` | Build the SAF-T (PT) File | Convert invoicing/accounting data into the Portuguese SAF-T (PT) XML — monthly billing vs annual accounting variants, ATCUD series codes, document hashes, taxonomy codes, AT submission, and a worked example | "saf-t pt xml", "atcud", "portugal saf-t" |
| P2 | `portugal/payroll/build-dmr-declaration.md` | Build the DMR Monthly Remuneration Declaration | Convert monthly payroll into the Declaração Mensal de Remunerações (AT + Segurança Social) — income codes, withholding, contribution bases, and dual-submission reconciliation | "DMR declaração mensal remunerações" |
| P1 | `greece/mydata/build-mydata-invoice.md` | Build a myDATA Invoice Document | Convert invoice data into an AADE myDATA xml/json document — invoice type codes, income classification (E3) categories, MARK/UID handling, transmission deadlines under the 2026 e-invoicing phase-in, and a worked example | "mydata aade xml", "greece mydata invoice types" |
| P2 | `netherlands/vat/build-btw-aangifte.md` | Build the Dutch VAT Return (BTW-aangifte) | Convert a VAT ledger into the Dutch BTW-aangifte dataset (Digipoort/SBR XBRL) — rubriek 1a–5b mapping, intra-EU acquisitions and ICP consistency, KOR small-business scheme, and a worked example | "btw aangifte rubrieken", "digipoort vat" |
| P2 | `netherlands/payroll/build-loonaangifte.md` | Build the Loonaangifte Payroll Declaration | Convert payroll into the Dutch loonaangifte XML for the Belastingdienst — nominative employee records (BSN), loonheffingen, sector/premium codes, and collective totals reconciliation | "loonaangifte xml" |
| P1 | `malaysia/einvoicing/build-myinvois-einvoice.md` | Build a MyInvois E-Invoice (UBL JSON/XML) | Convert invoice data into an LHDN MyInvois e-invoice (UBL 2.1 JSON/XML) — TIN/BRN identification, classification codes, consolidated e-invoice for B2C, 72-hour validation/cancellation window, QR validation link, and a worked example | "myinvois json format", "lhdn e-invoice api", "malaysia e-invoice mandatory" |
| P2 | `singapore/einvoicing/build-invoicenow-peppol-invoice.md` | Build an InvoiceNow (Peppol SG) E-Invoice | Convert invoice data into a Peppol PINT SG invoice for Singapore's InvoiceNow network — UEN-based Peppol ID, GST category codes, IRAS GST InvoiceNow transmission phase-in for GST-registered businesses (2025–2026), and a worked example | "invoicenow peppol", "iras gst invoicenow" |
| P3 | `singapore/tax/build-gst-f5-return.md` | Build the GST F5 Return | Convert sales/purchase data into the IRAS GST F5 return boxes — standard/zero-rated/exempt supplies, taxable purchases, input tax, net GST, and myTax Portal filing | "gst f5 boxes" |

### Tier 2 — High-volume gaps inside existing regions

| Priority | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|
| P1 | `us/payments/build-nacha-ach-file.md` | Build a NACHA ACH Payment File | Convert a payment batch into a NACHA-formatted ACH file — 94-character fixed records (1/5/6/7/8/9), PPD/CCD/WEB SEC codes, routing-number check digit, batch/file control totals, balanced vs unbalanced files, and a worked example | "nacha file format", "ach file example" (very high evergreen volume) |
| P2 | `us/information-returns/build-1042-s-xml.md` | Build Form 1042-S E-File | Convert US-source payments to foreign persons into the 1042-S electronic file (FIRE/IRIS) — income/exemption codes, chapter 3 vs 4 withholding, treaty rates, recipient TIN rules, and 1042 reconciliation | "1042-s electronic filing" |
| P2 | `us/fatca/build-fatca-8966-xml.md` | Build the FATCA Form 8966 XML | Convert account-holder data into the FATCA Report (Form 8966) XML for IDES — FFI GIIN, account/pooled reports, US TIN rules, nil reports, packaging/encryption steps | "form 8966 xml schema", "fatca ides" |
| P2 | `us/sales-tax/build-state-sales-tax-return.md` | Build a State Sales & Use Tax Return Dataset | Convert sales data into a state sales/use tax return dataset — nexus determination, taxability matrix, district/local rate stacking, marketplace-facilitator rows, and a worked multi-jurisdiction example | "sales tax return filing", "use tax calculation" |
| P1 | `india/gst/build-gstr9-json.md` | Build the GSTR-9 Annual Return JSON | Convert the year's GST data into the GSTR-9 offline-utility JSON — table-wise mapping from GSTR-1/3B, ITC reconciliation tables (6–8), amendments, late-fee logic, and a worked example | "gstr-9 json", "gstr 9 annual return" (very high IN volume) |
| P1 | `india/gst/reconcile-gstr2b-itc.md` | Reconcile GSTR-2B against the Purchase Register | Convert a GSTR-2B JSON and purchase ledger into an ITC reconciliation report — invoice-level matching, mismatch categories, ineligible ITC (17(5)), vendor follow-up list, and GSTR-3B table 4 figures | "gstr-2b reconciliation", "itc mismatch" |
| P2 | `india/tax/build-form16.md` | Build Form 16 (Part B) from Payroll Data | Convert annual payroll and investment-proof data into Form 16 Part B figures — old vs new regime, chapter VI-A deductions, perquisite valuation, TDS reconciliation with 24Q | "form 16 generation" |
| P1 | `uk/paye-rti/build-p11d-expenses-benefits.md` | Build P11D / P11D(b) Benefits Returns | Convert employee benefits data into HMRC P11D and P11D(b) submissions — benefit-type cash equivalents (car/fuel/loans/medical), Class 1A NIC at 13.8%, payrolling-of-benefits interaction, 6 July deadline | "p11d submission", "p11d(b) class 1a" |
| P2 | `uk/payments/build-bacs-standard18-file.md` | Build a Bacs Standard 18 Payment File | Convert a payment run into a Bacs Standard 18 file — UHL1/contra/data records, service-user number, transaction codes (99/17/0C…), processing-day cycle, and a worked example | "bacs standard 18 format", "bacs file example" |
| P2 | `germany/payments/build-sepa-pain001.md` *(or EU-level, below)* | — see Tier 3 cross-cutting payments | | |
| P3 | `canada/payments/build-cpa005-eft-file.md` | Build a CPA-005 EFT Payment File | Convert a payment batch into the Canadian CPA Standard 005 EFT file — logical records A/C/D/Z, transaction codes, due-date handling, and a worked example | "cpa-005 file format" |
| P3 | `australia/payroll/build-tfn-declaration.md` | Build the TFN Declaration Report | Convert new-employee TFN declaration data into the ATO electronic TFN declaration report aligned with STP Phase 2 onboarding | "tfn declaration electronic" |

### Tier 3 — Cross-cutting global formats (evergreen developer search volume)

These fit best as a new `global/` (or `international/`) region — one folder, one `skills.json`, plus a `REGION_NAMES` entry in `build.mjs`.

| Priority | Proposed file | Skill | Description | Target queries |
|---|---|---|---|---|
| P1 | `global/payments/build-iso20022-pain001.md` | Build an ISO 20022 pain.001 Credit Transfer XML | Convert a payment batch into a pain.001.001.09 customer credit transfer initiation XML — group header/payment info/transaction blocks, IBAN/BIC, SEPA vs cross-border usage, charge bearer, control-sum rules, and a worked SEPA example | "pain.001 example", "iso 20022 payment initiation" (very high) |
| P2 | `global/payments/build-sepa-direct-debit-pain008.md` | Build a SEPA Direct Debit pain.008 XML | Convert collection instructions into a pain.008 SEPA direct debit XML — creditor identifier, mandate data, FRST/RCUR sequence types, pre-notification rules, and a worked example | "pain.008 sepa direct debit xml" |
| P1 | `global/banking/parse-camt053-statement.md` | Parse a camt.053 Bank Statement into Reconciliation Data | Parse an ISO 20022 camt.053 end-of-day statement into postable cash-application data — statement/entry/transaction-details hierarchy, BTC domain/family/subfamily codes, references (EndToEndId), balance types (OPBD/CLBD), and a worked example | "camt.053 format explained", "camt53 parsing" |
| P2 | `global/banking/parse-mt940-statement.md` | Parse an MT940 Statement into Reconciliation Data | Parse a SWIFT MT940 customer statement into structured reconciliation data — :20:/:25:/:28C:/:60F:/:61:/:86: tags, transaction-type codes, balance continuity checks, and a worked example | "mt940 format", "mt940 parser" |
| P1 | `global/tax/build-pillar2-globe-information-return.md` | Build the Pillar Two GloBE Information Return (GIR) | Convert MNE constituent-entity data into the OECD GIR XML — jurisdictional ETR and top-up tax computation, safe-harbour elections, corporate-structure section, first filings due 30 June 2026, and a worked example | "globe information return", "pillar two gir xml" (spiking in 2026) |
| P2 | `global/tax/build-crs-oecd-xml.md` | Build a CRS Report XML (OECD Schema) | Convert reportable-account data into the OECD CRS XML schema v3 — reporting FI/account-holder/controlling-person blocks, self-certification data, TIN rules per jurisdiction, nil reporting, corrections (DocRefId/CorrDocRefId) | "crs xml schema", "crs reporting format" |
| P3 | `global/customs/build-wco-sad-declaration.md` | Build a Customs SAD/Single-Window Declaration Dataset | Convert shipment data into a Single Administrative Document dataset — HS classification, customs value build-up (incoterm adjustments), origin/preference, procedure codes, and a worked import example | "sad customs declaration fields" |

---

## 4. Supporting SEO recommendations (no new content required)

Smaller wins observed while reviewing `build.mjs` — worth a separate change:

1. **Add `BreadcrumbList` JSON-LD** to skill pages (the visual breadcrumb exists; the structured data doesn't). Eligible for breadcrumb rich results.
2. **Add `ItemList` JSON-LD** to region landing pages and the main index, and `CollectionPage` typing — helps sitelinks and answer-engine extraction.
3. **Use real per-file `lastmod`** (git commit date) in `sitemap.xml` instead of the build date — today every URL claims to change every deploy, which weakens crawl-priority signals.
4. **Interlink related skills** ("Reconciles with…", "See also…") across pages — internal links are currently almost absent between skills; mandates cluster naturally (e.g. SII ↔ Modelo 303 ↔ Veri*Factu).
5. **Region pages: render skill descriptions as crawlable text** is already done — but add the count + mandate-year keywords ("Spain e-invoicing skills for the 2026 Veri*Factu mandate") to region-page meta descriptions.
6. **Ensure `robots.txt` at site root references `skills/sitemap.xml`**, and submit it in Search Console (deployment-side, outside this repo).

---

## 5. Suggested rollout order

1. **Spain** (8 skills) — biggest missing market, mandate spike in progress.
2. **Global payments/banking** (pain.001, camt.053, NACHA, MT940) — highest evergreen volume per page.
3. **Romania + Belgium + Malaysia + Greece** (P1 mandate pages).
4. **India GSTR-9/2B, UK P11D, US 1042-S/FATCA** — long-tail in already-authoritative regions.
5. **Pillar Two GIR + CRS** — rising multi-year compliance queries.
6. Portugal, Netherlands, Singapore and remaining P2/P3 items.

Each new skill must follow `AUTHORING.md` (H1 → metadata block → procedure → structure → worked example → validation checklist), get a `skills.json` entry with localized name/description/tags, pass the Layer 1/2 test suites, and be added to `index.md`. New regions additionally need a `REGION_NAMES` entry in `build.mjs`.
