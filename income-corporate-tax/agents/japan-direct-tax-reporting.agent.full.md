# Agent: Japan Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Japan: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Japan  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 7  
**Agent ID:** `5857ece1-30d1-52c0-92ae-6d0827434b6a`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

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

**Full skill instructions — 地方税申告データを作成（eLTAX）:**

# Build Japanese Local-Tax Filing (eLTAX)

## Skill: Convert corporate/payroll figures into a local-tax filing via eLTAX

**Region:** Japan (日本)
**Category:** Local tax — 地方税 (eLTAX)
**Does:** Takes corporate or payroll figures and assembles the **local-tax filing** — corporate inhabitant tax (法人住民税), enterprise tax (法人事業税), and withholding inhabitant-tax (個人住民税の特別徴収) — in the **eLTAX** data format submitted through **PCdesk** to local governments.
**System:** Local Tax Agency / **eLTAX** (PCdesk) — 地方税 electronic filing

> **eLTAX** is the unified portal for **local** taxes (separate from national taxes on e-Tax). The main corporate filings are **法人住民税 (corporate inhabitant tax)** and **法人事業税 (enterprise tax)**, filed with each prefecture/municipality where the company has offices; payroll teams also use eLTAX for **特別徴収 (employer withholding of residents' inhabitant tax)** and the annual 給与支払報告書. Because liabilities are **apportioned across local jurisdictions**, one company often files to several. Field references follow the eLTAX forms.

---

## When this applies

- A corporation files 法人住民税 + 法人事業税 with each relevant prefecture/municipality, generally within **2 months** of the fiscal year-end (aligned with the national return), via eLTAX.
- Employers submit the annual **給与支払報告書** (by 31 January) and remit monthly **特別徴収** of employees' inhabitant tax through eLTAX.

---

## Structure (eLTAX filing)

```
Corporate local tax:
  Header           corporation number, fiscal period, jurisdictions (prefecture/municipality codes)
  法人事業税         enterprise tax base (income / added-value / capital for size-based 外形標準課税)
  法人住民税         corporate inhabitant tax = 法人税割 (× corporation-tax base) + 均等割 (per-capita)
  Apportionment     division of the tax base across jurisdictions by 従業者数 (employee count) etc.
Payroll (特別徴収):
  給与支払報告書     per-employee wage report to the employee's municipality (annual)
  特別徴収税額       monthly inhabitant-tax amounts withheld and remitted per municipality
```

---

## Calculation rules

- **法人住民税 = 法人税割 (corporation-tax amount × the local rate) + 均等割 (a flat per-capita amount based on capital and employee size)** — the 均等割 is due even at a loss.
- **法人事業税** is on income; **large companies** (capital > ¥100m) use **外形標準課税 (size-based taxation)** adding **付加価値割 (added-value)** and **資本割 (capital)** components; the **特別法人事業税** (national-but-collected-with-enterprise-tax) is added.
- **Apportionment (分割):** when a company has offices in several jurisdictions, the tax base is split using the **number of employees (従業者数)** (and sometimes office count) per jurisdiction — each gets its share.
- **特別徴収:** the employer withholds each employee's inhabitant tax monthly and remits to the employee's **municipality of residence**, based on the prior year's 給与支払報告書.
- Amounts in **JPY**; jurisdiction codes must be correct; consistency with the national 法人税 return (taxable income) is expected.

---

## Worked example (outline)

```
Corporation: fiscal year 2025, offices in Tokyo + Osaka
法人事業税: income base × prefectural rate (size-based components if capital > ¥100m)
法人住民税: 法人税割 = 法人税額 × local rate ; + 均等割 (per-capita by capital/employees)
Apportionment: tax base split Tokyo/Osaka by 従業者数 (e.g. 70/30)
→ separate eLTAX filings to Tokyo and Osaka authorities
特別徴収 (payroll): monthly inhabitant-tax remittance per employee's municipality
```

Submitted via eLTAX/PCdesk to the relevant local governments.

---

## Validation checklist

- [ ] Correct **jurisdictions** (prefecture/municipality codes) for all offices; current eLTAX forms used
- [ ] **法人住民税** = 法人税割 + 均等割 (per-capita due even at a loss)
- [ ] **法人事業税** computed; **外形標準課税** (added-value + capital) applied if capital > ¥100m; 特別法人事業税 added
- [ ] **Apportionment** of the tax base across jurisdictions by 従業者数 correct
- [ ] Consistency with the national **法人税** return (taxable income / corporation-tax amount)
- [ ] Payroll: **給与支払報告書** (by 31 Jan) and monthly **特別徴収** remittances to each municipality
- [ ] JPY amounts; filed via eLTAX within the deadline (~2 months after year-end)

---

*Last updated: 2026-05-31 — local-tax rates, the 均等割 table, size-based-taxation thresholds, and eLTAX forms change; confirm the current rates, apportionment rules, and eLTAX format against current Local Tax Agency / eLTAX (eltax.lta.go.jp) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: 法人税確定申告XMLを作成（e-Tax）

**Type:** Skill  
**Region:** japan  
**Skill ID:** `4a569b66-c141-4665-b9c2-60a1adaca414`

会社の財務数値と税務調整を法人税の確定申告（国税庁の e-Tax XML 形式）に対応付けます — 別表（各種付表）と本表、所得金額の計算、税率と税額、地方法人税、欠損金の繰越、納付税額、合計の整合、および電子申告に対応した実例を含みます

**Full skill instructions — 法人税確定申告XMLを作成（e-Tax）:**

# Build Japanese Corporation Tax Return (e-Tax XML)

## Skill: Convert corporate financials into a corporation-tax (法人税) return

**Region:** Japan (日本)
**Category:** Tax — 法人税 (Corporation Tax)
**Does:** Takes a company's financials and tax adjustments and maps them onto the **corporation-tax return (法人税の確定申告)** in the NTA **e-Tax** XML format — the 別表 (supporting schedules) and main return — for electronic filing.
**System:** NTA e-Tax (国税) — corporation-tax return (e-Tax schema)

> The Japanese corporation-tax return centres on **別表 (beppyō / appended tables)** — most importantly **別表四 (income adjustment: book profit → taxable income)** and **別表一 (tax computation)** — plus 別表五 (retained earnings and capital / tax payments and provisions) and others. National corporation tax is filed via **e-Tax**; **local** corporate taxes (法人住民税・事業税) go via **eLTAX** separately. Large corporations must e-file. Filed within **2 months** of fiscal year-end (extension possible). Table references below follow the 別表 structure.

---

## When this applies

- A corporation files the 確定申告 (final return) within **2 months** of the fiscal year-end (a 1-month extension is common with approval); interim (中間) returns may also apply.
- The return draws on the financial statements and the **税務調整 (tax adjustments)** that reconcile book profit to taxable income.

---

## Structure (法人税 return → e-Tax)

```
Header           corporation number (法人番号), 利用者識別番号, fiscal period, return type
別表四 (Schedule 4):  income computation — 当期利益 (book profit)
                     + 加算 (add-backs: non-deductible items) − 減算 (deductions)
                     → 所得金額 (taxable income)
別表一 (Schedule 1):  tax computation — taxable income × corporation-tax rate − credits
                     → 法人税額
別表五(一)(二):       retained earnings / tax & local-levy provisions
Other 別表:           depreciation (別表十六), donations, reserves, carried-forward losses (別表七)
Financial statements: 決算書 (B/S, P/L) attached
```

---

## Calculation rules

- **Taxable income (別表四) = book profit ± tax adjustments**: add back non-deductible items (excess entertainment, excess depreciation, certain taxes/penalties), deduct items not taxable; carried-forward losses (繰越欠損金, 別表七) reduce income subject to the deduction limit.
- **Corporation tax (別表一) = taxable income × the rate** (a **reduced rate** applies to the income band up to ¥8m for SMEs, the standard rate above — verify current rates), minus tax credits (e.g. R&D 試験研究費).
- **別表五(一)** tracks tax-basis retained earnings; **別表五(二)** tracks the corporation/local tax and provisions.
- **Depreciation** is limited to the tax-allowable amount (別表十六); any book depreciation above that limit is adjusted in 別表四.
- Amounts in **JPY** (whole yen); the financial statements (決算書) and 勘定科目内訳明細書 are attached.
- **Local** corporate taxes are filed separately via **eLTAX** — keep the two channels distinct.

---

## Worked example (outline)

```
別表四: 当期利益 50,000,000 + 加算 8,000,000 (excess depreciation, non-deductible) − 減算 3,000,000
        → 所得金額 55,000,000
        − 繰越欠損金 (within limit) → 課税所得
別表一: 課税所得 × rate (reduced rate on first ¥8m for SME, standard above) − 税額控除 → 法人税額
決算書 (B/S, P/L) attached
```

Emitted as the corporation-tax e-Tax XML and filed via e-Tax; local taxes go via eLTAX.

---

## Validation checklist

- [ ] Corporation number / 利用者識別番号 and fiscal period correct; current e-Tax schema and 別表 set used
- [ ] **別表四** reconciles book profit → taxable income (加算/減算 correct; carried-forward losses within limit)
- [ ] **別表一** tax = taxable income × current rate (SME reduced band applied), credits deducted
- [ ] Depreciation within the tax-allowable limit (別表十六); excess adjusted in 別表四
- [ ] 別表五(一)/(二) retained-earnings and tax provisions consistent
- [ ] **決算書** and 勘定科目内訳明細書 attached; JPY whole-yen amounts
- [ ] **Local** corporate taxes filed separately via **eLTAX**; e-file within 2 months (or extended deadline)

---

*Last updated: 2026-09-27 — corporation-tax rates, the SME reduced band, loss-carryforward limits, and the 別表/e-Tax schema change; confirm the current rates, adjustment rules, schedules, and the e-Tax schema against current NTA (nta.go.jp) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: 法定調書および合計表（e-Tax XML）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `33b67d4b-c80a-41a9-b92d-89ed2babd497`

年間の支払・源泉徴収記録を国税庁e-Taxの法定調書XMLに変換します — 報酬・料金等の支払調書、不動産の使用料等の支払調書、配当等の支払調書などの各調書と、対応する法定調書合計表をまとめます。提出義務者の法人番号、受給者のマイナンバー（個人番号）／法人番号、支払区分ごとの提出基準、支払金額・源泉徴収税額（10.21%等）、円の小数なしルール、合計表と明細の整合、1月31日提出期限に対応した作成例を含みます

**Full skill instructions — 法定調書および合計表（e-Tax XML）を生成:**

# Build Japanese Statutory Payment Records (法定調書 e-Tax XML)

## Skill: Convert annual payment records into 法定調書 plus their 合計表 (summary table)

**Region:** Japan (日本)
**Category:** Tax — 法定調書 (Statutory Payment Records)
**Does:** Takes annual payment and withholding records and assembles the **statutory payment records (法定調書)** — e.g. the **報酬・料金等の支払調書**, **不動産の使用料等の支払調書**, **配当等の支払調書** — together with the **法定調書合計表 (summary table)** in the NTA **e-Tax** XML format for electronic filing.
**Spec:** NTA e-Tax (国税) — 法定調書 / 法定調書合計表 (e-Tax kyōtsū XML, current version)

> A **法定調書** is a record that a payer must file with the tax office reporting amounts paid (fees, rent, dividends, retirement allowances, etc.) and the tax withheld, so the NTA can cross-check recipients' income. Each record type has a matching **合計表** that aggregates the year's records. Records cover the **calendar year** and are normally due by **January 31** of the following year. Element names below follow the form, not a verbatim schema.

---

## When this applies

- A payer (法定調書提出義務者) reports payments above the per-type filing thresholds — e.g. **報酬・料金等** (professional fees) generally over ¥50,000/year, **不動産の使用料等** (rent) over ¥150,000/year.
- The **給与所得の源泉徴収票** is also a 法定調書, but its summary (給与所得の源泉徴収票等の法定調書合計表) and the slips themselves are usually produced from year-end-adjustment (年末調整) output — see the dedicated payroll skill.
- Filers exceeding the e-filing threshold (e.g. 100+ of a given type in the base year) **must** file electronically via e-Tax/光ディスク.

---

## Structure (法定調書 → e-Tax)

```
合計表 (summary)   payer 法人番号/氏名, calendar year, record type,
                   count of records, total payment amount, total tax withheld
支払調書 records    one per payee/payment type:
   recipient        氏名/名称, address, マイナンバー (個人番号) / 法人番号
   payer            提出者 氏名/名称, 法人番号, 所在地
   payment          区分 (description), 支払金額 (gross), 源泉徴収税額 (withheld)
   摘要             notes (e.g. nature of fee, property location for rent)
```

---

## Data rules

- **Identifiers:** the payer carries the **法人番号 (13-digit corporate number)**; each payee carries **マイナンバー (12-digit 個人番号)** for individuals or **法人番号** for entities — both the payer's and the recipient's numbers are required on the record.
- **Thresholds:** include only payments meeting the per-type annual threshold; the **合計表** must report the **total** of all payments of that type (including those under the threshold) where the form requires it — confirm the type-specific instruction.
- **Amounts** are in **JPY** with no decimals; the **源泉徴収税額** (withholding, generally 10.21% incl. 復興特別所得税 on most fees) must reconcile with amounts paid to the tax office.
- The **合計表 count and totals** must equal the sum of the underlying 支払調書 records of that type.
- Names follow the form; the same XML envelope carries both the 合計表 and the individual records for each type.

---

## Worked example (報酬・料金等の支払調書 — outline)

```
合計表: type=報酬・料金等, year=2025, payer 法人番号 9234567890123,
        records=3, 支払金額計 1,800,000, 源泉徴収税額計 183,780
支払調書 (1 of 3):
  recipient: 税理士 山田 太郎, 個人番号 ************,（住所）
  payer:     株式会社サンプル, 法人番号 9234567890123
  区分:      税理士報酬
  支払金額:  600,000   源泉徴収税額: 61,260  (600,000 × 10.21%)
```

Emitted as the e-Tax 法定調書 XML (records + 合計表) and filed via e-Tax by January 31.

---

## Validation checklist

- [ ] Correct **record type(s)** selected; current e-Tax 法定調書 schema/version used
- [ ] Payer **法人番号** present; each payee carries **マイナンバー / 法人番号**
- [ ] Only payments meeting the **per-type threshold** included as records; 合計表 totals per form instruction
- [ ] **支払金額** and **源泉徴収税額** in whole JPY; withholding rate correct (e.g. 10.21%)
- [ ] 合計表 **count and totals reconcile** with the underlying 支払調書 records
- [ ] Withheld tax reconciles with amounts remitted to the tax office
- [ ] Filed via e-Tax (or 光ディスク) by **January 31**; e-filing used where mandatory

---

*Last updated: 2026-09-27 — confirm the current 法定調書 schema/version, filing thresholds, withholding rates, identifiers (マイナンバー/法人番号), rounding, and the January 31 deadline against current NTA (nta.go.jp / e-Tax) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: 節税プラン（JSON）を作成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `5bea5be6-04a9-4e32-867e-0d2c5ccd60ca`

納税者の所得・資産プロファイルを優先順位付けした節税プラン（JSON）に変換 — NISA・iDeCo・ふるさと納税・住宅ローン控除などの合法的手段を、根拠条文・概算節税額・期限とともに提示。

**Full skill instructions — 節税プラン（JSON）を作成:**

# Build a Japan Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Japanese taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Japan
**Category:** Tax optimization / planning (所得税・住民税, NISA, iDeCo)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Income Tax Act / 租税特別措置法), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice (税理士法 reserves formal advice to a 税理士). NISA limits, the iDeCo caps and the deduction amounts change with each 税制改正 — every figure is a template the AI must re-confirm for the current year. Remember 住民税 (~10%) sits on top of 所得税. Never invent a limit or rate; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence status, dependants (扶養), spouse income | Dependant/spouse deductions |
| Employment type (給与所得者 vs 自営業/個人事業主) and income | Drives the bracket and which levers apply |
| Marginal national rate if known, else taxable income | Values each deduction (add ~10% 住民税) |
| Existing NISA usage and iDeCo contributions YTD | Avoids exceeding annual/lifetime caps |
| Pension category (会社員/公務員/自営業) | Sets the iDeCo monthly ceiling |
| Mortgage (year, balance) | 住宅ローン控除 |
| Insurance premiums, medical spend, hometown-donation budget | Deduction levers |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume the pension category, NISA usage or income.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `nisa` — New NISA tax-free investment | 租税特別措置法 art. 37-14 | Investment gains & dividends tax-free (vs ~20.315%) | Annual cap (≈¥3.6M) and lifetime cap (≈¥18M) |
| `ideco` — defined-contribution pension | 確定拠出年金法; 所得税法 art. 75 | Full deduction of contributions from income | Monthly ceiling by pension category; locked to age 60 |
| `furusato_nozei` — hometown tax donation | 地方税法 art. 37-2; 所得税法 art. 78 | Net ¥2,000 cost; refunds 所得税+住民税; gifts | Limit scales with income/household; one-stop or filing |
| `jutaku_loan` — mortgage-loan credit | 租税特別措置法 art. 41 | Credit ~ a % of the year-end loan balance | Move-in year, residence and balance conditions |
| `seimei_hoken` — insurance-premium deduction | 所得税法 art. 76 | Deduction across life/medical/pension categories | Per-category caps |
| `iryohi` — medical-expense deduction | 所得税法 art. 73 | Deducts spend over the threshold (≈¥100k) | Or the セルフメディケーション alternative |
| `shokibo_kyosai` — small-enterprise mutual aid | 所得税法 art. 75; 中小企業基盤整備機構 | Full deduction of contributions | Self-employed / small-company owners |
| `haigusha_fuyo` — spouse/dependant deductions | 所得税法 art. 79-85 | Reduces taxable income | Spouse/dependant income thresholds |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residence/dependants, employment type, income, pension category, NISA/iDeCo usage, mortgage, premiums, goals.
2. **Set the rate context** — read or estimate the national marginal rate and add ~10% 住民税 when valuing deductions. Identify the pension category (it sets the iDeCo cap).
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then liquidity/lock-up (iDeCo locks to 60). Flag risk and lock-up.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_jpy`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Pension category | `taxpayer.pension_category` |
| National marginal rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_jpy` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Deduction levers** (iDeCo, insurance, small-enterprise aid, dependants): `saving = min(amount, cap) × (national_rate + ~10% resident_tax)`.
- **Furusato nozei**: within the income-based limit, the donation (minus ¥2,000) is recovered through 所得税 refund + 住民税 reduction; `saving ≈ donation − 2000` plus the gift value.
- **NISA**: `saving = expected_gain × 20.315%` avoided, within the annual/lifetime caps.
- **Mortgage credit**: `saving = year_end_balance × credit_rate`, capped; it is a direct tax credit.
- Use the **¥ integer** for amounts; recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_jpy`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Company employee (会社員), annual salary 8,000,000 JPY, national marginal rate
20% (+10% resident tax). Pension category: corporate employee without a
corporate DC plan. Not using NISA or iDeCo yet. Has a spouse with low income and
one child. Wants to invest and cut tax. Comfortable locking some funds for
retirement.
```

### Output — Japan tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "JP",
  "currency": "JPY",
  "taxpayer": {
    "residence": "JP",
    "pension_category": "employee_no_corporate_dc",
    "marginal_rate_pct": 20,
    "resident_tax_pct": 10,
    "goal": "invest_and_reduce_tax"
  },
  "recommendations": [
    {
      "lever": "ideco",
      "title": "Start iDeCo at the employee ceiling",
      "legal_basis": "Defined Contribution Pension Act; Income Tax Act art. 75",
      "estimated_saving_jpy": 82800,
      "assumptions": "276000 JPY annual contribution at the employee-without-DC ceiling, deducted at 30% combined",
      "eligibility": "eligible: employee with no corporate DC plan",
      "action": "Open an iDeCo account and set monthly contributions; note funds lock until age 60",
      "deadline": "2025-12-31",
      "confidence": "high"
    },
    {
      "lever": "nisa",
      "title": "Use the New NISA tax-free allowance",
      "legal_basis": "Act on Special Measures Concerning Taxation art. 37-14",
      "estimated_saving_jpy": 40630,
      "assumptions": "Avoids ~20.315% on an expected 200000 JPY gain held inside NISA",
      "eligibility": "eligible: NISA allowance unused this year",
      "action": "Open a NISA account and invest within the annual cap; prioritise growth assets for the tax-free shelter",
      "deadline": "2025-12-31",
      "confidence": "medium"
    },
    {
      "lever": "furusato_nozei",
      "title": "Use furusato nozei up to the limit",
      "legal_basis": "Local Tax Act art. 37-2; Income Tax Act art. 78",
      "estimated_saving_jpy": 28000,
      "assumptions": "Donations within the income-based limit recovered minus the 2000 JPY floor, plus local gifts",
      "eligibility": "eligible: limit scales with this income and household",
      "action": "Donate within the calculated limit; use one-stop or declare on the return",
      "deadline": "2025-12-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_jpy": 151430,
    "resident_tax_note": "Deduction values include the ~10% resident tax on top of national income tax",
    "disclaimer": "Estimates only. Re-confirm all caps and rates against the current tax reform (zeisei kaisei); this is not tax advice."
  }
}
```

> Normalisation notes: amounts are ¥ integers; pension category normalised (`employee_no_corporate_dc`); resident tax surfaced as its own field so deduction values are transparent.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, pension_category, marginal_rate_pct,
│                        resident_tax_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_jpy,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_jpy, resident_tax_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_jpy`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Pension category identified, since it sets the iDeCo ceiling
- [ ] Deduction values include the ~10% resident tax, not just national tax
- [ ] NISA and iDeCo caps (annual/lifetime/monthly) respected; iDeCo lock-up to 60 disclosed
- [ ] Furusato nozei kept within the income-based limit
- [ ] `summary.total_estimated_saving_jpy` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-19 — verify against the current Japanese tax reform (NISA, iDeCo, deduction amounts) before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: 消費税及び地方消費税の申告（e-Tax XML）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `4a9d2f61-7c38-4e05-8b1a-9f3e6d0c7245`

売上・仕入の元帳を消費税及び地方消費税の申告書（e-Tax XML）に変換します — 税率別（標準10%＝国税7.8%、軽減8%＝国税6.24%）の課税標準、適格請求書（インボイス）制度に対応した仕入税額控除（一般／簡易課税／2割特例）、地方消費税（国税×22/78）、中間納付控除、円未満の端数処理、計算例を含みます

**Full skill instructions — 消費税及び地方消費税の申告（e-Tax XML）を生成:**

# Build Japanese Consumption Tax Return (e-Tax XML)

## Skill: Convert sales/purchase ledgers into a consumption-tax return

**Region:** Japan (日本)
**Category:** Tax — 消費税 (Consumption Tax)
**Does:** Takes sales and purchase ledgers and maps them onto the **Consumption Tax and Local Consumption Tax return (消費税及び地方消費税の申告)** in the NTA **e-Tax** XML format for electronic filing.
**System:** NTA e-Tax (国税) — consumption-tax return (e-Tax kyōtsū XML)

> Japan's consumption tax has a **national** part and a **local** part reported together. Since the **qualified-invoice (インボイス) system** began, input-tax credit (仕入税額控除) generally requires qualified invoices from registered issuers. Returns are filed via **e-Tax**; corporations file within **2 months** of fiscal year-end (extension possible), individuals by **March 31**. Line references below follow the return structure, not a verbatim schema.

---

## When this applies

- A taxable enterprise (課税事業者) — including those registered as qualified-invoice issuers (適格請求書発行事業者) — files the consumption-tax return for its taxable period.
- Small enterprises may use the **simplified system (簡易課税)** or transitional measures (e.g. the 2-percent special / 2割特例) — the computation differs; confirm which regime applies.

---

## Structure (consumption-tax return → e-Tax)

```
Header           taxpayer ID (法人番号/利用者識別番号), taxable period, return type
Taxable sales    taxable sales by rate: 10% (standard) and 8% (reduced, food etc.)
   national consumption tax base × 7.8% (standard) / 6.24% (reduced)
Input tax credit 仕入税額控除 — creditable purchase tax (general or 簡易課税 deemed)
Settlement (national)  output tax − input credit = national consumption tax due
Local consumption tax  = national tax × 22/78 (local portion)
Total                   national + local consumption tax payable (or refund); less interim payments
```

---

## Calculation rules

- **Rates:** standard **10%** = national **7.8%** + local **2.2%**; reduced **8%** = national **6.24%** + local **1.76%**. Compute the **national** tax on the taxable base, then derive the **local** tax as **national × 22/78**.
- **Input tax credit (general method):** creditable purchase consumption tax, subject to the **qualified-invoice** requirement and (where taxable sales ratio < 95% or sales > ¥500m) the **individual/proportional (個別/一括比例) allocation**.
- **Simplified (簡易課税):** input credit = output tax × the **deemed purchase rate (みなし仕入率)** for the business category — no need to track actual purchase tax.
- **Transitional 2割特例:** eligible new registrants may compute tax as **20%** of output tax.
- **Local = national × 22/78**; total = national + local; deduct **interim (中間) payments** already made.
- Amounts in **JPY** (no decimals); follow the return's rounding (truncation) rules.

---

## Worked example (general method, outline)

```
Period FY2025 (corporation). Taxable sales (10%) net 100,000,000
National output tax: 100,000,000 × 7.8% = 7,800,000
Input tax credit (qualified invoices): 4,800,000
National tax due: 7,800,000 − 4,800,000 = 3,000,000
Local tax: 3,000,000 × 22/78 = 846,153 → 846,100 (truncated to ¥100)
Total payable: 3,846,100 (less any interim payments)
```

Emitted as the e-Tax consumption-tax XML and filed via e-Tax.

---

## Validation checklist

- [ ] Correct **regime** identified (general / 簡易課税 / 2割特例); current e-Tax schema used
- [ ] Taxpayer ID and **taxable period** correct; return type (確定/中間/修正) right
- [ ] Taxable sales split by **rate (10% / 8%)**; national tax at 7.8% / 6.24%
- [ ] **Input tax credit** computed per method, honoring the **qualified-invoice** requirement and proportional allocation where required
- [ ] **Local tax = national × 22/78**; total = national + local; interim payments deducted
- [ ] JPY whole-yen with correct truncation/rounding
- [ ] Filed via e-Tax within the deadline (corporations: 2 months after FY end; individuals: Mar 31)

---

*Last updated: 2026-09-27 — consumption-tax rules (qualified-invoice system, transitional measures) and e-Tax schemas evolve; confirm the current rates, input-credit/簡易課税 rules, transitional measures, and the e-Tax schema against current NTA (nta.go.jp) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: EDINET インラインXBRL（有価証券報告書）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `f442b861-f241-4b5d-8cf4-b0d05ac984fa`

財務諸表を金融庁EDINETのインラインXBRLに変換します — EDINETタクソノミ（日本基準/IFRS）に基づくタグ付け、ファクト・コンテキスト（期間＋EDINETコード）・単位（JPY）・ディメンション（連結／個別）、スケール／符号／小数、拡張要素のリンク、計算リレーションの整合、表紙項目（提出者・EDINETコード・会計期間）、有価証券報告書の作成例を含みます

**Full skill instructions — EDINET インラインXBRL（有価証券報告書）を生成:**

# Build EDINET Inline XBRL (Securities Disclosure)

## Skill: Convert financial statements into EDINET Inline XBRL

**Region:** Japan (日本)
**Category:** Government / regulatory — 金融商品取引法開示 (EDINET)
**Does:** Takes a filer's financial statements and tags them as **Inline XBRL** against the **EDINET taxonomy** for disclosure documents — principally the **有価証券報告書 (yūka shōken hōkokusho / annual securities report)** — submitted to Japan's FSA through the EDINET system.
**Spec:** FSA EDINET — Inline XBRL + EDINET taxonomy (JGAAP / IFRS; annual taxonomy release)

> EDINET requires disclosure documents to be filed as **Inline XBRL** (machine-readable facts embedded in the XHTML report). The **EDINET taxonomy is updated annually** by the FSA and covers the document forms (有価証券報告書, 四半期/半期報告書, 大量保有報告書, etc.) plus the accounting standard (JGAAP or IFRS). Build against the **current taxonomy year** and the EDINET operational guidelines; submission uses EDINET filer credentials.

---

## When this applies

- Listed companies and other regulated filers submit the annual **有価証券報告書** and related periodic/extraordinary reports via EDINET; the financial statements and prescribed cover/qualitative items are tagged in Inline XBRL.
- Foreign/IFRS adopters tag against the **IFRS** element set within the EDINET taxonomy; domestic filers use the **JGAAP** element set.

---

## iXBRL building blocks (EDINET)

| Concept | Carries |
|---|---|
| **Fact** | a tagged value embedded inline — `ix:nonFraction` (numeric) / `ix:nonNumeric` (text) |
| **Element** | the EDINET-taxonomy concept (standardised tag for the line item / disclosure) |
| **Context** | period (instant/duration) + entity (the EDINET code / filer) the fact applies to |
| **Unit** | `iso4217:JPY`, shares, JPY/share for per-share figures |
| **Dimensions** | consolidated vs non-consolidated, prior/current period, member breakdowns |
| **Scale / decimals / sign** | reported scale (e.g. millions of yen) and precision |

---

## Tagging rules

- **Use the standard EDINET-taxonomy element** for each line; create an **extension** only where no standard element exists, and connect it through the linkbases.
- **Consolidated vs non-consolidated** statements are distinguished by **dimensions** (and the relevant element set) — tag each to the correct member so the two sets don't collide.
- **Every fact needs a context** (period + entity/EDINET code); numeric facts need a **unit** (typically `iso4217:JPY`) and **decimals/scale**. Reported scale (millions of yen is common) must reconcile the displayed value to the tagged value.
- **Calculation relationships must foot** — components sum to subtotals/totals per the calculation linkbase.
- **Cover-page / DEI-equivalent items** (filer name, EDINET code, fiscal period, accounting standard used) are mandatory tagged items.
- The XHTML must remain a faithful, human-readable rendering of the report while embedding the facts.

---

## Worked example (one fact, inline)

```html
<!-- Net sales of ¥123,456 million for FY ending 2025-03-31 (consolidated) -->
売上高:
<ix:nonFraction
   name="jpcrp_cor:NetSalesSummaryOfBusinessResults"
   contextRef="CurrentYearDuration_ConsolidatedMember"
   unitRef="JPY"
   decimals="-6"
   scale="6"
   format="ixt:num-dot-decimal">123,456</ix:nonFraction>
<!-- tagged value = 123,456 × 10^6 = ¥123,456,000,000 -->
```

With contexts (period + EDINET-code entity), the `JPY` unit, and consolidated dimension declared in the iXBRL header; the same XHTML renders the report.

---

## Validation checklist

- [ ] **Current-year EDINET taxonomy** and the correct standard (JGAAP / IFRS) element set used
- [ ] Every fact has a **context** (period + entity/EDINET code); numeric facts have a **unit** and **decimals/scale**
- [ ] Reported **scale** (e.g. millions of yen) reconciles displayed values to tagged values
- [ ] **Consolidated vs non-consolidated** distinguished by dimension/element set; no collisions
- [ ] **Calculation linkbase foots** (components → subtotals/totals)
- [ ] **Extensions** used only where necessary and linked into the taxonomy
- [ ] Cover-page items (filer, EDINET code, fiscal period, accounting standard) tagged
- [ ] Passes EDINET / Arelle iXBRL validation before submission with EDINET credentials

---

*Last updated: 2026-05-31 — the EDINET taxonomy and operational guidelines update annually; confirm the current taxonomy year, element selection, iXBRL formatting, and submission rules against current FSA EDINET (fsa.go.jp / disclosure.edinet-fsa.go.jp) guidance before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: 政府統計調査の回答（e-Stat オンライン調査）を生成

**Type:** Skill  
**Region:** japan  
**Skill ID:** `fd13cac8-44b2-4441-abad-c23aea3d1c0a`

事業所の業務データ（従業者数・売上高・製造品出荷額・在庫・設備投資等）を、政府統計オンライン調査システム（e-Stat）の統計調査回答に変換します — 基幹統計調査の報告義務、調査対象者ID・法人番号、日本標準産業分類（JSIC）、千円／円の単位と端数処理、報告対象期間、内訳合計やクロス項目の整合、調査ごとのCSV／固定長レイアウトに対応した作成例を含みます

**Full skill instructions — 政府統計調査の回答（e-Stat オンライン調査）を生成:**

# Build Japanese Government Statistical Survey Returns (e-Stat / 政府統計オンライン調査)

## Skill: Convert business operational data into a mandatory government statistical survey return

**Region:** Japan (日本)
**Category:** Government — Statistics
**Does:** Takes a business's operational data (employment, sales, output, inventory, capital investment, etc.) and assembles the **statistical survey return** for the **政府統計オンライン調査システム (e-Stat / online survey portal)** — emitted as the per-survey **CSV** or fixed-format layout prescribed by the conducting authority (Statistics Bureau / 総務省統計局 and other ministries).
**Spec:** e-Stat 政府統計オンライン調査システム — per-survey CSV / fixed-format layout (current version)

> Japan's **統計法 (Statistics Act)** designates certain surveys as **基幹統計調査** (fundamental) or **一般統計調査** (general); for 基幹統計調査 a selected business has a **legal duty to report** (報告義務). Returns are submitted electronically through the **政府統計オンライン調査システム**, typically by uploading a CSV or completing a prescribed electronic form. What is reported, the period, and the deadline are **survey-specific**; element/field names below follow the individual survey's questionnaire, not a single verbatim schema.

---

## When this applies

- A business is **selected** (抽出) for a designated survey — e.g. **経済構造実態調査**, **工業統計調査 / 経済センサス‑活動調査**, **商業動態統計調査**, **毎月勤労統計調査**, **法人企業統計調査**.
- The survey is a **基幹統計調査** with a statutory **報告義務**, or a **一般統計調査** where electronic response via e-Stat is offered.
- The establishment received an **オンライン調査用ID / パスワード** (or 調査対象者ID) for the online survey system for that survey round.

---

## Structure (survey questionnaire → e-Stat return)

```
Identification     調査対象者ID, establishment/enterprise name, 所在地,
                   (法人番号 where requested), survey round / reference period
Classification     industry code (日本標準産業分類 JSIC), organisation type
Quantitative items employment (常用雇用者数), sales/売上高, 製造品出荷額,
                   inventory, 設備投資, value added — per the survey's item list
Period/unit        monthly / quarterly / annual; amounts in 千円 (thousands of yen)
                   or 円 per the form's stated unit
Notes              摘要 / 備考 for non-standard values, estimates, zero returns
```

---

## Data rules

- **Identifiers:** the establishment is keyed by the survey-issued **調査対象者ID**; some surveys also collect the **法人番号 (13-digit corporate number)**. Use the **日本標準産業分類 (JSIC)** code where the survey requires industry classification.
- **Units matter:** many economic surveys report monetary amounts in **千円 (thousands of yen)** — read each item's stated unit and round to whole units of that unit (no decimals for JPY-based figures).
- **Coverage / boundary:** report for the establishment or enterprise exactly as the survey defines the unit (事業所 vs 企業); match the survey's reference period (報告対象期間) precisely.
- **Internal consistency:** totals must equal the sum of their components (e.g. 売上高 by segment), and cross-item checks built into the questionnaire (e.g. employees ≥ 0, output ≥ shipments relationships) must pass.
- **Zero / not-applicable** items follow the survey's convention (report 0 vs blank); file a **nil return** if required even when there is no activity.
- The CSV layout (column order, codes, header) must match the **survey-specific template** distributed for that round.

---

## Worked example (outline)

```
Survey: 経済構造実態調査 (reference year 2025)
調査対象者ID: 1234567890
事業所名: 株式会社サンプル 本社工場 ; 所在地 東京都… ; 法人番号 9234567890123
産業分類 (JSIC): 製造業 中分類 XX
常用雇用者数: 120
売上(収入)金額: 1,500,000 (千円)
製造品出荷額等: 1,420,000 (千円)
設備投資額: 60,000 (千円)
備考: ―
```

Uploaded as the survey's prescribed CSV (or entered in the form) via the 政府統計オンライン調査システム by the survey's stated deadline.

---

## Validation checklist

- [ ] Correct **survey** and **reference period (報告対象期間)** identified; current template/layout used
- [ ] **調査対象者ID** (and 法人番号 if requested) correct; reporting **unit (事業所/企業)** matches the survey
- [ ] **日本標準産業分類 (JSIC)** code applied where required
- [ ] Each monetary item in its stated **unit (千円 / 円)**, whole numbers, no decimals
- [ ] **Component totals and cross-item checks** reconcile; nil/zero conventions followed
- [ ] CSV column order/codes match the **survey-specific template**
- [ ] Submitted through **e-Stat 政府統計オンライン調査システム** by the survey deadline; 報告義務 met for 基幹統計調査

---

*Last updated: 2026-09-27 — confirm the specific survey's questionnaire items, layout/CSV template, reporting unit (千円/円), identifiers, JSIC codes, and the survey deadline against current e-Stat / Statistics Bureau (e-stat.go.jp / stat.go.jp) and the conducting authority's guidance before use.*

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
