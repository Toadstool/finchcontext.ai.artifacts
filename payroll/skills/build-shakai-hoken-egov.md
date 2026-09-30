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
