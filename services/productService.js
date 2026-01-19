const STORAGE_KEY = "plant_products_db";
const BOM = "\uFEFF"; // Byte Order Mark dla Excela

const productService = {
  // Pobierz wszystkie środki
  getAll() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      // Domyślna lista startowa, jeśli baza jest pusta
      const defaults = [
        { name: "Miedzian 50 WP", permit: "R-33/2021" },
        { name: "Roundup Flex 480", permit: "R-11/2019" },
        { name: "Decis Mega 50 EW", permit: "R-5/2018" },
      ];
      this.saveAll(defaults);
      return defaults;
    }
    return JSON.parse(data);
  },

  // Zapisz całą listę
  saveAll(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  },

  // Dodaj nowy środek
  add(product) {
    const products = this.getAll();
    products.push(product);
    this.saveAll(products);
  },

  // Usuń środek po indeksie
  remove(index) {
    const products = this.getAll();
    products.splice(index, 1);
    this.saveAll(products);
  },

  // Eksport do CSV
  exportToCSV() {
    const products = this.getAll();
    const headers = ["Nazwa środka", "Nr zezwolenia"];

    const rows = products.map((p) => [
      // Zabezpieczenie średników i cudzysłowów
      `"${(p.name || "").replace(/"/g, '""')}"`,
      `"${(p.permit || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [
      headers.join(";"),
      ...rows.map((r) => r.join(";")),
    ].join("\n");

    const blob = new Blob([BOM + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "baza_srodkow.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // Import z CSV (nadpisuje istniejące)
  async importFromCSV(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          const lines = text
            .split(/\r?\n/)
            .filter((line) => line.trim() !== "");

          if (lines.length < 2) {
            throw new Error("Plik jest pusty lub nie zawiera danych.");
          }

          // Pomijamy nagłówek (pierwsza linia)
          const dataRows = lines.slice(1);
          const newProducts = dataRows.map((line) => {
            // Prosty parser CSV uwzględniający średniki w cudzysłowach
            // Zakładamy format: "Nazwa";"Nr"
            // Lub standardowy split po średniku jeśli brak cudzysłowów, ale tu trzymamy się konwencji z exportu.
            // Dla uproszczenia użyjemy regexa lub split(";") z czyszczeniem cudzysłowów

            const cols = line.split(";");
            // Usuwamy otaczające cudzysłowy i podwójne cudzysłowy w środku
            const clean = (val) => {
              if (!val) return "";
              let s = val.trim();
              if (s.startsWith('"') && s.endsWith('"')) {
                s = s.substring(1, s.length - 1);
              }
              return s.replace(/""/g, '"');
            };

            // Oczekujemy min. 2 kolumn: Nazwa, Nr zezwolenia
            return {
              name: clean(cols[0]),
              permit: clean(cols[1]),
            };
          });

          this.saveAll(newProducts);
          resolve(newProducts);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file, "UTF-8");
    });
  },
};
