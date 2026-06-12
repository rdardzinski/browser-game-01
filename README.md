# Snake

Prosta gra przeglądarkowa napisana w HTML, CSS i czystym JavaScript.

## Uruchomienie

Otwórz plik `index.html` w dowolnej nowoczesnej przeglądarce. Gra nie wymaga
instalowania zależności ani uruchamiania serwera.

Opcjonalnie uruchom lokalny serwer:

```bash
python3 -m http.server 8000
```

Następnie otwórz `http://localhost:8000`.

## Sterowanie

- strzałki lub `WASD` - zmiana kierunku,
- spacja - pauza lub wznowienie,
- na ekranach dotykowych - przyciski pod planszą.

Za każdy zjedzony owoc gracz otrzymuje 10 punktów. Gra kończy się po uderzeniu
w ścianę lub własny ogon.
