// Prosty serwis do zarządzania zabiegami w localStorage
// Klucz przechowywania
const TABLE_STORAGE_KEY = "plant_treatments_records";

function loadAll() {
  try {
    const raw = localStorage.getItem(TABLE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Błąd odczytu danych z localStorage", e);
    return [];
  }
}

function saveAll(list) {
  try {
    localStorage.setItem(TABLE_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Błąd zapisu danych do localStorage", e);
  }
}

function generateId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalize(rec) {
  // Wspiera starsze klucze i mapuje do nowego schematu
  return {
    id: rec.id,
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
    applicationType: rec.applicationType || "",
    date: rec.date || "",
    plant: rec.plant ?? rec.crop ?? "",
    areaHa: rec.areaHa ?? "",
    location: rec.location || "",
    productName: rec.productName ?? rec.product ?? "",
    productPermit: rec.productPermit || "", // Nowe pole
    dose: rec.dose ?? rec.dosePerHa ?? "",
    bbch: rec.bbch || "",
    reason: rec.reason ?? rec.target ?? "",
    notes: rec.notes ?? rec.note ?? "",
  };
}

const tableService = {
  // Zwraca wszystkie rekordy
  getAll() {
    return loadAll()
      .map(normalize)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  // Dodaje nowy rekord i zwraca go
  add(entry) {
    const list = loadAll();
    const record = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      // Nowy schemat
      applicationType: entry.applicationType || "",
      date: entry.date || new Date().toISOString().slice(0, 16),
      plant: entry.plant || "",
      areaHa: entry.areaHa || "",
      location: entry.location || "",
      productName: entry.productName || "",
      productPermit: entry.productPermit || "",
      dose: entry.dose || "",
      bbch: entry.bbch || "",
      reason: entry.reason || "",
      notes: entry.notes || "",
    };
    list.push(record);
    saveAll(list);
    return normalize(record);
  },

  // Aktualizuje rekord po id; zwraca zaktualizowany rekord
  update(id, patch) {
    const list = loadAll();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    // Pozwól patchować w starym lub nowym schemacie
    const patched = {
      ...list[idx],
      ...patch,
    };
    // Konsolidacja potencjalnych starych/nowych kluczy
    if (patch.crop) patched.plant = patch.crop;
    if (patch.product) patched.productName = patch.product;
    if (patch.dosePerHa) patched.dose = patch.dosePerHa;
    if (patch.phase) patched.bbch = patch.phase; // Support for legacy key if any
    if (patch.target) patched.reason = patch.target;
    if (patch.note) patched.notes = patch.note;

    const updated = { ...patched, updatedAt: new Date().toISOString() };
    list[idx] = updated;
    saveAll(list);
    return normalize(updated);
  },

  // Usuwa rekord po id
  remove(id) {
    const list = loadAll();
    const next = list.filter((r) => r.id !== id);
    saveAll(next);
    return list.length !== next.length;
  },

  // Czyści wszystkie rekordy
  clear() {
    saveAll([]);
  },

  // Eksport do CSV (string)
  exportCSV() {
    // Lp. nie jest przechowywane – generujemy numerację przy eksporcie
    const headers = [
      "Lp.",
      "Rodzaj zastosowania",
      "Środek ochrony roślin (pełna nazwa handlowa, nr zezwolenia)",
      "Czas zastosowania",
      "Zastosowana dawka (kg/ha, l/ha)",
      "Lokalizacja lub identyfikacja obszaru",
      "Wielkość obszaru lub liczba jednostek poddanych działaniu środka (ha)",
      "Uprawa lub umiejscowienie zastosowania w odniesieniu do gruntów",
      "Faza BBCH",
      "Przyczyna zastosowania środka ochrony roślin",
      "Uwagi",
    ];

    const list = this.getAll();
    const rows = list.map((r, i) => {
      // Łączenie nazwy i zezwolenia w jedną kolumnę CSV
      let productStr = r.productName || "";
      if (r.productPermit) {
        productStr += ` (${r.productPermit})`;
      }

      return [
        String(i + 1),
        r.applicationType || "",
        productStr,
        r.date ? r.date.replace("T", " ") : "",
        r.dose || "",
        r.location || "",
        r.areaHa || "",
        r.plant || "",
        r.bbch || "",
        r.reason || "",
        r.notes || "",
      ];
    });

    const esc = (val) => {
      const s = val == null ? "" : String(val);
      return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    // Dodajemy BOM (\uFEFF) dla poprawnego odczytu polskich znaków w Excelu
    return (
      "\uFEFF" +
      [headers.join(";"), ...rows.map((r) => r.map(esc).join(";"))].join("\n")
    );
  },
  // Import z CSV
  importCSV(csvText) {
    const lines = csvText.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return 0; // Brak danych

    const parseLine = (text) => {
      const row = [];
      let cur = "";
      let inQuote = false;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (inQuote) {
          if (c === '"') {
            if (i + 1 < text.length && text[i + 1] === '"') {
              cur += '"';
              i++;
            } else {
              inQuote = false;
            }
          } else {
            cur += c;
          }
        } else {
          if (c === '"') {
            inQuote = true;
          } else if (c === ";") {
            row.push(cur);
            cur = "";
          } else {
            cur += c;
          }
        }
      }
      row.push(cur);
      return row;
    };

    const newRecords = [];
    // Pomiń nagłówek (i=1)
    for (let i = 1; i < lines.length; i++) {
      const cols = parseLine(lines[i]);
      // Struktura: 0:Lp, 1:Type, 2:Product, 3:Date, 4:Dose, 5:Loc, 6:Area, 7:Plant, 8:BBCH, 9:Reason, 10:Notes
      if (cols.length < 5) continue; // Minimum danych

      const rawDate = cols[3] || "";
      // Przywrócenie formatu dla inputu type="datetime-local" (zamiana spacji na T)
      const isoDate = rawDate.trim().replace(" ", "T");

      // Próba rozdzielenia nazwy i zezwolenia (format "Nazwa (Zezwolenie)")
      let pName = cols[2] || "";
      let pPermit = "";
      // Regex: cokolwiek, spacja, nawias otwierający, cokolwiek (jako grupa), nawias zamykający, koniec stringa
      const matchPermit = pName.match(/^(.*)\s+\((.*)\)$/);
      if (matchPermit) {
        pName = matchPermit[1];
        pPermit = matchPermit[2];
      }

      const record = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        applicationType: cols[1] || "",
        productName: pName,
        productPermit: pPermit,
        date: isoDate,
        dose: cols[4] || "",
        location: cols[5] || "",
        areaHa: cols[6] || "",
        plant: cols[7] || "",
        bbch: cols[8] || "",
        reason: cols[9] || "",
        notes: cols[10] || "",
      };
      newRecords.push(record);
    }
    saveAll(newRecords);
    return newRecords.length;
  },
};
