# Build the French VAT return (Déclaration de TVA CA3) for EDI/API filing

## Skill: Assemble and transmit the monthly/quarterly TVA CA3 (form 3310-CA3) to the DGFiP

**Region:** France
**Category:** Tax — Value Added Tax (TVA)
**Does:** Maps a period's sales/purchase VAT data onto the CA3 (formulaire 3310-CA3) boxes and produces the EDI-TVA (INSTDEC/EDIFACT) or partner-API payload transmitted to the DGFiP via an EDI partner (partenaire EDI) or the espace professionnel on impots.gouv.fr.
**API/Authority/Standard:** Direction Générale des Finances Publiques (DGFiP) — cahier des charges EDI-TVA (TDFC/INSTDEC EDIFACT subset); télédéclaration via espace professionnel impots.gouv.fr; form 3310-CA3 (régime réel normal).

> Caveat: This skill prepares the declaration content and maps it to CA3 boxes; it is not tax advice. The applicable VAT rates, exemptions, sectoral rules (e.g. autoliquidation, régime de la marge), and the firm's filing regime (réel normal monthly/quarterly vs. simplifié) must be confirmed by a chartered accountant or the firm's tax department. EDI transmission requires an accredited partenaire EDI or use of the espace professionnel.

## Input data required

| Field | Description | Source |
|-------|-------------|--------|
| `siren` | 9-digit SIREN of the declaring company | Company register / KBIS |
| `periode` | Reporting period (month or quarter) and year | Accounting close |
| `regime` | Filing regime (réel normal mensuel / trimestriel) | Tax registration |
| `ca_taxable_20` | Taxable turnover at the 20% standard rate (net) | Sales ledger |
| `ca_taxable_10` | Taxable turnover at the 10% intermediate rate | Sales ledger |
| `ca_taxable_5_5` | Taxable turnover at the 5.5% reduced rate | Sales ledger |
| `ca_taxable_2_1` | Taxable turnover at the 2.1% super-reduced rate | Sales ledger |
| `acquisitions_intra` | Intra-EU acquisitions (autoliquidation) | Purchase ledger |
| `autres_operations_imposables` | Other taxable operations (reverse charge, imports) | Purchase/import ledger |
| `tva_deductible_immobilisations` | Deductible VAT on fixed assets | Purchase ledger |
| `tva_deductible_autres` | Deductible VAT on other goods/services | Purchase ledger |
| `credit_anterieur` | VAT credit carried forward from prior period | Prior CA3 |
| `operations_non_imposables` | Exports, intra-EU supplies, exempt operations | Sales ledger |

## Field mapping (CA3 box → source)

| CA3 box (cadre) | Label | Source field |
|-----------------|-------|--------------|
| Ligne 01 | Ventes, prestations de services (base HT 20%) | `ca_taxable_20` |
| Ligne 02 / 9B | Autres opérations imposables (10%) | `ca_taxable_10` |
| Ligne 03 | Opérations à 5,5% | `ca_taxable_5_5` |
| Ligne 04 | Opérations à 2,1% | `ca_taxable_2_1` |
| Ligne 03 (cadre B) | Acquisitions intracommunautaires | `acquisitions_intra` |
| Ligne 04 (exports) | Exportations hors UE | `operations_non_imposables` (exports) |
| Ligne 06 | Livraisons intracommunautaires | `operations_non_imposables` (LIC) |
| Ligne 08–14 | TVA brute par taux | computed = base × taux |
| Ligne 16 | Total TVA brute due | sum of brute lines |
| Ligne 19 | Biens constituant des immobilisations | `tva_deductible_immobilisations` |
| Ligne 20 | Autres biens et services | `tva_deductible_autres` |
| Ligne 22 | Report du crédit (ligne 27 précédente) | `credit_anterieur` |
| Ligne 23 | Total TVA déductible | sum of deductible lines |
| Ligne 28 | TVA nette due | brute − déductible (if > 0) |
| Ligne 25 / 27 | Crédit de TVA | déductible − brute (if > 0) |
| Ligne 32 | Total à payer | from line 28 |

## Calculation rules

- TVA brute per rate = taxable base (HT) × rate, rounded to the nearest euro (DGFiP rounds each box to the whole euro; no centimes on CA3).
- Standard rates in force for 2026: 20% (normal), 10% (intermédiaire), 5,5% (réduit), 2,1% (particulier). Confirm any sectoral/Corsica/DOM rates separately.
- Intra-EU acquisitions and other reverse-charge operations: declare the base in the collected-VAT cadre AND the corresponding deductible VAT (autoliquidation) so the operation is generally neutral.
- Net VAT due (ligne 28) = total TVA brute (ligne 16) − total TVA déductible (ligne 23). If negative, the difference becomes a crédit de TVA (ligne 25), either carried forward (ligne 27) or claimed for refund (demande de remboursement, form 3519).
- Filing & payment deadline: by the date shown in the espace professionnel, generally between the 15th and 24th of the month following the period, set by SIREN/legal form; payment is by télérèglement (mandatory).
- Mandatory télédéclaration: all VAT-liable businesses must file and pay electronically (EDI or EFI), no paper CA3.

## Worked example

```
DGFiP EDI-TVA — Déclaration 3310-CA3 (extrait logique)
SIREN              : 552081317
Période            : 2026-04 (avril 2026, régime réel normal mensuel)

A — Montant des opérations réalisées
  Ligne 01  Ventes/prestations (base HT)        :   125 000
  Ligne 03  Acquisitions intracommunautaires    :    18 000
  Ligne 04  Exportations hors UE                 :     9 500
  Ligne 06  Livraisons intracommunautaires       :    12 000

B — Décompte de la TVA à payer
  TVA collectée 20% (125000 × 20%)              :    25 000
  TVA acquisitions intra 20% (18000 × 20%)      :     3 600
  Ligne 16  Total TVA brute due                  :    28 600
  Ligne 19  TVA déduct. immobilisations          :     1 200
  Ligne 20  TVA déduct. autres biens/services    :    14 800
  Ligne 0031 TVA déduct. acquisitions intra      :     3 600
  Ligne 23  Total TVA déductible                  :    19 600
  Ligne 22  Crédit reporté période précédente     :         0
  Ligne 28  TVA nette due                         :     9 000

C — Crédit
  Ligne 25  Crédit de TVA                         :         0

Ligne 32  Total à payer (télérèglement)          :     9 000
```

## Validation checklist

- [ ] SIREN is 9 digits and matches the company registered for VAT
- [ ] Reporting period matches the firm's regime (mensuel vs trimestriel)
- [ ] Each taxable base box has a matching computed TVA brute line at the correct rate
- [ ] All box amounts are rounded to whole euros (no centimes)
- [ ] Intra-EU acquisitions / reverse-charge declared in both collected and deductible cadres
- [ ] Total TVA brute (ligne 16) = sum of per-rate brute amounts
- [ ] Total TVA déductible (ligne 23) = sum of deductible lines + crédit reporté
- [ ] Ligne 28 (net due) OR ligne 25 (crédit) populated, never both positive
- [ ] Télérèglement coordinates (compte bancaire, mandat SEPA B2B) registered in espace professionnel
- [ ] Transmission via accredited partenaire EDI or EFI before the SIREN-specific deadline

## Evidence of demand

- All VAT-registered businesses in France must file VAT returns and pay electronically; paper filing of the CA3 is not accepted and télédéclaration (EDI/EFI) is compulsory. (Source: impots.gouv.fr — Déclarer et payer la TVA, https://www.impots.gouv.fr/professionnel/declarer-et-payer-la-tva)
- The CA3 (formulaire 3310-CA3) is the monthly/quarterly return for businesses under the régime réel normal, with deadlines set per business between the 15th and 24th of the following month. (Source: service-public.fr — Déclaration et paiement de la TVA, https://entreprendre.service-public.fr/vosdroits/F23567)
- France's standard VAT rate is 20%, with reduced rates of 10%, 5.5% and 2.1%, applied per the operation's nature. (Source: economie.gouv.fr — Les taux de TVA en France, https://www.economie.gouv.fr/cedef/taux-tva-france-et-union-europeenne)
- EDI-TVA filing is performed through an accredited EDI partner under the DGFiP cahier des charges, and electronic payment (télérèglement) is mandatory for VAT. (Source: impots.gouv.fr — Les modes de transmission EDI/EFI, https://www.impots.gouv.fr/professionnel/les-teleprocedures)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
