// Lokalna "brama" demonstracyjna.
// Sprawdza wyłącznie flagę w localStorage ustawioną przez stronę logowania (id.html).
// To NIE jest prawdziwe uwierzytelnianie – wszystko dzieje się w przeglądarce.
(function () {
    'use strict';

    var loggedIn = false;
    try {
        loggedIn = localStorage.getItem('demoAuth') === '1';
    } catch (e) {
        loggedIn = false;
    }

    if (!loggedIn) {
        var target = 'id.html' + (window.location.search || '');
        window.location.replace(target);
    }
})();
