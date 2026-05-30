# Build the Corporate Tax Return (法人税申告書 別表一) for e-Tax / eLTAX

## Skill: Assemble the national corporate-tax 別表一 figures and the paired local-tax filing

**Region:** Japan (日本)
**Category:** Corporate Tax (法人税) — national and local
**Does:** Takes a company's accounting profit and tax adjustments and produces the figures for 法人税申告書 別表一 (national corporate tax via e-Tax) plus the paired 法人住民税・法人事業税 return (via eLTAX), computing taxable income, the corporate-tax liability, and the local-tax components.
**API/Authority/Standard:** 国税庁 e-Tax (法人税) and 地方税共同機構 eLTAX (法人住民税・法人事業税); 法人税法; 別表一 (national), 第六号様式 (prefectural), 第二十号様式 (municipal)

> Japanese corporate tax is filed in two channels: **national** 法人税 (and 地方法人税) via e-Tax, and **local** 法人住民税 (prefectural + municipal) and 法人事業税 via eLTAX. For corporations with stated capital over 100 million yen, electronic filing of both is **mandatory**, including attachments such as the 貸借対照表 and 損益計算書. The return is generally due within **2 months** of the fiscal-year end (a 1-month extension is available on application). This skill builds the core 別表一 income/tax figures; the detailed 別表 (別表四 income adjustment, 別表五 etc.) feed into it. Confirm rates, line numbers, and form versions before filing.

---

## Input data required

| Input | Used for |
|---|---|
| Company name, 法人番号 (13 digits), 事業年度 | header (both channels) |
| 当期利益 (accounting net profit) | starting point of 別表四 |
| 加算 items (損金不算入 etc.) | 別表四 additions |
| 減算 items (益金不算入 etc.) | 別表四 subtractions |
| Stated capital (資本金) | rate band (small vs large corp) |
| 所得税額控除 / 中間納付額 | tax credits / interim payments |
| Prefecture & municipality of offices, 従業者数 | local tax apportionment (分割基準) |

---

## 別表一 (national) — field mapping

| Form item | Meaning | Rule |
|---|---|---|
| 所得金額 (①) | Taxable income | from 別表四: 当期利益 + 加算 − 減算 |
| 法人税額 | Corporate tax before credits | income × rate band |
| 法人税額計 | Tax after special adjustments | |
| 控除税額 | 所得税額控除 etc. | input |
| 差引所得に対する法人税額 | Tax after credits | |
| 中間申告分の法人税額 | Interim payment | input |
| 差引確定法人税額 | National corporate tax payable | floor to 100 yen |
| 地方法人税額 | Local corporate (national surtax) | corporate-tax base × 10.3% |

---

## Local return (eLTAX) — field mapping

| Form | Tax | Rule |
|---|---|---|
| 第六号様式 | 法人都道府県民税 + 法人事業税 + 特別法人事業税 | prefectural |
| 第二十号様式 | 法人市町村民税 | municipal |
| — | 法人住民税 法人税割 | = 法人税額 × local rate (均等割 added as a fixed amount by capital/headcount band) |
| — | 法人事業税 | apportioned taxable income × prefectural rate |
| 分割基準 | multi-office apportionment | by number of employees (従業者数) per location |

---

## Calculation rules

- **Taxable income (所得金額)** = accounting profit ± tax adjustments from 別表四. It is **not** the accounting profit directly.
- **National corporate-tax rate (2026)**: roughly 23.2% standard; small/medium corporations (capital ≤ 100M yen) get a reduced **15%** rate on the first 8,000,000 yen of annual income. Confirm the current bands.
- **地方法人税** = the corporate-tax amount × **10.3%** (a national surtax collected with 法人税).
- **法人住民税 法人税割** = corporate-tax amount × the prefectural + municipal rates, **plus** a fixed 均等割 amount based on capital and employee headcount band.
- **法人事業税** is levied on income (and, for large corporations with capital > 100M yen, also on 外形標準課税 — value-added and capital bases).
- Multi-office companies apportion the local tax base using the **分割基準** (number of employees per office).
- Tax amounts are floored to 100 yen.

---

## Worked example

A small corporation (capital 10,000,000 yen, single office): accounting profit 12,000,000 yen, 加算 2,000,000 (損金不算入 entertainment etc.), 減算 1,000,000.

```
別表四 所得金額          13,000,000   (12,000,000 + 2,000,000 − 1,000,000)

National 法人税:
  first 8,000,000 × 15%   1,200,000
  remaining 5,000,000 × 23.2% 1,160,000
  法人税額                2,360,000
地方法人税 (× 10.3%)        243,000   (2,360,000 × 10.3%, floored)

Local (eLTAX):
  法人住民税 法人税割       ≈ 165,000  (法人税額 × ~7% combined) + 均等割 (e.g. 70,000)
  法人事業税               ≈ 950,000  (income × prefectural rates incl. 特別法人事業税)
```

File the national 別表一 (with 別表四, 別表五, 貸借対照表, 損益計算書) via e-Tax, and the 第六号様式 / 第二十号様式 via eLTAX. Both return a 受付番号 — store both as receipts.

---

## Validation checklist

- [ ] 所得金額 derived via 別表四 (profit ± adjustments), not raw accounting profit
- [ ] Correct rate band used (15% small-corp band vs 23.2% standard)
- [ ] 地方法人税 = corporate tax × 10.3%
- [ ] 法人住民税 includes both 法人税割 and 均等割; 法人事業税 computed (incl. 外形標準課税 if capital > 100M)
- [ ] Multi-office apportionment uses 従業者数 分割基準
- [ ] National return via e-Tax, local return via eLTAX; both mandatory if capital > 100M yen
- [ ] Filed within 2 months of FY end (or approved 1-month extension)
- [ ] 受付番号 stored for both channels

---

## Evidence of demand

- For 大法人 (domestic corporations with stated capital over 100 million yen, plus 通算法人, 相互会社, 投資法人, 特定目的会社), electronic filing of 法人税 via e-Tax **and** 法人住民税・法人事業税 via eLTAX — including attachments like the 貸借対照表 and 損益計算書 — is mandatory for fiscal years beginning on or after 1 April 2020. (Source: eLTAX 大法人の電子申告義務化に係る特設ページ, https://www.eltax.lta.go.jp/news/01252)
- The corporate-tax filing is paired across two systems by design: national tax through e-Tax and local 法人住民税・法人事業税 through eLTAX. (Source: 国税庁 e-Tax 大法人の電子申告の義務化, https://www.e-tax.nta.go.jp/hojin/gimuka/index.htm)
- The obligation covers 別表 attachments and balance-sheet/P&L documents, not just the headline return form. (Source: 埼玉県 大法人の電子申告の義務化の概要について, https://www.pref.saitama.lg.jp/a0209/z-kurashiindex/z-eltax-gimuka.html)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
