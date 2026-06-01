# File Polish UBO Notification (CRBR XML)

## Skill: Convert ownership structure into a Central Register of Beneficial Owners filing

**Region:** Poland (Polska)
**Category:** Government / AML — beneficial ownership (CRBR)
**Does:** Takes a company's ownership and control structure and assembles the **CRBR (Centralny Rejestr Beneficjentów Rzeczywistych)** notification — identifying the ultimate beneficial owners (beneficjenci rzeczywiści) — for electronic filing to the Ministerstwo Finansów CRBR system.
**Spec:** Ministerstwo Finansów CRBR — structured electronic notification (XML/portal)

> The CRBR is Poland's AML beneficial-ownership register under the AML Act (ustawa o przeciwdziałaniu praniu pieniędzy). Reporting entities (most commercial companies) must identify and report their **beneficial owners** and keep the entry current — notifications are signed with a **qualified signature or profil zaufany** by a person authorised to represent the entity. Element names below follow the notification structure.

---

## When this applies

- Companies subject to the obligation (sp. z o.o., S.A., spółki komandytowe/jawne, etc.) file on **incorporation/registration** and **update within 14 days** (7 business days under current rules — confirm) of any change to the beneficial-ownership data.
- A beneficial owner is a natural person who ultimately owns/controls the entity (e.g. **>25%** of shares/votes, or control by other means); where none can be identified, the senior managing official is reported with justification.

---

## Structure (CRBR → notification)

```
Entity (podmiot)        KRS number, NIP, legal form, name, registered seat
Notification meta       notification type (new / update), event date, basis
Beneficial owners (beneficjenci rzeczywiści) — repeating:
   natural person: name, citizenship(s), country of residence
   PESEL (or DOB if no PESEL)
   nature & extent of the beneficial interest (e.g. % ownership, type of control)
Representatives / reporting persons:
   the natural person(s) submitting, with their role
Declaration             statement of truth, qualified signature / profil zaufany
```

---

## Data rules

- **Identify each beneficial owner correctly:** apply the ownership test (typically **>25%** direct/indirect shares or voting rights) and control tests; for indirect holdings, trace through the chain.
- **Each BO carries identity + the nature/scope of their interest** (ownership percentage band and/or control description) — the register requires *why* the person is a BO, not just who.
- **PESEL** identifies residents; foreign persons without a PESEL use date of birth and citizenship/residence.
- **Senior managing official fallback:** if no BO can be determined after exhausting all means, report the senior manager with a documented justification.
- **Updates** must be filed within the statutory window of the change; the notification is **signed electronically** by an authorised representative (personal liability for false statements).
- The data must be consistent with the KRS register and the company's actual structure.

---

## Worked example (outline)

```
Entity: ACME sp. z o.o., KRS=0000123456, NIP=1234567890
Notification: type=update, event date 2025-05-15
Beneficial owner 1:
   Jan Kowalski, citizenship PL, residence PL, PESEL=85011512345
   nature: direct ownership 60% of shares and votes → beneficial owner by ownership
Beneficial owner 2:
   Anna Nowak, citizenship PL, PESEL=90020298765
   nature: direct ownership 30% of shares and votes
Reporting person: Jan Kowalski (Prezes Zarządu) — qualified signature
```

Emitted as the CRBR notification and submitted (signed) to the Ministerstwo Finansów CRBR system.

---

## Validation checklist

- [ ] Reporting obligation and **notification type** (new/update) correct; within the statutory deadline for changes
- [ ] Entity KRS/NIP, legal form, and name match the KRS register
- [ ] **Each beneficial owner** identified via the ownership (>25%) and/or control tests, tracing indirect holdings
- [ ] Per BO: identity (PESEL or DOB + citizenship/residence) **and the nature/scope of the interest**
- [ ] Senior-managing-official fallback used (with justification) only if no BO can be determined
- [ ] Reporting person authorised to represent the entity; **qualified signature / profil zaufany** applied
- [ ] Data consistent with the actual ownership structure and KRS

---

*Last updated: 2026-05-31 — CRBR rules, the update deadline, and the notification structure may change; confirm the current beneficial-owner tests, deadlines, signing requirements, and the notification format against current Ministerstwo Finansów CRBR (podatki.gov.pl/crbr) guidance before use.*
