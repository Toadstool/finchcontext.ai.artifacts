# Agent: United Arab Emirates Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for United Arab Emirates: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Arab Emirates  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 5  
**Agent ID:** `4101c62b-70b3-55e7-8f8b-4802aba0c928`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Arab Emirates Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: إنشاء بلاغ المعاملات المشبوهة (STR/SAR) بصيغة goAML; تقديم إخطار وتقرير قواعد الجوهر الاقتصادي (ESR); تقديم إقرار المالك المستفيد الحقيقي (UBO); إنشاء فهرس الإفصاح للتحكيم (DIFC-LCIA / DIAC) بصيغة PDF/A وملف CSV; إنشاء فاتورة قانونية بصيغة LEDES 1998B (UTBMS، بالدولار/الدرهم).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: إنشاء بلاغ المعاملات المشبوهة (STR/SAR) بصيغة goAML

**Type:** Skill  
**Region:** uae  
**Skill ID:** `08e9fa43-3e4a-4153-8091-ec3327262aa4`

حوّل بيانات حالة الاشتباه إلى بلاغ goAML بصيغة XML — بلاغ معاملة مشبوهة (STR) أو نشاط مشبوه (SAR) — يُقدَّم لوحدة المعلومات المالية (FIU) في مصرف الإمارات المركزي عبر منصة goAML — تحديد نوع البلاغ، وكتلة المعاملات بأطرافها ومبالغها بالدرهم أو كتلة النشاط، وتحديد الأشخاص والحسابات والكيانات بالكامل (الهوية الإماراتية/الجواز)، وصياغة أسباب الاشتباه، وعدم التنبيه، والتحقق من المخطط، مع مثال

**Full skill instructions — إنشاء بلاغ المعاملات المشبوهة (STR/SAR) بصيغة goAML:**

# Build UAE goAML STR/SAR (XML)

## Skill: Convert suspicious-activity case data into a goAML STR/SAR report

**Region:** United Arab Emirates (الإمارات العربية المتحدة)
**Category:** AML / regulatory — goAML (FIU)
**Does:** Takes a suspicious-activity case and assembles the **goAML XML** report — a **Suspicious Transaction Report (STR)** or **Suspicious Activity Report (SAR)** — that UAE reporting entities submit to the Financial Intelligence Unit (FIU) at the Central Bank (CBUAE) through the **goAML** portal.
**Spec:** UNODC **goAML** XML schema (~v5.x) as adopted by the UAE FIU

> goAML is the **UNODC** anti-money-laundering reporting platform used by the UAE FIU (and many FIUs worldwide — so this pattern also applies to Germany's FIU and others). Reporting entities (banks, exchange houses, DNFBPs, etc.) must register on goAML and file STRs/SARs (and other report types: FFR, DPMSR, etc.) when they suspect money laundering or terrorist financing. The element structure below follows the goAML report schema.

---

## When this applies

- A reporting entity that **knows or suspects** that funds/transactions relate to proceeds of crime or terrorist financing must file an **STR** (transaction-based) or **SAR** (activity-based) **without tipping off** the subject, promptly upon forming the suspicion.
- Other goAML report types exist (e.g. high-value dealer reports); this skill covers the STR/SAR core.

---

## Structure (goAML report → XML)

```
report
  rentity_id, rentity_branch          reporting entity ID + branch (FIU-assigned)
  submission_code (E = electronic), report_code (STR / SAR)
  entity_reference, fiu_ref_number
  submission_date, currency_code_local (AED)
  reporting_person                    the compliance officer submitting
  reason                              the suspicion narrative / grounds
  action                              the action taken by the reporting entity
  transaction (for STR) — repeating:
     transactionnumber, date_transaction, amount_local (AED), transmode_code
     t_from / t_from_my_client        originator (account/person/entity)
     t_to   / t_to_my_client          beneficiary (account/person/entity)
  activity (for SAR)                  involved parties + accounts without a completed transaction
  involved parties:
     person: name, DOB, nationality, ID document(s) (Emirates ID/passport), address
     account: institution, account number, currency
     entity: name, registration, address
  goods_services / addresses          as applicable
  report_indicators                   suspicion indicator code(s) from the FIU list
```

---

## Data rules

- **STR vs SAR:** an **STR** is built around one or more **transactions** (with from/to parties and amounts); a **SAR** reports suspicious **activity/parties** where a transaction may not have completed — choose the right `report_code` and populate the matching block.
- **Identify all involved parties fully:** persons (name, DOB, nationality, **ID documents**), accounts (institution, number, currency), and entities (registration) — weak party identification is the main quality failure.
- **The `reason`/narrative is central:** clearly state the grounds for suspicion (the indicators, the unusual pattern, why it's inconsistent with the customer profile) — factual and specific.
- **Amounts in AED** (with original currency where relevant); transaction dates (`date_transaction`) and modes (`transmode_code`) coded per the schema.
- **No tipping-off:** the report is confidential to the FIU; do not disclose to the subject.
- **Validate against the FIU's goAML schema version** and the portal's accepted code lists before upload; the FIU returns an acknowledgment/reference.

---

## Worked example (STR — outline)

```
report: rentity_id=98765, report_code=STR, submission_code=E, fiu_ref_number=...
reason: "Multiple structured cash deposits just under the reporting threshold over 5 days,
         inconsistent with the customer's declared business; rapid transfer out to a high-risk
         jurisdiction." (grounds for suspicion)
transaction 1: date_transaction 2025-05-10, amount_local 45,000 AED, transmode_code = cash deposit
   t_from_my_client: person — Ali Hassan, DOB 1988, nationality ..., Emirates ID ...
   t_to_my_client:   account — Bank X, AE.. IBAN
reporting person: MLRO (compliance officer)
```

Emitted as the goAML STR XML and uploaded to the FIU goAML portal.

---

## Validation checklist

- [ ] Correct **report_code** (STR vs SAR) and reporting-entity ID/branch; current FIU goAML schema version
- [ ] **Transaction block** (STR) with from/to parties and amounts, **or** activity/party block (SAR), populated correctly
- [ ] All involved **persons/accounts/entities fully identified** (IDs, DOB, nationality, account details)
- [ ] **Reason/narrative** states specific, factual grounds for suspicion
- [ ] Amounts in **AED** (+ original currency where relevant); dates and `transmode_code` coded per the schema
- [ ] Confidentiality preserved — **no tipping-off** of the subject
- [ ] Schema-validated against the FIU's accepted version/code lists; submitted via the goAML portal; acknowledgment retained

---

*Last updated: 2026-09-27 — the goAML schema version and FIU code lists change; confirm the current goAML schema, report types/codes, and submission rules against current UAE FIU / CBUAE goAML guidance before use. (The same goAML pattern applies to other FIUs, e.g. Germany.)*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: تقديم إخطار وتقرير قواعد الجوهر الاقتصادي (ESR)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `eea31f30-fe32-4607-aaea-ba8271c0dd83`

حوّل بيانات الأنشطة ذات الصلة والدخل إلى إخطار وتقرير قواعد الجوهر الاقتصادي (ESR) عبر بوابة وزارة المالية — تفاصيل المرخَّص له والسنة المالية والنشاط ذي الصلة، ودخل النشاط، وأنشطة توليد الدخل الأساسية (CIGAs)، ومؤشرات الجوهر من الموظفين والمقار والنفقات في الإمارات، والإدارة والتوجيه عبر اجتماعات مجلس الإدارة، والإعفاءات، مع مثال ومراعاة المهل والقرار الوزاري رقم 100 لسنة 2020

**Full skill instructions — تقديم إخطار وتقرير قواعد الجوهر الاقتصادي (ESR):**

# File UAE Economic Substance Notification & Report (ESR templates)

## Skill: Turn relevant-activity data into an ESR notification and substance report

**Region:** United Arab Emirates
**Category:** Government — ESR
**Does:** Takes a licensee's relevant-activity, income and operating data and assembles the **ESR Notification** and **ESR Report** — the annual filings UAE entities carrying on a Relevant Activity submit on the **Ministry of Finance ESR Portal** to demonstrate economic substance in the UAE.
**Spec:** Ministry of Finance (MoF) — **Economic Substance Regulations** Notification & Report templates on the MoF ESR Portal (current version)

> The Economic Substance Regulations (Cabinet Resolution No. 57 of 2020, with Ministerial Decision No. 100 of 2020 guidance) require UAE licensees and exempted licensees that carry on a **Relevant Activity** to file an **annual Notification** and, where relevant income is earned, an **annual Substance Report** evidencing the Economic Substance Test. Both are submitted electronically on the MoF ESR Portal. Field names below follow the Notification/Report templates, not a verbatim schema.

---
## When this applies
- A UAE entity (mainland or free-zone) carries on one or more **Relevant Activities**: banking, insurance, investment-fund management, lease-finance, headquarters, shipping, holding-company, intellectual property, or distribution & service-centre business.
- The **Notification** is filed first (declaring activity, income and financial year); a **Report** follows for periods in which **relevant income** was earned and the entity is not exempt.
- Note the regime is under review/transition for some periods — confirm whether a filing obligation still applies for the relevant financial year before submitting.

---
## Structure (templates → submission)
```
Notification (following the form):
  Licensee details            legal name, licence number, licensing authority, TRN (if any)
  Financial year              start / end dates of the reportable period
  Relevant Activity           which activity/activities are carried on
  Relevant income flag        whether income was earned from the activity
  Exemption claim             if exempt, the exemption category + evidence
  Parent / UBO / group        for IP and group-relevant cases

Report (where relevant income earned):
  Relevant income             amount of income from the Relevant Activity (AED)
  Core Income-Generating       CIGAs carried on in the UAE for the activity
    Activities (CIGAs)
  Substance indicators        full-time employees in UAE, premises, operating expenditure
  Management & direction       board meetings held in the UAE, directors present, quorum
  Outsourcing                  UAE service providers + monitoring/control evidence
  IP-specific (high-risk IP)   rebuttal evidence where applicable
```

---
## Data rules
- **Notification before Report:** the Notification establishes the activity and financial year; the Report can only be filed once the Notification for that period exists on the portal.
- **Relevant income drives the Report:** if no relevant income was earned, typically only the Notification is due — confirm against current guidance.
- **Substance Test:** the Report must evidence adequate **UAE employees, premises and expenditure**, that **CIGAs** were performed in the UAE, and that the activity was **directed and managed** in the UAE (board meetings, quorum, minutes).
- **Amounts in AED**; income, expenditure and asset figures should reconcile to the financial statements for the period.
- **Identifiers:** licence number, licensing authority and (where held) **TRN** must be accurate; deadlines run from the financial-year end (Notification typically 6 months; Report typically 12 months) — confirm current deadlines and penalties.

---
## Worked example (outline)
```
Licensee: ABC Holding LLC, licence 12345, free-zone authority, FY 2025-01-01 to 2025-12-31
Notification: Relevant Activity = Holding Company; relevant income = Yes; not exempt
Report:
  Relevant income 3,000,000.00 AED (dividends/interest)
  CIGAs: holding/managing equitable interests; employees 2 (UAE), premises in DMCC
  Operating expenditure 250,000.00 AED; board met in UAE (quorum, minutes on file)
```
Filed on the MoF ESR Portal within the deadlines for the financial year.

---
## Validation checklist
- [ ] **Relevant Activity** correctly identified; Notification filed before the Report
- [ ] **Relevant income** flag and amount (AED) consistent with the financial statements
- [ ] Substance evidenced: **UAE employees, premises, expenditure**, CIGAs performed in the UAE
- [ ] **Directed and managed in the UAE** — board meetings, quorum, minutes documented
- [ ] Outsourcing to UAE providers with monitoring; IP rebuttal evidence where applicable
- [ ] Exemption claims supported by evidence; licence number / authority / TRN correct
- [ ] Filed within the MoF ESR Portal **deadlines** for the financial year; obligation still applicable confirmed

---
*Last updated: 2026-06-04 — confirm the current schema/version, templates, exemptions, identifiers, and deadlines against current authority (mof.gov.ae ESR Portal) guidance before use, including any change in the regime's status for the relevant period.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: تقديم إقرار المالك المستفيد الحقيقي (UBO)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `8f991a00-d93b-487d-a051-7e0eda77e2be`

حوّل هيكل الملكية والسيطرة إلى إقرار المالك المستفيد الحقيقي (UBO) لدى السجل التجاري أو سلطة المنطقة الحرة وفق قرار مجلس الوزراء رقم 109 لسنة 2023 — سجل المستفيدين الحقيقيين، وسجل الشركاء والمساهمين، وسجل المديرين بالوكالة، وتتبّع الشخص الطبيعي الذي يملك أو يسيطر على 25% أو أكثر، والهوية الإماراتية أو الجواز، وأساس وتواريخ الانتفاع، مع مثال ومراعاة مهلة الإخطار بالتغييرات

**Full skill instructions — تقديم إقرار المالك المستفيد الحقيقي (UBO):**

# File UAE Ultimate Beneficial Owner Declaration (UBO register/form)

## Skill: Turn an ownership structure into a UAE UBO declaration

**Region:** United Arab Emirates
**Category:** Government — UBO
**Does:** Takes a company's ownership and control structure and assembles the **UBO declaration** — the Real Beneficiary, Nominee Director and Partners/Shareholders registers a UAE entity files with its **Registrar / licensing (free-zone) authority** to disclose its Ultimate Beneficial Owners.
**Spec:** Registrar / free-zone authority — **UBO declaration** under **Cabinet Resolution No. 109 of 2023** (Beneficial Owner Procedures), replacing Cabinet Resolution No. 58 of 2020 (current version)

> Cabinet Resolution No. 109 of 2023 requires most UAE companies (mainland and free-zone, with limited exemptions) to maintain and file a **Register of Real Beneficiaries**, a **Register of Partners/Shareholders**, and a **Register of Nominee Directors/Managers** with the relevant Registrar. A Real Beneficiary is generally a natural person who ultimately owns or controls (directly or indirectly) **25% or more** of shares/voting rights, or otherwise exercises ultimate control. Field names below follow the declaration form, not a verbatim schema.

---
## When this applies
- A UAE legal entity (LLC, free-zone company, etc.) must create/update its UBO registers and file the declaration with its Registrar — at incorporation and whenever ownership or control changes.
- Entities directly or wholly owned by the federal/local government, and certain regulated/listed entities, may be **exempt** — confirm the entity is in scope.
- Changes to beneficial owners, partners or nominee arrangements must be notified to the Registrar within the prescribed period (typically 15 days).

---
## Structure (registers → declaration)
```
Entity details (following the form):
  Legal name, licence number, licensing authority, legal form, address

Register of Real Beneficiaries (repeating natural persons):
  Full name (as in ID), nationality
  Emirates ID / passport number, date & place of birth
  Residential address, contact
  Basis of beneficial ownership   ownership % / voting rights / ultimate control
  Date became / ceased to be a beneficial owner

Register of Partners / Shareholders (repeating):
  Name, number & class of shares / ownership %, voting rights
  For corporate owners: the chain up to the natural-person UBO

Register of Nominee Directors / Managers (where applicable):
  Nominee name + the person on whose behalf they act
```

---
## Data rules
- **Identify the natural-person UBO(s):** trace the ownership chain through intermediate entities to the natural person(s) holding **≥25%** or exercising ultimate control; where no person meets the threshold, the senior managing official is recorded as the fallback.
- **Each individual fully identified:** name as per ID, nationality, **Emirates ID or passport number**, date/place of birth, address, and the **basis and date** of becoming a beneficial owner.
- **The three registers must reconcile:** the Partners/Shareholders register and the ownership chain must support the Real Beneficiaries determination; nominee arrangements disclosed.
- **Keep current:** notify the Registrar of changes within the prescribed period; non-filing/inaccurate filing attracts administrative penalties.
- Filed/maintained with the entity's **licensing authority** (the emirate's economic department for the mainland, e.g. Dubai DET, formerly DED, or the specific free-zone authority); DIFC/ADGM maintain their own beneficial-ownership regimes.

---
## Worked example (outline)
```
Entity: ABC Trading LLC, licence 56789, Dubai DET, LLC
Partners: Holdings X FZ-LLC 60%, Ms. A 40%
Chain: Holdings X FZ-LLC is owned 100% by Mr. B (natural person)
Real Beneficiaries register:
  Mr. B — basis: 60% indirect ownership via Holdings X — passport P1234567, since 2022-03-01
  Ms. A — basis: 40% direct ownership — Emirates ID 784-..., since 2020-01-15
Nominee directors: none
```
Filed with the licensing authority and kept current as ownership changes.

---
## Validation checklist
- [ ] Entity in scope (not an exempt government/regulated/listed entity)
- [ ] Natural-person **UBO(s)** identified via the ownership/control chain (**≥25%** or ultimate control; senior-official fallback)
- [ ] Each UBO fully identified: name, nationality, **Emirates ID / passport**, DOB, address, basis & dates
- [ ] **Partners/Shareholders** register reconciles with the Real Beneficiaries determination
- [ ] **Nominee directors/managers** disclosed where applicable
- [ ] Filed with the correct **licensing authority**; DIFC/ADGM use their own regimes
- [ ] Changes notified within the prescribed period (typically 15 days)

---
*Last updated: 2026-09-27 — confirm the current schema/version, registers, exemptions, thresholds, identifiers, and deadlines against current authority (relevant Registrar / free-zone authority, Cabinet Resolution No. 109 of 2023) guidance before use; DIFC/ADGM maintain separate regimes.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: إنشاء فهرس الإفصاح للتحكيم (DIFC-LCIA / DIAC) بصيغة PDF/A وملف CSV

**Type:** Skill  
**Region:** uae  
**Skill ID:** `5df627fc-0589-46a8-82d1-b23c3faccbc8`

حوّل مجموعة من المستندات إلى فهرس إفصاح للتحكيم في مركز دبي المالي العالمي (DIFC-LCIA) أو مركز دبي للتحكيم الدولي (DIAC) — مستندات بصيغة PDF/A للأرشفة مع ملف CSV للبيانات الوصفية وفق قواعد IBA لأخذ الأدلة لعام 2020 (المادة 3): معرّف المستند والتاريخ والمؤلف والمستلم والوصف الدقيق والصلة والأهمية والحيازة والسيطرة، وسجل الامتياز/السرية (المادة 9)، واللغة والترجمة وقيمة التجزئة، مع مثال

**Full skill instructions — إنشاء فهرس الإفصاح للتحكيم (DIFC-LCIA / DIAC) بصيغة PDF/A وملف CSV:**

# Build DIFC/DIAC Arbitration Disclosure Index (PDF/A + metadata CSV)

## Skill: Turn a document collection into a DIFC/DIAC disclosure index

**Region:** United Arab Emirates
**Category:** Legal / Arbitration
**Does:** Takes a collection of evidentiary documents and assembles the **disclosure index** — archival **PDF/A** document set plus a **metadata CSV** capturing the fields a Request to Produce uses — for document production in **DIFC-LCIA / DIAC** arbitration, following the **IBA Rules on the Taking of Evidence in International Arbitration (2020)**.
**Spec:** DIFC-LCIA / **DIAC** arbitration practice — disclosure index per **IBA Rules on the Taking of Evidence (2020), Article 3** (current version)

> In DIFC/DIAC seated arbitrations, document production is commonly governed by the **IBA Rules on the Taking of Evidence (2020)**. Article 3 frames Requests to Produce by **description, relevance/materiality and possession/custody/control**. This skill produces an exhibit-ready set: each document rendered as **PDF/A** (archival) with a **metadata CSV** describing it. Column/field names below follow the IBA Article 3 production fields, not a verbatim schema; DIAC applies its 2022 Arbitration Rules.

---
## When this applies
- A party is producing (or logging for a Redfern Schedule / privilege log) documents in a DIFC-LCIA or DIAC arbitration and needs a consistent, searchable index.
- The tribunal has ordered production by reference to the **IBA Rules (2020)**, or the parties have adopted them.
- Bundles must be delivered in a stable archival format (PDF/A) with reliable metadata for the tribunal and opposing counsel.

---
## Structure (documents → index)
```
Per document (rendered as PDF/A) and one CSV row (following IBA Art. 3 fields):
  DocID                exhibit / Bates reference (unique, sequential)
  Filename             the PDF/A file name
  Date                 document date (ISO YYYY-MM-DD)
  Author / From        author or sender
  Recipient / To       recipient(s); cc
  DocumentType         email, contract, invoice, memo, etc.
  Description          narrow & specific description (IBA Art. 3.3(a))
  Relevance/Materiality reason the document is relevant & material (Art. 3.3(b))
  Custody/Control      possession, custody or control basis (Art. 3.3(c))
  Privilege            none / privileged / redacted + ground (Art. 9)
  Confidentiality      confidentiality designation
  Language / Translation original language; translation reference if any
  PageCount, Hash      pages; file hash for integrity
```

---
## Data rules
- **One CSV row per produced document**, keyed by a unique sequential **DocID**; the Filename column must point to the actual PDF/A file.
- **PDF/A for archival fidelity:** documents are rendered/converted to **PDF/A** so the bundle is self-contained and stable; native files may accompany where format matters (spreadsheets).
- **IBA Art. 3 discipline:** the **Description** must be narrow and specific, **Relevance/Materiality** stated, and **possession/custody/control** identified; documents withheld on **privilege** (IBA Art. 9) are logged, not produced, with the ground.
- **Integrity:** a **hash** per file and a stable DocID let the tribunal and opponent verify the set; redactions are flagged in the Privilege/Confidentiality columns.
- **Bilingual context:** original language is recorded; Arabic/English translations are cross-referenced (DIFC proceedings are typically in English; onshore DIAC matters may involve Arabic).
- Costs/expenses referenced elsewhere are in **AED** where applicable; this index itself is descriptive, not financial.

---
## Worked example (outline)
```
DOC-00012, "DOC-00012_supply-agreement.pdf", 2023-04-11,
  Author: Claimant CFO; Recipient: Respondent; Type: contract;
  Description: "Executed supply agreement dated 11 Apr 2023 between the parties";
  Relevance: "Establishes delivery obligations in dispute"; Custody: "Claimant's possession";
  Privilege: none; Confidentiality: confidential; Language: English;
  PageCount: 14; Hash: sha256:ab12...
DOC-00013 ... (email chain, partially redacted — privilege: legal advice, Art. 9.2(b))
```
The PDF/A set plus the metadata CSV is exchanged per the production order / Redfern Schedule.

---
## Validation checklist
- [ ] One CSV row per document; **DocID** unique & sequential; Filename resolves to the PDF/A
- [ ] Documents rendered as **PDF/A** (archival); native files attached where needed
- [ ] **Description** narrow & specific; **Relevance/Materiality** and **Custody/Control** stated (IBA Art. 3)
- [ ] Withheld documents **logged with privilege ground** (IBA Art. 9), not produced
- [ ] **Hash** per file and redaction/confidentiality flags present
- [ ] Original language recorded; translations cross-referenced
- [ ] Index aligns with the production order / Redfern Schedule and DIFC-LCIA or DIAC (2022 Rules) directions

---
*Last updated: 2026-06-04 — confirm the current schema/version, the applicable IBA Rules (2020) and DIAC/DIFC-LCIA rules, identifiers, and procedural directions against current authority (difc.ae / diac.ae / tribunal orders) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: إنشاء فاتورة قانونية بصيغة LEDES 1998B (UTBMS، بالدولار/الدرهم)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `547b8f73-010d-4eb9-bc79-7fb2f2887c16`

حوّل ساعات العمل والمصروفات القانونية في الإمارات إلى فاتورة LEDES 1998B — ملف نصي مفصول بالشرطة العمودية بترتيب حقول ثابت وفق مواصفة لجنة LEDES، مع أكواد UTBMS للمهام والأنشطة والمصروفات، وأسطر الأتعاب والمصروفات وحسابها، وإجمالي الفاتورة، وثبات العملة (دولار أمريكي أو درهم)، وبيانات القائم بالعمل ومعرّفات العميل والقضية، لاستخدام الإدارات القانونية للشركات ومكاتب المحاماة، مع مثال

**Full skill instructions — إنشاء فاتورة قانونية بصيغة LEDES 1998B (UTBMS، بالدولار/الدرهم):**

# Build UAE Legal LEDES 1998B Invoice (UTBMS, USD/AED)

## Skill: Turn UAE legal time & expenses into a LEDES 1998B invoice

**Region:** United Arab Emirates
**Category:** Legal / Arbitration
**Does:** Takes a law firm's (or in-house team's) recorded time and expenses for a UAE matter and assembles the **LEDES 1998B** electronic invoice — the pipe-delimited fixed-layout file, coded with **UTBMS** task/activity/expense codes, that corporate clients ingest into e-billing systems.
**Spec:** LEDES Oversight Committee — **LEDES 1998B** (pipe-delimited) using **UTBMS** code sets, in **USD or AED** (current version)

> **LEDES 1998B** is the long-standing pipe-delimited legal e-billing format published by the LEDES Oversight Committee. Each line item carries a **UTBMS** task code (e.g. L-series litigation / B-series bankruptcy) and an activity or expense code. UAE corporate legal departments and outside counsel use it for matter billing; amounts are commonly in **USD** for international clients or **AED** for local billing. Field names below follow the LEDES 1998B record layout, not a verbatim schema.

---
## When this applies
- A law firm bills a corporate client (or an in-house team allocates cost) for a UAE matter through an e-billing platform that ingests **LEDES 1998B**.
- Time and expense entries are coded with **UTBMS** and need to be exported as the fixed pipe-delimited file rather than a PDF invoice.
- Both contentious (arbitration/litigation) and advisory matters are billed this way; currency is set by the client (USD or AED).

---
## Structure (time/expense → LEDES 1998B)
```
File header (following the form):
  LEDES1998B[]  field-name header line, then one [] -terminated line per item

Per line item (24 fields, in this order):
  INVOICE_DATE, INVOICE_NUMBER
  CLIENT_ID, LAW_FIRM_MATTER_ID, INVOICE_TOTAL
  BILLING_START_DATE, BILLING_END_DATE, INVOICE_DESCRIPTION
  LINE_ITEM_NUMBER
  EXP/FEE/INV_ADJ_TYPE          F = fee, E = expense
  LINE_ITEM_NUMBER_OF_UNITS     hours (fees) / quantity (expenses)
  LINE_ITEM_ADJUSTMENT_AMOUNT   negative for a write-down, 0.00 if none
  LINE_ITEM_TOTAL               units x unit cost (+ adjustment)
  LINE_ITEM_DATE
  LINE_ITEM_TASK_CODE           UTBMS task (e.g. L210, B110), fee lines
  LINE_ITEM_EXPENSE_CODE        UTBMS expense (E101...), expense lines
  LINE_ITEM_ACTIVITY_CODE       UTBMS activity (A101...), fee lines
  TIMEKEEPER_ID
  LINE_ITEM_DESCRIPTION
  LAW_FIRM_ID
  LINE_ITEM_UNIT_COST           hourly rate (fees) / unit price (expenses)
  TIMEKEEPER_NAME, TIMEKEEPER_CLASSIFICATION
  CLIENT_MATTER_ID
```

---
## Data rules
- **Pipe-delimited, fixed field order:** the file begins with `LEDES1998B[]`, then the field-name header, then each record terminated by `[]`; field order must match the header exactly or the e-billing system rejects it.
- **UTBMS coding required:** every fee line carries a **task code** (litigation L-series, e.g. L210; bankruptcy B-series, e.g. B110) and an **activity code** (A-series); expense lines carry an **expense code** (E-series).
- **Math must foot:** `LINE_ITEM_TOTAL = units × LINE_ITEM_UNIT_COST + LINE_ITEM_ADJUSTMENT_AMOUNT` (adjustments negative for write-downs); **INVOICE_TOTAL = Σ line-item totals**; fees vs. expenses flagged correctly (F/E).
- **Currency consistency:** all amounts in a single currency per invoice — **USD** for international clients or **AED** for local — matching the engagement terms; do not mix.
- **Timekeeper integrity:** each fee line ties to a valid **TIMEKEEPER_ID**, name and classification (partner/associate/paralegal) with the agreed hourly rate in **LINE_ITEM_UNIT_COST**.
- **Identifiers:** CLIENT_ID, LAW_FIRM_MATTER_ID / CLIENT_MATTER_ID and INVOICE_NUMBER must match the client's records; VAT, where applicable, is handled per the client's e-billing configuration.

---
## Worked example (outline)
```
LEDES1998B[]
INVOICE_DATE|INVOICE_NUMBER|CLIENT_ID|LAW_FIRM_MATTER_ID|INVOICE_TOTAL|BILLING_START_DATE|BILLING_END_DATE|INVOICE_DESCRIPTION|LINE_ITEM_NUMBER|EXP/FEE/INV_ADJ_TYPE|LINE_ITEM_NUMBER_OF_UNITS|LINE_ITEM_ADJUSTMENT_AMOUNT|LINE_ITEM_TOTAL|LINE_ITEM_DATE|LINE_ITEM_TASK_CODE|LINE_ITEM_EXPENSE_CODE|LINE_ITEM_ACTIVITY_CODE|TIMEKEEPER_ID|LINE_ITEM_DESCRIPTION|LAW_FIRM_ID|LINE_ITEM_UNIT_COST|TIMEKEEPER_NAME|TIMEKEEPER_CLASSIFICATION|CLIENT_MATTER_ID[]
20260531|INV-7781|ACME-UAE|M-2026-014|3550.00|20260501|20260531|May 2026 fees and expenses|1|F|6.00|0.00|3000.00|20260512|L210||A103|TK-101|Draft Statement of Defence|FIRMX|500.00|A. Counsel|Partner|M-2026-014[]
20260531|INV-7781|ACME-UAE|M-2026-014|3550.00|20260501|20260531|May 2026 fees and expenses|2|E|1.00|0.00|550.00|20260520||E124|||Arbitration filing fee|FIRMX|550.00|||M-2026-014[]
```
Invoice total = 3,550.00 (USD) = 3,000.00 fees (6.00 h × 500.00) + 550.00 expense; every row has the header's 24 fields and ends with `[]`.

The file is uploaded to the client's e-billing system for review and payment.

---
## Validation checklist
- [ ] File opens with `LEDES1998B[]` + field-name header; each record terminated by `[]`, field order matching the header
- [ ] Every fee line has a **UTBMS task + activity code**; expense lines an **E-series** code; F/E flag correct
- [ ] `LINE_ITEM_TOTAL = units × LINE_ITEM_UNIT_COST + LINE_ITEM_ADJUSTMENT_AMOUNT`; **INVOICE_TOTAL = Σ line totals**
- [ ] Single **currency** per invoice (**USD or AED**) matching engagement terms
- [ ] Valid **TIMEKEEPER_ID** / name / classification and agreed **LINE_ITEM_UNIT_COST** per fee line
- [ ] CLIENT_ID, matter IDs and INVOICE_NUMBER match the client's records
- [ ] Passes the client's e-billing import validation

---
*Last updated: 2026-09-27 — confirm the current LEDES 1998B layout and UTBMS code sets against the LEDES Oversight Committee specification, and the client's e-billing requirements (currency, VAT handling), before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
