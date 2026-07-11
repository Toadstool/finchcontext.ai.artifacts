# Agent: Poland Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Poland: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Poland  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `d7f04b60-dcc3-5798-a2c0-12d6d5a515a1`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Poland Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Budowa pliku XML IFT-2R (podatek u źródła od zagranicznych osób prawnych); Budowa rocznych informacji płatnika PIT (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML); Budowa miesięcznego sprawozdania GUS DG-1; Budowa rocznego sprawozdania GUS Z-06 (zatrudnienie i wynagrodzenia); Budowa ustrukturyzowanego sprawozdania finansowego (e-Sprawozdanie Finansowe / JPK_SF).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Budowa pliku XML IFT-2R (podatek u źródła od zagranicznych osób prawnych)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `c4b7087d-b96b-4de3-be63-685a2f93c318`

Przekształć wypłaty na rzecz zagranicznych osób prawnych (odsetki, należności licencyjne, dywidendy, usługi niematerialne) oraz pobrany podatek u źródła w roczną informację IFT-2R w formacie XML składaną przez płatnika do KAS przez e-Deklaracje — jedna informacja na odbiorcę, państwo rezydencji i zagraniczny identyfikator, stawka ustawowa lub umowna i zwolnienia (certyfikat rezydencji), zaokrąglenie do pełnych złotych i uzgodnienie z CIT-10Z; wariant IFT-2R(12) od 2026


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-ift-2r-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Budowa rocznych informacji płatnika PIT (PIT-11 / PIT-4R / PIT-8AR / IFT-1R XML)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `3dacbfeb-e9d3-49eb-a020-bcc4434bbf09`

Przekształć roczne dane płacowo-zaliczkowe w informacje płatnika w formacie XML — PIT-11 (przychody i zaliczki per podatnik), PIT-4R (roczne zestawienie zaliczek wg skali), PIT-8AR (zryczałtowany podatek) i IFT-1R (przychody nierezydentów) — składane do KAS przez e-Deklaracje; jedna PIT-11 na podatnika z podziałem na źródła i koszty, uzgodnienie PIT-11 z PIT-4R, zaokrąglenie do pełnych złotych oraz terminy (31 stycznia / koniec lutego)


[View skill details →](/ai-artifacts/income-corporate-tax/skills/build-pit-11-pit-4r-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Budowa miesięcznego sprawozdania GUS DG-1

**Type:** Skill  
**Region:** poland  
**Skill ID:** `ff29eade-ed57-4ecf-a4ba-140718c9f9e7`

Przekształć miesięczne dane operacyjne — przychody/obrót, produkcję sprzedaną, zatrudnienie i wynagrodzenia, nowe zamówienia, inwestycje i wybrane ceny — w sprawozdanie DG-1 (meldunek o działalności gospodarczej) składane elektronicznie przez Portal Sprawozdawczy GUS; działalność klasyfikowana wg PKD 2025, kwoty w tysiącach złotych, routing działów zależny od PKD, jawne zera dla pozycji zerowych oraz spójność międzymiesięczna i z rocznymi sprawozdaniami (SP, F-01)


[View skill details →](/ai-artifacts/reporting-audit/skills/build-gus-dg1-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Budowa rocznego sprawozdania GUS Z-06 (zatrudnienie i wynagrodzenia)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `b0725b8d-c8aa-4b76-87fb-2e75341387fc`

Przekształć roczne dane o pracy — pracujących i przeciętne zatrudnienie, czas pracy, wynagrodzenia brutto wg składników oraz osoby wg kategorii — w sprawozdanie Z-06 (o pracujących, wynagrodzeniach i czasie pracy) składane elektronicznie przez Portal Sprawozdawczy GUS; rozróżnienie pracujących i przeciętnego zatrudnienia (przeliczenie na etaty), przeciętne zatrudnienie liczone metodą GUS, składniki wynagrodzeń, godziny przepracowane i nieprzepracowane, kwoty w tysiącach złotych oraz uzgodnienie z DG-1 i listą płac


[View skill details →](/ai-artifacts/reporting-audit/skills/build-gus-z06-report.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Budowa ustrukturyzowanego sprawozdania finansowego (e-Sprawozdanie Finansowe / JPK_SF)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `f7e3d6a1-44b9-4f0e-8c2a-9b1d5e0c3a72`

Przekształć roczne dane księgowe w ustrukturyzowane e-Sprawozdanie Finansowe w formacie XML zgodne ze strukturami logicznymi Ministerstwa Finansów — dobór wariantu wg typu jednostki (inna/mała/mikro), Wprowadzenie, Bilans (Aktywa = Pasywa), Rachunek zysków i strat, Zestawienie zmian w kapitale, Rachunek przepływów, Dodatkowe informacje, dane porównawcze, podpis elektroniczny i wysyłka do KRS (RDF) lub Szefa KAS, z przykładem


[View skill details →](/ai-artifacts/reporting-audit/skills/build-jpk-sf-xml.html)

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
