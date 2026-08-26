import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true, 
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'lcov', 'html'],
      reportsDirectory: './coverage',
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
      include: [
        'src/services/**/*.{ts,tsx}',
      ],
      exclude: [
        'src/test/**',
        '**/*.d.ts',
        '**/node_modules/**',
        'src/services/cms.service.ts',
        'src/services/owner.service.ts',
        'src/services/sensor.service.ts',
        'src/services/websocket.service.ts',
      ],
    },
  },
});
