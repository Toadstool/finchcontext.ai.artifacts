# Build the PASRAU declaration for withholding tax (Prélèvement à la source) on non-DSN income

## Skill: Assemble the PASRAU monthly declaration to report and remit prélèvement à la source for income not covered by the DSN

**Region:** France
**Category:** Social/Tax — Withholding income tax (prélèvement à la source)
**Does:** Maps amounts paid (pensions, certain replacement income, royalties to authors, indemnités, income paid by entities without DSN) onto the PASRAU (Prélèvement À la Source pour les Revenus AUtres) NEODeS-format message, applies the DGFiP-provided withholding rate (taux du PAS), and produces the monthly declaration filed via net-entreprises.fr with the tax remitted to the DGFiP.
**API/Authority/Standard:** DGFiP / GIP-MDS — PASRAU norme NEODeS (same technical norm as DSN); déposé via net-entreprises.fr; service CRM-PASRAU (compte rendu métier) returns the taux applicable to each beneficiary (TOPAze / API d'appel des taux).

> Caveat: PASRAU is for income payers NOT filing a DSN (employers of salaried staff use the DSN instead). Determining which income is in scope, the correct type de revenu, and the applicable rate (taux personnalisé transmitted by DGFiP vs taux par défaut from the barème) must be confirmed against the DGFiP PASRAU documentation and, where relevant, a tax adviser.

## Input data required

| Field | Description | Source |
|-------|-------------|--------|
| `siret` | 14-digit SIRET of the paying establishment | Company register |
| `mois_principal` | Principal declared month (payment month) | Payment run |
| `beneficiaire_nir` | Beneficiary NIR (numéro de sécurité sociale) | Beneficiary file |
| `beneficiaire_etat_civil` | Surname, given name, birth date | Beneficiary file |
| `type_revenu` | Income type code (pension, author royalty, indemnité…) | Payment classification |
| `montant_net_fiscal` | Net taxable amount paid (assiette du PAS) | Payment run |
| `taux_pas` | Withholding rate (from DGFiP CRM, else taux par défaut) | DGFiP CRM-PASRAU |
| `type_taux` | Rate type (personnalisé / par défaut / nul) | DGFiP CRM-PASRAU |
| `montant_pas` | Amount withheld | computed |
| `bic` / `iban` | Bank coordinates for the SEPA débit | Treasury |

## Field mapping (NEODeS block → source)

| NEODeS structure | Rubrique | Source field |
|------------------|----------|--------------|
| Déclaration PASRAU | S20.G00.05 | declaration header / `mois_principal` |
| Émetteur / déclaré | S10/S20 | `siret`, raison sociale |
| Individu | S21.G00.30 | `beneficiaire_nir`, `beneficiaire_etat_civil` |
| Versement individu | S21.G00.50.001 (date) | payment date |
| Rémunération / revenu | S21.G00.50 / type de revenu | `type_revenu`, `montant_net_fiscal` |
| Prélèvement à la source | S21.G00.50.011 (taux) | `taux_pas`, `type_taux` |
| Montant PAS | S21.G00.50.013 (montant) | `montant_pas` |
| Versement organisme (DGFiP) | S21.G00.20 | total `montant_pas`, `bic`/`iban` |

## Calculation rules

- Montant PAS = montant net fiscal × taux du PAS, rounded to the nearest euro per beneficiary (then summed).
- Rate sourcing: use the taux personnalisé returned by the DGFiP CRM (compte rendu métier) from the prior PASRAU; if no rate is available (new beneficiary), apply the taux par défaut from the official barème (grille de taux par défaut), which depends on the net taxable amount and the geographic zone (métropole / DOM grids).
- A taux nul (0%) applies where the DGFiP has transmitted it; do not substitute the default grid in that case.
- Declaration is monthly: deposit by the 10th or 15th of the month following payment depending on company size/format, with remittance of the collected PAS to the DGFiP by SEPA direct debit.
- The PASRAU norm is NEODeS, the same technical norm as the DSN; the file passes the same controls and returns a CRM with rates for the next period.

## Worked example

```
PASRAU — NEODeS (extrait logique)
Déclarant SIRET   : 78467169500087
Mois principal    : 2026-03 (mars 2026)
Type de dépôt     : normal

Individu
  NIR             : 2 65 04 75 116 024 38
  Nom / Prénom    : MARTIN / Claire
  Date naissance  : 1965-04-12

Revenu versé
  Type de revenu  : pension de retraite (versée par caisse hors DSN)
  Période rattach.: 2026-03-01 → 2026-03-31
  Montant net fiscal (assiette PAS)   :   1 800
  Taux PAS        : 7,5 %  (type : taux personnalisé DGFiP)
  Montant PAS prélevé (1800 × 7,5%)   :     135

Versement à la DGFiP
  Total PAS du mois                   :     135
  Date de versement (télérèglement)   : 2026-04-10
  IBAN débité     : FR76 3000 4000 0100 0001 2345 678
```

## Validation checklist

- [ ] SIRET is 14 digits and identifies a non-DSN income payer
- [ ] Each beneficiary has a valid NIR (or NTT if NIR unknown) and état civil
- [ ] Income type code matches the nature of the payment
- [ ] Rate applied is the DGFiP taux personnalisé where available, else taux par défaut from the correct grid (métropole/DOM)
- [ ] Taux nul honored where transmitted by DGFiP
- [ ] Montant PAS per beneficiary = assiette × taux, rounded to the euro
- [ ] Versement total = sum of individual PAS amounts
- [ ] Bank coordinates registered for SEPA télérèglement to DGFiP
- [ ] Declaration deposited via net-entreprises.fr before the monthly deadline
- [ ] Prior-period CRM rates ingested before computing the current month

## Evidence of demand

- PASRAU is the declaration used to apply the prélèvement à la source on income that is not reported through the DSN, filed monthly via net-entreprises.fr. (Source: net-entreprises.fr — PASRAU, https://www.net-entreprises.fr/declaration/pasrau/)
- PASRAU uses the NEODeS norm and returns a compte rendu métier (CRM) carrying the withholding rates to apply for the following period. (Source: net-entreprises.fr — PASRAU : la norme NEODeS, https://www.net-entreprises.fr/declaration/pasrau/)
- The prélèvement à la source applies a rate transmitted by the DGFiP (taux personnalisé) or, in its absence, a default rate grid (grille de taux par défaut) revised each year. (Source: impots.gouv.fr — Le prélèvement à la source, https://www.impots.gouv.fr/particulier/le-prelevement-la-source)
- Collectors must remit the withheld tax to the DGFiP on a monthly schedule following the PASRAU deposit. (Source: impots.gouv.fr — Collecteurs du prélèvement à la source, https://www.impots.gouv.fr/professionnel/le-prelevement-la-source-pour-les-collecteurs)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
