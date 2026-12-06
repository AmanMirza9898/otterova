import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Pages: home (/), founders, privacy policy, terms
      input: {
        main: resolve(__dirname, "index.html"),
        founder: resolve(__dirname, "founder/index.html"),
        privacy: resolve(__dirname, "privacy/index.html"),
        terms: resolve(__dirname, "terms/index.html"),
        film: resolve(__dirname, "film/index.html"),
      },
      output: {
        manualChunks: {
          three: ["three"],
          motion: ["gsap", "@gsap/react", "lenis"],
        },
      },
    },
  },
});
