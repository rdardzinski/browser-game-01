# Snake

Prosta gra przeglądarkowa napisana w HTML, CSS i czystym JavaScript.

Układ gry jest pełnoekranowy, bez pionowego przewijania. Plansza dopasowuje
się do dostępnej przestrzeni, a lista wyników jest dostępna na osobnym ekranie.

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
- `R` lub przycisk `Restart` - restart gry,
- na ekranach dotykowych - przyciski pod planszą.

Za każdy zjedzony owoc gracz otrzymuje 10 punktów. Gra kończy się po uderzeniu
w ścianę lub własny ogon.

## Poziomy trudności

- łatwy - `0,25×` normalnej prędkości,
- średni - `0,5×` normalnej prędkości,
- normalny - pełna prędkość `1×`.

Dziesięć najlepszych wyników jest zachowywanych lokalnie w przeglądarce.

## Testy

Uruchom zestaw kontraktów UI:

```bash
python3 -m unittest discover -s tests -p "test_*.py"
```
