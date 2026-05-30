# Build the DSN Arrêt de Travail Signalement (Attestation de Salaire)

## Skill: Assemble the DSN event signalling that replaces the paper attestation de salaire for the CPAM

**Region:** France
**Category:** Health insurance — Assurance Maladie
**Does:** Takes an employee work-stoppage event and produces the *signalement « arrêt de travail »* NEODeS event file (the dematerialised *attestation de salaire*) deposited on net-entreprises, which the CPAM uses to open rights and compute the IJSS (indemnités journalières de Sécurité sociale).
**API/Authority/Standard:** net-entreprises (dépôt) — CNAM / Assurance Maladie (Ameli) — norme NEODeS signalement, cahier technique CT2026.1

> This is a DSN *signalement événementiel* (not the monthly DSN). It replaces the former attestation de salaire (ex-formulaire S3201). This skill builds the structured event payload; it does not deposit it nor decide subrogation policy. The reference salaries are normally drawn from the prior monthly DSNs. Build against the active cahier technique.

---

## Input data required

| Input | NEODeS block (illustrative) |
|---|---|
| Employee identity (NIR, nom, prénom) | `S21.G00.30` |
| Arrêt type (maladie, AT/MP, maternité, paternité) | `S21.G00.60.001` motif |
| Last day worked / date début arrêt | `S21.G00.60.004` |
| Expected date de reprise (if known) | `S21.G00.60.005` |
| Date de la dernière période de travail rémunérée | `S21.G00.60` |
| Reference gross salaries for the IJSS base (rémunérations des mois de référence) | `S21.G00.65` |
| Subrogation flag and dates (employer maintains salary?) | `S21.G00.65.005` |
| Employer IBAN/BIC for subrogated payment | `S21.G00.20` chain |

---

## Event block → meaning field mapping

| Block | Meaning | Rule |
|---|---|---|
| `S21.G00.60` | Arrêt de travail | motif `01` maladie, `02` maternité, `03` paternité, `04`/`05` AT/MP (resolve to current list) |
| `S21.G00.60.001` | Motif de l'arrêt | code from the cahier |
| `S21.G00.60.004` | Date du dernier jour travaillé | `JJMMAAAA` |
| `S21.G00.60.010` | Subrogation O/N | `01` = oui |
| `S21.G00.65` | Rémunérations des mois de référence | one block per reference month |
| `S21.G00.66` | Reprise / prolongation / annulation | type d'événement |

The signalement chains onto the individu's existing DSN data; reference pay periods feed the CPAM's IJSS base.

---

## Calculation / format rules

- Transmission delay: within **5 days** of the employer becoming aware of the stoppage (where IJSS rights may open).
- Reference salaries: the CPAM computes the daily base from the rémunérations of the months preceding the arrêt (extracted from prior monthly DSNs); the signalement provides the event dates and any adjustments.
- If the employer practises subrogation (`subrogation = oui`), the IJSS are paid to the employer, who maintains the salary; provide the employer payment coordinates.
- Dates use `JJMMAAAA`; amounts 2 decimals.
- Distinct signalements exist for the initial arrêt, a prolongation, a reprise anticipée, and an annulation — set the event type accordingly.

---

## Worked example (NEODeS signalement extract — maladie, with subrogation)

```text
S20.G00.05.001,'02'
S21.G00.30.001,'1850675019005'
S21.G00.30.002,'DUPONT'
S21.G00.30.004,'Marie'
S21.G00.60.001,'01'
S21.G00.60.004,'12052026'
S21.G00.60.010,'01'
S21.G00.65.001,'012026'
S21.G00.65.003,'2800.00'
S21.G00.65.001,'022026'
S21.G00.65.003,'2800.00'
S21.G00.65.001,'032026'
S21.G00.65.003,'2800.00'
```

Motif and rubrique codes are illustrative — resolve against the current cahier technique and the Ameli "signalement arrêt de travail en DSN" guide.

---

## Validation checklist

- [ ] Individu (NIR) matches the employee declared in the monthly DSN
- [ ] Motif de l'arrêt set correctly (maladie / maternité / paternité / AT-MP)
- [ ] Date du dernier jour travaillé present and consistent with the stoppage
- [ ] Three reference months of rémunération provided (or per the applicable rule)
- [ ] Subrogation flag set; if `oui`, employer payment coordinates supplied
- [ ] Correct event type used for initial / prolongation / reprise / annulation
- [ ] Deposited within 5 days of knowledge of the stoppage
- [ ] Built against the active cahier technique (CT2026.1)

---

## Evidence of demand

- The DSN work-stoppage signalement replaces the paper attestation de salaire and triggers the CPAM's calculation and payment of daily allowances (IJSS). (Source: Ameli — L'attestation de salaire à fournir en cas d'arrêt de travail, https://www.ameli.fr/entreprise/vos-salaries/arret-de-travail/attestation-salaire)
- It is mandatory for sick leave, workplace accidents, maternity/paternity and therapeutic part-time, and must be transmitted within 5 days of knowledge of the stoppage. (Source: Ameli / CPAM — Le signalement arrêt de travail en DSN, https://entreprise.cpam44.fr/app/uploads/2024/10/SIGNALEMENT-ARRET-DE-TRAVAIL-EN-DSN_102024.pdf)
- In 2026 the integrated DSIJ signalement in the DSN has fully replaced the old paper attestations, drawing reference pay automatically from monthly DSNs. (Source: net-entreprises — Cahier technique DSN CT2026.1, https://www.net-entreprises.fr/media/documentation/dsn-cahier-technique-2026.1.pdf)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
