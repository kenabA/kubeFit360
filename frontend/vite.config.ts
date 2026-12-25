import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  base: "/",
  // Sends the api requests to the local backend during development
  server: { proxy: { "/api": "http://localhost:3000" } },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      $: path.resolve(__dirname, "./"),
    },
  },
});
