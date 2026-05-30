# Build the French tax return package (Liasse fiscale) for EDI-TDFC filing

## Skill: Assemble the liasse fiscale (tableaux + déclaration de résultat) and transmit it via EDI-TDFC to the DGFiP

**Region:** France
**Category:** Tax — Corporate/annual income tax filing
**Does:** Maps the company's annual accounts onto the standardised liasse fiscale tableaux (formulaires 2050–2059 for the régime réel normal, or 2033 series for the régime simplifié) plus the result declaration (2065 for IS, 2031 for BIC/IR) and produces the EDI-TDFC (Transfert de Données Fiscales et Comptables, EDIFACT) message transmitted through an accredited partenaire EDI.
**API/Authority/Standard:** DGFiP — procédure EDI-TDFC; cahier des charges TDFC (EDIFACT); formulaires Cerfa 2050 à 2059-G (réel normal) / 2033-A à 2033-G (réel simplifié); 2065/2031 (déclaration de résultat).

> Caveat: This skill structures and transmits accounting data into the official tableaux; it does not perform tax determination. The choice of regime (réel normal/simplifié), retraitements extra-comptables, déficits reportables, integration fiscale, and credit/reduction claims must be validated by a chartered accountant or expert-comptable. EDI-TDFC requires an accredited EDI partner.

## Input data required

| Field | Description | Source |
|-------|-------------|--------|
| `siren` | 9-digit SIREN | Company register |
| `exercice_debut` / `exercice_fin` | Financial year start / end dates | Accounting |
| `regime` | réel normal (RN) or réel simplifié (RSI) | Tax registration |
| `forme` | Legal form / tax type (IS via 2065, BIC-IR via 2031) | Statutes |
| `bilan_actif` | Balance sheet — assets (gross, amort./dépréc., net) | General ledger |
| `bilan_passif` | Balance sheet — equity & liabilities | General ledger |
| `compte_resultat` | Income statement (produits, charges) | General ledger |
| `resultat_comptable` | Accounting profit/loss before tax | Trial balance |
| `retraitements` | Réintégrations / déductions extra-comptables | Tax workpapers |
| `deficits_anterieurs` | Carried-forward losses (déficits reportables) | Prior liasses |
| `affectation_resultat` | Profit allocation decision | AGM minutes |

## Field mapping (tableau → content)

| Tableau (réel normal) | Content | Source field |
|-----------------------|---------|--------------|
| 2050 / 2051 | Bilan — actif / passif | `bilan_actif`, `bilan_passif` |
| 2052 / 2053 | Compte de résultat | `compte_resultat` |
| 2054 / 2055 | Immobilisations / amortissements | General ledger |
| 2056 | Provisions | General ledger |
| 2057 | État des échéances créances/dettes | General ledger |
| 2058-A | Détermination du résultat fiscal (réintégr./déduct.) | `retraitements` |
| 2058-B | Déficits, indemnités, provisions non déductibles | `deficits_anterieurs` |
| 2058-C | Affectation du résultat / renseignements divers | `affectation_resultat` |
| 2059-A à 2059-G | Plus/moins-values, réserve spéciale, effectif, etc. | workpapers |
| 2065 | Déclaration de résultat — IS | `resultat_comptable` + 2058-A |
| 2033-A à 2033-G | Liasse — régime simplifié (RSI) | accounts (RSI) |

## Calculation rules

- Résultat fiscal = résultat comptable + réintégrations − déductions (tableau 2058-A). The result flows to the déclaration 2065 (IS) or 2031 (BIC-IR).
- Régime selection thresholds (turnover, HT, 2026): réel simplifié available up to roughly 840,000 € for sales/hébergement and 254,000 € for services; above, réel normal. Confirm current thresholds (revalued periodically).
- Amounts on the tableaux are in whole euros.
- Carried-forward losses (déficits) reduce the taxable base in the limit allowed (e.g. 1,000,000 € + 50% of the fraction above) — confirm current plafonnement rules.
- Filing deadline: for FY ending 31 December, the liasse is due by the 2nd working day following 1 May (généralement mi-mai) with the EDI tolerance of +15 calendar days for teleprocedures; for off-calendar year-ends, within 3 months of year-end.
- Mandatory EDI: the liasse fiscale must be transmitted electronically via EDI-TDFC; paper is not accepted for companies under réel regimes.

## Worked example

```
DGFiP EDI-TDFC — Liasse fiscale (régime réel normal, IS)
SIREN            : 414728337
Exercice         : 2025-01-01 → 2025-12-31
Déclaration      : 2065-SD (impôt sur les sociétés)

Tableau 2052 — Compte de résultat (extrait, en euros)
  Chiffre d'affaires net                    :  2 480 000
  Total des produits d'exploitation         :  2 510 000
  Total des charges d'exploitation          :  2 180 000
  Résultat d'exploitation                   :    330 000
  Résultat comptable avant impôt            :    312 000

Tableau 2058-A — Détermination du résultat fiscal
  Résultat comptable                        :    312 000
  Réintégrations (amendes, TVS, etc.)       :     14 500
  Déductions (quote-part frais, etc.)       :      8 000
  Résultat fiscal avant déficits            :    318 500
  Déficits antérieurs imputés               :     50 000
  Résultat fiscal imposable                 :    268 500

Déclaration 2065 — Impôt sur les sociétés
  Résultat imposable au taux normal         :    268 500
  (taux normal IS 2026 : 25% ; taux réduit
   15% sur les premiers 42 500 € si éligible)
```

## Validation checklist

- [ ] SIREN is 9 digits and matches the filing entity
- [ ] Exercice dates are consistent (12 months unless first/short year)
- [ ] Bilan balances: total actif net = total passif
- [ ] Compte de résultat ties to the bilan's résultat de l'exercice
- [ ] Tableau 2058-A starts from résultat comptable and lists all retraitements
- [ ] Résultat fiscal flows correctly to 2065 (IS) or 2031 (BIC-IR)
- [ ] Déficits antérieurs imputés respect the plafonnement rule
- [ ] All tableau amounts are in whole euros
- [ ] Correct tableau set used for the regime (2050-series RN vs 2033-series RSI)
- [ ] Transmitted via accredited partenaire EDI-TDFC before the deadline (+ EDI tolerance)

## Evidence of demand

- Companies subject to a réel tax regime must file their liasse fiscale (déclaration de résultat and accompanying tableaux annexes) electronically via EDI-TDFC. (Source: impots.gouv.fr — Déclarer les résultats de votre entreprise, https://www.impots.gouv.fr/professionnel/je-declare-mon-resultat-professionnel)
- For financial years ending 31 December, the déclaration de résultat is generally due in mid-May, with deadlines published annually by the DGFiP. (Source: service-public.fr — Déclaration de résultats des entreprises, https://entreprendre.service-public.fr/vosdroits/F32083)
- The standard corporate income tax (IS) rate is 25%, with a reduced 15% rate on the first 42,500 € of profit for qualifying SMEs. (Source: economie.gouv.fr — Impôt sur les sociétés : taux et calcul, https://www.economie.gouv.fr/entreprises/impot-societes-IS)
- The liasse fiscale uses standardised Cerfa tableaux (2050–2059 for réel normal, 2033 series for réel simplifié) transmitted through accredited EDI partners. (Source: impots.gouv.fr — Les formulaires de la liasse fiscale, https://www.impots.gouv.fr/recherche-de-formulaires)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
