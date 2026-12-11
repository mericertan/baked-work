import Aura from "@primeuix/themes/aura";

export default defineNuxtConfig({
  modules: ["@mouseless/baked"],
  css: ["~/assets/css/education.css"],
  baked: {
    apiBaseURL: "http://localhost:5173",
    composables: {
      useDataFetcher: {
        retry: true
      }
    },
    primevue: {
      theme: Aura
    }
  },
  vite: {
    optimizeDeps: {
      include: ["buffer"]
    }
  }
});
