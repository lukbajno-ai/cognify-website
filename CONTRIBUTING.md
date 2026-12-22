# Prowadzenie projektu

## Od zadania do zmiany

1. Przeczytaj [plan prac](docs/PLAN.md) i sprawdź stan repozytorium przez `git status`. Zachowaj istniejące zmiany.
2. Dla każdej większej zmiany opisz cel i warunek odbioru. Pracuj na krótkiej gałęzi od aktualnego `main`, np. `feat/formularz-kontaktowy` albo `fix/menu-mobilne`.
3. Zmieniaj pliki w `src/`. Dodaj test obejmujący poprawiany przypadek. Wpisz zmiany widoczne dla odbiorcy do sekcji „W przygotowaniu” w [historii zmian](CHANGELOG.md).
4. Uruchom `npm run check` i `git diff --check`. Dla zmian wizualnych przejrzyj komputer, telefon i tryb ograniczonego ruchu. Sprawdź przewijanie w obu kierunkach oraz obsługę klawiaturą.
5. Zapisuj powiązane zmiany w oddzielnych commitach. Po wysłaniu gałęzi sprawdź jej identyfikator na GitHubie. W pull requeście podaj zakres, wyniki testów i ewentualne ograniczenia.
6. Po połączeniu zmian uaktualnij status zadania. Przy nowej wersji uzgodnij numer w `package.json`, `package-lock.json`, historii i tagu Git. Starych tagów nie przesuwaj.

## Nazewnictwo

Pisz opisy po polsku. Używaj prefiksów `feat`, `fix`, `docs`, `refactor`, `test` lub `chore`. Przykładowy commit to `fix: popraw widoczność przycisku na niskich ekranach`.

## Co trafia do repozytorium

Przechowuj kod, źródła grafik, wybrane podglądy, licencje, dokumentację i plik blokady wersji zależności. Pomijaj dane z formularzy, hasła, tokeny, prywatne eksporty, zależności, raporty testów i katalog wynikowy. Przy porównaniach używaj przykładowych danych.

## Przywrócenie wersji

Przeglądaj historię poleceniem `git log --oneline --decorate`. Polecenie `git worktree add --detach ../cognify-v3 v3.0.0` odtwarza wersję 3 w osobnym katalogu. Aby wycofać konkretną zmianę na współdzielonej gałęzi, utwórz commit za pomocą `git revert` i sprawdź wynik. Publikacja strony wymaga osobnego kroku.
