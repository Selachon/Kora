import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Never ship source maps to production: they publish readable source.
    sourcemap: false,
    rollupOptions: {
      output: {
        // React and the router change far less often than site content, so
        // they get their own long-lived chunk instead of riding on every build.
        manualChunks(id) {
          if (id.includes("node_modules")) return "vendor";
          if (id.includes("/src/content/site.js")) return "content";
          return undefined;
        },
      },
    },
  },
});
