# Agent: Poland Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Poland: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Poland  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 4  
**Agent ID:** `98243747-dfab-5974-a5cc-76ec5e3fee3f`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Poland Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Budowa pliku XML ZUS DRA/RCA (rozliczenie składek); Budowa dokumentu zbiorczego ZUS KEDU (koperta rozliczeniowa); Budowa raportów ZUS ZUA/ZWUA i RSA (zgłoszenia i przerwy) w pliku KEDU XML; Budowa pliku XML ZUS ZSWA (praca w szczególnych warunkach).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Budowa pliku XML ZUS DRA/RCA (rozliczenie składek)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `c4feaa3c-a920-45b3-9d0e-e5dd930e3d8d`

Przekształć miesięczne dane płacowe w deklarację rozliczeniową ZUS DRA oraz imienne raporty ZUS RCA w dokumencie XML KEDU — identyfikacja płatnika, kod tytułu ubezpieczenia, podstawy i składki na ubezpieczenia społeczne (emerytalne, rentowe, chorobowe, wypadkowe) oraz zdrowotne, podział na finansowane przez ubezpieczonego i płatnika, uzgodnienie sum DRA z raportami RCA i zarys przykładu (jeden ubezpieczony) do wysyłki przez Płatnik/ePłatnik do ZUS

[View skill details →](/ai-artifacts/payroll/skills/build-zus-dra-rca-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Budowa dokumentu zbiorczego ZUS KEDU (koperta rozliczeniowa)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `eb4c488f-5292-43cb-a68c-1e0fbf8faa10`

Złóż dokumenty ubezpieczeniowe wytworzone z danych płacowych (DRA, RCA, RSA) oraz zgłoszeniowe (ZUA, ZWUA, ZZA) w jeden plik XML KEDU — nadrzędną jednostkę przekazu, którą płatnik składek wysyła przez Płatnik/ePłatnik (PUE/eZUS) do ZUS; spójny blok płatnika dla całego pliku, kolejność i numeracja dokumentów, uzgodnienie sum DRA z RCA oraz przerw RSA z podstawami RCA; uzupełnia skille build-zus-dra-rca-xml i build-zus-rsa-zua-xml (szablony zmienione w maju 2025)

[View skill details →](/ai-artifacts/payroll/skills/build-zus-kedu-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Budowa raportów ZUS ZUA/ZWUA i RSA (zgłoszenia i przerwy) w pliku KEDU XML

**Type:** Skill  
**Region:** poland  
**Skill ID:** `79e56eb2-ffcf-44b8-be78-ce171fc577b6`

Przekształć zdarzenia kadrowe i dane o przerwach w opłacaniu składek w dokumenty ZUS ZUA (zgłoszenie do ubezpieczeń), ZWUA (wyrejestrowanie) i RSA (imienny raport o wypłaconych świadczeniach i przerwach) w pliku KEDU XML — identyfikacja ubezpieczonego (PESEL), kod tytułu ubezpieczenia, kody przyczyn wyrejestrowania, kody świadczeń/przerw, uzgodnienie z raportem RCA i zarys przykładu do wysyłki przez Płatnik/ePłatnik (PUE/eZUS)

[View skill details →](/ai-artifacts/payroll/skills/build-zus-rsa-zua-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Budowa pliku XML ZUS ZSWA (praca w szczególnych warunkach)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `217e9607-3f29-4867-a93c-bdcee9e18be0`

Przekształć ewidencję pracowników wykonujących pracę w szczególnych warunkach lub o szczególnym charakterze w roczne zgłoszenie ZUS ZSWA zasilające prawo do emerytur pomostowych, zapakowane w dokument XML KEDU i składane przez Płatnik/ePłatnik (PUE/eZUS) — blok na ubezpieczonego (PESEL), okresy od–do, punkt załącznika 1 lub 2 ustawy o emeryturach pomostowych i wymiar czasu pracy, uzgodnienie z ewidencją i składką FEP; termin 31 marca

[View skill details →](/ai-artifacts/payroll/skills/build-zus-zswa-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
