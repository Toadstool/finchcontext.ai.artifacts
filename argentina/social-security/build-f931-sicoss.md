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
CUIT empleador : 30712345678
periodo        : 202606
cantidad legajos: 1

# Registro de trabajador
CUIL            : 20281234567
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

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and ARCA/AFIP requirements against the current specifications before use.*
