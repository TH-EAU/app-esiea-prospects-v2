import { defineConfig, devices } from "@playwright/test";
import path from "path";

const ROOT = process.cwd();

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["junit", { outputFile: path.join(ROOT, "artifacts", "results.xml") }]],
  use: {
    baseURL: "http://localhost:5173/app/",
    trace: "on-first-retry",
    headless: true,
  },

  // --- Démarrage des 3 serveurs ---
  webServer: [
    // 1. Mock HubSpt
    {
      name: "hubspot-mock",
      command: "pnpm start:e2e",
      cwd: path.resolve(ROOT, "hubspot-mock"),
      url: "http://localhost:4000/health",
      reuseExistingServer: false,
      timeout: 20_000,
      stdout: "pipe",
      stderr: "pipe",
    },

    // 2. Backend Express
    {
      name: "express-server",
      command: "pnpm start:e2e",
      cwd: path.resolve(ROOT, "server"),
      url: "http://localhost:3000/version",
      reuseExistingServer: false,
      timeout: 20_000,
      stdout: "pipe",
      stderr: "pipe",
    },

    // 3. Front Vite (lancé depuis la racine)
    {
      name: "vite-client",
      command: "pnpm dev:e2e",
      cwd: path.resolve(ROOT),
      url: "http://localhost:5173",
      reuseExistingServer: false,
      timeout: 20_000,
      stdout: "pipe",
      stderr: "pipe",
    },
  ],

  // Navigateur par défaut
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          args: ["--allow-file-access-from-files"],
        },
      },
    },
    /* Test against mobile viewports. */
    {
      name: "Mobile Chrome",
      use: {
        ...devices["Pixel 5"],
        launchOptions: {
          args: ["--allow-file-access-from-files"],
        },
      },
    },
    {
      name: "Tablet Chrome",
      use: {
        ...devices["Galaxy Tab S4"],
        launchOptions: {
          args: ["--allow-file-access-from-files"],
        },
      },
    },
  ],
});
