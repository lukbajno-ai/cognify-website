# Podmiana serwisu cognify.pl

## Zalecany wariant

Zostawić domenę i pocztę u obecnego dostawcy. Na tym samym hostingu przygotować obok działającej strony osobny katalog z nowym wydaniem. Jeśli panel pozwala zmienić katalog główny domeny, wystarczy przełączyć go po testach. W razie problemu można wskazać poprzedni katalog. Kiedy panel nie ma takiej funkcji, administrator hostingu może wykonać równoważne przełączenie katalogów. Bez zmian DNS, rekordów MX ani serwerów nazw.

Pakiet zawiera statyczne pliki strony w `dist/`. Pozostałe materiały w paczce są przeznaczone dla administratora. Nie publikować katalogu dokumentacji. Kod serwera pocztowego, konfiguracja PHP, strony z podziękowaniem i ich zależności pozostają na obecnym hostingu. Samo rozpakowanie plików do pustego katalogu nie uruchomi całego serwisu.

## 1. Przygotowanie

1. Sprawdzić w panelu, który katalog obsługuje domenę, jak działa PHP i jakie reguły przekierowań są aktywne. Zachować kopię całej obecnej strony poza katalogiem publicznym, z plikami ukrytymi, konfiguracją serwera i ewentualną bazą danych. Sprawdzić możliwość odtworzenia kopii.
2. Przygotować chronioną kopię testową. Odseparować jej wysyłkę od prawdziwych odbiorców. Odwzorować obsługę `/contact-handler.php`, zależności pocztowe i strony podziękowania `/dziekujemy/` oraz `/{en,de,fr,no,hu}/thanks/` ze stylami, ikonami i skryptami. Zachować potrzebne pliki weryfikacyjne, zasoby i konfigurację HTTPS. Dane dostępowe i kopie zapasowe muszą pozostać poza Git.
3. Umieścić zawartość `dist/` w nowym katalogu. Ustawić `index.html` jako plik startowy. Sprawdzić, czy starszy plik startowy lub reguła kierująca podstrony do strony głównej nie przesłania nowych plików.
4. Wersję do publikacji można odtworzyć z tagu v4.3.0 poniższymi poleceniami. Domyślna kompilacja podglądu ustawia `noindex` oraz inne adresy kanoniczne.

```sh
npm ci
npm run check
SITE_URL=https://cognify.pl INDEX_SITE=true npm run build
node scripts/check-migration.mjs
```

## 2. Linki i przekierowania

[Kontrola adresów na dotychczasowym serwerze](kontrola-adresow.csv) obejmuje pierwszą odpowiedź na każde z 84 żądań HTTPS bez podążania za przekierowaniami. Dla 36 adresów otrzymano kod 200. Kolejne 36 zwróciło 301 z celem HTTP zamiast HTTPS. Pozostałe 12 adresów zwróciło 404. Dotyczy to odnośników do ofert pracy i staży we wszystkich sześciu językach. Po podmianie sprawdzić, czy żaden adres nie przekierowuje do HTTP.

[Mapa adresów](adresy.csv) obejmuje wszystkie 84 pozycje z dotychczasowej [mapy witryny](https://cognify.pl/sitemap.xml). Sześć stron głównych zachowuje adres, 46 ścieżek zyskuje końcowy ukośnik, a 32 prowadzą do zmienionych ścieżek lub sekcji. Nowa mapa zawiera 72 strony. Oferty i staże mają wspólną stronę kariery w każdym języku.

- Dla Apache z mod_rewrite plik [apache-przekierowania.conf](apache-przekierowania.conf) zawiera przykład do scalenia z regułami w głównym pliku `.htaccess`. Nie zastępować całego pliku. Zachować reguły bezpieczeństwa. Usunąć konfliktujące przepisywanie podstron po teście na kopii. Dla innego serwera użyć tabeli CSV w odpowiedniej konfiguracji.
- Na kopii testowej zmienić cel reguł na host testowy i użyć tymczasowych przekierowań 302. Kod 301 włączyć dla potwierdzonych adresów docelowych na produkcji. Sprawdzić oba warianty adresu, z ukośnikiem i bez niego. Zachować parametry kampanii i projektu.
- Sprawdzić przykłady `/en/careers/` → `/en/kariera/`, `/de/andreas/` → `/de/andrzej/`, `/jobs` → `/kariera/#jobs` i `/internship` → `/kariera/#internship`. Dwa ostatnie adresy podczas przeglądu zwracały 404. Stare kotwice na stronie głównej, np. `/#contact`, obsługuje skrypt przeglądarki.
- Kontrola automatyczna porównuje reguły z tabelą, plikami docelowymi i identyfikatorami sekcji. Odpowiedzi HTTP, brak pętli oraz działanie na konkretnym serwerze należy sprawdzić po konfiguracji.

## 3. Testy przed przełączeniem

- Formularz wskazuje bezwzględny adres `https://cognify.pl/contact-handler.php` również w podglądzie. Na kopii testowej przed wysłaniem zmienić adres obsługi i pola `_next` na testowe albo użyć kontrolowanego środowiska z właściwą domeną i testowym odbiorcą. Sprawdzić ochronę antyspamową, błędy walidacji i faktyczne doręczenie wiadomości. Wykonać próbę z pustym opisem oraz z opisem i projektem, po polsku i w innym języku. Po testach przywrócić adresy produkcyjne.
- Opis i telefon są opcjonalne. Przy wysłaniu skrypt dodaje do pola `Message` prośbę o rozmowę w języku strony. Zweryfikować ograniczenia długości i obsługę pustego opisu również po stronie PHP. Testy w repozytorium zatrzymują transmisję przed serwerem.
- Zweryfikować dane i obietnice zaznaczone w [przeglądzie treści](TRESCI.md), sprawdzić działanie menu, linków, polityki prywatności i podziękowań na telefonie oraz komputerze.

## 4. Przełączenie i powrót

Po akceptacji przełączyć katalog, przywrócić dostęp publiczny tylko do nowego wydania, wyczyścić pamięć podręczną hostingu i sprawdzić certyfikat, główne podstrony, formularz, adresy kanoniczne oraz `robots.txt` i `sitemap.xml`. Zgłosić nową mapę w Google Search Console i monitorować błędy 404, 5xx i dostarczanie wiadomości.

Jeśli formularz lub kluczowe strony przestaną działać, przywrócić poprzedni katalog i reguły, wyczyścić pamięć podręczną i powtórzyć testy. Zachować wiadomości z czasu przełączenia. Nie nadpisywać ich starszą kopią.
