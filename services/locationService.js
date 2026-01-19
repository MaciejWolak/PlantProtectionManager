const LOCATION_STORAGE_KEY = "plant_locations_db";
const BOM_LOC = "\uFEFF";

const locationService = {
  // Pobierz wszystkie lokalizacje
  getAll() {
    const data = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!data) {
      // Domyślna lista startowa
      const defaults = [
        { name: "Pole nr 1" },
        { name: "Pole nr 2" },
        { name: "Szklarnia A" },
      ];
      this.saveAll(defaults);
      return defaults;
    }
    return JSON.parse(data);
  },

  // Zapisz całą listę
  saveAll(locations) {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(locations));
  },

  // Dodaj nową lokalizację
  add(location) {
    const locations = this.getAll();
    locations.push(location);
    this.saveAll(locations);
  },

  // Usuń lokalizację po indeksie
  remove(index) {
    const locations = this.getAll();
    locations.splice(index, 1);
    this.saveAll(locations);
  },

  // Eksport do CSV
  exportToCSV() {
    const locations = this.getAll();
    const headers = ["Lokalizacja / Identyfikacja"];

    const rows = locations.map((p) => [
      `"${(p.name || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [
      headers.join(";"),
      ...rows.map((r) => r.join(";")),
    ].join("\n");

    const blob = new Blob([BOM_LOC + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "baza_lokalizacji.csv");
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
          const newLocations = dataRows.map((line) => {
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

          this.saveAll(newLocations);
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
