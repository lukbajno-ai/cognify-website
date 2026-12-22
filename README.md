# Cognify — strona internetowa

Polski prototyp serwisu Cognify.pl. Zawiera 12 stron, demonstracje zastosowań AI oraz grafiki sterowane przewijaniem. Rezultatem kompilacji są pliki HTML, CSS i JavaScript gotowe do uruchomienia na serwerze statycznym.

[Zobacz animacje](docs/media/Cognify-scroll.mp4) · [Historia zmian](CHANGELOG.md) · [Plan prac](docs/PLAN.md) · [Zasady współpracy](CONTRIBUTING.md)

![Przegląd sześciu podstron w wersji 2](docs/media/Cognify-podstrony.jpg)

## Uruchomienie

Zainstaluj Node.js 22 lub nowszy oraz Python 3. W katalogu głównym uruchom poniższe polecenia.

```sh
npm ci
npm start
```

Otwórz [localhost na porcie 3000](http://127.0.0.1:3000/). Serwer wyświetla zawartość katalogu `dist/`. Po edycji źródeł wykonaj `npm run build` w drugim terminalu i odśwież stronę. Generator zastępuje cały katalog `dist/`.

## Jak zmienić stronę

| Obszar                                               | Plik                                       |
| ---------------------------------------------------- | ------------------------------------------ |
| Wspólna struktura, menu, stopka i symbole SVG        | [src/layout.html](src/layout.html)         |
| Treści każdej z 12 stron                             | [src/pages/](src/pages/)                   |
| Tytuły, opisy i adresy pozostałych wersji językowych | [src/pages.json](src/pages.json)           |
| Kolejność zakładek i generowanie stron               | [scripts/build.mjs](scripts/build.mjs)     |
| Wygląd na komputerze i telefonie                     | [src/assets/site.css](src/assets/site.css) |
| Animacje, menu i obsługa formularza                  | [src/assets/site.js](src/assets/site.js)   |
| Scenariusze testowe                                  | [tests/site.spec.cjs](tests/site.spec.cjs) |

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
- Formularz otwiera szkic e-maila. Zewnętrzny odnośnik kieruje do formularza na cognify.pl.
- Wybór języka innego niż polski prowadzi do istniejącej witryny.
- Indeksowanie wyłącza znacznik `noindex`. Projekt nie ma automatycznego wdrożenia na produkcję.

## Grafika i archiwum

Plik [flow.webp](src/assets/flow.webp) jest gotowy do użycia. Źródło grafiki znajduje się w [tools/flow.cpp](tools/flow.cpp). Instrukcje jej odtworzenia oraz opis materiałów zawiera [dokumentacja projektu](docs/MATERIALY.md). Font Inter jest dystrybuowany wraz z [licencją SIL OFL](src/assets/OFL.txt).
