# Agent: Poland Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Poland: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Poland  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `d7f04b60-dcc3-5798-a2c0-12d6d5a515a1`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Poland Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Budowa ustrukturyzowanego sprawozdania finansowego (e-Sprawozdanie Finansowe / JPK_SF); Budowa rocznych informacji płatnika PIT (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML); Budowa miesięcznego sprawozdania GUS DG-1; Budowa rocznego sprawozdania GUS Z-06 (zatrudnienie i wynagrodzenia); Budowa pliku XML IFT-2R (podatek u źródła od zagranicznych osób prawnych).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Budowa ustrukturyzowanego sprawozdania finansowego (e-Sprawozdanie Finansowe / JPK_SF)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `f7e3d6a1-44b9-4f0e-8c2a-9b1d5e0c3a72`

Przekształć roczne dane księgowe w ustrukturyzowane e-Sprawozdanie Finansowe w formacie XML zgodne ze strukturami logicznymi Ministerstwa Finansów — dobór wariantu wg typu jednostki (inna/mała/mikro), Wprowadzenie, Bilans (Aktywa = Pasywa), Rachunek zysków i strat, Zestawienie zmian w kapitale, Rachunek przepływów, Dodatkowe informacje, dane porównawcze, podpis elektroniczny i wysyłka do KRS (RDF) lub Szefa KAS, z przykładem


**Full skill instructions — Budowa ustrukturyzowanego sprawozdania finansowego (e-Sprawozdanie Finansowe / JPK_SF):**

# Build Polish e-Financial Statements (JPK_SF / e-Sprawozdanie Finansowe)

## Skill: Convert annual accounts into a structured e-financial-statement XML

**Region:** Poland (Polska)
**Category:** Financial statements — e-Sprawozdanie Finansowe
**Does:** Takes a company's annual accounts and assembles the **structured electronic financial statement (e-Sprawozdanie Finansowe / JPK_SF)** XML — the format Polish entities must use to prepare and file annual statements to the KRS Repozytorium Dokumentów Finansowych (RDF) or to the Szef KAS.
**Spec:** Ministerstwo Finansów logical structures (XSD) for sprawozdania finansowe (entity-type-specific schemas)

> Financial statements in Poland must be prepared in a **structured, machine-readable** form (not PDF) and **signed electronically** (qualified signature, ePUAP/profil zaufany, or podpis osobisty) by the persons required by the Accounting Act. The schema **depends on the entity type** (jednostka inna, mała, mikro, banks, insurers, NGOs) — use the correct MF logical structure. Element names below follow the statement structure, not a verbatim XSD.

---

## When this applies

- Entities keeping books under the Accounting Act (ustawa o rachunkowości) prepare the annual statement in the structured format; commercial-register entities file it to **KRS (RDF)**, while some taxpayers file to the **Szef KAS**.
- Filed annually after approval; the file bundles the statement, and the filing also carries approval resolutions and (where required) the auditor's opinion separately.

---

## Document structure (e-Sprawozdanie Finansowe)

```
Naglowek                 schema version, entity type variant, KSH/currency, period covered
Wprowadzenie             introduction & accounting policies (going concern, methods)
Bilans                   Balance sheet — Aktywa (assets) / Pasywa (equity & liabilities)
RachunekZyskowIStrat     Profit & loss (wariant porównawczy or kalkulacyjny)
ZestawienieZmianWKapitale  Statement of changes in equity (where required)
RachunekPrzeplywow       Cash-flow statement (metoda bezpośrednia/pośrednia, where required)
DodatkoweInformacje      Additional information & notes (incl. free-form attachments)
```

---

## Data rules

- **Pick the correct entity-type schema** (inna / mała / mikro / bank / ubezpieczyciel) — the available elements and required statements differ (mikro/mała have simplified Bilans and RZiS).
- **Bilans must balance:** total Aktywa = total Pasywa; opening balances tie to the prior period's closing.
- **RZiS choice (comparative vs by-function)** must match the policy stated in Wprowadzenie; the net result flows to equity in the Bilans and to the changes-in-equity statement.
- **Amounts in PLN** at the schema's precision; comparatives (prior year) are reported alongside the current year.
- **Notes (DodatkoweInformacje)** carry the mandatory disclosures; free-form rich content is included per the structure's allowance.
- The XML must be **signed** by the head of the entity and the person keeping the books (and all board members for some forms) before submission.

---

## Worked example (outline)

```
Naglowek: wariant "jednostka inna", okres 2025-01-01..2025-12-31, waluta PLN
Wprowadzenie: kontynuacja działalności = tak; RZiS wariant porównawczy
Bilans:
   Aktywa razem = 8,500,000   (A. Trwałe 5,000,000 + B. Obrotowe 3,500,000)
   Pasywa razem = 8,500,000   (A. Kapitał własny 4,200,000 + B. Zobowiązania 4,300,000)  ✓ balances
RachunekZyskowIStrat: Przychody netto 12,000,000 − koszty 11,100,000 → zysk netto 900,000
DodatkoweInformacje: noty (środki trwałe, rozrachunki, zatrudnienie, …)
```

The structure is emitted as the entity-type e-Sprawozdanie XML, signed electronically, and filed to KRS RDF (or Szef KAS).

---

## Validation checklist

- [ ] Correct **entity-type logical structure (XSD)** and current schema version used
- [ ] Header period, currency (PLN), and RZiS variant consistent with Wprowadzenie
- [ ] **Bilans balances** (Aktywa = Pasywa); prior-year comparatives present; opening ties to last close
- [ ] Net result reconciles across RZiS → equity (Bilans) → changes-in-equity statement
- [ ] Cash-flow and changes-in-equity statements included where the entity type requires them
- [ ] Mandatory notes (DodatkoweInformacje) complete
- [ ] File **signed electronically** by the required persons
- [ ] Filed to the correct recipient (KRS RDF / Szef KAS) within the statutory deadline

---

*Last updated: 2026-05-31 — MF financial-statement schemas vary by entity type and are revised; confirm the current logical structure (XSD) for your entity type, the signing requirements, and the filing channel/deadline against current Ministerstwo Finansów / KRS (podatki.gov.pl, ekrs.ms.gov.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Budowa rocznych informacji płatnika PIT (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `3dacbfeb-e9d3-49eb-a020-bcc4434bbf09`

Przekształć roczne dane płacowo-zaliczkowe w informacje płatnika w formacie XML — PIT-11 (przychody i zaliczki per podatnik), PIT-4R (roczne zestawienie zaliczek wg skali), PIT-8AR (zryczałtowany podatek) i IFT-1R (przychody nierezydentów) — składane do KAS przez e-Deklaracje; jedna PIT-11 na podatnika z podziałem na źródła i koszty, uzgodnienie PIT-11 z PIT-4R, zaokrąglenie do pełnych złotych oraz terminy (31 stycznia / koniec lutego)


**Full skill instructions — Budowa rocznych informacji płatnika PIT (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML):**

# Build Polish Payer Annual PIT Returns (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML)

## Skill: Convert payroll withholding data into the annual payer information returns

**Region:** Poland (Polska)
**Category:** Tax — Payroll withholding (PIT płatnika)
**Does:** Takes annual payroll/withholding data and assembles the payer's PIT information returns — **PIT-11** (per-employee income & advances), **PIT-4R** (annual summary of PIT advances), **PIT-8AR** (flat-rate withheld tax) and **IFT-1R** (income paid to non-resident individuals) — as XML for filing to KAS via e-Deklaracje.
**Spec:** Ministerstwo Finansów / KAS — PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML schemas (current form versions)

> A Polish payer (płatnik) of personal income reports each year: **PIT-11** per income earner (employment, civil contracts, etc.) with income, deductible costs, advances collected and contributions; **PIT-4R** as the payer-level monthly summary of progressive-scale advances; **PIT-8AR** for flat-rate (zryczałtowany) withholding; and **IFT-1R** for payments to non-resident individuals. Element names follow each form's parts, not a verbatim XSD.

---

## When this applies

- Employers and other PIT payers (umowa o pracę, zlecenie, dzieło, board fees, etc.) file these after year-end.
- Deadlines: **PIT-4R and PIT-8AR by 31 January**; **PIT-11 to KAS by 31 January** and **to the employee by end of February**; **IFT-1R by end of February** (or 14 days on request). Filing is **electronic only** for payers.

---

## Structure (FORMS → XML)

```
PIT-11   Naglowek (version, tax office, year), Podmiot (payer NIP)
         Per earner: PESEL/NIP, residence; income by source (E.g. employment, zlecenie)
         deductible costs (koszty), advances collected, ZUS social & health contributions
PIT-4R   Payer summary: monthly advances due/collected (progressive scale) Jan–Dec
PIT-8AR  Payer summary of flat-rate (ryczałt) tax withheld, by income title
IFT-1R   Per non-resident individual: income, rate (treaty/statutory), tax withheld, residence state
```

---

## Data rules

- **PIT-11 is per income earner**; one form aggregating all titles paid to that person by the payer in the year; income split by source with the correct **koszty uzyskania** category.
- **PIT-4R aggregates progressive-scale advances by month**; the year total must equal the sum of PIT-11 advances for scale income.
- **PIT-8AR covers flat-rate items** (e.g. small contracts under the lump-sum rule, certain board/awards) — kept separate from PIT-4R.
- **IFT-1R** requires residence state and treaty rate; supported by **certyfikat rezydencji** for reduced rates.
- Amounts in PLN, whole złoty per the forms; health contribution shown but not PIT-deductible under current rules.

---

## Worked example (outline)

```
PIT-11 (employee PESEL 90010112345, year 2025):
   Employment income 84,000.00; koszty 3,000.00; advances collected 6,200.00
   ZUS social (insured part) 11,517.00; health 7,500.00
PIT-4R 2025: monthly scale advances Jan..Dec → annual total = Σ ≈ payer's collected advances
PIT-8AR 2025: flat-rate small-contract tax withheld, by title
```

Emitted as XML and submitted to KAS via e-Deklaracje; PIT-11 advances reconcile to PIT-4R, copies delivered to earners.

---

## Validation checklist

- [ ] Current form versions used (PIT-11/PIT-4R/PIT-8AR/IFT-1R); tax year correct
- [ ] One PIT-11 per earner with valid PESEL/NIP; income split by correct source + koszty
- [ ] PIT-4R monthly advances; year total reconciles with PIT-11 scale advances
- [ ] Flat-rate items on PIT-8AR (not PIT-4R)
- [ ] IFT-1R residence state + treaty rate supported by certyfikat rezydencji
- [ ] Amounts in whole złoty; ZUS social/health shown correctly
- [ ] Filed electronically by deadlines (31 Jan to KAS / PIT-4R / PIT-8AR; PIT-11 to earner by end Feb)

---

*Last updated: 2026-06-04 — confirm the current PIT-11/PIT-4R/PIT-8AR/IFT-1R form versions, koszty categories and rates, contribution treatment, rounding, and deadlines against current Ministerstwo Finansów / KAS (podatki.gov.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Budowa miesięcznego sprawozdania GUS DG-1

**Type:** Skill  
**Region:** poland  
**Skill ID:** `ff29eade-ed57-4ecf-a4ba-140718c9f9e7`

Przekształć miesięczne dane operacyjne — przychody/obrót, produkcję sprzedaną, zatrudnienie i wynagrodzenia, nowe zamówienia, inwestycje i wybrane ceny — w sprawozdanie DG-1 (meldunek o działalności gospodarczej) składane elektronicznie przez Portal Sprawozdawczy GUS; działalność klasyfikowana wg PKD 2025, kwoty w tysiącach złotych, routing działów zależny od PKD, jawne zera dla pozycji zerowych oraz spójność międzymiesięczna i z rocznymi sprawozdaniami (SP, F-01)


**Full skill instructions — Budowa miesięcznego sprawozdania GUS DG-1:**

# Build the Polish Monthly Business Activity Report (GUS DG-1)

## Skill: Convert monthly turnover and activity data into the GUS DG-1 statistical report

**Region:** Poland (Polska)
**Category:** Government / statistics — GUS (statystyka publiczna)
**Does:** Takes monthly operating data — revenues/turnover, output, employment, new orders, investment, prices — and assembles the **DG-1** report ("Meldunek o działalności gospodarczej"), submitted electronically through the GUS **Portal Sprawozdawczy** by enterprises selected into the survey.
**Spec:** Główny Urząd Statystyczny (GUS) — **DG-1** statistical form (current edition; activity classified under **PKD 2025**)

> DG-1 is GUS's core **monthly short-term business statistics** return. It captures turnover/revenue, value of production (sold output), employment and the average wage, new orders (for selected sections), and selected price/investment items, all keyed to the unit's **PKD** activity. From 2025 the activity classification is **PKD 2025**. Field names below follow the form sections, not a verbatim XSD.

---

## When this applies
- Enterprises **selected by GUS into the DG-1 survey** (notified via the Portal Sprawozdawczy) — typically larger units across industry, construction, trade and services.
- Filed **monthly**, electronically via the Portal Sprawozdawczy, by the GUS deadline (early in the following month; the per-survey deadline is shown in the portal).

---

## Structure (FORM → REPORT)
```
Header        unit: REGON, name; reporting month/year; predominant PKD 2025 code
Dział 1       Revenues / turnover (przychody) from total activity and from sales of products/goods
Dział 2       Sold production of industry / output value (where the unit is in production sections)
Dział 3       Employment: average paid employment (przeciętne zatrudnienie) and headcount;
              payroll (wynagrodzenia) for the month
Dział 4       New orders (nowe zamówienia) — selected industrial sections
Dział 5       Selected items: exports, investment outlays, inventories, selected prices
```

---

## Data rules
- **Predominant PKD 2025 code** determines which divisions/sections of the form must be completed; report data for the **whole enterprise** (all local units) unless instructed otherwise.
- **Amounts in thousands of złoty (tys. zł)** per the form's units, on an accrual/turnover basis consistent with accounting; rounding to the form's precision.
- **Employment** as average paid employment for the month plus payroll; headcount at period boundaries where requested.
- **Consistency** — revenue/output should be reconcilable across months and with annual GUS returns (e.g. SP, F-01); large month-on-month swings should be explainable.
- Report **zeros explicitly** for applicable but nil items; leave non-applicable sections blank per the PKD-driven routing.

---

## Worked example (outline)
```
DG-1 — REGON 012345678, month 2025-05, PKD 2025 = 25.62.Z (machining)
Dział 1: total revenue 4,200 (tys. zł); from products 3,900
Dział 2: sold industrial output 3,850 (tys. zł)
Dział 3: average paid employment 58; monthly payroll 480 (tys. zł)
Dział 4: new orders 4,050 (tys. zł)
```
Submitted electronically via the GUS Portal Sprawozdawczy; figures reconcile across months and with the annual statistical returns.

---

## Validation checklist
- [ ] Current **DG-1** edition used; activity coded under **PKD 2025**
- [ ] Unit REGON and reporting month/year correct; reported for the whole enterprise
- [ ] Sections completed per the **PKD-driven routing** (production/orders only where applicable)
- [ ] Amounts in **thousands of złoty**, correct basis and rounding
- [ ] Employment (average paid) and payroll consistent with HR/payroll records
- [ ] Month-on-month and cross-return consistency (SP / F-01); nil items reported as zero
- [ ] Submitted via the **Portal Sprawozdawczy** by the deadline

---

*Last updated: 2026-06-04 — confirm the current DG-1 form edition, PKD 2025 routing, reporting units/precision, and the monthly deadline against current GUS (stat.gov.pl / Portal Sprawozdawczy) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Budowa rocznego sprawozdania GUS Z-06 (zatrudnienie i wynagrodzenia)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `b0725b8d-c8aa-4b76-87fb-2e75341387fc`

Przekształć roczne dane o pracy — pracujących i przeciętne zatrudnienie, czas pracy, wynagrodzenia brutto wg składników oraz osoby wg kategorii — w sprawozdanie Z-06 (o pracujących, wynagrodzeniach i czasie pracy) składane elektronicznie przez Portal Sprawozdawczy GUS; rozróżnienie pracujących i przeciętnego zatrudnienia (przeliczenie na etaty), przeciętne zatrudnienie liczone metodą GUS, składniki wynagrodzeń, godziny przepracowane i nieprzepracowane, kwoty w tysiącach złotych oraz uzgodnienie z DG-1 i listą płac


**Full skill instructions — Budowa rocznego sprawozdania GUS Z-06 (zatrudnienie i wynagrodzenia):**

# Build the Polish Annual Labour Report (GUS Z-06)

## Skill: Convert annual employment and wage data into the GUS Z-06 statistical report

**Region:** Poland (Polska)
**Category:** Government / statistics — GUS (statystyka publiczna)
**Does:** Takes annual labour data — average paid employment, headcount, working time, gross wages and salaries by component, and persons by category — and assembles the **Z-06** report ("Sprawozdanie o pracujących, wynagrodzeniach i czasie pracy"), submitted electronically through the GUS **Portal Sprawozdawczy**.
**Spec:** Główny Urząd Statystyczny (GUS) — **Z-06** annual statistical form (current edition)

> Z-06 is GUS's annual return on **employment, wages and working time**. It reports persons employed (pracujący) and average paid employment, the structure of **gross wages** (base pay, bonuses, overtime, awards, allowances), hours worked and not worked, and employment by category (full/part-time, women, by ownership/PKD). Field names below follow the form sections, not a verbatim XSD.

---

## When this applies
- Enterprises and institutions **selected by GUS into the Z-06 survey** (notified via the Portal Sprawozdawczy), across sectors above the survey thresholds.
- Filed **annually for the prior calendar year**, electronically via the Portal Sprawozdawczy, by the GUS deadline (shown per survey in the portal, typically early in the following year).

---

## Structure (FORM → REPORT)
```
Header     unit: REGON, name; reference year; predominant PKD code; ownership sector
Dział 1    Pracujący (persons employed) at year-end and average; women; full/part-time
Dział 2    Przeciętne zatrudnienie (average paid employment) for the year (in FTE/persons)
Dział 3    Gross wages and salaries (wynagrodzenia brutto) by component:
             base pay, overtime, bonuses/awards (nagrody), allowances, 13th-month
Dział 4    Working time: hours paid, hours worked, hours not worked (leave, sickness)
Dział 5    Selected categories: persons by age/education, disabled, foreigners (where requested)
```

---

## Data rules
- **Average paid employment** computed by the standard GUS method (e.g. arithmetic mean of monthly averages); reconcile with the monthly figures reported during the year (DG-1).
- **Gross wages** reported by component on a **whole-year accrual** basis; reconcile the total with payroll ledgers and with PIT-4R/ZUS where feasible.
- **Working time** in hours; hours not worked split by reason (urlop, choroba, etc.).
- **Headcount vs FTE** — distinguish persons employed (pracujący) from average paid employment (przeciętne zatrudnienie); part-time converted to FTE where the form requires.
- **Amounts in thousands of złoty (tys. zł)** per the form's units; report zeros explicitly for applicable nil items.

---

## Worked example (outline)
```
Z-06 — REGON 012345678, year 2025, PKD 25.62.Z
Dział 1: pracujący at 31.12 = 60 (women 22); full-time 55, part-time 5
Dział 2: average paid employment 58.0
Dział 3: gross wages total 5,760 (tys. zł): base 4,900, bonuses 600, overtime 180, awards 80
Dział 4: hours paid 116,000; hours not worked 9,200 (leave 6,000, sickness 3,200)
```
Submitted electronically via the GUS Portal Sprawozdawczy; employment and wages reconcile with the monthly DG-1 figures and payroll records.

---

## Validation checklist
- [ ] Current **Z-06** edition used; reference year and unit REGON correct
- [ ] **Pracujący vs przeciętne zatrudnienie** distinguished; part-time converted to FTE where required
- [ ] Average paid employment computed by the GUS method; reconciles with monthly DG-1
- [ ] Gross wages reported **by component**; total reconciles with payroll / PIT-4R / ZUS
- [ ] Working time: hours paid vs worked vs not-worked split by reason
- [ ] Amounts in **thousands of złoty**; nil items reported as zero
- [ ] Submitted via the **Portal Sprawozdawczy** by the annual deadline

---

*Last updated: 2026-06-04 — confirm the current Z-06 form edition, the average-employment computation method, reporting units/precision, and the annual deadline against current GUS (stat.gov.pl / Portal Sprawozdawczy) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Budowa pliku XML IFT-2R (podatek u źródła od zagranicznych osób prawnych)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `c4b7087d-b96b-4de3-be63-685a2f93c318`

Przekształć wypłaty na rzecz zagranicznych osób prawnych (odsetki, należności licencyjne, dywidendy, usługi niematerialne) oraz pobrany podatek u źródła w roczną informację IFT-2R w formacie XML składaną przez płatnika do KAS przez e-Deklaracje — jedna informacja na odbiorcę, państwo rezydencji i zagraniczny identyfikator, stawka ustawowa lub umowna i zwolnienia (certyfikat rezydencji), zaokrąglenie do pełnych złotych i uzgodnienie z CIT-10Z; wariant IFT-2R(12) od 2026


**Full skill instructions — Budowa pliku XML IFT-2R (podatek u źródła od zagranicznych osób prawnych):**

# Build Polish WHT Information Return for Foreign Entities (IFT-2R XML)

## Skill: Convert withholding-tax payments to foreign legal entities into the annual IFT-2R return

**Region:** Poland (Polska)
**Category:** Tax — Withholding (podatek u źródła / WHT)
**Does:** Takes records of payments made to **non-resident legal entities** (interest, royalties, dividends, intangible services, etc.) and the tax withheld and assembles the **IFT-2R** annual information return XML, filed by the Polish payer (płatnik) to KAS through e-Deklaracje.
**Spec:** Ministerstwo Finansów / KAS — IFT-2R XML schema (form variant **IFT-2R(12)** applicable from 2026)

> IFT-2R reports, per foreign corporate beneficiary, the **gross amounts paid and the WHT collected (or exemption/reduced-rate applied)** on Polish-source income under CIT. It is filed **annually** by the payer and also **sent to the foreign taxpayer**. The 2026 variant is **IFT-2R(12)**. Element names follow the form's parts (C/D), not a verbatim XSD.

---

## When this applies

- A Polish payer (company, branch, other remitter) that paid CIT-subject Polish-source income to a foreign legal entity files **one IFT-2R per beneficiary per year** — even where an exemption or treaty rate reduced the tax to zero.
- Standard deadline: by the **end of the third month** after the tax year (for calendar year, end of March of the following year); also delivered to the beneficiary. An on-request IFT-2 may be issued within 14 days.

---

## Structure (FORM → XML)

```
Naglowek    schema/form version (IFT-2R(12)), payer's tax office code, tax year, purpose
Czesc A     filing tax office
Czesc B     payer (płatnik): NIP, name, address
Czesc C     foreign taxpayer: name, country, foreign tax ID, address (residence state)
Czesc D     income by category: dividends, interest, royalties, services (art. 21/22 CIT)
              gross amount (PLN), rate applied, WHT collected, basis for exemption/reduced rate
Czesc E/F   certification of residence / treaty basis, signatures
```

---

## Data rules

- **One return per foreign beneficiary**; multiple income types for the same beneficiary go in the respective Part D rows.
- **Residence state and foreign tax identifier** must be stated; reduced/exempt treatment requires a **certificate of residence (certyfikat rezydencji)** and, above thresholds, beneficial-owner / pay-and-refund (WHT refund, art. 26 ust. 2e) considerations.
- **Amounts in PLN**, whole złoty per the form; foreign-currency payments converted at the NBP rate from the working day before the payment date.
- **Reconcile with CIT-10Z / CIT-8** WHT remittances for the year.
- Distinguish statutory (19%/20%) rates from treaty-reduced rates and full exemptions (e.g. EU parent-subsidiary / interest-royalties).

---

## Worked example (outline)

```
Naglowek: IFT-2R(12), tax year 2025, purpose = złożenie
Czesc B: płatnik NIP 1234567890
Czesc C: beneficiary "Foo GmbH", country DE, foreign ID DE12345678
Czesc D:
   Royalties: gross 200,000 PLN, treaty rate 5% → WHT 10,000 PLN (cert. of residence held)
   Interest:  gross 100,000 PLN, exempt (interest-royalties directive) → WHT 0
```

Emitted as IFT-2R XML, submitted to KAS via e-Deklaracje, and a copy delivered to the beneficiary; totals reconcile with CIT-10Z.

---

## Validation checklist

- [ ] Current IFT-2R variant used (IFT-2R(12) from 2026); tax year and purpose correct
- [ ] One return per foreign beneficiary; payer NIP correct
- [ ] Beneficiary residence state + foreign tax ID stated
- [ ] Income categorised correctly (dividends/interest/royalties/services); rate and WHT per row
- [ ] Reduced/exempt treatment supported by **certyfikat rezydencji** / treaty / directive basis
- [ ] Amounts in whole złoty; FX at NBP rate of the working day before payment
- [ ] Reconciles with **CIT-10Z / CIT-8**; copy delivered to beneficiary; filed by deadline

---

*Last updated: 2026-06-04 — confirm the current IFT-2R variant/version, WHT rates and pay-and-refund thresholds, residence-certificate requirements, rounding, and the deadline against current Ministerstwo Finansów / KAS (podatki.gov.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
