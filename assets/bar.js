var params = new URLSearchParams(window.location.search);
var ROUTES = {
    home: 'home.html',
    services: 'services.html',
    qr: 'qr.html',
    more: 'more.html',
    moreid: 'moreid.html',
    id: 'id.html',
    shortcuts: 'shortcuts.html',
    pesel: 'pesel.html',
    scanqr: 'scanqr.html',
    showqr: 'showqr.html',
    gen: 'gen.html',
    card: 'card.html',
    license: 'license.html',
};

function sendTo(key) {
    if (key === undefined || key === null) return;
    var qs = params.toString();
    var name = String(key);
    var file = ROUTES[name] || (name.endsWith('.html') ? name : name + '.html');
    var href = file + (qs ? '?' + qs : '');
    location.href = href;
}

// Wylogowanie z wersji demo: czyści lokalną sesję i wraca na ekran logowania.
function logout() {
    try {
        localStorage.removeItem('demoAuth');
        localStorage.removeItem('demoProfile');
        localStorage.removeItem('demoPhoto');
    } catch (e) { /* ignorujemy */ }
    location.href = 'id.html';
}

function getMobileOperatingSystem() {
    var userAgent = navigator.userAgent || navigator.vendor || window.opera;

    if (/windows phone/i.test(userAgent)) {
        return 1;
    }

    if (/android/i.test(userAgent)) {
        return 2;
    }

    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        return 3;
    }

    return 4;
}

// --- Komunikaty dla funkcji, których nie ma w wersji demo ---
var toastTimer = null;
function showToast(message) {
    var toast = document.getElementById('demoToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'demoToast';
        toast.setAttribute('role', 'status');
        toast.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);' +
            'max-width:88%;width:max-content;padding:12px 18px;border-radius:14px;' +
            'background:#1f2326;color:#fff;border:1px solid rgba(75,164,254,.45);' +
            'font-family:Poppins,Arial,sans-serif;font-size:14px;line-height:1.4;text-align:center;' +
            'box-shadow:0 8px 24px rgba(0,0,0,.45);z-index:99999;pointer-events:none;' +
            'opacity:0;transition:opacity .2s ease;';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.style.opacity = '0';
    }, 2800);
}

document.addEventListener('DOMContentLoaded', function () {
    // Dolny pasek nawigacji
    document.querySelectorAll('.bottom_element_grid').forEach(function (element) {
        element.addEventListener('click', function () {
            sendTo(element.getAttribute('send'));
        });
    });

    // Android: niższy pasek (tylko jeśli pasek istnieje na stronie)
    var bottomBar = document.querySelector('.bottom_bar');
    if (getMobileOperatingSystem() === 2 && bottomBar) {
        bottomBar.style.height = '70px';
    }

    // Pasek nagłówka unoszący się po przewinięciu (dawniej assetsdiff/flow.js.pobrane)
    var slideBar = document.querySelector('.top_slide_bar');
    if (slideBar) {
        var onScroll = function () {
            var y = window.scrollY || document.documentElement.scrollTop || 0;
            slideBar.classList.toggle('top_slide_bar_open', y > 100);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // Elementy oznaczone atrybutem data-demo="komunikat"
    document.addEventListener('click', function (event) {
        var trigger = event.target && event.target.closest ? event.target.closest('[data-demo]') : null;
        if (!trigger) return;
        event.preventDefault();
        showToast(trigger.getAttribute('data-demo') || 'Ta funkcja jest niedostępna w wersji demonstracyjnej.');
    });
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        var trigger = event.target && event.target.closest ? event.target.closest('[data-demo]') : null;
        if (!trigger) return;
        event.preventDefault();
        showToast(trigger.getAttribute('data-demo') || 'Ta funkcja jest niedostępna w wersji demonstracyjnej.');
    });

    // Wiersze list (Usługi / Więcej / Pozostałe skróty) – pokaż czytelny komunikat zamiast martwego kliknięcia
    document.querySelectorAll('.service, .section-item').forEach(function (row) {
        if (row.hasAttribute('data-demo')) return;
        row.style.cursor = 'pointer';
        row.addEventListener('click', function (event) {
            if (event.target && event.target.closest && event.target.closest('a, button, [onclick], [data-demo]')) return;
            var nameEl = row.querySelector('.service_name');
            var name = nameEl ? '„' + nameEl.textContent.trim() + '”' : row.textContent.trim();
            showToast(name + ' – funkcja niedostępna w wersji demonstracyjnej.');
        });
    });
});
