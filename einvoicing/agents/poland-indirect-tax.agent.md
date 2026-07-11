# Agent: Poland Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Poland: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Poland  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 7  
**Agent ID:** `aac21c48-9c14-51af-93a4-afdbe0ad4a3c`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Poland Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Budowa pliku XML JPK_KR_PD (księgi rachunkowe CIT); Budowa pliku XML JPK_ST_KR (ewidencja środków trwałych CIT); Budowa pliku XML JPK_V7M (JPK_VAT z deklaracją); Konwersja faktury do formatu XML KSeF FA(2); Generate KSeF FA(3) Invoice XML (KSeF 2.0); Budowa deklaracji Intrastat (XML) dla PUESC; Budowa pliku XML VAT-UE (informacja podsumowująca).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Budowa pliku XML JPK_KR_PD (księgi rachunkowe CIT)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `0a6bf83e-86d6-456c-be91-2326bb7cd84b`

Przekształć księgi rachunkowe, plan kont, zapisy dziennika i uzgodnienie wyniku księgowego z podatkowym w plik SAF-T JPK_KR_PD — strukturę JPK_CIT przekazywaną do KAS; mapowanie zestawienia obrotów i sald, dziennika i zapisów na kontach, znaczniki podatkowe (koszty niestanowiące KUP, KSeF), reguła ΣWn = ΣMa oraz uzgodnienie z deklaracją CIT-8, z przykładem dla roku obrotowego rozpoczętego w 2025


[View skill details →](/ai-artifacts/einvoicing/skills/build-jpk-kr-pd-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Budowa pliku XML JPK_ST_KR (ewidencja środków trwałych CIT)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `954d9491-6a0b-4e9a-95cb-1dd92c4077d9`

Przekształć ewidencję środków trwałych oraz wartości niematerialnych i prawnych w plik SAF-T JPK_ST_KR towarzyszący JPK_KR_PD w ramach obowiązku JPK_CIT przekazywanego do KAS — rekord na środek (numer inwentarzowy, klasyfikacja KŚT, wartość początkowa), metoda i stawka amortyzacji z rozróżnieniem amortyzacji bilansowej i podatkowej, zwiększenia/modernizacje/likwidacje oraz uzgodnienie z kontami JPK_KR_PD i wynikiem CIT-8


[View skill details →](/ai-artifacts/einvoicing/skills/build-jpk-st-kr-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Budowa pliku XML JPK_V7M (JPK_VAT z deklaracją)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `a1d9f6c3-2b84-4e7a-9c15-7f0e3d8b2a46`

Przekształć miesięczne rejestry sprzedaży i zakupów VAT oraz pozycje deklaracji w prawidłowy plik XML JPK_V7M — mapowanie nagłówka, podmiotu, deklaracji (pola P_*) i ewidencji (wiersze K_*, kody GTU i oznaczenia procedur), reguły zaokrągleń do pełnych złotych, sumy kontrolne oraz kompletny przykład sprzedaży i zakupu gotowy do wysyłki na bramkę KAS


[View skill details →](/ai-artifacts/einvoicing/skills/build-jpk-v7m-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Konwersja faktury do formatu XML KSeF FA(2)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `b30d20b9-3817-423e-9708-06ccbe3a774b`

Przekształć fakturę źródłową (PDF, CSV lub JSON) w gotowy do przesłania plik XML KSeF FA(2) — procedura krok po kroku, która wyodrębnia dane ze źródła (w tym tekst PDF/OCR), normalizuje je (NIP, daty, kwoty), mapuje pola źródłowe na elementy FA(2), przelicza sumy, generuje XML i waliduje go; z tabelami kodów oraz kompletnym przykładem od PDF na wejściu po XML na wyjściu


[View skill details →](/ai-artifacts/einvoicing/skills/generate-ksef-fa2-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Generate KSeF FA(3) Invoice XML (KSeF 2.0)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `42f35042-840c-4ee9-90e7-53fd2f4a7702`

Convert a source invoice into upload-ready KSeF 2.0 FA(3) XML — the schema of the 2026 mandatory phase-in, with the Zalacznik attachment block, VAT-group roles, and recomputed per-rate totals


[View skill details →](/ai-artifacts/einvoicing/skills/generate-ksef-fa3-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Budowa deklaracji Intrastat (XML) dla PUESC

**Type:** Skill  
**Region:** poland  
**Skill ID:** `84835e0b-7b86-4551-82ab-4a22e8042200`

Przekształć przemieszczenia towarów wewnątrz UE w deklarację Intrastat w formacie XML (przywóz i wywóz) dla KAS przez PUESC — nagłówek z okresem i kierunkiem, pozycje z kodem CN8, krajem partnerskim i pochodzenia, kodem rodzaju transakcji, masą netto i jednostkami uzupełniającymi, wartością fakturową i statystyczną (próg szczegółowy), Incoterms i środkiem transportu, korekty i deklaracja zerowa, z przykładem


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-intrastat-pl-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Budowa pliku XML VAT-UE (informacja podsumowująca)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `0e9c1b84-2f57-4a6d-b3e8-7c4a0d9f6512`

Przekształć transakcje wewnątrzwspólnotowe w informację podsumowującą VAT-UE w formacie XML dla KAS (e-Deklaracje) — część C (WDT), część D (WNT) i część E (usługi), jeden wiersz na kontrahenta z numerem VAT UE (walidacja VIES), kwoty netto w pełnych złotych, uzgodnienie z JPK_V7M, korekta VAT-UEK i przykład


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-vat-ue-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
