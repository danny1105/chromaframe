import { defineConfig } from 'vitest/config';

// Component tests run in jsdom (DOM emulation, not a browser). Real-browser checks are separate (ADR 0005).
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx,mjs}'],
    setupFiles: ['tests/setup.ts'],
  },
});
