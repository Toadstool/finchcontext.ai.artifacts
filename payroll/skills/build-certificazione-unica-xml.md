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
