# Build DCTFWeb Declaration (consolidating eSocial + EFD-Reinf → DARF)

## Skill: Convert consolidated debits into the DCTFWeb declaration and generate the DARF

**Region:** Brazil (Brasil)
**Category:** Tax — DCTFWeb (Declaração de Débitos e Créditos Tributários Federais Previdenciários e de Outras Entidades e Fundos)
**Does:** Takes the **débitos** consolidated from **eSocial** (S-1299 fechamento) and **EFD-Reinf** (R-2099 / R-4099 fechamento), reconciles them with **créditos/compensações/suspensões**, produces the **DCTFWeb** declaration for the período, and **gera o DARF** (or o DARF Numerado / documento de arrecadação) for payment.
**Standard:** DCTFWeb — sistema no Centro Virtual de Atendimento (e-CAC) / Portal DCTFWeb, processado pelo SERPRO; IN RFB vigente

> The DCTFWeb is built **automatically** from the events already transmitted to eSocial and EFD-Reinf for the período — you do not re-type the bases; you confirm/edit débitos, link créditos and **transmit** the declaração, which then **emite o DARF**. It is the confissão de dívida das contribuições previdenciárias e das retenções. Confirm the active categoria (Geral, Aferição, Reclamatória, etc.), the período de apuração and the IN vigente before use.

---

## When this applies

- Substitui a GFIP/SEFIP for the contribuições previdenciárias and the retenções/contribuições to terceiros: it consolidates **INSS (segurado + patronal)**, **RAT/FAP**, **contribuições a terceiros** and the **retenções** apuradas no eSocial e na EFD-Reinf.
- Periodicidade **mensal** (categoria Geral); há categorias específicas (13º salário/Anual, Aferição de obra, Reclamatória trabalhista, PF).
- Filed in the **Portal DCTFWeb** within the e-CAC, with login gov.br / certificado ICP-Brasil.

---

## Input data required

| Group | Source / fields |
|---|---|
| Identificação | CNPJ, período de apuração (`PA` AAAA-MM), categoria da declaração |
| Débitos previdenciários | de **eSocial S-1299**: INSS segurado, cota patronal, RAT/FAP, terceiros (por código de receita) |
| Débitos de retenções | de **EFD-Reinf R-2099/R-4099**: retenção 11% (R-2010), IR/CSLL/PIS/COFINS (R-4020) |
| Créditos / abatimentos | retenções a deduzir, salário-família/maternidade, pagamentos, parcelamentos, suspensões (processos) |
| Vinculações | compensação (PER/DCOMP), suspensão por decisão judicial, pagamento |
| Saldo a pagar | valor consolidado por código de receita → **DARF** |

---

## Process / structure

```
DCTFWeb (período PA = AAAA-MM, categoria = Geral)
├── Débitos (carregados automaticamente)
│   ├── eSocial S-1299  → INSS segurado, patronal, RAT×FAP, terceiros
│   └── EFD-Reinf R-2099/R-4099 → retenção 11%, IR/CSLL/PIS/COFINS
├── Créditos / vinculações
│   ├── Retenções (a deduzir do INSS patronal)
│   ├── Salário-família / salário-maternidade
│   ├── Compensação (PER/DCOMP), pagamento, suspensão (processo judicial)
│   └── Parcelamento
└── Saldo a pagar por código de receita
    └── Emissão do DARF (código de receita, PA, vencimento, valor principal + multa + juros)
```

Once transmitted, the DCTFWeb returns the **recibo de transmissão** and permite **emitir o DARF**.

---

## Calculation rules

- **Saldo a pagar (por código de receita)** = total de débitos do PA − retenções e abatimentos vinculados − compensações/suspensões válidas.
- **Retenções da EFD-Reinf (11%)** sofridas como prestador podem ser **deduzidas** da contribuição patronal devida (when applicable).
- **Vencimento** das contribuições previdenciárias: dia **20** do mês seguinte ao PA (antecipa para o dia útil anterior se não útil); the DARF incorpora **multa e juros (SELIC)** se em atraso.
- A DCTFWeb é **declaração e confissão de dívida**: divergências entre o que está nos eventos (eSocial/EFD-Reinf) e a DCTFWeb bloqueiam a transmissão até o reenvio/fechamento dos eventos.
- Categorias específicas (Aferição, 13º, Reclamatória) têm PA e regras próprias.

---

## Worked example (categoria Geral, outline)

```
DCTFWeb — CNPJ 12.345.678/0001-95 — PA 2026-05 — Categoria: Geral

Débitos (de eSocial S-1299):
  INSS segurados (desconto)............ R$  4.500,00
  Contribuição patronal (20%).......... R$ 10.000,00
  RAT (×FAP)........................... R$  1.000,00
  Terceiros (Sistema S / outras)....... R$  3.250,00
Débitos (de EFD-Reinf R-2099):
  Retenção 11% (serviços prestados).... R$  1.100,00 (a recolher pelo tomador)

Vinculações / créditos:
  (-) Retenções 11% sofridas a deduzir. R$  1.100,00
  (-) Salário-família.................. R$    150,00

Saldo a pagar (por código de receita) → DARF
  Vencimento: 19/06/2026 (dia 20 cai em sábado; antecipado para o dia útil anterior)
  Valor principal...................... R$ 18.600,00
```

Transmitida no Portal DCTFWeb (e-CAC / SERPRO); o sistema gera o **DARF** correspondente para pagamento.

---

## Validation checklist

- [ ] Período de apuração (`PA`) e **categoria** (Geral / 13º / Aferição / Reclamatória) corretos
- [ ] **eSocial S-1299** e **EFD-Reinf R-2099/R-4099** do PA já **transmitidos e fechados** — os débitos carregaram automaticamente na DCTFWeb
- [ ] Débitos por **código de receita** conferem com os eventos (INSS segurado/patronal, RAT×FAP, terceiros, retenções)
- [ ] Retenções sofridas, salário-família/maternidade, compensações (PER/DCOMP) e suspensões vinculadas corretamente
- [ ] Saldo a pagar = débitos − abatimentos vinculados; sem divergências que bloqueiem a transmissão
- [ ] Declaração **transmitida** (recibo) dentro do prazo; **DARF** emitido com código de receita, vencimento (dia 20) e multa/juros se em atraso
- [ ] Acesso via e-CAC com gov.br / **certificado ICP-Brasil**

---

*Last updated: 2026-09-27 — confirm the active layout version, field codes, and SEFAZ/Receita Federal requirements against the current specifications before use.*
