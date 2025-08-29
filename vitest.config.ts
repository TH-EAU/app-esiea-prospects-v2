import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
    setupFiles: ['./src/tests/setupTests.ts'],
    outputFile: './artifacts/coverage/coverage.json',
    coverage: {
      reporter: ['cobertura','text', 'json', 'html'],
      provider: 'istanbul',
      reportsDirectory: './artifacts/coverage',
      all: true,
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', '**/__tests__/**', 'scripts/*.mjs','**/*.d.ts'],
    },
  },
});