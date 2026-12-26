// mPrawo jazdy (license.html):
// - dane osobowe z profilu demo (generator) + parametry URL + wartości domyślne,
// - dane dokumentu z pól "prawo_*" generatora,
// - zegar, aktualizacja daty, rozwijane kategorie i przełącznik zakładek.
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
        // dane osobowe (te same domyślne wartości co w mDowodzie)
        name: 'Jan',
        surname: 'Kowalski',
        sex: 'm',
        birthday: '01.01.1990',
        birthPlace: 'Warszawa',
        pesel: '',
        // dane prawa jazdy
        prawo_kategorie: 'A, B1',
        prawo_wydania: '09.04.2010',
        prawo_waznosc: 'Bezterminowo',
        prawo_status: 'Wydany',
        prawo_numer: '03675/08/0463',
        prawo_blankiet: 'J54323422',
        prawo_organ: 'Starostwo Powiatowe w Lublinie',
        prawo_ograniczenia: '01.01, 02.01'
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

    function formatDate(parsed) {
        return String(parsed.day).padStart(2, '0') + '.' + String(parsed.month).padStart(2, '0') + '.' + parsed.year;
    }

    // --- 2. Dane osobowe na karcie ---
    var birth = parseDate(pick('birthday')) || parseDate(DEFAULTS.birthday);
    setText('licName', pick('name').toUpperCase());
    setText('licSurname', pick('surname').toUpperCase());
    setText('licBirthday', formatDate(birth));
    setText('licBirthPlace', pick('birthPlace').toUpperCase());

    var sexRaw = pick('sex').toLowerCase();
    var isWoman = sexRaw === 'k' || sexRaw.indexOf('kob') === 0;

    // PESEL: jeśli użytkownik podał 11 cyfr – pokazujemy je; w przeciwnym razie
    // wyliczamy numer demonstracyjny z daty urodzenia i płci (jak w mDowodzie).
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
    setText('licPesel', pesel);

    // Kategorie: "A, B1", "a b1", "A; B" itd. -> ["A", "B1"]
    function parseCategories(raw) {
        var tokens = String(raw || '').toUpperCase().split(/[\s,;\/]+/);
        var seen = {};
        var out = [];
        tokens.forEach(function (token) {
            var code = token.replace(/[^A-Z0-9]/g, '');
            if (!code || seen[code]) return;
            seen[code] = true;
            out.push(code);
        });
        return out;
    }

    var categoryCodes = parseCategories(pick('prawo_kategorie'));
    if (!categoryCodes.length) categoryCodes = parseCategories(DEFAULTS.prawo_kategorie);
    setText('licCategoriesCard', categoryCodes.join(', '));

    // --- 3. Dane dokumentu ---
    var issueParsed = parseDate(pick('prawo_wydania'));
    var issueText = issueParsed ? formatDate(issueParsed) : pick('prawo_wydania');

    var expiryRaw = pick('prawo_waznosc');
    var expiryParsed = null;
    var expiryText;
    if (/^bez\s*terminowo$/i.test(expiryRaw) || /^bez\s*terminu$/i.test(expiryRaw)) {
        expiryText = 'Bezterminowo';
    } else {
        expiryParsed = parseDate(expiryRaw);
        expiryText = expiryParsed ? formatDate(expiryParsed) : expiryRaw;
    }

    setText('licExpiry', expiryText);
    setText('licIssue', issueText);

    var statusText = pick('prawo_status');
    statusText = statusText.charAt(0).toUpperCase() + statusText.slice(1);
    setText('licStatus', statusText);
    var statusIsIssued = /^wydany$/i.test(statusText);
    var statusDot = document.getElementById('licStatusDot');
    if (statusDot) statusDot.classList.toggle('is-off', !statusIsIssued);

    setText('licNumber', pick('prawo_numer'));
    setText('licBlankiet', pick('prawo_blankiet'));
    setText('licOrgan', pick('prawo_organ'));

    var restrictionsRaw = pick('prawo_ograniczenia');
    var restrictionsText = /^(brak|nie|none|-+)$/i.test(restrictionsRaw) ? 'Brak' : restrictionsRaw;
    setText('licRestrictions', restrictionsText);

    // --- 4. Status ważności dokumentu (jak w mDowodzie) ---
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var expired = !!(expiryParsed && expiryParsed.date < today);
    var valid = !expired && statusIsIssued;
    var validityEl = document.getElementById('licValidity');
    if (validityEl) validityEl.classList.toggle('is-invalid', !valid);
    setText('licStatusText', valid ? 'Dokument ważny' : 'Dokument nieważny');

    // --- 5. Zdjęcie ---
    var photoEl = document.querySelector('.lic_photo');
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

    // --- 6. Ostatnia aktualizacja (ten sam mechanizm co w mDowodzie) ---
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

    // --- 7. Rozwijane kategorie ---
    var CATEGORY_DESCRIPTIONS = {
        AM: 'Uprawnia do kierowania motorowerami i lekkimi czterokołowcami o prędkości do 45 km/h.',
        A1: 'Uprawnia do kierowania motocyklami o pojemności skokowej do 125 cm³ i mocy do 11 kW.',
        A2: 'Uprawnia do kierowania motocyklami o mocy do 35 kW.',
        A: 'Uprawnia do kierowania motocyklami – wszystkie rodzaje.',
        B1: 'Uprawnia do kierowania lekkimi czterokołowcami (quadami).',
        B: 'Uprawnia do kierowania samochodami osobowymi i dostawczymi o dopuszczalnej masie całkowitej do 3,5 t.',
        BE: 'Uprawnia do kierowania pojazdami kategorii B z przyczepą.',
        C1: 'Uprawnia do kierowania samochodami ciężarowymi o masie od 3,5 t do 7,5 t.',
        C1E: 'Uprawnia do kierowania pojazdami kategorii C1 z przyczepą.',
        C: 'Uprawnia do kierowania samochodami ciężarowymi o masie powyżej 7,5 t.',
        CE: 'Uprawnia do kierowania pojazdami kategorii C z przyczepą.',
        D1: 'Uprawnia do kierowania autobusami do 17 miejsc.',
        D1E: 'Uprawnia do kierowania pojazdami kategorii D1 z przyczepą.',
        D: 'Uprawnia do kierowania autobusami powyżej 17 miejsc.',
        DE: 'Uprawnia do kierowania pojazdami kategorii D z przyczepą.',
        T: 'Uprawnia do kierowania ciągnikami rolniczymi i pojazdami wolnobieżnymi.'
    };

    function makeEl(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    // Wiersz danych dodatkowych w stylu sekcji „Twoje dodatkowe dane” z mDowodu
    function makeInfoRow(label, value, extraClass) {
        var row = makeEl('div', 'additional_grid');
        row.appendChild(makeEl('p', 'additional_title', label));
        row.appendChild(makeEl('p', 'additional_subtitle' + (extraClass ? ' ' + extraClass : ''), value));
        return row;
    }

    function buildAccordion(code, index) {
        // Ta sama struktura i klasy co rozwijana sekcja w mDowodzie (card.html)
        var acc = makeEl('div', 'bottom_holder info_holder lic_acc');
        var headId = 'licAccHead' + index;
        var bodyId = 'licAccBody' + index;

        var head = makeEl('button', 'bottom_grid lic_acc_head');
        head.type = 'button';
        head.id = headId;
        head.setAttribute('aria-expanded', 'false');
        head.setAttribute('aria-controls', bodyId);
        head.appendChild(makeEl('span', 'bottom_text lic_acc_title', 'Kategoria ' + code));

        var arrow = makeEl('img', 'action_arrow');
        arrow.src = 'assets/img/lTxuUMF.png';
        arrow.alt = '';
        arrow.setAttribute('aria-hidden', 'true');

        var body = makeEl('div', 'additional_holder lic_acc_body');
        body.id = bodyId;
        body.hidden = true;
        body.setAttribute('role', 'region');
        body.setAttribute('aria-labelledby', headId);

        var description = CATEGORY_DESCRIPTIONS[code] || ('Uprawnia do kierowania pojazdami kategorii ' + code + '.');
        body.appendChild(makeInfoRow('Opis', description, 'lic_acc_desc'));
        body.appendChild(makeInfoRow('Data wydania', issueText));
        body.appendChild(makeInfoRow('Ograniczenia', restrictionsText));

        head.addEventListener('click', function () {
            var open = !acc.classList.contains('open');
            acc.classList.toggle('open', open);
            acc.classList.toggle('unfolded', open);
            head.setAttribute('aria-expanded', open ? 'true' : 'false');
            body.hidden = !open;
        });

        acc.appendChild(head);
        acc.appendChild(arrow);
        acc.appendChild(body);
        return acc;
    }

    var categoriesEl = document.getElementById('licCategories');
    if (categoriesEl) {
        categoriesEl.textContent = '';
        categoryCodes.forEach(function (code, index) {
            categoriesEl.appendChild(buildAccordion(code, index));
        });
    }

    // --- 7b. Klawiatura dla przycisku „Wróć” (div z role="button") ---
    var backBtn = document.querySelector('.lic_back');
    if (backBtn) {
        backBtn.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                backBtn.click();
            }
        });
    }

    // --- 8. Zakładki Główne / Tymczasowe ---
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.lic_tab'));

    function activateTab(name) {
        tabs.forEach(function (tab) {
            var active = tab.getAttribute('data-tab') === name;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.tabIndex = active ? 0 : -1;
            var panel = document.getElementById(tab.getAttribute('aria-controls'));
            if (panel) panel.hidden = !active;
        });
    }

    tabs.forEach(function (tab, index) {
        tab.addEventListener('click', function () {
            activateTab(tab.getAttribute('data-tab'));
        });
        tab.addEventListener('keydown', function (event) {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return;
            event.preventDefault();
            var next = index;
            if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
            if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
            if (event.key === 'Home') next = 0;
            if (event.key === 'End') next = tabs.length - 1;
            tabs[next].focus();
            activateTab(tabs[next].getAttribute('data-tab'));
        });
    });

    // --- 9. Zegar: "Czas: HH:MM:SS DD.MM.RRRR" ---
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
