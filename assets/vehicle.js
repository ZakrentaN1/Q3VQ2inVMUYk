// Moje pojazdy – „Szczegóły pojazdu” (vehicle.html):
// - dane pojazdu (marka, model, VIN, polisa OC, badanie techniczne, dowód rejestracyjny)
//   z parametrów URL lub profilu demo (generator) + wartości domyślne,
// - zegar, rozwijane sekcje, kopiowanie numeru VIN i numeru rejestracyjnego,
// - data ostatniej aktualizacji (ten sam mechanizm co w mDowodzie i mPrawie jazdy),
// - obsługa klawiatury dla przycisku „Wróć”.
(function () {
    'use strict';

    // --- 0. Dane pojazdu: parametry URL + profil demo (generator) + wartości domyślne ---
    var searchParams = new URLSearchParams(window.location.search);
    var paramsData = {};
    searchParams.forEach(function (value, key) {
        paramsData[key] = value;
    });

    var storedProfile = {};
    try {
        storedProfile = JSON.parse(localStorage.getItem('demoProfile') || '{}') || {};
    } catch (e) {
        storedProfile = {};
    }

    // Parametry z adresu mają pierwszeństwo przed profilem z sesji (jak w mPrawie jazdy).
    var vehicleData = Object.assign({}, storedProfile, paramsData);

    // Puste pole w generatorze = wartość demonstracyjna (z ekranu referencyjnego).
    var VEH_DEFAULTS = {
        veh_marka: 'BMW',
        veh_model: 'E46',
        veh_rodzaj: 'Samochód osobowy',
        veh_rejestracja: 'KBR4520C',
        veh_vin: '0123456789123456789',
        veh_rok: '2001',
        veh_pojemnosc: '1995',
        veh_moc: '150',
        veh_miejsca: '5',
        veh_oc_do: '25.06.2024',
        veh_oc_tu: 'Ubezpieczenia Demo S.A.',
        veh_oc_numer: 'OC 1290045872',
        veh_bt_data: '25.06.2023',
        veh_bt_do: '25.06.2024',
        veh_bt_numer: '0042187/2023',
        veh_dr_seria: 'AB 123456',
        veh_dr_data: '25.06.2013',
        veh_dr_organ: 'Prezydent m.st. Warszawy'
    };

    function pickVehicle(key) {
        var value = vehicleData[key];
        if (value !== undefined && value !== null && String(value).replace(/\s+/g, ' ').trim() !== '') {
            return String(value).replace(/\s+/g, ' ').trim();
        }
        return VEH_DEFAULTS[key] || '';
    }

    function setText(id, value) {
        var el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    // Daty: DD.MM.RRRR oraz YYYY-MM-DD (np. z parametrów) -> zawsze DD.MM.RRRR
    function parseVehicleDate(value) {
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
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
        return String(day).padStart(2, '0') + '.' + String(month).padStart(2, '0') + '.' + year;
    }

    function pickVehicleDate(key) {
        var raw = pickVehicle(key);
        return parseVehicleDate(raw) || raw;
    }

    // "1995" -> "1995 cm³", ale "1995 cm³" zostawiamy bez podwajania jednostki
    function withUnit(value, unit) {
        return /[a-ząćęłńóśźż]/i.test(value) ? value : (value + ' ' + unit).trim();
    }

    // Karta pojazdu, „Polisa OC”, „Badanie techniczne”, „Dowód rejestracyjny” i „Dane pojazdu”
    // korzystają z tych samych wartości – dzięki temu wszystko się zgadza.
    var vehMake = pickVehicle('veh_marka');
    var vehModel = pickVehicle('veh_model');
    var vehBodyType = pickVehicle('veh_rodzaj');
    var vehDisplayName = (vehMake + ' ' + vehModel).trim() || (VEH_DEFAULTS.veh_marka + ' ' + VEH_DEFAULTS.veh_model);
    var vehOcUntil = pickVehicleDate('veh_oc_do');
    var vehInspectionUntil = pickVehicleDate('veh_bt_do');

    setText('vehName', vehDisplayName);
    setText('vehType', vehBodyType);
    setText('vehMake', vehMake);
    setText('vehModel', vehModel);
    setText('vehBodyType', vehBodyType);
    setText('vehYear', pickVehicle('veh_rok'));
    setText('vehEngineCap', withUnit(pickVehicle('veh_pojemnosc'), 'cm³'));
    setText('vehPower', withUnit(pickVehicle('veh_moc'), 'KM'));
    setText('vehSeats', pickVehicle('veh_miejsca'));
    setText('vehOcUntil', vehOcUntil);
    setText('vehOcValidUntil', vehOcUntil);
    setText('vehOcInsurer', pickVehicle('veh_oc_tu'));
    setText('vehOcNumber', pickVehicle('veh_oc_numer'));
    setText('vehInspectionUntil', vehInspectionUntil);
    setText('vehBtUntil', vehInspectionUntil);
    setText('vehBtDate', pickVehicleDate('veh_bt_data'));
    setText('vehBtNumber', pickVehicle('veh_bt_numer'));
    setText('vehDrSeries', pickVehicle('veh_dr_seria'));
    setText('vehDrIssue', pickVehicleDate('veh_dr_data'));
    setText('vehDrOrgan', pickVehicle('veh_dr_organ'));
    setText('vehVin', pickVehicle('veh_vin').toUpperCase());
    setText('vehReg', pickVehicle('veh_rejestracja').toUpperCase());

    var carImg = document.querySelector('.veh_car');
    if (carImg) carImg.alt = vehDisplayName + ' – ilustracja pojazdu';

    // --- 1. Ostatnia aktualizacja (jak w card.js / license.js) ---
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
            if (typeof showToast === 'function') showToast('Dane zaktualizowane (demo).');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // --- 2. Rozwijane sekcje (Badanie techniczne, Polisa OC, ...) ---
    document.querySelectorAll('.veh_acc_head').forEach(function (head) {
        head.addEventListener('click', function () {
            var acc = head.closest('.veh_acc');
            if (!acc) return;
            var body = document.getElementById(head.getAttribute('aria-controls'));
            var open = !acc.classList.contains('open');
            acc.classList.toggle('open', open);
            acc.classList.toggle('unfolded', open);
            head.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (body) body.hidden = !open;
        });
    });

    // --- 3. Kopiowanie (numer VIN, numer rejestracyjny) ---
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

    document.querySelectorAll('.veh_copy[data-copy-target]').forEach(function (button) {
        button.addEventListener('click', function (event) {
            event.preventDefault();
            var target = document.getElementById(button.getAttribute('data-copy-target'));
            if (target) copyText(target.textContent.trim(), button);
        });
    });

    // --- 4. Klawiatura dla przycisku „Wróć” (div z role="button") ---
    var backBtn = document.querySelector('.veh_back');
    if (backBtn) {
        backBtn.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                backBtn.click();
            }
        });
    }

    // --- 5. Zegar: "Czas: HH:MM:SS DD.MM.RRRR" ---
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
