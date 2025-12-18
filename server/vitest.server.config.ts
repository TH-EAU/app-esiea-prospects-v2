import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    name: "server",
    include: ["server/**/*.test.ts", "server/**/*.test.js"],
    environment: "node",
    setupFiles: ["./server/tests/setup.ts"],
    globals: true,
    maxWorkers:5,
    maxConcurrency:1,
    testTimeout: 15000,
    hookTimeout: 15000,
    env: {
      NODE_ENV: 'test'
    }
  },
});
