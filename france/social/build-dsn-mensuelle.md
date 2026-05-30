# Build the DSN Mensuelle (NEODeS) Payroll Declaration

## Skill: Assemble the monthly Déclaration Sociale Nominative file for net-entreprises / URSSAF

**Region:** France
**Category:** Social security — Sécurité sociale / URSSAF
**Does:** Takes monthly payroll data and produces the structured NEODeS file (the *Déclaration Sociale Nominative*, DSN mensuelle) deposited on net-entreprises.fr, which feeds URSSAF, CPAM, France Travail and the retirement funds in a single submission.
**API/Authority/Standard:** GIP-MDS / net-entreprises (dépôt) — URSSAF (recouvrement) — norme NEODeS, cahier technique CT2026.1

> The DSN replaces almost every prior social declaration. This skill builds the **flat NEODeS structured payload** (hierarchical `Sxx.Gyy.zz` blocks/rubriques). It does not perform the SFTP/API deposit handshake, the SIRET enrolment on net-entreprises, nor payroll gross-to-net calculation. The deposit point validates the norme and the cinematics (ordre/chaînage des DSN) before the file is accepted. Build against the active cahier technique version.

---

## Input data required

| Input | NEODeS block (illustrative) |
|---|---|
| Émetteur / SIRET déclarant, period (mois principal déclaré) | `S10.G00.00`, `S20.G00.05` |
| Entreprise SIREN, établissement SIRET, APE/NAF | `S21.G00.06`, `S21.G00.11` |
| Per-employee identity (NIR, nom, prénom, date naissance) | `S21.G00.30` |
| Contrat (nature, date début, statut, PCS-ESE) | `S21.G00.40` |
| Rémunération and primes per employee | `S21.G00.51`, `S21.G00.52` |
| Bases assujetties (plafonnée, déplafonnée, CSG) | `S21.G00.78` |
| Cotisation individuelle (code, base, montant) | `S21.G00.81` |
| Versement à l'organisme (URSSAF) — base, montant, mode de paiement, BIC/IBAN | `S21.G00.20`, `S21.G00.55` |
| Prélèvement à la source (taux, montant, type) | `S21.G00.50` rubrique PAS |

---

## NEODeS block → meaning field mapping

| Block | Meaning | Rule |
|---|---|---|
| `S10.G00.00` | Envoi (émetteur, logiciel, point de dépôt) | one per file |
| `S20.G00.05` | Nature `01` = DSN mensuelle; `02`/`03` = annule-et-remplace | mois principal = `MMYYYY` |
| `S21.G00.06` | Entreprise — SIREN (9 digits) | parent of établissements |
| `S21.G00.11` | Établissement — SIRET (14), code APE | one per active SIRET |
| `S21.G00.30` | Individu — NIR (13 + clé), born date `JJMMAAAA` | one per salarié |
| `S21.G00.40` | Contrat de travail | linked to individu |
| `S21.G00.81` | Cotisation individuelle — code type, base, montant | drives URSSAF reconciliation |
| `S21.G00.23` / `S21.G00.22` | Cotisation agrégée / bordereau de versement | aggregate to URSSAF totals |

Each rubrique is `bloc.rubrique,'valeur'` on its own line; blocks nest by document order (chaînage). The `mois principal déclaré` must be the payroll month, not the deposit month.

---

## Calculation / format rules

- Deposit deadline: **5th** of month M+1 for employers ≥ 50 salariés, **15th** for < 50, for payroll of month M.
- Dates in rubriques use `JJMMAAAA`; period reference `MMAAAA`.
- Cotisation individuelle montants and bases: 2 decimals, point or as specified by the cahier (no thousands separator).
- The sum of `S21.G00.81` individual cotisations must reconcile to the aggregated `S21.G00.23` and to the `S21.G00.20` versement to URSSAF.
- Chaînage: each monthly DSN references the prior accepted DSN; gaps/duplicate months are rejected at deposit.
- NEODeS 2026.1 (in force since 21 January 2026) renames Pôle emploi → France Travail and adds the DPAE signalling block.

---

## Worked example (NEODeS extract, one établissement + one salarié)

```text
S10.G00.00.001,'SARL ACME'
S10.G00.00.002,'552081317'
S10.G00.00.005,'NEODeS'
S10.G00.00.006,'CT2026.1'
S20.G00.05.001,'01'
S20.G00.05.002,'02'
S20.G00.05.003,'052026'
S21.G00.06.001,'552081317'
S21.G00.06.002,'ACME'
S21.G00.11.001,'55208131700025'
S21.G00.11.002,'62.02A'
S21.G00.30.001,'1850675019005'
S21.G00.30.002,'DUPONT'
S21.G00.30.004,'Marie'
S21.G00.40.001,'01052024'
S21.G00.40.007,'01'
S21.G00.51.011,'2800.00'
S21.G00.78.001,'02'
S21.G00.78.004,'2800.00'
S21.G00.81.001,'076'
S21.G00.81.003,'2800.00'
S21.G00.81.004,'196.00'
S21.G00.20.002,'2800.00'
S21.G00.20.005,'358.40'
```

Codes shown are illustrative; resolve every code type de cotisation (`S21.G00.81.001`) against the current cahier technique and the URSSAF code list.

---

## Validation checklist

- [ ] One `S10.G00.00` envoi; `S20.G00.05` nature `01` and mois principal = payroll month (`MMAAAA`)
- [ ] SIREN (9) and SIRET (14) consistent; APE/NAF present
- [ ] Each individu has a valid NIR; contrat block linked
- [ ] Sum of individual cotisations (`S21.G00.81`) reconciles to aggregate (`S21.G00.23`) and to URSSAF versement (`S21.G00.20`)
- [ ] PAS taux/montant present per individu where applicable
- [ ] Chaînage references the prior accepted DSN (no missing/duplicate month)
- [ ] Built against the active cahier technique (CT2026.1) before deposit on net-entreprises

---

## Evidence of demand

- The DSN is mandatory for nearly all employers and replaces the prior multiplicity of social declarations; it is a single monthly deposit feeding URSSAF, CPAM and France Travail. (Source: URSSAF — Déclarer en DSN, https://www.urssaf.fr/accueil/employeur/gerer-entreprise/declaration-sociale-nominative.html)
- Deadlines are strict: the 5th of M+1 for employers of 50+ employees, the 15th for under 50, for the prior month's payroll. (Source: Service-Public Entreprendre — DSN, https://entreprendre.service-public.gouv.fr/vosdroits/F34059)
- Norme NEODeS 2026.1 entered into force on 21 January 2026 (France Travail renaming, new DPAE signalling), so files must target the current cahier technique. (Source: net-entreprises — Cahier technique DSN CT2026.1, https://www.net-entreprises.fr/media/documentation/dsn-cahier-technique-2026.1.pdf)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
