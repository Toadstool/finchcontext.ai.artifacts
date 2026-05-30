# Build a Czech VAT return XML (Přiznání k DPH / DPHDP3) for EPO

## Skill: Generate the DPHDP3 VAT return XML for electronic submission via the Daňový portál (EPO)

**Region:** Czech Republic (Česká republika)
**Category:** Tax — Value Added Tax (DPH)
**Does:** Builds the DPHDP3 XML file (Přiznání k dani z přidané hodnoty) that a VAT payer files for each taxable period through the Finanční správa Daňový portál electronic submission service (EPO).
**API/Authority/Standard:** Finanční správa ČR — Daňový portál / Elektronická podání pro finanční správu (EPO); XML structure code `DPHDP3`; legal basis Act No. 235/2004 Sb. (zákon o DPH) and Act No. 280/2009 Sb. (daňový řád).

> Caveat: This skill prepares the XML payload only. The actual filing is mandatory in electronic form (§ 101a ZDPH) and must be authenticated (data box, recognised electronic signature, or EPO identity with confirmed e-tiskopis). Always validate against the current XSD published in the EPO before submission — the structure and form fields (řádky) change between years. This is not tax advice.

## Input data required

| Field | Description | Example |
|-------|-------------|---------|
| DIC | Tax identification number of the payer (DIČ) | CZ12345678 |
| typ_platce | Subject type (P = právnická osoba, F = fyzická osoba) | P |
| obdobi | Taxable period — month or quarter | mesic=3, rok=2026 |
| druh_priznani | Return type (B = řádné, O = opravné, D = dodatečné) | B |
| outputs_base_basic | Taxable supplies, basic rate base (21 %) | 1 000 000 |
| outputs_vat_basic | Output VAT at basic rate | 210 000 |
| outputs_base_reduced | Taxable supplies, reduced rate base (12 %) | 200 000 |
| outputs_vat_reduced | Output VAT at reduced rate | 24 000 |
| acquisitions_eu | Intra-EU acquisitions of goods/services (reverse charge) | 50 000 |
| inputs_deduction | Input VAT (nárok na odpočet daně) | 95 000 |
| reverse_charge_domestic | Domestic reverse charge supplies (§ 92a) | 0 |
| contact_email | Contact e-mail for the submission | finance@firma.cz |

## Field mapping (input → DPHDP3 element/attribute)

| Input | XML location | Notes |
|-------|--------------|-------|
| DIC | `<DPHDP3><VetaD ... dic="...">` | numeric part only on `dic`; `c_ufo`/`c_pracufo` identify the tax office |
| typ_platce | `VetaD/@typ_platce` | P or F |
| obdobi | `VetaD/@mesic` or `VetaD/@ctvrt` + `@rok` | quarterly filers use `ctvrt` |
| druh_priznani | `VetaD/@d_priznani` | B / O / D + `@duvod_dapdph` for dodatečné |
| outputs_base_basic | `Veta1/@obrat21` (base) | line 1 — dodání zboží/služeb, základní sazba |
| outputs_vat_basic | `Veta1/@dan21` | line 1 — daň na výstupu |
| outputs_base_reduced | `Veta1/@obrat12` | line 2 — snížená sazba (12 %) |
| outputs_vat_reduced | `Veta1/@dan12` | line 2 — daň |
| acquisitions_eu | `Veta2` (řádky 3–4) | pořízení zboží/služby z EU |
| inputs_deduction | `Veta4` (řádky 40–47) | odpočet daně |
| reverse_charge_domestic | `Veta5` (řádky 25, 10–11) | režim přenesení daňové povinnosti |
| contact_email | `VetaD/@email` | optional but recommended |

## Calculation / format rules

- All amounts are whole CZK (Kč) integers; no decimals, no thousands separators in the XML attributes.
- Output VAT is computed from the tax base using the metoda zdola (from net): basic rate 21 %, reduced rate 12 % (single reduced rate since 1 Jan 2024).
- Line 62 = total output tax (daň na výstupu) minus line 63 (full odpočet) = line 64 vlastní daň / 65 nadměrný odpočet.
- Encoding must be `UTF-8`; root element `<Pisemnost>` wraps `<DPHDP3 verzePis="...">`.
- Tax base and tax for intra-EU acquisitions appear both as output (self-assessed) and, if deductible, as input.
- Negative values are permitted only where the form allows corrections; otherwise omit zero lines or send `0`.

## Worked example

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Pisemnost nazevSW="FinchContext" verzeSW="1.0">
  <DPHDP3 verzePis="03.01">
    <VetaD k_uladis="DPH" dokument="DP3" c_ufo="451" c_pracufo="2701"
           rok="2026" mesic="3" d_priznani="B" typ_platce="P"
           dic="12345678" email="finance@firma.cz"/>
    <VetaP c_ufo="451" typ_ds="P" nazev_prijemce="Firma s.r.o."/>
    <Veta1 obrat21="1000000" dan21="210000" obrat12="200000" dan12="24000"/>
    <Veta4 odp_tuz21_nar="95000" odp_sum_nar="95000"/>
    <Veta6 dan_zocelk="234000" odp_zocelk="95000" dano_no="139000"/>
  </DPHDP3>
</Pisemnost>
```

(Attribute names above are illustrative — confirm exact names against the current EPO XSD; the example shows daň na výstupu 234 000 Kč, odpočet 95 000 Kč, vlastní daň 139 000 Kč.)

## Validation checklist

- [ ] DIČ matches a registered VAT payer and the correct finanční úřad codes (`c_ufo`, `c_pracufo`) are used.
- [ ] Period (`mesic` for monthly, `ctvrt` for quarterly) matches the registered taxable period.
- [ ] Return type set correctly (řádné B / opravné O / dodatečné D, with reason for D).
- [ ] All amounts are integer CZK, basic rate 21 %, reduced rate 12 %.
- [ ] Output tax, deduction, and the resulting vlastní daň / nadměrný odpočet reconcile.
- [ ] XML validates against the published DPHDP3 XSD in the EPO before submission.
- [ ] Authentication method (datová schránka / uznávaný podpis / EPO) is available.

## Evidence of demand

- VAT returns and most VAT filings must be submitted electronically; § 101a of the VAT Act requires the přiznání k DPH to be filed electronically in the prescribed XML format. (Source: Finanční správa ČR — Daň z přidané hodnoty / Elektronická podání, https://www.financnisprava.cz/cs/dane/dane/dan-z-pridane-hodnoty)
- The standard deadline is the 25th day after the end of the taxable period (monthly or quarterly), with no extension under § 101 ZDPH. (Source: Finanční správa ČR — Daňový kalendář, https://www.financnisprava.cz/cs/dane/danovy-kalendar)
- A single reduced VAT rate of 12 % (alongside the 21 % basic rate) applies from 1 January 2024 following the consolidation package. (Source: Finanční správa ČR — Sazby DPH, https://www.financnisprava.cz/cs/dane/dane/dan-z-pridane-hodnoty)
- The DPHDP3 XML structure and XSD are published and versioned in the EPO; filers must use the current version for the relevant period. (Source: Daňový portál — Elektronická podání pro finanční správu (EPO), https://adisspr.mfcr.cz/pmd/epo)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
