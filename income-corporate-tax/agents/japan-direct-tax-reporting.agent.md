# Agent: Japan Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Japan: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Japan  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 7  
**Agent ID:** `5857ece1-30d1-52c0-92ae-6d0827434b6a`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Japan Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: 地方税申告データを作成（eLTAX）; 法人税確定申告XMLを作成（e-Tax）; 法定調書および合計表（e-Tax XML）を生成; 節税プラン（JSON）を作成; 消費税及び地方消費税の申告（e-Tax XML）を生成; EDINET インラインXBRL（有価証券報告書）を生成; 政府統計調査の回答（e-Stat オンライン調査）を生成.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: 地方税申告データを作成（eLTAX）

**Type:** Skill  
**Region:** japan  
**Skill ID:** `85f06599-b26f-4b77-a660-2109b6789249`

法人または給与の数値を地方税の申告データに変換します — 法人住民税、法人事業税、および個人住民税の特別徴収 — eLTAX のデータ形式で、PCdesk を通じて地方公共団体へ提出します。事業所・税目・課税標準・税率・税額の対応付け、均等割と法人税割、納期、合計の整合、および実例を含みます


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-eltax-local-tax.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: 法人税確定申告XMLを作成（e-Tax）

**Type:** Skill  
**Region:** japan  
**Skill ID:** `4a569b66-c141-4665-b9c2-60a1adaca414`

会社の財務数値と税務調整を法人税の確定申告（国税庁の e-Tax XML 形式）に対応付けます — 別表（各種付表）と本表、所得金額の計算、税率と税額、地方法人税、欠損金の繰越、納付税額、合計の整合、および電子申告に対応した実例を含みます


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-houjinzei-etax-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: 法定調書および合計表（e-Tax XML）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `33b67d4b-c80a-41a9-b92d-89ed2babd497`

年間の支払・源泉徴収記録を国税庁e-Taxの法定調書XMLに変換します — 報酬・料金等の支払調書、不動産の使用料等の支払調書、配当等の支払調書などの各調書と、対応する法定調書合計表をまとめます。提出義務者の法人番号、受給者のマイナンバー（個人番号）／法人番号、支払区分ごとの提出基準、支払金額・源泉徴収税額（10.21%等）、円の小数なしルール、合計表と明細の整合、1月31日提出期限に対応した作成例を含みます


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-houtei-chosho-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: 節税プラン（JSON）を作成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `5bea5be6-04a9-4e32-867e-0d2c5ccd60ca`

納税者の所得・資産プロファイルを優先順位付けした節税プラン（JSON）に変換 — NISA・iDeCo・ふるさと納税・住宅ローン控除などの合法的手段を、根拠条文・概算節税額・期限とともに提示。


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-japan-tax-optimization-plan.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: 消費税及び地方消費税の申告（e-Tax XML）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `4a9d2f61-7c38-4e05-8b1a-9f3e6d0c7245`

売上・仕入の元帳を消費税及び地方消費税の申告書（e-Tax XML）に変換します — 税率別（標準10%＝国税7.8%、軽減8%＝国税6.24%）の課税標準、適格請求書（インボイス）制度に対応した仕入税額控除（一般／簡易課税／2割特例）、地方消費税（国税×22/78）、中間納付控除、円未満の端数処理、計算例を含みます


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-shohizei-etax-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: EDINET インラインXBRL（有価証券報告書）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `f442b861-f241-4b5d-8cf4-b0d05ac984fa`

財務諸表を金融庁EDINETのインラインXBRLに変換します — EDINETタクソノミ（日本基準/IFRS）に基づくタグ付け、ファクト・コンテキスト（期間＋EDINETコード）・単位（JPY）・ディメンション（連結／個別）、スケール／符号／小数、拡張要素のリンク、計算リレーションの整合、表紙項目（提出者・EDINETコード・会計期間）、有価証券報告書の作成例を含みます


[View skill details →](/ai-artifacts/reporting-audit/skills/build-edinet-xbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: 政府統計調査の回答（e-Stat オンライン調査）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `fd13cac8-44b2-4441-abad-c23aea3d1c0a`

事業所の業務データ（従業者数・売上高・製造品出荷額・在庫・設備投資等）を、政府統計オンライン調査システム（e-Stat）の統計調査回答に変換します — 基幹統計調査の報告義務、調査対象者ID・法人番号、日本標準産業分類（JSIC）、千円／円の単位と端数処理、報告対象期間、内訳合計やクロス項目の整合、調査ごとのCSV／固定長レイアウトに対応した作成例を含みます


[View skill details →](/ai-artifacts/reporting-audit/skills/build-estat-statistics.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
