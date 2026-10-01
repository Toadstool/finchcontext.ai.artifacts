# Agent: Mexico Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Mexico: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Mexico  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 4  
**Agent ID:** `bd0bff21-0b53-540b-b4e0-bd77213fb629`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Mexico Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Generar CFDI 4.0 (Comprobante) timbrado por un PAC; Generar CFDI de Retenciones e información de pagos XML; Construir el archivo de lote DIOT (operaciones con terceros); Generar CFDI con complemento Carta Porte 3.1.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Generar CFDI 4.0 (Comprobante) timbrado por un PAC

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `73826844-cf28-464c-98a5-1b915bcff387`

Convierta los datos de una venta en el XML del CFDI 4.0 cfdi:Comprobante (SAT Anexo 20) con Emisor, Receptor, Conceptos e Impuestos —RFC, RegimenFiscal, UsoCFDI, ClaveProdServ, ClaveUnidad, ObjetoImp, IVA 16%—, sellado con el CSD, timbrado por un PAC que devuelve el TimbreFiscalDigital con el UUID (folio fiscal), con reglas de cálculo y un ejemplo trabajado listo para validación contra el XSD del Anexo 20

**Full skill instructions — Generar CFDI 4.0 (Comprobante) timbrado por un PAC:**

# Generate CFDI 4.0 Invoice XML (Comprobante)

## Skill: Convert a sale into a CFDI 4.0 Comprobante XML stamped by a PAC

**Region:** Mexico (México)
**Category:** E-Invoicing — Comprobante Fiscal Digital por Internet (CFDI)
**Does:** Takes ordinary sale/invoice data and produces the **CFDI 4.0** `cfdi:Comprobante` XML (SAT Anexo 20) — `Emisor`, `Receptor`, `Conceptos`, `Impuestos` — then sends it to a **PAC** for **timbrado**, which returns the **TimbreFiscalDigital** complemento carrying the **UUID (folio fiscal)**.
**Standard:** SAT CFDI 4.0 (Anexo 20) + TimbreFiscalDigital 1.1

> A CFDI is not valid until it is **stamped (timbrado)** by an authorized **PAC** (Proveedor Autorizado de Certificación). You build the unstamped `cfdi:Comprobante`, seal it with your **CSD** (Certificado de Sello Digital) to produce the `Sello`, then the PAC validates it, stamps it, and adds the `tfd:TimbreFiscalDigital` with the SAT **UUID**. All RFCs, claves and códigos must come from the **current SAT catálogos (catCFDI)**. Validate against the Anexo 20 XSD before sending.

---

## When this applies

- Any sale of goods or services, or other taxable operation, that must be invoiced in Mexico (B2B, B2C with the generic `XAXX010101000`, exports, etc.).
- The CFDI must be issued at the time of the operation and stamped within the SAT-mandated window; the receiver uses the **UUID** to deduct/credit the operation.
- Use `TipoDeComprobante = I` (Ingreso) for a normal sale invoice. Egreso (E), Traslado (T), Nómina (N) and Pago (P) use other types/complementos.

---

## Input data required

| Input | CFDI 4.0 node / attribute |
|---|---|
| Issuer RFC, name, tax regime | `Emisor@Rfc`, `@Nombre`, `@RegimenFiscal` (catálogo c_RegimenFiscal) |
| Issue place (ZIP) | `Comprobante@LugarExpedicion` (código postal) |
| Receiver RFC, name, regime, ZIP, CFDI use | `Receptor@Rfc`, `@Nombre`, `@RegimenFiscalReceptor`, `@DomicilioFiscalReceptor`, `@UsoCFDI` (catálogo c_UsoCFDI) |
| Document data | `@Folio`, `@Serie`, `@Fecha`, `@TipoDeComprobante`, `@Moneda`, `@FormaPago`, `@MetodoPago`, `@Exportacion` |
| Each line | `Concepto@ClaveProdServ`, `@ClaveUnidad`, `@Cantidad`, `@Descripcion`, `@ValorUnitario`, `@Importe`, `@ObjetoImp` |
| Taxes per line | `Concepto/Impuestos/Traslados/Traslado` (IVA, Base, TipoFactor, TasaOCuota, Importe) |
| CSD | `@NoCertificado`, `@Certificado`, `@Sello` (sealed before timbrado) |

Mexican specifics: the receiver's `Nombre`, `RegimenFiscalReceptor` and `DomicilioFiscalReceptor` (ZIP) must match the receiver's **Constancia de Situación Fiscal**, or the PAC rejects the stamp. `ObjetoImp` declares whether the line is subject to tax (`02` = sí objeto).

---

## Document structure (cfdi:Comprobante)

```
cfdi:Comprobante  (Version=4.0, Fecha, TipoDeComprobante, Moneda, SubTotal, Total, LugarExpedicion, Sello, NoCertificado, Certificado)
├── cfdi:Emisor      (Rfc, Nombre, RegimenFiscal)
├── cfdi:Receptor    (Rfc, Nombre, DomicilioFiscalReceptor, RegimenFiscalReceptor, UsoCFDI)
├── cfdi:Conceptos
│   └── cfdi:Concepto (ClaveProdServ, ClaveUnidad, Cantidad, Descripcion, ValorUnitario, Importe, ObjetoImp)
│       └── cfdi:Impuestos/cfdi:Traslados/cfdi:Traslado (Base, Impuesto=002, TipoFactor=Tasa, TasaOCuota=0.160000, Importe)
├── cfdi:Impuestos   (TotalImpuestosTrasladados; Traslados summary)
└── cfdi:Complemento
    └── tfd:TimbreFiscalDigital (UUID, FechaTimbrado, RfcProvCertif, SelloCFD, NoCertificadoSAT, SelloSAT)  ← added by PAC
```

`Impuesto` codes: `002` = IVA, `003` = IEPS, `001` = ISR (retención). `TipoFactor`: `Tasa` (rate), `Cuota` (fixed), `Exento`. IVA general rate is `0.160000`; border region `0.080000`; `0.000000` for tasa cero.

---

## Calculation rules

- Line `Importe` = `Cantidad` × `ValorUnitario` (rounded to currency decimals; MXN = 2).
- `SubTotal` = sum of line `Importe` (before taxes, before discounts).
- IVA per line `Importe` = `Base` × `TasaOCuota` (e.g. 16% → 0.160000).
- `Impuestos/@TotalImpuestosTrasladados` = sum of all trasladado tax importes; retenciones reduce the total.
- `Comprobante/@Total` = SubTotal − Descuento + traslados − retenciones.
- All rate attributes use **6 decimal places** (`0.160000`); the `Sello` is computed over the **cadena original** derived from the XML via the Anexo 20 XSLT.

---

## Worked example (TipoDeComprobante I, one line, IVA 16% — pre-timbrado plus TFD)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante
  xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.sat.gob.mx/cfd/4 http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd"
  Version="4.0" Serie="A" Folio="1001"
  Fecha="2026-06-04T10:15:00" Sello="(sello del CSD)"
  FormaPago="03" NoCertificado="30001000000400002463"
  Certificado="(certificado base64)" SubTotal="10000.00" Moneda="MXN"
  Total="11600.00" TipoDeComprobante="I" Exportacion="01"
  MetodoPago="PUE" LugarExpedicion="64000">
  <cfdi:Emisor Rfc="AAA010101AAA" Nombre="ACME SA DE CV" RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="BBB010101BB7" Nombre="CLIENTE EJEMPLO SA DE CV"
    DomicilioFiscalReceptor="06000" RegimenFiscalReceptor="601" UsoCFDI="G03"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="81111500" ClaveUnidad="E48" Cantidad="1"
      Descripcion="Servicios de consultoria" ValorUnitario="10000.00"
      Importe="10000.00" ObjetoImp="02">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado Base="10000.00" Impuesto="002" TipoFactor="Tasa"
            TasaOCuota="0.160000" Importe="1600.00"/>
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>
  </cfdi:Conceptos>
  <cfdi:Impuestos TotalImpuestosTrasladados="1600.00">
    <cfdi:Traslados>
      <cfdi:Traslado Base="10000.00" Impuesto="002" TipoFactor="Tasa"
        TasaOCuota="0.160000" Importe="1600.00"/>
    </cfdi:Traslados>
  </cfdi:Impuestos>
  <cfdi:Complemento>
    <tfd:TimbreFiscalDigital
      xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital"
      Version="1.1" UUID="A1B2C3D4-E5F6-4789-ABCD-1234567890AB"
      FechaTimbrado="2026-06-04T10:15:30" RfcProvCertif="PAC010101AAA"
      SelloCFD="(sello del CFD)" NoCertificadoSAT="00001000000500000123"
      SelloSAT="(sello del SAT)"/>
  </cfdi:Complemento>
</cfdi:Comprobante>
```

The `tfd:TimbreFiscalDigital` (and its `UUID`/folio fiscal) is returned by the PAC after a successful **timbrado**; you do not generate it yourself.

---

## Validation checklist

- [ ] `Version="4.0"`; correct `TipoDeComprobante` (`I` for sale) and `@Exportacion`
- [ ] Emisor `Rfc` + `RegimenFiscal` valid; Receptor `Rfc`, `Nombre`, `RegimenFiscalReceptor`, `DomicilioFiscalReceptor` match the Constancia de Situación Fiscal
- [ ] `UsoCFDI` consistent with the receiver's regime; valid `ClaveProdServ` and `ClaveUnidad` from current catálogos
- [ ] Each `Concepto` has `ObjetoImp`; taxed lines carry `Traslado` (Impuesto `002`, TasaOCuota `0.160000`) with rates to 6 decimals
- [ ] `SubTotal`/`Total` reconcile with line importes and `Impuestos` summary; `FormaPago`/`MetodoPago` (PUE/PPD) consistent
- [ ] `Sello` computed from the cadena original (Anexo 20 XSLT) with a valid CSD; passes Anexo 20 XSD validation
- [ ] PAC **timbrado** succeeds and `tfd:TimbreFiscalDigital` with `UUID` is present

---

*Last updated: 2026-09-27 — confirm the active CFDI/SAT schema version, catálogos, and PAC/portal requirements against the current SAT specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Generar CFDI de Retenciones e información de pagos XML

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `5a44189b-6f98-40e8-8e85-fa54e2247db1`

Convierta las retenciones en el XML del CFDI de Retenciones e Información de Pagos (retenciones:Retenciones, esquema retencionpago 2.0, distinto del cfdi:Comprobante) —Emisor, Receptor nacional o extranjero, Periodo, Totales e ImpRetenidos (ISR/IVA) por CveRetenc, p. ej. pagos a residentes en el extranjero, dividendos o intereses— timbrado por un PAC que devuelve el TimbreFiscalDigital con el UUID, con un ejemplo trabajado

**Full skill instructions — Generar CFDI de Retenciones e información de pagos XML:**

# Generate CFDI de Retenciones e Información de Pagos XML

## Skill: Convert withholdings into the CFDI de Retenciones e información de pagos XML, stamped by a PAC

**Region:** Mexico (México)
**Category:** E-Invoicing — Comprobante de Retenciones e información de pagos
**Does:** Takes withholding (retención) data and produces the **CFDI de Retenciones e Información de Pagos** XML (`retenciones:Retenciones`) — the **separate** retenciones schema (not `cfdi:Comprobante`) used for payments such as foreign-resident payments, dividends, interest and similar — then sends it to a **PAC** for **timbrado**, which returns the **TimbreFiscalDigital** complemento with the **UUID**.
**Standard:** SAT CFDI Retenciones e información de pagos 2.0 + TimbreFiscalDigital 1.1

> The retenciones CFDI uses its **own root element** (`retenciones:Retenciones`, namespace `http://www.sat.gob.mx/esquemas/retencionpago/2`), distinct from the ordinary `cfdi:Comprobante`. It documents tax withheld and amounts paid in cases the SAT lists in the **catálogo CveRetenc** (e.g. dividendos, intereses, pagos a residentes en el extranjero, enajenación de acciones). It still requires the issuer's **CSD** `Sello`, is **stamped (timbrado)** by a **PAC**, and receives the same `tfd:TimbreFiscalDigital` with a **UUID**. Specific cases carry their own **complemento** (Dividendos, Intereses, Pagos a extranjeros, etc.). Validate against the retenciones 2.0 XSD before stamping.

---

## When this applies

- When you withhold tax and must issue a retención comprobante under one of the SAT-listed `CveRetenc` cases — e.g. payments to **residentes en el extranjero**, **dividendos**, **intereses**, **arrendamiento en fideicomiso**, **enajenación de acciones**, **premios**.
- Use this schema (not a normal invoice) — the operation reports the period total, the amounts paid and the tax retained (ISR and/or IVA), plus a case-specific complemento when required.
- For a **foreign resident** the `Receptor` is identified as `NacionalidadR="Extranjero"` with a `NumRegIdTribR` (foreign tax ID) and country, rather than an RFC.

---

## Input data required

| Input | Node / attribute |
|---|---|
| Issuer | `retenciones:Emisor@RfcE`, `@NomDenRazSocE`, `@RegimenFiscalE` |
| Receiver (national) | `retenciones:Receptor@NacionalidadR="Nacional"`, `Nacional@RfcR`, `@NomDenRazSocR`, `@DomicilioFiscalR` |
| Receiver (foreign) | `Receptor@NacionalidadR="Extranjero"`, `Extranjero@NumRegIdTribR`, `@NomDenRazSocR`, `@PaisResidR` |
| Document | `Retenciones@Version="2.0"`, `@FechaExp`, `@CveRetenc` (catálogo), `@LugarExpRetenc` |
| Period | `Periodo@MesIni`, `@MesFin`, `@Ejerc` (ejercicio fiscal) |
| Totals | `Totales@MontoTotOperacion`, `@MontoTotGrav`, `@MontoTotExent`, `@MontoTotRet` |
| Tax detail | `Totales/ImpRetenidos@BaseRet`, `@ImpuestoRet` (`01` ISR, `02` IVA), `@MontoRet`, `@TipoPagoRet` |
| CSD | `@SelloDigital`, `@NoCertificado`, `@Certificado` |

Mexican specifics: `CveRetenc` selects the withholding case and may require a matching complemento (e.g. `dividendos:Dividendos`, `intereses:Intereses`, `pagosaextranjeros:Pagos`). `TipoPagoRet` states whether the retention is provisional/definitivo.

---

## Document structure (retenciones:Retenciones)

```
retenciones:Retenciones (Version=2.0, FechaExp, CveRetenc, LugarExpRetenc, Sello, NoCertificado, Certificado)
├── retenciones:Emisor (RfcE, NomDenRazSocE, RegimenFiscalE)
├── retenciones:Receptor (NacionalidadR)
│   └── retenciones:Nacional (RfcR, NomDenRazSocR, DomicilioFiscalR)  -- or retenciones:Extranjero (NumRegIdTribR, PaisResidR)
├── retenciones:Periodo (MesIni, MesFin, Ejerc)
├── retenciones:Totales (MontoTotOperacion, MontoTotGrav, MontoTotExent, MontoTotRet)
│   └── retenciones:ImpRetenidos (BaseRet, ImpuestoRet, MontoRet, TipoPagoRet)
├── retenciones:Complemento (caso específico: Dividendos / Intereses / Pagos a extranjeros, ...)
└── retenciones:Complemento → tfd:TimbreFiscalDigital (UUID)  ← added by PAC
```

`ImpuestoRet`: `01` = ISR, `02` = IVA, `03` = IEPS. The root namespace is `retenciones` (`.../esquemas/retencionpago/2`), **not** `cfdi`.

---

## Calculation rules

- `Totales/@MontoTotOperacion` = total amount of the operation in the period; `@MontoTotGrav` + `@MontoTotExent` reconcile to it.
- `@MontoTotRet` = Σ of each `ImpRetenidos/@MontoRet`.
- Each `ImpRetenidos/@MontoRet` = `@BaseRet` × the applicable withholding rate for that `CveRetenc`/`ImpuestoRet`.
- The `Sello` is computed over the **cadena original** derived via the retenciones XSLT with a valid CSD; amounts in 2 decimals (MXN) unless a foreign-currency complemento applies.

---

## Worked example (CveRetenc 14 — pagos a residentes en el extranjero, abridged)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<retenciones:Retenciones
  xmlns:retenciones="http://www.sat.gob.mx/esquemas/retencionpago/2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.sat.gob.mx/esquemas/retencionpago/2 http://www.sat.gob.mx/esquemas/retencionpago/2/retencionpagov2.xsd"
  Version="2.0" FechaExp="2026-06-04T10:00:00" CveRetenc="14"
  LugarExpRetenc="64000" Sello="(sello CSD)"
  NoCertificado="30001000000400002463" Certificado="(base64)">
  <retenciones:Emisor RfcE="AAA010101AAA" NomDenRazSocE="ACME SA DE CV" RegimenFiscalE="601"/>
  <retenciones:Receptor NacionalidadR="Extranjero">
    <retenciones:Extranjero NumRegIdTribR="TAXID-998877" NomDenRazSocR="FOREIGN VENDOR LLC" PaisResidR="USA"/>
  </retenciones:Receptor>
  <retenciones:Periodo MesIni="06" MesFin="06" Ejerc="2026"/>
  <retenciones:Totales MontoTotOperacion="100000.00" MontoTotGrav="100000.00"
    MontoTotExent="0.00" MontoTotRet="25000.00">
    <retenciones:ImpRetenidos BaseRet="100000.00" ImpuestoRet="01"
      MontoRet="25000.00" TipoPagoRet="Pago definitivo"/>
  </retenciones:Totales>
  <retenciones:Complemento>
    <tfd:TimbreFiscalDigital
      xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital"
      Version="1.1" UUID="B2C3D4E5-F6A7-4890-BCDE-2345678901BC"
      FechaTimbrado="2026-06-04T10:00:30" RfcProvCertif="PAC010101AAA"
      SelloCFD="(sello del CFD)" NoCertificadoSAT="00001000000500000123"
      SelloSAT="(sello del SAT)"/>
  </retenciones:Complemento>
</retenciones:Retenciones>
```

When the `CveRetenc` requires it, add the case complemento (e.g. `dividendos:Dividendos`, `intereses:Intereses`) inside `retenciones:Complemento` alongside (before) the `tfd:TimbreFiscalDigital`, which the PAC appends on **timbrado**.

---

## Validation checklist

- [ ] Uses the `retenciones:Retenciones` root (namespace `.../retencionpago/2`), **not** `cfdi:Comprobante`; `Version="2.0"`
- [ ] Valid `CveRetenc` from the current catalog; matching case complemento included when required
- [ ] Issuer `RfcE`/`RegimenFiscalE` valid; receiver as `Nacional` (RfcR) or `Extranjero` (`NumRegIdTribR` + `PaisResidR`)
- [ ] `Periodo` (MesIni/MesFin/Ejerc) correct; `MontoTotGrav` + `MontoTotExent` = `MontoTotOperacion`
- [ ] `@MontoTotRet` = Σ `ImpRetenidos/@MontoRet`; each `MontoRet` = `BaseRet` × rate; `ImpuestoRet` (`01` ISR / `02` IVA) and `TipoPagoRet` correct
- [ ] `Sello` from the cadena original (retenciones XSLT) with a valid CSD; passes retenciones 2.0 XSD validation
- [ ] PAC **timbrado** succeeds and `tfd:TimbreFiscalDigital` with `UUID` is present

---

*Last updated: 2026-09-27 — confirm the active CFDI/SAT schema version, catálogos, and PAC/portal requirements against the current SAT specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Construir el archivo de lote DIOT (operaciones con terceros)

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `453e5aed-2880-4c21-a49e-e85db350cfd4`

Convierta las operaciones con terceros del periodo en el archivo de lote de la DIOT (Declaración Informativa de Operaciones con Terceros) que se carga en el portal del SAT —un registro por proveedor con Tipo de Tercero, Tipo de Operación, RFC del proveedor (o datos del extranjero), valor de actos por tasa de IVA y el IVA acreditable—, con reglas de cálculo, layout delimitado por barras y un ejemplo trabajado

**Full skill instructions — Construir el archivo de lote DIOT (operaciones con terceros):**

# Build DIOT Batch File (Operaciones con Terceros)

## Skill: Convert third-party operations into the DIOT batch file uploaded to the SAT portal

**Region:** Mexico (México)
**Category:** Tax — IVA (Declaración Informativa de Operaciones con Terceros)
**Does:** Takes a period's purchase/expense operations with suppliers and produces the **DIOT (Declaración Informativa de Operaciones con Terceros)** batch file — one record per proveedor with `Tipo de Tercero`, `Tipo de Operación`, supplier **RFC**, and the **IVA acreditable** broken down by rate — for upload to the SAT portal.

**System:** SAT DIOT — batch file (.txt pipe-delimited / .dec) uploaded via the SAT portal

> The DIOT is the **monthly** informative return of operations with third parties (mainly purchases and the input VAT — **IVA acreditable** — claimed on them). It is filed even with no operations. Records are loaded either by capture in the SAT online form or by uploading a **batch file** built from the accounting system. Supplier RFCs must be valid and the IVA amounts must reconcile with what was credited in the period's IVA return. Field positions and the accepted file layout change between versions — always build against the **current** DIOT specification.

---

## When this applies

- Every taxpayer obligated to file IVA reports the period's operations with suppliers in the DIOT, due by the **last day of the month following** the period (monthly).
- One record per supplier per `Tipo de Operación`; foreign suppliers without an RFC are reported with the nationality / foreign-resident fields instead.
- A **nil** DIOT ("sin operaciones") is still required when there is nothing to report.

---

## Input data required

| Field | DIOT meaning |
|---|---|
| Tipo de Tercero | `04` proveedor nacional, `05` proveedor extranjero, `15` proveedor global |
| Tipo de Operación | `03` prestación de servicios profesionales, `06` arrendamiento, `85` otros |
| RFC del proveedor | supplier RFC (13/12 chars) — omitted for foreign suppliers |
| ID fiscal / país (extranjero) | tax ID, nombre del extranjero, país de residencia |
| Valor de actos a la tasa de IVA 16% | base of operations taxed at 16% (IVA acreditable pagado) |
| Valor de actos a la tasa de IVA 8% (región fronteriza) | base at the 8% border rate |
| Actos a tasa 0% / exentos | value of zero-rated and exempt purchases |
| IVA retenido / IVA no acreditable | retained VAT and non-creditable VAT portions |
| IVA acreditable del periodo | input VAT actually credited |

Mexican specifics: report only **paid** operations (IVA is creditable when effectively paid). Amounts are entered as **whole pesos** (no decimals) in the batch layout. The sum of `IVA acreditable` across records should tie to the input VAT claimed on the IVA declaration.

---

## File layout (pipe-delimited batch record)

```
TipoTercero|TipoOperacion|RFC|IDFiscal|Nombre|PaisResidencia|Nacionalidad|
ValorActos16|IVA16|ValorActos16NoAcred|IVA16NoAcred|ValorActosFronteriza8|IVA8|
ValorActos0|ValorActosExentos|IVARetenido|IVADevoluciones|...
```

- One line per supplier/operation; fields separated by `|`; no header row.
- Empty numeric fields are `0`; monetary fields are integer pesos.
- `TipoTercero`/`TipoOperacion` use the DIOT catalog codes; foreign suppliers (`05`) leave `RFC` empty and fill `IDFiscal`, `Nombre`, `PaisResidencia`, `Nacionalidad`.

---

## Calculation rules

- `IVA16` (acreditable) = `ValorActos16` × 16% on operations actually paid in the period.
- Border-region purchases use the **8%** rate (`ValorActosFronteriza8` × 8%).
- Non-creditable VAT (e.g. on non-deductible expenses) goes in the `NoAcred` columns, not the acreditable columns.
- `IVARetenido` records VAT withheld from the supplier (e.g. fletes, honorarios, arrendamiento).
- Total `IVA acreditable` across all records must reconcile with the input VAT credited in the period's IVA monthly declaration.

---

## Worked example (three suppliers, pipe-delimited, whole pesos)

```
04|85|XAXX010101000||PROVEEDOR NACIONAL SA|||50000|8000|0|0|0|0|0|0|0|0
04|03|MABC850101AB4||DESPACHO CONTABLE SC|||20000|3200|0|0|0|0|0|0|3200|0
05|85||TAXID-998877|FOREIGN VENDOR LLC|USA|Estadounidense|0|0|0|0|0|0|0|12000|0|0
```

Reading line 1: proveedor nacional (`04`), otros (`85`), RFC `XAXX010101000`, base 50,000 at 16% → IVA acreditable 8,000. Line 2: servicios profesionales with 3,200 IVA retenido. Line 3: proveedor extranjero (`05`), no RFC, identified by `IDFiscal` `TAXID-998877`, `PaisResidencia` `USA` and `Nacionalidad` `Estadounidense`, with 12,000 in `ValorActosExentos`. The file is uploaded in the SAT DIOT application for the period.

---

## Validation checklist

- [ ] Period correct; a **nil** DIOT submitted if there are no operations
- [ ] One record per supplier per `Tipo de Operación`; `TipoTercero`/`TipoOperacion` from the current DIOT catalog
- [ ] National supplier RFCs valid; foreign suppliers (`05`) carry `IDFiscal`, `Nombre`, `PaisResidencia`, `Nacionalidad` (no RFC)
- [ ] Only **paid** operations included; amounts in **whole pesos**, empty numerics as `0`
- [ ] `IVA16`/`IVA8` consistent with the rate × base; non-creditable and retained VAT in their own columns
- [ ] Total IVA acreditable reconciles with the period's IVA monthly declaration
- [ ] File layout matches the current DIOT specification and loads without errors in the SAT portal

---

*Last updated: 2026-09-27 — confirm the active CFDI/SAT schema version, catálogos, and PAC/portal requirements against the current SAT specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Generar CFDI con complemento Carta Porte 3.1

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `66bed0b4-f869-4dcd-8ed2-575e8b450c7c`

Convierta un movimiento de traslado de mercancías en un CFDI 4.0 con el complemento Carta Porte 3.1 (cartaporte31:CartaPorte) —Ubicaciones de origen y destino, Mercancias, Autotransporte e IdentificacionVehicular, FiguraTransporte (operador) y distancia recorrida (TotalDistRec)— timbrado por un PAC que devuelve el TimbreFiscalDigital con el UUID, con reglas de cálculo y un ejemplo trabajado

**Full skill instructions — Generar CFDI con complemento Carta Porte 3.1:**

# Generate CFDI con Carta Porte 3.1 XML

## Skill: Convert a goods-transport movement into a CFDI with the Carta Porte 3.1 complemento, stamped by a PAC

**Region:** Mexico (México)
**Category:** Logistics — Traslado de mercancías (Carta Porte)
**Does:** Takes a goods-transport movement and produces a **CFDI 4.0** `cfdi:Comprobante` carrying the **complemento Carta Porte 3.1** (`cartaporte31:CartaPorte`) — `Ubicaciones` (origen/destino), `Mercancias`, and the transport means (`Autotransporte` / `FiguraTransporte`) — then stamped (**timbrado**) by a **PAC** which returns the **TimbreFiscalDigital** with the **UUID**.
**Standard:** SAT CFDI 4.0 (Anexo 20) + complemento Carta Porte 3.1

> The Carta Porte complemento accredits the legal transport and possession of goods on Mexican territory; carriers and shippers must carry it during the movement. It rides on either a `TipoDeComprobante="T"` (Traslado, own goods, no charge) or `TipoDeComprobante="I"` (Ingreso, transport service billed to a client). All claves (`ClaveProdServSTCC`, `ClaveUnidad`, `ClaveTransporte`, `ConfigVehicular`, `SubTipoRem`, road/port catalogs) come from the **current SAT Carta Porte catálogos (catCartaPorte)**. Validate against the Anexo 20 + Carta Porte 3.1 XSDs before stamping.

---

## When this applies

- Moving goods by road (autotransporte federal), rail, sea, or air on Mexican territory — whether transporting your own goods or providing a paid transport service.
- For a paid transport service use `TipoDeComprobante="I"` with `TranspInternac="No"` (domestic); for moving your own goods use `TipoDeComprobante="T"` (Traslado) with no taxable amount.
- `cartaporte31:CartaPorte@TotalDistRec` (total kilometres) is required for autotransporte; `@TranspInternac` flags cross-border movements (with `EntradaSalidaMerc`, `PaisOrigenDestino`, `ViaEntradaSalida`).

---

## Input data required

| Input | Node / attribute |
|---|---|
| Issuer / receiver (as any CFDI) | `cfdi:Emisor`, `cfdi:Receptor`, `Comprobante@TipoDeComprobante` (`T`/`I`) |
| Line concept | `cfdi:Concepto@ClaveProdServ` (`78101800` servicio de transporte de carga), `ObjetoImp` |
| Movement header | `CartaPorte@Version=3.1`, `@TranspInternac`, `@TotalDistRec` |
| Origin | `Ubicaciones/Ubicacion@TipoUbicacion="Origen"`, `@RFCRemitenteDestinatario`, `@FechaHoraSalidaLlegada`, `Domicilio` (CP, Estado, Pais) |
| Destination | `Ubicaciones/Ubicacion@TipoUbicacion="Destino"`, `@DistanciaRecorrida`, `Domicilio` |
| Goods | `Mercancias@PesoBrutoTotal`, `@UnidadPeso`, `@NumTotalMercancias`; per item `Mercancia@BienesTransp` (clave producto SAT/STCC), `@Descripcion`, `@Cantidad`, `@ClaveUnidad`, `@PesoEnKg`, `@MaterialPeligroso` |
| Road transport | `Autotransporte@PermSCT`, `@NumPermisoSCT`, `IdentificacionVehicular@ConfigVehicular/@PlacaVM/@AnioModeloVM`, `Seguros@AseguraRespCivil/@PolizaRespCivil` |
| Transport figure | `FiguraTransporte/TiposFigura@TipoFigura` (`01` operador), `@RFCFigura`, `@NumLicencia` |

Mexican specifics: every `Ubicacion` needs an `IDUbicacion` and a full `Domicilio`; the operator (`TipoFigura="01"`) requires a `NumLicencia`. For dangerous goods set `@MaterialPeligroso="Sí"` with `@CveMaterialPeligroso` and `@Embalaje`.

---

## Document structure

```
cfdi:Comprobante (Version=4.0, TipoDeComprobante=T|I)
├── cfdi:Emisor / cfdi:Receptor
├── cfdi:Conceptos/cfdi:Concepto (ClaveProdServ=78101800 / 78101801, ObjetoImp)
└── cfdi:Complemento
    └── cartaporte31:CartaPorte (Version=3.1, IdCCP, TranspInternac, TotalDistRec)
        ├── cartaporte31:Ubicaciones
        │   ├── Ubicacion (TipoUbicacion=Origen, RFCRemitenteDestinatario, FechaHoraSalidaLlegada, Domicilio)
        │   └── Ubicacion (TipoUbicacion=Destino, DistanciaRecorrida, Domicilio)
        ├── cartaporte31:Mercancias (PesoBrutoTotal, UnidadPeso, NumTotalMercancias)
        │   ├── Mercancia (BienesTransp, Descripcion, Cantidad, ClaveUnidad, PesoEnKg)
        │   └── Autotransporte (PermSCT, NumPermisoSCT; IdentificacionVehicular; Seguros)
        └── cartaporte31:FiguraTransporte/TiposFigura (TipoFigura=01, RFCFigura, NumLicencia)
```

The PAC then appends `tfd:TimbreFiscalDigital` (UUID). Carta Porte 3.1 also carries `IdCCP` — a 36-char identifier beginning with `CCC`.

---

## Calculation rules

- `CartaPorte/@TotalDistRec` = Σ of each destination `Ubicacion/@DistanciaRecorrida` (kilometres).
- `Mercancias/@PesoBrutoTotal` = Σ of each `Mercancia/@PesoEnKg`; `@NumTotalMercancias` = count of `Mercancia` nodes.
- For `TipoDeComprobante="T"` the `Comprobante@SubTotal`/`@Total` are `0` and lines carry no taxes; for `I` the transport fee is invoiced with IVA 16% as a normal CFDI (a persona moral client withholds 4% IVA on road freight, shown in `Impuestos/Retenciones`).
- Origin `FechaHoraSalidaLlegada` must precede destination arrival; distances and weights are positive.

---

## Worked example (TipoDeComprobante T, autotransporte, abridged)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante
  xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  xmlns:cartaporte31="http://www.sat.gob.mx/CartaPorte31"
  Version="4.0" Serie="CP" Folio="200" Fecha="2026-06-04T07:00:00"
  Sello="(sello CSD)" NoCertificado="30001000000400002463" Certificado="(base64)"
  SubTotal="0" Moneda="XXX" Total="0" TipoDeComprobante="T"
  Exportacion="01" LugarExpedicion="64000">
  <cfdi:Emisor Rfc="AAA010101AAA" Nombre="TRANSPORTES ACME SA DE CV" RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="AAA010101AAA" Nombre="TRANSPORTES ACME SA DE CV"
    DomicilioFiscalReceptor="64000" RegimenFiscalReceptor="601" UsoCFDI="S01"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="78101800" ClaveUnidad="E48" Cantidad="1"
      Descripcion="Servicio de traslado de mercancias" ValorUnitario="0" Importe="0" ObjetoImp="01"/>
  </cfdi:Conceptos>
  <cfdi:Complemento>
    <cartaporte31:CartaPorte Version="3.1"
      IdCCP="CCCb2c10-1d2e-4a3b-9c8d-0e1f2a3b4c5d" TranspInternac="No" TotalDistRec="850">
      <cartaporte31:Ubicaciones>
        <cartaporte31:Ubicacion TipoUbicacion="Origen" IDUbicacion="OR000001"
          RFCRemitenteDestinatario="AAA010101AAA" FechaHoraSalidaLlegada="2026-06-04T07:00:00">
          <cartaporte31:Domicilio CodigoPostal="64000" Estado="NLE" Pais="MEX"/>
        </cartaporte31:Ubicacion>
        <cartaporte31:Ubicacion TipoUbicacion="Destino" IDUbicacion="DE000001"
          RFCRemitenteDestinatario="AAA010101AAA" FechaHoraSalidaLlegada="2026-06-04T19:00:00"
          DistanciaRecorrida="850">
          <cartaporte31:Domicilio CodigoPostal="06000" Estado="CMX" Pais="MEX"/>
        </cartaporte31:Ubicacion>
      </cartaporte31:Ubicaciones>
      <cartaporte31:Mercancias PesoBrutoTotal="1200.000" UnidadPeso="KGM" NumTotalMercancias="1">
        <cartaporte31:Mercancia BienesTransp="50202306" Descripcion="Bebidas no alcoholicas"
          Cantidad="100" ClaveUnidad="XBX" PesoEnKg="1200.000" MaterialPeligroso="No"/>
        <cartaporte31:Autotransporte PermSCT="TPAF01" NumPermisoSCT="LF-1234567">
          <cartaporte31:IdentificacionVehicular ConfigVehicular="C2" PesoBrutoVehicular="14.5"
            PlacaVM="AB12345" AnioModeloVM="2022"/>
          <cartaporte31:Seguros AseguraRespCivil="Seguros Ejemplo SA" PolizaRespCivil="POL-998877"/>
        </cartaporte31:Autotransporte>
      </cartaporte31:Mercancias>
      <cartaporte31:FiguraTransporte>
        <cartaporte31:TiposFigura TipoFigura="01" RFCFigura="PELJ800101HJ2"
          NombreFigura="JUAN PEREZ LOPEZ" NumLicencia="A1234567"/>
      </cartaporte31:FiguraTransporte>
    </cartaporte31:CartaPorte>
  </cfdi:Complemento>
</cfdi:Comprobante>
```

For a billed transport service, switch to `TipoDeComprobante="I"`, invoice the freight with IVA 16% (plus the 4% IVA retention when the client is a persona moral), and set `ClaveProdServ="78101801"` (servicio de transporte de carga por carretera).

---

## Validation checklist

- [ ] Correct `TipoDeComprobante` (`T` own goods at zero value, `I` billed transport with IVA 16%)
- [ ] `cartaporte31:CartaPorte Version="3.1"` with a valid `IdCCP` and `@TranspInternac`
- [ ] Origen and Destino `Ubicacion` each have `IDUbicacion`, RFC, `FechaHoraSalidaLlegada` and full `Domicilio`
- [ ] `@TotalDistRec` = Σ destination `DistanciaRecorrida`; `Mercancias/@PesoBrutoTotal` = Σ `PesoEnKg`; `@NumTotalMercancias` correct
- [ ] `BienesTransp`, `ClaveUnidad`, `ConfigVehicular`, `PermSCT` from current catCartaPorte; `MaterialPeligroso` handled
- [ ] `Autotransporte` has `NumPermisoSCT`, vehicle plates and `Seguros`; operator figure (`TipoFigura="01"`) has `NumLicencia`
- [ ] Passes Anexo 20 + Carta Porte 3.1 XSD; PAC **timbrado** succeeds with `UUID`

---

*Last updated: 2026-09-27 — confirm the active CFDI/SAT schema version, catálogos, and PAC/portal requirements against the current SAT specifications before use.*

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
