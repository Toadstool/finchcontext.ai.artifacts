# Build the Withholding Slips (源泉徴収票) and Legal-Record Summary (法定調書合計表) for e-Tax

## Skill: Assemble each employee's 給与所得の源泉徴収票 and the 給与所得の源泉徴収票等の法定調書合計表 for e-Tax submission

**Region:** Japan (日本)
**Category:** Withholding Tax (源泉徴収) — national tax / legal records (法定調書)
**Does:** Takes a year's payroll totals per employee and produces (1) each 給与所得の源泉徴収票 (wage withholding slip) and (2) the 給与所得の源泉徴収票等の法定調書合計表 that aggregates all slips, ready for e-Tax submission to the 国税庁 (National Tax Agency).

**API/Authority/Standard:** 国税庁 e-Tax (法定調書の電子提出); 所得税法 第226条; 給与所得の源泉徴収票 and 法定調書合計表 (様式)

> A payer of salary must give each recipient a 源泉徴収票 by **31 January** of the following year, and file the matching slips plus the 法定調書合計表 with the tax office by the same date. If the number of any one type of 法定調書 was **100 or more** in the year **two years prior** (前々年), that type must be submitted **electronically** (e-Tax) or on optical media. Confirm thresholds and form layout against the current 法定調書の作成と提出の手引 before filing.

---

## Input data required

| Input | Used for |
|---|---|
| Payer name, 法人番号/個人番号, 所在地 | header of slip and summary |
| Employee name, 個人番号 (My Number), address | each 源泉徴収票 |
| 支払金額 (gross pay for the year) | 支払金額 box |
| 給与所得控除後の金額 | after employment-income deduction |
| 所得控除の額の合計額 | total deductions (社会保険料, 扶養, 基礎 etc.) |
| 源泉徴収税額 (income tax withheld, after 年末調整) | tax box |
| 社会保険料等の金額 | social-insurance premiums box |
| 扶養親族の数, 障害者・配偶者区分 | dependents boxes |
| Counts and totals of each 法定調書 type (給与, 退職, 報酬料金 etc.) | 法定調書合計表 |

---

## 源泉徴収票 — field mapping

| Box (源泉徴収票) | Meaning | Rule |
|---|---|---|
| 支払金額 | Total gross salary paid in the year | sum of taxable wage payments |
| 給与所得控除後の金額 | Income after 給与所得控除 | 支払金額 − 給与所得控除 |
| 所得控除の額の合計額 | Sum of income deductions | 社会保険料 + 配偶者 + 扶養 + 基礎 + others |
| 源泉徴収税額 | Income tax withheld (final, post 年末調整) | 年税額 (incl. 復興特別所得税) |
| 社会保険料等の金額 | Employee social-insurance premiums | sum withheld |
| (控除対象扶養親族の数) | Number of dependents | by category |

---

## 法定調書合計表 — field mapping

| Section | Meaning | Rule |
|---|---|---|
| 給与所得の源泉徴収票合計表 | All salary slips | 人員 (count), 支払金額 total, 源泉徴収税額 total |
| うち、源泉徴収票を提出するもの | Slips actually attached | only those over the submission threshold |
| 退職所得の源泉徴収票合計表 | Retirement income | count + amounts |
| 報酬、料金、契約金及び賞金の支払調書合計表 | Fees/remuneration | count + amounts |
| 不動産の使用料等の支払調書合計表 | Rent etc. | count + amounts |

---

## Calculation rules

- The **源泉徴収税額 (tax withheld)** on the slip is the **final 年税額** computed by 年末調整, including the 復興特別所得税 (2.1% surtax) — not the simple sum of monthly withholding.
- A 源泉徴収票 must be **submitted to the tax office** (not just given to the employee) only for higher earners — e.g. a year-end-adjusted employee whose 支払金額 exceeds **5,000,000 yen** (board members and other categories have lower thresholds). Every employee still receives a copy.
- The 法定調書合計表 aggregates by type: 人員 (number of people), 支払金額 (total paid), and 源泉徴収税額 (total tax), separately for "all" and "those whose 支払調書 is submitted".
- **Electronic-filing duty**: if any one 法定調書 type numbered **100 or more** in the 前々年 (year two years before), that type must be e-Tax / optical-media submitted.

---

## Worked example

A company with 12 employees; one employee, gross 6,000,000 yen, 年末調整済.

```
給与所得の源泉徴収票 (one employee):
  支払金額                 6,000,000
  給与所得控除後の金額      4,360,000   (after 給与所得控除)
  所得控除の額の合計額      1,500,000   (社会保険料 約900,000 + 基礎 480,000 + 配偶者 ...)
  源泉徴収税額               175,000   (final 年税額 incl. 復興特別所得税)
  社会保険料等の金額         900,000

法定調書合計表 (給与所得の源泉徴収票合計表):
  人員                            12
  支払金額                51,000,000
  源泉徴収税額             1,420,000
  うち提出するもの 人員             1   (only the >5,000,000-yen employee)
  うち提出するもの 支払金額  6,000,000
```

Submit the 法定調書合計表 and the slips over the threshold via e-Tax. A successful submission returns a 受付番号 in the 受信通知 — store it as the receipt; give every employee their copy by 31 January.

---

## Validation checklist

- [ ] 源泉徴収税額 = final 年税額 from 年末調整 (incl. 2.1% 復興特別所得税), not raw monthly sum
- [ ] 給与所得控除後の金額 and 所得控除の額の合計額 reconcile to 年末調整
- [ ] Slips over the submission threshold (e.g. >5,000,000 yen salary) attached to the summary
- [ ] 法定調書合計表 人員 / 支払金額 / 源泉徴収税額 totals match the slips
- [ ] My Number (個人番号/法人番号) recorded where required
- [ ] e-Tax / optical-media used where a type hit 100+ in the 前々年
- [ ] Employee copies delivered and tax-office filing done by 31 January
- [ ] 受付番号 from the 受信通知 stored as proof

---

## Evidence of demand

- A salary payer must submit, by **31 January**, the 給与所得の源泉徴収票 (for required recipients) together with the 給与所得の源泉徴収票等の法定調書合計表 to the tax office. (Source: 国税庁 No.7411 「給与所得の源泉徴収票」の提出範囲と提出枚数等, https://www.nta.go.jp/taxes/shiraberu/taxanswer/hotei/7411.htm)
- If the number of a given 法定調書 type was **100 or more** in the 前々年, that type must be filed by e-Tax, by connection with optical media, or by cloud — an obligation in force since the slips for 令和 years. (Source: 国税庁 法定調書の e-Tax 等による提出義務, https://www.nta.go.jp/taxes/tetsuzuki/shinsei/annai/hotei/annai/23200052.htm)
- The 法定調書合計表 aggregates each type's 人員, 支払金額 and 源泉徴収税額 and is the cover document for all attached 支払調書/源泉徴収票. (Source: 国税庁 法定調書の作成と提出の手引, https://www.nta.go.jp/publication/pamph/hotei/tebiki/index.htm)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
