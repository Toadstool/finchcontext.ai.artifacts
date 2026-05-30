# Run the Year-End Adjustment (年末調整) and Reconcile Withholding

## Skill: Compute each employee's annual income-tax liability and the over/under-withholding adjustment

**Region:** Japan (日本)
**Category:** Withholding Tax (源泉徴収) — 年末調整 (national income tax)
**Does:** Takes an employee's full-year salary, withheld tax, and declared deductions and produces the final 年税額 (annual income tax) and the 過不足税額 — the amount to refund to or collect from the employee in the final pay run — which then becomes the 源泉徴収税額 on the 源泉徴収票.

**API/Authority/Standard:** 国税庁; 所得税法 第190条 (年末調整); 給与所得者の扶養控除等申告書 / 保険料控除申告書 / 基礎控除・配偶者控除等申告書

> 年末調整 is performed by the employer at the last salary payment of the year for employees who submitted a 扶養控除等申告書 and whose annual salary does not exceed **20,000,000 yen**. It reconciles the tax withheld each month against the true annual liability, which **includes the 2.1% 復興特別所得税**. Confirm the 給与所得控除 table, deduction amounts, and the 税額速算表 against the current 年末調整のしかた before computing.

---

## Input data required

| Input | Used for |
|---|---|
| Annual 給与総支給額 (gross) and 賞与 | 給与所得控除, tax base |
| Total income tax already withheld (毎月) | over/under comparison |
| 社会保険料 withheld (健保・厚年・雇用) | 社会保険料控除 |
| 扶養控除等申告書 (spouse, dependents, disability) | 配偶者・扶養・障害者控除 |
| 保険料控除申告書 (生命保険料, 地震保険料, iDeCo 小規模企業共済) | those deductions |
| 基礎控除・配偶者(特別)控除申告書 (本人所得) | 基礎控除, 配偶者控除 |
| (住宅借入金等特別控除申告書, 2年目以降) | housing loan tax credit |

---

## Step / field mapping

| Step | Item | Rule |
|---|---|---|
| 1 | 給与所得控除後の給与等の金額 | gross − 給与所得控除 (per table) |
| 2 | 所得控除の合計 | 社会保険料 + 生命保険料 + 地震保険料 + 配偶者 + 扶養 + 基礎 + … |
| 3 | 課税給与所得金額 | (1) − (2), rounded **down to 1,000 yen** |
| 4 | 算出所得税額 | (3) × rate − 控除額 (税額速算表) |
| 5 | (住宅借入金等特別控除) | subtract housing-loan credit |
| 6 | 年調所得税額 | (4) − (5) |
| 7 | 年調年税額 | (6) × **102.1%** (復興特別所得税), rounded down to 100 yen |
| 8 | 過不足税額 | already-withheld − (7): refund if positive, collect if negative |

---

## Calculation rules

- **給与所得控除** is a stepped formula on gross salary (minimum and cap apply); use the current year's table.
- **基礎控除** is up to **480,000 yen**, tapering above 24,000,000 yen of total income.
- **課税給与所得金額 (step 3)** is rounded **down to the nearest 1,000 yen** before applying the 税額速算表.
- The **復興特別所得税** is applied as **× 2.1%** on the income tax, i.e. multiply the 年調所得税額 by **102.1%** to get the 年調年税額; round the result **down to 100 yen**.
- The **過不足税額** is settled in the final pay: over-withheld → refund to employee; under-withheld → additional collection.
- 年末調整 cannot finalize items that require a 確定申告 (e.g. medical-expense deduction, first-year housing-loan credit, donations) — those remain for the employee's own return.

---

## Worked example

Employee: annual gross 6,000,000 yen; tax withheld during the year 190,000 yen; 社会保険料 900,000; 生命保険料控除 40,000; spouse (income-eligible) 配偶者控除 380,000; 基礎控除 480,000.

```
1 給与所得控除後の金額   4,360,000
2 所得控除の合計         1,800,000   (900,000 + 40,000 + 380,000 + 480,000)
3 課税給与所得金額       2,560,000   (4,360,000 − 1,800,000, floored to 1,000)
4 算出所得税額            158,500    (2,560,000 × 10% − 97,500)
6 年調所得税額            158,500
7 年調年税額              161,800    (158,500 × 102.1% = 161,828 → floor 100)
8 過不足税額           +28,200 refund (190,000 withheld − 161,800)
```

The 年調年税額 (161,800) becomes the 源泉徴収税額 on the 源泉徴収票; 28,200 yen is refunded in the December pay.

---

## Validation checklist

- [ ] Employee eligible (扶養控除等申告書 submitted; annual salary ≤ 20,000,000 yen)
- [ ] 給与所得控除 from the current table; 課税給与所得金額 floored to 1,000 yen
- [ ] Deductions backed by 申告書 (生命/地震保険料 certificates, iDeCo, 配偶者/扶養)
- [ ] 算出所得税額 from the 税額速算表; housing-loan credit applied if 2nd year+
- [ ] 復興特別所得税 applied (× 102.1%); 年調年税額 floored to 100 yen
- [ ] 過不足税額 settled in the final pay run (refund or collect)
- [ ] 年調年税額 carried to the 源泉徴収票 as 源泉徴収税額
- [ ] Items needing 確定申告 (medical, donations, 1st-year housing) excluded

---

## Evidence of demand

- Employers carry out 年末調整 at the last salary payment of the year for employees who filed the 扶養控除等申告書, reconciling withheld tax to the true annual liability. (Source: 国税庁 No.2662 年末調整のしかた, https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2662.htm)
- 年末調整 is not available where annual salary exceeds **20,000,000 yen** or in other excepted cases, which then require a 確定申告. (Source: 国税庁 No.2665 年末調整の対象となる人, https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2665.htm)
- The annual income tax computed in 年末調整 includes the **復興特別所得税** (2.1% of the base income tax), reflected as the 年調年税額. (Source: 国税庁 復興特別所得税の源泉徴収, https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2884.htm)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
