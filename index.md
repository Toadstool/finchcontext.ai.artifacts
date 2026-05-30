# Skills Repository Index

Regional library of **actionable** regulatory/finance skills, organized by geography and topic category. Each skill *does something* — it converts ordinary source data into the exact structured format (XML/JSON/fixed-width) the local tax authority, social-security body, health insurer, or e-invoicing system expects.

---

## Structure

```
<region>/
  <category>/
    <skill-name>.md
```

Each `.md` file is a self-contained recipe: the input data required, target namespaces/identifiers, field-level mapping, code tables, calculation rules, a complete worked example, a validation checklist, and **evidence of customer demand** with cited sources.

---

## Regions and Skills


### Poland

| Category | Skill | Description |
|---|---|---|
| [jpk](poland/jpk/) | [build-jpk-v7m-xml](poland/jpk/build-jpk-v7m-xml.md) | Takes a month's sales and purchase VAT records plus the computed VAT-return figures and emits a valid **JPK_V7M** XML — the combined VAT records + declaration file that VAT-registered taxpayers send monthly to the Ministerstwo Finansów (… |
| [ksef](poland/ksef/) | [generate-ksef-fa2-xml](poland/ksef/generate-ksef-fa2-xml.md) | Reads a source invoice — a PDF, a CSV/JSON export, or pasted text — extracts the invoice data, and emits a valid FA(2) XML document ready to send to KSeF. |
| [zus](poland/zus/) | [build-zus-rca-raport](poland/zus/build-zus-rca-raport.md) | Dla każdego ubezpieczonego buduje imienny raport **ZUS RCA** — wykazuje podstawy wymiaru i należne składki na ubezpieczenia społeczne i zdrowotne za miesiąc, z kodem tytułu ubezpieczenia; raport stanowi podstawę zestawienia w deklaracji… |

---

### United States

| Category | Skill | Description |
|---|---|---|
| [foia](us/foia/) | [foia-request-guide](us/foia/foia-request-guide.md) | Filing and managing federal FOIA requests — agency identification, request drafting, fee waivers, exemptions, appeals, and litigation under 5 U.S.C. § 552 |
| [health-insurance](us/health-insurance/) | [build-1095c-air](us/health-insurance/build-1095c-air.md) | Takes an Applicable Large Employer's monthly offer-of-coverage data and maps it onto Form 1095-C (with the 1094-C transmittal), producing the Part II Line 14/15/16 code values and the records for an electronic filing through the IRS Affo… |
| [information-returns](us/information-returns/) | [build-1099-iris-csv](us/information-returns/build-1099-iris-csv.md) | Takes the payer's payee/payment data and maps it onto the IRS Information Returns Intake System (IRIS) intake format — a CSV upload through the IRIS Taxpayer Portal or an XML transmission via IRIS A2A — for electronically filing the 1099… |
| [payroll](us/payroll/) | [build-940-futa](us/payroll/build-940-futa.md) | Takes a year's total payroll and state-by-state FUTA-taxable wages and maps them onto IRS Form 940 (and Schedule A for credit-reduction states), producing the line-by-line annual Federal Unemployment Tax Act return for paper or 94x MeF e… |
| [payroll](us/payroll/) | [build-941-quarterly](us/payroll/build-941-quarterly.md) | Takes a quarter's wage, withholding, and tax-liability data and maps it onto IRS Form 941, the employer's quarterly federal tax return, producing the line-by-line values for a paper file or for transmission through an IRS-authorized e-fi… |
| [payroll](us/payroll/) | [build-w2-efw2](us/payroll/build-w2-efw2.md) | Takes annual payroll data and assembles the EFW2 fixed-width file that employers upload to the SSA Business Services Online (BSO) portal to electronically file Form W-2 Copy A. |
| [tax](us/tax/) | [build-1040es-estimated](us/tax/build-1040es-estimated.md) | Takes a taxpayer's projected income, deductions, and prior-year tax and computes the required annual estimated tax, the safe-harbor amount, and the four quarterly installments, producing the Form 1040-ES voucher values (or the figures fo… |
| [tax](us/tax/) | [collect-w9-tin](us/tax/collect-w9-tin.md) | Takes a payee's identifying data and produces a complete, valid Form W-9 (Rev. March 2024) — correct name/TIN pairing, federal tax classification, exempt-payee and FATCA codes, and the signed certification — so the requester can issue 10… |

---

### Czech

| Category | Skill | Description |
|---|---|---|
| [einvoicing](czech/einvoicing/) | [generate-isdoc-xml](czech/einvoicing/generate-isdoc-xml.md) | Takes ordinary invoice data and produces an ISDOC (`Invoice`) XML document — the Czech national e-invoice format used for domestic B2B/B2G exchange. |

---

### Slovakia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](slovakia/einvoicing/) | [generate-en16931-ubl-xml](slovakia/einvoicing/generate-en16931-ubl-xml.md) | Takes ordinary invoice data and produces an EN 16931-compliant UBL 2.1 `Invoice` document — the structured format for Slovak B2G submission to IS EFA and B2B exchange over the Peppol network (Peppol BIS Billing 3.0). |

---

### United Kingdom

| Category | Skill | Description |
|---|---|---|
| [mtd](uk/mtd/) | [build-mtd-vat-return-json](uk/mtd/build-mtd-vat-return-json.md) | Takes the nine VAT-return box figures and produces the JSON body to submit a VAT return via HMRC's MTD VAT API (`POST /organisations/vat/{vrn}/returns`). |
| [paye](uk/paye/) | [build-p11d-benefits-submission](uk/paye/build-p11d-benefits-submission.md) | Takes each employee's taxable benefits and expenses (company car, fuel, medical insurance, loans, etc.) and produces the per-employee P11D figures plus the employer-level P11D(b) Class 1A NIC declaration, for electronic submission via HM… |
| [paye](uk/paye/) | [build-paye-starter-checklist](uk/paye/build-paye-starter-checklist.md) | Takes a new employee's circumstances (and any P45) and produces the HMRC Starter Checklist statement A/B/C plus the starting tax code and basis (cumulative vs week1/month1), ready to seed the first Full Payment Submission (FPS). |
| [paye](uk/paye/) | [build-rti-eps-submission](uk/paye/build-rti-eps-submission.md) | Builds the `IRenvelope` GovTalk XML for an Employer Payment Summary (EPS) — used to reclaim statutory payments, declare the Apprenticeship Levy, claim Employment Allowance, report CIS deductions suffered, or send a "no payment due" / per… |
| [paye](uk/paye/) | [build-rti-fps-submission](uk/paye/build-rti-fps-submission.md) | Takes one pay period's payroll figures (per employee) and produces the `IRenvelope` GovTalk XML for a Full Payment Submission (FPS), submitted to HMRC on or before each payday via the Transaction Engine / Government Gateway. |

---

### Germany

| Category | Skill | Description |
|---|---|---|
| [einvoicing](germany/einvoicing/) | [generate-xrechnung-xml](germany/einvoicing/generate-xrechnung-xml.md) | Takes ordinary invoice data and produces an EN 16931-compliant XRechnung in UN/CEFACT CII (`CrossIndustryInvoice`) form, suitable for B2G submission and domestic B2B. |
| [payroll](germany/payroll/) | [build-lohnsteuer-anmeldung](germany/payroll/build-lohnsteuer-anmeldung.md) | Takes the amounts of wage tax, solidarity surcharge and church tax an employer withheld in a period and maps them onto the official ELSTER *Lohnsteuer-Anmeldung* (LStA) Kennzahlen for electronic transmission to the Betriebsstätten-Finanz… |
| [socialsecurity](germany/socialsecurity/) | [build-deuev-sv-meldung](germany/socialsecurity/build-deuev-sv-meldung.md) | Takes an employee's master and earnings data and builds a *Meldung zur Sozialversicherung* under the DEÜV (Datenerfassungs- und Übermittlungsverordnung) — for example a registration (Anmeldung) or deregistration (Abmeldung) — with the co… |
| [vat](germany/vat/) | [build-ustva-elster-xml](germany/vat/build-ustva-elster-xml.md) | Takes a period's output- and input-VAT figures and maps them onto the official ELSTER *Umsatzsteuer-Voranmeldung* (UStVA) Kennzahlen, ready for electronic transmission to the Finanzamt via ELSTER/ERiC. |
| [vat](germany/vat/) | [build-zusammenfassende-meldung](germany/vat/build-zusammenfassende-meldung.md) | Takes a period's intra-community supplies, triangular (§ 25b) transactions and intra-community services, and builds the *Zusammenfassende Meldung* (ZM) line set keyed by customer VAT-ID, ready for electronic submission to the Bundeszentr… |

---

### France

| Category | Skill | Description |
|---|---|---|
| [einvoicing](france/einvoicing/) | [generate-facturx-xml](france/einvoicing/generate-facturx-xml.md) | Takes ordinary invoice data and produces the UN/CEFACT CII (`CrossIndustryInvoice`) XML that is embedded as `factur-x.xml` inside a Factur-X PDF/A-3, and routed through a Plateforme de Dématérialisation Partenaire (PDP). |
| [social](france/social/) | [build-attestation-salaire-dsn-arret](france/social/build-attestation-salaire-dsn-arret.md) | Takes an employee work-stoppage event and produces the *signalement « arrêt de travail »* NEODeS event file (the dematerialised *attestation de salaire*) deposited on net-entreprises, which the CPAM uses to open rights and compute the IJ… |
| [social](france/social/) | [build-dsn-mensuelle](france/social/build-dsn-mensuelle.md) | Takes monthly payroll data and produces the structured NEODeS file (the *Déclaration Sociale Nominative*, DSN mensuelle) deposited on net-entreprises.fr, which feeds URSSAF, CPAM, France Travail and the retirement funds in a single submi… |

---

### Japan

| Category | Skill | Description |
|---|---|---|
| [consumption-tax](japan/consumption-tax/) | [build-shohizei-return-etax](japan/consumption-tax/build-shohizei-return-etax.md) | Takes a period's taxable sales and purchases (split by rate) and produces the figures for the *消費税及び地方消費税の確定申告書（一般用）第一表* and *第二表*, computing national consumption tax, local consumption tax, and the amount payable for e-Tax submission to… |
| [corporate-tax](japan/corporate-tax/) | [build-hojinzei-return-etax-eltax](japan/corporate-tax/build-hojinzei-return-etax-eltax.md) | Takes a company's accounting profit and tax adjustments and produces the figures for 法人税申告書 別表一 (national corporate tax via e-Tax) plus the paired 法人住民税・法人事業税 return (via eLTAX), computing taxable income, the corporate-tax liability, and… |
| [qualified-invoice](japan/qualified-invoice/) | [generate-jp-pint-invoice-xml](japan/qualified-invoice/generate-jp-pint-invoice-xml.md) | Takes ordinary invoice data and produces a JP PINT UBL `Invoice` — the Japanese Peppol specification used to exchange qualified invoices (適格請求書) for consumption-tax input-credit purposes. |

---

### Uae

| Category | Skill | Description |
|---|---|---|
| [corporate-tax](uae/corporate-tax/) | [build-corporate-tax-registration-emaratax](uae/corporate-tax/build-corporate-tax-registration-emaratax.md) | Collects and structures the data needed to register a taxable person for UAE Corporate Tax on the FTA EmaraTax portal — entity identity, licence(s), business activities, owners, authorised signatory, and first tax period — producing a re… |
| [einvoicing](uae/einvoicing/) | [generate-pint-ae-invoice-xml](uae/einvoicing/generate-pint-ae-invoice-xml.md) | Takes ordinary invoice data and produces a PINT AE UBL `Invoice` — the UAE Peppol specification exchanged through Accredited Service Providers under the 5-corner (DCTCE) model, with data reported to the Federal Tax Authority. |
| [vat](uae/vat/) | [build-vat201-return-emaratax](uae/vat/build-vat201-return-emaratax.md) | Takes period sales/purchase figures and produces the box-by-box VAT201 return values (standard-rated supplies split by emirate, zero-rated, exempt, reverse-charge, recoverable input tax, net VAT due) ready to enter or import into the FTA… |

---

### Hungary

| Category | Skill | Description |
|---|---|---|
| [online-szamla](hungary/online-szamla/) | [build-nav-online-invoice-xml](hungary/online-szamla/build-nav-online-invoice-xml.md) | Takes ordinary invoice data and produces the `invoiceData` XML that is reported to NAV through the Online Számla system (base64-encoded inside a `manageInvoice` request). |

---

## Adding New Skills

1. Create or reuse a region folder: `<region>/`
2. Create or reuse a category folder: `<region>/<category>/`
3. Add a skill file named after the skill: `<region>/<category>/<skill-name>.md`
4. Append the skill to that region's `skills.json` (uuid, name, description, tags, file)

---

*Last updated: 2026-05-30*

