# Agent: Spain Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Spain: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Spain  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 7  
**Agent ID:** `5d880eaf-56e2-5407-9c43-32c6a124779c`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Spain Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build TicketBAI Invoice XML (País Vasco); Build VERI*FACTU Invoicing Record XML (RD 1007/2023); Generate Facturae 3.2.2 e-Invoice XML (FACe); Build the Modelo 303 VAT Return; Build the Modelo 349 EC Sales List; Build SII Libro Registro de Facturas Emitidas XML; Build SII Libro Registro de Facturas Recibidas XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build TicketBAI Invoice XML (País Vasco)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `ece5ca77-ce27-48cc-aeb7-5f47252d12d9`

Convert an issued invoice into a TicketBAI XML for the Basque Country anti-fraud invoicing obligation (Haciendas Forales de Bizkaia, Gipuzkoa y Araba) — Cabecera/Sujetos, Factura with DesgloseIVA, HuellaTBai encadenamiento and Software block, ready for XAdES signature and the TBAI/QR identifier

**Full skill instructions — Build TicketBAI Invoice XML (País Vasco):**

# Build a TicketBAI Invoice XML (País Vasco)

## Skill: Convert an issued invoice into a TicketBAI XML

**Region:** Spain (España) — País Vasco
**Category:** E-invoicing / Anti-fraud — TicketBAI
**Does:** Takes an issued sales invoice and produces a **TicketBAI** XML business payload — the anti-fraud invoicing record required by the Haciendas Forales of the Basque Country, carrying the invoice data, the chaining reference to the previous invoice (`encadenamiento`) and the fields from which the signed `HuellaTBai` (hash) and TBAI identifier/QR are derived.
**Standard:** TicketBAI (Haciendas Forales de Bizkaia, Gipuzkoa y Araba) — esquema TicketBai v1.2

> The final TicketBAI file must be **XAdES-signed** (an enveloped XML digital signature) before it is valid; the signature, the `HuellaTBai` hash, the TBAI identifier and the QR code are all produced **after signing** by the issuing software. The three Diputaciones Forales share the v1.2 schema but have slightly different submission channels and XSD packagings — notably **Bizkaia** submits through **Batuz / LROE** (Libro Registro de Operaciones Económicas), while Gipuzkoa and Araba use their own TicketBAI front-ends. The example below shows the **unsigned business payload** only; insert the `<ds:Signature>` block and submit through the channel of the relevant Diputación. Validate against the active foral XSD before use.

---

## When this applies

- An entity or self-employed person subject to a Basque foral tax regime (domiciled / operating under Bizkaia, Gipuzkoa or Araba) issues an invoice (ordinary or simplified/ticket) and must generate a TicketBAI record for it.
- One TicketBAI XML is produced **per invoice** (and per rectification/cancellation), each chained to the previous one via `EncadenamientoFacturaAnterior` so the sequence is tamper-evident.
- Excluded / special cases: operations under regimes outside the foral TicketBAI obligation, and the **first invoice** in a chain (which omits the chaining block). Follow the calendar and subjective scope set by each Diputación.

---

## Input data required

| Input | TicketBAI element |
|---|---|
| Issuer NIF and name/business name | `Sujetos/Emisor/NIF`, `ApellidosNombreRazonSocial` |
| Customer NIF and name (ordinary invoice) | `Destinatarios/IDDestinatario/NIF`, `ApellidosNombreRazonSocial` |
| Invoice series and number | `CabeceraFactura/SerieFactura`, `NumFactura` |
| Issue date / time | `FechaExpedicionFactura` (dd-mm-yyyy), `HoraExpedicionFactura` (hh:mm:ss) |
| Simplified-invoice flag | `CabeceraFactura/FacturaSimplificada` (`S`/`N`) |
| Invoice description | `DatosFactura/DescripcionFactura` |
| Line items (description, qty, unit & total) | `DetallesFactura/IDDetalleFactura` |
| Invoice total | `DatosFactura/ImporteTotalFactura` |
| Operation regime key | `Claves/IDClave/ClaveRegimenIvaOpTrascendencia` |
| VAT breakdown (rate, base, quota) | `TipoDesglose/.../DetalleIVA` |
| Previous invoice reference (chaining) | `HuellaTBai/EncadenamientoFacturaAnterior` |
| Issuing software licence & developer | `HuellaTBai/Software` |
| Device serial | `HuellaTBai/NumSerieDispositivo` |

---

## Document structure

```
T:TicketBai  (xmlns:T="urn:ticketbai:emision")
├── Cabecera
│   └── IDVersionTBai            (1.2)
├── Sujetos
│   ├── Emisor
│   │   ├── NIF
│   │   └── ApellidosNombreRazonSocial
│   └── Destinatarios
│       └── IDDestinatario       (omit for many simplified invoices)
│           ├── NIF
│           └── ApellidosNombreRazonSocial
├── Factura
│   ├── CabeceraFactura
│   │   ├── SerieFactura
│   │   ├── NumFactura
│   │   ├── FechaExpedicionFactura   (dd-mm-yyyy)
│   │   ├── HoraExpedicionFactura    (hh:mm:ss)
│   │   └── FacturaSimplificada      (S | N)
│   └── DatosFactura
│       ├── DescripcionFactura
│       ├── DetallesFactura
│       │   └── IDDetalleFactura ...  (one per line)
│       │       ├── DescripcionDetalle
│       │       ├── Cantidad
│       │       ├── ImporteUnitario
│       │       └── ImporteTotal
│       ├── ImporteTotalFactura
│       └── Claves
│           └── IDClave
│               └── ClaveRegimenIvaOpTrascendencia  (e.g. 01)
│   └── TipoDesglose
│       └── DesgloseFactura
│           └── Sujeta
│               └── NoExenta
│                   └── DetalleNoExenta
│                       ├── TipoNoExenta              (S1 | S2)
│                       └── DesgloseIVA
│                           └── DetalleIVA
│                               ├── TipoImpositivo    (e.g. 21.00)
│                               ├── BaseImponible
│                               └── CuotaImpuesto
└── HuellaTBai
    ├── EncadenamientoFacturaAnterior   (omit on the FIRST invoice)
    │   ├── SerieFacturaAnterior
    │   ├── NumFacturaAnterior
    │   ├── FechaExpedicionFacturaAnterior
    │   └── SignatureValueFirmaFacturaAnterior
    ├── Software
    │   ├── LicenciaTBAI
    │   ├── EntidadDesarrolladora/NIF
    │   ├── Nombre
    │   └── Version
    └── NumSerieDispositivo
```

Notes: exempt operations use `Sujeta/Exenta/DetalleExenta` with a `CausaExencion` instead of `NoExenta`; non-subject operations use `NoSujeta`. The `ds:Signature` element (XAdES) is appended as the last child of `T:TicketBai` and is what produces the `HuellaTBai`/QR after emission.

---

## Source → TicketBAI field map

| From the source | → TicketBAI element |
|---|---|
| Schema version (fixed) | `Cabecera/IDVersionTBai` = `1.2` |
| Seller tax ID | `Sujetos/Emisor/NIF` |
| Seller name / razón social | `Sujetos/Emisor/ApellidosNombreRazonSocial` |
| Buyer tax ID | `Destinatarios/IDDestinatario/NIF` |
| Buyer name | `Destinatarios/IDDestinatario/ApellidosNombreRazonSocial` |
| Invoice series | `CabeceraFactura/SerieFactura` |
| Invoice number | `CabeceraFactura/NumFactura` |
| Issue date | `CabeceraFactura/FechaExpedicionFactura` (dd-mm-yyyy) |
| Issue time | `CabeceraFactura/HoraExpedicionFactura` (hh:mm:ss) |
| Simplified? | `CabeceraFactura/FacturaSimplificada` (`S`/`N`) |
| Free-text description | `DatosFactura/DescripcionFactura` |
| Each line: description | `IDDetalleFactura/DescripcionDetalle` |
| Each line: quantity | `IDDetalleFactura/Cantidad` |
| Each line: unit price | `IDDetalleFactura/ImporteUnitario` |
| Each line: line total | `IDDetalleFactura/ImporteTotal` |
| Invoice grand total | `DatosFactura/ImporteTotalFactura` |
| Operation/regime key | `Claves/IDClave/ClaveRegimenIvaOpTrascendencia` |
| Subject, not exempt indicator | `DetalleNoExenta/TipoNoExenta` (`S1`/`S2`) |
| VAT rate | `DetalleIVA/TipoImpositivo` |
| Taxable base | `DetalleIVA/BaseImponible` |
| VAT amount | `DetalleIVA/CuotaImpuesto` |
| Previous invoice series/number/date | `EncadenamientoFacturaAnterior/SerieFacturaAnterior`, `NumFacturaAnterior`, `FechaExpedicionFacturaAnterior` |
| Previous invoice signature value | `EncadenamientoFacturaAnterior/SignatureValueFirmaFacturaAnterior` |
| Software licence | `Software/LicenciaTBAI` |
| Developer NIF / name / version | `Software/EntidadDesarrolladora/NIF`, `Nombre`, `Version` |
| Device serial number | `NumSerieDispositivo` |

---

## Code tables

### ClaveRegimenIvaOpTrascendencia (Claves / IDClave)

| Code | Meaning |
|---|---|
| `01` | Operación de régimen general / general regime |
| `02` | Exportación |
| `03` | Bienes usados, objetos de arte, antigüedades (REBU) |
| `04` | Régimen especial del oro de inversión |
| `05` | Régimen especial agencias de viajes |
| `06` | Grupo de entidades en IVA (nivel avanzado) |
| `07` | Régimen especial criterio de caja |
| `51`–`53` | Operaciones intragrupo / otras claves de trascendencia tributaria |

### TipoNoExenta (subject, not exempt)

| Code | Meaning |
|---|---|
| `S1` | Sujeta y no exenta — sin inversión del sujeto pasivo (no reverse charge) |
| `S2` | Sujeta y no exenta — con inversión del sujeto pasivo (reverse charge) |

### CausaExencion (when `Sujeta/Exenta` is used)

| Code | Meaning |
|---|---|
| `E1` | Exenta por art. 20 (operaciones interiores exentas) |
| `E2` | Exenta por art. 21 (exportaciones) |
| `E3` | Exenta por art. 22 (operaciones asimiladas a exportaciones) |
| `E4` | Exenta por arts. 23 y 24 (zonas y regímenes francos / suspensivos) |
| `E5` | Exenta por art. 25 (entregas intracomunitarias) |
| `E6` | Exenta — otras causas |

### FacturaSimplificada flag

| Code | Meaning |
|---|---|
| `S` | Factura simplificada (ticket; `Destinatarios` normally omitted) |
| `N` | Factura ordinaria/completa (`Destinatarios` identified) |

### TipoHuella (hash algorithm of the chaining/footprint)

| Code | Meaning |
|---|---|
| `01` | SHA-256 |

---

## Calculation rules

- **CuotaImpuesto (per VAT line)** = `BaseImponible` × `TipoImpositivo` ÷ 100, rounded to 2 decimals. Example: `1000.00` × `21.00`% = `210.00`.
- **ImporteTotalFactura** = sum over all VAT lines of (`BaseImponible` + `CuotaImpuesto`), plus any non-subject/exempt amounts and surcharge/`RecargoEquivalencia`, rounded to 2 decimals. With one line: `1000.00 + 210.00 = 1210.00`.
- **Line ImporteTotal** = `Cantidad` × `ImporteUnitario` (line totals are the detail amounts; the legal VAT figures live in `DetalleIVA`).
- Amounts in EUR with a dot decimal separator and 2 decimals; `TipoImpositivo` uses 2 decimals (`21.00`, `10.00`, `4.00`, `0.00`).
- **HuellaTBai / encadenamiento:** each invoice references the **immediately previous** TicketBAI invoice of the same issuer in `EncadenamientoFacturaAnterior` (`SerieFacturaAnterior`, `NumFacturaAnterior`, `FechaExpedicionFacturaAnterior`, and `SignatureValueFirmaFacturaAnterior` = the first characters of the previous invoice's XAdES `SignatureValue`). The **first invoice** of a chain omits `EncadenamientoFacturaAnterior` entirely. After XAdES-signing, the `HuellaTBai` (SHA-256, `TipoHuella` `01`) and the TBAI identifier + QR are computed from this signed document; recompute, never copy.

---

## Worked example (end-to-end)

### Input — issued invoice (Bizkaia issuer, first invoice in chain)

```
Issuer: COMERCIAL BILBAO SL — NIF A12345674 (Bizkaia)
Customer: CLIENTE EJEMPLO SL — NIF B87654323
Invoice: serie TBAI / number 0001, issued 12-06-2026 at 10:15:00
Line: "Servicio de consultoría", qty 1, unit 1000.00, total 1000.00
VAT: 21% on base 1000.00  →  cuota 210.00
Invoice total: 1210.00
Chaining: none (this is the first invoice)
```

### Output — TicketBAI XML (unsigned business payload)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<T:TicketBai xmlns:T="urn:ticketbai:emision">
  <Cabecera>
    <IDVersionTBai>1.2</IDVersionTBai>
  </Cabecera>
  <Sujetos>
    <Emisor>
      <NIF>A12345674</NIF>
      <ApellidosNombreRazonSocial>COMERCIAL BILBAO SL</ApellidosNombreRazonSocial>
    </Emisor>
    <Destinatarios>
      <IDDestinatario>
        <NIF>B87654323</NIF>
        <ApellidosNombreRazonSocial>CLIENTE EJEMPLO SL</ApellidosNombreRazonSocial>
      </IDDestinatario>
    </Destinatarios>
  </Sujetos>
  <Factura>
    <CabeceraFactura>
      <SerieFactura>TBAI</SerieFactura>
      <NumFactura>0001</NumFactura>
      <FechaExpedicionFactura>12-06-2026</FechaExpedicionFactura>
      <HoraExpedicionFactura>10:15:00</HoraExpedicionFactura>
      <FacturaSimplificada>N</FacturaSimplificada>
    </CabeceraFactura>
    <DatosFactura>
      <DescripcionFactura>Servicios de consultoria junio 2026</DescripcionFactura>
      <DetallesFactura>
        <IDDetalleFactura>
          <DescripcionDetalle>Servicio de consultoria</DescripcionDetalle>
          <Cantidad>1.00</Cantidad>
          <ImporteUnitario>1000.00</ImporteUnitario>
          <ImporteTotal>1000.00</ImporteTotal>
        </IDDetalleFactura>
      </DetallesFactura>
      <ImporteTotalFactura>1210.00</ImporteTotalFactura>
      <Claves>
        <IDClave>
          <ClaveRegimenIvaOpTrascendencia>01</ClaveRegimenIvaOpTrascendencia>
        </IDClave>
      </Claves>
    </DatosFactura>
    <TipoDesglose>
      <DesgloseFactura>
        <Sujeta>
          <NoExenta>
            <DetalleNoExenta>
              <TipoNoExenta>S1</TipoNoExenta>
              <DesgloseIVA>
                <DetalleIVA>
                  <TipoImpositivo>21.00</TipoImpositivo>
                  <BaseImponible>1000.00</BaseImponible>
                  <CuotaImpuesto>210.00</CuotaImpuesto>
                </DetalleIVA>
              </DesgloseIVA>
            </DetalleNoExenta>
          </NoExenta>
        </Sujeta>
      </DesgloseFactura>
    </TipoDesglose>
  </Factura>
  <HuellaTBai>
    <!-- First invoice in the chain: EncadenamientoFacturaAnterior is omitted -->
    <Software>
      <LicenciaTBAI>TBAILIC-0001</LicenciaTBAI>
      <EntidadDesarrolladora>
        <NIF>B99999997</NIF>
      </EntidadDesarrolladora>
      <Nombre>FinchContext Facturacion &amp; TBAI</Nombre>
      <Version>1.0</Version>
    </Software>
    <NumSerieDispositivo>DISPO-0001</NumSerieDispositivo>
  </HuellaTBai>
  <!--
    XAdES enveloped <ds:Signature> (xmlns:ds="http://www.w3.org/2000/09/xmldsig#")
    is appended here as the last child of T:TicketBai.
    The HuellaTBai (SHA-256), the TBAI identifier (TBAI-A12345674-120626-...-NNN)
    and the QR code are derived from this signed document AFTER signing.
  -->
</T:TicketBai>
```

Normalisation shown: date `2026-06-12` → `12-06-2026`; time → `10:15:00`; rate `21%` → `21.00`; base `1000.00` × `21.00`% → cuota `210.00`; total `1000.00 + 210.00` → `1210.00`; literal `&` in the software name escaped as `&amp;`. On the **second** invoice of this chain, add an `EncadenamientoFacturaAnterior` block inside `HuellaTBai` referencing serie `TBAI`, número `0001`, fecha `12-06-2026` and the leading characters of this invoice's signed `SignatureValue`.

---

## Validation checklist

- [ ] **Current** TicketBAI schema declared: `Cabecera/IDVersionTBai` = `1.2` and the correct Diputación Foral XSD (Bizkaia/Batuz-LROE, Gipuzkoa, Araba)
- [ ] `Emisor/NIF` valid and matching the foral regime; `IDDestinatario` present for ordinary invoices (`FacturaSimplificada` = `N`), omitted/handled per rule for simplified
- [ ] `FechaExpedicionFactura` = `dd-mm-yyyy` and `HoraExpedicionFactura` = `hh:mm:ss`
- [ ] `ClaveRegimenIvaOpTrascendencia`, `TipoNoExenta` (`S1`/`S2`) and any `CausaExencion` set correctly
- [ ] Each `CuotaImpuesto` = `BaseImponible` × `TipoImpositivo` ÷ 100 (2 decimals); recompute and flag any mismatch with the source
- [ ] `ImporteTotalFactura` = Σ(`BaseImponible` + `CuotaImpuesto`) (+ exempt/non-subject), reconciling with line totals
- [ ] `EncadenamientoFacturaAnterior` present and correct for every invoice **except the first**; chain unbroken in series
- [ ] `Software` (licence, developer NIF, name, version) and `NumSerieDispositivo` populated
- [ ] Document **XAdES-signed**; `HuellaTBai` (SHA-256), TBAI identifier and QR generated from the signed file
- [ ] Final XML validates against the active foral XSD and submits through the correct channel (Batuz/LROE for Bizkaia)

---

*Last updated: 2026-09-27 — verify the active TicketBAI schema version and the specific Diputación Foral (Bizkaia/Gipuzkoa/Araba) requirements against the current specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build VERI*FACTU Invoicing Record XML (RD 1007/2023)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `46b46b3e-c66b-4b5f-89e1-e795a6b9770c`

Convert an issued invoice into a VERI*FACTU RegistroAlta XML for the AEAT anti-fraud invoicing system (SIF, RD 1007/2023 / Orden HAC/1177/2024) — IDFactura, Desglose with CalificacionOperacion and CuotaRepercutida, Encadenamiento hash chain, SistemaInformatico, and the SHA-256 Huella

**Full skill instructions — Build VERI*FACTU Invoicing Record XML (RD 1007/2023):**

# Build a VERI*FACTU Invoicing Record XML (RegistroAlta, RD 1007/2023)

## Skill: Convert an issued invoice into a VERI*FACTU RegistroAlta XML

**Region:** Spain (España)
**Category:** E-invoicing / Anti-fraud — VERI*FACTU (SIF)
**Does:** Takes an issued invoice and produces the **VERI\*FACTU RegistroAlta** (`RegistroFacturacionAlta`) XML that a *Sistema Informático de Facturación* (SIF) generates per invoice — computing the registration's `Huella` (SHA-256 footprint) and the `Encadenamiento` (hash chain) so the record can be sent to AEAT or retained under RD 1007/2023.
**Standard:** AEAT VERI\*FACTU — RD 1007/2023, Orden HAC/1177/2024 (`SuministroLR` / `RegistroFacturacionAlta` schema)

> The `Huella` (hash) and the `Encadenamiento` chain **must be computed exactly per the AEAT specification** — the concatenation field order, separators, casing and date formats are fixed — and the result validated before sending. One `RegistroAlta` is generated **per invoice** by the billing software at the moment of issue; each record chains to the previous one's `Huella`, so an error breaks the entire chain. Validate against the active schema and the published hash rules before transmission.

---

## When this applies

- A business or professional using a *Sistema Informático de Facturación* (SIF) issues an invoice and must generate a tamper-evident invoicing record under **RD 1007/2023** and **Orden HAC/1177/2024** (the anti-fraud invoicing-software regulation).
- The SIF operates in **VERI\*FACTU** mode (records are sent to AEAT and a QR + "VERI\*FACTU" mark is printed on the invoice) or in non-VERI\*FACTU mode (records are retained with the same hash chain and made available to AEAT). This skill produces the `RegistroAlta` (a new invoice); cancellations use a separate `RegistroAnulacion`.
- Each issued invoice (`factura`) produces exactly one `RegistroAlta`, generated and footprinted at the time of issue, then chained to the immediately previous record of the same obligated party.
- Excluded: taxpayers under SII (Suministro Inmediato de Información) for the same flows, and invoicing not performed through a SIF (e.g. issued directly by AEAT facilities) — confirm the obligation and mandatory-use date applicable to the issuer.

---

## Input data required

| Input | RegistroAlta element |
|---|---|
| Issuer NIF | `IDFactura/IDEmisorFactura` |
| Invoice series + number | `IDFactura/NumSerieFactura` |
| Invoice issue date (dd-mm-yyyy) | `IDFactura/FechaExpedicionFactura` |
| Issuer name / business name | `NombreRazonEmisor` |
| Invoice type (F1, F2, R1…) | `TipoFactura` |
| Description of the operation | `DescripcionOperacion` |
| Tax (01 = IVA) | `Desglose/DetalleDesglose/Impuesto` |
| VAT regime key | `Desglose/DetalleDesglose/ClaveRegimen` |
| Operation qualification (S1/S2/N1/N2) | `Desglose/DetalleDesglose/CalificacionOperacion` |
| VAT rate (%) | `Desglose/DetalleDesglose/TipoImpositivo` |
| Taxable base (or non-subject amount) | `Desglose/DetalleDesglose/BaseImponibleOimporteNoSujeto` |
| Output VAT charged | `Desglose/DetalleDesglose/CuotaRepercutida` |
| Total VAT | `CuotaTotal` |
| Total invoice amount | `ImporteTotal` |
| First record? / previous record reference | `Encadenamiento/PrimerRegistro` or `Encadenamiento/RegistroAnterior` |
| Billing software identification | `SistemaInformatico/...` |
| Record generation timestamp (ISO 8601 + tz) | `FechaHoraHusoGenRegistro` |
| Footprint type (01 = SHA-256) | `TipoHuella` |
| Computed footprint (uppercase hex) | `Huella` |

---

## Document structure

```
RegFactuSistemaFacturacion
└── RegistroFactura
    └── sf:RegistroAlta
        ├── IDVersion                         (1.0)
        ├── IDFactura
        │   ├── IDEmisorFactura               (issuer NIF)
        │   ├── NumSerieFactura               (series + number)
        │   └── FechaExpedicionFactura        (dd-mm-yyyy)
        ├── NombreRazonEmisor
        ├── TipoFactura                        (F1, F2, R1–R5…)
        ├── DescripcionOperacion
        ├── Desglose
        │   └── DetalleDesglose                (one per rate / qualification)
        │       ├── Impuesto                   (01 = IVA)
        │       ├── ClaveRegimen               (01 = general régimen)
        │       ├── CalificacionOperacion      (S1 / S2 / N1 / N2)
        │       ├── TipoImpositivo             (e.g. 21)
        │       ├── BaseImponibleOimporteNoSujeto
        │       └── CuotaRepercutida
        ├── CuotaTotal                         (sum of CuotaRepercutida)
        ├── ImporteTotal                       (base + cuota)
        ├── Encadenamiento
        │   ├── PrimerRegistro  (S)            ─ first record of the chain, OR
        │   └── RegistroAnterior               ─ reference to the previous record
        │       ├── IDEmisorFactura
        │       ├── NumSerieFactura
        │       ├── FechaExpedicionFactura
        │       └── Huella                      (previous record's footprint)
        ├── SistemaInformatico
        │   ├── NombreRazon
        │   ├── NIF
        │   ├── NombreSistemaInformatico
        │   ├── IdSistemaInformatico
        │   ├── Version
        │   ├── NumeroInstalacion
        │   ├── TipoUsoPosibleSoloVerifactu
        │   ├── TipoUsoPosibleMultiOT
        │   └── IndicadorMultiplesOT
        ├── FechaHoraHusoGenRegistro           (ISO 8601 with timezone)
        ├── TipoHuella                         (01 = SHA-256)
        └── Huella                             (uppercase hex SHA-256)
```

`Encadenamiento` carries **either** `PrimerRegistro` (value `S`) for the very first record **or** `RegistroAnterior` (never both). `Desglose` may contain several `DetalleDesglose` blocks when an invoice mixes rates or qualifications.

---

## Source → RegistroAlta field map

| From the source | → RegistroAlta element |
|---|---|
| Issuer tax ID (NIF) | `IDFactura/IDEmisorFactura` |
| Invoice series + number | `IDFactura/NumSerieFactura` |
| Issue date | `IDFactura/FechaExpedicionFactura` (dd-mm-yyyy) |
| Issuer legal name | `NombreRazonEmisor` |
| Document kind (full invoice, simplified, rectifying) | `TipoFactura` |
| Free-text operation description | `DescripcionOperacion` |
| Tax applied | `Desglose/DetalleDesglose/Impuesto` (`01`) |
| VAT special-regime indicator | `Desglose/DetalleDesglose/ClaveRegimen` (`01`) |
| Subject/exempt classification | `Desglose/DetalleDesglose/CalificacionOperacion` |
| VAT % | `Desglose/DetalleDesglose/TipoImpositivo` |
| Net taxable base | `Desglose/DetalleDesglose/BaseImponibleOimporteNoSujeto` |
| VAT charged | `Desglose/DetalleDesglose/CuotaRepercutida` |
| Total VAT | `CuotaTotal` |
| Invoice grand total | `ImporteTotal` |
| Hash of the previous record (or first-record flag) | `Encadenamiento/RegistroAnterior/Huella` (or `Encadenamiento/PrimerRegistro` = `S`) |
| Software vendor + product details | `SistemaInformatico/...` |
| When the record was generated | `FechaHoraHusoGenRegistro` |
| Hash algorithm | `TipoHuella` (`01`) |
| Computed footprint | `Huella` |

---

## Code tables

### TipoFactura (invoice type)

| Code | Meaning |
|---|---|
| `F1` | Factura (complete / ordinary invoice) |
| `F2` | Factura simplificada (ticket / simplified invoice) |
| `R1` | Factura rectificativa — error fundado en derecho / art. 80.1, 80.2, 80.6 LIVA |
| `R2` | Factura rectificativa — art. 80.3 (concurso de acreedores) |
| `R3` | Factura rectificativa — art. 80.4 (créditos incobrables) |
| `R4` | Factura rectificativa — resto |
| `R5` | Factura rectificativa en facturas simplificadas |

### CalificacionOperacion (operation qualification)

| Code | Meaning |
|---|---|
| `S1` | Sujeta y no exenta — sin inversión del sujeto pasivo |
| `S2` | Sujeta y no exenta — con inversión del sujeto pasivo |
| `N1` | No sujeta — art. 7, 14, otros |
| `N2` | No sujeta por reglas de localización |

(For exempt operations, `OperacionExenta` with a `CausaExencion` code E1–E6 is used instead of `CalificacionOperacion`.)

### ClaveRegimen (VAT regime key, IVA)

| Code | Meaning |
|---|---|
| `01` | Operación de régimen general |
| `02` | Exportación |
| `03` | Bienes usados, objetos de arte, antigüedades (REBU) |
| `04` | Régimen especial del oro de inversión |
| `05` | Régimen especial de las agencias de viajes |
| `06` | Régimen especial grupo de entidades en IVA |
| `07` | Régimen especial del criterio de caja |
| `…` | Further keys (08–20) per the AEAT regime-key list |

### TipoHuella (footprint type)

| Code | Meaning |
|---|---|
| `01` | SHA-256 |

### Impuesto (tax)

| Code | Meaning |
|---|---|
| `01` | IVA (Impuesto sobre el Valor Añadido) |
| `02` | IPSI (Ceuta y Melilla) |
| `03` | IGIC (Canarias) |
| `05` | Otros |

---

## Calculation rules

- **CuotaRepercutida** (per `DetalleDesglose`) = `BaseImponibleOimporteNoSujeto` × `TipoImpositivo` / 100, rounded to 2 decimals.
- **CuotaTotal** = sum of every `DetalleDesglose/CuotaRepercutida`, rounded to 2 decimals.
- **ImporteTotal** = sum of bases + `CuotaTotal` (plus any recargo de equivalencia), rounded to 2 decimals.
- All monetary amounts use a dot decimal separator and 2 decimals; rates are written as the percentage value (e.g. `21` or `21.00`).
- Recompute every total from the line detail; if a printed total on the source invoice disagrees with the recomputed value, flag the discrepancy rather than copying either figure.

### Huella (footprint) computation

The `Huella` is the **SHA-256** of a concatenation string built from key fields **in this exact order**, each rendered as `clave=valor` and joined by the `&` separator:

```
IDEmisorFactura=<NIF>&NumSerieFactura=<serie+número>&FechaExpedicionFactura=<dd-mm-yyyy>&TipoFactura=<F1…>&CuotaTotal=<importe>&ImporteTotal=<importe>&Huella=<huella anterior>&FechaHoraHusoGenRegistro=<ISO 8601 con huso>
```

- Then apply **SHA-256** to the UTF-8 bytes of that string and emit the digest as **uppercase hexadecimal** (64 characters) in `<Huella>`.
- The `&` characters above are **separators inside the footprint source string only** — they are not part of any XML element value, so they never need escaping. (Any literal `&` that did appear inside an XML text value would be written `&amp;`.)
- Use the field values exactly as they appear in the record (same casing, same date format `dd-mm-yyyy`, same numeric formatting). The footprint algorithm and the precise list of fields are fixed by the AEAT specification — confirm the active version before computing.

### Encadenamiento (hash chain)

- The **first** record ever produced for the obligated party sets `Encadenamiento/PrimerRegistro` = `S`. In the footprint string, the `Huella=` segment is then **empty** (no previous footprint exists).
- Every **subsequent** record sets `Encadenamiento/RegistroAnterior` with the previous record's `IDEmisorFactura`, `NumSerieFactura`, `FechaExpedicionFactura` and its `Huella`. That previous `Huella` is the `Huella=<huella anterior>` value fed into the new record's footprint string — this is what chains the records together.
- Because each footprint depends on the prior footprint, records must be generated **in strict issue order**; any gap or out-of-order record breaks the chain and must be detectable by AEAT.

---

## Worked example (end-to-end)

A Spanish issuer (NIF `B12345674`, "Ejemplo Comercial SL") issues one ordinary invoice `2026/0001` dated 31-03-2026: base `1000.00`, VAT 21% → `CuotaRepercutida` `210.00`, `CuotaTotal` `210.00`, `ImporteTotal` `1210.00`. It is the **first** record of the chain (`PrimerRegistro` = `S`), generated at `2026-03-31T12:00:00+02:00` (mainland Spain is on CEST, `+02:00`, from the last Sunday of March — 2026-03-29 — so a 31 March timestamp is already past the spring-forward), footprinted with SHA-256.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sf:RegFactuSistemaFacturacion
    xmlns:sf="https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/tikeV1.0/cont/ws/SuministroInformacion.xsd"
    xmlns:sf1="https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/tikeV1.0/cont/ws/SuministroLR.xsd">
  <sf:RegistroFactura>
    <sf:RegistroAlta>
      <sf:IDVersion>1.0</sf:IDVersion>
      <sf:IDFactura>
        <sf:IDEmisorFactura>B12345674</sf:IDEmisorFactura>
        <sf:NumSerieFactura>2026/0001</sf:NumSerieFactura>
        <sf:FechaExpedicionFactura>31-03-2026</sf:FechaExpedicionFactura>
      </sf:IDFactura>
      <sf:NombreRazonEmisor>Ejemplo Comercial SL</sf:NombreRazonEmisor>
      <sf:TipoFactura>F1</sf:TipoFactura>
      <sf:DescripcionOperacion>Prestacion de servicios de consultoria</sf:DescripcionOperacion>
      <sf:Desglose>
        <sf:DetalleDesglose>
          <sf:Impuesto>01</sf:Impuesto>
          <sf:ClaveRegimen>01</sf:ClaveRegimen>
          <sf:CalificacionOperacion>S1</sf:CalificacionOperacion>
          <sf:TipoImpositivo>21</sf:TipoImpositivo>
          <sf:BaseImponibleOimporteNoSujeto>1000.00</sf:BaseImponibleOimporteNoSujeto>
          <sf:CuotaRepercutida>210.00</sf:CuotaRepercutida>
        </sf:DetalleDesglose>
      </sf:Desglose>
      <sf:CuotaTotal>210.00</sf:CuotaTotal>
      <sf:ImporteTotal>1210.00</sf:ImporteTotal>
      <sf:Encadenamiento>
        <sf:PrimerRegistro>S</sf:PrimerRegistro>
      </sf:Encadenamiento>
      <sf:SistemaInformatico>
        <sf:NombreRazon>Software Facturacion SL</sf:NombreRazon>
        <sf:NIF>A87654323</sf:NIF>
        <sf:NombreSistemaInformatico>FacturaPlus</sf:NombreSistemaInformatico>
        <sf:IdSistemaInformatico>01</sf:IdSistemaInformatico>
        <sf:Version>2.3.1</sf:Version>
        <sf:NumeroInstalacion>0001</sf:NumeroInstalacion>
        <sf:TipoUsoPosibleSoloVerifactu>S</sf:TipoUsoPosibleSoloVerifactu>
        <sf:TipoUsoPosibleMultiOT>N</sf:TipoUsoPosibleMultiOT>
        <sf:IndicadorMultiplesOT>N</sf:IndicadorMultiplesOT>
      </sf:SistemaInformatico>
      <sf:FechaHoraHusoGenRegistro>2026-03-31T12:00:00+02:00</sf:FechaHoraHusoGenRegistro>
      <sf:TipoHuella>01</sf:TipoHuella>
      <sf:Huella>E7852DB1EDE6F1A17F3878B9B8ED74EC7FD0B64871A73249255DDA4652151EB9</sf:Huella>
    </sf:RegistroAlta>
  </sf:RegistroFactura>
</sf:RegFactuSistemaFacturacion>
```

Footprint source string for this (first) record — note the empty `Huella=` segment because it is the `PrimerRegistro`:

```
IDEmisorFactura=B12345674&NumSerieFactura=2026/0001&FechaExpedicionFactura=31-03-2026&TipoFactura=F1&CuotaTotal=210.00&ImporteTotal=1210.00&Huella=&FechaHoraHusoGenRegistro=2026-03-31T12:00:00+02:00
```

SHA-256 of that exact UTF-8 string, hex uppercase, is the `<sf:Huella>` value shown above. The next invoice's `Encadenamiento/RegistroAnterior/Huella` will reference exactly this `Huella`. Normalisation transformations shown: issue date `2026-03-31` → `31-03-2026`; generation timestamp kept as ISO 8601 with timezone `2026-03-31T12:00:00+02:00` (CEST, mainland Spain having sprung forward on 2026-03-29); rate `21%` → `21`; amounts to 2 decimals with a dot separator.

---

## Validation checklist

- [ ] **Current VERI\*FACTU / SIF schema version** confirmed (`SuministroLR` / `RegistroFacturacionAlta`) and `IDVersion` correct
- [ ] Issuer `IDEmisorFactura` (NIF) valid; `NumSerieFactura` and `FechaExpedicionFactura` (dd-mm-yyyy) match the invoice
- [ ] `TipoFactura`, `CalificacionOperacion`, `ClaveRegimen`, `Impuesto` use valid codes from the AEAT lists
- [ ] Each `DetalleDesglose`: `CuotaRepercutida` = `BaseImponibleOimporteNoSujeto` × `TipoImpositivo` / 100 (2 decimals)
- [ ] `CuotaTotal` = Σ `CuotaRepercutida`; `ImporteTotal` = Σ bases + `CuotaTotal`; recomputed totals reconcile with the source (discrepancies flagged)
- [ ] `Encadenamiento` carries **exactly one** of `PrimerRegistro` (`S`) or `RegistroAnterior` (with the prior record's `IDEmisorFactura`, `NumSerieFactura`, `FechaExpedicionFactura`, `Huella`)
- [ ] `SistemaInformatico` fully populated (vendor `NombreRazon`/`NIF`, product name/ID, `Version`, `NumeroInstalacion`, use indicators)
- [ ] `FechaHoraHusoGenRegistro` is ISO 8601 with timezone offset
- [ ] `TipoHuella` = `01`; `Huella` is uppercase 64-hex-char SHA-256 of the concatenation string in the AEAT-fixed field order (with the empty `Huella=` segment for the first record)
- [ ] Records generated in strict issue order so the chain is unbroken; QR / "VERI\*FACTU" mark produced where applicable
- [ ] XML well-formed, every namespace prefix declared, validated against the official AEAT schema before sending

---

*Last updated: 2026-09-27 — verify the active VERI\*FACTU/SIF schema version, the hash concatenation rules, and AEAT submission requirements against the current specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Generate Facturae 3.2.2 e-Invoice XML (FACe)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `7002e985-bc93-40bb-85ea-9670a2778d21`

Convert invoice data into the Spanish Facturae 3.2.2 electronic-invoice XML used for B2G submission through the FACe general entry point (and B2B) — FileHeader/Batch totals, SellerParty/BuyerParty TaxIdentification, DIR3 AdministrativeCentres, TaxesOutputs IVA and InvoiceTotals, ready for XAdES signature

**Full skill instructions — Generate Facturae 3.2.2 e-Invoice XML (FACe):**

# Generate a Facturae 3.2.2 Electronic Invoice XML (FACe / B2B)

## Skill: Convert invoice data into the Facturae 3.2.2 XML

**Region:** Spain (España)
**Category:** E-invoicing — Facturae (FACe)
**Does:** Takes a Spanish invoice (seller, buyer, line items, taxes, totals) and produces the **Facturae v3.2.2** XML business payload, the structured electronic invoice used for B2G submission to public administrations through the FACe general entry point and increasingly for B2B exchange.
**Standard:** Facturae v3.2.2 (Ministerio de Hacienda / Ministerio de Asuntos Económicos y Transformación Digital)

> A valid Facturae file must be **signed with an XAdES electronic signature** (`ds:Signature`, enveloped, XAdES-EPES or higher policy) and must **validate against the official Facturae 3.2.2 XSD** before it can be uploaded to FACe. This skill produces the **unsigned business payload** only — the example below shows the invoice content; the signing step and any DIR3/FACe routing codes must be applied and verified separately.

---

## When this applies

- A Spanish issuer (autónomo or company, with NIF/CIF) raises an invoice and must deliver it electronically in Facturae format.
- **B2G:** invoicing a Spanish public administration — submission goes through **FACe** (Punto General de Entrada de Facturas Electrónicas), which requires the buyer's **DIR3** administrative centre codes (oficina contable, órgano gestor, unidad tramitadora).
- **B2B:** invoicing another business in Facturae format (e.g. under the obligations introduced by the Ley Crea y Crece). For pure B2B the `AdministrativeCentres` block is omitted.
- Excluded / not covered here: the XAdES signature itself, batch validation services, and the TicketBAI / VeriFactu regimes (separate skills).

---

## Input data required

| Input | → Facturae element |
|---|---|
| Schema version, modality (single/batch), issuer role | `FileHeader/SchemaVersion`, `Modality`, `InvoiceIssuerType` |
| Batch id, invoice count, currency, batch totals | `FileHeader/Batch/*` |
| Seller NIF/CIF, person type, residence | `SellerParty/TaxIdentification/*` |
| Seller legal name and address | `SellerParty/LegalEntity/CorporateName`, `.../AddressInSpain/*` |
| Buyer NIF/CIF, person type, residence | `BuyerParty/TaxIdentification/*` |
| Buyer legal name and address | `BuyerParty/LegalEntity/CorporateName`, `.../AddressInSpain/*` |
| Buyer DIR3 codes (B2G only) | `BuyerParty/.../AdministrativeCentres/AdministrativeCentre/{CentreCode, RoleTypeCode}` |
| Invoice number, series, document type, class | `InvoiceHeader/{InvoiceNumber, InvoiceSeriesCode, InvoiceDocumentType, InvoiceClass}` |
| Issue date, currency, language | `InvoiceIssueData/{IssueDate, InvoiceCurrencyCode, TaxCurrencyCode, LanguageName}` |
| Per-line description, qty, unit, unit price | `Items/InvoiceLine/{ItemDescription, Quantity, UnitOfMeasure, UnitPriceWithoutTax, TotalCost, GrossAmount}` |
| Tax type, rate, base, amount | `TaxesOutputs/Tax/{TaxTypeCode, TaxRate, TaxableBase/TotalAmount, TaxAmount/TotalAmount}` |
| Invoice totals | `InvoiceTotals/*` |
| Payment means and due date | `PaymentDetails/Installment/{InstallmentDueDate, InstallmentAmount, PaymentMeans}` |

**Missing required fields:** if the issuer NIF, buyer NIF, an amount, a tax rate, or (for B2G) a DIR3 code is absent or ambiguous, stop and ask. Do not invent identifiers, rates, or routing codes.

---

## Document structure

```
fe:Facturae
├── FileHeader
│   ├── SchemaVersion                     (3.2.2)
│   ├── Modality                          (I single | L batch)
│   ├── InvoiceIssuerType                 (EM emisor | RE receptor | TE tercero)
│   └── Batch
│       ├── BatchIdentifier               (series+number of the first invoice)
│       ├── InvoicesCount
│       ├── TotalInvoicesAmount/TotalAmount
│       ├── TotalOutstandingAmount/TotalAmount
│       ├── TotalExecutableAmount/TotalAmount
│       └── InvoiceCurrencyCode           (EUR)
├── Parties
│   ├── SellerParty
│   │   ├── TaxIdentification {PersonTypeCode, ResidenceTypeCode, TaxIdentificationNumber}
│   │   └── LegalEntity | Individual
│   │       └── CorporateName / (Name+FirstSurname), AddressInSpain {Address, PostCode, Town, Province, CountryCode}
│   └── BuyerParty
│       ├── TaxIdentification {PersonTypeCode, ResidenceTypeCode, TaxIdentificationNumber}
│       ├── (B2G) AdministrativeCentres
│       │   └── AdministrativeCentre {CentreCode (DIR3), RoleTypeCode 01/02/03, ...}
│       └── LegalEntity | Individual { ... }
└── Invoices
    └── Invoice                           (one per invoice in the batch)
        ├── InvoiceHeader {InvoiceNumber, InvoiceSeriesCode, InvoiceDocumentType, InvoiceClass}
        ├── InvoiceIssueData {IssueDate, InvoiceCurrencyCode, TaxCurrencyCode, LanguageName}
        ├── TaxesOutputs
        │   └── Tax {TaxTypeCode, TaxRate, TaxableBase/TotalAmount, TaxAmount/TotalAmount}
        ├── InvoiceTotals {TotalGrossAmount, TotalGrossAmountBeforeTaxes, TotalTaxOutputs,
        │                  TotalTaxesWithheld, InvoiceTotal, TotalOutstandingAmount, TotalExecutableAmount}
        ├── Items
        │   └── InvoiceLine {ItemDescription, Quantity, UnitOfMeasure, UnitPriceWithoutTax,
        │                    TotalCost, GrossAmount, TaxesOutputs/Tax}
        └── PaymentDetails/Installment {InstallmentDueDate, InstallmentAmount, PaymentMeans}
```

`AdministrativeCentres` is **mandatory for B2G** (FACe routing) and **omitted for B2B**. `TaxCurrencyCode` equals `InvoiceCurrencyCode` (EUR) for domestic invoices. The `ds:Signature` element is added at the end of the document by the XAdES signer and is not shown here.

---

## Source → Facturae field map

| From the source | → Facturae element |
|---|---|
| "Factura nº" / invoice number | `InvoiceHeader/InvoiceNumber` |
| Invoice series prefix | `InvoiceHeader/InvoiceSeriesCode` |
| Document kind (complete invoice) | `InvoiceHeader/InvoiceDocumentType` = `FC` |
| Invoice class (original) | `InvoiceHeader/InvoiceClass` = `OO` |
| Invoice date | `InvoiceIssueData/IssueDate` (YYYY-MM-DD) |
| Currency | `InvoiceIssueData/InvoiceCurrencyCode` = `EUR` |
| Seller CIF/NIF | `SellerParty/TaxIdentification/TaxIdentificationNumber` |
| Seller company name | `SellerParty/LegalEntity/CorporateName` |
| Seller address / CP / town / province | `SellerParty/LegalEntity/AddressInSpain/{Address, PostCode, Town, Province}` |
| Buyer CIF/NIF | `BuyerParty/TaxIdentification/TaxIdentificationNumber` |
| Buyer name | `BuyerParty/LegalEntity/CorporateName` |
| Buyer oficina contable (DIR3) | `AdministrativeCentre[RoleTypeCode=01]/CentreCode` |
| Buyer órgano gestor (DIR3) | `AdministrativeCentre[RoleTypeCode=02]/CentreCode` |
| Buyer unidad tramitadora (DIR3) | `AdministrativeCentre[RoleTypeCode=03]/CentreCode` |
| Line description | `InvoiceLine/ItemDescription` |
| Line quantity | `InvoiceLine/Quantity` |
| Unit of measure | `InvoiceLine/UnitOfMeasure` (`01` = units) |
| Net unit price | `InvoiceLine/UnitPriceWithoutTax` |
| Line net total | `InvoiceLine/TotalCost` and `InvoiceLine/GrossAmount` |
| VAT type / rate / base / amount (per line) | `InvoiceLine/TaxesOutputs/Tax/*` |
| VAT summary (whole invoice) | `Invoices/Invoice/TaxesOutputs/Tax/*` |
| Net total | `InvoiceTotals/TotalGrossAmountBeforeTaxes` |
| Output VAT total | `InvoiceTotals/TotalTaxOutputs` |
| Withholding total (IRPF) | `InvoiceTotals/TotalTaxesWithheld` |
| Invoice grand total | `InvoiceTotals/InvoiceTotal` |
| Amount due | `InvoiceTotals/TotalOutstandingAmount`, `TotalExecutableAmount` |
| Payment due date / method | `PaymentDetails/Installment/{InstallmentDueDate, PaymentMeans}` |

---

## Code tables

### InvoiceDocumentType

| Code | Meaning |
|---|---|
| `FC` | Factura completa (complete/ordinary invoice) |
| `FA` | Factura simplificada / abreviada (simplified invoice) |
| `AF` | Autofactura (self-billed invoice) |

### InvoiceClass

| Code | Meaning |
|---|---|
| `OO` | Original |
| `OR` | Original rectificativa (corrective original) |
| `OC` | Original recapitulativa (summary original) |
| `CO` | Copia del original |
| `CR` | Copia de la rectificativa |
| `CC` | Copia de la recapitulativa |

### TaxTypeCode

| Code | Meaning |
|---|---|
| `01` | IVA (impuesto sobre el valor añadido) |
| `02` | IPSI (Ceuta y Melilla) |
| `03` | IGIC (Canarias) |
| `04` | IRPF (retención / withholding) |
| `05` | Otro |

### PersonTypeCode

| Code | Meaning |
|---|---|
| `F` | Persona física (individual) |
| `J` | Persona jurídica (legal entity) |

### ResidenceTypeCode

| Code | Meaning |
|---|---|
| `R` | Residente en España |
| `U` | Residente en otro Estado miembro de la UE |
| `E` | Extranjero (resto del mundo) |

### PaymentMeans (selección)

| Code | Meaning |
|---|---|
| `01` | En efectivo (cash) |
| `02` | Recibo domiciliado (direct debit) |
| `04` | Transferencia (bank transfer) |
| `05` | Reposición (giro postal) |
| `13` | Cheque |
| `14` | Cheque nominativo |
| `16` | Tarjeta (card) |

### UnitOfMeasure (selección)

| Code | Meaning |
|---|---|
| `01` | Unidades (units) |
| `02` | Horas |
| `03` | Kilogramos |
| `04` | Litros |

---

## Calculation rules

- **Line net** (`TotalCost` = `GrossAmount`) = `Quantity` × `UnitPriceWithoutTax`, rounded to 2 decimals.
- **Line VAT** = line `TaxableBase/TotalAmount` × (`TaxRate` ÷ 100), rounded to 2 decimals.
- **Per-tax summary base** = sum of line taxable bases sharing the same `TaxTypeCode` + `TaxRate`; **summary VAT** = summary base × rate.
- `TotalGrossAmountBeforeTaxes` = sum of all line `GrossAmount` (net of tax), rounded to 2 decimals.
- `TotalTaxOutputs` = sum of all output `TaxAmount/TotalAmount` (IVA, IGIC, IPSI).
- `TotalTaxesWithheld` = sum of all withholding amounts (IRPF, TaxTypeCode `04`); `0.00` when none.
- **`InvoiceTotal`** = `TotalGrossAmountBeforeTaxes` + `TotalTaxOutputs` − `TotalTaxesWithheld`, rounded to 2 decimals.
- `TotalOutstandingAmount` and `TotalExecutableAmount` = `InvoiceTotal` minus any prior payments / withholdings already settled (here equal to `InvoiceTotal`).
- Batch totals (`TotalInvoicesAmount`, `TotalOutstandingAmount`, `TotalExecutableAmount` under `FileHeader/Batch`) = sums across all invoices in the batch.
- All amounts in EUR with **2 decimals**, period as the decimal separator, no thousands separator. Recompute every total from the lines; flag any mismatch with a printed total in the source.

---

## Worked example (end-to-end)

A Spanish consultancy (NIF **B12345674**) invoices the **Ayuntamiento de Ejemplo** (NIF **P1234567D**) for two service lines, single invoice (Modality `I`), 21 % IVA, EUR, B2G with DIR3 routing codes.

Intermediate figures:

- Line 1: 10 × 50.00 = **500.00** net.
- Line 2: 4 × 125.00 = **500.00** net.
- Net total (`TotalGrossAmountBeforeTaxes`) = 500.00 + 500.00 = **1000.00**.
- IVA 21 % on 1000.00 = **210.00** (`TotalTaxOutputs`).
- Withheld = **0.00**.
- `InvoiceTotal` = 1000.00 + 210.00 − 0.00 = **1210.00**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<fe:Facturae xmlns:fe="http://www.facturae.gob.es/formato/Versiones/Facturaev3_2_2.xml"
             xmlns:ds="http://www.w3.org/2000/09/xmldsig#">
  <FileHeader>
    <SchemaVersion>3.2.2</SchemaVersion>
    <Modality>I</Modality>
    <InvoiceIssuerType>EM</InvoiceIssuerType>
    <Batch>
      <BatchIdentifier>FRA2026-0042</BatchIdentifier>
      <InvoicesCount>1</InvoicesCount>
      <TotalInvoicesAmount>
        <TotalAmount>1210.00</TotalAmount>
      </TotalInvoicesAmount>
      <TotalOutstandingAmount>
        <TotalAmount>1210.00</TotalAmount>
      </TotalOutstandingAmount>
      <TotalExecutableAmount>
        <TotalAmount>1210.00</TotalAmount>
      </TotalExecutableAmount>
      <InvoiceCurrencyCode>EUR</InvoiceCurrencyCode>
    </Batch>
  </FileHeader>
  <Parties>
    <SellerParty>
      <TaxIdentification>
        <PersonTypeCode>J</PersonTypeCode>
        <ResidenceTypeCode>R</ResidenceTypeCode>
        <TaxIdentificationNumber>B12345674</TaxIdentificationNumber>
      </TaxIdentification>
      <LegalEntity>
        <CorporateName>Consultor&#237;a Ejemplo S.L.</CorporateName>
        <AddressInSpain>
          <Address>Calle Mayor 10, 2&#186; B</Address>
          <PostCode>28013</PostCode>
          <Town>Madrid</Town>
          <Province>Madrid</Province>
          <CountryCode>ESP</CountryCode>
        </AddressInSpain>
      </LegalEntity>
    </SellerParty>
    <BuyerParty>
      <TaxIdentification>
        <PersonTypeCode>J</PersonTypeCode>
        <ResidenceTypeCode>R</ResidenceTypeCode>
        <TaxIdentificationNumber>P1234567D</TaxIdentificationNumber>
      </TaxIdentification>
      <AdministrativeCentres>
        <AdministrativeCentre>
          <CentreCode>L01280001</CentreCode>
          <RoleTypeCode>01</RoleTypeCode>
          <Name>Intervenci&#243;n General</Name>
          <CentreDescription>Oficina contable</CentreDescription>
        </AdministrativeCentre>
        <AdministrativeCentre>
          <CentreCode>L01280002</CentreCode>
          <RoleTypeCode>02</RoleTypeCode>
          <Name>Concejal&#237;a de Hacienda</Name>
          <CentreDescription>&#211;rgano gestor</CentreDescription>
        </AdministrativeCentre>
        <AdministrativeCentre>
          <CentreCode>L01280003</CentreCode>
          <RoleTypeCode>03</RoleTypeCode>
          <Name>Servicio de Contrataci&#243;n</Name>
          <CentreDescription>Unidad tramitadora</CentreDescription>
        </AdministrativeCentre>
      </AdministrativeCentres>
      <LegalEntity>
        <CorporateName>Ayuntamiento de Ejemplo</CorporateName>
        <AddressInSpain>
          <Address>Plaza de la Constituci&#243;n 1</Address>
          <PostCode>28080</PostCode>
          <Town>Madrid</Town>
          <Province>Madrid</Province>
          <CountryCode>ESP</CountryCode>
        </AddressInSpain>
      </LegalEntity>
    </BuyerParty>
  </Parties>
  <Invoices>
    <Invoice>
      <InvoiceHeader>
        <InvoiceNumber>0042</InvoiceNumber>
        <InvoiceSeriesCode>FRA2026</InvoiceSeriesCode>
        <InvoiceDocumentType>FC</InvoiceDocumentType>
        <InvoiceClass>OO</InvoiceClass>
      </InvoiceHeader>
      <InvoiceIssueData>
        <IssueDate>2026-06-12</IssueDate>
        <InvoiceCurrencyCode>EUR</InvoiceCurrencyCode>
        <TaxCurrencyCode>EUR</TaxCurrencyCode>
        <LanguageName>es</LanguageName>
      </InvoiceIssueData>
      <TaxesOutputs>
        <Tax>
          <TaxTypeCode>01</TaxTypeCode>
          <TaxRate>21.00</TaxRate>
          <TaxableBase>
            <TotalAmount>1000.00</TotalAmount>
          </TaxableBase>
          <TaxAmount>
            <TotalAmount>210.00</TotalAmount>
          </TaxAmount>
        </Tax>
      </TaxesOutputs>
      <InvoiceTotals>
        <TotalGrossAmount>1000.00</TotalGrossAmount>
        <TotalGrossAmountBeforeTaxes>1000.00</TotalGrossAmountBeforeTaxes>
        <TotalTaxOutputs>210.00</TotalTaxOutputs>
        <TotalTaxesWithheld>0.00</TotalTaxesWithheld>
        <InvoiceTotal>1210.00</InvoiceTotal>
        <TotalOutstandingAmount>1210.00</TotalOutstandingAmount>
        <TotalExecutableAmount>1210.00</TotalExecutableAmount>
      </InvoiceTotals>
      <Items>
        <InvoiceLine>
          <ItemDescription>Consultor&#237;a t&#233;cnica &#8212; jornadas de an&#225;lisis</ItemDescription>
          <Quantity>10</Quantity>
          <UnitOfMeasure>01</UnitOfMeasure>
          <UnitPriceWithoutTax>50.00</UnitPriceWithoutTax>
          <TotalCost>500.00</TotalCost>
          <GrossAmount>500.00</GrossAmount>
          <TaxesOutputs>
            <Tax>
              <TaxTypeCode>01</TaxTypeCode>
              <TaxRate>21.00</TaxRate>
              <TaxableBase>
                <TotalAmount>500.00</TotalAmount>
              </TaxableBase>
              <TaxAmount>
                <TotalAmount>105.00</TotalAmount>
              </TaxAmount>
            </Tax>
          </TaxesOutputs>
        </InvoiceLine>
        <InvoiceLine>
          <ItemDescription>Redacci&#243;n de informe &amp; entrega final</ItemDescription>
          <Quantity>4</Quantity>
          <UnitOfMeasure>01</UnitOfMeasure>
          <UnitPriceWithoutTax>125.00</UnitPriceWithoutTax>
          <TotalCost>500.00</TotalCost>
          <GrossAmount>500.00</GrossAmount>
          <TaxesOutputs>
            <Tax>
              <TaxTypeCode>01</TaxTypeCode>
              <TaxRate>21.00</TaxRate>
              <TaxableBase>
                <TotalAmount>500.00</TotalAmount>
              </TaxableBase>
              <TaxAmount>
                <TotalAmount>105.00</TotalAmount>
              </TaxAmount>
            </Tax>
          </TaxesOutputs>
        </InvoiceLine>
      </Items>
      <PaymentDetails>
        <Installment>
          <InstallmentDueDate>2026-07-12</InstallmentDueDate>
          <InstallmentAmount>1210.00</InstallmentAmount>
          <PaymentMeans>04</PaymentMeans>
        </Installment>
      </PaymentDetails>
    </Invoice>
  </Invoices>
</fe:Facturae>
```

Normalisation transformations shown: `21%` → `TaxRate` `21.00`; `12/06/2026` → `IssueDate` `2026-06-12`; "transferencia" → `PaymentMeans` `04`; "unidades" → `UnitOfMeasure` `01`; the literal ampersand in "informe & entrega" escaped as `&amp;`. The signed file adds a single enveloped `ds:Signature` before `</fe:Facturae>`.

---

## Validation checklist

- [ ] Schema version `3.2.2`; root namespace `http://www.facturae.gob.es/formato/Versiones/Facturaev3_2_2.xml`
- [ ] `Modality` (`I`/`L`) and `InvoiceIssuerType` (`EM`/`RE`/`TE`) set; `Batch` totals equal the sum of all invoices
- [ ] Seller and buyer `TaxIdentificationNumber` (NIF/CIF) present and valid; `PersonTypeCode` and `ResidenceTypeCode` correct
- [ ] **B2G:** `AdministrativeCentres` includes the three DIR3 codes (RoleTypeCode `01` oficina contable, `02` órgano gestor, `03` unidad tramitadora); **B2B:** block omitted
- [ ] `InvoiceDocumentType` / `InvoiceClass` match the invoice kind (e.g. `FC` / `OO`)
- [ ] Per-line `TotalCost` = `GrossAmount` = `Quantity` × `UnitPriceWithoutTax`; per-line VAT = base × rate
- [ ] Summary `TaxesOutputs` bases/amounts equal the sum of the matching line taxes
- [ ] `InvoiceTotal` = `TotalGrossAmountBeforeTaxes` + `TotalTaxOutputs` − `TotalTaxesWithheld`; `TotalOutstandingAmount`/`TotalExecutableAmount` reconcile
- [ ] All amounts EUR, 2 decimals, period decimal separator; literal `&` escaped as `&amp;`
- [ ] Document is **well-formed**, validates against the official Facturae 3.2.2 **XSD**, and is **signed with XAdES** before upload to FACe

---

*Last updated: 2026-09-27 — verify the active Facturae schema version, FACe/DIR3 codes, and signature policy against the current specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Modelo 303 VAT Return

**Type:** Skill  
**Region:** spain  
**Skill ID:** `2e17e516-0371-43f2-a648-6e5c179a1f68`

Convert a VAT ledger into the AEAT Modelo 303 periodic VAT self-assessment box (casillas) dataset — IVA devengado by rate, intra-EU and reverse-charge boxes, deductible input VAT, resultado a ingresar/compensar/devolver, and SII reconciliation

**Full skill instructions — Build the Modelo 303 VAT Return:**

# Build the Modelo 303 VAT Return

## Skill: Convert bookkeeping VAT figures into the Modelo 303 casillas dataset

**Region:** Spain (España)
**Category:** VAT — IVA (Modelo 303, autoliquidación periódica del IVA)
**Does:** Takes a period's VAT-relevant transactions (IVA devengado y soportado) and produces a strictly-valid **JSON object keyed by the official Modelo 303 casillas (box numbers)** — IVA devengado by rate, intracomunitarias / inversión del sujeto pasivo, recargo de equivalencia, IVA deducible, resultado del régimen general (casilla 46) and resultado de la liquidación (casilla 71) — ready to key into the AEAT form or presentation file.
**Standard:** AEAT Modelo 303 (Orden HAC vigente; autoliquidación del Impuesto sobre el Valor Añadido)

> This skill produces the **box-by-box dataset** a user transcribes into the AEAT Modelo 303 (Sede Electrónica form, the *predeclaración* / fichero, or a tax-software import). It is not a signed presentation by itself. The casilla numbering follows the current official model; confirm the active box layout (it changes most years) and any régimen-specific annexes before filing. SII filers must still file the 303 — but the AEAT pre-fills the *Libros registro*; reconcile every box against the SII ledgers.

---

## When this applies

- Any taxable person (empresario o profesional) under the **régimen general** (or simplified-with-general activity) of Spanish IVA who must self-assess output and input VAT for a settlement period.
- **Period (casilla equivalent in the header):** monthly (filers in REDEME, large companies > €6,010,121.04, VAT groups) or quarterly (everyone else). Quarterly periods are `1T`–`4T`; monthly are `01`–`12`.
- **Deadlines:** quarterly — by the 20th of April, July, October, and (4T) **30 January**; monthly — by the 30th of the following month (January's return by the last day of February; December's by 30 January). Domiciled direct-debit payment closes 5 days earlier (the 15th / 25th).
- Excluded: taxpayers wholly under régimen simplificado (Modelo 303 simplificado / 322 for VAT groups), recargo-de-equivalencia retailers with no general activity (they do not file 303 for that activity), and anyone reporting EC sales (those go on **Modelo 349**, reconciled here).

---

## Conversion procedure

1. **Read the source.** Accept a trial balance / VAT ledger export (CSV/JSON), the SII *Libros registro* aggregates, or pasted period totals. Identify, per VAT rate, the taxable base (base imponible) and output VAT (cuota) for sales, and the deductible input VAT (cuota soportada) for purchases.
2. **Extract fields.** Pull bases and cuotas split by rate (21 / 10 / 4 %), by operation type (interior, adquisiciones intracomunitarias, inversión del sujeto pasivo, importaciones), recargo de equivalencia amounts, and any quota a compensar carried from prior periods. If a base or rate is missing or ambiguous, **ask** — never invent a figure.
3. **Normalize.** Amounts in EUR, dot decimal, 2 decimals, no thousands separator. Period code to `1T`–`4T` or `01`–`12`. Year to `yyyy`. NIF uppercased, no spaces.
4. **Classify each base into its casilla.** Use the *Source → Casilla map* and *Code tables* below. Régimen general devengado occupies bases 01/04/07, pre-printed tipos 02/05/08 and cuotas 03/06/09 for the three current rates (4 / 10 / 21 %); adquisiciones intracom 10–11; ISP 12–13; modificaciones 14–15; recargo de equivalencia 16–24 (modificaciones 25–26); importaciones (con IVA diferido) deductible boxes.
5. **Compute.** Recompute every cuota = base × tipo (2dp). Sum devengado (casilla 27), sum deducible (casilla 45), derive régimen general result **casilla 46 = 27 − 45**, then the liquidation **casilla 71**. Never copy a printed cuota — recompute and flag mismatches.
6. **Determine the result type.** From casilla 71: positive → *a ingresar*; if claiming refund in the last period → *a devolver* (casilla 73); otherwise carry as *a compensar* (casilla 87/88 cuota a compensar).
7. **Emit the JSON** keyed by casilla (see *Document structure* and the worked example) and **validate** against the checklist.

---

## Source → Casilla map

| From the source | → Modelo 303 casilla |
|---|---|
| Base de operaciones interiores al 21 % | `07` (base), `08` (tipo, pre-printed), `09` (cuota) |
| Base de operaciones interiores al 10 % | `04` (base), `05` (tipo, pre-printed), `06` (cuota) |
| Base de operaciones interiores al 4 % | `01` (base), `02` (tipo, pre-printed), `03` (cuota) |
| Base recargo de equivalencia 5,2 % | `22` (base), `23` (tipo), `24` (cuota) |
| Base recargo de equivalencia 1,4 % | `19` (base), `20` (tipo), `21` (cuota) |
| Base recargo de equivalencia 0,5 % | `16` (base), `17` (tipo), `18` (cuota) |
| Adquisiciones intracomunitarias de bienes y servicios | `10` (base), `11` (cuota) |
| Otras operaciones con inversión del sujeto pasivo | `12` (base), `13` (cuota) |
| Modificación bases y cuotas (devengado) | `14` (base), `15` (cuota) |
| Modificación bases y cuotas del recargo de equivalencia | `25` (base), `26` (cuota) |
| **Total cuota devengada** (Σ 03+06+09+11+13+15+18+21+24+26) | `27` |
| Cuotas soportadas operaciones interiores corrientes | base `28`, cuota `29` |
| Cuotas soportadas operaciones interiores bienes de inversión | base `30`, cuota `31` |
| Cuotas soportadas importaciones de bienes corrientes | base `32`, cuota `33` |
| Cuotas soportadas importaciones bienes de inversión | base `34`, cuota `35` |
| Adquisiciones intracomunitarias corrientes (deducible) | base `36`, cuota `37` |
| Adquisiciones intracomunitarias bienes de inversión (deducible) | base `38`, cuota `39` |
| Rectificación de deducciones | base `40`, cuota `41` |
| Compensaciones régimen especial agricultura/ganadería/pesca | `42` |
| Regularización bienes de inversión | `43` |
| Regularización por aplicación del % definitivo de prorrata | `44` |
| **Total a deducir** (Σ 29+31+33+35+37+39+41+42+43+44) | `45` |
| **Resultado régimen general** (`27` − `45`) | `46` |
| **Suma de resultados** (`46` + régimen simplificado result + regularizaciones `76`) | `64` |
| % atribuible a la Administración del Estado (100 when the taxpayer files only with the State, i.e. no foral-territory share) | `65` |
| Atribuible a la Administración del Estado (`64` × `65` / 100) | `66` |
| **Resultado de la liquidación** (from `66`, adjusted for the remaining liquidation boxes, e.g. cuotas a compensar applied `78`) | `71` |
| Cuotas a compensar de periodos anteriores | `78` |
| Resultado de la liquidación menos compensación | `87`/`88` |
| Importe a ingresar / a devolver / a compensar | `69`/`72`/`73` group |

> Casilla numbers above follow the current official Modelo 303. Boxes `59`–`61` cover operaciones no sujetas / exportaciones / entregas intracom informativas; boxes `64`–`71` and `74`–`88` handle the final settlement (resultado, compensación, devolución). Always check the active form, since several boxes have shifted across recent versions (recargo at 5,2/1,4/0,5 % since 2012).

---

## Document structure

The deliverable is one JSON object. Top-level keys group the casillas:

```
{
  "modelo": "303",
  "identificacion": { ejercicio, periodo, nif, razonSocial, tipoDeclaracion },
  "ivaDevengado": {                       // régimen general output VAT
    "01"..."09",                          // interior 4 / 10 / 21 % (base, tipo, cuota)
    "10","11","12","13",                  // intracom + inversión sujeto pasivo
    "14","15",                            // modificaciones
    "16"..."24","25","26",                // recargo de equivalencia 0,5 / 1,4 / 5,2 % + modificaciones
    "27"                                  // total cuota devengada
  },
  "ivaDeducible": {                        // input VAT
    "28"..."44",                          // soportadas interiores / importaciones / intracom / regularizaciones
    "45"                                  // total a deducir
  },
  "resultado": {
    "46",                                 // régimen general (27 − 45)
    "64"..."68",                          // suma de resultados (64), % y cuota atribuible al Estado (65, 66), otras casillas de liquidación
    "69","71",                            // resultado liquidación
    "78","87","88",                       // compensación
    "tipoResultado"                       // "I" a ingresar | "C" a compensar | "D" a devolver
  },
  "reconciliacionSII": { devengadoLibroEmitidas, soportadoLibroRecibidas }
}
```

Mandatory: `identificacion`, `ivaDevengado.27`, `ivaDeducible.45`, `resultado.46`, `resultado.71`, `resultado.tipoResultado`. The `reconciliacionSII` block is informative (for SII filers).

---

## Code tables

### Tipo de declaración (header)

| Code | Meaning |
|---|---|
| `I` | Ingreso (a ingresar — payment due) |
| `D` | Devolución (a devolver — refund requested, last period) |
| `C` | Compensación (a compensar — carry the credit forward) |
| `N` | Sin actividad / resultado cero |
| `U` | Domiciliación del ingreso (direct debit) |
| `G` | Solicitud de aplazamiento / fraccionamiento |

### Periodo

| Code | Meaning |
|---|---|
| `1T`–`4T` | Quarterly settlement periods (filers not in REDEME) |
| `01`–`12` | Monthly settlement periods (REDEME, large companies, VAT groups) |

### Tipos impositivos vigentes (régimen general)

| Tipo | Casillas (base / cuota) |
|---|---|
| `21` % | `07` / `09` (tipo `08`) |
| `10` % | `04` / `06` (tipo `05`) |
| `4` % | `01` / `03` (tipo `02`) |
| `0` % | exempt / non-subject → informativas `59`–`61`, not `01`–`09` |

### Tipos de recargo de equivalencia

| Recargo | Aplica al tipo IVA | Casillas (base / cuota) |
|---|---|---|
| `5,2` % | 21 % | `22` / `24` (tipo `23`) |
| `1,4` % | 10 % | `19` / `21` (tipo `20`) |
| `0,5` % | 4 % | `16` / `18` (tipo `17`) |

---

## Calculation rules

- **Cuota por tipo** = base imponible × tipo, rounded to 2 decimals. (`1000.00 × 21 % = 210.00`.)
- **Recargo de equivalencia** = base × tipo de recargo, 2dp. (Only when supplying a retailer under recargo.)
- **Total cuota devengada (casilla 27)** = Σ of all output cuotas (03+06+09 + intracom 11 + ISP 13 + modificaciones 15 + recargos 18+21+24 + modificaciones del recargo 26).
- **Total a deducir (casilla 45)** = Σ of all deductible cuotas (29+31+33+35+37+39 + 41 + 42 + 43 + 44).
- **Resultado régimen general (casilla 46)** = `27` − `45`.
- **Suma de resultados (casilla 64)** = `46` (+ régimen simplificado result, + regularizaciones `76`); **atribuible a la Administración del Estado (casilla 66)** = `64` × `65` / 100, with `65` = 100 when the taxpayer files only with the State (no foral-territory share). **Resultado de la liquidación (casilla 71)** derives from `66` (− cuotas a compensar de periodos anteriores applied in `78`). With only general activity, a 100 % state share and a carry-forward credit: `71` = `46` − `78`.
- **Result type:** `71` > 0 → *a ingresar* (`69`/`71` to casilla **71/72** "Resultado"); `71` < 0 and last period → *a devolver* (casilla **73**); `71` < 0 mid-year → *a compensar* (casilla **87/88**).
- **Prorrata:** if deduction is partial, apply the deduction percentage before populating cuotas deducibles, and regularize in casilla `44` with the definitive percentage at year-end.
- **SII reconciliation:** Σ CuotaRepercutida (Libro Facturas Emitidas) should equal the interior output cuotas (03+06+09), and Σ CuotaRecargoEquivalencia the recargos (18+21+24); intracom / ISP output cuotas (11, 13) come from invoices received, so they sit in the Libro Facturas Recibidas, whose Σ CuotaDeducible should equal the deducible cuotas (45). Flag any divergence.
- Always recompute; never copy a printed cuota. Amounts in EUR, dot decimal, 2dp.

---

## Worked example (end-to-end)

**Tecnología Norte SL**, NIF `B12345674`, quarterly filer, period **3T 2026**. During the quarter:

- Domestic sales: base `30000.00` at 21 % → cuota `6300.00`.
- One intra-EU acquisition of goods: base `5000.00`, self-assessed output VAT at 21 % `1050.00` (and the same amount deductible).
- Deductible input VAT on domestic running expenses: base `8000.00`, cuota `1680.00`.
- Deductible input VAT on the intra-EU acquisition: `1050.00`.
- Carry-forward credit from 2T: `0.00`.

### After extraction + normalization (intermediate)

| Concept | Base | Tipo | Cuota |
|---|---|---|---|
| Ventas interiores | 30000.00 | 21 % | 6300.00 |
| Adquisición intracom (devengado) | 5000.00 | 21 % | 1050.00 |
| Soportado interior corriente | 8000.00 | 21 % | 1680.00 |
| Intracom deducible | 5000.00 | 21 % | 1050.00 |

Devengada (27) = 6300.00 + 1050.00 = `7350.00`. Deducible (45) = 1680.00 + 1050.00 = `2730.00`. Régimen general (46) = 7350.00 − 2730.00 = `4620.00`. Liquidación (71) = `4620.00` → *a ingresar*.

### Output — Modelo 303 casillas (JSON)

```json
{
  "modelo": "303",
  "identificacion": {
    "ejercicio": "2026",
    "periodo": "3T",
    "nif": "B12345674",
    "razonSocial": "Tecnología Norte SL",
    "tipoDeclaracion": "I"
  },
  "ivaDevengado": {
    "01": 0.00,
    "02": 4.00,
    "03": 0.00,
    "04": 0.00,
    "05": 10.00,
    "06": 0.00,
    "07": 30000.00,
    "08": 21.00,
    "09": 6300.00,
    "10": 5000.00,
    "11": 1050.00,
    "12": 0.00,
    "13": 0.00,
    "14": 0.00,
    "15": 0.00,
    "27": 7350.00
  },
  "ivaDeducible": {
    "28": 8000.00,
    "29": 1680.00,
    "30": 0.00,
    "31": 0.00,
    "36": 5000.00,
    "37": 1050.00,
    "40": 0.00,
    "41": 0.00,
    "42": 0.00,
    "43": 0.00,
    "44": 0.00,
    "45": 2730.00
  },
  "resultado": {
    "46": 4620.00,
    "64": 4620.00,
    "65": 100.00,
    "66": 4620.00,
    "69": 4620.00,
    "71": 4620.00,
    "78": 0.00,
    "87": 4620.00,
    "88": 0.00,
    "tipoResultado": "I"
  },
  "reconciliacionSII": {
    "devengadoLibroEmitidas": 6300.00,
    "soportadoLibroRecibidas": 2730.00,
    "nota": "Las adquisiciones intracomunitarias (1050.00 devengado y deducible) se reportan en el Libro de Facturas Recibidas y en el Modelo 349."
  }
}
```

Normalisations shown: rate `21%` → tipo `21`; amounts `30.000,00 €` → `30000.00` (dot decimal, 2dp); period `tercer trimestre` → `3T`; cuotas recomputed (`30000.00 × 21 % = 6300.00`); casilla 27 = Σ devengado, casilla 45 = Σ deducible, casilla 46 = `27 − 45`, casilla 71 carried to 46 with no prior credit; `tipoDeclaracion` `I` because `71 > 0`. Box `65` ("% atribuible a la Administración del Estado") is `100.00` for a taxpayer that files only with the State (no foral-territory share), so `66` = `64` × `65` / 100 = `64` = `46`. `soportadoLibroRecibidas` = `1680.00` domestic + `1050.00` intracom = `2730.00` (= casilla 45); `devengadoLibroEmitidas` = `6300.00` (= casilla 09).

---

## Validation checklist

- [ ] All bases and rates extracted; AI asked about anything missing or ambiguous (no invented bases, cuotas, or NIF)
- [ ] Period code correct (`1T`–`4T` quarterly or `01`–`12` monthly) and matches the filer's regime
- [ ] Each base routed to the correct casilla by rate and operation type (interior 01/04/07, intracom 10/11, ISP 12/13, recargo 16–24)
- [ ] Every cuota recomputed = base × tipo (2dp); printed cuotas not blindly copied
- [ ] Casilla `27` = Σ output cuotas; casilla `45` = Σ deductible cuotas
- [ ] Casilla `46` = `27` − `45`; casilla `71` derived correctly (incl. carry-forward `78` if any)
- [ ] `tipoResultado` consistent with sign of `71` (I a ingresar / D a devolver / C a compensar); devolución only in the last period
- [ ] Prorrata / regularización applied where deduction is partial (casilla `44`)
- [ ] Adquisiciones intracomunitarias also reported on **Modelo 349**; SII ledger totals reconcile with devengado/deducible
- [ ] Amounts in EUR, dot decimal, 2dp, no thousands separator
- [ ] Filed by the statutory deadline (20th of month / 30 January for 4T) and box layout checked against the current official Modelo 303

---

*Last updated: 2026-09-27 — verify the current Modelo 303 casilla layout, vigent tipos impositivos and recargos, and AEAT filing deadlines against the official Orden ministerial and Sede Electrónica before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Modelo 349 EC Sales List

**Type:** Skill  
**Region:** spain  
**Skill ID:** `73e4b727-9055-46da-9919-4ceea0a835bf`

Convert intra-EU transactions into the AEAT Modelo 349 recapitulative statement XML — clave de operación keys (E/A/T/S/I), per-counterparty NIF-IVA rows, periodo and rectificaciones, and Modelo 303 reconciliation

**Full skill instructions — Build the Modelo 349 EC Sales List:**

# Build the Modelo 349 EC Sales List into AEAT XML

## Skill: Convert intra-EU transaction records into the Modelo 349 presentation XML

**Region:** Spain (España)
**Category:** VAT — IVA (Modelo 349, declaración recapitulativa de operaciones intracomunitarias)
**Does:** Takes a period's intra-EU supplies and acquisitions of goods and services and produces the **AEAT Modelo 349 presentation XML** — one `Declarado` row per counterparty and operation key (clave de operación) carrying the VIES NIF-IVA and the importe, plus rectificaciones — the EC Sales List that reconciles with the Modelo 303 intracom boxes.
**Standard:** AEAT Modelo 349 — declaración recapitulativa (Orden EHA/769/2010 y modificaciones; presentación telemática XML por Servicio Web / formulario)

> This XML is the **telematic presentation body** of the Modelo 349 recapitulative statement, not a standalone document deposited anywhere. The AI builds and totals the rows; the taxpayer must validate each counterparty's NIF-IVA against **VIES**, confirm the period and clave, and submit through the AEAT Sede Electrónica with an electronic certificate. Element names and the period regime depend on the active design — verify against the current *diseño de registro del Modelo 349* before sending.

---

## When this applies

- Any taxpayer who performs **intra-Community operations** (entregas/adquisiciones de bienes, prestaciones/adquisiciones de servicios B2B, ventas en consigna, operaciones triangulares) must file the Modelo 349 listing each EU counterparty by their VIES VAT number.
- **Period:** monthly as a rule; quarterly if intra-EU supplies of goods did not exceed €50,000 in the quarter or the four previous quarters; annual only in the limited legacy cases. Deadline: by the **20th** of the following month/quarter (4T and December by **30 January**).
- This is informative — it carries **no payment**. The amounts must reconcile with the Modelo 303 intra-EU boxes and the SII ledgers.
- Excluded: domestic operations, exports/imports to non-EU (those are exportaciones/DUA, not 349), and B2C distance sales (no VIES counterparty), which are declared under the **OSS/IOSS** one-stop-shop (Modelo 369) and never on the 349.

---

## Filing procedure

1. **Read the source.** Accept a VAT ledger export, the SII intra-EU aggregates, an invoice CSV/JSON, or pasted totals. Identify each intra-EU operation: counterparty country + NIF-IVA, the operation type, the period amount, and whether it is a correction.
2. **Extract fields.** For each counterparty + clave combination capture: counterparty name, NIF comunitario (country prefix + number), clave de operación, and the period importe. For rectificaciones also capture the original period (ejercicio + periodo) and the original declared amount. Missing or unverifiable NIF-IVA → **ask**, do not guess.
3. **Normalize.** Aggregate all invoices for the same counterparty + same clave into a single row (one `Declarado` per counterparty/clave). Amounts in EUR, integer or 2-decimal per the design (dot decimal, no thousands separator). NIF-IVA uppercased, country prefix kept (e.g. `FR`, `DE`).
4. **Classify the clave.** Map each operation to its clave de operación (E, A, T, S, I, M, H…) using the code table.
5. **Build the rows.** Emit one `Declarado` per counterparty/clave; emit `Rectificacion` rows for corrections to prior periods.
6. **Total and reconcile.** Sum the importes into the resumen; reconcile entregas (E) with Modelo 303 box for entregas intracomunitarias and adquisiciones (A) with the intracom acquisition boxes. Validate against the checklist.

---

## Source → Modelo 349 field map

| From the source | → Target element / field |
|---|---|
| Declarant NIF | `Declarante/NIFDeclarante` |
| Declarant name | `Declarante/NombreRazon` |
| Exercise (year) | `Declarante/Ejercicio` |
| Period (01–12 / 1T–4T / 0A) | `Declarante/Periodo` |
| Counterparty country prefix + VAT number | `Declarado/NIFOperadorIntracomunitario` |
| Counterparty name | `Declarado/NombreRazon` |
| Operation key | `Declarado/ClaveOperacion` |
| Period amount (base) | `Declarado/BaseImponible` |
| Triangular operation flag | `Declarado/OperacionIntracomTriangular` |
| — for a correction: counterparty VAT number | `Rectificacion/NIFOperadorIntracomunitario` |
| — counterparty name | `Rectificacion/NombreRazon` |
| — operation key | `Rectificacion/ClaveOperacion` |
| — original year | `Rectificacion/EjercicioRectificado` |
| — original period | `Rectificacion/PeriodoRectificado` |
| — corrected (new) amount | `Rectificacion/BaseImponible` |
| — previously declared amount | `Rectificacion/BaseImponibleAnterior` |
| Total counterparties declared | `Resumen/NumeroOperadores` |
| Total of all importes | `Resumen/ImporteOperaciones` |

Every required output field appears above. Repeat `Declarado` once per counterparty/clave and `Rectificacion` once per corrected prior-period row.

---

## Document structure

```
Modelo349
├── Declarante                         (header — once per declaration)
│   ├── NIFDeclarante
│   ├── NombreRazon
│   ├── Ejercicio                      (yyyy)
│   ├── Periodo                        (01–12 | 1T–4T | 0A annual)
│   └── Telefono / PersonaContacto     (optional)
├── Declarados                         (current-period operations)
│   └── Declarado                      (one per counterparty + clave, repeatable)
│       ├── NIFOperadorIntracomunitario  (country prefix + VIES number)
│       ├── NombreRazon
│       ├── ClaveOperacion             (E, A, T, S, I, M, H…)
│       └── BaseImponible
├── Rectificaciones                    (corrections to prior periods, optional)
│   └── Rectificacion                  (repeatable)
│       ├── NIFOperadorIntracomunitario
│       ├── NombreRazon
│       ├── ClaveOperacion
│       ├── EjercicioRectificado
│       ├── PeriodoRectificado
│       ├── BaseImponible              (new amount)
│       └── BaseImponibleAnterior      (previously declared)
└── Resumen
    ├── NumeroOperadores               (count of Declarado rows)
    └── ImporteOperaciones             (Σ BaseImponible)
```

A row may also carry `OperacionIntracomTriangular` to flag a triangular operation. Keys `M`/`H` cover deliveries following exempt importations (`H` when made by the fiscal representative); B2C distance sales are not reported on the 349 and go under the OSS (Modelo 369).

---

## Code tables

### Clave de operación

| Code | Meaning |
|---|---|
| `E` | Entregas intracomunitarias de bienes (intra-EU supplies of goods) |
| `A` | Adquisiciones intracomunitarias de bienes (intra-EU acquisitions of goods) |
| `T` | Entregas en otro Estado miembro subsiguientes a adquisiciones intracom exentas en operación triangular |
| `S` | Prestaciones intracomunitarias de servicios (services supplied) |
| `I` | Adquisiciones intracomunitarias de servicios (services received) |
| `M` | Entregas de bienes posteriores a importaciones exentas |
| `H` | Entregas de bienes posteriores a importaciones exentas efectuadas por el representante fiscal |
| `R` | Transferencias de bienes en el marco de acuerdos de ventas en consigna (call-off stock — envío) |
| `D` | Devoluciones de bienes desde acuerdos de ventas en consigna |
| `C` | Sustituciones del destinatario en acuerdos de ventas en consigna |

### Periodo

| Code | Meaning |
|---|---|
| `01`–`12` | Monthly period (default obligation) |
| `1T`–`4T` | Quarterly period (intra-EU goods ≤ €50,000 in the quarter and previous four) |
| `0A` | Annual (legacy, limited cases) |

### NIF comunitario (country prefix examples)

| Prefix | Member State |
|---|---|
| `ES` | España |
| `FR` | France |
| `DE` | Germany |
| `IT` | Italy |
| `PT` | Portugal |
| `NL` | Netherlands |

Each `NIFOperadorIntracomunitario` is the country prefix immediately followed by the national VAT number, validated against VIES.

---

## Calculation rules

- **Row aggregation:** sum every invoice for the same counterparty + same clave into one `BaseImponible` for the period (do not list invoices individually).
- **`Resumen/ImporteOperaciones`** = Σ of all `Declarado/BaseImponible` across rows, 2 decimals.
- **`Resumen/NumeroOperadores`** = count of `Declarado` rows (each distinct counterparty/clave).
- **Rectificación:** the row carries the **corrected total** in `BaseImponible` and the **previously declared total** in `BaseImponibleAnterior`; the net effect is `BaseImponible − BaseImponibleAnterior`.
- **303 reconciliation:** Σ clave `E` should equal the Modelo 303 *entregas intracomunitarias de bienes y servicios* box; Σ clave `A` should equal the *adquisiciones intracomunitarias* base (303 box 10/group); Σ `S` / `I` reconcile with the corresponding service boxes. Flag any divergence.
- Amounts in EUR, dot decimal, 2dp, no thousands separator. Never copy a printed total — recompute every sum.

---

## Worked example (end-to-end)

### Input — March 2026 intra-EU operations (pasted)

```
Declarante: Comercial Ejemplo SL   NIF: B12345674
Ejercicio 2026, periodo 03 (mensual)

Operaciones del periodo:
  - Venta de mercaderías a MAISON DUPONT (FR, NIF FR11123456782): 2 facturas, 12.000,00 € + 8.000,00 €  → entrega intracom de bienes
  - Compra de componentes a BAUTEILE GMBH (DE, NIF DE811234565): 1 factura 5.000,00 €  → adquisición intracom de bienes
  - Servicios de consultoría prestados a ROSSI SRL (IT, NIF IT12345670017): 3.000,00 €  → prestación intracom de servicios

Rectificación de febrero 2026:
  - MAISON DUPONT (FR11123456782), clave E: declarado 10.000,00 €, importe correcto 9.000,00 €
```

### After extraction + normalization (intermediate)

```
Declarado rows (aggregated by counterparty + clave):
  FR11123456782  MAISON DUPONT   clave E   12000.00 + 8000.00 = 20000.00
  DE811234565    BAUTEILE GMBH   clave A   5000.00
  IT12345670017  ROSSI SRL       clave S   3000.00

Rectificacion rows:
  FR11123456782  MAISON DUPONT   clave E   ejercicio 2026 periodo 02
                 BaseImponible 9000.00 / BaseImponibleAnterior 10000.00

Resumen: NumeroOperadores = 3 ; ImporteOperaciones = 20000.00 + 5000.00 + 3000.00 = 28000.00
```

### Output — Modelo 349 presentation XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Modelo349>
  <Declarante>
    <NIFDeclarante>B12345674</NIFDeclarante>
    <NombreRazon>Comercial Ejemplo SL</NombreRazon>
    <Ejercicio>2026</Ejercicio>
    <Periodo>03</Periodo>
  </Declarante>
  <Declarados>
    <Declarado>
      <NIFOperadorIntracomunitario>FR11123456782</NIFOperadorIntracomunitario>
      <NombreRazon>MAISON DUPONT</NombreRazon>
      <ClaveOperacion>E</ClaveOperacion>
      <BaseImponible>20000.00</BaseImponible>
    </Declarado>
    <Declarado>
      <NIFOperadorIntracomunitario>DE811234565</NIFOperadorIntracomunitario>
      <NombreRazon>BAUTEILE GMBH</NombreRazon>
      <ClaveOperacion>A</ClaveOperacion>
      <BaseImponible>5000.00</BaseImponible>
    </Declarado>
    <Declarado>
      <NIFOperadorIntracomunitario>IT12345670017</NIFOperadorIntracomunitario>
      <NombreRazon>ROSSI SRL</NombreRazon>
      <ClaveOperacion>S</ClaveOperacion>
      <BaseImponible>3000.00</BaseImponible>
    </Declarado>
  </Declarados>
  <Rectificaciones>
    <Rectificacion>
      <NIFOperadorIntracomunitario>FR11123456782</NIFOperadorIntracomunitario>
      <NombreRazon>MAISON DUPONT</NombreRazon>
      <ClaveOperacion>E</ClaveOperacion>
      <EjercicioRectificado>2026</EjercicioRectificado>
      <PeriodoRectificado>02</PeriodoRectificado>
      <BaseImponible>9000.00</BaseImponible>
      <BaseImponibleAnterior>10000.00</BaseImponibleAnterior>
    </Rectificacion>
  </Rectificaciones>
  <Resumen>
    <NumeroOperadores>3</NumeroOperadores>
    <ImporteOperaciones>28000.00</ImporteOperaciones>
  </Resumen>
</Modelo349>
```

Normalisations shown: the two MAISON DUPONT invoices aggregated into one `E` row (`12000.00 + 8000.00 = 20000.00`); amounts `12.000,00 €` → `12000.00` (dot decimal, 2dp); NIF-IVA kept with country prefix (`FR11123456782`); operation types mapped to claves (`E`, `A`, `S`); the February correction emitted as a `Rectificacion` carrying the new total `9000.00` and the prior `10000.00`; resumen recomputed (`NumeroOperadores = 3`, `ImporteOperaciones = 28000.00`). Clave `E` total (`20000.00`) reconciles with the Modelo 303 entregas intracomunitarias box; clave `A` (`5000.00`) with the adquisiciones intracom box.

---

## Validation checklist

- [ ] All counterparties and amounts extracted; AI asked about anything missing or ambiguous (no invented NIF-IVA or importes)
- [ ] Every `NIFOperadorIntracomunitario` carries the country prefix and is validated against **VIES**
- [ ] One `Declarado` row per counterparty + clave; multiple invoices aggregated into a single `BaseImponible`
- [ ] `ClaveOperacion` is a valid key (E, A, T, S, I, M, H, R, D, C) matching the operation type
- [ ] `Periodo` correct (`01`–`12` monthly, `1T`–`4T` quarterly only if intra-EU goods ≤ €50,000) and `Ejercicio` is `yyyy`
- [ ] Rectificaciones carry both `BaseImponible` (new) and `BaseImponibleAnterior` (prior) plus the original ejercicio/periodo
- [ ] `Resumen/NumeroOperadores` = row count; `Resumen/ImporteOperaciones` = Σ BaseImponible (recomputed)
- [ ] Clave `E`/`A`/`S`/`I` totals reconcile with the matching Modelo 303 intra-EU boxes and the SII ledgers
- [ ] B2C distance sales routed to OSS (Modelo 369), not reported on the 349, where applicable
- [ ] Amounts in EUR, dot decimal, 2dp, no thousands separator; XML well-formed against the current diseño de registro
- [ ] Filed by the 20th of the following period (30 January for 4T / December) before submission

---

*Last updated: 2026-09-28 — verify the current Modelo 349 diseño de registro, clave de operación list, and period thresholds against the AEAT specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build SII Libro Registro de Facturas Emitidas XML

**Type:** Skill  
**Region:** spain  
**Skill ID:** `75c81341-26ad-4fe3-a082-08ecc1f4b73b`

Convert issued-invoice records into the AEAT SII SuministroLRFacturasEmitidas XML — the near-real-time issued-invoice VAT ledger sent to the Agencia Tributaria within ~4 business days, with Cabecera/Titular, PeriodoLiquidacion, IDFactura, TipoFactura, ClaveRegimenEspecialOTrascendencia and DesgloseIVA CuotaRepercutida

**Full skill instructions — Build SII Libro Registro de Facturas Emitidas XML:**

# Build the SII Libro Registro de Facturas Emitidas XML (AEAT)

## Skill: Convert issued-invoice records into the SII Facturas Emitidas XML

**Region:** Spain (España)
**Category:** VAT — SII (Suministro Inmediato de Información)
**Does:** Takes issued-invoice records and produces the **SuministroLRFacturasEmitidas** XML — the Libro Registro de Facturas Emitidas that taxpayers under SII send near-real-time to the AEAT, mapping each invoice to its `RegistroLRFacturasEmitidas` with VAT breakdown.
**Standard:** AEAT SII — `SuministroLRFacturasEmitidas` (esquemas `SuministroLR.xsd` / `SuministroInformacion.xsd`, v1.1)

> This XML is the **SOAP body** submitted to the AEAT SII web service (the issued-invoice ledger of the Suministro Inmediato de Información), not a standalone file deposited anywhere. Records are due **within ~4 business days** of issuing the invoice (excluding Saturdays, Sundays, and national holidays). Validate against the current `SuministroLR.xsd` / `SuministroInformacion.xsd` and the AEAT *validaciones* (error code list) before sending.

---

## When this applies

- A taxpayer enrolled in **SII** (large companies with turnover over €6,010,121.04, VAT groups, monthly REDEME refund registrants, or voluntary adherents) must report each issued invoice to the AEAT electronically.
- Submitted **near-real-time**: within 4 business days from issuing the invoice (8 days for invoices issued by the recipient or a third party), and never later than the 16th of the month following the accrual period.
- Excluded: taxpayers not subject to SII (who file the periodic Modelo 303 / annual Modelo 390 returns instead), and books other than issued invoices (received invoices use `SuministroLRFacturasRecibidas`, intra-EU goods use `SuministroLRDetOperacionIntracomunitaria`, etc.).

---

## Input data required

| Input | SII element |
|---|---|
| Holder (titular) name and NIF | `sii:Titular` / `sii:NombreRazon`, `sii:NIF` |
| Communication type (alta / modificación) | `sii:TipoComunicacion` |
| Schema version | `sii:IDVersionSii` |
| Accrual period (year + month) | `sii:PeriodoLiquidacion` / `sii:Ejercicio`, `sii:Periodo` |
| Invoice issuer NIF | `sii:IDEmisorFactura` / `sii:NIF` |
| Invoice series + number | `sii:NumSerieFacturaEmisor` |
| Invoice issue date (dd-mm-yyyy) | `sii:FechaExpedicionFacturaEmisor` |
| Invoice type (F1, F2, R1…) | `sii:TipoFactura` |
| Special regime / transcendence key | `sii:ClaveRegimenEspecialOTrascendencia` |
| Invoice total (gross) | `sii:ImporteTotal` |
| Operation description | `sii:DescripcionOperacion` |
| Counterparty (customer) name + NIF | `sii:Contraparte` / `sii:NombreRazon`, `sii:NIF` |
| VAT rate, taxable base, output VAT | `sii:TipoImpositivo`, `sii:BaseImponible`, `sii:CuotaRepercutida` |

---

## Document structure

```
siiLR:SuministroLRFacturasEmitidas
├── sii:Cabecera                                  (header — once per submission)
│   ├── sii:IDVersionSii                          (1.1)
│   ├── sii:Titular
│   │   ├── sii:NombreRazon
│   │   └── sii:NIF
│   └── sii:TipoComunicacion                      (A0 alta | A1 modificación)
└── siiLR:RegistroLRFacturasEmitidas              (one per invoice, repeatable)
    ├── sii:PeriodoLiquidacion
    │   ├── sii:Ejercicio                          (yyyy)
    │   └── sii:Periodo                            (01–12)
    ├── siiLR:IDFactura
    │   ├── sii:IDEmisorFactura / sii:NIF
    │   ├── sii:NumSerieFacturaEmisor
    │   └── sii:FechaExpedicionFacturaEmisor       (dd-mm-yyyy)
    └── siiLR:FacturaExpedida
        ├── sii:TipoFactura                        (F1, F2, F4, R1–R5)
        ├── sii:ClaveRegimenEspecialOTrascendencia (01, 07, …)
        ├── sii:ImporteTotal
        ├── sii:DescripcionOperacion
        ├── sii:Contraparte                         (omit for F2 simplified / final-consumer)
        │   ├── sii:NombreRazon
        │   └── sii:NIF
        └── sii:TipoDesglose
            └── sii:DesgloseFactura
                └── sii:Sujeta
                    └── sii:NoExenta
                        ├── sii:TipoNoExenta        (S1 sin inversión | S2 con inversión)
                        └── sii:DesgloseIVA
                            └── sii:DetalleIVA       (one per rate)
                                ├── sii:TipoImpositivo
                                ├── sii:BaseImponible
                                └── sii:CuotaRepercutida
```

Note the **two namespaces**: the root, the per-invoice `Registro` wrapper and its `IDFactura` / `FacturaExpedida` blocks use the `siiLR` prefix (`SuministroLR.xsd`); everything else — header, period, and the elements inside those blocks — uses the `sii` prefix (`SuministroInformacion.xsd`). Use `sii:TipoDesglose/sii:DesgloseTipoOperacion` instead of `sii:DesgloseFactura` when the counterparty is non-established or the operation mixes goods/services. Exempt or non-subject operations use `sii:Exenta` / `sii:NoSujeta` instead of `sii:NoExenta`.

---

## Source → SII field map

| From the source | → Target element / field |
|---|---|
| Reporting company name | `sii:Cabecera/sii:Titular/sii:NombreRazon` |
| Reporting company NIF | `sii:Cabecera/sii:Titular/sii:NIF` |
| New record vs. correction | `sii:Cabecera/sii:TipoComunicacion` (A0 / A1) |
| Schema version (fixed) | `sii:Cabecera/sii:IDVersionSii` (1.1) |
| Accrual year | `sii:PeriodoLiquidacion/sii:Ejercicio` |
| Accrual month | `sii:PeriodoLiquidacion/sii:Periodo` (01–12) |
| Issuer NIF (usually the titular) | `siiLR:IDFactura/sii:IDEmisorFactura/sii:NIF` |
| Invoice series + number | `siiLR:IDFactura/sii:NumSerieFacturaEmisor` |
| Issue date → dd-mm-yyyy | `siiLR:IDFactura/sii:FechaExpedicionFacturaEmisor` |
| Invoice type | `siiLR:FacturaExpedida/sii:TipoFactura` |
| Regime/transcendence key | `siiLR:FacturaExpedida/sii:ClaveRegimenEspecialOTrascendencia` |
| Gross total | `siiLR:FacturaExpedida/sii:ImporteTotal` |
| Goods/services description | `siiLR:FacturaExpedida/sii:DescripcionOperacion` |
| Customer name | `siiLR:FacturaExpedida/sii:Contraparte/sii:NombreRazon` |
| Customer NIF | `siiLR:FacturaExpedida/sii:Contraparte/sii:NIF` |
| VAT rate (%) | `…/sii:DetalleIVA/sii:TipoImpositivo` |
| Taxable base | `…/sii:DetalleIVA/sii:BaseImponible` |
| Output VAT | `…/sii:DetalleIVA/sii:CuotaRepercutida` |

Every required output element appears above. Repeat `siiLR:RegistroLRFacturasEmitidas` once per invoice and `sii:DetalleIVA` once per VAT rate within an invoice.

---

## Code tables

### `sii:TipoComunicacion`

| Code | Meaning |
|---|---|
| `A0` | Alta — new registration of invoices |
| `A1` | Modificación — correction of previously submitted invoices |

### `sii:TipoFactura`

| Code | Meaning |
|---|---|
| `F1` | Factura (full / ordinary invoice) |
| `F2` | Factura simplificada (and tickets without counterparty ID) |
| `F4` | Asiento resumen de facturas (summary entry) |
| `R1` | Factura rectificativa (error fundado en derecho, art. 80.1/.2/.6 LIVA) |
| `R2` | Factura rectificativa (art. 80.3 — concurso) |
| `R3` | Factura rectificativa (art. 80.4 — créditos incobrables) |
| `R4` | Factura rectificativa (other) |
| `R5` | Factura rectificativa en facturas simplificadas |

### `sii:ClaveRegimenEspecialOTrascendencia` (issued-invoice book, selected)

| Code | Meaning |
|---|---|
| `01` | Régimen general |
| `02` | Exportación |
| `03` | Bienes usados, objetos de arte, antigüedades (REBU) |
| `04` | Régimen especial oro de inversión |
| `05` | Régimen especial agencias de viajes |
| `06` | Grupo de entidades en IVA (nivel avanzado) |
| `07` | Régimen especial criterio de caja |
| `08` | Operaciones con IPSI / IGIC |
| `12` | Operaciones de arrendamiento de local de negocio |
| `15` | Factura con IVA pendiente de devengo (certificaciones de obra, Admón. Pública) |

### `sii:Periodo`

| Code | Meaning |
|---|---|
| `01`–`12` | January (`01`) through December (`12`) — the accrual month |

`sii:Ejercicio` is the four-digit accrual year (e.g. `2026`). Together they form the `PeriodoLiquidacion`.

### `sii:TipoNoExenta`

| Code | Meaning |
|---|---|
| `S1` | Sujeta y no exenta — sin inversión del sujeto pasivo |
| `S2` | Sujeta y no exenta — con inversión del sujeto pasivo |

---

## Calculation rules

- **Output VAT per rate**: `sii:CuotaRepercutida` = `sii:BaseImponible` × `sii:TipoImpositivo` ÷ 100, rounded to 2 decimals. (e.g. 1000.00 × 21 ÷ 100 = 210.00.)
- **Invoice total**: `sii:ImporteTotal` = Σ(`BaseImponible`) + Σ(`CuotaRepercutida`) + any equivalence-surcharge (`CuotaRecargoEquivalencia`) and non-subject amounts, rounded to 2 decimals.
- One `sii:DetalleIVA` block per distinct `TipoImpositivo`; sum the bases and quotas across all detail blocks to reconcile against `ImporteTotal`.
- Amounts in EUR with a **dot** decimal separator and 2 decimals, no thousands separator (`1000.00`, not `1.000,00`).
- `sii:TipoImpositivo` is the numeric percentage (`21`, `10`, `4`, `0`), not a fraction.
- Always recompute `CuotaRepercutida` and `ImporteTotal`; never blindly copy a printed total — flag any mismatch with the source.

---

## Worked example (end-to-end)

Issuer **Comercial Ejemplo SL** (NIF `B12345674`) issues one ordinary `F1` invoice (series/number `FE2026/000123`) on **15-03-2026**, accrual period **2026 / 03**, under the régimen general (`01`), to customer **Cliente Destino SA** (NIF `A87654323`): taxable base `1000.00` at `21%` → `CuotaRepercutida` `210.00`, `ImporteTotal` `1210.00`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<siiLR:SuministroLRFacturasEmitidas xmlns:sii="https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/ssii/fact/ws/SuministroInformacion.xsd" xmlns:siiLR="https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/ssii/fact/ws/SuministroLR.xsd">
  <sii:Cabecera>
    <sii:IDVersionSii>1.1</sii:IDVersionSii>
    <sii:Titular>
      <sii:NombreRazon>Comercial Ejemplo SL</sii:NombreRazon>
      <sii:NIF>B12345674</sii:NIF>
    </sii:Titular>
    <sii:TipoComunicacion>A0</sii:TipoComunicacion>
  </sii:Cabecera>
  <siiLR:RegistroLRFacturasEmitidas>
    <sii:PeriodoLiquidacion>
      <sii:Ejercicio>2026</sii:Ejercicio>
      <sii:Periodo>03</sii:Periodo>
    </sii:PeriodoLiquidacion>
    <siiLR:IDFactura>
      <sii:IDEmisorFactura>
        <sii:NIF>B12345674</sii:NIF>
      </sii:IDEmisorFactura>
      <sii:NumSerieFacturaEmisor>FE2026/000123</sii:NumSerieFacturaEmisor>
      <sii:FechaExpedicionFacturaEmisor>15-03-2026</sii:FechaExpedicionFacturaEmisor>
    </siiLR:IDFactura>
    <siiLR:FacturaExpedida>
      <sii:TipoFactura>F1</sii:TipoFactura>
      <sii:ClaveRegimenEspecialOTrascendencia>01</sii:ClaveRegimenEspecialOTrascendencia>
      <sii:ImporteTotal>1210.00</sii:ImporteTotal>
      <sii:DescripcionOperacion>Venta de mercaderias y servicios</sii:DescripcionOperacion>
      <sii:Contraparte>
        <sii:NombreRazon>Cliente Destino SA</sii:NombreRazon>
        <sii:NIF>A87654323</sii:NIF>
      </sii:Contraparte>
      <sii:TipoDesglose>
        <sii:DesgloseFactura>
          <sii:Sujeta>
            <sii:NoExenta>
              <sii:TipoNoExenta>S1</sii:TipoNoExenta>
              <sii:DesgloseIVA>
                <sii:DetalleIVA>
                  <sii:TipoImpositivo>21</sii:TipoImpositivo>
                  <sii:BaseImponible>1000.00</sii:BaseImponible>
                  <sii:CuotaRepercutida>210.00</sii:CuotaRepercutida>
                </sii:DetalleIVA>
              </sii:DesgloseIVA>
            </sii:NoExenta>
          </sii:Sujeta>
        </sii:DesgloseFactura>
      </sii:TipoDesglose>
    </siiLR:FacturaExpedida>
  </siiLR:RegistroLRFacturasEmitidas>
</siiLR:SuministroLRFacturasEmitidas>
```

Normalisations shown: issue date `15/03/2026` → `15-03-2026` (dd-mm-yyyy); rate `21%` → `21`; amounts to dot-decimal 2dp (`1.000,00 €` → `1000.00`); `CuotaRepercutida` recomputed `21% × 1000.00 = 210.00`; `ImporteTotal` recomputed `1000.00 + 210.00 = 1210.00`. This XML is wrapped in the SOAP envelope (`SuministroFactEmitidas` operation) and sent to the AEAT SII endpoint with the holder's electronic certificate.

---

## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous (no invented NIFs, dates, or amounts)
- [ ] **Two namespaces** declared and prefixes kept exact: `siiLR` only on `SuministroLRFacturasEmitidas` and `RegistroLRFacturasEmitidas` / `IDFactura` / `FacturaExpedida`; `sii` on all inner elements
- [ ] `sii:IDVersionSii` = `1.1`; `sii:TipoComunicacion` is `A0` (alta) or `A1` (modificación)
- [ ] `sii:Ejercicio` (yyyy) and `sii:Periodo` (01–12) match the accrual period
- [ ] `sii:FechaExpedicionFacturaEmisor` in **dd-mm-yyyy**; `NumSerieFacturaEmisor` matches the issued invoice
- [ ] `sii:TipoFactura` and `sii:ClaveRegimenEspecialOTrascendencia` are valid codes for an issued invoice
- [ ] `Contraparte` present for F1/R* (omitted for F2 simplified / final-consumer where allowed)
- [ ] One `sii:DetalleIVA` per rate; `CuotaRepercutida` = `BaseImponible` × `TipoImpositivo` ÷ 100 (2dp)
- [ ] `sii:ImporteTotal` = Σ bases + Σ quotas (+ surcharges); recomputed totals match the source or discrepancy flagged
- [ ] Amounts use dot decimals, 2dp, no thousands separator; rates are plain numbers
- [ ] Record submitted within ~4 business days and validated against the current `SuministroLR.xsd` / `SuministroInformacion.xsd` and AEAT *validaciones*

---

*Last updated: 2026-09-27 — verify the active SII schema version (SuministroLR), code lists, and AEAT submission deadlines against the current specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build SII Libro Registro de Facturas Recibidas XML

**Type:** Skill  
**Region:** spain  
**Skill ID:** `9c6b7127-f8aa-4f8a-8c1b-24614756478e`

Convert received-invoice (purchase) records into the AEAT SII SuministroLRFacturasRecibidas XML — the near-real-time purchases VAT ledger due within ~4 business days of the FechaRegContable, with PeriodoLiquidacion, supplier IDFactura, DesgloseIVA CuotaSoportada and the CuotaDeducible (which may differ under prorrata)

**Full skill instructions — Build SII Libro Registro de Facturas Recibidas XML:**

# Build the SII Libro Registro de Facturas Recibidas XML (AEAT)

## Skill: Convert received-invoice records into the SII Facturas Recibidas XML

**Region:** Spain (España)
**Category:** VAT — SII (Suministro Inmediato de Información)
**Does:** Takes a taxpayer's received (purchase) invoice records and produces the **SuministroLRFacturasRecibidas** XML for the AEAT SII purchase ledger (Libro Registro de Facturas Recibidas), reporting each registered invoice in near real time.
**Standard:** AEAT SII — `SuministroLRFacturasRecibidas` (esquemas `SuministroLR.xsd` / `SuministroInformacion.xsd`, v1.1)

> This XML is the **SOAP body** submitted to the AEAT SII web service (not a stand-alone file); it is wrapped in a SOAP envelope and sent over a mutually-authenticated TLS channel with the taxpayer's certificate. The submission **deadline runs from the `FechaRegContable`** (the accounting registration date), not the invoice date — generally within **4 business days** of registration. Validate the generated XML against the **current XSD** before sending; code lists and schema versions drift.

---

## When this applies

- A taxpayer enrolled in **SII** (large companies > €6M turnover, VAT groups, REDEME monthly-refund registrants, or voluntary registrants) must report every invoice entered in the **Libro Registro de Facturas Recibidas** (purchases/inputs).
- Each `RegistroLRFacturasRecibidas` is one received invoice (or a summary/aggregated entry where allowed). Multiple registros may be batched in one submission.
- Submitted near real time: within **4 business days** of the `FechaRegContable`, excluding Saturdays, Sundays, and national holidays.
- Excluded here: issued-invoice ledger (`SuministroLRFacturasEmitidas`), the investment-goods, intra-community-operations, and cash-collection ledgers — each has its own root and schema.

---

## Input data required

| Input | SII element |
|---|---|
| Receiving taxpayer name and NIF (the **Titular**) | `sii:Cabecera/sii:Titular/sii:NombreRazon`, `sii:NIF` |
| SII schema version (1.1) | `sii:Cabecera/sii:IDVersionSii` |
| Communication type (new / modify) | `sii:Cabecera/sii:TipoComunicacion` |
| Fiscal year and period (month) | `sii:PeriodoLiquidacion/sii:Ejercicio`, `sii:Periodo` |
| Supplier (issuer) NIF | `siiLR:IDFactura/sii:IDEmisorFactura/sii:NIF` |
| Invoice number / series | `siiLR:IDFactura/sii:NumSerieFacturaEmisor` |
| Invoice issue date | `siiLR:IDFactura/sii:FechaExpedicionFacturaEmisor` |
| Invoice type | `siiLR:FacturaRecibida/sii:TipoFactura` |
| Special regime / transcendence key | `sii:ClaveRegimenEspecialOTrascendencia` |
| Invoice total (gross) | `sii:ImporteTotal` |
| Operation description | `sii:DescripcionOperacion` |
| VAT rate, taxable base, input VAT borne | `sii:DetalleIVA/sii:TipoImpositivo`, `sii:BaseImponible`, `sii:CuotaSoportada` |
| Deductible VAT | `sii:CuotaDeducible` |
| Accounting registration date (starts deadline) | `sii:FechaRegContable` |
| Supplier name and NIF (the **Contraparte**) | `sii:Contraparte/sii:NombreRazon`, `sii:NIF` |

If any required field is missing or ambiguous (e.g. no `FechaRegContable`, or `CuotaDeducible` not stated for a partial-deduction case), **stop and ask** — never default or guess.

---

## Document structure

```
siiLR:SuministroLRFacturasRecibidas
├── sii:Cabecera
│   ├── sii:IDVersionSii                 (1.1)
│   ├── sii:Titular                      (the receiving taxpayer)
│   │   ├── sii:NombreRazon
│   │   └── sii:NIF
│   └── sii:TipoComunicacion             (A0 alta | A1 modificación)
└── siiLR:RegistroLRFacturasRecibidas    (one per invoice; repeatable)
    ├── sii:PeriodoLiquidacion
    │   ├── sii:Ejercicio                (2026)
    │   └── sii:Periodo                  (01–12)
    ├── siiLR:IDFactura
    │   ├── sii:IDEmisorFactura
    │   │   └── sii:NIF                   (the SUPPLIER's NIF)
    │   ├── sii:NumSerieFacturaEmisor
    │   └── sii:FechaExpedicionFacturaEmisor   (dd-mm-yyyy)
    └── siiLR:FacturaRecibida
        ├── sii:TipoFactura               (F1, F2, F5, R1–R5…)
        ├── sii:ClaveRegimenEspecialOTrascendencia  (01, 02…)
        ├── sii:ImporteTotal              (gross)
        ├── sii:DescripcionOperacion
        ├── sii:DesgloseFactura
        │   └── sii:DesgloseIVA
        │       └── sii:DetalleIVA        (one per rate; repeatable)
        │           ├── sii:TipoImpositivo
        │           ├── sii:BaseImponible
        │           └── sii:CuotaSoportada
        ├── sii:Contraparte               (the SUPPLIER)
        │   ├── sii:NombreRazon
        │   └── sii:NIF
        ├── sii:FechaRegContable          (dd-mm-yyyy; starts the deadline)
        └── sii:CuotaDeducible            (≤ Σ CuotaSoportada)
```

Note the prefix split: structural/common elements come from `SuministroInformacion.xsd` (`sii:`), while the ledger wrapper elements (`SuministroLRFacturasRecibidas`, `RegistroLRFacturasRecibidas`, `IDFactura`, `FacturaRecibida`) come from `SuministroLR.xsd` (`siiLR:`). Keep the XSD element order inside `FacturaRecibida`: `…DesgloseFactura`, `Contraparte`, `FechaRegContable`, `CuotaDeducible`. In **Facturas Recibidas** the `IDEmisorFactura` and the `Contraparte` are **both the supplier**; the `Titular` is the receiving taxpayer.

---

## Source → SII field map

| From the source | → SII element |
|---|---|
| Our (buyer) company name | `sii:Cabecera/sii:Titular/sii:NombreRazon` |
| Our NIF/CIF | `sii:Cabecera/sii:Titular/sii:NIF` |
| Reporting mode | `sii:TipoComunicacion` (A0 new / A1 modify) |
| Year of the settlement period | `sii:PeriodoLiquidacion/sii:Ejercicio` |
| Month registered | `sii:PeriodoLiquidacion/sii:Periodo` (01–12) |
| Supplier tax ID (on the invoice) | `sii:IDEmisorFactura/sii:NIF` |
| Invoice number/series printed by supplier | `sii:NumSerieFacturaEmisor` |
| Invoice issue date | `sii:FechaExpedicionFacturaEmisor` (dd-mm-yyyy) |
| Invoice type (ordinary, simplified, rectifying…) | `sii:TipoFactura` |
| Regime/transcendence | `sii:ClaveRegimenEspecialOTrascendencia` |
| Invoice gross total | `sii:ImporteTotal` |
| What was bought | `sii:DescripcionOperacion` |
| VAT rate applied | `sii:DetalleIVA/sii:TipoImpositivo` |
| Net amount per rate | `sii:DetalleIVA/sii:BaseImponible` |
| VAT borne per rate | `sii:DetalleIVA/sii:CuotaSoportada` |
| VAT we may deduct | `sii:CuotaDeducible` |
| Date entered in our books | `sii:FechaRegContable` (dd-mm-yyyy) |
| Supplier name | `sii:Contraparte/sii:NombreRazon` |
| Supplier NIF | `sii:Contraparte/sii:NIF` |

Every required element appears above. Foreign suppliers use `sii:IDOtro` (with `IDType` + `ID`) instead of `sii:NIF` inside `IDEmisorFactura`/`Contraparte`; ask the user if the supplier is non-Spanish.

---

## Code tables

### `TipoComunicacion`

| Code | Meaning |
|---|---|
| `A0` | Alta — new registration of invoices |
| `A1` | Modificación — modify previously sent invoices |

### `TipoFactura` (received)

| Code | Meaning |
|---|---|
| `F1` | Ordinary invoice (factura) |
| `F2` | Simplified invoice / ticket (factura simplificada) |
| `F5` | Import (DUA / customs assessment) |
| `R1` | Rectifying invoice — error of law / Art. 80.1, 80.2, 80.6 |
| `R2` | Rectifying invoice — Art. 80.3 (insolvency / concurso) |
| `R3` | Rectifying invoice — Art. 80.4 (bad debts) |
| `R4` | Rectifying invoice — other |
| `R5` | Rectifying invoice — on simplified invoices |

### `ClaveRegimenEspecialOTrascendencia` (received)

| Code | Meaning |
|---|---|
| `01` | General regime operation |
| `02` | Operations through which businesses pay compensation (REAGYP) |
| `03` | Special regime — used goods, art, antiques, collectibles |
| `04` | Special regime — investment gold |
| `05` | Special regime — travel agencies |
| `06` | Special regime — group of entities (VAT group, advanced level) |
| `07` | Special cash-basis regime (criterio de caja) |
| `08` | Operations subject to IPSI / IGIC |
| `09` | Intra-Community acquisitions of goods and services |
| `12` | Operations of leasing of business premises |
| `13` | Invoice corresponding to an import (without DUA) |
| `14` | First-half-year deferred reporting (transitional) |

### `Periodo`

| Code | Meaning |
|---|---|
| `01`–`12` | January (`01`) through December (`12`), the month of the settlement period |

---

## Calculation rules

- **Per VAT line:** `sii:CuotaSoportada` = `sii:BaseImponible` × (`sii:TipoImpositivo` / 100), rounded to 2 decimals. Compute one `sii:DetalleIVA` per distinct rate on the invoice.
- **Invoice total:** `sii:ImporteTotal` = Σ `BaseImponible` + Σ `CuotaSoportada` (plus any equivalence surcharge / non-VAT amounts where applicable), rounded to 2 decimals.
- **Deductible VAT:** `sii:CuotaDeducible` is reported separately and **may be less than** Σ `CuotaSoportada` — e.g. under **prorrata** (partial exemption) or a partly non-deductible expense, only the deductible fraction is entered. When deduction is full, `CuotaDeducible` = Σ `CuotaSoportada`; when partial, `CuotaDeducible` < Σ `CuotaSoportada` and the difference is the non-deductible (cost) portion.
- Amounts in EUR with 2 decimals and a dot decimal separator; no thousands separators.
- Always **recompute** every cuota and the total from the base and rate; flag any mismatch with the figure printed on the supplier's invoice rather than silently copying it.

---

## Worked example (end-to-end)

Taxpayer **EMPRESA RECEPTORA SL** (NIF `B12345674`) registers an ordinary received invoice from supplier **PROVEEDOR EJEMPLO SA** (NIF `A87654323`): 2026 period `03`, base 1000.00 at 21% → CuotaSoportada 210.00, fully deductible (CuotaDeducible 210.00), ImporteTotal 1210.00, accounting registration date 18-03-2026.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<siiLR:SuministroLRFacturasRecibidas
    xmlns:sii="https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/ssii/fact/ws/SuministroInformacion.xsd"
    xmlns:siiLR="https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/ssii/fact/ws/SuministroLR.xsd">
  <sii:Cabecera>
    <sii:IDVersionSii>1.1</sii:IDVersionSii>
    <sii:Titular>
      <sii:NombreRazon>EMPRESA RECEPTORA SL</sii:NombreRazon>
      <sii:NIF>B12345674</sii:NIF>
    </sii:Titular>
    <sii:TipoComunicacion>A0</sii:TipoComunicacion>
  </sii:Cabecera>
  <siiLR:RegistroLRFacturasRecibidas>
    <sii:PeriodoLiquidacion>
      <sii:Ejercicio>2026</sii:Ejercicio>
      <sii:Periodo>03</sii:Periodo>
    </sii:PeriodoLiquidacion>
    <siiLR:IDFactura>
      <sii:IDEmisorFactura>
        <sii:NIF>A87654323</sii:NIF>
      </sii:IDEmisorFactura>
      <sii:NumSerieFacturaEmisor>FRA-2026-0042</sii:NumSerieFacturaEmisor>
      <sii:FechaExpedicionFacturaEmisor>15-03-2026</sii:FechaExpedicionFacturaEmisor>
    </siiLR:IDFactura>
    <siiLR:FacturaRecibida>
      <sii:TipoFactura>F1</sii:TipoFactura>
      <sii:ClaveRegimenEspecialOTrascendencia>01</sii:ClaveRegimenEspecialOTrascendencia>
      <sii:ImporteTotal>1210.00</sii:ImporteTotal>
      <sii:DescripcionOperacion>Material de oficina y consumibles</sii:DescripcionOperacion>
      <sii:DesgloseFactura>
        <sii:DesgloseIVA>
          <sii:DetalleIVA>
            <sii:TipoImpositivo>21</sii:TipoImpositivo>
            <sii:BaseImponible>1000.00</sii:BaseImponible>
            <sii:CuotaSoportada>210.00</sii:CuotaSoportada>
          </sii:DetalleIVA>
        </sii:DesgloseIVA>
      </sii:DesgloseFactura>
      <sii:Contraparte>
        <sii:NombreRazon>PROVEEDOR EJEMPLO SA</sii:NombreRazon>
        <sii:NIF>A87654323</sii:NIF>
      </sii:Contraparte>
      <sii:FechaRegContable>18-03-2026</sii:FechaRegContable>
      <sii:CuotaDeducible>210.00</sii:CuotaDeducible>
    </siiLR:FacturaRecibida>
  </siiLR:RegistroLRFacturasRecibidas>
</siiLR:SuministroLRFacturasRecibidas>
```

Normalisations shown: issue date `15/03/2026` → `15-03-2026` (dd-mm-yyyy); accounting date `18/03/2026` → `18-03-2026`; rate `21%` → `21`; amounts to 2 decimals with a dot (`1.000,00 €` → `1000.00`). The `FechaRegContable` of 18-03-2026 starts the ~4-business-day submission clock. A literal ampersand in a name (e.g. `GARCÍA & ASOCIADOS`) must be escaped as `GARCÍA &amp; ASOCIADOS`.

For a **partial-deduction** variant (50% prorrata), keep `CuotaSoportada` at `210.00` but set `<sii:CuotaDeducible>105.00</sii:CuotaDeducible>` — the remaining 105.00 is a non-deductible cost.

---

## Validation checklist

- [ ] **Current** SII schema version reported (`sii:IDVersionSii` = 1.1) and XML validated against the active `SuministroLR.xsd` / `SuministroInformacion.xsd`
- [ ] Two namespaces declared and prefixes kept consistent: `sii` (SuministroInformacion) vs `siiLR` (SuministroLR)
- [ ] `Titular` is the **receiving** taxpayer; `IDEmisorFactura` and `Contraparte` are **both the supplier**
- [ ] `TipoComunicacion` correct (`A0` new / `A1` modification)
- [ ] `Ejercicio` and `Periodo` (01–12) match the settlement period
- [ ] Dates in **dd-mm-yyyy** (`FechaExpedicionFacturaEmisor`, `FechaRegContable`)
- [ ] `TipoFactura`, `ClaveRegimenEspecialOTrascendencia` are valid codes for received invoices
- [ ] Per-line `CuotaSoportada` = `BaseImponible` × (`TipoImpositivo` / 100); recomputed, mismatches flagged
- [ ] `ImporteTotal` = Σ base + Σ cuota; reconciles with the printed invoice total
- [ ] `CuotaDeducible` ≤ Σ `CuotaSoportada`; partial/prorrata deduction handled explicitly
- [ ] Literal `&` escaped as `&amp;`; XML well-formed with balanced, nested tags
- [ ] Submission within ~4 business days of `FechaRegContable`; sent in the SOAP envelope to the AEAT SII web service

---

*Last updated: 2026-09-27 — verify the active SII schema version (SuministroLR), code lists, and AEAT submission deadlines against the current specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
