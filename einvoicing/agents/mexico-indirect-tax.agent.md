# Agent: Mexico Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Mexico: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Mexico  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 4  
**Agent ID:** `bd0bff21-0b53-540b-b4e0-bd77213fb629`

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


[View skill details →](/ai-artifacts/einvoicing/skills/generate-cfdi-40-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Generar CFDI de Retenciones e información de pagos XML

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `5a44189b-6f98-40e8-8e85-fa54e2247db1`

Convierta las retenciones en el XML del CFDI de Retenciones e Información de Pagos (retenciones:Retenciones, esquema retencionpago 2.0, distinto del cfdi:Comprobante) —Emisor, Receptor nacional o extranjero, Periodo, Totales e ImpRetenidos (ISR/IVA) por CveRetenc, p. ej. pagos a residentes en el extranjero, dividendos o intereses— timbrado por un PAC que devuelve el TimbreFiscalDigital con el UUID, con un ejemplo trabajado


[View skill details →](/ai-artifacts/einvoicing/skills/generate-cfdi-retenciones-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Construir el archivo de lote DIOT (operaciones con terceros)

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `453e5aed-2880-4c21-a49e-e85db350cfd4`

Convierta las operaciones con terceros del periodo en el archivo de lote de la DIOT (Declaración Informativa de Operaciones con Terceros) que se carga en el portal del SAT —un registro por proveedor con Tipo de Tercero, Tipo de Operación, RFC del proveedor (o datos del extranjero), valor de actos por tasa de IVA y el IVA acreditable—, con reglas de cálculo, layout delimitado por barras y un ejemplo trabajado


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-diot-batch.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Generar CFDI con complemento Carta Porte 3.1

**Type:** Skill  
**Region:** mexico  
**Skill ID:** `66bed0b4-f869-4dcd-8ed2-575e8b450c7c`

Convierta un movimiento de traslado de mercancías en un CFDI 4.0 con el complemento Carta Porte 3.1 (cartaporte31:CartaPorte) —Ubicaciones de origen y destino, Mercancias, Autotransporte e IdentificacionVehicular, FiguraTransporte (operador) y distancia recorrida (TotalDistRec)— timbrado por un PAC que devuelve el TimbreFiscalDigital con el UUID, con reglas de cálculo y un ejemplo trabajado


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/generate-cfdi-carta-porte-xml.html)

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
