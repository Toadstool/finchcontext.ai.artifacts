# Build the Consumption Tax Return (消費税及び地方消費税の確定申告書) for e-Tax

## Skill: Compute and assemble a JCT return (general method) for e-Tax submission

**Region:** Japan (日本)
**Category:** Consumption Tax (消費税) — national tax
**Does:** Takes a period's taxable sales and purchases (split by rate) and produces the figures for the *消費税及び地方消費税の確定申告書（一般用）第一表* and *第二表*, computing national consumption tax, local consumption tax, and the amount payable for e-Tax submission to the 国税庁 (National Tax Agency).
**API/Authority/Standard:** 国税庁 e-Tax (国税電子申告・納税システム); 消費税法; 申告書 form 第3-(1)号様式 (一般用)

> Japanese consumption tax (消費税) is a dual rate built from a **national** component and a **local** component. The headline 10% standard rate is 7.8% national + 2.2% local; the 8% reduced rate (軽減税率, food and certain items) is 6.24% national + 1.76% local. For corporations with stated capital over 100 million yen, e-Tax submission of the return **and its 付表** is mandatory. This skill builds the general (原則課税) method, not 簡易課税 or the 2割特例. Confirm rates, line numbers, and 付表 requirements against the current 申告書の書き方 before filing.

---

## Input data required

| Input | Used for |
|---|---|
| Taxpayer name, 法人番号/個人番号, 納税地 | header |
| 課税期間 (tax period: start–end) | header |
| Taxable sales at 10% (ex-tax) | 課税標準額 (standard rate) |
| Taxable sales at 8% reduced (ex-tax) | 課税標準額 (reduced rate) |
| Export / tax-exempt sales (免税売上) | 課税売上割合 numerator/denominator |
| Taxable purchases at 10% and 8% (ex-tax) | 控除対象仕入税額 |
| 中間納付税額 (interim payments already made) | 中間納付税額 line |
| Method of input-credit calc (全額控除 / 個別対応 / 一括比例配分) | 付表2 |

---

## 申告書 第一表 — field mapping

| Form line (第一表) | Meaning | Rule |
|---|---|---|
| ① 課税標準額 | Tax base (sum of ex-tax taxable sales, rounded down to 1,000 yen) | floor to 1,000 yen |
| ② 消費税額 | National JCT on ① | Σ(base × national rate per rate) |
| ④ 控除対象仕入税額 | Deductible input JCT (national) | from 付表2 |
| ⑦ 控除税額小計 | Subtotal of deductions | ④ + adjustments |
| ⑨ 差引税額 | National JCT after deductions | ② − ⑦ (floor to 100 yen) |
| ⑩ 中間納付税額 | Interim national payments | input |
| ⑪ 納付税額 | National JCT payable | ⑨ − ⑩ |
| ⑱ 地方消費税の課税標準となる消費税額 | Base for local JCT | = ⑨ (差引税額) |
| ⑳ 譲渡割額 納税額 | Local JCT payable | base × 22/78 |
| 26 消費税及び地方消費税の合計(納付)税額 | Total payable | ⑪ + local payable |

---

## Calculation rules

- **National rates applied to the ex-tax base**: 7.8% (standard) and 6.24% (reduced 軽減). Compute the national JCT per rate, then sum.
- **課税標準額 (①)** is rounded **down to the nearest 1,000 yen**.
- **差引税額 (⑨)** and most tax lines are rounded **down to the nearest 100 yen**.
- **Local consumption tax (地方消費税)** is computed as `national 差引税額 × 22/78` (the 2.2/7.8 ratio), giving the local component equivalent to the 2.2% / 1.76% local portions.
- **課税売上割合** = taxable+export sales ÷ total sales; if it is below 95% or total taxable sales exceed 500 million yen, full input credit (全額控除) is not allowed and you must use 個別対応方式 or 一括比例配分方式 (computed on 付表2).
- Total payable (line 26) = national 納付税額 + local 譲渡割 納付税額.

---

## Worked example

A corporation with the year: standard-rate sales 50,000,000 yen (ex-tax), reduced-rate sales 10,000,000 yen, taxable purchases (all 10%) 20,000,000 yen, 課税売上割合 ≥ 95% (full credit), interim payments 1,500,000 yen.

```
課税標準額 ①            60,000,000   (50,000,000 + 10,000,000, floored to 1,000)
消費税額 ②              4,524,000    (50,000,000 × 7.8% = 3,900,000) + (10,000,000 × 6.24% = 624,000)
控除対象仕入税額 ④      1,560,000    (20,000,000 × 7.8%)
差引税額 ⑨             2,964,000    (4,524,000 − 1,560,000, floored to 100)
中間納付税額 ⑩         1,500,000
納付税額 ⑪             1,464,000    (national JCT payable)

地方消費税 base ⑱      2,964,000
譲渡割額 ⑳              836,000     (2,964,000 × 22 / 78 = 836,000, floored to 100)
─ (less interim local payments if any)
合計納付税額 26        ≈ 2,300,000  (national 1,464,000 + local payable)
```

Submit the 第一表, 第二表, and required 付表 (付表1-3 税率別消費税額計算表, 付表2-3 課税売上割合・控除対象仕入税額の計算表) via e-Tax. A successful submission returns a 受付番号 (reception number) in the 受信通知 — store it as the receipt.

---

## Validation checklist

- [ ] National JCT computed per rate at 7.8% / 6.24% on the ex-tax base
- [ ] 課税標準額 floored to 1,000 yen; tax lines floored to 100 yen
- [ ] 地方消費税 = national 差引税額 × 22/78
- [ ] 課税売上割合 checked; correct input-credit method chosen (全額/個別対応/一括比例配分)
- [ ] Interim payments (中間納付税額) deducted
- [ ] Required 付表 attached; large corporation (>100M yen capital) files via e-Tax
- [ ] 受付番号 from the 受信通知 stored as proof of submission

---

## Evidence of demand

- e-Tax submission of consumption tax returns (and attached 付表) is **mandatory** for 大法人 — domestic corporations with stated capital over 100 million yen — for tax periods beginning on or after 1 April 2020. (Source: 国税庁 e-Tax 大法人の電子申告の義務化, https://www.e-tax.nta.go.jp/hojin/gimuka/index.htm)
- The standard 10% rate splits into 7.8% national + 2.2% local and the reduced 8% rate into 6.24% + 1.76%, with the return computing both components and the 地方消費税 derived via the 22/78 ratio. (Source: 国税庁 消費税及び地方消費税の申告書（一般用）の書き方, https://www.nta.go.jp/publication/pamph/shohi/kaisei/yoshiki/pdf/202008_01.pdf)
- The general-method return requires 付表1-3 (税率別消費税額計算表) and 付表2-3 (課税売上割合・控除対象仕入税額等の計算表) covering the 7.8%/6.24% breakdown. (Source: 国税庁 消費税申告書様式, https://www.nta.go.jp/taxes/tetsuzuki/shinsei/shinkoku/shohi/pdf/01-ippan.pdf)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
