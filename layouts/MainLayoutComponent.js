const MainLayoutComponent = {
  template: `
    <!-- Navigation -->
    <nav-component @navigate="navigate"></nav-component>

    <!-- Main Content -->
    <main class="pt-16 flex-grow container mx-auto p-4">

      <!-- Services Section -->
      <table-component v-if="currentView === 'ewidencja'"></table-component>
      <products-component v-else-if="currentView === 'produkty'"></products-component>
      <locations-component v-else-if="currentView === 'lokalizacje'"></locations-component>
      <plants-component v-else-if="currentView === 'uprawy'"></plants-component>
      <application-types-component v-else-if="currentView === 'rodzaje'"></application-types-component>
      <reasons-component v-else-if="currentView === 'przyczyny'"></reasons-component>
      
    </main>
    
    <!-- Footer -->
    <footer-component></footer-component>
  `,
  components: {
    "nav-component": NavComponent,
    "table-component": TableComponent,
    "products-component": ProductsComponent,
    "locations-component": LocationsComponent,
    "plants-component": PlantsComponent,
    "application-types-component": ApplicationTypesComponent,
    "reasons-component": ReasonsComponent,
    "footer-component": FooterComponent,
  },
  data() {
    return {
      currentView: "ewidencja",
    };
  },
  methods: {
    navigate(view) {
      this.currentView = view;
    },
  },
};
