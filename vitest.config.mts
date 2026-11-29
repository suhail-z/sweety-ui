import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'jsdom',
    maxWorkers: 1,
    setupFiles: ['./features/reports/__tests__/setup.ts'],
    testTimeout: 12_000,
  },
});
