// Generator kodu QR w trybie demo – działa w całości w przeglądarce.
// Poprzednia wersja odpytywała nieistniejące endpointy /qr/generate i /qr/check.
(function () {
    'use strict';

    var LEFT_MAX = 180; // 3 minuty
    var left = 0;
    var timerId = null;
    var loading, timer, numbers, qrContainer;

    function randomSixDigit() {
        return String(Math.floor(100000 + Math.random() * 900000));
    }

    function renderQR(code) {
        if (!qrContainer) return;
        qrContainer.innerHTML = '';
        if (typeof QRCode === 'undefined') return;
        try {
            new QRCode(qrContainer, {
                text: 'DEMO|' + code + '|' + Date.now(),
                width: 220,
                height: 220,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.M
            });
        } catch (e) {
            qrContainer.textContent = 'Nie udało się wygenerować kodu QR.';
        }
    }

    function createNewCode() {
        var code = randomSixDigit();
        if (numbers) numbers.textContent = code;
        renderQR(code);
        left = LEFT_MAX;
    }

    function tick() {
        if (!loading || !timer) return;

        if (left <= 0) {
            createNewCode();
        }

        var min = Math.floor(left / 60);
        var sec = left % 60;
        timer.textContent = min === 0 ? sec + ' sek.' : min + ' min ' + sec + ' sek.';
        loading.style.width = (left / LEFT_MAX) * 100 + '%';
        left--;

        timerId = setTimeout(tick, 1000);
    }

    function init() {
        loading = document.querySelector('.loading_bar');
        timer = document.querySelector('.expire_highlight');
        numbers = document.querySelector('.numbers');
        qrContainer = document.querySelector('.qr_image');
        if (!loading || !timer || !numbers || !qrContainer) return;

        left = 0;
        tick();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
