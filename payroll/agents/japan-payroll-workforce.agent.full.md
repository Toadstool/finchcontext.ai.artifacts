# Agent: Japan Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Japan: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Japan  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 3  
**Agent ID:** `7cfcac03-49bd-5e77-9640-94da79800221`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Japan Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: 年末調整による源泉徴収票・給与支払報告書を生成; 労働保険 年度更新（e-Gov）を生成; 社会保険の届出（e-Gov）を生成.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: 年末調整による源泉徴収票・給与支払報告書を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `16a4ad76-32d0-4e5f-aa09-e27f58aeaa08`

年末調整の結果を、従業員ごとの給与所得の源泉徴収票（国税・e-Tax）と市区町村への給与支払報告書（地方税・eLTAX、個人別明細書＋総括表）に変換します — 提出者の法人番号、従業員のマイナンバー、1月1日時点の住所による市区町村への振り分け、各種所得控除、復興特別所得税（×102.1%）、課税所得の1,000円未満切り捨て、合計表・総括表と明細の整合、1月31日提出期限に対応した作成例を含みます

**Full skill instructions — 年末調整による源泉徴収票・給与支払報告書を生成:**

# Build Japanese Withholding Slips from Year-End Adjustment (源泉徴収票)

## Skill: Convert year-end-adjustment (年末調整) results into 源泉徴収票 and 給与支払報告書

**Region:** Japan (日本)
**Category:** Tax — Payroll withholding (源泉徴収)
**Does:** Takes **year-end-adjustment (年末調整)** results and assembles the **withholding slip (給与所得の源泉徴収票)** for each employee, the national **法定調書合計表**, and the municipal **給与支払報告書 (個人別明細書 + 総括表)** — emitted as the e-Tax / eLTAX XML or the prescribed CSV dataset.
**Spec:** NTA e-Tax (国税) + eLTAX (地方税) — 源泉徴収票 / 給与支払報告書 (current dataset)

> **年末調整** reconciles, at year end, the tax withheld monthly against each employee's actual annual income-tax liability, applying deductions (basic, dependents, insurance, mortgage, etc.). The result feeds two near-identical outputs from the same data: the **源泉徴収票** filed to the NTA (a 法定調書) and the **給与支払報告書** filed to the employee's municipality (for resident tax / 住民税). Both are due by **January 31**. Element names below follow the form.

---

## When this applies

- An employer that paid salary and performed 年末調整 issues a **源泉徴収票** to every employee, and files copies as required to the tax office and (for almost all employees) the municipality as a **給与支払報告書**.
- High earners and certain cases require filing the 源泉徴収票 to the NTA; the 給与支払報告書 is filed for essentially all employees employed as of January 1 to their municipality of residence.

---

## Structure (year-end-adjustment → 源泉徴収票 / 給与支払報告書)

```
Header           payer 法人番号, 氏名/名称, 所在地; tax year
Employee         氏名 (kanji+kana), 住所 (Jan 1), 受給者番号, マイナンバー (個人番号), DOB
支払金額          gross salary paid (支払金額)
給与所得控除後     salary income after employment-income deduction
所得控除の額の合計  total deductions (基礎/配偶者/扶養/社会保険料/生命保険料 etc.)
源泉徴収税額       income tax withheld / settled after 年末調整
摘要             notes (dependents detail, mid-year joiner, etc.)
合計表 (national)  給与所得の源泉徴収票等の法定調書合計表
総括表 (municipal) per-municipality cover for 給与支払報告書 (count, totals)
```

---

## Data rules

- **Identifiers:** payer carries the **法人番号**; each employee carries **マイナンバー (12-digit 個人番号)**; the 給与支払報告書 is routed by the employee's **municipality of residence as of January 1**.
- **Same numbers, two destinations:** the 源泉徴収票 (NTA, via e-Tax) and the 給与支払報告書 個人別明細書 (municipality, via eLTAX) must carry **identical** 支払金額, deductions, and 源泉徴収税額 for the same employee.
- **Year-end-adjustment math:** 支払金額 → 給与所得控除後の金額 → less 所得控除の合計 → 課税給与所得 → tax per the brackets, including the **復興特別所得税 (×102.1%)**, then compared to tax already withheld (refund or collect the difference).
- Amounts in **JPY**, no decimals; apply the form's rounding (1,000-yen truncation of taxable income, etc.).
- The **法定調書合計表 / 総括表 totals reconcile** with the sum of the per-employee slips.

---

## Worked example (outline)

```
Payer: 株式会社サンプル, 法人番号 9234567890123, tax year 2025
Employee: 山田 太郎, 個人番号 ************, 住所(1/1) 東京都…
支払金額: 5,000,000
給与所得控除後: 3,560,000
所得控除合計: 1,200,000 (基礎+配偶者+社会保険料…)
課税給与所得: 2,360,000 → 算出税額 → ×102.1% = 源泉徴収税額 ...
```

Emitted as the 源泉徴収票 (e-Tax XML) + 法定調書合計表, and the 給与支払報告書 個人別明細書 + 総括表 (eLTAX), filed by January 31.

---

## Validation checklist

- [ ] **年末調整** performed; deductions applied; **復興特別所得税 (×102.1%)** included
- [ ] Payer **法人番号** and employee **マイナンバー** present; 住所 as of Jan 1 correct
- [ ] 源泉徴収票 (NTA) and 給与支払報告書 (municipality) carry **identical** figures per employee
- [ ] 給与支払報告書 routed to the correct **municipality of residence**; 総括表 per municipality
- [ ] Amounts whole JPY; 1,000-yen truncation of taxable income applied
- [ ] **合計表 / 総括表 totals reconcile** with the per-employee slips
- [ ] Filed via **e-Tax (国税)** and **eLTAX (地方税)** by **January 31**

---

*Last updated: 2026-09-27 — confirm the current 源泉徴収票 / 給与支払報告書 dataset, deduction amounts, tax brackets, 復興特別所得税 factor, identifiers (マイナンバー/法人番号), rounding, and the January 31 deadline against current NTA (nta.go.jp / e-Tax) and eLTAX (eltax.lta.go.jp) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: 労働保険 年度更新（e-Gov）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `7c429424-3876-494c-bd5a-d3644d2cdc41`

年間の賃金総額を労働保険の年度更新申告書（確定保険料・概算保険料）に変換し、GビズID認証によりe-Gov電子申請（API XML／CSV）として厚生労働省・労働局へ提出する形式を組み立てます — 労災保険（業種別料率）と雇用保険（一般／農林水産・清酒製造／建設）の賃金区分、労働保険番号（14桁）・法人番号、一般拠出金、概算と確定の差額精算、延納（最大3分割）、円の端数切り捨て、6月1日〜7月10日の申告・納付に対応した作成例を含みます

**Full skill instructions — 労働保険 年度更新（e-Gov）を生成:**

# Build Japanese Labour-Insurance Annual Declaration (労働保険 e-Gov)

## Skill: Convert payroll into the labour-insurance annual update (年度更新)

**Region:** Japan (日本)
**Category:** Social security / Payroll — 労働保険 (Roudou Hoken)
**Does:** Takes annual payroll totals and assembles the **labour-insurance annual declaration (労働保険 年度更新: 確定保険料・概算保険料申告書)** in the **e-Gov** electronic-application format (API XML / CSV via GビズID) submitted to the MHLW / 労働局.
**Spec:** MHLW / 労働局 — e-Gov 電子申請 (GビズID), 年度更新 申告書 (current format)

> **Labour insurance (労働保険)** bundles **workers' accident compensation (労災保険)** and **employment insurance (雇用保険)**. Each year employers run the **年度更新**: they settle the **確定保険料** (definite premium for the just-ended insurance year, computed on actual wages) and prepay the **概算保険料** (estimated premium for the new year). This is filed and paid in the **June 1 – July 10** window. It is separate from 社会保険 (health + pension). Element names below follow the declaration form.

---

## When this applies

- Any employer with workers covered by 労災保険 and/or 雇用保険 files the **年度更新** once per insurance year (**April 1 – March 31**).
- The declaration settles last year's estimate against actual wages and sets this year's estimate; the balance (difference) is paid (or carried/refunded), and large amounts may be paid in **3 instalments (延納)**.

---

## Structure (年度更新 申告書 → e-Gov)

```
Header           労働保険番号 (14-digit), business name/address, 法人番号, GビズID
確定保険料        actual annual wages (賃金総額) for the prior insurance year
   × 労災 rate (industry-specific) + 雇用 rate (一般/農林水産・清酒製造/建設)
   = definite premium (労災分 + 雇用分)
概算保険料        estimated wages for the new year × current rates = estimated premium
一般拠出金        asbestos health-damage relief levy (× 賃金総額)
Settlement       概算(prior) − 確定 = over/under; + new 概算 + 一般拠出金 = amount due
延納              optional split into up to 3 instalments
```

---

## Data rules

- **賃金総額 (total wages):** sum of wages paid in the insurance year; 労災 covers essentially all workers, 雇用 covers insured employees only — track the two wage bases separately where they differ.
- **Rates:** 労災保険料率 varies by **industry classification**; 雇用保険料率 differs by business type (一般 / 農林水産・清酒製造 / 建設) and splits between employer and employee portions — verify the current year's rates.
- **Identifiers:** the **労働保険番号 (14 digits)** identifies the establishment; the employer also carries the **法人番号**; e-Gov submission is authenticated with **GビズID**.
- **一般拠出金** (asbestos relief) is levied on the 賃金総額 at a small fixed rate and reported with the 確定 figures.
- Amounts in **JPY**, no decimals; premium = 賃金総額 × rate with the form's rounding (truncation) applied; the **settlement** reconciles prior-year 概算 against 確定.
- Filed via **e-Gov** (API XML or the prescribed CSV); an electronic receipt / 納付情報 is returned.

---

## Worked example (outline)

```
労働保険番号 13-1-01-123456-000, 法人番号 9234567890123, GビズID
確定 (FY2024): 賃金総額 50,000,000
   労災 (rate 3/1000): 150,000 ; 雇用 (rate 15.5/1000): 775,000 → 確定 925,000
概算 prior (FY2024 estimate): 900,000 → 不足額 25,000
概算 (FY2025): 賃金総額(見込) 50,000,000 → 925,000
一般拠出金: 50,000,000 × 0.02/1000 = 1,000
申告額 = 不足 25,000 + 概算 925,000 + 一般拠出金 1,000 = 951,000 (延納可)
```

Emitted as the e-Gov 年度更新 declaration (XML/CSV) and filed with payment by July 10.

---

## Validation checklist

- [ ] Current **年度更新** form/e-Gov format used; **GビズID** authentication present
- [ ] **労働保険番号 (14-digit)** and **法人番号** correct
- [ ] **賃金総額** computed correctly; 労災 vs 雇用 wage bases separated where they differ
- [ ] Current **労災 (industry) and 雇用 (business-type) rates** applied
- [ ] **確定保険料** = wages × rate; **概算保険料** set for the new year; settlement reconciles prior 概算 vs 確定
- [ ] **一般拠出金** included; amounts in whole JPY with correct truncation
- [ ] 延納 instalments computed if elected; filed and paid within **June 1 – July 10**

---

*Last updated: 2026-09-27 — confirm the current 労災/雇用 insurance rates, 一般拠出金 rate, the 年度更新 form and e-Gov (GビズID) format, identifiers, rounding, and the July 10 deadline against current MHLW / 労働局 (mhlw.go.jp / e-gov.go.jp) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: 社会保険の届出（e-Gov）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `33b8bc3b-dc05-41c3-b26e-6346f95dfee8`

従業員データを社会保険（健康保険・厚生年金保険）の届出（資格取得届・資格喪失届・算定基礎届・月額変更届・賞与支払届）に変換し、e-Gov電子申請（GビズID）または届書作成プログラムのCSV/XMLで日本年金機構へ提出します — 事業所整理記号、基礎年金番号/マイナンバーによる従業員特定、報酬の等級表からの標準報酬月額の決定、資格取得は5日以内、被扶養者、作成例を含みます

**Full skill instructions — 社会保険の届出（e-Gov）を生成:**

# Build Japanese Social-Insurance Notifications (e-Gov / 社会保険)

## Skill: Convert employee data into 社会保険 acquisition/loss/change notifications

**Region:** Japan (日本)
**Category:** Social security — 社会保険 (Shakai Hoken)
**Does:** Takes employee data and assembles the **social-insurance (社会保険: 健康保険・厚生年金保険) notifications** — qualification acquisition (資格取得届), loss (資格喪失届), and remuneration/change notifications — in the **e-Gov** electronic-application format (XML/CSV via the 届書作成プログラム) submitted to the Japan Pension Service / MHLW.
**Spec:** Japan Pension Service / MHLW — e-Gov 電子申請 (GビズID), 届書作成プログラム CSV/XML

> Social insurance in Japan bundles **health insurance (健康保険)** and **employees' pension (厚生年金保険)**; employers notify the **Japan Pension Service (日本年金機構)** of employee events electronically via **e-Gov** (authenticated with **GビズID**) or the 届書作成プログラム. This is distinct from **labour insurance** (労働保険: workers' comp + employment insurance, filed separately). Field names below follow the notification structure.

---

## When this applies

- An employer files a **資格取得届 (qualification acquisition)** when an employee starts (within **5 days**), a **資格喪失届 (loss)** when they leave, and remuneration notifications — the **算定基礎届** (annual standard-remuneration base, July) and **月額変更届** (when remuneration changes significantly).
- Bonuses are reported via the **賞与支払届**.

---

## Notification types

| Notification | Purpose |
|---|---|
| **資格取得届** | Enrol a new employee into health + pension insurance |
| **資格喪失届** | Remove an employee on separation |
| **算定基礎届** | Annual recalculation of the standard monthly remuneration (標準報酬月額) |
| **月額変更届** | Mid-year change when remuneration shifts by the threshold grades |
| **賞与支払届** | Report bonus payments (for premium calculation) |

---

## Input data required

| Group | Fields |
|---|---|
| Employer | 事業所整理記号 / 事業所番号 (office identifiers), name, GビズID account |
| Employee | name (kanji + kana), birth date, **基礎年金番号 / マイナンバー**, sex |
| Event | acquisition/loss/change date, reason code |
| Remuneration | monthly remuneration → **標準報酬月額** grade; bonus amount (賞与) |
| Dependents | dependent information (被扶養者) where applicable |

---

## Data rules

- **Standard monthly remuneration (標準報酬月額)** is determined by mapping actual remuneration onto the **grade table (等級)**; premiums = standard remuneration × the health and pension **insurance rates** (rates vary by prefecture/health-insurance society and year — verify).
- **資格取得** within **5 days** of the employment start; **資格喪失** on separation; the **月額変更届** is filed when remuneration changes by the threshold number of grades for the required consecutive months.
- **Identify the employee** by 基礎年金番号 and/or マイナンバー (My Number); the employer is identified by the office record symbol/number.
- **算定基礎届** (July) reports April–June remuneration to set the standard remuneration for the year.
- Submitted via **e-Gov** (GビズID authentication) or generated with the **届書作成プログラム** as the prescribed CSV/XML; an electronic receipt (公文書) is returned.

---

## Worked example (資格取得届 — outline)

```
Employer: 事業所整理記号 12-ABCDE, GビズID account
Employee: 山田 太郎 (ヤマダ タロウ), DOB 1990-04-01, 基礎年金番号 1234-567890, 男
Event: 資格取得 (acquisition), date 2025-05-01, reason = 新規採用
Remuneration: 月額 300,000円 → 標準報酬月額 等級 (mapped from the grade table)
Dependents: 配偶者 1 (被扶養者届 attached if applicable)
```

Emitted as the e-Gov 資格取得届 (CSV/XML) and submitted to the Japan Pension Service.

---

## Validation checklist

- [ ] Correct **notification type** (資格取得/資格喪失/算定基礎/月額変更/賞与) and current e-Gov format/届書作成プログラム version
- [ ] Employer office identifiers and **GビズID** present
- [ ] Employee identified by **基礎年金番号 / マイナンバー**; name in kanji + kana, DOB, sex
- [ ] Event date and reason code correct; **資格取得 within 5 days** of start
- [ ] **標準報酬月額** grade derived from the remuneration grade table; bonus reported via 賞与支払届
- [ ] 算定基礎届 reflects Apr–Jun remuneration (annual); 月額変更届 used for qualifying changes
- [ ] Dependents (被扶養者) reported where applicable; labour insurance handled separately
- [ ] Submitted via e-Gov; electronic receipt (公文書) confirmed

---

*Last updated: 2026-05-31 — insurance rates, the standard-remuneration grade table, and e-Gov formats change; confirm the current rates, grade table, notification deadlines, and the e-Gov / 届書作成プログラム format against current Japan Pension Service / MHLW (nenkin.go.jp) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
