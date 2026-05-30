# Build the DAS2 declaration of fees and commissions (Déclaration des honoraires)

## Skill: Assemble the annual DAS2 reporting fees, commissions, and similar sums paid to third parties

**Region:** France
**Category:** Tax — Information return (déclaration des honoraires et commissions)
**Does:** Aggregates, per beneficiary, the fees (honoraires), commissions, brokerage (courtages), rebates (ristournes), vacations, copyright/inventor royalties and benefits in kind paid during the year, and produces the DAS2 EDI message (EDI-DAS2 / TD-bilateral) filed through an accredited EDI partner or via the dedicated service, or — for DSN filers — the substitute DSN "honoraires" block.
**API/Authority/Standard:** DGFiP — déclaration DAS2 (état des honoraires, formulaire 2460/DAS2); transmission via EDI (procédure TD/bilatéral) or, for employers, integrated into the DSN; reporting threshold per beneficiary.

> Caveat: This skill aggregates and formats third-party payment data; whether a given payment is reportable (honoraire vs achat de marchandise, employee vs independent), the correct nature code, and the interaction with the DSN honoraires block must be confirmed against the DGFiP DAS2 documentation and an accountant. Filing is mandatory and omissions carry penalties.

## Input data required

| Field | Description | Source |
|-------|-------------|--------|
| `siren_declarant` | 9-digit SIREN of the paying business | Company register |
| `annee` | Reference year of payments | Accounting |
| `beneficiaire_identite` | Beneficiary name / raison sociale | Supplier ledger |
| `beneficiaire_siret` | SIRET of the beneficiary (if a business) | Supplier ledger |
| `beneficiaire_adresse` | Full postal address | Supplier ledger |
| `honoraires` | Fees / vacations paid (TTC where applicable) | Supplier ledger |
| `commissions` | Commissions / courtages | Supplier ledger |
| `ristournes` | Rebates / discounts (ristournes) | Supplier ledger |
| `droits_auteur` | Author/inventor royalties | Supplier ledger |
| `avantages_nature` | Benefits in kind granted | Supplier ledger |
| `indemnites_remboursements` | Reimbursed expenses (frais) | Supplier ledger |

## Field mapping (DAS2 zone → source)

| DAS2 zone | Label | Source field |
|-----------|-------|--------------|
| Déclarant | SIREN, raison sociale, adresse | `siren_declarant` |
| Bénéficiaire — identification | Nom/SIRET/adresse | `beneficiaire_identite`, `beneficiaire_siret`, `beneficiaire_adresse` |
| Zone Honoraires/vacations | Montant | `honoraires` |
| Zone Commissions | Montant | `commissions` |
| Zone Courtages | Montant | `commissions` (courtage) |
| Zone Ristournes | Montant | `ristournes` |
| Zone Droits d'auteur | Montant | `droits_auteur` |
| Zone Avantages en nature | Montant | `avantages_nature` |
| Zone Indemnités/remboursements | Montant | `indemnites_remboursements` |
| Total par bénéficiaire | Somme des zones | computed |

## Calculation rules

- Reporting threshold: a beneficiary is reportable when the total of reportable sums paid to them in the year exceeds the DGFiP threshold (1,200 € per beneficiary per year — confirm the current amount). Below the threshold, the beneficiary may be omitted.
- Amounts are reported per beneficiary, summed across the year, in euros.
- Include benefits in kind and reimbursed expenses where they are part of the reportable remuneration; classify each amount under the correct nature zone.
- Deadline: file by the deadline of the déclaration de résultat (généralement mi-mai for calendar-year filers), or — for employers reporting via the DSN honoraires block — by the relevant DSN deadline.
- Mandatory electronic filing via EDI (or DSN substitute). A late or omitted DAS2 exposes the payer to a penalty (a percentage of the undeclared sums), with tolerance/regularisation rules — confirm current penalty regime.

## Worked example

```
DGFiP DAS2 — Déclaration des honoraires (extrait logique)
Déclarant SIREN  : 632044123  —  Année des paiements : 2025

Bénéficiaire 1
  Identité       : CABINET JURIS CONSEIL SARL
  SIRET          : 49123456700025
  Adresse        : 12 rue de Rivoli, 75004 Paris
  Honoraires/vacations        :   8 400
  Indemnités/remboursements   :     350
  Total déclaré bénéficiaire  :   8 750   (> seuil 1 200 € → déclaré)

Bénéficiaire 2
  Identité       : DUPONT Léa (graphiste indépendante)
  SIRET          : 80234567800013
  Adresse        : 3 allée Verte, 69007 Lyon
  Honoraires     :   2 100
  Droits d'auteur:     600
  Total déclaré bénéficiaire  :   2 700   (> seuil 1 200 € → déclaré)

Bénéficiaire (non déclaré)
  Identité       : MOREAU Paul — Honoraires 900 € (< 1 200 € → omis)

Total général déclaré         :  11 450
```

## Validation checklist

- [ ] Declarant SIREN is 9 digits and matches the paying business
- [ ] Each beneficiary above the annual threshold (1,200 €) is included; those below may be omitted
- [ ] Beneficiary identification complete (nom/raison sociale, SIRET if business, full address)
- [ ] Each amount classified under the correct nature zone (honoraires, commissions, ristournes, droits d'auteur…)
- [ ] Benefits in kind and reimbursements included where reportable
- [ ] Per-beneficiary totals equal the sum of their zones
- [ ] All amounts in euros for the correct reference year
- [ ] Filed via EDI or, for employers, through the DSN honoraires block
- [ ] Transmission completed before the déclaration de résultat / DSN deadline

## Evidence of demand

- Businesses paying fees, commissions, brokerage, rebates or royalties to third parties in the course of their activity must report them on the DAS2. (Source: impots.gouv.fr — Déclaration des honoraires (DAS2), https://www.impots.gouv.fr/professionnel/je-declare-les-honoraires-et-commissions-verses)
- Reporting is required where the annual total paid to a beneficiary exceeds the legal threshold (1,200 € per beneficiary). (Source: service-public.fr — Déclaration des honoraires, commissions et courtages (DAS2), https://entreprendre.service-public.fr/vosdroits/F23472)
- The DAS2 is generally due alongside the déclaration de résultat (mid-May for calendar-year companies); employers may fulfil the obligation through the DSN honoraires block. (Source: net-entreprises.fr — DAS2 / honoraires en DSN, https://www.net-entreprises.fr/)
- Failure to file or omissions on the DAS2 expose the payer to a financial penalty proportional to the undeclared amounts. (Source: economie.gouv.fr / BOFiP — Sanctions DAS2, https://bofip.impots.gouv.fr/)

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
