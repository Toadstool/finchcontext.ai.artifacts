# Agent: Brazil Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Brazil: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Brazil  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 4  
**Agent ID:** `8accb16f-0adc-5042-b01c-f872ef042ea6`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Brazil Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build SPED EFD-Contribuições (PIS/COFINS) text file; Build SPED Fiscal — EFD ICMS/IPI text file; Generate NF-e (Nota Fiscal Eletrônica, modelo 55) XML; Generate NFS-e Padrão Nacional (DPS → NFS-e) XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build SPED EFD-Contribuições (PIS/COFINS) text file

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `2cb7862f-f380-4f9c-b4de-ef100fe2750e`

Convert revenue, acquisitions and credit data into the SPED EFD-Contribuições pipe-delimited text file (blocos 0, A, C, D, F, I, M, P, 1, 9), computing the PIS/Pasep and COFINS apuração (and CPRB when due), validated and transmitted via the PVA EFD-Contribuições through ReceitaNet


**Full skill instructions — Build SPED EFD-Contribuições (PIS/COFINS) text file:**

# Build SPED EFD-Contribuições (PIS/Pasep & COFINS, pipe-delimited)

## Skill: Convert revenue and credit data into the EFD-Contribuições text file

**Region:** Brazil (Brasil)
**Category:** SPED — EFD-Contribuições (PIS/Pasep, COFINS, Contribuição Previdenciária sobre a Receita)
**Does:** Takes a period's revenue, acquisitions and credit data and produces the **SPED EFD-Contribuições** pipe-delimited (`|`) text file, organised into **blocos 0, A, C, D, F, I, M, P, 1, 9**, computing the **PIS/Pasep** and **COFINS** apuração (and, when due, the **CPRB**), validated and transmitted via the **PVA EFD-Contribuições** through **ReceitaNet**.
**Standard:** EFD-Contribuições — IN RFB (Guia Prático da EFD-Contribuições, leiaute vigente)

> The EFD-Contribuições reports the bases and apuração of PIS/Pasep and COFINS (mercadorias in Bloco C, serviços in Bloco A, financial/other receipts in Bloco F), with the consolidated apuração in **Bloco M**. Each line is a pipe-delimited **registro**; blocks carry opening/closing/totaliser records. Confirm the active leiaute/Guia Prático and the regime (cumulativo / não-cumulativo) before use.

---

## When this applies

- Pessoas jurídicas de direito privado contribuintes do **PIS/Pasep** e da **COFINS** (lucro real, presumido, and immune/isentas with revenue), generally **mensal**.
- Entities subject to the **Contribuição Previdenciária sobre a Receita Bruta (CPRB)** report it in **Bloco P**.
- The file is validated in the **PVA**, signed with **certificado ICP-Brasil** and transmitted via **ReceitaNet**.

---

## Input data required

| Group | Fields |
|---|---|
| Abertura (Bloco 0) | CNPJ, nome, período (`DT_INI`/`DT_FIN`), `IND_NAT_PJ`, `IND_ATIV`, `COD_INC_TRIB` (regime de incidência) |
| Cadastros (Bloco 0) | participantes (0150), itens (0200), tabela de CST/natureza de receita |
| Serviços / receitas (Bloco A) | documentos de serviço (A100), itens e PIS/COFINS por CST (A170) |
| Mercadorias (Bloco C) | NF-e (C100), itens e PIS/COFINS (C170), consolidação (C180/C190) |
| Serviços energia/comunicação (Bloco D) | D100/D200 |
| Demais documentos e operações (Bloco F) | receitas financeiras, F100, créditos diversos, F500/F550 (presumido) |
| Apuração (Bloco M) | M100/M105 (créditos PIS), M200/M210 (apuração PIS), M500/M505 (créditos COFINS), M600/M610 (apuração COFINS) |
| CPRB (Bloco P) | P100/P200 (apuração da contribuição previdenciária sobre a receita) |
| Encerramento | Bloco 1 (controles), Bloco 9 (9900/9999) |

---

## File structure (registros, pipe-delimited)

```
|0000| abertura — CNPJ, período, COD_INC_TRIB (regime), IND_APRO_CRED
|0001|...|0990| Bloco 0 (participantes 0150, itens 0200)
|A001|...|A990| Bloco A — serviços (A100 documento, A170 item com CST/PIS/COFINS)
|C001|...|C990| Bloco C — mercadorias (C100, C170, C180/C181/C185, C190)
|D001|...|D990| Bloco D — serviços de transporte/energia/comunicação
|F001|...|F990| Bloco F — demais documentos e operações (F100, F500/F550)
|M001| abertura do Bloco M (apuração das contribuições)
|M100|/|M105| crédito de PIS/Pasep (CST 50–66) por natureza da base
|M200|/|M210| consolidação e apuração do PIS/Pasep do período
|M500|/|M505| crédito de COFINS
|M600|/|M610| consolidação e apuração da COFINS
|M990| encerramento do Bloco M
|P001|...|P990| Bloco P — CPRB (P100/P200)
|1001|...|1990| Bloco 1 — controles e operações extemporâneas
|9001|9900|9990|9999| Bloco 9 — totais por registro e encerramento
```

Layout note: decimals use comma `,`; rates (alíquotas) and bases follow the field sizes of the Guia Prático; dates `ddmmaaaa`.

---

## Calculation rules

- **Não-cumulativo:** PIS **1,65%** and COFINS **7,6%**; débito = base de receita tributada × alíquota; **créditos** (M100/M500) apurados sobre insumos, aquisições e despesas com direito a crédito.
- **Cumulativo:** PIS **0,65%** and COFINS **3,0%**; **no creditamento** (Bloco M without M100/M500 credits).
- **M200 (PIS):** `VL_TOT_CONT_NC_PER` − créditos descontados − deduções = `VL_TOT_CONT_DEV` (valor a recolher); **M600** mirrors this for COFINS.
- Per-CST mapping: receitas tributadas use CST 01/02/03/…; créditos use CST 50–66; receitas não tributadas use CST 04–09.
- **CPRB (P200):** base = receita bruta sujeita × alíquota da atividade (per Lei 12.546/2011), reported in Bloco P.
- **9900** lists each registro type with its count; **9999** is the total line count of the file.

---

## Worked example (period header + PIS/COFINS apuração, outline)

```
|0000|019|0|01052026|31052026|COMERCIO EXEMPLO LTDA|12345678000195|SP|3550308||1||0|
|0001|0|
|0110|1|1|1||
|0150|F001|FORNECEDOR EXEMPLO LTDA|1058|22333444000155|SP|||||
|0990|4|
|C001|0|
|C100|0|0|F001|55|00|1|123|35250612345678000195550010000001231000001236|04052026||2000,00|...|
|C170|1|SKU-001|...|2000,00|...|01|2000,00|1,65|33,00|01|2000,00|7,60|152,00|...|
|C990|3|
|M001|0|
|M200|33,00|0,00|0,00|0,00|33,00|0,00|0,00|0,00|33,00|
|M600|152,00|0,00|0,00|0,00|152,00|0,00|0,00|0,00|152,00|
|M990|3|
|9001|0|
|9900|0000|1|
|9900|M200|1|
|9900|M600|1|
|9900|9999|1|
|9990|...|
|9999|18|
```

The completed file is loaded into the PVA EFD-Contribuições, validated, signed (ICP-Brasil) and transmitted via ReceitaNet.

---

## Validation checklist

- [ ] `|0000|` carries the current leiaute version, CNPJ, período and `COD_INC_TRIB` (regime cumulativo/não-cumulativo) correct
- [ ] Participantes (0150) and itens (0200) referenced in A/C/D/F records are cadastrados in Bloco 0
- [ ] Receitas mapped to the correct **CST** and alíquota (1,65%/7,6% não-cumulativo or 0,65%/3,0% cumulativo); créditos only in the não-cumulativo regime
- [ ] **Bloco M** apuração: M200 (PIS) and M600 (COFINS) consolidate the period; valor a recolher reconciles with bases × alíquotas less créditos
- [ ] **CPRB** reported in Bloco P when the activity is subject to the contribuição previdenciária sobre a receita
- [ ] Decimals use comma, dates `ddmmaaaa`; blocos opened/closed with correct counts
- [ ] **9900** per-registro counts and **9999** total line count exact; PVA validation passes; signed and transmitted via ReceitaNet

---

*Last updated: 2026-06-04 — confirm the active layout version, field codes, and SEFAZ/Receita Federal requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build SPED Fiscal — EFD ICMS/IPI text file

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `65e3b905-8be2-4017-ba23-ee5101dd6965`

Convert a period's fiscal bookkeeping (notas de entrada/saída, apuração de ICMS/IPI, inventory, production) into the SPED Fiscal EFD ICMS/IPI pipe-delimited text file organised into blocos 0, C, D, E, G, H, K, 1, 9, validated and transmitted via the PVA through ReceitaNet


**Full skill instructions — Build SPED Fiscal — EFD ICMS/IPI text file:**

# Build SPED Fiscal — EFD ICMS/IPI (pipe-delimited text)

## Skill: Convert fiscal bookkeeping into the EFD ICMS/IPI text file

**Region:** Brazil (Brasil)
**Category:** SPED — Escrituração Fiscal Digital (EFD ICMS/IPI)
**Does:** Takes a period's fiscal bookkeeping (notas fiscais de entrada/saída, apuração de ICMS/IPI, inventory and production) and produces the **SPED Fiscal — EFD ICMS/IPI** pipe-delimited (`|`) text file, organised into **blocos 0, C, D, E, G, H, K, 1, 9**, validated and transmitted via the **PVA EFD ICMS/IPI** through **ReceitaNet**.
**Standard:** EFD ICMS/IPI — Ato COTEPE/ICMS (Guia Prático da EFD ICMS/IPI, leiaute vigente)

> The EFD ICMS/IPI is a monthly state-and-federal obligation reporting the taxpayer's fiscal documents and the ICMS/IPI apuração. Each line is a **registro** delimited by pipes, starting and ending with `|`. Records are hierarchical (a parent opens a block of children) and every block must carry its opening/closing/totaliser records. Confirm the active leiaute/Guia Prático and the obligated UF profile (perfil A/B/C) before use.

---

## When this applies

- Establishments contribuintes do **ICMS** and/or **IPI** obligated to keep the EFD (most state regimes; periodicidade **mensal**).
- The file is generated, validated in the **PVA (Programa Validador e Assinador)**, signed with **certificado ICP-Brasil** and transmitted via **ReceitaNet**; a recibo is returned.
- Companies in Simples Nacional generally do not file the EFD ICMS/IPI (they use PGDAS-D), unless required by the UF.

---

## Input data required

| Group | Fields |
|---|---|
| Abertura / identificação | CNPJ, IE, razão social, UF, período (`DT_INI`/`DT_FIN`), `COD_FIN`, perfil, `IND_ATIV` |
| Cadastros (Bloco 0) | participantes (0150), itens/produtos (0200), unidades (0190), plano de contas |
| Documentos fiscais (Bloco C) | NF-e/NFC-e de entrada e saída (C100), itens e impostos (C170), ICMS por CST/CFOP/alíquota (C190) |
| Serviços de transporte/comunicação (Bloco D) | CT-e, energia/telecom (D100/D190) |
| Apuração (Bloco E) | apuração do ICMS (E110), ICMS-ST, apuração do IPI (E520) |
| Estoque/Produção (Bloco H/K) | inventário (H010), produção e consumo (K200/K230) |
| Encerramento | controle/totais (1010), totalizador (9900) e encerramento (9999) |

---

## File structure (registros, pipe-delimited)

```
|0000| abertura — identificação do contribuinte e do período
|0001| abertura do Bloco 0
|0150| cadastro do participante (emit/dest)
|0190| unidade de medida   |0200| identificação do item
|0990| encerramento do Bloco 0 (com QTD de linhas)
|C001| abertura do Bloco C (documentos fiscais — mercadorias)
|C100| documento fiscal (NF-e): CNPJ, CHV_NFE, valores, vICMS, vIPI
|C170| item do documento  |C190| registro analítico por CST/CFOP/alíquota
|C990| encerramento do Bloco C
|D001|...|D990| Bloco D (CT-e, energia, comunicação)
|E001| abertura do Bloco E (apuração)
|E100|/|E110| período e apuração do ICMS (débitos, créditos, saldo)
|E500|/|E520| apuração do IPI
|E990| encerramento do Bloco E
|H001|...|H990| Bloco H (inventário)
|K001|...|K990| Bloco K (controle da produção e do estoque)
|1001|...|1990| Bloco 1 (obrigações acessórias / outras informações)
|9001| abertura do Bloco 9   |9900| totais por registro
|9990| encerramento do Bloco 9   |9999| encerramento do arquivo (QTD total de linhas)
```

Layout note: numeric fields use comma `,` as decimal separator; dates are `ddmmaaaa`; empty fields are left blank between pipes.

---

## Calculation rules

- **C190** is the analytical summary: group every item line (C170) by `CST_ICMS` + `CFOP` + `ALIQ_ICMS` and sum `VL_OPR`, `VL_BC_ICMS`, `VL_ICMS`. The sum of C190 must reconcile with the document totals.
- **E110 (apuração do ICMS):** `VL_SLD_APURADO` = `VL_TOT_DEBITOS` + `VL_AJ_DEBITOS` − `VL_TOT_CREDITOS` − `VL_AJ_CREDITOS` − `VL_ESTORNOS`; a saldo devedor (`DEB`) is payable, saldo credor (`CRE`) carries forward.
- **Débitos** come from saídas (C190 with CFOP de saída); **créditos** from entradas com direito a crédito.
- **9900** must list one line per distinct registro type with its occurrence count; **9999** carries the total line count of the file (including 0000 and 9999).
- IPI is apurado separately in the Bloco E (E520) for IPI contribuintes.

---

## Worked example (period header + ICMS apuração, outline)

```
|0000|019|0|01052026|31052026|COMERCIO EXEMPLO LTDA|12345678000195|SP|111111111111|3550308|||A|1|
|0001|0|
|0150|F001|FORNECEDOR EXEMPLO LTDA|1058|22333444000155||SP|352440|RUA A|100||CENTRO|
|0190|UN|UNIDADE|
|0200|SKU-001|CADEIRA DE ESCRITORIO|||UN|00|94013000||0|18,00|||
|0990|5|
|C001|0|
|C100|1|0|F001|55|00|1|000000123|35250612345678000195550010000001231000001236|04052026|04052026|2000,00|0|||2000,00|9|0,00|2000,00|360,00|0,00|0,00|0,00|0,00|0,00|0,00|0,00|0,00|
|C170|1|SKU-001|CADEIRA DE ESCRITORIO|10,0000|UN|2000,00|0,00|0|000|5102|||2000,00|18,00|360,00|...|
|C190|000|5102|18,00|2000,00|2000,00|360,00|0,00|0,00|0,00|0,00|
|C990|4|
|E001|0|
|E100|01052026|31052026|
|E110|360,00|0,00|0,00|150,00|0,00|0,00|0,00|0,00|210,00|0,00|0,00|0,00|
|E990|4|
|9001|0|
|9900|0000|1|
|9900|C190|1|
|9900|9999|1|
|9990|...|
|9999|23|
```

The completed file is loaded into the PVA EFD ICMS/IPI, validated, signed (ICP-Brasil) and transmitted via ReceitaNet.

---

## Validation checklist

- [ ] `|0000|` carries the correct leiaute version, CNPJ/IE/UF, `COD_FIN` (0 remessa do original) and `DT_INI`/`DT_FIN` of the período
- [ ] Every bloco opened (`X001`) and closed (`X990`) with the correct line count; blocos with no movement marked sem dados
- [ ] All participantes (0150) and itens (0200) referenced in C/D records are cadastrados in Bloco 0
- [ ] `C100`/`C170` carry the 44-digit **chave de acesso** and per-item ICMS/IPI; **C190** analítico reconciles with the documents
- [ ] `E110` apuração: saldo = débitos + ajustes − créditos; saldo devedor/credor correct; IPI in E520 if applicable
- [ ] Inventário (H010) and Bloco K reported when obligated; decimals use comma, dates `ddmmaaaa`
- [ ] **9900** counts per registro and **9999** total line count are exact; PVA validation passes; signed and transmitted via ReceitaNet

---

*Last updated: 2026-06-04 — confirm the active layout version, field codes, and SEFAZ/Receita Federal requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Generate NF-e (Nota Fiscal Eletrônica, modelo 55) XML

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `3663e86b-e2f2-4508-9191-504a838102aa`

Convert ordinary goods-sale data into the SEFAZ NF-e (modelo 55) XML per leiaute 4.00 — emitente/destinatário, det/prod with NCM/CFOP/CST, ICMS/IPI/PIS/COFINS in imposto, the 44-digit chave de acesso, and the authorization protNFe returned by the SEFAZ autorizadora web service


**Full skill instructions — Generate NF-e (Nota Fiscal Eletrônica, modelo 55) XML:**

# Generate NF-e (Nota Fiscal Eletrônica, modelo 55) XML

## Skill: Convert sale data into the SEFAZ NF-e modelo 55 XML and obtain authorization

**Region:** Brazil (Brasil)
**Category:** E-Invoicing — Documento Fiscal Eletrônico (NF-e)
**Does:** Takes ordinary goods-sale data and produces the **NF-e (modelo 55)** XML per the SEFAZ **leiaute 4.00** (`enviNFe`), builds the 44-digit **chave de acesso**, and applies the authorization response (**protNFe**) returned by the SEFAZ autorizadora web service.
**Standard:** NF-e leiaute 4.00 (Nota Técnica vigente) — Manual de Orientação ao Contribuinte (MOC)

> The NF-e is signed (XML digital signature, certificado ICP-Brasil A1/A3) and transmitted to the **SEFAZ autorizadora** of the issuer's UF (or SVC/SVAN contingency). Only after a **cStat 100 (Autorizado o uso)** with the `protNFe` does the document become valid; the buyer-facing **DANFE** is printed from the authorized XML. Confirm the active NT/leiaute and the CSC for the QR Code before use.

---

## When this applies

- Sale or movement of **goods (mercadorias)** between establishments (B2B, B2C, interstate, exports) where an NF-e modelo 55 is required.
- For consumer retail at the point of sale, **NFC-e (modelo 65)** is used instead — similar layout but different `mod` and QR Code rules.
- Cancellation, correction (CC-e) and inutilização are separate eventos, not covered here.

---

## Input data required

| Group | Fields |
|---|---|
| Identificação (`ide`) | UF code, `natOp`, `mod=55`, `serie`, `nNF`, `dhEmi`, `tpNF` (0 entrada / 1 saída), `idDest`, `cMunFG`, `tpAmb` (1 produção / 2 homologação), `tpEmis`, `cNF`, `cDV` |
| Emitente (`emit`) | CNPJ, `xNome`, IE, CRT (regime tributário), endereço (`enderEmit`) |
| Destinatário (`dest`) | CNPJ/CPF, `xNome`, IE / `indIEDest`, endereço, email |
| Produto (`det`/`prod`) | `cProd`, `cEAN`, `xProd`, `NCM`, `CFOP`, `uCom`, `qCom`, `vUnCom`, `vProd` |
| Impostos (`imposto`) | ICMS (CST/CSOSN, `vBC`, `pICMS`, `vICMS`), IPI, PIS, COFINS |
| Totais (`total`/`ICMSTot`) | `vBC`, `vICMS`, `vProd`, `vIPI`, `vPIS`, `vCOFINS`, `vNF` |
| Transporte / Pagamento | `modFrete`, `detPag` (`tPag`, `vPag`) |

---

## Chave de acesso (44 digits)

Concatenate, in order, then append `cDV`:

```
cUF(2) + AAMM(4) + CNPJemit(14) + mod(2) + serie(3) + nNF(9) + tpEmis(1) + cNF(8) = 43 digits
cDV(1)  = módulo 11 check digit over the 43 digits
```

The chave is carried in `infNFe Id="NFe<44 digits>"` and echoed in `protNFe/infProt/chNFe`.

---

## Document structure (leiaute 4.00)

```
enviNFe (versao="4.00")
└── NFe
    ├── infNFe Id="NFe44..." versao="4.00"
    │   ├── ide      (mod 55, serie, nNF, dhEmi, tpNF, tpAmb, cNF, cDV)
    │   ├── emit     (CNPJ, xNome, IE, CRT, enderEmit)
    │   ├── dest     (CNPJ/CPF, xNome, indIEDest, enderDest)
    │   ├── det nItem="1"
    │   │   ├── prod    (cProd, NCM, CFOP, uCom, qCom, vUnCom, vProd)
    │   │   └── imposto (ICMS, IPI, PIS, COFINS)
    │   ├── total/ICMSTot
    │   ├── transp
    │   └── pag/detPag
    └── Signature   (ds:Signature, ICP-Brasil)
```

Authorization response wraps it as `nfeProc` = `NFe` + `protNFe`.

---

## Calculation rules

- `vProd` (line) = `qCom` × `vUnCom`, 2 decimals (quantities/unit prices may use up to 4/10 decimals per leiaute).
- `vICMS` = `vBC` × `pICMS`; CST drives whether ICMS-ST (`vICMSST`), redução de base or diferimento applies. Simples Nacional issuers use **CSOSN** instead of CST.
- `vNF` = Σ `vProd` − `vDesc` + `vICMSST` + `vIPI` + `vFrete` + `vOutro` (do not add ICMS/PIS/COFINS, which are embedded).
- `ICMSTot` totals must reconcile with the sum of all `det` lines.
- PIS/COFINS CST and rates depend on the issuer's regime (cumulativo / não-cumulativo).

---

## Worked example (one line, authorized)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe Id="NFe35250612345678000195550010000001231000001236" versao="4.00">
      <ide>
        <cUF>35</cUF><cNF>00000123</cNF><natOp>Venda de mercadoria</natOp>
        <mod>55</mod><serie>1</serie><nNF>123</nNF>
        <dhEmi>2026-06-04T10:15:00-03:00</dhEmi><tpNF>1</tpNF><idDest>1</idDest>
        <cMunFG>3550308</cMunFG><tpImp>1</tpImp><tpEmis>1</tpEmis>
        <cDV>6</cDV><tpAmb>1</tpAmb><finNFe>1</finNFe><indFinal>0</indFinal><indPres>0</indPres>
      </ide>
      <emit>
        <CNPJ>12345678000195</CNPJ><xNome>Comercio Exemplo LTDA</xNome>
        <enderEmit><xLgr>Av Paulista</xLgr><nro>1000</nro><xMun>Sao Paulo</xMun><UF>SP</UF><CEP>01310100</CEP><cMun>3550308</cMun></enderEmit>
        <IE>111111111111</IE><CRT>3</CRT>
      </emit>
      <dest>
        <CNPJ>98765432000110</CNPJ><xNome>Cliente Atacado SA</xNome>
        <enderDest><xLgr>Rua Comercio</xLgr><nro>50</nro><xMun>Campinas</xMun><UF>SP</UF><CEP>13010000</CEP><cMun>3509502</cMun></enderDest>
        <indIEDest>1</indIEDest><IE>222222222222</IE>
      </dest>
      <det nItem="1">
        <prod>
          <cProd>SKU-001</cProd><cEAN>SEM GTIN</cEAN><xProd>Cadeira de escritorio</xProd>
          <NCM>94013000</NCM><CFOP>5102</CFOP><uCom>UN</uCom><qCom>10.0000</qCom>
          <vUnCom>200.0000000000</vUnCom><vProd>2000.00</vProd><cEANTrib>SEM GTIN</cEANTrib>
          <uTrib>UN</uTrib><qTrib>10.0000</qTrib><vUnTrib>200.0000000000</vUnTrib><indTot>1</indTot>
        </prod>
        <imposto>
          <ICMS><ICMS00><orig>0</orig><CST>00</CST><modBC>3</modBC><vBC>2000.00</vBC><pICMS>18.00</pICMS><vICMS>360.00</vICMS></ICMS00></ICMS>
          <IPI><cEnq>999</cEnq><IPINT><CST>53</CST></IPINT></IPI>
          <PIS><PISAliq><CST>01</CST><vBC>2000.00</vBC><pPIS>1.65</pPIS><vPIS>33.00</vPIS></PISAliq></PIS>
          <COFINS><COFINSAliq><CST>01</CST><vBC>2000.00</vBC><pCOFINS>7.60</pCOFINS><vCOFINS>152.00</vCOFINS></COFINSAliq></COFINS>
        </imposto>
      </det>
      <total><ICMSTot>
        <vBC>2000.00</vBC><vICMS>360.00</vICMS><vProd>2000.00</vProd>
        <vIPI>0.00</vIPI><vPIS>33.00</vPIS><vCOFINS>152.00</vCOFINS>
        <vDesc>0.00</vDesc><vNF>2000.00</vNF>
      </ICMSTot></total>
      <transp><modFrete>0</modFrete></transp>
      <pag><detPag><tPag>15</tPag><vPag>2000.00</vPag></detPag></pag>
    </infNFe>
    <Signature xmlns="http://www.w3.org/2000/09/xmldsig#"><!-- assinatura ICP-Brasil --></Signature>
  </NFe>
  <protNFe versao="4.00">
    <infProt>
      <tpAmb>1</tpAmb><verAplic>SP_NFE_PL_009</verAplic>
      <chNFe>35250612345678000195550010000001231000001236</chNFe>
      <dhRecbto>2026-06-04T10:15:07-03:00</dhRecbto>
      <nProt>135260000000123</nProt><digVal>...</digVal>
      <cStat>100</cStat><xMotivo>Autorizado o uso da NF-e</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>
```

---

## Validation checklist

- [ ] `versao="4.00"` and current MOC/Nota Técnica leiaute used; `tpAmb` correct (1 produção / 2 homologação)
- [ ] 44-digit **chave de acesso** assembled in order; `cDV` is the módulo-11 check digit; matches `infNFe@Id` and `protNFe/chNFe`
- [ ] `emit` CNPJ/IE/CRT and `dest` CNPJ/CPF + `indIEDest` consistent; addresses with valid `cMun` (IBGE)
- [ ] Each `det`: `NCM`, `CFOP`, quantities/values; ICMS via **CST** (regime normal) or **CSOSN** (Simples Nacional); IPI/PIS/COFINS present
- [ ] `vNF` and `ICMSTot` reconcile with the sum of all lines (no double-counting of embedded taxes)
- [ ] Valid XML digital signature (certificado ICP-Brasil); schema-valid against the PL XSD
- [ ] Authorization obtained: **cStat 100** with `protNFe`; DANFE printed from the authorized XML / `nfeProc`

---

*Last updated: 2026-06-04 — confirm the active layout version, field codes, and SEFAZ/Receita Federal requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Generate NFS-e Padrão Nacional (DPS → NFS-e) XML

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `350aa3d7-ddf5-4a04-a45e-26b2c4feb818`

Convert a service-invoice into the DPS (Declaração de Prestação de Serviços) XML in the national-standard NFS-e layout (ISSQN) submitted to the Ambiente de Dados Nacional (ADN), which returns the authorized NFS-e — prestador/tomador, serviço code, ISS rate and the município competente


**Full skill instructions — Generate NFS-e Padrão Nacional (DPS → NFS-e) XML:**

# Generate NFS-e Padrão Nacional (DPS → NFS-e) XML

## Skill: Convert a service invoice into the national-standard NFS-e via the DPS sent to the ADN

**Region:** Brazil (Brasil)
**Category:** E-Invoicing — Nota Fiscal de Serviço eletrônica (NFS-e)
**Does:** Takes ordinary service-invoice data and produces the **DPS (Declaração de Prestação de Serviços)** XML in the **NFS-e Padrão Nacional** layout (ABRASF-derived national standard, ISSQN), submitted to the **Ambiente de Dados Nacional (ADN)**, which returns the authorized **NFS-e** XML.
**Standard:** NFS-e Padrão Nacional — layout do Sistema Nacional NFS-e (Reforma/Convênio NFS-e)

> Under the national standard, the taxpayer emits a **DPS** which the ADN converts into an authorized **NFS-e** carrying a 50-digit **chave de acesso** (`Id="NFS<50 digits>"`). The DPS is signed with a **certificado ICP-Brasil**. Municipalities that have adhered (conveniados) route through the ADN; some still run their own ABRASF/proprietary webservices. Confirm the active leiaute (versão XSD) and whether the destination município is integrated before use.

---

## When this applies

- Provision of **services (ISSQN / ISS)** that require an NFS-e, for municípios adhering to the **Padrão Nacional** (emission via portal web, app, or API of the Sistema Nacional NFS-e).
- ISSQN is a **municipal** tax; the município of incidence depends on the service item (Lista de Serviços da LC 116/2003) and the local-vs-establishment rule.

---

## Input data required

| Group | DPS fields |
|---|---|
| Identificação DPS | `tpAmb`, `dhEmi`, `verAplic`, `serie`, `nDPS`, `dCompet` (competência), `tpEmit` |
| Prestador (`prest`) | CNPJ/CPF, IM (inscrição municipal), `xNome`, regime (`regTrib`/`opSimpNac`) |
| Tomador (`toma`) | CNPJ/CPF/NIF, `xNome`, endereço, email |
| Serviço (`serv`) | `cTribNac` (código de tributação nacional), `cServ` municipal, `xDescServ`, `cLocIncid` (município de incidência) |
| Valores (`valores`) | `vServPrest/vServ`, `vDescIncond`, deduções, `pAliqAplic`, `vISSQN` |
| ISSQN (`tribMun`) | `tribISSQN`, `tpRetISSQN` (retido na fonte ou não), `cLocIncid` |
| Retenções federais | IRRF, PIS, COFINS, CSLL, INSS quando aplicável |

---

## Document structure (DPS / NFS-e)

```
DPS versao="1.00"
└── infDPS Id="DPS<...>"
    ├── tpAmb, dhEmi, verAplic, serie, nDPS, dCompet, tpEmit
    ├── prest   (CNPJ/CPF, IM, xNome, regTrib)
    ├── toma    (CNPJ/CPF/NIF, xNome, end)
    ├── serv
    │   ├── locPrest/cLocIncid
    │   ├── cServ (cTribNac, cTribMun, xDescServ)
    │   └── valores (vServPrest, trib/tribMun/tribFed)
    └── (Signature ICP-Brasil)

NFS-e versao="1.00"          ← authorized result from the ADN
└── infNFSe Id="NFS<50 digits>"
    ├── chave de acesso (50), nNFSe, dhProc, emit (ADN/município)
    └── DPS (the submitted infDPS) + valores/trib computed
```

---

## Calculation rules

- **Base de cálculo do ISSQN** = `vServ` − deduções permitidas − descontos incondicionados.
- `vISSQN` = base × `pAliqAplic` (municipal rate, typically **2% to 5%** per LC 116; floor of 2%).
- **ISS retido na fonte:** when `tpRetISSQN` indicates retention, the tomador withholds and recolhe; the prestador's líquido is reduced accordingly.
- **Simples Nacional** prestadores: ISS is collected within the DAS; set the regime flag (`opSimpNac`) so the layout suppresses separate ISS calculation when applicable.
- Federal withholdings (IRRF, PIS/COFINS/CSLL, INSS) computed per the corresponding rules and reported in `tribFed`.

---

## Worked example (one service, outline)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<DPS xmlns="http://www.sped.fazenda.gov.br/nfse" versao="1.00">
  <infDPS Id="DPS3550308212345678000195000000000000123">
    <tpAmb>1</tpAmb>
    <dhEmi>2026-06-04T11:00:00-03:00</dhEmi>
    <verAplic>NFSe-PadraoNacional-1.00</verAplic>
    <serie>00001</serie><nDPS>123</nDPS>
    <dCompet>2026-06-01</dCompet><tpEmit>1</tpEmit>
    <cLocEmi>3550308</cLocEmi>
    <prest>
      <CNPJ>12345678000195</CNPJ><IM>123456</IM>
      <xNome>Consultoria Exemplo LTDA</xNome>
      <regTrib><opSimpNac>1</opSimpNac><regEspTrib>0</regEspTrib></regTrib>
    </prest>
    <toma>
      <CNPJ>98765432000110</CNPJ><xNome>Cliente Servicos SA</xNome>
      <end><endNac><cMun>3509502</cMun><CEP>13010000</CEP></endNac><xLgr>Rua Comercio</xLgr><nro>50</nro></end>
    </toma>
    <serv>
      <locPrest><cLocPrestacao>3550308</cLocPrestacao></locPrest>
      <cServ>
        <cTribNac>010201</cTribNac>
        <cTribMun>0102</cTribMun>
        <xDescServ>Servicos de consultoria em gestao empresarial</xDescServ>
      </cServ>
    </serv>
    <valores>
      <vServPrest><vServ>10000.00</vServ></vServPrest>
      <trib>
        <tribMun>
          <tribISSQN>1</tribISSQN><cLocIncid>3550308</cLocIncid>
          <pAliq>5.00</pAliq><tpRetISSQN>1</tpRetISSQN>
        </tribMun>
        <totTrib><indTotTrib>0</indTotTrib></totTrib>
      </trib>
    </valores>
  </infDPS>
  <!-- Signature ICP-Brasil -->
</DPS>
```

The ADN returns an authorized `NFSe` with `infNFSe Id="NFS<50 digits>"`, the computed `vISSQN` (10000.00 × 5% = 500.00) and the national chave de acesso.

---

## Validation checklist

- [ ] Current NFS-e Padrão Nacional **leiaute/versão** used; `tpAmb` correct (produção/homologação)
- [ ] Destination município is **conveniado** (integrated with the ADN), or the proprietary municipal webservice is used instead
- [ ] `prest` CNPJ/CPF + **IM** and regime (Simples Nacional flag) correct; `toma` identified
- [ ] Service classified by `cTribNac` (national code) and `cTribMun`; `cLocIncid` = município de incidência per LC 116
- [ ] `vISSQN` = base × alíquota (2–5%); ISS **retido na fonte** flagged correctly; federal withholdings in `tribFed` if any
- [ ] DPS signed with **certificado ICP-Brasil**; schema-valid against the layout XSD
- [ ] Authorized **NFS-e** returned by the ADN with 50-digit chave de acesso (`infNFSe@Id`)

---

*Last updated: 2026-06-04 — confirm the active layout version, field codes, and SEFAZ/Receita Federal requirements against the current specifications before use.*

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
