# Ewidencja Zabiegów Ochrony Roślin

Prosta aplikacja typu SPA (Single Page Application) do prowadzenia ewidencji zabiegów ochrony roślin. Aplikacja działa w przeglądarce i przechowuje dane lokalnie (LocalStorage), z możliwością eksportu i importu danych do plików CSV.

## Funkcjonalności

Aplikacja składa się z kilku modułów:

1.  **Ewidencja (Główna tabela)**
    - Rejestrowanie zabiegów ochrony roślin.
    - Pola formularza zintegrowane ze słownikami (podpowiadanie danych).
    - Obsługa pól: Data, Rodzaj zastosowania, Środek, Dawka, Lokalizacja, Obszar, Uprawa, Faza BBCH, Przyczyna, Uwagi.
    - Sortowanie tabeli.
    - Eksport/Import całej ewidencji do CSV.

2.  **Słowniki (Bazy danych)**
    Dla zapewnienia spójności danych, aplikacja posiada zarządzalne słowniki:
    - **Baza Środków**: Nazwa środka, nr zezwolenia, data ważności.
    - **Baza Lokalizacji**: Nazwy pól, działek, szklarni wraz z powierzchnią.
    - **Baza Upraw**: Lista uprawianych roślin.
    - **Baza Rodzajów**: Rodzaje zastosowania (np. oprysk, rozsiew).
    - **Baza Przyczyn**: Cele zabiegu (np. zwalczanie chwastów, chorób).

3.  **Import / Eksport**
    - Każdy moduł (Ewidencja oraz słowniki) posiada własną funkcję eksportu do CSV oraz importu z CSV.
    - Import pozwala na łatwe przenoszenie danych między urządzeniami lub tworzenie kopii zapasowych.

## Technologie

- **Vue.js 3** (wersja CDN) - Framework reaktywny.
- **Tailwind CSS** (wersja CDN) - Stylowanie interfejsu.
- **LocalStorage** - Przechowywanie danych w przeglądarce.

## Uruchomienie

Aplikacja nie wymaga instalacji serwera ani kompilacji (Node.js). Wystarczy otworzyć plik `index.html` w dowolnej nowoczesnej przeglądarce internetowej (Chrome, Firefox, Edge).

1.  Pobierz pliki projektu.
2.  Kliknij dwukrotnie plik `index.html`.
3.  Aplikacja jest gotowa do działania.

## Struktura plików

- `index.html` - Główny plik wejściowy.
- `main.js` - Inicjalizacja instancji Vue.
- `style.css` - Własne style (dodatkowe do Tailwind).
- `components/` - Komponenty Vue (widoki i sekcje).
  - `header/`, `footer/` - Elementy stałe.
  - `sections/` - Widoki poszczególnych modułów (Tabela, Produkty, Lokalizacje, etc.).
- `layouts/` - Układ strony (`MainLayoutComponent.js`).
- `services/` - Logika biznesowa i obsługa danych (CRUD, LocalStorage, CSV).

## Uwagi

- Dane są przechowywane w pamięci przeglądarki. Wyczyszczenie pamięci podręcznej przeglądarki może spowodować utratę danych. Zaleca się regularny eksport do plików CSV.
