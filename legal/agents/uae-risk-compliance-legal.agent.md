# Agent: United Arab Emirates Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for United Arab Emirates: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Arab Emirates  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 5  
**Agent ID:** `4101c62b-70b3-55e7-8f8b-4802aba0c928`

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

[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/build-goaml-str-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: تقديم إخطار وتقرير قواعد الجوهر الاقتصادي (ESR)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `eea31f30-fe32-4607-aaea-ba8271c0dd83`

حوّل بيانات الأنشطة ذات الصلة والدخل إلى إخطار وتقرير قواعد الجوهر الاقتصادي (ESR) عبر بوابة وزارة المالية — تفاصيل المرخَّص له والسنة المالية والنشاط ذي الصلة، ودخل النشاط، وأنشطة توليد الدخل الأساسية (CIGAs)، ومؤشرات الجوهر من الموظفين والمقار والنفقات في الإمارات، والإدارة والتوجيه عبر اجتماعات مجلس الإدارة، والإعفاءات، مع مثال ومراعاة المهل والقرار الوزاري رقم 100 لسنة 2020

[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/file-esr-notification-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: تقديم إقرار المالك المستفيد الحقيقي (UBO)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `8f991a00-d93b-487d-a051-7e0eda77e2be`

حوّل هيكل الملكية والسيطرة إلى إقرار المالك المستفيد الحقيقي (UBO) لدى السجل التجاري أو سلطة المنطقة الحرة وفق قرار مجلس الوزراء رقم 109 لسنة 2023 — سجل المستفيدين الحقيقيين، وسجل الشركاء والمساهمين، وسجل المديرين بالوكالة، وتتبّع الشخص الطبيعي الذي يملك أو يسيطر على 25% أو أكثر، والهوية الإماراتية أو الجواز، وأساس وتواريخ الانتفاع، مع مثال ومراعاة مهلة الإخطار بالتغييرات

[View skill details →](/ai-artifacts/risk-compliance-privacy/skills/file-ubo-declaration.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: إنشاء فهرس الإفصاح للتحكيم (DIFC-LCIA / DIAC) بصيغة PDF/A وملف CSV

**Type:** Skill  
**Region:** uae  
**Skill ID:** `5df627fc-0589-46a8-82d1-b23c3faccbc8`

حوّل مجموعة من المستندات إلى فهرس إفصاح للتحكيم في مركز دبي المالي العالمي (DIFC-LCIA) أو مركز دبي للتحكيم الدولي (DIAC) — مستندات بصيغة PDF/A للأرشفة مع ملف CSV للبيانات الوصفية وفق قواعد IBA لأخذ الأدلة لعام 2020 (المادة 3): معرّف المستند والتاريخ والمؤلف والمستلم والوصف الدقيق والصلة والأهمية والحيازة والسيطرة، وسجل الامتياز/السرية (المادة 9)، واللغة والترجمة وقيمة التجزئة، مع مثال

[View skill details →](/ai-artifacts/legal/skills/build-difc-diac-disclosure-index.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: إنشاء فاتورة قانونية بصيغة LEDES 1998B (UTBMS، بالدولار/الدرهم)

**Type:** Skill  
**Region:** uae  
**Skill ID:** `547b8f73-010d-4eb9-bc79-7fb2f2887c16`

حوّل ساعات العمل والمصروفات القانونية في الإمارات إلى فاتورة LEDES 1998B — ملف نصي مفصول بالشرطة العمودية بترتيب حقول ثابت وفق مواصفة لجنة LEDES، مع أكواد UTBMS للمهام والأنشطة والمصروفات، وأسطر الأتعاب والمصروفات وحسابها، وإجمالي الفاتورة، وثبات العملة (دولار أمريكي أو درهم)، وبيانات القائم بالعمل ومعرّفات العميل والقضية، لاستخدام الإدارات القانونية للشركات ومكاتب المحاماة، مع مثال

[View skill details →](/ai-artifacts/legal/skills/build-ledes-billing-uae.html)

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
