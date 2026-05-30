# Budowa imiennego raportu miesięcznego ZUS RCA

## Skill: Zbuduj imienny raport miesięczny ZUS RCA o należnych składkach

**Region:** Poland (Polska)
**Category:** ZUS — Zakład Ubezpieczeń Społecznych
**Does (Robi):** Dla każdego ubezpieczonego buduje imienny raport **ZUS RCA** — wykazuje podstawy wymiaru i należne składki na ubezpieczenia społeczne i zdrowotne za miesiąc, z kodem tytułu ubezpieczenia; raport stanowi podstawę zestawienia w deklaracji ZUS DRA i jest wysyłany przez Płatnik / ePłatnik (PUE/eZUS).
**Schema/Authority:** Zakład Ubezpieczeń Społecznych (ZUS). Nowy wzór ZUS RCA obowiązuje od 1 maja 2026 r. (rozliczenia od kwietnia 2026 r.) — rozporządzenie MRPiPS z 9 kwietnia 2026 r. (Dz.U. poz. 518).

> RCA to **raport imienny** — jeden komplet danych na każdego ubezpieczonego, za jeden okres. Suma składek ze wszystkich RCA musi zgadzać się z odpowiednimi blokami DRA. Zawsze weryfikuj kody tytułu ubezpieczenia (załącznik do rozporządzenia), numery pól i stopy procentowe w aktualnym dokumencie ZUS i programie Płatnik.

---

## Procedura

1. **Zidentyfikuj płatnika** (NIP, REGON/PESEL, nazwa skrócona) i **okres** (miesiąc/rok, identyfikator raportu).
2. **Dla każdego ubezpieczonego** zbierz: PESEL (lub seria/nr dokumentu), imię i nazwisko, **kod tytułu ubezpieczenia** (np. 0110 — pracownik, 0510 — działalność).
3. **Wpisz wymiar czasu pracy / kod świadczenia/przerwy** i **podstawy wymiaru** dla każdego rodzaju ubezpieczenia.
4. **Wylicz należne składki** (społeczne i zdrowotne) wg podstaw i stóp.
5. **Złóż wszystkie raporty** z deklaracją DRA za ten sam okres.

---

## Dane wejściowe (na ubezpieczonego)

| Wejście | Opis |
|---|---|
| PESEL / dokument tożsamości | identyfikator ubezpieczonego |
| Imię i nazwisko | dane identyfikacyjne |
| Kod tytułu ubezpieczenia (6 znaków) | np. `011000` pracownik, `051000` działalność |
| Podstawa wymiaru — emerytalne/rentowe | kwota |
| Podstawa — chorobowe/wypadkowe | kwota |
| Podstawa — zdrowotne | kwota |
| Źródło finansowania | płatnik / ubezpieczony / budżet |

---

## Mapowanie pól (bloki RCA)

| Dane | → Pole/Blok RCA |
|---|---|
| Identyfikator raportu (nr + MM/RRRR) | Blok I |
| Dane identyfikacyjne płatnika | Blok III |
| Dane identyfikacyjne ubezpieczonego (PESEL, imię, nazwisko) | Blok III.A |
| Kod tytułu ubezpieczenia | Blok III.B, pole 01 |
| Podstawy wymiaru i należne składki na ubezp. społeczne | Blok III.B (emerytalne, rentowe, chorobowe, wypadkowe) |
| Podstawa i składka na ubezp. zdrowotne | Blok III.C |
| Pola dot. sprzedaży środków trwałych (opcjonalne, od V.2026) | Blok III.F, pola 06 i 15 |

---

## Reguły obliczeń i formatu

- **Stopy społeczne**: emerytalna 19,52%, rentowa 8%, chorobowa 2,45%, wypadkowa wg stopy płatnika.
- **Składka zdrowotna**: 9% podstawy (przedsiębiorcy — wg formy opodatkowania).
- **Kody tytułu ubezpieczenia** — 6 znaków (4 cyfry tytułu + 2 cyfry uprawnień). Zmiany na 2026 r.: nowy `24 00 XX` dla marynarzy (od 1.01.2026), kod `09 21` i zmodyfikowany opis `09 20` (od 1.07.2025).
- **Kwoty** — w złotych i groszach (2 miejsca po przecinku).
- Dane na jednego ubezpieczonego = jeden blok III; raport może zawierać wielu ubezpieczonych.

---

## Przykład — raport za jednego pracownika (kwiecień 2026)

```
ZUS RCA — Imienny raport miesięczny
Blok I:    Identyfikator raportu: 01 04 2026
Blok III:  Płatnik: NIP 1234567890  Nazwa: ACME SP Z OO
Blok III.A Ubezpieczony: PESEL 90010112345  ANNA NOWAK
Blok III.B Kod tytułu ubezpieczenia: 01 10 0 0
  Podstawa wymiaru społeczne:        8 000,00
  Emerytalna (19,52%):               1 561,60
  Rentowa (8%):                        640,00
  Chorobowa (2,45%):                   196,00
  Wypadkowa (1,67%):                   133,60
Blok III.C Ubezpieczenie zdrowotne:
  Podstawa:                          6 902,80
  Składka (9%):                        621,25
```

Raport składa się razem z DRA do 20. dnia następnego miesiąca (jednostki budżetowe — 5., osoby prawne — 15.).

---

## Lista kontrolna walidacji

- [ ] Identyfikator raportu zgodny z okresem i z deklaracją DRA
- [ ] PESEL/dokument, imię i nazwisko każdego ubezpieczonego poprawne
- [ ] Kod tytułu ubezpieczenia (6 znaków) z aktualnego załącznika do rozporządzenia
- [ ] Podstawy wymiaru wpisane dla każdego rodzaju ubezpieczenia
- [ ] Składki społeczne wyliczone wg stóp; wypadkowa wg stopy płatnika
- [ ] Składka zdrowotna 9% (lub wg formy opodatkowania)
- [ ] Suma składek ze wszystkich RCA = bloki VI/VII deklaracji DRA
- [ ] Nowy wzór (od 1 maja 2026) zastosowany dla rozliczeń od kwietnia 2026
- [ ] Raport wysłany przez Płatnik/ePłatnik wraz z DRA w terminie

---

## Dowody zapotrzebowania

- ZUS RCA to imienny raport miesięczny o należnych składkach i wypłaconych świadczeniach, składany za każdego ubezpieczonego razem z deklaracją DRA. (Źródło: ZUS — ZUS RCA imienny raport miesięczny, https://www.zus.pl/documents/10182/167567/ZUS_RCA.pdf/7e556412-65dd-41a9-9680-ed15adf5c5fc)
- Od 1 maja 2026 r. obowiązują nowe wzory ZUS RCA i ZUS DRA; w bloku III.F RCA dodano pola 06 i 15 (sprzedaż środków trwałych do podstawy składki zdrowotnej). (Źródło: INFORLEX — Nowe wzory dokumentów ZUS RCA i ZUS DRA będą obowiązywać od 1 maja 2026 r., https://www.inforlex.pl/dok/tresc,FOB0000000000007571669,Nowe-wzory-dokumentow-ZUS-RCA-i-ZUS-DRA-beda-obowiazywac-od-1-maja-2026-r.html)
- Kod tytułu ubezpieczenia przesądza o sposobie zgłoszenia i rozliczenia; w 2026 r. wprowadzono nowy kod 24 00 XX (marynarze) oraz kod 09 21. (Źródło: Infor.pl — Od 1 stycznia 2026 r. nowy tytuł ubezpieczeniowy i nowy kod 24 00 XX, https://kadry.infor.pl/ubezpieczenia-spoleczne/7488121,od-1-stycznia-2026-r-nowy-tytul-ubezpieczeniowy-a-takze-nowy-kod-tytulu-ubezpieczenia-24-00-xx-kogo-dotyczy-i-co-daje.html)

---

*Ostatnia aktualizacja: 2026-05-29 — przed użyciem zweryfikuj nazwy pól, identyfikatory, progi i terminy w oficjalnej dokumentacji.*
