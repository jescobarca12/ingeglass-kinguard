import { defineConfig } from "vite";

// En desarrollo, las llamadas a /api se redirigen al backend Express.
export default defineConfig({
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:3000" }
  }
});
