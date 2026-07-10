# Build the German Insurance Tax Return (Versicherungsteuer-Anmeldung — ELSTER XML)

## Skill: Convert premium data into the Versicherungsteuer-Anmeldung as ELSTER XML

**Region:** Germany (Deutschland)
**Category:** Insurance — Versicherungsteuer (insurance tax)
**Does:** Takes an insurer's (or tax representative's) taxable premium figures for a period and produces the **Versicherungsteuer-Anmeldung** — the German insurance-tax return — as the **ELSTER** XML transmitted via ERiC to the Bundeszentralamt für Steuern (BZSt).
**Standard:** Versicherungsteuergesetz (VersStG) · Versicherungsteuer-Durchführungsverordnung · ELSTER/ERiC (Anmeldungssteuern)

> **Versicherungsteuer** is a tax on insurance premiums (the standard rate is **19%**, with reduced rates for specific classes, e.g. certain accident and marine/aviation/transport insurance). It is **distinct from VAT** and is administered centrally by the **BZSt**. Insurers/representatives file the **Versicherungsteuer-Anmeldung** (often together with the **Feuerschutzsteuer-Anmeldung**, the fire-protection tax) for the period and pay the self-assessed amount. The return is transmitted as authenticated **ELSTER XML** via ERiC. Rates, classes and the ELSTER schema **change over time** — confirm the current VersStG rates and the current ELSTER schema before generating.

---

## When this applies

- Insurers, or a tax representative/policyholder liable under the VersStG, with taxable German insurance premiums.
- Periodic filing (monthly/quarterly/annual per the liability size) by the statutory deadline (generally the **15th** of the following month for monthly filers).
- Often filed alongside **Feuerschutzsteuer** for premiums of fire-bearing classes.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | Steuernummer / BZSt registration, insurer name, period (month/quarter/year) |
| Standard-rate base | premiums taxable at **19%** |
| Reduced-rate bases | premiums at reduced rates (e.g. accident insurance at the reduced rate; sea/air/transport classes) |
| Exempt premiums | premiums exempt under the VersStG (for reconciliation) |
| Feuerschutzsteuer | fire-protection tax base/share where applicable |
| Adjustments | corrections/refunds for prior periods |

If the rate class for a premium block is unclear, **ask** — do not assume the 19% standard rate for premiums that may be reduced-rate or exempt.

---

## Conversion procedure

1. **Read the source** — premium ledger as CSV, JSON or pasted figures.
2. **Classify premiums** — standard rate (19%), reduced rates, exempt; split out fire-bearing classes for Feuerschutzsteuer.
3. **Compute tax** — apply each rate to its base; sum; apply prior-period corrections.
4. **Map to the ELSTER Anmeldungssteuern data fields** — the VersSt return's Kennzahlen/elements for each base and tax amount.
5. **Emit the ELSTER XML** — `Elster` envelope (TransferHeader, DatenTeil → Nutzdatenblock → Nutzdaten → Anmeldungssteuern).
6. **Validate** — arithmetic and ERiC schema validation before authenticated transmission.

---

## Source → Versicherungsteuer field map (representative)

| From the source | → VersSt return element |
|---|---|
| Premiums taxed at 19% | standard-rate base (Bemessungsgrundlage 19%) |
| Standard-rate base × 19% | standard-rate tax |
| Reduced-rate premiums | reduced-rate base(s) |
| Reduced-rate base × reduced rate | reduced-rate tax |
| Fire-class premium share | Feuerschutzsteuer base |
| Prior-period correction | Berichtigung |
| (computed) | self-assessed tax payable |

---

## Structure (ELSTER XML)

```
Elster
├── TransferHeader        (Verfahren=ElsterAnmeldung, Datenart, transfer metadata)
└── DatenTeil
    └── Nutzdatenblock
        ├── NutzdatenHeader   (NutzdatenTicket, Empfänger=BZSt)
        └── Nutzdaten
            └── Anmeldungssteuern art="VerSt"
                ├── Steuerfall/Steuernummer + Zeitraum
                └── bases & tax amounts (standard 19%, reduced, Feuerschutzsteuer)
```

---

## Code tables (illustrative — confirm against the current VersStG / ELSTER schema)

### Rates

| Rate | Applies to |
|---|---|
| **19%** | Standard insurance-tax rate (most classes) |
| Reduced | Specific classes (e.g. certain accident insurance; sea/air/transport at statutory reduced rates) |
| Exempt | Classes exempt under the VersStG (e.g. certain life/health/social) |

---

## Calculation rules

- **Standard-rate tax** = base(19%) × 19%.
- **Reduced-rate tax** = each reduced base × its statutory rate.
- **Total Versicherungsteuer** = Σ rate-wise tax ± prior-period corrections.
- **Feuerschutzsteuer** computed separately on the fire-bearing share where applicable.
- Exempt premiums are not taxed; carry for reconciliation only. Recompute every figure; flag mismatches with the source.

---

## Worked example (monthly, end-to-end)

### Input — premium summary

```
Steuernummer 9198011310010, Beispiel Versicherung AG, Zeitraum 2026-05
  Sachversicherung (19%)              = 5,000,000.00
  Seeschiffs-/Transportversicherung   =   400,000.00  (reduced rate 3%)
  Lebensversicherung (steuerfrei)     = 1,200,000.00  (exempt — not taxed)
```

### Output — Versicherungsteuer-Anmeldung (ELSTER XML)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Elster xmlns="http://www.elster.de/elsterxml/schema/v11">
  <TransferHeader version="11">
    <Verfahren>ElsterAnmeldung</Verfahren>
    <DatenArt>VerSt</DatenArt>
    <Vorgang>send-Auth</Vorgang>
    <Testmerker>700000004</Testmerker>
    <HerstellerID>74931</HerstellerID>
    <DatenLieferant>Beispiel Versicherung AG</DatenLieferant>
    <VersionClient>1.0</VersionClient>
  </TransferHeader>
  <DatenTeil>
    <Nutzdatenblock>
      <NutzdatenHeader version="11">
        <NutzdatenTicket>1</NutzdatenTicket>
        <Empfaenger id="F">9198</Empfaenger>
      </NutzdatenHeader>
      <Nutzdaten>
        <Anmeldungssteuern art="VerSt" version="202601">
          <DatenLieferant>
            <Name>Beispiel Versicherung AG</Name>
          </DatenLieferant>
          <Erstellungsdatum>20260610</Erstellungsdatum>
          <Steuerfall>
            <Versicherungsteuer>
              <Steuernummer>9198011310010</Steuernummer>
              <Anmeldungszeitraum>202605</Anmeldungszeitraum>
              <Position rate="19">
                <Bemessungsgrundlage>5000000.00</Bemessungsgrundlage>
                <Steuer>950000.00</Steuer>
              </Position>
              <Position rate="3">
                <Bemessungsgrundlage>400000.00</Bemessungsgrundlage>
                <Steuer>12000.00</Steuer>
              </Position>
              <SteuerfreieEntgelte>1200000.00</SteuerfreieEntgelte>
              <Gesamtsteuer>962000.00</Gesamtsteuer>
            </Versicherungsteuer>
          </Steuerfall>
        </Anmeldungssteuern>
      </Nutzdaten>
    </Nutzdatenblock>
  </DatenTeil>
</Elster>
```

Normalisation shown: period as `202605` (YYYYMM); standard-rate tax 5,000,000 × 19% = 950,000; reduced-rate tax 400,000 × 3% = 12,000; total 962,000; the 1,200,000 exempt life premiums recorded as `SteuerfreieEntgelte` and not taxed.

---

## Validation checklist

- [ ] **Current VersStG rates** and class scope confirmed (19% standard; reduced rates; exemptions)
- [ ] Steuernummer/BZSt registration and **Anmeldungszeitraum** (YYYYMM) correct
- [ ] Premiums classified to the right rate; exempt premiums excluded from tax
- [ ] Tax per position = base × rate; **Gesamtsteuer** = Σ positions ± corrections
- [ ] **Feuerschutzsteuer** handled separately where fire-bearing classes are present
- [ ] `Elster` envelope complete (TransferHeader + Nutzdaten); **ERiC validation passes**; authenticated transmission to the BZSt; deadline met

---

*Last updated: 2026-06-20 — Versicherungsteuer rates/classes and the ELSTER Anmeldungssteuern schema (element names, version strings) change over time; confirm the current VersStG rates, the Feuerschutzsteuer interaction, and the current ELSTER/ERiC schema against BZSt (bzst.de) / elster.de guidance before use.*
