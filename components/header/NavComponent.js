const NavComponent = {
  template: `
    <nav class="bg-gray-800 text-white p-4 fixed w-full top-0 left-0 z-10 shadow-md">
      <div class="container mx-auto flex justify-between items-center flex-wrap">
        <div class="text-xl md:text-2xl font-bold">Ewidencja Zabiegów ŚOR</div>
        
        <!-- Hamburger Button -->
        <button 
          @click="toggleMenu" 
          class="md:hidden text-gray-300 hover:text-white focus:outline-none p-2 border border-gray-600 rounded"
        >
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path v-if="!isOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- Menu Links -->
        <ul 
          :class="[
            'w-full md:w-auto md:flex md:space-x-4',
            isOpen ? 'block mt-4 border-t border-gray-700 pt-4' : 'hidden'
          ]"
        >
          <li class="mb-2 md:mb-0">
            <button 
              @click="navigate('ewidencja')" 
              class="block w-full text-left md:inline-block hover:text-gray-300 font-semibold px-3 py-1 rounded transition"
            >
              Ewidencja
            </button>
          </li>
          <li>
            <button 
              @click="navigate('produkty')" 
              class="block w-full text-left md:inline-block hover:text-gray-300 font-semibold px-3 py-1 rounded transition"
            >
              Baza Środków
            </button>
          </li>
          <li>
            <button 
              @click="navigate('lokalizacje')" 
              class="block w-full text-left md:inline-block hover:text-gray-300 font-semibold px-3 py-1 rounded transition"
            >
              Baza Lokalizacji
            </button>
          </li>
          <li>
            <button 
              @click="navigate('uprawy')" 
              class="block w-full text-left md:inline-block hover:text-gray-300 font-semibold px-3 py-1 rounded transition"
            >
              Baza Upraw
            </button>
          </li>
          <li>
            <button 
              @click="navigate('rodzaje')" 
              class="block w-full text-left md:inline-block hover:text-gray-300 font-semibold px-3 py-1 rounded transition"
            >
              Baza Rodzajów
            </button>
          </li>
          <li>
            <button 
              @click="navigate('przyczyny')" 
              class="block w-full text-left md:inline-block hover:text-gray-300 font-semibold px-3 py-1 rounded transition"
            >
              Baza Przyczyn
            </button>
          </li>
        </ul>
      </div>
    </nav>
  `,
  data() {
    return {
      isOpen: false,
    };
  },
  methods: {
    toggleMenu() {
      this.isOpen = !this.isOpen;
    },
    navigate(view) {
      this.$emit("navigate", view);
      this.isOpen = false; // Zamknij menu po kliknięciu
    },
  },
};
