# Plan prac

## Zrealizowane w prototypie

- [x] Wersja jednostronicowa, przykłady AI i pierwsze testy ekranów mobilnych.
- [x] Sześć zakładek, szczegóły trzech projektów, kariera, kontakt i dokumenty prawne.
- [x] Animacje zależne od przewijania, tryb ograniczonego ruchu.
- [x] Wspólny szablon, odtwarzalna kompilacja, testy przeglądarkowe oraz konfiguracja CI.

### Wersja 4.3.0

- [x] Udostępnić jeden formularz bez kategorii i etapów w sześciu językach. Do wysłania wystarczą imię i nazwisko, e-mail i zgoda. Zmiana `84747ee`.
- [x] Sprawdzić dane spółki i treści, usunąć roboczą nazwę domeny. Zmiana `bbd6fd0`. Pozostałe decyzje opisuje [przegląd treści](TRESCI.md).
- [x] Przygotować [procedurę zmiany serwisu](WDROZENIE.md), mapę 84 ścieżek i testy docelowych adresów. Zmiana `411cc3b`. Przełączenie produkcji pozostaje osobnym zadaniem.

### Wersja 4.2.0

- [x] Ustawić kontakt w trzech krokach jako domyślny w sześciu językach. Pola danych pozostają puste, a podsumowanie pozwala wrócić do edycji i wymaga zgody przed wysłaniem. Zmiana `fd95183`.
- [x] Sprawdzić treść żądania POST, wybór projektu, szkice, walidację, zgodę i przekierowania dawnych odnośników. Zmiana `53ff895`. Weryfikacja doręczenia pozostaje w planie przed publikacją na cognify.pl.

### Wersja 4.1.0

- [x] Przejścia między podstronami podczas nawigacji. Powrót działa przez historię przeglądarki, a preferencja ograniczenia ruchu wyłącza efekt. Zmiana `90e52e4`.
- [x] Bezpośrednie odnośniki do demonstracji i przykładów w „Co robimy”. Test otwiera pięć celów z wersji przewijanej i rozwijanej. Zmiana `c3f3ceb`.
- [x] Oddzielny podgląd kontaktu z wyborem obszaru, własnymi pytaniami i edytowalnym podsumowaniem. Podgląd nie wysyła wiadomości. Zmiana `3f0b755`.

### Wersja 4.0.1

- [x] Usunąć widoczną krawędź poświaty nad stopką i wyrównać nagłówki do treści. Test w [scenariuszach przeglądarkowych](../tests/site.spec.cjs) sprawdza ciągłość koloru w dolnym marginesie pięciu sekcji po przewinięciu w dół i z powrotem. Obejmuje widok komputerowy, mobilny oraz ograniczenie ruchu.

### Wersja 4.0.0

- [x] Trzy demonstracje z przykładowymi danymi. Można uruchomić analizę, przesunąć termin i zaplanować wpis bez zewnętrznych usług. Zmiana `9607aaa`.
- [x] Sekcja „Dlaczego Cognify?”, ruch kursora, przewijanie, ikony i stopka. Wersja z ograniczeniem ruchu zachowuje dostęp do treści. Zmiana `b88420c`.
- [x] Sześć języków, formularz, 72 grafiki Open Graph, mapa witryny i mniejszy obraz na telefon. Zmiana `8a47ace`.
- [x] Testy wyboru języka, obsługi klawiaturą, adresów i żądania formularza. Zmiana `f194544`.

Kalkulator zwrotu z inwestycji i sekcja prezentująca zespół pozostają poza zakresem.

## Propozycje przed publikacją

Poniższe zadania wymagają decyzji właściciela strony. Kolejność wynika z ich wpływu na publikację.

| Priorytet     | Zadanie                                               | Warunek odbioru                                                                                            |
| ------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Wysoki        | Potwierdzić treści i dane firmowe                     | Właściciel potwierdził czasy wdrożenia, ceny, dane rejestrowe, oferty pracy i opisy projektów.             |
| Wysoki        | Zweryfikować doręczenie zapytania                     | Potwierdzono działanie contact-handler.php z docelowej domeny, obsługę błędu i odbiór wiadomości.          |
| Wysoki        | Zweryfikować prywatność i wymagania prawne            | Dokumenty odpowiadają faktycznym usługom, dostawcom i przetwarzaniu danych w formularzu.                   |
| Średni        | Sprawdzić na fizycznych urządzeniach                  | Zweryfikowano Safari iOS, Android, czytnik ekranu, kontrast i płynność przewijania.                        |
| Średni        | Sprawdzić tłumaczenia                                 | Zatwierdzono opisy, formularz oraz tłumaczenia dokumentów we wszystkich językach.                          |
| Przed startem | Przygotować publikację i powrót do poprzedniej wersji | Sprawdzono adresy i przekierowania, mapę witryny, indeksowanie, kopię poprzedniej wersji i plan wycofania. |

Dla nowych zadań zapisz zakres, kryterium odbioru i odnośnik do zgłoszenia lub zmiany w Git.
