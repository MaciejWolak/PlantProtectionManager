const ReasonsComponent = {
  template: `
    <div class="bg-white p-6 rounded-lg shadow-lg">
      <h2 class="text-2xl font-bold mb-6 border-b pb-2">Baza Przyczyn Zastosowania</h2>

      <!-- Formularz dodawania -->
      <div class="mb-8 bg-gray-50 p-4 rounded border border-gray-200">
        <h3 class="text-lg font-semibold mb-3">Dodaj nową przyczynę</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label class="block text-sm font-medium mb-1">Nazwa przyczyny</label>
            <input 
              v-model="newReason.name" 
              type="text" 
              class="w-full border-gray-300 rounded-md shadow-sm"
              placeholder="np. zwalczanie chwastów"
            />
          </div>
          <div>
            <button 
              @click="addReason" 
              class="w-full bg-gray-800 text-white px-4 py-2 rounded shadow hover:bg-gray-700 transition"
              :disabled="!newReason.name"
            >
              Dodaj do bazy
            </button>
          </div>
        </div>
      </div>

      <!-- Import / Export -->
      <div class="flex flex-wrap gap-4 mb-6">
        <button 
          @click="exportCSV" 
          class="bg-gray-600 text-white px-4 py-2 rounded shadow hover:bg-gray-700 transition flex items-center"
        >
          Eksportuj CSV
        </button>
        
        <label class="bg-gray-600 text-white px-4 py-2 rounded shadow hover:bg-gray-700 transition cursor-pointer flex items-center">
          Importuj CSV (Nadpisz)
          <input type="file" ref="fileInput" @change="handleImport" class="hidden" accept=".csv" />
        </label>
      </div>

      <!-- Tabela -->
      <div class="overflow-x-auto">
        <table class="min-w-full bg-white border border-gray-200">
          <thead class="bg-gray-100">
            <tr>
              <th class="py-2 px-4 border-b text-left text-sm font-semibold">Lp.</th>
              <th class="py-2 px-4 border-b text-left text-sm font-semibold">Przyczyna</th>
              <th class="py-2 px-4 border-b text-center text-sm font-semibold">Akcje</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in reasons" :key="index" class="hover:bg-gray-50">
              <td class="py-2 px-4 border-b">{{ index + 1 }}</td>
              <td class="py-2 px-4 border-b font-medium">{{ item.name }}</td>
              <td class="py-2 px-4 border-b text-center">
                <button 
                  @click="removeReason(index)" 
                  class="text-gray-600 hover:text-red-700 font-bold"
                  title="Usuń"
                >
                  Usuń
                </button>
              </td>
            </tr>
            <tr v-if="reasons.length === 0">
              <td colspan="3" class="py-4 text-center text-gray-500">Brak pozycji w bazie. Dodaj pierwszy element.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  data() {
    return {
      reasons: [],
      newReason: {
        name: "",
      },
    };
  },
  created() {
    this.refreshList();
  },
  methods: {
    refreshList() {
      this.reasons = reasonService.getAll();
    },
    addReason() {
      if (this.newReason.name.trim()) {
        reasonService.add({
          name: this.newReason.name.trim(),
        });
        this.newReason.name = "";
        this.refreshList();
      }
    },
    removeReason(index) {
      if (confirm("Czy na pewno chcesz usunąć tę pozycję?")) {
        reasonService.remove(index);
        this.refreshList();
      }
    },
    exportCSV() {
      reasonService.exportToCSV();
    },
    async handleImport(card) {
      const file = card.target.files[0];
      if (!file) return;

      if (
        !confirm("UWAGA: Import z pliku NADPISZE obecną bazę. Kontynuować?")
      ) {
        this.$refs.fileInput.value = ""; // reset input
        return;
      }

      try {
        await reasonService.importFromCSV(file);
        this.refreshList();
        alert("Baza została zaktualizowana!");
      } catch (e) {
        alert("Błąd importu: " + e.message);
      }
      this.$refs.fileInput.value = "";
    },
  },
};
