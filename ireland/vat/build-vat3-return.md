# Build the Irish VAT3 Return (ROS)

## Skill: Convert a VAT ledger into the Irish VAT3 dataset for Revenue Online Service (ROS)

**Region:** Ireland (Éire)
**Category:** VAT — VAT3 return via Revenue Online Service (ROS)
**Does:** Takes a period VAT ledger (sales and purchases by rate and scheme) and produces the **VAT3** figure set — boxes **T1–T4**, **E1/E2**, **ES1/ES2** and **PA1** — ready to enter in ROS or upload as a ROS file.
**Standard:** Revenue (Irish Tax & Customs) VAT3; filed bi-monthly (or per assigned period) via ROS. Standard rate **23%**, reduced **13.5%**, second reduced **9%**, livestock **4.8%**, zero **0%**.

> Ireland is in the EU VAT system: intra-EU acquisitions and services reverse charge self-assess output VAT (T1) **and** deductible input VAT (T2). **Postponed accounting (PA1)** lets importers self-account for import VAT instead of paying at the border. The annual **Return of Trading Details (RTD)** separately breaks down turnover by rate — keep the VAT3 consistent with it. E1/ES1 (intra-EU supplies) must tie to the **VIES** statement. Amounts are in **EUR**.

---

## When this applies

- A VAT-registered Irish trader files the periodic **VAT3** — bi-monthly by default (Jan/Feb, Mar/Apr, …), or four-monthly/bi-annually for smaller traders, plus the annual RTD.
- Due by the **19th** (ROS extended to the 23rd) of the month after the period end.
- Intra-EU supplies require a **VIES** return; intra-EU acquisitions and reverse-charge services self-assess.
- Excluded: businesses below the registration thresholds that have not elected to register; exempt activities for those supplies.

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, counterparty, country, net, rate, VAT, scheme tag) or a trial-balance extract. OCR scanned ledgers first.
2. **Classify each line** by direction (output/input), rate (23/13.5/9/4.8/0), and scheme (domestic, intra-EU goods/services, import with postponed accounting, reverse charge, export).
3. **Compute T1 (VAT on sales)** = output VAT on domestic sales + self-assessed VAT on intra-EU acquisitions, reverse-charge services and postponed-accounting imports.
4. **Compute T2 (VAT on purchases)** = deductible input VAT, including the self-assessed amounts where deductible.
5. **Net the return.** T3 = T1 − T2 (if positive, payable); T4 = T2 − T1 (if positive, repayable).
6. **Fill the statistical boxes** — E1 (goods supplied to EU), E2 (goods acquired from EU), ES1 (services supplied), ES2 (services received), PA1 (postponed-accounting import value).
7. **Validate.** Run the checklist; confirm E1/ES1 tie to VIES and turnover ties to the RTD.

---

## Source → VAT3 box map

| From the source | → Box | Meaning |
|---|---|---|
| Output VAT on domestic sales (all rates) | T1 | VAT on sales |
| Self-assessed VAT (EU acquisitions, RC services, imports PA) | T1 | added to T1 |
| Deductible input VAT on purchases | T2 | VAT on purchases |
| Self-assessed VAT, deductible portion | T2 | added to T2 |
| Net payable (T1 − T2 > 0) | T3 | VAT payable |
| Net repayable (T2 − T1 > 0) | T4 | VAT repayable |
| Goods supplied to other EU states (net) | E1 | → VIES |
| Goods acquired from other EU states (net) | E2 | |
| Services supplied to other EU states (net) | ES1 | → VIES |
| Services received from other EU states (net) | ES2 | |
| Import value under postponed accounting | PA1 | Customs value of PA imports |

---

## Code tables

### Rates

| Rate | % | Applies to |
|---|---|---|
| Standard | 23 | Most goods and services |
| Reduced | 13.5 | Fuel, building services, certain repairs |
| Second reduced | 9 | Newspapers, certain hospitality (verify current scope) |
| Livestock | 4.8 | Livestock, greyhounds |
| Zero | 0 | Most food, children's clothes, exports, oral medicine |

### Period (default bi-monthly)

| Period | Months | Due (ROS) |
|---|---|---|
| Jan–Feb | 01–02 | 23 Mar |
| Mar–Apr | 03–04 | 23 May |
| … | … | 23rd of the next month |

---

## Calculation rules

- **Output VAT per rate** = net × rate, in EUR to the cent. 23% × €100,000 = €23,000.
- **T1** = domestic output VAT + self-assessed VAT (intra-EU acquisitions + reverse-charge services + postponed-accounting import VAT).
- **T2** = deductible input VAT, including the self-assessed amounts that are deductible (net effect nil when fully deductible).
- **T3** = T1 − T2 (payable); **T4** = T2 − T1 (repayable). Only one of T3/T4 is non-zero.
- **PA1** carries the **customs value** of postponed-accounting imports; the import VAT itself appears in T1 and (if deductible) T2.
- **E1/ES1 must equal** the period's VIES totals; **annual turnover by rate must reconcile to the RTD**.
- Never copy a printed total — recompute every box from the ledger.

---

## Worked example (end-to-end)

**Sample Trading Ltd**, VAT number **IE1234567T**, period Mar–Apr 2026:

| Item | Net EUR | VAT EUR |
|---|---|---|
| Domestic sales 23% | 100,000 | 23,000 |
| Domestic sales 13.5% | 20,000 | 2,700 |
| Intra-EU services received (RC) | 10,000 | 2,300 (T1 and T2) |
| Deductible input VAT on purchases | — | 8,000 |
| Goods supplied to EU (E1) | 30,000 | 0 |

T1 = 23,000 + 2,700 + 2,300 = **28,000**; T2 = 8,000 + 2,300 = **10,300**; T3 = 28,000 − 10,300 = **€17,700 payable**.

```json
{
  "vatNumber": "IE1234567T",
  "period": "2026-MAR-APR",
  "currency": "EUR",
  "boxes": {
    "T1": 28000.00,
    "T2": 10300.00,
    "T3": 17700.00,
    "T4": 0.00,
    "E1": 30000.00,
    "ES2": 10000.00
  }
}
```

Normalisations shown: output VAT recomputed (23% × 100,000 = 23,000; 13.5% × 20,000 = 2,700); reverse-charge services self-assessed in both T1 and T2; T3 = T1 − T2 = 17,700; E1 ties to VIES.

---

## Validation checklist

- [ ] All ledger lines classified to exactly one treatment; nothing invented (no guessed VAT number or amounts)
- [ ] Output VAT recomputed per rate (23 / 13.5 / 9 / 4.8 / 0)
- [ ] Self-assessed VAT (EU acquisitions, RC services, PA imports) added to T1 and to T2 where deductible
- [ ] T3 = T1 − T2 or T4 = T2 − T1; only one is non-zero; sign correct
- [ ] PA1 carries the import customs value; postponed-accounting VAT flows through T1/T2
- [ ] E1/ES1 tie to the VIES statement; turnover reconciles to the annual RTD
- [ ] Amounts in EUR to the cent
- [ ] Filed by the ROS deadline (23rd) for the period; figures validated before submission

---

*Last updated: 2026-06-24 — verify the current Revenue VAT rates, VAT3 boxes, postponed-accounting and RTD/VIES rules against the active Revenue (ROS) specification before use.*
