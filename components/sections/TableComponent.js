const TableComponent = {
  template: `
		<section class="container mx-auto p-4">
			<div class="bg-white p-6 rounded-lg shadow-lg">
                <div class="bg-gray-50 p-4 rounded border border-gray-200">
                    <h2 class="text-xl font-bold mb-4 text-gray-700">Nowy zabieg</h2>
                    <form @submit.prevent="addRecord" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Rodzaj zastosowania</label>
                            <small class="block text-xs text-gray-500 mb-1">Wybierz z bazy</small>
                            <select v-model="form.applicationType" class="w-full border-gray-300 rounded-md shadow-sm">
                                <option value="" disabled>-- wybierz rodzaj --</option>
                                <option v-for="t in applicationTypesList" :key="t.name" :value="t.name">
                                    {{ t.name }}
                                </option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Środek ochrony roślin</label>
                            <small class="block text-xs text-gray-500 mb-1">Wybierz z bazy</small>
                            <select v-model="form.productName" class="w-full border-gray-300 rounded-md shadow-sm" required>
                                <option value="" disabled>-- wybierz środek --</option>
                                <option v-for="p in products" :key="p.name" :value="p.name">
                                    {{ p.name }} ({{ p.permit }})
                                </option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Czas zastosowania</label>
                            <small class="block text-xs text-gray-500 mb-1">Data i godzina</small>
                            <input type="datetime-local" v-model="form.date" class="w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Zastosowana dawka</label>
                            <small class="block text-xs text-gray-500 mb-1">kg/ha, l/ha</small>
                            <input type="text" v-model="form.dose" class="w-full border-gray-300 rounded-md shadow-sm" placeholder="np. 1.0 l/ha" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Lokalizacja / Identyfikacja</label>
                            <small class="block text-xs text-gray-500 mb-1">np. nr pola, szklarnia</small>
                            <select v-model="form.location" class="w-full border-gray-300 rounded-md shadow-sm">
                                <option value="" disabled>-- wybierz lokalizację --</option>
                                <option v-for="l in locations" :key="l.name" :value="l.name">
                                    {{ l.name }}
                                </option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Wielkość obszaru (ha)</label>
                            <small class="block text-xs text-gray-500 mb-1">lub liczba jednostek</small>
                            <input type="number" step="0.01" v-model="form.areaHa" class="w-full border-gray-300 rounded-md shadow-sm" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Uprawa</label>
                            <small class="block text-xs text-gray-500 mb-1">Nazwa uprawy</small>
                            <select v-model="form.plant" class="w-full border-gray-300 rounded-md shadow-sm" required>
                                <option value="" disabled>-- wybierz uprawę --</option>
                                <option v-for="pl in plantsList" :key="pl.name" :value="pl.name">
                                    {{ pl.name }}
                                </option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Faza BBCH</label>
                            <small class="block text-xs text-gray-500 mb-1">np. 12</small>
                            <input type="text" v-model="form.bbch" class="w-full border-gray-300 rounded-md shadow-sm" placeholder="np. 12" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1 text-gray-700">Przyczyna zastosowania</label>
                            <small class="block text-xs text-gray-500 mb-1">Wybierz z bazy</small>
                            <select v-model="form.reason" class="w-full border-gray-300 rounded-md shadow-sm">
                                <option value="" disabled>-- wybierz przyczynę --</option>
                                <option v-for="r in reasonsList" :key="r.name" :value="r.name">
                                    {{ r.name }}
                                </option>
                            </select>
                        </div>
                        <div class="md:col-span-3">
                            <label class="block text-sm font-medium mb-1 text-gray-700">Uwagi</label>
                            <input type="text" v-model="form.notes" class="w-full border-gray-300 rounded-md shadow-sm" />
                        </div>
                        <div class="md:col-span-3 flex gap-2 pt-2">
                            <button type="submit" class="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded shadow transition">Dodaj zabieg</button>
                            <button type="button" @click="resetForm" class="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow transition">Wyczyść formularz</button>
                        </div>
                    </form>
                </div>
			</div>

			<div class="bg-white p-6 rounded-lg shadow-lg mt-6">
				<div class="flex flex-wrap justify-between items-center mb-6 border-b pb-2">
					<h2 class="text-2xl font-bold">Zabiegi</h2>
					<div class="flex gap-2">
						<button @click="triggerImport" class="bg-gray-600 text-white px-4 py-2 rounded shadow hover:bg-gray-700 transition">Importuj CSV (Nadpisz)</button>
						<button @click="downloadCSV" class="bg-gray-600 text-white px-4 py-2 rounded shadow hover:bg-gray-700 transition">Eksportuj CSV</button>
						<button @click="clearAll" class="text-gray-600 hover:text-red-700 font-bold px-3 py-2 transition">Wyczyść wszystko</button>
						<input type="file" ref="fileInput" @change="handleImport" accept=".csv" class="hidden" />
					</div>
				</div>
				<div class="overflow-x-auto">
					<table class="min-w-full border border-gray-200">
						<thead class="bg-gray-100">
							<tr>
								<th class="py-2 px-4 border-b text-left text-sm font-semibold">Lp.</th>
								<th @click="sortBy('applicationType')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Rodzaj <span v-if="sortKey==='applicationType'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('productName')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Środek <span v-if="sortKey==='productName'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('date')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Data <span v-if="sortKey==='date'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('dose')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Dawka <span v-if="sortKey==='dose'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('location')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Lokalizacja <span v-if="sortKey==='location'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('areaHa')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Obszar <span v-if="sortKey==='areaHa'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('plant')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Uprawa <span v-if="sortKey==='plant'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('bbch')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">BBCH <span v-if="sortKey==='bbch'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th @click="sortBy('reason')" class="py-2 px-4 border-b text-left text-sm font-semibold cursor-pointer select-none">Przyczyna <span v-if="sortKey==='reason'">{{ sortOrder==='asc'?'▲':'▼' }}</span></th>
								<th class="py-2 px-4 border-b text-left text-sm font-semibold">Akcje</th>
							</tr>
						</thead>
						<tbody>
							<tr v-if="records.length === 0">
								<td colspan="10" class="text-center text-gray-500 py-4">Brak zapisanych zabiegów</td>
							</tr>
							<tr v-for="(r, idx) in sortedRecords" :key="r.id" class="hover:bg-gray-50">
								<template v-if="editingId === r.id">
									<td class="py-2 px-4 border-b">{{ idx + 1 }}</td>
									<td class="py-2 px-4 border-b">
                                        <select v-model="editModel.applicationType" class="w-full border-gray-300 rounded-md px-2 py-1">
                                            <option value="" disabled>-- wybierz --</option>
                                            <option v-for="t in applicationTypesList" :key="t.name" :value="t.name">
                                                {{ t.name }}
                                            </option>
                                        </select>
                                    </td>
									<td class="py-2 px-4 border-b">
										<select v-model="editModel.productName" class="w-full border-gray-300 rounded-md px-2 py-1">
											<option value="" disabled>-- wybierz środek --</option>
											<option v-for="p in products" :key="p.name" :value="p.name">
                                                {{ p.name }} ({{ p.permit }})
                                            </option>
										</select>
									</td>
									<td class="py-2 px-4 border-b"><input type="datetime-local" v-model="editModel.date" class="w-full border-gray-300 rounded-md px-2 py-1" /></td>
									<td class="py-2 px-4 border-b">
                                        <input type="text" v-model="editModel.dose" class="w-full border-gray-300 rounded-md px-2 py-1" />
									</td>
									<td class="py-2 px-4 border-b"><input type="text" v-model="editModel.location" class="w-full border-gray-300 rounded-md px-2 py-1" /></td>
									<td class="py-2 px-4 border-b"><input type="number" step="0.01" v-model="editModel.areaHa" class="w-full border-gray-300 rounded-md px-2 py-1" /></td>
									<td class="py-2 px-4 border-b">
                                        <select v-model="editModel.plant" class="w-full border-gray-300 rounded-md px-2 py-1">
                                            <option value="" disabled>-- wybierz uprawę --</option>
                                            <option v-for="pl in plantsList" :key="pl.name" :value="pl.name">
                                                {{ pl.name }}
                                            </option>
                                        </select>
                                    </td>
									<td class="py-2 px-4 border-b"><input type="text" v-model="editModel.bbch" class="w-full border-gray-300 rounded-md px-2 py-1" /></td>
									<td class="py-2 px-4 border-b">
                                        <select v-model="editModel.reason" class="w-full border-gray-300 rounded-md px-2 py-1">
                                            <option value="" disabled>-- wybierz --</option>
                                            <option v-for="r in reasonsList" :key="r.name" :value="r.name">
                                                {{ r.name }}
                                            </option>
                                        </select>
                                    </td>
									<td class="py-2 px-4 border-b">
										<div class="flex gap-2">
											<button @click="saveEdit(r.id)" class="text-green-600 hover:text-green-800 font-bold">Zapisz</button>
											<button @click="cancelEdit" class="text-gray-500 hover:text-gray-700">Anuluj</button>
										</div>
									</td>
								</template>
								<template v-else>
									<td class="py-2 px-4 border-b">{{ idx + 1 }}</td>
									<td class="py-2 px-4 border-b">{{ r.applicationType }}</td>
									<td class="py-2 px-4 border-b font-medium">
                                        {{ r.productName }}
                                        <span v-if="getDisplayPermit(r)" class="text-xs text-gray-500 block">({{ getDisplayPermit(r) }})</span>
                                    </td>
									<td class="py-2 px-4 border-b">
										{{ r.date ? r.date.replace('T', ' ') : '' }}
									</td>
									<td class="py-2 px-4 border-b">{{ r.dose }}</td>
									<td class="py-2 px-4 border-b">{{ r.location }}</td>
									<td class="py-2 px-4 border-b">{{ r.areaHa }}</td>
									<td class="py-2 px-4 border-b">{{ r.plant }}</td>
									<td class="py-2 px-4 border-b">{{ r.bbch }}</td>
									<td class="py-2 px-4 border-b">{{ r.reason }}</td>
									<td class="py-2 px-4 border-b">
										<div class="flex gap-3">
											<button @click="startEdit(r)" class="text-gray-600 hover:text-gray-900 font-bold">Edytuj</button>
											<button @click="removeRecord(r.id)" class="text-gray-400 hover:text-red-700">Usuń</button>
										</div>
									</td>
								</template>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</section>
	`,
  data() {
    return {
      records: [],
      // Sortowanie
      sortKey: "",
      sortOrder: "asc",
      form: {
        applicationType: "",
        date: new Date().toISOString().slice(0, 16),
        plant: "",
        bbch: "",
        areaHa: "",
        location: "",
        productName: "",
        productPermit: "", // Nowe pole
        dose: "",
        reason: "",
        notes: "",
      },
      editingId: null,
      editModel: {},
      products: [],
      locations: [],
      plantsList: [],
      applicationTypesList: [],
      reasonsList: [],
    };
  },
  computed: {
    sortedRecords() {
      // Tworzymy kopię, aby nie mutować oryginalnej tablicy (choć records i tak wczytujemy na nowo)
      const data = [...this.records];
      if (!this.sortKey) {
        return data; // Domyślna kolejność z serwisu (po dacie malejąco)
      }
      return data.sort((a, b) => {
        let valA = a[this.sortKey];
        let valB = b[this.sortKey];

        // Obsługa liczb
        if (this.sortKey === "areaHa") {
          valA = parseFloat(valA) || 0;
          valB = parseFloat(valB) || 0;
        } else {
          // Obsługa tekstów
          if (valA == null) valA = "";
          if (valB == null) valB = "";
          if (typeof valA === "string") valA = valA.toLowerCase();
          if (typeof valB === "string") valB = valB.toLowerCase();
        }

        if (valA < valB) return this.sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return this.sortOrder === "asc" ? 1 : -1;
        return 0;
      });
    },
  },
  methods: {
    refresh() {
      this.records = tableService.getAll();
      this.products = productService.getAll();
      this.locations = locationService.getAll();
      this.plantsList = plantService.getAll();
      this.applicationTypesList = applicationTypeService.getAll();
      this.reasonsList = reasonService.getAll();
    },
    sortBy(key) {
      if (this.sortKey === key) {
        this.sortOrder = this.sortOrder === "asc" ? "desc" : "asc";
      } else {
        this.sortKey = key;
        this.sortOrder = "asc";
      }
    },
    onProductChange(context) {
      if (context === "form") {
        const p = this.products.find((x) => x.name === this.form.productName);
        if (p) {
          this.form.productPermit = p.permit;
        } else {
          this.form.productPermit = "";
        }
      } else if (context === "edit") {
        const p = this.products.find(
          (x) => x.name === this.editModel.productName,
        );
        if (p) {
          this.editModel.productPermit = p.permit;
        }
      }
    },
    resetForm() {
      this.form = {
        applicationType: "",
        date: new Date().toISOString().slice(0, 16),
        plant: "",
        bbch: "",
        areaHa: "",
        location: "",
        productName: "",
        productPermit: "",
        dose: "",
        reason: "",
        notes: "",
      };
    },
    addRecord() {
      if (!this.form.date || !this.form.plant || !this.form.productName) {
        alert("Uzupełnij datę, roślinę i nazwę środka.");
        return;
      }
      tableService.add({ ...this.form });
      this.resetForm();
      this.refresh();
    },
    startEdit(row) {
      this.editingId = row.id;
      this.editModel = { ...row };
    },
    cancelEdit() {
      this.editingId = null;
      this.editModel = {};
    },
    saveEdit(id) {
      tableService.update(id, { ...this.editModel });
      this.cancelEdit();
      this.refresh();
    },
    removeRecord(id) {
      if (confirm("Na pewno usunąć ten zabieg?")) {
        tableService.remove(id);
        this.refresh();
      }
    },
    clearAll() {
      if (confirm("Wyczyścić wszystkie zapisane zabiegi?")) {
        tableService.clear();
        this.refresh();
      }
    },
    downloadCSV() {
      const csv = tableService.exportCSV();
      // Dodajemy BOM dla Excela
      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const now = new Date().toISOString().slice(0, 10);
      a.download = `zabiegi_${now}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },
    triggerImport() {
      this.$refs.fileInput.click();
    },
    handleImport(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        try {
          const count = tableService.importCSV(text); // Nadpisuje (zgodnie z poprzednim fixem)
          alert(`Zaimportowano ${count} zabiegów (nadpisano poprzednie).`);
          this.refresh();
        } catch (err) {
          console.error(err);
          alert("Błąd importu CSV.");
        }
        // Reset input
        event.target.value = "";
      };
      reader.readAsText(file);
    },
    getDisplayPermit(r) {
      if (r.productPermit) return r.productPermit;
      const p = this.products.find((x) => x.name === r.productName);
      return p ? p.permit : "";
    },
  },
  mounted() {
    this.refresh();
  },
};
