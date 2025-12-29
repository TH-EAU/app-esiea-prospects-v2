import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

import serverConfig from "./server/vitest.server.config";
import appConfig from "./vitest.app.config";

// Combined projects: app (jsdom) and server (node)
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    // Configuration globale
    exclude: ["node_modules", "dist", "artifacts", "**/e2e/**","scripts/**"],
    reporters: ["junit", "json", "verbose"],
    outputFile: {
      junit: "./artifacts/junit-report.xml",
      json: "./artifacts/json-report.json",
    },
    coverage: {
      reporter: ["cobertura", "text"],
      provider: "istanbul",
      reportsDirectory: "./artifacts/coverage",
      all: true,
      include: ["src/**/*.{ts,tsx}", "server/**/*.js"],
      exclude: ["src/main.tsx", "**/tests/**", "scripts/*.mjs", "**/*.d.ts"],
    },

    projects: [appConfig, serverConfig],
  },
});
