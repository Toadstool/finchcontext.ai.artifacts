# Agent: Italy Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Italy: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Italy  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 4  
**Agent ID:** `993036ee-7d39-5159-8778-46d8e39acbc0`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Italy Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generate Cross-Border SdI XML (TD17 / TD18 / TD19); Generate FatturaPA Electronic Invoice XML (SdI); Build INTRASTAT Elenchi Riepilogativi (INTRA-1 / INTRA-2); Build LIPE — Comunicazione Liquidazioni Periodiche IVA XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generate Cross-Border SdI XML (TD17 / TD18 / TD19)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `48154920-bba4-4cb2-b718-d0500406ce8d`

Convert estero (cross-border) purchases/sales with non-established counterparties into a FatturaPA XML using TipoDocumento TD17/TD18/TD19 (integrazione/autofattura) transmitted through the SdI — the reverse-charge reporting obligation that replaced the esterometro, with the correct Natura and esigibilità handling

**Full skill instructions — Generate Cross-Border SdI XML (TD17 / TD18 / TD19):**

# Generate Cross-Border SdI XML (TD17 / TD18 / TD19)

## Skill: Convert estero (cross-border) transactions into the SdI integrazione/autofattura XML

**Region:** Italy (Italia)
**Category:** E-Invoicing — operazioni con l'estero (ex esterometro)
**Does:** Takes cross-border purchases/sales involving non-established counterparties and produces a **FatturaPA XML** with the special **TipoDocumento TD17/TD18/TD19** (integrazione/autofattura) transmitted through the **Sistema di Interscambio (SdI)** — the obligation that **replaced the esterometro** for reporting foreign operations.
**Standard:** FatturaPA tracciato 1.2.x — TipoDocumento per operazioni estere

> Since 1 July 2022 cross-border operations are no longer reported via the separate *esterometro*; instead each foreign transaction is sent to **SdI** as an XML with a dedicated TipoDocumento. For **purchases** (the buyer self-bills) the file is addressed to **oneself** (`CodiceDestinatario` = `0000000`, your own VAT as both cedente reference and cessionario). Deadlines: emission within 12 days for sales; integration of foreign purchases by the 15th of the month following receipt. Validate against the current SdI controlli.

---

## When this applies

| TipoDocumento | Use | Mechanism |
|---|---|---|
| **TD17** | Integrazione/autofattura for **services received** from a non-resident supplier | Reverse charge: buyer self-assesses Italian VAT |
| **TD18** | Integrazione for **intra-EU acquisition of goods** (acquisto intracomunitario di beni) | Reverse charge on EU goods |
| **TD19** | Integrazione/autofattura ex art.17 c.2 for **goods already in Italy** purchased from a non-resident (incl. ex art.41 DL 331) | Reverse charge / autofattura |

For **sales/exports** to foreign customers without an Italian SdI address, the ordinary TD01 invoice is emitted with `CodiceDestinatario` = `XXXXXXX` and the appropriate Natura (non imponibile/non soggetta) — that is the e-invoice route, separate from the TD17–19 integration route used for purchases.

---

## Input data required

| Input | SdI element |
|---|---|
| TipoDocumento (TD17/18/19) | `DatiGeneraliDocumento/TipoDocumento` |
| Foreign counterparty identity & country | `CedentePrestatore` (foreign `IdPaese` + `IdCodice`) |
| Italian self-biller (you) | `CessionarioCommittente` (your Partita IVA) |
| Original document date/number reference | `DatiGenerali` / `Data`, `Numero` |
| Taxable base, Italian VAT rate or Natura | `DatiRiepilogo` (`AliquotaIVA`, `ImponibileImporto`, `Imposta`, `Natura`) |
| Esigibilità | `EsigibilitaIVA` |

---

## Structure and key handling

- `IdTrasmittente` and `CessionarioCommittente` carry **your** Italian Partita IVA; `CedentePrestatore` carries the **foreign** supplier (`IdPaese` = e.g. `DE`, `FR`, or `OO` for non-EU with no VAT, plus `IdCodice`).
- `CodiceDestinatario` = `0000000` (the integration document is delivered back to you).
- **Reverse charge:** you compute the Italian `Imposta` even though the foreign supplier charged none — the same VAT is then both output (debito) and input (credito/detrazione) in the VAT ledgers and LIPE.
- **Natura / esigibilità:** when the operation is taxable under reverse charge you state the actual `AliquotaIVA` (e.g. 22.00) and `Imposta`; when non-taxable/exempt you set `AliquotaIVA` = 0.00 and the matching **Natura** (e.g. `N3.4` non imponibili esportazioni-assimilate, `N6.x` only for domestic reverse charge — for estero you generally compute the tax). `EsigibilitaIVA` = `I` (immediata).

```
p:FatturaElettronica versione="FPR12"
├── FatturaElettronicaHeader
│   ├── DatiTrasmissione (IdTrasmittente = your PIVA, CodiceDestinatario 0000000)
│   ├── CedentePrestatore (FOREIGN supplier, IdPaese non-IT)
│   └── CessionarioCommittente (YOUR Italian PIVA)
└── FatturaElettronicaBody
    └── DatiGenerali/DatiBeniServizi (TipoDocumento TD17/18/19, DettaglioLinee, DatiRiepilogo with Italian VAT)
```

---

## Calculation rules

- Convert the foreign-currency taxable base to EUR at the proper rate; report `ImponibileImporto` in EUR.
- `Imposta` = `ImponibileImporto` × Italian `AliquotaIVA` (e.g. 22%) — self-assessed, not charged by the foreign supplier.
- Reference the foreign document's own date/number in `DatiGeneraliDocumento`; the `Data` should fall within the integration deadline window.

---

## Worked example (TD17 — service from an EU supplier, reverse charge @ 22%)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<p:FatturaElettronica versione="FPR12"
  xmlns:p="http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2">
  <FatturaElettronicaHeader>
    <DatiTrasmissione>
      <IdTrasmittente><IdPaese>IT</IdPaese><IdCodice>01234567897</IdCodice></IdTrasmittente>
      <ProgressivoInvio>00077</ProgressivoInvio>
      <FormatoTrasmissione>FPR12</FormatoTrasmissione>
      <CodiceDestinatario>0000000</CodiceDestinatario>
    </DatiTrasmissione>
    <CedentePrestatore>
      <DatiAnagrafici>
        <IdFiscaleIVA><IdPaese>DE</IdPaese><IdCodice>DE123456788</IdCodice></IdFiscaleIVA>
        <Anagrafica><Denominazione>Lieferant GmbH</Denominazione></Anagrafica>
      </DatiAnagrafici>
      <Sede><Indirizzo>Hauptstrasse 5</Indirizzo><CAP>10115</CAP><Comune>Berlin</Comune><Nazione>DE</Nazione></Sede>
    </CedentePrestatore>
    <CessionarioCommittente>
      <DatiAnagrafici>
        <IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>01234567897</IdCodice></IdFiscaleIVA>
        <Anagrafica><Denominazione>Acme S.r.l.</Denominazione></Anagrafica>
      </DatiAnagrafici>
      <Sede><Indirizzo>Via Roma 1</Indirizzo><CAP>20121</CAP><Comune>Milano</Comune><Provincia>MI</Provincia><Nazione>IT</Nazione></Sede>
    </CessionarioCommittente>
  </FatturaElettronicaHeader>
  <FatturaElettronicaBody>
    <DatiGenerali>
      <DatiGeneraliDocumento>
        <TipoDocumento>TD17</TipoDocumento>
        <Divisa>EUR</Divisa>
        <Data>2026-05-31</Data>
        <Numero>INT-2026-0077</Numero>
        <ImportoTotaleDocumento>2440.00</ImportoTotaleDocumento>
      </DatiGeneraliDocumento>
    </DatiGenerali>
    <DatiBeniServizi>
      <DettaglioLinee>
        <NumeroLinea>1</NumeroLinea>
        <Descrizione>Servizio di consulenza IT - integrazione reverse charge</Descrizione>
        <PrezzoUnitario>2000.00</PrezzoUnitario>
        <PrezzoTotale>2000.00</PrezzoTotale>
        <AliquotaIVA>22.00</AliquotaIVA>
      </DettaglioLinee>
      <DatiRiepilogo>
        <AliquotaIVA>22.00</AliquotaIVA>
        <ImponibileImporto>2000.00</ImponibileImporto>
        <Imposta>440.00</Imposta>
        <EsigibilitaIVA>I</EsigibilitaIVA>
      </DatiRiepilogo>
    </DatiBeniServizi>
  </FatturaElettronicaBody>
</p:FatturaElettronica>
```

The 440.00 self-assessed VAT is registered as both IVA a debito and IVA a credito and flows into the periodic LIPE.

---

## Validation checklist

- [ ] Correct TipoDocumento: **TD17** services, **TD18** intra-EU goods, **TD19** goods already in Italy / art.17 c.2
- [ ] `CedentePrestatore` = the **foreign** party with non-IT `IdPaese`; `CessionarioCommittente` = **your** Partita IVA
- [ ] `CodiceDestinatario` = `0000000` for self-billed integration/autofattura
- [ ] Italian VAT self-assessed: `Imposta` = `ImponibileImporto` × Italian rate (reverse charge), not the foreign tax
- [ ] Non-taxable/exempt operations carry the correct **Natura** instead of an `Imposta`
- [ ] `EsigibilitaIVA` set (typically `I`); foreign-currency base converted to EUR
- [ ] Sent to SdI within the deadline (sales 12 days; purchase integration by the 15th of the following month)
- [ ] Passes current SdI controlli; the integrated VAT reconciled in the registri IVA and LIPE

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and Agenzia delle Entrate / SdI requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Generate FatturaPA Electronic Invoice XML (SdI)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `dcdd61e3-e7be-4e58-873e-d51acee6c929`

Convert ordinary invoice data into the FatturaPA FatturaElettronica XML (tracciato 1.2.x) transmitted through the Sistema di Interscambio (SdI) for B2B/B2C (FPR12) and B2G (FPA12) — CedentePrestatore/CessionarioCommittente, CodiceDestinatario or PEC, DettaglioLinee, DatiRiepilogo with aliquota IVA and Natura codes, TipoDocumento TD01

**Full skill instructions — Generate FatturaPA Electronic Invoice XML (SdI):**

# Generate FatturaPA Electronic Invoice XML (SdI)

## Skill: Convert invoice data into the FatturaPA `FatturaElettronica` XML

**Region:** Italy (Italia)
**Category:** E-Invoicing — fatturazione elettronica
**Does:** Takes ordinary invoice data and produces the **FatturaPA** XML (`FatturaElettronica`, tracciato/format version **1.2.x**) that is transmitted through the **Sistema di Interscambio (SdI)** of the Agenzia delle Entrate for both B2B/B2C (privati) and B2G (PA) invoicing.
**Standard:** FatturaPA tracciato 1.2 / `FatturaElettronicaPrivati` schema (`versione="FPR12"` privati, `FPA12` PA)

> All invoices for established Italian operators flow through **SdI**: the XML is signed (B2G) or sent unsigned (B2B is permitted), SdI validates it, assigns an **Identificativo SdI**, and delivers it to the recipient by **Codice Destinatario** (7 chars; `0000000` when a **PEC** is used, `XXXXXXX` for foreign recipients). The XML is the legal invoice; the file name is `IT<PIVA>_<progressivo>.xml`. Validate against the current SdI schema/controlli before sending.

---

## When this applies

- Issuing a domestic sale invoice (`TipoDocumento` **TD01**) from a Partita IVA holder to another business, consumer, or public administration.
- The recipient is reached either via a 7-character **Codice Destinatario** (SdI accreditation code) or, for those without one, via **PEC** (then `CodiceDestinatario` = `0000000` and `PECDestinatario` is populated).
- Related document types reuse the same body: TD04 nota di credito, TD24 fattura differita, etc. (cross-border integrazione/autofattura TD17/TD18/TD19 are a separate skill).

---

## Input data required

| Input | FatturaPA element |
|---|---|
| Transmitter Partita IVA / Codice Fiscale, progressivo, format | `IdTrasmittente`, `ProgressivoInvio`, `FormatoTrasmissione` |
| Recipient routing (SdI code or PEC) | `CodiceDestinatario`, `PECDestinatario` |
| Seller identity, address, regime fiscale | `CedentePrestatore` (`IdFiscaleIVA`, `CodiceFiscale`, `Anagrafica`, `Sede`, `RegimeFiscale`) |
| Buyer identity, address | `CessionarioCommittente` (`IdFiscaleIVA`/`CodiceFiscale`, `Anagrafica`, `Sede`) |
| Document type, date, number, currency | `DatiGeneraliDocumento` (`TipoDocumento`, `Data`, `Numero`, `Divisa`) |
| Line items: description, qty, unit price, VAT rate, Natura | `DettaglioLinee` |
| VAT summary per rate | `DatiRiepilogo` (`AliquotaIVA`, `ImponibileImporto`, `Imposta`, `Natura`, `EsigibilitaIVA`) |
| Payment terms / IBAN | `DatiPagamento` |

---

## Document structure

```
p:FatturaElettronica  versione="FPR12"
├── FatturaElettronicaHeader
│   ├── DatiTrasmissione        (IdTrasmittente, ProgressivoInvio, FormatoTrasmissione, CodiceDestinatario/PECDestinatario)
│   ├── CedentePrestatore       (DatiAnagrafici: IdFiscaleIVA, CodiceFiscale, Anagrafica, RegimeFiscale; Sede)
│   └── CessionarioCommittente  (DatiAnagrafici, Sede)
└── FatturaElettronicaBody
    ├── DatiGenerali
    │   └── DatiGeneraliDocumento (TipoDocumento, Divisa, Data, Numero, ImportoTotaleDocumento)
    ├── DatiBeniServizi
    │   ├── DettaglioLinee ...   (NumeroLinea, Descrizione, Quantita, PrezzoUnitario, PrezzoTotale, AliquotaIVA, Natura)
    │   └── DatiRiepilogo ...    (AliquotaIVA, ImponibileImporto, Imposta, Natura, EsigibilitaIVA)
    └── DatiPagamento            (CondizioniPagamento, DettaglioPagamento)
```

Standard ordinary VAT rate (aliquota IVA) is **22%**; reduced rates 10%, 5%, 4%. When `AliquotaIVA` is `0.00`, a **Natura** code is mandatory (e.g. `N1` escluse art.15, `N2.2` non soggette, `N3.2` non imponibili cessioni intracomunitarie, `N6.x` inversione contabile/reverse charge, `N4` esenti). `EsigibilitaIVA`: `I` immediata, `D` differita, `S` scissione dei pagamenti (split payment, PA).

---

## Calculation rules

- Line `PrezzoTotale` = `Quantita` × `PrezzoUnitario` (net of VAT, 2+ decimals as per tracciato).
- Group lines by `AliquotaIVA` (and `Natura`) → one `DatiRiepilogo` block each: `ImponibileImporto` = sum of `PrezzoTotale`, `Imposta` = `ImponibileImporto` × `AliquotaIVA` / 100.
- `ImportoTotaleDocumento` = Σ `ImponibileImporto` + Σ `Imposta` (less any `ScontoMaggiorazione`/ritenuta where applicable).
- Decimal separator is `.`; amounts to 2 decimals (prices may use more). No thousands separators.

---

## Worked example (TD01, one line @ 22%)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<p:FatturaElettronica versione="FPR12"
  xmlns:p="http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2">
  <FatturaElettronicaHeader>
    <DatiTrasmissione>
      <IdTrasmittente><IdPaese>IT</IdPaese><IdCodice>01234567897</IdCodice></IdTrasmittente>
      <ProgressivoInvio>00001</ProgressivoInvio>
      <FormatoTrasmissione>FPR12</FormatoTrasmissione>
      <CodiceDestinatario>ABCDEF1</CodiceDestinatario>
    </DatiTrasmissione>
    <CedentePrestatore>
      <DatiAnagrafici>
        <IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>01234567897</IdCodice></IdFiscaleIVA>
        <Anagrafica><Denominazione>Acme S.r.l.</Denominazione></Anagrafica>
        <RegimeFiscale>RF01</RegimeFiscale>
      </DatiAnagrafici>
      <Sede><Indirizzo>Via Roma 1</Indirizzo><CAP>20121</CAP><Comune>Milano</Comune><Provincia>MI</Provincia><Nazione>IT</Nazione></Sede>
    </CedentePrestatore>
    <CessionarioCommittente>
      <DatiAnagrafici>
        <IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>09876543217</IdCodice></IdFiscaleIVA>
        <Anagrafica><Denominazione>Cliente S.p.A.</Denominazione></Anagrafica>
      </DatiAnagrafici>
      <Sede><Indirizzo>Via Po 7</Indirizzo><CAP>10124</CAP><Comune>Torino</Comune><Provincia>TO</Provincia><Nazione>IT</Nazione></Sede>
    </CessionarioCommittente>
  </FatturaElettronicaHeader>
  <FatturaElettronicaBody>
    <DatiGenerali>
      <DatiGeneraliDocumento>
        <TipoDocumento>TD01</TipoDocumento>
        <Divisa>EUR</Divisa>
        <Data>2026-05-15</Data>
        <Numero>2026/0142</Numero>
        <ImportoTotaleDocumento>1220.00</ImportoTotaleDocumento>
      </DatiGeneraliDocumento>
    </DatiGenerali>
    <DatiBeniServizi>
      <DettaglioLinee>
        <NumeroLinea>1</NumeroLinea>
        <Descrizione>Servizio di consulenza</Descrizione>
        <Quantita>10.00</Quantita>
        <PrezzoUnitario>100.00</PrezzoUnitario>
        <PrezzoTotale>1000.00</PrezzoTotale>
        <AliquotaIVA>22.00</AliquotaIVA>
      </DettaglioLinee>
      <DatiRiepilogo>
        <AliquotaIVA>22.00</AliquotaIVA>
        <ImponibileImporto>1000.00</ImponibileImporto>
        <Imposta>220.00</Imposta>
        <EsigibilitaIVA>I</EsigibilitaIVA>
      </DatiRiepilogo>
    </DatiBeniServizi>
    <DatiPagamento>
      <CondizioniPagamento>TP02</CondizioniPagamento>
      <DettaglioPagamento>
        <ModalitaPagamento>MP05</ModalitaPagamento>
        <ImportoPagamento>1220.00</ImportoPagamento>
        <IBAN>IT60X0542811101000000123456</IBAN>
      </DettaglioPagamento>
    </DatiPagamento>
  </FatturaElettronicaBody>
</p:FatturaElettronica>
```

File name `IT01234567897_00001.xml`; transmitted to SdI (via PEC, web upload, SDICoop/SDIFTP web service) which returns a notification (RC consegna / NS scarto).

---

## Validation checklist

- [ ] `versione`/`FormatoTrasmissione` matches recipient (`FPR12` privati, `FPA12` PA) and current tracciato 1.2.x
- [ ] `CodiceDestinatario` valid 7-char SdI code, or `0000000` + `PECDestinatario`, or `XXXXXXX` for esteri
- [ ] `CedentePrestatore` has `IdFiscaleIVA` (Partita IVA) and a valid `RegimeFiscale` (e.g. RF01)
- [ ] `CessionarioCommittente` has Partita IVA or Codice Fiscale (privati without VAT)
- [ ] `TipoDocumento` correct (TD01 ordinary); `Data`/`Numero` unique per progressivo
- [ ] Each line: `PrezzoTotale` = `Quantita` × `PrezzoUnitario`; `AliquotaIVA` present
- [ ] `AliquotaIVA` = 0.00 lines carry a mandatory **Natura** (N1–N7)
- [ ] One `DatiRiepilogo` per rate/Natura; `Imposta` = `ImponibileImporto` × rate; `EsigibilitaIVA` set
- [ ] `ImportoTotaleDocumento` reconciles with imponibili + imposte
- [ ] File name `IT<PIVA>_<progressivo>.xml`; passes SdI controlli before transmission

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and Agenzia delle Entrate / SdI requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build INTRASTAT Elenchi Riepilogativi (INTRA-1 / INTRA-2)

**Type:** Skill  
**Region:** italy  
**Skill ID:** `33f4e4f5-9064-47cd-aae7-94525d934c08`

Convert intra-EU movements of goods and services into the elenchi riepilogativi INTRASTAT (modelli INTRA-1 for cessioni/services rendered, INTRA-2 for acquisti/services received) submitted telematically to the Agenzia delle Dogane e dei Monopoli for fiscal and statistical reporting

**Full skill instructions — Build INTRASTAT Elenchi Riepilogativi (INTRA-1 / INTRA-2):**

# Build INTRASTAT Elenchi Riepilogativi (INTRA-1 / INTRA-2)

## Skill: Convert intra-EU movements into the INTRASTAT elenchi riepilogativi

**Region:** Italy (Italia)
**Category:** Tax / Statistics — operazioni intracomunitarie
**Does:** Takes intra-EU movements of goods and services and produces the **elenchi riepilogativi INTRASTAT** (modelli **INTRA-1** for cessioni/services rendered, **INTRA-2** for acquisti/services received) submitted telematically to the **Agenzia delle Dogane e dei Monopoli** (ADM) for fiscal and statistical reporting.
**Standard:** Agenzia delle Dogane — modelli INTRA-1/INTRA-2 (tracciato telematico, scambio dati EDI ADM)

> INTRASTAT reports intra-EU trade. Following the 2018–2022 simplifications, the **acquisti** (INTRA-2 bis goods) returns are now largely **statistical-only** above thresholds; **services received** (INTRA-2 quater) follow their own thresholds; cessioni di beni (INTRA-1 bis) and services rendered (INTRA-1 quater) remain fiscal+statistical. Filing is **monthly or quarterly** depending on quarterly transaction volumes, due by the **25th** of the following period. Confirm current thresholds and the ADM tracciato before sending.

---

## When this applies

| Modello | Section | Reports |
|---|---|---|
| **INTRA-1 bis** | beni | intra-EU **supplies of goods** (cessioni) |
| **INTRA-1 ter** | beni | corrections to prior cessioni |
| **INTRA-1 quater** | servizi | **services rendered** to EU customers |
| **INTRA-1 quinquies** | servizi | corrections to prior services rendered |
| **INTRA-2 bis** | beni | intra-EU **acquisitions of goods** (acquisti) — statistical |
| **INTRA-2 ter** | beni | corrections to prior acquisti |
| **INTRA-2 quater** | servizi | **services received** from EU suppliers |
| **INTRA-2 quinquies** | servizi | corrections to prior services received |

Periodicity is monthly if quarterly intra-EU operations exceed the threshold (€50,000 for goods in a quarter), otherwise quarterly. Thresholds determine whether statistical data must be completed.

---

## Input data required

| Input | INTRASTAT field |
|---|---|
| Filer Partita IVA, period, periodicity | testata: `Partita IVA`, `Anno`, `Mese/Trimestre` |
| Counterparty EU VAT number | `Codice IVA controparte` (state prefix + number) |
| Taxable amount (EUR) | `Ammontare operazioni` |
| Nature of transaction | `Natura transazione` (codice A/B) |
| Goods nomenclature | `Codice NC8` (Nomenclatura Combinata) |
| Net mass / supplementary units | `Massa netta`, `Unità supplementari` |
| Statistical value, delivery terms, transport | `Valore statistico`, `Condizioni consegna` (Incoterms), `Modalità trasporto` |
| Country of destination/origin, province | `Paese`, `Provincia` |
| For services: service code, payment & supply mode | `Codice servizio CPA`, `Modalità erogazione/incasso`, `Paese pagamento` |

---

## File structure

The telematic file is a fixed-record text/EDI file (or via the ADM telematic channel) with a header record and detail records per section:

```
EDI INTRASTAT file (Agenzia delle Dogane)
├── Record di testata        (soggetto obbligato: P.IVA, periodo, periodicità, sezioni presenti)
├── INTRA-1 bis records      (one per cessione di beni)
│     P.IVA controparte | Ammontare | Natura | NC8 | Massa netta | U.S. | Valore stat. | Consegna | Trasporto | Paese dest. | Provincia origine
├── INTRA-1 quater records   (services rendered: P.IVA controparte | Ammontare | Cod. servizio | Erogazione | Incasso | Paese pagamento)
├── INTRA-2 bis records       (acquisti di beni — statistical)
└── INTRA-2 quater records    (services received)
```

Amounts in whole EUR (rounded). The combined-nomenclature code (**NC8**) and nature-of-transaction codes follow the current EU Intrastat code lists adopted by ADM.

---

## Calculation rules

- `Ammontare` = taxable value of the operation in EUR, rounded to whole euro; multiple invoices to one counterparty/NC8/nature can be aggregated.
- `Valore statistico` (when due) is the value at the Italian frontier (FOB/CIF-adjusted per Incoterms) — required only when above the statistical thresholds.
- Periodicity is set per section: goods and services are assessed separately against their thresholds.
- Corrections use the *ter*/*quinquies* sections referencing the original period and line.

---

## Worked example (INTRA-1 bis — one cessione di beni, monthly)

```
Testata: P.IVA 01234567897  Periodo 2026-05  Periodicità M  Sezione INTRA-1 bis

INTRA-1 bis riga 1:
  Codice IVA controparte ........ DE811234565
  Ammontare operazioni (EUR) ..... 15000
  Natura transazione ............. 1            (vendita ferma)
  Nomenclatura combinata (NC8) ... 84713000
  Massa netta (kg) ............... 320
  Unità supplementari ............ 40
  Valore statistico (EUR) ........ 15200
  Condizioni di consegna ......... EXW
  Modalità di trasporto .......... 3            (trasporto stradale)
  Paese destinazione ............. DE
  Provincia di origine ........... MI
```

Transmitted to the Agenzia delle Dogane by the 25th of June; the same supply also appears (without VAT) in the FatturaPA / VAT ledgers as non imponibile art.41.

---

## Validation checklist

- [ ] Correct model and section: INTRA-1 (cessioni/servizi resi) vs INTRA-2 (acquisti/servizi ricevuti)
- [ ] Periodicity (monthly/quarterly) correct per the current thresholds, for goods and services separately
- [ ] Counterparty EU VAT number valid (state prefix), confirmed via VIES
- [ ] `Ammontare` in whole EUR; aggregation by counterparty/NC8/nature consistent
- [ ] Goods lines carry valid **NC8**, natura transazione, massa netta / unità supplementari
- [ ] Statistical fields (valore statistico, consegna, trasporto) completed when above thresholds
- [ ] Service lines carry the CPA service code and erogazione/incasso/paese pagamento
- [ ] Filed by the **25th** of the following period to ADM; reconciles with the VAT ledgers / VIES
- [ ] Corrections use the *ter*/*quinquies* sections referencing the original period

---

*Last updated: 2026-09-28 — confirm the active tracciato/schema version, codici, and Agenzia delle Dogane e dei Monopoli (ADM) requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build LIPE — Comunicazione Liquidazioni Periodiche IVA XML

**Type:** Skill  
**Region:** italy  
**Skill ID:** `a10ea8b4-2220-4500-964c-819c49e05cac`

Convert a period's VAT settlement figures into the Comunicazione delle Liquidazioni Periodiche IVA (LIPE) XML per the Agenzia delle Entrate IVP tracciato, transmitted telematically to report each periodic liquidazione (IVA a debito / a credito) by quarter

**Full skill instructions — Build LIPE — Comunicazione Liquidazioni Periodiche IVA XML:**

# Build LIPE — Comunicazione Liquidazioni Periodiche IVA XML

## Skill: Convert periodic VAT settlement figures into the LIPE XML

**Region:** Italy (Italia)
**Category:** Tax — IVA (VAT)
**Does:** Takes a period's VAT settlement figures and produces the **Comunicazione delle Liquidazioni Periodiche IVA (LIPE)** XML per the Agenzia delle Entrate tracciato, transmitted telematically to report each periodic liquidazione (IVA a debito / a credito).
**Standard:** Agenzia delle Entrate — Comunicazione Liquidazioni Periodiche IVA (`Comunicazione` / `IVP` tracciato)

> The LIPE summarises each periodic VAT settlement (monthly or quarterly). It does **not** pay the tax (that is the F24) — it reports the figures. It is filed **quarterly** (by the end of the second month after each quarter; the Q2 deadline is mid-September, Q4 merges with the annual return deadline). Figures reconcile with the registri IVA and feed the annual Dichiarazione IVA. Validate against the current tracciato/controlli before sending.

---

## When this applies

- A Partita IVA holder under ordinary VAT accounting must report each `LiquidazionePeriodica` for the quarter (one `Modulo` per month for monthly filers, one per quarter for trimestrali).
- Submitted **quarterly**: Q1 by 31 May, Q2 by 16 September, Q3 by 30 November, Q4 by the annual VAT return deadline (the last LIPE can be embedded in the Dichiarazione IVA).
- Excluded: subjects with no obligation to file the annual VAT return, or periods with no operations and no carried credit.

---

## Input data required

| Input | LIPE element |
|---|---|
| Filer Partita IVA, codice fiscale, year | `Frontespizio` / `CodiceFiscale`, `AnnoImposta` |
| Intermediary / signature | `Firma`, `CodiceFiscaleIntermediario`, `ImpegnoPresentazione` |
| Period (month 1–12 or quarter 1–5) | `Modulo/Mese` or `Modulo/Trimestre` |
| Total active operations (taxable base) | `TotaleOperazioniAttive` |
| Total passive operations (taxable base) | `TotaleOperazioniPassive` |
| Output VAT | `IvaEsigibile` |
| Deductible input VAT | `IvaDetratta` |
| Net VAT debit/credit | `IvaDovuta` / `IvaCredito` |
| Prior-period credit, payments, advance | `DebitoPrecedente`, `CreditoPeriodoPrecedente`, `VersamentiAutoUE`, `Acconto` |
| Amount to pay / carried credit | `ImportoDaVersare` / `ImportoACredito` |

---

## Document structure

```
Comunicazione  identificativoSW=...
├── Frontespizio
│   ├── CodiceFiscale (dichiarante / contribuente)
│   ├── AnnoImposta
│   ├── PartitaIVA
│   ├── CodiceFiscaleDichiarante / CodiceCaricaDichiarante
│   └── FirmaDichiarazione, ImpegnoPresentazione, FirmaIntermediario
└── DatiContabili
    └── Modulo                      (one per month/quarter)
        ├── Mese | Trimestre
        ├── TotaleOperazioniAttive  (imponibile attive, no VAT)
        ├── TotaleOperazioniPassive (imponibile passive, no VAT)
        ├── IvaEsigibile            (output VAT)
        ├── IvaDetratta             (input VAT)
        ├── IvaDovuta | IvaCredito  (net of the period)
        ├── DebitoPrecedente / CreditoPeriodoPrecedente / CreditoAnnoPrecedente
        ├── Acconto
        └── ImportoDaVersare | ImportoACredito
```

`Subfornitura`, `SaldoMetodo`/`SubFornitura` and other flags follow the current tracciato. Quarterly filers (trimestrali per opzione) add the 1% interest in the annual settlement, not in the LIPE.

---

## Calculation rules

- `IvaDovuta` (debito) = `IvaEsigibile` − `IvaDetratta` when positive; otherwise `IvaCredito`.
- Apply `CreditoPeriodoPrecedente` / `CreditoAnnoPrecedente` and `DebitoPrecedente` (amounts under the €100 carry-forward threshold) and any `Acconto` to reach the bottom line.
- `ImportoDaVersare` = net debit after credits and acconto; if the result is a credit, populate `ImportoACredito` instead.
- Amounts in EUR with 2 decimals; `TotaleOperazioniAttive/Passive` are imponibili (net of VAT), not VAT amounts.

---

## Worked example (quarterly filer, Q1)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Comunicazione xmlns="urn:www.agenziaentrate.gov.it:specificheTecniche:sco:ivp"
               identificativoSW="EE">
  <Frontespizio>
    <CodiceFiscale>01234567897</CodiceFiscale>
    <AnnoImposta>2026</AnnoImposta>
    <PartitaIVA>01234567897</PartitaIVA>
    <CodiceFiscaleDichiarante>RSSMRA80A01F205X</CodiceFiscaleDichiarante>
    <CodiceCaricaDichiarante>1</CodiceCaricaDichiarante>
    <FirmaDichiarazione>1</FirmaDichiarazione>
  </Frontespizio>
  <DatiContabili>
    <Modulo>
      <Trimestre>1</Trimestre>
      <TotaleOperazioniAttive>100000.00</TotaleOperazioniAttive>
      <TotaleOperazioniPassive>40000.00</TotaleOperazioniPassive>
      <IvaEsigibile>22000.00</IvaEsigibile>
      <IvaDetratta>8800.00</IvaDetratta>
      <IvaDovuta>13200.00</IvaDovuta>
      <ImportoDaVersare>13200.00</ImportoDaVersare>
    </Modulo>
  </DatiContabili>
</Comunicazione>
```

The `ImportoDaVersare` of 13 200,00 is then paid via **F24** with the matching codice tributo (e.g. 6031 for Q1); the LIPE itself only reports.

---

## Validation checklist

- [ ] **Current-year** LIPE tracciato/schema and `AnnoImposta` correct
- [ ] `Frontespizio` Partita IVA / codice fiscale and `CodiceCaricaDichiarante` valid
- [ ] One `Modulo` per month (monthly) or per quarter (`Trimestre` 1–5), matching the filing frequency
- [ ] `TotaleOperazioniAttive/Passive` are imponibili (net), not VAT amounts
- [ ] `IvaDovuta`/`IvaCredito` = `IvaEsigibile` − `IvaDetratta`; prior credit/debit and `Acconto` applied
- [ ] `ImportoDaVersare` or `ImportoACredito` populated (not both), reconciling with the registri IVA
- [ ] Quarterly deadlines met (Q1 31 May, Q2 16 Sep, Q3 30 Nov, Q4 with the annual return)
- [ ] Figures reconcile with the F24 paid and the annual Dichiarazione IVA; passes Entratel controlli

---

*Last updated: 2026-09-27 — confirm the active tracciato/schema version, codici, and Agenzia delle Entrate / SdI requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
