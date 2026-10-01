# Build the Modello 770 Withholding Agents' Annual Return

## Skill: Convert the year's withholding and payment data into the Modello 770 quadri for Entratel filing

**Region:** Italy (Italia)
**Category:** Tax — Modello 770 (dichiarazione dei sostituti d'imposta), Agenzia delle Entrate, Entratel
**Does:** Takes the sostituto d'imposta's yearly withholding ledger — monthly ritenute, F24 payments, compensations and refunds — and produces the **Modello 770** dataset: frontespizio plus the quadri (above all **ST**, **SV**, **SX**) that reconcile every euro withheld to a payment, ready to render into the telematic flusso.
**Schema version:** Modello 770 (annual model; specifiche tecniche republished every year)

> The 770 is the **reconciliation return**: it does not re-certify income (the CU does that) — it proves that the ritenute certified were **paid**, month by month, with the right codici tributo, periods, and any compensations. The quadri layout and record positions are reissued annually; build the dataset here, then render and check it with the current specifiche tecniche and the Entratel control procedure. Deadline: **31 October** of the year after the income year (confirm the current calendar).

---

## When this applies

- Every sostituto d'imposta that withheld tax during the year: employers (IRPEF on wages, addizionali), clients of professionals (ritenute d'acconto), payers of dividends/interest (capital-income quadri), condominiums.
- Prerequisite inputs: the year's **CU flusso** totals (see `payroll/skills/build-certificazione-unica-xml.md`) and the **F24** payment history (see `build-f24-delega-pagamento.md`).

---

## Conversion procedure

1. **Read the source.** Accept a withholding ledger export (CSV/JSON: month, codice tributo, amount withheld, amount paid, payment date, ravvedimento flags), F24 archives, and the CU totals.
2. **Extract the frontespizio:** sostituto identification (codice fiscale, denominazione), tipo di dichiarazione, and which quadri are present.
3. **Build quadro ST (erario):** one row per (period × codice tributo): month/year the withholding matured, codice tributo, amount due, amount paid, payment date, and note codes for ravvedimento or suspensions.
4. **Build quadro SV (addizionali):** same row shape for addizionale regionale/comunale, keyed additionally by region/comune codes.
5. **Build quadro SX (crediti e compensazioni):** opening credits, credits formed in the year (e.g. conguaglio refunds, bonus recoveries), amounts offset in F24, closing credit.
6. **Normalize:** amounts 2-decimal euro; periods `MM/YYYY`; codici tributo from the F24 table; region/comune codes from the official lists.
7. **Reconcile — the core step:** for every ST/SV row, *amount due* (from payroll/CU) vs *amount paid* (from F24) must match; differences must be explained by ravvedimento (interest/sanction codes), suspension notes, or SX compensations. Recompute; **flag any unexplained gap instead of forcing the row to balance**.
8. **Assemble and render** per *Document structure* with the current specifiche tecniche; run the Entratel control procedure; file by the deadline.

---

## Source → 770 field map

| From the source | → 770 field |
|---|---|
| Sostituto CF / denominazione | Frontespizio |
| Month withholding matured | `ST` col. 1 (periodo di riferimento) |
| Amount withheld (due) | `ST` col. 2 (ritenute operate) |
| Ravvedimento interest | `ST` interest column + nota |
| Codice tributo | `ST` col. 11 |
| Amount paid | `ST` col. 7 (importo versato) |
| Payment date | `ST` col. 8 |
| Region / comune code | `SV` dedicated columns |
| Credit brought forward | `SX1` |
| Credits formed in the year | `SX4` sections |
| Credits used in F24 compensation | `SX4` col. compensazioni |
| Closing credit | `SX32`-area (riepilogo) |

*Column numbers are indicative of the stable shape — pin them to the current year's model.*

---

## Worked example (end-to-end)

### Input — withholding ledger (CSV)

```csv
period,tributo,withheld_eur,paid_eur,paid_date,note
01/2025,1001,6520.00,6520.00,2025-02-17,
02/2025,1001,6480.00,6480.00,2025-03-17,
03/2025,1001,6510.00,6510.00,2025-04-16,
03/2025,1040,2400.00,2400.00,2025-04-16,
12/2025,1001,7850.00,7850.00,2026-01-16,
12/2025,3802,561.32,561.32,2026-01-16,
```

Plus: €300.00 conguaglio refund credit formed in December, offset in the January F24.

### After extraction + normalization (intermediate)

```json
{
  "modelYear": 2026,
  "incomeYear": 2025,
  "sostituto": {"cf": "01234567897", "name": "Esempio S.r.l."},
  "quadroST": [
    {"period": "01/2025", "tributo": "1001", "due": 6520.00, "paid": 6520.00, "paidDate": "2025-02-17"},
    {"period": "02/2025", "tributo": "1001", "due": 6480.00, "paid": 6480.00, "paidDate": "2025-03-17"},
    {"period": "03/2025", "tributo": "1001", "due": 6510.00, "paid": 6510.00, "paidDate": "2025-04-16"},
    {"period": "03/2025", "tributo": "1040", "due": 2400.00, "paid": 2400.00, "paidDate": "2025-04-16"},
    {"period": "12/2025", "tributo": "1001", "due": 7850.00, "paid": 7850.00, "paidDate": "2026-01-16"}
  ],
  "quadroSV": [
    {"period": "12/2025", "tributo": "3802", "region": "09", "due": 561.32, "paid": 561.32, "paidDate": "2026-01-16"}
  ],
  "quadroSX": {
    "openingCredit": 0.00,
    "creditsFormed": 300.00,
    "usedInF24": 300.00,
    "closingCredit": 0.00
  },
  "reconciliation": {"unexplainedGaps": []}
}
```

### Output — 770 quadri (schematic; render per the current specifiche tecniche)

```
FRONTESPIZIO : CF 01234567897 ESEMPIO S.R.L. — quadri: ST, SV, SX

QUADRO ST — Sezione I (erario)
  riga 1: periodo 01/2025 · operate 6.520,00 · tributo 1001 · versato 6.520,00 · 17/02/2025
  riga 2: periodo 02/2025 · operate 6.480,00 · tributo 1001 · versato 6.480,00 · 17/03/2025
  riga 3: periodo 03/2025 · operate 6.510,00 · tributo 1001 · versato 6.510,00 · 16/04/2025
  riga 4: periodo 03/2025 · operate 2.400,00 · tributo 1040 · versato 2.400,00 · 16/04/2025
  riga 5: periodo 12/2025 · operate 7.850,00 · tributo 1001 · versato 7.850,00 · 16/01/2026

QUADRO SV — addizionali
  riga 1: periodo 12/2025 · regione 09 · operate 561,32 · tributo 3802 · versato 561,32 · 16/01/2026

QUADRO SX — crediti e compensazioni
  SX1 credito precedente 0,00 · SX4 credito formato 300,00 · compensato in F24 300,00 · residuo 0,00
```

Reconciliation shown: every ST/SV row balances due = paid; the December conguaglio refund appears **only** in SX (formed 300,00, used 300,00) — it never silently reduces an ST row. Cross-filing tie-outs: ST tributo 1001 total (27.360,00 across the year's rows) = CU punto 21 totals; tributo 1040 = CU autonomi punto 9 totals.

---

## Document structure

```
Modello 770
├── Frontespizio        (sostituto, tipo dichiarazione, quadri compilati)
├── Quadro ST           (erario — one row per period × codice tributo)
│   ├── Sezione I  IRPEF/erario
│   └── Sezione II addizionale regionale (or in SV per the model year)
├── Quadro SV           (addizionali comunali/regionali with location codes)
├── Quadro SX           (credits, compensations, riepilogo)
├── Quadri SF/SC/SL/…   (capital income, dividends — when applicable)
└── Coda / firma
```

---

## Code tables

### Codici tributo the ST/SV rows carry

| Codice | Meaning |
|---|---|
| `1001` | Ritenute IRPEF su retribuzioni |
| `1040` | Ritenute su lavoro autonomo |
| `1712`/`1713` | Imposta sostitutiva sulla rivalutazione del TFR (acconto / saldo) |
| `3802` | Addizionale regionale |
| `3847` | Addizionale comunale (acconto) |
| `3848` | Addizionale comunale (saldo) |
| `1655` | Recupero trattamento integrativo |

### ST note codes: ravvedimento, suspension events, and merger/succession markers — take from the current istruzioni.

---

## Calculation rules

- **Row balance:** paid = due, or the difference is fully explained (ravvedimento adds interest under its own code; SX compensation reduces the cash paid but is disclosed in SX).
- **Yearly tie-outs (recompute all three):**
  - Σ ST(1001) = Σ CU dipendenti punto 21;
  - Σ ST(1040) = Σ CU autonomi punto 9;
  - Σ SV(3802/3847/3848) = Σ CU punti 22/26/27.
- **SX continuity:** opening credit + credits formed − used in F24 − refunds = closing credit; closing credit carries to next year's SX1.
- Dates: payment dates must fall on/before the 16th of the following month (or the next working day) unless a note explains otherwise.

---

## Validation checklist

- [ ] One ST/SV row per period × codice tributo; no merged periods
- [ ] Every row balances or carries the explaining note/interest; **no unexplained gaps**
- [ ] The three CU tie-outs recomputed and matching (1001↔punto 21, 1040↔punto 9, addizionali↔punti 22/26/27)
- [ ] SX continuity equation holds; F24 compensations agree with the F24 archive
- [ ] Region/comune codes valid; codici tributo from the current table
- [ ] Rendered with the current specifiche tecniche and passed the Entratel control procedure
- [ ] Filed by 31 October (confirm the current deadline)

---

*Last updated: 2026-09-27 — verify quadri/column layout, note codes, and the deadline against the current year's Modello 770 istruzioni and specifiche tecniche.*
