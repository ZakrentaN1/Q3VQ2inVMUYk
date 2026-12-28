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

Generator (`gen.html`) zapisuje profil w `localStorage` i lokalnie przetwarza zdjęcie (canvas → JPEG w `localStorage`). Nic nie jest wysyłane do internetu. Wszystkie grafiki interfejsu są lokalne w `assets/img/`, `*_files/` i `assetsdiff/`; z sieci pobierane są tylko fonty Google (z zapasem systemowym) oraz link do Discorda. Czcionka Roboto Medium używana w nagłówkach kategorii na stronie mPrawa jazdy jest dołączona lokalnie (`assets/fonts/roboto-latin.woff2`), więc działa także offline.

## mPrawo jazdy

- Na stronie głównej (`home.html`) lista dokumentów ma postać stosu: mDowód, mPrawo jazdy i Moje pojazdy. Kolejne karty lekko nachodzą na poprzednie zaokrąglonymi rogami (17 px), dzięki czemu w miejscach łączenia nie prześwituje tło strony. Karty mDowód, mPrawo jazdy i Moje pojazdy otwierają odpowiednio `card.html`, `license.html` i `vehicle.html`.
- Sekcja **Prawo jazdy (mPrawo jazdy)** jest pierwszą częścią formularza w `gen.html`. Wszystkie jej pola są opcjonalne – puste zostaną zastąpione wartościami domyślnymi, a przycisk autouzupełniania wypełnia je tylko wtedy, gdy są puste. Pola: `prawo_kategorie`, `prawo_wydania`, `prawo_waznosc` (data lub „Bezterminowo”), `prawo_status`, `prawo_numer`, `prawo_blankiet`, `prawo_organ`, `prawo_ograniczenia`.
- Strona `license.html` ma ciemny motyw i skalę opartą na ekranie mDowodu (`card.css`: nagłówek, karta, pasek ważności, skróty, karta pól, rozwijane sekcje). `license.css` dokłada tylko zakładki „Główne”/„Tymczasowe” i drobne korekty. Strona czyta dane z parametrów adresu i `localStorage.demoProfile`. Pokazuje zegar, kartę z danymi i zdjęciem, pasek ważności („Dokument ważny”/„Dokument nieważny” na podstawie daty ważności i statusu), skróty, datę ostatniej aktualizacji z przyciskiem „Aktualizuj” oraz rozwijane kategorie (w stylu „Twoje dodatkowe dane” z mDowodu). Na wąskich ekranach (320–360 px) odstępy między skrótami są zmniejszone, żeby etykiety mieściły się w całości.
- Domyślne dane demo: Jan Kowalski, 01.01.1990, Warszawa, kategorie `A, B1`, wydanie 09.04.2010, ważność `Bezterminowo`, status `Wydany`, numer `03675/08/0463`, blankiet `J54323422`, organ `Starostwo Powiatowe w Lublinie`, ograniczenia `01.01, 02.01`. Wzór karty jest lokalną grafiką demonstracyjną (`assets/img/prawko-karta.png`).
- Flaga RP i orzeł (hologram) na karcie mDowodu i mPrawa jazdy to animowane PNG z przezroczystym tłem (`assets/img/flaga-pl.png`, `assets/img/orzel-hologram.png`) – dzięki temu nie widać prostokątnego tła na karcie. Oryginalne pliki GIF (`I7oPp72.gif`, `EbBJWYb.gif`) zostały w projekcie jako źródło.
- Nagłówki „Kategoria A” / „Kategoria B” w rozwijanych sekcjach są złożone czcionką Roboto Medium (jak na ekranie referencyjnym), reszta interfejsu pozostała przy Poppins.

## Moje pojazdy

- Karta „Moje pojazdy” na stronie głównej otwiera stronę `vehicle.html` („Szczegóły pojazdu”) – ciemny motyw i skala oparte na `card.css` (nagłówek z „Wróć”, karta, skróty, data aktualizacji, rozwijane sekcje, dolny pasek z 4 pozycjami). `vehicle.css` dokłada tylko układ karty pojazdu, skrótów i sekcji; `vehicle.js` wczytuje dane pojazdu z parametrów adresu i `localStorage.demoProfile` (te same, które zapisuje generator) i obsługuje zegar, kopiowanie numerów, rozwijanie sekcji i przycisk „Aktualizuj” (wspólny klucz `localStorage.update`).
- Sekcja **Moje pojazdy (szczegóły pojazdu)** w `gen.html` znajduje się pod sekcją prawa jazdy i zawiera dane pokazywane na stronie pojazdu: marka, model, rodzaj, numer rejestracyjny, VIN, rok produkcji, pojemność i moc silnika, liczba miejsc, polisę OC (ważna do, towarzystwo, numer polisy), badanie techniczne (data badania, ważne do, numer zaświadczenia) oraz dowód rejestracyjny (seria i numer, data wydania, organ wydający). Wszystkie pola są opcjonalne – puste oznaczają wartości demo. Pola: `veh_marka`, `veh_model`, `veh_rodzaj`, `veh_rejestracja`, `veh_vin`, `veh_rok`, `veh_pojemnosc`, `veh_moc`, `veh_miejsca`, `veh_oc_do`, `veh_oc_tu`, `veh_oc_numer`, `veh_bt_data`, `veh_bt_do`, `veh_bt_numer`, `veh_dr_seria`, `veh_dr_data`, `veh_dr_organ`.
- Przycisk **„Generuj VIN”** tworzy poprawny 17-znakowy VIN z cyfrą kontrolną (ISO 3779, bez I/O/Q): początkowe 3 znaki (WMI) zależą od marki, 10. znak od roku produkcji, a 9. znak jest wyliczany automatycznie. Przycisk **„Generuj numer polisy”** tworzy numer w formacie `OC ` + 10 cyfr. Przycisk „Wypełnij Daty Automatycznie” uzupełnia także puste pola pojazdu: datę badania technicznego ustawia na dziś, a ważność badania i polisy OC na rok od dziś (dzięki czemu karta, „Polisa OC” i „Badanie techniczne” są spójne). Generator sprawdza przy wysłaniu format VIN, poprawność dat i to, czy ważność badania jest późniejsza niż data samego badania.
- Domyślne dane demo: **BMW E46**, samochód osobowy, polisa OC (`Ubezpieczenia Demo S.A.`, `OC 1290045872`) i badanie techniczne (`0042187/2023`) ważne do `25.06.2024` (data badania `25.06.2023`), numer VIN `0123456789123456789`, numer rejestracyjny `KBR4520C`, dowód rejestracyjny `AB 123456` (wydany `25.06.2013` przez Prezydenta m.st. Warszawy), rok produkcji `2001`, `1995 cm³`, `150 KM`, `5` miejsc. Przyciski „Kopiuj” kopiują VIN i numer rejestracyjny do schowka. Rozwijane sekcje: Badanie techniczne, Polisa OC, Pozwolenie czasowe, Dowód rejestracyjny, Dane pojazdu.
- Skróty „Historia pojazdu”, „Punkty karne” i „Mandaty”, ikona pomocy oraz „Napisz e-mail” pokazują komunikat demonstracyjny (toast). Ikony skrótów to lokalne SVG (`assets/img/ikona-historia-pojazdu.svg`, `ikona-punkty-karne.svg`, `ikona-mandaty.svg`).
- Ilustracja auta (`assets/img/pojazd-bmw-e46.svg`) to autorska, neutralna grafika demonstracyjna (bok samochodu w stylu BMW E46) – można ją podmienić na własny obrazek, zachowując nazwę pliku lub zmieniając `src` w `vehicle.html`.
