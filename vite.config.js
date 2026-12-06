import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Two pages: home (/) and founder (/founder/)
      input: {
        main: resolve(__dirname, "index.html"),
        founder: resolve(__dirname, "founder/index.html"),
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
