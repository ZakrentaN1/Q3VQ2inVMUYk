// Wspólny skrypt dla card.html (mDowód) i moreid.html (Dane dowodu osobistego).
// Wszystkie elementy są sprawdzane przed użyciem, więc brak danego fragmentu
// na stronie nie przerywa już działania pozostałych funkcji.
(function () {
    'use strict';

    // --- 1. Dane: parametry URL + zapisany profil demo + wartości domyślne ---
    var params = new URLSearchParams(window.location.search);
    var paramsData = {};
    params.forEach(function (value, key) {
        paramsData[key] = value;
    });

    var storedProfile = {};
    try {
        storedProfile = JSON.parse(localStorage.getItem('demoProfile') || '{}') || {};
    } catch (e) {
        storedProfile = {};
    }

    // Parametry z adresu mają pierwszeństwo przed profilem z sesji.
    var data = Object.assign({}, storedProfile, paramsData);

    var DEFAULTS = {
        name: 'Jan',
        surname: 'Kowalski',
        nationality: 'POLSKIE',
        birthday: '01.01.1990',
        familyName: 'Kowalski',
        sex: 'm',
        fathersFamilyName: 'Kowalski',
        mothersFamilyName: 'Nowak',
        birthPlace: 'Warszawa',
        countryOfBirth: 'Polska',
        adress1: 'ul. Przykładowa 1',
        adress2: '00-001',
        city: 'Warszawa',
        pesel: '',
        mdow_series: 'MWYC 00000',
        issue_date: '14.07.2023',
        expiry_date: '14.07.2028',
        father_name: 'Maciej',
        mother_name: 'Ewa'
    };

    function pick(key) {
        var value = data[key];
        if (value !== undefined && value !== null && String(value).trim() !== '') {
            return String(value).trim();
        }
        return DEFAULTS[key] || '';
    }

    function setText(id, value) {
        var el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    // Obsługa dat w formatach DD.MM.RRRR oraz YYYY-MM-DD (z input type="date")
    function parseDate(value) {
        if (!value) return null;
        var iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        var day, month, year;
        if (iso) {
            year = parseInt(iso[1], 10);
            month = parseInt(iso[2], 10);
            day = parseInt(iso[3], 10);
        } else {
            var pl = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value);
            if (!pl) return null;
            day = parseInt(pl[1], 10);
            month = parseInt(pl[2], 10);
            year = parseInt(pl[3], 10);
        }
        var date = new Date(year, month - 1, day);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
            return null;
        }
        return { day: day, month: month, year: year, date: date };
    }

    // --- 2. Wypełnianie danych mDowodu ---
    var dateOptions = { year: 'numeric', month: 'numeric', day: '2-digit' };
    var birth = parseDate(pick('birthday')) || parseDate(DEFAULTS.birthday);

    setText('birthday', birth.date.toLocaleDateString('pl-PL', dateOptions));
    setText('name', pick('name').toUpperCase());
    setText('surname', pick('surname').toUpperCase());
    setText('nationality', pick('nationality').toUpperCase());
    setText('familyName', pick('familyName'));
    setText('fathersFamilyName', pick('fathersFamilyName'));
    setText('mothersFamilyName', pick('mothersFamilyName'));
    setText('birthPlace', pick('birthPlace'));
    setText('countryOfBirth', pick('countryOfBirth'));

    var sexRaw = pick('sex').toLowerCase();
    var isWoman = sexRaw === 'k' || sexRaw.indexOf('kob') === 0;
    var sexLabel = isWoman ? 'Kobieta' : 'Mężczyzna';
    setText('sex', sexLabel);

    // Adres – budowany bezpiecznie przez textContent (bez wstrzykiwania HTML)
    var adressEl = document.getElementById('adress');
    if (adressEl) {
        var line1 = pick('adress1');
        var line2 = (pick('adress2') + ' ' + pick('city')).trim();
        if (line1.toLowerCase().indexOf('ul.') !== 0) line1 = 'ul. ' + line1;
        adressEl.textContent = '';
        adressEl.appendChild(document.createTextNode(line1));
        adressEl.appendChild(document.createElement('br'));
        adressEl.appendChild(document.createTextNode(line2));
    }

    // PESEL: jeśli użytkownik podał 11 cyfr – pokazujemy je; w przeciwnym razie
    // wyliczamy numer demonstracyjny z daty urodzenia i płci (jak w oryginale).
    var pesel = pick('pesel');
    if (!/^\d{11}$/.test(pesel)) {
        var peselMonth = birth.month;
        if (birth.year >= 2000) peselMonth += 20;
        var yy = String(birth.year).slice(-2);
        var mm = String(peselMonth).padStart(2, '0');
        var dd = String(birth.day).padStart(2, '0');
        var later = isWoman ? '0382' : '0295';
        pesel = yy + mm + dd + later + '7';
    }
    setText('pesel', pesel);

    // Dane z formularza generatora (wcześniej były zaszyte na sztywno w card.html)
    setText('mdowSeries', pick('mdow_series') || pick('seriesAndNumber'));
    setText('expiryDate', pick('expiry_date'));
    setText('issueDate', pick('issue_date'));
    setText('fatherName', pick('father_name'));
    setText('motherName', pick('mother_name'));

    // --- 3. Zdjęcie ---
    var photoEl = document.querySelector('.id_own_image');
    if (photoEl) {
        var photo = '';
        try {
            photo = localStorage.getItem('demoPhoto') || '';
        } catch (e) { /* ignorujemy */ }

        if (!photo && typeof data.image === 'string') photo = data.image;

        // Akceptujemy tylko bezpieczne źródła obrazka
        if (!/^(data:image\/(png|jpe?g|webp|gif);base64,|assets\/|https:\/\/)/i.test(photo)) {
            photo = 'assets/img/photo-placeholder.svg';
        }
        photoEl.style.backgroundImage = 'url("' + photo.replace(/"/g, '%22') + '")';
    }

    // --- 4. Data zameldowania   ---
    // Najpierw data z generatora (home_date), potem zapamiętana losowa data demo.
    var homeDateEl = document.querySelector('.home_date');
    if (homeDateEl) {
        var homeValue = pick('home_date');
        var storedHome = null;
        try {
            storedHome = localStorage.getItem('homeDate');
        } catch (e) { /* ignorujemy */ }

        if (homeValue) {
            // Przekonwertuj DD.MM.RRRR na format zgodny z pozostałymi datami na stronie
            var parsedHome = parseDate(homeValue);
            storedHome = parsedHome
                ? parsedHome.date.toLocaleDateString('pl-PL', dateOptions)
                : homeValue;
        } else if (!storedHome) {
            var homeDate = new Date(
                2012 + Math.floor(Math.random() * 8),
                Math.floor(Math.random() * 12),
                1 + Math.floor(Math.random() * 25)
            );
            storedHome = homeDate.toLocaleDateString('pl-PL', dateOptions);
            try { localStorage.setItem('homeDate', storedHome); } catch (e) { /* ignorujemy */ }
        }
        homeDateEl.textContent = storedHome;
    }

    // --- 5. Ostatnia aktualizacja ---
    var updateValues = document.querySelectorAll('.bottom_update_value');
    function currentDateString() {
        return new Date().toLocaleDateString('pl-PL', { year: 'numeric', month: '2-digit', day: '2-digit' });
    }
    function renderUpdate(value) {
        updateValues.forEach(function (el) { el.textContent = value; });
    }

    var savedUpdate = null;
    try { savedUpdate = localStorage.getItem('update'); } catch (e) { /* ignorujemy */ }
    if (!savedUpdate) {
        savedUpdate = '21.05.2025';
        try { localStorage.setItem('update', savedUpdate); } catch (e) { /* ignorujemy */ }
    }
    renderUpdate(savedUpdate);

    document.querySelectorAll('.update').forEach(function (button) {
        button.addEventListener('click', function () {
            var now = currentDateString();
            try { localStorage.setItem('update', now); } catch (e) { /* ignorujemy */ }
            renderUpdate(now);
            if (typeof showToast === 'function') showToast('Dane zaktualizowane  .');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // --- 6. Rozwijanie sekcji "Twoje dodatkowe dane" ---
    document.querySelectorAll('.info_holder').forEach(function (holder) {
        holder.addEventListener('click', function (event) {
            if (event.target && event.target.closest && event.target.closest('button, a')) return;
            holder.classList.toggle('unfolded');
        });
    });

    // --- 7. Kopiowanie (Seria i numer) ---
    function copyText(text, button) {
        function finish(ok) {
            if (ok) {
                if (!button.dataset.originalLabel) button.dataset.originalLabel = button.textContent;
                button.textContent = 'Skopiowano';
                setTimeout(function () { button.textContent = button.dataset.originalLabel; }, 1500);
            } else if (typeof showToast === 'function') {
                showToast('Nie udało się skopiować – zaznacz numer ręcznie.');
            }
        }

        function fallback() {
            try {
                var area = document.createElement('textarea');
                area.value = text;
                area.setAttribute('readonly', '');
                area.style.position = 'fixed';
                area.style.opacity = '0';
                document.body.appendChild(area);
                area.select();
                var ok = document.execCommand('copy');
                document.body.removeChild(area);
                finish(ok);
            } catch (e) {
                finish(false);
            }
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { finish(true); }, fallback);
        } else {
            fallback();
        }
    }

    document.querySelectorAll('[data-copy-target]').forEach(function (button) {
        button.addEventListener('click', function (event) {
            event.preventDefault();
            var target = document.getElementById(button.getAttribute('data-copy-target'));
            if (target) copyText(target.textContent.trim(), button);
        });
    });

    // --- 8. Zegar (tylko card.html ma element #time) ---
    var timeEl = document.getElementById('time');
    if (timeEl) {
        var timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        var clockDate = { year: 'numeric', month: '2-digit', day: '2-digit' };
        (function tick() {
            var now = new Date();
            timeEl.textContent = 'Czas: ' + now.toLocaleTimeString('pl-PL', timeOptions) + ' ' + now.toLocaleDateString('pl-PL', clockDate);
            setTimeout(tick, 1000);
        })();
    }
})();
