Narzędzie to służy wyłącznie do tworzenia rekwizytów filmowych oraz materiałów o charakterze edukacyjnym. Prezentowane wzory nie są dokumentami publicznymi w rozumieniu przepisów prawa. Posługiwanie się nimi w celu uwierzytelnienia tożsamości lub oszustwa stanowi przestępstwo.

## Uruchamianie

Projekt jest w pełni statyczny (HTML/CSS/JS). Otwórz `index.html` (przekierowuje do `gen.html`) lub uruchom dowolny serwer plików, np. `python -m http.server 8000` i wejdź na `http://localhost:8000/`.

## Logowanie  

Logowanie na stronie `id.html` działa wyłącznie w przeglądarce i służy do demonstracji przepływu ekranów:

- hasło demo ustawia się w `DEMO_PASSWORD` w `assets/id.js` (obecnie wymagane jest wpisanie tego hasła; wpisz `null`, aby akceptować dowolne niepuste hasło),
- hasło nie jest nigdzie zapisywane, logowane ani wysyłane,
- poprawność hasła ustawia flagę `localStorage.demoAuth`, której pilnuje `assets/auth.js` na pozostałych stronach,
- „Wyloguj się” (strona „Więcej”) czyści sesję demo i wraca do ekranu logowania.

To nie jest prawdziwe uwierzytelnianie – projekt nie ma backendu.

## Dane i zdjęcie

Generator (`gen.html`) zapisuje profil w `localStorage` i lokalnie przetwarza zdjęcie (canvas → JPEG w `localStorage`). Nic nie jest wysyłane do internetu. Wszystkie grafiki interfejsu są lokalne w `assets/img/`, `*_files/` i `assetsdiff/`; z sieci pobierane są tylko fonty Google (z zapasem systemowym) oraz link do Discorda.

## mPrawo jazdy

- Na stronie głównej (`home.html`) lista dokumentów ma postać stosu: mDowód, Legitymacja emeryta-rencisty, mPrawo jazdy i Moje pojazdy. Kolejne karty lekko nachodzą na poprzednie zaokrąglonymi rogami (17 px), dzięki czemu w miejscach łączenia nie prześwituje tło strony. Legitymacja i Moje pojazdy to elementy demonstracyjne (pokazują komunikat zamiast otwierać stronę).
- Sekcja **Prawo jazdy (mPrawo jazdy)** jest pierwszą częścią formularza w `gen.html`. Wszystkie jej pola są opcjonalne – puste zostaną zastąpione wartościami domyślnymi, a przycisk autouzupełniania wypełnia je tylko wtedy, gdy są puste. Pola: `prawo_kategorie`, `prawo_wydania`, `prawo_waznosc` (data lub „Bezterminowo”), `prawo_status`, `prawo_numer`, `prawo_blankiet`, `prawo_organ`, `prawo_ograniczenia`.
- Strona `license.html` ma ciemny motyw i skalę opartą na ekranie mDowodu (`card.css`: nagłówek, karta, pasek ważności, skróty, karta pól, rozwijane sekcje). `license.css` dokłada tylko zakładki „Główne”/„Tymczasowe” i drobne korekty. Strona czyta dane z parametrów adresu i `localStorage.demoProfile`. Pokazuje zegar, kartę z danymi i zdjęciem, pasek ważności („Dokument ważny”/„Dokument nieważny” na podstawie daty ważności i statusu), skróty, datę ostatniej aktualizacji z przyciskiem „Aktualizuj” oraz rozwijane kategorie (w stylu „Twoje dodatkowe dane” z mDowodu). Na wąskich ekranach (320–360 px) odstępy między skrótami są zmniejszone, żeby etykiety mieściły się w całości.
- Domyślne dane demo: Jan Kowalski, 01.01.1990, Warszawa, kategorie `A, B1`, wydanie 09.04.2010, ważność `Bezterminowo`, status `Wydany`, numer `03675/08/0463`, blankiet `J54323422`, organ `Starostwo Powiatowe w Lublinie`, ograniczenia `01.01, 02.01`. Wzór karty jest lokalną grafiką demonstracyjną (`assets/img/prawko-karta.png`).
