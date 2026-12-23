# Cognify — strona internetowa

[Podgląd Cognify](https://cognify-podglad.dusky-ridge-7332.chatgpt.site/) zawiera 12 stron w każdym z sześciu języków, trzy interaktywne demonstracje produktów i animacje reagujące na przewijanie. Rezultatem kompilacji są pliki HTML, CSS i JavaScript gotowe do uruchomienia na serwerze statycznym.

[Zobacz animacje](docs/media/Cognify-scroll.mp4) · [Historia zmian](CHANGELOG.md) · [Plan prac](docs/PLAN.md) · [Zasady współpracy](CONTRIBUTING.md)

![Widok demonstracji w wersji 4](docs/media/Cognify-v4.jpg)

## Uruchomienie

Zainstaluj Node.js 22 lub nowszy oraz Python 3. W katalogu głównym uruchom poniższe polecenia.

```sh
npm ci
npm start
```

Otwórz [localhost na porcie 3000](http://127.0.0.1:3000/). Serwer wyświetla zawartość katalogu `dist/`. Po edycji źródeł wykonaj `npm run build` w drugim terminalu i odśwież stronę. Generator zastępuje cały katalog `dist/`.

## Jak zmienić stronę

| Obszar                                        | Plik                                       |
| --------------------------------------------- | ------------------------------------------ |
| Wspólna struktura, menu, stopka i symbole SVG | [src/layout.html](src/layout.html)         |
| Treści każdej z 12 stron                      | [src/pages/](src/pages/)                   |
| Tytuły, opisy i powiązania stron              | [src/pages.json](src/pages.json)           |
| Kolejność zakładek i generowanie stron        | [scripts/build.mjs](scripts/build.mjs)     |
| Wygląd na komputerze i telefonie              | [src/assets/site.css](src/assets/site.css) |
| Animacje i menu                               | [src/assets/site.js](src/assets/site.js)   |
| Tłumaczenia i zagraniczne wersje dokumentów   | [src/locales/](src/locales/)               |
| Demonstracje produktów                        | [src/assets/demos.js](src/assets/demos.js) |
| Scenariusze testowe                           | [tests/site.spec.cjs](tests/site.spec.cjs) |

Strona główna powstaje z `home.html`. Każdy pozostały klucz w `pages.json` odpowiada plikowi o tej samej nazwie oraz katalogowi w adresie strony. Na przykład `src/pages/solutions.html` trafia do `dist/solutions/index.html`. Wartość `parent` wskazuje aktywną pozycję w menu na stronach poszczególnych projektów.

## Kontrola jakości

Przed pierwszym testem pobierz Chromium dla Playwright. Kolejne pełne sprawdzenie wymaga już tylko drugiej komendy.

```sh
npx playwright install chromium
npm run check
```

Jeżeli system ma już zgodną wersję Chromium, można użyć `CHROMIUM_PATH=/usr/bin/chromium npm run check`. Testy uruchamiają własny serwer na porcie 4173. Polecenie `npm run format` porządkuje format plików. [GitHub Actions](.github/workflows/check.yml) sprawdza zmiany w pull requestach i po wysłaniu zmian na `main`.

## Co obejmuje prototyp

- Sześć zakładek głównych oraz osobne strony projektów Andrzej, TaskPilot i SocialBoost.
- Przykłady na stronie głównej korzystają z danych demonstracyjnych. Przeglądarka nie wysyła ich do modeli AI.
- Przykłady w portfolio działają lokalnie. Odświeżenie strony resetuje symulację.
- Formularz kontaktowy przesyła dane do istniejącego adresu HTTPS `https://cognify.pl/contact-handler.php`. Test Playwright przechwytuje żądanie przed wysłaniem. Odbiór wiadomości, odpowiedź serwera i ewentualne ograniczenia wysyłki z innej domeny wymagają osobnej weryfikacji.
- Przełącznik języka zachowuje bieżącą podstronę. Polska wersja jest w katalogu głównym. Pozostałe są pod `/en/`, `/de/`, `/fr/`, `/no/` i `/hu/`.
- Indeksowanie wyłącza znacznik `noindex`. Projekt nie ma automatycznego wdrożenia na produkcję.

## Kontakt w trzech krokach

![Trzy kroki na telefonie](docs/media/Kontakt-v4.2.jpg)

1. Otwórz [Kontakt](https://cognify-podglad.dusky-ridge-7332.chatgpt.site/contact/) i wybierz jeden z pięciu tematów. Link z portfolio otwiera od razu opis z nazwą projektu.
2. Napisz, co chcesz zautomatyzować, albo wybierz „Wstaw przykład” i dostosuj tekst. Wpisz imię, nazwisko i e-mail. Firmę i telefon możesz dodać w rozwijanej sekcji.
3. Kliknij „Zobacz podsumowanie”. Możesz wrócić do edycji lub wyczyścić wszystkie szkice. Po zaznaczeniu zgody przycisk „Wyślij zapytanie” przekazuje dane do Cognify. Aby obejrzeć formularz bez wysyłania, zakończ na podsumowaniu.

Szkice pozostają w pamięci otwartej strony. Zmiana tematu usuwa powiązanie z wybranym projektem. Stare odnośniki do `/contact/wybor/` kierują do formularza w odpowiednim języku. Mapa witryny zawiera 72 strony.

Pliki formularza obejmują [szablon HTML](src/pages/contact.html), [style](src/assets/contact.css) oraz [obsługę kroków i wysyłki](src/assets/contact.js). Testy sprawdzają zawartość żądania POST bez dostarczania wiadomości.

## Utrzymanie wersji językowych i SEO

Każdy wpis w plikach `src/locales/*/text.json` łączy polski fragment z tłumaczeniem. Po zmianie tekstu zaktualizuj pięć słowników. Generator zgłosi brakujący wpis. Nazwy własne bez tłumaczenia definiuje [scripts/locales.mjs](scripts/locales.mjs). Dokumenty prawne są osobnymi plikami HTML.

Po zmianie tytułów, hasła lub grafiki uruchom `npm run cards` w środowisku testowym z Chromium. Zapisz w Git wygenerowane grafiki w `src/assets/share/` oraz wariant mobilny `flow-small.webp`. Zwykła kompilacja korzysta z gotowych plików.

Domyślnie adresy kanoniczne, metadane Open Graph i mapa witryny używają domeny podglądu. Możesz ją zastąpić przez `SITE_URL` z adresem HTTPS bez ścieżki. Dopiero po zatwierdzeniu wersji produkcyjnej uruchom `SITE_URL=https://cognify.pl INDEX_SITE=true npm run build`. Polecenie tworzy lokalnie pliki z indeksowaniem i wskazaniem mapy witryny w `robots.txt`. Wdrożenie pozostaje osobnym krokiem. Kolejne zwykłe `npm run build` przywraca ustawienia podglądu.

## Grafika i archiwum

Plik [flow.webp](src/assets/flow.webp) jest gotowy do użycia. Źródło grafiki znajduje się w [tools/flow.cpp](tools/flow.cpp). Instrukcje jej odtworzenia oraz opis materiałów zawiera [dokumentacja projektu](docs/MATERIALY.md). Font Inter jest dystrybuowany wraz z [licencją SIL OFL](src/assets/OFL.txt).
