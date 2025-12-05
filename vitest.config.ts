import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    exclude: ['node_modules', 'dist', 'artifacts',"**/e2e/**"],
    environment: 'jsdom',
    globals: true,
    css: true,
    setupFiles: ['./src/tests/setupTests.ts'],
    reporters: ['junit', 'json', 'verbose'],
    outputFile: {
      junit: './artifacts/junit-report.xml',
      json: './artifacts/json-report.json',
    },
    coverage: {
      reporter: ['cobertura', 'text'],
      provider: 'istanbul',
      reportsDirectory: './artifacts/coverage',
      all: true,
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', '**/__tests__/**', 'scripts/*.mjs', '**/*.d.ts'],
    },
  },
});
