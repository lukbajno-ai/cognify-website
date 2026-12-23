# Materiały i historia

| Wersja | Źródło importu | Plik startowy po pobraniu tagu |
| ------ | -------------- | ------------------------------ |
| v1.0.0 | Cognify.html   | site/index.html                |
| v2.0.0 | Cognify-v2.zip | site/index.html                |
| v3.0.0 | Cognify-v3.zip | site/index.html                |

W aktualnej gałęzi rozwojowej strony powstają w `dist/` z [plików źródłowych](../src/). Wersje historyczne zachowują samodzielne pliki przekazane podczas projektu.

- Treści i zakres oferty pochodzą z [Cognify](https://cognify.pl/). Część opisów zredagowano na potrzeby projektu. Scenariusze demonstracyjne są symulacjami.
- [Strona Apple](https://www.apple.com/pl/macbook-pro/proled-xdr-display/) posłużyła za odniesienie dotyczące narracji i przewijania. Repozytorium zawiera grafiki projektu Cognify.
- Katalog [media](media/) zawiera zrzuty z wersji 1 i 2 oraz prezentację przewijania wersji 3. Za aktualny wygląd odpowiada kod w gałęzi roboczej.

## Odtworzenie grafiki strony głównej

Repozytorium zawiera gotowy WebP. Ponowne renderowanie wymaga kompilatora GNU C++ oraz ImageMagick. Z katalogu głównego projektu wykonaj poniższe polecenia. Wynik trafi do ignorowanego katalogu roboczego.

```sh
mkdir -p .cache
g++ -O3 -ffast-math tools/flow.cpp -o .cache/flow
.cache/flow > .cache/flow.ppm
convert .cache/flow.ppm -resize 2600 -quality 95 .cache/flow.webp
```

Przed podmianą `src/assets/flow.webp` porównaj obraz w przeglądarce z animacją w `site.js`. Ruchome punkty świetlne powinny nadal podążać wzdłuż pasm.

## Wersja 4

Źródłem tłumaczeń regulaminu i polityki prywatności są publiczne dokumenty Cognify w katalogach `/{język}/terms/` i `/{język}/privacy/`. Zachowano zastrzeżenia dotyczące polskiej wersji wiążącej. Pominięto skrypty i elementy nawigacyjne poprzedniej strony. Przed produkcją konieczna jest weryfikacja dokumentów względem faktycznej obsługi zapytań.

[Generator grafik](../scripts/cards.mjs) rysuje ilustracje do udostępniania za pomocą Canvas i wykorzystuje font Inter. Plik [Cognify-v4.jpg](media/Cognify-v4.jpg) pokazuje interaktywne panele na telefonie.
