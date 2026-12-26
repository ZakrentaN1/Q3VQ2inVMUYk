// Logowanie demonstracyjne (front-end only).
// Hasło nie jest nigdzie wysyłane, zapisywane ani logowane.
(function () {
    'use strict';

    var params = new URLSearchParams(window.location.search);
    var input = document.querySelector('.password_input');
    var eye = document.querySelector('.eye');
    var loginBtn = document.querySelector('.login');
    var forgot = document.querySelector('.forgot_password');
    var errorEl = document.querySelector('.login_error');
    var welcomeEl = document.querySelector('.welcome');

    // Ustaw konkretne hasło demo (np. 'demo1234'), aby je wymusić,
    // albo zostaw null = w trybie rekwizytu akceptowane jest dowolne niepuste hasło.
    var DEMO_PASSWORD = "X257ND";

    // Powitanie zależne od godziny
    if (welcomeEl) {
        var hour = new Date().getHours();
        welcomeEl.textContent = hour >= 18 ? 'Dobry wieczór!' : 'Dzień dobry!';
    }

    function showError(message) {
        if (errorEl) errorEl.textContent = message;
        input.setAttribute('aria-invalid', 'true');
        input.classList.add('password_input_error');
    }

    function clearError() {
        if (errorEl) errorEl.textContent = '';
        input.removeAttribute('aria-invalid');
        input.classList.remove('password_input_error');
    }

    // Główna funkcja logowania
    function login() {
        var password = input.value;

        if (!password || password.trim() === '') {
            showError('Wpisz hasło, aby się zalogować.');
            input.focus();
            return false;
        }

        if (DEMO_PASSWORD !== null && password !== DEMO_PASSWORD) {
            showError('Nieprawidłowe hasło (Pytaj własciciela krzywy chuju).');
            input.select();
            return false;
        }

        // Hasło NIE jest zapisywane ani wysyłane – ustawiamy tylko flagę sesji demo.
        try {
            localStorage.setItem('demoAuth', '1');
            if (localStorage.getItem('demoAuth') !== '1') throw new Error('storage');
        } catch (e) {
            showError('Nie można rozpocząć sesji demo – przeglądarka blokuje pamięć sesji.');
            return false;
        }

        input.value = '';
        var qs = params.toString();
        window.location.href = 'home.html' + (qs ? '?' + qs : '');
        return true;
    }

    loginBtn.addEventListener('click', function (event) {
        event.preventDefault();
        login();
    });

    loginBtn.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            login();
        }
    });

    input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            login();
        }
    });

    input.addEventListener('input', clearError);

    // Pokaż / ukryj hasło (natywny type="password" zamiast ręcznego maskowania)
    eye.addEventListener('click', function () {
        var isText = input.type === 'text';
        input.type = isText ? 'password' : 'text';
        var visible = input.type === 'text';
        eye.classList.toggle('eye_close', visible);
        eye.setAttribute('aria-pressed', String(visible));
        eye.setAttribute('aria-label', visible ? 'Ukryj hasło' : 'Pokaż hasło');
        input.focus();
    });

    eye.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            eye.click();
        }
    });

    if (forgot) {
        forgot.addEventListener('click', function () {
            forgot.textContent = 'Nie znasz hasla?: too bad for you licz na szczescie i kliknij „Zaloguj się”.';
            forgot.classList.add('forgot_hint');
            input.focus();
        });
    }
})();
