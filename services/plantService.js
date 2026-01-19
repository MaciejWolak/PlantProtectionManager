const PLANT_STORAGE_KEY = "plant_db";
const BOM_PLANT = "\uFEFF";

const plantService = {
  // Pobierz wszystkie uprawy
  getAll() {
    const data = localStorage.getItem(PLANT_STORAGE_KEY);
    if (!data) {
      // Domyślna lista startowa
      const defaults = [
        { name: "Pszenica ozima" },
        { name: "Rzepak ozimy" },
        { name: "Kukurydza" },
        { name: "Burak cukrowy" },
      ];
      this.saveAll(defaults);
      return defaults;
    }
    return JSON.parse(data);
  },

  // Zapisz całą listę
  saveAll(plants) {
    localStorage.setItem(PLANT_STORAGE_KEY, JSON.stringify(plants));
  },

  // Dodaj nową uprawę
  add(plant) {
    const plants = this.getAll();
    plants.push(plant);
    this.saveAll(plants);
  },

  // Usuń uprawę po indeksie
  remove(index) {
    const plants = this.getAll();
    plants.splice(index, 1);
    this.saveAll(plants);
  },

  // Eksport do CSV
  exportToCSV() {
    const plants = this.getAll();
    const headers = ["Nazwa uprawy"];

    const rows = plants.map((p) => [`"${(p.name || "").replace(/"/g, '""')}"`]);

    const csvContent = [
      headers.join(";"),
      ...rows.map((r) => r.join(";")),
    ].join("\n");

    const blob = new Blob([BOM_PLANT + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "baza_upraw.csv");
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

          const dataRows = lines.slice(1);
          const newPlants = dataRows.map((line) => {
            const cols = line.split(";");
            const clean = (val) => {
              if (!val) return "";
              let s = val.trim();
              if (s.startsWith('"') && s.endsWith('"')) {
                s = s.substring(1, s.length - 1);
              }
              return s.replace(/""/g, '"');
            };

            return {
              name: cols[0] ? clean(cols[0]) : "",
            };
          });

          this.saveAll(newPlants);
          resolve();
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Błąd odczytu pliku"));
      reader.readAsText(file, "UTF-8");
    });
  },
};
