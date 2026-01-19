const APP_TYPE_STORAGE_KEY = "app_type_db";
const BOM_APP_TYPE = "\uFEFF";

const applicationTypeService = {
  // Pobierz wszystkie rodzaje
  getAll() {
    const data = localStorage.getItem(APP_TYPE_STORAGE_KEY);
    if (!data) {
      // Domyślna lista startowa
      const defaults = [
        { name: "pole - oprysk" },
        { name: "pole - rozsiew" },
        { name: "szklarnia - zamgławianie" },
        { name: "szklarnia - podlewanie" },
      ];
      this.saveAll(defaults);
      return defaults;
    }
    return JSON.parse(data);
  },

  // Zapisz całą listę
  saveAll(types) {
    localStorage.setItem(APP_TYPE_STORAGE_KEY, JSON.stringify(types));
  },

  // Dodaj nowy rodzaj
  add(type) {
    const types = this.getAll();
    types.push(type);
    this.saveAll(types);
  },

  // Usuń rodzaj po indeksie
  remove(index) {
    const types = this.getAll();
    types.splice(index, 1);
    this.saveAll(types);
  },

  // Eksport do CSV
  exportToCSV() {
    const types = this.getAll();
    const headers = ["Rodzaj zastosowania"];

    const rows = types.map((p) => [`"${(p.name || "").replace(/"/g, '""')}"`]);

    const csvContent = [
      headers.join(";"),
      ...rows.map((r) => r.join(";")),
    ].join("\n");

    const blob = new Blob([BOM_APP_TYPE + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "baza_rodzajow.csv");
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
          const newTypes = dataRows.map((line) => {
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

          this.saveAll(newTypes);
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
