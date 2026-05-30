# File the Wage Payment Report (給与支払報告書) to Municipalities via eLTAX

## Skill: Build the 給与支払報告書（総括表・個人別明細書）and submit it to each employee's city via eLTAX

**Region:** Japan (日本)
**Category:** Resident Tax (住民税) — local tax / 特別徴収
**Does:** Takes a year's payroll totals per employee and produces the 給与支払報告書 — a 総括表 (cover sheet per municipality) plus a 個人別明細書 for each employee — and submits them to each employee's resident municipality (市区町村) via eLTAX, so the city can assess 個人住民税 and set up 特別徴収.

**API/Authority/Standard:** eLTAX (地方税ポータルシステム / PCdesk); 地方税法 第317条の6; 給与支払報告書 総括表・個人別明細書 (様式)

> Every employer that paid wages in the year must send a 給与支払報告書 to the municipality where each employee was resident **as of 1 January**, by **31 January**. The 個人別明細書 mirrors the 源泉徴収票. eLTAX lets you file all municipalities in one transmission. Employers required to e-file 法定調書 (100+ in the 前々年) must also submit the 給与支払報告書 electronically. Confirm form layout and thresholds against the current municipal guidance before filing.

---

## Input data required

| Input | Used for |
|---|---|
| Employer name, 法人番号, 所在地, 特別徴収義務者指定番号 | 総括表 header |
| Employee name, 個人番号, address as of 1 January | 個人別明細書 + routing to municipality |
| 支払金額 (annual gross) | 個人別明細書 |
| 給与所得控除後の金額, 所得控除合計, 源泉徴収税額 | 個人別明細書 |
| 社会保険料等の金額, 扶養親族数 | 個人別明細書 |
| 普通徴収 / 特別徴収 区分 per employee | 総括表 counts + 普通徴収切替理由書 |

---

## 個人別明細書 — field mapping

| Box | Meaning | Rule |
|---|---|---|
| 支払金額 | Annual gross salary | same as 源泉徴収票 |
| 給与所得控除後の金額 | After 給与所得控除 | same as 源泉徴収票 |
| 所得控除の額の合計額 | Sum of deductions | same as 源泉徴収票 |
| 源泉徴収税額 | Income tax withheld (post 年末調整) | same as 源泉徴収票 |
| 社会保険料等の金額 | Social-insurance premiums | same as 源泉徴収票 |
| 摘要 | Notes (mid-year join/leave, 普通徴収理由 etc.) | text |

---

## 総括表 — field mapping

| Field | Meaning | Rule |
|---|---|---|
| 指定番号 | Special-collection obligor ID (per municipality) | issued by city |
| 報告人員 — 特別徴収 | Count of employees on 特別徴収 | tax collected via payroll |
| 報告人員 — 普通徴収 | Count on 普通徴収 | each needs a 切替理由符号 |
| 提出先市区町村 | Destination municipality | by employee's 1-Jan address |

---

## Calculation rules / routing

- Each employee's 個人別明細書 is routed to the **municipality where they lived on 1 January** of the report year — not where they work.
- The money figures (支払金額, 控除後の金額, 所得控除合計, 源泉徴収税額) are **identical to the 源泉徴収票**; do not recompute differently.
- Default collection method is **特別徴収** (employer withholds residence tax monthly). 普通徴収 (employee pays directly) is allowed only for specific reasons, each coded with a 普通徴収切替理由書 符号 (e.g. 退職, total employees ≤ 2, other employer collects).
- eLTAX accepts one transmission that fans out to all destination municipalities; the system assigns the routing from each 個人別明細書 address.

---

## Worked example

```
総括表 (to 横浜市):
  指定番号                 1234567890
  報告人員 特別徴収               10
  報告人員 普通徴収                2   (退職者1, 理由符号付き)

個人別明細書 (one employee, resident in 横浜市 as of 1 Jan):
  支払金額                  6,000,000
  給与所得控除後の金額       4,360,000
  所得控除の額の合計額       1,500,000
  源泉徴収税額                175,000
  社会保険料等の金額          900,000
  区分                       特別徴収
```

Transmit via eLTAX (PCdesk or API). A successful transmission returns a 受付番号 / メッセージ in the eLTAX message box — store it. In May the municipalities return the 特別徴収税額決定通知書 with the monthly residence-tax amounts to withhold from June.

---

## Validation checklist

- [ ] Each 個人別明細書 routed to the employee's **1-January** municipality
- [ ] Money figures match the 源泉徴収票 exactly
- [ ] 特別徴収 used by default; every 普通徴収 entry has a valid 切替理由符号
- [ ] 総括表 報告人員 counts (特別/普通) match the明細書 set per municipality
- [ ] 指定番号 (特別徴収義務者) present for each municipality
- [ ] Electronic (eLTAX) submission where the 法定調書 e-file duty applies (100+ in 前々年)
- [ ] Filed by 31 January; eLTAX 受付 message stored
- [ ] 特別徴収税額決定通知 received and loaded into payroll for June onward

---

## Evidence of demand

- Employers must submit the 給与支払報告書 to the municipality of each employee's residence as of 1 January, by **31 January** of the following year, under 地方税法. (Source: 総務省 個人住民税（特別徴収）, https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/150790_06.html)
- eLTAX is the official electronic channel for 給与支払報告書, allowing a single transmission to be routed to all relevant municipalities. (Source: eLTAX 地方税ポータルシステム 給与支払報告書, https://www.eltax.lta.go.jp/eltax/gaiyou/)
- Special collection (特別徴収) of residence tax via the employer is the default method, with 普通徴収 permitted only for limited, coded reasons. (Source: 東京都主税局 個人住民税の特別徴収, https://www.tax.metro.tokyo.lg.jp/kazei/tokubetsu.html)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
