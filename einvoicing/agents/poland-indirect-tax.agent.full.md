# Agent: Poland Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Poland: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Poland  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 7  
**Agent ID:** `aac21c48-9c14-51af-93a4-afdbe0ad4a3c`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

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

**Full skill instructions — Budowa pliku XML JPK_KR_PD (księgi rachunkowe CIT):**

# Build Polish CIT Accounting-Books File (JPK_KR_PD XML)

## Skill: Convert the general ledger and tax-result reconciliation into a JPK_CIT accounting-books file

**Region:** Poland (Polska)
**Category:** Tax — CIT accounting books (JPK_CIT / księgi rachunkowe)
**Does:** Takes the general ledger (księgi rachunkowe), the chart of accounts, journal entries and the accounting-to-tax result reconciliation and assembles the **JPK_KR_PD** SAF-T file — the structured accounting-books schema for **CIT** that taxpayers transmit to KAS.
**Spec:** Ministerstwo Finansów / KAS — JPK_KR_PD (Księgi Rachunkowe — Podatek Dochodowy) XML schema (current version)

> JPK_KR_PD is the new CIT-oriented SAF-T for the accounting books, replacing the old JPK_KR for income-tax purposes. It carries the **chart of accounts, opening balances, turnover and journal entries**, plus markers that tie each entry to the tax result (knowledge-based add-backs / non-deductible items). It is filed **annually after year-end** (phased in: largest taxpayers / tax capital groups from FY2025, others later) and must reconcile with the CIT-8 return. Element names follow the schema's structures, not a verbatim XSD.

---

## When this applies

- CIT taxpayers and tax capital groups keeping books under the Accounting Act, within the phased obligation: largest entities and PGK from the **fiscal year beginning in 2025**, remaining CIT payers in subsequent years — confirm the taxpayer's wave.
- Filed **after the financial year**, by the CIT-8 submission deadline for the year (generally end of the third month after year-end), transmitted to KAS.

---

## Structure (BOOKS → XML)

```
Naglowek        schema/form version, period (financial year from/to), purpose, currency (PLN)
Podmiot         taxpayer NIP, REGON, name
ZOiS            chart of accounts: account number, name, account type, opening balance
Dziennik        journal: entry number, posting date, document date, description, amount
KontoZapis      ledger postings: account, debit/credit side, amount, counter-account
Dzienniki       turnover and balances per account for the period
Znaczniki       tax markers (KSeF reference where applicable, tax-result tags / non-deductible flags)
```

---

## Data rules

- **Books are reported as posted**, in PLN; every journal entry links to its ledger postings (double-entry must balance: ΣDr = ΣCr).
- **Chart-of-accounts numbering** must be consistent across ZOiS, journal and postings; opening balances tie to the prior year's closing.
- **Tax-result reconciliation:** entries/accounts feeding non-deductible costs, tax-exempt income and timing differences carry the schema's tags so the accounting result can be bridged to the tax base.
- **KSeF invoice references** are attached to postings of invoices issued/received through KSeF where required.
- **Reconcile with CIT-8:** the tagged tax adjustments must reproduce the CIT-8 taxable base for the year.

---

## Worked example (outline)

```
Naglowek: financial year 2025-01-01..2025-12-31, currency PLN
Podmiot: NIP 1234567883, REGON ...
ZOiS:    402 "Usługi obce" opening 0.00 ; 702 "Sprzedaż" opening 0.00
Dziennik: entry 000123, doc 2025-03-10 "FV KSeF 5500/2025"
KontoZapis: Dr 402  10,000.00  /  Cr 202  10,000.00  (KSeF ref attached)
Znaczniki: portion of 402 flagged non-deductible representation cost
```

Emitted as JPK_KR_PD XML and transmitted to KAS; tagged adjustments reconcile to the CIT-8 taxable base.

---

## Validation checklist

- [ ] Current JPK_KR_PD schema/version used; period = full financial year; purpose correct
- [ ] Taxpayer NIP/REGON correct; currency PLN
- [ ] Chart of accounts (ZOiS) consistent across journal and postings; opening balances tie to prior year close
- [ ] Every entry balances (ΣDr = ΣCr); journal links to ledger postings
- [ ] Tax-result tags / non-deductible flags applied; KSeF references attached where required
- [ ] Tagged adjustments **reconcile with CIT-8** taxable base
- [ ] Filed by the CIT-8 deadline for the taxpayer's wave

---

*Last updated: 2026-09-27 — confirm the current JPK_KR_PD schema version, the taxpayer's obligation wave/start year, required tax tags, and the deadline against current Ministerstwo Finansów / KAS (podatki.gov.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Budowa pliku XML JPK_ST_KR (ewidencja środków trwałych CIT)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `954d9491-6a0b-4e9a-95cb-1dd92c4077d9`

Przekształć ewidencję środków trwałych oraz wartości niematerialnych i prawnych w plik SAF-T JPK_ST_KR towarzyszący JPK_KR_PD w ramach obowiązku JPK_CIT przekazywanego do KAS — rekord na środek (numer inwentarzowy, klasyfikacja KŚT, wartość początkowa), metoda i stawka amortyzacji z rozróżnieniem amortyzacji bilansowej i podatkowej, zwiększenia/modernizacje/likwidacje oraz uzgodnienie z kontami JPK_KR_PD i wynikiem CIT-8

**Full skill instructions — Budowa pliku XML JPK_ST_KR (ewidencja środków trwałych CIT):**

# Build Polish CIT Fixed-Asset Register File (JPK_ST_KR XML)

## Skill: Convert the fixed-asset and intangibles register into a JPK_CIT asset file

**Region:** Poland (Polska)
**Category:** Tax — CIT fixed-asset register (JPK_CIT / środki trwałe)
**Does:** Takes the register of tangible fixed assets (środki trwałe) and intangible assets (wartości niematerialne i prawne) and assembles the **JPK_ST_KR** SAF-T file — the structured fixed-asset register that accompanies JPK_KR_PD as part of the **CIT** SAF-T obligation transmitted to KAS.
**Spec:** Ministerstwo Finansów / KAS — JPK_ST_KR (Środki Trwałe — Księgi Rachunkowe) XML schema (current version)

> JPK_ST_KR is the **fixed-asset register** companion to JPK_KR_PD. Per asset it reports the **acquisition/initial value, KŚT classification, depreciation method and rate, accumulated and period depreciation, additions, disposals and modernisations**, distinguishing **accounting vs tax (CIT)** depreciation. Filed **annually with the CIT accounting books** under the same phased rollout. Element names follow the schema's structures, not a verbatim XSD.

---

## When this applies

- CIT taxpayers within the JPK_CIT phased obligation file JPK_ST_KR together with JPK_KR_PD for the financial year — largest entities/PGK from FY2025, others later; confirm the taxpayer's wave.
- Submitted after year-end with the accounting-books file, transmitted to KAS.

---

## Structure (REGISTER → XML)

```
Naglowek      schema/form version, financial year period, purpose, currency (PLN)
Podmiot       taxpayer NIP, REGON, name
SrodekTrwaly  per asset: inventory number, name, KŚT code, acquisition date, document
              initial/acquisition value; place of use
Amortyzacja   method, rate (%), accounting vs tax depreciation; period & accumulated
Zmiany        additions (zwiększenia), modernisation/improvements, disposals (likwidacja/sprzedaż)
WNiP          intangibles block (analogous fields)
```

---

## Data rules

- **One record per asset** keyed by inventory number; the asset register total must tie to the corresponding balance-sheet accounts in JPK_KR_PD.
- **KŚT classification** (Klasyfikacja Środków Trwałych) drives the applicable tax depreciation rate; record method (liniowa, degresywna, jednorazowa) explicitly.
- **Accounting vs tax depreciation kept separate** — differences feed the JPK_KR_PD tax-result reconciliation; low-value assets / one-off write-offs flagged.
- **Additions and disposals dated within the period**; modernisation increases initial value from the in-service date.
- Amounts in PLN; rounding follows the schema; reconcile period depreciation to the depreciation expense posted in the books.

---

## Worked example (outline)

```
Naglowek: FY 2025-01-01..2025-12-31, currency PLN
SrodekTrwaly: inv 00045 "Wózek widłowy", KŚT 763, acquired 2025-04-01, value 120,000.00
Amortyzacja: method liniowa, rate 18% — tax dep. 2025 = 120,000 × 18% × 9/12 = 16,200.00
             accounting rate 20% → accounting dep. = 18,000.00 (difference to JPK_KR_PD)
Zmiany: none; in service from 2025-04
```

Emitted as JPK_ST_KR XML alongside JPK_KR_PD and transmitted to KAS; tax depreciation reconciles with the CIT-8 result.

---

## Validation checklist

- [ ] Current JPK_ST_KR schema/version used; period = financial year; currency PLN
- [ ] One record per asset (inventory number unique); intangibles in the WNiP block
- [ ] **KŚT code** and depreciation method/rate present per asset
- [ ] **Accounting vs tax depreciation** distinguished; one-off/low-value write-offs flagged
- [ ] Additions, modernisations and disposals dated within the period
- [ ] Register totals tie to JPK_KR_PD asset accounts; period depreciation matches the books
- [ ] Filed with the CIT accounting-books file for the taxpayer's wave

---

*Last updated: 2026-06-04 — confirm the current JPK_ST_KR schema version, KŚT-based depreciation rates, the obligation wave, and the deadline against current Ministerstwo Finansów / KAS (podatki.gov.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Budowa pliku XML JPK_V7M (JPK_VAT z deklaracją)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `a1d9f6c3-2b84-4e7a-9c15-7f0e3d8b2a46`

Przekształć miesięczne rejestry sprzedaży i zakupów VAT oraz pozycje deklaracji w prawidłowy plik XML JPK_V7M — mapowanie nagłówka, podmiotu, deklaracji (pola P_*) i ewidencji (wiersze K_*, kody GTU i oznaczenia procedur), reguły zaokrągleń do pełnych złotych, sumy kontrolne oraz kompletny przykład sprzedaży i zakupu gotowy do wysyłki na bramkę KAS

**Full skill instructions — Budowa pliku XML JPK_V7M (JPK_VAT z deklaracją):**

# Build Poland JPK_V7M XML (SAF-T VAT)

## Skill: Convert VAT records + return figures into a JPK_V7M XML

**Region:** Poland (Polska)
**Category:** JPK — Jednolity Plik Kontrolny (SAF-T)
**Does:** Takes a month's sales and purchase VAT records plus the computed VAT-return figures and emits a valid **JPK_V7M** XML — the combined VAT records + declaration file that VAT-registered taxpayers send monthly to the Ministerstwo Finansów (KAS) gateway.
**Schema:** JPK_VAT z deklaracją, `kodSystemowy="JPK_V7M (2)"`, `wersjaSchemy="1-0E"` (monthly). The quarterly variant is **JPK_V7K** (records every month, declaration only in the last month of the quarter).

> This is a conversion task: **input = your VAT registers and return totals, output = JPK_V7M XML.** The element names below are the mapping target. Field codes (`P_*`, `K_*`), GTU groups, and procedure markers are revised periodically — always validate the emitted XML against the **current official XSD** from the Ministerstwo Finansów before sending.

---

## When JPK_V7M is required

- Every taxpayer registered for VAT (czynny podatnik VAT) in Poland files **JPK_V7M monthly** (or JPK_V7K if on quarterly VAT). There is no longer a separate VAT-7 form — the declaration is embedded in this file.
- Deadline: by the **25th** of the month following the reporting period.
- `CelZlozenia = 1` for an original submission, `2` for a correction of the same period.

---

## Input data required

| Group | Fields |
|---|---|
| Header | tax-office code, year, month, purpose (original/correction), system name, generation timestamp |
| Entity (Podmiot1) | NIP, full name, email (+ optional phone) |
| Declaration (Deklaracja) | the `P_*` return positions — output base/VAT, input VAT, amount payable or excess |
| Sales records (SprzedazWiersz) | per document: counterparty NIP + name, document number, issue/sale dates, doc type, GTU + procedure markers, net/VAT amounts by rate (`K_*`) |
| Sales control (SprzedazCtrl) | number of sales rows, total output VAT |
| Purchase records (ZakupWiersz) | per document: supplier NIP + name, document number, purchase/receipt dates, input net + VAT (`K_*`), markers |
| Purchase control (ZakupCtrl) | number of purchase rows, total input VAT |

---

## Document structure

```
JPK
├─ Naglowek            KodFormularza(JPK_VAT), WariantFormularza=2, DataWytworzeniaJPK,
│                      NazwaSystemu, CelZlozenia, KodUrzedu, Rok, Miesiac
├─ Podmiot1 rola="Podatnik"
│   └─ OsobaNiefizyczna  NIP, PelnaNazwa   (or OsobaFizyczna for sole traders)
│   └─ (Email, Telefon)
├─ Deklaracja
│   ├─ Naglowek         KodFormularzaDekl(VAT-7), WariantFormularzaDekl=22
│   ├─ PozycjeSzczegolowe   P_10 … P_68 (only non-zero positions are emitted)
│   └─ Pouczenia = 1
└─ Ewidencja
    ├─ SprzedazWiersz[]    one per output document
    ├─ SprzedazCtrl        LiczbaWierszySprzedazy, PodatekNalezny
    ├─ ZakupWiersz[]       one per input document
    └─ ZakupCtrl           LiczbaWierszyZakupow, PodatekNaliczony
```

---

## Field rules and code tables

### Header (`Naglowek`)
- `KodFormularza kodSystemowy="JPK_V7M (2)" wersjaSchemy="1-0E"` with text value `JPK_VAT`.
- `WariantFormularza` = `2`.
- `CelZlozenia poz="P_7"` = `1` (original) or `2` (correction).
- `KodUrzedu` — 4-character code of the competent tax office (Urząd Skarbowy).
- `Rok` / `Miesiac` — reporting year and month (month `1`–`12`).
- `DataWytworzeniaJPK` — full ISO timestamp, e.g. `2026-06-05T10:00:00Z`.

### Entity (`Podmiot1`)
- `NIP` — 10-digit tax identifier (digits only).
- `PelnaNazwa` — registered legal name. Use `OsobaFizyczna` (with `ImiePierwsze`, `Nazwisko`, `DataUrodzenia`) for individuals.

### Declaration positions (`PozycjeSzczegolowe`) — most-used

| Position | Meaning |
|---|---|
| `P_19` / `P_20` | net base / VAT due on 23% (22%) domestic sales |
| `P_17` / `P_18` | net base / VAT due on 8% (7%) sales |
| `P_15` / `P_16` | net base / VAT due on 5% sales |
| `P_13` | net base of 0% sales |
| `P_37` | total taxable base (sum of bases) |
| `P_38` | **total output VAT (podatek należny)** |
| `P_40` / `P_41` | net / input VAT on fixed-asset purchases |
| `P_42` / `P_43` | net / input VAT on other purchases |
| `P_48` | **total input VAT (podatek naliczony)** |
| `P_51` | amount of VAT to pay (`kwota do zapłaty`) |
| `P_53` | excess of input over output VAT |
| `P_54` | amount to refund |
- Emit **only positions with a non-zero value**; omit empty ones. All money values are **integer złoty** in the declaration (rounded to whole PLN).

### Sales row (`SprzedazWiersz`)
- `LpSprzedazy` — sequential row number (starts at 1).
- `NrKontrahenta` — buyer NIP (or `BRAK` where none, e.g. retail).
- `NazwaKontrahenta`, `DowodSprzedazy` (document number), `DataWystawienia`, `DataSprzedazy`.
- `TypDokumentu` — `RO` (daily retail summary), `WEW` (internal), `FP` (invoice to a receipt); omit for ordinary invoices.
- **GTU markers** — `GTU_01`…`GTU_13`, value `1` when the line includes that goods/services group (e.g. `GTU_03` fuels-oils, `GTU_12` intangible services).
- **Procedure markers** — `TP` (related parties), `WSTO_EE`, `MPP` (split payment — for purchases), `MR_T`, etc., value `1` when applicable.
- Amount fields `K_10`…`K_36` carry net/VAT by rate and transaction kind; values are decimal PLN with 2 places (e.g. `K_19` net 23%, `K_20` VAT 23%).

### Purchase row (`ZakupWiersz`)
- `LpZakupu`, `NrDostawcy` (supplier NIP), `NazwaDostawcy`, `DowodZakupu`.
- `DataZakupu` (purchase date), optional `DataWplywu` (receipt date).
- `K_40`/`K_41` net/VAT on fixed assets; `K_42`/`K_43` net/VAT on other purchases.
- Markers: `MPP`, `IMP` (import), `MK` (cash method) where applicable.

### Control sums
- `SprzedazCtrl`: `LiczbaWierszySprzedazy` (count of sales rows) and `PodatekNalezny` (sum of output VAT in the records) — **must reconcile with the records**.
- `ZakupCtrl`: `LiczbaWierszyZakupow` and `PodatekNaliczony`.

---

## Calculation rules
- Records (`Ewidencja`) hold per-document amounts with **2 decimals**; declaration (`Deklaracja`) holds **whole-złoty** rounded figures.
- `P_38` (output VAT) generally equals `SprzedazCtrl/PodatekNalezny` rounded to whole PLN; `P_48` (input VAT) ties to `ZakupCtrl/PodatekNaliczony`.
- If `P_38 > P_48` ⇒ `P_51` = `P_38 − P_48` (to pay). If `P_48 ≥ P_38` ⇒ `P_53` = `P_48 − P_38` (excess), split into `P_54` (refund) and/or carry-forward.

---

## Worked example — one 23% sale, one 23% purchase (June 2026)

**Records**
- Sale: invoice `FV/2026/06/001` to NIP `5252445767`, net 10 000.00, VAT 2 300.00 (23%).
- Purchase: invoice `Z/77` from NIP `7010001246`, net 4 000.00, input VAT 920.00.
- Declaration: output VAT 2 300, input VAT 920 ⇒ to pay 1 380.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<JPK xmlns="http://crd.gov.pl/wzor/2021/12/27/11148/"
     xmlns:tns="http://crd.gov.pl/wzor/2021/12/27/11148/">
  <Naglowek>
    <KodFormularza kodSystemowy="JPK_V7M (2)" wersjaSchemy="1-0E">JPK_VAT</KodFormularza>
    <WariantFormularza>2</WariantFormularza>
    <DataWytworzeniaJPK>2026-07-05T09:00:00Z</DataWytworzeniaJPK>
    <NazwaSystemu>ERP 1.0</NazwaSystemu>
    <CelZlozenia poz="P_7">1</CelZlozenia>
    <KodUrzedu>1471</KodUrzedu>
    <Rok>2026</Rok>
    <Miesiac>6</Miesiac>
  </Naglowek>

  <Podmiot1 rola="Podatnik">
    <OsobaNiefizyczna>
      <NIP>1234567883</NIP>
      <PelnaNazwa>Przyklad Sp. z o.o.</PelnaNazwa>
    </OsobaNiefizyczna>
  </Podmiot1>

  <Deklaracja>
    <Naglowek>
      <KodFormularzaDekl kodSystemowy="VAT-7 (22)" kodPodatku="VAT"
        rodzajZobowiazania="Z" wersjaSchemy="1-0E">VAT-7</KodFormularzaDekl>
      <WariantFormularzaDekl>22</WariantFormularzaDekl>
    </Naglowek>
    <PozycjeSzczegolowe>
      <P_19>10000</P_19>
      <P_20>2300</P_20>
      <P_37>10000</P_37>
      <P_38>2300</P_38>
      <P_42>4000</P_42>
      <P_43>920</P_43>
      <P_48>920</P_48>
      <P_51>1380</P_51>
    </PozycjeSzczegolowe>
    <Pouczenia>1</Pouczenia>
  </Deklaracja>

  <Ewidencja>
    <SprzedazWiersz>
      <LpSprzedazy>1</LpSprzedazy>
      <NrKontrahenta>5252445767</NrKontrahenta>
      <NazwaKontrahenta>Klient S.A.</NazwaKontrahenta>
      <DowodSprzedazy>FV/2026/06/001</DowodSprzedazy>
      <DataWystawienia>2026-06-10</DataWystawienia>
      <DataSprzedazy>2026-06-10</DataSprzedazy>
      <K_19>10000.00</K_19>
      <K_20>2300.00</K_20>
    </SprzedazWiersz>
    <SprzedazCtrl>
      <LiczbaWierszySprzedazy>1</LiczbaWierszySprzedazy>
      <PodatekNalezny>2300.00</PodatekNalezny>
    </SprzedazCtrl>

    <ZakupWiersz>
      <LpZakupu>1</LpZakupu>
      <NrDostawcy>7010001246</NrDostawcy>
      <NazwaDostawcy>Dostawca Sp. z o.o.</NazwaDostawcy>
      <DowodZakupu>Z/77</DowodZakupu>
      <DataZakupu>2026-06-15</DataZakupu>
      <K_42>4000.00</K_42>
      <K_43>920.00</K_43>
    </ZakupWiersz>
    <ZakupCtrl>
      <LiczbaWierszyZakupow>1</LiczbaWierszyZakupow>
      <PodatekNaliczony>920.00</PodatekNaliczony>
    </ZakupCtrl>
  </Ewidencja>
</JPK>
```

---

## Validation checklist

- [ ] `KodFormularza` is `JPK_VAT` with `kodSystemowy="JPK_V7M (2)"` and the current `wersjaSchemy`.
- [ ] `KodUrzedu`, `Rok`, `Miesiac`, and `CelZlozenia` (1 original / 2 correction) are set.
- [ ] `NIP` is 10 digits, digits only; entity name matches the registration.
- [ ] Declaration `P_*` values are **whole złoty**; only non-zero positions are emitted.
- [ ] `P_38` ties to `SprzedazCtrl/PodatekNalezny`; `P_48` ties to `ZakupCtrl/PodatekNaliczony` (rounded).
- [ ] `P_51` (pay) or `P_53/P_54` (excess/refund) computed from `P_38 − P_48`.
- [ ] `LiczbaWierszySprzedazy` / `LiczbaWierszyZakupow` equal the actual row counts.
- [ ] Record amounts (`K_*`) have 2 decimals; GTU and procedure markers set to `1` only where they apply.
- [ ] XML validates against the official JPK_V7M XSD before sending to the KAS gateway.

---

*Last updated: 2026-09-27 — verify the field names, the JPK_V7M(2) schema version, GTU/procedure markers, and declaration field ranges against the current Ministerstwo Finansów / KAS JPK_V7M XSD before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Konwersja faktury do formatu XML KSeF FA(2)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `b30d20b9-3817-423e-9708-06ccbe3a774b`

Przekształć fakturę źródłową (PDF, CSV lub JSON) w gotowy do przesłania plik XML KSeF FA(2) — procedura krok po kroku, która wyodrębnia dane ze źródła (w tym tekst PDF/OCR), normalizuje je (NIP, daty, kwoty), mapuje pola źródłowe na elementy FA(2), przelicza sumy, generuje XML i waliduje go; z tabelami kodów oraz kompletnym przykładem od PDF na wejściu po XML na wyjściu

**Full skill instructions — Konwersja faktury do formatu XML KSeF FA(2):**

# Convert an Invoice into KSeF FA(2) XML

## Skill: Convert a source invoice (PDF, CSV, or JSON) into upload-ready KSeF FA(2) XML

**Region:** Poland (Polska)
**Category:** KSeF — Krajowy System e-Faktur
**Does:** Reads a source invoice — a PDF, a CSV/JSON export, or pasted text — extracts the invoice data, and emits a valid FA(2) XML document ready to send to KSeF.
**Schema version:** FA(2), `wersjaSchemy="1-0E"`

> This is a conversion task: **input = an existing invoice, output = FA(2) XML.** The schema tables further down are the mapping target. Always validate the emitted XML against the official FA(2) XSD before sending; field codes and the VAT-summary suffix mapping change between revisions — confirm against the current Ministerstwo Finansów publication.

---

## Conversion procedure

Follow these steps in order. Steps 1–2 get the data out of the source; steps 3–6 build and check the XML.

1. **Read the source.**
   - **PDF** → extract the text layer (e.g. `pdftotext -layout invoice.pdf -`). If the PDF is a scan with no text layer, OCR it first, then treat the result as text. Read tables column-by-column so line items stay aligned.
   - **CSV / JSON** → parse directly.
   - **Pasted text** → work from it as-is.
2. **Extract these fields** from the source (see the *Source → FA(2)* map below for where each one lands):
   seller NIP/name/address, buyer NIP/name/address, invoice number, issue date, sale date (if shown), currency, every line item (description, unit, quantity, net unit price, VAT rate), payment method, due date.
   If a required field is missing or ambiguous in the source, stop and ask rather than guessing.
3. **Normalize** the extracted values:
   - NIP → digits only (strip spaces, dashes, the `PL` prefix).
   - Dates → ISO `YYYY-MM-DD`.
   - Amounts → number with exactly 2 decimals (parse Polish formatting: `1 234,56` → `1234.56`).
   - Map each line's VAT rate to a `P_12` code (see table); map the payment method to a `FormaPlatnosci` code.
4. **Compute** the line nets, per-rate VAT totals, and the gross total (see *Calculation rules*). Do the maths yourself — never copy a total blindly from the PDF; recompute and flag any mismatch with the source.
5. **Emit the XML** in the structure shown under *Document structure*, using the worked example as the template. Set `DataWytworzeniaFa` to the current timestamp.
6. **Validate** against the FA(2) XSD and run the checklist at the bottom before handing back / sending.

---

## Source → FA(2) field map

| From the source invoice | → FA(2) element |
|---|---|
| Seller tax ID | `Podmiot1/DaneIdentyfikacyjne/NIP` |
| Seller name | `Podmiot1/DaneIdentyfikacyjne/Nazwa` |
| Seller street / postcode+city | `Podmiot1/Adres/AdresL1` / `AdresL2` |
| Buyer tax ID / name / address | `Podmiot2/…` (same shape) |
| Invoice number | `Fa/P_2` |
| Issue date | `Fa/P_1` |
| Sale/delivery date (if different) | `Fa/P_1M` |
| Currency | `Fa/KodWaluty` |
| Line description | `FaWiersz/P_7` |
| Line unit / quantity / net unit price | `FaWiersz/P_8A` / `P_8B` / `P_9A` |
| Line VAT rate | `FaWiersz/P_12` (code) |
| (computed) line net | `FaWiersz/P_11` |
| (computed) per-rate net / VAT | `Fa/P_13_x` / `P_14_x` |
| (computed) gross total | `Fa/P_15` |
| Payment method / due date | `Platnosc/FormaPlatnosci` / `TerminPlatnosci` |

---

## Worked example (end-to-end)

### Input — text extracted from a PDF invoice

```
FAKTURA VAT  nr FV/001/2024
Data wystawienia: 15.01.2024

Sprzedawca: Acme Sp. z o.o., NIP 123-456-78-83
            ul. Programistyczna 42, 00-001 Warszawa
Nabywca:    Client Sp. z o.o., NIP 987-654-32-10
            ul. Biznesowa 7, 30-001 Kraków

Lp  Nazwa                    J.m.  Ilość  Cena netto   VAT   Wartość netto
1   Usługi programistyczne   godz   40    250,00 zł    23%   10 000,00 zł

Razem netto: 10 000,00 zł   VAT 23%: 2 300,00 zł   Do zapłaty: 12 300,00 zł
Forma płatności: przelew      Termin: 29.01.2024
```

### After extraction + normalization (intermediate)

```json
{
  "seller": {"nip": "1234567883", "name": "Acme Sp. z o.o.",
             "addrL1": "ul. Programistyczna 42", "addrL2": "00-001 Warszawa"},
  "buyer":  {"nip": "9876543210", "name": "Client Sp. z o.o.",
             "addrL1": "ul. Biznesowa 7", "addrL2": "30-001 Kraków"},
  "number": "FV/001/2024", "issueDate": "2024-01-15", "currency": "PLN",
  "lines": [{"desc": "Usługi programistyczne", "unit": "godz",
             "qty": "40.00", "netUnit": "250.00", "vat": "23"}],
  "payment": {"method": "6", "due": "2024-01-29"}
}
```

### Output — FA(2) XML to upload

```xml
<?xml version='1.0' encoding='UTF-8'?>
<Faktura xmlns="http://crd.gov.pl/wzor/2023/06/29/12648/"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://crd.gov.pl/wzor/2023/06/29/12648/ fa_2-1-0e.xsd">
  <Naglowek>
    <KodFormularza kodSystemowy="FA (2)" wersjaSchemy="1-0E">FA</KodFormularza>
    <WariantFormularza>2</WariantFormularza>
    <DataWytworzeniaFa>2024-01-15T10:30:00</DataWytworzeniaFa>
    <SystemInfo>Example</SystemInfo>
  </Naglowek>
  <Podmiot1>
    <DaneIdentyfikacyjne><NIP>1234567883</NIP><Nazwa>Acme Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Programistyczna 42</AdresL1><AdresL2>00-001 Warszawa</AdresL2></Adres>
  </Podmiot1>
  <Podmiot2>
    <DaneIdentyfikacyjne><NIP>9876543210</NIP><Nazwa>Client Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Biznesowa 7</AdresL1><AdresL2>30-001 Kraków</AdresL2></Adres>
  </Podmiot2>
  <Fa>
    <KodWaluty>PLN</KodWaluty>
    <P_1>2024-01-15</P_1>
    <P_2>FV/001/2024</P_2>
    <RodzajFaktury>VAT</RodzajFaktury>
    <FaWiersz>
      <NrWierszaFa>1</NrWierszaFa>
      <UU_ID>1</UU_ID>
      <P_7>Usługi programistyczne</P_7>
      <P_8A>godz</P_8A>
      <P_8B>40.00</P_8B>
      <P_9A>250.00</P_9A>
      <P_11>10000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
    <P_13_1>10000.00</P_13_1>
    <P_14_1>2300.00</P_14_1>
    <P_15>12300.00</P_15>
    <Adnotacje>
      <P_16>2</P_16><P_17>2</P_17><P_18>2</P_18><P_18A>2</P_18A>
      <Zwolnienie><P_19N>1</P_19N></Zwolnienie>
      <NoweSrodkiTransportu><P_22N>1</P_22N></NoweSrodkiTransportu>
      <P_23>2</P_23>
      <PMarzy><P_PMarzyN>1</P_PMarzyN></PMarzy>
    </Adnotacje>
    <Platnosc>
      <FormaPlatnosci>6</FormaPlatnosci>
      <TerminPlatnosci>2024-01-29</TerminPlatnosci>
    </Platnosc>
  </Fa>
</Faktura>
```

Note how the normalization happened: `123-456-78-83` → `1234567883`; `15.01.2024` → `2024-01-15`; `10 000,00 zł` → `10000.00`; `przelew` → `6`; `23%` → `P_12=23`. The `Do zapłaty` line from the PDF (`12 300,00`) was **recomputed** as `P_15` and only then trusted.

---

## Document structure

```
Faktura
├── Naglowek          (header)
├── Podmiot1          (seller)
├── Podmiot2          (buyer)
└── Fa                (invoice body)
    ├── FaWiersz ...  (one per line item)
    ├── P_13_x / P_14_x   (VAT totals per rate)
    ├── P_15          (gross total payable)
    ├── Adnotacje     (mandatory markers — flat `P_16`…`P_23`: `1` applies / `2` does not; nested `…N` flags: `1` = does not apply; ordinary VAT invoice: flat `2`, `…N` `1`)
    └── Platnosc      (payment)
```

Header is fixed: `KodFormularza=FA` (`kodSystemowy="FA (2)"`, `wersjaSchemy="1-0E"`), `WariantFormularza=2`, `DataWytworzeniaFa` = generation timestamp, `SystemInfo` = issuing system name. Parties carry digits-only `NIP`, `Nazwa`, and `Adres` (`KodKraju`, `AdresL1`, `AdresL2`). The mandatory `Adnotacje` markers are `P_16`, `P_17`, `P_18`, `P_18A`, `P_19N` (nested in `Zwolnienie`), `P_22N` (nested in `NoweSrodkiTransportu`), `P_23`, `P_PMarzyN` (nested in `PMarzy`).

---

## Code tables

### VAT rate (`P_12`) and VAT-summary suffix (`P_13_x` net / `P_14_x` VAT)

| `P_12` | Meaning | Summary fields (net / VAT) |
|---|---|---|
| `23` | 23% standard rate | `P_13_1` / `P_14_1` |
| `8` | 8% first reduced rate | `P_13_2` / `P_14_2` |
| `5` | 5% second reduced rate | `P_13_3` / `P_14_3` |
| `4` | flat-rate taxi scheme (ryczałt dla taksówek) | `P_13_4` / `P_14_4` |
| `0` | 0% — domestic supply (not WDT, not export) | `P_13_6_1` (net only) |
| `0` | 0% — intra-Community supply of goods (WDT) | `P_13_6_2` (net only) |
| `0` | 0% — export of goods | `P_13_6_3` (net only) |
| `zw` | exempt | `P_13_7` (net only) |
| `np` | not taxable in Poland (supply outside the country) | `P_13_8` (net only); services under art. 100 ust. 1 pkt 4 → `P_13_9` |
| `oo` | domestic reverse charge — the buyer accounts for the VAT | `P_13_10` (net only) |

OSS sales (special procedure, dział XII rozdział 6a) go to `P_13_5` / `P_14_5`, and margin-scheme sales (art. 119–120) to `P_13_11`. The summary fields follow the nature of the supply, not the rate code alone: a `0` line lands in `P_13_6_1`, `P_13_6_2` or `P_13_6_3` depending on whether it is a domestic supply, a WDT or an export.

### Invoice type (`RodzajFaktury`): `VAT` standard · `KOR` correcting · `ZAL` advance · `ROZ` settlement
### Payment method (`FormaPlatnosci`): `1` cash · `3` card · `5` offset · `6` transfer

---

## Calculation rules

- **Line net (`P_11`)** = quantity × net unit price, rounded to 2 decimals.
- **Line VAT** = line net × rate, rounded to 2 decimals. For `zw`, `np`, `oo` → `0.00`.
- **Per-rate summary** — sum net and VAT for each rate into the matching `P_13_x` / `P_14_x`. Emit `P_14_x` only when that rate's VAT total > 0.
- **Gross total (`P_15`)** = net total + VAT total, rounded to 2 decimals.
- Recompute every total from the line items; if it disagrees with a total printed on the source, flag it.

---

## Validation checklist

- [ ] All required fields successfully extracted from the source (asked the user about anything missing/ambiguous)
- [ ] NIPs digits-only; dates ISO; amounts 2-decimal; VAT rate and payment method mapped to codes
- [ ] Each `FaWiersz` has sequential `NrWierszaFa`, unit, quantity, net unit price, computed `P_11`, valid `P_12`
- [ ] `P_13_x` / `P_14_x` reconcile with the per-rate sum of lines; `P_15` = net + VAT
- [ ] Recomputed totals match the source (or the discrepancy was raised)
- [ ] `Adnotacje` present with all required markers; root namespace + `xsi:schemaLocation` set
- [ ] Validated against the official FA(2) XSD before sending

---

*Last updated: 2026-09-27 — verify all field codes, schema version, and VAT-summary suffix mapping against the current Ministerstwo Finansów FA(2) XSD.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Generate KSeF FA(3) Invoice XML (KSeF 2.0)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `42f35042-840c-4ee9-90e7-53fd2f4a7702`

Convert a source invoice into upload-ready KSeF 2.0 FA(3) XML — the schema of the 2026 mandatory phase-in, with the Zalacznik attachment block, VAT-group roles, and recomputed per-rate totals

**Full skill instructions — Generate KSeF FA(3) Invoice XML (KSeF 2.0):**

# Convert an Invoice into KSeF FA(3) XML

## Skill: Convert a source invoice (PDF, CSV, or JSON) into upload-ready KSeF 2.0 FA(3) XML

**Region:** Poland (Polska)
**Category:** KSeF 2.0 — Krajowy System e-Faktur
**Does:** Reads a source invoice — a PDF, a CSV/JSON export, or pasted text — extracts the invoice data, and emits a valid **FA(3)** XML document ready to send to KSeF 2.0, the schema in force as the mandatory-KSeF phase-in runs through 2026.
**Schema version:** FA(3), `WariantFormularza=3`

> **Which schema?** During the 2026 phase-in both FA(2) and FA(3) circulate: FA(3) is the KSeF 2.0 schema that accompanies the mandatory rollout (large taxpayers first, then all VAT taxpayers, with the smallest issuers joining last). If the counterparty/system still expects FA(2), use the companion skill `generate-ksef-fa2-xml.md`. Always validate the emitted XML against the **current** FA(3) XSD published by Ministerstwo Finansów on ePUAP CRD (`crd.gov.pl`) — the namespace URI, `kodSystemowy`, and `wersjaSchemy` are frozen per publication and must be copied from it, and the phase-in dates should be confirmed before advising on obligation.

---

## What changed from FA(2) — read first

FA(3) keeps the FA(2) core (`Naglowek` → `Podmiot1/2` → `Fa` with `FaWiersz` lines, `P_13_x`/`P_14_x` per-rate totals, `Adnotacje`, `Platnosc`), so the FA(2) mapping discipline carries over. The headline FA(3) differences to apply:

| Area | FA(3) change |
|---|---|
| Header | `WariantFormularza` = `3`; `kodSystemowy="FA (3)"`; new schema namespace/`wersjaSchemy` from the current XSD |
| Attachment | New structured **`Zalacznik`** node — an optional attachment block for extended line/settlement data agreed with the buyer (replaces ad-hoc PDFs); requires prior notification to the tax office to use |
| VAT groups & JST | Extended party roles for VAT-group members and local-government units (`Podmiot2` subunit identification, share of a JST) |
| Payments | `TerminPlatnosci` may repeat and partial-payment description fields are extended |
| Sizes & counts | Larger limits (e.g. more `FaWiersz` rows) and clarified optionality on several `Fa` fields |

If the source invoice needs none of the new blocks, a valid FA(3) file differs from FA(2) mainly in the header and namespace.

---

## Conversion procedure

1. **Read the source.**
   - **PDF** → extract the text layer (e.g. `pdftotext -layout invoice.pdf -`); OCR scans first. Read tables column-by-column so line items stay aligned.
   - **CSV / JSON** → parse directly.
   - **Pasted text** → work from it as-is.
2. **Extract these fields:** seller NIP/name/address, buyer NIP/name/address, invoice number, issue date, sale date (if shown), currency, every line (description, unit, quantity, net unit price, VAT rate), payment method, due date, and — new for FA(3) — whether the parties agreed a structured attachment (`Zalacznik`) and whether either party acts as a VAT-group member. If a required field is missing or ambiguous, **stop and ask** rather than guessing.
3. **Normalize:**
   - NIP → digits only (strip spaces, dashes, `PL` prefix).
   - Dates → ISO `YYYY-MM-DD`.
   - Amounts → 2-decimal numbers (`1 234,56` → `1234.56`).
   - Map each line's VAT rate to a `P_12` code; map the payment method to a `FormaPlatnosci` code.
4. **Compute** line nets, per-rate VAT totals, and the gross total (see *Calculation rules*); recompute — never copy a printed total.
5. **Emit the XML** per *Document structure*, using the worked example as the template. Header: `WariantFormularza=3`, `kodSystemowy="FA (3)"`, `DataWytworzeniaFa` = generation timestamp.
6. **Validate** against the current FA(3) XSD and run the checklist.

---

## Source → FA(3) field map

| From the source invoice | → FA(3) element |
|---|---|
| Seller tax ID | `Podmiot1/DaneIdentyfikacyjne/NIP` |
| Seller name | `Podmiot1/DaneIdentyfikacyjne/Nazwa` |
| Seller street / postcode+city | `Podmiot1/Adres/AdresL1` / `AdresL2` |
| Buyer tax ID / name / address | `Podmiot2/…` (same shape) |
| Invoice number | `Fa/P_2` |
| Issue date | `Fa/P_1` |
| Sale/delivery date (if different) | `Fa/P_1M` |
| Currency | `Fa/KodWaluty` |
| Line description | `FaWiersz/P_7` |
| Line unit / quantity / net unit price | `FaWiersz/P_8A` / `P_8B` / `P_9A` |
| Line VAT rate | `FaWiersz/P_12` (code) |
| (computed) line net | `FaWiersz/P_11` |
| (computed) per-rate net / VAT | `Fa/P_13_x` / `P_14_x` |
| (computed) gross total | `Fa/P_15` |
| Payment method / due date | `Platnosc/FormaPlatnosci` / `TerminPlatnosci` |
| Agreed structured attachment | `Zalacznik/…` (only if agreed and notified) |

---

## Worked example (end-to-end)

### Input — text extracted from a PDF invoice

```
FAKTURA VAT  nr FV/104/2026
Data wystawienia: 10.02.2026

Sprzedawca: Acme Sp. z o.o., NIP 123-456-78-83
            ul. Programistyczna 42, 00-001 Warszawa
Nabywca:    Client Sp. z o.o., NIP 987-654-32-10
            ul. Biznesowa 7, 30-001 Kraków

Lp  Nazwa                    J.m.  Ilość  Cena netto   VAT   Wartość netto
1   Usługi programistyczne   godz   40    250,00 zł    23%   10 000,00 zł
2   Licencja roczna          szt     1    2 000,00 zł  23%    2 000,00 zł

Razem netto: 12 000,00 zł   VAT 23%: 2 760,00 zł   Do zapłaty: 14 760,00 zł
Forma płatności: przelew      Termin: 24.02.2026
```

### After extraction + normalization (intermediate)

```json
{
  "seller": {"nip": "1234567883", "name": "Acme Sp. z o.o.",
             "addrL1": "ul. Programistyczna 42", "addrL2": "00-001 Warszawa"},
  "buyer":  {"nip": "9876543210", "name": "Client Sp. z o.o.",
             "addrL1": "ul. Biznesowa 7", "addrL2": "30-001 Kraków"},
  "number": "FV/104/2026", "issueDate": "2026-02-10", "currency": "PLN",
  "lines": [
    {"desc": "Usługi programistyczne", "unit": "godz", "qty": "40.00", "netUnit": "250.00", "vat": "23"},
    {"desc": "Licencja roczna", "unit": "szt", "qty": "1.00", "netUnit": "2000.00", "vat": "23"}
  ],
  "payment": {"method": "6", "due": "2026-02-24"}
}
```

### Output — FA(3) XML to upload

```xml
<?xml version='1.0' encoding='UTF-8'?>
<Faktura xmlns="http://crd.gov.pl/wzor/2025/06/25/13775/"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Naglowek>
    <KodFormularza kodSystemowy="FA (3)" wersjaSchemy="1-0E">FA</KodFormularza>
    <WariantFormularza>3</WariantFormularza>
    <DataWytworzeniaFa>2026-02-10T09:30:00</DataWytworzeniaFa>
    <SystemInfo>Example</SystemInfo>
  </Naglowek>
  <Podmiot1>
    <DaneIdentyfikacyjne><NIP>1234567883</NIP><Nazwa>Acme Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Programistyczna 42</AdresL1><AdresL2>00-001 Warszawa</AdresL2></Adres>
  </Podmiot1>
  <Podmiot2>
    <DaneIdentyfikacyjne><NIP>9876543210</NIP><Nazwa>Client Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Biznesowa 7</AdresL1><AdresL2>30-001 Kraków</AdresL2></Adres>
  </Podmiot2>
  <Fa>
    <KodWaluty>PLN</KodWaluty>
    <P_1>2026-02-10</P_1>
    <P_2>FV/104/2026</P_2>
    <RodzajFaktury>VAT</RodzajFaktury>
    <FaWiersz>
      <NrWierszaFa>1</NrWierszaFa>
      <P_7>Usługi programistyczne</P_7>
      <P_8A>godz</P_8A>
      <P_8B>40.00</P_8B>
      <P_9A>250.00</P_9A>
      <P_11>10000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
    <FaWiersz>
      <NrWierszaFa>2</NrWierszaFa>
      <P_7>Licencja roczna</P_7>
      <P_8A>szt</P_8A>
      <P_8B>1.00</P_8B>
      <P_9A>2000.00</P_9A>
      <P_11>2000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
    <P_13_1>12000.00</P_13_1>
    <P_14_1>2760.00</P_14_1>
    <P_15>14760.00</P_15>
    <Adnotacje>
      <P_16>2</P_16><P_17>2</P_17><P_18>2</P_18><P_18A>2</P_18A>
      <Zwolnienie><P_19N>1</P_19N></Zwolnienie>
      <NoweSrodkiTransportu><P_22N>1</P_22N></NoweSrodkiTransportu>
      <P_23>2</P_23>
      <PMarzy><P_PMarzyN>1</P_PMarzyN></PMarzy>
    </Adnotacje>
    <Platnosc>
      <FormaPlatnosci>6</FormaPlatnosci>
      <TerminPlatnosci>2026-02-24</TerminPlatnosci>
    </Platnosc>
  </Fa>
</Faktura>
```

Normalisations shown: `123-456-78-83` → `1234567883`; `10.02.2026` → `2026-02-10`; `2 000,00 zł` → `2000.00`; `przelew` → `FormaPlatnosci 6`; the printed `Do zapłaty 14 760,00` was **recomputed** as `P_15` before being trusted. The namespace URI above is illustrative of the CRD pattern — copy the exact URI and `wersjaSchemy` from the current published FA(3) XSD.

---

## Document structure

```
Faktura                       (FA(3) namespace from the current CRD publication)
├── Naglowek                  (KodFormularza FA / kodSystemowy "FA (3)" / WariantFormularza 3)
├── Podmiot1                  (seller)
├── Podmiot2                  (buyer; VAT-group / JST subunit fields when applicable)
├── Fa
│   ├── FaWiersz ...          (one per line item)
│   ├── P_13_x / P_14_x       (per-rate net / VAT totals)
│   ├── P_15                  (gross total payable)
│   ├── Adnotacje             (mandatory markers — 1 applies / 2 does not)
│   └── Platnosc              (payment)
└── Zalacznik                 (optional structured attachment — only if agreed + notified)
```

---

## Code tables

### VAT rate (`P_12`) and VAT-summary suffix (`P_13_x` net / `P_14_x` VAT)

| `P_12` | Meaning | Summary fields (net / VAT) |
|---|---|---|
| `23` | 23% standard rate | `P_13_1` / `P_14_1` |
| `8` | 8% first reduced rate | `P_13_2` / `P_14_2` |
| `5` | 5% second reduced rate | `P_13_3` / `P_14_3` |
| `4` | flat-rate taxi scheme (ryczałt dla taksówek) | `P_13_4` / `P_14_4` |
| `0` | 0% — domestic supply (not WDT, not export) | `P_13_6_1` (net only) |
| `0` | 0% — intra-Community supply of goods (WDT) | `P_13_6_2` (net only) |
| `0` | 0% — export of goods | `P_13_6_3` (net only) |
| `zw` | exempt | `P_13_7` (net only) |
| `np` | not taxable in Poland (supply outside the country) | `P_13_8` (net only); services under art. 100 ust. 1 pkt 4 → `P_13_9` |
| `oo` | domestic reverse charge — the buyer accounts for the VAT | `P_13_10` (net only) |

OSS sales (special procedure, dział XII rozdział 6a) go to `P_13_5` / `P_14_5`, and margin-scheme sales (art. 119–120) to `P_13_11`. The summary fields follow the nature of the supply, not the rate code alone: a `0` line lands in `P_13_6_1`, `P_13_6_2` or `P_13_6_3` depending on whether it is a domestic supply, a WDT or an export.

FA(3) keeps these summary fields but splits the ambiguous rate codes in `P_12` itself — `0 KR` (domestic), `0 WDT` and `0 EX` instead of a bare `0`, and `np I` / `np II` for the `P_13_8` and `P_13_9` cases. Confirm the exact enumeration against the current FA(3) XSD before emitting them.

### Invoice type (`RodzajFaktury`): `VAT` standard · `KOR` correcting · `ZAL` advance · `ROZ` settlement
### Payment method (`FormaPlatnosci`): `1` cash · `3` card · `5` offset · `6` transfer

---

## Calculation rules

- **Line net (`P_11`)** = quantity × net unit price, rounded to 2 decimals.
- **Line VAT** = line net × rate, rounded to 2 decimals; `zw`/`np`/`oo` → `0.00`.
- **Per-rate summary** — sum net and VAT per rate into `P_13_x` / `P_14_x`; emit `P_14_x` only when that rate's VAT > 0.
- **Gross total (`P_15`)** = net total + VAT total, rounded to 2 decimals.
- Recompute every total from lines; flag any mismatch with the source.

---

## Validation checklist

- [ ] Confirmed FA(3) (not FA(2)) is the schema the recipient/KSeF environment expects for this filing date
- [ ] All required fields extracted; asked about anything missing/ambiguous
- [ ] NIPs digits-only; dates ISO; amounts 2-decimal; VAT rates and payment method mapped to codes
- [ ] Header carries `WariantFormularza=3`, `kodSystemowy="FA (3)"`, and the namespace/`wersjaSchemy` copied from the current XSD
- [ ] Each `FaWiersz` sequentially numbered with unit, quantity, unit price, computed `P_11`, valid `P_12`
- [ ] `P_13_x`/`P_14_x` reconcile with per-line sums; `P_15` = net + VAT; discrepancies with the source flagged
- [ ] `Zalacznik` emitted only if the parties agreed it and the tax-office notification was made
- [ ] Validated against the official FA(3) XSD before sending

---

*Last updated: 2026-09-27 — verify the FA(3) namespace URI, `wersjaSchemy`, field codes, and the KSeF 2.0 mandatory phase-in dates against the current Ministerstwo Finansów publication.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Budowa deklaracji Intrastat (XML) dla PUESC

**Type:** Skill  
**Region:** poland  
**Skill ID:** `84835e0b-7b86-4551-82ab-4a22e8042200`

Przekształć przemieszczenia towarów wewnątrz UE w deklarację Intrastat w formacie XML (przywóz i wywóz) dla KAS przez PUESC — nagłówek z okresem i kierunkiem, pozycje z kodem CN8, krajem partnerskim i pochodzenia, kodem rodzaju transakcji, masą netto i jednostkami uzupełniającymi, wartością fakturową i statystyczną (próg szczegółowy), Incoterms i środkiem transportu, korekty i deklaracja zerowa, z przykładem

**Full skill instructions — Budowa deklaracji Intrastat (XML) dla PUESC:**

# Build Polish Intrastat Declaration (XML)

## Skill: Convert intra-EU goods movements into a Polish Intrastat declaration

**Region:** Poland (Polska)
**Category:** Government / statistics — Intrastat
**Does:** Takes records of intra-EU goods movements and assembles the **Intrastat** declaration XML (arrivals — przywóz, and dispatches — wywóz) for electronic submission to the customs authority (KAS) through **PUESC**.
**Spec:** KAS / PUESC Intrastat XML (current declaration structure)

> Intrastat is the EU **statistical** declaration of physical goods movements between member states — separate from VAT, though it must be broadly consistent with intra-Community VAT figures. Filed **monthly** by businesses exceeding the **statistical thresholds** (separate basic/detailed thresholds for arrivals and dispatches, set annually). Arrivals and dispatches are **separate declarations**. Element names below follow the declaration structure, not a verbatim XSD.

---

## When this applies

- A taxpayer whose intra-EU **arrivals** or **dispatches** exceed the relevant annual threshold files monthly, by roughly the **10th working day** of the following month (confirm the current deadline).
- The **basic vs detailed threshold** determines how many fields are mandatory (detailed adds e.g. statistical value, mode of transport, delivery terms).

---

## Structure (Intrastat → XML)

```
Header        period (month/year), declaration type (arrival/dispatch), version (original/correction),
              declarant + representative identification (NIP), declaration flow direction
Line items (one per commodity/partner combination):
   CN code (8-digit Combined Nomenclature)
   partner member state (country of consignment for arrivals / destination for dispatches)
   country of origin (arrivals; also dispatches per current rules)
   nature of transaction code
   net mass (kg) and/or supplementary units
   invoice value (PLN)
   statistical value (PLN) — detailed threshold
   delivery terms (Incoterms), mode of transport — detailed threshold
Footer        totals, item count
```

---

## Data rules

- **CN8 commodity code** is mandatory and drives the supplementary unit (some goods report quantity in units other than kg); net mass in **kilograms**.
- **Nature-of-transaction code** classifies the movement (sale, return, processing, etc.) per the EU code list.
- **Invoice value** in PLN; **statistical value** (value at the Polish border, adjusting for freight/insurance per Incoterms) is required under the **detailed** threshold.
- **Partner country** is the consignment country (arrivals) / destination country (dispatches); **country of origin** is reported per current rules (now required for dispatches too).
- **Corrections** reference the original period and replace/adjust lines; nil declarations are filed when liable but no movements occurred.
- Values/quantities follow the declaration's rounding (whole kg, whole PLN typically).

---

## Worked example (dispatch, one line — outline)

```
Header: period 2025-05, type=dispatch (wywóz), original, NIP=1234567890
Line:
   CN8 = 84713000  (portable computers)
   partner MS = DE (destination)
   country of origin = PL
   nature of transaction = 11 (outright sale)
   net mass = 250 kg
   invoice value = 180000 PLN
   statistical value = 181500 PLN  (border value)
   Incoterms = FCA ; mode of transport = 3 (road)
Footer: 1 item; totals
```

Emitted as the Intrastat XML (dispatch) and submitted via PUESC; a separate XML covers arrivals.

---

## Validation checklist

- [ ] Liability confirmed (intra-EU arrivals/dispatches over the current **threshold**); basic vs detailed determined
- [ ] **Separate declarations** for arrivals and dispatches; period and type correct
- [ ] Each line has a valid **CN8 code**, partner member state, nature-of-transaction code, and net mass (kg) / supplementary units
- [ ] Invoice value (PLN); **statistical value** and Incoterms/transport mode included under the detailed threshold
- [ ] Country of origin reported per current rules (incl. dispatches)
- [ ] Corrections reference the original period; nil declaration filed if liable with no movements
- [ ] Submitted via **PUESC** by the deadline (~10th working day of the following month)

---

*Last updated: 2026-05-31 — Intrastat thresholds, the CN nomenclature, and required fields change yearly; confirm the current thresholds, CN8 codes, field requirements, and the deadline against current KAS / PUESC (puesc.gov.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Budowa pliku XML VAT-UE (informacja podsumowująca)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `0e9c1b84-2f57-4a6d-b3e8-7c4a0d9f6512`

Przekształć transakcje wewnątrzwspólnotowe w informację podsumowującą VAT-UE w formacie XML dla KAS (e-Deklaracje) — część C (WDT), część D (WNT) i część E (usługi), jeden wiersz na kontrahenta z numerem VAT UE (walidacja VIES), kwoty netto w pełnych złotych, uzgodnienie z JPK_V7M, korekta VAT-UEK i przykład

**Full skill instructions — Budowa pliku XML VAT-UE (informacja podsumowująca):**

# Build Polish EC Sales List (VAT-UE XML)

## Skill: Convert intra-Community transactions into a VAT-UE recapitulative statement

**Region:** Poland (Polska)
**Category:** Tax — VAT (informacja podsumowująca)
**Does:** Takes intra-Community supply/acquisition/service records and assembles the **VAT-UE** recapitulative statement (informacja podsumowująca) XML — Poland's EC Sales List — for electronic filing to KAS via e-Deklaracje, with **VAT-UEK** for corrections.
**Spec:** Ministerstwo Finansów / KAS — VAT-UE / VAT-UEK XML schema (current version)

> The VAT-UE reports, per EU counterparty, the value of **intra-Community supplies of goods (WDT)**, **intra-Community acquisitions (WNT)**, and **intra-Community services**. It is filed **monthly** and electronically, and must reconcile with the JPK_V7M and with the counterparties' own filings (cross-checked via VIES). Element names below follow the form's parts (C/D/E), not a verbatim XSD.

---

## When this applies

- Any VAT payer registered for **VAT-UE** that made intra-Community supplies, acquisitions, or B2B services in the period files a VAT-UE for that month, by the statutory deadline (electronically, generally by the **25th** of the following month).
- Corrections use **VAT-UEK**.

---

## Structure (VAT-UE → XML)

```
Naglowek        schema/form version, tax authority code, period (month/year), purpose (złożenie/korekta)
Podmiot         taxpayer NIP (with PL prefix), name
Part C          Intra-Community SUPPLIES of goods (WDT): per counterparty
                  counterparty country code + VAT ID, total value (PLN)
Part D          Intra-Community ACQUISITIONS of goods (WNT): per counterparty
                  counterparty country code + VAT ID, total value (PLN)
Part E          Intra-Community SERVICES: per counterparty
                  counterparty country code + VAT ID, total value (PLN)
```

---

## Data rules

- **Each counterparty appears once per part** with the **aggregated** value for the period (not per invoice); a counterparty supplied **and** acquired from appears in both C and D.
- **Counterparty VAT IDs must be valid EU format** (country prefix + number) and active in **VIES** — invalid IDs are the main rejection/inquiry trigger; the supplier's own ID carries the **PL** prefix.
- **Values are net amounts in PLN**, whole złoty per the form's rounding; convert foreign-currency invoices using the applicable NBP rate consistent with the VAT records.
- **Reconcile with JPK_V7M:** the WDT/WNT/services totals should tie to the corresponding JPK_V7M positions for the period.
- Triangular/simplified transactions are flagged per the form's rules where applicable.

---

## Worked example (outline)

```
Naglowek: period 2025-05, purpose = złożenie (original)
Podmiot: NIP = PL1234567890
Part C (WDT):
   DE  DE811234567   120,000 PLN
   CZ  CZ12345678      45,000 PLN
Part D (WNT):
   DE  DE998877665     30,000 PLN
Part E (services):
   FR  FR12345678901   18,000 PLN
```

Emitted as the VAT-UE XML and submitted through e-Deklaracje to KAS; totals reconcile with the period's JPK_V7M.

---

## Validation checklist

- [ ] Current VAT-UE/VAT-UEK schema and form version used; purpose (złożenie/korekta) correct
- [ ] Taxpayer NIP with **PL** prefix; period correct
- [ ] Transactions placed in the right part (C=WDT, D=WNT, E=services); one line per counterparty (aggregated)
- [ ] Counterparty VAT IDs valid EU format and **active in VIES** (country prefix correct)
- [ ] Net values in **whole złoty**; FX converted consistently with the VAT records
- [ ] Totals **reconcile with JPK_V7M** for the period
- [ ] Filed electronically (e-Deklaracje) by the deadline (generally 25th of the following month)

---

*Last updated: 2026-05-31 — confirm the current VAT-UE/VAT-UEK schema, VIES validity requirements, rounding, and the deadline against current Ministerstwo Finansów / KAS (podatki.gov.pl) guidance before use.*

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
