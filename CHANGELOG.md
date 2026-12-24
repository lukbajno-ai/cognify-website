# Historia zmian

## v4.3.0 — prosty kontakt i przygotowanie migracji

- Usunięto wybór kategorii i trzy kroki we wszystkich językach. Telefon i opis są opcjonalne. Pozostawiono zgodę, animowaną falę i możliwość zapytania o projekt z portfolio.
- Powiązano formularze ze stronami podziękowania w odpowiednich językach. Doprecyzowano przebieg pierwszej rozmowy i termin odpowiedzi.
- Poprawiono opisy stanowisk, nazwę domeny w dokumentach i odnośniki. Przygotowano [przegląd treści](docs/TRESCI.md), [plan zmiany strony](docs/WDROZENIE.md) oraz testy przekierowań i wysyłki formularza.

## v4.2.0 — kontakt w trzech krokach

- W zakładce „Kontakt” można wybrać temat, opisać zadanie i sprawdzić wiadomość przed wysłaniem. Każdy temat ma własne pytanie, przykład i szkic.
- Dane kontaktowe wpisuje użytkownik. Firma i telefon są opcjonalne. Wysyłka do dotychczasowego adresu Cognify wymaga zgody, którą trzeba ponownie zaznaczyć po edycji.
- Linki z portfolio otwierają drugi krok i dołączają nazwę projektu do zapytania. Dawne adresy wariantu próbnego kierują do formularza we właściwym języku.

## v4.1.0 — przejścia, przykłady w ofercie i wariant kontaktu

- Dodano przenikanie podstron trwające 280 ms w przeglądarkach obsługujących przejścia między dokumentami. Efekt pozostaje wyłączony przy ograniczeniu ruchu.
- W „Co robimy” każdy opis ma bezpośredni odnośnik do technologii, źródła odpowiedzi lub interaktywnego panelu produktu.
- Pod adresem `/contact/wybor/` można przetestować pięć tematów, dostosowane pytania i podsumowanie zapytania. Wersja próbna działa w sześciu językach, poza menu, mapą witryny i kompilacją produkcyjną. Zwykła strona kontaktu pozostaje dostępna pod adresem `/contact/`.

## v4.0.1 — ciągła poświata nad stopką

- Usunięto pionowe odcięcie tła podczas przewijania. Teraz przesuwają się środki gradientów, a warstwa pozostaje na miejscu. Zmiana obejmuje stronę główną, „Co robimy”, „Jak pracujemy”, „Jakość”, portfolio i tło formularza.
- Wyrównano nagłówki nad stopką do lewej krawędzi treści i przycisków na telefonach.
- Dodano test ciągłości kolorów przy przewijaniu w obu kierunkach. Poprawiono domyślne ustawienie ograniczenia ruchu dla ekranu 320 px w Playwright.

## v4.0.0 — interaktywne portfolio i sześć języków

- Demonstracje skrzynki Andrzeja, harmonogramu TaskPilot i planera SocialBoost w przeglądarce.
- „Dlaczego Cognify?”, animacja świetlnych pasm i nagłówka, interakcje w portfolio, ikony technologii, stopka i skrót klawiaturowy do treści.
- Wszystkie 12 podstron w wersji polskiej, angielskiej, niemieckiej, francuskiej, norweskiej i węgierskiej.
- Formularz HTTPS zgodny z polami formularza na cognify.pl. Test wysyłki przechwytuje żądanie lokalnie.
- Wariant mobilny grafiki strony głównej, metadane, mapa witryny, 72 grafiki do udostępniania i indeksowanie włączane przy kompilacji produkcyjnej.

- Wspólny szablon i osobne pliki treści dla 12 stron.
- Budowanie wersji statycznej, automatyczne wersjonowanie adresów CSS i JS, kontrola formatowania i testy Playwright.
- Dokumentacja, plan prac i szablon opisu zmian.

## v3.0.0 — animacje przewijania

- Powiększenie świetlnej pętli na stronie głównej, interaktywne ilustracje w zakładkach „Co robimy” i „Jakość”.
- Animowana oś wdrożenia, grafiki portfolio i spokojniejsze przejścia w pozostałych sekcjach.
- Tryb ograniczenia ruchu oraz alternatywa dla niskich ekranów.
- [Film z wersji 3](docs/media/Cognify-scroll.mp4).

## v2.0.0 — serwis wielostronicowy

- Sześć zakładek w menu i 12 stron łącznie, w tym trzy opisy projektów, kariera, kontakt oraz dokumenty prawne.
- Usunięcie FAQ i dodanie oddzielnej sekcji jakości.
- [Przegląd podstron](docs/media/Cognify-podstrony.jpg).

## v1.0.0 — pierwsza koncepcja

- Jednostronicowa wersja z animowaną pętlą oraz trzema przykładami pracy AI.
- [Widok na komputerze](docs/media/Cognify-desktop.jpg) i [widok mobilny](docs/media/Cognify-mobile.jpg).

Pierwsze trzy tagi odtwarzają kolejne przekazane makiety z zachowanych plików. Daty commitów oznaczają moment importu do Git. Tagi opisują stan projektu i nie oznaczają publikacji na domenie cognify.pl.
