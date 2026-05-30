# Budowa deklaracji rozliczeniowej ZUS DRA

## Skill: Zbuduj miesięczną deklarację rozliczeniową ZUS DRA z danych płatnika

**Region:** Poland (Polska)
**Category:** ZUS — Zakład Ubezpieczeń Społecznych
**Does (Robi):** Z danych płatnika i podsumowania raportów imiennych (ZUS RCA/RSA) buduje miesięczną deklarację rozliczeniową **ZUS DRA** — zestawia należne składki na ubezpieczenia społeczne, zdrowotne, FP, FS i FGŚP, wylicza kwoty do zapłaty i przygotowuje dokument gotowy do wysyłki przez Płatnik / ePłatnik (PUE/eZUS).
**Schema/Authority:** Zakład Ubezpieczeń Społecznych (ZUS). Nowy wzór ZUS DRA obowiązuje od 1 maja 2026 r. (rozliczenia od kwietnia 2026 r.) — rozporządzenie MRPiPS z 9 kwietnia 2026 r. (Dz.U. poz. 518).

> To zadanie buduje **jeden** dokument rozliczeniowy za **jeden** miesiąc. DRA podsumowuje raporty imienne (RCA/RSA) — kwoty w blokach DRA muszą zgadzać się z sumą raportów. Zawsze weryfikuj kody tytułu ubezpieczenia, numery pól i stawki w aktualnym dokumencie technicznym ZUS oraz w programie Płatnik przed wysyłką.

---

## Procedura

1. **Zbierz dane identyfikacyjne płatnika** — NIP, REGON, PESEL (dla osób fizycznych), nazwa skrócona.
2. **Ustal okres rozliczeniowy** (blok I): identyfikator deklaracji (numer 01–39), miesiąc i rok.
3. **Zsumuj raporty imienne** — należne składki z wszystkich ZUS RCA i wypłacone świadczenia/przerwy z ZUS RSA dla danego okresu.
4. **Wylicz składki** wg podstaw i stóp procentowych (patrz *Reguły obliczeń*).
5. **Wypełnij bloki DRA** — VI (społeczne), VII (zdrowotne), X–XI (FP/FS/FGŚP), XII (roczne rozliczenie składki zdrowotnej, jeśli dotyczy).
6. **Zwaliduj** sumy kontrolne i wyślij przez Płatnik/ePłatnik z podpisem.

---

## Dane wejściowe

| Wejście | Opis |
|---|---|
| NIP / REGON / PESEL płatnika | identyfikatory w bloku II/III |
| Nazwa skrócona płatnika | blok III |
| Identyfikator deklaracji | numer 01–39 + MM/RRRR (blok I, pole 01) |
| Podstawy wymiaru składek społecznych | suma z raportów RCA |
| Podstawa składki zdrowotnej | dochód/przychód przedsiębiorcy lub suma z RCA |
| Wypłacone świadczenia | z raportów RSA (pomniejszają wpłatę) |
| Liczba ubezpieczonych | blok IV |

---

## Mapowanie pól (bloki DRA)

| Dane | → Pole/Blok DRA |
|---|---|
| Identyfikator deklaracji (nr + miesiąc/rok) | Blok I, pole 01 |
| Dane identyfikacyjne płatnika | Blok III |
| Liczba ubezpieczonych | Blok IV, pole 01 |
| Zestawienie należnych składek na ubezp. społeczne | Blok VI |
| Zestawienie należnych składek na ubezp. zdrowotne | Blok VII (finansowane przez płatnika, ubezpieczonego, Fundusz Kościelny, budżet państwa) |
| Składki na FP i FS | Blok X |
| Składki na FGŚP / FEP | Blok XI |
| Roczne rozliczenie składki zdrowotnej (raz w roku, za kwiecień) | Blok XII (pola 06, 15 — opcjonalne, sprzedaż środków trwałych) |
| Kwota do zapłaty | Blok V (zestawienie) |

---

## Reguły obliczeń i formatu

- **Stopy składek społecznych** (od podstawy): emerytalna 19,52% (po połowie płatnik/ubezpieczony), rentowa 8% (6,5% płatnik / 1,5% ubezpieczony), chorobowa 2,45%, wypadkowa wg stopy płatnika (np. 1,67%).
- **Składka zdrowotna** — 9% podstawy; dla przedsiębiorców podstawa zależy od formy opodatkowania (skala, liniowy 4,9%, ryczałt).
- **Kwoty** — w złotych i groszach, 2 miejsca po przecinku; zaokrąglenia wg zasad ZUS.
- DRA za pierwszy miesiąc obowiązuje na kolejne, jeśli dane się nie zmieniają (nie trzeba składać co miesiąc przy stałych składkach na działalności).
- Sumy w DRA muszą = sumie raportów RCA/RSA za ten sam okres.

---

## Przykład — przedsiębiorca opłacający składki za siebie (kwiecień 2026)

```
ZUS DRA — Deklaracja rozliczeniowa
Blok I:   Identyfikator deklaracji: 01 04 2026
Blok III: NIP 1234567890  REGON 012345678  Nazwa: JAN KOWALSKI FIRMA
Blok IV:  Liczba ubezpieczonych: 01
Blok VI (składki na ubezpieczenia społeczne):
  Podstawa wymiaru:                 5 203,80
  Emerytalna (19,52%):              1 015,78
  Rentowa (8%):                       416,30
  Chorobowa (2,45%):                  127,49
  Wypadkowa (1,67%):                   86,90
  Razem społeczne:                  1 646,47
Blok VII (składka zdrowotna):
  Podstawa:                         5 000,00
  Składka (9%):                       450,00
Blok X (FP i FS):
  FP+FS (2,45%):                      127,49
Blok V (zestawienie do zapłaty):
  Ubezpieczenia społeczne:          1 646,47
  Ubezpieczenie zdrowotne:            450,00
  FP/FS:                              127,49
  RAZEM do zapłaty:                 2 223,96
```

Termin opłacenia i złożenia: do 20. dnia następnego miesiąca (osoby prawne i jednostki — 15., część płatników 20.). Dla rozliczeń jednoosobowych — 20. dnia.

---

## Lista kontrolna walidacji

- [ ] Identyfikator deklaracji (numer + miesiąc/rok) ustawiony i zgodny z okresem
- [ ] Dane identyfikacyjne płatnika (NIP/REGON/PESEL) poprawne
- [ ] Liczba ubezpieczonych = liczba raportów RCA/RSA
- [ ] Składki społeczne wyliczone wg aktualnych stóp; wypadkowa wg stopy płatnika
- [ ] Składka zdrowotna 9% (lub wg formy opodatkowania) — blok VII
- [ ] Sumy DRA = suma raportów imiennych RCA/RSA za ten okres
- [ ] Kwota do zapłaty (blok V) policzona po pomniejszeniu o wypłacone świadczenia
- [ ] Nowy wzór (obowiązujący od 1 maja 2026) zastosowany dla rozliczeń od kwietnia 2026
- [ ] Dokument podpisany i wysłany przez Płatnik/ePłatnik (PUE/eZUS) w terminie

---

## Dowody zapotrzebowania

- Każdy płatnik składek rozlicza składki miesięcznie na ZUS DRA; deklaracja zestawia składki na ubezpieczenia społeczne, zdrowotne oraz roczne rozliczenie składki zdrowotnej. (Źródło: ZUS — Formularz ZUS DRA, https://www.zus.pl/-/dra-deklaracja-rozliczeniowa)
- Od 1 maja 2026 r. obowiązują nowe wzory ZUS DRA i ZUS RCA (rozliczenia od kwietnia 2026 r.), z nowymi polami w bloku XII DRA dla sprzedaży środków trwałych. (Źródło: ZUS — Od 1 maja 2026 r. obowiązują nowe wzory formularzy ZUS DRA i ZUS RCA, https://www.zus.pl/-/od-1-maja-2026-r.-obowi%C4%85zuj%C4%85-nowe-wzory-formularzy-zus-dra-i-zus-rca)
- Roczne rozliczenie składki zdrowotnej przedsiębiorców za 2025 r. składa się w DRA/RCA za kwiecień 2026 r. w terminie do 20 maja 2026 r.; niedopłata skutkuje odsetkami za zwłokę. (Źródło: PIT.pl — Do 20 maja roczne rozliczenie składki zdrowotnej za 2025 r., https://www.pit.pl/skladka-zdrowotna/do-20-maja-roczne-rozliczenie-skladki-zdrowotnej-za-2025-r)

---

*Ostatnia aktualizacja: 2026-05-29 — przed użyciem zweryfikuj nazwy pól, identyfikatory, progi i terminy w oficjalnej dokumentacji.*
