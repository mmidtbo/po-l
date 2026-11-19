import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      // Backend NestJS berjalan di port 9999 dengan global prefix /v1/api.
      // Proxy membuat cookie sesi tetap same-origin saat development.
      "/v1": {
        target: "http://localhost:9999",
        changeOrigin: true,
      },
    },
  },
});
