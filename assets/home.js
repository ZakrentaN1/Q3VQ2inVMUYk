// Strona główna: nawigacja, toast i obsługa przycisków są w assets/bar.js.
// Ten plik dodaje tylko obsługę klawiatury dla klikalnych kart dokumentów.

// Karty z atrybutem onclick (mDowód, mPrawo jazdy) otwierają się także Enterem i spacją.
// Karty z data-demo są obsługiwane klawiaturowo w assets/bar.js.
document.querySelectorAll('.stack .card[onclick]').forEach(function (card) {
    card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            card.click();
        }
    });
});
