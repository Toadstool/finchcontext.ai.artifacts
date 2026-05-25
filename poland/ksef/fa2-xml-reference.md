# Dokumentacja XML KSeF FA(2)
## Umiejętność: Budowanie faktury ustrukturyzowanej KSeF FA(2)

---

## Przegląd umiejętności

**Nazwa:** Dokumentacja XML KSeF FA(2)
**Region:** Polska
**Kategoria:** KSeF (Krajowy System e-Faktur)
**Dotyczy:** osób ręcznie budujących lub walidujących XML faktury ustrukturyzowanej FA(2) wymaganej przez KSeF

To dokumentacja na poziomie pól dla schematu faktury FA(2) (wersja `1-0E`). Korzystaj z niej razem z [Przewodnikiem integracji z KSeF](ksef-integration-guide.md), który omawia autoryzację, testy w środowisku testowym oraz szerszy proces.

> Przed wysyłką zawsze waliduj końcowy XML względem oficjalnego XSD FA(2). Kody pól oraz obowiązkowa data/wersja zmieniają się między rewizjami schematu — zweryfikuj je z aktualną publikacją Ministerstwa Finansów.

---

## Przestrzenie nazw

| Prefiks | URI |
|---|---|
| domyślny | `http://crd.gov.pl/wzor/2023/06/29/12648/` |
| `xsi` | `http://www.w3.org/2001/XMLSchema-instance` |

Element główny `<Faktura>` zawiera atrybut `xsi:schemaLocation` wskazujący opublikowany XSD (`fa_2-1-0e.xsd`).

---

## Struktura dokumentu

```
Faktura
├── Naglowek          (nagłówek)
├── Podmiot1          (sprzedawca)
├── Podmiot2          (nabywca)
└── Fa                (treść faktury)
    ├── FaWiersz ...  (jeden na pozycję)
    ├── P_13_x / P_14_x   (sumy VAT wg stawki)
    ├── P_15          (kwota należności ogółem, brutto)
    ├── Adnotacje     (obowiązkowe znaczniki)
    └── Platnosc      (płatność)
```

### Naglowek (nagłówek)

| Element | Wartość | Uwagi |
|---|---|---|
| `KodFormularza` | `FA` | atrybuty: `kodSystemowy="FA (2)"`, `wersjaSchemy="1-0E"` |
| `WariantFormularza` | `2` | |
| `DataWytworzeniaFa` | data-czas ISO | moment wygenerowania XML, np. `2024-01-15T10:30:00` |
| `SystemInfo` | tekst dowolny | nazwa systemu wystawiającego |

### Podmiot1 / Podmiot2 (sprzedawca / nabywca)

| Element | Uwagi |
|---|---|
| `DaneIdentyfikacyjne > NIP` | wyłącznie cyfry — usuń spacje i myślniki |
| `DaneIdentyfikacyjne > Nazwa` | nazwa prawna |
| `Adres > KodKraju` | kod kraju ISO, np. `PL` |
| `Adres > AdresL1` | ulica + numer budynku/lokalu |
| `Adres > AdresL2` | kod pocztowy + miejscowość |
| `Rola` | `Sprzedawca` w Podmiot1, `Nabywca` w Podmiot2 |

### Fa (treść faktury) — pola najwyższego poziomu

| Element | Znaczenie |
|---|---|
| `KodWaluty` | kod waluty, np. `PLN` |
| `P_1` | data wystawienia |
| `P_1M` | data sprzedaży — uwzględnij tylko wtedy, gdy różni się od daty wystawienia |
| `P_2` | numer faktury (musi być unikalny; nigdy nie używaj ponownie) |
| `RodzajFaktury` | rodzaj faktury — patrz tabela poniżej |
| `P_15` | kwota należności ogółem (brutto) |
| `Uwagi` | notatki w formie tekstu dowolnego (opcjonalnie) |

### FaWiersz (pozycja faktury)

| Element | Znaczenie |
|---|---|
| `NrWierszaFa` | numer wiersza (od 1, kolejno) |
| `UU_ID` | unikalny identyfikator wiersza |
| `P_6A` | klasyfikacja PKWiU (opcjonalnie) |
| `P_7` | nazwa / opis pozycji |
| `P_7_Gtu` | kod GTU `GTU_01`..`GTU_13` (opcjonalnie) |
| `P_8A` | jednostka miary (`szt`, `godz`, `kg`, `usługa`, …) |
| `P_8B` | ilość |
| `P_9A` | cena jednostkowa netto |
| `P_11` | wartość netto wiersza = ilość × cena jednostkowa netto |
| `P_12` | kod stawki VAT — patrz tabela poniżej |

### Adnotacje (obowiązkowe znaczniki)

Element `Adnotacje` musi być obecny. Każdy znacznik przyjmuje wartość `1` (dotyczy) lub `2` (nie dotyczy). Dla zwykłej faktury VAT bez specjalnych procedur ustaw wszystkie na `2`:
`P_16`, `P_17`, `P_18`, `P_18A`, `P_19`, `P_22`, `P_23`, `P_PMarzy`.

### Platnosc (płatność)

| Element | Znaczenie |
|---|---|
| `FormaPlatnosci` | kod formy płatności — patrz tabela poniżej |
| `TerminPlatnosci` | termin płatności |

---

## Tabele kodów

### Rodzaj faktury (`RodzajFaktury`)

| Kod | Znaczenie |
|---|---|
| `VAT` | standardowa faktura VAT |
| `KOR` | faktura korygująca (korekta) |
| `ZAL` | faktura zaliczkowa |
| `ROZ` | faktura rozliczeniowa |

### Forma płatności (`FormaPlatnosci`)

| Kod | Forma |
|---|---|
| `1` | gotówka |
| `3` | karta |
| `5` | kompensata |
| `6` | przelew |

### Stawka VAT (`P_12`) oraz sufiks podsumowania VAT (`P_13_x` / `P_14_x`)

`P_13_x` przechowuje sumę netto, a `P_14_x` sumę VAT dla danej stawki. Sufiks `x` grupuje kwoty wg stawki. Przed poleganiem na nim potwierdź mapowanie sufiks–stawka z aktualnym XSD.

| Wartość `P_12` | Znaczenie | Sufiks podsumowania |
|---|---|---|
| `23` | 23% standardowa | `_1` |
| `8` | 8% obniżona | `_2` |
| `5` | 5% obniżona | `_3` |
| `0` | 0% | `_4` |
| `oo` | odwrotne obciążenie | `_5` |
| `zw` | zwolniony | `_6` |
| `np` | nie podlega VAT | `_7` |

---

## Zasady obliczania kwot

- **Wartość netto wiersza (`P_11`)** = ilość × cena jednostkowa netto, zaokrąglona do 2 miejsc po przecinku.
- **VAT wiersza** = wartość netto wiersza × stawka, zaokrąglony do 2 miejsc po przecinku. Dla `zw`, `np` i `oo` kwota VAT wynosi `0.00`.
- **Podsumowanie VAT** — zsumuj netto i VAT dla każdej stawki do odpowiednich `P_13_x` / `P_14_x`. Emituj `P_14_x` tylko wtedy, gdy suma VAT dla danej stawki jest większa od zera.
- **Należność ogółem (`P_15`)** = suma netto + suma VAT, zaokrąglona do 2 miejsc po przecinku.
- Wszystkie wartości pieniężne formatuj z dokładnie dwoma miejscami po przecinku.

---

## Minimalny przykład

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
    <DaneIdentyfikacyjne>
      <NIP>1234567890</NIP>
      <Nazwa>Acme Sp. z o.o.</Nazwa>
    </DaneIdentyfikacyjne>
    <Adres>
      <KodKraju>PL</KodKraju>
      <AdresL1>ul. Programistyczna 42</AdresL1>
      <AdresL2>00-001 Warszawa</AdresL2>
    </Adres>
    <Rola>Sprzedawca</Rola>
  </Podmiot1>
  <Podmiot2>
    <DaneIdentyfikacyjne>
      <NIP>0987654321</NIP>
      <Nazwa>Client Sp. z o.o.</Nazwa>
    </DaneIdentyfikacyjne>
    <Adres>
      <KodKraju>PL</KodKraju>
      <AdresL1>ul. Biznesowa 7</AdresL1>
      <AdresL2>30-001 Kraków</AdresL2>
    </Adres>
    <Rola>Nabywca</Rola>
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
      <P_19>2</P_19><P_22>2</P_22><P_23>2</P_23><P_PMarzy>2</P_PMarzy>
    </Adnotacje>
    <Platnosc>
      <FormaPlatnosci>6</FormaPlatnosci>
      <TerminPlatnosci>2024-01-29</TerminPlatnosci>
    </Platnosc>
  </Fa>
</Faktura>
```

---

## Lista kontrolna

- [ ] Przestrzeń nazw głównego elementu oraz `xsi:schemaLocation` ustawione na używany schemat FA(2)
- [ ] Nagłówkowe `wersjaSchemy` i `DataWytworzeniaFa` zgodne z aktualnym schematem i momentem wystawienia
- [ ] Obie strony mają NIP wyłącznie cyfrowy, nazwę, kod kraju i linie adresu
- [ ] Każdy `FaWiersz` ma kolejny `NrWierszaFa`, jednostkę, ilość, cenę jednostkową netto, obliczone `P_11` oraz prawidłowe `P_12`
- [ ] Sumy `P_13_x` / `P_14_x` są zgodne z sumą pozycji wg stawki
- [ ] `P_15` równa się suma netto + suma VAT
- [ ] `Adnotacje` obecne ze wszystkimi wymaganymi znacznikami
- [ ] Zwalidowano względem oficjalnego XSD FA(2) przed wysyłką

---

*Ostatnia aktualizacja: 2026-05-25 — zweryfikuj wszystkie kody pól, wersję schematu oraz mapowanie sufiksów podsumowania VAT z aktualnym XSD FA(2) Ministerstwa Finansów.*
