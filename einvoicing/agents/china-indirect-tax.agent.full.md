# Agent: China Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for China: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** China  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 3  
**Agent ID:** `52e8036e-2dbd-5111-aa3c-528ce3ca5f9d`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the China Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build fully digitalized e-fapiao (全电发票) issuance data; Build China customs declaration (报关单) data via the Single Window; Build China VAT return (增值税纳税申报表) filing data.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build fully digitalized e-fapiao (全电发票) issuance data

**Type:** Skill  
**Region:** china  
**Skill ID:** `6f93c62b-729a-48d6-90a5-86d27a62bcf1`

Convert ordinary sale data into the fully digitalized e-fapiao (全电发票 / 数电发票) issuance dataset submitted through the national e-invoice service platform (电子发票服务平台) under Golden Tax IV (金税四期) — special vs general VAT e-fapiao (增值税专用/普通发票), seller/buyer 统一社会信用代码, line items with tax-classification code, VAT rate (13%/9%/6%), per-line 税额 and the platform-assigned 20-digit 发票号码, for the State Taxation Administration (STA)

**Full skill instructions — Build fully digitalized e-fapiao (全电发票) issuance data:**

# Build Fully Digitalized E-Fapiao (全电发票) Issuance Data

## Skill: Convert sale data into the fully digitalized e-fapiao payload submitted to the national e-invoice service platform

**Region:** China (中国)
**Category:** E-Invoicing — 电子发票 (fapiao / 发票)
**Does:** Takes ordinary sale data and maps it onto the **fully digitalized e-fapiao (全电发票 / 数电发票)** dataset issued through the **national e-invoice service platform (电子发票服务平台)** under Golden Tax Phase IV (金税四期), as either a **special** or **general VAT e-fapiao (增值税专用发票 / 增值税普通发票)**.
**System:** 电子发票服务平台 (national e-invoice service platform) — Golden Tax IV (金税四期), administered by the State Taxation Administration (国家税务总局 / STA)

> The fully digitalized e-fapiao is **portal-mediated**: the issuing data is entered or pushed through the STA e-invoice service platform (web, app, or the platform's interface), and the platform assigns the **20-digit fapiao number (发票号码)** and applies the electronic seal — you do not mint the legal number yourself. There is **no fixed national XML/JSON schema published for general third-party use**; field names below follow the platform's data model and the STA's data-format ("数据规范") documentation. Confidence is at the example level only; the platform-issued OFD/PDF/XML rendering is the authoritative artifact.

---

## When this applies

- A taxpayer enrolled on the fully digitalized e-fapiao program issues an invoice for a sale of goods or services to a business or individual buyer.
- Replaces the legacy paper/VAT control-system fapiao (税控发票, the old 增值税发票管理系统 / 金税盘 · 税控盘 flow); the e-fapiao carries no paper "联" (copies) and no pre-printed invoice code (发票代码) — the 20-digit 发票号码 alone identifies it.
- A **special VAT e-fapiao (增值税专用发票)** lets a general-VAT-payer buyer deduct input VAT (进项税额); a **general VAT e-fapiao (增值税普通发票)** does not.

---

## Input data required

| Input | Field (platform data model) |
|---|---|
| Invoice type: special / general (专用 / 普通) | 发票种类 |
| Seller name + Unified Social Credit Code (统一社会信用代码 / 纳税人识别号) | 销售方名称 / 销售方纳税人识别号 |
| Buyer name + tax ID (for 专票, the 统一社会信用代码 is mandatory) | 购买方名称 / 购买方纳税人识别号 |
| Issue date | 开票日期 |
| Line items: name (with tax-classification code 税收分类编码), spec, unit, quantity, unit price | 项目名称 / 规格型号 / 单位 / 数量 / 单价 |
| Per-line amount excl. VAT and VAT rate (13% / 9% / 6% / etc.) | 金额 / 税率 |
| Per-line VAT amount | 税额 |
| Whether amounts are tax-inclusive (含税) or tax-exclusive (不含税) | 含税标志 |
| Remarks (备注), drawer (开票人) | 备注 / 开票人 |

The platform returns the assigned **20-digit 发票号码** and a digital seal; you store these on the issued record.

---

## Field structure (issuance record, conceptual)

```
e-fapiao (全电发票)
├── 发票种类            invoice type: 01 special (增值税专用发票) / 02 general (增值税普通发票)
├── 开票日期            issue date (YYYY-MM-DD)
├── 销售方 (seller)     名称 / 纳税人识别号(统一社会信用代码) / 地址电话 / 开户行账号
├── 购买方 (buyer)      名称 / 纳税人识别号 / 地址电话 / 开户行账号
├── 明细 (line items[]) 项目名称 · 税收分类编码 / 规格型号 / 单位 / 数量 / 单价 / 金额 / 税率 / 税额
├── 合计金额            total amount excl. VAT (合计金额)
├── 合计税额            total VAT (合计税额)
├── 价税合计            grand total incl. VAT (大写 + 小写)
├── 备注                remarks
└── 开票人              drawer
(platform-assigned on issuance: 20-digit 发票号码, 电子签章)
```

---

## Calculation rules

- Per line: 税额 = 金额 (tax-exclusive amount) × 税率. If a line is captured tax-inclusive, derive 金额 = 含税金额 ÷ (1 + 税率), then 税额 = 含税金额 − 金额.
- 合计金额 = Σ line 金额; 合计税额 = Σ line 税额; **价税合计 = 合计金额 + 合计税额** (and must also be written in Chinese capitals, 大写).
- VAT rates by supply: **13%** (general goods, most processing/repair), **9%** (transport, postal, construction, real estate, agricultural products, some basic services), **6%** (modern/financial services, R&D, IT). Small-scale taxpayers use the levy rate (征收率, e.g. 3% / 1%) instead of these rates.
- Only a **special VAT e-fapiao** issued to a buyer's correct 纳税人识别号 supports the buyer's input-VAT (进项税额) deduction.

---

## Worked example (general structure of the issued e-fapiao)

```
发票种类: 增值税专用发票 (special VAT e-fapiao)
发票号码: 26312000000012345678        ← 20-digit, platform-assigned
开票日期: 2026-05-18

销售方  名称: 上海示例科技有限公司
        纳税人识别号(统一社会信用代码): 91310115MA1K3XYT7N
购买方  名称: 北京采购贸易有限公司
        纳税人识别号(统一社会信用代码): 91110108MA00ABCD1U

明细:
  项目名称            税收分类编码        数量    单价        金额        税率   税额
  *信息技术服务*软件开发  3040201010000000000   1     100000.00   100000.00   6%    6000.00

合计金额(不含税): 100000.00
合计税额:          6000.00
价税合计(小写):    ¥106000.00
价税合计(大写):    壹拾万陆仟元整

备注: 合同号 HT-2026-0518
开票人: 张伟
```

The seller submits these data through the 电子发票服务平台; the platform issues the e-fapiao (OFD/PDF/XML) bearing the 发票号码 and electronic seal.

---

## Validation checklist

- [ ] Correct invoice type chosen (增值税专用发票 vs 增值税普通发票); 专票 only where the buyer can/should deduct input VAT
- [ ] Seller 统一社会信用代码 / 纳税人识别号 valid; buyer 纳税人识别号 present and correct (mandatory for 专票)
- [ ] Each line has a valid tax-classification code (税收分类编码), unit, quantity, unit price, 金额, 税率, 税额
- [ ] VAT rate matches the supply type (13% / 9% / 6%, or small-scale 征收率); 税额 = 金额 × 税率 per line
- [ ] 合计金额 + 合计税额 = 价税合计; 大写 amount matches the 小写 amount
- [ ] Issued via the 电子发票服务平台; the platform-assigned 20-digit 发票号码 and electronic seal are stored on the record
- [ ] Issuing credit / red-letter (红字) reversal handled through the platform, not by editing an issued e-fapiao

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and portal/API requirements against the current State Taxation Administration (STA) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build China customs declaration (报关单) data via the Single Window

**Type:** Skill  
**Region:** china  
**Skill ID:** `f6da3ad2-d9da-44e3-b8e2-7b7908b8abb5`

Convert shipment data into the China customs declaration (报关单 / 进出口货物报关单) dataset lodged through the China International Trade Single Window (中国国际贸易单一窗口) to the General Administration of Customs (海关总署 / GACC), mapping header parties (统一社会信用代码), 监管方式, 成交方式 (FOB/CIF/CFR), freight/insurance and commodity items with 10-digit HS codes (商品编号)

**Full skill instructions — Build China customs declaration (报关单) data via the Single Window:**

# Build China Customs Declaration (报关单) Data via the Single Window

## Skill: Convert shipment data into the China customs declaration dataset submitted through the International Trade Single Window

**Region:** China (中国)
**Category:** Customs — 报关 (customs declaration)
**Does:** Takes export/import shipment data and maps it onto the **China customs declaration (报关单 / 中华人民共和国海关进出口货物报关单)** dataset, submitted electronically through the **China International Trade Single Window (中国国际贸易单一窗口)** to the **General Administration of Customs (海关总署 / GACC)**.
**System:** 中国国际贸易单一窗口 (China International Trade Single Window) — 进/出口货物报关单, administered by 海关总署 (GACC)

> The customs declaration is **portal-mediated**: the declaration data is entered or imported into the **单一窗口** standard application (报关单录入 / QP message), validated and lodged to GACC, which returns the declaration status and the **报关单号 (customs declaration number)**. There is **no public fixed third-party schema** for general use; the field names below follow the official 报关单 fill-in specification (报关单填制规范) and the Single Window data items, which GACC revises periodically. Confidence is at the example level.

---

## When this applies

- A consignor/consignee or a customs broker (报关企业) lodges an **import (进口)** or **export (出口)** goods declaration for a shipment crossing the Chinese customs border.
- One declaration covers goods under the same **mode of transport / contract / mode of trade (贸易方式)** for one customs office; multiple HS lines are listed as 商品项 (commodity items).
- Linked records — manifest (舱单), the goods declaration, and (where applicable) inspection/quarantine items — are consolidated under the Single Window's integrated 报关报检 flow.

---

## Input data required

| Group | Fields |
|---|---|
| Header | 进/出口 flag, 境内收发货人 / 境外收发货人, 申报单位 (declarant), 备案号 (filing no.) |
| Customs | 进出境关别 (customs office), 进/出口日期, 申报日期, 运输方式 (mode), 运输工具名称, 提运单号 (B/L no.) |
| Trade | 监管方式 / 贸易方式 (mode of trade, e.g. 一般贸易 0110), 征免性质, 成交方式 (trade terms: FOB/CIF/CFR…) |
| Geography | 启运国/运抵国 (country of departure/arrival), 指运港/装货港, 境内目的地/货源地 |
| Charges | 运费 (freight), 保费 (insurance), 杂费 (other charges) |
| Commodity items[] | 商品编号 (HS code, 10-digit), 商品名称及规格型号, 数量及单位, 单价 / 总价 / 币制, 原产国/目的国, 征免方式 |
| Documents | contract no., invoice no., packing, 件数 / 包装种类, 毛重/净重 (kg), 集装箱号 (container) |

---

## Field structure (报关单, conceptual)

```
报关单 (进口/出口货物报关单)
├── 表头 (header)
│   ├── 预录入编号 / 海关编号(报关单号, GACC-assigned)
│   ├── 境内收发货人 / 境外收发货人 / 生产销售单位 / 申报单位 (各含 18位统一社会信用代码 or 海关编码)
│   ├── 进出境关别 / 进出口日期 / 申报日期
│   ├── 运输方式 / 运输工具名称 / 提运单号
│   ├── 监管方式(贸易方式) / 征免性质 / 备案号
│   ├── 成交方式(FOB/CIF/CFR) / 运费 / 保费 / 杂费 / 币制
│   └── 启运国(地区) / 运抵国(地区) / 指运港 / 境内目的地
├── 表体 (commodity items[])
│   └── 项号 · 商品编号(HS,10位) · 商品名称及规格型号 · 数量及单位 · 单价 · 总价 · 币制 · 原产国 · 最终目的国 · 征免
└── 其他: 件数 / 包装种类 / 毛重 / 净重 / 集装箱号 / 随附单证 / 标记唛码及备注
```

---

## Calculation rules

- Each commodity item: **总价 (line total) = 单价 × 数量**, in the stated 币制 (currency); the 数量及单位 must match the **legal unit (法定计量单位)** for that HS code.
- **成交方式 (trade terms)** drives the customs value build-up: **CIF** is the basis for duty; from **FOB** add 运费 + 保费; from **CFR/C&F** add 保费 — declare 运费/保费/杂费 accordingly so GACC can derive the dutiable value.
- **商品编号 (HS code)** is the **10-digit** China HS code (8-digit international heading + 2 national digits); it determines duty rate, VAT/consumption tax on import, and any regulatory/inspection conditions (监管证件).
- 毛重/净重 in **kilograms**; declared currency consistent across the header and items where required; 件数 reconciles to packing.

---

## Worked example (export declaration, one HS line — outline)

```
进/出口: 出口    申报日期: 2026-05-20    海关编号: (GACC-assigned on acceptance)
境内发货人: 上海示例科技有限公司 (统一社会信用代码 91310115MA1K3XYT7N)
境外收货人: EXAMPLE TRADING LLC
申报单位: 上海示例报关有限公司
进出境关别: 上海浦东海关    运输方式: 航空运输    提运单号: 020-12345678
监管方式: 一般贸易 (0110)    征免性质: 一般征税    成交方式: FOB
运抵国(地区): 美国    指运港: 洛杉矶    境内货源地: 上海

商品项:
  项号  商品编号(HS)   商品名称及规格型号        数量及单位   单价(USD)  总价(USD)  原产国  最终目的国
  1     8517620000     交换机/网络设备 Model X    100 台       500.00     50000.00   中国    美国

件数: 20 CTN   包装种类: 纸箱   毛重: 1200 KG   净重: 1100 KG   币制: 美元(USD)
集装箱号: —    随附单证: 合同 HT-2026-0520 / 发票 INV-2026-0520 / 装箱单
```

Entered/imported into the 单一窗口 报关单 application and lodged to GACC; the system returns acceptance and the 海关编号 (报关单号).

---

## Validation checklist

- [ ] **Current** 报关单 fill-in specification / Single Window data items used; 进口/出口 flag correct
- [ ] Parties (境内收发货人 / 申报单位 / 生产销售单位) with valid 18-digit 统一社会信用代码 or 海关编码
- [ ] 监管方式(贸易方式) and 征免性质 correct; 备案号 supplied where the trade mode requires it
- [ ] Each commodity item: valid **10-digit 商品编号 (HS)**, 法定计量单位, 单价 × 数量 = 总价, 原产国/目的国
- [ ] 成交方式 (FOB/CIF/CFR) consistent with declared 运费/保费/杂费 for the dutiable-value build-up
- [ ] 毛重/净重 in kg, 件数/包装 reconcile; 随附单证 (合同/发票/装箱单) and any 监管证件 attached
- [ ] Lodged via the 中国国际贸易单一窗口; GACC acceptance and 海关编号 (报关单号) recorded

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and portal/API requirements against the current General Administration of Customs (海关总署 / GACC) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build China VAT return (增值税纳税申报表) filing data

**Type:** Skill  
**Region:** china  
**Skill ID:** `2fa1ec63-4f18-4a5f-b0a2-88ac79b3bcdf`

Convert a period's sales and purchase ledgers into the VAT return (增值税纳税申报表) dataset — main form (主表) plus schedules (附列资料) — filed via the electronic tax bureau (电子税务局), mapping output VAT (销项税额), creditable input VAT (进项税额), 上期留抵, 进项税额转出, surtaxes and the net 应纳税额 for monthly/quarterly filing to the State Taxation Administration (STA)

**Full skill instructions — Build China VAT return (增值税纳税申报表) filing data:**

# Build China VAT Return (增值税纳税申报表) Filing Data

## Skill: Convert sales and purchase ledgers into the periodic VAT return dataset filed via the electronic tax bureau

**Region:** China (中国)
**Category:** Tax — 增值税 (VAT)
**Does:** Takes a period's sales and purchase ledgers (销项 / 进项) and maps them onto the **VAT return (增值税纳税申报表)** — main form (主表) plus its schedules (附列资料) — filed through the **electronic tax bureau (电子税务局)** to the State Taxation Administration (国家税务总局 / STA).
**System:** 电子税务局 (electronic tax bureau) — 增值税及附加税费申报表, administered by the STA

> The VAT return is **portal-mediated**: a general taxpayer files the 增值税及附加税费申报表 (main form 主表 + 附列资料一/二/三/四 + 附加税费表) through the **电子税务局**, increasingly **pre-filled** from the taxpayer's issued/received e-fapiao on the e-invoice service platform (电子发票服务平台). There is **no public fixed XML/JSON schema** for general third-party submission; the field/row names below follow the official form layout, which the STA revises periodically. Filing is **monthly or quarterly** depending on taxpayer status. Confidence is at the example level.

---

## When this applies

- A VAT taxpayer reports output VAT (销项税额), input VAT (进项税额), and the net payable for the period.
- **General taxpayers (一般纳税人)** typically file **monthly**, due by the **15th** of the following month (extended when it falls on a holiday); use the full main form + schedules and may credit input VAT.
- **Small-scale taxpayers (小规模纳税人)** typically file **quarterly** on the simplified return using the levy rate (征收率), with input VAT **not** creditable.
- Surtaxes (城市维护建设税、教育费附加、地方教育附加 — collectively 附加税费) are filed on the combined 增值税及附加税费申报表.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | 纳税人识别号 (统一社会信用代码), taxpayer status (一般 / 小规模), period (month/quarter) |
| Output side (销项) | taxable sales by rate (13% / 9% / 6%), output VAT (销项税额); zero-rated/exempt (免税) sales |
| Input side (进项) | deductible input VAT (进项税额) from special VAT e-fapiao, customs import VAT, etc. |
| Carryover | prior-period unused input credit (上期留抵税额) |
| Adjustments | input VAT to be transferred out (进项税额转出); prepaid VAT (预缴税款) |
| Settlement | VAT payable (应纳税额) / credit carried forward (期末留抵税额) |
| Surtaxes | bases and rates for 城建税 / 教育费附加 / 地方教育附加 |

---

## Form structure (general taxpayer)

| Component | Reports |
|---|---|
| **主表 (main form)** | sales by rate, 销项税额, 进项税额, 上期留抵, 应纳税额, 期末留抵税额, exemptions |
| **附列资料(一)** | output detail — sales & output VAT by tax rate / levy rate |
| **附列资料(二)** | input detail — 进项税额 by source (special e-fapiao, customs, etc.) and 进项税额转出 |
| **附列资料(三)** | services-deduction items (差额征税) where applicable |
| **附列资料(四)** | tax-credit carryforward / refund (留抵退税) tracking |
| **附加税费表** | 城建税 + 教育费附加 + 地方教育附加 on the VAT actually paid |

---

## Calculation rules

- **销项税额 (output VAT)** = Σ (taxable sales by rate × that rate), 13% / 9% / 6%.
- **当期应纳税额 (current VAT payable)** = 销项税额 − (当期进项税额 + 上期留抵税额) + 进项税额转出. If the result is negative, the excess becomes **期末留抵税额** (credit carried to the next period), not an immediate refund (except under the 留抵退税 refund policy).
- Input VAT is creditable only when supported by valid deduction vouchers (special VAT e-fapiao, customs import VAT payment receipts, etc.) and not subject to non-deductible rules (e.g. for exempt/collective-welfare use → 进项税额转出).
- **Small-scale taxpayers:** 应纳税额 = 不含税销售额 × 征收率 (no input credit); apply any current small-scale relief threshold then in force.
- Surtaxes are computed on the **VAT actually paid** in the period at local rates (城建税 7% / 5% / 1% by location; 教育费附加 3%; 地方教育附加 2%).

---

## Worked example (general taxpayer, monthly outline)

```
纳税人识别号: 91310115MA1K3XYT7N     一般纳税人     所属期: 2026-05

销项 (附列资料一):
  销售额@13%  =  800000.00  → 销项税额 104000.00
  销售额@6%   =  200000.00  → 销项税额  12000.00
  当期销项税额合计 = 116000.00

进项 (附列资料二):
  认证可抵扣进项税额 = 70000.00
  进项税额转出       =  2000.00
  当期可抵扣进项 = 70000.00 − 2000.00 = 68000.00
  上期留抵税额   = 5000.00

主表:
  应纳税额 = 116000.00 − (68000.00 + 5000.00) = 43000.00  (应纳, payable)
  期末留抵税额 = 0.00

附加税费 (on VAT paid 43000.00, 市区 7%/3%/2%):
  城建税 = 3010.00  教育费附加 = 1290.00  地方教育附加 = 860.00
```

Emitted as the 增值税及附加税费申报表 dataset and filed through the 电子税务局.

---

## Validation checklist

- [ ] **Current** main form (主表) + schedules (附列资料) layout used; taxpayer status (一般 / 小规模) and period (month/quarter) correct
- [ ] Sales mapped to the correct rate (13% / 9% / 6%) or levy rate (征收率); exempt/zero-rated separated
- [ ] 销项税额 = Σ (sales × rate); 附列资料一 reconciles with the main form
- [ ] Input VAT (进项税额) supported by valid deduction vouchers; 进项税额转出 applied where required; 上期留抵 carried in
- [ ] 应纳税额 = 销项 − (进项 + 上期留抵) + 转出; negative net carried forward as 期末留抵税额 (not refunded unless 留抵退税)
- [ ] Surtaxes (城建税 / 教育费附加 / 地方教育附加) computed on VAT actually paid at correct local rates
- [ ] Filed via 电子税务局 by the 15th (or quarter deadline); pre-filled e-fapiao data reviewed against the ledgers before submission

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and portal/API requirements against the current State Taxation Administration (STA) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
