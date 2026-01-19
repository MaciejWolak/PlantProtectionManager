const reasonService = {
  storageKey: "ewidencja_reasons",

  getDefaultData() {
    return [
      { name: "zwalczanie chwastów" },
      { name: "zwalczanie szkodników" },
      { name: "zwalczanie chorób" },
      { name: "desykacja" },
      { name: "regulacja wzrostu" },
    ];
  },

  getAll() {
    const data = localStorage.getItem(this.storageKey);
    if (!data) {
      const defaults = this.getDefaultData();
      this.saveAll(defaults);
      return defaults;
    }
    return JSON.parse(data);
  },

  saveAll(list) {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  },

  add(item) {
    const list = this.getAll();
    list.push(item);
    this.saveAll(list);
  },

  remove(index) {
    const list = this.getAll();
    list.splice(index, 1);
    this.saveAll(list);
  },

  exportToCSV() {
    const list = this.getAll();
    if (list.length === 0) {
      alert("Brak danych do eksportu.");
      return;
    }
    // Header
    let csvContent = "Nazwa przyczyny\n";
    // Rows
    list.forEach((item) => {
      csvContent += `${item.name}\n`;
    });

    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "baza_przyczyn.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  importFromCSV(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        try {
          const lines = text.split(/\r?\n/);
          // Skip header row if matches known header or just take all if simple
          // We assume first line is header if it contains "Nazwa"
          let startIndex = 0;
          if (lines[0] && lines[0].toLowerCase().includes("nazwa")) {
            startIndex = 1;
          }

          const newList = [];
          for (let i = startIndex; i < lines.length; i++) {
            const row = lines[i].trim();
            if (!row) continue;
            // Assuming simplified CSV with just one column for name
            // If comma exists, take first part, or just whole line
            const cols = row.split(",");
            const name = cols[0].trim();
            if (name) {
              newList.push({ name });
            }
          }

          if (newList.length > 0) {
            this.saveAll(newList);
            resolve(newList.length);
          } else {
            reject(new Error("Pusty lub niepoprawny plik CSV"));
          }
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  },
};
