# Agent: Italy Annual Statutory Close Agent

Complex, multi-step Annual Statutory Close process for Italy: the Italian year-end close — the Certificazione Unica certifications, the Modello 770 reconciliation of every ritenuta to its F24 payment, and the bilancio XBRL filed at the Registro delle Imprese, all tied to one set of payroll and ledger figures. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Italy  
**Process:** Annual Statutory Close  
**Skill steps:** 4  
**Agent ID:** `0719eb94-d353-5ddf-aae2-8bf15288a1aa`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Italy Annual Statutory Close cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Certificazione Unica (CU) Submission; Build the Modello 770 Withholding Return; Build F24 Delega di Pagamento (Telematico); Build Bilancio d'Esercizio XBRL (Registro delle Imprese).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Certificazione Unica (CU) Submission

**Type:** Skill  
**Region:** italy  
**Skill ID:** `f96cb675-de2c-44a2-b09f-a1e51d4cfc36`

Convert payroll year-end and freelance-payment data into the Certificazione Unica dataset for Entratel — dipendente and autonomo punti, recomputed ritenute, and the F24/770 tie-outs

**Full skill instructions — Build the Certificazione Unica (CU) Submission:**

# Build the Certificazione Unica (CU) Telematic Submission

## Skill: Convert payroll year-end data into the Certificazione Unica dataset for Entratel filing

**Region:** Italy (Italia)
**Category:** Payroll — Certificazione Unica (CU), Agenzia delle Entrate, Entratel/Fisconline telematic flusso
**Does:** Takes year-end payroll and freelance-payment data and produces the **Certificazione Unica** dataset — the sostituto d'imposta frontespizio plus one certification per percipiente (employee or self-employed), with income, withholding, and addizionali boxes filled per the annual specifiche tecniche — ready to render into the positional telematic flusso and file via Entratel.
**Schema version:** CU (annual model — the model year is the year **after** the income year); specifiche tecniche republished every year

> The CU's telematic layout (record types and byte positions) is **reissued every year** with the annual model — the box (*punto*) numbering below reflects the stable core, but the file must be generated and validated with the current year's specifiche tecniche and checked with the Entratel control procedure (Desktop Telematico) before sending. One flusso carries the sostituto's data once and any number of certifications. Deadline: transmission to AdE by **16 March** (self-employed-only certifications may have a later window) and delivery of the paper/PDF copy to each percipiente by the same date — confirm the current year's calendar.

---

## When this applies

- Every Italian **sostituto d'imposta** (employer or client who withheld tax) certifying: employee income (*lavoro dipendente e assimilati*), self-employed/professional fees (*lavoro autonomo*), commissions (*provvigioni*), and *redditi diversi* subject to withholding.
- The CU data feeds the percipiente's pre-filled return and must **reconcile to the year's F24 payments** and to the Modello 770 quadri (see `income-corporate-tax/skills/build-modello-770.md`).

---

## Conversion procedure

1. **Read the source.** Accept payroll year-end exports (CSV/JSON), accounting extracts of freelance payments and ritenute, or pasted per-person summaries.
2. **Extract the sostituto:** denominazione/cognome-nome, **codice fiscale** (11-digit numeric for entities, 16-char alphanumeric for individuals), contact data, and the firmatario.
3. **Extract each percipiente:** codice fiscale, name, and per type of income the year's totals — see the field map. If a codice fiscale is missing or fails the checksum pattern, **stop and ask**.
4. **Normalize:** amounts to euro with 2 decimals (telematic layout uses cents without separators — keep 2-dp values in the dataset and let the render step strip separators); dates `DDMMYYYY` in the flusso; codes from the annual tables (tipologia contrattuale, causale for autonomi).
5. **Compute and reconcile:** per percipiente, taxable = gross − exempt items; ritenute must equal the sum of monthly withholdings actually paid via F24 for that percipiente pool. Recompute addizionale regionale/comunale from the year's rates where the source shows both basis and amount; flag mismatches.
6. **Assemble the dataset** per *Document structure*: frontespizio + one `CertificazioneLavoroDipendente` and/or `CertificazioneLavoroAutonomo` block per person.
7. **Render the telematic flusso** with the current specifiche tecniche (positional records; record types per the annual layout) and run the AdE control procedure.
8. **Validate** with the checklist before transmission.

---

## Source → CU field map

### Lavoro dipendente e assimilati (dati fiscali — headline *punti*)

| From payroll | → CU punto |
|---|---|
| Taxable employment income, permanent contracts | `1` (redditi a tempo indeterminato) |
| Taxable employment income, fixed-term | `2` (tempo determinato) |
| Days qualifying for detrazioni | `6` (numero giorni) |
| IRPEF withheld | `21` (ritenute IRPEF) |
| Addizionale regionale withheld | `22` |
| Addizionale comunale — acconto / saldo | `26` / `27` |
| Trattamento integrativo paid | dedicated punti per the annual model |
| Previdenza complementare contributions | dedicated section |
| INPS contributions (dati previdenziali) | INPS section (imponibile / contributi) |

### Lavoro autonomo, provvigioni e redditi diversi

| From accounting | → CU punto |
|---|---|
| Causale of the payment | `1` (causale, letter code) |
| Gross amount paid in the year | `4` (ammontare lordo corrisposto) |
| Non-taxable share (e.g. 4% cassa, regime forfetario) | `5`–`7` per the annual instructions |
| Taxable base | `8` (imponibile) |
| Withholding on account (20%) | `9` (ritenute a titolo d'acconto) |

*Punti numbers drift between model years — map against the current instructions.*

---

## Worked example (end-to-end)

### Input — payroll + accounts year-end export (pasted)

```
Sostituto: Esempio S.r.l., CF 01234567897, Milano
Anno d'imposta 2025 (modello CU 2026)

Dipendente: ROSSI MARIO, CF RSSMRA80A01F205X, tempo indeterminato
  Reddito imponibile: 32.400,00   Giorni detrazioni: 365
  Ritenute IRPEF: 7.850,00   Add.le regionale: 561,32
  Add.le comunale acconto: 48,60  saldo: 113,40

Autonomo: BIANCHI LAURA, CF BNCLRA75B41F205I, causale A (professionista)
  Compensi lordi 2025: 12.000,00   Imponibile: 12.000,00
  Ritenuta d'acconto 20%: 2.400,00
```

### After extraction + normalization (intermediate)

```json
{
  "modelYear": 2026,
  "incomeYear": 2025,
  "sostituto": {"cf": "01234567897", "name": "Esempio S.r.l.", "comune": "Milano"},
  "dipendenti": [{
    "cf": "RSSMRA80A01F205X", "cognome": "ROSSI", "nome": "MARIO",
    "punti": {"1": 32400.00, "6": 365, "21": 7850.00, "22": 561.32,
              "26": 48.60, "27": 113.40}
  }],
  "autonomi": [{
    "cf": "BNCLRA75B41F205I", "cognome": "BIANCHI", "nome": "LAURA",
    "punti": {"1": "A", "4": 12000.00, "8": 12000.00, "9": 2400.00}
  }],
  "totals": {"ritenuteDipendenti": 7850.00, "ritenuteAutonomi": 2400.00}
}
```

### Output — telematic flusso (schematic; render per the current specifiche tecniche)

```
Record A  (testata)         : fornitura CU, anno modello 2026, codice fornitore
Record B  (frontespizio)    : sostituto CF 01234567897, ESEMPIO S.R.L., firmatario
Record C/D (certificazione) : RSSMRA80A01F205X ROSSI MARIO
                              punto 1 = 32400,00 · punto 6 = 365
                              punto 21 = 7850,00 · punto 22 = 561,32
                              punto 26 = 48,60 · punto 27 = 113,40
Record C/D (certificazione) : BNCLRA75B41F205I BIANCHI LAURA
                              causale A · punto 4 = 12000,00
                              punto 8 = 12000,00 · punto 9 = 2400,00
Record Z  (coda)            : record counts per type
```

The schematic shows the flusso's logical content; the shipped file is fixed-position ASCII whose record identifiers, lengths, and byte offsets come from the **current year's specifiche tecniche** — generate and then verify it with the Entratel control procedure. Note the reconciliation hook: total ritenute certified (7.850,00 + 2.400,00 = 10.250,00) must equal the year's F24 payments for codici tributo 1001/1040 and reappear in 770 quadro ST.

---

## Document structure

```
Flusso CU
├── Testata               (supplier/transmission data)
├── Frontespizio          (sostituto d'imposta, firmatario, tipo di invio)
├── Certificazioni        (one per percipiente)
│   ├── Dati anagrafici percipiente (CF, cognome/nome or denominazione)
│   ├── Lavoro dipendente — dati fiscali (punti 1…), dati previdenziali INPS
│   └── Lavoro autonomo / provvigioni (causale, punti 1–9…)
└── Coda                  (record counts)
```

---

## Code tables

### Causale — lavoro autonomo (headline letters)

| Causale | Meaning |
|---|---|
| `A` | Professional services (arte o professione abituale) |
| `B` | Economic use of intellectual property by the author |
| `M` | Self-employment not exercised habitually |
| `Q`/`R` | Commissions to single-/multi-mandate agents |
| `V` | Door-to-door sales |

### Withholding tax codes the totals must tie to (F24)

| Codice tributo | Meaning |
|---|---|
| `1001` | Ritenute su retribuzioni (dipendenti) |
| `1040` | Ritenute su redditi di lavoro autonomo |
| `3802` / `3847` / `3848` | Addizionale regionale / comunale acconto / comunale saldo |

---

## Calculation rules

- **Autonomi:** punto 9 = punto 8 × 20% (ritenuta d'acconto), rounded to 2 decimals; punto 8 = punto 4 − non-taxable shares. Recompute; flag differences.
- **Dipendenti:** punto 21 must equal the sum of the year's monthly IRPEF withholdings for that employee net of conguaglio adjustments; addizionali recomputed from the regional/municipal rates on the imponibile.
- **Cross-filing invariants:** Σ certified ritenute by type = Σ F24 payments per codice tributo = 770 quadro ST rows for the year.
- Amounts in the flusso are unsigned with comma decimals per the layout; negative conguaglio outcomes use the dedicated punti, never negative signs in amount fields.

---

## Validation checklist

- [ ] Every percipiente has a plausible codice fiscale (16-char pattern for individuals, 11-digit for entities); asked, not guessed, where missing
- [ ] Punti mapped against the **current** model-year instructions (numbering drifts yearly)
- [ ] Autonomi: punto 9 recomputed as 20% of punto 8; causale from the current table
- [ ] Dipendenti: giorni detrazioni ≤ 365/366; addizionali recomputed and reconciled
- [ ] Totals tie to F24 codici tributo 1001/1040/3802/3847/3848 payments and to the 770 ST rows — discrepancies flagged, not smoothed
- [ ] Flusso rendered per the current specifiche tecniche and passed through the Entratel control procedure without errors
- [ ] Transmission by 16 March (or the current year's deadline) and copies delivered to percipienti

---

*Last updated: 2026-09-27 — verify punto numbering, record layout, causale table, and deadlines against the current year's CU model, istruzioni, and specifiche tecniche from Agenzia delle Entrate.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Modello 770 Withholding Return

**Type:** Skill  
**Region:** italy  
**Skill ID:** `96c8549f-a9a8-43df-99d2-3a25ca98ff5a`

Convert the year's withholding ledger and F24 payments into the Modello 770 quadri (ST, SV, SX) — every period × codice tributo row balanced and reconciled to the CU certifications

**Full skill instructions — Build the Modello 770 Withholding Return:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build F24 Delega di Pagamento (Telematico)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `a586ece1-c72e-4385-a889-48b463680596`

Convert tax and contribution amounts due into the F24 delega di pagamento (modello F24 telematico) with the correct codici tributo / causali contributo, transmitted via Entratel/Fisconline for unified payment of imposte and contributi and the compensazione of crediti

**Full skill instructions — Build F24 Delega di Pagamento (Telematico):**

# Build F24 Delega di Pagamento (Telematico)

## Skill: Convert tax/contribution debits into the F24 telematic payment delega

**Region:** Italy (Italia)
**Category:** Tax — versamenti unificati (unified payment)
**Does:** Takes tax and contribution amounts due and produces the **F24** delega di pagamento (modello F24 telematico) with the correct **codici tributo / causali contributo**, transmitted via **Entratel / Fisconline** (Agenzia delle Entrate) for unified payment of imposte, contributi, and the offsetting of crediti (compensazione).
**System:** Agenzia delle Entrate — F24 telematico (Entratel/Fisconline; tracciato del versamento unificato)

> The F24 is the single **payment** instrument for most Italian taxes and social-security contributions, allowing **compensazione** (offsetting debits against credits) across sections. It must be filed telematically (directly or via intermediary/home banking) and is debited from a bank account; when fully offset to zero it must still be sent via Entratel/Fisconline. The codici tributo and the section layout change periodically — confirm the current codes and tracciato before sending.

---

## When this applies

- Paying periodic VAT (LIPE settlement), withholding taxes (ritenute), IRPEF/IRES/IRAP, IMU, INPS/INAIL contributions, and many other levies, optionally offsetting available credits.
- Filed telematically by the relevant deadline (e.g. the **16th** of the month for VAT, ritenute and INPS); F24 with compensazione has stricter channels (Entratel/Fisconline mandatory).
- The same delega can carry multiple lines across the Erario, INPS, Regioni, IMU and other sections.

---

## Input data required

| Input | F24 field |
|---|---|
| Taxpayer codice fiscale / Partita IVA, anagrafica | `Contribuente` (codice fiscale, dati anagrafici, domicilio) |
| Co-obligor (if any) | `CoobligatoCodiceFiscale`, `CodiceIdentificativo` |
| Section | Sezione **Erario / INPS / Regioni / IMU ed altri tributi locali / Altri enti** |
| Codice tributo / causale contributo | `CodiceTributo` (Erario) / `CausaleContributo` (INPS) |
| Reference period | `Rateazione/RegioneProvMese`, `AnnoRiferimento`, `MeseRiferimento` |
| Debit amount | `ImportiADebito` (importi a debito versati) |
| Credit amount (compensazione) | `ImportiACredito` (importi a credito compensati) |
| Payment date, bank/IBAN | `DataVersamento`, coordinate bancarie (addebito) |

---

## File structure

The telematic F24 is a fixed-format record file (or XML per the home-banking/CBI tracciato) organised by section:

```
F24 delega
├── Intestazione / Contribuente (codice fiscale, anagrafica, domicilio fiscale)
├── Sezione Erario
│     righe: CodiceTributo | Rateazione | AnnoRiferimento | ImportiADebito | ImportiACredito
├── Sezione INPS
│     righe: CodiceSede | CausaleContributo | Matricola/CF | PeriodoDa-Periodo A | ImportiADebito | ImportiACredito
├── Sezione Regioni            (codice regione, codice tributo, anno, importi)
├── Sezione IMU ed altri tributi locali  (codice ente/comune, codice tributo, importi)
├── Sezione Altri enti previdenziali e assicurativi (INAIL, ...)
└── Saldo finale = Σ debiti − Σ crediti  (importo addebitato)
```

Common **codici tributo** (Erario): **6031/6032/6033/6034** periodic VAT (Q1–Q4/annual area); **1040** ritenute lavoro autonomo; **1001** ritenute lavoro dipendente; **2003** saldo IRES. **3800** IRAP goes in the Sezione Regioni (with the codice regione). INPS uses **causali contributo** (e.g. **DM10** for dipendenti, **CXX** gestione separata). Always verify against the current tabella.

---

## Calculation rules

- Each section's `Totale A debito` − `Totale A credito` gives the section balance; the **saldo finale** = sum across all sections and must be ≥ 0.
- Compensazione cannot make the overall F24 negative; unused credit is carried to a later F24.
- `AnnoRiferimento` (and `MeseRiferimento` where required) must match the debt's period; the codice tributo determines which fields are mandatory.
- Amounts in EUR with 2 decimals; the addebito date must be a valid bank working day on/before the deadline.

---

## Worked example (VAT Q1 settlement, partial compensazione)

```
Contribuente: CF/P.IVA 01234567897  -  ACME S.R.L.

Sezione Erario
  CodiceTributo  Rateaz.  Anno   ImportiADebito  ImportiACredito
  6031           0101     2026      13200.00
  6099           0000     2025                         3200.00   (credito IVA anno prec.)

Totale Erario A debito ... 13200.00
Totale Erario A credito ..  3200.00
Saldo finale (addebito) .. 10000.00
DataVersamento ........... 2026-05-15
```

Transmitted via Entratel/Fisconline; €10 000,00 is debited from the indicated account. The 6031 line pays the LIPE Q1 `ImportoDaVersare`.

---

## Validation checklist

- [ ] **Current** codici tributo / causali contributo and F24 tracciato used
- [ ] Contribuente codice fiscale / Partita IVA and anagrafica correct; co-obligor if applicable
- [ ] Each line in the right **sezione** (Erario / INPS / Regioni / IMU / Altri enti)
- [ ] `AnnoRiferimento` / `MeseRiferimento` / rateazione match the debt's period
- [ ] Compensazione credits valid and available; overall **saldo finale ≥ 0**
- [ ] Amounts in EUR (2 decimals); section totals and final balance reconcile
- [ ] Filed telematically (Entratel/Fisconline; mandatory when compensazione is used) by the deadline (e.g. the 16th)
- [ ] Even a zero (fully offset) F24 is transmitted; addebito date is a valid working day

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and Agenzia delle Entrate / SdI requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Bilancio d'Esercizio XBRL (Registro delle Imprese)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `381ea8a8-53a6-4ee7-a8f9-2a7c0db8de96`

Convert annual financial statements into the Bilancio d'esercizio XBRL instance (tassonomia XBRL Italia, itcc-ci — Stato Patrimoniale, Conto Economico, Nota Integrativa, Rendiconto Finanziario) for deposit at the Registro delle Imprese via InfoCamere (DIRE / Webtelemaco)

**Full skill instructions — Build Bilancio d'Esercizio XBRL (Registro delle Imprese):**

# Build Bilancio d'Esercizio XBRL (Registro delle Imprese)

## Skill: Convert annual financial statements into the Bilancio XBRL instance

**Region:** Italy (Italia)
**Category:** Financial statements — bilancio d'esercizio
**Does:** Takes the annual financial statements and produces the **Bilancio d'esercizio XBRL** instance document (tassonomia **XBRL Italia**, aligned to the Codice Civile / OIC Principi Contabili) for deposit at the **Registro delle Imprese** held by the Camera di Commercio via **InfoCamere** (DIRE / Webtelemaco).
**Standard:** Tassonomia XBRL Italia (Principi Contabili — `itcc-ci` schema; Stato Patrimoniale, Conto Economico, Nota Integrativa, Rendiconto Finanziario)

> Italian companies (S.r.l., S.p.A. and others) deposit the approved bilancio at the Registro delle Imprese **within 30 days of approval** (typically by end of the AGM season). The numerical prospetti (Stato Patrimoniale, Conto Economico, and the Rendiconto Finanziario where required) are filed as an **XBRL** instance against the current tassonomia; the Nota Integrativa is either tagged XBRL or attached as PDF/A depending on the taxonomy module. Confirm the current tassonomia version and InfoCamere requirements before filing.

---

## When this applies

- Capital companies depositing the **bilancio ordinario**, **abbreviato** (art. 2435-bis) or **micro** (art. 2435-ter) at the Registro delle Imprese.
- Filed within **30 days** of the assembly approving the bilancio; the document set includes the XBRL instance plus verbale di assemblea and other attachments.
- The applicable taxonomy module depends on the company size (ordinario / abbreviato / micro) and whether the Rendiconto Finanziario and tagged Nota Integrativa are required.

---

## Input data required

| Input | XBRL element |
|---|---|
| Company identity (denominazione, codice fiscale, REA) | context `entity/identifier` (codice fiscale), `DatiAnagrafici` facts |
| Reporting period (esercizio) and prior-year comparative | `context/period` (current and prior) |
| Stato Patrimoniale — Attivo | `itcc-ci:StatoPatrimonialeAttivo...` (Immobilizzazioni, Attivo circolante, ...) |
| Stato Patrimoniale — Passivo | `itcc-ci:StatoPatrimonialePassivo...` (Patrimonio netto, Debiti, Fondi, ...) |
| Conto Economico | `itcc-ci:ContoEconomico...` (Valore della produzione, Costi, ...) |
| Rendiconto Finanziario (if due) | `itcc-ci:RendicontoFinanziario...` |
| Nota Integrativa | tagged facts or PDF/A attachment |
| Currency, decimals, unit | `unit` (EUR), `decimals` |

---

## Document structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef  href="…itcc-ci-2018-11-04.xsd" (current tassonomia)
├── xbrli:context   (id="…")
│     ├── entity/identifier scheme="…codicefiscale" → codice fiscale
│     └── period/instant (SP) | startDate–endDate (CE)   — current + prior comparative
├── xbrli:unit  id="EUR"  → iso4217:EUR
├── (Dati anagrafici) facts: denominazione, sede, capitale sociale, …
├── Stato Patrimoniale facts   itcc-ci:* (Attivo = Passivo)
├── Conto Economico facts      itcc-ci:* (Valore − Costi → Risultato d'esercizio)
└── Nota Integrativa facts / Rendiconto Finanziario (per il modulo applicabile)
```

Monetary facts carry `contextRef`, `unitRef="EUR"` and `decimals` (e.g. `0` for whole euro). Each line item maps to a taxonomy concept (e.g. `itcc-ci:TotaleAttivo`, `itcc-ci:TotalePatrimonioNetto`, `itcc-ci:UtilePerditaEsercizio`).

---

## Calculation rules

- **Stato Patrimoniale must balance:** `Totale attivo` = `Totale passivo` (Patrimonio netto + Fondi + TFR + Debiti + Ratei e risconti).
- **Conto Economico:** `Risultato prima delle imposte` = (Valore della produzione − Costi della produzione) ± proventi/oneri finanziari ± rettifiche di valore di attività e passività finanziarie; `Utile/Perdita d'esercizio` = risultato − imposte, and must equal the corresponding Patrimonio netto line.
- Each fact requires both the **current** and **prior-year comparative** context.
- Amounts in EUR; signs and the taxonomy's calculation linkbase relationships must hold (totals = sum of children).

---

## Worked example (Stato Patrimoniale extract, abbreviato)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:itcc-ci="http://www.infocamere.it/itcc/ci/...">
  <link:schemaRef xlink:type="simple"
    xlink:href="http://www.infocamere.it/.../itcc-ci-2018-11-04.xsd"/>
  <xbrli:context id="E2025">
    <xbrli:entity><xbrli:identifier scheme="http://www.infocamere.it/codicefiscale">01234567897</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>

  <itcc-ci:TotaleImmobilizzazioni contextRef="E2025" unitRef="EUR" decimals="0">450000</itcc-ci:TotaleImmobilizzazioni>
  <itcc-ci:TotaleAttivoCircolante contextRef="E2025" unitRef="EUR" decimals="0">300000</itcc-ci:TotaleAttivoCircolante>
  <itcc-ci:TotaleAttivo contextRef="E2025" unitRef="EUR" decimals="0">750000</itcc-ci:TotaleAttivo>

  <itcc-ci:TotalePatrimonioNetto contextRef="E2025" unitRef="EUR" decimals="0">250000</itcc-ci:TotalePatrimonioNetto>
  <itcc-ci:TotaleDebiti contextRef="E2025" unitRef="EUR" decimals="0">480000</itcc-ci:TotaleDebiti>
  <itcc-ci:TotalePassivo contextRef="E2025" unitRef="EUR" decimals="0">750000</itcc-ci:TotalePassivo>

  <itcc-ci:UtilePerditaEsercizio contextRef="E2025" unitRef="EUR" decimals="0">35000</itcc-ci:UtilePerditaEsercizio>
</xbrli:xbrl>
```

`TotaleAttivo` (750 000) = `TotalePassivo` (750 000). The instance is uploaded with the verbale via DIRE/Webtelemaco to the Registro delle Imprese.

---

## Validation checklist

- [ ] **Current** tassonomia XBRL Italia (itcc-ci) module matching company size (ordinario / abbreviato / micro)
- [ ] `schemaRef` points to the in-force taxonomy version; correct `entity/identifier` (codice fiscale)
- [ ] Both **current** and **prior-year** contexts present for each fact; `unitRef="EUR"`, `decimals` set
- [ ] Stato Patrimoniale balances: **Totale attivo = Totale passivo**
- [ ] Conto Economico ties out; `UtilePerditaEsercizio` matches the Patrimonio netto line
- [ ] Calculation linkbase relationships hold (each total = sum of its children)
- [ ] Nota Integrativa tagged or attached as PDF/A per the module; Rendiconto Finanziario included if required
- [ ] Filed within **30 days** of approval via InfoCamere (DIRE/Webtelemaco) with the verbale d'assemblea
- [ ] Passes the InfoCamere XBRL validation before deposit

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and InfoCamere / Registro delle Imprese requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Annual Statutory Close filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
