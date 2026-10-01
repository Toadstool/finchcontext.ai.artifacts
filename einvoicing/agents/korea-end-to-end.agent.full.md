# Agent: South Korea End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for South Korea: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** South Korea  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `d4c8db2f-9805-5be0-a2ce-457179b5c5f2`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the South Korea End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Korean Electronic Tax Invoice (전자세금계산서) XML; Build Korean Withholding Tax Return (원천징수이행상황신고서); Build Korean Year-End Tax Settlement (연말정산) Dataset; Build Korean VAT Return (부가가치세 신고서) for HomeTax; Build Korean Four Major Social Insurances (4대 사회보험) Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Korean Electronic Tax Invoice (전자세금계산서) XML

**Type:** Skill  
**Region:** korea  
**Skill ID:** `428e9113-cc3b-40bf-9908-8b90ef27dbac`

Convert ordinary sale data into the mandatory NTS electronic tax invoice (전자세금계산서) XML issued through e-세로 / HomeTax (홈택스) — supplier and buyer business registration numbers (사업자등록번호), line items, supply value (공급가액), 10% VAT (부가가치세), the NTS-assigned approval number (승인번호), and a worked example.

**Full skill instructions — Build Korean Electronic Tax Invoice (전자세금계산서) XML:**

# Build Korean Electronic Tax Invoice (전자세금계산서) XML

## Skill: Convert a sale into the mandatory NTS electronic tax invoice XML

**Region:** South Korea (대한민국)
**Category:** E-Invoicing — 전자세금계산서 (electronic tax invoice)
**Does:** Takes ordinary sale/invoice data and produces the **electronic tax invoice (전자세금계산서)** XML issued through the National Tax Service (국세청, NTS) e-tax system — e-세로 / HomeTax (홈택스) — carrying supplier and buyer business registration numbers, supply value, 10% VAT, and the issuance approval number (승인번호).
**Standard:** NTS electronic tax invoice (전자세금계산서) XML — `TaxInvoice` document

> Issuing electronic tax invoices is **mandatory** for all corporations and for individual businesses above the NTS supply-value threshold. Each invoice must be issued at the time of supply (or by the 10th of the following month for monthly consolidated invoices) and transmitted to the NTS by the day after issuance, which returns an **approval number (승인번호)**. The receiving party gets the invoice; the issuer reports it on the VAT return. Confirm the current XML schema, code tables, and thresholds against the NTS specification before use.

---

## When this applies

- A taxable business (사업자) makes a taxable supply of goods or services to another party and must issue a **세금계산서**.
- The issuer is a corporation (법인사업자) or an individual business (개인사업자) over the NTS threshold, so the invoice must be **electronic (전자세금계산서)** rather than paper.
- For zero-rated or exempt supplies a **계산서 (electronic invoice)** is used instead; this skill covers the standard VAT 10% **세금계산서**.

---

## Input data required

| Input | Field (전자세금계산서) |
|---|---|
| Invoice type, issue date | `IssuingType`, `WriteDate` |
| Supplier business reg. no. (사업자등록번호), name, CEO, address, business type | Invoicer party block |
| Buyer business reg. no. (사업자등록번호), name, CEO, email | Invoicee party block |
| Line items: date, item name, spec, quantity, unit price | `TaxInvoiceTradeLineItem` |
| Supply value (공급가액), VAT amount (세액) | `ChargeTotalAmount`, `TaxTotalAmount` |
| Approval number (승인번호) returned by NTS | `IssueID` / `ApprovalNo` |

Korean specifics: both supplier and buyer **사업자등록번호** (10-digit business registration number) are mandatory; the supplier holds an NTS-registered certificate (공동인증서) used to sign and transmit the document.

---

## Document structure (전자세금계산서)

```
TaxInvoice
├── ExchangedDocument            (issue date 작성일자, type, serial/approval no. 승인번호)
├── IssuingType                  (정발행 normal / 역발행 buyer-issued / 위수탁 consignment)
├── TaxInvoiceTradeSettlement
│   ├── InvoicerParty   (공급자: 사업자등록번호, 상호, 대표자, 주소, 업태/종목)
│   ├── InvoiceeParty   (공급받는자: 사업자등록번호, 상호, 대표자, 이메일)
│   └── TaxInvoiceTradeLineItem ...  (거래일자, 품목, 규격, 수량, 단가, 공급가액, 세액)
└── TaxTotalAmount / ChargeTotalAmount   (공급가액 합계, 세액 합계, 합계금액)
```

Codes: `IssuingType` distinguishes 정발행 (supplier-issued), 역발행 (buyer-issued), 위수탁 (consignment). Tax type marks 과세 (taxable, 10%) vs 영세율 (zero-rated). Dates are `YYYYMMDD`. Amounts are in KRW whole won (no decimals).

---

## Calculation rules

- Line 공급가액 (supply value) = 수량 (quantity) × 단가 (unit price), in whole won.
- 세액 (VAT) = 공급가액 × **10%** for 과세 (standard taxable) lines; **0%** for 영세율 (zero-rated).
- 합계금액 (total) = 공급가액 합계 + 세액 합계.
- The standard Korean VAT (부가가치세) rate is **10%**; round per the NTS won convention.
- The **승인번호 (approval number)** is assigned by the NTS on successful transmission — it is not computed by the issuer.

---

## Worked example (정발행, one line, taxable 10%)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<TaxInvoice xmlns="urn:kr:gov:nts:TaxInvoice">
  <ExchangedDocument>
    <IssueID>20260604-410000000-00000001</IssueID>
    <IssuingType>01</IssuingType>            <!-- 01 = 정발행 supplier-issued -->
    <PurposeCode>02</PurposeCode>            <!-- 01 영수 / 02 청구 -->
    <IssueDateTime>20260604</IssueDateTime>  <!-- 작성일자 -->
    <ApprovalNo>20260604410000001234</ApprovalNo>  <!-- 승인번호 (assigned by NTS) -->
  </ExchangedDocument>
  <TaxInvoiceTradeSettlement>
    <InvoicerParty>                          <!-- 공급자 -->
      <BusinessRegistrationID>1208800995</BusinessRegistrationID>  <!-- 사업자등록번호 -->
      <Name>주식회사 가나다</Name>
      <CEOName>홍길동</CEOName>
      <Address>서울특별시 강남구 테헤란로 1</Address>
      <BusinessType>제조</BusinessType>      <!-- 업태 -->
      <BusinessItem>전자부품</BusinessItem>  <!-- 종목 -->
    </InvoicerParty>
    <InvoiceeParty>                          <!-- 공급받는자 -->
      <BusinessRegistrationID>2208153380</BusinessRegistrationID>
      <Name>라마바 주식회사</Name>
      <CEOName>김철수</CEOName>
      <Email>ap@lamabaco.kr</Email>
    </InvoiceeParty>
    <TaxInvoiceTradeLineItem>
      <PurchaseExpiryDate>20260604</PurchaseExpiryDate>  <!-- 거래일자 -->
      <Name>전자부품 A형</Name>               <!-- 품목 -->
      <Spec>10x20mm</Spec>                    <!-- 규격 -->
      <ChargeableUnit>1000</ChargeableUnit>   <!-- 수량 -->
      <UnitPrice>10000</UnitPrice>            <!-- 단가 -->
      <ChargeAmount>10000000</ChargeAmount>   <!-- 공급가액 -->
      <TaxAmount>1000000</TaxAmount>          <!-- 세액 = 공급가액 x 10% -->
    </TaxInvoiceTradeLineItem>
  </TaxInvoiceTradeSettlement>
  <TaxTotalAmount>1000000</TaxTotalAmount>    <!-- 세액 합계 -->
  <ChargeTotalAmount>10000000</ChargeTotalAmount>  <!-- 공급가액 합계 -->
  <TotalAmount>11000000</TotalAmount>         <!-- 합계금액 -->
</TaxInvoice>
```

The signed XML is transmitted to the NTS via e-세로 / HomeTax (홈택스) or an approved ASP; the NTS returns the **승인번호** confirming issuance.

---

## Validation checklist

- [ ] **Current** NTS 전자세금계산서 XML schema and code tables used
- [ ] Supplier and buyer **사업자등록번호** (10 digits) present and valid
- [ ] `IssuingType` correct (정발행 / 역발행 / 위수탁); 과세 vs 영세율 marked correctly
- [ ] Each line: 거래일자, 품목, 수량, 단가, 공급가액, 세액
- [ ] 세액 = 공급가액 × 10% for taxable lines; totals reconcile (공급가액 + 세액 = 합계금액)
- [ ] Amounts in whole won (KRW), `YYYYMMDD` dates
- [ ] Signed with the NTS-registered certificate (공동인증서); transmitted and **승인번호** received by the deadline (the day after issuance)

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and NTS/HomeTax requirements against the current National Tax Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Korean Withholding Tax Return (원천징수이행상황신고서)

**Type:** Skill  
**Region:** korea  
**Skill ID:** `e81b49b8-fbc7-4a17-a129-35f7da24fa96`

Convert payroll and payment data into the withholding tax return (원천징수이행상황신고서) filed via HomeTax (홈택스) — withheld income tax on wage/salary income (근로소득), business/freelance income (사업소득) and other income, NTS income codes, the accompanying local income tax (지방소득세), and a worked example.

**Full skill instructions — Build Korean Withholding Tax Return (원천징수이행상황신고서):**

# Build Korean Withholding Tax Return (원천징수이행상황신고서)

## Skill: Convert payroll/payments into the HomeTax withholding tax return dataset

**Region:** South Korea (대한민국)
**Category:** Tax — 원천징수 (withholding tax)
**Does:** Takes payroll and payment data and maps it onto the **withholding tax return (원천징수이행상황신고서)** filed via HomeTax (홈택스) — withheld income tax (원천징수세액) on wage/salary income (근로소득), business income (사업소득) and other income types, plus the accompanying local income tax (지방소득세).
**System:** HomeTax (홈택스) — 원천징수이행상황신고서

> The withholding agent (원천징수의무자) files the 원천징수이행상황신고서 reporting income paid, persons paid, and tax withheld, and pays the withheld income tax to the NTS — by the **10th of the following month** (semi-annual filing is available for small payers). Local income tax (지방소득세, 10% of the income tax) is paid to the local authority. Confirm the current form layout, income codes, and deadlines against the NTS specification before use.

---

## When this applies

- A business (원천징수의무자) pays wage/salary (근로소득), business/freelance income (사업소득), retirement income (퇴직소득), other income (기타소득), or interest/dividend income and must withhold income tax (소득세) at source.
- Filed monthly (default) or semi-annually (approved small payers), reporting the prior period's payments and withholding.
- Year-end reconciliation of 근로소득 withholding is done separately via the year-end tax settlement (연말정산).

---

## Input data required

| Group | Fields |
|---|---|
| Withholding agent | 사업자등록번호, name, period (귀속연월 / 지급연월) |
| 근로소득 (wage/salary) | headcount (인원), gross paid (총지급액), income tax withheld (소득세 등) |
| 사업소득 (business/freelance) | headcount, gross paid, withheld at **3%** |
| 기타소득 / 퇴직소득 / 이자·배당 | headcount, gross paid, tax withheld |
| Adjustments | 연말정산 over/under-withholding carried in (근로소득 확정 column) |
| Settlement | total tax withheld, paid, and remitted; 지방소득세 (10% of income tax) |

---

## Return structure (원천징수이행상황신고서)

```
원천징수이행상황신고서
├── 귀속연월 / 지급연월              (accrual month / payment month)
├── 근로소득 (A01 간이세액, A02 중도퇴사, A04 연말정산 ...)  인원 / 총지급액 / 소득세등
├── 사업소득 (A25)                  인원 / 총지급액 / 소득세등 (3% withholding)
├── 기타소득 (A40) / 퇴직소득 (A20) / 이자·배당
├── 총합계 (A99)                    인원 / 총지급액 / 징수세액
└── 납부세액  = 징수세액 − 조정환급 등   (income tax remitted)
지방소득세 특별징수분 = 소득세 × 10%  (paid to local government)
```

Income categories use NTS codes (근로소득 A01/A02/A04, 퇴직소득 A20, 사업소득 A25, 기타소득 A40, etc.). Amounts in whole won.

---

## Calculation rules

- 근로소득 (wage) monthly withholding uses the NTS **간이세액표** (simplified tax table) by gross pay and number of dependents.
- 사업소득 (business/freelance, e.g. 3.3% commonly cited) is withheld at income tax **3%** (지방소득세 0.3% added = 3.3% total).
- 기타소득 (other income) is generally withheld at **20%** on the taxable amount (after the statutory deduction rate).
- 납부세액 = total withheld (징수세액) − any 연말정산 refund adjustment carried forward.
- 지방소득세 특별징수 = withheld income tax × **10%**, remitted to the local authority.
- Whole-won amounts.

---

## Worked example (monthly, outline)

```
원천징수의무자 120-88-00995   귀속연월 2026-05  지급연월 2026-05

근로소득 (A01 간이세액)   인원 25   총지급액 90,000,000   소득세등  4,500,000
사업소득 (A25)            인원  4   총지급액  8,000,000   소득세등    240,000  (3%)
기타소득 (A40)           인원  2   총지급액  2,000,000   소득세등    160,000  (20% of taxable)

총합계 (A99)             인원 31   총지급액100,000,000   징수세액  4,900,000

납부할 소득세 = 4,900,000 원 (no carry-over)
지방소득세 특별징수 = 4,900,000 x 10% = 490,000 원 (to local government)
```

Filed via HomeTax (홈택스) by the 10th of the following month; 지방소득세 paid via Wetax to the local authority.

---

## Validation checklist

- [ ] **Current** 원천징수이행상황신고서 form / HomeTax layout and income codes (A01/A25/A40 ...) used
- [ ] 사업자등록번호 and 귀속연월/지급연월 correct; monthly vs semi-annual filing right
- [ ] 근로소득 withholding per the current 간이세액표 (by pay and dependents)
- [ ] 사업소득 withheld at 3% (3.3% incl. 지방소득세); 기타소득 at the correct rate
- [ ] 연말정산 over/under-withholding adjustments included where applicable
- [ ] 총합계(A99) 인원·총지급액·징수세액 reconcile with the per-category lines
- [ ] 지방소득세 특별징수 = 소득세 × 10%, remitted separately
- [ ] Whole-won amounts; filed and tax remitted by the 10th of the following month

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and NTS/HomeTax requirements against the current National Tax Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Korean Year-End Tax Settlement (연말정산) Dataset

**Type:** Skill  
**Region:** korea  
**Skill ID:** `0528ba09-09dd-46d9-810c-50012e35ef10`

Convert annual wage/salary income (근로소득) and deduction data into the year-end tax settlement (연말정산) dataset filed via HomeTax (홈택스) — reconciling withheld income tax against the final liability using income deductions (소득공제) and tax credits (세액공제) seeded from the simplified data service (간소화자료), with a worked example.

**Full skill instructions — Build Korean Year-End Tax Settlement (연말정산) Dataset:**

# Build Korean Year-End Tax Settlement (연말정산) Dataset

## Skill: Convert annual payroll + deduction data into the HomeTax 연말정산 dataset

**Region:** South Korea (대한민국)
**Category:** Tax — 연말정산 (year-end tax settlement)
**Does:** Takes an employee's annual wage/salary income (근로소득) and deduction data and maps it onto the **year-end tax settlement (연말정산)** dataset filed via HomeTax (홈택스) — reconciling the year's withheld income tax against the final liability using income deductions (소득공제) and tax credits (세액공제), seeded from the HomeTax simplified data (간소화자료).
**System:** HomeTax (홈택스) — 연말정산 (근로소득 지급명세서 / 간소화자료)

> 연말정산 reconciles **wage/salary income (근로소득)** for the calendar year: the employer (원천징수의무자) computes each employee's final tax and the difference versus tax already withheld is refunded or collected — settled in the **February** payroll, with the 지급명세서 (payment statement) submitted to the NTS by early March. Employees gather deduction evidence from the HomeTax **간소화자료 (simplified data service)**. Confirm the current deduction limits, rates, and form layouts against the NTS specification before use.

---

## When this applies

- A 근로소득 earner was employed during the tax year and the employer performs the **연말정산** the following January–February.
- Deductions/credits are seeded from HomeTax **간소화자료** (medical, education, donations, credit-card spend, pension, insurance, etc.) plus employee-supplied evidence not in the service.
- Mid-year joiners/leavers combine prior-employer 근로소득원천징수영수증 (withholding receipt) data; 사업소득/기타소득 are not settled here (those go through 종합소득세 신고 in May).

---

## Input data required

| Group | Fields |
|---|---|
| Filer | 사업자등록번호 (employer), employee 주민등록번호, 귀속연도 (tax year) |
| 근로소득 | annual gross wage (총급여), tax-free allowances (비과세) |
| Withheld | income tax already withheld during the year (기납부세액) |
| 소득공제 (income deductions) | 인적공제 (basic/dependents), 국민연금·4대보험 근로자부담, 신용카드 등 사용금액 공제, 주택자금 |
| 세액공제 (tax credits) | 근로소득세액공제, 자녀세액공제, 연금계좌, 보장성보험, 의료비, 교육비, 기부금 |
| 간소화자료 | HomeTax simplified-service totals per deduction category |
| Settlement | 결정세액 vs 기납부세액 → refund (환급) or additional collection (추가징수) |

Korean specifics: dependents counted via **인적공제** require relationship and income tests; many credits (의료비, 교육비, 기부금) are **세액공제** with category-specific caps and credit rates.

---

## Settlement structure (연말정산)

```
연말정산 (근로소득)
├── 총급여 (gross wage) − 근로소득공제 = 근로소득금액
├── 소득공제 (income deductions)
│   ├── 인적공제   (본인/배우자/부양가족 기본·추가공제)
│   ├── 연금보험료공제 (국민연금 근로자부담) + 4대보험 등
│   └── 신용카드 등 사용금액 / 주택자금 등 그 밖의 소득공제
│        → 과세표준 = 근로소득금액 − 소득공제
├── 산출세액 = 과세표준 × 누진세율 (기본세율)
├── 세액공제 (tax credits)
│   ├── 근로소득세액공제 / 자녀세액공제
│   └── 연금계좌 / 보장성보험 / 의료비 / 교육비 / 기부금 세액공제
│        → 결정세액 = 산출세액 − 세액공제
└── 차감징수세액 = 결정세액 − 기납부세액(원천징수)  (refund if negative)
지방소득세 = 결정세액 × 10%
```

The 산출세액 uses the progressive **기본세율** (basic rate schedule). Amounts in whole won.

---

## Calculation rules

- **과세표준 (tax base)** = 근로소득금액 (총급여 − 근로소득공제) − **소득공제** (인적·연금보험료·신용카드 등).
- **산출세액** = 과세표준 × the progressive **기본세율** (bracketed marginal rates).
- **결정세액** = 산출세액 − **세액공제** (근로소득세액공제, 자녀, 연금계좌, 의료비, 교육비, 기부금, 보장성보험 — each with its own cap and credit rate).
- **차감징수세액** = 결정세액 − 기납부세액 (tax withheld during the year): positive = 추가징수 (collect), negative = 환급 (refund).
- **지방소득세** = 결정세액 × **10%** (local income tax).
- Whole-won amounts; apply each deduction/credit's statutory limit.

---

## Worked example (one employee, outline)

```
귀속연도 2025   사업자등록번호 120-88-00995   사원 홍길동 900101-1******

총급여                                       60,000,000
 − 근로소득공제                              −12,750,000
 = 근로소득금액                               47,250,000
소득공제
  인적공제 (본인+배우자+자녀 1)               −4,500,000
  연금보험료공제 (국민연금 근로자부담)        −2,700,000
  신용카드 등 사용금액 공제                   −2,000,000
 = 과세표준                                   38,050,000
산출세액 (기본세율 적용)                     ≈ 4,627,000
세액공제
  근로소득세액공제                              −660,000
  자녀세액공제 (1명)                            −250,000
  의료비·교육비·기부금 세액공제                −400,000
 = 결정세액                                  ≈ 3,317,000
기납부세액 (연중 원천징수)                     4,000,000
 차감징수세액 = 3,317,000 − 4,000,000 = −683,000  → 환급 (refund)
지방소득세 = 3,317,000 × 10% = 331,700
```

The employer settles the difference in the February payroll and files the 근로소득 지급명세서 via HomeTax (홈택스); employees pull evidence from the 간소화자료 service.

---

## Validation checklist

- [ ] **Current** 연말정산 form layout, 기본세율 brackets, and deduction/credit limits used
- [ ] 사업자등록번호 (employer), 주민등록번호 (employee), and 귀속연도 correct
- [ ] 총급여 and 비과세 separated; prior-employer 근로소득 combined for mid-year joiners
- [ ] 소득공제 (인적·연금보험료·신용카드 등) within statutory limits and dependent tests met
- [ ] 산출세액 = 과세표준 × 기본세율; 세액공제 applied with per-category caps and rates
- [ ] 결정세액 reconciles; 차감징수세액 = 결정세액 − 기납부세액 (refund vs collect)
- [ ] 간소화자료 totals match the claimed deductions; 지방소득세 = 결정세액 × 10%
- [ ] Whole-won amounts; settled in February payroll and 지급명세서 filed via HomeTax by the deadline

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and NTS/HomeTax requirements against the current National Tax Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Korean VAT Return (부가가치세 신고서) for HomeTax

**Type:** Skill  
**Region:** korea  
**Skill ID:** `cd3805a4-dc02-4fa6-a10b-03aa5786d804`

Convert a period's sales and purchase data into the VAT return (부가가치세 신고서) dataset filed via HomeTax (홈택스) — output tax (매출세액) and input tax (매입세액), taxable vs zero-rated split, the sales and purchase tax-invoice schedules (세금계산서합계표) by counterparty, payable/refund, and a worked example.

**Full skill instructions — Build Korean VAT Return (부가가치세 신고서) for HomeTax:**

# Build Korean VAT Return (부가가치세 신고서) for HomeTax

## Skill: Convert sales/purchase data into the HomeTax VAT return dataset

**Region:** South Korea (대한민국)
**Category:** Tax — 부가가치세 (VAT)
**Does:** Takes a period's sales and purchase data and maps it onto the **VAT return (부가가치세 신고서)** dataset filed via HomeTax (홈택스) — output tax (매출세액), input tax (매입세액), payable/refund, with the supporting sales and purchase **tax-invoice schedules (세금계산서합계표)**.
**System:** HomeTax (홈택스) — 부가가치세 신고서 + 세금계산서합계표

> The VAT return covers a fixed period. Corporations file **quarterly** (1기 예정/확정, 2기 예정/확정); individual businesses generally file **semi-annually** for the two taxable periods (Jan–Jun, Jul–Dec). The return reconciles against the electronic tax invoices already transmitted to the NTS via the 세금계산서합계표. Confirm the current form layout, line numbers, and deadlines against the NTS specification before use.

---

## When this applies

- A taxable business (과세사업자) reports VAT (부가가치세) for a taxable period.
- Periods: 1기 (1 Jan – 30 Jun) and 2기 (1 Jul – 31 Dec); corporations also file 예정신고 (preliminary, quarterly) and 확정신고 (final). Individual general taxpayers file the 확정 return for each half-year.
- Simplified taxpayers (간이과세자) use a different reduced regime; this skill covers the **general taxpayer (일반과세자)** return.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | 사업자등록번호, business name, period (기/예정·확정 + year) |
| Output (매출) | taxable sales 과세 (10%), zero-rated 영세율 (0%), with 세금계산서 vs 기타 (card/cash receipt) split |
| Output tax | 매출세액 = taxable supply value × 10% |
| Input (매입) | purchases on 세금계산서, deductible vs non-deductible (불공제) input |
| Input tax | 매입세액 (deductible) |
| Schedules | sales 세금계산서합계표, purchase 세금계산서합계표 (by counterparty 사업자등록번호) |
| Settlement | 납부세액 (payable) or 환급세액 (refund) |

---

## Return structure (부가가치세 신고서)

```
부가가치세 신고서
├── 매출세액 (Output tax)
│   ├── 과세 세금계산서 발급분   (taxable, tax-invoiced)   공급가액 / 세액
│   ├── 과세 기타               (card/cash-receipt, etc.)
│   └── 영세율 (zero-rated)     공급가액 / 세액 0
├── 매입세액 (Input tax)
│   ├── 세금계산서 수취분 일반매입  공급가액 / 세액
│   ├── 고정자산 매입            (fixed-asset purchases)
│   └── 공제받지못할 매입세액     (non-deductible, 불공제)
└── 납부(환급)세액 = 매출세액 − 매입세액
세금계산서합계표
├── 매출처별 세금계산서합계표  (sales, by buyer 사업자등록번호)
└── 매입처별 세금계산서합계표  (purchases, by supplier 사업자등록번호)
```

Amounts are in whole won (KRW); the 합계표 aggregates per counterparty 사업자등록번호 with 매수 (invoice count), 공급가액, and 세액.

---

## Calculation rules

- 매출세액 (output tax) = taxable supply value (과세 공급가액) × **10%**; 영세율 (zero-rated) supply value × 0%.
- 매입세액 (input tax) = deductible purchase 공급가액 × 10%, minus 공제받지못할 (불공제) amounts.
- 납부세액 (payable) = 매출세액 − 매입세액; if negative it is 환급세액 (refund).
- The sales/purchase 세금계산서합계표 totals must equal the 세금계산서 발급/수취분 lines on the return.
- Standard 부가가치세 rate **10%**; whole-won amounts.

---

## Worked example (1기 확정, outline)

```
사업자등록번호 120-88-00995   과세기간 2026년 1기 확정 (2026-01-01 ~ 2026-06-30)

매출세액 (Output)
  과세 세금계산서 발급분   공급가액 500,000,000   세액 50,000,000
  과세 기타(카드/현금영수증) 공급가액  30,000,000   세액  3,000,000
  영세율 세금계산서 발급분   공급가액  20,000,000   세액          0
  매출세액 합계 ............................... 53,000,000

매입세액 (Input)
  세금계산서 수취분 일반매입 공급가액 300,000,000   세액 30,000,000
  고정자산 매입             공급가액  40,000,000   세액  4,000,000
  공제받지못할 매입세액(불공제)               세액 −1,000,000
  매입세액 합계 ............................... 33,000,000

납부세액 = 53,000,000 − 33,000,000 = 20,000,000 원 (payable)

세금계산서합계표
  매출처별: 거래처 수 12, 매수 340, 공급가액 520,000,000, 세액 50,000,000
  매입처별: 거래처 수  8, 매수 210, 공급가액 340,000,000, 세액 34,000,000
```

Filed via HomeTax (홈택스) with the sales and purchase 세금계산서합계표 attached.

---

## Validation checklist

- [ ] **Current** 부가가치세 신고서 form / HomeTax layout and line numbers used
- [ ] 사업자등록번호 and 과세기간 (기 / 예정·확정 + year) correct for the business type
- [ ] 과세 (10%) vs 영세율 (0%) split; 세금계산서 발급분 vs 기타 separated
- [ ] 매출세액 = 과세 공급가액 × 10%; 영세율 세액 = 0
- [ ] 매입세액 deductible; 공제받지못할(불공제) amounts removed
- [ ] 납부(환급)세액 = 매출세액 − 매입세액
- [ ] Sales/purchase 세금계산서합계표 reconcile with NTS-transmitted 전자세금계산서 and with the return lines
- [ ] Whole-won amounts; filed via HomeTax by the deadline (25th of the month after period end)

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and NTS/HomeTax requirements against the current National Tax Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Korean Four Major Social Insurances (4대 사회보험) Report

**Type:** Skill  
**Region:** korea  
**Skill ID:** `cb9e4198-5e11-4bc1-ae40-33b37410e11c`

Convert payroll and personnel data into the four major social insurances (4대 사회보험) report filed via the 4insure center — national pension (국민연금), health insurance (건강보험), employment insurance (고용보험) and industrial accident insurance (산재보험), covering acquisition (자격취득), loss (자격상실) and monthly remuneration/contributions, with a worked example.

**Full skill instructions — Build Korean Four Major Social Insurances (4대 사회보험) Report:**

# Build Korean Four Major Social Insurances (4대 사회보험) Report

## Skill: Convert payroll into the 4대 사회보험 acquisition/loss/monthly report

**Region:** South Korea (대한민국)
**Category:** Payroll — 4대 사회보험 (four major social insurances)
**Does:** Takes payroll and personnel data and maps it onto the **four major social insurances (4대 사회보험)** report — national pension (국민연금), health insurance (건강보험), employment insurance (고용보험), and industrial accident insurance (산재보험) — covering acquisition (자격취득), loss (자격상실), and monthly remuneration/contribution reporting filed via the 4대사회보험 정보연계센터 (4insure / EDI) to each insurer.
**System:** 4대사회보험 정보연계센터 (4insure) — 국민연금공단 / 국민건강보험공단 / 근로복지공단

> The four insurers (국민연금공단, 국민건강보험공단, 근로복지공단 for 고용/산재) each take their own contributions, but acquisition (자격취득신고), loss (자격상실신고), and remuneration reports are filed jointly through the 4대사회보험 정보연계센터. Rates and the 국민연금 contribution base ceiling/floor are reset by each insurer (typically July for 국민연금). Confirm the current rates, bases, and report layouts against each insurer's specification before use.

---

## When this applies

- An employer (사업장) hires an employee → file an **acquisition report (자격취득신고)** within the statutory window (generally by the day specified by each insurer; 국민연금 and 고용/산재 by the 15th of the following month, 건강보험 within 14 days).
- An employee leaves or pay changes → file a **loss report (자격상실신고)** or remuneration-change report.
- Monthly: report covered wages so each insurer can assess contributions; 고용·산재 use the 보수총액신고 (annual wage-total report) for reconciliation.

---

## Input data required

| Group | Fields |
|---|---|
| 사업장 (workplace) | 사업장관리번호 / 사업자등록번호, name, insurer sub-numbers |
| Employee | 성명, 주민등록번호 (resident reg. no.), hire/leave date |
| Report type | 자격취득 / 자격상실 / 내용변경 (acquisition / loss / change), reason code (사유코드) |
| 보수 (remuneration) | monthly 보수월액 / 소득월액 (contribution base wage) per insurance |
| 국민연금 | 기준소득월액 (within floor/ceiling), 4.5% employee + 4.5% employer |
| 건강보험 | 보수월액, health 7.09% (split) + long-term care (장기요양) on top |
| 고용보험 | 보수, 실업급여 0.9% + 0.9%, plus employer 고용안정·직업능력개발 |
| 산재보험 | 보수, industry-rated employer-only premium |

Korean specifics: the **주민등록번호** identifies the insured person; foreign employees use the 외국인등록번호. 국민연금 caps the base between a statutory floor and ceiling reset each July.

---

## Report structure (4대 사회보험 신고)

```
4대 사회보험 신고 (via 4대사회보험 정보연계센터 / EDI)
├── 사업장 (사업장관리번호, 사업자등록번호, 명칭)
├── 자격취득신고 (acquisition)   성명 / 주민등록번호 / 취득일 / 취득월보수 / 취득부호
├── 자격상실신고 (loss)          성명 / 주민등록번호 / 상실일 / 상실부호 (사유)
├── 내용변경 (보수월액 변경 등)
└── 보수(소득)월액  per insurance:
    ├── 국민연금  기준소득월액  → 9% (4.5% 근로자 + 4.5% 사용자)
    ├── 건강보험  보수월액      → 7.09% (split) + 장기요양 (on health premium)
    ├── 고용보험  보수          → 실업급여 1.8% (0.9%+0.9%) + 사업주 부담분
    └── 산재보험  보수          → 업종별 요율 (사용자 전액 부담)
```

Each insurer assigns its own management number; the same wage may map to slightly different contribution bases (e.g. 국민연금 기준소득월액 vs 건강보험 보수월액). Amounts in whole won.

---

## Calculation rules

- **국민연금:** 기준소득월액 × **9%** total, split 4.5% employee / 4.5% employer; base bounded by the statutory floor and ceiling (reset each July).
- **건강보험:** 보수월액 × the current health rate (around **7.09%**), split employee/employer; **장기요양보험료 (long-term care)** = health premium × the long-term-care rate (added on top).
- **고용보험:** 실업급여 portion **1.8%** total (0.9% employee + 0.9% employer); the employer also pays 고용안정·직업능력개발 by workforce size.
- **산재보험:** employer-only, premium = 보수 × the **업종별 요율** (industry-classified rate); employees pay nothing.
- Whole-won amounts; per-insurer rounding rules apply.

---

## Worked example (acquisition + monthly contribution, outline)

```
사업장관리번호 1208800995x   사업자등록번호 120-88-00995

자격취득신고
  성명 홍길동   주민등록번호 900101-1******   취득일 2026-05-01
  취득월 보수월액 3,000,000   취득부호 (신규입사)

월 보수 3,000,000 기준 contributions
  국민연금   기준소득월액 3,000,000 × 9%   = 270,000  (근로자 135,000 / 사용자 135,000)
  건강보험   보수월액   3,000,000 × 7.09% ≈ 212,700  (split ≈ 106,350 each)
    장기요양  건강보험료 212,700 × 장기요양요율  (added on top, split)
  고용보험   실업급여 3,000,000 × 1.8% = 54,000  (근로자 27,000 / 사용자 27,000)
             + 사업주 고용안정·직업능력개발 부담분
  산재보험   3,000,000 × 업종별요율           (사용자 전액 부담)
```

Filed through the 4대사회보험 정보연계센터 (4insure) / EDI; each insurer issues a 고지서 (assessment notice) for the monthly premium.

---

## Validation checklist

- [ ] **Current** rates and 국민연금 base floor/ceiling (reset each July) used per insurer
- [ ] 사업장관리번호 / 사업자등록번호 and each insurer's sub-number correct
- [ ] 자격취득 / 자격상실 / 내용변경 report type and 사유코드 (reason) correct
- [ ] 주민등록번호 (or 외국인등록번호) present; 취득일/상실일 within the statutory filing window
- [ ] 국민연금 9% (4.5%+4.5%); 건강보험 ≈7.09% (split) + 장기요양 on top
- [ ] 고용보험 실업급여 1.8% (0.9%+0.9%) + employer 고용안정·직업능력개발; 산재보험 employer-only by 업종 rate
- [ ] Per-insurance contribution bases reconcile with payroll 보수; whole-won amounts
- [ ] Filed via the 4대사회보험 정보연계센터 (4insure) / EDI by each insurer's deadline

---

*Last updated: 2026-09-27 — confirm the current contribution rates, 국민연금 base floor/ceiling, report layouts, and filing deadlines against the specifications of the 4대사회보험 정보연계센터 (4insure) and each insurer (국민연금공단, 국민건강보험공단, 근로복지공단) before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
