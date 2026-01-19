// Inicjalizacja aplikacji Vue 3
const app = Vue.createApp({});

// Rejestracja głównego layoutu
app.component("main-layout-component", MainLayoutComponent);

// Montowanie aplikacji
app.mount("#app");
