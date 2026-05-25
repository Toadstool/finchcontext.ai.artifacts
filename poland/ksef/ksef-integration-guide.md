# Przewodnik integracji z KSeF
## Umiejętność: Integracja z KSeF dla małych firm

---

## Przegląd umiejętności

**Nazwa:** Przewodnik integracji z KSeF  
**Region:** Polska  
**Kategoria:** KSeF (Krajowy System e-Faktur)  
**Dotyczy:** małych i średnich firm działających w Polsce i podlegających obowiązkom w zakresie fakturowania VAT

---

## Czego dotyczy ta umiejętność

KSeF (Krajowy System e-Faktur) to ogólnopolska platforma e-fakturowania zarządzana przez Ministerstwo Finansów. Ta umiejętność obejmuje wiedzę i praktyczne kroki niezbędne do zintegrowania firmowych procesów fakturowania z KSeF — w tym zrozumienie ram prawnych, konfigurację techniczną oraz codzienną obsługę.

---

## Kontekst prawny i regulacyjny

- KSeF został wprowadzony ustawą z dnia 29 października 2021 r. nowelizującą ustawę o VAT (Dz.U. 2021 poz. 2076).
- Obowiązkowy KSeF dla podatników VAT w relacjach B2B był pierwotnie planowany na 2024 r.; aktualny harmonogram obowiązkowego wdrożenia należy zweryfikować z najnowszymi komunikatami Ministerstwa Finansów.
- Faktury ustrukturyzowane wystawione za pośrednictwem KSeF (e-faktury ustrukturyzowane) mają taką samą moc prawną jak faktury tradycyjne.
- KSeF nadaje każdej fakturze unikalny identyfikator (numer KSeF), który stanowi dowód otrzymania.

---

## Podstawowe pojęcia

| Pojęcie | Opis |
|---|---|
| Faktura ustrukturyzowana | Faktura w schemacie XML FA(2) wymaganym przez KSeF |
| Numer KSeF | Unikalny identyfikator faktury nadawany przez system — wymagany do dopasowania płatności |
| Token autoryzacyjny | Token uwierzytelniający wywołania API |
| Tryb online | Przesyłanie faktur w czasie rzeczywistym podczas aktywnej sesji |
| Tryb offline | Przesyłanie wsadowe dopuszczalne w określonych przypadkach |
| Kod QR | Kod QR umieszczony w PDF faktury, prowadzący do rekordu w KSeF |

---

## Warianty podejścia do integracji

### Wariant 1: Oprogramowanie księgowe z wbudowaną obsługą KSeF
- Skorzystaj z platform księgowych (np. Symfonia, Comarch ERP, inFakt, wFirma) posiadających natywne łączniki KSeF.
- Wymaga skonfigurowania danych autoryzacyjnych w oprogramowaniu.
- Najniższy nakład techniczny — zalecane dla większości małych firm.

### Wariant 2: Integracja przez API (dla systemów niestandardowych lub dedykowanych)
- Skorzystaj z REST API KSeF (publikowanego przez Ministerstwo Finansów).
- Uwierzytelnianie za pomocą kwalifikowanego podpisu elektronicznego, Profilu Zaufanego lub tokena autoryzacyjnego.
- Schemat faktury: XML FA(2) — przed wysyłką musi przejść walidację względem oficjalnego XSD.
- Odpowiedzi zawierają numer KSeF oraz znacznik czasu przyjęcia.

### Wariant 3: Pośredniczące oprogramowanie (middleware) zewnętrznego dostawcy
- Dostawcy oferują bramki KSeF, które przyjmują uproszczone dane wejściowe (JSON, CSV, EDI) i obsługują transformację do XML oraz wysyłkę.
- Przydatne, gdy istniejący system nie potrafi natywnie wygenerować XML FA(2).

---

## Krok po kroku: pierwsze uruchomienie

1. **Zweryfikuj status VAT** — potwierdź, że firma jest zarejestrowanym podatnikiem VAT (czynny podatnik VAT).
2. **Uzyskaj autoryzację** — wygeneruj token autoryzacyjny w portalu podatnika KSeF lub przekaż uprawnienia oprogramowaniu księgowemu.
3. **Zwaliduj schemat faktury** — upewnij się, że faktury wychodzące są zgodne ze schematem XSD FA(2) przed wysyłką produkcyjną.
4. **Przetestuj w środowisku testowym KSeF** — wykorzystaj środowisko testowe, aby zweryfikować pełny cykl wysyłki/odbioru przed uruchomieniem produkcyjnym.
5. **Skonfiguruj oprogramowanie** — wprowadź token autoryzacyjny i produkcyjny adres API w narzędziu księgowym.
6. **Wystaw pierwszą fakturę produkcyjną** — potwierdź, że numer KSeF został zwrócony i zapisany przy rekordzie faktury.
7. **Zaktualizuj procesy płatności** — zadbaj, aby numer KSeF pojawiał się na poleceniach płatności i był rejestrowany w systemie należności.

---

## Typowe problemy i ich rozwiązania

| Problem | Prawdopodobna przyczyna | Rozwiązanie |
|---|---|---|
| Błąd walidacji schematu | Brak pól obowiązkowych w XML FA(2) | Sprawdź wymagane pola: P_1 (data wystawienia), P_2 (numer faktury), P_15 (kwota należności ogółem) |
| Odrzucenie autoryzacji | Wygasły lub niewłaściwie nadany zakres tokena | Wygeneruj token ponownie; upewnij się, że jest przypisany do właściwego NIP |
| Faktura niewidoczna dla odbiorcy | Odbiorca nie sprawdza portalu KSeF | Podaj numer KSeF na fakturze PDF i w nocie płatniczej |
| Odrzucenie duplikatu faktury | Numer faktury został już przesłany | Stosuj unikalną numerację faktur; nigdy nie używaj ponownie tych samych numerów |

---

## Wymogi dotyczące danych i przechowywania dokumentacji

- Faktury w KSeF są przechowywane przez Ministerstwo Finansów przez 10 lat — firmy nie muszą osobno archiwizować XML, powinny jednak zachować numer KSeF.
- Zachowaj dowód przesłania (znacznik czasu KSeF i numer referencyjny) w systemie księgowym.
- Dostęp do faktur historycznych jest możliwy przez portal KSeF lub API z użyciem numeru KSeF albo zapytań o zakres dat.

---

## Lista kontrolna zgodności

- [ ] Potwierdzona rejestracja VAT i zweryfikowany NIP
- [ ] Wygenerowany i zabezpieczony token autoryzacyjny
- [ ] Szablon faktury zwalidowany względem XSD FA(2)
- [ ] Ukończone testy w środowisku testowym z co najmniej 3 typami faktur (zwykła, korygująca, zaliczkowa)
- [ ] Oprogramowanie księgowe skonfigurowane na produkcyjny adres KSeF
- [ ] Numer KSeF zapisywany przy każdej wystawionej fakturze w dokumentacji wewnętrznej
- [ ] Proces zobowiązań zaktualizowany o przechwytywanie przychodzących numerów KSeF
- [ ] Pracownicy przeszkoleni w zakresie nowego procesu i ścieżki eskalacji w razie awarii

---

## Zasoby

- Portal podatnika KSeF: podatki.gov.pl (wyszukaj „KSeF")
- Dokumentacja schematu FA(2): portal dokumentacji technicznej Ministerstwa Finansów
- Środowisko testowe KSeF: dostępne za pośrednictwem oficjalnego portalu
- Specyfikacja API: publikowana przez Ministerstwo Finansów (format openapi)

---

*Ostatnia aktualizacja: 2026-05-24 — zweryfikuj daty obowiązkowego wdrożenia oraz wersję schematu z aktualnymi publikacjami Ministerstwa Finansów*
