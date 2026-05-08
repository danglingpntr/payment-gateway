import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/auth": "http://localhost:8080",
      "/payments": "http://localhost:8080",
      "/payment-methods": "http://localhost:8080",
      "/transactions": "http://localhost:8080",
      "/notifications": "http://localhost:8080",
    },
  },
});
