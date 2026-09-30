# Agent: Argentina End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Argentina: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Argentina  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `66135779-3f6e-5289-aaaa-09eda6c9ada0`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Argentina End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Factura Electrónica with CAE (ARCA WSFEv1); Build SIRE Retenciones/Percepciones File; Build Libro IVA Digital Import Files; Build F.931 / SICOSS Social Security Declaration; Build Libro de Sueldos Digital (LSD) Import File.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Factura Electrónica with CAE (ARCA WSFEv1)

**Type:** Skill  
**Region:** argentina  
**Skill ID:** `e0b99cb1-6788-4078-8283-991482263b22`

Convert a sale into the factura electrónica via the ARCA (ex-AFIP) web service WSFEv1, obtaining the CAE (Código de Autorización Electrónico) — CUIT, tipo de comprobante A/B/C, punto de venta, IVA 21%/10.5%, and the CAE plus vencimiento returned

**Full skill instructions — Build Factura Electrónica with CAE (ARCA WSFEv1):**

# Build Factura Electrónica with CAE (ARCA WSFEv1)

## Skill: Convert a sale into an authorised factura electrónica and obtain its CAE

**Region:** Argentina
**Category:** E-Invoicing — facturación electrónica
**Does:** Takes ordinary sale data and produces the request to the ARCA (ex-AFIP) web service **WSFEv1** (`FECAESolicitar`), which authorises the **factura electrónica** and returns the **CAE (Código de Autorización Electrónico)** and its fecha de vencimiento — the legal proof the comprobante was authorised.
**System:** ARCA (ex-AFIP) WSFEv1 (Web Service de Facturación Electrónica), RG 4291

> WSFEv1 is a SOAP web service: you first obtain a **Ticket de Acceso (TA)** from WSAA using a certificado digital, then call `FECAESolicitar`. The CAE returned (with its vencimiento) must be printed/embedded on the comprobante. Confirm the active WSFEv1 spec, the códigos de tipo de comprobante and the homologación vs producción endpoints before use.

---

## When this applies

- Any responsable inscripto (and many monotributistas) issuing comprobantes electrónicos: **Factura A** (to other responsables inscriptos, IVA discriminado), **Factura B** (to consumidores finales / exentos, IVA incluido) and **Factura C** (monotributo / exento, sin IVA).
- Also notas de crédito/débito A/B/C, which share the same web service with their own códigos de tipo de comprobante.
- Each **punto de venta** keeps its own correlative numbering per tipo de comprobante; the CAE must be requested **before** delivering the comprobante.

---

## Input data required

| Input | WSFEv1 field |
|---|---|
| Emisor CUIT, punto de venta, tipo de comprobante (A=1, B=6, C=11) | `Auth/Cuit`, `PtoVta`, `CbteTipo` |
| Número de comprobante (correlativo) | `CbteDesde` / `CbteHasta` |
| Fecha del comprobante (AAAAMMDD) | `CbteFch` |
| Receptor: tipo y número de documento (CUIT/CUIL/DNI) | `DocTipo`, `DocNro` |
| Condición frente al IVA del receptor | `CondicionIVAReceptorId` |
| Importe neto gravado, exento, no gravado | `ImpNeto`, `ImpOpEx`, `ImpTotConc` |
| Alícuotas de IVA y sus importes (21% = Id 5, 10.5% = Id 4) | `Iva/AlicIva` (`Id`, `BaseImp`, `Importe`) |
| Importe total y total de IVA | `ImpTotal`, `ImpIVA` |
| Concepto (1 productos, 2 servicios, 3 ambos) | `Concepto` |

For Concepto 2/3 (servicios), `FchServDesde`, `FchServHasta` and `FchVtoPago` are also required.

---

## Request structure (FECAESolicitar)

```
FECAESolicitar
└── FeCAEReq
    ├── FeCabReq        (CantReg, PtoVta, CbteTipo)
    └── FeDetReq/FECAEDetRequest
        ├── Concepto, DocTipo, DocNro
        ├── CbteDesde, CbteHasta, CbteFch
        ├── ImpTotal, ImpTotConc, ImpNeto, ImpOpEx, ImpIVA, ImpTrib
        ├── CondicionIVAReceptorId
        ├── MonId (PES), MonCotiz (1)
        └── Iva/AlicIva (Id, BaseImp, Importe) ...
```

Response `FECAEResponse/FeDetResp/FECAEDetResponse` returns `Resultado` (A=aprobado / R=rechazado), **`CAE`** and **`CAEFchVto`**.

---

## Calculation rules

- `ImpNeto` = suma de importes netos gravados; `ImpIVA` = suma de los `Importe` de cada `AlicIva` (BaseImp × alícuota).
- `ImpTotal` = `ImpTotConc` (no gravado) + `ImpNeto` + `ImpOpEx` (exento) + `ImpIVA` + `ImpTrib` (otros tributos).
- IVA alícuota Id: 3 = 0%, 4 = 10.5%, 5 = 21%, 6 = 27%, 8 = 5%, 9 = 2.5%.
- En **Factura A** el IVA se discrimina (`AlicIva` obligatorio); en **Factura C** `ImpIVA` = 0 y no se informan alícuotas gravadas.
- El número solicitado debe ser el **último autorizado + 1** para ese PtoVta y CbteTipo (consultar con `FECompUltimoAutorizado`).

---

## Worked example (Factura A, IVA 21%, request + response)

```xml
<FECAESolicitar xmlns="http://ar.gov.afip.dif.FEV1/">
  <Auth><Token>...</Token><Sign>...</Sign><Cuit>20304050609</Cuit></Auth>
  <FeCAEReq>
    <FeCabReq><CantReg>1</CantReg><PtoVta>3</PtoVta><CbteTipo>1</CbteTipo></FeCabReq>
    <FeDetReq>
      <FECAEDetRequest>
        <Concepto>1</Concepto>
        <DocTipo>80</DocTipo><DocNro>30712345671</DocNro>
        <CbteDesde>145</CbteDesde><CbteHasta>145</CbteHasta><CbteFch>20260604</CbteFch>
        <ImpTotal>121000.00</ImpTotal>
        <ImpTotConc>0.00</ImpTotConc>
        <ImpNeto>100000.00</ImpNeto>
        <ImpOpEx>0.00</ImpOpEx>
        <ImpIVA>21000.00</ImpIVA>
        <ImpTrib>0.00</ImpTrib>
        <CondicionIVAReceptorId>1</CondicionIVAReceptorId>
        <MonId>PES</MonId><MonCotiz>1</MonCotiz>
        <Iva>
          <AlicIva><Id>5</Id><BaseImp>100000.00</BaseImp><Importe>21000.00</Importe></AlicIva>
        </Iva>
      </FECAEDetRequest>
    </FeDetReq>
  </FeCAEReq>
</FECAESolicitar>
```

```xml
<!-- Respuesta -->
<FECAEDetResponse>
  <Concepto>1</Concepto><DocTipo>80</DocTipo><DocNro>30712345671</DocNro>
  <CbteDesde>145</CbteDesde><CbteHasta>145</CbteHasta>
  <Resultado>A</Resultado>
  <CAE>74123456789012</CAE>
  <CAEFchVto>20260614</CAEFchVto>
</FECAEDetResponse>
```

The CAE `74123456789012` and its vencimiento `2026-06-14` must be printed on the Factura A (with the código de barras / QR del comprobante).

---

## Validation checklist

- [ ] Ticket de Acceso (TA) válido obtenido de **WSAA** con certificado digital antes de llamar a WSFEv1
- [ ] `CbteTipo` correcto (A=1 / B=6 / C=11, o las notas de crédito/débito correspondientes) y `PtoVta` habilitado
- [ ] `CbteDesde` = último autorizado + 1 para ese PtoVta y CbteTipo (`FECompUltimoAutorizado`)
- [ ] `CondicionIVAReceptorId` informado y coherente con el tipo de comprobante
- [ ] `ImpTotal` = ImpTotConc + ImpNeto + ImpOpEx + ImpIVA + ImpTrib; `ImpIVA` = suma de `AlicIva/Importe`
- [ ] En Factura A el IVA está discriminado por alícuota (Id 5 = 21%, Id 4 = 10.5%)
- [ ] Respuesta con `Resultado = A`; **CAE** y **CAEFchVto** guardados e impresos en el comprobante
- [ ] Uso del entorno correcto (homologación vs producción)

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ARCA/AFIP requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build SIRE Retenciones/Percepciones File

**Type:** Skill  
**Region:** argentina  
**Skill ID:** `b51e6612-8192-477e-9066-59dcc012f002`

Convert withholding data into the SIRE (Sistema Integral de Retenciones Electrónicas) file for ARCA — retenciones and percepciones of IVA and Ganancias and the resulting certificados

**Full skill instructions — Build SIRE Retenciones/Percepciones File:**

# Build SIRE Retenciones/Percepciones File

## Skill: Convert withholding data into the SIRE import file and certificados

**Region:** Argentina
**Category:** Tax — Retenciones y percepciones (SIRE)
**Does:** Takes the retenciones and percepciones practised (IVA and Ganancias) and produces the import file for the **SIRE (Sistema Integral de Retenciones Electrónicas)** of ARCA (ex-AFIP), which generates the **certificados de retención/percepción** and consolidates the declaración jurada del agente de retención.
**System:** ARCA (ex-AFIP) — SIRE (Sistema Integral de Retenciones Electrónicas), RG 4523 / RG 5531

> SIRE unifies the old SICORE/SIJP retention regimes: you import the retenciones/percepciones del período, the system emits each **certificado** (with its número) and produces the DDJJ con el saldo a depositar. Confirm the active régimen codes, the diseño de importación and the período obligation against the current ARCA specs before use.

---

## When this applies

- Agentes de retención/percepción de **IVA** and **Impuesto a las Ganancias** (and other regímenes incorporated into SIRE) must record each retención/percepción and emit the certificado.
- Frequency: retenciones are grouped por **quincena/mes** según el régimen; the DDJJ and pago follow the calendario de vencimientos.
- Carga manual or **importación de archivo** de texto en el servicio SIRE con clave fiscal.

---

## Input data required

| Input | Field |
|---|---|
| CUIT del agente, período (AAAAMM), quincena | cabecera |
| Por operación: fecha de la retención/percepción | `fecha` |
| Impuesto y régimen (código de IVA o Ganancias) | `codImpuesto`, `codRegimen` |
| CUIT del sujeto retenido/percibido | `cuitRetenido` |
| Comprobante que origina la operación (tipo, número) | `tipoCbte`, `nroCbte` |
| Base de cálculo (monto sujeto a retención) | `baseImponible` |
| Importe retenido/percibido | `importeRetencion` |
| Tipo (retención / percención) y condición | `tipoOperacion` |

---

## File structure (registro de importación SIRE)

Archivo de texto, un registro por retención/percepción:

```
SIRE — registro de comprobante de retención/percepción
  cuitAgente(11) | periodo(AAAAMM) | secuencia
  codImpuesto(4)        # p.ej. IVA / Ganancias
  codRegimen(4)         # régimen específico dentro del impuesto
  fechaRetencion(AAAAMMDD)
  tipoComprobanteOrigen | numeroComprobanteOrigen
  cuitSujetoRetenido(11)
  importeBase | importeRetencion
  condición / alícuota aplicada
  → el sistema asigna nroCertificado al emitir el certificado
```

Los importes se informan según el diseño vigente; cada registro válido genera un **certificado de retención/percepción** que se entrega al sujeto retenido.

---

## Calculation rules

- `importeRetencion` = base imponible × alícuota del régimen, aplicando el **mínimo no sujeto a retención** y los topes del régimen (si la base no supera el mínimo, no corresponde retener).
- En **Ganancias** la retención sigue las escalas/alícuotas del régimen (RG 830 y otros); en **IVA** las alícuotas del régimen de retención (p.ej. el 50%/80%/100% del IVA de la operación según el caso).
- El **saldo a depositar** del período = suma de retenciones/percepciones practicadas − retenciones a favor / saldos, por impuesto.
- Cada certificado debe poder conciliarse con el comprobante de compra/pago que lo originó.

---

## Worked example (retención de Ganancias, régimen servicios)

```
# SIRE — importación de retenciones (campos separados solo para lectura)
cuitAgente   : 20304050609
periodo      : 202606
codImpuesto  : 0217   (Impuesto a las Ganancias)
codRegimen   : 0078   (servicios / honorarios — verificar código vigente)
fechaRet     : 20260604
cbteOrigen   : FAC A 0003-00000145
cuitRetenido : 27205060702
importeBase  : 100000.00
alicuota     : 2.00%
importeRet   : 2000.00
→ certificado emitido Nº 0003-00000000931
```

Base 100.000,00 × 2% = 2.000,00 de retención de Ganancias. SIRE emite el certificado Nº 0003-00000000931 para el sujeto retenido y suma la retención al saldo a depositar del período.

---

## Validation checklist

- [ ] CUIT del agente, período y quincena correctos en la cabecera
- [ ] Cada operación con `codImpuesto` y `codRegimen` válidos (IVA / Ganancias) según el régimen vigente
- [ ] CUIT del sujeto retenido válido y comprobante de origen identificado
- [ ] Aplicado el **mínimo no sujeto a retención** y la alícuota del régimen; sin retener por debajo del mínimo
- [ ] `importeRetencion` = base × alícuota del régimen
- [ ] Un **certificado** emitido por cada retención/percepción y entregado al sujeto retenido
- [ ] Saldo a depositar = suma de retenciones/percepciones del período por impuesto
- [ ] Archivo importado en SIRE con clave fiscal según el diseño vigente; DDJJ presentada en término

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ARCA/AFIP requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Libro IVA Digital Import Files

**Type:** Skill  
**Region:** argentina  
**Skill ID:** `57b97b74-9928-4f13-82a8-e98750179539`

Convert sales and purchase ledgers into the Libro IVA Digital import files for the ARCA portal — comprobantes emitidos and recibidos with alícuotas de IVA — the digital VAT books that replace the manual libros

**Full skill instructions — Build Libro IVA Digital Import Files:**

# Build Libro IVA Digital Import Files

## Skill: Convert sales and purchase ledgers into the Libro IVA Digital files

**Region:** Argentina
**Category:** VAT — IVA (Libro IVA Digital)
**Does:** Takes the libros de ventas y compras (comprobantes emitidos y recibidos) and produces the fixed-width text files imported into the **Libro IVA Digital** portal of ARCA (ex-AFIP) — cabecera, comprobantes, alícuotas de IVA — which the portal consolidates into the libro IVA presented monthly.
**System:** ARCA (ex-AFIP) — Libro IVA Digital (servicio web con clave fiscal), RG 4597

> The Libro IVA Digital replaces the paper/manual libro IVA: you import several **text files** (registros de comprobantes and their alícuotas) per período, the portal validates and totals them, and you confirm/present the libro. Confirm the active diseño de registro (field positions and lengths) and the período obligation against the current ARCA specs before use.

---

## When this applies

- Responsables inscriptos en IVA must keep the **Libro IVA Digital** and present it for each período mensual (some sujetos have cuatrimestral regimes).
- Covers both **comprobantes emitidos** (libro de ventas) and **comprobantes recibidos** (libro de compras), including créditos/débitos and importaciones.
- Importación de archivos de texto (o carga manual / importación desde el sistema de gestión) en el servicio Libro IVA Digital con clave fiscal.

---

## Input data required

| Input | Field |
|---|---|
| CUIT, período (AAAAMM) | cabecera |
| Por comprobante: fecha, tipo de comprobante (cód.), punto de venta, número | registro de comprobante |
| Documento del cliente/proveedor (tipo y número, CUIT) | `DocTipo`, `DocNro` |
| Importe total, neto gravado, exento, no gravado, percepciones | importes del comprobante |
| Por alícuota: base imponible, código de alícuota, importe de IVA | registro de alícuotas |
| Tipo de cambio y moneda (si extranjera) | `MonId`, `MonCotiz` |

---

## File structure (registros de texto)

Cada archivo es de **ancho fijo**, un registro por línea. Para ventas (y análogo para compras):

```
REGINFO_CV_VENTAS_CBTE.txt      → un registro por comprobante emitido
  fecha(AAAAMMDD) | tipoCbte(3) | ptoVta(5) | nroCbte(20) | ...
  docTipo(2) | docNro(20) | denominaciónReceptor(30)
  impTotal | impTotalNoGrav | impOpExentas | impPercIVA | impPercIIBB | ...
  alicuotasIVA(cantidad) | codMoneda(3) | tipoCambio | impIVA | impOtrosTributos

REGINFO_CV_VENTAS_ALICUOTAS.txt → un registro por alícuota de cada comprobante
  tipoCbte(3) | ptoVta(5) | nroCbte(20) | importeNetoGravado | alicuotaCód(4) | impuestoLiquidado

REGINFO_CV_COMPRAS_CBTE.txt / REGINFO_CV_COMPRAS_ALICUOTAS.txt → análogo para compras
```

Códigos de alícuota: 0003 = 0%, 0004 = 10.5%, 0005 = 21%, 0006 = 27%, 0008 = 5%, 0009 = 2.5%. Los importes van **sin separadores de miles**, con la cantidad de decimales que define el diseño (los registros completos usan importes enteros en centavos según el diseño vigente).

---

## Calculation rules

- El `impuestoLiquidado` de cada registro de alícuota = base imponible × alícuota.
- La suma de `impuestoLiquidado` de las alícuotas de un comprobante debe **coincidir** con el IVA total informado en el registro del comprobante.
- `impTotal` del comprobante = neto gravado + IVA + exento + no gravado + percepciones/otros tributos.
- El **crédito fiscal** (compras) y el **débito fiscal** (ventas) que el portal totaliza deben conciliar con la **DDJJ de IVA (F.2002 / F.731)** del período.
- Las notas de crédito reducen el débito/crédito del período según corresponda.

---

## Worked example (ventas — un comprobante con IVA 21%)

```
# REGINFO_CV_VENTAS_CBTE.txt  (campos separados aquí solo para lectura)
20260604 | 001 | 00003 | 00000000000000000145 | 80 | 30712345671 | CLIENTE SA          | 121000.00 | 0.00 | 0.00 | 0.00 | 0.00 | 1 | PES | 1.000000 | 21000.00 | 0.00

# REGINFO_CV_VENTAS_ALICUOTAS.txt
001 | 00003 | 00000000000000000145 | 100000.00 | 0005 | 21000.00
```

Base gravada 100.000,00 × 21% = 21.000,00 de IVA → importe total 121.000,00. El portal Libro IVA Digital importa ambos archivos, valida la consistencia y suma el débito fiscal del período.

---

## Validation checklist

- [ ] Un registro en VENTAS_CBTE / COMPRAS_CBTE por cada comprobante del período
- [ ] La cantidad de alícuotas declarada en el registro del comprobante coincide con sus registros en ALICUOTAS
- [ ] Suma de `impuestoLiquidado` por comprobante = IVA total del comprobante
- [ ] Código de alícuota correcto (0005 = 21%, 0004 = 10.5%) y base imponible × alícuota = impuesto
- [ ] `impTotal` = neto + IVA + exento + no gravado + percepciones
- [ ] Comprobantes en moneda extranjera con `MonId` y tipo de cambio informados
- [ ] Débito y crédito fiscal totalizados concilian con la **DDJJ de IVA** del período
- [ ] Archivos de ancho fijo según el diseño de registro vigente, importados y libro confirmado en el portal

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ARCA/AFIP requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build F.931 / SICOSS Social Security Declaration

**Type:** Skill  
**Region:** argentina  
**Skill ID:** `335260ff-88d9-479b-ad1e-7d616449e03f`

Convert payroll into the F.931 / SICOSS declaración jurada de aportes y contribuciones de seguridad social via the SICOSS / Declaración en Línea — aportes (jubilación, obra social) and contribuciones patronales

**Full skill instructions — Build F.931 / SICOSS Social Security Declaration:**

# Build F.931 / SICOSS Social Security Declaration

## Skill: Convert payroll into the F.931 / SICOSS declaración jurada de seguridad social

**Region:** Argentina
**Category:** Social Security — seguridad social (F.931 / SICOSS)
**Does:** Takes the monthly payroll bases (remuneraciones imponibles por legajo) and produces the **F.931** declaración jurada de aportes y contribuciones de seguridad social, computed by **SICOSS** (Sistema de Cálculo de Obligaciones de la Seguridad Social) and presented via **Declaración en Línea** or the SICOSS import file to ARCA (ex-AFIP).
**System:** ARCA (ex-AFIP) — SICOSS / Declaración en Línea, F.931 (SIPA)

> The F.931 is the monthly DDJJ of aportes (employee) and contribuciones (employer) to the SIPA, obra social, ANSSAL, ART and other regímenes. You either load each legajo in **Declaración en Línea** or import a **SICOSS text file**; SICOSS computes the F.931 and the VEP (Volante Electrónico de Pago). Confirm the active alícuotas, the tope/base imponible máxima, the códigos de modalidad/situación de revista and the período obligation against the current ARCA specs before use.

---

## When this applies

- Empleadores con personal en relación de dependencia comprendido en el SIPA, presentando la F.931 **mensual** con el detalle de cada legajo (CUIL, bases imponibles, aportes y contribuciones).
- Cubre aportes del trabajador (jubilación, INSSJP/PAMI, obra social) y contribuciones patronales (SIPA, INSSJP, asignaciones familiares, FNE, obra social), más ART y seguro de vida obligatorio según el caso.
- Carga en **Declaración en Línea** o **importación del archivo SICOSS** con clave fiscal; normalmente se alimenta del Libro de Sueldos Digital.

---

## Input data required

| Input | SICOSS / F.931 field |
|---|---|
| CUIT del empleador, período (AAAAMM) | cabecera de la DDJJ |
| Por legajo: CUIL del trabajador | `cuil` |
| Código de modalidad de contratación, situación de revista | `modalidad`, `revista` |
| Código de obra social, condición, actividad, zona | códigos del legajo |
| Remuneración total y remuneraciones imponibles (Rem. 1 a 9 del SIPA) | `remImponible1..9` |
| Importe del SAC y conceptos no remunerativos | bases adicionales |
| Cantidad de adherentes a obra social | `adherentes` |
| Alícuota ART y cuota fija ART (si corresponde) | módulo ART |

---

## File structure (registro SICOSS por legajo)

Archivo de **ancho fijo**, un registro por legajo (más la cabecera del período):

```
SICOSS — registro de trabajador (posiciones según diseño vigente)
  CUIL(11)
  códigos: modalidad de contratación | situación de revista (1/2/3) | obra social
  condición(2) | actividad(3) | zona(1)
  Rem. imponible 1   (base SIPA — aportes y contribuciones)
  Rem. imponible 2..9 (obra social, INSSJP, topes diferenciales)
  remuneración total | importe SAC
  cantidad de adherentes a obra social
  importe a detraer / mínimo no imponible de contribuciones (Dto. 814/Ley vigente)
```

La cabecera lleva CUIT del empleador, período (AAAAMM) y los totales que SICOSS recalcula al procesar los legajos.

---

## Calculation rules

- **Aportes del trabajador** (retenidos del sueldo): jubilación (SIPA) 11%, INSSJP/PAMI 3%, obra social 3% — sobre la **Rem. imponible** correspondiente, topeada por la **base imponible máxima** del período.
- **Contribuciones patronales** (a cargo del empleador): SIPA + INSSJP + asignaciones familiares + FNE según la alícuota unificada del Dto. 814/2001 (12,35% o 10,77% según el tipo de empleador), más obra social 6% y ANSSAL; aplicar el **mínimo no imponible / detracción** por trabajador vigente.
- La **Rem. imponible 1** (base SIPA) tiene tope máximo; la base de obra social y la de INSSJP pueden tener topes propios (Rem. 4 / Rem. 8 según el diseño).
- El **SAC** se prorratea o se computa en su período de pago con base imponible propia.
- **ART**: cuota fija por trabajador + alícuota sobre la masa salarial, según el contrato con la Aseguradora de Riesgos del Trabajo.
- El **total a depositar** = aportes + contribuciones − créditos (asignaciones familiares pagadas, reducciones); SICOSS genera el VEP por ese saldo.
- Las bases y la nómina deben conciliar con el **Libro de Sueldos Digital** del mismo período.

---

## Worked example (un legajo, base imponible 880.000)

```
# SICOSS / F.931 — período 202606 (campos separados solo para lectura)
# Cabecera
CUIT empleador : 30712345671
periodo        : 202606
cantidad legajos: 1

# Registro de trabajador
CUIL            : 20281234561
modalidad       : 008 (tiempo indeterminado)
situacion revista: 01 (activo mes completo)
obra social     : 123456
remImponible1   : 880000.00   # base SIPA
remImponible4   : 880000.00   # base obra social
remuneracion total: 880000.00
SAC             : 0.00
adherentes OS   : 0

# Cálculo (alícuotas vigentes — verificar)
Aportes trabajador  : 11% jubil + 3% PAMI + 3% OS = 149600.00
Contribuciones patron: SIPA/INSSJP/AAFF/FNE 12.35% + OS 6%  (sobre base con detracción)
```

SICOSS recalcula aportes y contribuciones a partir de la base, aplica la detracción del mínimo no imponible de contribuciones, arma el **F.931** y emite el **VEP** por el saldo a depositar del período.

---

## Validation checklist

- [ ] Cabecera con CUIT del empleador y período (AAAAMM); cantidad de legajos coincide con los registros
- [ ] Cada legajo con CUIL válido, modalidad de contratación y situación de revista correctas
- [ ] Rem. imponibles (1 a 9) cargadas y topeadas por la base imponible máxima vigente del período
- [ ] Aportes del trabajador (jubilación 11%, PAMI 3%, obra social 3%) sobre la base correcta
- [ ] Contribuciones patronales con la alícuota unificada (Dto. 814) y la detracción del mínimo no imponible aplicada
- [ ] SAC y conceptos no remunerativos tratados con su base correspondiente
- [ ] Módulo ART (cuota fija + alícuota) informado cuando corresponde
- [ ] Nómina y bases concilian con el **Libro de Sueldos Digital**; F.931 presentado y **VEP** pagado en término

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ARCA/AFIP requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Libro de Sueldos Digital (LSD) Import File

**Type:** Skill  
**Region:** argentina  
**Skill ID:** `fd2761b6-66b7-4429-80bb-3a24d21da4a1`

Convert payroll into the Libro de Sueldos Digital import file submitted to ARCA — conceptos remunerativos and no remunerativos producing the F.1357 — the digital payroll book

**Full skill instructions — Build Libro de Sueldos Digital (LSD) Import File:**

# Build Libro de Sueldos Digital (LSD) Import File

## Skill: Convert payroll into the Libro de Sueldos Digital file submitted to ARCA

**Region:** Argentina
**Category:** Payroll — liquidación de sueldos (Libro de Sueldos Digital)
**Does:** Takes the monthly liquidación de sueldos (legajos, conceptos remunerativos y no remunerativos, retenciones) and produces the import file loaded into the **Libro de Sueldos Digital (LSD)** service of ARCA (ex-AFIP), which replaces the rúbrica del libro Art. 52 LCT and pre-loads the **F.931** and the **F.1357 (recibo / hoja de movimiento)**.
**System:** ARCA (ex-AFIP) — Libro de Sueldos Digital (LSD), RG 3781 / RG 5250

> The LSD replaces the paper libro de sueldos (Art. 52 Ley de Contrato de Trabajo): you import a **fixed-width text file** of registros (cabecera del empleador, legajos y conceptos liquidados) into the LSD service con clave fiscal, the system validates and rubrica el período, and it feeds the F.1357 and the F.931. Confirm the active diseño de registro (posiciones y longitudes), the tabla de conceptos and the período obligation against the current ARCA specs before use.

---

## When this applies

- Empleadores comprendidos en el SIPA (Sistema Integrado Previsional Argentino) obligados a llevar el libro especial del Art. 52 LCT en formato digital — la mayoría de los empleadores, según el cronograma de incorporación obligatoria por jurisdicción/actividad.
- Cubre la liquidación **mensual** de haberes (y liquidaciones especiales: SAC / aguinaldo, vacaciones, liquidación final) por cada legajo.
- Importación de archivo de texto (o carga desde el aplicativo de gestión) en el servicio Libro de Sueldos Digital con clave fiscal; el sistema rubrica el período y genera el F.1357.

---

## Input data required

| Input | LSD field |
|---|---|
| CUIT del empleador, período (AAAAMM) | cabecera del empleador |
| Por legajo: CUIL del trabajador, fecha de ingreso, modalidad de contratación | registro de legajo |
| Situación de revista, código de actividad, condición, zona | registro de legajo |
| Conceptos liquidados: código de concepto y tipo (remunerativo / no remunerativo / retención) | registro de concepto |
| Cantidad/unidad (días, horas) e importe por concepto | `cantidad`, `importe` |
| Remuneración sujeta a aportes (bases imponibles SIPA 1 a 9) | bases por legajo |
| Obra social, sindicato y otras retenciones | conceptos de retención |

---

## File structure (registros de texto LSD)

Archivo de **ancho fijo**, un registro por línea, con tipos de registro encadenados:

```
Registro 1 — Cabecera del empleador
  CUIT(11) | período(AAAAMM) | versión del diseño

Registro 2 — Legajo (uno por trabajador liquidado)
  CUIL(11) | apellido y nombre | fecha ingreso | modalidad contratación
  situación de revista | código condición | código actividad | zona

Registro 3 — Concepto liquidado (varios por legajo)
  CUIL(11) | código de concepto | tipo (R=remunerativo / N=no remunerativo / D=descuento)
  cantidad | unidad | importe | base/remuneración asociada

Registro 4 — Bases imponibles del legajo (Rem. 1 a 9 del SIPA)
  CUIL(11) | remImponible1..9 | importe SAC | adicionales
```

Los importes van **sin separadores de miles**, con los decimales que define el diseño. Cada concepto usa el **código de la tabla de conceptos** del empleador, clasificado en remunerativo, no remunerativo o descuento.

---

## Calculation rules

- **Total remunerativo** = suma de conceptos tipo R; **total no remunerativo** = suma de conceptos tipo N; **total de descuentos** = suma de conceptos tipo D.
- **Neto a cobrar** = total remunerativo + total no remunerativo − descuentos (aportes del trabajador + otras retenciones).
- La **remuneración sujeta a aportes** (Rem. 4 / bases SIPA) se calcula sobre los conceptos remunerativos, topeada por el **MOPRE / tope máximo de la base imponible previsional** del período.
- Aportes del trabajador: jubilación 11%, INSSJP (PAMI) 3%, obra social 3% sobre la base imponible (verificar alícuotas y topes vigentes).
- El SAC (aguinaldo) integra base imponible propia (Rem. correspondiente) y se informa con su concepto específico.
- Los totales por legajo y por período deben conciliar con el **F.931 / SICOSS** del mismo período.

---

## Worked example (un legajo, sueldo mensual con descuentos)

```
# Libro de Sueldos Digital — período 202606 (campos separados solo para lectura)
# Registro 1 — Cabecera
01 | 30712345671 | 202606

# Registro 2 — Legajo
02 | 20281234561 | PEREZ, JUAN | 20150301 | 008 (tiempo indeterminado) | 01 | 99 | 0

# Registro 3 — Conceptos
03 | 20281234561 | 0001 SUELDO BASICO        | R | 30 | dias  | 800000.00
03 | 20281234561 | 0002 ANTIGUEDAD           | R |     |       |  80000.00
03 | 20281234561 | 0100 JUBILACION 11%       | D |     |       |  96800.00
03 | 20281234561 | 0101 LEY 19032 (PAMI) 3%  | D |     |       |  26400.00
03 | 20281234561 | 0102 OBRA SOCIAL 3%       | D |     |       |  26400.00

# Registro 4 — Bases imponibles SIPA
04 | 20281234561 | rem1=880000.00 | rem4=880000.00 | SAC=0.00
```

Remunerativo 880.000,00 → aportes del trabajador 96.800 + 26.400 + 26.400 = 149.600,00 → neto a cobrar 730.400,00. El servicio LSD rubrica el período, genera el **F.1357** (hoja de movimiento / recibo) y pre-carga las bases para el F.931.

---

## Validation checklist

- [ ] Cabecera con CUIT del empleador y período (AAAAMM) correctos y versión de diseño vigente
- [ ] Un registro de legajo por cada trabajador liquidado, con CUIL válido y situación de revista correcta
- [ ] Cada concepto con su código de la tabla de conceptos y tipo (R / N / D) correcto
- [ ] Remuneración sujeta a aportes topeada por el máximo de la base imponible previsional del período
- [ ] Aportes del trabajador (jubilación 11%, PAMI 3%, obra social 3%) calculados sobre la base correcta
- [ ] SAC liquidado con su concepto y base imponible propios cuando corresponde
- [ ] Neto a cobrar = remunerativo + no remunerativo − descuentos
- [ ] Totales del período concilian con el **F.931 / SICOSS**; libro rubricado y **F.1357** generado en el portal

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ARCA/AFIP requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
